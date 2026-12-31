// Diem — interactions : clics, glisser-déposer, palette, clavier
/* ---------- interactions ---------- */
let toastT;
let toastFn=null;
function toast(msg,act,fn){if(!act&&typeof msg==='string'&&/⌘\/Ctrl Z pour annuler/.test(msg)){msg=msg.replace(/\s*·?\s*⌘\/Ctrl Z pour annuler/,'');act='Annuler';fn=()=>undoPop()}const el=$('#toast');el.textContent=msg;toastFn=act&&fn?fn:null;if(toastFn){const b=document.createElement('button');b.className='tact';b.dataset.act='toastact';b.textContent=act;el.appendChild(b)}el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>{el.classList.remove('show');toastFn=null},toastFn?7000:3200)}
// téléphone : volet de droite ouvert → un toucher n'importe où dans la page le ferme, sans déclencher ce qu'on a touché
document.addEventListener('click',e=>{if(innerWidth>760||drag||!document.body.classList.contains('side-open'))return;const t=e.target;if(!t.closest||t.closest('#side')||(!$('#modal').classList.contains('hidden')&&t.closest('#modal')))return;e.preventDefault();e.stopImmediatePropagation();document.body.classList.remove('side-open')},true);
document.addEventListener('click',async e=>{
 // jour sélectionné : toucher une colonne de la Semaine ou une tâche datée (hors agenda) met le volet agenda sur ce jour
 {const wc=e.target.closest('.wcol[data-day]');if(wc)pickDay(wc.dataset.day);else if(!e.target.closest('#side')){const c=e.target.closest('[data-act="open"][data-id]'),t=c&&T(c.dataset.id);if(t&&t.day)pickDay(t.day,t.id)}}
 const nv=e.target.closest('#nav [data-view]');if(nv){if(nv.dataset.view==='add'){if(!$('#modal').classList.contains('hidden'))closeModal();openAdd(cur);return}if(nv.dataset.view==='today')cur=today();go(nv.dataset.view);return}
 const sd=e.target.closest('[data-side]');if(sd){sideTab=sd.dataset.side;renderSide();return}
 if(e.target.id==='modal'){if(!ritual&&downOnBackdrop)closeModal();return}
 // multi-sélection : ⌘/Ctrl-clic ajoute ou retire une tâche, Maj-clic prend toute la plage
 // (tâches, projets, routines, habitudes, listes : une sélection à la fois, d'une seule sorte)
 {const it=msel.size&&lpMode&&e.target.closest('#main')&&mselItem(e.target);if(it&&it.kind===mselKind&&!e.target.closest('.chk,input,textarea,select')){e.preventDefault();mselClick(it.id,false,it.kind);if(!msel.size)lpMode=false;return}}
 {const it=(e.metaKey||e.ctrlKey||e.shiftKey)&&e.target.closest('#main')&&mselItem(e.target);if(it&&!e.target.closest('input,textarea,select')){e.preventDefault();mselClick(it.id,e.shiftKey,it.kind);return}}
 const b=e.target.closest('[data-act]');if(!b)return;
 const a=b.dataset.act,id=b.dataset.id;
 const pre=UNDO_ACTS.has(a)?undoSnap():null;
 switch(a){
  case'toggle':{const rr=b.getBoundingClientRect(),keep=keepUnder(b),inFocus=!focusOn&&!ritual&&(focusMin===id||(S.running&&S.running.taskId===id));await toggleDone(id);keep();if(ritual)renderRitual();const tt=T(id);if(tt&&tt.done){rippleAt(rr);celebrate(id);if(inFocus)focusChain(id)}break}
  case'open':if(!e.target.closest('.chk'))openTask(id);break;
  case'play':openFocus(id);break;
  case'openfocus':openFocus(id);break;
  case'focusnext':{if(!$('#modal').classList.contains('hidden')&&!ritual)closeModal();const t=dayTasks(cur).find(t=>!t.done);t?openFocus(t.id):toast('Aucune tâche à faire ce jour-là');break}
  case'focusclose':pipClose();focusOn=null;focusSub=null;focusMin=null;focusNext=null;renderFocus();render();break;
  case'focusmin':{focusMin=focusOn;focusOn=null;renderFocus();render();break}
  case'focusmax':{const fid=id||focusMin;focusMin=null;if(fid)openFocus(fid);break}
  case'focusdone':{genieWish();await toggleDone(id);focusChain(id);break}
  case'focuspip':focusPip(b.dataset.id);break;
  case'timer':if(S.running&&S.running.taskId===id){stopTimer();render()}else{startTimer(id);const tt=T(id);if(tt)activate(tt)}renderFocus();break;
  case'prev':cur=addDays(cur,-1);render();daySlide(-1);break;
  case'next':cur=addDays(cur,1);render();daySlide(1);break;
  case'prevw':cur=addDays(cur,-7);render();break;
  case'nextw':cur=addDays(cur,7);render();break;
  case'gotoday':{const s=cur>today()?-1:1;cur=today();render();daySlide(s);break}
  case'multi':setMulti(!multi);break;
  case'mzoom':mZoom(+b.dataset.d);break;
  case'plan':if(!$('#modal').classList.contains('hidden')&&!ritual)closeModal();startRitual('plan',cur);break;
  case'shutdown':if(!$('#modal').classList.contains('hidden')&&!ritual)$('#modal').classList.add('hidden');startRitual('shutdown',cur>today()?today():cur);break;
  case'weekplan':startRitual('weekplan',cur);break;
  case'weekreview':startRitual('weekreview',cur);break;
  case'ritnext':ritNext();break;
  case'ritgo':ritGo(+b.dataset.i);break;
  case'rithours':if(ritKeep()){ritual.hopen=!ritual.hopen;save();renderRitual()}break;
  case'ritback':ritual.step--;renderRitual();break;
  case'ritmvtop':case'ritmvup':case'ritmvdown':case'ritmvbottom':ritMove(b.dataset.id,a.slice(5));break;
  case'ritauto':{const n=autoBox(ritual.day);toast(n?n+' tâche'+(n>1?'s':'')+' placée'+(n>1?'s':''):'Pas de créneau libre assez long dans tes heures de travail');renderRitual();break}
  case'ritunblock':{const t=T(id);if(t)clearBlock(t);renderRitual();break}
  case'autobox':{const n=autoBox(cur);toast(n?n+' tâche'+(n>1?'s':'')+' placée'+(n>1?'s':''):'Rien à placer, ou pas de créneau libre');break}
  case'close':closeModal();break;
  case'recatundo':{const n=recatUndo();closeModal();toast(n?n+' tâche'+(n>1?'s':'')+' remise'+(n>1?'s':'')+' comme avant':'Rien à annuler');break}
  case'recatlist':showModal(recatListHtml());break;
  case'recatpick':recatPick(b.dataset.k,!!b.dataset.sug);break;
  case'recatgenie':recatGenie();break;
  case'recatvalid':recatValid();break;
  case'adfree':{const dd=b.dataset.day,pre=undoSnap();S.days[dd]=S.days[dd]||{};S.days[dd].adFree=!S.days[dd].adFree;if(!S.days[dd].adFree)delete S.days[dd].adFree;undoCommit(pre,'adfree');save();render();queueFlow();toast(S.days[dd]&&S.days[dd].adFree?'Disponible : les tâches du jour viennent s’y placer':'Journée entière repassée en occupé');break}
  case'hbnew':hbEdit(null);break;
  case'hbedit':case'hbopen':hbEdit(b.dataset.h);break;
  case'hbdelq':hbDraft=H(b.dataset.h);hbDelete();break;
  case'hbtog':hbToggle(b.dataset.h,b.dataset.day);if(ritual)renderRitual();break;
  case'hbadd':hbAdd(b.dataset.h,b.dataset.day);if(ritual)renderRitual();break;
  case'hbset':if(hbDraft){const k=b.dataset.k;hbDraft[k]=b.dataset.v;if(k==='freq'&&hbDraft.freq==='week')hbDraft.toDay=false;hbEditRender()}break;
  case'hbday':if(hbDraft){const x=+b.dataset.v,ds=new Set(hbDraft.days||[]);ds.has(x)?ds.delete(x):ds.add(x);hbDraft.days=[...ds];hbEditRender()}break;
  case'hbcat':if(hbDraft){const dr=hbDraft;openPicker({title:'Catégorie de « '+(dr.name||'l’habitude')+' »',current:dr.channel,suggest:[ruleFor(dr.name||'')].filter(Boolean),noneLabel:'Sans catégorie',onPick:to=>{dr.channel=to;hbDraft=dr;hbEditRender()}})}break;
  case'hbsave':hbSave();break;
  case'hbdel':hbDelete();break;
  case'hbpause':if(hbDraft){hbDraft.paused=!hbDraft.paused;hbSave()}break;
  case'hbkeep':toast('On garde « '+((H(b.dataset.h)||{}).name||'')+' » telle quelle');b.closest('.hbrrow')&&b.closest('.hbrrow').classList.add('kept');break;
  case'hblight':hbLighten(b.dataset.h);break;
  case'hbpz':{const h=H(b.dataset.h);if(h){h.paused=!h.paused;genHabitTasks();save();if(ritual)renderRitual();else render();toast(h.paused?'« '+h.name+' » en pause (son historique est gardé)':'« '+h.name+' » reprend')}break}
  case'sideopen':if(document.body.classList.contains('side-open')){document.body.classList.remove('side-open');break}sideTab=b.dataset.t;document.body.classList.add('side-open');renderSide();break;
  case'moreside':closeModal();document.body.classList.add('side-open');break;
  case'morego':closeModal();go(b.dataset.v);break;
  case'closeside':document.body.classList.remove('side-open');break;
  case'rollover':rolloverAll(today());toast('Tâches reportées à aujourd’hui');break;
  case'mv':moveTask(id,b.dataset.to,true);if(b.dataset.to>today())putFront([id],T(id)&&T(id).day);save();render();if(ritual)renderRitual();break;
  case'mvall':rolloverAll(b.dataset.to);renderRitual();break;
  case'mvday':{const to0=b.dataset.to;{const mvd=dayTasks(ritual.day).filter(t=>!t.done);mvd.forEach(t=>moveTask(t.id,to0===addDays(today(),1)?nextFreeDay(t):to0,true));if(to0!=='backlog'){const by={};mvd.forEach(t=>{if(t.day)(by[t.day]=by[t.day]||[]).push(t.id)});Object.entries(by).forEach(([dd,ids])=>putFront(ids,dd))}}save();render();renderRitual();break}
  case'rmsheet':{const tt=T(id);closeModal();deleteTask(id);render();toast('Supprimée : '+(tt?tt.title:''),'Annuler',()=>undoPop());break}
  case'rm':deleteTask(id);render();if(ritual)renderRitual();break;
  case'dur':{const t=T(id);if(t){setEst(t,+b.dataset.v);renderRitual()}break}
  case'totoday':moveTask(id,today());toast('Ajoutée à aujourd’hui');break;
  case'del':deleteTask(id);closeModal();toast('Tâche supprimée');break;
  case'unblock':{const t=T(modalTask);if(t){clearBlock(t);openTask(t.id)}break}
  case'pushtodo':{const t=T(id);if(t)pushTodo(t);break}
  case'subtotask':{closeModal();const t=subToTask(b.dataset.tid,b.dataset.s);if(t){save();render();toast('« '+t.title+' » est devenue une tâche · ⌘/Ctrl Z pour annuler')}break}
  case'subt':case'subd':{if(b.closest('.subsheet'))closeModal();const t=T(b.dataset.tid);if(!t)break;if(a==='subt'){const s=t.subtasks.find(s=>s.id===b.dataset.s);if(s)s.d=!s.d;
   // dans le focus, la dernière sous-tâche cochée termine la tâche
   if(s&&s.d&&focusOn===t.id&&!t.done&&t.subtasks.every(z=>z.d)){genieWish();await toggleDone(t.id);focusAfterDone(t.id);pipClose();break}
   if(s&&focusOn===t.id&&focusSub===s.id&&s.d){const nx=t.subtasks.find(z=>!z.d);focusSub=nx?nx.id:null}}else{t.subtasks=t.subtasks.filter(s=>s.id!==b.dataset.s);subsSync(t,true)}save();if(focusOn)renderFocus();if(modalTask===t.id)openTask(t.id);render();break}
  case'objtoggle':{const o=S.objectives.find(o=>o.id===id);if(o){o.done=!o.done;save();render();if(ritual)renderRitual()}break}
  case'objdel':S.objectives=S.objectives.filter(o=>o.id!==id);S.tasks.forEach(t=>{if(t.objId===id)t.objId=null});save();render();if(ritual)renderRitual();break;
  case'objcarry':{const o=S.objectives.find(o=>o.id===id);if(o){S.objectives.push({id:uid(),week:monday(ritual.day),title:o.title,done:false});save();renderRitual()}break}
  case'gin':gLogin();break;
  case'gout':gLogout();break;
  case'min':msLogin();break;
  case'mout':msLogout();break;
  case'refresh':{const w=monday(cur);gEvents={};gCals=null;multiOn()?ensureRange(mFrom,mTo,true):ensureRange(cur,cur,true);break}
  case'goset':go('settings');document.body.classList.remove('side-open');break;
  case'todoreload':todo.lists=null;todo.tasks={};renderSide();syncTodo();break;
  case'todoadd':{const l=b.dataset.l,x=(todo.tasks[l]||[]).find(x=>x.id===b.dataset.t);if(x){importTodo(l,x,b.dataset.day||cur);render();if(ritual)renderRitual();toast('Ajoutée au '+fmtDay(b.dataset.day||cur,{weekday:'long',day:'numeric'}))}break}
  case'copyuri':try{await navigator.clipboard.writeText(REDIRECT);toast('Adresse copiée')}catch(err){toast('Copie impossible : sélectionne l’adresse à la main')}break;
  case'treeask':showModal(treeMigrationHtml());break;
  case'treego':applyTree();closeModal();render();relocateBlocks();toast('Tâches rangées dans l’arbre');break;
  case'nodemenu':nodeMenu(id);break;
  case'tvsel':treeSel=treeSel===id?null:id;if(isNarrow()&&treeSel){nodeMenu(id)}else render();break;
  case'tvfocus':tvZ={k:1,cx:null,cy:null};treeFocus=id?(treeFocus===id?null:id):null;if(id&&!treeSel)treeSel=id;render();break;
  case'tvmode':treeMode=b.dataset.m;render();break;
  case'tvaddpil':{const n={id:uid(),name:'Nouveau pilier',color:'#888780',lvl:0,parent:null,o:pillars().length};S.channels.push(n);treeColors();save();treeSel=n.id;render();break}
  case'nodedelask':closeModal();nodeDelAsk(id);break;
  case'mailsort':mailSort();break;
  case'mailload':mailLoad(true);break;
  case'mailtask':mailAdd(+b.dataset.i);break;
  case'mailread':mailAct(+b.dataset.i,'read');break;
  case'maildel':mailAct(+b.dataset.i,'del');break;
  case'mailmod':mailAllowMod();break;
  case'mailallow':mailAllow(b.dataset.k);break;
  case'mailstop':mailStop(b.dataset.k);break;
  case'inboxallow':inboxAllow();break;
  case'inboxstop':inboxStop();break;
  case'inboxnow':inboxPoll();break;
  case'cxapply':{const m=S.chat[+b.dataset.m];if(m){applyItem(m,b.dataset.k);toast('Ajouté')}if(ritual)renderRitual();break}
  case'cxdismiss':{const m=S.chat[+b.dataset.m];if(m){m.cxDismiss=true;save()}if(ritual)renderRitual();break}
  case'dupgo':dupDecide(id,b.dataset.k);break;
  case'nodedelgo':if(nodeDelGo)nodeDelGo();break;
  case'nodemove':{const n=node(id);if(!n)break;closeModal();openPicker({title:'Déplacer « '+n.name+' » vers…',levels:[n.lvl-1],current:n.parent,exclude:new Set([n.parent]),noneLabel:false,onPick:to=>{if(to){nodeMove(id,to);toast('« '+n.name+' » déplacé dans '+node(to).name)}render()}});break}
  case'pkpick':pickChoose(b.dataset.id);break;
  case'pkclose':closePicker();break;
  case'pkgo':{if(pick){pick.path=pathOf(b.dataset.id).map(n=>n.id);renderPicker()}break}
  case'pkup':{if(pick){pick.path=(pick.path||[]).slice(0,+b.dataset.i);renderPicker()}break}
  case'pkok':{if(pick&&pick.sel!==undefined){const f=pick.onPick,v=pick.sel;f(v)}break}
  case'pickcat':e.stopPropagation&&e.stopPropagation();pickTaskCat(id,false);break;
  case'pickcatm':if(b.dataset.tg){const tg=b.dataset.tg,src=ficheSrc(tg);if(src)openPicker({title:'Catégorie de « '+(tplTitle(src)||'la tâche')+' »',current:src.channel,suggest:[ruleFor(tplTitle(src)||'')].filter(Boolean),noneLabel:'Sans catégorie',onPick:to=>ficheSet(tg,'channel',to)});break}pickTaskCat(id,true);break;
  case'tplsubd':{const src=ficheSrc(b.dataset.tg);if(src)ficheSet(b.dataset.tg,'subsDel',+b.dataset.i);break}
  case'openmodel':{const m=tplOf(T(id));if(!m)break;closeModal();if(isHabit(m))hbEdit(m.id);else recSheet(m.id);break}
  case'nodeadd':{const n=nodeAdd(id);closeModal();if(n){treeSel=n.id;if(treeFocus===null&&view==='tree'&&treeMode!=='list'){}}render();if(n)setTimeout(()=>{const i=document.querySelector(`[data-nn="${n.id}"]`);if(i){i.focus();i.select()}},50);break}
  case'nodedel':closeModal();nodeDelAsk(id);break;
  case'nodeup':nodeShift(id,-1);render();break;
  case'nodedown':nodeShift(id,1);render();break;
  case'projadd':{S.projects=S.projects||[];const np={id:uid(),name:'Nouveau projet',end:null,done:false};S.projects.push(np);if(view!=='projects')go('projects');else render();setTimeout(()=>{const i=document.querySelector(`[data-pn="${np.id}"]`);if(i){i.focus();i.select()}},50);break}
  case'refine':{if(!aiOn())break;b.disabled=true;b.textContent='Le Génie range…';try{refineProp=await aiRefine((a,n)=>{b.textContent=`Le Génie range… ${a}/${n}`});if(!refineProp.length&&!refineLeft.length){toast('Plus rien à ranger');render()}else showModal(refineHtml())}catch(err){toast('Génie : '+err.message);render()}break}
  case'refineok':{const skip=new Set([...document.querySelectorAll('[data-refine]')].filter(x=>!x.checked).map(x=>x.dataset.refine));const n=applyRefine(skip);closeModal();render();toast(n+' tâches rangées');break}
  case'chadd':S.channels.push({id:uid(),name:'Nouveau catégorie',color:'#'+Math.floor(Math.random()*0xaaaaaa+0x222222).toString(16).padStart(6,'0')});save();render();break;
  case'chdel':S.fixes=S.fixes||{};S.fixes['del-'+id]=1;S.channels=S.channels.filter(c=>c.id!==id);S.tasks.forEach(t=>{if(t.channel===id)t.channel=null});save();render();break;
  case'pintog':{const t=T(b.dataset.id);if(t&&t.block){t.pinned=!t.pinned;save();toast(t.pinned?'Heure fixée':'Heure libérée : la tâche suit l’ordre');if(modalTask===t.id)openTask(t.id);else render()}break}
  case'unpin':{const t=T(modalTask);if(t){t.pinned=false;save();openTask(t.id)}break}
  case'notifon':{const st0=notifState();if(st0!=='off'){notifHelpOpen=true;render();break}
   const pm=await Notification.requestPermission();
   // refus : on n'éteint pas le réglage partagé (les autres appareils gardent leurs rappels), on explique comment débloquer
   if(pm==='granted'){S.settings.notif=true;save();markActive();toast('Notifications activées')}else{notifHelpOpen=true;toast(pm==='denied'?'Notifications bloquées par le navigateur':'Notifications pas encore autorisées')}render();break}
  case'notifcheck':{const st=notifState();if(st==='blocked'||st==='frame')toast('Toujours bloquées : suis les étapes, puis recharge la page');else if('Notification' in window&&Notification.permission==='granted'){S.settings.notif=true;save();markActive();toast('Notifications activées')}render();break}
  case'notifoff':S.settings.notif=false;save();render();break;
  case'notiftest':{let n;try{n=JSON.parse(lsGet('diem.notified')||'{}')}catch(err){n={}}notify('test'+Date.now(),'Diem','Les notifications fonctionnent.',true);break}
  case'dumptasks':dumpToTasks();break;
  case'dumpai':dumpSort();break;
  case'dictate':dictate();break;
  case'dumpaiclose':dumpAI=null;render();break;
  case'dumpapply':{if(dumpAI){applyItem(dumpAI,b.dataset.k);render()}break}
  case'dumpapplyall':{if(dumpAI){propItems(dumpAI.prop).forEach(it=>applyItem(dumpAI,it.k));S.dump='';dumpAI=null;save();render();toast('Braindump transformé en tâches')}break}
  case'inbox':{const t=T(id);if(t){t.inbox=false;moveTask(t.id,b.dataset.to);toast(b.dataset.to==='backlog'?'Rangée dans Plus tard':'Planifiée')}break}
  case'keys':showKeys();break;
  case'remopen':remOpen();break;
  case'restopen':restOpen();break;
  case'restpick':restPick(b.dataset.rid);break;
  case'restitem':restApply(b.dataset.c,b.dataset.id);break;
  case'remsend':remSend();break;
  case'layout':if(!$('#modal').classList.contains('hidden')&&!ritual)closeModal();toggleLayout();break;
  case'zoom':calZoom(+b.dataset.z);break;
  case'span':calSpan=+b.dataset.n;lsSet('diem.span',String(calSpan));render();break;
  case'subren':{if(b.closest('.subsheet'))closeModal();const t=T(b.dataset.tid);if(!t)break;if(focusOn===t.id){const i=document.querySelector(`#focus [data-subname="${t.id}|${b.dataset.s}"]`);if(i){i.focus();i.select();break}}openTask(t.id);setTimeout(()=>{const i=document.querySelector(`[data-subname="${t.id}|${b.dataset.s}"]`);if(i){i.scrollIntoView({block:'center'});i.focus();i.select()}},60);break}
  case'focussub':{if(b.closest('.subsheet'))closeModal();const t=T(b.dataset.tid);if(t){if(focusOn!==t.id)openFocus(t.id,b.dataset.s);else{focusSub=b.dataset.s;renderFocus()}}break}
  case'focussubdone':{const t=T(focusOn),x=t&&t.subtasks.find(z=>z.id===focusSub);if(x){x.d=true;chime(780);genieWish();const nx=t.subtasks.find(z=>!z.d);
   // dernière sous-tâche cochée : la tâche est terminée du même coup (plus besoin de cocher une 2e fois)
   if(!nx){await toggleDone(t.id);focusAfterDone(t.id);pipClose();break}
   focusSub=nx.id;save();render();renderFocus();toast('Suivante : '+nx.t)}break}
  case'nodue':{const t=T(modalTask);if(t){t.due=null;save();openTask(t.id)}break}
  case'tplnew':editTpl('');break;
  case'tpledit':editTpl(id);break;
  case'tplsave':{const name=($('[data-tplname]').value||'').trim()||'Modèle',items=tplFromText($('[data-tpltext]').value||'');if(!items.length){toast('Ajoute au moins une tâche');break}S.templates=S.templates||[];let tp=id&&S.templates.find(x=>x.id===id);if(tp){tp.name=name;tp.items=items}else S.templates.push({id:uid(),name,items});save();closeModal();toast('Modèle enregistré');break}
  case'tpldel':S.templates=(S.templates||[]).filter(x=>x.id!==id);save();closeModal();break;
  case'tplapply':applyTpl(id,b.dataset.day||null);break;
  // les tâches du jour deviennent une routine à la demande (les anciens « modèles » sont des routines depuis la v3.2.2)
  case'tplfromday':{const ts=dayTasks(cur).filter(t=>!t.recurId);if(!ts.length){toast('Aucune tâche ce jour-là');break}
   const r={id:uid(),title:'Journée type du '+fmtDay(cur,{day:'numeric',month:'short'}),rule:'manual',kind:'pack',from:today(),skip:[],est:ts.reduce((a,t)=>a+(t.est||0),0),channel:(ts.find(t=>t.channel)||{}).channel||null,subs:ts.map(t=>t.title),pos:'bottom',notes:''};
   S.recurring=S.recurring||[];S.recurring.push(r);save();closeModal();render();recSheet(r.id);toast('Routine créée : à ajouter quand tu veux');break}
  case'tplsug':{const x=tplSuggestions().find(z=>z.c===b.dataset.c);if(x){S.templates=S.templates||[];S.templates.push({id:uid(),name:'Routine '+ch(x.c).name,items:x.items});save();render();toast('Routine créée')}break}
  case'archcopy':{const a=(S.archive||[]).find(x=>x.id===id);if(a){S.tasks.push(newTask({title:a.t,channel:a.c,est:a.e||Math.round((a.a||0)/60)||0,day:today(),order:nextOrder(today())}));save();closeModal();go('today');toast('Ajoutée à aujourd’hui')}break}
  case'palopen':if(!$('#modal').classList.contains('hidden')&&!ritual)closeModal();openAdd(cur);break;
  case'gnow':gnSkip.clear();gnSheet();break;
  case'gnowmore':b.dataset.ids.split(',').forEach(i=>gnSkip.add(i));gnSheet();break;
  case'gnowreset':gnSkip.clear();gnSheet();break;
  case'gnowgo':{const t=T(b.dataset.id);if(!t)break;closeModal();if(t.day!==today()){t.day=today();t.order=nextOrder(today())}openFocus(t.id);break}
  case'genie':{const w=b.dataset.w,id=b.dataset.id;if(w==='focus'&&focusOn){focusMin=focusOn;focusOn=null;renderFocus();render()}else if(w==='task'||ritual){closeModal()}genieAsk(w,'',id);break}
  case'dumptotasks':{const ls=(S.dump||'').split('\n').map(x=>x.trim()).filter(Boolean);let n=0;ls.forEach(l=>{if(addTask(l.replace(/^[-•*]\s*/,''),null))n++});S.dump='';save();render();toast(n+' tâches créées dans Plus tard · ⌘/Ctrl Z pour annuler');break}
  case'sugadd':{const d=b.dataset.d,x=daySugs(d).find(y=>y.k===b.dataset.k);if(!x)break;if(x.id&&T(x.id))moveTask(x.id,d,true);else{const t=autoCat(newTask({title:x.title,est:x.est,channel:x.channel,day:d,order:nextOrder(d)}));S.tasks.push(t);if(x.k.startsWith('h-')){const h=H(x.k.slice(2));if(h)t.habitId=h.id}placeNew(t)}save();render();toast('Ajoutée : '+x.title+' · ⌘/Ctrl Z pour annuler');break}
  case'ssugadd':{const m=structSugApply(b.dataset.k);if(m){save();render();if(ad)renderAdd();toast(m+' · ⌘/Ctrl Z pour annuler')}break}
  case'ssugno':{S.settings.structNo=[...(S.settings.structNo||[]),b.dataset.k];save();render();if(ad)renderAdd();break}
  case'sugno':{const d=b.dataset.d;S.days[d]=Object.assign(S.days[d]||{},{sugNo:[...((S.days[d]||{}).sugNo||[]),b.dataset.k]});save();render();if(ad)renderAdd();break}
  case'adgo':closeModal();if(b.dataset.v==='today')cur=today();go(b.dataset.v);break;
  case'adgenie':{adKeep();const tx=(ad&&ad.title||'').trim();if(!tx){toast('Écris d’abord ce que tu veux (ex. « plan pour préparer le salon »)');break}closeModal();genieAsk('add',tx);break}
  case'addictate':adDictate();break;
  case'syncnow':syncState='Synchronisation…';renderSyncBar();driveSync();break;
  case'synchide':lsSet('diem.sync.hide',today());renderSyncBar();break;
  case'timerreset':{const t=T(id);if(!t)break;const run=!!(S.running&&S.running.taskId===id);if(run)stopTimer();const prev={a:t.actual||0,run};t.actual=0;save();renderFocus();render();timerUndo={id,...prev,at:Date.now()};toast('Minuteur remis à zéro et en pause',run||prev.a?'Annuler':null,()=>undoTimer());break}
  case'timeradj':{const t=T(id);if(!t)break;const nv=Math.max(0,Math.round(actualSec(t)+(+b.dataset.v)*60));if(S.running&&S.running.taskId===id)S.running.start=Date.now();t.actual=nv;save();renderFocus();break}
  case'timeredit':{focusEdit=focusEdit===id?null:id;renderFocus();const i=document.querySelector('[data-fedit]');if(i){i.focus();i.select()}break}
  case'toastact':{const f=toastFn;toastFn=null;$('#toast').classList.remove('show');if(f){f();save();render();if(modalTask)openTask(modalTask)}break}
  case'setprio':if(b.dataset.tg){ficheSet(b.dataset.tg,'prio',b.dataset.p);break}{const t=T(id);if(t){const was=t.prio||'';t.prio=b.dataset.p;if(was!==(t.prio||''))placeByPrio(t);save();render();if(modalTask===id)openTask(id);else if(!$('#modal').classList.contains('hidden'))taskSheet(id)}break}
  case'hardrefresh':{b.classList.add('spin');try{save();await Promise.race([driveSync(),new Promise(r=>setTimeout(r,4000))])}catch(err){}
   try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(reg){await reg.update().catch(()=>{});if(reg.waiting)reg.waiting.postMessage('skip')}}catch(err){}
   try{if(window.caches){for(const k of await caches.keys())await caches.delete(k)}}catch(err){}
   location.reload();break}
  case'hoursreset':{const i=S.days[today()];if(i){delete i.hs;delete i.he}save();closeModal();render();break}
  case'rollmenu':rollMenu(id);break;
  case'rolltomorrow':{const t=T(id);if(!t)break;t.roll=0;closeModal();const to=nextFreeDay(t);moveTask(id,to,true);putFront([id],T(id).day);save();render();toast(to===addDays(today(),1)?'Reportée à demain':'Demain est plein : reportée au '+fmtDay(to,{weekday:'long',day:'numeric'}));break}
  case'rolldrop':deleteTask(id);closeModal();render();toast('Tâche supprimée');break;
  case'energy':{if(ritual&&ritual.type==='plan'&&!ritKeep())break;const dd=ritual?ritual.day:cur;S.days[dd]=Object.assign(S.days[dd]||{},{energy:b.dataset.v||''});save();if(ritual)renderRitual();break}
  case'setjob':{const dd=b.dataset.d;S.days[dd]=S.days[dd]||{};if(b.dataset.v==='auto'){delete S.days[dd].job;delete S.days[dd].js;delete S.days[dd].je}else{const j0=jobOf(dd);S.days[dd].job=b.dataset.v||'';if(b.dataset.v&&j0&&j0.auto){S.days[dd].js=j0.s;S.days[dd].je=j0.e}}save();render();queueFlow();if(ritual)renderRitual();break}
  case'setwhere':if(b.dataset.tg){ficheSet(b.dataset.tg,'where',b.dataset.v||'');break}{const t=T(id);if(t){t.where=b.dataset.v||'';save();render();openTask(id)}break}
  case'addposcycle':{const o=['bottom','top','auto'],k=o[(o.indexOf(S.settings.addPos||'bottom')+1)%3];S.settings.addPos=k;save();if(ad){adKeep();renderAdd()}else dayMenu();break}
  case'navtog':paneTog('nav');break;
  case'sidetog':paneTog('side');break;
  case'tvz':{const v=b.dataset.v;if(v==='fit'){tvZ={k:1,cx:null,cy:null};tvApply()}else tvZoomBy(v==='in'?1.3:1/1.3);break}
  case'uaadd':{const pre=undoSnap();S.unavail=S.unavail||[];S.unavail.push({id:uid(),label:'',days:['1','2','3','4','5'],s:'12:00',e:'13:00'});undoCommit(pre,'ua');save();render();setTimeout(()=>{const i=[...document.querySelectorAll('.uarow [data-ua="label"]')].pop();if(i)i.focus()},50);break}
  case'uaday':{const u=(S.unavail||[]).find(x=>x.id===id);if(u){const v=b.dataset.v;u.days=u.days.includes(v)?u.days.filter(x=>x!==v):[...u.days,v];save();render()}break}
  case'uadel':{const pre=undoSnap();S.unavail=(S.unavail||[]).filter(x=>x.id!==id);undoCommit(pre,'ua');save();render();toast('Créneau supprimé · ⌘/Ctrl Z pour annuler');break}
  case'subopen':{if(subOpen.has(id))subOpen.delete(id);else subOpen.add(id);lsSet('diem.subopen',JSON.stringify([...subOpen].filter(x=>T(x))));render();break}
  case'tvclose':treeSel=null;render();break;
  case'blsort':lsSet('diem.blsort',b.dataset.v);render();break;
  case'blsched':lsSet('diem.blsched',blSchedOn()?'off':'on');render();break;
  case'mselact':mselAct(b.dataset.v);break;
  case'projpick':projPick([id]);break;
  case'selmany':closeModal();mselReset(b.dataset.k);lpMode=true;msel.add(id);mselAnchor=id;renderMsel();toast('Touche d’autres éléments pour les ajouter à la sélection');break;
  case'setproj':{const ids=(b.dataset.ids||'').split(',').filter(Boolean);closeModal();setProj(ids,b.dataset.v||null);msel.clear();lpMode=false;save();render();renderMsel();toast((b.dataset.v?'Projet « '+proj(b.dataset.v).name+' »':'Sans projet')+' · ⌘/Ctrl Z pour annuler');break}
  case'addopen':openAdd(b.dataset.d||cur);break;
  case'adok':adKeep();addSubmit();break;
  case'adprio':adKeep();ad.prio=b.dataset.v;renderAdd();break;
  case'adwhere':adKeep();ad.where=b.dataset.v;renderAdd();break;
  case'adcat':{adKeep();openPicker({title:'Catégorie de la nouvelle tâche',current:ad.channel,noneLabel:'Sans catégorie',onPick:to=>{ad.channel=to;renderAdd()}});break}
  case'accent':{S.settings.accent=b.dataset.v;save();render();break}
  case'ritdone':{await toggleDone(id);if(ritual)renderRitual();const tt=T(id);if(tt&&tt.done)celebrate(id);break}
  case'keep':{const t=T(id);if(t){t.roll=0;save()}if(ritual)renderRitual();break}
  case'phare':{const dd=ritual?ritual.day:cur,info=S.days[dd]=S.days[dd]||{},t=T(id);if(!t)break;if(info.phare===id){info.phare=null}else{info.phare=id;t.prio='high';t.order=0;renorm(dd)}save();render();if(ritual)renderRitual();break}
  case'home':document.body.classList.remove('side-open');closeModal();cur=today();go('today');break;
  case'stper':stPer=+b.dataset.n;render();break;
  case'go':document.body.classList.remove('side-open');go(b.dataset.v);break;
  case'goproj':{closeModal();{const p=proj(b.dataset.id);if(p&&p.fold){delete p.fold;save()}}go('projects');setTimeout(()=>{const x=document.getElementById('proj-'+b.dataset.id);if(x){x.scrollIntoView({block:'start',behavior:'smooth'});x.classList.add('flash');setTimeout(()=>x.classList.remove('flash'),1200)}},60);break}
  case'projdel':{const p=proj(b.dataset.id);if(!p)break;const n=projTasks(p.id).length;showModal(`<div class="rit"><h2>Supprimer « ${esc(p.name)} » ?</h2><p class="lead">${n?`${n} tâche${n>1?'s':''} à faire dans ce projet.`:'Aucune tâche à faire dans ce projet.'}</p><div class="menu">${n?`<button data-act="projdelgo" data-id="${p.id}" data-w="">Garder les tâches, sans projet</button><button class="danger" data-act="projdelgo" data-id="${p.id}" data-w="1">Supprimer aussi les tâches</button>`:`<button class="danger" data-act="projdelgo" data-id="${p.id}" data-w="">Supprimer le projet</button>`}<button data-act="close">Annuler</button></div></div>`);break}
  case'projcat':{const p=proj(b.dataset.id);if(!p)break;openPicker({title:'Catégorie du projet « '+p.name+' »',current:p.channel,suggest:[],noneLabel:'Sans catégorie',onPick:to=>{p.channel=to;projTasks(p.id).forEach(t=>{if(!t.channel||t.catAuto){if(to){t.channel=to;t.catAuto=1}else autoCat(t)}});save();render()}});break}
  case'splitday':{const t=T(id);closeModal();if(!t)break;const xs=splitTaskInDay(t);if(xs.length){save();render();toast(xs.length+' tâches dans la journée, à la place de « '+t.title+' » · ⌘/Ctrl Z pour annuler')}break}
  case'toproj':{const t=T(id);closeModal();if(!t)break;const p=taskToProject(t);save();go('projects');toast('Projet « '+p.name+' » créé · ⌘/Ctrl Z pour annuler');break}
  case'reckind':{const r=(S.recurring||[]).find(x=>x.id===b.dataset.id);if(r){r.kind=recIsPack(r)?'task':'pack';save();render();recSheet(r.id);toast(r.kind==='pack'?'C’est maintenant une routine':'C’est maintenant une tâche récurrente')}break}
  case'recnew':{S.recurring=S.recurring||[];const r={id:uid(),title:'Nouvelle routine',rule:'weekly',dow:parseYmd(today()).getDay(),from:today(),skip:[],est:15,pos:'bottom',kind:'task'};S.recurring.push(r);genRecurring();save();render();recSheet(r.id);setTimeout(()=>{const i=document.querySelector('#modal [data-rf="title"]');if(i){i.focus();i.select()}},50);break}
  case'rectoday':{const r=(S.recurring||[]).find(x=>x.id===b.dataset.id);closeModal();if(!r)break;routineToday(r);save();render();toast('« '+r.title+' » ajoutée à aujourd’hui · ⌘/Ctrl Z pour annuler');break}
  case'recsheet':if(!e.target.closest('[data-sgrip]'))recSheet(b.dataset.id);break;
  case'rectohab':{const r=S.recurring.find(x=>x.id===b.dataset.id);closeModal();if(!r)break;const h=recToHabit(r);save();render();toast('« '+h.name+' » est maintenant une habitude · ⌘/Ctrl Z pour annuler');break}
  case'recdel':{const r=S.recurring.find(x=>x.id===b.dataset.id);closeModal();if(!r)break;const t0=today();S.recurring=S.recurring.filter(x=>x!==r);S.tasks=S.tasks.filter(t=>!(t.recurId===r.id&&!t.done&&t.day&&t.day>t0));S.tasks.filter(t=>t.recurId===r.id).forEach(t=>t.recurId=null);save();render();toast('Routine supprimée · ⌘/Ctrl Z pour annuler');break}
  case'clockwow':clockWow();break;
  case'projdelgo':{const p=proj(b.dataset.id);closeModal();if(!p)break;projDelete(p.id,!!b.dataset.w);save();render();toast('Projet supprimé · ⌘/Ctrl Z pour annuler');break}
  case'mvup':closeModal();if(view==='projects'&&T(id)&&T(id).proj){projMove(T(id),'up');save();render();break}swapTask(id,-1);break;
  case'mvtop':case'mvbottom':{closeModal();const t=T(id);if(t&&view==='projects'&&t.proj){projMove(t,a==='mvtop'?'top':'bottom');save();render();toast(a==='mvtop'?'Tout en haut':'Tout en bas');break}if(!t||!t.day)break;const ts=dayTasks(t.day).filter(x=>!x.done&&x!==t);if(!ts.length)break;t.order=a==='mvtop'?ts[0].order-1:ts[ts.length-1].order+1;renorm(t.day);recLearn(t);if(!flowOn())reflow(t.day);save();render();toast(a==='mvtop'?'Tout en haut':'Tout en bas');break}
  case'tsheet':taskSheet(id);break;
  case'srtmv':closeModal();if(sortMove(b.dataset.k,id,b.dataset.d))toast(MVLAB[b.dataset.d]);break;
  case'projfold':{closeModal();const p=proj(id);if(p){if(p.fold)delete p.fold;else p.fold=true;save();render()}break}
  case'projfoldall':{const on=!!b.dataset.v;(S.projects||[]).filter(p=>!p.done).forEach(p=>{if(on)p.fold=true;else delete p.fold});save();render();break}
  case'projdone':{closeModal();const p=proj(id);if(p){p.done=!p.done;save();render();toast(p.done?'Projet terminé':'Projet repris')}break}
  case'sheetsel':closeModal();lpMode=true;msel.add(id);mselAnchor=id;renderMsel();toast('Touche d’autres tâches pour les ajouter à la sélection');break;
  case'mvdown':closeModal();if(view==='projects'&&T(id)&&T(id).proj){projMove(T(id),'down');save();render();break}swapTask(id,1);break;
  case'tobacklog':{const t=T(id);if(t&&t.day){moveTask(id,'backlog');toast('Renvoyée dans Plus tard');if(modalTask===id)openTask(id)}break}
  case'sheetmv':{closeModal();const t=T(id);if(t&&b.dataset.to==='backlog')t.roll=0;let to=b.dataset.to;const asked=to;if(t&&to===addDays(today(),1))to=nextFreeDay(t);moveTask(id,to,true);if(to!=='backlog'&&to>today())putFront([id],T(id).day);save();render();toast(to==='backlog'?'Renvoyée dans Plus tard':to===today()?'Pour aujourd’hui':to===addDays(today(),1)?'Reportée à demain':asked===addDays(today(),1)?'Demain est plein : reportée au '+fmtDay(to,{weekday:'long',day:'numeric'}):'Déplacée au '+fmtDay(to,{weekday:'long',day:'numeric',month:'short'}));break}
  case'sum':if(b.closest('#modal'))closeModal();uiOpen=uiOpen===b.dataset.k?'':b.dataset.k;render();break;
  case'freeze':{const d=cur;S.days[d]=Object.assign(S.days[d]||{},{frozen:!(S.days[d]||{}).frozen});save();if(!$('#modal').classList.contains('hidden'))closeModal();render();toast(S.days[d].frozen?'Journée figée : les créneaux ne bougent plus avec l’heure':'Les créneaux suivent à nouveau l’heure');break}
  case'daymenu':dayMenu();break;
  case'estmenu':{const t=T(id);if(t)estMenu(t,b);break}
  case'setest':{const t=T(id);if(t)setEst(t,+b.dataset.v);closePop();break}
  case'ritai':aiRitual();break;
  case'ritapply':{const a=ritual&&ritual.ai&&ritual.ai[ritual.step];if(a){applyItem(a,b.dataset.k);saveRit();renderRitual()}break}
  case'ritapplyall':{const a=ritual&&ritual.ai&&ritual.ai[ritual.step];if(a){propItems(a.prop).forEach(it=>applyItem(a,it.k));saveRit();renderRitual();toast('Suggestions appliquées')}break}
  case'ev2task':{const pre=undoSnap(),t=evToTask(b.dataset.eid);if(t){undoCommit(pre,'ev2task');toast('« '+t.title+' » ajouté comme tâche, à son heure · ⌘/Ctrl Z pour annuler')}else toast('Rendez-vous introuvable : actualise l’agenda');break}
  case'uasheet':uaSheet(b.dataset.k);break;
  case'uatoggle':{const k=b.dataset.k;S.evMode=S.evMode||{};const ev=findEvByKey(k);S.evMode[k]=ev&&evFree(ev)?'busy':'free';save();render();queueFlow();uaSheet(k);break}
  case'uareset':{const ev=findEvByKey(b.dataset.k);if(ev&&S.uaDay){delete S.uaDay[ev._ua+'|'+ev._day]}save();render();queueFlow();uaSheet(b.dataset.k);break}
  case'evtoggle':{if(e.target.closest('a'))break;const k=b.dataset.k;S.evMode=S.evMode||{};const ev=findEvByKey(k);const cur0=ev?evFree(ev):false;S.evMode[k]=cur0?'busy':'free';save();render();queueFlow();toast(cur0?'Marqué occupé':'Disponible : les tâches du jour viennent s’y placer');break}
  case'aisplit':{const t=T(id);if(t)aiSplit(t);break}
  case'modalapply':{if(modalAI){applyItem(modalAI,b.dataset.k);openTask(modalTask)}break}
  case'modalapplyall':{if(modalAI){propItems(modalAI.prop).forEach(it=>applyItem(modalAI,it.k));openTask(modalTask)}break}
  case'aiq':sideTab='ai';document.body.classList.add('side-open');aiAsk(b.dataset.q,true);break;
  case'aiapply':{const m=S.chat[+b.dataset.m];if(m)applyItem(m,b.dataset.k);break}
  case'aiapplyall':{const m=S.chat[+b.dataset.m];if(m)propItems(m.prop).forEach(it=>applyItem(m,it.k));toast('Propositions appliquées · ⌘/Ctrl Z pour annuler');break}
  case'aiok':{const t=T(id);if(t&&t.aiSug){if(t.aiSug.channel)catManual(t,t.aiSug.channel);if(t.aiSug.est){setEst(t,t.aiSug.est)}t.aiSug=null;save();render()}break}
  case'cxok':case'cxno':{const pre=undoSnap(),k=b.dataset.k,o=cxObj(k,id),nm=o&&(o.title||o.name)||'';if(!o)break;if(a==='cxok')cxKeep(k,id);else cxDrop(k,id);undoCommit(pre,a);save();render();renderSide();if(a==='cxok')cxLand([{k,id}]);toast(a==='cxok'?'Gardé : « '+nm+' »':'Retiré : « '+nm+' » · ⌘/Ctrl Z pour annuler');break}
  case'cxall':{const pre=undoSnap(),L=cxArrivals();L.forEach(x=>cxKeep(x.k,x.id));undoCommit(pre,'cxall');save();render();renderSide();cxLand(L);toast(L.length+' arrivée'+(L.length>1?'s':'')+' de Claude gardée'+(L.length>1?'s':''));break}
  case'cxgo':cxGo(b.dataset.k,id);break;
  case'aino':{const t=T(id);if(t){t.aiSug=null;save();render()}break}
  case'aikey':aiKeyOpen=true;render();setTimeout(()=>{const i=document.querySelector('[data-set="aiKey"]');if(i)i.focus()},30);break;
  case'aiclear':S.chat=[];save();renderSide();toast('Conversation effacée');break;
  case'askclaude':sideTab='ai';closeModal();document.body.classList.add('side-open');aiAsk('Aide-moi à planifier ma journée : ordre, durées, catégories, et ce qui doit être reporté.',true);break;
  case'export':{const blob=new Blob([JSON.stringify(Object.assign({},S,{settings:Object.assign({},S.settings,{aiKey:''})}),null,1)],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='diem-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);break}
 }
 if(pre)undoCommit(pre,a);
});
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('[data-adv]'))advOpen=e.target.open},true);
document.addEventListener('submit',e=>{
 const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
 if(f.dataset.form==='hours'){const h=x=>{const [a,b]=String(x||'').split(':').map(Number);return isNaN(a)?null:a+(b||0)/60};const hs=h(f.s.value),he=h(f.e.value);if(hs===null||he===null||he<=hs){toast('L’heure de fin doit être après le début');return}const d=today();S.days[d]=Object.assign(S.days[d]||{},{hs,he});save();render();return}
 const inp=f.querySelector('input,textarea'),v=inp.value.trim();if(!v)return;
 const k=f.dataset.form;
 if(k==='add'){addTask(v,f.dataset.day||null,{proj:f.dataset.proj||null});const n=document.querySelector(`[data-keep="${inp.dataset.keep}"]`);if(n)n.value='';if(ritual)renderRitual()}
 else if(k==='obj'){S.objectives.push({id:uid(),week:monday(ritual?ritual.day:cur),title:v,done:false});save();render();if(ritual)renderRitual()}
 else if(k==='ai'){inp.value='';aiAsk(v,false);return}
 else if(k==='sub'&&f.dataset.tg){const src=ficheSrc(f.dataset.tg);if(src)ficheSet(f.dataset.tg,'subs',[...(src.subs||[]),v])}
 else if(k==='sub'){const t=T(f.dataset.tid);if(t){t.subtasks.push({id:uid(),t:v,d:false});subShow(t.id);save();if(focusOn)renderFocus();if(modalTask===t.id)openTask(t.id);render()}}
 const n=document.querySelector(`[data-keep="${inp.dataset.keep}"]`);if(n){n.value='';n.focus()}
});
document.addEventListener('input',e=>{
 const el=e.target;
 {const fw=el.dataset.f&&el.closest('[data-tg]');if(fw&&!fw.dataset.tg.startsWith('task:')){if(el.dataset.f==='title'||el.dataset.f==='notes')ficheSet(fw.dataset.tg,el.dataset.f,el.value,true);return}}
 if(el.dataset.f&&modalTask){const t=T(modalTask);if(!t)return;
  if(el.dataset.f==='title'){t.title=el.value;if(t.recurId){const r=S.recurring.find(x=>x.id===t.recurId);if(r)r.title=t.title}save()}
  if(el.dataset.f==='notes'){t.notes=el.value;save()}}
 if(ritual&&el.hasAttribute('data-intent')){S.days[ritual.day]=Object.assign(S.days[ritual.day]||{},{intent:el.value});save()}
 if(ritual&&el.hasAttribute('data-note')){S.days[ritual.day]=Object.assign(S.days[ritual.day]||{},{note:el.value});save()}
 if(ritual&&el.hasAttribute('data-review')){const w=monday(ritual.day);S.weeks[w]=Object.assign(S.weeks[w]||{},{review:el.value});save()}
 if(el.hasAttribute('data-dump')){S.dump=el.value;save()}
 if(el.dataset.fnotes){const t=T(el.dataset.fnotes);if(t){t.notes=el.value;save()}}
});
document.addEventListener('change',async e=>{
 const el=e.target,f=el.dataset.f;
 // heures du jour (puce « Il te reste ») : début / fin de cette journée
 if(el.dataset.dh){const d=el.dataset.day,[a,b]=(el.value||'').split(':').map(Number);if(!isNaN(a)){const v=a+(b||0)/60;S.days[d]=Object.assign(S.days[d]||{},el.dataset.dh==='s'?{hs:v,he:typeof (S.days[d]||{}).he==='number'?S.days[d].he:dayHours(d).end}:{he:v,hs:dayHours(d).s});if(flowOn()&&typeof reflow==='function')reflow(d);save();render();toast('Heures du jour : '+hhmm(dayHours(d).s)+' → '+hhmm(dayHours(d).end))}return}
 if(el.dataset.uadt){const k=el.dataset.k,ev=findEvByKey(k),u=ev&&(S.unavail||[]).find(x=>x.id===ev._ua);if(u&&el.value){S.uaDay=S.uaDay||{};const key=u.id+'|'+ev._day,o=Object.assign({},S.uaDay[key]||{},{[el.dataset.uadt]:el.value});if((o.s||u.s)>=(o.e||u.e)){toast('La fin doit être après le début');uaSheet(k);return}if(o.s===u.s)delete o.s;if(o.e===u.e)delete o.e;if(Object.keys(o).length)S.uaDay[key]=o;else delete S.uaDay[key];save();render();queueFlow();uaSheet(k)}return}
 if(el.hasAttribute('data-ua')){const r=el.closest('[data-uaid]'),u=r&&(S.unavail||[]).find(x=>x.id===r.dataset.uaid);if(u){u[el.dataset.ua]=el.value;save();if(el.dataset.ua!=='label')render()}return}
 if(el.hasAttribute('data-adest')){adKeep();ad.est=+el.value||0;renderAdd();return}
 if(el.hasAttribute('data-adday')){adKeep();ad.day=el.value||null;renderAdd();return}
 if(el.matches('[data-mselest]')){if(el.value!==''){const pre=undoSnap();mselAct('est:'+el.value);undoCommit(pre,'mselact')}return}
 if(el.dataset.subname){const [tid,sid]=el.dataset.subname.split('|'),t=T(tid),s=t&&(t.subtasks||[]).find(x=>x.id===sid),v=el.value.trim();if(s){if(v)s.t=v;save();if(focusOn)renderFocus();if(modalTask===t.id)openTask(t.id);render()}return}
 if(el.dataset.subnamet){const tg=el.dataset.subnamet,i=+el.dataset.i,src=ficheSrc(tg),v=el.value.trim();if(src){const a=(src.subs||[]).slice();if(v)a[i]=v;ficheSet(tg,'subs',a)}return}
 if(el.dataset.subest){const [tid,sid]=el.dataset.subest.split('|'),t=T(tid),s=t&&(t.subtasks||[]).find(x=>x.id===sid);if(s){if(+el.value>0)s.est=+el.value;else delete s.est;subsSync(t,true);save();if(focusOn)renderFocus();if(modalTask===t.id)openTask(t.id);render()}return}
 if(el.dataset.subestt){const tg=el.dataset.subestt,i=+el.dataset.i,src=ficheSrc(tg);if(src){const a=(src.subs||[]).map((_,j)=>+(src.subsEst||[])[j]||0);a[i]=+el.value||0;ficheSet(tg,'subsEst',a)}return}
 if(el.dataset.durset){const t=T(el.dataset.durset);if(t){setEst(t,+el.value||0);if(ritual)renderRitual();render()}return}
 if(el.dataset.jobcal){S.settings.jobCals=Object.assign({},S.settings.jobCals||{},{[el.dataset.jobcal]:el.value});save();render();return}
 if(el.dataset.jh){const dd=el.dataset.d,[a,b2]=String(el.value||'').split(':').map(Number);if(!isNaN(a)){S.days[dd]=Object.assign(S.days[dd]||{},{[el.dataset.jh==='s'?'js':'je']:a+(b2||0)/60});save();render();if(ritual)renderRitual()}return}
 if(el.hasAttribute('data-fedit')){const t=T(el.dataset.fedit);const m=String(el.value).trim().match(/^(?:(\d+)\s*[h:]\s*)?(\d+)?\s*(?:min)?$/i);if(t&&m&&(m[1]||m[2])){const sec=((+m[1]||0)*60+(+m[2]||0))*60;if(S.running&&S.running.taskId===t.id)S.running.start=Date.now();t.actual=sec;save()}focusEdit=null;renderFocus();render();return}
 {const fw=f&&el.closest('[data-tg]');if(fw&&!fw.dataset.tg.startsWith('task:')){if(f!=='title'&&f!=='notes')ficheSet(fw.dataset.tg,f,el.value);return}}
 if(f&&modalTask){const t=T(modalTask);if(!t)return;const r=t.recurId&&S.recurring.find(x=>x.id===t.recurId);
  switch(f){
   case'channel':catManual(t,el.value);t.aiCat=false;if(r)r.channel=t.channel;if(t.block)pushBlock(t);break;
   case'proj':if(el.value&&!canProj(t)){toast(NOPROJ_MSG);break}t.proj=el.value||null;if(t.proj&&t.po==null)t.po=projPo(t.proj);autoCat(t);break;
   case'est':setEst(t,+el.value);break;
   case'day':moveTask(t.id,el.value||'backlog',true);break; // même chemin que le glisser et le menu : routine / habitude pas recréées, heure fixe gardée
   case'time':if(el.value){const[hh,mm]=el.value.split(':').map(Number),dt=parseYmd(t.day||cur);dt.setHours(hh,mm,0,0);t.pinned=true;setBlock(t,dt,true);syncOrder(t.day)}else{t.pinned=false;if(!flowOn())clearBlock(t,true)}break;
   case'obj':t.objId=el.value||null;break;
   case'due':{t.due=el.value||null;if(t.due&&t.day&&t.day>t.due){const nd=t.due<today()?today():t.due;if(t.block&&ymd(new Date(t.block.start))!==nd)clearBlock(t,true);t.day=nd;t.order=nextOrder(nd);toast('Date prévue avancée au '+fmtDay(nd,{weekday:'long',day:'numeric'})+' pour tenir l’échéance')}break}
   case'prio':if((t.prio||'')!==(el.value||'')){t.prio=el.value;placeByPrio(t)}break;
   case'recur':{const wasP=t.proj&&el.value&&!t.recurId;setRecur(t,el.value);if(wasP)toast('Une tâche répétée ne va pas dans un projet : elle en est sortie');break}
   case'recn':case'recdom':case'recdow':{const r=recOf(t);if(r)recUpdate(r,f.slice(3),el.value);break}
   case'recpos':{const r=t.recurId&&S.recurring.find(x=>x.id===t.recurId);if(r){r.pos=el.value;save();toast(el.value==='genie'?'Le Génie la placera là où tu as l’habitude de la mettre':'Les prochaines fois : '+RECPOS[el.value].toLowerCase())}break}
   case'actual':if(S.running&&S.running.taskId===t.id)S.running.start=Date.now();t.actual=Math.max(0,+el.value||0)*60;break;
   default:return;
  }
  save();render();if(['day','time','recur','recn','recdom','recdow','est','due'].includes(f))openTask(t.id);return;
 }
 if(el.dataset.rh&&ritual){if(ritKeep())save();return}
 if(el.dataset.ritime){const t=T(el.dataset.ritime);if(t){if(el.value){const[hh,mm]=el.value.split(':').map(Number),dt=parseYmd(ritual.day);dt.setHours(hh,mm,0,0);t.pinned=true;setBlock(t,dt,true);syncOrder(ritual.day)}else clearBlock(t,true);save();render();renderRitual()}return}
 if(el.dataset.rf){const r=(S.recurring||[]).find(x=>x.id===el.dataset.rid);if(r){recUpdate(r,el.dataset.rf,el.value);save();render();if(el.dataset.rf==='rule')recSheet(r.id)}return}
 if(el.dataset.set){const k=el.dataset.set;if(k==='aiKey'){const v=el.value.trim();aiKeyOpen=false;if(v){S.settings.aiKey=v;save();toast('Clé Claude enregistrée')}render();return}if(k==='notifWhere'){const v=el.value;if(v==='here'){S.settings.notifWhere='one';S.settings.notifDev={id:devId,kind:devKind()}}else if(v!=='one')S.settings.notifWhere=v;save();render();return}S.settings[k]=(k==='aiAuto'||k==='liveShift'||k==='sounds')?!!el.value:el.type==='number'?+el.value:el.value.trim();if(k==='aiBudget'){const c=document.querySelector('[data-live="aicost"]');if(c)c.textContent=costTxt()}save();if(el.type==='number'||k==='aiKey'||k==='mode'||k==='mantra')render();return}
 if(el.hasAttribute('data-tips')){lsSet('diem.tips',el.checked?'on':'off');renderTip();return}
 if(el.dataset.sheetday){const t=T(el.dataset.sheetday);if(t&&el.value&&t.day!==el.value){const pre=undoSnap();closeModal();moveTask(t.id,el.value,true);undoCommit(pre,'sheetmv');save();render();toast('Déplacée au '+fmtDay(T(t.id).day||el.value,{weekday:'long',day:'numeric',month:'short'})+' · ⌘/Ctrl Z pour annuler')}return}
 if(el.dataset.sheettime){const t=T(el.dataset.sheettime);if(t&&el.value){const[hh,mm]=el.value.split(':').map(Number),dt=parseYmd(t.day||cur);dt.setHours(hh,mm,0,0);t.pinned=true;setBlock(t,dt,true);syncOrder(t.day);save();closeModal();render();toast('Heure fixée à '+el.value)}return}
 if(el.dataset.cal){S.settings.cals=S.settings.cals||{};S.settings.cals[el.dataset.cal]=el.checked;save();gEvents={};render();return}
 if(el.dataset.ncal!==undefined){const n=node(el.dataset.ncal);if(n){n.cal=el.value||null;save();relocateBlocks();toast('Agenda de « '+n.name+' » enregistré')}return}
 if(el.dataset.nc){const n=node(el.dataset.nc);if(n){n.color=el.value;treeColors();save();render()}return}
 if(el.dataset.nn){const n=node(el.dataset.nn);if(n){n.name=el.value.trim()||n.name;save();if(view==='tree'&&!document.querySelector('#modal:not(.hidden)'))render()}return}
 if(el.dataset.nk!==undefined){const n=node(el.dataset.nk);if(n){n.key=norm(el.value).replace(/[^a-z0-9]/g,'');el.value=n.key;save()}return}
 if(el.dataset.nmove){nodeMove(el.dataset.nmove,el.value);closeModal();render();return}
 if(el.dataset.pn){const p=proj(el.dataset.pn);if(p){p.name=el.value.trim()||p.name;save()}return}
 if(el.dataset.pe){const p=proj(el.dataset.pe);if(p){p.end=el.value||null;save()}return}
 if(el.dataset.pd){const p=proj(el.dataset.pd);if(p){p.done=el.checked;save();render()}return}
 if(el.dataset.ctxcal!==undefined){S.settings.ctxCal=S.settings.ctxCal||{};S.settings.ctxCal[el.dataset.ctxcal]=el.value;save();relocateBlocks();toast('Agenda du contexte enregistré');return}
 if(el.dataset.chcal!==undefined){const c=ch(el.dataset.chcal);if(c){c.cal=el.value;save();relocateBlocks();toast('Agenda de « '+c.name+' » enregistré')}return}
 if(el.dataset.chc){const c=ch(el.dataset.chc);if(c){c.color=el.value;save();render()}return}
 if(el.dataset.chn){const c=ch(el.dataset.chn);if(c){c.name=el.value.trim()||c.name;save()}return}
 if(el.hasAttribute('data-todolist')){todo.listId=el.value;S.settings.todoList=el.value;save();renderSide();return}
 if(el.hasAttribute('data-sunsama')&&el.files[0]){try{const st=importSunsama(await el.files[0].text());showModal(`<div class="rit"><h2>Import Sunsama terminé</h2><div class="stat"><div><b>${st.tasks}</b><small>tâches actives ou récentes</small></div><div><b>${st.archive}</b><small>tâches dans l’historique</small></div><div><b>${st.channels}</b><small>catégories créées</small></div></div><p class="lead">${st.recurring} récurrence(s) active(s), ${st.skipped} rituels ignorés${st.dup?', '+st.dup+' déjà importées':''}.</p><div class="mfoot"><span class="sp"></span><button class="pri" data-act="close">Voir ma journée</button></div></div>`);view='today';cur=today();render()}catch(err){toast('Import impossible : '+err.message)}return}
 if(el.hasAttribute('data-import')&&el.files[0]){try{const j=JSON.parse(await el.files[0].text());if(!Array.isArray(j.tasks))throw new Error('format inconnu');const key=S.settings.aiKey;S=Object.assign(defaults(),j);S.settings=Object.assign(defaults().settings,j.settings||{});if(!S.settings.aiKey)S.settings.aiKey=key||'';/* la clé n'est jamais dans une sauvegarde : on garde celle d'ici */save();render();toast('Sauvegarde importée')}catch(err){toast('Import impossible : '+err.message)}}
});

