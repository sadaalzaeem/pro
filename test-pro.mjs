import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const entry=fs.readFileSync('nexhen-entry.js','utf8');
for(const [ua,hash,expected] of [['PlayStation 4 10.50','#nexhen',true],['PlayStation 5 10.50','#nexhen',false],['Windows','#nexhen',false],['PlayStation 4 10.50','',false]]){
 const saved={existing:'kept'};const storage={setItem:(k,v)=>{saved[k]=v;}};
 vm.runInNewContext(entry,{navigator:{userAgent:ua},location:{hash},localStorage:storage,sessionStorage:storage});
 assert.equal(saved['sada-pro-webkitty:jailbreakFlavor'],expected?'nexHEN':undefined);
 assert.equal(saved.existing,'kept');
 if(expected)assert.equal(saved['sada-pro-webkitty:autoJb'],'false');
}
const manifest=JSON.parse(fs.readFileSync('_site/asset-manifest.json'));
for(const f of manifest.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync('_site/'+f.path)).digest('hex'),f.sha256);
const index=fs.readFileSync('_site/webkitty/index.html','utf8');
assert.ok(index.includes('var goToHttps = false &&'));
assert.ok(index.includes('../nexhen-entry.js'));
const hens=fs.readFileSync('_site/webkitty/includes/js/HENs.js','utf8');
assert.ok(hens.includes("HEN_BASE_PATH + 'nexHEN-ps4.bin'"));
const storage=fs.readFileSync('_site/webkitty/includes/js/storage.js','utf8');
assert.ok(storage.includes("localStorage.getItem('sada-pro-webkitty:' + key)"));
console.log('PASS: device gating, explicit selection, storage isolation, launch path, HTTPS retention, interface integrity');
