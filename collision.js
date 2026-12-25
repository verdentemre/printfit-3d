/* PrintFit 3D — deterministic triangle-mesh assembly screening.
 * No network or external libraries. Coordinates in millimetres.
 * Screening is not an exact Boolean, physical simulation or self-intersection certification.
 */
(function(root){
'use strict';
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a));
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),weighted=(v,a,b,c)=>add(add(mul(v[0],a),mul(v[1],b)),mul(v[2],c));
const minmax=v=>({min:[0,1,2].map(i=>Math.min(...v.map(p=>p[i]))),max:[0,1,2].map(i=>Math.max(...v.map(p=>p[i])))});
function aabb(points){const box={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};for(const v of points)for(let i=0;i<3;i++){box.min[i]=Math.min(box.min[i],v[i]);box.max[i]=Math.max(box.max[i],v[i])}return box}
const overlap=(a,b,e)=>[0,1,2].every(i=>a.min[i]<=b.max[i]+e&&b.min[i]<=a.max[i]+e);
const widths=(a,b)=>a.min.map((_,i)=>Math.min(a.max[i],b.max[i])-Math.max(a.min[i],b.min[i]));
const diameter=b=>len(sub(b.max,b.min));
const pointBox=(p,e)=>({min:p.map(x=>x-e),max:p.map(x=>x+e)});
const union=boxes=>{const points=[];for(const b of boxes)points.push(b.min,b.max);return aabb(points)};
const pointKey=p=>p.map(x=>Math.round(x*1e6)).join(',');
const triangleEdges=t=>[sub(t[1],t[0]),sub(t[2],t[1]),sub(t[0],t[2])];
class Budget {
  constructor(maxTests,maxMs){this.maxTests=maxTests;this.end=Date.now()+maxMs;this.n=0;this.exhausted=false}
  tick(n=1){this.n+=n;if(this.n>this.maxTests||(this.n%128<n&&Date.now()>this.end)){this.exhausted=true;throw Error('budget')}}
}
function bvh(tris){const box=union(tris.map(t=>t.box));if(tris.length<=8)return {box,tris};let axis=[0,1,2].sort((a,b)=>(box.max[b]-box.min[b])-(box.max[a]-box.min[a]))[0];tris.sort((a,b)=>a.center[axis]-b.center[axis]);let m=Math.floor(tris.length/2);return {box,left:bvh(tris.slice(0,m)),right:bvh(tris.slice(m))}}
function prepare(mesh){
 if(!mesh||!Array.isArray(mesh.v)||!Array.isArray(mesh.t)||!mesh.v.length||!mesh.t.length||mesh.v.some(p=>!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isFinite(x)||Math.abs(x)>1e8)))return {valid:false,code:'invalid_geometry'};
 let box=aabb(mesh.v),eps=Math.max(1e-5,diameter(box)*1e-10),v=mesh.v,triangles=[],edges=new Map(),parents=mesh.t.map((_,i)=>i),sizes=parents.map(()=>1),volume=0,invalid=0,open=0,winding=0,origin=box.min;
 const find=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i};
 const join=(a,b)=>{a=find(a);b=find(b);if(a===b)return;if(sizes[a]<sizes[b])[a,b]=[b,a];parents[b]=a;sizes[a]+=sizes[b]};
 let keys=v.map(pointKey);
 for(let id=0;id<mesh.t.length;id++){
  let ix=mesh.t[id];if(!Array.isArray(ix)||ix.length!==3||ix.some(i=>!Number.isInteger(i)||i<0||i>=v.length)){invalid++;continue}
  let ps=ix.map(i=>v[i]),n=cross(sub(ps[1],ps[0]),sub(ps[2],ps[0])),area2=len(n),edgeLen=Math.max(...triangleEdges(ps).map(len));
  if(new Set(ix.map(i=>keys[i])).size!==3||!(area2>Math.max(1e-15,edgeLen*1e-10))){invalid++;continue}
  let center=weighted(ps,1/3,1/3,1/3);triangles.push({id,ps,n:mul(n,1/area2),box:aabb(ps),center,altitude:area2/edgeLen});
  const [a0,b0,c0]=ps.map(p=>sub(p,origin));volume+=dot(a0,cross(b0,c0))/6;
  for(let j=0;j<3;j++){let a=keys[ix[j]],b=keys[ix[(j+1)%3]],k=a<b?a+'|'+b:b+'|'+a,entry=edges.get(k);if(entry){join(id,entry.id);entry.count++;entry.wind+=a<b?1:-1}else edges.set(k,{id,count:1,wind:a<b?1:-1})}
 }
 for(const e of edges.values()){if(e.count!==2)open++;if(e.wind!==0)winding++}
 if(!triangles.length)return {valid:false,box,invalid,code:'invalid_geometry'};
 const roots=new Map();for(const t of triangles)if(!roots.has(find(t.id)))roots.set(find(t.id),t.ps[0]);
 const closed=invalid===0&&open===0&&winding===0&&Math.abs(volume)>eps**3;
 return {valid:true,box,eps,triangles,tree:bvh(triangles.slice()),closed,invalid,open,winding,volume,components:roots.size,representatives:[...roots.values()]};
}
// Barycentric membership after verifying point-plane distance.
function pointOnTri(p,t,e){
 if(!overlap(pointBox(p,e),t.box,0))return false;
 let [a,b,c]=t.ps,ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),dist=dot(ap,t.n);if(Math.abs(dist)>e)return false;
 let v2=sub(ap,mul(t.n,dist)),aa=dot(ab,ab),bb=dot(ac,ac),abac=dot(ab,ac),x=dot(v2,ab),y=dot(v2,ac),den=aa*bb-abac*abac;
 if(den<=0)return false;let u=(bb*x-abac*y)/den,v=(aa*y-abac*x)/den,tol=Math.min(.02,e/Math.max(e,t.altitude));return u>=-tol&&v>=-tol&&u+v<=1+tol
}
// Coplanar triangles need in-plane edge-normal axes, not only edge cross products.
function triSAT(a,b,e,budget){
 budget.tick();
 if(!overlap(a.box,b.box,e))return false;
 let u=triangleEdges(a.ps),v=triangleEdges(b.ps),axes=[a.n,b.n,...u.flatMap(x=>v.map(y=>cross(x,y))),...u.map(x=>cross(a.n,x)),...v.map(x=>cross(b.n,x))],origin=a.ps[0];
 for(let axis of axes){let l=len(axis);if(l<1e-12)continue;axis=mul(axis,1/l);let p=a.ps.map(x=>dot(sub(x,origin),axis)),q=b.ps.map(x=>dot(sub(x,origin),axis));if(Math.max(...p)<Math.min(...q)-e||Math.max(...q)<Math.min(...p)-e)return false}
 return true
}
function cutInterval(tri,plane,e,axis,origin){
 let d=tri.ps.map(p=>dot(sub(p,plane.ps[0]),plane.n)),p=[];
 for(let i=0;i<3;i++){let j=(i+1)%3;if(Math.abs(d[i])<=e)p.push(tri.ps[i]);if(d[i]*d[j]<0)p.push(mix(tri.ps[i],tri.ps[j],d[i]/(d[i]-d[j])))}
 if(!p.length)return null;let vals=p.map(x=>dot(sub(x,origin),axis));return {min:Math.min(...vals),max:Math.max(...vals),straddles:Math.min(...d)<-e&&Math.max(...d)>e}
}
function triRelation(a,b,e,budget){
 if(!triSAT(a,b,e,budget))return null;
 let dir=cross(a.n,b.n);if(len(dir)<1e-8)return {type:'boundary',a,b};
 let axis=unit(dir),origin=a.ps[0],t=cutInterval(a,b,e,axis,origin),u=cutInterval(b,a,e,axis,origin);
 if(t&&u&&t.straddles&&u.straddles&&Math.min(t.max,u.max)-Math.max(t.min,u.min)>e)return {type:'crossing',a,b};
 return {type:'boundary',a,b}
}
function surfaceContacts(a,b,e,budget){
 let stack=[[a.tree,b.tree]],contacts=[],crossing=false,count=0;
 while(stack.length){let [l,r]=stack.pop();budget.tick();if(!overlap(l.box,r.box,e))continue;
  if(l.tris&&r.tris){for(let p of l.tris)for(let q of r.tris){const contact=triRelation(p,q,e,budget);if(!contact)continue;count++;if(contact.type==='crossing'){crossing=true;return {crossing,count,contacts:[contact]}}if(contacts.length<64)contacts.push(contact)}}
  else if(!l.tris&&(r.tris||diameter(l.box)>=diameter(r.box)))stack.push([l.left,r],[l.right,r]);else stack.push([l,r.left],[l,r.right])
 }return {crossing,count,contacts}
}
function rayBox(p,d,b,e){let tmin=0,tmax=Infinity;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-14){if(p[i]<b.min[i]-e||p[i]>b.max[i]+e)return false;continue}let a=(b.min[i]-e-p[i])/d[i],c=(b.max[i]+e-p[i])/d[i];tmin=Math.max(tmin,Math.min(a,c));tmax=Math.min(tmax,Math.max(a,c));if(tmax<tmin)return false}return tmax>=0}
function rayTri(p,d,t,e){
 const [a,b,c]=t.ps,ab=sub(b,a),ac=sub(c,a),h=cross(d,ac),det=dot(ab,h);if(Math.abs(det)<1e-12)return null;let inv=1/det,s=sub(p,a),u=inv*dot(s,h),q=cross(s,ab),v=inv*dot(d,q),distance=inv*dot(ac,q),tol=Math.min(.005,e/Math.max(e,t.altitude));
 if(distance<=e||u<-tol||v<-tol||u+v>1+tol)return null;
 return {distance,edge:u<=tol||v<=tol||1-u-v<=tol};
}
const RAYS=[[1,.37291,.61973],[-.491,1,.2917],[.218,-.431,1],[1,-.827,.347],[-.327,.721,1]].map(unit);
function classifyPoint(p,m,e,budget){
 if(!overlap(pointBox(p,e),m.box,0))return 'outside';
 // detect boundary explicitly; don't count a ray from a surface as volume evidence.
 let stack=[m.tree];while(stack.length){const n=stack.pop();budget.tick();if(!overlap(pointBox(p,e),n.box,0))continue;if(n.tris){for(const t of n.tris){budget.tick();if(pointOnTri(p,t,e))return 'boundary'}}else stack.push(n.left,n.right)}
 if(!m.closed)return 'unknown';
 let votes={inside:0,outside:0};for(const dir of RAYS){let hits=[],ambiguous=false,stack=[m.tree];while(stack.length&&!ambiguous){let n=stack.pop();budget.tick();if(!rayBox(p,dir,n.box,e))continue;
  if(n.tris)for(const t of n.tris){budget.tick();let k=rayTri(p,dir,t,e);if(!k)continue;if(k.edge){ambiguous=true;break}hits.push(k.distance)}
  else stack.push(n.left,n.right)
 }if(ambiguous)continue;hits.sort((a,b)=>a-b);let count=0,previous=-Infinity;for(let t of hits){if(t-previous>e*4)count++;previous=t}votes[count%2?'inside':'outside']++}
 if(votes.inside>=2&&!votes.outside)return 'inside';if(votes.outside>=2&&!votes.inside)return 'outside';return 'unknown'
}
function interiorWitness(a,b,triangles,e,budget){
 // Try several face-interior locations, first the touched facets; most
 // alignments require only one witness. Probe both directions and verify
 // membership in both meshes, rather than trusting normal sign.
 const bary=[[1/3,1/3,1/3],[.65,.2,.15],[.15,.65,.2],[.2,.15,.65]];
 for(let t of triangles){let amount=Math.min(t.altitude*.035,Math.max(e*8,diameter(a.box)*1e-6));if(amount<=e*2)continue;
  for(let w of bary){let p=weighted(t.ps,...w);for(let s of [-1,1]){let q=add(p,mul(t.n,s*amount));if(!overlap(pointBox(q,e),b.box,0))continue;if(classifyPoint(q,b,e,budget)==='inside'&&classifyPoint(q,a,e,budget)==='inside')return q}}
 }return null
}
function candidateSample(m,contacts,side){
 let result=[],seen=new Set();for(let c of contacts){let t=c[side];if(!seen.has(t.id)){result.push(t);seen.add(t.id)}}
 // evenly sample up to 48 facets from the rest; this is deliberately bounded.
 let stride=Math.max(1,Math.floor(m.triangles.length/48));for(let i=0;i<m.triangles.length&&result.length<100;i+=stride){let t=m.triangles[i];if(!seen.has(t.id)){result.push(t);seen.add(t.id)}}return result
}
function checkPrepared(a,b,budget){
 const s=(status,evidence,extra={})=>({status,evidence,...extra});
 if(!a.valid||!b.valid)return s('unknown','invalid_geometry');
 const e=Math.max(a.eps,b.eps),d=widths(a.box,b.box);
 if(d.some(x=>x<-e))return s('disjoint','aabb_separated',{epsilon:e});
 let surf=surfaceContacts(a,b,e,budget);
 if(!a.closed||!b.closed){if(surf.count)return s('unknown','open_mesh_contact',{surfaceContacts:surf.count,epsilon:e});
   return s('unknown','open_mesh',{epsilon:e})}
 if(surf.crossing)return s('overlap','transverse_surface_crossing',{surfaceContacts:surf.count,epsilon:e});
 if(!surf.count){
  let all=[...a.representatives.map(p=>[p,b]),...b.representatives.map(p=>[p,a])],ambiguous=false;
  for(let [p,m] of all){const v=classifyPoint(p,m,e,budget);if(v==='inside')return s('overlap','contained_component',{witness:p,epsilon:e});if(v!=='outside')ambiguous=true}
  return ambiguous?s('unknown','ambiguous_containment',{epsilon:e}):s('disjoint','separated_surfaces_and_components',{epsilon:e})
 }
 // AABB meeting at a plane/edge only cannot have positive volume overlap.
 if(d.some(x=>x<=e))return s('touching','boundary_only_axis',{surfaceContacts:surf.count,epsilon:e});
 let p=interiorWitness(a,b,candidateSample(a,surf.contacts,'a'),e,budget)||interiorWitness(b,a,candidateSample(b,surf.contacts,'b'),e,budget);
 if(p)return s('overlap','interior_witness',{witness:p,surfaceContacts:surf.count,epsilon:e});
 // Boundary detection is real, but bounded sampling cannot certify the absence
 // of extremely small or coincident-feature penetration. Report that distinction.
 return s('touching','boundary_detected_no_witness',{surfaceContacts:surf.count,epsilon:e});
}
function screenAssembly(input,options={}){
 const opts={maxTriangles:Math.min(80000,Math.max(10,options.maxTriangles??75000)),maxPartTriangles:Math.min(60000,options.maxPartTriangles??40000),maxParts:Math.min(60,options.maxParts??32),maxTests:Math.min(1e6,options.maxTests??350000),maxMs:Math.min(5000,options.maxMs??1800)};
 const meshes=input.filter(m=>!m.visualOnly),start=Date.now(),pairs=[],total=meshes.reduce((n,m)=>n+(m.t?.length||0),0),summary={overlap:0,touching:0,disjoint:0,unknown:0};
 let groupMap=new Map();for(let i=0;i<meshes.length;i++){let m=meshes[i],key=m.groupId==null?'single:'+i:'group:'+m.groupId;if(!groupMap.has(key))groupMap.set(key,{name:String(m.groupName||m.name||'Part '+(i+1)),members:[]});groupMap.get(key).members.push(i)}
 let groups=[...groupMap.values()],meta={parts:groups.length,meshCount:meshes.length};
 if(groups.length<2)return {pairs,summary,complete:true,status:'not_enough_parts',...meta,tests:0,elapsedMs:Date.now()-start};
 if(groups.length>opts.maxParts||meshes.length>96||total>opts.maxTriangles||meshes.some(m=>(m.t?.length||0)>opts.maxPartTriangles))return {pairs,summary,complete:false,status:'limit',...meta,tests:0,elapsedMs:Date.now()-start};
 const prep=meshes.map(prepare),budget=new Budget(opts.maxTests,opts.maxMs),names=meshes.map((m,i)=>({index:i,name:String(m.name||'Part '+(i+1)),triangles:m.t?.length||0,closed:prep[i].closed??false,components:prep[i].components??0,invalid:prep[i].invalid??0,open:prep[i].open??0,winding:prep[i].winding??0})),priority={disjoint:0,touching:1,unknown:2,overlap:3};
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
  let before=budget.n,best=null,checked=0,memberPairs=groups[i].members.length*groups[j].members.length;
  // A material/component mesh within the same top-level part is intentional,
  // not an independent inter-part collision. Only cross-group pairs are tested.
  outer:for(let a of groups[i].members)for(let b of groups[j].members){let r;
   try{r=budget.exhausted?{status:'unknown',evidence:'budget'}:checkPrepared(prep[a],prep[b],budget)}catch(err){r={status:'unknown',evidence:budget.exhausted?'budget':'numerical_error'}}
   checked++;if(!best||priority[r.status]>priority[best.status])best={...r,meshA:names[a].name,meshB:names[b].name};
   if(best.status==='overlap')break outer;
  }
  let result=best||{status:'unknown',evidence:'invalid_geometry'};summary[result.status]++;pairs.push({i,j,a:groups[i].name,b:groups[j].name,...result,memberPairs,checked,tests:budget.n-before})
 }
 return {pairs,summary,...meta,groups,meshes:names,complete:!budget.exhausted,status:budget.exhausted?'budget':'done',tests:budget.n,elapsedMs:Date.now()-start}
}
let api={screenAssembly};if(typeof module!=='undefined')module.exports=api;root.PrintFitCollision=api;
})(typeof window!=='undefined'?window:globalThis);
