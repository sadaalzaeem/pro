import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const WEBKITTY_REVISION='df37e9510f569dd1ae0923be3226b85a724e9c1c';
export const NEXHEN_SHA256='d871344be1fee78cf1318d1bf3b056080d3e19114a0626a44f4e63d57c8efd4f';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');

export function buildPro(upstream,out='_public') {
 for(const name of ['index.html','sw.js','interface.json']) {
  if(!fs.statSync(path.join(out,name)).isFile())throw Error('Build the interface first: '+name);
 }
 const payload=fs.readFileSync(path.join(upstream,'includes/payloads/HEN/nexHEN-ps4.bin'));
 if(hash(payload)!==NEXHEN_SHA256)throw Error('Unexpected nexHEN payload');
 const target=path.join(out,'webkitty');
 if(fs.existsSync(target))throw Error('WebKitty output already exists');
 fs.cpSync(upstream,target,{recursive:true,filter:p=>!p.split(path.sep).some(s=>['.git','.github','node_modules'].includes(s))});
 function walk(dir) {
  for(const e of fs.readdirSync(dir,{withFileTypes:true})) {
   const p=path.join(dir,e.name);
   if(e.isDirectory())walk(p);
   else if(/\.(js|mjs|html)$/.test(p)) {
    const code=fs.readFileSync(p,'utf8').replace(/((?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\()/g,"$1'sada-pro-webkitty:' + ");
    fs.writeFileSync(p,code);
   }
  }
 }
 walk(target);
 const entry=path.join(target,'index.html');
 let html=fs.readFileSync(entry,'utf8');
 if(!html.includes('var goToHttps ='))throw Error('WebKitty redirect hook changed');
 html=html.replace('var goToHttps =','var goToHttps = false &&');
 html=html.replace('<head>','<head><script src="../nexhen-entry.js"></script>');
 const main='<main class="mainContainer">';
 if(!html.includes(main))throw Error('WebKitty layout hook changed');
 html=html.replace(main,'<p style="text-align:center;color:white"><a href="../">SADA HOST PRO</a> · WebKitty by ArabPixel · nexHEN by ItsJokerZz · <a href="https://github.com/sadaalzaeem/pro">Modified source and build</a> · BY EISSA SALEH</p>'+main);
 fs.writeFileSync(entry,html);
 fs.copyFileSync('nexhen-entry.js',path.join(out,'nexhen-entry.js'));
 if(!fs.existsSync(path.join(target,'LICENSE')))throw Error('WebKitty license missing');
 fs.writeFileSync(path.join(out,'webkitty-status.json'),JSON.stringify({
  source:'https://github.com/ArabPixel/WebKitty',commit:WEBKITTY_REVISION,
  nexhen:'v1.05',sha256:NEXHEN_SHA256,builtAt:new Date().toISOString()
 },null,2));
 fs.writeFileSync(path.join(out,'.nojekyll'),'');
 console.log('Built PRO interface with pinned WebKitty and verified nexHEN v1.05');
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 buildPro(process.argv[2]||'upstream-webkitty',process.argv[3]||'_public');
}

