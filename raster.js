/* Deterministic orthographic software rasterizer for full-detail meshes.
 * Screen coordinates in pixels; depths in model millimetres, larger = nearer.
 * No triangle simplification. Same logical part near-coplanar material overlays
 * use a tiny tie tolerance (display only; geometry and collision are unchanged).
 */
(function(root){
'use strict';
function createBuffers(width,height){
 if(!(width>0&&height>0&&Number.isInteger(width)&&Number.isInteger(height))||width*height>4e6)throw Error('invalid_raster_size');
 let n=width*height;return {width,height,pixels:new Uint8ClampedArray(n*4),depth:new Float64Array(n),ownerDepth:new Float64Array(n),group:new Int32Array(n),priority:new Float64Array(n)}
}
function render(faces,buffers,options={}){
 let {width:w,height:h,pixels,depth,ownerDepth,group,priority}=buffers,eps=Math.max(0,Math.min(.01,options.materialTieMm??.003));pixels.fill(0);depth.fill(-Infinity);ownerDepth.fill(-Infinity);group.fill(-1);priority.fill(-Infinity);
 for(let face of faces){let [[x0,y0],[x1,y1],[x2,y2]]=face.poly,[z0,z1,z2]=face.depths,det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!Number.isFinite(det)||Math.abs(det)<1e-10)continue;
  let loX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),hiX=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5)),loY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),hiY=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));if(hiX<loX||hiY<loY)continue;
  const inv=1/det,rgb=typeof face.color==='number'?face.color:parseInt(String(face.color).replace(/^#/,'')||'0',16),r=(rgb>>16)&255,g=(rgb>>8)&255,b=rgb&255,id=Number.isInteger(face.group)?face.group:-2,rank=Number.isFinite(face.priority)?face.priority:0;
  const au=(y2-y0)*inv,av=-(y1-y0)*inv;
  for(let y=loY;y<=hiY;y++){
   let py=y+.5-y0,px=loX+.5-x0,u=(px*(y2-y0)-py*(x2-x0))*inv,v=((x1-x0)*py-(y1-y0)*px)*inv;
   for(let x=loX,idx=y*w+loX;x<=hiX;x++,idx++,u+=au,v+=av){
    if(u<-1e-7||v<-1e-7||u+v>1+1e-7)continue;
    let z=z0+(z1-z0)*u+(z2-z0)*v,old=depth[idx],same=group[idx]===id,tie=same&&Math.abs(z-old)<=eps;
    if(z<old-1e-8&&!tie)continue;
    // A closer surface wins if it is outside the display-only coplanar band.
    // Inside that band, prefer the smaller/explicit detail material, keeping
    // the closest physical depth separately so order does not drift.
    if(tie){depth[idx]=Math.max(old,z);if(ownerDepth[idx]<depth[idx]-eps){}else if(rank<priority[idx]||(rank===priority[idx]&&z<ownerDepth[idx]-1e-8))continue}
    else depth[idx]=z;
    group[idx]=id;priority[idx]=rank;ownerDepth[idx]=z;let k=idx*4;pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b;pixels[k+3]=255
   }
  }
 }
 return pixels
}
function pick(buffers,x,y,displayW,displayH){if(!buffers||!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=displayW||y>=displayH||displayW<=0||displayH<=0)return -1;const i=Math.floor(y/displayH*buffers.height)*buffers.width+Math.floor(x/displayW*buffers.width);return buffers.group[i]??-1}
function outline(buffers,selected,reference=-1){const {width:w,height:h,group,pixels}=buffers;if(selected<0&&reference<0)return pixels;for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++){let g=group[i];if(g<0||g!==selected&&g!==reference)continue;let edge=x<2||y<2||x>=w-2||y>=h-2||group[i-2]!==g||group[i+2]!==g||group[i-2*w]!==g||group[i+2*w]!==g;if(edge){let k=i*4;[pixels[k],pixels[k+1],pixels[k+2]]=g===selected?[105,220,255]:[255,204,107]}}return pixels}
const api={createBuffers,render,pick,outline};if(typeof module!=='undefined')module.exports=api;root.PrintFitRaster=api;
})(typeof window!=='undefined'?window:globalThis);
