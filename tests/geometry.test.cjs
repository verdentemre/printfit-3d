const G=require('../engine.js'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const p={w:174,h:210,b:18,d:7.3,c:.3,back:4.3,lip:2.2,photo:.3},d=G.generate(p);
assert.deepEqual(G.bounds([d.parts[0]]).size,[174,210,7.3]);
assert(Math.abs(d.metrics.gap-.5)<1e-8);assert.equal(d.metrics.clearance,.3);
assert.equal(d.metrics.openingW,138);assert.equal(d.metrics.cavityW,144);
assert(Math.abs(d.metrics.backW-143.4)<1e-8);
for(const m of d.parts.filter(x=>!x.visualOnly)){const q=G.meshCheck(m);assert.equal(q.open,0);assert.equal(q.invalid,0);assert.equal(q.winding,0);assert.equal(q.components,1);assert(q.volume>0)}
assert(!G.generate({...p,w:280}).metrics.fit);
assert(G.generate({...p,back:5.4}).metrics.gap<0);
assert.throws(()=>G.generate({...p,w:30,b:18}));
assert.equal(G.bounds([G.generate({...p,w:192}).parts[0]]).size[0],192);
const ascii=Buffer.from('solid x\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid x');
const buf=ascii.buffer.slice(ascii.byteOffset,ascii.byteOffset+ascii.byteLength);assert.equal(G.importSTL(buf,'test')[0].t.length,1);
fs.writeFileSync(path.join(__dirname,'demo-test.3mf'),G.export3mf(d.parts));
console.log('PASS: dimensions, nominal clearance, collision warning, fit, manifold edges, STL ASCII import, 3MF export written.');
