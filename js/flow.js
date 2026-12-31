// Diem — agenda vivant, focus, temps qui passe, notifications
/* ---------- journée vivante : le focus et le temps qui passe décalent l'agenda ---------- */
const M5=3e5,ceil5=x=>Math.ceil(x/M5)*M5,floor5=x=>Math.floor(x/M5)*M5;
const runningTask=()=>{const r=S.running&&T(S.running.taskId);return r&&!r.done?r:null};
function busyAt(d){return timedEvents(d).filter(e=>!evFree(e)&&!['watch','ignore'].includes(typeof classifyEv==='function'?classifyEv(e):null)).map(e=>[+new Date(e.start.dateTime),+new Date(e.end.dateTime)])}
// créneaux où une tâche de ce lieu ne peut pas être placée : trajet avant/après le boulot, et le boulot lui-même (sauf « n'importe où » en veille)
function locBusy(d,where){const j=jobOf(d);if(!j)return[];const base=+parseYmd(d),ws=base+j.s*3600e3,we=base+j.e*3600e3,tr=(S.settings.travel??60)*60000,out=[];
 if(tr>0){out.push([ws-tr,ws]);out.push([we,we+tr])}
 if(j.segs){if(where!=='any')out.push([ws,we]);for(const x of j.segs)if(x.mode==='busy')out.push([base+x.s*3600e3,base+x.e*3600e3]);return out}
 if(j.mode==='busy'||where!=='any')out.push([ws,we]);return out}
function activate(t){
 const now=Date.now(),d=today();
 if(t.day!==d){t.day=d}
 const b=t.block,inWin=b&&+new Date(b.start)<=now&&+new Date(b.end)>now;
 const left=Math.max(10,(t.est||30)-Math.floor((t.actual||0)/60))*60000;
 if(inWin)setRange(t,new Date(b.start),new Date(Math.max(+new Date(b.end),ceil5(now)+M5)),true);
 else{const st=floor5(now);setRange(t,new Date(st),new Date(Math.max(st+left,ceil5(now)+M5)),true)}
 if(!flowOn())cascade(d);syncOrder(d);save();render();
}
function cascade(d){
 if(d!==today()||S.settings.liveShift===false)return 0;
 const now=Date.now(),r=runningTask(),busy=busyAt(d);
 let cursor=ceil5(now);if(r&&r.block&&r.day===d)cursor=Math.max(cursor,+new Date(r.block.end));
 dayTasks(d).filter(t=>t.evId&&t.block&&!t.done).forEach(t=>busy.push([+new Date(t.block.start),+new Date(t.block.end)]));
 const ts=dayTasks(d).filter(t=>!t.done&&t.block&&t!==r&&!t.evId).sort((a,b)=>new Date(a.block.start)-new Date(b.block.start));
 let n=0;
 for(const t of ts){
  const st=+new Date(t.block.start),en=+new Date(t.block.end);
  if(st>=cursor){cursor=Math.max(cursor,en);continue}
  let dur=en-st;if(en<=now&&t.actual)dur=Math.max(10*60000,(t.est||30)*60000-t.actual*1000);
  let ns=cursor;for(let g=0;g<50;g++){const hit=busy.find(([a,b])=>ns<b&&ns+dur>a);if(!hit)break;ns=ceil5(hit[1])}
  if(Math.abs(ns-st)>=60000){setRange(t,new Date(ns),new Date(ns+dur),true);n++}
  cursor=ns+dur;
 }
 return n;
}
function flowOn(){return S.settings.liveShift!==false}
var flowQ=null,inFlow=false,flowTick=false,flowBreaks={};
// les tâches non faites des jours passés reviennent aujourd'hui, sans bruit ; on compte seulement les reports
// « fin de journée » rétroactive : si l'heure de fin recule la journée (ex. passée de minuit à 4 h), les tâches reportées trop tôt reviennent
function unrollOver(){const t0=today(),cut=dayCut()*3600e3;let n=0;
 for(const t of S.tasks){const rb=t.rb;if(t.done||!rb||!t.day||t.day<=t0||Date.now()-rb.at>30*3600e3)continue;
  if((t.uu||0)>rb.at+3000)continue;            // tu l'as déplacée toi-même depuis : on n'y touche pas
  if(ymd(new Date(rb.at-cut))>t0||rb.from>t0)continue; // reportée pendant une journée finie aussi selon le nouveau réglage
  t.day=t0;t.roll=Math.max(0,(t.roll||1)-1);delete t.rb;if(t.block)clearBlock(t,true);n++}
 return n}
