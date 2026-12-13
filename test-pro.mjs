import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {WEBKITTY_REVISION,NEXHEN_SHA256} from './build-pro.mjs';
const require=createRequire(import.meta.url);
const {boot}=require('./test-routing.cjs');
const out='_public',read=f=>fs.readFileSync(path.join(out,f),'utf8');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=read('index.html'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
assert(!html.includes('<script src='),'published interface is self-contained');
assert(html.includes("'sha256-"+crypto.createHash('sha256').update(script).digest('base64')+"'"),'CSP matches the compiled script');
assert.equal(JSON.parse(read('interface.json')).sha256,digest(html),'offline digest matches published page');
assert.equal(read('test.html'),html);
assert(read('offline.html').includes('manifest="interface.appcache"'));
assert(read('interface.appcache').includes(digest(read('offline.html'))));
for(const ua of ['PlayStation 4 10.50','PlayStation 4 12.52','PlayStation 4 13.04']){
 const page=boot(ua,html);
 assert(page.links().includes('webkitty/'));page.advance(120000);
 assert.equal(page.navigations.length,1,'compiled page retains functional routing');
}
const ps5=boot('PlayStation 5 10.50',html);ps5.advance(120000);assert.equal(ps5.navigations.length,0);
const entry=read('nexhen-entry.js');
for(const [ua,hash,expected] of [['PlayStation 4 10.50','#nexhen',true],['PlayStation 5 10.50','#nexhen',false],['Windows','#nexhen',false],['PlayStation 4 10.50','',false]]){
 const saved={existing:'kept'},storage={setItem:(k,v)=>{saved[k]=v;}};
 vm.runInNewContext(entry,{navigator:{userAgent:ua},location:{hash},localStorage:storage,sessionStorage:storage});
 assert.equal(saved['sada-pro-webkitty:jailbreakFlavor'],expected?'nexHEN':undefined);
 assert.equal(saved.existing,'kept');
 if(expected)assert.equal(saved['sada-pro-webkitty:autoJb'],'false');
}
const webkitty=read('webkitty/index.html');
assert(webkitty.includes('var goToHttps = false &&'));
assert(webkitty.includes('../nexhen-entry.js'));
assert(webkitty.includes('WebKitty by ArabPixel'));
assert(read('webkitty/includes/js/HENs.js').includes("HEN_BASE_PATH + 'nexHEN-ps4.bin'"));
assert(read('webkitty/includes/js/storage.js').includes("localStorage.getItem('sada-pro-webkitty:' + key)"));
assert.equal(digest(fs.readFileSync(path.join(out,'webkitty/includes/payloads/HEN/nexHEN-ps4.bin'))),NEXHEN_SHA256);
assert.equal(JSON.parse(read('webkitty-status.json')).commit,WEBKITTY_REVISION);
assert(fs.statSync(path.join(out,'webkitty/LICENSE')).size>1000);
for(const match of webkitty.matchAll(/<script\s+src="([^"]+)"/g)){
 if(match[1].includes('scriptPath'))continue; // document.write selects the legacy or modern script.
 const target=path.resolve(out,'webkitty',match[1]);
 assert(fs.statSync(target).isFile(),'WebKitty script exists: '+match[1]);
}
for(const script of ['jailbreak.js','jailbreak-legacy.js'])assert(fs.statSync(path.join(out,'webkitty/includes/js',script)).isFile());
const manifests=fs.readdirSync(path.join(out,'webkitty/includes/caches/manifest'));
let count=0;
for(const name of manifests){
 const file=path.join(out,'webkitty/includes/caches/manifest',name),body=fs.readFileSync(file,'utf8');
 assert(body.startsWith('CACHE MANIFEST'));
 let section='CACHE';
 for(const raw of body.split(/\r?\n/).slice(1)){
  const line=raw.trim();if(!line||line.startsWith('#'))continue;
  if(/^(CACHE|NETWORK|FALLBACK|SETTINGS):$/.test(line)){section=line.slice(0,-1);continue;}
  if(section!=='CACHE'||/^(https?:|data:)/i.test(line))continue;
  const target=path.resolve(path.dirname(file),line.split(/[?#]/)[0]);
  assert(target.startsWith(path.resolve(out)+path.sep),'cache entry stays in publication');
  assert(fs.existsSync(target),'cache dependency exists: '+name+': '+line);count++;
 }
}
const workflow=fs.readFileSync('.github/workflows/pro-pages.yml','utf8');
assert(workflow.includes('pull_request:')&&workflow.includes('17 */6 * * *'));
assert(workflow.includes("github.event_name != 'pull_request'"));
assert(workflow.includes('node build-pro.mjs upstream-webkitty')&&workflow.includes('path: _public'));
console.log('PASS: published interface/CSP/offline digests, real host bundle, nexHEN hash, isolated settings, '+count+' cache entries and deployment workflow');

