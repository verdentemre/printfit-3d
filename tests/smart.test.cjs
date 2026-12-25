const assert=require('node:assert/strict'),S=require('../smart.js');
function make(loops,caps,offset=[0,0,0],n=32){const v=[],t=[];for(const [r,z] of loops)for(let i=0;i<n;i++){let a=2*Math.PI*i/n;v.push([offset[0]+r*Math.cos(a),offset[1]+r*Math.sin(a),offset[2]+z]);}for(let k=0;k<loops.length-1;k++){for(let i=0;i<n;i++){let j=(i+1)%n,a=k*n+i,b=k*n+j,c=(k+1)*n+j,d=(k+1)*n+i;t.push([a,b,c],[a,c,d]);}}if(caps){for(let i=1;i<n-1;i++){t.push([0,i+1,i]);let q=(loops.length-1)*n;t.push([q,q+i,q+i+1]);}}else{let q=(loops.length-1)*n;for(let i=0;i<n;i++){let j=(i+1)%n;t.push([q+i,q+j,j],[q+i,j,i]);}}return {v,t};}
const peg=(o,r=3)=>make([[8,0],[8,2],[r,2],[r,6]],true,o);
const hole=(o,r=3.2)=>make([[8,0],[8,5],[r,5],[r,0]],false,o);
const p=peg([0,0,0]),h=hole([25,8,15]);

const a=S.suggest([p],[h]);assert.equal(a.status,'suggestions');assert(a.candidates.some(c=>c.delta.every((x,i)=>Math.abs(x-[25,8,13][i])<.001)&&Math.abs(c.clearance-.2)<.001));
const b=S.suggest([p,peg([20,0,0])],[h,hole([45,8,15])]);assert.equal(b.candidates[0].matches.length,2);assert.equal(b.candidates[0].score,70);
assert.equal(S.suggest([p],[hole([25,8,15],2.8)]).status,'no-match');
assert.equal(S.suggest([p],[hole([25,8,15],4)]).status,'no-match');
assert.equal(S.suggest([p],[peg([25,8,15])]).status,'no-match');
assert.equal(S.suggest([{...p,t:p.t.slice(1)}],[h]).status,'no-match');
assert.equal(S.suggest(Array(33).fill(p),[h]).status,'limit');
console.log('PASS: circular peg/hole, two-pin translation, incompatible diameter, excessive gap, peg/peg, open surface, size limit');

if(process.env.SMART_FIXTURE){const fs=require('node:fs'),G=require('../engine.js');fs.writeFileSync(process.env.SMART_FIXTURE,G.export3mf([{...h,name:'Through-hole',color:'#6ca0ff',groupId:'fixed',groupName:'Through-hole'},{...p,name:'Peg',color:'#f4ab65',groupId:'moving',groupName:'Peg'}]));}

const blind=(o,r=3.2,depth=5)=>{const m=make([[8,0],[8,depth+2],[r,depth+2],[r,2]],true,[0,0,0]);return {v:m.v.map(([x,y,z])=>[o[0]+x,o[1]+y,o[2]+depth+2-z]),t:m.t.map(([a,b,c])=>[a,c,b])}};
const bh=blind([25,8,15],3.2,5);const br=S.suggest([p],[bh]);assert.equal(br.status,'suggestions');assert(br.candidates.some(c=>c.delta.every((x,i)=>Math.abs(x-[25,8,13][i])<.001)&&Math.abs(c.clearance-.2)<.001));
assert.equal(S.suggest([p,peg([20,0,0])],[bh,blind([45,8,15])]).candidates[0].matches.length,2);
assert.equal(S.suggest([p],[blind([25,8,15],3.2,2)]).status,'no-match');
assert.equal(S.suggest([p],[blind([25,8,15],2.8,5)]).status,'no-match');
console.log('PASS: blind bore, two matched blind bores, insufficient depth and incompatible diameter');

assert.equal(S.rotations().length,24);for(const r of S.rotations()){const a=S.matrix(S.euler(r.M));assert(a.every((v,i)=>v.every((x,j)=>Math.abs(x-r.M[i][j])<1e-6)))}
const turned={v:bh.v.map(([x,y,z])=>[x,-z,y]),t:bh.t};const turn=S.suggest([p],[turned]);assert.equal(turn.status,'suggestions');assert(turn.candidates.some(c=>c.rotation.some(x=>Math.abs(x)===90)));
const rectangle=(loops,caps=true)=>{const v=[],t=[];for(const [w,h,z] of loops)v.push([-w/2,-h/2,z],[w/2,-h/2,z],[w/2,h/2,z],[-w/2,h/2,z]);for(let k=0;k<loops.length-1;k++)for(let i=0;i<4;i++){const j=(i+1)%4,a=k*4+i,b=k*4+j,c=(k+1)*4+j,d=(k+1)*4+i;t.push([a,b,c],[a,c,d])}if(caps){t.push([0,2,1],[0,3,2]);let q=(loops.length-1)*4;t.push([q,q+1,q+2],[q,q+2,q+3])}return {v,t}};
const plate=rectangle([[19.6,9.6,0],[19.6,9.6,1]]);
const recess=rectangle([[30,20,0],[30,20,4],[20,10,4],[20,10,2]]);
const rect=S.suggest([plate],[recess]);assert.equal(rect.status,'suggestions');assert(rect.candidates.some(c=>c.matches.some(m=>m.shape==='rect'&&m.kind==='seat'&&Math.abs(m.clearance-.2)<.001)));
const disc=make([[3,0],[3,1]],true,[0,0,0]);assert.equal(S.suggest([disc],[bh]).status,'suggestions');
const largePlate=rectangle([[22,12,0],[22,12,1]]);assert.equal(S.suggest([largePlate],[recess]).status,'no-match');
console.log('PASS: 24 proper orientations and Euler round-trip, rotated peg, round seat, rectangular recess, oversize plate rejected');
