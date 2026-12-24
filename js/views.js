// Diem — vues (Aujourd’hui et Plusieurs jours, Braindump, Backlog, Revue, Réglages, agendas)
/* ---------- rendu : morceaux communs ---------- */
/* ---------- en-tête de page commun : un seul gabarit pour toutes les pages ----------
 pageHead({t:titre, sub:sous-titre, kick:1 (sous-titre discret), nav:{prev,next,label:[préc,suiv],title:[…],txt,back}, mid:html entre titre et actions, acts:html des actions, cls}) */
function pageHead(o){
 const nav=o.nav,sub=nav
  ?`<div class="sub kicker dline"><span class="dnav"><button data-act="${nav.prev}" aria-label="${nav.label[0]}" title="${(nav.title||nav.label)[0]}">‹</button><button data-act="${nav.next}" aria-label="${nav.label[1]}" title="${(nav.title||nav.label)[1]}">›</button></span>${nav.txt||''}${nav.back?`<button class="dtoday" data-act="gotoday">${nav.back}</button>`:''}</div>`
  :(o.sub?`<div class="sub${o.kick?' kicker':''}">${o.sub}</div>`:'');
 return `<div class="head${nav?' tight':''}${o.cls?' '+o.cls:''}"><div${nav?' class="htitle"':''}><h1>${o.t}</h1>${sub}</div>${o.mid||''}${o.acts!=null&&o.acts!==''?`<div class="acts">${o.acts}</div>`:''}</div>`;
}
let subOpen=new Set((()=>{try{return JSON.parse(localStorage.getItem('diem.subopen')||'[]')}catch(e){return[]}})());
// une sous-tâche ajoutée déplie sa tâche pour qu'on la voie
function subShow(id){if(subOpen.has(id))return;subOpen.add(id);lsSet('diem.subopen',JSON.stringify([...subOpen].filter(x=>T(x))))}
function card(t){
 const c=ch(t.channel),run=S.running&&S.running.taskId===t.id;
 const so=t.subtasks&&t.subtasks.length&&subOpen.has(t.id),subs=t.subtasks&&t.subtasks.length?`<button class="subtog${so?' on':''}" data-act="subopen" data-id="${t.id}" aria-expanded="${!!so}" title="${so?'Replier':'Dérouler'} les sous-tâches"><i>▸</i>${t.subtasks.filter(s=>s.d).length}/${t.subtasks.length} sous-tâche${t.subtasks.length>1?'s':''}</button>`:'';
 const subl=so?`<div class="csubs">${t.subtasks.map(x=>`<div class="csub${x.d?' d':''}" data-drag="sub|${t.id}|${x.id}"><span class="tgrip sgrip" data-tgrip aria-hidden="true" title="Glisse pour déplacer"><svg viewBox="0 0 12 20" width="10" height="18"><g fill="currentColor"><circle cx="3" cy="4" r="1.6"/><circle cx="9" cy="4" r="1.6"/><circle cx="3" cy="10" r="1.6"/><circle cx="9" cy="10" r="1.6"/><circle cx="3" cy="16" r="1.6"/><circle cx="9" cy="16" r="1.6"/></g></svg></span><button class="chk" data-act="subt" data-tid="${t.id}" data-s="${x.id}" aria-label="${x.d?'Rouvrir':'Terminer'} : ${esc(x.t)}">${x.d?'✓':''}</button><span>${esc(x.t)}</span></div>`).join('')}</div>`:'';
 const act=actualSec(t);
 const isNow=!t.done&&t.id===nowCur&&t.day===today();
 return `<div class="card${t.done?' done':''}${run?' running':''}${t.habitId?' fromhab':''}${isNow?' isnow':''}${t.cx&&!t.done?' cxnew':''}" data-drag="task|${t.id}" data-id="${t.id}"${c&&c.color?` style="--cc:${esc(c.color)}"`:''}>
 <span class="tgrip" data-tgrip aria-hidden="true" title="Glisse pour déplacer"><svg viewBox="0 0 12 20" width="10" height="18"><g fill="currentColor"><circle cx="3" cy="4" r="1.6"/><circle cx="9" cy="4" r="1.6"/><circle cx="3" cy="10" r="1.6"/><circle cx="9" cy="10" r="1.6"/><circle cx="3" cy="16" r="1.6"/><circle cx="9" cy="16" r="1.6"/></g></svg></span>
 <button class="chk" data-act="toggle" data-id="${t.id}" aria-label="${t.done?'Rouvrir':'Terminer'}">${t.done?'✓':''}</button>
 <div class="cbody" data-act="open" data-id="${t.id}">${isNow?`<div class="nowlbl">${run?'En cours':'Maintenant'}${t.block?' · jusqu’à '+hm(new Date(t.block.end)):''}</div>`:''}<div class="ctitle">${t.habitId&&typeof H==='function'&&H(t.habitId)?`<span class="hbmark" style="--hc:${esc(hbColor(H(t.habitId)))}" title="Tâche venue de l’habitude « ${esc(H(t.habitId).name)} »" aria-label="Habitude">${ico('hb-'+(H(t.habitId).icon||'spark'))}</span>`:''}${(S.days[t.day]||{}).phare===t.id&&!t.done?'<span class="phare" title="Tâche phare du jour">★</span>':''}${t.prio==='high'||t.prio==='urgent'?`<span class="pflag" title="Priorité haute">${flagSvg('high')}</span>`:t.prio==='low'?`<span class="pflag" title="Priorité basse : peut glisser">${flagSvg('low')}</span>`:''}${esc(t.title)}</div>
 <div class="cmeta">${t.evId?`<span class="wh evt-rdv" title="Rendez-vous de ton agenda Google, à heure fixe">${ico("calendar")}rdv</span>`:''}${(()=>{const w=whereOf(t);return w==="home"?`<span class="wh" title="Chez moi">${ico("home")}chez moi</span>`:w==="out"?`<span class="wh" title="Dehors">${ico("walk")}dehors</span>`:""})()}${c?`<span class="chip pc l${c.lvl}" data-act="pickcat" data-id="${t.id}" style="--c:${esc(c.color)}" title="${t.aiCat?'Devinée par le Génie — clique pour changer':'Changer de catégorie'}">${nodeLabelHtml(c.id)}${t.aiCat?ico('lamp'):''}</span>`:t.done?'':`<span class="chip pc nocat" data-act="pickcat" data-id="${t.id}">+ catégorie</span>`}${t.proj&&proj(t.proj)?`<span class="pchip" style="--pc:${esc(projColor(proj(t.proj)))}" data-act="goproj" data-id="${esc(t.proj)}" title="Ouvrir le projet">${PROJ_MARK}${esc(proj(t.proj).name)}</span>`:''}${t.block?`<span title="${t.pinned?'Heure fixée':'Suit l’ordre de la liste'}">${hm(new Date(t.block.start))}</span><button class="pinbtn${t.pinned?' on':''}" data-act="pintog" data-id="${t.id}" aria-pressed="${!!t.pinned}" aria-label="${t.pinned?'Heure fixée : toucher pour la libérer':'Fixer l’heure'}" title="${t.pinned?'Heure fixée : toucher pour la libérer':'Fixer l’heure'}">${ico('pin')}</button>`:''}${(t.roll||0)>=4&&!t.done?`<span class="rollm" data-act="rollmenu" data-id="${t.id}" title="Reportée ${t.roll} fois — que veux-tu en faire ?">↻ ${t.roll}</span>`:''}${t.src?'<span class="src">To Do</span>':''}${t.recurId?'<span title="Récurrente">↻</span>':''}${dueLabel(t)}${subs}${t.cx&&!t.done?cxChip('task',t.id):''}${t.aiSug&&!t.done?`<span class="aisug">Génie : ${esc([t.aiSug.channel&&ch(t.aiSug.channel)?nodeLabel(t.aiSug.channel):'',t.aiSug.est?fmtMin(t.aiSug.est):''].filter(Boolean).join(' · '))}<button data-act="aiok" data-id="${t.id}" aria-label="Accepter la suggestion">✓</button><button data-act="aino" data-id="${t.id}" aria-label="Refuser la suggestion">✕</button></span>`:''}</div>${subl}</div>
 <div class="ctime"><button class="cmore" data-act="tsheet" data-id="${t.id}" aria-label="Actions (clic droit)" title="Actions : tout en haut, en bas, demain… (clic droit)">⋯</button><span class="est${(()=>{const g=!t.done&&taskGap(t);return g&&g.gap>=GAP_OK?' over':''})()}" data-act="estmenu" data-id="${t.id}" data-live="t-${t.id}" title="Temps réel / prévu — clique pour changer la durée">${act>=60||run?fmtMin(act/60)+' / ':''}${t.est?fmtMin(t.est):'<span class="nodur">+ durée</span>'}</span>${(()=>{const g=t.done&&taskGap(t);return g?gapPill(g.gap):''})()}${t.done?'':`<button class="play" data-act="play" data-id="${t.id}" aria-label="Démarrer le focus">▶</button>`}</div></div>`;
}
// tâche planifiée vue hors de son jour (Plus tard, Projets) : même tuile, en pointillés, avec sa date en pastille (« Demain », « Jeudi », « Sem. pro. · jeu. 17 »…)
function whenLbl(d){const t0=today(),w1=addDays(monday(t0),7),w2=addDays(w1,7),sh=o=>fmtDay(d,o);
 if(d<t0)return 'En retard · '+sh({weekday:'short',day:'numeric'});if(d===t0)return 'Aujourd’hui';if(d===addDays(t0,1))return 'Demain';
 if(d<w1)return cap1(sh({weekday:'long'}));if(d<w2)return 'Sem. pro. · '+sh({weekday:'short',day:'numeric'});return sh({weekday:'short',day:'numeric',month:'short'})}
function schedCard(t,html){const d=t.day;return html.replace('<div class="card','<div class="card blsched'+(d<today()?' late':'')).replace('<div class="ctime">',`<div class="ctime"><button class="bldate" data-act="tsheet" data-id="${t.id}" title="Planifiée le ${fmtDay(d,{weekday:'long',day:'numeric',month:'long'})} : clique pour changer">${ico('calendar')}${whenLbl(d)}</button>`)}
function loadInfo(d){const ts=dayTasks(d);const task=ts.reduce((a,t)=>a+(t.est||0),0),meet=meetingMin(d),cap=Math.max(60,(dayHours(d).e-dayHours(d).s)*60);return{task,meet,cap,over:task+meet-cap}}
/* ---------- prévu / temps réel (v3.9, façon Sunsama) : une seule règle pour la tuile, la journée, la semaine, le bilan du soir et les statistiques ---------- */
const GAP_OK=5; // moins de 5 min d'écart : « dans les temps »
// écart d'une tâche (minutes) : seulement si elle a une durée prévue et du temps réel ; une tâche pas finie ne compte que si elle a déjà dépassé
function taskGap(t){const plan=t.est||0,real=actualSec(t)/60;if(!plan||real<1)return null;const gap=Math.round(real-plan);if(!t.done&&gap<=0)return null;return{plan,real,gap}}
const gapCls=g=>g>=GAP_OK?'over':g<=-GAP_OK?'under':'even';
const gapTxt=g=>Math.abs(g)<GAP_OK?'pile':(g>0?'+':'−')+fmtMin(Math.abs(g));
const gapTip=g=>Math.abs(g)<GAP_OK?'Dans les temps':g>0?fmtMin(g)+' de plus que prévu':fmtMin(-g)+' de moins que prévu';
// dépasser n'est pas grave (Jonathan, 9/12) : l'écart s'affiche sans rouge ni vert, en gris neutre partout
const gapPill=g=>`<span class="gapb ${gapCls(g)}" title="${gapTip(g)}">${gapTxt(g)}</span>`;
// la journée : prévu = durées de toutes ses tâches ; réel = temps passé ; écart = somme des écarts par tâche (tâches finies, et dépassements en cours)
function dayPvr(d){const ts=dayTasks(d),gs=ts.map(t=>[t,taskGap(t)]).filter(x=>x[1]);return{ts,plan:ts.reduce((a,t)=>a+(t.est||0),0),real:ts.reduce((a,t)=>a+actualSec(t),0)/60,gap:gs.reduce((a,x)=>a+x[1].gap,0),rows:gs.sort((a,b)=>Math.abs(b[1].gap)-Math.abs(a[1].gap))}}
// tableau commun : une ligne par tâche avec du temps réel (prévu, réel, écart), les plus gros écarts d'abord
function pvrTable(d){const P=dayPvr(d),rows=P.ts.filter(t=>actualSec(t)>=60).map(t=>[t,taskGap(t)]).sort((a,b)=>Math.abs((b[1]||{}).gap||0)-Math.abs((a[1]||{}).gap||0));
 if(!rows.length)return '<p class="mute pvrnone">Pas encore de temps réel ce jour-là : lance le focus ▶ sur une tâche pour le mesurer.</p>';
 return `<div class="pvr" role="table" aria-label="Prévu et temps réel par tâche"><div class="pvrh" role="row"><span role="columnheader">Tâche</span><span role="columnheader">Prévu</span><span role="columnheader">Réel</span><span role="columnheader">Écart</span></div>${rows.map(([t,g])=>`<div class="pvrr${t.done?'':' open'}" role="row"><span role="cell" title="${esc(t.title)}"><b>${esc(t.title)}</b>${t.done?'':'<small class="mute">en cours</small>'}</span><span role="cell">${t.est?fmtMin(t.est):'—'}</span><span role="cell">${fmtMin(actualSec(t)/60)}</span><span role="cell">${g?gapPill(g.gap):'<span class="mute">—</span>'}</span></div>`).join('')}</div>`}
// phrase de synthèse, la même dans la journée et le bilan du soir
function pvrLine(d){const P=dayPvr(d);if(P.real<1)return '';const g=P.gap;return `${fmtMin(P.real)} réelles pour ${fmtMin(P.plan)} prévues`+(P.rows.length?` · ${Math.abs(g)<GAP_OK?'dans les temps':g>0?fmtMin(g)+' de plus que prévu':fmtMin(-g)+' de moins que prévu'}`:'')}
function loadBar(d){
 const L=loadInfo(d),p=v=>Math.min(100,v/L.cap*100);
 return `<div class="load${L.over>0?' over':''}"><div class="lbar"><i class="m" style="width:${p(L.meet)}%"></i><i class="t" style="width:${Math.max(0,Math.min(100-p(L.meet),p(L.task)))}%"></i></div>
 <div class="ltxt"><span>${fmtMin(L.task)} de tâches${L.meet?' · '+fmtMin(L.meet)+' de rendez-vous':''} sur ${fmtMin(L.cap)} de travail</span><span>${L.over>0?fmtMin(L.over)+' de trop':fmtMin(-L.over)+' de marge'}</span></div></div>`;
}
const addForm=(day,ph,keep)=>`<form class="add" data-form="add" data-day="${day||''}"><input name="t" data-keep="${keep||'add-'+(day||'backlog')}" placeholder="${esc(ph)}" autocomplete="off" aria-label="Nouvelle tâche" aria-describedby="addhint-${keep||day||'b'}"><small class="addhint" id="addhint-${keep||day||'b'}">Tu peux écrire <b>45m</b>, <b>demain</b>, <b>!</b> (priorité), <b>@maison</b>, <b>#natation</b>, <b>+projet</b> · Entrée pour ajouter${keep?'':' · touche N pour revenir ici'}</small></form>`;
const objChips=w=>{const os=weekObjs(w);return os.length?`<div class="objs">${os.map(o=>`<span class="obj${o.done?' done':''}">${esc(o.title)}</span>`).join('')}</div>`:''};

/* ---------- vue Aujourd'hui ---------- */
function eventsHtml(d){
 const evs=timedEvents(d);if(!evs.length)return '';
 return `<div class="evlist"><h4>Rendez-vous Google Agenda — indique si tu peux avancer sur tes tâches pendant</h4>${evs.map(e=>{const f=evFree(e);return `<div class="evrow${f?' free':''}"><span class="evt">${hm(new Date(e.start.dateTime))}–${hm(new Date(e.end.dateTime))}</span><span class="evn">${esc(e.summary||'(sans titre)')}${e.recurringEventId?' ↻':''}${e._cal&&gCals&&gCals.filter(calOn).length>1?` <small>· ${esc(e._cal)}</small>`:''}</span><button class="sm ${f?'':'ghost'}" data-act="evtoggle" data-k="${esc(evKey(e))}">${f?'Je peux travailler':'Occupé'}</button>${e._ua||!e.id?'':`<button class="sm ghost ev2t" data-act="ev2task" data-eid="${esc(e.id)}" title="Ajouter ce rendez-vous comme tâche" aria-label="Ajouter comme tâche">${ico('plus')}</button>`}</div>`}).join('')}</div>`;
}
let notifHelpOpen=false;
const isMobile=()=>innerWidth<=760;
// Réglages › Notifications : sur quel appareil les rappels sonnent (un seul par défaut)
function notifWhereHtml(){const s=S.settings,w=s.notifWhere||'last',x=ringDev(),me=devKind(),here=x&&x.id===devId,other=w==='one'&&!here;
 const now=w==='all'?'Tous tes appareils sonnent.':!x||here?'En ce moment : sur cet appareil ('+me+').':'En ce moment : sur ton '+(x.kind||'autre appareil')+', pas ici.';
 return `<label>Faire sonner les rappels sur<select data-set="notifWhere"><option value="last" ${w==='last'?'selected':''}>L’appareil utilisé en dernier</option><option value="here" ${w==='one'&&here?'selected':''}>Seulement cet appareil (${me})</option>${other?`<option value="one" selected>Seulement ton ${esc(x.kind||'autre appareil')}</option>`:''}<option value="all" ${w==='all'?'selected':''}>Tous mes appareils</option></select><span class="mute note" data-live="ringdev">${now}</span></label>`}
