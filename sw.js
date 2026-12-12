'use strict';
const root=self.registration.scope;
const id='sada-info-1-'+root;
const page=new URL('index.html',root).href;
const allowed=[root,page,new URL('test.html',root).href];
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function hash(bytes){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(b=>('0'+b.toString(16)).slice(-2)).join('');
}
async function verified(){
 const r=await (await caches.open(id)).match(page);
 if(!r||await hash(await r.clone().arrayBuffer())!==r.headers.get('X-PRO-Digest'))return null;
 return r;
}
async function save(){
 const info=await fetch(new URL('interface.json',root).href,{cache:'no-store',redirect:'error'});
 if(!info.ok)throw Error('manifest');
 const digest=(await info.json()).sha256;
 const r=await fetch(page,{cache:'no-store',redirect:'error'});
 if(!r.ok)throw Error('network');
 const bytes=await r.arrayBuffer();
 if(await hash(bytes)!==digest)throw Error('digest');
 const headers=new Headers({'Content-Type':'text/html; charset=utf-8','X-PRO-Digest':digest,'X-PRO-Date':String(Date.now())});
 await (await caches.open(id)).put(page,new Response(bytes,{headers}));
}
self.addEventListener('message',e=>{
 const port=e.ports[0],type=e.data&&e.data.type;
 if(!port||!['SAVE_INFO','CHECK_INFO'].includes(type))return;
 e.waitUntil((async()=>{
  let error=false,r;
  try{if(type==='SAVE_INFO')await save()}catch(_){error=true}
  try{r=await verified()}catch(_){error=true}
  port.postMessage({error:error||(!r&&type==='SAVE_INFO'),at:r?Number(r.headers.get('X-PRO-Date')):null});
 })());
});
self.addEventListener('fetch',e=>{
 const url=e.request.url.split('?')[0];
 if(e.request.mode!=='navigate'||!allowed.includes(url))return;
 e.respondWith((async()=>{
  let response;
  try{response=await fetch(e.request);if(response.ok||response.status<500)return response}catch(_){}
  return await verified()||response||Response.error();
 })());
});
