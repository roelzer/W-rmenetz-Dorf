const {pathToFileURL}=require('node:url');const W='/home/user/W-rmenetz-Dorf';
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {stand}=require('./stand.cjs');const {oeffnen,tippe,lage,zeichnen}=require('./foto.cjs');
const OUT=process.argv[2];
const T=require(W+'/design/tokens.json');
// ---- Overlay im Testbrowser (kein Spielcode) ----
async function overlay(p,o){await p.evaluate(({o,T})=>{
 const K={d25:['#d8392f',.06],d32:['#4caf3e',.07],d40:['#6ec6ff',.08],d50:['#1f4fa8',.09],d63:['#e86aa0',.11],d75:['#f6c22c',.125],d90:['#8a5a2b',.145],d110:['#1f6b3a',.165]};
 const V=T.karte.vorschlag,L=T.karte.leistung_schild,MF=T.menue.farbe,MM=T.menue.mass_px;
 document.querySelectorAll('.mock').forEach(e=>e.remove());
 const g=document.querySelector('canvas'),r=g.getBoundingClientRect(),k=window.__kamera;
 const c=document.createElement('canvas');c.className='mock';c.width=r.width;c.height=r.height;Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',pointerEvents:'none',zIndex:5});document.body.append(c);
 const X=c.getContext('2d');{const lz=document.querySelector('.zeichenleiste');if(lz){X.beginPath();X.rect(0,0,lz.getBoundingClientRect().left-r.left,r.height);X.clip();}}const tw=k.tw,M=(x,y)=>k.mitte(x,y),rb=t=>Math.max(1.5,tw*K[t][1]*0.62);
 const marken=[];
 if(o.vorschlag){const f=o.vorschlag.felder,start=o.vorschlag.start;
  const pts=[[start[0],start[1],f[0].typ],...f.map(q=>[q.x,q.y,q.typ])];
  // Läufe gleicher Größe; Grenze in der Mitte zwischen zwei Feldern
  const laeufe=[];for(let i=1;i<pts.length;i++){const t=pts[i][2];const a=M(pts[i-1][0],pts[i-1][1]),b=M(pts[i][0],pts[i][1]);const von=i===1?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null;
   if(!laeufe.length||laeufe[laeufe.length-1].t!==t){const m=i===1?von:[(a[0]+b[0])/2,(a[1]+b[1])/2];laeufe.push({t,p:[m,b],erst:b});}else laeufe[laeufe.length-1].p.push(b);}
  for(const l of laeufe){const w=Math.max(V.breite_min_px,rb(l.t)+V.breite_zusatz_px);X.lineCap='round';X.lineJoin='round';
   X.globalAlpha=V.saum_deckkraft;X.strokeStyle=V.saum;X.lineWidth=w+2*V.saum_px;X.beginPath();l.p.forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.stroke();}
  for(const l of laeufe){const w=Math.max(V.breite_min_px,rb(l.t)+V.breite_zusatz_px);
   X.globalAlpha=o.reduziert?V.deckkraft:V.deckkraft;X.strokeStyle=K[l.t][0];X.lineWidth=w;X.beginPath();l.p.forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.stroke();}
  X.globalAlpha=1;
  for(const l of laeufe){const [x,y]=l.erst,rr=V.marke_px/2;marken.push([x-rr,y-rr,2*rr,2*rr]);
   X.beginPath();X.arc(x,y,rr,0,7);X.fillStyle=V.marke_grund;X.fill();X.lineWidth=V.marke_ring_px;X.strokeStyle=K[l.t][0];X.stroke();
   X.beginPath();X.arc(x,y,rr+V.marke_ring_px/2+0.75,0,7);X.lineWidth=1;X.strokeStyle=V.marke_kontur;X.stroke();
   X.font=`800 ${V.marke_schrift_px}px Manrope`;X.fillStyle=MF.kontur;X.textAlign='center';X.textBaseline='middle';X.fillText(l.t.slice(1),x,y+0.5);}
 }
 if(o.schilder&&tw>=L.ab_kachel_px){const platz=[...marken];
  for(const s of o.schilder){const [cx,cy]=M(s.x,s.y);X.font=`700 ${L.schrift_px}px Manrope`;const [a,b]=s.text.split(' / ');
   const wa=X.measureText(a).width;X.font=`600 ${L.schrift_px}px Manrope`;const wb=X.measureText(' / '+b).width;
   const w=L.fahne_px+L.innen_px*2+wa+wb,h=L.hoehe_px,x=cx-w/2,y=cy-h/2+L.versatz_y_px;
   const box=[x-L.luecke_px,y-L.luecke_px,w+2*L.luecke_px,h+2*L.luecke_px];
   if(platz.some(q=>!(box[0]+box[2]<q[0]||q[0]+q[2]<box[0]||box[1]+box[3]<q[1]||q[1]+q[3]<box[1]))){s.weg=true;continue;}
   platz.push([x,y,w,h]);
   X.save();X.shadowColor=L.schatten;X.shadowBlur=4;X.shadowOffsetY=1;X.beginPath();X.roundRect(x,y,w,h,L.radius_px);X.fillStyle=L.grund;X.fill();X.restore();
   X.save();X.beginPath();X.roundRect(x,y,w,h,L.radius_px);X.clip();X.fillStyle=K[s.typ][0];X.fillRect(x,y,L.fahne_px,h);X.restore();
   X.beginPath();X.roundRect(x+.5,y+.5,w-1,h-1,L.radius_px);X.strokeStyle=L.rand;X.lineWidth=1;X.stroke();
   X.textBaseline='middle';X.textAlign='left';X.font=`700 ${L.schrift_px}px Manrope`;X.fillStyle=MF.kontur;X.fillText(a,x+L.fahne_px+L.innen_px,y+h/2+.5);
   X.font=`600 ${L.schrift_px}px Manrope`;X.fillStyle=MF.text_gedaempft;X.fillText(' / '+b,x+L.fahne_px+L.innen_px+wa,y+h/2+.5);}
 }
 // ---- Schalter-Gruppe + Kennzeile (DOM) ----
 if(o.gruppe){const z=document.querySelector('.zoom');if(z)z.style.visibility='hidden';
  const S=MM.ansicht_schalter,lu=MM.ansicht_luecke,rand=12,leiste=document.querySelector('.zeichenleiste');
  const sym={kw:'<span style="font:400 20px Lilita One, Manrope">kW</span>',
   leistung:`<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="${MF.kontur}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 19h22" stroke-width="5" stroke="${MF.kontur}"/><path d="M2 19h22" stroke-width="2" stroke="#fffaf0"/><rect x="6" y="3" width="14" height="9" rx="3" fill="#fffaf0"/><path d="M6.5 4.5v6" stroke="#1f4fa8" stroke-width="3"/><path d="M10.5 7.5h6"/><path d="M13 12v4"/></svg>`,
   vorschlag:`<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h9v-9h6" stroke="#fffaf0" stroke-width="7"/><path d="M3 22h9v-9h6" stroke="#2f6fb8" stroke-opacity=".5" stroke-width="5"/><path d="M3 22h9v-9h6" stroke="${MF.kontur}" stroke-width="1.2" stroke-dasharray="0"/><path d="M18 9l4-3.5 4 3.5v6h-8z" fill="#fffaf0" stroke="${MF.kontur}" stroke-width="2"/></svg>`};
  const box=document.createElement('div');box.className='mock';Object.assign(box.style,{position:'fixed',left:rand+'px',bottom:rand+'px',display:'flex',flexDirection:'column-reverse',gap:lu+'px',zIndex:20});
  for(const [id,st] of o.gruppe){const b=document.createElement('div');const an=st==='an',ge=st==='gesperrt';
   Object.assign(b.style,{width:S+'px',height:S+'px',boxSizing:'border-box',borderRadius:MM.radius_knopf+'px',border:`3px solid ${MF.kontur}`,display:'grid',placeItems:'center',position:'relative',color:MF.kontur,
    background:ge?T.menue.knopf.aus[0]:an?T.menue.knopf.gewaehlt[0]:MF.tafel,boxShadow:an?`inset 0 3px 0 ${T.menue.knopf.gewaehlt[1]}`:`inset 0 -4px 0 ${ge?T.menue.knopf.aus[1]:MF.tafel_linie},0 3px 0 ${MF.kontur}`,transform:an?'translateY(3px)':'none',opacity:ge?1:1});
   b.innerHTML=sym[id]+(st==='aus'?`<svg style="position:absolute;inset:0" width="${S-6}" height="${S-6}"><path d="M9 ${S-15}L${S-15} 9" stroke="#fff4df" stroke-width="6" stroke-linecap="round"/><path d="M9 ${S-15}L${S-15} 9" stroke="${MF.kontur}" stroke-width="2.5" stroke-linecap="round"/></svg>`:'')+(ge?`<svg style="position:absolute;right:-6px;top:-6px" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8.5" fill="${MF.tafel}" stroke="${MF.kontur}" stroke-width="1.5"/><rect x="5" y="8" width="8" height="6" rx="1.5" fill="${MF.kontur}"/><path d="M6.5 8V6.5a2.5 2.5 0 0 1 5 0V8" stroke="${MF.kontur}" stroke-width="1.6" fill="none"/></svg>`:'');
   if(ge)b.firstChild.style&&(b.firstChild.style.opacity=.5);
   box.append(b);}
  document.body.append(box);
  if(o.kennzeile){const kz=document.createElement('div');kz.className='mock';const lz=leiste?leiste.getBoundingClientRect().left:innerWidth;const ar=document.querySelector('button.auftrag');const aright=ar?ar.getBoundingClientRect().right:0;
   const maxB=Math.min(MM.kennzeile_max,lz-12-(12+S+MM.kennzeile_abstand));
Object.assign(kz.style,{position:'fixed',left:(12+S+MM.kennzeile_abstand)+'px',bottom:'12px',minHeight:S+'px',boxSizing:'border-box',maxWidth:maxB+'px',padding:'6px 10px',display:'flex',flexDirection:'column',justifyContent:'center',gap:'2px',
    background:MF.tafel,border:`2px solid ${MF.kontur}`,borderRadius:'12px',font:`600 ${MM.kennzeile_schrift}px Manrope`,color:MF.kontur,zIndex:20,lineHeight:'16px',pointerEvents:'none'});
   const w=o.kennzeile.warnung,art=o.kennzeile.art;
   const ico=art==='stufe'?`<svg width="14" height="14" viewBox="0 0 18 18" style="flex:none;margin-top:1px"><rect x="3" y="8" width="12" height="9" rx="2" fill="${MF.kontur}"/><path d="M5.5 8V6a3.5 3.5 0 0 1 7 0v2" stroke="${MF.kontur}" stroke-width="2.2" fill="none"/></svg>`:`<svg width="16" height="14" viewBox="0 0 16 14" style="flex:none;margin-top:1px"><path d="M8 1L15 13H1z" fill="${MF.ueberlast_zeichen}" stroke="${MF.kontur}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 5v4M8 11v.5" stroke="${MF.kontur}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
   kz.innerHTML=`<div style="display:flex;gap:6px;align-items:center"><svg width="16" height="16" viewBox="0 0 26 26" fill="none" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M3 22h9v-9h6" stroke="#2f6fb8" stroke-opacity=".55" stroke-width="6"/><path d="M18 9l4-3.5 4 3.5v6h-8z" fill="#fffaf0" stroke="#3b1d0a" stroke-width="2.2"/></svg><span>${o.kennzeile.zeile}</span></div>`+(w?`<div style="display:flex;gap:5px;font-weight:700">${ico}<span>${w}</span></div>`:'');
   document.body.append(kz);}
 }
 if(o.toast){const t=document.createElement('div');t.className='mock';t.textContent=o.toast;const lr=document.querySelector('.zeichenleiste');const frei=lr?lr.getBoundingClientRect().left:innerWidth;const bw=Math.min(420,frei-24);
  Object.assign(t.style,{position:'fixed',bottom:'12px',left:(frei/2-bw/2)+'px',width:bw+'px',boxSizing:'border-box',padding:'10px 16px',background:MF.hud_grund,color:'#fff',border:`2px solid ${MF.kontur}`,borderRadius:'16px',font:'700 15px Manrope',textAlign:'center',zIndex:30});document.body.append(t);}
},{o,T});}
const VORSCHLAG={start:[14,17],felder:[{x:15,y:17,typ:'d40'},{x:16,y:17,typ:'d40'},{x:17,y:17,typ:'d32'},{x:17,y:18,typ:'d32'},{x:17,y:19,typ:'d25'},{x:17,y:20,typ:'d25'}]};
const SCHILDER=[{x:10,y:13,typ:'d90',text:'86 / 270 kW'},{x:12,y:17,typ:'d40',text:'26 / 40 kW'},{x:7,y:17,typ:'d50',text:'40 / 60 kW'},{x:10,y:8,typ:'d63',text:'30 / 120 kW'},{x:8,y:6,typ:'d40',text:'16 / 40 kW'}];
(async()=>{const vite=await import(pathToFileURL(require.resolve('vite',{paths:[W]})).href);
 const server=await vite.createServer({root:W,logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false}});await server.listen();const url=server.resolvedUrls.local[0];
 const st=await stand(server,{geplant:true});const browser=await chromium.launch();const info=[];
 const KZ={zeile:'Vorschlag: 3 Häuser bis zum Strangende'};
 for(const g of [{b:844,h:390},{b:667,h:375}]){const s=await oeffnen(browser,url,g,st);const p=s.p;
  // A: normale Ansicht, Leistung an
  await overlay(p,{schilder:SCHILDER,gruppe:[['kw','an'],['leistung','an']]});await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/d1-${g.b}-a-normal-leistung-an.png`});
  await overlay(p,{gruppe:[['kw','an'],['leistung','aus']]});await p.screenshot({path:`${OUT}/d1-${g.b}-a2-normal-leistung-aus.png`});
  await zeichnen(p);await p.evaluate(()=>{const l=[...document.querySelectorAll('section,aside')].find(e=>/Abschnitt abschließen/.test(e.innerText));if(l)l.classList.add('zeichenleiste');});
  // Kamera auf Vorschlag schieben: Ziehen auf der Karte
  await p.evaluate(([zx,zy])=>{window.__kamera.zoom=3;window.__kamera.zentrierenBei(16,18.5,1,zx,zy)},[(g.b-216)/2+20,g.h*0.55]);await p.waitForTimeout(500);
  // B: Zeichnen, Vorschlag an, Leistung aus
  await overlay(p,{vorschlag:VORSCHLAG,gruppe:[['kw','an'],['leistung','aus'],['vorschlag','an']],kennzeile:KZ});await p.screenshot({path:`${OUT}/d1-${g.b}-b-zeichnen-vorschlag.png`});
  // C: Zeichnen, Vorschlag + Leistung an (Prüf-Schwerpunkt 5)
  const sch=JSON.parse(JSON.stringify(SCHILDER));
  await overlay(p,{vorschlag:VORSCHLAG,schilder:sch,gruppe:[['kw','an'],['leistung','an'],['vorschlag','an']],kennzeile:KZ});await p.screenshot({path:`${OUT}/d1-${g.b}-c-zeichnen-beides.png`});
  // D: Warnung zu dünn
  await overlay(p,{vorschlag:VORSCHLAG,gruppe:[['kw','an'],['leistung','aus'],['vorschlag','an']],kennzeile:{zeile:'Vorschlag: 30 Häuser bis zum Strangende',warnung:'Die Leitung zur Heizzentrale ist dafür zu dünn.',art:'duenn'}});await p.screenshot({path:`${OUT}/d1-${g.b}-d-warnung-duenn.png`});
  const m=await p.evaluate(()=>{const e=[...document.querySelectorAll('.mock')].find(x=>x.tagName==='DIV'&&/Vorschlag:/.test(x.innerText));const r=e.getBoundingClientRect();return{w:r.width,h:r.height,left:r.left,top:r.top,lines:Math.round((r.height-16)/16)}});info.push([g.b,'kennzeile-duenn',m]);
  await overlay(p,{vorschlag:VORSCHLAG,gruppe:[['kw','an'],['leistung','aus'],['vorschlag','an']],kennzeile:{zeile:'Vorschlag: 1 Haus bis zum Strangende',warnung:'160er-Leitung gibt es ab Stufe 5.',art:'stufe'}});await p.screenshot({path:`${OUT}/d1-${g.b}-e-warnung-stufe.png`});
  // F: Vorschlag aus + gesperrt-Ansicht der Schalter
  await overlay(p,{gruppe:[['kw','aus'],['leistung','aus'],['vorschlag','aus']]});await p.screenshot({path:`${OUT}/d1-${g.b}-f-alles-aus.png`});
  await overlay(p,{gruppe:[['kw','an'],['leistung','aus'],['vorschlag','gesperrt']]});await p.screenshot({path:`${OUT}/d1-${g.b}-g-gesperrt.png`});
  // H: Meldung über der Gruppe
  await overlay(p,{vorschlag:VORSCHLAG,gruppe:[['kw','an'],['leistung','aus'],['vorschlag','an']],kennzeile:KZ,toast:'Bauvorschlag aus – du zeichnest frei.'});await p.screenshot({path:`${OUT}/d1-${g.b}-h-meldung.png`});
  info.push([g.b,'fehler',s.fehler,'zoom',(await lage(p,10,10)).zoom,'tw',(await lage(p,10,10)).tw]);
  await s.ctx.close();}
 console.log(JSON.stringify(info));await browser.close();await server.close();})();