/* ---------- glisser-déposer ---------- */
function calMinute(z,y){const r=z.getBoundingClientRect();let m=calGeom().st*60+(y-r.top)/PX*60;m=Math.round(m/15)*15;return Math.max(calGeom().st*60,Math.min(24*60-15,m))}
document.addEventListener('dragstart',e=>{const c=e.target.closest('[data-drag]');if(!c)return;drag=c.dataset.drag;dragSched=c.classList.contains('blsched');try{e.dataTransfer.setData('text/plain',drag);e.dataTransfer.effectAllowed='move'}catch(err){}
 // la tuile reste bien visible sous la souris : copie nette (pas l'original estompé) comme image de glissement
 try{const r=c.getBoundingClientRect(),g=c.cloneNode(true);g.classList.add('dragimg');{const id=(c.dataset.drag||'').split('|')[1];if(msel.size>1&&msel.has(id)){g.classList.add('dragmulti');g.setAttribute('data-n',msel.size)}}g.style.width=r.width+'px';document.body.appendChild(g);e.dataTransfer.setDragImage(g,Math.min(e.clientX-r.left,r.width-10),Math.min(e.clientY-r.top,r.height-6));setTimeout(()=>g.remove(),0)}catch(err){}
 lvStart(c);requestAnimationFrame(()=>{c.classList.add('dragging');const id=drag.split('|')[1];if(drag.startsWith('task|')&&msel.size>1&&msel.has(id))msel.forEach(x=>document.querySelectorAll(`#main .card[data-id="${x}"]`).forEach(k=>k.classList.add('dragging')))})});
