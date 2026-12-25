const assert=require('node:assert/strict');const C=require('../collision.js');const G=require('../engine.js');
function box(name,x,y,z,w=1,h=1,d=1){
 let a=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
 return {name,color:'#aaaabb',v:a.map(p=>[x+p[0]*w/2,y+p[1]*h/2,z+p[2]*d/2]),t:[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]]}
}
function rotate(m,angle,at=[0,0,0]){let c=Math.cos(angle),s=Math.sin(angle);return {...m,v:m.v.map(p=>[at[0]+(p[0]-at[0])*c-(p[1]-at[1])*s,at[1]+(p[0]-at[0])*s+(p[1]-at[1])*c,p[2]])}}
function result(a,b,expected,opts={}){let q=C.screenAssembly([a,b],opts);let r=q.pairs[0];console.log(a.name,b.name,r.status,r.evidence,r.tests+' tests');assert.equal(r.status,expected);return r}
const a=box('A',0,0,0,10,10,10);
result(a,box('AABB gap',14,0,0,10,10,10),'disjoint');
result(a,box('face contact',10,0,0,10,10,10),'touching');
result(a,box('edge contact',10,10,0,10,10,10),'touching');
result(a,box('vertex contact',10,10,10,10,10,10),'touching');
result(a,box('aligned partial overlap',8,0,0,10,10,10),'overlap');
result(a,box('aligned shallow overlap',9.999,0,0,10,10,10),'overlap');
result(a,box('identical',0,0,0,10,10,10),'overlap');
result(a,box('fully contained',0,0,0,2,2,2),'overlap');
result(a,rotate(box('transverse overlap',4,2,0,8,3,8),Math.PI/5,[4,2,0]),'overlap');
result(rotate(box('rotated A',0,0,0,10,1,10),Math.PI/4),rotate(box('rotated B',0,3,0,10,1,10),Math.PI/4,[0,3,0]),'disjoint');
let ar=rotate(box('rotated contact A',0,0,0,10,1,10),Math.PI/4),br=rotate(box('rotated contact B',-Math.sqrt(.5),Math.sqrt(.5),0,10,1,10),Math.PI/4,[-Math.sqrt(.5),Math.sqrt(.5),0]);result(ar,br,'touching');
const demo=G.generate({w:174,h:210,b:18,d:7.3,c:.3,back:4.3,lip:2.2,photo:.3});let dc=C.screenAssembly(demo.parts);assert.equal(dc.summary.disjoint,1);assert.equal(dc.parts,2);console.log('Frame and cover cavity:',dc.pairs[0]);
result(a,{...box('open contact',8,0,0,10,10,10),t:[[0,2,1]]},'unknown');
let bad=C.screenAssembly([a,{name:'bad',v:[[0,0,0]],t:[[0,1,2]]}]);assert.equal(bad.summary.unknown,1);
let limited=C.screenAssembly([a,box('big',0,0,0,1,1,1)],{maxTriangles:10});assert.equal(limited.status,'limit');assert.equal(limited.complete,false);
let budget=C.screenAssembly([a,box('budget',0,0,0,1,1,1)],{maxTests:1});assert.equal(budget.complete,false);assert.equal(budget.summary.unknown,1);
console.log('PASS: overlap, disjoint (including overlapping AABB), point/edge/face contact, rotated contact, containment, open/invalid mesh, budget and output limits.');