function rollOver(){
 // un appareil resté hors ligne ne reporte rien avant d'avoir reçu les changements des autres appareils
 if(!syncTried&&(gTok()||gWas()))return 0;
 const t0=today();let n=0;const moved=[];
 for(const t of pastUndone()){
  if((t.recurId&&!recKeep(t))||t.habitId){deleteTask(t.id);n++;continue}
  if(t.evId&&t.block){t.done=true;t.doneAt=+new Date(t.block.end);n++;continue} // rendez-vous passé : compté comme fait, il ne revient pas
  if(t.block)clearBlock(t,true);
  t.rb={from:t.day,at:Date.now()};t.rf=t.u||0;t.rfAt=Date.now();t.roll=(t.roll||0)+1;t.pinned=false;t.day=t0;t.order=nextOrder(t0);moved.push(t.id);n++;
 }
 putFront(moved,t0);
 return n;
}
// clôture du soir : ce qui reste du jour passe au lendemain, comme le report automatique du matin
// (habitude, routine : rien à reporter, elles reviennent à leur jour ; rendez-vous passé : compté fait). Pas de marque rb : rien ne la ramène
function closeDayRoll(d){const to=addDays(d,1),moved=[];
 for(const t of S.tasks.filter(x=>x.day===d&&!x.done)){
  if((t.recurId&&!recKeep(t))||t.habitId){deleteTask(t.id);continue}
  if(t.evId&&t.block){t.done=true;t.doneAt=+new Date(t.block.end);continue}
  if(S.running&&S.running.taskId===t.id)stopTimer();
  if(t.block)clearBlock(t,true);
  t.roll=(t.roll||0)+1;t.pinned=false;t.day=to;t.order=nextOrder(to);moved.push(t.id)}
 putFront(moved,to);if(typeof dedupGen==='function')dedupGen();return moved.length}
