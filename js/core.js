// Diem — utilitaires, données, horodatage, tâches, récurrence, minuteur
/* ---------- configuration (identifiants par défaut, remplis à l'installation) ---------- */
const CONFIG={googleClientId:'24499808678-iini1scq6npi7bqrj4n8vnvclnljmgr9.apps.googleusercontent.com',msClientId:''};
/* ---------- utilitaires ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseYmd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
// petites fonctions sans effet de bord, appelées des milliers de fois par affichage : le résultat est gardé (même entrée = même sortie)
// (la clé vaut null quand les entrées n'ont pas le type attendu : dans ce cas on calcule comme avant, sans rien garder)
const memo=(f,key,max=5000)=>{const m=new Map();return (...a)=>{const k=key(...a);if(k===null)return f(...a);let v=m.get(k);if(v===undefined){if(m.size>=max)m.clear();v=f(...a);m.set(k,v)}return v}};
const addDays=memo((s,n)=>{const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d)},(s,n)=>typeof s==='string'&&typeof n==='number'?s+'|'+n:null);
// « fin de journée » : avant cette heure (réglage, 4 h par défaut), on est encore la veille — les tâches se reportent et la vue passe au lendemain à cette heure-là
const dayCut=()=>{const v=typeof S!=='undefined'&&S&&S.settings?S.settings.dayCut:undefined;return typeof v==='number'?Math.max(0,Math.min(8,v)):4};
const today=()=>ymd(new Date(Date.now()-dayCut()*3600e3));
const monday=s=>{const d=parseYmd(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)};
const fmtMin=m=>{m=Math.round(m||0);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+pad(r):'')};
const fmtDay=memo((s,o)=>parseYmd(s).toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'}),(s,o)=>typeof s==='string'?s+'|'+(o?JSON.stringify(o):''):null);
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
const clock=sec=>{sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return (h?h+':'+pad(m):m)+':'+pad(s)};
// un appel réseau sans réponse (mise en veille, changement de réseau) est abandonné : sinon la synchro resterait « en cours » pour toujours
function fetchT(url,opts,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||20000);
 return fetch(url,Object.assign({},opts,{signal:c.signal})).then(async r=>{const b=r.status===204?null:await r.arrayBuffer();return new Response(b,{status:r.status,headers:r.headers})})
  .catch(e=>{throw c.signal.aborted?new Error('pas de réponse du réseau'):e}).finally(()=>clearTimeout(t))}
const strip=h=>{try{return new DOMParser().parseFromString(h||'','text/html').body.textContent.trim()}catch(e){return ''}};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const lsDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
// v105 : Journée devient Diem. Reprise unique des anciennes clés « journee.* » en « diem.* » (les anciennes restent, en secours).
try{if(!localStorage.getItem('diem.renamed')){Object.keys(localStorage).filter(k=>k.startsWith('journee.')).forEach(k=>{const n='diem.'+k.slice(8);if(localStorage.getItem(n)===null)localStorage.setItem(n,localStorage.getItem(k))});localStorage.setItem('diem.renamed','1')}}catch(e){}

/* ---------- données ---------- */
const KEY='diem.v1';
const defaults=()=>({habits:[],tasks:[],recurring:[],objectives:[],days:{},weeks:{},running:null,seeded:false,
 channels:[],projects:[],
 settings:{googleClientId:'',msClientId:'',calendarId:'primary',todoList:'',dayStart:7,dayEnd:21,workStart:9,workEnd:18,jobStart:9,jobEnd:18,travel:60,allDayStart:8,allDayEnd:18,aiKey:'',aiModel:'claude-haiku-5-5',aiAuto:true,aiBudget:3,notif:false},chat:[],archive:[],templates:[]});
let S;
try{S=Object.assign(defaults(),JSON.parse(lsGet(KEY)||'{}'))}catch(e){S=defaults()}
S.settings=Object.assign(defaults().settings,S.settings||{});
(S.tasks||[]).forEach(t=>{if(t.prio==='urgent')t.prio='high'});
// l'historique (tâches anciennes, import Sunsama) vit à part (v3.3) : il ne pèse plus sur chaque enregistrement ni sur le fichier de synchro
const AKEY='diem.archive';let archSig='';
// empreinte de l'historique : nombre de lignes et catégorie de chacune (une ligne reclassée doit être enregistrée et synchronisée)
const archSigOf=a=>{let h=0;for(const x of a||[]){const s=(x&&x.c)||'-';for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;h=(h*31+7)|0}return (a||[]).length+':'+((a||[]).length?a[a.length-1].id:'')+':'+h};
// même id des deux côtés : on garde la ligne qui a une catégorie, et de préférence une catégorie qui existe encore
const archRank=()=>{const ids=new Set((S.channels||[]).map(n=>n.id));return x=>!x||!x.c?0:!ids.size||ids.has(x.c)?2:1};
const archUnion=(a,b)=>{const rk=archRank(),out=[...(a||[])],ix=new Map(out.map((x,i)=>[x.id,i]));for(const x of b||[]){if(!x)continue;const i=ix.get(x.id);if(i===undefined){ix.set(x.id,out.length);out.push(x)}else if(rk(x)>rk(out[i]))out[i]=x}return out};
try{const a=JSON.parse(lsGet(AKEY)||'null');if(Array.isArray(a))S.archive=archUnion(a,S.archive)}catch(e){}
// enregistre l'état sur cet appareil : l'historique seulement s'il a changé
let lsWarned=false;
// mémoire de l'appareil pleine : on libère d'abord les vieilles copies « journee.* », sinon on le dit (jamais de perte silencieuse)
function lsKeep(k,v){if(lsSet(k,v))return true;
 try{Object.keys(localStorage).filter(x=>x.startsWith('journee.')).forEach(lsDel)}catch(e){}
 if(lsSet(k,v))return true;
 if(!lsWarned){lsWarned=true;setTimeout(()=>{if(typeof toast==='function')toast('La mémoire de cet appareil est pleine : tes changements n’y sont plus gardés. Exporte une sauvegarde (Réglages).')},50)}
 return false}
function persist(){const {archive,...r}=S;lsKeep(KEY,JSON.stringify(r));const sg=archSigOf(S.archive);if(sg!==archSig&&lsKeep(AKEY,JSON.stringify(S.archive||[])))archSig=sg}
if(!S.settings.googleClientId)S.settings.googleClientId=CONFIG.googleClientId;
if(!S.settings.msClientId)S.settings.msClientId=CONFIG.msClientId;
let pushT=null,snap=null,syncTried=false;
/* ---------- horodatage par élément (base de la synchro par fusion) ---------- */
const COLL=['tasks','objectives','templates','recurring','channels','projects','habits'],MAPS=['days','weeks'],SCAL=['fixes','dump','evMode','unavail','uaDay','settings','chat','aiUsage','merged','running']; // running : le focus en cours, partagé entre appareils
function scalJson(k){return JSON.stringify(S[k]===undefined?null:S[k])}
const AUTOF=['block','order','roll','rf','rfAt','pinned','inbox'];
const placeOf=o=>JSON.stringify(AUTOF.map(f=>o[f]===undefined?null:o[f]));
// auto = passage fait par Diem toute seule (placement, report, routines) : il ne compte jamais comme un geste de Jonathan
function stamp(byDiem){
 const now=Date.now(),prev=snap,next={};S.deleted=S.deleted||{};S.su=S.su||{};
 const mark=(k,x)=>{if(x.rfAt&&now-x.rfAt>3000&&prev&&prev[k]!==undefined){const {u:_u,rf:_a,rfAt:_b,...o}=x,{rf:_c,rfAt:_d,...p}=JSON.parse(prev[k]);if(JSON.stringify(o)!==JSON.stringify(p)){delete x.rf;delete x.rfAt}}
  const {u,uu,ou,...r}=x,j=JSON.stringify(r);next[k]=j;
  if(prev?prev[k]!==j:!x.u){x.u=now;
   // ou = dernier rangement fait par toi (ordre, heure, épingle) : il l'emporte sur un rangement automatique fait ailleurs
   if(!byDiem&&prev&&prev[k]!==undefined&&!(x.rfAt&&now-x.rfAt<3000)){try{if(placeOf(JSON.parse(prev[k]))!==placeOf(r))x.ou=now}catch(e){}}
   // uu = dernier changement fait par toi (pas par le placement automatique) : c'est lui qui compte face à une suppression
   let auto=false;if(prev&&prev[k]!==undefined){try{const p=JSON.parse(prev[k]),strip=o=>{const c=Object.assign({},o);for(const f of AUTOF)delete c[f];return JSON.stringify(c)};auto=strip(p)===strip(r)}catch(e){}}
   if(x.rfAt&&now-x.rfAt<3000)auto=true; // report automatique du matin
   // tâche de routine ou d'habitude que Diem vient de créer seule : ce n'est pas un geste de Jonathan (sauf si elle revient après une suppression annulée)
   if((!prev||prev[k]===undefined)&&!x.uu&&!x.hbManual&&!S.deleted[k]&&/^tasks:g[rh]-/.test(k))auto=true;
   if(!auto)x.uu=now}};
 for(const c of COLL)for(const x of S[c]||[])mark(c+':'+x.id,x);
 for(const c of MAPS)for(const [key,v] of Object.entries(S[c]||{}))if(v&&typeof v==='object')mark(c+':'+key,v);
 for(const k of SCAL){const j=scalJson(k);next['s:'+k]=j;if(prev&&prev['s:'+k]!==j)S.su[k]=now}
 // réglages horodatés un par un : un appareil qui change un réglage n'écrase plus les autres (ex. la couleur d'accent)
 for(const [k,v] of Object.entries(S.settings||{})){const j=JSON.stringify(v===undefined?null:v);next['st:'+k]=j;if(prev&&prev['st:'+k]!==j)S.su['set.'+k]=now}
 // une suppression faite par Diem toute seule est notée à part (delAuto) : elle ne l'emporte pas sur une modification faite ailleurs
 if(prev)for(const k in prev)if(!(k in next)&&COLL.some(c=>k.startsWith(c+':'))){S.deleted[k]=now;if(byDiem){S.delAuto=S.delAuto||{};S.delAuto[k]=now}}
 const lim=now-60*864e5;for(const k in S.deleted)if(S.deleted[k]<lim)delete S.deleted[k];
 if(S.delAuto)for(const k in S.delAuto)if(!S.deleted[k])delete S.delAuto[k];
 snap=next;
}
// braindump et discussion du Génie écrits sur deux appareils : fusion ligne par ligne / message par message, au lieu de « le plus récent écrase l'autre ».
// base = l'état au dernier passage de synchro sur cet appareil : une ligne qui y était et qu'un côté a retirée est retirée ; une ligne ajoutée d'un côté est gardée.
function mergeLines(b,l,r){const B=new Set(b),L=new Set(l),R=new Set(r);const out=l.filter(x=>!(B.has(x)&&!R.has(x)));for(const x of r)if(!L.has(x)&&!B.has(x))out.push(x);return out}
const dumpLines=s=>(s||'').split('\n').map(x=>x.replace(/\s+$/,'')).filter(x=>x.trim());
const chatKey=m=>(m&&m.at||0)+'|'+(m&&m.role||'');
// base = ce sur quoi cet appareil et Drive étaient d'accord à la dernière synchro (chaque élément, sans ses horodatages)
const bare=x=>{if(!x||typeof x!=='object')return x;const {u,uu,ou,...r}=x;return r};
const KMAPS=['fixes','evMode','uaDay','merged'];
function mergeBase(){const items={};
 for(const c of COLL)for(const x of S[c]||[])items[c+':'+x.id]=bare(x);
 for(const c of MAPS)for(const [k,v] of Object.entries(S[c]||{}))if(v&&typeof v==='object')items[c+':'+k]=bare(v);
 for(const k of KMAPS)if(S[k]&&typeof S[k]==='object')items['s:'+k]=S[k];
 if(Array.isArray(S.unavail))items['s:unavail']=S.unavail;
 return {dump:S.dump||'',chat:(S.chat||[]).map(chatKey),items}}
