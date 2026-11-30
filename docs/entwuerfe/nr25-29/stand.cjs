const {pathToFileURL}=require('node:url');const W='/home/user/W-rmenetz-Dorf';
async function stand(server, opts={}){
const sp=await server.ssrLoadModule('/src/core/spiel.ts');const kat=await server.ssrLoadModule('/src/core/katalog.ts');sp._K=kat.KATALOG;const sv=await server.ssrLoadModule('/src/core/speichern.ts');
const jetzt=Date.now();const s=new sp.Spiel(sp.neuerSpielstand(jetzt),()=>jetzt);s.ersteQuelleWaehlen('kessel');
s.hz.stufe=opts.stufe||4;s.stand.geld_eur=1e6;s.stand.namen_gefragt=true;s.stand.abschnitt={phase:'offen',bau:null};
const log=[];
const leg=(t,felder)=>{for(const [x,y] of felder){const r=s.platzieren(t,x,y);log.push(`${t}@${x},${y}:${r.ok?'ok':r.grund||JSON.stringify(r)}`);}};
const bauen=()=>{for(const o of s.stand.objekte){if(o.geplant){delete o.geplant;o.bau=null;}}};
leg('d90',[[10,10],[10,11],[10,12],[10,13],[10,14],[10,15],[10,16]]);
leg('d90',[[10,17]]);leg('d50',[[9,17],[8,17],[7,17],[6,17],[5,17]]);
leg('d40',[[11,17],[12,17],[13,17],[14,17]]);
leg('d63',[[10,9],[10,8],[10,7]]);
leg('d40',[[9,6],[8,6],[7,6]]);
bauen();
const K=sp._K;for(const o of s.stand.objekte){if(o.ohne_station&&!(o.x===9&&o.y===15)){o.ohne_station=false;o.station='st_25';}}
if(opts.geplant) leg('d32',[[4,17],[3,17]]);
const text=sv.serialisieren(s.stand);
return {text,log,spiel:s,sp};
}
module.exports={stand};
if(require.main===module)(async()=>{const vite=await import(pathToFileURL(require.resolve('vite',{paths:[W]})).href);
const server=await vite.createServer({root:W,logLevel:'error',server:{middlewareMode:true,hmr:false,ws:false},appType:'custom'});
const r=await stand(server,{geplant:true});console.log(r.log.join('\n'));
await server.close();})();