// règle commune des placements : parmi les tâches à placer (dans l'ordre de la liste), la première qui peut commencer le plus tôt.
// La 1re de la liste passe d'abord si elle tient ; sinon une suivante plus courte remplit le trou avant le rendez-vous.
function earliestFit(pend,startOf){let k=0,ns=startOf(pend[0]);for(let i=1;i<pend.length;i++){const x=startOf(pend[i]);if(x<ns){ns=x;k=i}}return[k,ns]}
// placement théorique d'une journée : [tâche, début, fin] dans l'ordre de la liste
function simFlow(d){
 const t0=today(),H=dayHours(d),base=+parseYmd(d),ws=base+H.s*3600e3,now=Date.now(),r=runningTask(),frozen=(S.days[d]||{}).frozen;
 let cursor=d===t0&&!frozen?Math.max(ceil5(now),ws):ws;
 if(frozen){const st=dayTasks(d).filter(t=>!t.done&&t.block&&!t.pinned).map(t=>+new Date(t.block.start));if(st.length)cursor=Math.min(...st)}
 if(r&&r.day===d&&r.block)cursor=Math.max(cursor,+new Date(r.block.end));
 const busy=busyAt(d);
 for(const t of dayTasks(d))if(t.block&&t!==r&&(t.pinned||t.done))busy.push([+new Date(t.block.start),+new Date(t.block.end)]);
 const out=[],pend=dayTasks(d).filter(t=>!t.done&&t!==r&&!t.pinned),lb={};
 const D=t=>Math.max(10,(t.est||30)-(t.actual?Math.floor(t.actual/60):0))*60000;
 const fit=(t,cur,loc)=>{const dur=D(t),bz=loc?busy.concat(lb[whereOf(t)]=lb[whereOf(t)]||locBusy(d,whereOf(t))):busy;let ns=cur;for(let g=0;g<80;g++){const hit=bz.find(([a,b])=>ns<b&&ns+dur>a);if(!hit)break;ns=ceil5(hit[1])}return ns};
 // dans l'ordre de la liste ; une tâche qui ne peut pas commencer tout de suite (trop longue pour le trou avant un rendez-vous,
 // ou qui attend d'être chez toi) laisse passer les suivantes qui tiennent avant : un créneau libre n'est jamais laissé vide (earliestFit)
 // pauses automatiques (comme Sunsama) : après « breakEvery » min de travail d'affilée, « breakLen » min de pause avant la tâche suivante
 const BE=(S.settings.breakEvery??90)*60000,BL=(S.settings.breakLen??10)*60000,brks=[];
 let chain=null,lastEnd=null,lastKey=null;const catKey=t=>{const dm=t.channel&&typeof domainOf==='function'?domainOf(t.channel):null;return (dm&&dm.id)||t.channel||'-'};if(r&&r.day===d&&r.block){lastKey=catKey(r);chain=+new Date(r.block.start);lastEnd=+new Date(r.block.end)}
 while(pend.length){
  let [k,ns]=earliestFit(pend,t=>fit(t,cursor,true));
  const t=pend.splice(k,1)[0];
  // pauses intelligentes (10/12) : elles tombent entre deux « paquets » (changement de domaine : Corps → Métier…), pas au milieu d'une série
  // de la même famille (on la finit, jusqu'à 1,35 × le temps de travail réglé) ; une série de toutes petites tâches (≤ 10 min) n'est jamais coupée ;
  // la pause est proportionnelle au travail qui vient d'être fait (5 min après ~45 min, la durée réglée après le temps réglé, jusqu'à 2 ×)
  if(BE>0&&BL>0){if(lastEnd!=null&&ns-lastEnd<BL){const worked=lastEnd-chain,same=lastKey!=null&&lastKey===catKey(t),tiny=(t.est||30)<=10&&same;
    const need=!tiny&&(same?worked+D(t)>BE*1.35&&worked>=BE*.5:worked>=BE||worked>=BE*.75&&lastKey!=null&&lastKey!==catKey(t));
    if(need){const bl=Math.max(5*60000,Math.min(2*BL,Math.round(BL*(worked/BE)/300000)*300000));brks.push([lastEnd,lastEnd+bl]);ns=fit(t,Math.max(ns,lastEnd+bl),true);chain=ns}}else chain=ns}
  const ne=ns+D(t);out.push([t,ns,ne]);busy.push([ns,ne]);if(k===0)cursor=ne;lastEnd=Math.max(lastEnd??0,ne);lastKey=catKey(t);
 }
 flowBreaks[d]=brks;
 out.sort((a,b)=>a[1]-b[1]);
 return out;
}
function planFlow(d){
 // agenda vivant : chaque tâche du jour a un créneau, dans l'ordre de la liste, à partir de maintenant ; les créneaux épinglés et les rendez-vous occupés sont contournés
 const t0=today();if(d<t0)return 0;
 // rendez-vous pas encore reçus de Google : on attend, sinon tout serait placé dessus puis replacé (et renvoyé à Google) deux fois
 if(gTok()&&!gEvents[d]){ensureRange(d,d);return 0}
 const now=Date.now(),r=runningTask(),frozen=(S.days[d]||{}).frozen;
 if(!frozen)for(const t of dayTasks(d))if(t.pinned&&!t.done&&t.block&&!t.evId&&+new Date(t.block.end)<=now&&t!==r)t.pinned=false;
 let n=0;
 // une indisponibilité ajoutée après coup repousse aussi les créneaux fixés à la main
 for(const t of dayTasks(d))if(t.pinned&&!t.done&&t.block&&!t.evId&&t!==r&&+new Date(t.block.end)>now){const st=+new Date(t.block.start),dur=+new Date(t.block.end)-st,x=uaClear(st,dur).at;if(x!==st){setRange(t,new Date(x),new Date(x+dur),true);n++}}
 let plan=simFlow(d);
 // la journée déborde : ce qui finirait après l'heure de fin glisse au lendemain, sans message.
 // D'abord les drapeaux bas, puis les tâches normales ; jamais une priorité haute ni une échéance qui tombe ce jour-là.
 // aujourd'hui, rien ne glisse tant que tu n'as pas confirmé tes heures du jour
 // v1.5 : plus de report en cours de journée (trop brutal) — ce qui n'est pas fait passe au lendemain à minuit (rollOver)
 if(S.settings.autoSlide&&!frozen&&(d!==t0||(S.days[d]||{}).planned)){
  const end=+parseYmd(d)+dayHours(d).e*3600e3,next=addDays(d,1),canGo=t=>t.prio!=='high'&&!(t.due&&t.due<=d);
  for(let g=0;g<80&&plan.length&&plan[plan.length-1][2]>end;g++){
   const over=plan.filter(p=>p[2]>end).map(p=>p[0]);
   const pool=plan.map(p=>p[0]).filter(canGo);
   const pick=[...pool].reverse().find(t=>t.prio==='low')||[...over].reverse().find(canGo)||null;
   if(!pick)break;
   if(pick.block)clearBlock(pick,true);
   pick.day=next;pick.order=0.5;pick.slid=d;pick.roll=(pick.roll||0)+1;renorm(next);n++;
   plan=simFlow(d);
  }
 }
 const nextDay=+parseYmd(addDays(d,1));
 for(const [t,ns,ne] of plan){
  // ce qui ne tient pas avant minuit (priorité haute, échéance du jour) reste sur sa journée, sans créneau, au lieu de basculer au lendemain
  if(ns>=nextDay){if(t.block)clearBlock(t,true);continue}
  const same=t.block&&Math.abs(+new Date(t.block.start)-ns)<60000&&Math.abs(+new Date(t.block.end)-ne)<60000;
  if(!same){setRange(t,new Date(ns),new Date(ne),true);n++}
 }
 return n;
}
function queueFlow(){if(inFlow||!flowOn())return;clearTimeout(flowQ);flowQ=setTimeout(runFlow,60)}
function runFlow(){
 if(!flowOn())return;inFlow=true;let n=0;
 try{n+=rollOver();n+=scheduleDue();const t0=today(),days=new Set([t0,addDays(t0,1)]);if(cur>t0)days.add(cur);if(multiOn()){for(let i=0;i<7;i++){const x=addDays(cur,i);if(x>=t0)days.add(x)}}if(layout==='cal')bigDays().forEach(x=>{if(x>=t0)days.add(x)});for(const d of days)n+=planFlow(d)}
 finally{inFlow=false}
 stamp(true); // ce que Diem vient de ranger toute seule n'est pas un geste de Jonathan (synchro)
 if(n){persist();if(!rz&&!drag)render()}
}
const remindMin=()=>{const v=+S.settings.remind;return v>0?v:5};
const notifOk=()=>S.settings.notif&&'Notification' in window&&Notification.permission==='granted';
/* ---------- rappels sur UN seul appareil (v3.9) ----------
   Par défaut : l'appareil utilisé en dernier (toucher, clic, touche, ou Diem remise à l'écran), connu des autres par la synchro.
   Réglages › Notifications : « tous mes appareils » ou « seulement cet appareil ». */
