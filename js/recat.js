// Diem — recatégorisation unique (v3.6) : classe une fois toutes les tâches sans catégorie, historique compris.
// Règle d'autoCat : catégorie du projet > tâche du même titre > mots-clés de l'Arbre. Ne remplit que la catégorie.
const RCOPY='diem.recatcopy';
const rcOk=c=>!!(c&&node(c));
const rcKey=t=>norm(t||'').trim();
// tâches et lignes d'historique sans catégorie (ou rangées dans une catégorie qui n'existe plus)
function rcMissing(){return{t:S.tasks.filter(t=>!rcOk(t.channel)),a:(S.archive||[]).filter(a=>!rcOk(a.c))}}
function recatPlan(){
 const idx=new Map(),put=(k,c)=>{if(k&&rcOk(c)&&!idx.has(k))idx.set(k,c)};
 for(const t of S.tasks)put(rcKey(t.title),t.channel);for(const a of S.archive||[])put(rcKey(a.t),a.c);
 const tree=hasTree(),pick=(title,pid)=>{const p=pid&&proj(pid);if(p&&rcOk(p.channel))return p.channel;const s=idx.get(rcKey(title));if(s)return s;const r=tree?ruleFor(title):null;return rcOk(r)?r:null};
 const m=rcMissing(),plan={t:{},a:{}};
 m.t.forEach(t=>{const c=pick(t.title,t.proj);if(c)plan.t[t.id]=c});
 m.a.forEach(a=>{const c=pick(a.t,a.p);if(c)plan.a[a.id]=c});
 return plan;
}
// applique le plan, garde la copie (ancienne valeur de chaque ligne touchée) pour pouvoir annuler
function recatApply(plan){
 const copy={t:{},a:{},to:{}};let nt=0,na=0;
 for(const t of S.tasks){const c=plan.t[t.id];if(!c)continue;copy.t[t.id]=[t.channel||null,t.catAuto?1:0];copy.to[t.id]=c;t.channel=c;t.catAuto=1;nt++;
  if(t.block&&t.day>=today()&&typeof pushBlock==='function')try{pushBlock(t)}catch(e){}}
 for(const a of S.archive||[]){const c=plan.a[a.id];if(!c)continue;copy.a[a.id]=a.c||null;copy.to[a.id]=c;a.c=c;na++}
 try{lsSet(RCOPY,JSON.stringify(copy))}catch(e){}
 S.settings.recatAt=Date.now();save();
 return{nt,na};
}
const recatHasCopy=()=>{try{return !!JSON.parse(lsGet(RCOPY)||'null')}catch(e){return false}};
// annule : seulement les lignes que tu n'as pas retouchées depuis
function recatUndo(){
 let o;try{o=JSON.parse(lsGet(RCOPY)||'null')}catch(e){}if(!o)return 0;let n=0;
 for(const t of S.tasks){const p=o.t[t.id];if(p&&t.channel===o.to[t.id]){t.channel=p[0];if(p[1])t.catAuto=1;else delete t.catAuto;n++}}
 for(const a of S.archive||[]){if(a.id in o.a&&a.c===o.to[a.id]){a.c=o.a[a.id];n++}}
 lsDel(RCOPY);save();render();return n;
}
function recatDoneHtml(r,left){
 const n=r.nt+r.na;
 return `<div class="rit"><h2>Tâches classées</h2><div class="stat"><div><b>${n}</b><small>tâche${n>1?'s':''} classée${n>1?'s':''}</small></div><div><b>${r.nt}</b><small>en cours ou récentes</small></div><div><b>${r.na}</b><small>dans l’historique</small></div></div>
 <p class="lead">${left?`${left} tâche${left>1?'s':''} reste${left>1?'nt':''} sans catégorie : je n’ai pas pu deviner. Tu peux les classer en quelques clics.`:'Plus aucune tâche sans catégorie.'}</p>
 <div class="mfoot">${recatHasCopy()?'<button class="ghost" data-act="recatundo">Annuler</button>':''}<span class="sp"></span>${left?'<button data-act="recatlist">Classer celles qui restent</button>':''}<button class="pri" data-act="close">OK</button></div></div>`;
}
// liste « à classer » : une ligne par titre (toutes les tâches du même titre se classent d'un coup)
function recatGroups(){
 const m=rcMissing(),g=new Map();
 const add=(title,n)=>{const k=rcKey(title);if(!k)return;const x=g.get(k)||{k,title:title,n:0};x.n+=n;g.set(k,x)};
 m.t.forEach(t=>add(t.title,1));m.a.forEach(a=>add(a.t,1));
 return[...g.values()].sort((x,y)=>y.n-x.n||x.title.localeCompare(y.title));
}
function recatListHtml(all){
 const gs=recatGroups(),tot=gs.reduce((s,x)=>s+x.n,0),shown=all?gs:gs.slice(0,15);
 if(!gs.length)return `<div class="rit"><h2>À classer</h2><p class="lead">Rien à classer : toutes tes tâches ont une catégorie.</p><div class="mfoot"><span class="sp"></span><button class="pri" data-act="close">OK</button></div></div>`;
 return `<div class="rit"><h2>À classer</h2><p class="lead">${tot} tâche${tot>1?'s':''} sans catégorie, ${gs.length} titre${gs.length>1?'s':''} différent${gs.length>1?'s':''}. Choisis une catégorie : toutes les tâches du même titre suivent.</p>
 <div class="mbody">${shown.map(x=>`<div class="row" style="align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line,#0001)"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(x.title)}${x.n>1?` <small class="mute">× ${x.n}</small>`:''}</span><button class="sm" data-act="recatpick" data-k="${esc(x.k)}">Classer</button></div>`).join('')}</div>
 ${!all&&gs.length>shown.length?`<p class="mute" style="margin-top:8px">${gs.length-shown.length} autre${gs.length-shown.length>1?'s':''} titre${gs.length-shown.length>1?'s':''} ensuite.</p>`:''}
 <div class="mfoot"><span class="sp"></span><button class="pri" data-act="close">Terminé</button></div></div>`;
}
function recatPick(k){
 const x=recatGroups().find(g=>g.k===k);if(!x)return;
 openPicker({title:'Catégorie de « '+x.title+' »',suggest:[ruleFor(x.title)].filter(Boolean),noneLabel:false,onPick:to=>{
  if(!to)return;let n=0;
  S.tasks.forEach(t=>{if(rcKey(t.title)===k&&!rcOk(t.channel)){catManual(t,to);if(t.block&&typeof pushBlock==='function')try{pushBlock(t)}catch(e){}n++}});
  (S.archive||[]).forEach(a=>{if(rcKey(a.t)===k&&!rcOk(a.c)){a.c=to;n++}});
  save();render();showModal(recatListHtml());toast(n+' tâche'+(n>1?'s':'')+' classée'+(n>1?'s':''))}});
}
// passage unique : au premier lancement où tout est prêt (après la synchro s'il y en a une, une fois l'Arbre en place)
function recatCheck(){
 if(S.settings.recatAt)return;
 if(navigator.webdriver&&!lsGet('diem.recat.test'))return;
 if(document.hidden||(typeof syncBusy!=='undefined'&&syncBusy))return;
 if(gTok()&&!/^Synchronisé/.test(syncState))return; // un autre appareil l'a peut-être déjà fait
 if(S.channels.some(c=>c.lvl===undefined)&&!hasTree())return; // migration vers l'Arbre en attente
 if(!S.tasks.length&&!(S.archive||[]).length)return;
 const plan=recatPlan(),r=recatApply(plan),left=(m=>m.t.length+m.a.length)(rcMissing());
 if(!r.nt&&!r.na)return;
 if($('#modal').classList.contains('hidden'))showModal(recatDoneHtml(r,left));
 else toast(`${r.nt+r.na} tâches classées automatiquement`,recatHasCopy()?'Annuler':null,recatUndo);
}
setInterval(recatCheck,15000);setTimeout(recatCheck,4000);
