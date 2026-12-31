// Diem — Google Agenda : connexion, lecture des agendas, créneaux
/* ---------- Google Agenda (OAuth implicite, côté navigateur) ---------- */
// adresse de retour OAuth : toujours la forme canonique (sans index.html, avec la barre finale),
// pour qu'une appli installée ouverte sur une variante de l'adresse reste acceptée par Google et Microsoft
const REDIRECT=(()=>{let p=location.pathname.replace(/index\.html$/i,'');if(!p.endsWith('/'))p+='/';
 if(/(^|\.)github\.io$/i.test(location.hostname))p=p.toLowerCase();return location.origin+p})();
// agenda cible d'une tâche : celui de sa catégorie, sinon celui de son contexte, sinon l'agenda par défaut
function taskCal(t){const c=ch(t.channel);if(c&&c.lvl!==undefined)return nodeCal(c.id)||S.settings.calendarId||'primary';return (c&&c.cal)||(c&&c.ctx&&(S.settings.ctxCal||{})[c.ctx])||S.settings.calendarId||'primary'}
const blkCal=t=>encodeURIComponent((t.block&&t.block.cal)||S.settings.calendarId||'primary');
function gTok(){try{const o=JSON.parse(lsGet('diem.g')||'null');return o&&o.exp>Date.now()+30000?o.t:null}catch(e){return null}}
const gWas=()=>!!lsGet('diem.g.on');
// numéro à usage unique joint à chaque demande de connexion : au retour, un lien fabriqué par quelqu'un d'autre ne l'a pas et est ignoré
function oauthState(kind){const n=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
 let L=[];try{L=JSON.parse(lsGet('diem.oauth')||'[]')}catch(e){}
 lsSet('diem.oauth',JSON.stringify([...L.filter(x=>Date.now()-x.at<36e5),{n,at:Date.now()}].slice(-5)));
 return kind+'|'+view+'|'+cur+'|'+n}
function oauthCheck(n){let L=[];try{L=JSON.parse(lsGet('diem.oauth')||'[]')}catch(e){}
 const ok=!!n&&L.some(x=>x.n===n&&Date.now()-x.at<36e5);if(ok)lsSet('diem.oauth',JSON.stringify(L.filter(x=>x.n!==n)));return ok}
function gLogin(silent){
 if(!S.settings.googleClientId){toast('Ajoute d’abord ton identifiant client Google dans Réglages');go('settings');return}
 const hint=lsGet('diem.g.email');
 const p=new URLSearchParams({client_id:S.settings.googleClientId.trim(),redirect_uri:REDIRECT,response_type:'token',scope:'email https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/drive.appdata'+(lsGet('diem.g.mail')?(lsGet('diem.g.mailmod')?' https://www.googleapis.com/auth/gmail.modify':' https://www.googleapis.com/auth/gmail.readonly'):'')+(lsGet('diem.g.inbox')?' https://www.googleapis.com/auth/drive.readonly':'')+(lsGet('diem.g.remarks')?' https://www.googleapis.com/auth/drive.file':''),include_granted_scopes:'true',state:oauthState(silent?'gs':'g'),prompt:silent?'none':'consent'});
 if(hint)p.set('login_hint',hint);
 if(silent)lsSet('diem.g.last',String(Date.now()));
 location.href='https://accounts.google.com/o/oauth2/v2/auth?'+p;
}
function gSilent(){
 // renouvelle la session Google sans clic (aller-retour éclair) quand elle a expiré et que tu n'es pas en train de saisir
 if(gTok()||!gWas()||document.hidden||!S.settings.googleClientId)return;
 if(!$('#modal').classList.contains('hidden')||focusOn||drag||rz)return;
 const a=document.activeElement;if(a&&a.matches('input,textarea,select')&&a.value)return;
 const last=+(lsGet('diem.g.last')||0),fail=+(lsGet('diem.g.fail')||0);
 if(Date.now()-last<3*60000||Date.now()-fail<30*60000)return;
 gLogin(true);
}
function gLogout(){lsDel('diem.g');lsDel('diem.g.on');lsDel('diem.g.email');gEvents={};render()}
// Google limite le nombre d'écritures rapprochées (« Rate Limit Exceeded ») : elles partent une par une, et une demande refusée
// pour cette raison est refaite toute seule après 1, 2, 4… secondes (méthode recommandée par Google), sans message
let gLine=Promise.resolve();
const gWait=ms=>new Promise(r=>setTimeout(r,ms));
const gBusy=(st,j)=>st===429||(st===403&&/rate ?limit|quota ?exceeded/i.test(JSON.stringify(j&&j.error||'')));
function gFetch(path,opts={}){
 if(!opts.method||opts.method==='GET')return gCall(path,opts,3);
 const p=gLine.then(()=>gCall(path,opts,5));gLine=p.catch(()=>{}).then(()=>gWait(100));return p}