const devId=(()=>{let v=lsGet('diem.dev');if(!v){v='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);lsSet('diem.dev',v)}return v})();
const devKind=()=>/Android|iPhone|iPod|Mobi/i.test(navigator.userAgent)?'téléphone':/iPad|Tablet/i.test(navigator.userAgent)?'tablette':'ordinateur';
// notifications possibles ici ? 'ok' | 'off' (pas activées) | 'blocked' (refusées par le navigateur) | 'frame' (Diem ouverte dans une autre page, ex. la démo) | 'none' (navigateur sans notifications)
function notifState(){if(!('Notification' in window))return 'none';let fr=false;try{fr=window.top!==window}catch(e){fr=true}if(Notification.permission==='denied')return fr?'frame':'blocked';if(Notification.permission==='granted')return S.settings.notif?'ok':'off';return fr?'frame':'off'}
// comment débloquer, selon l'appareil (sans jargon)
function notifHelpHtml(){const st=notifState(),ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),andr=/Android/.test(ua),inst=matchMedia('(display-mode: standalone)').matches,saf=/Safari/.test(ua)&&!/Chrome|Chromium|Edg|Android/.test(ua);
 if(st==='frame')return `<div class="notifhelp"><b>Ici, les notifications ne peuvent pas s’afficher.</b> Diem est ouverte à l’intérieur d’une autre page (comme la démo), qui les bloque. Ouvre Diem directement, à son adresse habituelle ou depuis son icône, puis clique « Activer ».</div>`;
 if(st==='none')return `<div class="notifhelp"><b>Ce navigateur ne sait pas afficher de notifications.</b> ${ios?'Sur iPhone, ajoute d’abord Diem à l’écran d’accueil (bouton Partager › « Sur l’écran d’accueil »), puis ouvre-la depuis son icône.':'Ouvre Diem dans Chrome, Edge ou Safari.'}</div>`;
 if(st!=='blocked')return '';
 const steps=ios?['Ouvre les <b>Réglages</b> de l’iPhone','<b>Notifications</b> › <b>Diem</b>','Active <b>Autoriser les notifications</b>']
  :andr&&inst?['Reste appuyé sur l’icône de Diem','<b>Infos sur l’appli</b> › <b>Notifications</b>','Active les notifications, puis reviens ici']
  :andr?['Touche l’icône à gauche de l’adresse, en haut','<b>Autorisations</b> › <b>Notifications</b>','Choisis <b>Autoriser</b>, puis recharge la page']
  :saf?['Menu <b>Safari</b> › <b>Réglages</b> › <b>Sites web</b>','<b>Notifications</b> dans la liste de gauche','En face de Diem, choisis <b>Autoriser</b>']
  :['Clique l’icône à gauche de l’adresse, en haut de la fenêtre'+(inst?' (dans l’appli installée : les trois points en haut › <b>Infos sur l’appli</b>)':''),'En face de <b>Notifications</b>, choisis <b>Autoriser</b>','Recharge la page'];
 return `<div class="notifhelp"><b>Le navigateur bloque les notifications de Diem sur cet appareil.</b> Diem ne peut pas les débloquer seule : il faut le faire une fois, à la main.<ol>${steps.map(x=>`<li>${x}</li>`).join('')}</ol><button class="sm" data-act="notifcheck">C’est fait, vérifier</button></div>`}
// le navigateur change l'autorisation (débloquée à la main) : on met l'écran à jour tout seul
try{navigator.permissions&&navigator.permissions.query({name:'notifications'}).then(p=>{p.onchange=()=>{if(p.state==='granted'&&!S.settings.notif){S.settings.notif=true;save()}render()}}).catch(()=>{})}catch(e){}
function markActive(){if(!notifOk())return; // un appareil qui ne peut pas sonner ne prend pas les rappels des autres
 const l=S.settings.lastDev;if(l&&l.id===devId)return;S.settings.lastDev={id:devId,kind:devKind(),at:Date.now()};save()}
function ringDev(){const s=S.settings,w=s.notifWhere||'last';if(w==='all')return null;const x=w==='one'?s.notifDev:s.lastDev;return x&&x.id?x:null}
const ringHere=()=>{const x=ringDev();return !x||x.id===devId};
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,markActive,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)markActive()});
function notify(key,title,body,force){
 // la clé est retenue même quand un autre appareil sonne : on ne rejoue pas un rappel déjà donné ailleurs
 const d=today();let n;try{n=JSON.parse(lsGet('diem.notified')||'{}')}catch(e){n={}}if(n.d!==d)n={d,k:[]};if(n.k.includes(key))return;n.k.push(key);lsSet('diem.notified',JSON.stringify(n));
 const opt={body,icon:'lampe-192.png',badge:'lampe-badge.png',tag:key};
 const show=()=>{if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.ready.then(r=>r.showNotification(title,opt)).catch(()=>{try{new Notification(title,opt)}catch(e){}});
  else{try{new Notification(title,opt)}catch(e){}}};
 if(force)return show();
 if(!ringHere())return;
 // Diem en arrière-plan ne se synchronise pas : on vérifie d'abord qu'un autre appareil n'a pas pris le relais
 if(document.hidden&&gTok()&&typeof driveSync==='function'&&(S.settings.notifWhere||'last')!=='all'){Promise.resolve(driveSync(true)).catch(()=>{}).then(()=>{if(ringHere())show()});return}
 show();
}
function notifyTick(){
 if(!notifOk())return;const d=today(),now=Date.now(),s=S.settings,info=S.days[d]||{},base=+parseYmd(d);
 if(now>=base+s.workStart*3600e3&&now<base+(s.workStart+3)*3600e3&&!info.planned)notify('plan','Planifie ta journée','Quelques minutes pour choisir et ordonner tes tâches du jour.');
 if(now>=base+s.workEnd*3600e3&&!info.shutdown)notify('shut','Clôture ta journée','Fais le bilan et range ce qui reste pour demain.');
 const r=runningTask();
 if(r&&r.est&&actualSec(r)>=r.est*60)notify('est'+r.id+'-'+r.est,'Temps estimé atteint : '+r.title,fmtMin(r.est)+' prévues. Tu continues, ou tu passes à la suite ?');
 for(const t of dayTasks(d))if(!t.done&&t.block&&t!==r){const st=+new Date(t.block.start);if(st<=now+30000&&st>now-120000)notify('t'+t.id+st,'C’est l’heure : '+t.title,(t.est?fmtMin(t.est)+' prévues':'')+(t.block?' · jusqu’à '+hm(new Date(t.block.end)):''))}
 // rappel avant : même délai pour une tâche à heure fixe et pour un rendez-vous (Réglages › Notifications)
 const rm=remindMin()*60000;
 for(const t of dayTasks(d))if(!t.done&&(t.pinned||!flowOn())&&t.block&&t!==r&&!t.evId){const st=+new Date(t.block.start);if(st-now<=rm&&st-now>60000)notify('r'+t.id+st,'Dans '+Math.round((st-now)/60000)+' min : '+t.title,'À '+hm(new Date(st))+(t.est?' · '+fmtMin(t.est)+' prévues':''))}
 dueNotify(d,now,base,s);
 for(const e of timedEvents(d))if(!evFree(e)){const st=+new Date(e.start.dateTime);if(st-now<=rm&&st-now>-60000)notify('e'+e.id,(st-now>60000?'Dans '+Math.round((st-now)/60000)+' min : ':'Maintenant : ')+(e.summary||'rendez-vous'),hm(new Date(st))+'–'+hm(new Date(e.end.dateTime)))}
}
function liveTick(){
 notifyTick();
 if(flowOn()){const r=runningTask(),now=Date.now();if(r&&r.block&&r.day===today()&&+new Date(r.block.end)<now+60000){inFlow=true;setRange(r,new Date(r.block.start),new Date(ceil5(now)+M5),true);inFlow=false}flowTick=true;try{runFlow()}finally{flowTick=false}return}
 const d=today(),now=Date.now();let ch=false;const r=runningTask();
 if(r&&r.day===d){if(!r.block){activate(r);return}if(+new Date(r.block.end)<now+60000){setRange(r,new Date(r.block.start),new Date(ceil5(now)+M5),true);ch=true}}
 if(cascade(d))ch=true;
 if(ch){syncOrder(d);save(true);if(!rz&&!drag)render()}
}
function finishBlock(t){
 // tâche terminée en avance : le créneau se raccourcit et les créneaux enchaînés derrière remontent
 if(!t.block||t.day!==today())return;
 const now=Date.now(),st=+new Date(t.block.start),oldEnd=+new Date(t.block.end);
 if(oldEnd<=now||st>now)return;
 const ne=Math.max(st+M5,ceil5(now));setRange(t,new Date(st),new Date(ne),true);
 let from=oldEnd,to=ne;
 for(const x of dayTasks(t.day).filter(x=>!x.done&&x.block&&!x.evId).sort((a,b)=>new Date(a.block.start)-new Date(b.block.start))){
  const xs=+new Date(x.block.start),xe=+new Date(x.block.end);
  if(Math.abs(xs-from)<=60000){setRange(x,new Date(to),new Date(to+(xe-xs)),true);from=xe;to=to+(xe-xs)}
 }
}
function relocateBlocks(){
 // déplace les créneaux à venir vers le bon agenda après un changement de correspondance
 const now=Date.now();S.tasks.filter(t=>t.block&&t.block.gcalId&&!t.done&&+new Date(t.block.end)>now&&(t.block.cal||S.settings.calendarId||'primary')!==taskCal(t)).forEach(t=>pushBlock(t));
}
function clearBlock(t,noRender){
 const id=t.block&&t.block.gcalId,cl=blkCal(t);t.block=null;save();
 if(id&&gTok())gFetch(`/calendars/${cl}/events/${encodeURIComponent(id)}`,{method:'DELETE'}).catch(()=>{});
 if(!noRender)render();
}
function dueLabel(t){
 if(!t.due)return '';const n=Math.round((parseYmd(t.due)-parseYmd(today()))/864e5);
 const cls=t.done?'':n<0?' late':n<=1?' soon':'';const txt=n<0?`en retard de ${-n} j`:n===0?'aujourd’hui':n===1?'demain':n<7?`dans ${n} j`:fmtDay(t.due,{day:'numeric',month:'short'});
 return `<span class="due${cls}" title="Échéance : ${fmtDay(t.due)}">⏰ ${txt}</span>`;
}
function scheduleDue(){
 // une tâche dont l'échéance est aujourd'hui (ou passée) et qui n'est sur aucun jour à temps vient sur aujourd'hui
 // une seule fois par échéance (dueAdv) : si tu la remets ailleurs ensuite, Diem respecte ton choix et ne te prévient plus
 if(!syncTried&&(gTok()||gWas()))return 0; // comme le report : attendre les changements des autres appareils
 const t0=today();let n=0,msgs=[];
 for(const t of S.tasks){
  if(t.done||!t.due||t.dueAdv===t.due)continue;
  if(t.day&&t.day<=t.due&&t.day>=t0)continue;
  if(t.day&&t.day<t0)continue; // en retard : géré par le report
  // seulement si c'est urgent : échéance aujourd'hui ou dépassée → aujourd'hui ; sinon la tâche reste où tu l'as mise
  if(t.due>t0)continue;const best=t0;
  if(best&&best!==t.day){if(t.block&&ymd(new Date(t.block.start))!==best)clearBlock(t,true);t.day=best;t.dueAdv=t.due;t.inbox=false;t.order=nextOrder(best);n++;msgs.push(t.title+' → '+fmtDay(best,{weekday:'short',day:'numeric'}))}
 }
 if(n)toast((n>1?n+' tâches planifiées':'Planifiée')+' avant l’échéance : '+msgs.slice(0,2).join(', '));
 return n;
}
function syncOrder(d){
 // la liste suit l'agenda : les tâches planifiées reprennent l'ordre horaire, les autres gardent leur place
 const ts=dayTasks(d).filter(t=>!t.done),slots=[];ts.forEach((t,i)=>{if(t.block)slots.push(i)});
 const bl=ts.filter(t=>t.block).sort((a,b)=>new Date(a.block.start)-new Date(b.block.start)),arr=ts.slice();
 slots.forEach((pos,k)=>arr[pos]=bl[k]);arr.forEach((t,i)=>t.order=i+1);dayTasks(d).filter(t=>t.done).forEach((t,i)=>t.order=arr.length+i+1);
}
// durées des sous-tâches : leur somme fixe le temps estimé (silent : sans enregistrer ni redessiner, l'appelant s'en charge)
function subsSync(t,silent){if(!t||!hasSubEst(t))return;const s=subsSum(t);if(t.est===s)return;
 t.est=s;if(t.recurId){const r=(S.recurring||[]).find(x=>x.id===t.recurId);if(r&&!tplSubsSum(r))r.est=s}
 if(t.block){setBlock(t,new Date(t.block.start),true);if(t.day&&!flowOn())pushOverlaps(t.day,t)}
 if(!silent){save();render()}}
