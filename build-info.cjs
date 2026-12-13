'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const read=f=>{assert(fs.lstatSync(f).isFile());return fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')};
const sourceHtml=read('index.html'),worker=read('sw.js');
const digest=(s,enc='hex')=>crypto.createHash('sha256').update(s).digest(enc);
const scripts=Array.from(sourceHtml.matchAll(/<script>([\s\S]*?)<\/script>/gi));
assert.equal(scripts.length,1);
const js=scripts[0][1];
new (require('node:vm').Script)(js);
assert(sourceHtml.includes("script-src 'self' 'sha256-"+digest(js,'base64')+"'"));
const modules=['core.js','compatibility.js','launch.js'];
const external=Array.from(sourceHtml.matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1]);
assert.deepEqual(external,modules);
// Publish one self-contained page so saved interfaces keep routing offline too.
let html=sourceHtml.replace(/<script src="[^"]+"><\/script>\n?/g,'');
html=html.replace('<script>',()=>'<script>'+modules.map(read).join('\n')+'\n');
const bundled=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new (require('node:vm').Script)(bundled);
html=html.replace(/script-src 'self' 'sha256-[^']+'/,"script-src 'sha256-"+digest(bundled,'base64')+"'");
assert(html.includes("connect-src 'self'")&&html.includes("worker-src 'self'"));
assert(html.includes('BY EISSA SALEH')&&html.includes('id="hub"'));
assert(!/<(?:iframe|embed|object|form|link|script\s)/i.test(html));
assert(worker.includes('X-PRO-Digest')&&!worker.includes('importScripts'));
new (require('node:vm').Script)(worker);
const blog='https://blog.playstation.com/';
async function request(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(14000),redirect:'error',headers:{'User-Agent':'SADA-PRO-public-news/1.0'}});
 if(!r.ok)throw Error('HTTP '+r.status);
 const t=await r.text();if(t.length>5000000)throw Error('size');return t;
}
function plain(t){
 return t.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&').replace(/&#8217;/g,"'").replace(/&#8211;/g,'–').replace(/\s+/g,' ').trim();
}
async function release(p){
 try{
 const page=await request('https://www.playstation.com/en-us/support/hardware/'+p+'/system-software-info/');
 const found=plain(page).match(/\bVersion\s*:\s*([0-9]{1,4}(?:[.-][0-9]{1,4}){1,6})(?![\d.-])/i);
 if(found)return {state:'ok',version:found[1]};
 return {state:'partial'};
 }catch(e){console.warn(p,e.message);return {state:'error'}}
}
async function latest(){
 try{
 const data=await request(blog+'feed/'),posts=[];
 for(const [,record] of data.matchAll(/<item>([\s\S]*?)<\/item>/gi)){
  const field=name=>(record.split('<'+name+'>')[1]||'').split('</'+name+'>')[0].trim();
  const title=plain(field('title').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')).slice(0,150);
  const url=field('link'),date=Date.parse(field('pubDate'));
  if(url.startsWith(blog)&&date&&title)posts.push({url,title,date});
  if(posts.length>=4)break;
 }
 if(posts.length)return {posts,blog:{state:'ok'}};
 }catch(e){console.warn('feed',e.message)}
 try{
 const data=await request(blog),posts=[],seen=new Set();
 for(const [,url,ymd,body] of data.matchAll(/<a\b[^>]*href="(https:\/\/blog\.playstation\.com\/(\d{4}\/\d\d\/\d\d)\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
  const title=plain(body);if(seen.has(url)||title.length<10||title.length>150)continue;
  seen.add(url);const date=Date.parse(ymd.replaceAll('/','-')+'T00:00:00Z');
  if(date)posts.push({url,title,date,day:true});if(posts.length>=4)break;
 }
 return {posts,blog:{state:posts.length?'ok':'partial'}};
 }catch(e){console.warn('blog',e.message);return {blog:{state:'error'}}}
}
async function main(){
 const [ps4,ps5,news]=await Promise.all([release('ps4'),release('ps5'),latest()]);
 const at=Date.now(),slot=21600000,offset=1020000;
 const snapshot={ps4,ps5,...news,at,next:(Math.floor((at-offset)/slot)+1)*slot+offset};
 if(/^\d+$/.test(process.env.GITHUB_RUN_ID))snapshot.run='https://github.com/sadaalzaeem/pro/actions/runs/'+process.env.GITHUB_RUN_ID;
 console.log('Sources:',ps4,ps5,news.blog);
 const published=html.replace('id="snapshot" content="%7B%7D"','id="snapshot" content="'+encodeURIComponent(JSON.stringify(snapshot))+'"');
 assert.notEqual(html,published);
 fs.mkdirSync('_public');
 function write(f,s){fs.writeFileSync('_public/'+f,s)}
 write('index.html',published);write('test.html',published);write('sw.js',worker);
 write('interface.json',JSON.stringify({sha256:digest(published)}));
 const old=published.replace('<html dir=', '<html manifest="interface.appcache" dir=');
 write('offline.html',old);
 write('interface.appcache','CACHE MANIFEST\n# '+digest(old)+'\nCACHE:\noffline.html\nNETWORK:\n*\n');
}
main().catch(e=>{console.error(e);process.exitCode=1});

