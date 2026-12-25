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
