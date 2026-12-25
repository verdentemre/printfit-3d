/* Local, conservative suggestions for axis-aligned circular peg/hole loops.
 * No arbitrary mating inference; detected geometry is not manufacturing clearance. */
(function(root){
'use strict';
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],near=(a,b,t)=>norm(sub(a,b))<=t;
function rings(mesh){
 const orig=new Map();for(const tri of mesh.t)for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3],k=[Math.min(a,b),Math.max(a,b)].join(':');orig.set(k,(orig.get(k)||0)+1)}const indexed=[...orig.values()].every(n=>n===2);const vertices=indexed?mesh.v:[],map=new Map(),faces=[],edges=new Map(),idx=indexed?mesh.v.map((_,i)=>i):mesh.v.map(p=>{const k=p.map(x=>Math.round(x*1e5)).join(',');if(!map.has(k)){map.set(k,vertices.length);vertices.push(p)}return map.get(k)});
 for(const tri of mesh.t){const q=tri.map(i=>idx[i]),p=q.map(i=>vertices[i]);if(p.some(x=>!x)||new Set(q).size!==3)return [];const n=cross(sub(p[1],p[0]),sub(p[2],p[0])),l=norm(n);if(l<1e-12)return [];const f={n:n.map(x=>x/l),c:p[0].map((x,i)=>(x+p[1][i]+p[2][i])/3)};faces.push(f);for(let i=0;i<3;i++){const a=q[i],b=q[(i+1)%3],k=[Math.min(a,b),Math.max(a,b)].join(':');if(!edges.has(k))edges.set(k,{a,b,faces:[]});edges.get(k).faces.push({f,sign:a<b?1:-1})}}
 if([...edges.values()].some(e=>e.faces.length!==2||e.faces[0].sign===e.faces[1].sign))return [];
 const sets=new Map();
 for(const e of edges.values())for(let axis=0;axis<3;axis++){const [f,g]=e.faces.map(x=>x.f);let flat,wall;if(Math.abs(f.n[axis])>.9999&&Math.abs(g.n[axis])<.15){flat=f;wall=g}else if(Math.abs(g.n[axis])>.9999&&Math.abs(f.n[axis])<.15){flat=g;wall=f}else continue;const a=vertices[e.a],b=vertices[e.b];if(Math.abs(a[axis]-b[axis])>1e-4)continue;const sign=Math.sign(flat.n[axis]),k=[axis,Math.round(a[axis]*1e4),sign].join(':');if(!sets.has(k))sets.set(k,{axis,sign,edges:[]});sets.get(k).edges.push({...e,flat,wall});}
 const out=[];
 for(const set of sets.values()){const adj=new Map();for(const e of set.edges)for(const i of [e.a,e.b]){if(!adj.has(i))adj.set(i,[]);adj.get(i).push(e)}const seen=new Set();for(const start of adj.keys()){if(seen.has(start))continue;const todo=[start],ids=[],ee=new Set();while(todo.length){const i=todo.pop();if(seen.has(i))continue;seen.add(i);ids.push(i);for(const e of adj.get(i)){ee.add(e);todo.push(e.a===i?e.b:e.a)}}if(ids.length<4||ids.length>1024||ids.some(i=>adj.get(i).length!==2))continue;const points=ids.map(i=>vertices[i]),axes=[0,1,2].filter(i=>i!==set.axis),center=points[0].slice();for(const j of axes)center[j]=(Math.min(...points.map(p=>p[j]))+Math.max(...points.map(p=>p[j])))/2;const radial=p=>{const d=sub(p,center);d[set.axis]=0;return d};const rr=points.map(p=>norm(radial(p))),r=rr.reduce((a,b)=>a+b,0)/rr.length;
 const angles=points.map(p=>Math.atan2(p[axes[1]]-center[axes[1]],p[axes[0]]-center[axes[0]])).sort((a,b)=>a-b);
 const circle=ids.length>=8&&r>=.7&&Math.max(...rr.map(x=>Math.abs(x-r)))<=Math.max(.03,r*.015)&&Math.max(...angles.slice(1).map((x,i)=>x-angles[i]),angles[0]+2*Math.PI-angles.at(-1))<=Math.PI/2;
 const size=axes.map(j=>2*Math.max(...points.map(p=>Math.abs(p[j]-center[j])))),seq=[start];let prev=-1,cur=start;
 while(seq.length<ids.length){let next=adj.get(cur).map(e=>e.a===cur?e.b:e.a).find(i=>i!==prev&&i!==start);if(next==null)break;seq.push(next);prev=cur;cur=next}
 let area=0;for(let i=0;i<seq.length;i++){const a=vertices[seq[i]],b=vertices[seq[(i+1)%seq.length]];area+=a[axes[0]]*b[axes[1]]-a[axes[1]]*b[axes[0]]}
 const rect=!circle&&size.every(x=>x>=2)&&seq.length===ids.length&&Math.abs(area)/2/(size[0]*size[1])>=.82&&points.every(p=>axes.some((j,i)=>Math.abs(Math.abs(p[j]-center[j])-size[i]/2)<Math.max(.2,Math.min(...size)*.12)));
 if(!circle&&!rect)continue;
 const direction=[...ee].map(e=>{const d=radial(vertices[e.a].map((p,i)=>(p+vertices[e.b][i])/2));return dot(d,e.wall.n)/norm(d)});let threshold=circle?.78:.25,outer=direction.every(x=>x>threshold),inner=direction.every(x=>x<-threshold);if(!outer&&!inner)continue;
 const planeInside=[...ee].filter(e=>{const mid=vertices[e.a].map((p,i)=>(p+vertices[e.b][i])/2);return dot(sub(e.flat.c,mid),e.wall.n)*(outer?1:-1)<-1e-6}).length/ee.size;
 out.push({axis:set.axis,sign:set.sign,center,r,shape:circle?'circle':'rect',size,kind:inner?(planeInside>.75?'blind-end':planeInside<.25?'hole':'unknown'):planeInside>.75?'cap':planeInside<.25?'shoulder':'unknown'});}}
 return out;
}
function sameShape(a,b){return a.shape===b.shape&&(a.shape==='circle'?Math.abs(a.r-b.r)<.08:a.size.every((x,i)=>Math.abs(x-b.size[i])<.08))}
function sameAxisCenter(a,b){return a.axis===b.axis&&near(a.center.map((x,i)=>i===a.axis?0:x),b.center.map((x,i)=>i===a.axis?0:x),.08)}
function features(mesh){const rr=rings(mesh),f=[];for(const a of rr){if(a.kind==='shoulder'&&a.shape==='circle'){const caps=rr.filter(b=>b.kind==='cap'&&b.sign===a.sign&&sameShape(a,b)&&sameAxisCenter(a,b)&&(b.center[a.axis]-a.center[a.axis])*a.sign>.3).sort((b,c)=>Math.abs(b.center[a.axis]-a.center[a.axis])-Math.abs(c.center[a.axis]-a.center[a.axis]));if(caps.length)f.push({...a,kind:'peg',depth:Math.abs(caps[0].center[a.axis]-a.center[a.axis])});}else if(a.kind==='hole'){const openings=rr.filter(b=>(b.kind==='hole'&&b.sign===-a.sign||b.kind==='blind-end'&&b.sign===a.sign)&&sameShape(a,b)&&sameAxisCenter(a,b)&&(b.center[a.axis]-a.center[a.axis])*a.sign<-.3).sort((b,c)=>Math.abs(b.center[a.axis]-a.center[a.axis])-Math.abs(c.center[a.axis]-a.center[a.axis]));if(openings.length)f.push({...a,depth:Math.abs(openings[0].center[a.axis]-a.center[a.axis]),blind:openings[0].kind==='blind-end'});}else if(a.kind==='cap'){const end=rr.filter(b=>b.kind==='cap'&&b.sign===-a.sign&&sameShape(a,b)&&sameAxisCenter(a,b)&&(b.center[a.axis]-a.center[a.axis])*a.sign<-.3).sort((b,c)=>Math.abs(b.center[a.axis]-a.center[a.axis])-Math.abs(c.center[a.axis]-a.center[a.axis]));if(end.length)f.push({...a,kind:'seat',depth:Math.abs(end[0].center[a.axis]-a.center[a.axis])});}}
 // Thin rectangular plates with a broad extreme planar face are conservative seat candidates.
 const counts=new Map();for(const t of mesh.t)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=[Math.min(a,b),Math.max(a,b)].join(':');let c=counts.get(k)||[0,0];c[0]++;c[1]+=a<b?1:-1;counts.set(k,c)}
 if([...counts.values()].every(c=>c[0]===2&&c[1]===0)){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const p of mesh.v)for(let j=0;j<3;j++){min[j]=Math.min(min[j],p[j]);max[j]=Math.max(max[j],p[j])}const ext=max.map((v,i)=>v-min[i]);for(let axis=0;axis<3;axis++){const axes=[0,1,2].filter(i=>i!==axis),size=axes.map(i=>ext[i]);if(ext[axis]>.3*Math.min(...size)||ext[axis]<.3||size.some(x=>x<2))continue;for(const sign of [-1,1]){const z=sign===1?max[axis]:min[axis];let area=0;for(const t of mesh.t){const q=t.map(i=>mesh.v[i]);if(q.every(p=>Math.abs(p[axis]-z)<1e-4)){const n=cross(sub(q[1],q[0]),sub(q[2],q[0]));if(n[axis]*sign>0)area+=Math.abs(n[axis])/2}}const coverage=area/(size[0]*size[1]);if(coverage>=.85&&coverage<=1.001){const center=min.map((x,i)=>(x+max[i])/2);center[axis]=z;if(!f.some(a=>a.kind==='seat'&&a.shape==='rect'&&a.sign===sign&&a.axis===axis&&near(a.center,center,.08)))f.push({axis,sign,center,r:Math.hypot(...size)/2,shape:'rect',size,kind:'seat',depth:ext[axis],coverage})}}}}
 return f;
}
const mul=(M,p)=>M.map(r=>dot(r,p)),matmul=(A,B)=>A.map(r=>[0,1,2].map(i=>dot(r,B.map(x=>x[i]))));
function matrix(e){const [a,b,c]=e.map(x=>x*Math.PI/180),cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(b),sy=Math.sin(b),cz=Math.cos(c),sz=Math.sin(c);return [[cz*cy,cz*sy*sx-sz*cx,cz*sy*cx+sz*sx],[sz*cy,sz*sy*sx+cz*cx,sz*sy*cx-cz*sx],[-sy,cy*sx,cy*cx]]}
function euler(M){let b=Math.asin(Math.max(-1,Math.min(1,-M[2][0]))),a,c;if(Math.abs(Math.cos(b))>1e-8){a=Math.atan2(M[2][1],M[2][2]);c=Math.atan2(M[1][0],M[0][0])}else{a=Math.atan2(-M[0][1],M[1][1]);c=0;if(b>0)a=-a}return [a,b,c].map(x=>+(x*180/Math.PI).toFixed(8))}
function rotations(){const out=[];for(const x of [0,90,-90,180])for(const y of [0,90,-90,180])for(const z of [0,90,-90,180]){const M=matrix([x,y,z]).map(r=>r.map(Math.round)),key=M.flat().join();if(!out.some(o=>o.key===key))out.push({M,key,rotation:[x,y,z]})}return out.sort((a,b)=>a.rotation.reduce((x,y)=>x+Math.abs(y),0)-b.rotation.reduce((x,y)=>x+Math.abs(y),0))}
function transformFeature(a,M,pivot){const n=[0,0,0];n[a.axis]=a.sign;const nn=mul(M,n),axis=nn.findIndex(x=>Math.abs(x)>.5),axes=[0,1,2].filter(i=>i!==a.axis),targetAxes=[0,1,2].filter(i=>i!==axis),size=targetAxes.map(i=>a.size[axes.findIndex(j=>Math.abs(M[i][j])>.5)]);return {...a,axis,sign:nn[axis],center:mul(M,sub(a.center,pivot)).map((v,i)=>v+pivot[i]),size}}
function suggest(moving,fixed,options={}){
 if(moving.length+fixed.length>32||[...moving,...fixed].reduce((n,m)=>n+m.t.length,0)>40000)return {status:'limit',candidates:[]};
 const grouped=ms=>ms.flatMap(features).filter(a=>a.kind!=='seat'||ms.every(m=>m.v.every(p=>(p[a.axis]-a.center[a.axis])*a.sign<=.1)));const m=grouped(moving),f=grouped(fixed);if(m.length>200||f.length>200)return {status:'limit',candidates:[]};
 const all=moving.flatMap(x=>x.v),pivot=options.pivot||[0,1,2].map(i=>{let min=Infinity,max=-Infinity;for(const p of all){min=Math.min(min,p[i]);max=Math.max(max,p[i])}return(min+max)/2}),R=options.rotation||[0,0,0];
 const clusters=[];
 for(const rot of rotations()){const mm=m.map(a=>transformFeature(a,rot.M,pivot)),local=[];
 for(let i=0;i<mm.length;i++)for(let j=0;j<f.length;j++){const a=mm[i],b=f[j];if(a.axis!==b.axis||a.sign!==-b.sign||a.shape!==b.shape||a.kind===b.kind||a.kind!=='hole'&&b.kind!=='hole')continue;
 const male=a.kind==='hole'?b:a,hole=a.kind==='hole'?a:b,seat=male.kind==='seat';if(seat&&!hole.blind)continue;if(!seat&&male.kind!=='peg')continue;
 let gaps=male.shape==='circle'?[hole.r-male.r]:hole.size.map((x,k)=>(x-male.size[k])/2);if(gaps.some(x=>x<-.001||x>.75))continue;if(!seat&&male.depth>hole.depth+.02)continue;
 const ai=a.center.slice(),bi=b.center.slice();if(seat){if(a.kind==='hole')ai[a.axis]-=a.sign*a.depth;else bi[b.axis]-=b.sign*b.depth}
 const delta=sub(bi,ai);if(delta.some(x=>Math.abs(x)>10000))continue;
 let c=local.find(c=>near(c.delta,delta,.12));if(!c){if(local.length>=2000)return {status:'limit',candidates:[]};c={delta,matches:[],rotation:rot.rotation,absoluteRotation:euler(matmul(rot.M,matrix(R)))};local.push(c)}if(c.matches.some(x=>x.i===i||x.j===j))continue;c.matches.push({i,j,kind:seat?'seat':'peg',shape:male.shape,clearance:Math.max(0,Math.min(...gaps)),pegDiameter:male.r*2,holeDiameter:hole.r*2,maleSize:male.size,holeSize:hole.size,depth:hole.depth,coverage:male.coverage||1});
 }clusters.push(...local)}
 const cost=c=>c.rotation.reduce((x,y)=>x+Math.abs(y),0);
 const candidates=clusters.map(c=>({...c,score:Math.min(99,55+15*(c.matches.length-1)),clearance:Math.min(...c.matches.map(x=>x.clearance))})).sort((a,b)=>b.matches.length-a.matches.length||cost(a)-cost(b)||norm(a.delta)-norm(b.delta)).slice(0,12);
 return {status:candidates.length?'suggestions':'no-match',candidates,movingFeatures:m.length,fixedFeatures:f.length};
}
const api={rings,features,suggest,rotations,matrix,euler};if(typeof module!=='undefined')module.exports=api;else root.PrintFitSmart=api;
})(typeof window!=='undefined'?window:globalThis);
