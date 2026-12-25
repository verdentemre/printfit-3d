const assert=require('node:assert/strict'),R=require('../raster.js');
const face=(poly,depths,color,group,priority)=>({poly,depths,color,group,priority});
const quad=(x0,y0,x1,y1,z,c,g,p)=>[face([[x0,y0],[x1,y0],[x1,y1]],[z,z,z],c,g,p),face([[x0,y0],[x1,y1],[x0,y1]],[z,z,z],c,g,p)];
function pixel(a,w,x,y){return Array.from(a.slice((y*w+x)*4,(y*w+x)*4+4))}
let b=R.createBuffers(80,80);
let base=quad(0,0,80,80,5,'#cc0000',0,-8),detail=quad(20,20,60,60,4.999,'#ffffff',0,-1),other=quad(22,22,30,30,5.1,'#0000aa',1,-20);
let p=R.render([...base,...detail,...other],b);assert.deepEqual(pixel(p,80,15,15),[204,0,0,255]);assert.deepEqual(pixel(p,80,40,40),[255,255,255,255]);assert.deepEqual(pixel(p,80,25,25),[0,0,170,255]);
p=R.render([...detail,...base,...other],b);assert.deepEqual(pixel(p,80,40,40),[255,255,255,255]);assert.deepEqual(pixel(p,80,25,25),[0,0,170,255]);
// A true difference of 0.05 mm must occlude even finer detail.
p=R.render([...base,...quad(20,20,60,60,4.95,'#ffffff',0,10)],b);assert.deepEqual(pixel(p,80,40,40),[204,0,0,255]);
// Crossing triangles use per-pixel depth, not average-face depth sorting.
p=R.render([face([[5,5],[75,5],[75,75]],[2,10,10],'#ffffff',0,1),...quad(0,0,80,80,6,'#cc0000',1,2)],b);assert.deepEqual(pixel(p,80,15,10),[204,0,0,255]);assert.deepEqual(pixel(p,80,70,30),[255,255,255,255]);
// Dense raised labels: thousands of boxes, all features considered; no decimation.
let faces=quad(0,0,80,80,3,'#cc0000',0,-10),count=0;for(let y=2;y<78;y+=2)for(let x=2;x<78;x+=2){if((x*13+y*11)%7<3){faces.push(...quad(x,y,x+1,y+1,3.6,'#ffffff',0,10));count++}}
p=R.render(faces,b);assert(count>500);let white=0;for(let i=0;i<p.length;i+=4)if(p[i]===255&&p[i+1]===255)white++;assert.equal(white,count);console.log('PASS: depth order independent, coplanar material priority, true depth occlusion, crossing triangles, '+count+' fine features rendered.');