function mobileTimeline(d){
 // téléphone : une seule colonne qui mêle rendez-vous et tâches dans l'ordre de la journée
 const ts=dayTasks(d),evs=timedEvents(d).map(e=>({k:'ev',s:+new Date(e.start.dateTime),e:+new Date(e.end.dateTime),e0:e}));
 const sch=ts.filter(t=>!t.done&&t.block).map(t=>({k:'t',s:+new Date(t.block.start),e:+new Date(t.block.end),t}));
 const bd=+parseYmd(d),ads=(typeof jobSegs==='function'?jobSegs(d,true):[]).filter(x=>x.allday).map(x=>({k:'ad',s:bd+x.s*3600e3,e:bd+x.e*3600e3,x}));
 const items=[...ads,...evs,...sch].sort((a,b)=>a.s-b.s),now=Date.now();let nowDone=false;
 const rows=items.map(it=>{let pre='';if(!nowDone&&d===today()&&it.s>now){nowDone=true;pre='<div class="mnow"><span>'+hm(new Date())+'</span></div>'}
  if(it.k==='ad'){const x=it.x;return pre+`<div class="mrow"><div class="mtime">${hShort(x.s)}</div><div class="mev allday${x.free?' free':''}" style="${x.col?'--adc:'+esc(x.col):''}"><b>${esc(x.t)}</b><small>journée entière · ${hShort(x.s)}–${hShort(x.e)}${x.free?' · disponible':''}</small><button class="adfree sm" data-act="adfree" data-day="${d}">${x.free?'Occupé':'Libérer'}</button></div></div>`}
  if(it.k==='ev'){const e=it.e0,f=evFree(e);return pre+`<div class="mrow"><div class="mtime">${hm(new Date(it.s))}</div><div class="mev${f?' free':''}${e._ua?' ua':''}" data-act="evtoggle" data-k="${esc(evKey(e))}">${e._ua||!e.id?'':`<button class="ev2t" data-act="ev2task" data-eid="${esc(e.id)}" title="Ajouter ce rendez-vous comme tâche" aria-label="Ajouter comme tâche">${ico('plus')}</button>`}<b>${esc(e.summary||'(sans titre)')}</b><small>${hm(new Date(it.s))}–${hm(new Date(it.e))}${f?' · tu peux travailler':' · occupé'}</small></div></div>`}
  return pre+`<div class="mrow"><div class="mtime">${hm(new Date(it.s))}</div>${card(it.t)}</div>`}).join('');
 const rest=ts.filter(t=>!t.done&&!t.block),done=ts.filter(t=>t.done);
 return `<div class="mtl" data-drop="day:${d}">${rows||'<div class="empty">Rien de prévu. Ajoute une tâche ci-dessus.</div>'}${!nowDone&&d===today()&&items.length?'<div class="mnow"><span>'+hm(new Date())+'</span></div>':''}</div>
 ${rest.length?`<div class="rsec">Sans créneau</div><div class="list">${rest.map(card).join('')}</div>`:''}
 ${done.length?`<div class="rsec">Terminées</div><div class="list">${done.map(card).join('')}</div>`:''}
 <p class="mute" style="font-size:12.5px;margin-top:10px">Astuce : touche une tâche pour son menu (et sa fiche) ; garde le doigt dessus pour la glisser ailleurs.</p>`;
}
let sheetTid=null;
// même jeu de destinations partout (menu d'une tâche, tâche reportée, sélection, rituel) : une seule ligne
const DAYMOVES=(d=today())=>[[today(),'Aujourd’hui'],[addDays(d,1),'Demain'],[addDays(d,2),'Dans 2 jours'],[addDays(monday(d),7),'Semaine prochaine'],['backlog','Plus tard']];
const dayMovesRow=(t,roll)=>`<div class="dayrow" role="group" aria-label="Déplacer vers">${DAYMOVES().filter(([to])=>to!==(t.day||'backlog')).map(([to,l])=>`<button data-act="${roll&&to===addDays(today(),1)?'rolltomorrow':'sheetmv'}" data-id="${t.id}" data-to="${to}" title="${to==='backlog'?'Backlog (sans date)':cap1(fmtDay(to,{weekday:'long',day:'numeric',month:'short'}))}">${l}</button>`).join('')}<label class="dayother" title="Autre jour"><input type="date" data-sheetday="${t.id}" value="${t.day||''}" aria-label="Autre jour"></label></div>`;
// menu rapide d'une tâche (clic droit, appui long, ⋯) ; avec plusieurs tâches (la sélection) : le même menu, mêmes lignes et mêmes libellés, appliqué à toutes
let sheetIds=null;
function taskSheet(arg){
 const ids=(Array.isArray(arg)?arg:[arg]).filter(x=>T(x));if(!ids.length)return;const one=ids.length===1,t=T(ids[0]),n=ids.length,ts0=ids.map(T);
 sheetTid=one?t.id:null;sheetIds=one?null:ids;
 const R=(k,body)=>`<div class="srow" role="group" aria-label="${tfl(k)}"><span class="slbl">${ico(TFIELDS[k][1])}${tfl(k)}</span>${body}</div>`;
 const M=v=>`data-act="mselact" data-v="${v}"`;
 let mv,dur,days,prio,cat,pj;
 if(one){const inP=view==='projects'&&t.proj&&proj(t.proj),ts=inP?projTasks(t.proj):dayTasks(t.day||cur).filter(x=>!x.done),i=ts.indexOf(t);
  mv=mvRowHtml(i,ts.length,`data-id="${t.id}"`,{top:'mvtop',up:'mvup',down:'mvdown',bottom:'mvbottom'},{top:'Tout en haut (⌘⇧↑)',up:'Monter d’un cran (⌘↑)',bottom:'Tout en bas (⌘⇧↓)'});
  dur=durSelect(t,'sdur');days=dayMovesRow(t);
  prio=PRIOS.map(([v,l])=>`<button class="mvico pbtn${(t.prio||'')===v?' on':''}" data-act="setprio" data-id="${t.id}" data-p="${v}" aria-label="${l}" title="${l}">${flagSvg(v)}</button>`).join('');
  cat=`data-act="pickcat" data-id="${t.id}"`;pj=`data-act="projpick" data-id="${t.id}"`}
 else{const same=f=>ts0.every(x=>f(x)===f(ts0[0]))?f(ts0[0]):undefined,e0=same(x=>x.est||0),p0=same(x=>x.prio||'');
  mv=`<div class="mvrow">${['top','bottom'].map(w=>`<button class="mvico" ${M(w)} aria-label="${MVLAB[w]}" title="${MVLAB[w]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MVICO[w]}</svg></button>`).join('')}</div>`;
  dur=`<select class="dursel sdur" data-mselest aria-label="${tfl('est')}"><option value="" ${e0===undefined?'selected':''}>—</option>${durOpts(e0||0).map(v=>`<option value="${v}" ${v===e0?'selected':''}>${fmtMin(v)}</option>`).join('')}</select>`;
  days=`<div class="dayrow" role="group" aria-label="Déplacer vers">${DAYMOVES().map(([to,l],k)=>`<button ${M(['today','tomorrow','d3','nextw','backlog'][k])} title="${to==='backlog'?'Backlog (sans date)':cap1(fmtDay(to,{weekday:'long',day:'numeric',month:'short'}))}">${l}</button>`).join('')}</div>`;
  prio=PRIOS.map(([v,l])=>`<button class="mvico pbtn${p0===v?' on':''}" ${M('p:'+v)} aria-label="${l}" title="${l}">${flagSvg(v)}</button>`).join('');
  cat=M('cat');pj=M('proj')}
 const c1=one&&ch(t.channel),p1=one&&t.proj&&proj(t.proj);
 showModal(menuSheet({cls:one?'':'mselsheet',titre:one?esc(t.title):n+' tâches sélectionnées',menu:`
  ${mv}
  ${R('est',dur)}
  ${R('day',days)}
  ${one?R('time',`<input type="time" step="900" data-sheettime="${t.id}" value="${t.block?hm(new Date(t.block.start)):''}" aria-label="${tfl('time')}">`):''}
  ${R('prio',`<div class="mvrow">${prio}</div>`)}
  <div class="spair"><button class="hasic" ${cat}>${ico(TFIELDS.cat[1])}${tfl('cat')}…<small class="mute">${one?(c1?esc(nodeLabel(t.channel)):'Aucune'):''}</small></button>
  <button class="hasic" ${pj}>${ico(TFIELDS.proj[1])}${tfl('proj')}…<small class="mute">${one?(p1?esc(p1.name):'Aucun'):''}</small></button></div>
  ${one?'':`<button class="hasic" ${M('done')}>${ico('check')}Cocher</button>`}
  ${one?`<div class="spair"><button data-act="play" data-id="${t.id}">Focus<kbd>Espace</kbd></button><button data-act="open" data-id="${t.id}">Ouvrir la fiche</button></div>`:''}
 ${one&&t.day&&!t.recurId&&!t.habitId&&!t.done&&(t.subtasks||[]).length?`<button data-act="splitday" data-id="${t.id}">Transformer en tâches <small class="mute">${t.subtasks.length} tâches, même ordre, même endroit</small></button>`:''}
  ${one&&!t.proj&&(t.subtasks||[]).length?`<button data-act="toproj" data-id="${t.id}">En faire un projet <small class="mute">${t.subtasks.length} sous-tâche${t.subtasks.length>1?'s':''} → tâches</small></button>`:''}
  ${one&&['today','backlog','projects'].includes(view)&&!t.done?`<button data-act="sheetsel" data-id="${t.id}">Sélectionner plusieurs</button>`:''}
  <button class="danger" ${one?`data-act="rmsheet" data-id="${t.id}"`:M('del')}>Supprimer</button>
 `}));
}
// choisir le projet d'une ou plusieurs tâches
function projPick(ids){ids=ids.filter(x=>canProj(T(x)));if(!ids.length){toast(NOPROJ_MSG);return}const cur0=ids.every(x=>T(x).proj===T(ids[0]).proj)?T(ids[0]).proj:undefined;
 showModal(menuSheet({titre:`${tfl('proj')}${ids.length>1?' de '+ids.length+' tâches':' de « '+esc(T(ids[0]).title)+' »'}`,menu:`
  ${(S.projects||[]).filter(p=>!p.done).sort((a,b)=>(a.order??1e9)-(b.order??1e9)).map(p=>`<button class="hasic${cur0===p.id?' on':''}" data-act="setproj" data-v="${esc(p.id)}" data-ids="${ids.join(',')}" style="--c:${esc(projColor(p))}">${PROJ_MARK}${esc(p.name)}</button>`).join('')||'<p class="mute">Aucun projet en cours.</p>'}
  <button class="hasic${cur0===null?' on':''}" data-act="setproj" data-v="" data-ids="${ids.join(',')}">Aucun</button>`}))}
function setProj(ids,pid){ids.forEach(id=>{const t=T(id);if(!canProj(t))return;if((t.proj||null)===(pid||null))return;t.proj=pid||null;if(t.proj)t.po=projPo(t.proj);else delete t.po;autoCat(t)})}
function swapTask(id,dir){const t=T(id);if(!t)return;const d=t.day,ts=dayTasks(d).filter(x=>!x.done),i=ts.indexOf(t),j=i+dir;if(j<0||j>=ts.length)return;const o=ts[j].order;ts[j].order=t.order;t.order=o;renorm(d);if(!flowOn())reflow(d);save();render()}
document.addEventListener('contextmenu',e=>{const c=e.target.closest('.card[data-id]');if(c&&isMobile()){e.preventDefault()}});
let lastW=innerWidth;addEventListener('resize',()=>{if((innerWidth<=760)!==(lastW<=760)){lastW=innerWidth;render()}else lastW=innerWidth});
function summaryHtml(d,isT){
 // une seule ligne de repères, chaque puce ouvre le détail
 const info=S.days[d]||{},past=isT?pastUndone():[],soon=isT?S.tasks.filter(t=>!t.done&&t.due&&t.due<=addDays(today(),2)):[],L=loadInfo(d),evs=timedEvents(d),objs=weekObjs(monday(d));
 const open=uiOpen;const chip=(k,txt,cls)=>`<button class="sumchip${cls?' '+cls:''}${open===k?' on':''}" data-act="sum" data-k="${k}">${txt}</button>`;
 const chips=[
  chip('load',`<i class="meter"><i style="width:${Math.min(100,(L.task+L.meet)/L.cap*100)}%"></i></i>${fmtMin(L.task+L.meet)} / ${fmtMin(L.cap)}`,L.over>0?'warn':''),
  isT?(()=>{const base=+parseYmd(d),end=base+dayHours(d).e*3600e3,left=Math.max(0,Math.round((end-Date.now())/60000)),plan=dayTasks(d).filter(t=>!t.done).reduce((s,t)=>s+Math.max(0,(t.est||0)-Math.floor((t.actual||0)/60)),0);return chip('left',`${ico('clock')}${left?'<span class="lg">Il te reste </span>'+fmtMin(left):'Journée finie'}<span class="lg"> · ${fmtMin(plan)} prévues</span>`,plan>left?'warn':'')})():'',
  (()=>{const P=dayPvr(d);if(P.real<1)return '';const g=P.gap;return chip('pvr',`${ico('chart')}<span class="lg">Réel </span>${fmtMin(P.real)}${P.rows.length?' · '+gapTxt(g):''}`)})(),
  soon.length?chip('due',`⏰ ${soon.length} échéance${soon.length>1?'s':''}`,'acc'):'',
  objs.length?chip('obj',`${objs.filter(o=>o.done).length}/${objs.length} objectif${objs.length>1?'s':''}`):'',
  isT&&flowOn()&&info.frozen?`<button class="sumchip on" data-act="freeze" title="Journée figée : les créneaux ne glissent plus avec l’heure. Clique pour libérer">❄ Figée</button>`:''
 ].join('');
 let det='';
 if(open==='load')det=loadBar(d);
 else if(open==='pvr')det=`<p class="pvrlead">${pvrLine(d)}</p>${pvrTable(d)}`;
 else if(open==='job')det=jobPicker(d);
 else if(open==='ev')det=eventsHtml(d);
 else if(open==='late'&&past.length)det=`<div class="row" style="flex-wrap:wrap"><span>${past.length} tâche${past.length>1?'s':''} non terminée${past.length>1?'s':''} des jours précédents.</span><span class="sp"></span><button class="sm pri" data-act="rollover">Tout ici</button><button class="sm" data-act="plan">Trier une à une</button></div>`;
 else if(open==='due')det=`<div class="row" style="flex-wrap:wrap">${soon.map(t=>`<button class="sm ghost" data-act="open" data-id="${t.id}">${esc(t.title)} · ${dueLabel(t).replace(/<[^>]+>/g,'').replace('⏰ ','')}</button>`).join('')}</div>`;
 else if(open==='obj')det=objChips(monday(d))||'';
 else if(open==='left'){const H=dayHours(d),L=loadInfo(d);det=`<div class="row dhours" style="flex-wrap:wrap;gap:10px;align-items:end"><label>Début<input type="time" step="900" data-dh="s" data-day="${d}" value="${hhmm(H.s)}"></label><span style="padding-bottom:8px">→</span><label>Fin<input type="time" step="900" data-dh="e" data-day="${d}" value="${hhmm(H.end)}"></label><span class="mute" style="font-size:13px;padding-bottom:8px">${fmtMin(L.task)} de tâches${L.meet?' · '+fmtMin(L.meet)+' de rendez-vous':''} pour ${fmtMin(L.cap)} disponibles${H.set?'':' · heures habituelles (Réglages)'}</span></div>`}
 return `<div class="summary">${chips}</div>${det?`<div class="sumdet">${closeBtn('sum',{k:open})}${det}</div>`:''}`;
}
let uiOpen='',uiDoneOpen=false;
// bascule liste ⇄ grand agenda : une icône, toujours au même endroit dans l'en-tête
const layoutBtn=()=>`<button class="layoutbtn" data-act="layout" aria-label="${layout==='cal'?'Liste au centre':'Grand agenda au centre'} (touche C)" title="${layout==='cal'?'Liste au centre':'Grand agenda au centre'} (C)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${layout==='cal'?'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 4v16M15 4v16"/>'}</svg></button>`;
function viewToday(){
 if(multiOn())return viewMulti();
 const d=cur,isT=d===today(),ts=dayTasks(d),info=S.days[d]||{};
 const title=isT?'Aujourd’hui':d===addDays(today(),1)?'Demain':d===addDays(today(),-1)?'Hier':cap1(fmtDay(d,{weekday:'long'}));
 const done=ts.filter(t=>t.done),r=savedRit();
 const planLbl=r&&r.type==='plan'&&r.day===d?'Reprendre':info.planned?'Replanifier':'Planifier ma journée';
 // une seule action mise en avant, selon le moment ; les autres sont dans •••
 const h=new Date().getHours(),past=d<today();
 const main=past?null:!isT||(!info.planned&&h<S.settings.workEnd)?['plan',planLbl,'P']:h>=S.settings.workEnd&&!info.shutdown?['shutdown','Clôturer la journée','S']:dayTasks(d).some(t=>!t.done)?['focusnext','Focus','F']:['shutdown',info.shutdown?'Revoir le bilan':'Clôturer la journée','S'];
 const pct=ts.length?Math.round(done.length/ts.length*100):0,ring=ts.length?`<span class="dayring${pct===100?' full':''}" title="${done.length}/${ts.length} tâches faites" aria-label="${done.length} sur ${ts.length} tâches faites"><svg viewBox="0 0 36 36"><circle class="rbg" cx="18" cy="18" r="15.9"/><circle class="rfg" cx="18" cy="18" r="15.9" pathLength="100" stroke-dasharray="${pct} 100"/>${pct===100?'<g class="rsun"><circle cx="18" cy="18" r="5"/><path d="M18 8.5v2.5M18 25v2.5M8.5 18h2.5M25 18h2.5M11.3 11.3l1.8 1.8M22.9 22.9l1.8 1.8M24.7 11.3l-1.8 1.8M13.1 22.9l-1.8 1.8"/></g>':`<text x="18" y="21.5">${done.length}</text>`}</svg></span>`:'<span class="dayring" style="visibility:hidden" aria-hidden="true"></span>';
 const hz=isT?(()=>{const h=dayHours(d),b=+parseYmd(d),p=Math.max(0,Math.min(1,(Date.now()-(b+h.s*3600e3))/((h.e-h.s)*3600e3))),hr=new Date().getHours();const sky=hr<5||hr>=21?'night':hr<9?'dawn':hr<17?'day':'dusk';return `<div class="horizon sky-${sky}" style="--p:${p.toFixed(3)}" title="Ta journée : ${Math.round(p*100)} % du temps écoulé" aria-hidden="true"><i class="hsun${hr>=20||hr<6?' moon':''}"></i></div>`})():'<div class="horizon hzoff" aria-hidden="true"></div>';
 return `${hz}${pageHead({t:`${title}${ring}`,nav:{prev:'prev',next:'next',label:['Jour précédent','Jour suivant'],title:['Jour précédent (←)','Jour suivant (→)'],txt:`<span class="dtxt">${cap1(fmtDay(d,{weekday:'long',day:'numeric',month:'long'}))}</span>${isT?clockHtml():''}${info.intent?'<span class="dtxt"> · <em>'+esc(info.intent)+'</em></span>':''}`,back:isT?'':'Aujourd’hui'},acts:`${main?`<button class="pri" data-act="${main[0]}">${main[1]}<kbd class="k">${main[2]}</kbd></button>`:''}${isT?gnBtn():''}${genieBtn('day',null,'Organiser')}<button class="more" data-act="daymenu" aria-label="Autres actions de la journée">•••</button>${multiBtn()}${layoutBtn()}`})}
 ${summaryHtml(d,isT)}

 <button class="addopen" data-act="addopen" data-d="${d}" aria-label="Ajouter une tâche (touche A)">${ico('plus')}<span>Ajouter une tâche</span><kbd>A</kbd></button>
 ${d>=today()?`<div class="daysugs">${typeof hbPills==='function'?hbPills(d):''}${sugHtml(d)}</div>`:''}
 ${isT?nowNext(d):''}
 ${isMobile()&&isT?mobileTimeline(d):`<div class="list" data-drop="day:${d}">${ts.length?ts.filter(t=>!t.done).map(card).join('')||(isT?doneSky(done.length,fmtMin(ts.reduce((a,t)=>a+actualSec(t),0)/60)):'<div class="empty">Tout est fait.</div>'):'<div class="empty">Rien de prévu. Ajoute une tâche, ou lance la planification.</div>'}</div>${done.length?`<details class="donegrp" data-donegrp ${uiDoneOpen?'open':''}><summary>${ico('check')}Faites (${done.length})</summary><div class="list donelist">${done.map(card).join('')}</div></details>`:''}`}
 ${(()=>{const sl=S.tasks.filter(t=>!t.done&&t.slid===d&&t.day===addDays(d,1));return sl.length?`<button class="slidnote" data-act="next">${sl.length} tâche${sl.length>1?'s':''} à demain →</button>`:''})()}
 ${ts.length?`<div class="foot">${done.length}/${ts.length} terminée${done.length>1?'s':''} · ${fmtMin(ts.reduce((a,t)=>a+actualSec(t),0)/60)} réelles pour ${fmtMin(ts.reduce((a,t)=>a+(t.est||0),0))} prévues</div>`:''}
 ${info.note?`<div class="note"><b>Fin de journée</b>\n${esc(info.note)}</div>`:''}`;
}
// tâche reportée souvent : quatre sorties possibles, sans jugement
function rollMenu(id){
 const t=T(id);if(!t)return;
 showModal(`<div class="rit"><h2>${esc(t.title)}</h2><p class="lead">Reportée ${t.roll} fois.</p><div class="menu">
  <button data-act="play" data-id="${t.id}">Focus</button>
  ${dayMovesRow(t,1)}
  <button class="danger" data-act="rolldrop" data-id="${t.id}">Supprimer</button>
 </div></div>`);
}
function dayMenu(){
 const d=cur,info=S.days[d]||{};
 showModal(`<div class="rit"><h2>${cap1(fmtDay(d,{weekday:'long',day:'numeric',month:'long'}))}</h2><div class="menu">
  <button data-act="plan">${info.planned?'Replanifier la journée':'Planifier la journée'}<kbd>P</kbd></button>

  <button data-act="focusnext">Focus<kbd>F</kbd></button>
  <button data-act="shutdown">${info.shutdown?'Revoir le bilan du jour':'Clôturer la journée'}<kbd>S</kbd></button>
  ${flowOn()&&d===today()?`<button data-act="freeze" title="${info.frozen?'Les créneaux suivront de nouveau l’heure':'Les créneaux ne glisseront plus avec l’heure'}">${info.frozen?'Libérer la journée':'Figer la journée'}</button>`:''}
  ${d===today()&&flowOn()?`<button data-act="plan" data-ic="clock" title="Changer mes heures et mon plan du jour">Mes heures<small class="mute">${hhmm(dayHours(d).s)} → ${hhmm(dayHours(d).end)}</small></button>`:''}
  <button class="hasic" data-act="sum" data-k="job">${ico('case')}<span>${esc(jobLabel(d))}</span></button>
  ${timedEvents(d).length?`<button class="hasic" data-act="sum" data-k="ev">${ico('cal')}<span>${timedEvents(d).length} rendez-vous</span></button>`:''}
  <button data-act="tplfromday">Enregistrer comme modèle</button>
  <button data-act="palopen" title="Rechercher ou lancer une commande">Rechercher<kbd>⌘K</kbd></button>
 </div></div>`);
}