document.addEventListener('dragend',()=>{lvEnd();document.querySelectorAll('.dragging,.over,.dropbefore,.dropafter,.dropsub,.subbefore,.subafter').forEach(x=>x.classList.remove('dragging','over','dropbefore','dropafter','dropsub','subbefore','subafter'));document.querySelectorAll('.ghostblk').forEach(g=>g.classList.add('hidden'));drag=null});

/* ---------- glisser-déposer vivant (v2.6) ----------
   Pendant le glisser, la liste du jour s'écarte pour ouvrir la place d'arrivée (le trait reste au milieu de l'espace) ;
   au dépôt, chaque tuile glisse vers sa nouvelle position (FLIP). La logique de dépôt reste celle des marqueurs dropbefore / dropafter / dropsub. */
let LV=null;
const lvMotion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 3.9.14 : aussi fluide que les routines. Dans sa propre liste, la tuile ne disparaît plus : sa place reste ouverte (contour en pointillés)
   et voyage entre les autres tuiles, qui s'écartent en glissant ; la liste ne saute plus au début du geste. Ailleurs, la place
   s'ouvre sous le doigt comme avant, et la liste d'origine se referme doucement. Les positions sont lues sans les décalages en cours. */
const lvY=k=>k.__lvy||0;
function lvSet(k,y){if((k.__lvy||0)===y)return;k.__lvy=y;k.style.transform=y?`translateY(${y}px)`:''}
function lvStart(c){LV=null;if(!drag||!lvMotion())return;const id=drag.split('|')[1];if(msel.size>1&&msel.has(id))return;
 const r=c.getBoundingClientRect(),src=c.matches('.list .card')?c.closest('.list'):null;
 LV={h:Math.max(36,r.height),src,el:src?c:null,list:null,items:[],idx:-1};
 if(src){const gap=parseFloat(getComputedStyle(src).rowGap)||6,zr=src.getBoundingClientRect(),top=r.top-zr.top-lvY(c);
  LV.step=LV.h+gap;
  LV.sitems=[...src.querySelectorAll('.card[data-id]')].filter(k=>k!==c&&k.offsetParent&&!k.closest('.donegrp')).map(k=>{const q=k.getBoundingClientRect(),t=q.top-zr.top-lvY(k);return{el:k,top:t,bottom:t+q.height,mid:t+q.height/2,h:q.height+gap}});
  LV.hi=LV.sitems.filter(it=>it.top<top).length;src.classList.add('lvsrc');
  requestAnimationFrame(()=>{if(LV&&LV.el){c.classList.add('lvhole')}})}}
