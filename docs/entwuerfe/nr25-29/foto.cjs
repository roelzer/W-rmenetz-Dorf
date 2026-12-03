const {pathToFileURL}=require('node:url');const W='/home/user/W-rmenetz-Dorf';
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {stand}=require('./stand.cjs');
const OUT=process.argv[2]||'.';
async function oeffnen(browser,url,g,st,opt={}){
 const ctx=await browser.newContext({viewport:{width:g.b,height:g.h},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:opt.reduziert?'reduce':'no-preference',serviceWorkers:'block'});
 await ctx.addInitScript(o=>{localStorage.setItem('waermedorf-spielstand-v1',o.t);localStorage.setItem('heatville-installation-ausgeblendet-bis-v1',String(Date.now()+864e5));localStorage.setItem('waermedorf-einstellungen-v1',JSON.stringify({weniger_bewegung:!!o.r,kw_anzeigen:true,sparmodus:false}));},{t:st.text,r:!!opt.reduziert});
 const p=await ctx.newPage();const fehler=[];p.on('pageerror',e=>fehler.push(e.message));
 await p.goto(url,{waitUntil:'load'});
 await p.waitForFunction(()=>!document.getElementById('vorspann'),null,{timeout:30000});
 await p.evaluate(async()=>{const m=await import('/src/render/kamera.ts');const a=m.Kamera.prototype.schluessel;m.Kamera.prototype.schluessel=function(...x){window.__kamera=this;return a.apply(this,x)};for(let i=0;i<100&&!window.__kamera;i++)await new Promise(r=>setTimeout(r,30));});
 await p.evaluate(()=>document.fonts.ready);
 return {ctx,p,fehler};
}
async function tippe(p,anfang){const z=await p.evaluate(a=>{const n=t=>(t||'').replace(/\s+/g,' ').trim();const k=[...document.querySelectorAll('button')].find(b=>b.offsetParent!==null&&(n(b.getAttribute('aria-label')).startsWith(a)||n(b.innerText).startsWith(a)));if(!k)return null;k.scrollIntoView({block:'nearest',behavior:'instant'});const r=k.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}},anfang);if(!z)return false;await p.touchscreen.tap(z.x,z.y);return true;}
const lage=(p,x,y)=>p.evaluate(([x,y])=>{const k=window.__kamera,c=document.querySelector('canvas').getBoundingClientRect();const [a,b]=k.mitte(x,y);return{x:c.left+a,y:c.top+b,zoom:k.zoom,tw:k.tw}},[x,y]);
async function zeichnen(p){await tippe(p,'Bauen');await p.waitForTimeout(600);
 if(!(await tippe(p,'Leitungen')))await tippe(p,'Netz');await p.waitForTimeout(400);
 const liste=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null).map(b=>(b.getAttribute('aria-label')||b.innerText).replace(/\s+/g,' ').trim().slice(0,30)));
 const ok=await tippe(p,'25er')||await p.evaluate(()=>{const k=[...document.querySelectorAll('button')].find(b=>/25er/.test(b.innerText));if(k){k.click();return true}return false});
 await p.waitForTimeout(800);await tippe(p,'Verstanden');await p.waitForTimeout(300);return ok?true:liste;}
module.exports={oeffnen,tippe,lage,zeichnen};
if(require.main===module)(async()=>{
 const vite=await import(pathToFileURL(require.resolve('vite',{paths:[W]})).href);
 const server=await vite.createServer({root:W,logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false}});await server.listen();const url=server.resolvedUrls.local[0];
 const st=await stand(server,{geplant:true});const browser=await chromium.launch();
 for(const g of [{b:844,h:390},{b:667,h:375}]){const s=await oeffnen(browser,url,g,st);
  await s.p.screenshot({path:`${OUT}/ist-${g.b}-normal.png`});
  const ok=await zeichnen(s.p);console.log('zeichnen',ok,await lage(s.p,10,15),s.fehler);
  await s.p.screenshot({path:`${OUT}/ist-${g.b}-zeichnen.png`});await s.ctx.close();}
 await browser.close();await server.close();})();