function setEst(t,v){
 if(hasSubEst(t)&&v!==subsSum(t)){toast(estLockMsg);render();return}
 t.est=v;if(t.recurId){const r=S.recurring.find(x=>x.id===t.recurId);if(r)r.est=v}
 if(t.block){setBlock(t,new Date(t.block.start),true);if(t.day&&!flowOn())pushOverlaps(t.day,t)}
 t.aiSug=null;save();render();
}
function pushOverlaps(d,from){
 // décale vers plus tard uniquement les créneaux qui se chevauchent, sans toucher aux autres
 const ts=dayTasks(d).filter(t=>!t.done&&t.block&&!t.evId).sort((a,b)=>new Date(a.block.start)-new Date(b.block.start));let n=0;
 for(let i=1;i<ts.length;i++){const prevEnd=new Date(ts[i-1].block.end);if(new Date(ts[i].block.start)<prevEnd){setBlock(ts[i],prevEnd,true);n++}}
 if(n)toast(n+' créneau'+(n>1?'x':'')+' décalé'+(n>1?'s':'')+' pour éviter un chevauchement');return n;
}
function reflow(d){
 // suit l'ordre de la liste : les tâches déjà placées dans l'agenda sont réenchaînées dans cet ordre
 const ts=dayTasks(d).filter(t=>!t.done&&t.block&&!t.evId);if(ts.length<2)return 0;
 const base=parseYmd(d),mins=x=>{const a=new Date(x);return a.getHours()*60+a.getMinutes()};
 let st=Math.min(...ts.map(t=>mins(t.block.start)));
 const busy=timedEvents(d).filter(e=>!evFree(e)).map(e=>[mins(e.start.dateTime),mins(e.end.dateTime)]);
 S.tasks.filter(t=>(t.done||t.evId)&&t.block&&ymd(new Date(t.block.start))===d).forEach(t=>busy.push([mins(t.block.start),mins(t.block.end)]));
 let n=0;const pend=ts.slice(),from=x=>{const dur=x.est||30;let m=st;for(let g=0;g<200;g++){const hit=busy.find(([a,b])=>m<b&&m+dur>a);if(!hit)break;m=Math.ceil(hit[1]/5)*5}return m};
 while(pend.length){const [k,m]=earliestFit(pend,from),t=pend.splice(k,1)[0],dur=t.est||30;
  const dt=new Date(base);dt.setMinutes(m);if(dt.toISOString()!==new Date(t.block.start).toISOString()){setBlock(t,dt,true);n++}
  busy.push([m,m+dur]);if(k===0)st=m+dur}
 return n;
}
function autoBox(d){
 const s=S.settings,base=parseYmd(d);
 let from=s.workStart*60;
 if(d===today()){const n=new Date();from=Math.max(from,Math.ceil((n.getHours()*60+n.getMinutes())/15)*15)}
 const end=s.workEnd*60;
 const busy=timedEvents(d).filter(e=>!evFree(e)).map(e=>{const a=new Date(e.start.dateTime),b=new Date(e.end.dateTime);return[a.getHours()*60+a.getMinutes(),b.getHours()*60+b.getMinutes()+(ymd(b)!==d?1440:0)]});
 S.tasks.filter(t=>t.block&&ymd(new Date(t.block.start))===d).forEach(t=>{const a=new Date(t.block.start),b=new Date(t.block.end);busy.push([a.getHours()*60+a.getMinutes(),b.getHours()*60+b.getMinutes()])});
 let n=0;
 for(const t of dayTasks(d).filter(t=>!t.done&&!t.block)){
  const dur=t.est||30;let st=from;
  for(let guard=0;guard<200;guard++){const hit=busy.find(([a,b])=>st<b&&st+dur>a);if(!hit)break;st=Math.ceil(hit[1]/5)*5}
  if(st+dur>end)continue;
  const dt=new Date(base);dt.setMinutes(st);setBlock(t,dt,true);busy.push([st,st+dur]);n++;
 }
 syncOrder(d);save();render();return n;
}

// rappels d'échéance : 3 jours avant (si pas de date prévue), la veille au soir, le matin du jour J, chaque matin en cas de retard
function dueNotify(d,now,base,s){
 const open=S.tasks.filter(t=>!t.done&&t.due),tom=addDays(d,1),morning=now>=base+s.workStart*3600e3,evening=now>=base+s.workEnd*3600e3;
 const list=xs=>xs.slice(0,3).map(t=>t.title).join(' · ')+(xs.length>3?' · +'+(xs.length-3):'');
 if(morning){
  const today_=open.filter(t=>t.due===d),late=open.filter(t=>t.due<d),soon=open.filter(t=>!t.day&&t.due>d&&t.due<=addDays(d,3));
  if(today_.length)notify('dueJ','Échéance aujourd’hui',list(today_));
  if(late.length)notify('dueLate',late.length>1?late.length+' échéances dépassées':'Échéance dépassée',list(late));
  if(soon.length)notify('dueSoon','Échéance dans '+(soon.length>1?'les prochains jours':'quelques jours')+', pas encore prévue',list(soon));
 }
 if(evening){const tm=open.filter(t=>t.due===tom);if(tm.length)notify('dueEve','Demain : échéance',list(tm))}
}