// la liste d'origine, place d'arrivée à l'indice idx (null = le pointeur est ailleurs : elle se referme)
function lvSrcAt(idx){if(!LV||!LV.src)return;const S_=LV.sitems,hi=LV.hi,st=LV.step;
 if(idx==null){S_.forEach((it,i)=>lvSet(it.el,i>=hi?-st:0));if(LV.el)LV.el.classList.add('lvaway');return}
 if(LV.el)LV.el.classList.remove('lvaway');
 let hy=0;S_.forEach((it,i)=>{let y=0;if(i>=hi&&i<idx){y=-st;hy+=it.h}else if(i>=idx&&i<hi){y=st;hy-=it.h}lvSet(it.el,y)});
 if(LV.el)lvSet(LV.el,hy)}
function lvReset(list,anim){if(!list)return;list.classList.remove('lvlive','lvsrc');list.querySelectorAll('.card').forEach(k=>{if(!anim)k.style.transition='none';k.__lvy=0;k.style.transform='';if(!anim)requestAnimationFrame(()=>k.style.transition='')})}
function lvLeave(){if(LV&&LV.list){const z=LV.list;z.querySelectorAll('.dropbefore,.dropafter,.dropsub').forEach(x=>x.classList.remove('dropbefore','dropafter','dropsub'));
  if(z===LV.src){z.classList.remove('lvlive');lvSrcAt(null)}else lvReset(z,true);LV.list=null;LV.idx=-1}}
function lvEnter(z){lvLeave();LV.list=z;z.classList.add('lvlive');
 if(z===LV.src){LV.items=LV.sitems;return}
 if(LV.src)lvSrcAt(null);
 const gap=parseFloat(getComputedStyle(z).rowGap)||6,zr=z.getBoundingClientRect();
 LV.items=[...z.querySelectorAll('.card[data-id]')].filter(k=>!k.classList.contains('lvhole')&&k.offsetParent&&!k.closest('.donegrp')).map(k=>{const r=k.getBoundingClientRect(),t=r.top-zr.top-lvY(k);return{el:k,top:t,bottom:t+r.height,mid:t+r.height/2}});
 LV.sh=LV.h+gap;z.style.setProperty('--lvh',LV.sh+'px')}
function lvOver(z,e){
 if(!LV)return false;
 if(!z.matches(LISTZ)){lvLeave();return false}
 if(LV.list!==z)lvEnter(z);
 const zr=z.getBoundingClientRect(),y=e.clientY-zr.top,own=z===LV.src;
 // sous-tâche : sur la tuile visée (moitié droite, milieu), la liste ne bouge pas
 // la tuile visée se lit sur les positions d'avant l'écartement (la liste bouge pendant le geste)
 const hitIt=LV.items.find(it=>y>=it.top&&y<=it.bottom),card=hitIt?hitIt.el:null,subOk=card&&!card.classList.contains('lvhole')&&(drag.startsWith('task|')||drag.startsWith('sub|')&&card.dataset.id!==drag.split('|')[1]);
 if(subOk){const r=card.getBoundingClientRect(),fy=(y-hitIt.top)/(hitIt.bottom-hitIt.top);if(e.clientX>r.left+r.width*.55&&fy>.2&&fy<.8){z.querySelectorAll('.dropbefore,.dropafter').forEach(x=>x.classList.remove('dropbefore','dropafter'));z.querySelectorAll('.dropsub').forEach(x=>{if(x!==card)x.classList.remove('dropsub')});card.classList.add('dropsub');return true}}
 z.querySelectorAll('.dropsub').forEach(x=>x.classList.remove('dropsub'));
 const n=LV.items.length;let idx=LV.items.filter(it=>it.mid<y).length;
 if(idx!==LV.idx){LV.idx=idx;
  if(own)lvSrcAt(idx);else LV.items.forEach((it,i)=>lvSet(it.el,i>=idx?LV.sh:0));
  LV.items.forEach(it=>it.el.classList.remove('dropbefore','dropafter'));
  if(n){if(idx<n)LV.items[idx].el.classList.add('dropbefore');else LV.items[n-1].el.classList.add('dropafter')}}
 return true}
function lvEnd(){if(!LV)return;const L=LV;lvLeave();if(L.src)lvReset(L.src,false);if(L.el){L.el.classList.remove('lvhole','lvaway');L.el.__lvy=0;L.el.style.transform=''}LV=null}
// défilement automatique quand on glisse près du bord
function lvScroll(e){let sc=e.target instanceof Element?e.target:null;while(sc&&sc!==document.body&&sc!==document.documentElement){const o=getComputedStyle(sc).overflowY;if(/(auto|scroll)/.test(o)&&sc.scrollHeight>sc.clientHeight+2)break;sc=sc.parentElement}
 if(!sc||sc===document.body||sc===document.documentElement)sc=document.scrollingElement;
 const r=sc===document.scrollingElement?{top:0,bottom:innerHeight}:sc.getBoundingClientRect(),m=56;
 if(e.clientY<r.top+m)sc.scrollTop-=Math.ceil((r.top+m-e.clientY)/4);else if(e.clientY>r.bottom-m)sc.scrollTop+=Math.ceil((e.clientY-(r.bottom-m))/4);}
// FLIP : après un dépôt, chaque tuile glisse de son ancienne place vers la nouvelle
function lvSnap(e){const m=new Map();document.querySelectorAll('#main .card[data-id]').forEach(k=>{if(!k.classList.contains('lvhole'))m.set(k.dataset.id,k.getBoundingClientRect().top)});const gt=window.__ghostTop;window.__ghostTop=null;return{m,y:e&&e.clientY,gt,id:drag&&drag.split('|')[1]}}
function lvFlip(sn){if(!sn||!lvMotion())return;document.querySelectorAll('#main .card[data-id]').forEach(k=>{k.__lvy=0;const id=k.dataset.id,nt=k.getBoundingClientRect().top;let ot=sn.m.get(id);
 if(ot==null&&id===sn.id)ot=sn.gt!=null?sn.gt:sn.y!=null?sn.y-k.offsetHeight/2:null;if(ot==null)return;const dy=ot-nt;if(Math.abs(dy)<1)return;
 k.style.transition='none';k.style.transform=`translateY(${dy}px)`;k.offsetHeight;k.style.transition='transform .22s cubic-bezier(.2,.8,.2,1)';k.style.transform='';k.addEventListener('transitionend',()=>{k.style.transition=''},{once:true})})}