// vocabulaire : un mot par chose (page Réglages › Les mots de Diem)
const VOCAB=[
 ['Arbre','Le rangement de toutes tes tâches : des piliers, leurs domaines, leurs catégories.'],
 ['Pilier · domaine · catégorie','Les trois étages de l’Arbre, du plus large au plus précis (ex. Bâtir › Gestion › Administratif).'],
 ['Plus tard','Les tâches qui n’ont pas encore de jour.'],
 ['Projet','Des tâches qui vont ensemble, avec une date de fin.'],
 ['Routine','Une liste de tâches qui reviennent ensemble.'],
 ['Routine','Une tâche qui revient à son rythme, avec ou sans sous-tâches.'],
 ['Habitude','Une petite étape à tenir dans la durée : série et force.'],
 ['Agenda vivant','Les créneaux suivent l’ordre de ta liste et l’heure. « Figer la journée » les arrête.'],
 ['Rituel','Planifier la journée le matin, la clôturer le soir.'],
 ['Focus','Le minuteur d’une tâche, ▶ pour lancer, ⏸ pour mettre en pause.'],
 ['Génie','L’assistant de Diem (Claude, avec ta clé).'],
 ['Boulot','Occupé : aucune tâche. En veille : ce qui se fait n’importe où.'],
 ['Indisponibilité','Un créneau qui revient chaque semaine, où Diem ne place rien.']];

/* ---------- Plusieurs jours (comme Sunsama) : la vue Aujourd'hui en colonnes, défilement infini ---------- */
// bouton + touche N sur Aujourd'hui ; seulement à partir de la largeur tablette ; remplace l'ancienne page Semaine
let multi=lsGet('diem.multi')==='1',mFrom='',mTo='';
const multiOn=()=>multi&&view==='today'&&innerWidth>=768&&layout!=='cal';
const multiCan=()=>innerWidth>=768&&layout!=='cal'&&view==='today';
function setMulti(on){multi=on;lsSet('diem.multi',on?'1':'0');if(on&&layout==='cal'){layout='tasks';lsSet('diem.layout',layout);scrolledBig=false}if(view!=='today'){view='today';try{history.replaceState(null,'','#today')}catch(e){}}window.__mcur=null;window.__wkL=null;mFrom='';render()}
const multiBtn=()=>multiCan()?`<button class="multibtn${multi?' on':''}" data-act="multi" aria-pressed="${multi}" aria-label="${multi?'Un seul jour':'Plusieurs jours'} (touche N)" title="${multi?'Un seul jour':'Plusieurs jours'} (N)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${multi?'<rect x="6" y="4" width="12" height="16" rx="2"/>':'<rect x="3" y="4" width="4.5" height="16" rx="1.2"/><rect x="9.75" y="4" width="4.5" height="16" rx="1.2"/><rect x="16.5" y="4" width="4.5" height="16" rx="1.2"/>'}</svg></button>`:'';
// fenêtre de jours affichée : s'agrandit de 2 semaines quand on approche d'un bord (défilement infini)
function mWindow(){if(!mFrom||cur<addDays(mFrom,2)||cur>addDays(mTo,-2)){mFrom=addDays(cur,-7);mTo=addDays(cur,21)}return [...Array(daysBetween(mFrom,mTo)+1)].map((_,i)=>addDays(mFrom,i))}
const daysBetween=(a,b)=>Math.round((+parseYmd(b)-+parseYmd(a))/864e5);
// Plusieurs jours s'adapte à la hauteur de l'écran : les colonnes défilent chacune, la page ne s'allonge plus
function multiFit(){const w=document.querySelector('#main .week.multi');if(!w)return;document.documentElement.style.setProperty('--multih',Math.max(260,innerHeight-w.getBoundingClientRect().top-(parseFloat(getComputedStyle(document.querySelector('#main')).paddingBottom)||0)-6)+'px')}
addEventListener('resize',()=>{try{multiFit()}catch(e){}});
// l'agenda suit les jours défilés : le jour choisi devient la première colonne visible (une fois le défilement posé)
let mSyncT=0;
function mSync(w){
 if(!w.isConnected||!multiOn()||!$('#modal').classList.contains('hidden'))return;
 const c0=w.querySelector('.wcol');if(!c0)return;
 const cw=c0.getBoundingClientRect().width+8;if(Math.abs(w.scrollLeft-(window.__plL||0))<cw/2)return;   // pas de vrai défilement : rien à suivre
 // un choix de jour fait à l'instant (clic, tâche ouverte, qui fait défiler jusqu'à elle) n'est pas écrasé par le défilement
 if(Date.now()-(window.__pickAt||0)<900){window.__plL=w.scrollLeft;return}
 const i=Math.round((w.scrollLeft-(c0.offsetLeft-w.offsetLeft))/cw),c=w.querySelectorAll('.wcol')[Math.max(0,i)];
 if(!c||!c.dataset.day||c.dataset.day===cur)return;
 cur=c.dataset.day;window.__mcur=cur;render()}
function mScroll(){
 const w=this;window.__wkL=w.scrollLeft;
 const c0=w.querySelector('.wcol');if(!c0||w.__mb)return;
 clearTimeout(mSyncT);{const c1=cur;mSyncT=setTimeout(()=>{if(cur===c1)mSync(w)},180)}
 const cw=c0.getBoundingClientRect().width+8,left=w.scrollLeft,right=w.scrollWidth-left-w.clientWidth;
 if(left<cw*2){const i=Math.round(left/cw),c=w.querySelectorAll('.wcol')[i];if(c){window.__mAnc={day:c.dataset.day,off:c.offsetLeft-w.offsetLeft-left};mFrom=addDays(mFrom,-14);render()}}
 else if(right<cw*2){mTo=addDays(mTo,14);render()}
}
// zoom : nombre de jours visibles (2 à 7). Par défaut selon la largeur ; les boutons − / + le fixent, gardé sur cet appareil
const mAuto=()=>Math.max(2,Math.min(5,Math.floor(($('#main').clientWidth||innerWidth)/300)));
const mCols=()=>{const z=+lsGet('diem.mzoom');return z>=2&&z<=7?z:mAuto()};
const mzoomBtns=()=>{const n=mCols(),ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6${p?'M11 8v6':''}"/></svg>`;
 return `<button class="multibtn" data-act="mzoom" data-d="-1" ${n<=2?'disabled':''} aria-label="Voir moins de jours" title="Voir moins de jours (${n} affichés)">${ic(0)}</button><button class="multibtn" data-act="mzoom" data-d="1" ${n>=7?'disabled':''} aria-label="Voir plus de jours" title="Voir plus de jours (${n} affichés)">${ic(1)}</button>`};
function mZoom(d){const n=Math.max(2,Math.min(7,mCols()+d));lsSet('diem.mzoom',String(n));window.__mcur=null;render()}
function viewMulti(){
 const days=mWindow(),t0=today(),mn=mCols();
 const title=cap1(fmtDay(cur,{month:'long',year:'numeric'}));
 return `${pageHead({t:title,nav:{prev:'prev',next:'next',label:['Jour précédent','Jour suivant'],title:['Jour précédent (←)','Jour suivant (→)'],txt:`<span class="dtxt">${cap1(fmtDay(cur,{weekday:'long',day:'numeric',month:'long'}))}</span>${cur===t0?clockHtml():''}`,back:cur===t0?'':'Aujourd’hui'},acts:`${days.some(d=>loadInfo(d).over>0)?genieBtn('week',null,'Répartir'):''}<button class="more" data-act="daymenu" aria-label="Autres actions de la journée">•••</button>${mzoomBtns()}${multiBtn()}${layoutBtn()}`})}${cur===today()?sugRow('mail'):''}${sugRow('week')}
 <div class="week multi" style="--mn:${mn}">${days.map(d=>{const ts=dayTasks(d),L=loadInfo(d),P=dayPvr(d),lbl=d===t0?'Aujourd’hui':d===addDays(t0,1)?'Demain':cap1(fmtDay(d,{weekday:'short',day:'numeric'}))+(d.slice(8)==='01'?' '+fmtDay(d,{month:'short'}):'');return `<div class="wcol${d===t0?' today':''}${d===cur?' sel':''}" data-day="${d}">
  <h3>${lbl}<small class="${L.over>0?'':'mute'}${P.real>=1?' wpvr':''}" title="${P.real>=1?'Réel / prévu : '+esc(pvrLine(d)):'Prévu'}">${P.real>=1?fmtMin(P.real)+' / ':''}${fmtMin(L.task)}</small></h3>
  ${addForm(d,'+ Tâche')}
  ${timedEvents(d).map(e=>`<div class="evrow mini${evFree(e)?' free':''}" title="${esc(e.summary||'')}"><span class="evt">${hm(new Date(e.start.dateTime))}</span><span class="evn">${esc(e.summary||'(sans titre)')}</span></div>`).join('')}
  <div class="list" data-drop="day:${d}">${ts.map(card).join('')}</div></div>`}).join('')}</div>`;
}

/* ---------- vide-tête (brain dump) ---------- */
let dumpAI=null,rec=null;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function viewDump(){
 const inbox=S.tasks.filter(t=>t.inbox&&!t.done);
 return `${pageHead({t:'Braindump',sub:'Écris tout ce qui t’encombre l’esprit, une idée par ligne. Tu trieras après.'})}
 <textarea class="dump" data-dump rows="10" placeholder="Rappeler le garagiste&#10;Idée cadeau pour Raf&#10;Préparer le devis lundi 45m #villette&#10;Acheter des ampoules demain…">${esc(S.dump||'')}</textarea>
 <div class="row" style="flex-wrap:wrap;margin:10px 0 4px">${SR?`<button data-act="dictate">${rec?'■ Arrêter la dictée':ico('mic')+' Dicter'}</button>`:''}<span class="sp"></span><button data-act="dumptasks">En tâches</button>${aiOn()?'<button class="pri" data-act="dumpai">Trier avec le Génie</button>':''}</div>
 <p class="mute" style="font-size:13px;margin:4px 0 0">Astuce : « demain », « lundi », « 12/12 », « 30m », « 1h », « #catégorie » sont compris. Touche <kbd>D</kbd> pour revenir ici de n’importe où.</p>
 ${dumpAI?`<div class="aibox">${dumpAI.loading?`<span class="gthink">${LAMP_SVG}Le Génie trie ton braindump…</span>`:dumpAI.error?`<span class="mute">Génie : ${esc(dumpAI.error)}</span>`:`${genieTag()}${dumpAI.text?`<p>${esc(dumpAI.text)}</p>`:''}${propItems(dumpAI.prop).map(it=>`<div class="pitem${(dumpAI.applied||{})[it.k]?' ok':''}"><div>${esc(it.label)}${it.reason?`<small class="mute">${esc(it.reason)}</small>`:''}</div>${(dumpAI.applied||{})[it.k]?'<small>Fait</small>':`<button class="sm pri" data-act="dumpapply" data-k="${it.k}">Ajouter</button>`}</div>`).join('')}<div class="row">${propItems(dumpAI.prop).some(it=>!(dumpAI.applied||{})[it.k])?'<button class="sm pri" data-act="dumpapplyall">Tout ajouter</button>':''}<span class="sp"></span><button class="sm ghost" data-act="dumpaiclose">Fermer</button></div>`}</div>`:''}
 <h2 style="font-size:18px;margin:26px 0 8px">À trier (${inbox.length})</h2>
 <div class="list">${inbox.length?inbox.map(t=>card(t).replace('<div class="ctime">',`<div class="ctime"><button class="sm" data-act="inbox" data-id="${t.id}" data-to="${today()}">Aujourd’hui</button><button class="sm ghost" data-act="inbox" data-id="${t.id}" data-to="${addDays(today(),1)}">Demain</button><button class="sm ghost" data-act="inbox" data-id="${t.id}" data-to="backlog">Plus tard</button>`)).join(''):'<div class="empty">Rien à trier. Les idées sans date atterrissent ici.</div>'}</div>`;
}
function dumpToTasks(){
 const lines=(S.dump||'').split('\n').map(l=>l.replace(/^[-*•\d.)\s]+/,'').trim()).filter(Boolean);if(!lines.length){toast('Ton braindump est vide pour l’instant');return}
 let n=0;for(const l of lines){const q=parseQuick(l);if(!q.title)continue;const day=q.day||null;S.tasks.push(autoCat(newTask({title:q.title,est:q.est,channel:q.channel,day,due:q.due||null,inbox:!day&&!q.due,order:nextOrder(day)})));n++}
 S.dump='';save();render();toast(n+' tâche'+(n>1?'s':'')+' créée'+(n>1?'s':''));
 S.tasks.filter(t=>t.inbox&&!t.est).slice(-n).forEach(aiWatch);
}
async function dumpSort(){
 const txt=(S.dump||'').trim();if(!txt){toast('Ton braindump est vide pour l’instant');return}
 dumpAI={loading:true};render();
 try{const r=await callClaude([{role:'user',content:`<contexte>\n${aiContext()}\n</contexte>\n\nVoici mon braindump (une idée par ligne, en vrac) :\n<vide_tete>\n${txt}\n</vide_tete>\nTransforme-le en tâches claires et actionnables (new_tasks) : reformule brièvement si besoin, fusionne les doublons, découpe ce qui contient plusieurs actions, attribue une catégorie existante, une durée réaliste et un jour (day = YYYY-MM-DD si c'est daté ou urgent, sinon "backlog"). Ce qui n'est pas une tâche (idée, note, souci) : mentionne-le dans le message, en une phrase. Message court.`}],true);dumpAI={text:r.text,prop:r.prop,applied:{}}}
 catch(e){dumpAI={error:e.message}}
 render();
}
// dictée dans la zone d'ajout : chaque phrase devient une ligne (une tâche)
function adDictate(){
 if(!SR){toast('La dictée n’est pas disponible dans ce navigateur');return}if(rec){rec.stop();rec=null;renderAdd();return}
 rec=new SR();rec.lang='fr-FR';rec.continuous=true;rec.interimResults=false;
 rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){const t=e.results[i][0].transcript.trim();if(!t||!ad)continue;adKeep();ad.title=((ad.title||'').replace(/\s*$/,'')+(ad.title&&ad.title.trim()?'\n':'')+t.charAt(0).toUpperCase()+t.slice(1));renderAdd()}};
 rec.onend=()=>{rec=null;if(ad)renderAdd()};rec.onerror=e=>{toast('Dictée : '+(e.error==='not-allowed'?'micro refusé':e.error));rec=null;if(ad)renderAdd()};
 try{rec.start();renderAdd()}catch(e){rec=null}
}
function dictate(){
 if(!SR)return;if(rec){rec.stop();rec=null;render();return}
 rec=new SR();rec.lang='fr-FR';rec.continuous=true;rec.interimResults=false;
 rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){const t=e.results[i][0].transcript.trim();S.dump=((S.dump||'').replace(/\s*$/,'')+(S.dump?'\n':'')+t.charAt(0).toUpperCase()+t.slice(1));save();const ta=document.querySelector('[data-dump]');if(ta)ta.value=S.dump}};
 rec.onend=()=>{rec=null;render()};rec.onerror=e=>{toast('Dictée : '+(e.error==='not-allowed'?'micro refusé':e.error));rec=null;render()};
 try{rec.start();toast('Parle, chaque phrase devient une ligne');render()}catch(e){rec=null}
}

/* ---------- routines et modèles ---------- */
const tplText=tp=>tp.items.map(i=>`${i.title}${i.est?' '+i.est+'m':''}${ch(i.channel)?' #'+ch(i.channel).name.replace(/\s+/g,''):''}${(i.subs||[]).map(x=>'\n- '+x).join('')}`).join('\n');
function tplFromText(txt){const items=[];for(const raw of txt.split('\n')){const l=raw.trim();if(!l)continue;if(/^[-•]\s*/.test(l)&&items.length){items[items.length-1].subs.push(l.replace(/^[-•]\s*/,''));continue}const q=parseQuick(l);if(q.title)items.push({title:q.title,est:q.est,channel:q.channel,subs:[]})}return items}
function applyTpl(id,day){const tp=(S.templates||[]).find(x=>x.id===id);if(!tp)return;const nw=[];for(const i of tp.items){if(!i.channel)i.channel=catGuess(i.title);const t=newTask({title:i.title,est:i.est,channel:i.channel,day,order:nextOrder(day),subtasks:(i.subs||[]).map(x=>({id:uid(),t:x,d:false}))});S.tasks.push(t);nw.push(t)}nw.forEach(t=>{if(typeof aiWatch==='function')aiWatch(t)});save();render();toast(`« ${tp.name} » : ${tp.items.length} tâche${tp.items.length>1?'s':''} ajoutée${tp.items.length>1?'s':''} ${day?'au '+fmtDay(day,{weekday:'long',day:'numeric'}):'dans Plus tard'}`);emit('template:apply',{tpl:tp,day})}
function tplSuggestions(){
 if(!(S.archive||[]).length)return [];const by={};
 for(const a of S.archive){if(!a.c)continue;const k=a.c;by[k]=by[k]||{};const t=a.t.trim();by[k][t]=by[k][t]||{n:0,s:0};by[k][t].n++;by[k][t].s+=a.a||0}
 const have=new Set((S.templates||[]).map(t=>t.name));
 return Object.entries(by).map(([c,m])=>({c,items:Object.entries(m).filter(([,v])=>v.n>=8).sort((a,b)=>b[1].n-a[1].n).slice(0,7).map(([t,v])=>({title:t,est:Math.max(5,Math.round(v.s/v.n/60/5)*5)||15,channel:c,subs:[]}))})).filter(x=>x.items.length>=3&&ch(x.c)&&!have.has('Routine '+ch(x.c).name)).slice(0,3);
}
function editTpl(id){
 const tp=id?(S.templates||[]).find(x=>x.id===id):{id:'',name:'',items:[]};if(!tp)return;modalTask=null;ritual=null;
 showModal(`<div class="mhead"><input class="mtitle" data-tplname value="${esc(tp.name)}" placeholder="Nom du modèle (ex. Routine du matin)" aria-label="Nom du modèle">${closeBtn()}</div>
 <label class="full">Une tâche par ligne · « 15m », « #catégorie » compris · une ligne qui commence par « - » devient une sous-tâche de la précédente<textarea data-tpltext rows="10" placeholder="Vaisselle 15m #ménage&#10;Lessive 10m&#10;Préparer le sac 10m&#10;- Gourde&#10;- Affaires de sport">${esc(tplText(tp))}</textarea></label>
 <div class="mfoot">${id?`<button class="danger" data-act="tpldel" data-id="${id}">Supprimer</button><button class="ghost" data-act="selmany" data-k="tpl" data-id="${esc(id)}">Sélectionner plusieurs</button>`:''}<span class="sp"></span><button class="pri" data-act="tplsave" data-id="${id}">Enregistrer</button></div>`);
}
function tplHtml(){
 const tps=S.templates||[],sug=tplSuggestions();
 return `<div class="tpls"><div class="row" style="margin-bottom:8px"><h2 class="sech">Modèles de liste</h2><span class="sp"></span><button class="sm" data-act="tplfromday">Depuis aujourd’hui</button><button class="sm pri" data-act="tplnew">+ Nouveau modèle</button></div>
 ${tps.length?`<div class="tplgrid" data-sort="tpl">${tps.map(tp=>`<div class="tpl" data-sid="${tp.id}"><div class="row">${SGRIP}<b>${esc(tp.name)}</b><span class="sp"></span><button class="sm ghost" data-act="tpledit" data-id="${tp.id}">Modifier</button></div><small class="mute">${tp.items.length} tâche${tp.items.length>1?'s':''} · ${fmtMin(tp.items.reduce((a,i)=>a+(i.est||0),0))}</small><div class="tplitems">${tp.items.slice(0,5).map(i=>esc(i.title)).join(' · ')}${tp.items.length>5?' …':''}</div><div class="row"><button class="sm pri" data-act="tplapply" data-id="${tp.id}" data-day="${today()}">Aujourd’hui</button><button class="sm" data-act="tplapply" data-id="${tp.id}" data-day="${addDays(today(),1)}">Demain</button></div></div>`).join('')}</div>`:'<p class="mute">Crée des listes réutilisables (routine du matin, ménage, préparation de voyage) et ajoute-les à un jour en un clic. Aussi depuis la palette Cmd+K.</p>'}
 ${sug.length?`<div class="tplsug"><small class="mute">Suggestions d’après ton historique :</small>${sug.map(x=>`<div class="pitem"><div><b>Modèle ${esc(ch(x.c).name)}</b><small class="mute">${x.items.map(i=>esc(i.title)+' ('+fmtMin(i.est)+')').join(' · ')}</small></div><button class="sm" data-act="tplsug" data-c="${esc(x.c)}">Créer</button></div>`).join('')}</div>`:''}</div>`;
}