async function gCall(path,opts,tries){
 for(let k=0;;k++){
  const t=gTok();if(!t)throw new Error('session expirée, reconnecte Google');
  const r=await fetchT('https://www.googleapis.com/calendar/v3'+path,{...opts,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'}});
  if(r.status===401){lsDel('diem.g');throw new Error('session expirée, reconnecte Google')}
  if(r.status===204)return null;
  const j=await r.json().catch(()=>({}));if(r.ok)return j;
  if(gBusy(r.status,j)){if(k<tries){await gWait(1000*2**k+Math.random()*500);continue}const e=new Error('Google est momentanément saturé, nouvel essai plus tard');e.busy=true;throw e}
  throw new Error((j.error&&j.error.message)||('erreur '+r.status))}
}
let gErr='',gCals=null;
const gScope=()=>{try{return (JSON.parse(lsGet('diem.g')||'{}').scope)||''}catch(e){return ''}};
async function loadCals(){
 if(gCals)return gCals;
 try{const j=await gFetch('/users/me/calendarList?minAccessRole=reader&maxResults=100');gCals=(j.items||[]).map(c=>({id:c.id,name:c.summaryOverride||c.summary,color:c.backgroundColor,primary:!!c.primary,selected:c.selected!==false,write:c.accessRole==='owner'||c.accessRole==='writer'}))}
 catch(e){return [{id:S.settings.calendarId||'primary',name:'Agenda principal',primary:true,selected:true}]} // panne passagère : pas retenue, la liste complète revient au prochain essai
 return gCals;
}
const calOn=c=>{const m=(S.settings.cals||{})[c.id];return m===undefined?c.selected:m};
async function ensureRange(from,to,force){
 if(!gTok())return;
 const days=[];for(let d=from;d<=to;d=addDays(d,1))days.push(d);
 if(!force&&days.every(d=>gEvents[d]))return;
 const k=from+to;if(gLoading[k])return;gLoading[k]=1;
 try{
  const tMin=parseYmd(from).toISOString(),tMax=parseYmd(addDays(to,1)).toISOString();let items=[],page='';
  const cals=(await loadCals()).filter(calOn);
  for(const c of cals){page='';
   do{const j=await gFetch(`/calendars/${encodeURIComponent(c.id)}/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${encodeURIComponent(tMin)}&timeMax=${encodeURIComponent(tMax)}${page?'&pageToken='+encodeURIComponent(page):''}`);(j.items||[]).forEach(e=>{e._cal=c.name;e._col=c.color;e._cid=c.id});items=items.concat(j.items||[]);page=j.nextPageToken}while(page);
  }
  gErr='';
  days.forEach(d=>gEvents[d]=[]);const mine=new Set(days); // seulement les jours demandés : deux lectures en même temps ne comptent pas un rendez-vous deux fois
  for(const e of items){
   if(e.status==='cancelled'||!e.start)continue;
   if(e.attendees&&e.attendees.some(a=>a.self&&a.responseStatus==='declined'))continue;
   if(e.start.dateTime){const sd=ymd(new Date(e.start.dateTime));if(mine.has(sd))gEvents[sd].push(e)}
   else if(e.start.date){for(let x=e.start.date;x<(e.end&&e.end.date||addDays(e.start.date,1));x=addDays(x,1))if(mine.has(x))gEvents[x].push(e)}
  }
 }catch(e){days.forEach(d=>gEvents[d]=gEvents[d]||[]);gErr=/insufficient|scope|permission|403/i.test(e.message)?'Autorisation Agenda manquante':e.message;if(!e.busy)toast('Google Agenda : '+gErr)}
 finally{delete gLoading[k];render();queueFlow()} // les rendez-vous sont connus : les tâches se placent autour
}
// relire l'agenda (retour dans Diem, toutes les 5 min) : les rendez-vous affichés restent en place pendant la lecture
let gRefAt=0;
function gRefresh(){if(!gTok()||Date.now()-gRefAt<15000)return;gRefAt=Date.now();
 const a=multiOn()?mFrom:cur,b=multiOn()?mTo:addDays(cur,6),t0=today(),t1=addDays(t0,1);
 for(const d in gEvents)if(!(d>=a&&d<=b)&&d!==t0&&d!==t1)delete gEvents[d];
 ensureRange(a,b,true);if(t0<a||t1>b)ensureRange(t0,t1,true)}
// une indisponibilité se règle jour par jour : sa clé contient la date (« ua-ID-2026-12-09 »), jamais toute la série
const evKey=e=>e._ua?e.id:(e.recurringEventId||e.id);
const evFree=e=>{const m=(S.evMode||{})[evKey(e)];return m?m==='free':e.transparency==='transparent'};
// « journeeTask » : marque historique des créneaux posés par Diem dans Google Agenda, gardée pour reconnaître les anciens
const isMine=e=>!!(e.extendedProperties&&e.extendedProperties.private&&e.extendedProperties.private.journeeTask);
// indisponibilités récurrentes réglées dans Diem : vues comme des rendez-vous occupés (agenda, planification, temps libre, Génie)
const UA_DAYS=[['1','L'],['2','M'],['3','M'],['4','J'],['5','V'],['6','S'],['0','D']];
// réglage d'un seul jour (S.uaDay['ID|date'] = {s,e}) : déplacer ou changer la durée sans toucher à la série ; la désactiver ce jour-là = « disponible » (S.evMode)
const uaDayOf=(id,d)=>(S.uaDay||{})[id+'|'+d]||null;
function uaEvents(d){const L=S.unavail||[];if(!L.length)return[];const wd=String(parseYmd(d).getDay()),at=hm=>{const[h,m]=(hm||'0:0').split(':').map(Number),x=parseYmd(d);x.setHours(h||0,m||0,0,0);return x.toISOString()};
 const out=[];for(const u of L){if(!(u.days||[]).includes(wd))continue;const o=uaDayOf(u.id,d)||{},s=o.s||u.s,e=o.e||u.e;if(!(s&&e&&e>s))continue;
  out.push({id:'ua-'+u.id+'-'+d,recurringEventId:'ua-'+u.id,summary:u.label||'Indisponible',start:{dateTime:at(s)},end:{dateTime:at(e)},_cid:'diem-ua',_cal:'Indisponibilités',_ua:u.id,_day:d})}
 return out}
// retrouve un rendez-vous (ou une indisponibilité du jour) par sa clé
function findEvByKey(k){if(/^ua-.+-\d{4}-\d\d-\d\d$/.test(k)){const e=uaEvents(k.slice(-10)).find(x=>x.id===k);if(e)return e}return Object.values(gEvents).flat().find(x=>evKey(x)===k)||null}
// fenêtre d'une indisponibilité pour CE jour seulement : activer / désactiver, déplacer, changer la durée
function uaSheet(k){const e=findEvByKey(k);if(!e||!e._ua)return;const f=evFree(e),hh=x=>{const a=new Date(x);return String(a.getHours()).padStart(2,'0')+':'+String(a.getMinutes()).padStart(2,'0')},ch=!!uaDayOf(e._ua,e._day);
 showModal(`<div class="rit tsheet uasheet">${closeBtn()}<h2>${esc(e.summary)}</h2><p class="mute sheetsub">Ce jour seulement : les autres jours ne changent pas.</p>
 <div class="menu"><button data-act="uatoggle" data-k="${esc(k)}">${f?'Réactiver : Diem ne place rien dessus':'Désactiver : les tâches peuvent s’y placer'}</button></div>
 <div class="row" style="flex-wrap:wrap;gap:10px;align-items:end;margin:10px 0"><label>Début<input type="time" step="300" data-uadt="s" data-k="${esc(k)}" value="${hh(e.start.dateTime)}"></label><span style="padding-bottom:8px">→</span><label>Fin<input type="time" step="300" data-uadt="e" data-k="${esc(k)}" value="${hh(e.end.dateTime)}"></label></div>
 ${ch?`<div class="menu"><button data-act="uareset" data-k="${esc(k)}">Remettre les heures habituelles</button></div>`:''}</div>`)}
// premier début libre à partir de « start » pour une durée « dur » (ms), hors indisponibilités (sauf celles passées en « disponible »)
function uaClear(start,dur){let ns=+start,hit=null;const L=uaEvents(ymd(new Date(ns))).filter(e=>!evFree(e)).map(e=>[+new Date(e.start.dateTime),+new Date(e.end.dateTime),e.summary]);
 for(let g=0;g<20;g++){const h=L.find(([a,b])=>ns<b&&ns+dur>a);if(!h)break;ns=h[1];hit=h[2]}return{at:ns,hit}}
// rendez-vous Google ajoutés comme tâches : la tâche prend la place du rendez-vous (même créneau, fixe), le rendez-vous n'est jamais modifié dans Google
const evTaskIds=()=>new Set(S.tasks.filter(t=>t.evId).map(t=>t.evId));
const evTask=e=>e&&e.id&&S.tasks.find(t=>t.evId===e.id);
function evToTask(id){
 const e=Object.values(gEvents).flat().find(x=>x.id===id);if(!e||!e.start||!e.start.dateTime)return null;
 const ex=evTask(e);if(ex)return ex;
 const st=new Date(e.start.dateTime),en=new Date(e.end.dateTime),title=(e.summary||'Rendez-vous').trim(),d=ymd(st);
 const t=newTask({title,est:Math.max(5,Math.round((en-st)/60000)),day:d,order:nextOrder(d),channel:typeof catGuess==='function'?catGuess(title):null,catAuto:1,notes:'Rendez-vous de ton agenda Google'+(e._cal?' ('+e._cal+')':'')});
 t.evId=e.id;t.evCal=e._cid||null;t.pinned=true;t.block={start:st.toISOString(),end:en.toISOString(),gcalId:null,cal:null,title};
 S.tasks.push(t);if(typeof syncOrder==='function')syncOrder(d);save();render();if(typeof queueFlow==='function')queueFlow();if(typeof emit==='function')emit('task:add',{task:t});return t;
}
const timedEvents=d=>{const L=evTaskIds();return [...(gEvents[d]||[]).filter(e=>e.start.dateTime&&!isMine(e)&&!L.has(e.id)),...uaEvents(d)].sort((a,b)=>a.start.dateTime<b.start.dateTime?-1:1)};
function meetingMin(d){return timedEvents(d).filter(e=>!evFree(e)).reduce((a,e)=>a+Math.max(0,(new Date(e.end.dateTime)-new Date(e.start.dateTime))/60000),0)}
const evBody=t=>({summary:(t.done?'✓ ':'')+t.title,description:(t.notes?t.notes+'\n\n':'')+'Planifié avec Diem',start:{dateTime:t.block.start},end:{dateTime:t.block.end},extendedProperties:{private:{journeeTask:t.id}}});
const gPend={},gDirty={};
// le temps qui passe décale toute la journée de 5 min en 5 min : ces petits décalages partent groupés vers Google, toutes les 10 min au plus
const gLazy=new Set();let gLazyT=null;
function pushLater(t){gLazy.add(t.id);if(!gLazyT)gLazyT=setTimeout(()=>{gLazyT=null;const L=[...gLazy];gLazy.clear();L.forEach(id=>{const x=T(id);if(x)pushBlock(x)})},600000)}
async function pushBlock(t){
 if(!gTok()||!t.block||t.evId)return;
 if(flowTick&&t.block.gcalId){pushLater(t);return}
 gLazy.delete(t.id);
 if(gPend[t.id]){gDirty[t.id]=true;return}
 gPend[t.id]=true;const id0=t.block.gcalId+'|'+t.block.cal;
 try{
  const want=taskCal(t);
  if(t.block.gcalId&&t.block.cal&&t.block.cal!==want){
   try{await gFetch(`/calendars/${encodeURIComponent(t.block.cal)}/events/${encodeURIComponent(t.block.gcalId)}/move?destination=${encodeURIComponent(want)}`,{method:'POST'});t.block.cal=want}
   catch(e){await gFetch(`/calendars/${encodeURIComponent(t.block.cal)}/events/${encodeURIComponent(t.block.gcalId)}`,{method:'DELETE'}).catch(()=>{});t.block.gcalId=null}
  }
  if(t.block.gcalId)await gFetch(`/calendars/${blkCal(t)}/events/${encodeURIComponent(t.block.gcalId)}`,{method:'PATCH',body:JSON.stringify(evBody(t))});
  else{const ev=await gFetch(`/calendars/${encodeURIComponent(want)}/events`,{method:'POST',body:JSON.stringify(evBody(t))});if(t.block){t.block.gcalId=ev.id;t.block.cal=want}else gFetch(`/calendars/${encodeURIComponent(want)}/events/${encodeURIComponent(ev.id)}`,{method:'DELETE'}).catch(()=>{})}
  if(t.block&&t.block.gcalId+'|'+t.block.cal!==id0)save(true); // le numéro rendu par Google Agenda n'est pas un rangement fait par Jonathan
 }catch(e){if(e.busy)pushLater(t);else toast('Google Agenda : '+e.message)}
 finally{delete gPend[t.id];if(gDirty[t.id]){delete gDirty[t.id];pushBlock(t)}}
}
function setRange(t,start,end,noRender){
 // règle commune : aucune tâche (hors rendez-vous Google, terminée ou en cours) ne se pose dans une indisponibilité, quel que soit le chemin
 if(!t.evId&&!t.done&&!(typeof runningTask==='function'&&runningTask()===t)){const dur=+end-+start,r=uaClear(start,dur);if(r.at!==+start){start=new Date(r.at);end=new Date(r.at+dur)}}
 t.block={start:start.toISOString(),end:end.toISOString(),gcalId:t.block&&t.block.gcalId||null,cal:t.block&&t.block.cal||null,title:t.title};
 t.day=ymd(start);save();if(!noRender)render();
 return pushBlock(t);
}
function setBlock(t,start,noRender){
 if(!t.est)t.est=30;
 // une indisponibilité bloque vraiment le créneau : une tâche posée dessus (à la main, « à 11 h », décalage) passe juste après
 if(!t.evId){const r=uaClear(start,t.est*60000);if(r.at!==+start){start=new Date(r.at);if(!(typeof inFlow!=='undefined'&&inFlow))toast((r.hit||'Indisponible')+' : « '+t.title+' » placée à '+hm(start))}}
 return setRange(t,start,new Date(start.getTime()+t.est*60000),noRender);
}

// ---------- agendas de boulot : chaque événement dit si tu es au boulot, et comment ----------
// réglage par agenda : 'busy' (occupé : aucune tâche) · 'watch' (en veille : seulement ce qui se fait n'importe où) · 'off' (pas du boulot)
// une période de boulot est soit occupée, soit en veille ; l'ancien réglage par phases (« phases ») compte comme occupé
function jobCalMode(id,name){const m=(S.settings.jobCals||{})[id];if(m)return m==='phases'?'busy':m;const n=(name||'')+' '+(id||'');if(/diesesoftware|villette/i.test(n))return 'busy';if(/^(travail|boulot|work)$/i.test((name||'').trim()))return 'busy';return 'off'}
function classifyEv(e){
 if(!e||isMine(e)||!e._cid)return null;const m=jobCalMode(e._cid,e._cal);if(m==='off')return null;
 const t=(e.summary||'').trim();if(/^(autre|vacances|cong[ée]s?)\b/i.test(t))return 'ignore';
 if(!e.start.dateTime)return 'allday';
 if(new Date(e.end.dateTime)-new Date(e.start.dateTime)>20*3600e3)return 'ignore';
 return m==='watch'?'watch':'busy';
}
// segments de boulot d'un jour (heures décimales), déduits de l'agenda
function jobSegs(d,all){const base=+parseYmd(d),out=[],adFree=!!(S.days[d]&&S.days[d].adFree);
 for(const e of (gEvents[d]||[])){const k=classifyEv(e);if(!k||k==='ignore')continue;
  if(e.start.dateTime&&typeof evFree==='function'&&evFree(e))continue; // passé en « disponible » : ce n'est plus du boulot ce jour-là
  if(k==='allday'){if(adFree&&!all)continue;const o=(S.days[d]&&S.days[d].ad)||{};out.push({free:adFree,s:o.s??S.settings.allDayStart??8,e:o.e??S.settings.allDayEnd??18,mode:'busy',t:e.summary||'',allday:true,col:e._col,custom:o.s!=null});continue}
  const s=(new Date(e.start.dateTime)-base)/3600e3,en=Math.min(24,(new Date(e.end.dateTime)-base)/3600e3);if(en>s)out.push({s,e:en,mode:k,t:e.summary||''})}
 return out.sort((a,b)=>a.s-b.s)}

// ---------- rendez-vous Google passés comptés dans les statistiques ----------
// chaque rendez-vous passé et occupé compte son temps ; ceux déjà transformés en tâche ne sont pas recomptés ; ceux d'un agenda de boulot sont regroupés en périodes sur une ligne « Boulot »
// catégorie : l'agenda rattaché à un pilier / domaine / catégorie, sinon les mots-clés de l'Arbre
function evStatCat(e){
 if(typeof hasTree==='function'&&hasTree()){
  const hit=S.channels.filter(c=>c.cal&&c.cal===e._cid).sort((a,b)=>(b.lvl??2)-(a.lvl??2))[0];if(hit)return hit.id;
  if(e.summary&&typeof ruleFor==='function')return ruleFor(e.summary)||null;
 }
 return null;
}
function evStatItems(from,to){
 const out=[],now=Date.now(),mine=evTaskIds(),seen=new Set();
 for(let d=from;d<=to;d=addDays(d,1)){
  const jobs=[];
  for(const e of (gEvents[d]||[])){
   if(!e.start||!e.start.dateTime||!e.end||!e.end.dateTime||isMine(e)||mine.has(e.id)||evFree(e))continue;
   const a=+new Date(e.start.dateTime),b=+new Date(e.end.dateTime);if(!(b>a)||b>now||b-a>20*3600e3)continue;
   const k=(e.iCalUID||e.id)+'|'+a;if(seen.has(k))continue;seen.add(k);
   const cl=classifyEv(e);if(cl==='ignore')continue;
   if(cl==='busy'){jobs.push([a,b]);continue}
   if(cl==='watch')continue;
   out.push({t:e.summary||'Rendez-vous',c:evStatCat(e),d,e:0,a:Math.round((b-a)/1000),p:null,done:false,ev:1});
  }
  // périodes de boulot : on fusionne ce qui se chevauche, une seule ligne « Boulot »
  jobs.sort((x,y)=>x[0]-y[0]);const m=[];for(const j of jobs){const l=m[m.length-1];if(l&&j[0]<=l[1])l[1]=Math.max(l[1],j[1]);else m.push([...j])}
  const sec=m.reduce((x,j)=>x+(j[1]-j[0])/1000,0);if(sec)out.push({t:'Boulot',c:null,d,e:0,a:Math.round(sec),p:null,done:false,ev:1,job:1});
 }
 return out;
}