// zone de dépôt : aussi juste au-dessus d'une liste (pour placer en première position)
const LISTZ='#main .list[data-drop^="day:"],#main .list[data-drop^="proj:"]';
function dropZone(e){const z=e.target.closest('[data-drop]');if(z)return z;
 // dans une colonne de la Semaine, n'importe où (en-tête, vide du bas) : sa liste
 {const c=e.target.closest&&e.target.closest('#main .wcol'),l=c&&c.querySelector('.list[data-drop^="day:"]');if(l)return l}
 // juste au-dessus d'une liste (première place) ou dans le vide sous elle (dernière place)
 const tp=e.target.closest&&e.target.closest('section.proj');for(const l of document.querySelectorAll(LISTZ)){const r=l.getBoundingClientRect(),lp=l.closest('section.proj');if(tp&&lp&&tp!==lp)continue;if(r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-56&&e.clientY<r.bottom+120)return l}return null}
document.addEventListener('dragover',e=>{
 if(drag&&drag.startsWith('sub|')){const row=e.target.closest('.csub,.sub');document.querySelectorAll('.subbefore,.subafter').forEach(x=>{if(x!==row)x.classList.remove('subbefore','subafter')});
  if(row&&row.dataset.drag&&row.dataset.drag!==drag){e.preventDefault();const r=row.getBoundingClientRect(),cls=e.clientY<r.top+r.height/2?'subbefore':'subafter';row.classList.remove('subbefore','subafter');row.classList.add(cls);return}}
 const z=dropZone(e);if(!z||!drag)return;e.preventDefault();
 document.querySelectorAll('.over').forEach(x=>{if(x!==z)x.classList.remove('over')});z.classList.add('over');
 lvScroll(e);if(lvOver(z,e))return;
 // place d'arrivée : un trait de couleur entre les tuiles
 {const card=e.target.closest('.list .card,.mrow .card'),cur=document.querySelector('.dropbefore,.dropafter,.dropsub');const sub=card&&(drag.startsWith('task|')||drag.startsWith('sub|')&&card.dataset.id!==drag.split('|')[1])&&!(msel.size>1&&msel.has(drag.split('|')[1]));if(card&&z.contains(card)&&!card.classList.contains('dragging')){const r=card.getBoundingClientRect(),fy=(e.clientY-r.top)/r.height,cls=sub&&e.clientX>r.left+r.width*.55&&fy>.2&&fy<.8?'dropsub':fy<.5?'dropbefore':'dropafter';if(cur&&(cur!==card||!cur.classList.contains(cls)))cur.classList.remove('dropbefore','dropafter','dropsub');card.classList.add(cls)}else if(!card&&(z.dataset.drop||'').startsWith('day:')){const n=nearCard(z,e.clientY);if(n){if(cur&&(cur!==n.c||!cur.classList.contains(n.cls)))cur.classList.remove('dropbefore','dropafter','dropsub');n.c.classList.add(n.cls)}}else if(cur&&!(card&&card===cur))cur.classList.remove('dropbefore','dropafter','dropsub')}
 document.querySelectorAll('.ghostblk').forEach(x=>{if(!z.contains(x))x.classList.add('hidden')});const g=z.querySelector('.ghostblk');if(g){if(z.dataset.drop==='cal'){const sp=drag.split('|'),tt=sp[0]!=='todo'&&T(sp[1]),dur=(tt&&tt.est)||30,m=calMinute(z,e.clientY);g.classList.remove('hidden');g.style.top=(m-S.settings.dayStart*60)/60*PX+'px';g.style.height=Math.max(18,dur/60*PX)+'px';g.textContent=pad(Math.floor(m/60))+':'+pad(m%60)+' – '+fmtMin(dur)}else g.classList.add('hidden')}
});
document.addEventListener('drop',async e=>{
 if(drag&&drag.startsWith('sub|')&&subDrop(e))return;
 const z=dropZone(e);if(!z||!drag)return;e.preventDefault();
 {const sn=lvSnap(e);setTimeout(()=>lvFlip(sn),0)}
 const pre=undoSnap();setTimeout(()=>undoCommit(pre,'drop'),0);
 const dz=z.dataset.drop==='today'?'day:'+today():z.dataset.drop,src=drag.split('|');drag=null;z.classList.remove('over');
 let t;
 if(src[0]==='todo'){const x=(todo.tasks[src[1]]||[]).find(x=>x.id===src[2]);if(!x)return;t=importTodo(src[1],x,dz==='backlog'?null:dz.startsWith('day:')?dz.slice(4):(z.dataset.day||cur))}
 else if(src[0]==='sub'){const p=T(src[1]),s=p&&(p.subtasks||[]).find(x=>x.id===src[2]);if(!s)return;
  // sur une autre tâche (moitié droite) : elle y devient sous-tâche
  const hs=e.target.closest('.card.dropsub')||document.querySelector('#main .card.dropsub');if(hs){const q=T(hs.dataset.id);hs.classList.remove('dropsub');if(q&&q!==p){p.subtasks=p.subtasks.filter(x=>x!==s);q.subtasks=q.subtasks||[];q.subtasks.push(s);subsSync(p,true);subsSync(q,true);subShow(q.id);save();render();toast('Sous-tâche déplacée dans « '+q.title+' »');return}}
  // ailleurs : elle devient une tâche à part entière, à l'endroit du dépôt
  t=subToTask(p.id,s.id,true);src[0]='task';src[1]=t.id;toast('« '+s.t+' » est devenue une tâche')}
 else t=T(src[1]);
 if(!t)return;
 {const hs=e.target.closest('.card.dropsub')||document.querySelector('#main .card.dropsub');if(hs&&src[0]==='task'&&hs.dataset.id!==t.id){const p=T(hs.dataset.id);hs.classList.remove('dropsub');if(p){if(t.subtasks&&t.subtasks.length){toast('Cette tâche a déjà des sous-tâches : impossible d’en faire une sous-tâche');render();return}p.subtasks=p.subtasks||[];p.subtasks.push(Object.assign({id:uid(),t:t.title,d:!!t.done},t.est?{est:t.est}:{}));subsSync(p,true);subShow(p.id);deleteTask(t.id);save();render();toast('Devenue sous-tâche de « '+p.title+' » · ⌘/Ctrl Z pour annuler');return}}}
 if(src[0]!=='todo'&&msel.size>1&&msel.has(t.id)){const grp=mselOrdered([...msel]);msel.clear();renderMsel();return dropGroup(grp,z,dz,e)}
 if(dz==='cal'){const dd=z.dataset.day||cur,dt=parseYmd(dd);dt.setMinutes(calMinute(z,e.clientY));t.pinned=true;if(t.day!==dd)t.order=nextOrder(dd);const p=setBlock(t,dt,true);syncOrder(dd);save();render();await p;return}
 if(z.dataset.pz){const to=z.dataset.pz;moveTask(t.id,to);toast(to==='backlog'?'Dans Plus tard':'Repoussée au '+fmtDay(to,{weekday:'long',day:'numeric',month:'short'}));if(ritual)renderRitual();return}
 if(dz==='backlog'){if(dragSched&&$('#main').contains(z)){dragSched=false;render();toast('Toujours planifiée : menu › Plus tard pour lui retirer sa date');return}if(t.day!==null){moveTask(t.id,'backlog');toast('Renvoyée dans Plus tard')}else render();return}
 if(dz.startsWith('proj:')){projDrop([t],z,dz.slice(5),e);return}
 if(dz.startsWith('day:')){
  const day=dz.slice(4),hit=z.querySelector('.card.dropbefore,.card.dropafter')||e.target.closest('.card:not(.lvhole)')||((z.dataset.drop||'').startsWith('day:')&&(nearCard(z,e.clientY)||{}).c)||null,after=hit&&(hit.classList.contains('dropafter')||(!hit.classList.contains('dropbefore')&&!e.target.closest('.card')&&!hit.classList.contains('dropbefore')&&nearCard(z,e.clientY)&&nearCard(z,e.clientY).cls==='dropafter')),before=hit;document.querySelectorAll('.dropbefore,.dropafter').forEach(x=>x.classList.remove('dropbefore','dropafter'));
  if(t.day!==day)moveTask(t.id,day,true);
  if(src[0]==='blk'&&t.block){if(flowOn()){t.pinned=false;toast('Créneau libéré : la tâche suit l’ordre de la liste')}else{clearBlock(t,true);toast('Retiré de l’agenda')}}
  if(before&&before.dataset.id!==t.id){const b=T(before.dataset.id);if(b&&b.day===day){t.order=b.order+(after?.5:-.5);renorm(day)}}
  recLearn(t);
  if(!flowOn()&&reflow(day))toast('Agenda réorganisé selon le nouvel ordre');else if(z.dataset.drop==='today'&&view!=='today')toast('Pour aujourd’hui · ⌘/Ctrl Z pour annuler');
  save();render();
 }
});

// carte la plus proche du pointeur dans une liste (dépôt dans un interstice ou sous la dernière)
function nearCard(z,y){const cs=[...z.querySelectorAll('.card[data-id]')].filter(c=>!c.classList.contains('dragging')&&c.offsetParent&&!c.closest('.donegrp'));if(!cs.length)return null;for(const c of cs){const r=c.getBoundingClientRect();if(y<r.top+r.height/2)return{c,cls:'dropbefore'}}return{c:cs[cs.length-1],cls:'dropafter'}}
// dépôt dans la liste d'un projet : même geste que dans une journée (la tâche rejoint le projet à l'endroit du trait)
function projDrop(ts,z,pid,e){if(!proj(pid))return;{const no=ts.filter(t=>!canProj(t));if(no.length){toast(NOPROJ_MSG);ts=ts.filter(canProj);if(!ts.length){render();return}}}const nc=nearCard(z,e.clientY),hit=z.querySelector('.card.dropbefore,.card.dropafter')||(nc&&nc.c)||null,after=hit&&(hit.classList.contains('dropafter')||(!hit.classList.contains('dropbefore')&&nc&&nc.c===hit&&nc.cls==='dropafter'));
 document.querySelectorAll('.dropbefore,.dropafter').forEach(x=>x.classList.remove('dropbefore','dropafter'));
 const n0=ts.filter(t=>t.proj!==pid).length;ts.forEach(t=>{t.proj=pid;autoCat(t)});
 const xs=projTasks(pid).filter(x=>!ts.includes(x)),b=hit&&T(hit.dataset.id);let i=b&&!ts.includes(b)?xs.indexOf(b)+(after?1:0):xs.length;if(i<0)i=xs.length;
 xs.splice(i,0,...ts);xs.forEach((x,k)=>x.po=k);save();render();if(n0)toast((ts.length>1?ts.length+' tâches ajoutées':'Ajoutée')+' au projet « '+proj(pid).name+' »')}
// glisser plusieurs tâches sélectionnées d'un coup
async function dropGroup(grp,z,dz,e){
 const n=grp.length,ts=grp.map(T);
 if(dz==='cal'){const dd=z.dataset.day||cur,dt=parseYmd(dd);dt.setMinutes(calMinute(z,e.clientY));let at=+dt;
  ts.forEach(t=>{t.pinned=true;if(t.day!==dd){moveTask(t.id,dd,true);t.order=nextOrder(dd)}setBlock(t,new Date(at),true);at+=((t.est||30)*60000)});syncOrder(dd);save();render();toast(n+' tâches placées à la suite');return}
 if(dz.startsWith('proj:')){projDrop(ts,z,dz.slice(5),e);return}
 const to=z.dataset.pz||(dz==='backlog'?'backlog':dz.startsWith('day:')?dz.slice(4):null);if(!to)return;
 if(z.dataset.pz||dz==='backlog'){ts.forEach(t=>{if(to==='backlog')t.roll=0;moveTask(t.id,to,true)});save();render();toast(to==='backlog'?n+' tâches dans Plus tard':n+' tâches repoussées au '+fmtDay(to,{weekday:'long',day:'numeric',month:'short'}));if(ritual)renderRitual();return}
 const day=to,nc=nearCard(z,e.clientY),hit=e.target.closest('.card')||z.querySelector('.card.dropbefore,.card.dropafter')||(nc&&nc.c)||null,after=hit&&(hit.classList.contains('dropafter')||(!hit.classList.contains('dropbefore')&&nc&&nc.c===hit&&nc.cls==='dropafter'));document.querySelectorAll('.dropbefore,.dropafter').forEach(x=>x.classList.remove('dropbefore','dropafter'));
 ts.forEach(t=>{if(t.day!==day)moveTask(t.id,day,true)});
 const b=hit&&!grp.includes(hit.dataset.id)&&T(hit.dataset.id);
 if(b&&b.day===day){const base=b.order+(after?.5:-.5);ts.forEach((t,i)=>t.order=base+(i-n/2)*0.001);renorm(day)}
 if(!flowOn())reflow(day);save();render();toast(n+' tâches déplacées · ⌘/Ctrl Z pour annuler');
}
/* ---------- interactions fluides liste ↔ agenda ---------- */
const KEYS=[['A','Ajouter (une tâche, plusieurs lignes, ou ✦ un plan) · aussi ⌘K'],['G','Le Génie, là où tu es'],['M','Que faire maintenant ? (selon l’heure)'],['T','Aujourd’hui'],['N','Un jour ⇄ plusieurs jours (tablette et plus)'],['B','Plus tard'],['H','Habitudes'],['P','Planifier la journée'],['O','Clôturer la journée'],['F','Focus'],['K','Pause du minuteur'],['J','Liste ⇄ grand agenda'],['⇧ Espace','Revenir à aujourd’hui'],['⇧ ← →','Jour précédent / suivant'],['↑ ↓','Choisir une tâche'],['C','Cocher la tâche (aussi dans le focus)'],['Espace','Minuteur de la tâche'],['S','La mettre aujourd’hui'],['D','La reporter d’un jour'],['Z','Plus tard (⇧Z : en tête)'],['X','La placer dans l’agenda (⌘X : l’en retirer)'],['Q','Catégorie (⇧Q : celle suggérée)'],['W','Durée prévue'],['E','Temps passé'],['!','Priorité'],['@','Date'],['V','Ajouter une sous-tâche'],['⌘D','Dupliquer'],['⌘ ↑ ↓','Monter / descendre (⇧ : tout en haut / en bas)'],['Entrée','Ouvrir la tâche'],['⌘Z','Annuler'],['⇧L','Mode sombre'],['< >','Masquer / afficher les volets'],['?','Cette liste']];
function showKeys(){showModal(`<div class="rit"><h2>Raccourcis clavier</h2><div class="keys" style="margin-top:12px">${KEYS.map(([k,l])=>`<kbd>${k}</kbd><span>${l}</span>`).join('')}</div><div class="mfoot"><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" data-tips ${lsGet('diem.tips')==='off'?'':'checked'} style="width:auto;min-height:0">Rappels réguliers en bas de l’écran</label><span class="sp"></span><button class="pri" data-act="close">OK</button></div></div>`)}
let tipI=0;
function renderTip(){const el=$('#tip');if(!el)return;if(lsGet('diem.tips')==='off'||innerWidth<=760){el.innerHTML='';return}const [k,l]=KEYS[tipI%KEYS.length];el.innerHTML=`<span>Raccourci</span><kbd>${k}</kbd><span>${l}</span>`;tipI++}
setInterval(renderTip,20000);setTimeout(renderTip,1500);
function toggleLayout(){layout=layout==='cal'?'tasks':'cal';lsSet('diem.layout',layout);scrolledBig=false;if(view!=='today')view='today';if(layout==='cal')sideTab='cal';render();toast(layout==='cal'?'Grand agenda au centre, tâches à droite':'Liste au centre, agenda à droite')}
function closePop(){const p=$('#pop');if(p)p.remove()}
function estMenu(t,el){
 closePop();const r=el.getBoundingClientRect(),p=document.createElement('div');p.id='pop';
 p.className='durpop';p.setAttribute('role','listbox');p.setAttribute('aria-label','Durée estimée');
 p.innerHTML=durOpts(t.est).map(v=>`<button class="durit${t.est===v?' on':''}" role="option" aria-selected="${t.est===v}" data-act="setest" data-id="${t.id}" data-v="${v}">${fmtMin(v)}</button>`).join('');
 document.body.appendChild(p);const w=130;const on=p.querySelector('.on')||p.querySelector('[data-v="30"]');if(on)p.scrollTop=on.offsetTop-p.clientHeight/2+on.offsetHeight/2;p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';p.style.top=Math.min(innerHeight-p.offsetHeight-8,r.bottom+6)+'px';
}
document.addEventListener('click',e=>{if(!e.target.closest('#pop')&&!e.target.closest('[data-act="estmenu"]'))closePop()},true);
document.addEventListener('mouseover',e=>{
 const el=e.target.closest('.card[data-id],.blk[data-id]');document.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));
 if(!el)return;const id=el.dataset.id;document.querySelectorAll(`.card[data-id="${id}"],.blk[data-id="${id}"]`).forEach(x=>{if(x!==el)x.classList.add('hl')});
});
let adz=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-adrz]');
 // le créneau entier se glisse aussi (comme une tâche) ; les poignées en haut et en bas changent le début et la fin
 const body=!h&&e.button===0&&!e.target.closest('a,button')?e.target.closest('.ev.allday[data-adday]'):null;if(!h&&!body)return;
 const el=h?h.closest('.ev.allday'):body,d=h?h.dataset.day:body.dataset.adday,sg=(jobSegs(d,true).find(x=>x.allday))||{s:8,e:18};
 if(h){e.preventDefault();e.stopPropagation()}
 adz={el,d,w:h?h.dataset.adrz:'m',y:e.clientY,top:el.offsetTop,h:el.offsetHeight,s:sg.s,e:sg.e};(h||body).setPointerCapture&&(h||body).setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!adz)return;if(adz.w==='m'&&adz.ns==null&&Math.abs(e.clientY-adz.y)<5)return;const dh=Math.round((e.clientY-adz.y)/PX*4)/4;let s=adz.s,en=adz.e;if(adz.w==='m'){const len=adz.e-adz.s;s=Math.max(0,Math.min(24-len,adz.s+dh));en=s+len;adz.el.classList.add('moving')}else if(adz.w==='s')s=Math.max(0,Math.min(en-.5,adz.s+dh));else en=Math.min(24,Math.max(s+.5,adz.e+dh));adz.ns=s;adz.ne=en;const top=adz.top+(s-adz.s)*PX,hh=(en-s)*PX;adz.el.style.top=top+'px';adz.el.style.height=hh+'px';const sm=adz.el.querySelector('small');if(sm)sm.textContent='journée entière · '+hShort(s)+'–'+hShort(en)});