/* ---------- vue Backlog ---------- */
let blFilter='';
function blApply(){const q=blFilter.trim().toLowerCase();document.querySelectorAll('#main .card[data-id]').forEach(c=>{const t=T(c.dataset.id);c.style.display=!q||(t&&(t.title+' '+(t.notes||'')).toLowerCase().includes(q))?'':'none'});document.querySelectorAll('#main .group').forEach(g=>{g.style.display=[...g.querySelectorAll('.card[data-id]')].some(c=>c.style.display!=='none')?'':'none'})}
// Plus tard montre aussi, à part mais triées avec les autres, les tâches déjà planifiées à une date future (bouton « Planifiées », mémorisé)
const blSchedOn=()=>lsGet('diem.blsched')!=='off';
const blFuture=t=>!!t.day&&t.day>today()&&!t.done&&!t.evId&&!t.habitId&&!t.recurId;
function viewBacklog(){
 const free=S.tasks.filter(t=>!t.day&&!t.done),fut=S.tasks.filter(blFuture),shown=blSchedOn()?free.concat(fut):free;
 // à égalité : ordre chronologique, les planifiées par date d'abord, le backlog (sans date) en bas
 const tie=(a,b)=>(a.day||'9999')<(b.day||'9999')?-1:(a.day||'9999')>(b.day||'9999')?1:(a.order||0)-(b.order||0);
 const ts=shown.slice().sort(tie);
 const gkey=t=>{const p=pathOf(t.channel);return p.length?(p[1]||p[0]).id:null};
 const so=lsGet('diem.blsort')||'when',PR={high:0,'':1,low:2};
 const bk=t=>{const h=card(t).replace('<div class="ctime">',`<div class="ctime"><button class="sm ghost" data-act="totoday" data-id="${t.id}">Aujourd’hui</button>`);return t.day?schedCard(t,h):h};
 const SORTS=[['when','Quand'],['cat','Catégorie'],['proj','Projet'],['due','Échéance'],['prio','Priorité'],['est','Durée'],['new','Récentes'],['old','Anciennes']];
 const cmp=so==='proj'?(a,b)=>projCmp(a,b)||tie(a,b):so==='due'?(a,b)=>(a.due||'9999')<(b.due||'9999')?-1:(a.due||'9999')>(b.due||'9999')?1:tie(a,b):so==='prio'?(a,b)=>(PR[a.prio||'']-PR[b.prio||''])||tie(a,b):so==='est'?(a,b)=>((a.est||999)-(b.est||999))||tie(a,b):so==='new'?(a,b)=>(b.created||0)-(a.created||0)||tie(a,b):so==='old'?(a,b)=>(a.created||0)-(b.created||0)||tie(a,b):tie;
 // chaque tri range les tâches en groupes, comme le tri par catégorie : un groupe par priorité, par échéance, par durée…
 const t0=today(),wk=addDays(t0,7),mo=addDays(t0,31),ago=t=>Math.floor((Date.now()-(t.created||0))/864e5);
 const w1=addDays(monday(t0),7),w2=addDays(w1,7),m1=(()=>{const d=parseYmd(t0);return ymd(new Date(d.getFullYear(),d.getMonth()+1,1))})(),m2=(()=>{const d=parseYmd(t0);return ymd(new Date(d.getFullYear(),d.getMonth()+2,1))})();
 const G=(k,label,f,o={})=>({k,label,f,...o});
 const DEF={
  // « Quand » (façon Sunsama) : ordre chronologique, les planifiées par période, le backlog en bas
  when:()=>[G('thisw','Cette semaine',t=>t.day&&t.day<w1,{sched:1}),G('nextw','Semaine prochaine',t=>t.day&&t.day>=w1&&t.day<w2,{sched:1}),G('thism','Ce mois-ci',t=>t.day&&t.day>=w2&&t.day<m1,{sched:1}),G('nextm','Le mois prochain',t=>t.day&&t.day>=m1&&t.day<m2,{sched:1}),G('later','Plus loin',t=>t.day&&t.day>=m2,{sched:1}),G('none','Backlog',t=>!t.day,{ic:'tray'})],
  cat:()=>hasTree()?[...S.channels.filter(c=>c.lvl===1).sort((a,b)=>(pillarOf(a.id).o-pillarOf(b.id).o)||(a.o-b.o)).map(c=>G(c.id,'',t=>gkey(t)===c.id,{c})),...pillars().map(c=>G(c.id,'',t=>gkey(t)===c.id,{c})),G('none','Sans catégorie',t=>!ch(t.channel))]:[...S.channels.map(c=>G(c.id,'',t=>t.channel===c.id,{c})),G('none','Sans catégorie',t=>!ch(t.channel))],
  proj:()=>[...(S.projects||[]).filter(p=>!p.done).sort((a,b)=>(a.order??1e9)-(b.order??1e9)).map(p=>G(p.id,'',t=>t.proj===p.id,{p})),G('none','Sans projet',t=>!t.proj||!proj(t.proj)||proj(t.proj).done)],
  due:()=>[G('late','En retard',t=>t.due&&t.due<t0),G('week','Dans les 7 jours',t=>t.due&&t.due>=t0&&t.due<=wk),G('month','Dans le mois',t=>t.due&&t.due>wk&&t.due<=mo),G('later','Plus loin',t=>t.due&&t.due>mo),G('none','Sans échéance',t=>!t.due)],
  prio:()=>[G('high','Priorité haute',t=>t.prio==='high'),G('mid','Priorité normale',t=>!t.prio),G('low','Priorité basse',t=>t.prio==='low')],
  est:()=>[G('s','15 min ou moins',t=>t.est&&t.est<=15),G('m','De 15 min à 1 h',t=>t.est>15&&t.est<=60),G('l','Plus d’1 h',t=>t.est>60),G('none','Sans durée',t=>!t.est)],
  new:()=>[G('w','Cette semaine',t=>ago(t)<7),G('m','Ce mois-ci',t=>ago(t)>=7&&ago(t)<31),G('o','Plus ancien',t=>ago(t)>=31)],
 };
 DEF.old=()=>DEF.new().reverse();
 const used=new Set(),groups=(DEF[so]||DEF.when)().map(g=>{const items=ts.filter(t=>!used.has(t.id)&&g.f(t)).sort(cmp);items.forEach(t=>used.add(t.id));return {...g,items}}).filter(g=>g.items.length);
 const gh=g=>g.c?`<span class="chip" style="--c:${esc(g.c.color)}">${esc(g.c.lvl===1?pillarOf(g.c.id).name+' › '+g.c.name:g.c.name)}</span>`:g.p?`<button class="projtag" data-act="goproj" data-id="${esc(g.p.id)}" style="--pc:${esc(projColor(g.p))}" title="Ouvrir le projet">${PROJ_MARK}${esc(g.p.name)}</button>`:g.sched||g.ic?`${ico(g.ic||'calendar')}${esc(g.label)}`:esc(g.label);
 const gsum=g=>{const m=g.items.reduce((x,t)=>x+(t.est||0),0);return `<small class="gcount">${g.items.length}${m?' · '+fmtMin(m):''}</small>`};
 const sortbar=`<div class="blsort" role="radiogroup" aria-label="Trier Plus tard"><span>Trier</span>${SORTS.map(([v,l])=>`<button role="radio" aria-checked="${so===v}" class="${so===v?'on':''}" data-act="blsort" data-v="${v}">${l}</button>`).join('')}</div>`;
 const schedBtn=fut.length?`<button class="blschedtog${blSchedOn()?' on':''}" data-act="blsched" aria-pressed="${blSchedOn()}" title="${blSchedOn()?'Cacher':'Montrer'} les tâches déjà planifiées à une date future">${ico('calendar')}Planifiées <small>${fut.length}</small></button>`:'';
 return `${pageHead({t:'Plus tard',kick:1,sub:`${fut.length?`${fut.length} planifiée${fut.length>1?'s':''} · `:''}${free.length} au backlog`,acts:free.length?genieBtn('backlog',null,'Trier'):''})}${sugRow('later')}
 ${addForm(null,'Ajouter pour plus tard…')}
 ${(S.dump||'').trim()?`<details class="olddump"><summary>Ton ancien braindump (${(S.dump||'').split('\n').filter(x=>x.trim()).length} lignes)</summary><textarea data-dump rows="6">${esc(S.dump)}</textarea><div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px"><button class="sm" data-act="dumptotasks">Une tâche par ligne</button></div></details>`:''}
 ${shown.length>1||fut.length?`<div class="bltools">${shown.length>6?`<label class="blfilter">${ico('search')}<input data-blf placeholder="Filtrer Plus tard…" aria-label="Filtrer Plus tard" value="${esc(blFilter)}"></label>`:''}${schedBtn}${shown.length>1?sortbar:''}</div>`:''}
 <div class="list" data-drop="backlog" style="gap:0">${groups.length?groups.map(g=>`<div class="group${g.sched||g.ic?' gsched':''}" data-g="${esc(g.k)}"><h3>${gh(g)}${gsum(g)}</h3><div class="list" data-drop="backlog">${g.items.map(bk).join('')}</div></div>`).join(''):'<div class="empty">Rien ici. Les tâches sans date atterrissent dans le backlog.</div>'}</div>`;
}

/* ---------- vue Semaine (revue) : projets et chiffres ---------- */
function weekStats(w){
 const days=[...Array(7)].map((_,i)=>addDays(w,i)),ts=S.tasks.filter(t=>t.day&&days.includes(t.day));
 const done=ts.filter(t=>t.done),sec=ts.reduce((a,t)=>a+actualSec(t),0);
 const per=groupSec(ts.map(t=>({c:t.channel,a:actualSec(t)})));
 const estDone=done.reduce((a,t)=>a+(t.est||0),0),actDone=done.reduce((a,t)=>a+actualSec(t),0)/60;
 return{ts,done,sec,per,estDone,actDone};
}
// temps par domaine (ou par ancien catégorie) : [{c:{name,color},sec}]
function groupSec(xs){
 const m={};for(const x of xs){if(!x.a)continue;const p=pathOf(x.c);const n=p.length?(hasTree()?(p[1]||p[0]):p[p.length-1]):null;const k=n?n.id:'';m[k]=m[k]||{c:n?{id:n.id,name:n.lvl===1?n.name:n.name,color:n.color}:{id:null,name:'Sans catégorie',color:'#8a8f98'},sec:0};m[k].sec+=x.a}
 return Object.values(m).sort((a,b)=>b.sec-a.sec);
}
function statsHtml(w){
 const s=weekStats(w),max=Math.max(1,...s.per.map(p=>p.sec));
 return `<div class="stat"><div><b>${s.done.length}/${s.ts.length}</b><small>tâches terminées</small></div><div><b>${fmtMin(s.sec/60)}</b><small>temps suivi</small></div><div><b>${s.estDone&&s.actDone?Math.round(s.actDone/s.estDone*100)+' %':'—'}</b><small>réel / estimé (tâches finies)</small></div></div>
 ${s.per.length?`<div class="bars">${s.per.map(p=>`<div class="brow"><span>${esc(p.c.name)}</span><div class="bt" style="--c:${esc(p.c.color)}"><i style="width:${p.sec/max*100}%"></i></div><span>${fmtMin(p.sec/60)}</span></div>`).join('')}</div>`:'<p class="mute">Lance le minuteur sur tes tâches pour voir où passe ton temps.</p>'}`;
}
function viewObjectives(){
 const w=monday(cur),os=weekObjs(w),wk=S.weeks[w]||{};
 return `${pageHead({t:'Ta semaine',kick:1,sub:`Semaine du ${fmtDay(w,{day:'numeric',month:'long'})}`,mid:'<div class="dnav"><button data-act="prevw" aria-label="Semaine précédente">‹</button><button data-act="gotoday">Cette semaine</button><button data-act="nextw" aria-label="Semaine suivante">›</button></div>',acts:`${[0,1,2,3,4,5,6].some(i=>loadInfo(addDays(w,i)).over>0)?genieBtn('week',null,'Répartir'):''}<button class="${wk.planned?'':'pri'}" data-act="weekplan">Planifier la semaine</button><button data-act="weekreview">Revue de la semaine</button>`})}${sugRow('week')}
 <h2 class="sech first">Projets en cours</h2>${projListHtml(w)}
 <h2 class="sech">Cette semaine en chiffres</h2>${statsHtml(w)}
 ${wk.review?`<div class="note"><b>Revue de la semaine</b>\n${esc(wk.review)}</div>`:''}`;
}

/* ---------- statistiques ---------- */
let stPer=30; // période des statistiques : 7, 30, 365 jours ou 0 = depuis le début
const ST_PER=[[7,'7 jours'],[30,'30 jours'],[365,'12 mois'],[0,'Depuis le début']];
function allDone(){
 // tâches terminées : actives + historique, au même format {t,c,d,e(min),a(s)}
 return allTime().filter(x=>x.done);
}
function allTime(){
 // tout le temps suivi : tâches terminées (actives + historique) et tâches en cours avec du temps déjà passé ; p = projet
 const cap=x=>x>12*3600?0:x;
 return [...(S.archive||[]).map(a=>({t:a.t,c:a.c,d:a.d,e:a.e||0,a:cap(a.a||0),p:a.p||null,done:true})),...S.tasks.filter(t=>t.done?t.day:actualSec(t)>0).map(t=>({t:t.title,c:t.channel,d:t.day||today(),e:t.est||0,a:cap(actualSec(t)),p:t.proj||null,done:!!t.done})),...(typeof evStatItems==='function'?evStatItems(addDays(today(),-365),today()):[])];
}
// statistiques : prévu et réel jour par jour (tâches finies qui ont une durée et du temps mesuré), et les plus gros écarts de la période
function pvrStatsHtml(tm,per){const t0=today(),n=per&&per<14?per:14,days=[...Array(n)].map((_,i)=>addDays(t0,i-n+1)),ok=x=>x.done&&!x.ev&&x.e>0&&x.a>=60;
 const by=days.map(d=>{const xs=tm.filter(x=>x.d===d&&ok(x));return{d,plan:xs.reduce((a,x)=>a+x.e,0),real:xs.reduce((a,x)=>a+x.a/60,0)}}),mx=Math.max(1,...by.map(x=>Math.max(x.plan,x.real)));
 if(!by.some(x=>x.real))return `<section class="stsec" data-st="pvr"><h2>Prévu et réel</h2><p class="mute">Pas encore de tâche finie avec une durée et du temps mesuré : lance le focus ▶ sur tes tâches pour comparer.</p></section>`;
 const from=per?addDays(t0,-(per-1)):'',gaps=tm.filter(x=>ok(x)&&x.d>=from&&x.d<=t0).map(x=>({t:x.t,d:x.d,g:Math.round(x.a/60-x.e)})).filter(x=>Math.abs(x.g)>=GAP_OK).sort((a,b)=>Math.abs(b.g)-Math.abs(a.g)).slice(0,5);
 return `<section class="stsec" data-st="pvr"><h2>Prévu et réel, jour par jour (${n} jours)</h2><div class="pvrdays">${by.map(x=>{const g=Math.round(x.real-x.plan);return `<div class="pvrd" title="${cap1(fmtDay(x.d,{weekday:'long',day:'numeric',month:'short'}))} : ${x.real?fmtMin(x.real)+' réelles pour '+fmtMin(x.plan)+' prévues':'rien de mesuré'}"><div class="pvrb">${x.real?`<i class="p" style="height:${x.plan/mx*100}%"></i><i class="r ${gapCls(g)}" style="height:${x.real/mx*100}%"></i>`:'<i class="z"></i>'}</div><small>${fmtDay(x.d,{weekday:'narrow'})}${+x.d.slice(8)}</small>${x.real?`<b class="${gapCls(g)}">${gapTxt(g)}</b>`:'<b></b>'}</div>`}).join('')}</div>
 <p class="mute pvrleg"><span><i class="lp"></i>prévu</span><span><i class="lr"></i>réel</span><span>· tâches finies qui avaient une durée et du temps mesuré</span></p>
 ${gaps.length?`<h3 class="pvrh3">Plus gros écarts</h3><div class="pvrgaps">${gaps.map(x=>`<div class="pvrg"><span title="${esc(x.t)}">${esc(x.t)}</span><span class="mute">${fmtDay(x.d,{day:'numeric',month:'short'})}</span>${gapPill(x.g)}</div>`).join('')}</div>`:''}</section>`}
function viewStats(){
 const tm=allTime(),all=tm.filter(x=>x.done),t0=today(),from=stPer?addDays(t0,-(stPer-1)):'',inP=x=>x.d>=from&&x.d<=t0,pT=tm.filter(inP),last30=pT.filter(x=>x.done);
 const pl=(ST_PER.find(x=>x[0]===stPer)||ST_PER[1])[1],plc=stPer?pl:'depuis le début',plp=stPer?'('+pl+')':'(depuis le début)';
 const hrs=v=>v/3600,fh=v=>{const h=hrs(v);return h<10?h.toFixed(1).replace('.',',')+' h':Math.round(h)+' h'};
 const weeks=[...Array(12)].map((_,i)=>addDays(monday(t0),-7*(11-i)));
 const wk=weeks.map(w=>{const e=addDays(w,6),xs=tm.filter(x=>x.d>=w&&x.d<=e);return{w,sec:xs.reduce((a,x)=>a+x.a,0),n:xs.filter(x=>x.done).length}});
 const maxW=Math.max(1,...wk.map(x=>x.sec));
 const per={};for(const x of pT){const p=pathOf(x.c),n=p.length?(hasTree()?(p[1]||p[0]):p[p.length-1]):null;const k=x.job?'__job':n?n.id:'';per[k]=per[k]||{sec:0,n:0,e:0,ea:0};per[k].sec+=x.a;if(x.done){per[k].n++;if(x.e&&x.a){per[k].e+=x.e*60;per[k].ea+=x.a}}}
 const perL=Object.entries(per).filter(([,v])=>v.sec).map(([c,v])=>({c:ch(c),job:c==='__job',...v})).sort((a,b)=>b.sec-a.sec),maxC=Math.max(1,...perL.map(x=>x.sec));
 const pj={};let noProj=0;for(const x of pT){if(x.ev)continue;const p=x.p&&proj(x.p);if(!p){noProj+=x.a;continue}pj[p.id]=pj[p.id]||{p,sec:0,n:0,open:0};pj[p.id].sec+=x.a;if(x.done)pj[p.id].n++;else pj[p.id].open++}
 const pjL=Object.values(pj).filter(v=>v.sec).sort((a,b)=>b.sec-a.sec),maxP=Math.max(1,...pjL.map(x=>x.sec));
 const pjCol=p=>{const c=p.channel&&ch(p.channel);return c&&c.color||'var(--acc)'};
 const acc=last30.filter(x=>x.e&&x.a),ratio=acc.length?acc.reduce((a,x)=>a+x.a,0)/acc.reduce((a,x)=>a+x.e*60,0):0;
 let streak=0;const doneDays=new Set(all.map(x=>x.d));for(let d=t0;doneDays.has(d)||(d===t0&&doneDays.has(addDays(d,-1))&&!doneDays.has(d));d=addDays(d,-1)){if(doneDays.has(d))streak++;else if(d!==t0)break}
 const top={};for(const x of all){const k=norm(x.t).trim();top[k]=top[k]||{t:x.t,sec:0,n:0};top[k].sec+=x.a;top[k].n++}
 const topL=Object.values(top).sort((a,b)=>b.sec-a.sec).slice(0,8);
 const first=tm.reduce((m,x)=>x.d&&x.d<m?x.d:m,t0),total=all.reduce((a,x)=>a+x.a,0);
 const pct=r=>Math.round(r*100)+' %';
 const seg=`<div class="seg stper" role="group" aria-label="Période">${ST_PER.map(([n,l])=>`<button class="sm${n===stPer?' on':''}" data-act="stper" data-n="${n}" aria-pressed="${n===stPer}">${l}</button>`).join('')}</div>`;
 return `${pageHead({t:'Statistiques',sub:`${stPer?pl+' · ':''}historique depuis le ${fmtDay(first,{day:'numeric',month:'long',year:'numeric'})}`,acts:seg})}
 <div class="kpis"><div><b>${fh(pT.reduce((a,x)=>a+x.a,0))}</b><small>temps suivi (${plc})</small></div><div><b>${last30.length}</b><small>tâches terminées (${plc})</small></div><div><b>${ratio?pct(ratio):'—'}</b><small>réel / estimé ${ratio?(ratio>1.15?'· tu sous-estimes':ratio<0.85?'· tu surestimes':'· estimations justes'):''}</small></div><div><b>${streak} j</b><small>série de jours avec au moins une tâche faite</small></div></div>
 ${pvrStatsHtml(tm,stPer)}
 <section class="stsec"><h2>Temps suivi par semaine</h2><div class="wkbars">${wk.map(x=>`<div class="wkb" title="${fh(x.sec)} · ${x.n} tâches"><i style="height:${Math.max(2,x.sec/maxW*100)}%"></i><small>${fmtDay(x.w,{day:'numeric',month:'short'})}</small><b>${x.sec?fh(x.sec):''}</b></div>`).join('')}</div></section>
 ${hasTree()?(()=>{const pp={};for(const x of pT){const p=pillarOf(x.c);if(p)pp[p.id]=(pp[p.id]||0)+x.a}const tot=Object.values(pp).reduce((a,v)=>a+v,0);return tot?`<section class="stsec"><h2>Par pilier ${plp}</h2><div class="pilbar">${pillars().filter(p=>pp[p.id]).map(p=>`<i style="--c:${esc(p.color)};flex:${pp[p.id]}" title="${esc(p.name)} · ${fh(pp[p.id])}"><span>${esc(p.name)} ${Math.round(pp[p.id]/tot*100)} %</span></i>`).join('')}</div></section>`:''})():''}<section class="stsec" data-st="cat"><h2>${hasTree()?'Par domaine':'Par catégorie'} ${plp}</h2>${perL.length?`<div class="bars">${perL.map(x=>`<div class="brow"><span>${esc(x.c?(x.c.lvl===1?pillarOf(x.c.id).name+' › '+x.c.name:x.c.name):x.job?'Boulot':'Sans catégorie')}</span><div class="bt" style="--c:${esc(x.c?x.c.color:'#8a8f98')}"><i style="width:${x.sec/maxC*100}%"></i></div><span>${fh(x.sec)}${x.e?' · '+pct(x.ea/x.e):''}</span></div>`).join('')}</div><p class="mute note">Le pourcentage compare le temps réel au temps estimé (tâches terminées).</p>`:'<p class="mute">Pas encore de temps suivi sur cette période.</p>'}</section>
 <section class="stsec" data-st="proj"><h2>Par projet ${plp}</h2>${pjL.length?`<div class="bars">${pjL.map(x=>`<div class="brow"><span title="${esc(x.p.name)}">${esc(x.p.name)}</span><div class="bt" style="--c:${esc(pjCol(x.p))}"><i style="width:${x.sec/maxP*100}%"></i></div><span>${fh(x.sec)} · ${x.n} faite${x.n>1?'s':''}</span></div>`).join('')}</div>${noProj?`<p class="mute note">Hors projet : ${fh(noProj)}.</p>`:''}`:'<p class="mute">Pas encore de temps suivi dans un projet sur cette période : lance le minuteur sur une tâche de projet.</p>'}</section>
 <section class="stsec"><h2>Là où passe ton temps (depuis le début)</h2><p class="mute" style="margin:0 0 8px">${fh(total)} suivies au total sur ${all.length} tâches terminées (les chronos oubliés de plus de 12 h sont ignorés).</p><div class="bars">${topL.map(x=>`<div class="brow"><span title="${esc(x.t)}">${esc(x.t)}</span><div class="bt" style="--c:var(--acc)"><i style="width:${x.sec/Math.max(1,topL[0].sec)*100}%"></i></div><span>${fh(x.sec)} · ${x.n}×</span></div>`).join('')}</div></section>${typeof hbStatsHtml==='function'?hbStatsHtml():''}`;
}

function viewReview(){
 // structure (audit) : la page devient « Statistiques » ; la semaine se planifie et se revoit depuis les rituels
 if(view!=='objectives')return viewStats();
 const tab=view==='stats'?'stats':'objectives';
 const tabs=`<div class="seg revtabs"><button class="sm${tab==='objectives'?' on':''}" data-act="go" data-v="objectives">Semaine et projets</button><button class="sm${tab==='stats'?' on':''}" data-act="go" data-v="stats">Statistiques</button></div>`;
 return tabs+(tab==='stats'?viewStats():viewObjectives());
}
/* ---------- vue Réglages ---------- */
let advOpen=false,aiKeyOpen=false;
function viewSettings(){
 const s=S.settings,num=(k,l,min,max)=>`<label>${l}<input type="number" min="${min}" max="${max}" data-set="${k}" value="${esc(s[k]??({breakEvery:90,breakLen:10,dayCut:4})[k])}"></label>`;
 // une ligne par réglage : libellé court à gauche, petits champs à droite (le détail en info-bulle)
 const nin=(k,min,max,al)=>`<input type="number" min="${min}" max="${max}" data-set="${k}" aria-label="${esc(al)}" value="${esc(s[k]??({breakEvery:90,breakLen:10,dayCut:4})[k])}">`;
 const srow=(l,tip,body)=>`<div class="srow2"${tip?` title="${esc(tip)}"`:''}><span class="slbl2">${l}</span><span class="sval2">${body}</span></div>`;
 return `${pageHead({t:'Réglages',sub:'L’essentiel ici ; le reste dans « Réglages avancés » en bas.'})}
 <div class="set">
 <section><h2>Apparence</h2><div class="grid2"><label>Mode<select data-set="mode"><option value="auto" ${(s.mode||'auto')==='auto'?'selected':''}>Comme l’appareil</option><option value="light" ${s.mode==='light'?'selected':''}>Clair</option><option value="dark" ${s.mode==='dark'?'selected':''}>Sombre</option></select></label><label>Sons<select data-set="sounds"><option value="1" ${s.sounds!==false?'selected':''}>Cristal (tâche cochée, focus)</option><option value="" ${s.sounds===false?'selected':''}>Silence</option></select></label></div>
  <p class="mute" style="margin:10px 0 6px">Couleur d’accent</p><div class="swatches">${ACCENTS.map(a=>`<button class="swatch${(s.accent||'or')===a.k?' on':''}" data-act="accent" data-v="${a.k}" style="--sl:${a.l};--sd:${a.d}" aria-pressed="${(s.accent||'or')===a.k}"><i></i>${a.n}</button>`).join('')}</div></section>
 <section><h2>Journée type</h2><div class="slist2">
  ${srow('Ma journée','Heures où Diem place tes tâches',`${nin('workStart',0,23,'Ma journée : début (h)')}<span class="mute">→</span>${nin('workEnd',1,24,'Ma journée : fin (h)')}<span class="mute">h</span>`)}
  ${srow('Boulot','Horaires habituels du boulot',`${nin('jobStart',0,23,'Boulot : début (h)')}<span class="mute">→</span>${nin('jobEnd',1,24,'Boulot : fin (h)')}<span class="mute">h</span>`)}
  ${srow('Trajet','Temps de trajet jusqu’au boulot',`${nin('travel',0,180,'Trajet boulot (min)')}<span class="mute">min</span>`)}
  ${srow('Pause','Pause intelligente : entre deux paquets de tâches (même domaine), vers ce temps de travail (0 = jamais) ; sa durée suit le travail qui vient d’être fait',`toutes les ${nin('breakEvery',0,240,'Pause après (min de travail, 0 = jamais)')}<span class="mute">min</span>, ${nin('breakLen',0,60,'Durée de la pause (min)')}<span class="mute">min</span>`)}
  ${srow('Lendemain','À cette heure, les tâches pas faites se reportent et Diem passe au jour suivant',`à ${nin('dayCut',0,8,'Fin de journée (h)')}<span class="mute">h</span>`)}
  </div><div class="grid2"><label>Agenda vivant<select data-set="liveShift"><option value="1" ${s.liveShift!==false?'selected':''}>Vivant : suit la liste et l’heure</option><option value="" ${s.liveShift===false?'selected':''}>Manuel : je place mes créneaux</option></select></label></div></section>
 <section><h2>Indisponibilités récurrentes</h2><p>Des créneaux qui reviennent chaque semaine (cours, sport, enfants…) : Diem ne place rien dessus et les montre dans l’agenda, sans rien écrire dans Google.</p>
  <div class="ualist">${(S.unavail||[]).map(u=>`<div class="uarow" data-uaid="${esc(u.id)}"><input data-ua="label" value="${esc(u.label||'')}" placeholder="ex. Cours de piano" aria-label="Nom"><div class="uadays" role="group" aria-label="Jours">${UA_DAYS.map(([v,l])=>`<button class="${(u.days||[]).includes(v)?'on':''}" data-act="uaday" data-id="${esc(u.id)}" data-v="${v}" aria-pressed="${(u.days||[]).includes(v)}" title="${['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][+v]}">${l}</button>`).join('')}</div><input type="time" data-ua="s" value="${esc(u.s||'')}" aria-label="Début"><span class="mute">→</span><input type="time" data-ua="e" value="${esc(u.e||'')}" aria-label="Fin"><button class="ghost sm" data-act="uadel" data-id="${esc(u.id)}" aria-label="Supprimer ce créneau" title="Supprimer">${ico('trash')}</button></div>`).join('')||'<p class="mute note">Aucun pour l’instant.</p>'}</div>
  <button class="sm" data-act="uaadd">${ico('plus')} Ajouter un créneau</button></section>
 <section><h2>Agendas de boulot</h2><p>Diem lit ces agendas pour savoir quand tu es au boulot, et comment. Un jour réglé à la main garde ton choix.</p>
  ${gCals?`<div class="jobcals">${gCals.map(c=>{const m=jobCalMode(c.id,c.name);return `<label class="jobcal"><span>${esc(/^webcal|^https?:/i.test(c.name||'')?(c.name.match(/\/\/([^./]+)/)||[,c.name])[1]+' (importé)':c.name)}</span><select data-jobcal="${esc(c.id)}"><option value="off" ${m==='off'?'selected':''}>Pas du boulot</option><option value="busy" ${m==='busy'?'selected':''}>Occupé : aucune tâche</option><option value="watch" ${m==='watch'?'selected':''}>En veille : ce qui se fait n’importe où</option></select></label>`}).join('')}</div>
  <p class="mute note">Ignorés : « Autre… », « Vacances », et tout ce qui dure plus de 20 h. Journée entière = boulot sans pause de ${S.settings.allDayStart??8} h à ${S.settings.allDayEnd??18} h.</p>`:'<p class="mute">Connecte Google pour choisir tes agendas de boulot.</p>'}
  <div class="slist2">${srow('Journée entière','Un événement « journée entière » de ces agendas compte comme boulot sur ces heures',`${nin('allDayStart',0,23,'Journée entière : début (h)')}<span class="mute">→</span>${nin('allDayEnd',1,24,'Journée entière : fin (h)')}<span class="mute">h</span>`)}</div></section>
 <section><h2>Arbre des catégories</h2>${dupBanner()}<p>4 piliers, leurs domaines et leurs catégories. Tape <code>#raccourci</code> en créant une tâche pour la ranger (sinon Diem devine), <code>+projet</code> pour l’associer à un projet. L’agenda Google choisi pour un pilier vaut pour tout ce qu’il contient, sauf si un domaine ou une catégorie en a un autre.</p>
  ${hasTree()?`<div class="row" style="gap:8px;flex-wrap:wrap">${pillars().map(p=>`<span class="chip" style="--c:${esc(p.color)}">${esc(p.name)} · ${kids(p.id).length} domaines</span>`).join('')}<span class="sp"></span><button class="pri" data-act="go" data-v="tree">Ouvrir l’arbre</button></div>`:treeEditorHtml()}
  ${hasTree()&&refineCands().length?`<div class="row rowgap"><span class="mute">${refineCands().length} tâches à classer ou rangées seulement dans un domaine.</span><span class="sp"></span><button class="sm" data-act="refine" ${aiOn()?'':'disabled title="Ajoute ta clé Claude plus bas"'}>${LAMP_SVG}<span>Affiner avec le Génie</span></button></div>`:''}
  </section>
 <section id="vocab"><h2>Les mots de Diem</h2><p>Un seul mot par chose, le même partout dans l’appli.</p><dl class="vocab">${VOCAB.map(([m,d])=>`<div><dt>${m}</dt><dd>${d}</dd></div>`).join('')}</dl></section>
 <section><h2>Connexions</h2>
  <div class="connrow"><b>Google</b><span class="mute">Agenda et synchro téléphone ↔ Mac</span><span class="sp"></span><span class="status${gTok()?' on':''}">${gTok()?'Connecté':gWas()?'Session expirée':'Non connecté'}</span>${gTok()?'':`<button class="sm pri" data-act="gin">${gWas()?'Reconnecter':'Connecter'}</button>`}</div>
  <p class="mute" style="margin:2px 0 10px;font-size:13px" data-live="sync">${esc(syncLabel())}</p>
  <p style="margin:0 0 10px"><button class="sm" data-act="restopen">Récupérer une ancienne version…</button></p>
  <div class="connrow"><b>Microsoft To Do</b><span class="mute">Tâches To Do dans ta journée</span><span class="sp"></span><span class="status${msOn()?' on':''}">${msOn()?'Connecté':'Non connecté'}</span>${msOn()||!S.settings.msClientId?'':'<button class="sm" data-act="min">Connecter</button>'}</div>
 </section>
 <section><h2>Notifications</h2><p>Début de chaque créneau, rappel avant un rendez-vous occupé ou une tâche à heure fixe, rappel de planifier le matin et de clôturer le soir. Elles s’affichent tant que Diem est ouverte (onglet ou appli installée, même en arrière-plan sur ordinateur). Sur téléphone, le système peut mettre l’appli en pause quand elle n’est pas à l’écran.</p>
  ${(()=>{const st=notifState(),lbl=st==='ok'?'Activées':st==='blocked'?'Bloquées par le navigateur':st==='frame'?'Impossibles ici':st==='none'?'Non gérées par ce navigateur':'Désactivées';
   return `<div class="row"><span class="status${st==='ok'?' on':''}">${lbl}</span><span class="sp"></span>${st==='ok'?'<button class="ghost sm" data-act="notifoff">Désactiver</button><button class="sm" data-act="notiftest">Tester</button>':st==='off'?'<button class="pri" data-act="notifon">Activer</button>':''}</div>${st==='blocked'||st==='frame'||st==='none'||notifHelpOpen?notifHelpHtml():''}`})()}
  <div class="grid2"><label>Me prévenir avant un rendez-vous ou une tâche à heure fixe<select data-set="remind">${[5,10,15,30].map(n=>`<option value="${n}" ${remindMin()===n?'selected':''}>${n} min avant</option>`).join('')}</select></label>${notifWhereHtml()}</div></section>
 <section><h2>Génie (assistant, propulsé par Claude)</h2><p>Colle ici ta clé API Anthropic (console.anthropic.com → API Keys), une seule fois : elle est recopiée sur tes autres appareils par la synchro, dans le dossier caché de Diem de ton Google Drive (invisible pour les autres applis). Coût : quelques centimes par jour avec Haiku.</p>
  ${aiKeyOpen?`<label>Clé API<input type="text" class="secret" data-set="aiKey" name="diem-claude" value="" placeholder="${aiOn()?'Colle la nouvelle clé (laisser vide = garder l’ancienne)':'sk-ant-…'}" autocomplete="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore></label>`:`<div class="row"><button class="sm" data-act="aikey">${aiOn()?'Changer la clé':'Saisir une clé'}</button><span class="mute note">Facultatif : la clé reste sur tes appareils et ne part que vers api.anthropic.com.</span></div>`}
  <div class="grid2"><label>Modèle<select data-set="aiModel"><option value="claude-haiku-5-5" ${s.aiModel==='claude-haiku-5-5'?'selected':''}>Haiku — rapide et économique</option><option value="claude-sonnet-5-5" ${s.aiModel==='claude-sonnet-5-5'?'selected':''}>Sonnet — plus fin</option></select></label></div>
  <div class="grid2"><label>Plafond mensuel ($, 0 = aucun)<input type="number" min="0" step="0.5" data-set="aiBudget" value="${esc(s.aiBudget)}"></label></div>
  <p style="margin:10px 0 0"><b data-live="aicost">${costTxt()}</b> — estimation d’après les jetons consommés ; le montant exact est sur console.anthropic.com.</p>
  <div class="row rowgap"><span class="status${aiOn()?' on':''}">${aiOn()?'Clé enregistrée':'Pas de clé'}</span><span class="sp"></span><button class="ghost sm" data-act="aiclear">Effacer</button></div></section>
 ${inboxSettingsHtml()}
 <details class="adv"${advOpen?' open':''} data-adv><summary>Réglages avancés</summary><div class="set">
 ${mailSettingsHtml()}
 <section><h2>Google : identifiants et agendas affichés</h2><p>Affiche tes rendez-vous et crée un événement pour chaque tâche que tu places dans l’agenda. Voir le README pour obtenir l’identifiant.</p>
  <label>Identifiant client OAuth (…apps.googleusercontent.com)<input data-set="googleClientId" value="${esc(s.googleClientId)}" placeholder="1234-abcd.apps.googleusercontent.com" autocomplete="off"></label>
  <div class="grid2"><label>Agenda par défaut des créneaux${gCals?`<select data-set="calendarId">${gCals.filter(c=>c.write).map(c=>`<option value="${esc(c.id)}" ${(s.calendarId||'primary')===c.id||(s.calendarId==='primary'&&c.primary)?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:`<input data-set="calendarId" value="${esc(s.calendarId)}" placeholder="primary">`}</label></div>
  ${gCals?`<p style="margin:12px 0 4px">Agendas affichés :</p>${gCals.map(c=>`<label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" data-cal="${esc(c.id)}" ${calOn(c)?'checked':''} style="width:auto;min-height:0"><span class="chip" style="--c:${esc(c.color||'#888')}">${esc(c.name)}</span></label>`).join('')}`:''}
  <p style="margin:10px 0 0">Quand la session expire (toutes les heures), Diem la renouvelle toute seule par un aller-retour éclair, sans clic. Google sert aussi à <b>synchroniser tes tâches entre ton téléphone et ton Mac</b> (fichier caché dans ton Drive). <span data-live="sync">${esc(syncLabel())}</span></p>
  <div class="row rowgap"><span class="status${gTok()?' on':''}">${gTok()?'Connecté':gWas()?'Session expirée':'Non connecté'}</span><span class="sp"></span>${gWas()?'<button class="ghost" data-act="gout">Déconnecter</button>':''}<button class="pri" data-act="gin">${gWas()?'Reconnecter':'Connecter Google'}</button></div></section>

 <section><h2>Microsoft To Do : identifiant</h2><p>Importe tes tâches dans ta journée ; quand tu les termines ici, elles sont cochées dans To Do (et inversement à la synchro).</p>
  <label>ID d’application (client) Azure<input data-set="msClientId" value="${esc(s.msClientId)}" placeholder="00000000-0000-0000-0000-000000000000" autocomplete="off"></label>
  <div class="row rowgap"><span class="status${msOn()?' on':''}">${msOn()?'Connecté':'Non connecté'}</span><span class="sp"></span>${msOn()?'<button class="ghost" data-act="mout">Déconnecter</button>':''}<button class="pri" data-act="min">${msOn()?'Reconnecter':'Connecter Microsoft'}</button></div></section>
 <section><h2>Adresse de redirection</h2><p>À coller à l’identique dans la console Google et dans Azure.</p><div class="row"><code>${esc(REDIRECT)}</code><button class="sm" data-act="copyuri">Copier</button></div></section>
 <section><h2>Tâches sans catégorie</h2>${(()=>{const m=rcMissing(),n=m.t.length+m.a.length;return `<p>${n?`${n} tâche${n>1?'s':''} (historique compris) n’ont pas de catégorie et faussent les statistiques.`:'Toutes tes tâches ont une catégorie.'}</p><div class="row">${n?'<button data-act="recatlist">Les classer</button>':''}${recatHasCopy()?'<button class="ghost" data-act="recatundo">Annuler le classement automatique</button>':''}</div>`})()}</section>
 <section><h2>Importer depuis Sunsama</h2><p>Dans Sunsama : Settings → Account Management → export. Les tâches terminées de plus de 30 jours vont dans l’historique (utilisé par le Génie pour estimer tes durées) ; les rituels Sunsama ne sont pas importés. Tu peux réimporter sans créer de doublons.</p><input type="file" accept=".csv,text/csv" data-sunsama aria-label="Fichier d’export Sunsama">${S.archive&&S.archive.length?`<p style="margin-top:8px">Historique : ${S.archive.length} tâches archivées.</p>`:''}</section>
 <section><h2>Sauvegarde</h2><p>Export et import au format JSON.</p><div class="row"><button data-act="export">Exporter</button><label class="sm" style="flex-direction:row"><input type="file" accept="application/json" data-import style="max-width:260px"></label></div></section>
 <section><h2>Raccourcis clavier</h2><div class="keys"><kbd>N</kbd><span>Un jour ⇄ plusieurs jours (tablette et plus)</span><kbd>P</kbd><span>Planifier la journée</span><kbd>S</kbd><span>Clôturer la journée</span><kbd>F</kbd><span>Focus</span><kbd>T</kbd> <span>Aujourd’hui</span><kbd>C</kbd><span>Inverser liste et grand agenda</span><kbd>D</kbd><span>Braindump</span><kbd>W</kbd><span>Semaine</span><kbd>B</kbd><span>Plus tard</span><kbd>O</kbd><span>Semaine et projets</span><kbd>Espace</kbd><span>Focus : pause / reprise</span><kbd>← →</kbd><span>Jour / semaine précédent·e, suivant·e</span><kbd>Échap</kbd><span>Fermer</span></div></section>
 </div></details>
 <p class="mute about" style="font-size:13px;margin:14px 2px 0"><a href="about.html" target="_blank" rel="noopener">À propos de Diem et de tes données</a> · projet personnel, sans serveur ni publicité.</p>
 </div>`;
}

/* ---------- panneau latéral : agenda ---------- */
// zoom de l'agenda (boutons − + ou ⌘/Ctrl + molette, pincer sur trackpad)
const ZOOMS=[36,50,64,76,96,120,150];
let PX=ZOOMS.includes(+lsGet('diem.zoom'))?+lsGet('diem.zoom'):76;
const calScroller=()=>document.querySelector('.bigcal')||(typeof sideTab!=='undefined'&&sideTab==='cal'?document.getElementById('sidebody'):null);
function calZoom(dir,clientY){
 const i=ZOOMS.indexOf(PX),j=Math.max(0,Math.min(ZOOMS.length-1,i+dir));if(j===i)return;
 const sc=calScroller(),tl=sc&&(sc.querySelector(`.tlin[data-day="${cur}"]`)||sc.querySelector('.tlin')),r=ZOOMS[j]/PX;
 const o=tl?tl.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop:0,vy=sc?(clientY!=null?clientY-sc.getBoundingClientRect().top:sc.clientHeight/2):0,top=sc?sc.scrollTop:0;
 PX=ZOOMS[j];lsSet('diem.zoom',String(PX));sideQuiet=Date.now();render();
 const s2=calScroller();if(s2){const t2=s2.querySelector(`.tlin[data-day="${cur}"]`)||s2.querySelector('.tlin'),o2=t2?t2.getBoundingClientRect().top-s2.getBoundingClientRect().top+s2.scrollTop:0;s2.scrollTop=Math.max(0,o2+(top+vy-o)*r-vy)}
}
const zoomBtns=()=>`<span class="zoom" role="group" aria-label="Zoom de l’agenda"><button class="sm ghost" data-act="zoom" data-z="-1" aria-label="Dézoomer" title="Dézoomer (⌘ molette)"${PX===ZOOMS[0]?' disabled':''}>−</button><button class="sm ghost" data-act="zoom" data-z="1" aria-label="Zoomer" title="Zoomer (⌘ molette)"${PX===ZOOMS[ZOOMS.length-1]?' disabled':''}>+</button></span>`;
// l'agenda va jusqu'à minuit : la fin de journée réglée ne sert qu'au placement automatique
function calGeom(){const st=0,en=24;return{st,en,H:(en-st)*PX}}
function calCol(d){
 const s=S.settings,{st,en,H}=calGeom();
 const timed=timedEvents(d),blocks=S.tasks.filter(t=>t.block&&ymd(new Date(t.block.start))===d);
 const base=+parseYmd(d),ads=(typeof jobSegs==='function'?jobSegs(d,true):[]).filter(x=>x.allday);
 const dB=+parseYmd(d),dE=dB+864e5,reals=S.tasks.filter(t=>(t.sess&&t.sess.length)||(t.done&&t.actual>=60)||(S.running&&S.running.taskId===t.id)).flatMap(t=>realSegs(t).filter(([a,b])=>a<dE&&b>dB).map(([a,b,sb])=>({k:'r',s:new Date(Math.max(a,dB)),e:new Date(Math.min(b,dE)),t,sub:sb})));
 const items=[...ads.map(x=>({k:'ad',s:new Date(base+x.s*3600e3),e:new Date(base+x.e*3600e3),x})),...timed.map(e=>({k:'ev',s:new Date(e.start.dateTime),e:new Date(e.end.dateTime),e0:e})),...blocks.map(t=>({k:'b',s:new Date(t.block.start),e:new Date(t.block.end),t})),...reals].sort((a,b)=>a.s-b.s||b.e-a.e);
 // une tuile ne descend jamais sous 16 px : pour ranger les colonnes, sa fin est celle qu'elle occupe vraiment à l'écran (sinon deux rendez-vous collés se chevauchent)
 items.forEach(it=>{it.ee=new Date(Math.max(+it.e,+it.s+16/PX*3600e3))});
 let cl=[],cend=0;const out=[];
 const flush=()=>{const cols=[];cl.forEach(it=>{let c=cols.findIndex(e=>e<=it.s);if(c<0){c=cols.length;cols.push(0)}cols[c]=it.ee;it.col=c});
  // un bloc s'élargit vers la droite tant qu'aucun bloc ne le chevauche dans les colonnes suivantes (comme Google Agenda et Sunsama)
  cl.forEach(it=>{it.n=cols.length;let sp=1;while(it.col+sp<cols.length&&!cl.some(o=>o!==it&&o.col===it.col+sp&&o.s<it.ee&&o.ee>it.s))sp++;it.sp=sp});out.push(...cl);cl=[]};
 items.forEach(it=>{if(cl.length&&it.s>=cend)flush();cl.push(it);cend=Math.max(cend,+it.ee)});flush();
 const y=dt=>((dt.getHours()-st)*60+dt.getMinutes()+(ymd(dt)!==d?(dt>parseYmd(d)?1440:-1440):0))/60*PX;
 const hrs=[...Array(en-st+1)].map((_,i)=>`<div class="hr" style="top:${i*PX}px"><span>${pad(st+i)}:00</span></div>`).join('');
 const blocksHtml=out.map(it=>{
  const g=it.k==='ad'?0:1,top=Math.max(0,y(it.s))+g,h=Math.max(16,Math.min(H,y(it.e))-top-g),w=100/it.n,l=it.col*w;
  const pos=`top:${top}px;height:${h}px;left:calc(${l}% + 2px);width:calc(${w*(it.sp||1)}% - 4px)`,sh=h<40?(h<24?' short tiny':' short'):'';
  if(it.k==='ad'){const x=it.x;return `<div class="ev allday${sh}${x.free?' free':''}" style="${pos};${x.col?'--adc:'+esc(x.col):''}" title="Journée entière dans ton agenda : glisse-la, ou tire le haut ou le bas pour ajuster ce jour-là ; « Libérer » pour y placer des tâches (double-clic pour revenir à ${hShort(S.settings.allDayStart??8)}–${hShort(S.settings.allDayEnd??18)})" data-adday="${d}"><i class="adrz top" data-adrz="s" data-day="${d}" aria-label="Ajuster le début"></i><button class="adfree" data-act="adfree" data-day="${d}" title="${x.free?'Repasser en occupé':'Libérer : les tâches du jour peuvent s’y placer'}">${x.free?'Occupé':'Libérer'}</button><b>${esc(x.t)}</b><small>journée entière · ${hShort(x.s)}–${hShort(x.e)}${x.free?' · disponible':x.custom?' · ajusté':''}</small><i class="adrz bot" data-adrz="e" data-day="${d}" aria-label="Ajuster la fin"></i></div>`}
  if(it.k==='ev'){const e=it.e0,f=evFree(e);return `<div class="ev${sh}${f?' free':''}${e._ua?' ua':''}" style="${pos};${e._col?'border-left-color:'+esc(e._col):''}" data-act="evtoggle" data-k="${esc(evKey(e))}"${e._ua?` data-uak="${esc(evKey(e))}"`:''} title="${f?'Tu peux travailler pendant ce rendez-vous':'Occupé'} — clique pour changer">${/^https:/.test(e.htmlLink||'')?`<a href="${esc(e.htmlLink)}" target="_blank" rel="noopener" aria-label="Ouvrir dans Google Agenda">↗</a>`:''}${e._ua||!e.id?'':`<button class="ev2t" data-act="ev2task" data-eid="${esc(e.id)}" title="Ajouter ce rendez-vous comme tâche" aria-label="Ajouter comme tâche">${ico('plus')}</button>`}<b>${esc(e.summary||'(sans titre)')}</b><small>${hm(it.s)}${sh?'':'–'+hm(it.e)}${f?' · dispo':''}</small>${e._ua?`<i class="adrz top" data-uarz="s" data-k="${esc(evKey(e))}" aria-label="Ajuster le début"></i><i class="adrz bot" data-uarz="e" data-k="${esc(evKey(e))}" aria-label="Ajuster la fin"></i>`:''}</div>`}
  if(it.k==='r'){const t=it.t,sb=it.sub&&(t.subtasks||[]).find(x=>x.id===it.sub),ttl=sb?t.title+' › '+sb.t:t.title,c=ch(t.channel),m=Math.round((it.e-it.s)/60000),live=S.running&&S.running.taskId===t.id&&+it.e>=Date.now()-1000;return `<div class="rblk${sh}${live?' live':''}" style="${pos};--c:${esc(c?c.color:'var(--acc)')}" data-act="open" data-id="${t.id}" title="Temps réel : ${esc(ttl)} · ${hm(it.s)}–${live?'en cours':hm(it.e)} (${fmtMin(m)})"><b>${ico('clock')}${esc(ttl)}</b><small>Réel · ${hm(it.s)}${sh?'':'–'+(live?'en cours':hm(it.e))} · ${fmtMin(m)}</small></div>`}
  const t=it.t,c=ch(t.channel),act=S.running&&S.running.taskId===t.id;return `<div class="blk${t.done?' done':''}${act?' active':''}${sh}" style="${pos};--c:${esc(c?c.color:'var(--acc)')}" data-drag="blk|${t.id}" data-act="open" data-id="${t.id}"><button class="bchk" data-act="toggle" data-id="${t.id}" aria-label="${t.done?'Rouvrir':'Terminer'}">${t.done?'✓':''}</button><b>${t.pinned?`<span class="pinmk">${ico('pin')}</span> `:''}${esc(t.title)}</b><small>${hm(it.s)}${sh?'':'–'+hm(it.e)}</small><i class="rz" data-rz="${t.id}" title="Étirer pour changer la durée"></i></div>`;
 }).join('');
 const brkHtml=(flowOn()&&d>=today()?(flowBreaks[d]||[]):[]).map(([a,b])=>{const t0=y(new Date(a)),hh=Math.max(8,y(new Date(b))-t0);return `<div class="brk" style="top:${t0}px;height:${hh}px" title="Pause de ${Math.round((b-a)/60000)} min">${hh>=14?'Pause':''}</div>`}).join('');
 const nowTop=d===ymd(new Date())?y(new Date()):-1;
 return `<div class="tlin" data-drop="cal" data-day="${d}" style="height:${H}px">${hrs}
 <div class="work" style="top:${(dayHours(d).s-st)*PX}px;height:${Math.max(0,(dayHours(d).e-dayHours(d).s)*PX)}px"></div>
 ${brkHtml}${blocksHtml}${nowTop>=0&&nowTop<=H?`<div class="now" data-live="now" style="top:${nowTop}px"></div>`:''}<div class="ghostblk hidden"></div></div>`;
}
const alldayHtml=d=>{const a=(gEvents[d]||[]).filter(e=>e.start.date);return a.length?`<div class="allday">${a.map(e=>`<a href="${/^https:/.test(e.htmlLink||'')?esc(e.htmlLink):'#'}" target="_blank" rel="noopener">${esc(e.summary||'(sans titre)')}</a>`).join('')}</div>`:''};
function gStateHtml(d){return gTok()?(gErr?`<div class="pill">${esc(gErr)} — reconnecte Google et coche toutes les cases<button class="sm pri" data-act="gin">Reconnecter</button></div>`:(gScope()&&!/calendar/.test(gScope())?`<div class="pill">Google connecté sans l’accès Agenda<button class="sm pri" data-act="gin">Reconnecter</button></div>`:'')):gWas()?`<div class="pill">Session Google expirée<button class="sm pri" data-act="gin">Reconnecter</button></div>`:`<div class="pill">Connecte Google Agenda pour voir tes rendez-vous<button class="sm" data-act="gin">Connecter</button></div>`}
// agenda du volet : un défilement sans fin, jour après jour (3 jours chargés, puis 3 de plus en arrivant en bas)
// la veille est chargée au-dessus : on peut remonter ; défiler l'agenda change la journée affichée à gauche
let sideDays=4,sideDaysFor='',sideStart='',sideShift=0,sideQuiet=0;
function viewCal(){
 if(sideDaysFor!==cur){sideDaysFor=cur;sideStart=addDays(cur,-1);sideDays=4}
 const ds=Array.from({length:sideDays},(_,i)=>addDays(sideStart,i));
 return ds.map((d,i)=>`<section class="calday" data-cd="${d}"><div class="calhead"><span>${cap1(fmtDay(d,{weekday:'long',day:'numeric',month:'short'}))}${d===today()?' <small class="mute">· auj.</small>':''}</span><span class="sp"></span>${zoomBtns()}</div>
 ${d===cur?gStateHtml(d):''}${alldayHtml(d)}
 <div class="tl">${calCol(d)}</div></section>`).join('')+`
 <div class="calmore" aria-hidden="true">…</div>
 <div class="sinfo" style="padding-top:0"><span>${flowOn()?'Agenda vivant : les tâches suivent l’ordre de la liste. Glisse une tâche ici pour fixer son heure.':'Glisse une tâche sur l’agenda pour lui réserver un créneau.'}</span>${flowOn()?'':'<button class="sm" data-act="autobox">Placer les tâches</button>'}</div>`;
}
/* ---------- grand agenda (vue inversée) ---------- */
let scrolledBig=false,layout=lsGet('diem.layout')||'tasks',calSpan=+(lsGet('diem.span')||3);
const bigDays=()=>{const n=innerWidth<=760?1:calSpan;const s0=n===7?monday(cur):cur;return [...Array(n)].map((_,i)=>addDays(s0,i))};
function viewBigCal(){
 const days=bigDays(),{st,en,H}=calGeom();
 const axis=[...Array(en-st+1)].map((_,i)=>`<div class="hr" style="top:${i*PX}px"><span>${pad(st+i)}:00</span></div>`).join('');
 return `${pageHead({t:days.length===1?cap1(fmtDay(days[0],{weekday:'long',day:'numeric',month:'long'})):cap1(fmtDay(days[0],{day:'numeric',month:'short'}))+' – '+fmtDay(days[days.length-1],{day:'numeric',month:'short'}),nav:{prev:days.length===7?'prevw':'prev',next:days.length===7?'nextw':'next',label:['Précédent','Suivant'],txt:'<span class="dtxt">Grand agenda · tes tâches sont à droite</span>',back:days.includes(today())?'':'Aujourd’hui'},acts:`${zoomBtns()}<div class="seg">${[1,3,7].map(n=>`<button class="sm${calSpan===n?' on':''}" data-act="span" data-n="${n}">${n===1?'Jour':n===3?'3 jours':'Semaine'}</button>`).join('')}</div>${layoutBtn()}`})}
 ${gStateHtml(cur)}
 <div class="bigcal" style="--n:${days.length}">
  <div class="bchead"><div></div>${days.map(d=>`<div class="bcday${d===today()?' today':''}" data-act="openday" data-day="${d}"><b>${cap1(fmtDay(d,{weekday:'short',day:'numeric'}))}</b><small>${fmtMin(loadInfo(d).task)} de tâches</small>${alldayHtml(d)}</div>`).join('')}</div>
  <div class="bcbody"><div class="axis" style="height:${H}px">${axis}</div>${days.map(d=>`<div class="bccol">${calCol(d)}</div>`).join('')}</div>
 </div>`;
}
function viewSideTasks(){
 const d=cur,ts=dayTasks(d);
 return `<div class="calhead"><span>Tâches · ${cap1(fmtDay(d,{weekday:'long',day:'numeric'}))}</span><span class="sp"></span><button class="sm ghost" data-act="plan">Planifier</button></div>
 <div style="padding:10px 12px">${loadBar(d)}${addForm(d,'Ajouter une tâche…','add-side')}
 <div class="list" data-drop="day:${d}">${ts.length?ts.map(card).join(''):'<div class="empty">Rien de prévu ce jour-là.</div>'}</div>
 <div class="rsec">Plus tard</div><div class="list" data-drop="backlog">${S.tasks.filter(t=>!t.day&&!t.done).slice(0,30).map(card).join('')||'<p class="mute">Vide</p>'}</div></div>`;
}

/* ---------- panneau latéral : To Do ---------- */
function viewTodo(){
 if(!S.settings.msClientId)return `<div class="sinfo"><b>Microsoft To Do n’est pas encore configuré.</b><span>Crée une application dans Azure (5 minutes, voir le README), puis colle son identifiant dans Réglages.</span><button data-act="goset">Ouvrir les réglages</button></div>`;
 if(!msOn())return `<div class="sinfo"><b>Connecte ton compte Microsoft</b><span>Tes listes To Do apparaîtront ici. Glisse une tâche vers ta journée ou ton agenda.</span><button class="pri" data-act="min">Connecter Microsoft</button></div>`;
 if(!todo.lists){loadTodoLists();return '<div class="sinfo">Chargement des listes…</div>'}
 if(!todo.lists.length)return '<div class="sinfo">Aucune liste trouvée.<button class="sm" data-act="todoreload">Réessayer</button></div>';
 const l=todo.listId,items=todo.tasks[l];
 if(!items)loadTodoTasks(l);
 return `<div class="todo-top"><select data-todolist aria-label="Liste To Do">${todo.lists.map(x=>`<option value="${esc(x.id)}" ${x.id===l?'selected':''}>${esc(x.displayName)}</option>`).join('')}</select><button class="sm ghost" data-act="todoreload">Actualiser</button></div>
 ${!items?'<div class="sinfo">Chargement…</div>':!items.length?'<div class="sinfo">Cette liste est vide.</div>':items.map(x=>{const imp=S.tasks.find(t=>t.src&&t.src.taskId===x.id);const due=x.dueDateTime&&x.dueDateTime.dateTime?`<small>${fmtDay(x.dueDateTime.dateTime.slice(0,10),{day:'numeric',month:'short'})}</small>`:'';
  return `<div class="todo-item${imp?' imp':''}" data-drag="todo|${esc(l)}|${esc(x.id)}">${x.importance==='high'?'<i class="hi" title="Important">!</i>':''}<span>${esc(x.title)}</span>${due}<button class="sm${imp?' ghost':''}" data-act="todoadd" data-l="${esc(l)}" data-t="${esc(x.id)}">${imp&&imp.day?(imp.day===cur?'Prévue':esc(fmtDay(imp.day,{day:'numeric',month:'short'}))):'+ Jour'}</button></div>`}).join('')}
 <div class="sinfo"><span>Les tâches ajoutées sont cochées dans To Do quand tu les termines ici.</span></div>`;
}

/* ---------- vue Projets ---------- */
// Projets : les tâches planifiées en haut, dans l'ordre de leur date ; puis le backlog du projet, dans son ordre
// 12/12 (choix de Jonathan) : ordre libre dans un projet, la date se lit sur la tuile (pastille) ; une tâche déposée tout en haut reste tout en haut
const projShown=ts=>[...ts].sort(projCmp);
// une seule fois : les projets gardent l'ordre qu'ils avaient à l'écran (planifiées par date d'abord), puis l'ordre devient libre
function projFreeMigrate(){if(S.settings.projFree)return false;
 for(const p of (S.projects||[])){const ts=S.tasks.filter(t=>t.proj===p.id&&!t.done),old=ts.filter(t=>t.day).sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:projCmp(a,b)).concat(ts.filter(t=>!t.day).sort(projCmp));old.forEach((t,i)=>{t.po=i})}
 S.settings.projFree=1;return true}
function viewProjects(){
 const ps=(S.projects||[]),act=ps.filter(p=>!p.done).sort((a,b)=>(a.order!=null||b.order!=null)?((a.order??1e9)-(b.order??1e9)):((a.end||'9')<(b.end||'9')?-1:1)),fin=ps.filter(p=>p.done);
 const one=p=>{const ts=S.tasks.filter(t=>t.proj===p.id),open=projTasks(p.id),g=projProgress(p.id),pc=g.n?Math.round(g.done/g.n*100):0,late=p.end&&!p.done&&p.end<today(),left=p.end?Math.round((new Date(p.end)-new Date(today()))/864e5):null;
  const fo=!!p.fold;
  return `<section class="proj${late?' late':''}${fo?' folded':''}${p.cx&&!p.done?' cxnew':''}" data-sid="${esc(p.id)}" id="proj-${esc(p.id)}" style="--pc:${esc(projColor(p))}"${fo&&!p.done?` data-drop="proj:${esc(p.id)}"`:''}><div class="projhead">${p.done?'':SGRIP}<button class="projfold${fo?'':' on'}" data-act="projfold" data-id="${esc(p.id)}" aria-expanded="${!fo}" aria-label="${fo?'Déplier':'Replier'} le projet" title="${fo?'Déplier':'Replier'} le projet${fo&&open.length?' ('+open.length+' tâche'+(open.length>1?'s':'')+' à faire)':''}"><i>▸</i></button><input class="projname" data-pn="${esc(p.id)}" value="${esc(p.name)}" aria-label="Nom du projet">${p.cx&&!p.done?cxChip('proj',p.id):''}
  <label class="projend">Fin<input type="date" data-pe="${esc(p.id)}" value="${esc(p.end||'')}" aria-label="Date de fin"></label>
  <label class="projdone"><input type="checkbox" data-pd="${esc(p.id)}" ${p.done?'checked':''}>Terminé</label>${p.done?'':genieBtn('project',p.id,'Plan d’attaque',1)}<button class="sm ghost projdel" data-act="projdel" data-id="${esc(p.id)}" aria-label="Supprimer le projet" title="Supprimer le projet">${ico('trash')}</button></div>
  <div class="projbar" title="${g.done}/${g.n} tâches faites"><i style="width:${pc}%"></i></div>
  <div class="projmeta"><span>${g.n?`${g.done}/${g.n} tâches faites`:'Aucune tâche pour l’instant'}</span>${left!==null&&!p.done?`<span class="${late?'warn':left<=7?'soon':''}">${late?'en retard de '+(-left)+' j':left===0?'se termine aujourd’hui':'encore '+left+' j'}</span>`:''}<code>+${esc(projKey(p))}</code>${(()=>{const c=p.channel&&ch(p.channel);return c?`<span class="chip pc" style="--c:${esc(c.color)}" data-act="projcat" data-id="${esc(p.id)}" title="Catégorie du projet (ses tâches peuvent en avoir une autre)">${esc(nodeLabel(c.id))}</span>`:`<span class="chip pc nocat" data-act="projcat" data-id="${esc(p.id)}">+ catégorie</span>`})()}</div>
  ${p.done||fo?'':`<form class="add" data-form="add" data-day="" data-proj="${esc(p.id)}"><input name="t" data-keep="pj-${esc(p.id)}" placeholder="Ajouter une tâche à ce projet…" autocomplete="off" aria-label="Nouvelle tâche du projet"></form>`}${p.done||fo?'':sugRow('ptask',p.id)}
  ${open.length&&!fo?`<div class="list plist" data-drop="proj:${esc(p.id)}">${projShown(open).map(t=>`<div class="pti" data-pt="${t.id}">${t.day?schedCard(t,t.day===today()?card(t):card(t).replace('<div class="ctime">',`<div class="ctime"><button class="sm ghost" data-act="totoday" data-id="${t.id}">Aujourd’hui</button>`)):card(t).replace('<div class="ctime">',`<div class="ctime"><button class="sm ghost" data-act="totoday" data-id="${t.id}">Aujourd’hui</button>`)}</div>`).join('')}</div>`:''}</section>`};
 return `${pageHead({t:'Projets',sub:'Les projets ont une date de fin (tape <code>+nom</code> en créant une tâche pour l’y rattacher). Plan d’attaque (la lampe) : le Génie découpe le projet en tâches datées.',acts:`${act.length>1?(()=>{const all=act.every(p=>p.fold);return `<button class="ghost" data-act="projfoldall" data-v="${all?'':'1'}">${all?'Tout déplier':'Tout replier'}</button>`})():''}<button class="pri" data-act="projadd">Nouveau projet</button>`})}
 ${sugRow('project')}
 <h2 class="prsec">Projets</h2>
 ${act.length?`<div data-sort="proj">${act.map(one).join('')}</div>`:'<div class="empty">Aucun projet en cours. Crée-en un : un spectacle, un déménagement, une formation…</div>'}
 ${fin.length?`<details class="projfin"><summary>Terminés (${fin.length})</summary>${fin.map(one).join('')}</details>`:''}
 `;
}

/* ---------- Maintenant / Ensuite ---------- */
// la tâche « maintenant » n'a plus sa propre carte (doublon) : sa tuile dans la liste est marquée, et se coche comme les autres
let nowCur=null;
function nowPick(d){const ts=dayTasks(d).filter(t=>!t.done);if(!ts.length)return null;const now=Date.now(),r=runningTask(),inWin=t=>t.block&&+new Date(t.block.start)<=now&&+new Date(t.block.end)>now;return (r&&r.day===d?r:ts.find(inWin)||ts[0]).id}
function nowNext(d){nowCur=nowPick(d);return ''}
function nowNextOld(d){
 const ts=dayTasks(d).filter(t=>!t.done);if(!ts.length)return '';const now=Date.now(),r=runningTask();
 const inWin=t=>t.block&&+new Date(t.block.start)<=now&&+new Date(t.block.end)>now;
 const cur=r&&r.day===d?r:ts.find(inWin)||ts[0],nx=ts.filter(t=>t!==cur).sort((a,b)=>(a.block?+new Date(a.block.start):9e15)-(b.block?+new Date(b.block.start):9e15))[0];
 const run=r===cur,end=cur.block?hm(new Date(cur.block.end)):null;
 return `<div class="nownext"><div class="nowc${run?' run':''}"><small>${run?'En cours':'Maintenant'}</small><button class="nowt" data-act="open" data-id="${cur.id}">${esc(cur.title)}</button><span class="mute">${end?'jusqu’à '+end:cur.est?fmtMin(cur.est):''}</span><button class="nowplay" data-act="${run?'timer':'play'}" data-id="${cur.id}" aria-label="${run?'Pause':'Lancer le focus'}" title="${run?'Pause':'Lancer le focus'}">${ico(run?'pause':'play')}</button></div></div>`}

/* ---------- fenêtre d'ajout d'une tâche ---------- */
let ad=null;
function openAdd(day){ad={day:day===undefined?cur:day,est:0,channel:null,prio:'',where:'',title:''};renderAdd(true)}
function addSheetHtml(){
 const pos=S.settings.addPos||'bottom',P=ADDPOS.find(x=>x[0]===pos),q=parseQuick(ad.title||''),dd=q.day!==undefined?q.day:ad.day;
 const days=[[today(),'Aujourd’hui'],[addDays(today(),1),'Demain'],...[2,3,4,5,6].map(k=>[addDays(today(),k),cap1(fmtDay(addDays(today(),k),{weekday:'long',day:'numeric'}))]),['','Plus tard']];
 if(dd&&!days.some(x=>x[0]===dd))days.splice(2,0,[dd,cap1(fmtDay(dd,{weekday:'long',day:'numeric',month:'short'}))]);
 const est=ad.est||q.est||0,cat=ad.channel||q.channel;
 const lines=(ad.title||'').split('\n').map(x=>x.trim()).filter(Boolean),multi=lines.length>1;
 return `<div class="rit addsheet"><h2>${multi?lines.length+' tâches':'Ajouter'}</h2>
 <textarea class="adt" data-adtitle rows="${Math.min(8,Math.max(1,lines.length||1))}" placeholder="Dis-moi ce que tu veux faire…" autocomplete="off" aria-label="Ajouter : une tâche ou plusieurs (une par ligne), ou une demande au Génie">${esc(ad.title)}</textarea>
 <div class="qprev">${multi?`<span>${lines.length} tâches, une par ligne</span>`:quickPreview(ad.title)}</div>
 ${multi?'':adMatches(ad.title)}
 ${(ad.title||'').trim()?'':addSugHtml(ad.day)}
 <div class="adrow">
  <button class="adbtn" data-act="addposcycle" title="Où placer la tâche : clique pour changer">${ico(P[2])}<span>${({top:'En haut',bottom:'En bas',auto:'Génie'})[pos]}</span></button>
  <label class="adbtn">${ico('clock')}<select data-adest aria-label="Durée"><option value="0">Durée</option>${durOpts(est).map(m=>`<option value="${m}" ${m===est?'selected':''}>${fmtMin(m)}</option>`).join('')}</select></label>
  <button class="adbtn" data-act="adcat" title="Catégorie">${ico('tag')}<span>${cat&&node(cat)?esc(nodeLabel(cat)):'Catégorie'}</span></button>
  <label class="adbtn">${ico('cal')}<select data-adday aria-label="Jour">${days.map(([v,l])=>`<option value="${v}" ${(v||null)===(dd||null)?'selected':''}>${l}</option>`).join('')}</select></label>
 </div>
 <div class="adrow">
  <span class="prow" role="radiogroup" aria-label="Priorité">${[['high','Haute'],['','Normale'],['low','Basse']].map(([v,l])=>`<button type="button" class="pbtn${(ad.prio||q.prio||'')===v?' on':''}" data-act="adprio" data-v="${v}" aria-label="Priorité ${l.toLowerCase()}" title="Priorité ${l.toLowerCase()}">${flagSvg(v)}</button>`).join('')}</span>
  <span class="prow" role="radiogroup" aria-label="Lieu">${WHERES.map(([v,l])=>`<button type="button" class="pbtn${(ad.where||q.where||'')===v?' on':''}" data-act="adwhere" data-v="${v}" aria-label="${v?l:'Auto'}" title="${v?l:'Lieu : selon la catégorie'}">${ico({'':'auto',any:'laptop',home:'home',out:'walk'}[v])}</button>`).join('')}</span>
 </div>
 <div class="mfoot"><small class="mute">Entrée : ajouter · Maj + Entrée : ajouter et continuer</small><span class="sp"></span>${SR?`<button class="ghost" data-act="addictate" aria-label="Dicter">${rec?'■':ico('mic')}<span class="lg"> ${rec?'Arrêter':'Dicter'}</span></button>`:''}<button class="genie" data-act="adgenie" title="Le Génie transforme ton texte en plan (tâches, projet, routines) · G">${LAMP_SVG}<span>Génie</span></button><button class="pri" data-act="adok">Ajouter</button></div></div>`}
// pendant la frappe : ce qui existe déjà (pour éviter les doublons) et les écrans du même nom
const AD_VIEWS=[['today','Aujourd’hui'],['habits','Habitudes'],['projects','Projets'],['backlog','Plus tard'],['stats','Statistiques'],['tree','Arbre'],['settings','Réglages']];
function adMatches(txt){const q=norm(parseQuick(txt||'').title||'').trim();if(q.length<3)return '';
 const W=q.split(/\s+/).filter(w=>w.length>2);const hits=S.tasks.filter(t=>!t.done&&W.length&&W.every(w=>norm(t.title).includes(w))).slice(0,4);
 const vs=AD_VIEWS.filter(([,l])=>norm(l).startsWith(q)).slice(0,2);
 const arc=hits.length?[]:(S.archive||[]).filter(x=>W.length&&W.every(w=>norm(x.t).includes(w))).sort((a,b)=>(b.d||'')>(a.d||'')?1:-1).slice(0,2);
 if(!hits.length&&!vs.length&&!arc.length)return '';
 return `<div class="admatch">${hits.map(t=>`<button class="sm ghost" data-act="open" data-id="${t.id}">Existe déjà : ${esc(t.title)}<small> · ${t.day?(t.day===today()?'aujourd’hui':fmtDay(t.day,{weekday:'short',day:'numeric'})):'plus tard'}</small></button>`).join('')}${arc.map(x=>`<span class="sm admh">Déjà fait : ${esc(x.t)}<small> · ${x.d?fmtDay(x.d,{day:'numeric',month:'short'}):''}${x.a?' · '+fmtMin(Math.round(x.a/60)):''}</small></span>`).join('')}${vs.map(([v,l])=>`<button class="sm ghost" data-act="adgo" data-v="${v}">Aller à ${l} →</button>`).join('')}</div>`}
function renderAdd(first){if(!ad)return;const i=document.querySelector('[data-adtitle]'),pos=i?i.selectionStart:null;showModal(addSheetHtml());const n=document.querySelector('[data-adtitle]');if(n){n.focus();if(pos!==null&&!first)n.setSelectionRange(pos,pos)}}
function addSubmit(chain){if(!ad)return;const t0=(document.querySelector('[data-adtitle]')||{}).value||'';if(!t0.trim()){toast('Écris d’abord quelque chose');return}
 const ls=t0.split('\n').map(x=>x.trim()).filter(Boolean);
 if(ls.length>1){let n=0;ls.forEach(l=>{if(addTask(l.replace(/^[-•*]\s*/,''),ad.day))n++});toast(n+' tâches ajoutées · ⌘/Ctrl Z pour annuler');if(!chain){closeModal();return}ad=Object.assign(ad,{title:''});renderAdd(true);return}
 const t=addTask(t0,ad.day);if(!t)return;if(!t.title||t.subOf){if(!t.subOf)toast((t.freq?'Habitude':'Projet')+' « '+t.name+' » créé');if(!chain)closeModal();else{ad=Object.assign(ad,{title:''});renderAdd(true)}return}
 if(ad.est)setEst(t,ad.est);if(ad.channel)catManual(t,ad.channel);if(ad.prio!=='')t.prio=ad.prio;if(ad.where)t.where=ad.where;
 if(ad.prio||ad.where||ad.channel)placeNew(t);save();render();toast('Ajoutée : '+t.title);
 if(!chain){closeModal();return}
 ad=Object.assign(ad,{title:'',est:0,channel:null,prio:'',where:''});renderAdd(true)}

// surprise : la journée accomplie, un soleil qui se couche doucement derrière l'horizon
function doneSky(n,tm){const late=new Date().getHours()>=18;return `<div class="donesky" role="status"><svg viewBox="0 0 320 90" aria-hidden="true"><defs><linearGradient id="dsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--dsa)"/><stop offset="1" stop-color="var(--dsb)"/></linearGradient><clipPath id="dsc"><rect width="320" height="70"/></clipPath></defs><rect width="320" height="90" rx="14" fill="url(#dsg)"/><g clip-path="url(#dsc)"><circle class="dssun" cx="160" cy="58" r="22"/></g><line x1="20" y1="70" x2="300" y2="70" class="dsline"/><path d="M40 78h70M150 78h40M220 78h55" class="dsline dsw"/></svg><div><b>Journée accomplie.</b><span>${n} tâche${n>1?'s':''} faite${n>1?'s':''} · ${tm} suivies. ${late?'Repose-toi, demain s’organisera tout seul.':'Le reste du jour t’appartient.'}</span></div></div>`}

// téléphone : « Plus » ouvre un menu (la barre du bas garde 5 onglets lisibles)
function moreMenu(){
 const it=(act,attr,icon,label)=>`<button class="hasic" ${act} ${attr||''}>${ico(icon)}<span>${label}</span></button>`;
 showModal(`<div class="rit"><h2>Plus</h2><div class="menu">
  ${it('data-act="moreside"','','cal','To Do et Agenda')}
  ${it('data-act="morego"','data-v="rit-plan"','sunrise','Planifier ma journée')}
  ${it('data-act="morego"','data-v="rit-shutdown"','moon','Clôturer la journée')}
  ${it('data-act="morego"','data-v="rit-week"','cal','Ma semaine (planifier ou revoir)')}
  ${it('data-act="morego"','data-v="habits"','hb-spark','Habitudes')}
  ${it('data-act="morego"','data-v="projects"','folder','Projets')}
  ${it('data-act="morego"','data-v="backlog"','list','Plus tard')}
  ${it('data-act="morego"','data-v="stats"','target','Statistiques')}
  ${it('data-act="morego"','data-v="tree"','tree','Arbre')}
  ${it('data-act="morego"','data-v="settings"','gear','Réglages')}
  ${it('data-act="palopen"','','search','Ajouter ou chercher')}
  ${it('data-act="remopen"','','chat','Remarques')}
  ${it('data-act="hardrefresh"','','refresh','Actualiser')}
 </div></div>`)}

/* ---------- suggestions sous « Ajouter une tâche » (v3.0) : calculées sur l'appareil, sans le Génie ni aucun token ---------- */
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function daySugs(d){
 const info=S.days[d]||{},no=new Set(info.sugNo||[]),have=new Set(S.tasks.filter(t=>t.day===d).map(t=>norm(t.title).trim())),out=[],seen=new Set();
 const push=(k,title,why,est,channel,id)=>{const n=norm(title).trim();if(!n||have.has(n)||no.has(k)||seen.has(n))return;seen.add(n);out.push({k,title,why,est:est||0,channel:channel||null,id:id||null})};
 // 1. échéance proche dans « Plus tard »
 S.tasks.filter(t=>!t.day&&!t.done&&t.due&&t.due<=addDays(d,2)).sort((a,b)=>a.due<b.due?-1:1).forEach(t=>push('b-'+t.id,t.title,t.due<=d?'échéance aujourd’hui':'échéance '+fmtDay(t.due,{weekday:'long'}),t.est,t.channel,t.id));
 // 1b. la suite de chaque projet qui n'a rien de prévu ce jour-là
 (S.projects||[]).filter(p=>!p.done).forEach(p=>{const xs=projTasks(p.id);if(xs.some(t=>t.day===d))return;const t=xs.find(t=>!t.day||t.day>d);if(t)push('p-'+t.id,t.title,'suite de « '+p.name+' »',t.est,t.channel,t.id)});
 // 1c. une routine prévue un peu plus tard (dans les 3 jours) : la faire aujourd'hui
 S.tasks.filter(t=>t.recurId&&!t.done&&t.day>d&&t.day<=addDays(d,3)).sort((a,b)=>a.day<b.day?-1:1).forEach(t=>push('r-'+t.id,t.title,'routine de '+fmtDay(t.day,{weekday:'long'}),t.est,t.channel,t.id));
 // 2. ce que tu fais souvent ce jour de la semaine (8 dernières semaines, au moins 2 fois)
 const wd=parseYmd(d).getDay(),from=addDays(d,-56),cnt={};
 const add=(title,day,est,c)=>{if(!day||day<from||day>=d||parseYmd(day).getDay()!==wd)return;const k=norm(title).trim();if(!k)return;(cnt[k]=cnt[k]||{t:title,n:0,est:0,c:null,days:new Set()});if(!cnt[k].days.has(day)){cnt[k].days.add(day);cnt[k].n++}if(est)cnt[k].est=est;if(c)cnt[k].c=c};
 (S.archive||[]).forEach(a=>add(a.t,a.d,a.a?Math.max(5,Math.round(a.a/300)*5):0,a.c));
 S.tasks.filter(t=>t.done&&!t.recurId&&!t.habitId).forEach(t=>add(t.title,t.day,t.est,t.channel));
 Object.values(cnt).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n).forEach(x=>push('w-'+norm(x.t).trim(),x.t,'souvent le '+JOURS[wd],x.est,x.c));
 // 3. habitude du jour pas encore faite ni placée
 // (les habitudes du jour ont leur propre ligne juste au-dessus : pas de doublon ici)
 // 4. la plus ancienne tâche de « Plus tard », s'il reste de la place
 S.tasks.filter(t=>!t.day&&!t.done&&!t.proj).sort((a,b)=>(a.created||0)-(b.created||0)).slice(0,1).forEach(t=>push('o-'+t.id,t.title,'en attente dans Plus tard',t.est,t.channel,t.id));
 return out.slice(0,4)}
// sous « Ajouter une tâche » : seulement ce qui deviendra une tâche du jour (les idées de routines, habitudes et projets restent dans leurs pages)
function sugHtml(d){const xs=daySugs(d),st='';if(!xs.length)return '';
 return `<div class="sugrow" aria-label="Suggestions"><span class="mute dslbl">Suggestions</span>${st}${xs.map(x=>`<span class="sugchip"><button data-act="sugadd" data-k="${esc(x.k)}" data-d="${d}" title="Ajouter à ${d===today()?'aujourd’hui':fmtDay(d,{weekday:'long'})}">+ ${esc(x.title)}<small>${esc(x.why)}${x.est?' · '+fmtMin(x.est):''}</small></button><button class="sugno" data-act="sugno" data-k="${esc(x.k)}" data-d="${d}" aria-label="Ne plus proposer « ${esc(x.title)} » ce jour-là" title="Pas aujourd’hui">×</button></span>`).join('')}</div>`}

/* ---------- « Maintenant » (v3.9) : la suggestion du Génie selon l'heure, calculée sur l'appareil (aucun token) ----------
   Une seule règle pour tous les chemins (bouton de la journée, barre du téléphone, touche M). On propose jusqu’à 3 tâches ou routines d'aujourd'hui
   qui tient avant le prochain rendez-vous, avec la raison ; « D’autres idées » passe aux suivantes. */
const gnSkip=new Set();
const gnPart=h=>h>=5&&h<12?'matin':h>=12&&h<18?'après-midi':'soir';
const gnHm=ms=>{const x=new Date(ms);return hhmm(x.getHours()+x.getMinutes()/60)};
function gnPick(skip){
 const d=today(),now=Date.now(),H=new Date(now).getHours(),part=gnPart(H),r=runningTask();
 const busy=busyAt(d);dayTasks(d).filter(t=>t.evId&&t.block&&!t.done).forEach(t=>busy.push([+new Date(t.block.start),+new Date(t.block.end)]));
 const cur=busy.find(([a,b])=>a<=now&&now<b),nx=busy.filter(([a])=>a>now).sort((a,b)=>a[0]-b[0])[0];
 const gap=cur?0:nx?Math.floor((nx[0]-now)/60000):Infinity,until=cur?cur[1]:nx?nx[0]:0;
 const info={part,gap,until,t:null,why:'',more:false};
 if(cur)return info;
 const todo=dayTasks(d).filter(t=>!t.done&&!t.evId&&!(r&&r.id===t.id)),pool=todo.length?todo:S.tasks.filter(t=>!t.day&&!t.done&&!t.proj&&!t.recurId&&!t.habitId).sort((a,b)=>(a.created||0)-(b.created||0)).slice(0,5);
 const cands=[];
 pool.forEach((t,i)=>{
  const left=Math.max(5,(t.est||30)-Math.floor((t.actual||0)/60)),rc=recOf(t),pack=!!(rc&&recIsPack(rc));let sc=-i*2,why='';
  if(left>gap)return;                                   // ne tient pas avant le rendez-vous : on n'y pense pas
  const nm=norm(t.title);const tp=/matin|reveil/.test(nm)?'matin':/soir|nuit|coucher/.test(nm)?'soir':/midi|dejeuner/.test(nm)?'après-midi':t.block?gnPart(new Date(t.block.start).getHours()):null;
  if((t.actual||0)>=60){sc+=30;why='à finir : déjà entamée'}
  if(tp){if(tp===part){sc+=25;why=pack?'ta routine du '+tp:'prévue pour le '+tp}else sc-=25}
  if(t.block){const dm=Math.abs(+new Date(t.block.start)-now)/60000;if(dm<=60){sc+=20;if(!why)why='prévue vers '+gnHm(t.block.start)}}
  if(t.due&&t.due<=d){sc+=20;if(!why)why=t.due<d?'en retard':'à rendre aujourd’hui'}
  if(t.prio==='high'){sc+=15;if(!why)why='prioritaire'}
  if(!why)why=!t.day?'en attente dans Plus tard':nx?'tient avant ton rendez-vous':part==='soir'?'pour finir la journée':'la suite de ta liste';
  cands.push({t,sc,why,left})});
 cands.sort((a,b)=>b.sc-a.sc);
 const ok=cands.filter(c=>!(skip&&skip.has(c.t.id)));
 if(ok.length){info.t=ok[0].t;info.why=ok[0].why;info.left=ok[0].left;info.list=ok.slice(0,3);info.more=ok.length>3}
 return info}
function gnSheet(){
 const x=gnPick(gnSkip),hm=new Date(),lbl=pad(hm.getHours())+' h '+pad(hm.getMinutes());
 let body;
 if(x.gap===0)body=`<p class="lead">Tu es dans un rendez-vous jusqu’à ${gnHm(x.until)}.</p>`;
 else if(!x.t)body=`<p class="lead">${gnSkip.size?'C’est tout pour maintenant.':'Rien qui convienne à ce moment : profite d’une pause, ou ajoute une tâche.'}</p>${gnSkip.size?'<div class="row"><button class="ghost" data-act="gnowreset">Revoir depuis le début</button></div>':''}`;
 else body=x.list.map(({t,why,left})=>{const c=t.channel&&ch(t.channel);
  return `<div class="pitem"><div><b>${esc(t.title)}</b><small class="mute">${esc(why)} · ${fmtMin(left)}${c?' · '+esc(nodeLabel(c.id)):''}${isFinite(x.gap)?' · '+fmtMin(x.gap)+' devant toi':''}</small></div><button class="sm pri" data-act="gnowgo" data-id="${t.id}">Focus</button><button class="sm ghost" data-act="open" data-id="${t.id}">Fiche</button></div>`}).join('')+(x.more?`<div class="row"><button data-act="gnowmore" data-ids="${x.list.map(c=>c.t.id).join(',')}">D’autres idées</button></div>`:'');
 showModal(`<div class="rit"><h2>${genieTag('Maintenant')} <span class="mute" style="font-size:14px;font-weight:400">${lbl} · ${x.part}</span></h2>${body}</div>`)}
const gnBtn=()=>`<button class="genie gnow" data-act="gnow" title="Que faire maintenant ? · M">${LAMP_SVG}<span>Maintenant</span></button>`;

/* ---------- suggestions de routines, habitudes et projets (v3.0.2) : d'après ton historique, sur l'appareil ---------- */
const STOPW=new Set(['avec','pour','dans','faire','acheter','appeler','envoyer','prendre','preparer','ranger','chez','apres','avant','entre','toutes','tous','cette','votre','notre','leurs','quelque']);
// pendant la fabrication d'une page (render), la liste est calculée une seule fois au lieu d'une fois par zone ; hors de là, toujours recalculée
let sugOn=false,sugMemo=null;
function structSugs(){if(!sugOn)return structSugs0();return sugMemo||(sugMemo=structSugs0())}
function structSugs0(){
 const no=new Set(S.settings.structNo||[]),out=[],t0=today(),known=new Set([...(S.recurring||[]).map(r=>norm(r.title).trim()),...(S.habits||[]).map(h=>norm(h.name).trim())]);
 const ms=(S.days[t0]||{}).mailSug;if(ms&&!T('gmail-'+t0)&&!no.has('mail:'+t0))out.push({k:'mail:'+t0,kind:'mail',title:'Lire mes mails',est:15,why:ms+' mails non lus'});
 // historique des tâches faites : archive + tâches cochées (hors routines et habitudes)
 const hist={};const addH=(title,day,sec)=>{if(!day)return;const k=norm(title).trim();if(!k||known.has(k))return;(hist[k]=hist[k]||{t:title,days:new Set(),sec:[]});hist[k].days.add(day);if(sec)hist[k].sec.push(sec)};
 (S.archive||[]).forEach(a=>addH(a.t,a.d,a.a));S.tasks.filter(t=>t.done&&!t.recurId&&!t.habitId).forEach(t=>addH(t.title,t.day,t.actual));
 for(const [k,h] of Object.entries(hist)){
  const ds=[...h.days].filter(d=>d>=addDays(t0,-56)&&d<=t0),last30=ds.filter(d=>d>=addDays(t0,-30)),avg=h.sec.length?h.sec.reduce((a,b)=>a+b,0)/h.sec.length/60:0;
  if(last30.length>=8&&(!avg||avg<=30)){if(!no.has('h:'+k))out.push({k:'h:'+k,kind:'habit',title:h.t,why:`faite ${last30.length} jours sur les 30 derniers`,est:avg?Math.max(5,Math.round(avg/5)*5):0});continue}
  const by=[0,0,0,0,0,0,0];ds.forEach(d=>by[parseYmd(d).getDay()]++);const wd=by.indexOf(Math.max(...by));
  if(by[wd]>=3&&!no.has('r:'+k))out.push({k:'r:'+k,kind:'recur',title:h.t,why:`faite ${by[wd]} ${JOURS[wd]}s sur les 8 dernières semaines`,dow:wd,est:avg?Math.max(5,Math.round(avg/5)*5):0});
 }
 // pas encore assez d'historique pour une routine : quelques idées courantes, que tu choisis ou écartes
 if(!out.some(x=>x.kind==='routine'||x.kind==='recur'))[['Faire le point budget',0,20],['Préparer la semaine',0,20],['Ménage',6,45],['Courses',6,45],['Sortir les poubelles',2,5]].forEach(([title,dow,est])=>{const k=norm(title).trim();if(!known.has(k)&&!no.has('ri:'+k))out.push({k:'ri:'+k,kind:'routine',title,why:'idée · chaque '+JOURS[dow],dow,est})});
 // pas encore assez d'historique pour une habitude : quelques idées de toutes petites étapes
 if(!out.some(x=>x.kind==='habit'))[['Marcher dix minutes',10],['S’étirer le matin',5],['Lire dix pages',15],['Écrire trois lignes le soir',5]].forEach(([title,est])=>{const k=norm(title).trim();if(!known.has(k)&&!no.has('hi:'+k))out.push({k:'hi:'+k,kind:'habit',title,why:'idée · tous les jours, une toute petite étape',est})});
 // projet : au moins 3 tâches à faire, hors projet, qui partagent un mot important
 const open=S.tasks.filter(t=>!t.done&&!t.proj&&!t.recurId&&!t.habitId),words={};
 open.forEach(t=>{new Set(norm(t.title).replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>=5&&!STOPW.has(w))).forEach(w=>{(words[w]=words[w]||[]).push(t.id)})});
 const projN=new Set((S.projects||[]).map(p=>norm(p.name)));
 Object.entries(words).filter(([w,ids])=>ids.length>=3&&!projN.has(w)&&!no.has('p:'+w)).sort((a,b)=>b[1].length-a[1].length).slice(0,2).forEach(([w,ids])=>{
  const t=T(ids[0]),m=t.title.match(new RegExp('[^\\s]*','g')).find(x=>norm(x).replace(/[^a-z0-9]/g,'')===w)||w;
  out.push({k:'p:'+w,kind:'project',title:cap1(m.replace(/[^\p{L}\p{N}'’-]/gu,'')),why:`${ids.length} tâches en parlent : ${ids.slice(0,3).map(id=>T(id).title).join(', ')}`,ids})});
 // pas encore de tâches qui se regroupent : quelques idées de projets, vides au départ
 if(!out.some(x=>x.kind==='project'))['Organiser un week-end','Ranger et trier','Apprendre quelque chose de nouveau'].forEach(title=>{const k=norm(title).trim();if(!projN.has(k)&&!no.has('pi:'+k))out.push({k:'pi:'+k,kind:'project',title,why:'idée · un projet à remplir à ton rythme',ids:[]})});
 // tâches d'un projet : une tâche libre qui partage un mot avec le projet ou sa catégorie
 (S.projects||[]).filter(p=>!p.done).forEach(p=>{const pw=new Set(norm(p.name).split(/\s+/).filter(w=>w.length>=5)),free=S.tasks.filter(t=>!t.done&&!t.proj&&!t.recurId&&!t.habitId&&!t.evId);
  const m=free.find(t=>norm(t.title).split(/\s+/).some(w=>pw.has(w)))||(p.channel?free.find(t=>t.channel===p.channel):null);
  if(m)out.push({k:'pt:'+p.id+':'+m.id,kind:'ptask',pid:p.id,id:m.id,title:m.title,est:m.est||0,why:'va avec « '+p.name+' »'})});
 // Plus tard / Semaine : une tâche en attente à sortir, la plus urgente d'abord
 const wait=S.tasks.filter(t=>!t.day&&!t.done&&!t.proj&&!t.recurId&&!t.habitId).sort((a,b)=>(a.due||'9999')<(b.due||'9999')?-1:(a.due||'9999')>(b.due||'9999')?1:(a.created||0)-(b.created||0));
 wait.slice(0,4).forEach(t=>out.push({k:'bl:'+t.id,kind:'later',id:t.id,title:t.title,est:t.est||0,why:t.due?'échéance '+fmtDay(t.due,{weekday:'long'}):'en attente depuis longtemps'}));
 const load=d=>dayTasks(d).filter(t=>!t.done).reduce((a,t)=>a+(t.est||30),0),days=[0,1,2,3,4,5,6].map(n=>addDays(t0,n)).sort((a,b)=>load(a)-load(b)||(a<b?-1:1));
 wait.slice(0,4).forEach(t=>{const d=t.due&&t.due>=t0&&t.due<=addDays(t0,6)?t.due:days[0];out.push({k:'wk:'+t.id,kind:'week',id:t.id,day:d,title:t.title,est:t.est||0,why:cap1(fmtDay(d,{weekday:'long'}))+(load(d)?' · '+fmtMin(load(d))+' prévues':' · journée libre')})});
 // l'heure : ce qui parle du moment (matin, soir…) passe devant, et le soir les petites tâches
 const part=gnPart(new Date().getHours()),fit=x=>{const nm=norm(x.title),tp=/matin|reveil/.test(nm)?'matin':/soir|nuit|coucher/.test(nm)?'soir':/midi|dejeuner/.test(nm)?'après-midi':null;return (tp?(tp===part?2:-2):0)+(part==='soir'&&x.est&&x.est<=30?1:0)};
 out.forEach((x,i)=>x.o=i);out.sort((a,b)=>fit(b)-fit(a)||a.o-b.o);
 return out}
const SKIND={task:'Tâche',mail:'Mail',habit:'Habitude',routine:'Routine',recur:'Routine',project:'Projet',ptask:'Tâche',later:'À sortir',week:'À planifier'};
// composant commun « suggestion du Génie » : UNE seule par zone (kind, et pid pour un projet), calculée sur l'appareil (aucun token) ;
// l'icône écarte celle-ci pour de bon et la suivante prend sa place
function structSugHtml(kind,pid){const no=new Set(S.settings.structNo||[]),x=structSugs().find(y=>y.kind===kind&&(!pid||y.pid===pid)&&!no.has(y.k));if(!x)return '';
 const sm=x.kind==='routine'||x.kind==='recur'?'chaque '+JOURS[x.dow]:x.kind==='project'?x.ids.length+' tâches':x.kind==='habit'?'tous les jours':(x.est?fmtMin(x.est)+' · ':'')+x.why;
 return `<span class="sugchip skind-${x.kind}">${LAMP_SVG}<button data-act="ssugadd" data-k="${esc(x.k)}" title="${esc(x.why)}">+ ${SKIND[x.kind]} : ${esc(x.title)}<small>${esc(sm)}</small></button><button class="sugno" data-act="ssugno" data-k="${esc(x.k)}" aria-label="Pas celle-ci : en proposer une autre" title="Pas celle-ci : en proposer une autre">${ico('refresh')}</button></span>`}
const sugRow=(kind,pid)=>{const h=structSugHtml(kind,pid);return h?`<div class="sugrow"><span class="mute dslbl">Suggestion</span>${h}</div>`:''};
const SUG_KINDS=['mail','habit','routine','recur','project','ptask'];
const sugCount=()=>{const w=innerWidth;return w<520?2:w<900?3:w<1300?4:5};
function addSugs(d){
 const no=new Set(S.settings.structNo||[]),all=structSugs().filter(x=>!no.has(x.k)),out=[],dd=daySugs(d)[0];
 if(dd)out.push({kind:'task',act:'sugadd',k:dd.k,d,title:dd.title,sm:(dd.est?fmtMin(dd.est)+' · ':'')+dd.why,why:dd.why});
 SUG_KINDS.forEach(kd=>{const x=all.find(y=>y.kind===kd);if(x)out.push({kind:kd,act:'ssugadd',k:x.k,title:x.title,why:x.why,
  sm:kd==='routine'||kd==='recur'?'chaque '+JOURS[x.dow]:kd==='project'?x.ids.length+' tâches':kd==='habit'?'tous les jours':kd==='mail'?x.why:(x.est?fmtMin(x.est)+' · ':'')+x.why})});
 return out.slice(0,sugCount())}
function addSugHtml(d){const xs=addSugs(d);if(!xs.length)return '';
 return `<div class="sugrow addsugs" aria-label="Suggestions du Génie"><span class="mute dslbl">${LAMP_SVG}Le Génie propose</span>${xs.map(x=>`<span class="sugchip skind-${x.kind}"><button data-act="${x.act}" data-k="${esc(x.k)}"${x.d?` data-d="${x.d}"`:''} title="${esc(x.why)}">+ ${SKIND[x.kind]||x.kind} : ${esc(x.title)}<small>${esc(x.sm)}</small></button><button class="sugno" data-act="${x.kind==='task'?'sugno':'ssugno'}" data-k="${esc(x.k)}"${x.d?` data-d="${x.d}"`:''} aria-label="Pas celle-ci : en proposer une autre" title="Pas celle-ci : en proposer une autre">${ico('refresh')}</button></span>`).join('')}</div>`}
function structSugApply(k){const x=structSugs().find(y=>y.k===k);if(!x)return null;
 if(x.kind==='routine'||x.kind==='recur'){const d=addDays(today(),((x.dow-parseYmd(today()).getDay()+7)%7));S.recurring.push({id:uid(),kind:'task',title:x.title,channel:catGuess(x.title),est:x.est,notes:'',subs:[],from:d,skip:[],rule:'weekly',dow:x.dow,dom:parseYmd(d).getDate()});genRecurring();return 'Routine créée : '+x.title+' chaque '+JOURS[x.dow]}
 if(x.kind==='mail'){const d=today();if(!T('gmail-'+d))S.tasks.push(newTask({id:'gmail-'+d,title:'Lire mes mails ('+x.why.split(' ')[0]+' non lus)',est:15,day:d,order:nextOrder(d),auto:'mail',channel:node('c-admin')?'c-admin':null}));return 'Tâche « Lire mes mails » ajoutée'}
 if(x.kind==='ptask'){const t=T(x.id);if(!t)return null;t.proj=x.pid;return '« '+t.title+' » ajoutée au projet'}
 if(x.kind==='later'){moveTask(x.id,today(),true);return '« '+x.title+' » est dans ta journée'}
 if(x.kind==='week'){moveTask(x.id,x.day,true);return '« '+x.title+' » : '+fmtDay(x.day,{weekday:'long'})}
 if(x.kind==='habit'){S.habits=S.habits||[];S.habits.push({id:uid(),name:x.title,kind:'build',freq:'daily',days:[1,2,3,4,5,6,0],n:3,channel:catGuess(x.title),icon:'spark',est:x.est,toDay:false,paused:false,log:{},skip:[],created:Date.now(),order:Math.max(0,...S.habits.map(h=>h.order||0))+1});return 'Habitude créée : '+x.title}
 if(x.kind==='project'){S.projects=S.projects||[];const p={id:uid(),name:x.title,end:null,done:false};S.projects.push(p);x.ids.forEach(id=>{const t=T(id);if(t)t.proj=p.id});return 'Projet « '+x.title+' » créé'+(x.ids.length?' avec '+x.ids.length+' tâches':'')}
 return null}