const jeq=(a,b)=>JSON.stringify(a===undefined?null:a)===JSON.stringify(b===undefined?null:b);
// qui l'emporte en entier (règle d'origine) : le dernier changement fait par toi, sinon le plus récent ; un report automatique fait en retard perd
function sideWins(x,r){const xu=x.uu||0,ru=r.uu||0,lw=xu!==ru?xu>ru:(x.u||0)>=(r.u||0),stale=lw?(x.rf!==undefined&&(r.u||0)>x.rf&&!r.rf):(r.rf!==undefined&&(x.u||0)>r.rf&&!x.rf);return {lw:lw!==stale,stale}}
// listes d'éléments à numéro (sous-tâches, indisponibilités) : ajouts des deux côtés gardés, retraits respectés, même élément fusionné champ par champ
function mergeById(B,L,R,lw){const ok=a=>Array.isArray(a)&&a.every(s=>s&&typeof s==='object'&&s.id!=null);if(!ok(B)||!ok(L)||!ok(R))return lw?L:R;
 const ix=a=>new Map(a.map(s=>[s.id,s])),bm=ix(B),lm=ix(L),rm=ix(R),W=lw?L:R,O=lw?R:L,om=lw?rm:lm,wm=lw?lm:rm,out=[];
 for(const s of W){const o=om.get(s.id),b=bm.get(s.id);if(!o){if(!b)out.push(s);continue}out.push(b?mergeFields(lw?s:o,lw?o:s,b,lw,lw):s)}
 for(const s of O)if(!wm.has(s.id)&&!bm.has(s.id))out.push(s);
 return out}
// tables clé → valeur (catégories retirées, rendez-vous réglés…) : chaque clé changée d'un seul côté est gardée
function mergeKeys(B,L,R,lw){const out={};for(const k of new Set([...Object.keys(L),...Object.keys(R)])){const lc=!jeq(L[k],B[k]),rc=!jeq(R[k],B[k]),src=lc&&!rc?L:rc&&!lc?R:lw?L:R;if(src[k]!==undefined)out[k]=src[k]}return out}
// champ par champ : ce qu'un seul appareil a changé depuis la dernière synchro est gardé ; changé des deux côtés, le gagnant décide (pl = gagnant pour le rangement)
function mergeFields(x,r,b,lw,pl){const out={};
 for(const f of new Set([...Object.keys(x),...Object.keys(r)])){if(f==='u'||f==='uu'||f==='ou')continue;
  const lc=!jeq(x[f],b[f]),rc=!jeq(r[f],b[f]);let v;
  if(lc&&rc&&!jeq(x[f],r[f])&&Array.isArray(x[f])&&Array.isArray(r[f])&&Array.isArray(b[f]))v=mergeById(b[f],x[f],r[f],lw);
  else v=(lc&&!rc?x:rc&&!lc?r:(AUTOF.includes(f)?pl:lw)?x:r)[f];
  if(v!==undefined)out[f]=v}
 // une tâche changée de jour garde tout le rangement (heure, ordre) de l'appareil qui a choisi ce jour
 if(!jeq(x.day,r.day)){const src=jeq(out.day,x.day)?x:r;for(const f of AUTOF){if(src[f]===undefined)delete out[f];else out[f]=src[f]}}
 return out}
function mergeItem(x,r,b,now){const w=sideWins(x,r);
 if(!b||w.stale||jeq(bare(x),b)||jeq(bare(r),b)||jeq(bare(x),bare(r)))return w.lw?x:r; // un seul côté a changé (ou pas de base) : il gagne en entier
 const xo=x.ou||0,ro=r.ou||0,out=mergeFields(x,r,b,w.lw,xo!==ro?xo>ro:w.lw);
 const mx=k=>Math.max(x[k]||0,r[k]||0);if(mx('uu'))out.uu=mx('uu');if(mx('ou'))out.ou=mx('ou');
 out.u=jeq(out,bare(x))?(x.u||0):jeq(out,bare(r))?(r.u||0):now;return out}