document.addEventListener('pointerup',()=>{if(!adz)return;const a=adz;adz=null;a.el.classList.remove('moving');if(a.ns==null||(a.ns===a.s&&a.ne===a.e)){return}const pre=undoSnap();S.days[a.d]=Object.assign(S.days[a.d]||{},{ad:{s:a.ns,e:a.ne}});undoCommit(pre,'adjob');save();render();queueFlow();toast('Journée entière : '+hShort(a.ns)+'–'+hShort(a.ne)+' ce jour-là · ⌘/Ctrl Z pour annuler')});
// 10/12 : une indisponibilité récurrente se comporte comme une tuile de travail : on la glisse, on tire ses poignées ; le changement ne vaut que pour CE jour (S.uaDay)
let uaz=null,uaSwallow=0;
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const h=e.target.closest('[data-uarz]'),tile=!h&&!e.target.closest('a,button')?e.target.closest('.ev.ua[data-uak]'):null;if(!h&&!tile)return;
 const el=h?h.closest('.ev.ua'):tile,k=el.dataset.uak,ev=findEvByKey(k);if(!ev||!ev._ua)return;
 const hh=x=>{const a=new Date(x);return a.getHours()+a.getMinutes()/60};
 if(h){e.preventDefault();e.stopPropagation()}
 uaz={el,k,w:h?h.dataset.uarz:'m',y:e.clientY,top:el.offsetTop,s:hh(ev.start.dateTime),e:hh(ev.end.dateTime),ev};(h||tile).setPointerCapture&&(h||tile).setPointerCapture(e.pointerId)},true);
document.addEventListener('pointermove',e=>{if(!uaz)return;if(uaz.ns==null&&Math.abs(e.clientY-uaz.y)<5)return;const dh=Math.round((e.clientY-uaz.y)/PX*4)/4;let s=uaz.s,en=uaz.e;
 if(uaz.w==='m'){const len=uaz.e-uaz.s;s=Math.max(0,Math.min(24-len,uaz.s+dh));en=s+len;uaz.el.classList.add('moving')}else if(uaz.w==='s')s=Math.max(0,Math.min(en-.25,uaz.s+dh));else en=Math.min(24,Math.max(s+.25,uaz.e+dh));
 uaz.ns=s;uaz.ne=en;uaz.el.style.top=(uaz.top+(s-uaz.s)*PX)+'px';uaz.el.style.height=((en-s)*PX)+'px';const sm=uaz.el.querySelector('small');if(sm)sm.textContent=hShort(s)+'–'+hShort(en)});
document.addEventListener('pointerup',()=>{if(!uaz)return;const a=uaz;uaz=null;a.el.classList.remove('moving');if(a.ns==null||(a.ns===a.s&&a.ne===a.e))return;uaSwallow=Date.now();
 const u=(S.unavail||[]).find(x=>x.id===a.ev._ua);if(!u)return;const pre=undoSnap(),hm2=v=>{const m=Math.round(v*60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 S.uaDay=S.uaDay||{};S.uaDay[u.id+'|'+a.ev._day]={s:hm2(a.ns),e:hm2(a.ne)};undoCommit(pre,'ua');save();render();queueFlow();toast((u.label||'Indisponibilité')+' : '+hShort(a.ns)+'–'+hShort(a.ne)+' ce jour-là seulement · ⌘/Ctrl Z pour annuler')});
document.addEventListener('click',e=>{if(Date.now()-uaSwallow<400&&e.target.closest('.ev.ua')){e.preventDefault();e.stopPropagation()}},true);
// Plusieurs jours : un double clic sur un jour (hors tâche, champ, bouton) ouvre la vue de cette journée
document.addEventListener('dblclick',e=>{const c=e.target.closest&&e.target.closest('.week.multi .wcol[data-day]');if(!c||e.target.closest('.card,.evrow,form,input,button,select,textarea,a,[data-act]'))return;
 const d=c.dataset.day;pickDay(d);setMulti(false);render()});
document.addEventListener('dblclick',e=>{const b=e.target.closest('.ev.ua[data-uak]');if(!b)return;const ev=findEvByKey(b.dataset.uak);if(ev&&ev._ua&&S.uaDay&&S.uaDay[ev._ua+'|'+ev._day]){const pre=undoSnap();delete S.uaDay[ev._ua+'|'+ev._day];undoCommit(pre,'ua');save();render();queueFlow();toast('Horaires habituels rétablis')}});
document.addEventListener('dblclick',e=>{const b=e.target.closest('.ev.allday[data-adday]');if(!b)return;const d=b.dataset.adday;if(S.days[d]&&S.days[d].ad){const pre=undoSnap();delete S.days[d].ad;undoCommit(pre,'adjob');save();render();toast('Horaires par défaut rétablis')}});
let rz=null;
document.addEventListener('pointerdown',e=>{
 const h=e.target.closest('[data-rz]');if(!h)return;e.preventDefault();e.stopPropagation();
 const blk=h.closest('.blk'),t=T(h.dataset.rz);if(!t||!t.block)return;blk.draggable=false;
 rz={t,blk,y:e.clientY,h:blk.offsetHeight,start:new Date(t.block.start)};h.setPointerCapture&&h.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{if(!rz)return;const nh=Math.max(PX/4,rz.h+(e.clientY-rz.y));const m=Math.max(15,Math.round(nh/PX*60/15)*15);rz.blk.style.height=(m/60*PX)+'px';rz.m=m;const sm=rz.blk.querySelector('small');if(sm){const end=new Date(rz.start.getTime()+m*60000);sm.textContent=hm(rz.start)+'–'+hm(end)+' · '+fmtMin(m)}});
document.addEventListener('pointerup',()=>{if(!rz)return;const {t,m}=rz;rz=null;if(m&&m!==t.est){setEst(t,m);toast('Durée : '+fmtMin(m))}else render()});
// rafraîchissement régulier de l'agenda Google
setInterval(()=>{if(!document.hidden&&gTok()&&$('#modal').classList.contains('hidden')){const a=document.activeElement;if(a&&a.matches('input,textarea'))return;multiOn()?ensureRange(mFrom,mTo,true):ensureRange(cur,cur,true)}},5*60*1000);

setInterval(liveTick,30000);setTimeout(liveTick,3000);
setInterval(gSilent,60000);setTimeout(gSilent,2000);
/* ---------- palette de commandes (Cmd+K) et recherche globale ---------- */
let pal=null;
function palItems(q){
 const out=[],ql=norm(q).trim();
 const cmds=[['Aujourd’hui','go:today'],['Plusieurs jours (N)','multi'],['Braindump','go:dump'],['Plus tard','go:backlog'],['Revue : semaine et projets','go:objectives'],['Projets & Routines','go:projects'],['Arbre des catégories','go:tree'],['Revue : statistiques','go:stats'],['Figer ou libérer la journée','freeze'],['Réglages','go:settings'],['Planifier ma journée','plan'],['Clôturer la journée','shutdown'],['Focus sur la prochaine tâche','focus'],['Inverser liste et grand agenda','layout'],['Planifier la semaine','weekplan'],['Revue de la semaine','weekreview'],['Nouvelle routine','recnew'],...(S.recurring||[]).filter(r=>r.rule==='manual').map(t=>['Ajouter « '+t.title+' » aujourd’hui','rtd:'+t.id])];
 const cmdHit=ql&&cmds.some(([l])=>norm(l).startsWith(ql));
 if(cmdHit)cmds.filter(([l])=>norm(l).includes(ql)).slice(0,6).forEach(([l,k])=>out.push({k,label:l,grp:'Commandes'}));
 if(ql){
  const d=dateWord(ql.replace(/^(aller a|aller au|au|le)\s+/,''));if(d)out.unshift({k:'day:'+d,label:'Aller au '+fmtDay(d),grp:'Aller'});
  out.push({k:'new',label:'Créer la tâche « '+q.trim()+' »',grp:'Créer',hint:'Entrée'});
  out.push({k:'dump',label:'Ajouter au braindump',grp:'Créer'});
  if(aiOn())out.push({k:'ask',label:'Demander à Génie : « '+q.trim()+' »',grp:'Créer'});
 }
 if(!cmdHit)cmds.filter(([l])=>!ql||norm(l).includes(ql)).slice(0,ql?6:14).forEach(([l,k])=>out.push({k,label:l,grp:'Commandes'}));
 if(ql.length>=2){
  S.tasks.filter(t=>norm(t.title+' '+(t.notes||'')+' '+t.subtasks.map(x=>x.t).join(' ')).includes(ql)).sort((a,b)=>(a.done-b.done)||((b.day||'')>(a.day||'')?1:-1)).slice(0,8)
   .forEach(t=>out.push({k:'task:'+t.id,label:(t.done?'✓ ':'')+t.title,hint:t.day?fmtDay(t.day,{day:'numeric',month:'short'}):'Plus tard',grp:'Tâches'}));
  const seen=new Set();(S.archive||[]).filter(a=>norm(a.t).includes(ql)).sort((a,b)=>a.d<b.d?1:-1).filter(a=>{const k=norm(a.t).trim();if(seen.has(k))return false;seen.add(k);return true}).slice(0,8)
   .forEach(a=>out.push({k:'arch:'+a.id,label:a.t,hint:fmtDay(a.d,{day:'numeric',month:'short',year:'2-digit'})+(a.a?' · '+fmtMin(a.a/60):''),grp:'Historique'}));
 }
 return out;
}
function closePal(){pal=null;const el=$('#pal');if(el)el.classList.add('hidden')}
function renderPal(){if(!pal)return;const items=palItems(pal.q);pal.items=items;pal.sel=Math.min(pal.sel,Math.max(0,items.length-1));let g='';
 $('#pallist').innerHTML=items.map((it,i)=>{const h=it.grp!==g?`<div class="palgrp">${esc(it.grp)}</div>`:'';g=it.grp;return h+`<div class="palit${i===pal.sel?' on':''}" data-pal="${i}"><span>${esc(it.label)}</span>${it.hint?`<small>${esc(it.hint)}</small>`:''}</div>`}).join('')||'<div class="palgrp">Aucun résultat</div>';
 const on=$('#pallist .on');if(on)on.scrollIntoView({block:'nearest'})}
function runPal(it){
 if(!it)return;const q=pal?pal.q.trim():'';closePal();const k=it.k;
 if(k.startsWith('go:'))return go(k.slice(3));
 if(k.startsWith('day:')){cur=k.slice(4);return go('today')}
 if(k.startsWith('task:')){const t=T(k.slice(5));if(t){if(t.day){pickDay(t.day,t.id);if(view!=='today')view='today';render()}openTask(t.id)}return}
 if(k.startsWith('arch:')){const a=(S.archive||[]).find(x=>x.id===k.slice(5));if(a)showModal(`<div class="rit"><h2>${esc(a.t)}</h2><p class="lead">Terminée le ${fmtDay(a.d)}${a.a?' · '+fmtMin(a.a/60)+' passées':''}${a.e?' · '+fmtMin(a.e)+' estimées':''}${ch(a.c)?' · '+esc(ch(a.c).name):''}${a.o?' · objectif « '+esc(a.o)+' »':''}</p><div class="mfoot"><button class="ghost" data-act="close">Fermer</button><span class="sp"></span><button class="pri" data-act="archcopy" data-id="${esc(a.id)}">Refaire aujourd’hui</button></div></div>`);return}
 if(k.startsWith('tpl:'))return applyTpl(k.slice(4),today());
 if(k.startsWith('rtd:')){const r=(S.recurring||[]).find(x=>x.id===k.slice(4));if(r){routineToday(r);save();render();toast('« '+r.title+' » ajoutée à aujourd’hui')}return}
 if(k==='new'){const t=addTask(q,view==='backlog'?null:cur);if(t)toast('Tâche créée'+(t.day?' le '+fmtDay(t.day,{weekday:'long',day:'numeric'}):' dans Plus tard'));return}
 if(k==='dump'){S.dump=(S.dump?S.dump.replace(/\s*$/,'')+'\n':'')+q;save();toast('Ajouté au braindump');return}
 if(k==='ask'){sideTab='ai';document.body.classList.add('side-open');return aiAsk(q,false)}
 if(k==='plan')return startRitual('plan',cur);if(k==='shutdown')return startRitual('shutdown',cur>today()?today():cur);if(k==='weekplan')return startRitual('weekplan',cur);if(k==='weekreview')return startRitual('weekreview',cur);
 if(k==='multi'){if(innerWidth<768)return toast('Plusieurs jours : à partir de la largeur tablette');return setMulti(view==='today'&&layout!=='cal'?!multi:true)}
 if(k==='focus'){const t=dayTasks(cur).find(t=>!t.done);return t?openFocus(t.id):toast('Aucune tâche à faire')}
 if(k==='freeze'){const d=cur;S.days[d]=Object.assign(S.days[d]||{},{frozen:!(S.days[d]||{}).frozen});save();render();return toast(S.days[d].frozen?'Journée figée':'Journée libérée')}
 if(k==='layout')return toggleLayout();if(k==='tplnew')return editTpl('');if(k==='recnew'){go('habits');return setTimeout(()=>{const b=document.querySelector('[data-act="recnew"]');if(b)b.click()},50)}
}
document.addEventListener('input',e=>{if(e.target.id==='palq'&&pal){pal.q=e.target.value;pal.sel=0;renderPal()}});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(ad)closeModal();else{if(!$('#modal').classList.contains('hidden'))closeModal();openAdd(cur)}return}
 if(!pal)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closePal();return}
 if(e.key==='ArrowDown'){e.preventDefault();pal.sel=Math.min(pal.sel+1,(pal.items||[]).length-1);renderPal()}
 else if(e.key==='ArrowUp'){e.preventDefault();pal.sel=Math.max(0,pal.sel-1);renderPal()}
 else if(e.key==='Enter'){e.preventDefault();runPal((pal.items||[])[pal.sel])}
},true);
document.addEventListener('click',e=>{const it=e.target.closest('[data-pal]');if(it&&pal){runPal(pal.items[+it.dataset.pal]);return}if(pal&&e.target.id==='pal')closePal()});

/* ---------- clavier ---------- */
// sélection et rangement au clavier : Maj+↑↓ étend la sélection, ⌘/Ctrl+A tout sélectionner, Alt+↑↓ déplace la tâche, Suppr efface la sélection
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select,[contenteditable]')||!$('#modal').classList.contains('hidden')||focusOn||focusNext)return;
 if(!['today','backlog','projects'].includes(view))return;
 const cs=kbCards(),ids=cs.map(c=>c.dataset.id);if(!ids.length)return;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='a'){e.preventDefault();mselReset('task');ids.forEach(id=>{const t=T(id);if(t&&!t.done)msel.add(id)});renderMsel();return}
 if(e.shiftKey&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();mselReset('task');const i=ids.indexOf(kbSel),j=i<0?0:Math.max(0,Math.min(ids.length-1,i+(e.key==='ArrowDown'?1:-1)));if(i>=0)msel.add(ids[i]);msel.add(ids[j]);kbSel=ids[j];mselAnchor=mselAnchor||ids[i<0?j:i];renderMsel();kbShow();return}
 if((e.altKey||e.metaKey||e.ctrlKey)&&(e.key==='ArrowDown'||e.key==='ArrowUp')&&kbSel){e.preventDefault();const t=T(kbSel);if(!t)return;const sib=ids.map(T).filter(x=>x&&x.day===t.day&&!x.done),i=sib.indexOf(t);let j=i+(e.key==='ArrowDown'?1:-1);if(e.shiftKey&&!e.altKey)j=e.key==='ArrowDown'?sib.length-1:0;if(i<0||j<0||j>=sib.length||j===i)return;if(e.shiftKey&&!e.altKey){const pre=undoSnap();t.order=e.key==='ArrowDown'?sib[sib.length-1].order+1:sib[0].order-1;if(t.day){renorm(t.day);recLearn(t);if(!flowOn())reflow(t.day)}undoCommit(pre,'kbmove');save();render();return}const pre=undoSnap();const o=sib[j].order;sib[j].order=t.order;t.order=o;if(t.day){renorm(t.day);recLearn(t);if(!flowOn())reflow(t.day)}undoCommit(pre,'kbmove');save();render();return}
 if((e.key==='Delete'||e.key==='Backspace')&&msel.size&&!e.metaKey){e.preventDefault();const pre=undoSnap();mselAct('del');undoCommit(pre,'mselact');return}
});
document.addEventListener('keydown',e=>{if(e.target.dataset&&e.target.dataset.keep==='ai'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.target.form.requestSubmit()}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('#modal').classList.contains('hidden'))closeModal();else if(focusOn){focusMin=focusOn;focusOn=null;renderFocus();render()}else if(focusNext){focusNext=null;renderFocus()}else document.body.classList.remove('side-open');return}
 // dans le focus, C coche (la sous-tâche en cours, sinon la tâche), comme C dans la liste
 if(focusOn&&e.key.toLowerCase()==='c'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,textarea,select,[contenteditable]')&&$('#modal').classList.contains('hidden')){const b=document.querySelector('#focus .fdonebox .fchk');if(b){e.preventDefault();b.click()}return}
 if(e.target.matches('input,textarea,select')||focusOn||focusNext||!$('#modal').classList.contains('hidden'))return;
 if((e.metaKey||e.ctrlKey)&&!(['d','x','enter'].includes(e.key.toLowerCase())&&kbSel))return;
 if(e.altKey)return;
 const k=e.key.toLowerCase();
 if(kbList(e))return;
 if(e.metaKey||e.ctrlKey)return;
 if(e.shiftKey&&e.code==='Space'){e.preventDefault();cur=today();go('today');return}
 if(e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const s=e.key==='ArrowLeft'?-1:1;cur=addDays(cur,s);if(view!=='today')go('today');else{render();daySlide(s)}return}
 if(e.shiftKey&&k==='l'){const dk=document.documentElement.dataset.mode==='dark'||(!document.documentElement.dataset.mode&&matchMedia('(prefers-color-scheme: dark)').matches);S.settings.mode=dk?'light':'dark';applyLook();save();return}
 if(e.key==='<'){paneTog('nav');return}if(e.key==='>'){paneTog('side');return}
 if(k==='a'){e.preventDefault();openAdd(view==='backlog'?null:cur)}
 else if(k==='n'&&innerWidth>=768){setMulti(view==='today'&&layout!=='cal'?!multi:true)}
 else if(k==='t'){cur=today();go('today')}
 else if(k==='j'){toggleLayout()}
 else if(k==='g'){e.preventDefault();genieHere()}
 else if(k==='m'&&!e.metaKey&&!e.ctrlKey){e.preventDefault();gnSkip.clear();gnSheet()}
 else if(k==='h')go('habits');
 else if(k==='k'){if(S.running){stopTimer();render();renderFocus();toast('Pause')}}
 else if(e.key==='?'){showKeys()}
 else if(e.key==='/'){e.preventDefault();openAdd(cur)}
 else if(k==='b')go('backlog');else if(k==='r')go('review');
 else if(k==='p')startRitual('plan',cur);else if(k==='o')startRitual('shutdown',cur>today()?today():cur);
 else if(k==='f'){const t=(kbSel&&T(kbSel)&&!T(kbSel).done)?T(kbSel):dayTasks(cur).find(t=>!t.done);if(t)openFocus(t.id)}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight')dayStep(e.key==='ArrowLeft'?-1:1);
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('brand')){e.preventDefault();e.target.click()}});

