/* PrintFit 3D — immutable imported assembly transforms and explicit AABB alignment.
 * Rotations applied about each scaled part's original bounding-box center,
 * in fixed world X, then Y, then Z order. Translation follows rotation, in mm.
 */
(function(root){
'use strict';
const identity=()=>({translation:[0,0,0],rotation:[0,0,0]});
const copy=t=>({translation:t.translation.slice(),rotation:t.rotation.slice()});
function validate(t){if(!t||!Array.isArray(t.translation)||!Array.isArray(t.rotation)||t.translation.length!==3||t.rotation.length!==3||t.translation.some(x=>!Number.isFinite(x)||Math.abs(x)>10000)||t.rotation.some(x=>!Number.isFinite(x)||Math.abs(x)>360))throw Error('invalid_transform');return copy(t)}
const equal=(a,b)=>a.translation.every((x,i)=>Math.abs(x-b.translation[i])<1e-8)&&a.rotation.every((x,i)=>Math.abs(x-b.rotation[i])<1e-8);
function bounds(v){let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let p of v)for(let i=0;i<3;i++){min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i])}return {min,max,center:min.map((n,i)=>(n+max[i])/2)}}
function rotateAxes(r,deg){let [x,y,z]=r,[a,b,c]=deg.map(d=>d*Math.PI/180),cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(b),sy=Math.sin(b),cz=Math.cos(c),sz=Math.sin(c);[y,z]=[cx*y-sx*z,sx*y+cx*z];[x,z]=[cy*x+sy*z,-sy*x+cy*z];[x,y]=[cz*x-sz*y,sz*x+cz*y];return [x,y,z]}
function transformMesh(mesh,scale=1,t=identity(),pivot=null){
 if(!Number.isFinite(scale)||scale<.1||scale>3)throw Error('invalid_scale');t=validate(t);
 let v=mesh.v.map(p=>p.map(n=>n*scale));if(!v.length||v.some(p=>p.some(n=>!Number.isFinite(n))))throw Error('invalid_geometry');
 let center=pivot||bounds(v).center,rotation=t.rotation,translation=t.translation;
 v=v.map(p=>rotateAxes(p.map((n,i)=>n-center[i]),rotation).map((n,i)=>n+center[i]+translation[i]));
 return {...mesh,v}
}
function applyAssembly(source,transforms,scale=1,preview=null){
 return source.map((m,i)=>transformMesh(m,scale,preview&&preview.index===i?preview.transform:(transforms[i]||identity())))
}
function groupsFor(source){
 const map=new Map();for(let i=0;i<source.length;i++){let m=source[i],key=m.groupId==null?'single:'+i:'group:'+m.groupId;
  if(!map.has(key))map.set(key,{key,name:m.groupName||m.name||'Part '+(i+1),indices:[]});map.get(key).indices.push(i)}
 return [...map.values()].map((g,i)=>({...g,originalName:g.name,number:i+1,alias:null}))
}
function groupGeometry(parts,group){return {v:group.indices.flatMap(i=>parts[i].v)}}
function applyGroupedAssembly(source,groups,transforms,scale=1,preview=null){
 let result=Array(source.length);for(let g=0;g<groups.length;g++){let group=groups[g],t=preview&&preview.index===g?preview.transform:transforms[g]||identity();
  let center=bounds(groupGeometry(source,group).v).center.map(x=>x*scale);
  for(let i of group.indices)result[i]=transformMesh(source[i],scale,t,center)
 }return result;
}
function alignDelta(moving,reference,axis,mode,gap=0){
 if(!['x','y','z','all'].includes(axis)||!['center','minToMax','maxToMin','minToMin','maxToMax'].includes(mode)||axis==='all'&&mode!=='center'||!Number.isFinite(gap)||gap<0||gap>1000)throw Error('invalid_alignment');
 let a=bounds(moving.v),b=bounds(reference.v),delta=[0,0,0],indices=axis==='all'?[0,1,2]:['xyz'.indexOf(axis)];
 for(let i of indices){switch(mode){
  case 'center':delta[i]=b.center[i]-a.center[i];break;
  case 'minToMax':delta[i]=b.max[i]+gap-a.min[i];break;
  case 'maxToMin':delta[i]=b.min[i]-gap-a.max[i];break;
  case 'minToMin':delta[i]=b.min[i]-a.min[i];break;
  case 'maxToMax':delta[i]=b.max[i]-a.max[i];break;
 }}
 if(delta.some(x=>!Number.isFinite(x)))throw Error('invalid_geometry');return delta
}
function alignTransform(current,moving,reference,axis,mode,gap=0){let t=copy(validate(current)),delta=alignDelta(moving,reference,axis,mode,gap);t.translation=t.translation.map((n,i)=>n+delta[i]);return validate(t)}
function unnamed(name){return !String(name||'').trim()||/^\(?unsaved\)?(?:[._\s-].*)?$/i.test(name)||/^(?:part|object|mesh|model)[ _-]*\d+(?:\s*\(\d+\))?$/i.test(name)}
function label(g,base='Part'){return g.alias|| (unnamed(g.originalName)?base+' '+String(g.number).padStart(2,'0'):g.originalName)}
function rename(g,name){let n=String(name??'').trim();if(n.length>80||/[\u0000-\u001f\u007f]/.test(n))throw Error('invalid_name');g.alias=n||null;return g}
const api={unnamed,label,rename,identity,copy,validate,equal,transformMesh,applyAssembly,groupsFor,groupGeometry,applyGroupedAssembly,alignDelta,alignTransform,bounds};if(typeof module!=='undefined')module.exports=api;root.PrintFitAssembly=api;
})(typeof window!=='undefined'?window:globalThis);
