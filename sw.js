'use strict';
var SCOPE=self.registration.scope, PREFIX='sada-pro-v2-'+encodeURIComponent(SCOPE)+'-', META=PREFIX+'meta',busy=false;
function url(path){return new URL(path,SCOPE).href;}function send(client,data){if(client)client.postMessage(data);}
async function active(){var m=await caches.open(META),r=await m.match(url('__active'));return r?await r.json():null;}
async function complete(state){if(!state||!state.files)return false;var c=await caches.open(state.id);for(var i=0;i<state.files.length;i++)if(!await c.match(url(state.files[i])))return false;return true;}
async function check(client){var a=await active();if(await complete(a))send(client,{type:'READY',at:a.at});}
async function update(client){if(busy){send(client,{type:'ERROR',code:'BUSY'});return;}busy=true;var id=null;try{
 var mr=await fetch(url('asset-manifest.json'),{cache:'no-store'});if(!mr.ok||mr.redirected)throw Error('MANIFEST');var manifest=await mr.json();
 if(!/^[a-f0-9]{64}$/.test(manifest.version)||!Array.isArray(manifest.files)||!manifest.files.length)throw Error('SCHEMA');
 if(manifest.files.some(function(f){return !/^[a-zA-Z0-9_.\/-]+$/.test(f.path)||f.path.indexOf('..')!==-1||f.path[0]==='/'||!/^([a-f0-9]{64})$/.test(f.sha256);}))throw Error('PATH');
 var prev=await active();if(prev&&prev.version===manifest.version&&await complete(prev)){send(client,{type:'READY',at:prev.at});return;}
 id=PREFIX+manifest.version+'-'+Date.now();var cache=await caches.open(id);
 for(var i=0;i<manifest.files.length;i++){var f=manifest.files[i],r=await fetch(url(f.path),{cache:'no-store'});if(!r.ok||r.redirected)throw Error('HTTP');var bytes=await r.clone().arrayBuffer();var digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(function(b){return b.toString(16).padStart(2,'0');}).join('');if(digest!==f.sha256)throw Error('DIGEST');await cache.put(url(f.path),r);send(client,{type:'PROGRESS',percent:Math.floor((i+1)/manifest.files.length*99)});}
 var next={id:id,version:manifest.version,files:manifest.files.map(function(f){return f.path;}),at:new Date().toISOString()};if(!await complete(next))throw Error('INCOMPLETE');var meta=await caches.open(META);await meta.put(url('__active'),new Response(JSON.stringify(next)));send(client,{type:'READY',at:next.at});
 }catch(e){if(id)await caches.delete(id);send(client,{type:'ERROR',code:String(e.message)});}finally{busy=false;}}
self.addEventListener('install',function(){self.skipWaiting();});self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('message',function(e){if(e.data.type==='CHECK_INTERFACE')e.waitUntil(check(e.source));if(e.data.type==='CACHE_INTERFACE')e.waitUntil(update(e.source));});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;var u=new URL(e.request.url);if(u.origin!==new URL(SCOPE).origin||!u.href.startsWith(SCOPE))return;e.respondWith((async function(){var a=await active(),p=u.href.slice(SCOPE.length).split(/[?#]/)[0]||'index.html';if(a&&a.files.indexOf(p)!==-1){var c=await caches.open(a.id),hit=await c.match(url(p));if(hit)return hit;}return fetch(e.request);})());});

