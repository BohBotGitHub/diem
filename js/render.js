// Diem — rendu, modale, rituels, mode focus
/* ---------- affichage partiel (v3.3) ----------
   Au lieu de tout redessiner, on compare le nouvel écran à l'ancien et on ne touche qu'à ce qui change :
   le champ en cours de saisie garde la main, le défilement ne saute pas, les tuiles ne clignotent plus. */
const pkey=n=>n.nodeType===1?(n.id||n.getAttribute('data-id')||n.getAttribute('data-sid')||n.getAttribute('data-hb')||n.getAttribute('data-drag')||n.getAttribute('data-cd')||null):null;
// #main : les icônes sont posées sur le nouvel écran AVANT la comparaison (dans une copie vide de #main, pour que les sélecteurs « #main … » s'appliquent) ;
// sinon chaque affichage retirait puis remettait l'icône de chaque bouton, même quand rien n'avait changé
function patch(el,html){const tp=document.createElement('template');tp.innerHTML=html;
 if(el.id==='main'&&typeof iconize==='function'){const w=el.cloneNode(false);w.appendChild(tp.content);iconize(w);morphKids(el,w)}
 else morphKids(el,tp.content)}
function morphKids(a,b){
 const olds=[...a.childNodes],keyed=new Map(),used=new Set();let ui=0,ref=a.firstChild;
 for(const o of olds){const k=pkey(o);if(k){const kk=o.nodeName+'#'+k;if(!keyed.has(kk))keyed.set(kk,[]);keyed.get(kk).push(o)}}
 for(const n of [...b.childNodes]){
  const k=pkey(n);let o=null;
  if(k){const l=keyed.get(n.nodeName+'#'+k);if(l&&l.length)o=l.shift()}
  else while(ui<olds.length){const c=olds[ui++];if(!used.has(c)&&!pkey(c)&&c.nodeName===n.nodeName){o=c;break}}
  if(ref&&ref.parentNode!==a)ref=null;
  if(o){used.add(o);morphNode(o,n);if(o===ref)ref=o.nextSibling;else a.insertBefore(o,ref)}
  else a.insertBefore(n,ref);
 }
 // retirer un champ qui a la main déclenche son « blur », qui peut lui-même redessiner : on ne retire que ce qui est encore là
 for(const o of olds)if(!used.has(o)&&o.parentNode===a)try{a.removeChild(o)}catch(e){}
}
const MORPH_LIVE=/^(INPUT|TEXTAREA|SELECT)$/;
function morphNode(o,n){
 if(o.nodeType!==1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
 // morceau identique et sans champ de saisie (dont la valeur en cours ne se lit pas dans le HTML) : rien à faire, on ne le parcourt pas
 if(o.isEqualNode(n)&&!MORPH_LIVE.test(o.nodeName)&&!o.querySelector('input,textarea,select'))return;
 for(const at of [...o.attributes])if(!n.hasAttribute(at.name))o.removeAttribute(at.name);
 for(const at of n.attributes)if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value);
 const tag=o.nodeName,live=o===document.activeElement;
 if(tag==='TEXTAREA'){if(!live&&o.value!==n.value)o.value=n.value;return}
 if(tag==='INPUT'){if(o.type==='checkbox'||o.type==='radio')o.checked=n.hasAttribute('checked');else if(!live&&o.type!=='file'){const v=n.getAttribute('value')||'';if(o.value!==v)o.value=v}return}
 morphKids(o,n);
 if(tag==='SELECT'&&!live){const ops=[...o.options],i=ops.findIndex(x=>x.hasAttribute('selected'));o.selectedIndex=i<0?(ops.length?0:-1):i}
}
/* ---------- rendu principal ---------- */
function render(){applyLook();
 const a=document.activeElement,keep=a&&a.dataset&&a.dataset.keep,val=keep?a.value:null;
 document.querySelectorAll('#nav [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===view||(b.dataset.view==='review'&&(view==='objectives'||view==='stats'))));
 {const nb=document.querySelector('#nav [data-view="dump"]'),n=S.tasks.filter(t=>t.inbox&&!t.done).length;if(nb){const o=nb.querySelector('.badge');if(o)o.remove();if(n)nb.insertAdjacentHTML('beforeend',`<span class="badge">${n}</span>`)}}
 document.body.classList.toggle('wideview',view==='tree');document.body.classList.toggle('treemap',view==='tree'&&hasTree()&&(treeMode||'map')==='map');
 const m=$('#main'),st=m.scrollTop,bc0=document.querySelector('.bigcal'),bst=bc0?bc0.scrollTop:null;
 sugOn=true;sugMemo=null;try{patch(m,layout==='cal'&&view==='today'?viewBigCal():view==='backlog'?viewBacklog():view==='dump'?viewDump():view==='habits'?viewHabits():view==='stats'||view==='objectives'||view==='review'?viewReview():view==='objectives'?viewObjectives():view==='projects'?viewProjects():view==='settings'?viewSettings():view==='tree'?viewTree():viewToday())}finally{sugOn=false;sugMemo=null}
 m.scrollTop=st;
 // Plusieurs jours : s'ouvre sur le jour choisi ; garde sa place quand on agrandit la fenêtre (défilement infini)
 if(multiOn()){const w=document.querySelector('#main .week'),col=d=>w.querySelector(`.wcol[data-day="${d}"]`);if(w){const an=window.__mAnc;window.__mAnc=null;w.__mb=true;
  if(an&&col(an.day))w.scrollLeft=col(an.day).offsetLeft-w.offsetLeft-an.off;
  else if(window.__mcur!==cur){window.__mcur=cur;const c=col(cur);if(c)w.scrollLeft=c.offsetLeft-w.offsetLeft}
  else if(window.__wkL!=null)w.scrollLeft=window.__wkL;
  window.__wkL=window.__plL=w.scrollLeft;setTimeout(()=>{w.__mb=false},60);w.onscroll=mScroll;multiFit()}}
 {const sv=m.querySelector('.tvsvg');if(sv){try{const bb=sv.getBBox(),p=14;sv.setAttribute('viewBox',`${bb.x-p} ${bb.y-p} ${bb.width+2*p} ${bb.height+2*p}`)}catch(e){}}}
 renderSide();renderRun();renderSyncBar();iconize($('#main'));if(typeof kbShow==='function'&&kbSel)kbShow();if(typeof renderMsel==='function'&&msel.size)renderMsel();if(view==='tree'&&typeof fitTree==='function')fitTree();tvPrevView=view;if(view==='backlog'&&blFilter)blApply();
 if(keep){const n=document.querySelector(`[data-keep="${keep}"]`);if(n){n.focus();if(val&&!n.value)n.value=val}}
 if(layout==='cal'&&view==='today'){const bd=bigDays();ensureRange(bd[0],bd[bd.length-1])}else if(multiOn()){ensureRange(mFrom,mTo)}else if(view==='stats'||view==='objectives'){ensureRange(addDays(today(),-((stPer||365)>84?Math.min(stPer||365,365):84)+1),today())}else{ensureRange(cur,addDays(cur,6))}
 {const bc=document.querySelector('.bigcal');if(bc){if(!scrolledBig||bst===null){scrolledBig=true;const n=new Date();bc.scrollTop=calFocus(bc,cur===today()||bigDays().includes(today()))}else bc.scrollTop=bst}}
}
function renderSide(){
 document.querySelectorAll('.stabs [data-side]').forEach(b=>b.classList.toggle('on',b.dataset.side===sideTab));
 const sb=$('#sidebody'),st=sb.scrollTop;
 const bigOn=layout==='cal'&&view==='today';if(sideTab==='mail'&&typeof mailNeedLoad==='function'&&mailNeedLoad())setTimeout(mailLoad,0);
 patch(sb,sideTab==='todo'?viewTodo():sideTab==='mail'?viewMail():sideTab==='ai'?viewAI():bigOn?viewSideTasks():viewCal());
 const tb=document.querySelector('.stabs [data-side="cal"]');if(tb){const tl=tb.querySelector('.stl');if(tl)tl.textContent=bigOn?'Tâches':'Agenda';tb.title=bigOn?'Tâches':'Agenda'}
 if(sideTab==='ai'){aiUnread=0;renderBadge();}
 if(sideTab==='ai'){sb.scrollTop=sb.querySelector('.cxpanel')?0:sb.scrollHeight}else if(sideTab==='cal'&&!bigOn&&(scrolledCal!==cur||sideFocusId)){scrolledCal=cur;sideQuiet=Date.now();const sec=sb.querySelector(`.calday[data-cd="${cur}"]`),off=sec?sec.getBoundingClientRect().top-sb.getBoundingClientRect().top+sb.scrollTop:0;sb.scrollTop=off+calFocus(sb,cur===today());
  // une tâche touchée : l'agenda va précisément à son créneau
  const blk=sideFocusId&&sec&&[...sec.querySelectorAll('.blk[data-id]')].find(x=>x.dataset.id===sideFocusId);if(blk)sb.scrollTop=Math.max(0,blk.getBoundingClientRect().top-sb.getBoundingClientRect().top+sb.scrollTop-sb.clientHeight/3);sideFocusId=null}else sb.scrollTop=st+(sideShift||0);sideShift=0;
}
let focusMin=null;
function renderMini(){let el=$('#minifocus');if(!el){el=document.createElement('div');el.id='minifocus';document.body.appendChild(el)}
 const id=focusMin||(S.running&&!focusOn?S.running.taskId:null),t=id&&T(id);
 if(!t||t.done||focusOn){el.className='hidden';el.innerHTML='';return}
 const run=S.running&&S.running.taskId===t.id;el.className=run?'on':'';
 el.innerHTML=`<button class="chk mfchk" data-act="toggle" data-id="${t.id}" aria-label="Cocher : terminée" title="Cocher : terminée"></button><button class="mfexp" data-act="focusmax" data-id="${t.id}" title="Agrandir le focus">${ico('maximize')}<span class="mft">${esc(t.title)}</span><span class="mfc" data-live="mini">${clock(actualSec(t))}</span></button><button class="mfplay" data-act="timer" data-id="${t.id}" aria-label="${run?'Pause':'Reprendre'}" title="${run?'Pause':'Reprendre'}">${run?ico('pause'):ico('play')}</button>`}
function renderRun(){
 renderMini();
 const r=S.running,t=r&&T(r.taskId);
 // une seule pastille « en cours » : celle du bas (minuteur, pause, agrandir) ; le volet de gauche n'en affiche plus de seconde
 $('#runchip').innerHTML=false&&t?`<div class="runbox" data-act="openfocus" data-id="${t.id}"><button class="chk runchk" data-act="toggle" data-id="${t.id}" aria-label="Cocher : terminée" title="Cocher : terminée"></button><span>En cours</span><b>${esc(t.title)}</b><span class="t" data-live="run">${clock(actualSec(t))}</span></div>`:'';
}
function go(v){
 if(v&&v.startsWith('rit-')){const d=cur<today()?today():cur,w=new Date().getDay();if(innerWidth<=760)document.body.classList.remove('side-open');if(v==='rit-plan')startRitual('plan',d);else if(v==='rit-shutdown')startRitual('shutdown',d>today()?today():d);else startRitual(w===0||w>=5?'weekreview':'weekplan',d);return}
 if(v==='review'||v==='objectives')v='stats';
 if(v==='side'){if(innerWidth<=760&&!document.body.classList.contains('side-open')){moreMenu();return}document.body.classList.toggle('side-open');return}
 view=v;try{history.replaceState(null,'','#'+v)}catch(e){}
 $('#main').scrollTop=0;render();
}

/* ---------- modale ---------- */
// LE cadre des menus d'un élément (tâche, projet, habitude, sous-tâche, sélection) : croix, titre, sous-titre, liste. Un changement de cadre se fait ici.
function menuSheet(o){return `<div class="rit tsheet${o.cls?' '+o.cls:''}">${closeBtn()}<h2>${o.titre}</h2>${o.sub?`<p class="mute sheetsub">${o.sub}</p>`:''}<div class="menu">${o.menu}</div></div>`}
function showModal(html){const was=$('#modal').classList.contains('hidden');$('#sheet').innerHTML=html;
 // toujours une façon visible de fermer (téléphone surtout)
 if(!$('#sheet').querySelector('.xclose,[data-act="close"]'))$('#sheet').insertAdjacentHTML('afterbegin',closeBtn());
 $('#modal').classList.remove('hidden');iconize($('#sheet'));
 // le bouton « retour » du téléphone ferme la fenêtre au lieu de quitter l'appli
 if(was&&!navigator.webdriver){try{history.pushState({m:1},'')}catch(e){}}}
// le « retour » lancé par closeModal arrive après coup : il ne doit pas refermer la fenêtre ouverte entre-temps
let popSkip=false;
function closeModal(fromBack){{const ae=document.activeElement;if(ae&&ae!==document.body&&$('#modal').contains(ae))try{ae.blur()}catch(e){}}if(typeof ad!=='undefined')ad=null;if(typeof sheetTid!=='undefined')sheetTid=null;
 if(!fromBack&&history.state&&history.state.m&&!$('#modal').classList.contains('hidden')){try{popSkip=true;history.back()}catch(e){popSkip=false}}
 if(modalTask){const t=T(modalTask);if(t&&t.block&&t.block.gcalId&&t.block.title!==t.title&&gTok()){t.block.title=t.title;save();gFetch(`/calendars/${blkCal(t)}/events/${encodeURIComponent(t.block.gcalId)}`,{method:'PATCH',body:JSON.stringify({summary:(t.done?'✓ ':'')+t.title})}).catch(()=>{})}}
 $('#modal').classList.add('hidden');modalTask=null;ritual=null;render();
}
let focusEdit=null;
const subDurSel=(attr,cur)=>`<select class="subest${cur?' on':''}" ${attr} aria-label="Durée de la sous-tâche" title="Durée de la sous-tâche"><option value="0">${cur?'—':'+ durée'}</option>${durOpts(cur).filter(n=>n>=5).map(n=>`<option value="${n}" ${n===cur?'selected':''}>${fmtMin(n)}</option>`).join('')}</select>`;
// nom d'une sous-tâche : champ modifiable sur place (tâche, routine, habitude) ; Entrée ou quitter le champ = enregistré
const subNameIn=(attr,v)=>`<input class="subname" ${attr} value="${esc(v)}" aria-label="Nom de la sous-tâche" maxlength="200">`;
function subsHtml(t,tg){
 // sous-tâches d'un modèle (routine, tâche récurrente, habitude) : de simples lignes, cochées dans chaque tâche créée
 if(tg)return (t.subs||[]).map((x,i)=>`<div class="sub tplsub">${subNameIn(`data-subnamet="${tg}" data-i="${i}"`,x)}${subDurSel(`data-subestt="${tg}" data-i="${i}"`,+(t.subsEst||[])[i]||0)}<button class="x" data-act="tplsubd" data-tg="${tg}" data-i="${i}" aria-label="Supprimer">×</button></div>`).join('');
 return (t.subtasks||[]).map(s=>`<div class="sub${s.d?' d':''}${focusOn===t.id&&focusSub===s.id?' cur':''}" data-drag="sub|${t.id}|${s.id}"><span class="tgrip sgrip" data-tgrip aria-hidden="true" title="Glisse pour déplacer"><svg viewBox="0 0 12 20" width="10" height="18"><g fill="currentColor"><circle cx="3" cy="4" r="1.6"/><circle cx="9" cy="4" r="1.6"/><circle cx="3" cy="10" r="1.6"/><circle cx="9" cy="10" r="1.6"/><circle cx="3" cy="16" r="1.6"/><circle cx="9" cy="16" r="1.6"/></g></svg></span><button class="chk" data-act="subt" data-tid="${t.id}" data-s="${s.id}" aria-label="Cocher">${s.d?'✓':''}</button>${subNameIn(`data-subname="${t.id}|${s.id}"`,s.t)}${subDurSel(`data-subest="${t.id}|${s.id}"`,subEst(s))}${t.subSec&&t.subSec[s.id]>=60?`<small class="subreal" title="Temps passé sur cette sous-tâche">${fmtMin(t.subSec[s.id]/60)}</small>`:''}${s.d?'':`<button class="play" data-act="focussub" data-tid="${t.id}" data-s="${s.id}" aria-label="Focus sur cette sous-tâche">▶</button>`}<button class="x" data-act="subd" data-tid="${t.id}" data-s="${s.id}" aria-label="Supprimer">×</button></div>`).join('')}

/* ---------- la fiche : un seul code pour une tâche et pour le modèle d'une routine, d'une tâche récurrente ou d'une habitude ----------
   Mêmes champs, mêmes libellés et même ordre (TFIELDS) partout ; chacun n'ajoute que ce qui lui est propre (x) :
   kicker (petit titre), top (sous le titre), when (jour et heure d'une tâche), recur (répétition), actual (temps passé), foot (pied), only (champs montrés).
   tg = la cible : 'task:<id>', 'rec:<id>' (routine ou tâche récurrente, modifiée en direct), 'hab' (habitude en cours, enregistrée par « Enregistrer »). */
const DUEINS=[['','Aucune'],[0,'Le jour même'],[1,'Le lendemain'],[2,'2 jours après'],[3,'3 jours après'],[7,'1 semaine après'],[14,'2 semaines après']];
function ficheSrc(tg){if(tg==='hab')return typeof hbDraft!=='undefined'?hbDraft:null;if(tg&&tg.startsWith('rec:'))return (S.recurring||[]).find(r=>r.id===tg.slice(4))||null;return null}
// un champ de la fiche d'un modèle a changé (live = pendant la frappe : on enregistre sans redessiner)
function ficheSet(tg,k,v,live){const src=ficheSrc(tg);if(!src)return;
 if(tg==='hab'){tplPut(src,k,v);if(!live)hbEditRender();return} // habitude : enregistrée par « Enregistrer »
 recUpdate(src,k,v);save();if(!live){render();recSheet(src.id)}}
function ficheHtml(v,tg,x){
 const isT=tg.startsWith('task:'),A=isT?`data-id="${tg.slice(5)}"`:`data-tg="${tg}"`,on=k=>!x.only||x.only.includes(k),c=ch(v.channel);
 const ests=[0,...durOpts(v.est||0)],dIn=v.dueIn==null?'':+v.dueIn,dues=DUEINS.some(d=>d[0]===dIn)?DUEINS:DUEINS.concat([[dIn,dIn+' jours après']]);
 const showProj=isT&&on('proj')&&canProj(v),more=[showProj&&'proj',x.recur&&'recur',on('where')&&'where',x.actual&&'actual'].filter(Boolean);
 const mbar=[on('est')&&`<label class="mpill" title="${tfl('est')}">${ico(TFIELDS.est[1])}<select data-f="est" aria-label="${tfl('est')}"${estLocked(v)?` disabled title="${estLockMsg}"`:''}>${ests.map(n=>`<option value="${n}" ${n===(v.est||0)?'selected':''}>${n?fmtMin(n):'—'}</option>`).join('')}</select></label>`,
  x.when||'',
  on('due')&&(isT?`<label class="mpill" title="${tfl('due')}">${ico(TFIELDS.due[1])}<input type="date" data-f="due" value="${v.due||''}">${v.due?'<button class="sm ghost" data-act="nodue">Aucune</button>':''}</label>`
   :`<label class="mpill" title="${tfl('due')} : combien de jours après le jour prévu">${ico(TFIELDS.due[1])}<select data-f="dueIn" aria-label="${tfl('due')}">${dues.map(([n,l])=>`<option value="${n}" ${n===dIn?'selected':''}>${n===''?tfl('due')+' : aucune':l}</option>`).join('')}</select></label>`),
  on('prio')&&`<span class="mpill" title="${tfl('prio')}"><span class="prow" role="radiogroup" aria-label="${tfl('prio')}">${PRIOS.map(([p,l])=>`<button type="button" class="pbtn${(v.prio||'')===p?' on':''}" role="radio" aria-checked="${(v.prio||'')===p}" data-act="setprio" ${A} data-p="${p}" aria-label="${l}" title="${l}">${flagSvg(p)}</button>`).join('')}</span></span>`].filter(Boolean).join('');
 return `<div class="fiche${x.cls?' '+x.cls:''}" data-tg="${tg}">${x.kicker?`<div class="fkick">${x.kicker}</div>`:''}<div class="mhead"><textarea class="mtitle" data-f="title" rows="1" aria-label="Titre"${x.ph?` placeholder="${esc(x.ph)}"`:''}>${esc((isT?v.title:tplTitle(v))||'')}</textarea>${x.genie||''}<button class="x" data-act="close" aria-label="Fermer">×</button></div>
 ${x.top||''}
 ${mbar?`<div class="mbar">${mbar}</div>`:''}
 ${on('cat')?`<div class="mcat"><button type="button" class="catbtn" title="${tfl('cat')}" data-act="pickcatm" ${A} style="--c:${esc(c?c.color:'var(--line)')}">${c?`<span class="chip l${c.lvl}">${nodeLabelHtml(v.channel)}</span>`:'<span class="mute">Choisir une catégorie…</span>'}<span class="mute">Changer</span></button></div>`:''}
 ${more.length?`<details class="mmore"${x.open?' open':''}><summary>Plus : ${more.map(k=>tfl(k).toLowerCase()).join(', ')}</summary><div class="grid2">
 ${showProj?`<label>${tfl('proj')}<select data-f="proj"><option value="">Aucun</option>${(S.projects||[]).filter(p=>!p.done||p.id===v.proj).map(p=>`<option value="${esc(p.id)}" ${p.id===v.proj?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`:''}
 ${x.recur||''}
 ${on('where')?`<label>${tfl('where')}<span class="prow" role="radiogroup" aria-label="Lieu">${WHERES.map(([w,l])=>`<button type="button" class="pbtn${(v.where||'')===w?' on':''}" role="radio" aria-checked="${(v.where||'')===w}" data-act="setwhere" ${A} data-v="${w}" aria-label="${w?l:'Auto'}" title="${w?l:'Auto : selon la catégorie'}">${ico({'':'auto',any:'laptop',home:'home',out:'walk'}[w])}</button>`).join('')}<small class="mute wnow">${v.where?WHERES.find(y=>y[0]===v.where)[1]:'Auto · '+WHERES.find(y=>y[0]===catWhere(v.channel))[1].toLowerCase()}</small></span></label>`:''}
 ${x.actual||''}
 </div></details>`:''}
 ${on('subs')?`<div class="subs"><h4>${x.subsLabel||'Sous-tâches'}${estLocked(v)?` <small class="mute" title="${estLockMsg}">· durée de la tâche = leur somme</small>`:''}</h4><div>${isT?subsHtml(v):subsHtml(v,tg)}</div><form data-form="sub" ${isT?`data-tid="${v.id}"`:`data-tg="${tg}"`}><input name="t" data-keep="sub" placeholder="${x.subsPh||'Ajouter une sous-tâche'}" autocomplete="off"></form>${x.subsExtra||''}</div>`:''}
 ${on('notes')?`<label class="full">Notes<textarea data-f="notes" rows="3">${esc(v.notes||'')}</textarea></label>`:''}
 ${x.foot||''}</div>`}
// le lien vers le modèle d'une tâche répétée (routine, tâche récurrente, habitude)
function modelLinkHtml(t){const m=tplOf(t);if(!m)return '';const k=isHabit(m)?'l’habitude':'la routine';
 return `<button type="button" class="sm ghost fmodel" data-act="openmodel" data-id="${t.id}" title="Ses réglages passent à toutes les prochaines">${ico('edit')} Modifier ${k}</button>`}
function openTask(id){
 const t=T(id);if(!t)return;if(modalAI&&modalAI.tid!==id)modalAI=null;modalTask=id;ritual=null;
 const r=t.recurId&&S.recurring.find(x=>x.id===t.recurId),hb=!r&&tplOf(t);
 const recur=hb?`<label>${tfl('recur')}${modelLinkHtml(t)}</label>`:`<label>${tfl('recur')}<select data-f="recur"><option value="">Jamais</option>${Object.entries(RULES).map(([k,v])=>`<option value="${k}" ${r&&r.rule===k?'selected':''}>${v}</option>`).join('')}</select></label>${recRhythmHtml(r,k=>`data-f="rec${k}"`)}${r?`<label>Place dans la journée<select data-f="recpos">${Object.entries(RECPOS).map(([k,v])=>`<option value="${k}" ${(r.pos||'bottom')===k?'selected':''}>${v}</option>`).join('')}</select></label><label>${modelLinkHtml(t)}</label>`:''}`;
 showModal(ficheHtml(t,'task:'+t.id,{
  genie:(t.subtasks&&t.subtasks.length)?'':genieBtn('task',t.id,'Préparer'),
  when:`<label class="mpill" title="${tfl('day')}">${ico(TFIELDS.day[1])}<input type="date" data-f="day" value="${t.day||''}">${t.day?`<button type="button" class="sm" data-act="tobacklog" data-id="${t.id}">Plus tard</button>`:'<span class="mute note">Dans Plus tard</span>'}</label>
  <label class="mpill" title="${tfl('time')}">${ico(TFIELDS.time[1])}<input type="time" step="900" data-f="time" value="${t.block?hm(new Date(t.block.start)):''}">${t.block?`<button class="pinbtn${t.pinned?' on':''}" data-act="pintog" data-id="${t.id}" aria-pressed="${!!t.pinned}" aria-label="${t.pinned?'Heure fixée : toucher pour la libérer':'Fixer l’heure'}" title="${t.pinned?'Heure fixée : toucher pour la libérer':'Fixer l’heure'}">${ico('pin')}</button>`:''}${t.block&&!flowOn()?'<button class="sm ghost" data-act="unblock">Retirer</button>':''}</label>`,
  recur,actual:`<label>${tfl('actual')} (min)${(()=>{const g=taskGap(t);return g?' '+gapPill(g.gap):''})()}<input type="number" min="0" data-f="actual" value="${Math.round(actualSec(t)/60)}"></label>`,
  open:!!(t.proj||r||hb||t.where||actualSec(t)),subsExtra:aiOn()?modalAIHtml(t):'',
  foot:`<div class="mfoot"><button class="danger" data-act="del" data-id="${t.id}">Supprimer</button>${t.src?'<span class="src">Liée à Microsoft To Do</span>':msOn()?`<button class="ghost sm" data-act="pushtodo" data-id="${t.id}">Créer dans To Do</button>`:''}<span class="sp"></span><button class="ghost" data-act="play" data-id="${t.id}">Focus</button><button class="pri" data-act="close">OK</button></div>`}));
}

function modalAIHtml(t){
 const a=modalAI&&modalAI.tid===t.id?modalAI:null;
 if(!a)return `<div class="row" style="margin-top:8px"><button class="sm" data-act="aisplit" data-id="${t.id}">Découper</button></div>`;
 if(a.loading)return `<div class="aibox"><span class="gthink">${LAMP_SVG}Le Génie réfléchit…</span></div>`;
 if(a.error)return `<div class="aibox"><span class="mute">Génie : ${esc(a.error)}</span><button class="sm" data-act="aisplit" data-id="${t.id}">Réessayer</button></div>`;
 const items=propItems(a.prop),ap=a.applied||{};
 return `<div class="aibox">${genieTag()}${a.text?`<p>${esc(a.text)}</p>`:''}${items.map(it=>`<div class="pitem${ap[it.k]?' ok':''}"><div>${esc(it.label)}${it.reason?`<small class="mute">${esc(it.reason)}</small>`:''}</div>${ap[it.k]?'<small>Fait</small>':`<button class="sm pri" data-act="modalapply" data-k="${it.k}">Appliquer</button>`}</div>`).join('')}${items.filter(it=>!ap[it.k]).length>1?'<button class="sm" data-act="modalapplyall">Tout appliquer</button>':''}</div>`;
}
async function aiSplit(t){
 modalAI={tid:t.id,loading:true};openTask(t.id);
 try{const r=await callClaude([{role:'user',content:`<contexte>\n${aiContext()}\n</contexte>\n\nTâche [${t.id}] « ${t.title} »${t.notes?' — notes : '+t.notes.slice(0,500):''}. Découpe-la en 3 à 6 sous-tâches concrètes et actionnables (updates subtasks), propose une durée réaliste (est) et une catégorie si absent. Message très court.`}],true);
  modalAI={tid:t.id,text:r.text,prop:r.prop,applied:{}}}
 catch(e){modalAI={tid:t.id,error:e.message}}
 if(modalTask===t.id)openTask(t.id);
}
/* ---------- rituels ---------- */
const RKEY='diem.rit';
const saveRit=()=>{if(ritual)lsSet(RKEY,JSON.stringify(Object.assign({},ritual,{at:Date.now()})));else lsDel(RKEY)};
const savedRit=()=>{try{const r=JSON.parse(lsGet(RKEY)||'null');if(r&&r.ai)for(const k in r.ai)if(r.ai[k]&&(r.ai[k].error||r.ai[k].loading))delete r.ai[k];return r&&Date.now()-r.at<12*3600e3?r:null}catch(e){return null}};
const RIT_AI={
 plan2:{when:d=>dayTasks(d).some(t=>!t.done&&!t.block),q:d=>`Rituel du matin, étape « organiser ». Propose un ordre (order) et des créneaux (blocks, HH:MM) pour les tâches non planifiées du ${d}, dans les heures de travail, sans chevaucher les rendez-vous occupés${d===today()?', à partir de maintenant':''}. Les rendez-vous « compatibles » peuvent accueillir des tâches légères.`},
 shutdown0:{when:()=>true,q:d=>`Rituel du soir. Fais un bilan bref et bienveillant de la journée du ${d} (ce qui a avancé, temps réel vs estimé) en 2-3 phrases. Puis, pour chaque tâche non terminée : demain (${addDays(d,1)}), ou backlog (jamais de suppression). Garde demain réaliste.`},
 weekreview0:{when:()=>true,q:d=>`Revue de la semaine du ${monday(d)}. Fais une synthèse courte (ce qui a marché, où est passé le temps) et un conseil concret pour la semaine suivante, sans proposition.`}
};
async function aiRitual(){
 if(!ritual||!aiOn())return;const key=ritual.type+ritual.step,R=RIT_AI[key];if(!R)return;
 const rt=ritual,step=ritual.step;rt.ai=rt.ai||{};rt.ai[step]={loading:true};renderRitual();
 try{const r=await callClaude([{role:'user',content:`<contexte>\n${aiContext()}\n</contexte>\n\n${R.q(rt.day)}`}],true);rt.ai[step]={text:r.text,prop:r.prop,applied:{}}}
 catch(e){rt.ai[step]={error:e.message}}
 if(ritual===rt){saveRit();if(rt.step===step)renderRitual()}
}
function aiBox(){
 if(!ritual||!aiOn()||!RIT_AI[ritual.type+ritual.step])return '';
 const a=ritual.ai&&ritual.ai[ritual.step];
 if(!a)return `<div class="aibox"><div class="row"><span class="mute">Le Génie peut t’aider sur cette étape.</span><span class="sp"></span><button class="sm genie" data-act="ritai" title="Demander au Génie">${LAMP_SVG}<span>Demander au Génie</span></button></div></div>`;
 if(a.loading)return `<div class="aibox"><span class="gthink">${LAMP_SVG}Le Génie réfléchit…</span></div>`;
 if(a.error)return `<div class="aibox"><div class="row"><span class="mute">Génie : ${esc(a.error)}</span><span class="sp"></span><button class="sm genie" data-act="ritai" title="Réessayer">${LAMP_SVG}<span>Réessayer</span></button></div></div>`;
 const items=propItems(a.prop),ap=a.applied||{};
 return `<div class="aibox">${genieTag()}${a.text?`<p>${esc(a.text)}</p>`:''}${items.map(it=>`<div class="pitem${ap[it.k]?' ok':''}"><div>${esc(it.label)}${it.reason?`<small class="mute">${esc(it.reason)}</small>`:''}</div>${ap[it.k]?'<small>Fait</small>':`<button class="sm pri" data-act="ritapply" data-k="${it.k}">Appliquer</button>`}</div>`).join('')}${items.filter(it=>!ap[it.k]).length>1?'<button class="sm" data-act="ritapplyall">Tout appliquer</button>':''}<div class="row"><span class="sp"></span><button class="sm ghost" data-act="ritai">Nouvelle proposition</button></div></div>`;
}
// lundi de la semaine suivante (pour « Semaine prochaine »)
const nextMon=d=>addDays(d,((8-new Date(d+'T12:00:00').getDay())%7)||7);
const RIT={plan:['Choisir','Ce qui peut attendre','Organiser','Prêt'],shutdown:['Bilan','Demain'],weekplan:['Boulot','Projets','Aperçu'],weekreview:['Chiffres','Habitudes','Réflexion']};
function startRitual(type,day){modalTask=null;const sv=savedRit();ritual=sv&&sv.type===type&&sv.day===(day||cur)?Object.assign(sv,{step:0}):{type,step:0,day:day||cur,picked:{},ai:{}};if(type==='plan'&&todo.listId&&msOn())loadTodoTasks(todo.listId);renderRitual()}
function shell(body,next){const st=RIT[ritual.type],i=ritual.step;return `<div class="rit"><div class="rsteps${st.length<2?' one':''}">${st.map((s,k)=>`<button type="button" class="rtab ${k===i?'on':k<i?'past':''}" data-act="ritgo" data-i="${k}" ${k===i?'aria-current="step"':''}>${esc(s)}</button>`).join('')}<span class="sp" style="background:none"></span></div><div class="ritbody">${body}${aiBox()}</div><div class="mfoot">${i>0?'<button class="ghost" data-act="ritback">Retour</button>':''}<button class="ghost" data-act="close">Plus tard</button><span class="sp"></span><button class="pri" data-act="ritnext">${next||'Continuer'}</button></div></div>`}
const durBtns=t=>`<div class="durs">${durSelect(t)}</div>`;
function renderRitual(){
 // l'écran se redessine (cocher, réordonner) : on garde la place où tu étais dans la liste, tant que l'étape ne change pas
 const rb=document.querySelector('#sheet .ritbody'),keep=rb&&ritual&&window.__ritAt===ritual.type+ritual.step?rb.scrollTop:0;
 try{renderRitual0();if(ritual)window.__ritAt=ritual.type+ritual.step;if(keep){const nb=document.querySelector('#sheet .ritbody');if(nb)nb.scrollTop=keep}}catch(e){console.error(e);showModal(`<div class="rit"><h2>Le rituel n’a pas pu s’afficher</h2><p class="lead">Une erreur l’a bloqué : <code>${esc(e.message||String(e))}</code></p><p class="mute">Envoie ce message à Claude pour qu’il corrige.</p><div class="row" style="justify-content:flex-end"><button data-act="close">Fermer</button></div></div>`)}}
function renderRitual0(){
 if(!ritual)return;ritual.step=Math.min(ritual.step,RIT[ritual.type].length-1);const d=ritual.day,i=ritual.step,dl=fmtDay(d,{weekday:'long',day:'numeric',month:'long'});let h='';
 if(ritual.type==='plan'){
  const info=S.days[d]||{},H=dayHours(d),en=info.energy||'';
  if(i===0){
   // un seul écran : heures repliées, jauge de charge en direct, tâches du jour (revenues en tête) et Plus tard
   const ts=dayTasks(d).filter(t=>!t.done).sort((a,b)=>(b.roll||0)-(a.roll||0)||a.order-b.order);
   const blRank=t=>t.due?0:t.proj?1:2,bl=S.tasks.filter(t=>!t.day&&!t.done).sort((a,b)=>blRank(a)-blRank(b)||(a.due&&b.due?(a.due<b.due?-1:a.due>b.due?1:0):0)||(a.prio==='high'?0:1)-(b.prio==='high'?0:1)||a.order-b.order),td=msOn()&&todo.listId?(todo.tasks[todo.listId]||[]):[];
   const pick=(t,on)=>`<button type="button" class="chk rpick${on?' on':''}" data-act="mv" data-id="${t.id}" data-to="${on?'backlog':d}" aria-pressed="${on}" aria-label="${on?'Retirer de la journée':'Ajouter à la journée'}" title="${on?'Retirer de la journée':'Ajouter à la journée'}"></button>`;
   const energyTxt=en==='low'?'énergie basse':en==='high'?'énergie haute':'énergie normale';
   const hours=ritual.hopen
    ?`<div class="rhours open"><div class="hoursrow"><label>Début<input type="time" step="900" data-rh="s" value="${hhmm(H.s)}"></label><span>→</span><label>Fin<input type="time" step="900" data-rh="e" value="${hhmm(H.e)}"></label></div>
      <div class="rsec">Boulot aujourd’hui</div>${jobPicker(d)}
      <div class="rsec">Ton énergie</div><div class="seg energy">${[['low','Basse','Journée allégée : fin effective 1 h plus tôt'],['','Normale',''],['high','Haute','Tu peux viser un peu plus']].map(([v,l,tt])=>`<button class="sm${en===v?' on':''}" data-act="energy" data-v="${v}" title="${tt}">${l}</button>`).join('')}</div>
      <button type="button" class="sm ghost" data-act="rithours">Replier</button></div>`
    :`<button type="button" class="rhours" data-act="rithours" title="Changer les heures, le boulot ou l’énergie">${ico('clock')}<span>${hhmm(H.s)} → ${hhmm(H.e)} · ${energyTxt}</span><u>modifier</u></button>`;
   h=shell(`<div class="row rhead"><h2>${d===today()?'Ta journée':cap1(dl)}</h2></div><p class="lead">${cap1(dl)}. Qu’est-ce que tu veux faire aujourd’hui ? Touche le rond pour garder ou retirer une tâche : tu règleras les durées à l’étape suivante.</p>
   ${hours}${(()=>{const L0=loadInfo(d),ne=timedEvents(d).length;return ne?`<p class="mute rmeet">${ne} rendez-vous aujourd’hui · ${fmtMin(L0.meet)}</p>`:''})()}${objChips(monday(d))}${typeof cxRitualHtml==='function'?cxRitualHtml():''}
   ${addForm(d,'Ajouter une tâche… (ex. « Relire le devis 20m »)','rit-add')}
   <div class="rsec">Prévu (${ts.length})${ts.some(t=>(t.roll||0)>=1)?' · revenues en tête':''}</div><div class="rlist">${ts.map(t=>`<div class="rrow sel${(t.roll||0)>=4?' hot':''}">${pick(t,true)}<div class="rgrow"><b>${esc(t.title)}</b>${(t.roll||0)>=1||ch(t.channel)||t.src?`<small>${(t.roll||0)>=1?`<span class="rollm">↻ ${t.roll}</span>${(t.roll||0)>=4?' reportée '+t.roll+' fois':''}`:''}${ch(t.channel)?(t.roll?' · ':'')+esc(nodeLabel(t.channel)):''}${t.src?' · To Do':''}</small>`:''}</div>${(t.roll||0)>=1?`<button class="sm ghost" data-act="ritdone" data-id="${t.id}" title="Déjà faite">Faite</button><button class="sm ghost" data-act="mv" data-id="${t.id}" data-to="${addDays(d,1)}">Demain</button>`:''}</div>`).join('')||'<p class="mute">Rien pour l’instant. Journée légère, ou choisis dans Plus tard.</p>'}</div>
   ${bl.length?`<div class="rsec">Plus tard</div><div class="rlist">${bl.slice(0,40).map(t=>`<div class="rrow">${pick(t,false)}<div class="rgrow"><b>${esc(t.title)}</b>${ch(t.channel)?`<small>${esc(nodeLabel(t.channel))}</small>`:''}</div>${t.est?`<span class="pill">${fmtMin(t.est)}</span>`:''}</div>`).join('')}</div>`:''}
   ${td.length?`<div class="rsec">Depuis Microsoft To Do</div><div class="rlist">${td.filter(x=>!S.tasks.some(t=>t.src&&t.src.taskId===x.id&&t.day===d)).map(x=>`<div class="rrow"><div class="rgrow"><b>${esc(x.title)}</b></div><div class="btns"><button class="sm" data-act="todoadd" data-l="${esc(todo.listId)}" data-t="${esc(x.id)}" data-day="${d}">Ajouter</button></div></div>`).join('')}</div>`:''}`,'Suivant');
  }else if(i===1){
   // Sunsama « Ce qui peut attendre » : durée de chaque tâche, jauge de charge, on reporte ce qui ne tiendra pas
   const ts=dayTasks(d).filter(t=>!t.done).sort((a,b)=>(b.roll||0)-(a.roll||0)||a.order-b.order),L=loadInfo(d);
   h=shell(`<div class="row rhead"><h2>Ce qui peut attendre</h2></div><p class="lead">Règle la durée de chaque tâche, puis reporte ce qui ne tiendra pas aujourd’hui. Pour une journée de ${Math.round(L.cap/60)} h, vise plutôt ${Math.max(1,Math.round(L.cap/60*.65))} à ${Math.max(2,Math.round(L.cap/60*.75))} h de travail.</p>${loadBar(d)}
   <div class="rlist">${ts.map(t=>`<div class="rrow sel"><div class="rgrow"><b>${esc(t.title)}</b>${(t.roll||0)>=1?`<small><span class="rollm">↻ ${t.roll}</span></small>`:''}</div><div class="durs">${durSelect(t)}</div><span class="rpush"><button class="sm ghost" data-act="mv" data-id="${t.id}" data-to="${addDays(d,1)}" title="Reporter à demain">Demain</button><button class="sm ghost" data-act="mv" data-id="${t.id}" data-to="${addDays(d,2)}" title="Reporter dans deux jours">Dans 2 jours</button><button class="sm ghost" data-act="mv" data-id="${t.id}" data-to="${nextMon(d)}" title="Reporter à lundi prochain">Semaine prochaine</button><button class="sm ghost" data-act="mv" data-id="${t.id}" data-to="backlog" title="Remettre dans Plus tard">Plus tard</button></span></div>`).join('')||'<p class="mute">Rien de prévu : journée libre.</p>'}</div>`,'Suivant');
  }else if(i===2){
   // Sunsama « Organiser » : l'ordre de la journée et les créneaux (liste ordonnée ou blocs dans l'agenda)
   const ts=dayTasks(d).filter(t=>!t.done),L=loadInfo(d),srt=[...ts].sort((a,b)=>(a.block?a.block.start:'9')<(b.block?b.block.start:'9')?-1:(a.block?a.block.start:'9')>(b.block?b.block.start:'9')?1:a.order-b.order);
   h=shell(`<h2>Organiser</h2><p class="lead">Mets tes tâches dans l’ordre où tu veux les faire : Diem les place dans tes créneaux libres, autour des rendez-vous. Tu peux aussi changer une heure.</p>${loadBar(d)}
   <div class="rlist">${srt.map((t,k)=>`<div class="rrow${t.block?' sel':''}">${mvRowHtml(k,srt.length,`data-id="${t.id}"`,{top:'ritmvtop',up:'ritmvup',down:'ritmvdown',bottom:'ritmvbottom'},{top:'Tout en haut',up:'Monter d’un cran',bottom:'Tout en bas'})}<div class="rgrow"><b>${esc(t.title)}</b><small>${t.block?hm(new Date(t.block.start))+'–'+hm(new Date(t.block.end)):'Pas de créneau'}${t.est?' · '+fmtMin(t.est):''}</small></div><input class="rtime" type="time" step="900" data-ritime="${t.id}" value="${t.block?hm(new Date(t.block.start)):''}" aria-label="Heure de début"></div>`).join('')||'<p class="mute">Aucune tâche : journée libre.</p>'}</div>
   ${srt.some(t=>!t.block)?`<button class="sm rowgap" data-act="ritauto">Placer le reste dans mes créneaux libres</button>`:''}`,'Suivant');
  }else{
   // écran « prêt » : la journée est déjà posée dans les créneaux libres ; on ajuste, on choisit la phare, on commence
   const ts=dayTasks(d).filter(t=>!t.done),L=loadInfo(d),srt=[...ts].sort((a,b)=>(a.block?a.block.start:'9')<(b.block?b.block.start:'9')?-1:1),first=srt.find(t=>t.block);
   h=shell(`<h2>Voilà ta journée</h2><p class="lead">${hhmm(H.s)} → ${hhmm(H.e)} · ${ts.length} tâche${ts.length>1?'s':''} · ${fmtMin(L.task)} de travail${L.meet?' · '+fmtMin(L.meet)+' de rendez-vous':''}${first?` · première à ${hm(new Date(first.block.start))}`:''}. Touche l’étoile pour la tâche phare.</p>
   ${L.over>0?`<div class="overalert" role="alert"><b>${fmtMin(L.over)} de trop</b> : ce qui ne tient pas glissera au fil de la journée.</div>`:''}
   <div class="rlist">${srt.map(t=>`<div class="rrow${t.block?' sel':''}"><button type="button" class="rstar${info.phare===t.id?' on':''}" data-act="phare" data-id="${t.id}" aria-pressed="${info.phare===t.id}" title="${info.phare===t.id?'Tâche phare':'En faire la tâche phare'}" aria-label="Tâche phare">${info.phare===t.id?'★':'☆'}</button><div class="rgrow"><b>${esc(t.title)}</b><small>${t.block?hm(new Date(t.block.start))+'–'+hm(new Date(t.block.end)):'Pas de créneau'}</small></div><input class="rtime" type="time" step="900" data-ritime="${t.id}" value="${t.block?hm(new Date(t.block.start)):''}" aria-label="Heure de début"></div>`).join('')||'<p class="mute">Aucune tâche : journée libre.</p>'}</div>
   ${srt.some(t=>!t.block)?`<button class="sm rowgap" data-act="ritauto">Placer le reste dans mes créneaux libres</button>`:''}
   <label class="rowgap">Une phrase pour ta journée (facultatif)<input data-intent value="${esc(info.intent||'')}" placeholder="Ex. : finir le dossier sans me disperser"></label>`,'C’est parti');
  }
 }else if(ritual.type==='shutdown'){
  // 1) bilan : ce qui reste passe à demain, un mot ; 2) Demain : on prépare la journée suivante comme dans le rituel du matin (Sunsama : « Planifier demain »)
  if(i===1){const td=addDays(d,1),tl=cap1(fmtDay(td,{weekday:'long',day:'numeric',month:'long'})),tts=dayTasks(td).filter(t=>!t.done).sort((a,b)=>(b.roll||0)-(a.roll||0)||a.order-b.order),bl=S.tasks.filter(t=>!t.day&&!t.done).sort((a,b)=>a.order-b.order);
   const pk=(t,on)=>`<button type="button" class="chk rpick${on?' on':''}" data-act="mv" data-id="${t.id}" data-to="${on?'backlog':td}" aria-pressed="${on}" aria-label="${on?'Retirer de demain':'Ajouter à demain'}" title="${on?'Retirer de demain':'Ajouter à demain'}"></button>`;
   h=shell(`<div class="row rhead"><h2>Demain</h2></div><p class="lead">${tl}. Touche le rond pour garder ou retirer une tâche : ainsi tu démarres demain sans avoir à tout décider le matin.</p>${loadBar(td)}
    ${addForm(td,'Ajouter une tâche pour demain…','rit-add')}
    <div class="rsec">Prévu demain (${tts.length})</div><div class="rlist">${tts.map(t=>`<div class="rrow sel${(t.roll||0)>=4?' hot':''}">${pk(t,true)}<div class="rgrow"><b>${esc(t.title)}</b>${(t.roll||0)>=1?`<small><span class="rollm">↻ ${t.roll}</span></small>`:''}</div>${t.est?`<span class="pill">${fmtMin(t.est)}</span>`:''}</div>`).join('')||'<p class="mute">Rien de prévu pour l’instant.</p>'}</div>
    ${bl.length?`<div class="rsec">Plus tard</div><div class="rlist">${bl.slice(0,40).map(t=>`<div class="rrow">${pk(t,false)}<div class="rgrow"><b>${esc(t.title)}</b>${ch(t.channel)?`<small>${esc(nodeLabel(t.channel))}</small>`:''}</div>${t.est?`<span class="pill">${fmtMin(t.est)}</span>`:''}</div>`).join('')}</div>`:''}`,'Fermer la journée');
  }else{
  const ts=dayTasks(d),done=ts.filter(t=>t.done),left=ts.filter(t=>!t.done),sec=ts.reduce((a,t)=>a+actualSec(t),0),srt=[...left].sort((a,b)=>(b.roll||0)-(a.roll||0)),hot=srt.filter(t=>(t.roll||0)>=4).length;
  h=shell(`<h2>${done.length?'Belle journée':'Ta journée'}</h2><p class="lead">${cap1(dl)}</p>
   ${(()=>{const P=dayPvr(d),k=P.rows.length?gapCls(P.gap):'';return `<div class="stat pvrstat"><div><b>${done.length}</b><small>tâche${done.length>1?'s':''} terminée${done.length>1?'s':''}</small></div><div><b>${fmtMin(P.plan)}</b><small>prévues</small></div><div class="${k}"><b>${fmtMin(sec/60)}</b><small>réelles${P.rows.length?' · '+gapTxt(P.gap):''}</small></div></div>${P.rows.length?`<p class="pvrlead">${pvrLine(d)}.${(()=>{const [t,g]=P.rows[0];return Math.abs(g.gap)>=GAP_OK?` Le plus gros écart : « ${esc(t.title)} » (${gapTxt(g.gap)}).`:''})()}</p>`:''}`})()}
   ${done.length?`<div class="rsec">Faites</div><div class="rlist">${done.map(t=>{const g=taskGap(t);return `<div class="rrow sel"><div class="rgrow"><b>${esc(t.title)}</b><small>${actualSec(t)>=60?fmtMin(actualSec(t)/60)+' réelles':'temps non mesuré'}${t.est?' / '+fmtMin(t.est)+' prévues':''}</small></div>${g?gapPill(g.gap):''}</div>`}).join('')}</div>`:'<p class="mute">Aucune tâche cochée. Ça arrive. Demain est un autre jour.</p>'}
   ${left.length?`<div class="rsec">Ce qui reste · passe à demain</div><p class="mute rhint">${hot?(hot>1?hot+' tâches reviennent souvent : décide maintenant ce qu’elles deviennent.':'1 tâche revient souvent : décide maintenant ce qu’elle devient.'):'Rien à faire : tout passe à demain. Change seulement ce que tu veux.'}</p>
   <div class="rlist">${srt.map(t=>`<div class="rrow${(t.roll||0)>=4?' hot':''}"><button class="chk" data-act="ritdone" data-id="${t.id}" aria-label="Cocher : faite" title="Faite"></button><div class="rgrow"><b>${esc(t.title)}</b>${(t.roll||0)>=1?`<small><span class="rollm">↻ ${t.roll}</span>${(t.roll||0)>=4?' reportée '+t.roll+' fois':''}</small>`:''}</div><div class="btns"><button class="sm" data-act="mv" data-id="${t.id}" data-to="${addDays(d,1)}">Demain</button><button class="sm ghost" data-act="mv" data-id="${t.id}" data-to="backlog">Plus tard</button><button class="sm ghost" data-act="rm" data-id="${t.id}">Supprimer</button></div></div>`).join('')}</div>`:''}
   <label class="rowgap">Un mot sur la journée (facultatif)<textarea data-note rows="2" placeholder="Ce qui s’est bien passé, ce que tu ferais autrement…">${esc((S.days[d]||{}).note||'')}</textarea></label>
   ${quoteHtml(pickQuote('soir',d))}`,'Préparer demain');
  }
 }else if(ritual.type==='weekplan'){
  const w=monday(d),pw=addDays(w,-7),pos=weekObjs(pw),os=weekObjs(w);
  if(i===0)h=shell(`<h2>Tes journées de boulot</h2><p class="lead">Pour chaque jour : libre, boulot sans pause ou boulot en veille. Les tâches se placent en conséquence.</p><div class="jobweek">${[...Array(7)].map((_,k)=>{const x=addDays(w,k);return `<div class="jobday"><b>${cap1(fmtDay(x,{weekday:'long',day:'numeric'}))}</b>${jobPicker(x,true)}</div>`}).join('')}</div>`);
  else if(i===1)h=shell(`<h2>Tes projets</h2><p class="lead">Ceux qui se terminent cette semaine sont mis en avant. Rattache-leur des tâches avec <code>+projet</code>.</p>${projListHtml(w)}<div class="row" style="margin-top:10px"><button class="sm" data-act="go" data-v="settings">Gérer les projets</button></div>`);
  else h=shell(`<h2>Ta semaine</h2><p class="lead">La charge prévue jour par jour. Rééquilibre depuis la vue Plusieurs jours (touche N) si un jour déborde.</p>
   <div class="bars">${[...Array(7)].map((_,k)=>{const x=addDays(w,k),L=loadInfo(x);return `<div class="brow"><span>${cap1(fmtDay(x,{weekday:'short',day:'numeric'}))}</span><div class="bt" style="--c:var(--acc)"><i style="width:${Math.min(100,(L.task+L.meet)/L.cap*100)}%"></i></div><span>${fmtMin(L.task+L.meet)}</span></div>`}).join('')}</div>`,'Valider ma semaine');
 }else if(ritual.type==='weekreview'){
  const w=monday(d);
  if(i===0)h=shell(`<h2>Revue de la semaine</h2><p class="lead">Semaine du ${fmtDay(w,{day:'numeric',month:'long'})}</p>${statsHtml(w)}
   <div class="rsec">Projets</div>${projListHtml(w)}`);
  else if(i===1)h=shell(`<h2>Tes habitudes</h2><p class="lead">Pour chacune : la garder, l’alléger (moins souvent ou plus court) ou la mettre en pause. Rendre plus facile, ce n’est pas abandonner.</p>${typeof hbReviewHtml==='function'?hbReviewHtml(w):''}`);
  else h=shell(`<h2>Ce que tu retiens</h2><p class="lead">Ce qui a marché, ce qui a coincé, ce que tu ajustes la semaine prochaine.</p>
   <textarea data-review rows="7">${esc((S.weeks[w]||{}).review||'')}</textarea>`,'Terminer la revue');
 }
 showModal(h);saveRit();
 const R=RIT_AI[ritual.type+ritual.step];
 // plus d'appel automatique du Génie dans les rituels : un bouton ✦ au début suffit
}
// garde ce qui a été saisi sur l'étape en cours (heures, note, revue) ; false si c'est invalide
function ritKeep(){const d=ritual.day,sh=$('#sheet');
 if(ritual.type==='plan'&&ritual.step===0&&sh.querySelector('[data-rh="s"]')){const g=k=>{const x=sh.querySelector(`[data-rh="${k}"]`),[a,b]=(x&&x.value||'').split(':').map(Number);return isNaN(a)?null:a+(b||0)/60};const hs=g('s'),he=g('e');if(hs===null||he===null||he<=hs){toast('L’heure de fin doit être après le début');return false}S.days[d]=Object.assign(S.days[d]||{},{hs,he})}
 if(ritual.type==='shutdown'&&ritual.step===0){const v=sh.querySelector('[data-note]');S.days[d]=Object.assign(S.days[d]||{},{note:v?v.value.trim():''})}
 if(ritual.type==='weekreview'&&ritual.step===2){const w=monday(d),v=sh.querySelector('[data-review]');S.weeks[w]=Object.assign(S.weeks[w]||{},{review:v?v.value.trim():''})}
 return true}
// aller directement à une étape en cliquant sur son onglet
function ritGo(i){if(!ritual||i===ritual.step)return;if(!ritKeep())return;if(ritual.type==='plan'&&i>=2&&!ritual.boxed){ritual.boxed=1;autoBox(ritual.day)}save();ritual.step=Math.max(0,Math.min(RIT[ritual.type].length-1,i));saveRit();renderRitual()}
function ritNext(){
 const n=RIT[ritual.type].length,d=ritual.day;
 const sh=$('#sheet');
 if(!ritKeep())return;
 if(ritual.type==='plan'&&ritual.step===3){const v=sh.querySelector('[data-intent]');emit('ritual:plan',{day:d});S.days[d]=Object.assign(S.days[d]||{},{planned:true,intent:v?v.value.trim():''})}
 if(ritual.type==='shutdown'&&ritual.step===0){emit('ritual:shutdown',{day:d});S.days[d]=Object.assign(S.days[d]||{},{shutdown:true});if(S.running)stopTimer();ritual.rolled=closeDayRoll(d)}
 if(ritual.type==='weekplan'&&ritual.step===2){const w=monday(d);S.weeks[w]=Object.assign(S.weeks[w]||{},{planned:true})}
 save();
 if(ritual.type==='plan'&&ritual.step===1&&!ritual.boxed){ritual.boxed=1;autoBox(d)}
 if(ritual.step>=n-1){const ty=ritual.type,nr=ritual.rolled||0,rd=ritual.day;ritual=null;lsDel(RKEY);closeModal();toast(ty==='plan'?'Journée planifiée. Bon travail !':ty==='shutdown'?'Journée clôturée'+(nr?' : '+nr+' tâche'+(nr>1?'s':'')+' passée'+(nr>1?'s':'')+' à demain':'')+'. Repose-toi bien.':ty==='weekplan'?'Semaine planifiée.':'Revue enregistrée.');if(ty==='shutdown'){chime(520);render()}
  // journée planifiée : on enchaîne sur le focus de la première tâche, au lieu de revenir à l'accueil
  if(ty==='plan'&&rd===today()&&!focusOn){const nx=focusNextTask(null);if(nx){focusNext={done:null,next:nx.id,intro:1};renderFocus();setTimeout(()=>{const b=document.querySelector('#focus .fnextgo');if(b)b.focus()},0)}}
  return}
 ritual.step++;renderRitual();
}

/* ---------- mode focus ---------- */
// tâche terminée dans le focus : on reste dans le focus et on propose de lancer la suivante (au lieu de revenir à la journée)
let focusNext=null; // {done: id de la tâche finie, next: id de la suivante ou null}
const focusNextTask=skip=>dayTasks(today()).find(t=>!t.done&&t.id!==skip&&!t.evId)||null;
function focusAfterDone(id){const nx=focusNextTask(id);focusOn=null;focusSub=null;focusMin=null;focusNext={done:id,next:nx?nx.id:null};renderFocus();render();
 setTimeout(()=>{const b=document.querySelector('#focus .fnextgo');if(b)b.focus()},0)}
// la tâche du focus est terminée, d'où qu'on la coche (grand focus, pastille réduite, liste, touche C) : la fenêtre flottante et le focus proposent la suivante
function focusChain(id){if(typeof pipWin!=='undefined'&&pipWin&&pipId===id){const nx=focusNextTask(id);if(nx){pipId=nx.id;pipNext=true}}focusAfterDone(id);if(typeof pipNext!=='undefined'&&pipNext)pipRender();else if(typeof pipClose==='function')pipClose()}
function focusNextHtml(){const d=T(focusNext.done),n=focusNext.next&&T(focusNext.next),c=n&&ch(n.channel);
 return `<div class="fwrap fnextwrap"><div class="ftop"><span class="ftopacts"><button class="sm ghost" data-act="focusclose" title="Revenir à la journée" aria-label="Revenir à la journée">${ico('x')}<span class="fl">Quitter</span></button></span></div>
 <div class="fnext"><div class="fsub">${focusNext.intro?'Journée planifiée':d?'« '+esc(d.title)+' » terminée':'Terminée'}</div>
 ${n?`<h1 class="ftitle">${focusNext.intro?'On commence ?':'Bravo ! On enchaîne ?'}</h1><div class="fnextcard">${c?`<span class="chip" style="--c:${esc(c.color)}">${esc(c.name)}</span>`:''}<b>${esc(n.title)}</b>${n.est?`<span class="mute">${fmtMin(n.est)}</span>`:''}</div>
 <div class="fnextacts"><button class="pri big fnextgo" data-act="openfocus" data-id="${n.id}">${ico('play')} Lancer le focus</button><button class="ghost" data-act="focusclose">Revenir à la journée</button></div>`
 :`<h1 class="ftitle">Bravo ! Tout est fait pour aujourd’hui.</h1><div class="fnextacts"><button class="pri big fnextgo" data-act="focusclose">Revenir à la journée</button></div>`}</div></div>`}
function openFocus(id,sub){
 const t=T(id);if(!t)return;
 if(!$('#modal').classList.contains('hidden')){$('#modal').classList.add('hidden');modalTask=null;ritual=null}
 focusNext=null;focusOn=id;const fs=sub&&t.subtasks.find(x=>x.id===sub)||t.subtasks.find(x=>!x.d);focusSub=fs?fs.id:null;const fresh=!S.running||S.running.taskId!==id;if(fresh){startTimer(id);chime(523)}activate(t);renderFocus();if(fresh)breathe();
 // la fenêtre flottante s'ouvre toute seule : le navigateur l'autorise seulement juste après un clic ou une touche (le geste qui lance le focus)
 if(pipOk()&&(!navigator.userActivation||navigator.userActivation.isActive))focusPip(id,true);
}
// mode focus « Lampe » : la lampe du Génie ; l'anneau doré se remplit avec le temps prévu, une volute de fumée par sous-tâche faite
const RING_C=2*Math.PI*104;
const FCHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// surprise (v3.0) : en cochant, le Génie sort de la lampe dans une volute d'or, puis s'envole
// horloge du jour : aiguilles dorées, point des secondes qui fait le tour, arc = part de ta journée déjà passée
// horloge du jour : un petit cadran fin à côté de la date, aiguilles des heures et des minutes, sans trotteuse
function clockHtml(){const n=new Date(),[ah,am]=clockAngles(n),hm=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;
 const dots=[0,90,180,270].map(a=>`<circle class="cm" cx="${(32+26*Math.sin(a*Math.PI/180)).toFixed(1)}" cy="${(32-26*Math.cos(a*Math.PI/180)).toFixed(1)}" r="2.4"/>`).join('');
 return `<button class="dclock" data-act="clockwow" title="Il est ${hm}" aria-label="Il est ${n.getHours()} h ${String(n.getMinutes()).padStart(2,'0')}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="cface" cx="32" cy="32" r="30"/>${dots}<g class="hands"><line class="hh" data-live="ch" x1="32" y1="32" x2="32" y2="18" transform="rotate(${ah} 32 32)"/><line class="mh" data-live="cm" x1="32" y1="32" x2="32" y2="10" transform="rotate(${am} 32 32)"/></g><circle class="cc" cx="32" cy="32" r="3.2"/></svg><span class="cdig" data-live="cdig">${hm}</span></button>`}
function clockAngles(n){const m=n.getMinutes(),h=n.getHours()%12+m/60;return [(h*30).toFixed(1),(m*6).toFixed(0)]}
function clockTick(){const c=document.querySelector('.dclock');if(!c)return;const n=new Date(),[ah,am]=clockAngles(n),q=k=>c.querySelector(`[data-live="${k}"]`),hm=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;
 q('ch')?.setAttribute('transform',`rotate(${ah} 32 32)`);q('cm')?.setAttribute('transform',`rotate(${am} 32 32)`);const dg=q('cdig');if(dg&&dg.textContent!==hm){dg.textContent=hm;c.title='Il est '+hm}}
// surprise : la dernière tâche du jour cochée, l'horloge fait deux tours et lâche des étoiles
function clockWow(){const c=document.querySelector('.dclock');if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;c.classList.remove('wow');void c.offsetWidth;c.classList.add('wow');
 const r=c.getBoundingClientRect(),box=document.createElement('div');box.className='cstars';box.setAttribute('aria-hidden','true');box.style.left=(r.left+r.width/2)+'px';box.style.top=(r.top+r.height/2)+'px';
 box.innerHTML=Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2,d=46+((i*37)%30);return `<i style="--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(Math.sin(a)*d).toFixed(0)}px;--d:${(i%5)*40}ms">✦</i>`}).join('');
 document.body.appendChild(box);setTimeout(()=>{box.remove();c.classList.remove('wow')},1800)}
bus.addEventListener('task:done',e=>{const t=e.detail&&e.detail.task;if(!t||t.day!==today())return;if(dayTasks(today()).every(x=>x.done))setTimeout(()=>{clockWow();toast('Journée bouclée ✦')},250)});
function genieWish(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const el=document.createElement('div');el.className='gwish';el.setAttribute('aria-hidden','true');
 el.innerHTML=`<svg viewBox="0 0 200 220"><path class="gwsmoke" d="M100 200c-30-20 30-40 0-70s-35-45 5-70c25-16 35-30 22-48"/><g class="gwfig"><circle cx="128" cy="20" r="14"/><circle cx="123" cy="18" r="2.2" class="gweye"/><circle cx="133" cy="18" r="2.2" class="gweye"/><path d="M122 25q6 5 12 0" class="gwmouth"/></g>${[...Array(9)].map((_,i)=>`<circle class="gwstar" style="--i:${i}" cx="${100+Math.cos(i*0.7)*70}" cy="${110+Math.sin(i*1.3)*80}" r="${2+i%3}"/>`).join('')}</svg>`;
 document.body.appendChild(el);setTimeout(()=>el.remove(),1900)}
function ringFrac(t){const a=actualSec(t);return t.est?Math.min(1,a/(t.est*60)):(a%3600)/3600}
function lampSvg(t,run){
 const f=ringFrac(t),over=!!(t.est&&actualSec(t)>=t.est*60),nd=Math.min(5,(t.subtasks||[]).filter(x=>x.d).length);
 const wisps=[...Array(nd)].map((_,i)=>`<path class="fwisp" style="--i:${i}" d="M${198+i*2} 94c-7-5 5-11-2-18s-12-2-10-9c1-6 7-8 5-15"/>`).join('');
 return `<svg class="flampsvg${run?' run':''}${over?' over':''}" viewBox="0 0 260 260" aria-hidden="true">
 <circle cx="130" cy="130" r="104" class="frtrack"/>
 <circle cx="130" cy="130" r="104" class="frbar" data-live="ring" stroke-dasharray="${(f*RING_C).toFixed(1)} ${RING_C.toFixed(1)}" transform="rotate(-90 130 130)"/>
 <g class="frdots"><circle cx="234" cy="130" r="2"/><circle cx="130" cy="234" r="2"/><circle cx="26" cy="130" r="2"/><circle cx="130" cy="26" r="2"/></g>
 <g class="fwisps">${wisps}</g>
 <g class="fsparks"><circle cx="200" cy="86" r="2.6"/><circle cx="214" cy="78" r="1.8"/><circle cx="196" cy="70" r="1.4"/></g>
 <g class="fbody"><circle cx="78" cy="138" r="13" class="fhandle"/><path d="M168 142C180 136 190 122 200 116c6-4 12 2 8 8-8 14-22 32-42 36z"/><ellipse cx="126" cy="146" rx="48" ry="30"/><path class="flid" d="M96 126a30 22 0 0 1 60 0z"/><circle class="flid" cx="126" cy="100" r="6"/><rect class="ffoot" x="106" y="172" width="40" height="8" rx="4"/>
 ${run?'<circle class="feye" cx="112" cy="150" r="3"/><circle class="feye" cx="140" cy="150" r="3"/>':'<path class="feyec" d="M108 150q4 3 8 0M136 150q4 3 8 0"/>'}<path class="fmouth" d="M119 158q7 5 14 0"/></g>
 <circle class="fflame" cx="206" cy="104" r="7"/>
 </svg>`}
function renderFocus(){
 subTrack();
 if(pipWin)setTimeout(pipRender,0);
 const el=$('#focus');
 if(!focusOn&&focusNext&&(T(focusNext.done)||focusNext.intro)){el.classList.remove('hidden');el.classList.add('lamp');el.innerHTML=focusNextHtml();return}
 if(!focusOn){el.classList.add('hidden');return}
 const t=T(focusOn);if(!t){focusOn=null;el.classList.add('hidden');return}
 const c=ch(t.channel),run=S.running&&S.running.taskId===t.id;
 el.classList.remove('hidden');el.classList.add('lamp');
 const sb=focusSub&&t.subtasks.find(x=>x.id===focusSub),nd=(t.subtasks||[]).filter(x=>x.d).length;
 el.innerHTML=`<div class="fwrap"><div class="ftop">${c?`<span class="chip" style="--c:${esc(c.color)}">${esc(c.name)}</span>`:''}<span class="ftopacts"><button class="sm ghost" data-act="focusmin" title="Réduire (Échap) : le minuteur continue, une pastille permet de revenir">${ico('minimize')}<span class="fl">Réduire</span></button><button class="sm ghost" data-act="focusclose" title="Quitter le focus" aria-label="Quitter le focus">${ico('x')}<span class="fl">Quitter</span></button></span></div>
 <div class="fhead">${sb?`<div class="fsub">${esc(t.title)}</div><div class="fsteps" role="img" aria-label="Sous-tâche ${t.subtasks.indexOf(sb)+1} sur ${t.subtasks.length}">${t.subtasks.map(x=>`<i class="${x.d?'d':x===sb?'cur':''}"></i>`).join('')}<span class="fstepn">${t.subtasks.indexOf(sb)+1}/${t.subtasks.length}</span></div><h1 class="ftitle fsubtitle">${esc(sb.t)}</h1>`:`<h1 class="ftitle">${esc(t.title)}</h1>`}</div>
 <div class="fhero">
 <div class="ftimer"><div class="flamp">${lampSvg(t,run)}</div>
  <div class="finfo"><div class="fclockrow">${focusEdit===t.id?`<input class="fclock fedit" data-fedit="${t.id}" value="${Math.floor(actualSec(t)/60)}" inputmode="numeric" aria-label="Temps passé en minutes (ou 1h20)" title="Minutes, ou 1h20">`:`<button class="fclock${t.est&&actualSec(t)>=t.est*60?' over':''}" data-live="focus" data-act="timeredit" data-id="${t.id}" title="Cliquer pour corriger le temps">${clock(actualSec(t))}</button>`}</div>
  <div class="fmeta">${t.est?'sur '+fmtMin(t.est):'pas de durée prévue · un tour = 1 h'}${(t.subtasks||[]).length?` · ${nd}/${t.subtasks.length} sous-tâche${t.subtasks.length>1?'s':''}`:''}</div>
  <div class="fctl"><button class="${run?'ghost':'pri'} big ftog" data-act="timer" data-id="${t.id}" aria-label="${run?'Pause':'Reprendre'}" title="${run?'Pause (Espace)':'Reprendre (Espace)'}">${ico(run?'pause':'play')}</button><button class="freset" data-act="timerreset" data-id="${t.id}" aria-label="Remettre à zéro (met en pause)" title="Remettre à zéro (met en pause)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button><span class="fadj"><button data-act="timeradj" data-id="${t.id}" data-v="-5" aria-label="Retirer 5 minutes" title="Retirer 5 minutes">−5 min</button><button data-act="timeradj" data-id="${t.id}" data-v="5" aria-label="Ajouter 5 minutes" title="Ajouter 5 minutes">+5 min</button></span></div></div>
 </div>
 <div class="fdonebox"><button class="fchk" data-act="focusdone" data-id="${t.id}" aria-label="Cocher : tâche terminée" title="Cocher : tâche terminée (C)">${FCHK}</button><span class="fchkl">Terminée</span></div>
 </div>
 <div class="subs"><div class="fsubh"><h4>Sous-tâches</h4>${genieBtn('focus',t.id,'Je bloque')}</div><div>${subsHtml(t)}</div><form data-form="sub" data-tid="${t.id}"><input name="t" data-keep="fsub" placeholder="Ajouter une sous-tâche" autocomplete="off"></form></div>
 <textarea class="fnotes" data-fnotes="${t.id}" placeholder="Notes…">${esc(t.notes)}</textarea></div>`;
}

/* ---------- focus flottant : une petite fenêtre qui reste au premier plan, par-dessus les autres applis (Chrome, Edge) ---------- */
let pipWin=null,pipId=null,pipNext=false; // pipNext : la petite fenêtre propose la tâche suivante
const pipOk=()=>'documentPictureInPicture' in window;
async function focusPip(id,auto){
 if(!pipOk()){if(!auto)toast('La fenêtre flottante marche dans Chrome ou Edge, sur ordinateur');return}
 const t=T(id);if(!t)return;pipId=id;
 if(!pipWin){
  try{pipWin=await documentPictureInPicture.requestWindow({width:260,height:100})}catch(e){pipWin=null;if(!auto)toast('Fenêtre flottante refusée par le navigateur');return}
  const d=pipWin.document;[...document.documentElement.attributes].forEach(a=>d.documentElement.setAttribute(a.name,a.value));
  [...document.styleSheets].forEach(ss=>{try{const st=d.createElement('style');st.textContent=[...ss.cssRules].map(r=>r.cssText).join('\n');d.head.appendChild(st)}catch(e){if(ss.href){const l=d.createElement('link');l.rel='stylesheet';l.href=ss.href;d.head.appendChild(l)}}});
  d.title='Diem · focus';
  d.body.addEventListener('click',async e=>{const b=e.target.closest('[data-pa]')||{dataset:{pa:'back'}};const tt=T(pipId);if(!tt)return; // un clic ailleurs que sur un bouton : retour dans Diem
   if(b.dataset.pa==='timer'){if(S.running&&S.running.taskId===tt.id)stopTimer();else startTimer(tt.id);render();renderFocus();pipRender()}
   else if(b.dataset.pa==='done'){
    // 12/12 : s'il reste des sous-tâches, la coche de la fenêtre flottante coche la sous-tâche en cours (comme dans le focus) ; la dernière termine la tâche
    {const sb=(tt.subtasks||[]).length?curSub(tt):null;if(sb&&!sb.d){sb.d=true;chime(780);genieWish();const nx=tt.subtasks.find(z=>!z.d);if(nx){focusSub=nx.id;save();render();if(typeof renderFocus==='function')renderFocus();pipRender();return}}}
    await toggleDone(tt.id);focusAfterDone(tt.id);if(focusNext&&focusNext.next){pipId=focusNext.next;pipNext=true;pipRender()}else{pipClose();toast('Bravo ! Tout est fait.')}}
   else if(b.dataset.pa==='next'){pipNext=false;openFocus(tt.id);pipRender()}
   else if(b.dataset.pa==='back'){window.focus();if(!focusOn&&!pipNext){focusOn=tt.id;focusMin=null;renderFocus();render()}}});
  d.addEventListener('pointerdown',markActive,true); // la fenêtre flottante compte comme « utilisé »
  pipWin.addEventListener('pagehide',()=>{pipWin=null});
 }
 pipRender();
}
// sous-tâche en cours : celle du focus, sinon la première non cochée
function curSub(t){const a=t.subtasks||[];return a.find(x=>x.id===focusSub)||a.find(x=>!x.d)||null}
function pipSubHtml(t){const sb=curSub(t);if(!sb)return'';const a=t.subtasks,i=a.indexOf(sb)+1;return`<div class="pipsub" title="${esc(sb.t)}"><span class="pipsubn">${i}/${a.length}</span> ${esc(sb.t)}</div>`}
function pipClose(){try{pipWin&&pipWin.close()}catch(e){}pipWin=null}
function pipRender(){if(!pipWin)return;const t=T(pipId);if(!t||t.done){pipClose();return}const run=S.running&&S.running.taskId===t.id;
 pipWin.document.body.className='pipbody';
 if(pipNext&&!focusOn&&focusNext&&focusNext.next===t.id){pipWin.document.body.innerHTML=`<div class="focus lamp pip"><div class="piptitle" title="${esc(t.title)}">Suivante : ${esc(t.title)}</div><div class="pipmain"><button class="pipb pri" data-pa="next" aria-label="Lancer le focus" title="Lancer le focus">${ico('play')}</button><button class="pipb" data-pa="back" aria-label="Revenir à Diem" title="Revenir à Diem">${ico('open')}</button></div></div>`;return}
 pipNext=false;
 pipWin.document.body.innerHTML=`<div class="focus lamp pip"><div class="piptitle" title="${esc(t.title)}">${esc(t.title)}</div>${pipSubHtml(t)}<div class="pipmain"><button class="fchk" data-pa="done" aria-label="Cocher : tâche terminée" title="Terminée">${FCHK}</button><div class="pipclock${t.est&&actualSec(t)>=t.est*60?' over':''}" data-pl="clock">${clock(actualSec(t))}</div><button class="pipb${run?'':' pri'}" data-pa="timer" aria-label="${run?'Pause':'Reprendre'}" title="${run?'Pause':'Reprendre'}">${ico(run?'pause':'play')}</button><button class="pipb" data-pa="back" aria-label="Revenir à Diem" title="Revenir à Diem">${ico('open')}</button></div></div>`}
function pipTick(){if(!pipWin||pipNext)return;const t=T(pipId);if(!t){pipClose();return}const c=pipWin.document.querySelector('[data-pl="clock"]');if(c){c.textContent=clock(actualSec(t));c.classList.toggle('over',!!(t.est&&actualSec(t)>=t.est*60))}}

/* ---------- boucle d'une seconde ---------- */
setInterval(()=>{
 const r=S.running,t=r&&T(r.taskId);
 if(t){const el=document.querySelector('[data-live="run"]');if(el)el.textContent=clock(actualSec(t));const mi=document.querySelector('[data-live="mini"]');if(mi)mi.textContent=clock(actualSec(t));
  const f=document.querySelector('[data-live="focus"]');if(f&&focusOn===t.id){f.textContent=clock(actualSec(t));f.classList.toggle('over',!!(t.est&&actualSec(t)>=t.est*60));const rg=document.querySelector('[data-live="ring"]');if(rg){rg.setAttribute('stroke-dasharray',(ringFrac(t)*RING_C).toFixed(1)+' '+RING_C.toFixed(1));rg.closest('svg').classList.toggle('over',!!(t.est&&actualSec(t)>=t.est*60))}}
  const c=document.querySelector(`[data-live="t-${t.id}"]`);if(c){c.textContent=fmtMin(actualSec(t)/60)+' / '+(t.est?fmtMin(t.est):'—');const g=taskGap(t);c.classList.toggle('over',!!(g&&g.gap>=GAP_OK))}}
 clockTick();pipTick();
 document.querySelectorAll('[data-live="now"]').forEach(nl=>{const n=new Date();nl.style.top=((n.getHours()-calGeom().st)*60+n.getMinutes())/60*PX+'px'});
 if(today()!==lastDay){const was=lastDay;lastDay=today();if(cur===was)cur=lastDay;if(lastDay<was&&unrollOver())save();genRecurring();stamp(true);render()}
},1000);

// une respiration avant de commencer : le cercle grandit (inspire) puis se resserre (expire), puis s'efface ; ne bloque rien
function breathe(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const f=document.getElementById('focus');if(!f||f.classList.contains('hidden'))return;
 const o=document.createElement('div');o.className='breathe';o.setAttribute('aria-hidden','true');o.innerHTML='<i></i><span class="in">Inspire</span><span class="out">Expire</span><small class="brskip">Toucher ou une touche pour passer</small>';f.appendChild(o);
 // la respiration ne retient jamais : un toucher, un clic ou une touche l'efface tout de suite (Échap réduit le focus comme d'habitude)
 const kd=e=>{if(e.key!=='Escape'){e.preventDefault();e.stopPropagation()}end()},end=()=>{o.remove();document.removeEventListener('keydown',kd,true)};
 o.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();end()});o.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
 document.addEventListener('keydown',kd,true);setTimeout(end,9000)}catch(e){}}

// agenda 0 h – 24 h : s'ouvre sur le moment présent (aujourd'hui) ou sur le début de ta journée (autres jours), placé au tiers haut
function calFocus(sc,isToday){const n=new Date(),h=isToday?n.getHours()+n.getMinutes()/60:Math.max(0,(S.settings.workStart||9)-0.5);return Math.max(0,h*PX-sc.clientHeight/3)}