function mergeState(L,R,base){
 // fusion élément par élément : pour chaque tâche, objectif, jour… la version la plus récente gagne ; les suppressions sont respectées
 const out=Object.assign({},L),del=Object.assign({},L.deleted||{}),now=Date.now(),bi=(base&&base.items)||null,B=k=>bi&&bi[k]!==undefined?bi[k]:null;
 for(const [k,v] of Object.entries(R.deleted||{}))del[k]=Math.max(del[k]||0,v);
 const da=Object.assign({},R.delAuto||{},L.delAuto||{});
 for(const c of COLL){const m=new Map();for(const x of R[c]||[])m.set(x.id,x);for(const x of L[c]||[]){const r=m.get(x.id);m.set(x.id,r?mergeItem(x,r,B(c+':'+x.id),now):x)}
  out[c]=[...m.values()].map(x=>{const k=c+':'+x.id;if(!((del[k]||0)>(x.uu||x.u||0)))return x;
   // supprimée automatiquement d'un côté (routine, report) alors qu'elle a été modifiée de l'autre depuis la dernière synchro : la modification gagne
   const b=B(k);if(da[k]&&b&&!jeq(bare(x),b)){delete del[k];delete da[k];return Object.assign({},x,{uu:now,u:now})}
   return null}).filter(Boolean)}
 // ordre d'une journée : le dernier rangement fait à la main l'emporte EN ENTIER sur cette journée (jamais un mélange des deux appareils)
 {const dou=ts=>{const o={};for(const t of ts||[])if(t.day&&(t.ou||0)>(o[t.day]||0))o[t.day]=t.ou;return o},lo=dou(L.tasks),ro=dou(R.tasks),ix=ts=>new Map((ts||[]).map(t=>[t.id,t])),lm=ix(L.tasks),rm=ix(R.tasks);
  out.tasks=out.tasks.map(t=>{const a=lo[t.day]||0,b=ro[t.day]||0;if(!t.day||a===b)return t;const s=(a>b?lm:rm).get(t.id);if(!s||s.day!==t.day||s.order===t.order||s.order===undefined)return t;
   const o2=Object.assign({},t,{order:s.order});o2.u=jeq(bare(o2),bare(s))?(s.u||0):now;return o2})}
 for(const c of MAPS){out[c]=Object.assign({},R[c]||{});for(const [k,v] of Object.entries(L[c]||{})){const r=out[c][k];if(!r)out[c][k]=v;else if(v&&r&&typeof v==='object'&&typeof r==='object')out[c][k]=mergeItem(v,r,B(c+':'+k),now);else if(((v&&v.u)||0)>=((r&&r.u)||0))out[c][k]=v}}
 out.archive=archUnion(L.archive,R.archive);
 out.su=Object.assign({},L.su||{});
 for(const k of SCAL){const lu=(L.su||{})[k]||0,ru=(R.su||{})[k]||0,b=B('s:'+k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  // tables et listes changées sur deux appareils depuis la dernière synchro : fusion clé par clé, au lieu de « la plus récente écrase l'autre »
  if(b&&!jeq(L[k],R[k])&&!jeq(L[k],b)&&!jeq(R[k],b)&&(KMAPS.includes(k)?obj(L[k])&&obj(R[k])&&obj(b):k==='unavail'&&Array.isArray(L[k])&&Array.isArray(R[k]))){out[k]=k==='unavail'?mergeById(b,L[k],R[k],lu>=ru):mergeKeys(b,L[k],R[k],lu>=ru);out.su[k]=now}
  else if(ru>lu){out[k]=R[k];out.su[k]=ru}}
 // réglages fusionnés réglage par réglage, le plus récent gagne
 {const ls=L.settings||{},rs=R.settings||{},lsu=L.su||{},rsu=R.su||{},st={};
  for(const k of new Set([...Object.keys(ls),...Object.keys(rs)])){const lu=lsu['set.'+k]||0,ru=rsu['set.'+k]||0;
   if(!(k in ls))st[k]=rs[k];else if(!(k in rs))st[k]=ls[k];else if(ru>lu){st[k]=rs[k];out.su['set.'+k]=ru}else if(lu>ru){st[k]=ls[k];out.su['set.'+k]=lu}else st[k]=(out.settings||{})[k]!==undefined?out.settings[k]:ls[k]}
  out.settings=st}
 if(base){const lu=(L.su||{}),ru=(R.su||{});
  if(typeof base.dump==='string'&&(L.dump||'')!==(R.dump||'')&&(L.dump||'')!==base.dump&&(R.dump||'')!==base.dump){
   out.dump=mergeLines(dumpLines(base.dump),dumpLines(L.dump),dumpLines(R.dump)).join('\n');out.su.dump=Math.max(lu.dump||0,ru.dump||0)}
  if(Array.isArray(base.chat)){const bk=base.chat.join(),lk=(L.chat||[]).map(chatKey),rk=(R.chat||[]).map(chatKey);
   if(lk.join()!==rk.join()&&lk.join()!==bk&&rk.join()!==bk){const all=new Map();[...(L.chat||[]),...(R.chat||[])].forEach(m=>all.set(chatKey(m),m));
    const keep=new Set(mergeLines(base.chat,lk,rk));out.chat=[...all.values()].filter(m=>keep.has(chatKey(m))).sort((a,b)=>(a.at||0)-(b.at||0)).slice(-30);out.su.chat=Math.max(lu.chat||0,ru.chat||0)}}}
 // la clé Claude n'est jamais effacée par un appareil qui ne l'a pas encore
 out.settings=Object.assign({},out.settings||{});if(!(out.settings.aiKey||'').trim())out.settings.aiKey=((L.settings||{}).aiKey||(R.settings||{}).aiKey||'');
 {const sn=Object.assign({},R.seen||{});for(const [k,v] of Object.entries(L.seen||{}))sn[k]=Math.max(sn[k]||0,v);out.seen=sn}
 // marques simples (date de passage à l'Arbre…) : la même valeur sur tous les appareils, la plus récente
 for(const k of Object.keys(R)){if(COLL.includes(k)||MAPS.includes(k)||SCAL.includes(k)||/^(su|seen|deleted|delAuto|syncedAt|updatedAt|archive)$/.test(k))continue;if(L[k]===undefined||typeof R[k]==='number'&&typeof L[k]==='number'&&R[k]>L[k])out[k]=R[k]}
 out.deleted=del;if(Object.keys(da).length)out.delAuto=da;else delete out.delAuto;out.seeded=true;return out;
}
// contenu comparable de deux états : l'ordre dans lequel les réglages sont rangés ne compte pas (sinon deux appareils se renvoient le même fichier sans fin)
const sortKeys=(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v;
const dataJson=x=>{const {running,syncedAt,updatedAt,archive,seen,...r}=x;return JSON.stringify(r,sortKeys)};
const save=auto=>{S.updatedAt=Date.now();stamp(auto===true||(typeof inFlow!=='undefined'&&inFlow));persist();clearTimeout(pushT);pushT=setTimeout(()=>driveSync(),auto===true?1500:600);if(typeof queueFlow==='function')queueFlow();if(typeof renderSyncBar==='function'&&navigator.onLine===false)renderSyncBar()};
const mk=o=>Object.assign({created:Date.now(),id:uid(),title:'',notes:'',channel:null,est:0,actual:0,day:null,done:false,doneAt:null,subtasks:[],order:0,objId:null,recurId:null,src:null,block:null,prio:'',due:null,proj:null},o);
// LA porte d'entrée de toute nouvelle tâche (règle de Jonathan, 5/12 : jamais de tâche sans catégorie ni durée proposées).
// Saisie, projet, routine, tâche récurrente, habitude, Génie, boîte Claude, suggestions, rendez-vous, imports, sous-tâche → tâche : tout passe ici.
function newTask(o){return propose(mk(o))}
// propositions (marquées comme posées par Diem, donc changeables) :
// catégorie : donnée > celle du projet > même titre déjà classé > règles de l'Arbre > tâche classée aux mots les plus proches > la plus utilisée ;
// durée : donnée > apprise (temps réels passés sur le même titre) > celle du modèle (routine, habitude) > habituelle du projet > 15 min.
function propose(t){if(!t)return t;if(t.channel&&S.channels.length&&!ch(t.channel)){t.channel=null;delete t.catAuto}autoCat(t);
 if(!t.channel){const c=catNear(t.title);if(c){t.channel=c;t.catAuto=1}}
 if(!(t.est>0)){const le=learnedEst(t.title),m=tplOf(t);t.est=le||(m&&m.est>0&&m.est)||projEst(t.proj)||15;if(le)t.estLearn=1}
 return t}
const wordsOf=s=>norm(s||'').replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w.length>3);
function catNear(title){const ws=new Set(wordsOf(title)),cnt={};let best=null,bs=0;
 const pool=[...S.tasks.filter(t=>t.channel).map(t=>[t.title,t.channel]),...(S.archive||[]).slice(-400).filter(a=>a.c).map(a=>[a.t,a.c])].filter(([,c])=>ch(c));
 for(const [ti,c] of pool){cnt[c]=(cnt[c]||0)+1;if(ws.size){const n=wordsOf(ti).filter(w=>ws.has(w)).length;if(n>bs){bs=n;best=c}}}
 return best||Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||((S.channels||[]).find(c=>c.lvl===2||c.lvl===undefined)||{}).id||null}
function projEst(pid){if(!pid)return 0;const xs=S.tasks.filter(t=>t.proj===pid&&t.est>0).map(t=>t.est).sort((a,b)=>a-b);return xs.length?xs[Math.floor(xs.length/2)]:0}
const T=id=>S.tasks.find(t=>t.id===id);
const ch=id=>S.channels.find(c=>c.id===id);
const nextOrder=day=>Math.max(0,...S.tasks.filter(t=>t.day===day).map(t=>t.order||0))+1;
const dayTasks=d=>S.tasks.filter(t=>t.day===d).sort((a,b)=>(a.done-b.done)||(a.order-b.order));
// heures de la journée : celles choisies ce jour-là, sinon la journée type des réglages (en heures décimales)
function dayHours(d){const i=S.days[d]||{},s=S.settings;const hs=typeof i.hs==='number'?i.hs:s.workStart,he=typeof i.he==='number'?i.he:s.workEnd;const eff=i.energy==='low'?Math.max(hs+0.5,he-1):he;return{s:hs,e:Math.max(eff,hs+0.25),end:he,set:typeof i.hs==='number'}}
const hhmm=h=>pad(Math.floor(h))+':'+pad(Math.round((h%1)*60));
const pastUndone=()=>S.tasks.filter(t=>t.day&&t.day<today()&&!t.done).sort((a,b)=>a.day<b.day?-1:1);
const actualSec=t=>(t.actual||0)+(S.running&&S.running.taskId===t.id?(Date.now()-S.running.start)/1000:0);
const weekObjs=w=>[];// objectifs de la semaine retirés (v1.0.3) : les projets les remplacent ; les anciens restent stockés

stamp();
if(!S.seeded){
 S.seeded=true;const d=today();
 [['Exemple : préparer le rendez-vous de lundi',d,'c-organisation',45],['Exemple : répondre aux mails importants',d,'c-admin',30],['Exemple : courses pour le week-end',d,'c-courses',30],['Exemple : renouveler l’assurance auto',null,'c-admin',20],['Exemple : trier les photos de vacances',null,'c-deco',60]]
  .forEach(([title,day,channel,est],i)=>S.tasks.push(newTask({title,day,channel,est,order:i+1})));
 save();
}

/* ---------- état d'interface ---------- */
const VIEWS=['today','dump','habits','backlog','stats','projects','settings','tree'];
// JOUR SÉLECTIONNÉ = `cur`, partagé : toute vue qui choisit un jour ou une tâche datée appelle pickDay(d) ; le volet agenda (viewCal/renderSide) et la Semaine l'écoutent
let sideFocusId=null;
function pickDay(d,id){if(!d)return;window.__pickAt=Date.now();sideFocusId=id||null;if(d===cur){if(sideFocusId&&typeof renderSide==='function')renderSide();return}cur=d;document.querySelectorAll('.wcol[data-day]').forEach(c=>c.classList.toggle('sel',c.dataset.day===d));if(view==='today'&&multiOn()){window.__mcur=d;renderSide()}else if(view==='today')render();else if(typeof renderSide==='function')renderSide()}
let view='today',cur=today(),sideTab='cal',modalTask=null,ritual=null,focusOn=null,focusSub=null,drag=null,dragSched=false,scrolledCal='',lastDay=today();
let gEvents={},gLoading={};
const todo={lists:null,listId:S.settings.todoList||null,tasks:{},loading:false,tLoading:false};

/* ---------- bus d'événements (point d'accroche des futurs modules : gamification, import…) ---------- */
const bus=new EventTarget();
const emit=(type,detail)=>{try{bus.dispatchEvent(new CustomEvent(type,{detail}))}catch(e){}};
window.diem={bus,get state(){return S},save:()=>save(),render:()=>render(),get fn(){return {dayTasks,today,addDays,loadInfo,pushBlock,monday,hasTree,nodeLabel,findNode,applyTree,pathOf,nodeCal,taskCal}}};

/* ---------- tâches ---------- */
const norm=memo(x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),x=>typeof x==='string'?x:null,20000);
function dateWord(w){
 const t0=today(),WD=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];w=norm(w).trim();let m;
 if(/^(aujourd'?hui|aujourd’hui|auj)$/.test(w))return t0;
 if(/^apres-?demain$/.test(w))return addDays(t0,2);
 if(w==='demain')return addDays(t0,1);
 const k=WD.indexOf(w);if(k>=0){const c=parseYmd(t0).getDay();return addDays(t0,((k-c+7)%7)||7)}
 if((m=w.match(/^(\d{1,2})\/(\d{1,2})$/))){const y=new Date().getFullYear();let d=ymd(new Date(y,+m[2]-1,+m[1]));if(d<t0)d=ymd(new Date(y+1,+m[2]-1,+m[1]));return d}
 if(/^\d{4}-\d\d-\d\d$/.test(w))return w;
 return null;
}
// langage naturel → codes de la saisie rapide (v2.8) : « demain à 14h pendant 45 minutes, catégorie natation, urgent, sous-tâches : a, b et c »
const MOIS=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
// tâche existante la plus proche de quelques mots (jour affiché d'abord)
function findTaskByWords(words){const W=norm(words).replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>2);if(!W.length)return null;let best=null,bs=0;
 for(const t of S.tasks){if(t.done)continue;const tw=norm(t.title);let sc=0;for(const w of W)if(tw.includes(w))sc+=w.length;sc=sc/Math.max(8,tw.length)+(t.day===cur?.05:0);if(sc>bs){bs=sc;best=t}}return bs>=.15?best:null}
