const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('index.html','utf8');

function boot(ua,html=source) {
 const nodes=[],ids={},events={},intervals=[],navigations=[];
 let now=Date.parse('2026-12-13T09:00:00Z');
 class Element {
  constructor(tag,attrs={}){this.tagName=tag;this.attrs=attrs;this.children=[];this.hidden=Object.hasOwn(attrs,'hidden');this.disabled=false;this.offsetWidth=100;nodes.push(this);if(attrs.id)this.id=attrs.id;}
  set id(v){this.attrs.id=v;ids[v]=this;}get id(){return this.attrs.id;}
  set textContent(v){this.text=String(v);this.children=[];}get textContent(){return this.text||'';}
  appendChild(n){this.children.push(n);return n;}
  setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}
  focus(){doc.activeElement=this;}scrollIntoView(){}
 }
 const doc={documentElement:new Element('html'),activeElement:null,
  getElementById:id=>ids[id]||null,createElement:tag=>new Element(tag),
  querySelectorAll:selector=>selector==='[data-en]'?nodes.filter(n=>'data-en' in n.attrs):nodes.filter(n=>n.tagName==='button'||n.href),
  addEventListener:(name,fn)=>{events[name]=fn}};
 const markup=html.slice(0,html.indexOf('<script'));
 for(const m of markup.matchAll(/<([a-z][a-z0-9]*)\b([^<>]*?)>/gi)){
  const attrs={};for(const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';
  new Element(m[1],attrs);
 }
 const location={pathname:'/pro/'};Object.defineProperty(location,'href',{get:()=>navigations.at(-1)||'https://sadaalzaeem.github.io/pro/',set:v=>navigations.push(v)});
 const saved=new Map();const storage={setItem:(k,v)=>saved.set(k,String(v)),getItem:k=>saved.get(k)??null,removeItem:k=>saved.delete(k)};
 class Clock extends Date {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
 const context={document:doc,navigator:{userAgent:ua,onLine:true},location,Date:Clock,URL,console,localStorage:storage,
  setInterval:fn=>{intervals.push(fn);return intervals.length;},clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},
  addEventListener:()=>{},scrollTo:()=>{}};
 context.window=context;vm.createContext(context);
 if(html.includes('<script src='))for(const f of ['core.js','compatibility.js','launch.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f});
 const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInContext(inline,context,{filename:'PRO inline'});
 return {el:id=>ids[id],nodes,navigations,context,
  advance:ms=>{now+=ms;intervals.forEach(fn=>fn());},
  links:()=>nodes.filter(n=>n.href&&n.className==='button').map(n=>n.href)};
}

function test(){
 for(const version of ['10.50','12.52','13.04']){
  const page=boot('Mozilla/5.0 (PlayStation 4 '+version+')');
  assert.equal(page.el('version').textContent,version);
  assert.equal(page.el('timer').textContent,'02:00');
  assert.equal(page.el('launchWebKitty').hidden,false);
  assert.equal(page.el('launchWebKitty').href,'webkitty/');
  assert.equal(page.el('launch').href,'https://sadaalzaeem.github.io/sada-host/host/g2all/');
  assert(page.links().includes('webkitty/'));assert(page.links().includes('webkitty/#nexhen'));
  page.advance(119000);assert.equal(page.navigations.length,0);
  assert.equal(page.el('timer').textContent,'00:01');
  page.advance(1000);assert.deepEqual(page.navigations,['https://sadaalzaeem.github.io/sada-host/host/g2all/']);
  page.advance(5000);assert.equal(page.navigations.length,1,'redirect occurs once');
 }
 const cancelled=boot('PlayStation 4 10.50');cancelled.el('cancel').onclick();cancelled.advance(300000);
 assert.equal(cancelled.navigations.length,0);assert.equal(cancelled.el('timer').textContent,'—');
 const paused=boot('PlayStation 4 12.52');paused.advance(10000);paused.el('pause').onclick();paused.advance(300000);
 assert.equal(paused.navigations.length,0);paused.el('pause').onclick();paused.advance(110000);
 assert.equal(paused.navigations.length,1,'resuming keeps remaining time');
 const manual=boot('PlayStation 4 13.04');
 manual.el('launchWebKitty').onclick();manual.advance(300000);
 assert.equal(manual.navigations.length,0,'manual host selection stops the timer');
 const language=boot('PlayStation 4 10.50');language.el('language').onclick();
 assert(language.el('timerNote').textContent.includes('GamerHack'));assert(language.links().includes('webkitty/'));
 language.el('tb-HEN').onclick();language.advance(300000);assert.equal(language.navigations.length,0);
 for(const version of ['5.05','6.72','9.00','14.02']){
  const page=boot('PlayStation 4 '+version);
  assert(page.el('launch').href.endsWith(version==='6.72'?'host/672goldhen/':'host/g2all/'));
  page.advance(120000);assert.equal(page.navigations.length,0,'existing manual-only firmware stays manual');
  assert.equal(page.el('report').hidden,false);
 }
 for(const ua of ['Windows NT 10.0','PlayStation 4','PlayStation 4 99.99','PlayStation 5 10.50']){
  const page=boot(ua);assert.equal(page.el('launch').hidden,true);assert(!page.links().includes('webkitty/'));
  assert.equal(page.el('launchWebKitty').hidden,true);
  page.advance(120000);assert.equal(page.navigations.length,0);assert.equal(page.el('report').hidden,false);
 }
 console.log('PASS: firmware routing, real launch links, 120-second redirect, pause/resume, cancellation, language and PS5/unknown-device handling');
}
if(require.main===module)test();
module.exports={boot,test};
