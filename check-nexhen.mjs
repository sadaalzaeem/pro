import fs from 'node:fs';
const target=(process.argv[2]||'_public')+'/nexhen-status.json';
const pinned='v1.05';
try{
 const r=await fetch('https://api.github.com/repos/ItsJokerZz/nexHEN/releases/latest',{headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('GitHub HTTP '+r.status);
 const d=await r.json();
 if(!d.tag_name||!d.html_url.startsWith('https://github.com/ItsJokerZz/nexHEN/releases/'))throw Error('Invalid source');
 fs.writeFileSync(target,JSON.stringify({checkedAt:new Date().toISOString(),status:'ok',installed:pinned,latest:d.tag_name,publishedAt:d.published_at,url:d.html_url,pending:d.tag_name!==pinned,policy:'New executable releases require approval; this check updates information only.'}));
}catch(e){fs.writeFileSync(target,JSON.stringify({checkedAt:new Date().toISOString(),status:'error',installed:pinned,error:String(e.message)}));}