function nlPre(txt){
 const x={subtasks:[],notes:'',repeat:null,rn:0,rdom:0,dow:null,parent:null};let s=(' '+txt+' ').replace(/([,;.])(?=\s)/g,' $1');
 // sous-tâches et notes : jusqu'à la fin de la phrase (ou jusqu'au marqueur suivant)
 s=s.replace(/\s(?:notes?|nb)\s?:\s?(.+?)(?=\s(?:sous[-\s]?t[aâ]ches?|st)\s?:|$)/i,(m,n)=>{x.notes=n.trim().replace(/[,;.\s]+$/,'');return ' '});
 s=s.replace(/\s(?:sous[-\s]?t[aâ]ches?|st)\s?:\s?(.+?)(?=\s(?:notes?|nb)\s?:|$)/i,(m,l)=>{x.subtasks=l.split(/\s*(?:[,;]|\s>\s|\set\s)\s*/).map(v=>v.trim().replace(/[.\s]+$/,'')).filter(Boolean);return ' '});
 // « > nom d'une tâche » (comme Sunsama) : la nouvelle tâche devient une sous-tâche de celle-là
 s=s.replace(/\s>\s?([^>].*)$/,(m,l)=>{x.parent=l.trim();return ' '});
 s=s.replace(/\s\[([^\]]+)\]/,(m,l)=>{x.subtasks=x.subtasks.concat(l.split(/[,;]/).map(v=>v.trim()).filter(Boolean));return ' '});
 // répétition → routine
 const WD=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 s=s.replace(/\s(?:tous les jours|chaque jour|quotidien(?:ne)?)(?=[\s,.])/i,()=>{x.repeat='daily';return ' '})
  .replace(/\s(?:en semaine|les jours de semaine|du lundi au vendredi)(?=[\s,.])/i,()=>{x.repeat='weekdays';return ' '})
  .replace(/\s(?:chaque|tous les)\s(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s?(?=[\s,.])/i,(m,w)=>{x.repeat='weekly';x.dow=WD.indexOf(w.toLowerCase());return ' '+w+' '})
  .replace(/\s(?:chaque semaine|toutes les semaines|hebdo(?:madaire)?)(?=[\s,.])/i,()=>{x.repeat='weekly';return ' '})
  .replace(/\s(?:chaque mois|tous les mois|mensuel(?:le)?)(?=[\s,.])/i,()=>{x.repeat='monthly';return ' '});
 s=s.replace(/\s(\d{1,3})\s?jours?\s(?:après|apres)\s(?:l['’]avoir\s)?coch[ée]e?(?=[\s,.])/i,(m,n)=>{x.repeat='after';x.rn=+n;return ' '})
  .replace(/\s(?:tous les|toutes les)\s(\d{1,3})\s?jours(?=[\s,.])/i,(m,n)=>{x.repeat='everyN';x.rn=+n;return ' '})
  .replace(/\s(\d)\s?(?:fois|x)\s(?:par|\/)\s?semaine(?=[\s,.])/i,(m,n)=>{x.repeat='nweek';x.rn=+n;return ' '})
  .replace(/\sle\s(\d{1,2})(?:er)?\s(?:de chaque mois|du mois|chaque mois|tous les mois)(?=[\s,.])/i,(m,n)=>{if(+n>=1&&+n<=31){x.repeat='monthly';x.rdom=+n}return ' '});
 // durée, heure
 s=s.replace(/\s(?:pendant|durée|duree)\s?:?\s?(\d{1,3})\s?(?:minutes?|min|mn|m)(?=[\s,.])/i,(m,n)=>' '+n+'m ')
  .replace(/\s(?:pendant\s)?(\d{1,3})\sminutes?(?=[\s,.])/i,(m,n)=>' '+n+'m ')
  .replace(/\s(?:pendant|durée|duree)\s?:?\s?(\d)\s?(?:heures?|h)(?:\s?(\d{2}))?(?=[\s,.])/i,(m,h,mm)=>' '+h+'h'+(mm||'')+' ')
  .replace(/\s(?:pendant\s)?(?:une|1)\sheure(?:\s(?:et\s)?demie)?(?=[\s,.])/i,m=>/demie/i.test(m)?' 1h30 ':' 1h ')
  .replace(/\s(?:pendant\s)?(?:une\s)?demi[-\s]heure(?=[\s,.])/i,()=>' 30m ')
  .replace(/\s(?:pendant\s)?(\d)\sheures?(?=[\s,.])/i,(m,h)=>/^\spendant/i.test(m)?' '+h+'h ':m)
  .replace(/\s(?:à|a|vers)\s(\d{1,2})\s?(?:heures?|h)(?:\s?(\d{2}))?(?=[\s,.])/i,(m,h,mm)=>' à '+h+'h'+(mm||'')+' ')
  .replace(/\s(?:à\s)?(\d{1,2}):(\d{2})(?=[\s,.])/,(m,h,mm)=>' à '+h+'h'+mm+' ');
 // catégorie, projet, priorité, lieu en toutes lettres
 s=s.replace(/\s(?:catégorie|categorie|cat)\s?:?\s([^\s,.;]+)/i,(m,c)=>' #'+c+' ')
  .replace(/\s(?:(?:dans|pour)\s(?:le\s)?projet|projet\s?:)\s?([^\s,.;]+)/i,(m,p)=>' +'+p+' ')
  .replace(/\s(?:priorité|priorite)\s(?:basse|faible)(?=[\s,.])|\s,\spas\surgent(?=\s)|\spas\surgent\s*$/i,()=>' !bas ')
  .replace(/\s(?:priorité|priorite)\s(?:haute|forte|élevée|elevee)(?=[\s,.])|\s,\s(?:urgent|important)e?(?=\s)|\s(?:urgent|important)e?\s*$/i,()=>' ! ')
  .replace(/\s(?:chez moi|à la maison|a la maison)(?=[\s,.])/i,()=>' @maison ').replace(/\s(?:dehors|en extérieur|en exterieur)(?=[\s,.])/i,()=>' @dehors ');
 s=s.replace(/\s@(aujourd['’]hui|auj|demain|apr[eè]s-demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|\d{1,2}\/\d{1,2})(?=[\s,.])/i,(m,w)=>' '+w+' ');
 // jours en toutes lettres
 s=s.replace(/\s(?:ce soir|ce matin|cet après-midi|cet apres-midi|ce midi)(?=[\s,.])/i,()=>' auj ')
  .replace(/\s(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\sprochain(?=[\s,.])/i,(m,w)=>' '+w+' ')
  .replace(/\s(?:la\s)?semaine prochaine(?=[\s,.])/i,()=>{const t0=today();x.day=addDays(monday(t0),7);return ' '})
  .replace(/\sdans\s(\d{1,2})\sjours?(?=[\s,.])/i,(m,n)=>{x.day=addDays(today(),+n);return ' '})
  .replace(/\s(?:le\s)?(\d{1,2})\s(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)(?=[\s,.])/i,(m,d,mo)=>' '+d+'/'+(MOIS.indexOf(norm(mo))+1)+' ');
 // virgules orphelines laissées par les morceaux retirés
 s=s.replace(/\s[,;.]+(?=\s)/g,' ');
 return {txt:s,x}}
function parseQuick(txt){
 const NL=nlPre(txt||'');txt=NL.txt;
 let est=0,channel=null,pj=null,prio='',where='',at=null,badCat=null,badProj=null;
 // « à 14h », « 9h30 » : une heure de la journée ; « 1h », « 2h30 » : une durée (au-delà de 4 h, c'est une heure)
 txt=(' '+txt+' ').replace(/\s(?:à\s)?(\d{1,2})\s?h\s?(\d{2})?(?=\s)/i,(m,h,mm)=>{h=+h;mm=+mm||0;if(/^\sà\s/i.test(m)||h>=5){if(h<24&&mm<60){at=h*60+mm;return ' '}return m}est=h*60+mm;return ' '})
  .replace(/\s~?(\d{1,3})\s?(?:m|min|mn)(?=\s)/i,(m,n)=>{est=+n;return ' '})
  .replace(/\s#(\S+)/,(m,n)=>{const c=findNode(n);if(c){channel=c.id;return ' '}badCat=n;return ' '})
  .replace(/\s\+(\S+)/,(m,n)=>{const p=findProject(n);if(p){pj=p.id;return ' '}badProj=n;return ' '})
  .replace(/\s!{1,3}(?=\s)/,()=>{prio='high';return ' '}).replace(/\s(?:!bas|↓)(?=\s)/i,()=>{prio='low';return ' '})
  .replace(/\s@(maison|chez-?moi|home)(?=\s)/i,()=>{where='home';return ' '}).replace(/\s@(dehors|ext|out)(?=\s)/i,()=>{where='out';return ' '}).replace(/\s@(partout|ordi|boulot|any)(?=\s)/i,()=>{where='any';return ' '});
 let day,due;const t0=today(),WD=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 txt=txt.replace(/\s(?:avant|pour|d'ici)\s+(le\s+)?(aujourd['’]hui|demain|après-demain|apres-demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|\d{1,2}\/\d{1,2})(?=\s)/i,(m,le,w)=>{const d=dateWord(w);if(d){due=d;return ' '}return m});
 txt=txt.replace(/\s(aujourd['’]hui|auj)(?=\s)/i,()=>{day=t0;return ' '})
  .replace(/\s(après-demain|apres-demain)(?=\s)/i,()=>{day=addDays(t0,2);return ' '})
  .replace(/\s(demain)(?=\s)/i,()=>{day=addDays(t0,1);return ' '})
  .replace(/\s(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?=\s)/i,(m,w)=>{const k=WD.indexOf(w.toLowerCase()),c=parseYmd(t0).getDay();day=addDays(t0,((k-c+7)%7)||7);return ' '})
  .replace(/\s(\d{1,2})\/(\d{1,2})(?=\s)/,(m,dd,mm)=>{const y=new Date().getFullYear();let d=ymd(new Date(y,+mm-1,+dd));if(d<t0)d=ymd(new Date(y+1,+mm-1,+dd));day=d;return ' '});
 if(NL.x.day&&day===undefined)day=NL.x.day;
 // routine hebdo « chaque lundi » : le premier jour est ce jour-là
 return {title:txt.trim().replace(/\s+/g,' ').replace(/^[,;:\-–\s]+|[,;:\-–\s]+$/g,''),est,channel,day,due,proj:pj,prio,where,at,badCat,badProj,subtasks:NL.x.subtasks,notes:NL.x.notes,repeat:NL.x.repeat,rn:NL.x.rn,rdom:NL.x.rdom,parent:NL.x.parent};
}
// catégorie déjà donnée à une tâche du même nom (routines, modèles, récurrences)
// une catégorie n'est proposée que si elle existe encore dans l'arbre (sinon la tâche s'afficherait « sans catégorie »)
function catGuess(title){const n=(title||'').trim().toLowerCase();if(!n)return null;const x=S.tasks.find(t=>t.channel&&ch(t.channel)&&(t.title||'').trim().toLowerCase()===n);if(x)return x.channel;const a=(S.archive||[]).find(a=>a.c&&ch(a.c)&&(a.t||'').trim().toLowerCase()===n);if(a)return a.c;const r=typeof hasTree==='function'&&hasTree()?ruleFor(title):null;return r&&ch(r)?r:null}
// catégorie automatique, une seule règle partout : #catégorie tapée ou choisie > celle du projet > même titre déjà classé > règles de l'Arbre.
// catAuto = posée par Diem : elle suit le projet quand la tâche y entre ; un choix à la main l'efface.
function autoCat(t){if(!t||(t.channel&&!t.catAuto))return t;
 const p=t.proj&&typeof proj==='function'&&proj(t.proj),c=(p&&p.channel&&ch(p.channel)&&p.channel)||(t.channel&&ch(t.channel)&&t.channel)||catGuess(t.title);
 if(c&&c!==t.channel){t.channel=c;t.catAuto=1;if(t.block&&typeof pushBlock==='function')try{pushBlock(t)}catch(e){}}return t}
const catManual=(t,c)=>{t.channel=c||null;delete t.catAuto};
function addTask(text,day,opt){
 const q=parseQuick(text);if(!q.title)return null;if(q.day!==undefined)day=q.day;
 if(q.parent){const p=findTaskByWords(q.parent);if(p){p.subtasks=p.subtasks||[];p.subtasks.push({id:uid(),t:q.title,d:false});if(typeof subShow==='function')subShow(p.id);save();render();toast('Sous-tâche de « '+p.title+' »');return {title:q.title,parent:p.id,subOf:true}}}
 // « nouveau projet Déménagement pour le 20/12, sous-tâches : cartons, box » : un projet et ses premières tâches
 {const m=q.title.match(/^(?:nouveau\s+projet|projet)\s*:?\s+(.+)$/i);if(m){S.projects=S.projects||[];const pj={id:uid(),name:m[1].trim(),end:q.due||(q.day&&q.day!==today()?q.day:null),done:false,notes:q.notes||''};S.projects.push(pj);
  (q.subtasks||[]).forEach(x=>{const r=parseQuick(x);if(r.title)S.tasks.push(autoCat(newTask({title:r.title,est:r.est||0,channel:r.channel,day:r.day||null,order:nextOrder(r.day||null),proj:pj.id,prio:r.prio||''})))});
  save();render();toast('Projet « '+pj.name+' » créé'+((q.subtasks||[]).length?' avec '+q.subtasks.length+' tâche'+(q.subtasks.length>1?'s':''):''));return pj}}
 // « nouvelle habitude Lire 10 pages chaque jour » / « habitude : piano en semaine 10m »
 {const m=q.title.match(/^(?:nouvelle\s+habitude|habitude)\s*:?\s+(.+)$/i);if(m&&typeof genHabitTasks==='function'){S.habits=S.habits||[];const h={id:uid(),name:m[1].trim(),kind:/^(?:arr[eê]ter|ne plus|stop)\b/i.test(m[1])?'quit':'build',freq:q.repeat==='weekdays'?'days':q.repeat==='nweek'?'week':'daily',days:q.repeat==='weekdays'?[1,2,3,4,5]:[1,2,3,4,5,6,0],n:q.repeat==='nweek'?Math.min(7,q.rn||3):3,channel:q.channel,icon:'spark',est:q.est||0,toDay:!!q.est,paused:false,log:{},skip:[],created:Date.now(),order:Math.max(0,...S.habits.map(x=>x.order||0))+1};
  S.habits.push(h);genRecurring();save();render();toast('Habitude « '+h.name+' » créée');return h}}
 const t=newTask({title:q.title,est:q.est||0,channel:q.channel,day,order:nextOrder(day),due:q.due||null,proj:q.proj||(opt&&opt.proj)||null,prio:q.prio||'',where:q.where||''});
 if(q.subtasks&&q.subtasks.length){t.subtasks=q.subtasks.map(x=>({id:uid(),t:x,d:false}));if(typeof subShow==='function')subShow(t.id)}if(q.notes)t.notes=q.notes;
 autoCat(t);
 if(t.proj&&t.po==null)t.po=Math.max(-1,...S.tasks.filter(x=>x.proj===t.proj&&x.po!=null).map(x=>x.po))+1;S.tasks.push(t);placeNew(t);
 if(q.at!=null&&t.day&&typeof setBlock==='function'){const dt=parseYmd(t.day);dt.setMinutes(q.at);t.pinned=true;setBlock(t,dt,true);if(typeof syncOrder==='function')syncOrder(t.day)}
 if(q.repeat){if(!t.day)t.day=today();setRecur(t,q.repeat,{n:q.rn,dom:q.rdom})}
 save();render();emit('task:add',{task:t});return t;
}
// cocher / décocher : une seule règle (case, clavier, focus, sélection multiple) ; donePush prévient Google Agenda et To Do
function doneCore(t){
 if(S.running&&S.running.taskId===t.id)stopTimer();
 t.done=!t.done;t.doneAt=t.done?Date.now():null;if(t.done&&!t.day)t.day=today();
 {const h=habitOfTask(t);if(h&&t.day){h.log=Object.assign({},h.log||{});if(t.done)h.log[t.day]=1;else delete h.log[t.day]}}
 {const r=recOf(t);if(r&&r.rule==='after'){if(t.done){r.lastPrev=r.last||null;r.last=today()}else{r.last=r.lastPrev||null;S.tasks=S.tasks.filter(x=>!(x.recurId===r.id&&x!==t&&!x.done))}}
  if(r&&recFloat(r))setTimeout(()=>{genRecurring();render()},0)}
 // faite maintenant alors qu'elle était prévue plus tard (ou un autre jour) : on la range dans l'agenda juste avant l'heure actuelle
 if(t.done){const now=Date.now(),later=t.day!==today()||(t.block&&+new Date(t.block.start)>now);
  if(later&&typeof setRange==='function'){const mins=t.actual>=60?Math.round(t.actual/60):(t.est||15);t.pinned=true;let a=now-mins*60000,b=now;
   // plusieurs cases cochées d'affilée : chaque tâche faite s'enchaîne derrière les précédentes, sans les chevaucher
   for(let k=0;k<30;k++){const hit=S.tasks.filter(x=>x!==t&&x.done&&!x.evId&&x.block&&x.day===today()&&+new Date(x.block.start)<b&&+new Date(x.block.end)>a).sort((p,q)=>+new Date(q.block.end)-+new Date(p.block.end))[0];if(!hit)break;a=+new Date(hit.block.end);b=a+mins*60000}
   setRange(t,new Date(a),new Date(b),true)}else finishBlock(t)}
}
async function toggleDone(id){
 const t=T(id);if(!t)return;
 doneCore(t);save();render();if(t.done){chime(660)}emit(t.done?'task:done':'task:undone',{task:t});
 // projet : la tâche suivante est proposée pour aujourd'hui
 if(t.done&&t.proj&&typeof projTasks==='function'&&proj(t.proj)){const nx=projTasks(t.proj).find(x=>x.day!==today());const pn=proj(t.proj).name;if(nx&&!projTasks(t.proj).some(x=>x.day===today()))setTimeout(()=>toast('Suite de « '+pn+' » : '+nx.title,'Aujourd’hui',()=>{moveTask(nx.id,today(),true);save();render();toast('Pour aujourd’hui')}),400)}
 await donePush(t);
}
async function donePush(t){
 if(t.block&&t.block.gcalId&&gTok())gFetch(`/calendars/${blkCal(t)}/events/${encodeURIComponent(t.block.gcalId)}`,{method:'PATCH',body:JSON.stringify({summary:(t.done?'✓ ':'')+t.title})}).catch(()=>{});
 if(t.src&&msOn()){
  try{await graph(`/me/todo/lists/${encodeURIComponent(t.src.listId)}/tasks/${encodeURIComponent(t.src.taskId)}`,{method:'PATCH',body:JSON.stringify({status:t.done?'completed':'notStarted'})});delete todo.tasks[t.src.listId];renderSide()}
  catch(e){toast('To Do : '+e.message)}
 }
}
// priorité : 'high' (drapeau plein) · '' (normale, sans drapeau) · 'low' (peut glisser)
const PRIOS=[['high','Haute'],['','Normale'],['low','Basse']];
const flagSvg=p=>`<svg class="flag ${p||'mid'}" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M5 4h11l-2 4 2 4H5" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="${p==='high'?'currentColor':'none'}"${p==='low'?' stroke-dasharray="2.5 2.5"':''}/></svg>`;
// une date prévue ne peut pas dépasser l'échéance : on garde le dernier jour possible et on propose de repousser l'échéance
function allowedDay(t,day){
 if(!day||!t.due||day<=t.due)return day;
 const last=t.due<today()?today():t.due;
 toast(`Échéance le ${fmtDay(t.due,{weekday:'long',day:'numeric',month:'short'})} : la tâche reste ${last===today()?'aujourd’hui':'le '+fmtDay(last,{weekday:'long',day:'numeric'})}`,'Repousser l’échéance',()=>{t.due=day;moveTask(t.id,day)});
 return last;
}
function moveTask(id,to,noRender){
 const t=T(id);if(!t)return;
 let day=to==='backlog'?null:to;day=allowedDay(t,day);
 // une tâche en focus qui quitte aujourd'hui : le focus s'arrête (le temps passé est gardé)
 if(day!==today()&&S.running&&S.running.taskId===id){stopTimer();if(typeof focusOn!=="undefined"&&focusOn===id){focusOn=null;focusSub=null}if(typeof focusMin!=="undefined"&&focusMin===id)focusMin=null;if(typeof renderFocus==="function")renderFocus()}
 // une tâche de routine ou d'habitude déplacée : son jour d'origine est marqué « fait ailleurs », pour qu'aucun appareil ne la recrée
 if(t.day&&day!==t.day){if(t.recurId){const r=S.recurring.find(x=>x.id===t.recurId);if(r&&r.rule!=='after'&&!(r.skip||[]).includes(t.day))r.skip=(r.skip||[]).concat(t.day)}
  if(t.habitId&&typeof H==='function'){const h=H(t.habitId);if(h&&!(h.skip||[]).includes(t.day))h.skip=(h.skip||[]).concat(t.day)}}
 // une tâche à heure fixe garde son heure le nouveau jour
 const keep=t.pinned&&t.block&&day&&day!==t.day?new Date(t.block.start):null;
 if(t.block&&ymd(new Date(t.block.start))!==day)clearBlock(t,true);
 t.day=day;if(day)t.inbox=false;t.order=nextOrder(day);
 if(keep&&typeof setBlock==='function'){const dt=parseYmd(day);dt.setHours(keep.getHours(),keep.getMinutes(),0,0);setBlock(t,dt,true)}
 save();if(!noRender)render();
 // arrivée sur un jour qui a déjà la tâche de cette routine ou habitude : une seule reste (après coup, pour ne rien casser chez l'appelant)
 if(day&&(t.habitId||t.recurId)&&S.tasks.some(x=>x!==t&&genKey(x)===genKey(t)))setTimeout(()=>{if(dedupGen()){save();render()}},0);
}
function deleteTask(id){
 const t=T(id);if(!t)return;
 if(S.running&&S.running.taskId===id)S.running=null;
 if(t.recurId){const r=S.recurring.find(x=>x.id===t.recurId);if(r&&r.rule==='after'&&!t.done)r.last=t.day||today(); // « pas cette fois » : le compte repart de ce jour
  else if(r&&t.day){r.skip=r.skip||[];r.skip.push(t.day)}}
 if(t.habitId&&typeof H==='function'){const h=H(t.habitId);if(h&&t.day){h.skip=(h.skip||[]).concat(t.day)}}
 if(t.block)clearBlock(t,true);
 S.tasks=S.tasks.filter(x=>x!==t);save();
}
function rolloverAll(to){
 // comme le report du matin : une tâche d'habitude ou de routine passée ne se reporte pas (elle revient à son jour), sinon elle ferait doublon
 for(const t of pastUndone()){if((t.recurId&&!recKeep(t))||t.habitId)deleteTask(t.id);else moveTask(t.id,to,true)}
 dedupGen();save();render();
}
// une sous-tâche devient une tâche (menu ou glisser) : même catégorie, projet et priorité que sa tâche ; juste après elle, sauf « loose » (le glisser la place)
function subToTask(tid,sid,loose){const p=T(tid),s=p&&(p.subtasks||[]).find(x=>x.id===sid);if(!s)return null;p.subtasks=p.subtasks.filter(x=>x!==s);if(typeof subsSync==='function')subsSync(p,true);
 const t=autoCat(newTask({title:s.t,est:subEst(s)||0,done:!!s.d,doneAt:s.d?Date.now():null,channel:p.channel,catAuto:1,proj:p.proj||null,prio:loose?'':p.prio||'',day:loose?null:p.day||null,order:loose?0:(p.order||0)+.5}));
 S.tasks.push(t);if(!loose){if(t.day)renorm(t.day);if(t.proj&&p.po!=null){projTasks(t.proj,false).filter(x=>x!==t).forEach(x=>{if(x.po>p.po)x.po++});t.po=p.po+1}}
 else if(t.proj)t.po=Math.max(-1,...S.tasks.filter(x=>x.proj===t.proj&&x.po!=null).map(x=>x.po))+1;
 return t}
// éclater une tâche en ses sous-tâches, dans le même jour, au même endroit et dans le même ordre (pas de projet créé)
function splitTaskInDay(t){const subs=(t&&t.subtasks)||[];if(!subs.length||!t.day)return [];
 const day=t.day,base=t.order||0,n=subs.length,out=[];
 if(t.proj&&t.po!=null)projTasks(t.proj,false).filter(x=>x!==t&&x.po>t.po).forEach(x=>x.po+=n-1);
 subs.forEach((s,i)=>{const x=autoCat(newTask({title:s.t,est:subEst(s)||0,done:!!s.d,doneAt:s.d?Date.now():null,channel:t.channel,catAuto:1,proj:t.proj||null,prio:t.prio||'',day,order:base+(i+1)/(n+1)}));
  if(t.proj&&t.po!=null)x.po=t.po+i;S.tasks.push(x);out.push(x)});
 deleteTask(t.id);renorm(day);return out}
// une tâche « N jours après l'avoir cochée » pas faite reste due : elle est reportée comme une tâche normale
const recKeep=t=>{const r=recOf(t);return !!(r&&r.rule==='after')};
function renorm(day){dayTasks(day).forEach((t,i)=>t.order=i+1)}
// une tâche reportée à un autre jour passe devant ce qui y était déjà prévu (l'ordre entre elles est gardé)
function putFront(ids,day){if(!day||day==='backlog')return;const set=new Set(ids),mv=ids.map(T).filter(t=>t&&t.day===day&&!t.done).sort((a,b)=>(a.order||0)-(b.order||0));if(!mv.length)return;
 const rest=dayTasks(day).filter(t=>!set.has(t.id)),lo=rest.length?Math.min(...rest.map(t=>t.order||0)):1;mv.forEach((t,i)=>t.order=lo-mv.length+i);renorm(day)}

/* ---------- récurrence ---------- */
const RULES={daily:'Tous les jours',weekdays:'Jours ouvrés (lun–ven)',weekly:'Chaque semaine',everyN:'Tous les N jours',monthly:'Tel jour du mois',nweek:'N fois par semaine',after:'N jours après l’avoir cochée',manual:'À la demande'};
// v3.5 : 4 rythmes de plus (Jonathan, 5/12) ; r.n = le nombre de jours ou de fois, r.dom = le jour du mois
const RECN={everyN:[2,1,365],nweek:[3,1,7],after:[7,1,365]}; // valeur par défaut, minimum, maximum
const recN=r=>{const d=RECN[r.rule];if(!d)return 0;const n=Math.round(+r.n||d[0]);return Math.max(d[1],Math.min(d[2],n))};
function recLabel(r){if(!r)return '';const n=recN(r);switch(r.rule){
 case'weekly':return 'chaque '+['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][r.dow||0];
 case'everyN':return n===1?'tous les jours':'tous les '+n+' jours';
 case'monthly':return 'le '+(r.dom===1?'1er':(r.dom||1))+' du mois';
 case'nweek':return n+' fois par semaine';
 case'after':return n===1?'le lendemain du jour où je la coche':n+' jours après l’avoir cochée'}
 return (RULES[r.rule]||'').toLowerCase()}
// routine = un paquet de tâches (liste) ; sinon c'est une tâche récurrente isolée
const recIsPack=r=>r.kind?r.kind==='pack':!!((r.subs||[]).length||r.pos||r.rule==='manual');
// une routine peut aussi être une simple liste, ajoutée quand on veut (« à la demande ») : elle remplace les anciens modèles
function tplToRoutines(){const tps=S.templates||[];if(!tps.length)return 0;S.recurring=S.recurring||[];
 tps.forEach(tp=>{const its=tp.items||[];S.recurring.push({id:uid(),title:tp.name||'Liste',rule:'manual',from:today(),skip:[],est:its.reduce((a,i)=>a+(i.est||0),0),channel:(its.find(i=>i.channel)||{}).channel||null,subs:its.map(i=>i.title),pos:'bottom',notes:''})});
 const n=tps.length;S.templates=[];return n}
function routineToday(r,day){const d=day||today(),t=tplTask(r,d,{order:nextOrder(d)});S.tasks.push(t);placeNew(t);return t}
function matches(r,day){const d=parseYmd(day),w=d.getDay();switch(r.rule){case'daily':return true;case'weekdays':return w>0&&w<6;case'weekly':return w===r.dow;
 case'monthly':{const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return d.getDate()===Math.min(r.dom||1,last)} // le 31 tombe le dernier jour des mois courts
 case'everyN':return day>=r.from&&Math.round((parseYmd(day)-parseYmd(r.from))/864e5)%recN(r)===0}
 return false} // nweek et after : pas de jour fixe, voir recDue
// « N fois par semaine » : proposée aujourd'hui tant que l'objectif de la semaine n'est pas atteint
// « N jours après l'avoir cochée » : une seule à la fois ; la suivante arrive N jours après le jour où tu as coché la précédente
function recDue(r,t0){
 if(r.rule==='nweek'){if(t0<(r.from||t0))return null;const w=monday(t0),we=addDays(w,6);
  const n=S.tasks.filter(t=>t.recurId===r.id&&t.done&&t.day>=w&&t.day<=we).length;
  return n<recN(r)?t0:null}
 if(r.rule==='after'){if(S.tasks.some(t=>t.recurId===r.id&&!t.done))return null;
  let d=r.last?addDays(r.last,recN(r)):(r.from||t0);if(d<t0)d=t0;return d<=addDays(t0,6)?d:null}
 return null}
const recFloat=r=>r&&(r.rule==='nweek'||r.rule==='after');
const recOf=t=>t&&t.recurId&&(S.recurring||[]).find(x=>x.id===t.recurId);
// place d'une routine dans la journée : en haut, en bas, ou « Génie » (là où tu as l'habitude de la mettre)
const RECPOS={bottom:'En bas de la journée',top:'En haut de la journée',genie:'Génie : là où je la mets d’habitude'};
function recOrder(r,day){
 const ts=S.tasks.filter(t=>t.day===day&&!t.done).sort((a,b)=>a.order-b.order);
 if(r.pos==='top')return ts.length?ts[0].order-1:1;
 if(r.pos==='genie'&&typeof r.rank==='number'&&ts.length){const i=Math.round(r.rank*ts.length);
  if(i<=0)return ts[0].order-1;if(i>=ts.length)return ts[ts.length-1].order+1;return (ts[i-1].order+ts[i].order)/2}
 return nextOrder(day)}
// le Génie apprend : chaque fois que tu déplaces une tâche de routine ou d'habitude dans sa journée, il retient sa place (0 = en haut, 1 = en bas)
function recLearn(t){const r=t&&((t.recurId&&S.recurring.find(x=>x.id===t.recurId))||(t.habitId&&(S.habits||[]).find(x=>x.id===t.habitId)));if(!r||!t.day)return;
 const ts=S.tasks.filter(x=>x.day===t.day&&!x.done).sort((a,b)=>a.order-b.order),n=ts.length,i=ts.indexOf(t);if(i<0||n<2)return;
 const f=i/(n-1);r.rank=typeof r.rank==='number'?Math.round((r.rank*.6+f*.4)*100)/100:f}
function genRecurring(){
 const t0=today();let changed=false;
 for(let i=0;i<7;i++){const day=addDays(t0,i);
  for(const r of (typeof recSorted==='function'?recSorted():S.recurring)){
   if(recFloat(r)){if(recDue(r,t0)!==day||(r.skip||[]).includes(day))continue}
   else if(day<r.from||(r.skip||[]).includes(day)||!matches(r,day))continue;
   if(S.tasks.some(t=>t.recurId===r.id&&t.day===day))continue;
   if(!r.channel)r.channel=catGuess(r.title);
   S.tasks.push(tplTask(r,day,{id:genId('r',r.id,day),recurId:r.id,order:recOrder(r,day)}));changed=true;
  }}
 if(typeof genHabitTasks==='function'&&genHabitTasks())changed=true;
 if(dedupGen())changed=true;
 if(changed)save();
}
// tâches créées toutes seules (routine, tâche récurrente, habitude) : un numéro fixe par modèle et par jour,
// pour que deux appareils qui la créent chacun de leur côté retombent sur la même tâche à la synchro
function genId(k,src,day){const id='g'+k+'-'+src+'-'+day;return T(id)?uid():id}
// une seule tâche par routine, tâche récurrente ou habitude et par jour (doublons venus d'un autre appareil ou d'un report) :
// on garde la plus avancée (faite, en cours, sous-tâches cochées, temps passé), sinon toujours la même (numéro le plus petit)
const genKey=t=>!t.day?null:t.habitId?'h|'+t.habitId+'|'+t.day:t.recurId?'r|'+t.recurId+'|'+t.day:null;
// 12/12 : à égalité, on garde la tâche que Jonathan a modifiée en dernier (et celle qui a le plus de sous-tâches), jamais « la plus petite id » au hasard
// 12/12 : une occurrence que Jonathan a touchée (déplacée, sous-tâche ajoutée, durée changée…) n'est JAMAIS supprimée quand le rythme de sa routine change :
// seules disparaissent celles qui sont restées telles que Diem les a créées, sur leur jour d'origine
function recPristine(t){if(t.uu)return false;const m=/^gr-.+-(\d{4}-\d{2}-\d{2})$/.exec(t.id||'');if(m&&m[1]!==t.day)return false;return !(t.subtasks||[]).some(x=>x.d)}
function genRank(t){return [t.done?1:0,S.running&&S.running.taskId===t.id?1:0,(t.subtasks||[]).filter(s=>s.d).length,t.actual||0,(t.subtasks||[]).length,t.uu||0]}
function dedupGen(){const keep=new Map(),drop=[];
 for(const t of S.tasks){const k=genKey(t);if(!k)continue;const o=keep.get(k);if(!o){keep.set(k,t);continue}
  const a=genRank(t),b=genRank(o);let c=0;for(let i=0;i<a.length&&!c;i++)c=a[i]-b[i];if(!c)c=t.id<o.id?1:-1;
  if(c>0){drop.push(o);keep.set(k,t)}else drop.push(t)}
 if(!drop.length)return false;
 // rien ne se perd : les sous-tâches et notes des doublons écartés passent dans la tâche gardée
 for(const t of drop){const kp=keep.get(genKey(t));if(!kp||kp===t)continue;kp.subtasks=kp.subtasks||[];
  const have=new Set(kp.subtasks.map(x=>norm(x.t||x.title||'').trim()));
  for(const x of t.subtasks||[]){const n=norm(x.t||x.title||'').trim();if(n&&!have.has(n)){kp.subtasks.push(x);have.add(n)}}
  if(t.notes&&!(kp.notes||'').includes(t.notes))kp.notes=((kp.notes||'')+(kp.notes?'\n':'')+t.notes)}
 for(const t of drop)if(t.block)clearBlock(t,true);
 S.tasks=S.tasks.filter(t=>!drop.includes(t));return true}
function setRecur(t,rule,o){
 let r=t.recurId&&S.recurring.find(x=>x.id===t.recurId);
 if(!rule){
  if(r){S.recurring=S.recurring.filter(x=>x!==r);S.tasks=S.tasks.filter(x=>!(x.recurId===r.id&&x!==t&&!x.done&&x.day&&x.day>(t.day||today())&&recPristine(x)))}
  t.recurId=null;return;
 }
 if(!t.day)t.day=today();
 if(t.proj){t.proj=null;delete t.po} // un seul parent : elle quitte son projet
 if(!r){r=Object.assign({id:uid(),title:t.title},tplFrom(t),{from:t.day,skip:[],kind:'task'});S.recurring.push(r);t.recurId=r.id}
 const b=parseYmd(t.day);if(r.rule!==rule&&(rule==='everyN'||rule==='nweek'))r.from=t.day;r.rule=rule;r.dow=b.getDay();r.dom=b.getDate();
 if(RECN[rule])r.n=recN({rule,n:(o&&o.n)||r.n});if(o&&o.dom)r.dom=o.dom;
 S.tasks=S.tasks.filter(x=>!(x.recurId===r.id&&x!==t&&!x.done&&x.day>t.day&&!matches(r,x.day)&&recPristine(x)));
 genRecurring();
}

/* ---------- minuteur ---------- */
function startTimer(id){stopTimer();S.running={taskId:id,start:Date.now(),sub:null};save();render()}
// temps par sous-tâche (10/12) : quand le focus change de sous-tâche, la séance en cours est coupée et attribuée à la précédente (t.subSec = secondes par sous-tâche)
function subTrack(){const r=S.running;if(!r)return;const want=(typeof focusOn!=='undefined'&&focusOn===r.taskId&&typeof focusSub!=='undefined'&&focusSub)?focusSub:null,cur=r.sub||null;if(want===cur)return;
 const t=T(r.taskId),now=Date.now();if(t){const secs=Math.round((now-r.start)/1000);t.actual=Math.round((t.actual||0)+secs);if(now-r.start>=60000)t.sess=[...(t.sess||[]),[r.start,now,cur]].slice(-50);if(cur&&secs>0){t.subSec=t.subSec||{};t.subSec[cur]=(t.subSec[cur]||0)+secs}}
 r.start=now;r.sub=want;save()}
// chaque séance de chrono est gardée (t.sess = [[début, fin], …]) : l'agenda montre le temps réel en blocs à part, comme Sunsama
function stopTimer(){if(!S.running)return;const t=T(S.running.taskId),st=S.running.start,en=Date.now();if(t){t.actual=Math.round((t.actual||0)+(en-st)/1000);if(en-st>=60000)t.sess=[...(t.sess||[]),[st,en,S.running.sub||null]].slice(-50);if(S.running.sub){t.subSec=t.subSec||{};t.subSec[S.running.sub]=(t.subSec[S.running.sub]||0)+Math.round((en-st)/1000)}}S.running=null;save()}
// séances réelles d'une tâche, rognées au temps passé (s'il a été corrigé à la main) ; le temps saisi sans chrono finit à l'heure où la tâche a été cochée
function realSegs(t){const out=[],now=Date.now();let left=(t.actual||0)*1000;
 for(const [a,b,sb] of (t.sess||[])){if(left<60000)break;const e=Math.min(b,a+left);out.push([a,e,sb||null]);left-=e-a}
 if(left>=60000&&t.done&&t.doneAt){const e=out.length?Math.min(t.doneAt,Math.max(...out.map(x=>x[1]))+left):t.doneAt;const a=e-left;if(!out.some(([x,y])=>x<e&&y>a))out.push([a,e])}
 if(S.running&&S.running.taskId===t.id)out.push([S.running.start,Math.max(now,S.running.start+60000),S.running.sub||null]);
 return out}
let actx=null;
// son « Cristal » : deux sinus clairs qui s'éteignent doucement (désactivable dans Réglages › Apparence)
function chime(f){if(S.settings&&S.settings.sounds===false)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime,k=(f||660)/660;
 const tone=(fr,d,v,at)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.setValueAtTime(fr*k,t+at);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(v,t+at+.008);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g).connect(actx.destination);o.start(t+at);o.stop(t+at+d+.05)};
 tone(1568,.9,.14,0);tone(2349,.7,.06,.06)}catch(e){}}

// Apparence : fonds neutres, mode clair/sombre, une couleur d'accent
const ACCENTS=[{k:'or',n:'Or mat',l:'#856618',d:'#D4B05A'},{k:'peche',n:'Pêche',l:'#A5532F',d:'#E8A283'},{k:'sauge',n:'Sauge',l:'#46724E',d:'#8DBA96'},{k:'lavande',n:'Lavande',l:'#625CA8',d:'#A9A3E6'},{k:'ardoise',n:'Bleu ardoise',l:'#41679E',d:'#86A8D8'},{k:'petrole',n:'Pétrole',l:'#26737A',d:'#6DC0C4'}];
function applyLook(){const s=S.settings||{},r=document.documentElement,a=ACCENTS.find(x=>x.k===s.accent)||ACCENTS[0];r.dataset.accent=a.k;if(s.mode==='light'||s.mode==='dark')r.dataset.theme=s.mode;else delete r.dataset.theme;r.style.colorScheme=s.mode==='light'||s.mode==='dark'?s.mode:'light dark';{let m=document.querySelector('meta[name=color-scheme]');if(!m){m=document.createElement('meta');m.name='color-scheme';document.head.appendChild(m)}m.content=s.mode==='light'||s.mode==='dark'?s.mode:'light dark'}if(!window.__lookMQ){window.__lookMQ=1;try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>applyLook())}catch(e){}}const dark=s.mode==='dark'||(s.mode!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=dark?'#141415':'#f6f6f5'}

// Priorité : la tâche se place en tête (haute), après les hautes (normale) ou en fin (basse), sans bouger les autres
function placeByPrio(t){if(!t||!t.day||t.done)return;const rk=x=>x.prio==='high'?0:x.prio==='low'?2:1;
 const L=dayTasks(t.day).filter(x=>!x.done&&x!==t),r=rk(t);let i;
 if(r===2)i=L.length;else{i=0;L.forEach((x,k)=>{if(rk(x)<r)i=k+1})}
 L.splice(i,0,t);L.forEach((x,k)=>x.order=k+1);dayTasks(t.day).filter(x=>x.done).forEach((x,k)=>x.order=L.length+k+1)}

// Projets en cours : progression et échéance, pour la semaine et la revue
function projListHtml(w){const ps=activeProjects().sort((a,b)=>(a.end||'9')<(b.end||'9')?-1:1),we=w?addDays(w,6):null;
 return ps.length?`<div class="rlist">${ps.map(p=>{const g=projProgress(p.id),soon=we&&p.end&&p.end<=we;return `<div class="rrow${soon?' hot':''}"><div><b>${esc(p.name)}</b><small>${g.n?`${g.done}/${g.n} tâches faites`:'Aucune tâche liée — ajoute +'+esc(p.name.split(' ')[0].toLowerCase())+' en créant une tâche'}${p.end?' · fin '+fmtDay(p.end,{day:'numeric',month:'short'})+(soon?' (cette semaine)':''):''}</small></div></div>`}).join('')}</div>`:'<p class="mute">Aucun projet en cours. Crée-en un dans Réglages › Projets.</p>'}

const projKey=p=>norm(p.name).replace(/[^a-z0-9]+/g,'').slice(0,20)||'projet';

// ---------- moteur : journées de boulot et lieux ----------
// type de journée : '' libre (chez moi) · 'busy' boulot sans pause (aucune tâche) · 'watch' boulot en veille (seulement le faisable n'importe où)
const JOBMODES=[['','Libre','Chez toi : tout peut être placé'],['busy','Boulot sans pause','Aucune tâche pendant le boulot'],['watch','Boulot en veille','Seulement ce qui se fait n’importe où']];
function jobOf(d){const i=S.days[d]||{},s=S.settings;
 if(i.job===undefined||i.job===null){const sg=typeof jobSegs==='function'?jobSegs(d):[];if(!sg.length)return null;return{mode:sg.some(x=>x.mode==='busy')?(sg.every(x=>x.mode==='busy')?'busy':'mixed'):'watch',s:Math.min(...sg.map(x=>x.s)),e:Math.max(...sg.map(x=>x.e)),segs:sg,auto:true}}
 if(!i.job)return null;return{mode:i.job,s:typeof i.js==='number'?i.js:(s.jobStart??9),e:typeof i.je==='number'?i.je:(s.jobEnd??18)}}
const hShort=v=>Math.floor(v)+' h'+(v%1?pad(Math.round(v%1*60)):'');
const jobLabel=d=>{const j=jobOf(d);if(!j)return 'Journée libre';return (j.mode==='busy'?'Boulot sans pause':j.mode==='watch'?'Boulot en veille':'Boulot')+' · '+hShort(j.s)+'–'+hShort(j.e)+(j.auto?' · agenda':'')};
// lieu d'une tâche : 'any' n'importe où (faisable au boulot) · 'home' chez moi · 'out' dehors
const WHERES=[['','Auto'],['any','N’importe où'],['home','Chez moi'],['out','Dehors']];
const CAT_WHERE={'d-corps':'home','c-natation':'out','d-foyer':'home','c-courses':'out','c-demarches':'out','c-piano':'home','c-art':'home','c-lego':'home','c-evenements':'out'};
function catWhere(id){const p=typeof pathOf==='function'?pathOf(id):[];for(let k=p.length-1;k>=0;k--){if(p[k].where)return p[k].where;if(CAT_WHERE[p[k].id])return CAT_WHERE[p[k].id]}return 'any'}
const whereOf=t=>t.where||catWhere(t.channel);
function jobPicker(d,compact){const i=S.days[d]||{},auto=i.job===undefined||i.job===null,j=jobOf(d),m=auto?'auto':(i.job||''),h=v=>hhmm(v);
 const modes=[['auto','Selon l’agenda','Déduit de tes agendas de boulot'],...JOBMODES];
 return `<div class="jobpick"><div class="seg">${modes.map(([v,l,tt])=>`<button class="sm${m===v?' on':''}" data-act="setjob" data-d="${d}" data-v="${v}" title="${tt}">${l}</button>`).join('')}</div>${auto?(j?`<div class="jobsegs">${j.segs.map(x=>`<div class="jobseg ${x.mode}"><b>${hShort(x.s)}–${hShort(x.e)}</b><span>${esc(x.t)}</span><em>${x.mode==='busy'?'sans pause':'en veille'}</em></div>`).join('')}</div>`:`<p class="mute" style="font-size:13px;margin:6px 0 0">Rien de boulot dans tes agendas ce jour-là : journée libre.</p>`):j?`<div class="hoursrow jobh"><label>Boulot de<input type="time" step="900" data-jh="s" data-d="${d}" value="${h(j.s)}"></label><span>→</span><label>à<input type="time" step="900" data-jh="e" data-d="${d}" value="${h(j.e)}"></label></div>${compact?'':`<p class="mute" style="font-size:13px;margin:6px 0 0">${j.mode==='busy'?'Aucune tâche pendant le boulot.':'Pendant le boulot, seulement les tâches faisables n’importe où.'} Trajet de ${S.settings.travel??60} min bloqué avant et après ; ce qui se fait chez toi ou dehors est placé avant ou après.</p>`}`:''}</div>`}

// durée apprise : le temps réel habituel des tâches faites qui portent le même nom (médiane, arrondie à 5 min)
function learnedEst(title){const k=norm(title).replace(/[^a-z0-9]+/g,' ').trim();if(!k)return 0;
 const xs=[...(S.archive||[]).filter(a=>a.a>60&&norm(a.t).replace(/[^a-z0-9]+/g,' ').trim()===k).map(a=>a.a/60),...S.tasks.filter(t=>t.done&&t.actual>60&&norm(t.title).replace(/[^a-z0-9]+/g,' ').trim()===k).map(t=>t.actual/60)].filter(m=>m<=8*60).sort((a,b)=>a-b);
 if(!xs.length)return 0;const m=xs[Math.floor(xs.length/2)];return Math.max(5,Math.round(m/5)*5)}
// aperçu de ce que la saisie rapide a compris
function quickPreview(txt){const q=parseQuick(txt||'');if(!q.title)return '';const out=[];
 if(q.day)out.push(q.day===today()?'aujourd’hui':fmtDay(q.day,{weekday:'long',day:'numeric'}));if(q.at!=null)out.push('à '+hhmm(q.at/60));if(q.badCat)out.push('⚠ catégorie « '+q.badCat+' » inconnue (Arbre pour la créer)');if(q.due)out.push('échéance '+fmtDay(q.due,{day:'numeric',month:'short'}));
 const le=q.est?0:learnedEst(q.title);if(q.est)out.push(fmtMin(q.est));else if(le)out.push('≈ '+fmtMin(le)+' (d’habitude)');
 if(q.prio)out.push(q.prio==='high'?'priorité haute':'priorité basse');if(q.where)out.push({home:'chez moi',out:'dehors',any:'n’importe où'}[q.where]);
 if(q.channel)out.push(nodeLabel(q.channel));if(q.proj){const p=proj(q.proj);if(p)out.push('+'+p.name)}if(q.parent){const p=findTaskByWords(q.parent);out.push(p?'sous-tâche de « '+p.title+' »':'⚠ tâche « '+q.parent+' » introuvable')}if(q.badProj)out.push('⚠ projet « '+q.badProj+' » inconnu');if(q.repeat)out.push('↻ '+recLabel({rule:q.repeat,n:q.rn,dom:q.rdom||parseYmd(q.day&&q.day!=='backlog'?q.day:today()).getDate(),dow:parseYmd(q.day&&q.day!=='backlog'?q.day:today()).getDay()}));if(q.subtasks&&q.subtasks.length)out.push(q.subtasks.length+' sous-tâche'+(q.subtasks.length>1?'s':''));if(q.notes)out.push('note');
 return out.length?out.map(x=>`<span>${esc(x)}</span>`).join(''):''}

// durées proposées : de 5 en 5 min jusqu'à 1 h, de 15 en 15 min jusqu'à 2 h 30, puis de 30 en 30 min jusqu'à 8 h
const DUR_OPTS=[...Array.from({length:12},(_,i)=>5*(i+1)),...Array.from({length:6},(_,i)=>75+15*i),...Array.from({length:11},(_,i)=>180+30*i)];
// durées des sous-tâches (R44) : dès qu'une sous-tâche a une durée, leur somme est le temps estimé de la tâche
const subEst=s=>Math.max(0,+(s&&s.est)||0);
const subsSum=t=>(t.subtasks||[]).reduce((a,s)=>a+subEst(s),0);
const hasSubEst=t=>(t.subtasks||[]).some(s=>subEst(s)>0);
const tplSubsSum=src=>(src.subsEst||[]).reduce((a,n)=>a+(+n||0),0);
const estLocked=v=>v.subtasks?hasSubEst(v):tplSubsSum(v)>0;
const estLockMsg='La durée est la somme des durées des sous-tâches (retire-les pour la fixer à la main).';
const durOpts=v=>{const a=DUR_OPTS.slice();if(v&&!a.includes(v)){a.push(v);a.sort((x,y)=>x-y)}return a};
// les champs d'une tâche : mêmes libellés, mêmes icônes et même ordre dans le menu rapide (clic droit), le menu de la sélection et la fiche
const TFIELDS={est:['Durée','clock'],day:['Jour','cal'],time:['Heure','calendar'],due:['Échéance','bell'],prio:['Priorité','tag'],cat:['Catégorie','tree'],proj:['Projet','folder'],recur:['Répéter','next'],where:['Lieu','home'],actual:['Temps passé','clock']};
const tfl=k=>TFIELDS[k][0];

/* ---------- modèle de tâche (fondation des données, 5/12) ----------
   Une routine, une tâche récurrente (S.recurring) et une habitude (S.habits) sont des « modèles » : ils portent les mêmes
   paramètres qu'une tâche, sous les mêmes noms (est, channel, prio, where, notes ; subs = textes des sous-tâches ;
   dueIn = échéance N jours après le jour prévu), et chaque tâche créée à partir d'eux les reçoit.
   Rattachement (règle unique, choix de Jonathan le 5/12) : une tâche a au plus UN parent : un projet (proj), OU une routine /
   tâche récurrente (recurId), OU une habitude (habitId). Donc pas de projet dans un modèle. Champs inchangés : les anciens appareils les lisent.
   Une routine peut être rattachée à une habitude (r.habit) : la cocher coche l'habitude ce jour-là. */
const TPL_KEYS=['est','channel','prio','where','dueIn','notes','subs','subsEst','subsDel'];
const isHabit=src=>!!src&&src.name!=null&&src.title==null;
const tplTitle=src=>isHabit(src)?src.name:src.title;
const tplOf=t=>!t?null:(t.recurId&&(S.recurring||[]).find(r=>r.id===t.recurId))||(t.habitId&&(S.habits||[]).find(h=>h.id===t.habitId))||null;
// le parent d'une tâche : {k:'rec'|'hab'|'proj', src} ou null ; une tâche qui vient d'un modèle ne va pas dans un projet
const parentOf=t=>{const m=tplOf(t);if(m)return {k:isHabit(m)?'hab':'rec',src:m};const p=t&&t.proj&&typeof proj==='function'&&proj(t.proj);return p?{k:'proj',src:p}:null};
const canProj=t=>!!t&&!tplOf(t);
const NOPROJ_MSG='Une tâche répétée ou d’habitude ne va pas dans un projet';
const tplTasks=src=>S.tasks.filter(t=>t.recurId===src.id||t.habitId===src.id);
// l'habitude d'une tâche : la sienne, ou celle de la routine dont elle vient
const habitOfTask=t=>{if(!t)return null;const id=t.habitId||(recOf(t)||{}).habit;return (id&&(S.habits||[]).find(h=>h.id===id))||null};
const tplDue=(src,day)=>src&&day&&src.dueIn!=null&&src.dueIn!==''?addDays(day,+src.dueIn||0):null;
const projPo=pid=>Math.max(-1,...S.tasks.filter(x=>x.proj===pid&&x.po!=null).map(x=>x.po))+1;
// une tâche née d'un modèle : ses paramètres, puis ce qui est propre à cette tâche (jour, ordre, lien…)
function tplTask(src,day,extra){
 const t=newTask(Object.assign({title:tplTitle(src),est:tplSubsSum(src)||src.est||0,channel:src.channel||null,prio:src.prio||'',where:src.where||'',notes:src.notes||'',day,due:tplDue(src,day),subtasks:(src.subs||[]).map((x,i)=>{const e=+(src.subsEst||[])[i]||0;return e>0?{id:uid(),t:x,d:false,est:e}:{id:uid(),t:x,d:false}})},extra||{}));
 return t}
// les paramètres d'une tâche, pour en faire un modèle (tâche → tâche récurrente, routine → habitude…)
function tplFrom(o){const out={est:o.est||0,channel:o.channel||null,prio:o.prio||'',where:o.where||'',notes:o.notes||'',subs:o.subtasks?o.subtasks.map(s=>s.t):(o.subs||[]).slice()};
 out.subsEst=o.subtasks?o.subtasks.map(subEst):(o.subsEst||[]).slice();if(!out.subsEst.some(n=>n>0))delete out.subsEst;else out.est=out.subsEst.reduce((a,n)=>a+(+n||0),0);
 if(o.dueIn!=null)out.dueIn=o.dueIn;else if(o.due&&o.day&&o.due>=o.day)out.dueIn=Math.round((parseYmd(o.due)-parseYmd(o.day))/864e5);return out}
// changer un paramètre d'un modèle (valeur venue de la fiche)
function tplPut(src,k,v){
 if(k==='title'){const x=String(v||'');if(isHabit(src))src.name=x;else src.title=x.trim()||src.title}
 else if(k==='est'){if(!tplSubsSum(src))src.est=Math.max(0,+v||0)}else if(k==='channel')src.channel=v||null;else if(k==='prio')src.prio=v||'';else if(k==='where')src.where=v||'';
 else if(k==='notes')src.notes=v||'';else if(k==='subs'){src.subs=(v||[]).map(x=>String(x).trim()).filter(Boolean);if(src.subsEst)src.subsEst=src.subsEst.slice(0,src.subs.length)}
 else if(k==='subsDel'){const i=+v;src.subs=(src.subs||[]).filter((_,j)=>j!==i);if(src.subsEst)src.subsEst=src.subsEst.filter((_,j)=>j!==i)}
 else if(k==='subsEst'){src.subsEst=(v||[]).map(n=>Math.max(0,+n||0))}
 else if(k==='dueIn'){if(v===''||v==null)delete src.dueIn;else src.dueIn=Math.max(0,+v||0)}
 else if(k==='habit'){if(v)src.habit=v;else delete src.habit}
 if(k==='subs'||k==='subsDel'||k==='subsEst'){if(src.subsEst&&!src.subsEst.some(n=>n>0))delete src.subsEst;const s=tplSubsSum(src);if(s>0)src.est=s}}
// les tâches à venir, pas encore faites, suivent le modèle (old = le modèle avant le changement)
function tplPush(src,keys,old){const t0=today();old=old||{};
 for(const t of tplTasks(src)){if(t.done||!t.day||t.day<t0)continue;
  for(const k of keys){
   if(k==='title')t.title=tplTitle(src);
   else if(k==='est'){if(src.est||!t.habitId)t.est=src.est||0}
   else if(k==='channel'){if(src.channel)catManual(t,src.channel);else{t.channel=null;autoCat(t)}if(t.block&&typeof pushBlock==='function')try{pushBlock(t)}catch(e){}}
   else if(k==='prio')t.prio=src.prio||'';
   else if(k==='where')t.where=src.where||'';
   else if(k==='dueIn')t.due=tplDue(src,t.day);
   else if(k==='notes'){if(!t.notes||t.notes===(old.notes||''))t.notes=src.notes||''}
   else if(k==='subs'||k==='subsEst'||k==='subsDel'){const prev=t.subtasks||[];t.subtasks=(src.subs||[]).map((x,i)=>{const p=prev.find(s=>s.t===x)||{id:uid(),t:x,d:false},e=+(src.subsEst||[])[i]||0;if(e>0)p.est=e;else delete p.est;return p});if(hasSubEst(t))t.est=subsSum(t);else if(src.est)t.est=src.est}}}}
const durSelect=(t,cls)=>`<select class="dursel ${cls||''}" data-durset="${t.id}" aria-label="Durée estimée"${hasSubEst(t)?` disabled title="${estLockMsg}"`:''}><option value="0" ${t.est?'':'selected'}>${t.est?'—':'Durée…'}</option>${durOpts(t.est).map(v=>`<option value="${v}" ${v===t.est?'selected':''}>${fmtMin(v)}</option>`).join('')}</select>`;

// où va une nouvelle tâche : en haut, en bas, ou à la place choisie par le Génie (priorité et échéance)
function placeNew(t){const pos=S.settings.addPos||'bottom';if(!t.day||pos==='bottom')return;
 if(pos==='top'){const o=dayTasks(t.day).filter(x=>x!==t&&!x.done).map(x=>x.order||0);t.order=(o.length?Math.min(...o):1)-1;renorm(t.day);return}
 // Génie : priorité haute ou échéance du jour d'abord, basse à la fin, sinon après les urgentes
 const was=t.prio;if(t.due&&t.due<=t.day&&was!=='low')t.prio='high';placeByPrio(t);t.prio=was}
const ADDPOS=[['top','Ajouter en haut','addtop'],['bottom','Ajouter en bas','addbottom'],['auto','Le Génie place la tâche','genie']];

// place libre d'un jour (minutes) : heures du jour, moins les rendez-vous occupés et le boulot, moins les tâches déjà prévues
function dayFree(d){const h=dayHours(d);let free=(h.e-h.s)*60;
 try{for(const e of (typeof timedEvents==='function'?timedEvents(d):[]))if(!(typeof evFree==='function'&&evFree(e)))free-=Math.max(0,(new Date(e.end.dateTime)-new Date(e.start.dateTime))/60000)}catch(err){}
 const j=typeof jobOf==='function'?jobOf(d):null;if(j&&j.mode!=='watch')free-=(j.e-j.s)*60;
 return free-dayTasks(d).filter(x=>!x.done).reduce((s,x)=>s+(x.est||30),0)}
// « demain » : si demain est plein, le prochain jour qui a de la place (jusqu'à 2 semaines, et jamais après l'échéance)
function nextFreeDay(t,from){let d=from||addDays(today(),1);const need=t&&t.est||30;
 for(let i=0;i<14;i++){const x=addDays(d,i);if(t&&t.due&&x>t.due)break;if(dayFree(x)>=need)return x}return d}
