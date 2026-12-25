'use strict';
importScripts('collision.js');
self.onmessage = ({data}) => {
 try { self.postMessage({id:data.id,result:self.PrintFitCollision.screenAssembly(data.parts)}) }
 catch (err) { self.postMessage({id:data.id,error:String(err?.message||err)}) }
};