// annuler la remise à zéro du minuteur (Ctrl/⌘+Z dans les 10 s)
let timerUndo=null;
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input.subname')){e.preventDefault();e.target.blur();return}if(e.code!=='Space'||e.target.matches('input,textarea,select,[contenteditable]'))return;
 // un bouton de la page qui a gardé la main (après un clic) ne vole pas l'Espace ; dans le focus, une fenêtre ou la palette, il garde son rôle
 if(e.target.matches('button,[role=button]')&&(e.target.closest('#modal,#focus,#pal,#pop')||!e.target.closest('#main,#nav,#side,#phonebar,header')))return;
 // en grand, ou réduit en pastille (fenêtre fermée) : Espace met en pause et relance
 if(!focusOn&&kbSel&&T(kbSel)&&['today','backlog','projects'].includes(view))return;
 const big=focusOn&&!$('#focus').classList.contains('hidden');
 // dans le focus : pause / reprise. Ailleurs (accueil…) : Espace lance le focus de la tâche en cours (sinon la prochaine à faire)
 if(big){e.preventDefault();const id=focusOn;if(S.running&&S.running.taskId===id){stopTimer();render()}else startTimer(id);renderFocus();renderMini();return}
 if(focusOn||focusNext||!$('#modal').classList.contains('hidden')||(typeof pal!=='undefined'&&pal))return;
 const run=S.running&&T(S.running.taskId),t=(run&&!run.done&&run)||(focusMin&&T(focusMin)&&!T(focusMin).done&&T(focusMin))||focusNextTask(null);
 e.preventDefault();if(t)openFocus(t.id);else toast('Aucune tâche à faire aujourd’hui')});
function undoTimer(){if(!timerUndo)return;const t=T(timerUndo.id);if(t){t.actual=timerUndo.a;if(timerUndo.run)startTimer(t.id);save();renderFocus();render();toast('Minuteur rétabli')}timerUndo=null}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&!e.target.matches('input,textarea')){if(timerUndo&&Date.now()-timerUndo.at<15000)undoTimer();else undoPop();e.preventDefault()}});


// petite récompense visuelle quand une tâche est cochée
function celebrate(id){requestAnimationFrame(()=>{document.querySelectorAll(`[data-id="${id}"] .chk, .chk[data-id="${id}"]`).forEach(c=>{c.classList.remove('burst');void c.offsetWidth;c.classList.add('burst');setTimeout(()=>c.classList.remove('burst'),700)});const r=document.querySelector('.dayring');if(r){r.classList.remove('bump');void r.offsetWidth;r.classList.add('bump')}})}

// cocher à la chaîne : après une coche, la case de la tâche suivante revient exactement sous le curseur
function keepUnder(b){
 const card=b.closest('.card'),list=card&&card.parentElement;if(!card||!list||!$('#main').contains(card))return()=>{};
 const undone=[...list.querySelectorAll(':scope > .card:not(.done)')],ix=undone.indexOf(card),y0=b.getBoundingClientRect().top;
 return ()=>{const nl=$('#main').querySelectorAll('.list > .card:not(.done) .chk'),nx=nl[ix];if(ix<0||!nx)return;
  const d=nx.getBoundingClientRect().top-y0;if(Math.abs(d)<1)return;const m=$('#main');
  if(d>0||m.scrollTop+d>=0){m.scrollTop+=d}else{const l=nx.closest('.list');l.style.paddingTop=(parseFloat(getComputedStyle(l).paddingTop)||0)+(-d-m.scrollTop)+'px';m.scrollTop=0}}
}

// ---------- annuler partout : Ctrl/⌘ Z revient avant la dernière action sur les tâches ----------
const UNDO_ACTS=new Set(['reckind','setproj','subtotask','splitday','rectoday','recnew','rectohab','recdel','projdelgo','toproj','projcat','mvtop','mvbottom','ssugadd','sugadd','dumptotasks','mselact','rmsheet','toggle','ritdone','rm','mv','sheetmv','rolltomorrow','rolldrop','tobacklog','setprio','setwhere','keep','phare','rollover','dur','setjob','focusdone','focussubdone','subt','subd','projadd','aiapply','aiapplyall','aiok','refineok']);
let undoStack=[];
const UNDO_C=['tasks','projects','recurring','habits','unavail'],UNDO_M=['days','uaDay'];
const undoSnap=()=>{const o={};for(const c of UNDO_C)o[c]=S[c]||[];for(const c of UNDO_M)o[c]=S[c]||{};return JSON.stringify(o)};
function undoCommit(pre,a){const post=undoSnap();if(post===pre)return;undoStack.push({s:pre,p:post,a});if(undoStack.length>30)undoStack.shift()}
const UNDO_LBL={subtotask:'sous-tâche devenue tâche',ua:'indisponibilité',kbmove:'déplacement',adjob:'journée entière',mselact:'sélection',toggle:'coche',ritdone:'coche',rm:'suppression',rolldrop:'suppression',mv:'déplacement',sheetmv:'déplacement',drop:'déplacement',rolltomorrow:'report',tobacklog:'backlog',setprio:'priorité',setwhere:'lieu',dur:'durée',setjob:'type de journée',focusdone:'tâche terminée',rollover:'report'};
// Annuler ne défait que ce que l'action a changé : ce qui est arrivé entre-temps (synchro, autre action) reste en place
function undoApply(pre,post){
 const days=new Set(),ix=a=>new Map((a||[]).map(x=>[x.id,x]));recs=new Set(),place=(t,a)=>{for(const f of AUTOF){if(a[f]===undefined)delete t[f];else t[f]=a[f]}};
 for(const c of UNDO_C){const A=ix(pre[c]),B=ix(post[c]),out=[...(S[c]||[])];
  for(const [id,b] of B)if(!A.has(id)){const i=out.findIndex(x=>x.id===id);if(i>=0)out.splice(i,1);if(c==='tasks')days.add(b.day)} // ajouté par l'action
  (pre[c]||[]).forEach((a,n)=>{const b=B.get(a.id);if(b&&jeq(bare(a),bare(b)))return;const i=out.findIndex(x=>x.id===a.id);
   if(c==='tasks'){days.add(a.day);if(b)days.add(b.day)}if(c==='recurring')recs.add(a.id);
   if(!b){if(i<0)out.splice(Math.min(n,out.length),0,a);return} // supprimé par l'action
   if(i<0)return; // supprimé depuis : on n'y touche pas
   const x=out[i]=Object.assign({},out[i]);for(const f of new Set([...Object.keys(a),...Object.keys(b)]))if(f!=='u'&&f!=='uu'&&f!=='ou'&&!jeq(a[f],b[f])){if(a[f]===undefined)delete x[f];else x[f]=a[f]}
   if(c==='tasks')place(x,a)});
  S[c]=out}
 // les voisines du même jour reprennent leur heure et leur ordre, sans toucher à leur contenu
 {const A=ix(pre.tasks);for(const t of S.tasks){const a=A.get(t.id);if(a&&a.day===t.day&&days.has(t.day)&&!t.done)place(t,a)}
  // la suite créée toute seule par une coche annulée (« N jours après ») s'en va avec elle
  if(recs.size)S.tasks=S.tasks.filter(t=>A.has(t.id)||!recs.has(t.recurId)||t.done||!recPristine(t))}
 for(const c of UNDO_M){const o=S[c]=Object.assign({},S[c]||{}),A=pre[c]||{},B=post[c]||{};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))if(!jeq(bare(A[k]),bare(B[k]))){if(A[k]===undefined)delete o[k];else o[k]=A[k]}}
}
function undoPop(){const u=undoStack.pop();if(!u){toast('Rien à annuler');return}undoApply(JSON.parse(u.s),JSON.parse(u.p));save();render();if(ritual)renderRitual();toast('Annulé ('+(UNDO_LBL[u.a]||'dernière action')+')')}
// ---------- clavier sur la liste : ↑↓ pour choisir, X ou Espace pour cocher, Entrée pour ouvrir, F pour le focus ----------
let kbSel=null;
function kbCards(){return [...document.querySelectorAll('#main .list > .card[data-id], #main .donegrp[open] .card[data-id]')]}
function kbShow(){document.querySelectorAll('#main .card.kbsel').forEach(c=>c.classList.remove('kbsel'));if(!kbSel)return;const c=document.querySelector(`#main .card[data-id="${kbSel}"]`);if(c){c.classList.add('kbsel');c.scrollIntoView({block:'nearest'})}else kbSel=null}
function kbList(e){if(!['today','backlog','projects'].includes(view))return false;const cs=kbCards();if(!cs.length)return false;const ids=cs.map(c=>c.dataset.id),i=ids.indexOf(kbSel);
 if((e.key==='ArrowDown'||e.key==='ArrowUp')&&e.shiftKey)return true;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const s=e.key==='ArrowDown'?1:-1;kbSel=ids[i<0?(s>0?0:ids.length-1):Math.max(0,Math.min(ids.length-1,i+s))];kbShow();return true}
 if(!kbSel||i<0)return false;
 const t=T(kbSel),k=e.key,K=k.toLowerCase(),card=cs[i],keepSel=()=>setTimeout(()=>{const n=kbCards().map(c=>c.dataset.id);if(!n.includes(kbSel))kbSel=n[Math.min(i,n.length-1)]||null;kbShow()},30);
 if(!t)return false;
 const act=(fn,msg)=>{e.preventDefault();const pre=undoSnap();fn();undoCommit(pre,'kb');save();render();if(msg)toast(msg+' · ⌘/Ctrl Z pour annuler');keepSel();return true};
 // Sunsama : C cocher, Espace minuteur, S aujourd'hui, D +1 jour, Z backlog, X agenda, ⌘X hors agenda, Q catégorie, W durée, E temps passé, ! priorité, @ date, V sous-tâche, ⌘D dupliquer, G Génie
 if(K==='c'&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const b=card.querySelector('.chk');if(b)b.click();keepSel();return true}
 if(e.code==='Space'&&!e.shiftKey){e.preventDefault();if(S.running&&S.running.taskId===t.id)stopTimer();else startTimer(t.id);render();renderMini&&renderMini();return true}
 if(K==='s'&&!e.metaKey&&!e.ctrlKey)return act(()=>moveTask(t.id,today(),true),'Aujourd’hui : '+t.title);
 if(K==='d'&&!e.metaKey&&!e.ctrlKey)return act(()=>moveTask(t.id,addDays(t.day&&t.day>=today()?t.day:today(),1),true),'Reportée d’un jour : '+t.title);
 if(K==='z'&&!e.metaKey&&!e.ctrlKey)return act(()=>{moveTask(t.id,'backlog',true);if(e.shiftKey){const o=S.tasks.filter(x=>!x.day&&!x.done&&x!==t).map(x=>x.order||0);t.order=(o.length?Math.min(...o):1)-1}},'Plus tard : '+t.title);
 if(K==='x'&&(e.metaKey||e.ctrlKey))return act(()=>clearBlock(t,true),'Retirée de l’agenda');
 if(K==='x'){e.preventDefault();const pre=undoSnap();if(!t.day)moveTask(t.id,cur,true);t.pinned=false;const n=flowOn()?(reflow(t.day),1):autoBox(t.day);undoCommit(pre,'kb');save();render();toast(n?'Placée dans l’agenda':'Pas de créneau libre assez long');keepSel();return true}
 if(K==='q'&&!e.shiftKey){e.preventDefault();const b=card.querySelector('[data-act="pickcat"]');if(b)b.click();return true}
 if(K==='q'&&e.shiftKey)return act(()=>{const c=catGuess(t.title)||(hasTree()?ruleFor(t.title):null);if(c)t.channel=c},'Catégorie suggérée');
 if(K==='w'){e.preventDefault();const b=card.querySelector('[data-act="estmenu"]');if(b)b.click();return true}
 if(k==='!'){return act(()=>{t.prio=t.prio==='high'?'':t.prio===''?'low':'high'},'Priorité '+({high:'normale','':'basse',low:'haute'})[t.prio||'']);}
 if(K==='e'||k==='@'||K==='v'){e.preventDefault();openTask(t.id);setTimeout(()=>{const sel=K==='e'?'[data-f="actual"],[data-f="act"]':k==='@'?'[data-f="day"]':'[data-keep="sub"],form[data-form="sub"] input';const el=document.querySelector('#modal '+sel);if(el){const d=el.closest('details');if(d)d.open=true;el.focus();if(el.showPicker&&k==='@')try{el.showPicker()}catch(x){}}},60);return true}
 if(K==='d'&&(e.metaKey||e.ctrlKey))return act(()=>{const c=newTask(Object.assign({},t,{id:uid(),done:false,doneAt:null,actual:0,block:null,pinned:false,recurId:null,habitId:null,subtasks:(t.subtasks||[]).map(x=>({id:uid(),t:x.t,d:false}))}));c.order=t.order+.5;S.tasks.push(c);if(c.day)renorm(c.day)},'Dupliquée');
 if(K==='g'){e.preventDefault();genieAsk('task','',t.id);return true}
 if(e.key==='Enter'){e.preventDefault();openTask(kbSel);return true}
 if(e.key==='Escape'){kbSel=null;kbShow();return true}
 return false}
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('[data-donegrp]'))uiDoneOpen=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-blf]')){blFilter=e.target.value;blApply()}});
// aperçu de ce que la saisie rapide a compris, sous le champ d'ajout
document.addEventListener('input',e=>{const i=e.target;if(!i.matches||!i.matches('form[data-form="add"] input'))return;const f=i.form;let p=f.querySelector('.qprev');if(!p){p=document.createElement('div');p.className='qprev';f.appendChild(p)}p.innerHTML=quickPreview(i.value)});

// fenêtre d'ajout : garder le titre tapé, Entrée pour ajouter, aperçu en direct
function adKeep(){const i=document.querySelector('[data-adtitle]');if(ad&&i)ad.title=i.value}
document.addEventListener('keydown',e=>{if(e.target.matches&&e.target.matches('[data-adtitle]')&&e.key==='Enter'&&!e.altKey){e.preventDefault();adKeep();addSubmit(e.shiftKey)}},true);
let adT=null;document.addEventListener('input',e=>{if(!e.target.matches||!e.target.matches('[data-adtitle]'))return;adKeep();{const as=document.querySelector('#sheet .addsugs');if(as&&e.target.value.trim())as.remove()}const p=e.target.parentElement.querySelector('.qprev');if(p)p.innerHTML=quickPreview(e.target.value);clearTimeout(adT);adT=setTimeout(()=>{if(ad&&document.activeElement&&document.activeElement.matches('[data-adtitle]'))renderAdd()},350)});
// ---------- volets : un bouton en haut à gauche (menu) et un en haut à droite (agenda) ----------
// un clic sur un bouton de volet ne lui laisse pas le focus : sinon la touche suivante (« > ») le rend visible à la place du logo
function paneTog(which){const a=document.activeElement;if(a&&a.classList&&a.classList.contains('paneltog')&&!a.matches(':focus-visible'))a.blur();if(innerWidth<=760){if(which==='side')document.body.classList.toggle('side-open');return}
 const hidden=document.body.classList.contains(which==='nav'?'hidenav':'hideside');lsSet('diem.p'+which,hidden?'show':'hide');applyPanes();scrolledBig=false;render()}

// fermer en cliquant à côté seulement si le clic a aussi COMMENCÉ à côté (une sélection de texte qui déborde ne ferme plus la fenêtre)
let downOnBackdrop=false;document.addEventListener('mousedown',e=>{downOnBackdrop=e.target.id==='modal'},true);

// ---------- multi-sélection : agir sur plusieurs tâches d'un coup ----------
let msel=new Set(),mselAnchor=null,lpMode=false,mselKind='task';
// les éléments qu'on peut sélectionner à plusieurs, par sorte : où les trouver à l'écran, s'ils existent encore
const MSELK={task:{sel:'#main .card[data-id]',id:c=>c.dataset.id,ok:id=>!!T(id)},
 proj:{sel:'#main section.proj[data-sid]',id:c=>c.dataset.sid,ok:id=>!!proj(id)},
 rec:{sel:'#main .recrow[data-sid]',id:c=>c.dataset.sid,ok:id=>(S.recurring||[]).some(r=>r.id===id)},
 hab:{sel:'#main .hbcard[data-hb]',id:c=>c.dataset.hb,ok:id=>!!H(id)},
 tpl:{sel:'#main .tpl[data-sid]',id:c=>c.dataset.sid,ok:id=>(S.templates||[]).some(x=>x.id===id)}};
const mselItem=el=>{const it=itemAt(el);return it&&MSELK[it.kind]&&(it.kind!=='task'||it.el.matches('.card'))?it:null};
function mselReset(kind){if(kind!==mselKind){msel.clear();mselKind=kind;mselAnchor=null}}
function mselClick(id,range,kind){mselReset(kind||'task');
 const K=MSELK[mselKind],ids=[...document.querySelectorAll(K.sel)].map(K.id);
 if(range&&mselAnchor&&ids.includes(mselAnchor)){const a=ids.indexOf(mselAnchor),b=ids.indexOf(id);ids.slice(Math.min(a,b),Math.max(a,b)+1).forEach(x=>msel.add(x))}
 else{if(msel.has(id))msel.delete(id);else msel.add(id);mselAnchor=id}
 renderMsel()}
