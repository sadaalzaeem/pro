(function (root) {
 'use strict';
 function detect(ua) {ua=String(ua||'');var m=ua.match(/\bPlayStation\s*([45])[ \/]+(\d+(?:\.\d+)?)(?=[\s;)\/]|$)/i),f=ua.match(/\bPlayStation\s*([45])(?=[\s/;)]|$)/i);return {family:m?'PS'+m[1]:f?'PS'+f[1]:null,firmware:m?m[2]:null,model:null};}
 function compare(a,b){var x=String(a).split('.'),y=String(b).split('.');for(var i=0;i<Math.max(x.length,y.length);i++){var d=Number(x[i]||0)-Number(y[i]||0);if(d)return d<0?-1:1;}return 0;}
 function matchesFirmware(f,r){if(!f||!r)return false;if(r.versions)return r.versions.some(function(v){return compare(f,v)===0;});return !!(r.min&&r.max&&compare(f,r.min)>=0&&compare(f,r.max)<=0);}
 function claims(d,rs){return rs.filter(function(r){return r.family===d.family&&matchesFirmware(d.firmware,r.firmwareRule);});}
 function eligible(d,rs){return claims(d,rs).filter(function(r){return r.approved===true&&r.hardwareTested===true&&r.testReport&&r.approvedCommit&&r.stages&&['browser','kernel','hen','tool'].every(function(s){return r.stages[s]==='verified';})&&((d.model&&r.models&&r.models.indexOf(d.model)!==-1)||r.modelIndependentVerified===true)&&/^host\/(g2all|672goldhen)\/$/.test(r.path||'');});}
 function countdown(tick,done,clock){var n=120,active=true;tick(n);var timer=clock.setInterval(function(){if(!active)return;n--;if(!n){active=false;clock.clearInterval(timer);done();}else tick(n);},1000);return function(){active=false;clock.clearInterval(timer);};}
 function nextCheck(now){var d=new Date(now),c=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),0,17));while(c.getTime()<=d.getTime())c.setUTCHours(c.getUTCHours()+6);return c.toISOString();}
 function trialRoutes(d,rs){return claims(d,rs).filter(function(r){return d.family==='PS4'&&r.project==='GamerHack'&&/^host\/(g2all|672goldhen)\/$/.test(r.path||'');});}
 var api={trialRoutes:trialRoutes,detect:detect,compare:compare,matchesFirmware:matchesFirmware,claims:claims,eligible:eligible,countdown:countdown,nextCheck:nextCheck};if(typeof module==='object')module.exports=api;else root.SadaCore=api;
})(this);


