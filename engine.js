(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function mesh(name,color,loops,quads){
 const v=[],t=[];for(const l of loops)for(const p of l)v.push(p);
 const n=loops[0].length;for(const [a,b,reverse] of quads)for(let i=0;i<n;i++){
  const j=(i+1)%n,p=[a*n+i,a*n+j,b*n+j,b*n+i];if(reverse)p.reverse();
  t.push([p[0],p[1],p[2]],[p[0],p[2],p[3]]);
 }
 return {name,color,v,t};
}
function rect(w,h,z,dx=0,dy=0){return [[-w/2+dx,-h/2+dy,z],[w/2+dx,-h/2+dy,z],[w/2+dx,h/2+dy,z],[-w/2+dx,h/2+dy,z]]}
function generate(p){
 const {w,h,b,d,c,back,lip,photo}=p,ledge=3,openingW=w-2*b,openingH=h-2*b,cavityW=openingW+2*ledge,cavityH=openingH+2*ledge,backW=cavityW-2*c,backH=cavityH-2*c,pocket=d-lip,stack=back+photo,gap=pocket-stack;
 if(![w,h,b,d,c,back,lip,photo].every(Number.isFinite)||Math.min(openingW,openingH)<25||b<=ledge+2||pocket<=0||backW<=20||backH<=20||c<0||back<=0||lip<=0||photo<0)throw Error('Bu ölçülerle geçerli çerçeve oluşturulamıyor. Kenar, derinlik ve boşluk değerlerini kontrol et.');
 const frame=mesh('Ön gövde','#D7A4A5',[
 rect(w,h,0),rect(w,h,d),rect(cavityW,cavityH,0),rect(cavityW,cavityH,pocket),rect(openingW,openingH,pocket),rect(openingW,openingH,d)
 ],[
 [0,1,false],[0,2,true],[2,3,true],[3,4,true],[4,5,true],[1,5,false]
 ]);
 const slotW=Math.min(20,backW/3),slotH=8,dy=-backH/2+Math.max(11,slotH/2+4);
 const cover=mesh('Arka kapak','#507C80',[rect(backW,backH,0),rect(backW,backH,back),rect(slotW,slotH,0,0,dy),rect(slotW,slotH,back,0,dy)],[[0,1,false],[0,2,true],[2,3,true],[1,3,false]]);
 const insert=mesh('Fotoğraf (temsili, basılmaz)','#DBD8C9',[rect(cavityW-2*c,cavityH-2*c,pocket-photo),rect(cavityW-2*c,cavityH-2*c,pocket)],[[0,1,false]]);
 insert.t.push([0,2,1],[0,3,2],[4,5,6],[4,6,7]);insert.visualOnly=true;
 return {parts:[frame,cover,insert],metrics:{openingW,openingH,cavityW,cavityH,backW,backH,pocket,stack,gap,clearance:c,overall:[w,h,d],fit:Math.max(w,h,d,backW,backH,back)<=260,slotW,slotH}};
}
function bounds(parts){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const m of parts)for(const v of m.v)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i])}return {min,max,size:min.map((x,i)=>max[i]-x)}}
function meshCheck(m){
 const edges=new Map(),keys=m.v.map(v=>v.map(n=>Math.round(n*1e6)).join(',')),parents=m.t.map((_,i)=>i),sizes=parents.map(()=>1),valid=[];
 const find=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i};
 const join=(a,b)=>{a=find(a);b=find(b);if(a===b)return;if(sizes[a]<sizes[b])[a,b]=[b,a];parents[b]=a;sizes[a]+=sizes[b]};
 let origin=m.v.find(v=>v.every(Number.isFinite))||[0,0,0],vol=0,invalid=0;
 for(let id=0;id<m.t.length;id++){const t=m.t[id],points=t.map(i=>m.v[i]);if(points.some(p=>!p||p.some(n=>!Number.isFinite(n)))||new Set(t.map(i=>keys[i])).size<3){invalid++;continue}
  let [a,b,c]=points.map(p=>p.map((v,i)=>v-origin[i])),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.max(Math.hypot(...u),Math.hypot(...v),Math.hypot(...b.map((x,i)=>x-c[i])));
  if(Math.hypot(...n)<=Math.max(1e-15,l*1e-10)){invalid++;continue}
  valid.push(id);vol+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
  for(let i=0;i<3;i++){const a=keys[t[i]],b=keys[t[(i+1)%3]],k=[a,b].sort().join('|'),v=edges.get(k)||{count:0,wind:0,id};join(id,v.id);v.count++;v.wind+=a<b?1:-1;edges.set(k,v)}
 }
 return {triangles:m.t.length,invalid,open:[...edges.values()].filter(v=>v.count!==2).length,winding:[...edges.values()].filter(v=>v.wind!==0).length,volume:vol,components:new Set(valid.map(find)).size};
}
const enc=new TextEncoder();
function crc32(a){let c=-1;for(let i=0;i<a.length;i++){c^=a[i];for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xEDB88320:0)}return (c^-1)>>>0}
function zip(files){let local=[],central=[],offset=0,clen=0;if(!files.length)throw Error('Dosya yok');const dv=(n)=>new DataView(new ArrayBuffer(n));
 for(const [name,raw] of files){let b=typeof raw==='string'?enc.encode(raw):raw,n=enc.encode(name),crc=crc32(b),h=dv(30),c=dv(46);h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,n.length,true);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,b.length,true);c.setUint32(24,b.length,true);c.setUint16(28,n.length,true);c.setUint32(42,offset,true);local.push(new Uint8Array(h.buffer),n,b);central.push(new Uint8Array(c.buffer),n);offset+=30+n.length+b.length;clen+=46+n.length}
 let e=dv(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,clen,true);e.setUint32(16,offset,true);return concat([...local,...central,new Uint8Array(e.buffer)]);
}
function concat(arr){let a=new Uint8Array(arr.reduce((n,p)=>n+p.length,0)),k=0;for(const p of arr){a.set(p,k);k+=p.length}return a}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),fmt=n=>String(+n.toFixed(6));
function export3mf(parts,language="tr-TR"){
 let meshes=parts.filter(m=>!m.visualOnly),b=bounds(meshes),objects=meshes.map((m,i)=>`<object id="${i+2}" name="${esc(m.exportName||m.name)}" type="model" pid="1" pindex="${i}"><mesh><vertices>${m.v.map(v=>`<vertex x="${fmt(v[0])}" y="${fmt(v[1])}" z="${fmt(v[2])}"/>`).join('')}</vertices><triangles>${m.t.map(t=>`<triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join('')}</triangles></mesh></object>`).join('');
 let grouped=new Map();meshes.forEach((m,i)=>{let key=m.groupId==null?'single:'+i:'group:'+m.groupId;if(!grouped.has(key))grouped.set(key,{name:m.groupName||m.name,ids:[]});grouped.get(key).ids.push(i+2)});
 let next=meshes.length+2,buildIds=[];for(let g of grouped.values()){if(g.ids.length===1){buildIds.push(g.ids[0]);continue}let id=next++;objects+=`<object id="${id}" name="${esc(g.name)}" type="model"><components>${g.ids.map(child=>`<component objectid="${child}"/>`).join('')}</components></object>`;buildIds.push(id)}
 let model=`<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="${language==="en-US"?"en-US":"tr-TR"}" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><basematerials id="1">${meshes.map(m=>`<base name="${esc(m.name)}" displaycolor="${/^#[0-9a-f]{6}$/i.test(m.color)?m.color:'#888888'}FF"/>`).join('')}</basematerials>${objects}</resources><build>${buildIds.map(id=>`<item objectid="${id}" transform="1 0 0 0 1 0 0 0 1 ${fmt(-b.min[0])} ${fmt(-b.min[1])} ${fmt(-b.min[2])}"/>`).join('')}</build></model>`;
 return zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'],['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],['3D/3dmodel.model',model]]);
}
function importSTL(buf,name){let v=[],t=[],d=new DataView(buf);const count=buf.byteLength>84?d.getUint32(80,true):0;let binary=buf.byteLength===84+count*50;let add=p=>{if(p.some(n=>!Number.isFinite(n)))throw Error('STL koordinatları geçersiz.');v.push(p)};
 if(binary){if(count>200000)throw Error('200.000 üçgen sınırı.');for(let i=0;i<count;i++){let o=84+i*50+12,tmp=[];for(let k=0;k<3;k++){tmp.push(v.length);add([d.getFloat32(o+k*12,true),d.getFloat32(o+k*12+4,true),d.getFloat32(o+k*12+8,true)])}t.push(tmp)}}
 else{let s=new TextDecoder().decode(buf),rows=[...s.matchAll(/vertex\s+([-+.\deE]+)\s+([-+.\deE]+)\s+([-+.\deE]+)/g)];if(!rows.length||rows.length%3||rows.length>600000)throw Error('STL biçimi geçersiz veya çok büyük.');for(const r of rows)add(r.slice(1,4).map(Number));for(let i=0;i<v.length;i+=3)t.push([i,i+1,i+2])}
 if(!v.length||!t.length)throw Error('Geometri bulunamadı.');return [{name,color:'#D7A4A5',v,t}];
}
async function readLimited(stream,maximum){let chunks=[],length=0,reader=stream.getReader();try{while(true){let {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>maximum)throw Error("3MF model boyutu çok büyük.");chunks.push(value)}return concat(chunks)}finally{reader.cancel().catch(()=>{});reader.releaseLock()}}
async function unzipModels(buf){const d=new DataView(buf),a=new Uint8Array(buf);let end=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(d.getUint32(i,true)===0x06054b50){end=i;break}if(end<0)throw Error('3MF ZIP arşivi geçersiz.');
 let pos=d.getUint32(end+16,true),n=d.getUint16(end+10,true),files={},total=0;for(let i=0;i<n;i++){if(d.getUint32(pos,true)!==0x02014b50)throw Error('ZIP dizini geçersiz.');let method=d.getUint16(pos+10,true),expectedCRC=d.getUint32(pos+16,true),size=d.getUint32(pos+20,true),uncompressed=d.getUint32(pos+24,true),nl=d.getUint16(pos+28,true),xl=d.getUint16(pos+30,true),cl=d.getUint16(pos+32,true),off=d.getUint32(pos+42,true),name=new TextDecoder().decode(a.slice(pos+46,pos+46+nl));pos+=46+nl+xl+cl;let settings=name.toLowerCase()==='metadata/model_settings.config';if(!name.toLowerCase().endsWith('.model')&&!settings)continue;if(settings&&uncompressed>2e6)continue;if(uncompressed>40e6||total+uncompressed>70e6)throw Error('3MF model boyutu çok büyük.');total+=uncompressed;let start=off+30+d.getUint16(off+26,true)+d.getUint16(off+28,true),bytes=a.slice(start,start+size);if(method===8){let stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));bytes=await readLimited(stream,uncompressed)}else if(method!==0)throw Error('Desteklenmeyen ZIP sıkıştırması.');if(bytes.length!==uncompressed||crc32(bytes)!==expectedCRC)throw Error('3MF ZIP doğrulaması başarısız.');files[name]=new TextDecoder().decode(bytes)}return files}
const mul=(p,m)=>m?[p[0]*m[0]+p[1]*m[3]+p[2]*m[6]+m[9],p[0]*m[1]+p[1]*m[4]+p[2]*m[7]+m[10],p[0]*m[2]+p[1]*m[5]+p[2]*m[8]+m[11]]:p;
async function import3mf(buf){
 let files=await unzipModels(buf),entries=Object.keys(files),modelEntries=entries.filter(n=>n.toLowerCase().endsWith('.model')),main=modelEntries.find(n=>/^3d\/3dmodel\.model$/i.test(n))||modelEntries[0];if(!main)throw Error('3MF model XML bulunamadı.');
 const docs={},get=(doc,tag)=>[...doc.getElementsByTagNameNS('*',tag)],parse=xml=>{let d=new DOMParser().parseFromString(xml,'application/xml');if(d.querySelector('parsererror'))throw Error('3MF XML geçersiz.');return d};
 for(const name of modelEntries)docs[name]=parse(files[name]);
 const validTransform=t=>Array.isArray(t)&&t.length===12&&t.every(Number.isFinite);
 const transform=e=>{let raw=e.getAttribute('transform'),v=raw?raw.trim().split(/\s+/).map(Number):null;if(v&&!validTransform(v))throw Error('3MF koordinat veya üçgen dizini geçersiz.');return v};
 const names=new Map(),saved=new Map(),configs=entries.find(n=>n.toLowerCase()==='metadata/model_settings.config');if(configs){try{
  let cfg=parse(files[configs]);
  for(let o of get(cfg,'object')){let id=o.getAttribute('id'),meta=[...o.children].find(x=>x.localName==='metadata'&&x.getAttribute('key')==='name'),name=meta?.getAttribute('value');if(id&&name)names.set(id,name.slice(0,120))}
  for(let e of get(cfg,'assemble_item')){let obj=e.getAttribute('object_id'),inst=e.getAttribute('instance_id'),tf=(e.getAttribute('transform')||'').trim().split(/\s+/).map(Number);if(obj&&/^\d+$/.test(inst||'')&&validTransform(tf)){let k=obj+':'+inst;if(!saved.has(k))saved.set(k,tf);else saved.set(k,null)}}
 }catch{/* optional unsupported settings do not invalidate the core 3MF */}}
 let parts=[],colors=['#C9A1C6','#5E9E9F','#E7B779','#91A1C7','#CBA8A3'],units={micron:.001,millimeter:1,centimeter:10,inch:25.4,foot:304.8,meter:1000},triangleCount=0,scale=units[docs[main].documentElement.getAttribute('unit')||'millimeter']||1;
 function walk(file,id,chain,alternateChain,depth,group){
  if(depth>20)throw Error('Çok katmanlı veya döngüsel 3MF.');let doc=docs[file],object=get(doc,'object').find(e=>e.getAttribute('id')===id);if(!object)throw Error('Nesne bulunamadı: '+id);
  let children=get(object,'component');if(children.length){for(const c of children){let path=c.getAttribute('p:path')||c.getAttributeNS('http://schemas.microsoft.com/3dmanufacturing/production/2015/06','path');let child=path?path.replace(/^\//,''):file;if(!docs[child])throw Error('Harici model bölümü eksik.');let tr=transform(c);walk(child,c.getAttribute('objectid'),[tr,...chain],alternateChain?[tr,...alternateChain]:null,depth+1,group)}return}
  let raw=get(object,'vertex').map(e=>['x','y','z'].map(k=>Number(e.getAttribute(k)))),t=get(object,'triangle').map(e=>['v1','v2','v3'].map(k=>Number(e.getAttribute(k))));if(!raw.length||!t.length)return;triangleCount+=t.length;if(triangleCount>200000)throw Error('200.000 üçgen sınırı.');
  let verts=transforms=>raw.map(p=>transforms.reduce(mul,p).map(x=>x*scale)),v=verts(chain);if(v.some(p=>p.some(x=>!Number.isFinite(x)))||t.some(a=>a.some(i=>!Number.isInteger(i)||i<0||i>=v.length)))throw Error('3MF koordinat veya üçgen dizini geçersiz.');
  let color=colors[parts.length%colors.length],pid=object.getAttribute('pid'),pi=Number(object.getAttribute('pindex')||0),mat=get(doc,'basematerials').find(e=>e.getAttribute('id')===pid);if(mat){let val=get(mat,'base')[pi]?.getAttribute('displaycolor');if(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(val||''))color=val.slice(0,7)}
  let savedV=alternateChain?verts(alternateChain):null;
  if(savedV?.some(p=>p.some(x=>!Number.isFinite(x))))savedV=null;
  parts.push({name:object.getAttribute('name')||group.name+' / '+(group.count++),groupId:group.id,groupName:group.name,color,v,t,savedV});
 }
 let instances=new Map();const items=get(docs[main],'item');for(let i of items){let oid=i.getAttribute('objectid'),index=instances.get(oid)||0;instances.set(oid,index+1);
  let o=get(docs[main],'object').find(e=>e.getAttribute('id')===oid),baseName=names.get(oid)||o?.getAttribute('name')||'Part '+(instances.size),group={id:'build-'+oid+'-'+index,name:baseName+(index>0?' ('+(index+1)+')':''),count:1};
  let alt=saved.get(oid+':'+index);walk(main,oid,[transform(i)],validTransform(alt)?[alt]:null,0,group)
 }if(!parts.length)throw Error('3MF’te basılabilir build nesnesi bulunamadı.');return parts
}
const api={clamp,generate,bounds,meshCheck,export3mf,importSTL,import3mf};if(typeof module!=='undefined')module.exports=api;root.PrintFitGeometry=api;
})(typeof window!=='undefined'?window:globalThis);