function renderMsel(){
 const K=MSELK[mselKind];[...msel].forEach(id=>{if(!K.ok(id))msel.delete(id)});
 document.querySelectorAll('#main .msel').forEach(c=>c.classList.remove('msel'));
 document.querySelectorAll(K.sel).forEach(c=>{if(msel.has(K.id(c)))c.classList.add('msel')});
 let bar=$('#mselbar');if(!bar){bar=document.createElement('div');bar.id='mselbar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Actions sur la sélection');document.body.appendChild(bar)}
 if(!msel.size){bar.className='hidden';bar.innerHTML='';return}
 const B=(v,i,l,sh)=>`<button data-act="mselact" data-v="${v}" title="${l}" aria-label="${l}">${sh?'':ico(i)}<span class="ml">${l}</span>${sh?`<span class="ms">${sh}</span>`:''}</button>`;
 bar.className='';
 if(mselKind!=='task'){bar.innerHTML=`<b>${msel.size}<span class="mlw"> sélectionné${msel.size>1?'s':''}</span></b>${selActs(mselKind).map(([v,l,i])=>B(v,i,l)).join('')}${closeBtn('mselact',{v:'clear',t:'Tout désélectionner (Échap)'})}`;return}
 const tot=[...msel].map(T).filter(Boolean).reduce((x,t)=>x+(t.done?0:(t.est||0)),0);bar.innerHTML=`<b>${msel.size}<span class="mlw"> sélectionnée${msel.size>1?'s':''}</span>${tot?` <small>· ${fmtMin(tot)}</small>`:''}</b>${B('done','check','Cocher')}${B('today','sunrise','Aujourd’hui','Auj.')}${B('tomorrow','next','Demain','Demain')}${B('d3','next','Dans 2 jours','+3 j')}${B('nextw','calendar','Semaine prochaine','Sem. pro.')}${B('backlog','tray','Plus tard','Plus tard')}${B('top','addtop','En haut')}${B('bottom','addbottom','En bas')}<span class="mselprio">${PRIOS.map(([v,l])=>`<button data-act="mselact" data-v="p:${v}" title="Priorité ${l.toLowerCase()}" aria-label="Priorité ${l.toLowerCase()}">${flagSvg(v)}</button>`).join('')}</span>${B('del','trash','Supprimer')}${closeBtn('mselact',{v:'clear',t:'Tout désélectionner (Échap)'})}`}
function mselOrdered(ids){const pos=[...document.querySelectorAll('#main .card[data-id]')].map(c=>c.dataset.id);return ids.filter(id=>T(id)).sort((a,b)=>{const x=pos.indexOf(a),y=pos.indexOf(b);return (x<0?1e9:x)-(y<0?1e9:y)||(T(a).order||0)-(T(b).order||0)})}
function mselMove(ids,top){
 const days=new Set(ids.map(id=>T(id).day));
 days.forEach(day=>{const grp=mselOrdered(ids.filter(id=>T(id).day===day)),all=day==null?S.tasks.filter(t=>t.day==null&&!t.done):dayTasks(day);
  const os=all.map(t=>t.order||0),lo=Math.min(0,...os),hi=Math.max(0,...os);
  grp.forEach((id,i)=>{const t=T(id);t.order=top?lo-grp.length+i:hi+1+i});
  if(day!=null){renorm(day);if(!flowOn()&&reflow(day)){}}});
}
function mselAct(v){
 const ids=[...msel].filter(MSELK[mselKind].ok);if(v==='clear'||!ids.length){msel.clear();lpMode=false;renderMsel();return}
 if(!$('#modal').classList.contains('hidden')&&$('#modal .mselsheet'))closeModal();
 if(mselKind!=='task'){selAct(mselKind,v,[...msel].filter(MSELK[mselKind].ok));return}
 // catégorie, projet : on choisit d'abord, la sélection reste jusqu'au choix
 if(v==='cat'){openPicker({title:tfl('cat')+' de '+ids.length+' tâche'+(ids.length>1?'s':''),current:null,noneLabel:'Sans catégorie',onPick:to=>{const pre=undoSnap();ids.forEach(id=>{const t=T(id);if(t){catManual(t,to);t.aiCat=false;if(t.block)pushBlock(t)}});undoCommit(pre,'mselact');msel.clear();lpMode=false;save();render();renderMsel();toast(tfl('cat')+' changée · ⌘/Ctrl Z pour annuler')}});return}
 if(v==='proj'){projPick(ids);return}
 const n=ids.length;let msg='';
 if(v==='done'){const ts=ids.map(T).filter(t=>t&&!t.done);ts.forEach(doneCore);setTimeout(()=>ts.forEach(t=>{emit('task:done',{task:t});donePush(t)}),0);msg=n+' cochée'+(n>1?'s':'')}
 else if(v==='today'){ids.forEach(id=>moveTask(id,today(),true));msg='Pour aujourd’hui'}
 else if(v==='tomorrow'){ids.forEach(id=>moveTask(id,nextFreeDay(T(id)),true));const by={};ids.forEach(id=>{const t=T(id);if(t&&t.day)(by[t.day]=by[t.day]||[]).push(id)});Object.entries(by).forEach(([dd,xs])=>putFront(xs,dd));msg='Reportées'}
 else if(v==='d3'||v==='nextw'){const to=DAYMOVES().find(x=>x[1]===(v==='d3'?'Dans 2 jours':'Semaine prochaine'))[0];ids.forEach(id=>moveTask(id,to,true));msg=v==='d3'?'Dans 2 jours':'Semaine prochaine'}
 else if(v==='backlog'){ids.forEach(id=>{T(id).roll=0;moveTask(id,'backlog',true)});msg='Dans Plus tard'}
 else if(v==='top'||v==='bottom'){mselMove(ids,v==='top');save();render();renderMsel();toast((v==='top'?'En haut':'En bas')+' · ⌘/Ctrl Z pour annuler');return}
 else if(v.startsWith('p:')){ids.forEach(id=>{T(id).prio=v.slice(2)});msg='Priorité changée'}
 else if(v.startsWith('est:')){ids.forEach(id=>setEst(T(id),+v.slice(4)||0));msg=tfl('est')+' : '+fmtMin(+v.slice(4)||0)}
 else if(v==='del'){ids.forEach(id=>deleteTask(id));msg=n+' supprimée'+(n>1?'s':'')}
 msel.clear();save();render();renderMsel();toast(msg+' · ⌘/Ctrl Z pour annuler')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&msel.size&&$('#modal').classList.contains('hidden')){msel.clear();renderMsel()}});
/* sélection de projets, routines, habitudes ou listes : les actions de leur menu (clic droit) qui ont un sens à plusieurs */
function selActs(k){const lst=k==='proj'?(S.projects||[]).filter(p=>msel.has(p.id)):[],hs=k==='hab'?(S.habits||[]).filter(h=>msel.has(h.id)):[];
 return [['top',MVLAB.top,'addtop'],['bottom',MVLAB.bottom,'addbottom'],
  ...(k==='proj'?[['cat','Catégorie…','tree'],['done',lst.length&&lst.every(p=>p.done)?'Reprendre le projet':'Marquer terminé','check']]:[]),
  ...(k==='rec'?[['today','Ajouter à aujourd’hui','sunrise']]:[]),
  ...(k==='hab'?[['cat','Catégorie…','tree'],['pause',hs.length&&hs.every(h=>h.paused)?'Reprendre':'Mettre en pause','pause']]:[]),
  ['del','Supprimer','trash']]}
function selSheet(){const k=mselKind,n=msel.size,W={proj:'projets',rec:'routines',hab:'habitudes',tpl:'listes'}[k];
 showModal(menuSheet({cls:'mselsheet',titre:`${n} ${W} sélectionnés`,menu:`
  <div class="mvrow">${['top','bottom'].map(w=>`<button class="mvico" data-act="mselact" data-v="${w}" aria-label="${MVLAB[w]}" title="${MVLAB[w]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MVICO[w]}</svg></button>`).join('')}</div>
  ${selActs(k).slice(2).map(([v,l])=>`<button${v==='del'?' class="danger"':''} data-act="mselact" data-v="${v}">${l}</button>`).join('')}`}))}
function selAct(k,v,ids){const done=msg=>{msel.clear();lpMode=false;save();render();renderMsel();if(msg)toast(msg+' · ⌘/Ctrl Z pour annuler')};
 if(v==='top'||v==='bottom'){const all=sortIds(k,ids[0]);if(!all.length)return done();const sel=all.filter(x=>ids.includes(x)),rest=all.filter(x=>!ids.includes(x));sortApply(k,v==='top'?[...sel,...rest]:[...rest,...sel]);return done(MVLAB[v])}
 if(v==='cat'){openPicker({title:'Catégorie de '+ids.length+' '+(k==='proj'?'projets':'habitudes'),current:null,noneLabel:'Sans catégorie',onPick:to=>{const pre=undoSnap();
   if(k==='proj')ids.forEach(id=>{const p=proj(id);if(!p)return;p.channel=to;projTasks(p.id).forEach(t=>{if(!t.channel||t.catAuto){if(to){t.channel=to;t.catAuto=1}else autoCat(t)}})});
   else ids.forEach(id=>{const h=H(id);if(h){h.channel=to;S.tasks.filter(t=>t.habitId===h.id&&!t.done&&t.day>=today()).forEach(t=>{t.channel=to||t.channel})}});
   undoCommit(pre,'mselact');done('Catégorie changée')}});return}
 if(k==='proj'){const ps=ids.map(proj).filter(Boolean);
  if(v==='done'){const to=!ps.every(p=>p.done);ps.forEach(p=>p.done=to);return done(to?'Projets terminés':'Projets repris')}
  if(v==='del'){ps.forEach(p=>projDelete(p.id,false));return done(ps.length+' projet'+(ps.length>1?'s':'')+' supprimé'+(ps.length>1?'s':'')+' (tâches gardées)')}}
 if(k==='rec'){const rs=(S.recurring||[]).filter(r=>ids.includes(r.id));
  if(v==='today'){rs.forEach(r=>routineToday(r));return done(rs.length+' routine'+(rs.length>1?'s':'')+' ajoutée'+(rs.length>1?'s':'')+' à aujourd’hui')}
  if(v==='del'){const t0=today();rs.forEach(r=>{S.recurring=S.recurring.filter(x=>x!==r);S.tasks=S.tasks.filter(t=>!(t.recurId===r.id&&!t.done&&t.day&&t.day>t0));S.tasks.filter(t=>t.recurId===r.id).forEach(t=>t.recurId=null)});return done(rs.length+' routine'+(rs.length>1?'s':'')+' supprimée'+(rs.length>1?'s':''))}}
 if(k==='hab'){const hs=ids.map(H).filter(Boolean);
  if(v==='pause'){const to=!hs.every(h=>h.paused);hs.forEach(h=>h.paused=to);if(typeof genHabitTasks==='function')genHabitTasks();return done(to?'En pause':'Reprises')}
  if(v==='del'){hs.forEach(h=>{S.habits=S.habits.filter(x=>x!==h);S.tasks=S.tasks.filter(t=>!(t.habitId===h.id&&!t.done&&t.day>=today()))});return done(hs.length+' habitude'+(hs.length>1?'s':'')+' supprimée'+(hs.length>1?'s':''))}}
 if(k==='tpl'&&v==='del'){S.templates=(S.templates||[]).filter(x=>!ids.includes(x.id));return done(ids.length+' liste'+(ids.length>1?'s':'')+' supprimée'+(ids.length>1?'s':''))}
 done()}

// surprise : une onde douce part de la case cochée et se dissout dans la page
function rippleAt(r){try{if(!r||!r.width||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const o=document.createElement('i');o.className='ripple';o.style.left=(r.left+r.width/2)+'px';o.style.top=(r.top+r.height/2)+'px';document.body.appendChild(o);setTimeout(()=>o.remove(),1200)}catch(e){}}
function ripple(id){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.querySelector(`#main [data-id="${id}"] .chk`)||document.querySelector(`[data-id="${id}"] .chk`);if(!c)return;const r=c.getBoundingClientRect(),o=document.createElement('i');o.className='ripple';o.style.left=(r.left+r.width/2)+'px';o.style.top=(r.top+r.height/2)+'px';document.body.appendChild(o);setTimeout(()=>o.remove(),1200)}catch(e){}}

// surprise v1.9.3 : en changeant de jour, la journée glisse doucement dans le sens du temps ; les flèches, elles, ne bougent pas
// un jour (ou une semaine dans la Revue) avant / après : flèches du clavier et balayage au doigt (gestures.js)
function dayStep(s){cur=addDays(cur,view==='objectives'?7*s:s);render();daySlide(s)}
function daySlide(dir){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const els=document.querySelectorAll('#main .summary,#main .addopen,#main .nownext,#main .list,#main .dtxt,#main .head h1,#main .empty,#main .mlist');els.forEach(el=>{el.classList.remove('dslide-l','dslide-r');void el.offsetWidth;el.classList.add(dir<0?'dslide-l':'dslide-r')})}

// Espace depuis la fenêtre d'une tâche : lance le focus sur cette tâche
document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||$('#modal').classList.contains('hidden')||e.target.matches('input,textarea,select,[contenteditable]'))return;
 const id=$('#sheet .tsheet')?sheetTid:modalTask&&$('#sheet .mhead')?modalTask:null,t=id&&T(id);if(!t||t.done)return;
 e.preventDefault();e.stopImmediatePropagation();closeModal();openFocus(id)},true);

// déposer une sous-tâche sur une autre sous-tâche : réordonner, ou changer de tâche parente
function subDrop(e){const row=e.target.closest('.csub,.sub');if(!row||!row.dataset.drag||row.dataset.drag===drag)return false;
 e.preventDefault();const [,pid,sid]=drag.split('|'),[,qid,rid]=row.dataset.drag.split('|'),p=T(pid),q=T(qid);drag=null;
 const after=row.classList.contains('subafter');document.querySelectorAll('.subbefore,.subafter,.dragging').forEach(x=>x.classList.remove('subbefore','subafter','dragging'));
 const s=p&&(p.subtasks||[]).find(x=>x.id===sid);if(!s||!q)return true;
 const pre=undoSnap();p.subtasks=p.subtasks.filter(x=>x!==s);q.subtasks=q.subtasks||[];let i=q.subtasks.findIndex(x=>x.id===rid);if(i<0)i=q.subtasks.length-1;q.subtasks.splice(after?i+1:i,0,s);
 if(q!==p)subShow(q.id);save();render();if(modalTask&&(modalTask===pid||modalTask===qid))openTask(modalTask);if(focusOn)renderFocus();undoCommit(pre,'drop');return true}

// titre d'une tâche : sur plusieurs lignes si besoin (téléphone), Entrée valide au lieu d'aller à la ligne
function fitTitle(el){el.style.height='auto';el.style.height=el.scrollHeight+'px'}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('textarea.mtitle'))fitTitle(e.target)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('textarea.mtitle')){e.preventDefault();if(e.target.closest('[data-tg="hab"]')&&hbDraft){hbDraft.name=e.target.value;hbSave();return}e.target.blur()}});
new MutationObserver(()=>{const t=document.querySelector('#sheet textarea.mtitle');if(t&&!t.dataset.fit){t.dataset.fit=1;requestAnimationFrame(()=>fitTitle(t))}}).observe(document.getElementById('sheet'),{childList:true,subtree:true});
document.addEventListener('pointercancel',()=>{if(adz){adz.el.classList.remove('moving');adz=null;render()}});

// éditeur d'habitude : les champs mettent à jour le brouillon
document.addEventListener('input',e=>{const f=e.target.dataset&&e.target.dataset.hbf;if(!f||!hbDraft)return;const el=e.target;hbDraft[f]=el.type==='checkbox'?el.checked:el.type==='number'||f==='est'?+el.value:el.value;if(el.type==='checkbox')hbEditRender()});
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.hbf;if(!f||!hbDraft||e.target.type==='checkbox')return;hbDraft[f]=e.target.type==='number'||f==='est'?+e.target.value:e.target.value});


// zoom de l'agenda : ⌘/Ctrl + molette, ou pincer sur le trackpad (qui envoie une molette avec Ctrl)
{let zAcc=0,zT=0;document.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;const z=e.target.closest&&e.target.closest('.tlin,.bigcal,.tl');if(!z)return;e.preventDefault();zAcc+=e.deltaY;const now=Date.now();if(Math.abs(zAcc)<(e.deltaMode?1:40)||now-zT<120)return;zT=now;calZoom(zAcc<0?1:-1,e.clientY);zAcc=0},{passive:false})}

// agenda du volet : la journée en haut de l'agenda devient la journée affichée ; en arrivant en haut ou en bas, d'autres jours se chargent
{let scT=0;document.addEventListener('scroll',e=>{const sb=e.target;if(!sb||sb.id!=='sidebody'||sideTab!=='cal'||!sb.querySelector('.calday')||drag||document.body.classList.contains('dragging'))return;
 if(scT)return;scT=requestAnimationFrame(()=>{scT=0;
  const top=sb.getBoundingClientRect().top+70;let d=null;sb.querySelectorAll('.calday').forEach(x=>{if(x.getBoundingClientRect().top<=top)d=x.dataset.cd});
  if(sb.scrollTop+sb.clientHeight>sb.scrollHeight-700&&sideDays<45){sideDays+=3;render();return}
  if(sb.scrollTop<400&&sideStart>addDays(today(),-30)){const h0=sb.scrollHeight;sideStart=addDays(sideStart,-2);sideDays+=2;render();sb.scrollTop+=sb.scrollHeight-h0;return}
  if(d&&d!==cur&&view==='today'&&Date.now()-sideQuiet>250){cur=d;sideDaysFor=d;scrolledCal=d;render()}
 })},true)}

// rituel du matin, étape « Organiser » : changer l'ordre d'une tâche du jour sans fermer la fenêtre
function ritMove(id,dir){const t=T(id);if(!t||!t.day)return;const d=t.day,ts=dayTasks(d).filter(x=>!x.done),i=ts.indexOf(t);if(i<0)return;
 if(dir==='top'||dir==='bottom'){if(ts.length<2)return;t.order=dir==='top'?ts[0].order-1:ts[ts.length-1].order+1}
 else{const j=i+(dir==='up'?-1:1);if(j<0||j>=ts.length)return;const o=ts[j].order;ts[j].order=t.order;t.order=o}
 renorm(d);if(flowOn()){clearTimeout(flowQ);runFlow()}else reflow(d);   // les heures sont recalculées tout de suite : la liste affichée suit
 save();render();if(ritual)renderRitual()}
