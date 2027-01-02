// Diem — synchro entre appareils par fusion (Google Drive)
/* ---------- synchro entre appareils (dossier caché de l'appli dans Google Drive) ---------- */
let syncBusy=false,syncState='',remoteMod=null,syncAgain=false;
let inboxAt=0;
async function dfetch(url,opts={}){
 const t=gTok();if(!t)throw new Error('Google non connecté');
 const r=await fetchT(url,{...opts,headers:{Authorization:'Bearer '+t,...(opts.headers||{})}},opts.method||/alt=media/.test(url)?60000:20000);
 if(r.status===401){lsDel('diem.g');throw new Error('session expirée')}
 if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error((j.error&&j.error.message)||('erreur '+r.status))}
 return r;
}
async function driveSync(light){
 if(!gTok()){if(!syncTried&&!gWas()){syncTried=true;queueFlow()}return}if(syncBusy){if(!light)syncAgain=true;return}syncBusy=true;const was=S.syncedAt;
 try{
  const q=encodeURIComponent("name='journee.json'"); // nom gardé tel quel : tous les appareils partagent ce fichier
  const list=await (await dfetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)`)).json();
  const f=list.files&&list.files[0];
  // chaque envoi de cet appareil est numéroté (seen) : au retour, le fichier dit quel envoi il avait vu, donc sur quelle base fusionner
  const upn=()=>+lsGet('diem.upn')||0;let pendB=null; // base = exactement ce qui part (une modification faite pendant l'envoi n'y est pas)
  const local=()=>{const c=Object.assign({},S);delete c.archive;c.settings=Object.assign({},S.settings);c.seen=Object.assign({},S.seen||{},{[devId]:upn()+1});pendB=mergeBase();return JSON.stringify(c)}; // l'historique a son propre fichier
  const sent=()=>{const n=upn()+1;lsSet('diem.upn',String(n));S.seen=Object.assign({},S.seen||{},{[devId]:n});const b=lsGet('diem.mbase');if(b)lsSet('diem.mbase0',b);lsSet('diem.mbase',JSON.stringify(Object.assign(pendB||mergeBase(),{n})));pendB=null;persist()};
  const agreed=()=>lsSet('diem.mbase',JSON.stringify(Object.assign(mergeBase(),{n:upn()})));
  const dirty=(S.updatedAt||0)>(S.syncedAt||0);
  if(f&&light&&!dirty&&f.modifiedTime===remoteMod){syncState='Synchronisé à '+hm(new Date());return}
  if(f){remoteMod=f.modifiedTime;
   const remote=await (await dfetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`)).json();
   const base=S.syncedAt?S:Object.assign({},S,{tasks:S.tasks.filter(t=>!/^Exemple : /.test(t.title))});
   // base = l'état de mon envoi que ce fichier a vu ; si un autre appareil a envoyé sans avoir vu mon dernier envoi, on repart de l'envoi d'avant (rien n'est annulé)
   let mb=null;try{const rs=(remote.seen||{})[devId]||0,b1=JSON.parse(lsGet('diem.mbase')||'null');mb=b1;
    if(b1&&b1.n!==undefined&&b1.n!==rs&&rs<=upn()){let b0=null;try{b0=JSON.parse(lsGet('diem.mbase0')||'null')}catch(e){}mb=b0&&b0.n===rs?b0:Object.assign({},b1,{items:null})}}catch(e){}
   const merged=mergeState(base,remote,mb);
   if(dataJson(merged)!==dataJson(S)){const run0=S.running&&S.running.taskId;S=Object.assign(defaults(),merged);S.settings=Object.assign(defaults().settings,merged.settings||{});snap=null;stamp();
    // focus lancé ou arrêté sur un autre appareil
    {const run1=S.running&&S.running.taskId;if(run1!==run0){if(run1&&T(run1))toast('Focus en cours sur un autre appareil : '+T(run1).title);else if(run0&&typeof focusOn!=='undefined'&&focusOn===run0&&typeof renderFocus==='function')renderFocus()}}
    if(hasTree())treeColors();genRecurring();stamp(true);render()}
   else{S.archive=merged.archive;S.seen=merged.seen} // seen : ce que le fichier a vu des autres appareils ne doit pas se perdre ; un ancien appareil peut encore envoyer l'historique dans le fichier principal
   S.syncedAt=Date.now();persist();
   if(dataJson(S)!==dataJson(Object.assign(defaults(),remote))){const up=await (await dfetch(`https://www.googleapis.com/upload/drive/v3/files/${f.id}?uploadType=media&fields=id,modifiedTime`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:local()})).json().catch(()=>({}));sent();if(up.modifiedTime)remoteMod=up.modifiedTime}
   else agreed();
   syncState='Synchronisé à '+hm(new Date());
   if(!light)await archSync();
  }else{
   const b='diem'+Date.now(),meta=JSON.stringify({name:'journee.json',parents:['appDataFolder']});
   await dfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${local()}\r\n--${b}--`});
   S.syncedAt=Date.now();sent();syncState='Synchronisé';
  }
 }catch(e){S.syncedAt=was;remoteMod=null;persist(); // rien n'est parti : la modification reste en attente et le fichier Drive sera relu
  if(/rate ?limit|quota/i.test(e.message))pollHold=Date.now()+60000;
  syncState=navigator.onLine===false?'Hors ligne':'Synchro en échec : '+e.message;if(/insufficient|scope|permission/i.test(e.message))syncState='Reconnecte Google pour activer la synchro'}
 finally{syncBusy=false;if(typeof inboxPoll==='function'&&(!light||Date.now()-inboxAt>30000)){inboxAt=Date.now();setTimeout(inboxPoll,50)} // la boîte de Claude : à chaque vraie synchro, sinon toutes les 30 s au plus
  if(typeof taskCopy==='function')setTimeout(taskCopy,100); // copie lisible des tâches : ne peut ni bloquer ni faire échouer la synchro
  if(!syncTried){syncTried=true;queueFlow()}document.querySelectorAll('[data-live="sync"]').forEach(el=>el.textContent=syncLabel());renderSyncBar();if(syncAgain){syncAgain=false;setTimeout(()=>driveSync(),300)}}
}

/* ---------- historique : fichier à part (diem-archive.json), revu au plus toutes les 10 min ou quand il a changé ici ---------- */
let archMod=null,archUp=null,archAt=0;
async function archSync(){
 if(archSigOf(S.archive)===archUp&&Date.now()-archAt<600000)return;archAt=Date.now();
 try{
  const q=encodeURIComponent("name='diem-archive.json'");
  const list=await (await dfetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)`)).json();
  const f=list.files&&list.files[0];let remote=null;
  if(f&&f.modifiedTime!==archMod){remote=await (await dfetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`)).json().catch(()=>null);if(!Array.isArray(remote))remote=[];
   const n0=archSigOf(S.archive);S.archive=archUnion(S.archive,remote);if(archSigOf(S.archive)!==n0)persist();archMod=f.modifiedTime}
  const sg=archSigOf(S.archive),rk=archRank(),rm=remote&&new Map(remote.map(x=>[x.id,x])),need=f?(remote?S.archive.some(x=>!rm.has(x.id)||rk(rm.get(x.id))<rk(x)):sg!==archUp):S.archive&&S.archive.length;
  if(need){const body=JSON.stringify(S.archive||[]);let up;
   if(f)up=await (await dfetch(`https://www.googleapis.com/upload/drive/v3/files/${f.id}?uploadType=media&fields=id,modifiedTime`,{method:'PATCH',headers:{'Content-Type':'application/json'},body})).json().catch(()=>({}));
   else{const b='diem'+Date.now(),meta=JSON.stringify({name:'diem-archive.json',parents:['appDataFolder']});up=await (await dfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`})).json().catch(()=>({}))}
   if(up&&up.modifiedTime)archMod=up.modifiedTime}
  archUp=sg;
 }catch(e){archAt=0} // nouvel essai à la prochaine synchro
}

/* ---------- synchro quasi immédiate : envoi 0,6 s après chaque modification faite par Jonathan, vérification toutes les 4 s ---------- */
// la vérification ne télécharge rien si le fichier Drive n'a pas changé (une seule petite requête, très loin des limites de Google Drive).
// Diem à l'écran : toutes les 4 s environ (décalé au hasard, pour que deux appareils ne tombent pas pile ensemble) ;
// plus touchée depuis 5 minutes : toutes les 15 s ; un refus de Google (« rate limit ») : on patiente une minute
let pollAt=0,pollHold=0,seenAct=Date.now();
['pointerdown','keydown','touchstart'].forEach(k=>addEventListener(k,()=>{seenAct=Date.now()},{capture:true,passive:true}));
setInterval(()=>{if(document.hidden||navigator.onLine===false||syncBusy)return;const now=Date.now(),gap=now<pollHold?60000:now-seenAct<300000?3500+Math.random()*1000:15000;
 if(now-pollAt<gap)return;pollAt=now;driveSync(true)},1000);
window.addEventListener('focus',()=>driveSync(true));
window.addEventListener('online',()=>{renderSyncBar();driveSync()});
window.addEventListener('offline',()=>{syncState='Hors ligne';renderSyncBar();document.querySelectorAll('[data-live="sync"]').forEach(el=>el.textContent=syncLabel())});
window.addEventListener('pagehide',()=>{if((S.updatedAt||0)>(S.syncedAt||0))driveSync()});
// une modification faite ici n'est pas encore partie vers Drive
const syncPending=()=>(S.updatedAt||0)>(S.syncedAt||0);
const syncLabel=()=>syncState+(gTok()&&syncPending()&&!syncBusy?' · modifications en attente d’envoi':'');
// bandeau : cet appareil n'est pas relié à Google (pas synchronisé), ou hors ligne / modifications en attente
function renderSyncBar(){
 const el=document.getElementById('syncbar');if(!el)return;
 const off=!gTok(),was=gWas(),hide=()=>{el.innerHTML='';el.classList.add('hidden');el.classList.remove('soft')};
 if(navigator.webdriver&&!lsGet('diem.sync.test'))return hide();
 if(!off){
  // relié à Google : on signale le hors-ligne et les modifications qui attendent d'être envoyées
  const p=syncPending(),net=navigator.onLine===false,fail=/échec/.test(syncState);
  if(!net&&!(fail&&p))return hide();
  el.classList.remove('hidden');el.classList.add('soft');
  el.innerHTML=net?`<span><b>Hors ligne.</b> ${p?'Tes modifications sont gardées sur cet appareil et partiront au retour du réseau.':'Diem marche normalement ; la synchro reprendra au retour du réseau.'}</span>`
   :`<span><b>Synchro en attente.</b> Tes modifications sont gardées sur cet appareil ; Diem réessaie toute seule.</span><button class="sm" data-act="syncnow">Réessayer</button>`;
  return;
 }
 if(lsGet('diem.sync.hide')===today())return hide();
 el.classList.remove('hidden','soft');
 el.innerHTML=`<span>${was?'Session Google expirée : cet appareil ne se synchronise plus.':'Cet appareil n’est pas synchronisé avec tes autres appareils.'}</span><button class="sm pri" data-act="gin">${was?'Reconnecter':'Connecter Google'}</button><button class="x" data-act="synchide" aria-label="Masquer pour aujourd’hui">×</button>`;
}

// notifications activées sur un autre appareil : l'autorisation du navigateur est demandée ici au premier geste
document.addEventListener('click',function askN(){if(S.settings.notif&&'Notification' in window&&Notification.permission==='default'){try{Notification.requestPermission()}catch(e){}}if(!('Notification' in window)||Notification.permission!=='default'||!S.settings.notif)document.removeEventListener('click',askN,true)},true);
