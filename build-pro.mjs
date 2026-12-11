import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const upstream=process.argv[2] || '../webkitty-review';
const out='_site';
fs.mkdirSync(out,{recursive:true});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const payload=fs.readFileSync(path.join(upstream,'includes/payloads/HEN/nexHEN-ps4.bin'));
if(hash(payload)!=='d871344be1fee78cf1318d1bf3b056080d3e19114a0626a44f4e63d57c8efd4f')throw Error('Unexpected nexHEN payload');
for(const name of fs.readdirSync('.'))if(/\.(html|css|js|json|png|appcache)$/.test(name)&&!['fix.cjs','integrate.cjs'].includes(name))fs.copyFileSync(name,path.join(out,name));
fs.cpSync(upstream,path.join(out,'webkitty'),{recursive:true,filter:p=>!p.split(path.sep).includes('.git')&&!p.split(path.sep).includes('.github')});
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(js|mjs|html)$/.test(p)){let s=fs.readFileSync(p,'utf8');s=s.replace(/((?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\()/g,"$1'sada-pro-webkitty:' + ");fs.writeFileSync(p,s);}}}
walk(path.join(out,'webkitty'));
let index=fs.readFileSync(path.join(out,'webkitty/index.html'),'utf8');
// Keep this HTTPS deployment on PRO. Local network bin/ELF sending remains unavailable over HTTPS.
index=index.replace('var goToHttps =', 'var goToHttps = false &&');
index=index.replace('<head>','<head><script src="../nexhen-entry.js"></script>');
index=index.replace('<body class=', '<body class=');
index=index.replace('<main class="mainContainer">','<p style="text-align:center;color:white"><a href="../">SADA HOST PRO</a> · WebKitty by ArabPixel · nexHEN by ItsJokerZz · <a href="https://github.com/sadaalzaeem/pro">Modified source and build</a> · BY EISSA SALEH</p><main class="mainContainer">');
fs.writeFileSync(path.join(out,'webkitty/index.html'),index);
fs.copyFileSync('nexhen-entry.js',path.join(out,'nexhen-entry.js'));
const manifest=JSON.parse(fs.readFileSync(path.join(out,'asset-manifest.json'),'utf8').replace(/^\uFEFF/,''));
const cachePath=path.join(out,'interface.appcache');
fs.appendFileSync(cachePath,'\n# PRO nexHEN integration v1.05\n');
for(const f of manifest.files)f.sha256=hash(fs.readFileSync(path.join(out,f.path)));
manifest.version='pro-nexhen-'+hash(Buffer.from(JSON.stringify(manifest.files))).slice(0,16);
fs.writeFileSync(path.join(out,'asset-manifest.json'),JSON.stringify(manifest,null,2));
console.log('Built PRO with pinned WebKitty and verified nexHEN v1.05');
