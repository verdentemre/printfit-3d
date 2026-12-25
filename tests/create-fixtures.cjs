/* Generates only simple, original test solids; no external or customer models. */
const fs=require('node:fs'),path=require('node:path'),G=require('../engine.js');
const out=process.argv[2]||path.join(__dirname,'fixtures');fs.mkdirSync(out,{recursive:true});
function cube(name,x){return {name,color:'#7daeb0',v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>[x+p[0]*5,p[1]*5,p[2]*5]),t:[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]]}}
function stl(m){return 'solid '+m.name+'\n'+m.t.map(tri=>' facet normal 0 0 0\n outer loop\n'+tri.map(i=>' vertex '+m.v[i].join(' ')).join('\n')+'\n endloop\n endfacet').join('\n')+'\nendsolid '+m.name+'\n'}
let a=cube('Cube_A',0);
for(let [label,dx] of [['separate',14],['touching',10],['overlap',7]]){let b=cube('Cube_B',dx);fs.writeFileSync(path.join(out,label+'.3mf'),G.export3mf([a,b],'en-US'));fs.writeFileSync(path.join(out,label+'-B.stl'),stl(b))}
fs.writeFileSync(path.join(out,'Cube-A.stl'),stl(a));
console.log('Generated three two-object 3MFs and STL fixtures in',out);
