// Diem — gestes communs : un seul code pour tous les éléments
/* Tâches, sous-tâches, créneaux de l'agenda, tâches des projets, projets, routines, habitudes, listes :
   les mêmes gestes partout, à la souris comme au doigt.
   - souris : clic droit = appui long = le menu de l'élément, le même que son bouton ⋯ ; on attrape l'élément n'importe où pour le glisser
   - doigt : toucher = le menu (d'où « Ouvrir la fiche ») ; garder le doigt = l'élément se soulève, on le glisse ou on le lâche pour son menu ; la poignée ⋮⋮ glisse tout de suite
   - plusieurs tâches : ⌘/Ctrl ou Maj + clic, ou « Sélectionner plusieurs » dans le menu
   Un correctif fait ici vaut pour tous les éléments et tous les appareils. */

/* ---------- quel élément est sous le pointeur ---------- */
const ITEM_SEL='.sub[data-drag^="sub|"],.csub[data-drag^="sub|"],.card[data-id],.blk[data-id],[data-drag^="task|"],.hbcard[data-hb],.recrow[data-sid],.tpl[data-sid],section.proj[data-sid]';
// zones où le geste appartient au champ ou au bouton, pas à l'élément
const GEST_SKIP='button,input,textarea,select,a,label,[contenteditable],.chk,[data-rz],[data-adrz]';
// à la souris, on peut attraper un élément même par un de ses boutons (comme avant) ; pas par un champ ni une poignée de durée
const DRAG_SKIP='input,textarea,select,[contenteditable],[data-rz],[data-adrz]';
function itemAt(el){
 const x=el&&el.closest&&el.closest(ITEM_SEL);if(!x)return null;
 if(x.matches('.hbcard'))return{kind:'hab',id:x.dataset.hb,el:x};
 if(x.matches('.recrow'))return{kind:'rec',id:x.dataset.sid,el:x};
 if(x.matches('.tpl'))return{kind:'tpl',id:x.dataset.sid,el:x};
 if(x.matches('section.proj'))return{kind:'proj',id:x.dataset.sid,el:x};
 if(x.matches('.sub,.csub')){const[,tid,sid]=x.dataset.drag.split('|');return T(tid)?{kind:'sub',id:sid,tid,el:x}:null}
 const id=x.dataset.id||(x.dataset.drag||'').split('|')[1];
 return T(id)?{kind:'task',id,el:x}:null;
}
// le menu d'un élément (clic droit, appui long, bouton ⋯)
function itemMenu(it){
 if(!it)return false;
 // sur un élément de la sélection : le même menu, pour toute la sélection
 if(typeof msel!=='undefined'&&msel.size>1&&msel.has(it.id)&&it.kind===mselKind){if(it.kind==='task')taskSheet(mselOrdered([...msel]));else selSheet();return true}
 if(it.kind==='task')taskSheet(it.id);
 else if(it.kind==='rec')recSheet(it.id);
 else if(it.kind==='hab')hbSheet(it.id);
 else if(it.kind==='tpl')editTpl(it.id);
 else if(it.kind==='proj')projSheet(it.id);
 else if(it.kind==='sub')subSheet(it.tid,it.id);
 return true;
}

/* ---------- ordre des listes (projets, routines, habitudes, listes) : une seule règle ---------- */
function sortIds(k,id){const it=document.querySelector(`[data-sort="${k}"] > [data-sid="${id}"]`);return it?[...it.parentElement.children].map(x=>x.dataset.sid).filter(Boolean):[]}
function sortApply(k,ids){
 if(k==='proj')ids.forEach((id,i)=>{const p=(S.projects||[]).find(x=>x.id===id);if(p)p.order=i});
 else if(k==='hab')ids.forEach((id,i)=>{const h=(S.habits||[]).find(x=>x.id===id);if(h)h.order=i+1});
 else if(k==='rec')ids.forEach((id,i)=>{const r=(S.recurring||[]).find(x=>x.id===id);if(r)r.order=i+1}) // 12/12 : un champ « order » (comme habitudes et projets) : la position dans le tableau ne survivait pas à la synchro entre appareils
 else if(k==='tpl'){const m=new Map((S.templates||[]).map(t=>[t.id,t]));S.templates=[...ids.map(id=>m.get(id)).filter(Boolean),...(S.templates||[]).filter(t=>!ids.includes(t.id))]}
}
// monter / descendre depuis un menu : mêmes boutons que pour une tâche
function sortMove(k,id,how){const ids=sortIds(k,id),i=ids.indexOf(id);if(i<0)return false;const xs=ids.filter(x=>x!==id);
 const j=how==='top'?0:how==='bottom'?xs.length:Math.max(0,Math.min(xs.length,i+(how==='up'?-1:1)));if(j===i)return false;
 xs.splice(j,0,id);const pre=undoSnap();sortApply(k,xs);undoCommit(pre,'sort');save();render();return true}
const MVICO={top:'<path d="M5 4h14M12 20V9M6 14l6-6 6 6"/>',up:'<path d="M12 19V5M5 12l7-7 7 7"/>',down:'<path d="M12 5v14M5 12l7 7 7-7"/>',bottom:'<path d="M5 20h14M12 4v11M6 10l6 6 6-6"/>'};
const MVLAB={top:'Tout en haut',up:'Monter d’un cran',down:'Descendre d’un cran',bottom:'Tout en bas'};
// la rangée ⤒ ↑ ↓ ⤓ des menus ; acts : action de chaque bouton (les tâches gardent mvtop…), attrs : attributs communs
function mvRowHtml(i,n,attrs,acts,titles){if(i<0||n<2)return '';
 return `<div class="mvrow">${['top','up','down','bottom'].map(w=>`<button class="mvico" data-act="${acts?acts[w]:'srtmv'}" data-d="${w}" ${attrs} aria-label="${MVLAB[w]}" title="${(titles&&titles[w])||MVLAB[w]}" ${(w==='top'||w==='up')?(i>0?'':'disabled'):(i<n-1?'':'disabled')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MVICO[w]}</svg></button>`).join('')}</div>`}
function sortRow(k,id){const ids=sortIds(k,id);return mvRowHtml(ids.indexOf(id),ids.length,`data-k="${k}" data-id="${esc(id)}"`)}

// menu d'un projet (clic droit ou appui long sur le projet)
// menu rapide d'une habitude : la fiche, la pause, la sélection, la suppression
function hbSheet(id){const h=H(id);if(!h)return;
 showModal(menuSheet({titre:esc(h.name),menu:`
  ${sortRow('hab',h.id)}
  <button data-act="hbopen" data-h="${esc(h.id)}">Ouvrir la fiche</button>
  <button data-act="hbpz" data-h="${esc(h.id)}">${h.paused?'Reprendre':'Mettre en pause'}</button>
  ${selManyBtn('hab',h.id)}
  <button class="danger" data-act="hbdelq" data-h="${esc(h.id)}">Supprimer l’habitude</button>`}))}
function projSheet(id){const p=proj(id);if(!p)return;
 showModal(menuSheet({titre:esc(p.name),menu:`
  ${p.done?'':sortRow('proj',p.id)}
  <button data-act="projfold" data-id="${esc(p.id)}">${p.fold?'Déplier le projet':'Replier le projet'}</button>
  <button data-act="projcat" data-id="${esc(p.id)}">Catégorie…</button>
  <button data-act="projdone" data-id="${esc(p.id)}">${p.done?'Reprendre le projet':'Marquer terminé'}</button>
  ${selManyBtn('proj',p.id)}
  <button class="danger" data-act="projdel" data-id="${esc(p.id)}">Supprimer le projet</button>`}))}
// « Sélectionner plusieurs » : même bouton dans tous les menus (au doigt, on touche ensuite les autres éléments)
const selManyBtn=(k,id)=>`<button data-act="selmany" data-k="${k}" data-id="${esc(id)}">Sélectionner plusieurs</button>`;

// menu d'une sous-tâche : la cocher, la lancer, en faire une tâche, la supprimer
function subSheet(tid,sid){const t=T(tid),s=t&&(t.subtasks||[]).find(x=>x.id===sid);if(!s)return;
 showModal(menuSheet({cls:'subsheet',titre:esc(s.t),sub:`Sous-tâche de « ${esc(t.title)} »`,menu:`
  <button data-act="subt" data-tid="${esc(t.id)}" data-s="${esc(s.id)}">${s.d?'Décocher':'Cocher'}</button>
  <button data-act="subren" data-tid="${esc(t.id)}" data-s="${esc(s.id)}">Renommer</button>
  ${s.d?'':`<button data-act="focussub" data-tid="${esc(t.id)}" data-s="${esc(s.id)}">Focus</button>`}
  <button data-act="subtotask" data-tid="${esc(t.id)}" data-s="${esc(s.id)}">En faire une tâche <small class="mute">juste après sa tâche</small></button>
  <button class="danger" data-act="subd" data-tid="${esc(t.id)}" data-s="${esc(s.id)}">Supprimer</button>`}))}

/* ---------- clic droit = appui long ----------
   À la souris : appui long = clic droit = le menu.
   Au doigt (v3.7) : toucher = le menu (comme le clic droit) ; garder le doigt = l'élément se soulève :
   on le glisse pour le déplacer (autre jour, autre place, projet…), ou on le lâche sur place pour son menu. */
let lpSheetAt=0; // un menu vient de s'ouvrir par appui long : le relâcher ne doit pas ouvrir l'élément par-dessus
let touchHeld=0; // moment où un appui long a soulevé un élément (le balayage jour ± l'ignore)
let touchStartAt=0,gestAt=0; // début du toucher en cours ; dernier glisser / réordonnancement (le toucher qui suit ne doit rien ouvrir)
let dragBegin=null; // fourni par le moteur du glisser plus bas
const LIFT_MS=320; // 12/12 : appui long plus court, tolérance de tremblement plus large (le doigt qui glisse tout de suite = défilement)
(function(){let lp=null,hold=null,tpid=null,lastTouch=0,touchOn=false;
 const clear=()=>{if(lp){clearTimeout(lp.t);lp=null}};
 const drop=()=>{if(hold){hold.it.el.classList.remove('lifted');hold=null}};
 const start=(el,x,y,touch)=>{clear();if(!el.closest||el.closest(GEST_SKIP+',[data-tgrip],[data-sgrip]')||!itemAt(el))return;
  if(!touch)return; // 10/12 : à la souris / au trackpad, maintenir le clic sert à glisser (le menu = clic droit ou deux doigts)
  lp={x,y,t:setTimeout(()=>{lp=null;const it=itemAt(el);if(!it||!el.isConnected)return;try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}
   if(touch){lift(it,x,y);return}
   lpSheetAt=Date.now();itemMenu(it)},touch?LIFT_MS:480)}};
 // l'élément se soulève : ce qu'on pourra en faire en le glissant
 function lift(it,x,y){
  const dsrc=it.el.matches('[data-drag]')?it.el:it.el.closest('[data-drag]');
  const si=it.el.closest('[data-sid]'),box=si&&si.parentElement&&si.parentElement.matches('[data-sort]')?si.parentElement:null;
  hold={it,x,y,dsrc:it.kind==='task'||it.kind==='sub'?dsrc:null,sort:box?{box,it:si}:null};
  touchHeld=Date.now();it.el.classList.add('lifted')}
 const move=(x,y)=>{if(lp&&Math.hypot(x-lp.x,y-lp.y)>14)clear()};
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){tpid=e.pointerId;lastTouch=Date.now()}},true);
 document.addEventListener('touchstart',e=>{touchOn=true;lastTouch=touchStartAt=Date.now();if(e.touches.length!==1){drop();return clear()}const t=e.touches[0];start(e.target,t.clientX,t.clientY,true)},{passive:true});
 document.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;move(t.clientX,t.clientY);
  // soulevé : le doigt déplace l'élément, la page ne défile pas
  if(hold||document.body.classList.contains('touchdrag')||document.body.classList.contains('sortingnow')){if(e.cancelable)e.preventDefault()}
  if(hold&&Math.hypot(t.clientX-hold.x,t.clientY-hold.y)>6){const h=hold;drop();
   if(h.dsrc&&dragBegin)dragBegin(h.dsrc,tpid,h.x,h.y);
   else if(h.sort&&!SRT)SRT={box:h.sort.box,it:h.sort.it,x0:h.x,y0:h.y,pid:tpid,on:false}}},{passive:false});
 // lâché sans bouger : le menu de l'élément
 document.addEventListener('touchend',e=>{if(!e.touches||!e.touches.length)touchOn=false;clear();if(hold){const it=hold.it;drop();if(gestAt>=touchStartAt||document.body.classList.contains('touchdrag')||document.body.classList.contains('sortingnow'))return;lpSheetAt=Date.now();itemMenu(it)}});
 document.addEventListener('touchcancel',()=>{touchOn=false;clear();drop()});
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey)return;start(e.target,e.clientX,e.clientY,false)});
 document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move(e.clientX,e.clientY)});
 document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')clear()});
 document.addEventListener('dragstart',clear,true);
 ['pointerdown','touchstart'].forEach(n=>document.addEventListener(n,()=>{if(lpSheetAt&&Date.now()-lpSheetAt>60)lpSheetAt=0},true));
 document.addEventListener('click',e=>{if(Date.now()-lpSheetAt<900){e.preventDefault();e.stopPropagation();lpSheetAt=0}},true);
 document.addEventListener('contextmenu',e=>{if(e.target.closest('input:not(.subname),textarea,select,[contenteditable]'))return;
  if(Date.now()-lpSheetAt<900){e.preventDefault();return} // le téléphone envoie aussi un clic droit après l'appui long : le menu est déjà là
  const it=itemAt(e.target);if(!it)return;e.preventDefault();
  if(hold||lp||touchOn||Date.now()-lastTouch<1500||Date.now()-gestAt<1500)return; // au doigt, le menu vient au relâcher (on peut encore glisser)
  clear();itemMenu(it)});
})();

/* ---------- au doigt : toucher un élément = son menu (le même que le clic droit), d'où « Ouvrir la fiche » ----------
   Pas en sélection multiple (le toucher ajoute à la sélection), ni sur une case, un bouton, un champ, une poignée. */
(function(){let ptr='mouse';
 document.addEventListener('pointerdown',e=>{ptr=e.pointerType||'mouse'},true);
 document.addEventListener('click',e=>{if(ptr==='mouse'||e.defaultPrevented||!e.target.closest)return;
  if(typeof lpMode!=='undefined'&&lpMode&&msel.size)return;
  // ce toucher a soulevé ou glissé un élément : il a déjà fait son travail, pas de menu en plus
  if(touchHeld>=touchStartAt||gestAt>=touchStartAt||Date.now()-lpSheetAt<900){e.preventDefault();e.stopPropagation();return}
  if(e.target.closest(GEST_SKIP+',[data-tgrip],[data-sgrip],#modal,.focus'))return;
  const it=itemAt(e.target);if(!it||it.kind==='proj')return;
  e.preventDefault();e.stopPropagation();itemMenu(it)},true);
})();

// le clic qui suit le relâcher d'un glisser ne doit pas ouvrir l'élément (un seul clic, juste après)
function swallowClick(mouse){const stop=ev=>{ev.stopPropagation();ev.preventDefault();off()},off=()=>document.removeEventListener('click',stop,true);document.addEventListener('click',stop,true);setTimeout(off,mouse?60:350)}

/* ---------- glisser : un seul moteur, souris et doigt ----------
   Le geste rejoue dragstart / dragover / drop / dragend sur les cibles (events.js décide quoi faire du dépôt).
   À la souris : l'élément entier, après 5 px de mouvement. Au doigt : la poignée ⋮⋮. */
(function(){let G=null;
 const fire=(el,type,x,y,dt)=>{const ev=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(ev,'clientX',{value:x});Object.defineProperty(ev,'clientY',{value:y});Object.defineProperty(ev,'dataTransfer',{value:dt});el.dispatchEvent(ev);return ev};
 const mkDT=()=>{try{return new DataTransfer()}catch(e){const d={};return{setData:(k,v)=>{d[k]=v},getData:k=>d[k]||'',setDragImage(){},effectAllowed:'move',dropEffect:'move',types:[]}}};
 const hscroller=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.scrollWidth>n.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowX))return n}return null};
 const scroller=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight)return n}return document.scrollingElement};
 document.addEventListener('pointerdown',e=>{if(G||e.button>0)return;const mouse=e.pointerType==='mouse';let src,g=null;
  if(mouse){if(e.ctrlKey||e.metaKey||e.shiftKey)return;src=e.target.closest('[data-drag]');const sk=e.target.closest(DRAG_SKIP);if(!src||(sk&&src.contains(sk)&&!sk.matches('input.subname')))return; // le nom d'une sous-tâche (champ) se glisse aussi
   const s=e.target.closest('[data-sid]');if(s&&src.contains(s)&&s!==src)return}
  else{g=e.target.closest('[data-tgrip]');src=g&&g.closest('[data-drag]');if(!src)return;e.preventDefault();try{g.setPointerCapture(e.pointerId)}catch(err){}}
  G={src,mouse,id:e.pointerId,x:e.clientX,y:e.clientY,on:false,dt:null,ghost:null,dx:0,dy:0}},{passive:false});
 // appui long au doigt (plus haut) : l'élément soulevé se glisse avec le même moteur
 dragBegin=(src,pid,x,y)=>{if(G)return;G={src,mouse:false,id:pid,x,y,on:false,dt:null,ghost:null,dx:0,dy:0}};
 document.addEventListener('pointermove',e=>{if(!G||e.pointerId!==G.id)return;const x=e.clientX,y=e.clientY;
  if(!G.on){if(Math.hypot(x-G.x,y-G.y)<5){if(!G.mouse)e.preventDefault();return}
   G.on=true;if(!G.mouse)gestAt=Date.now();{const a=document.activeElement;if(a&&a.matches&&a.matches('input.subname')){try{a.setSelectionRange(0,0)}catch(err){}a.blur()}}G.dt=mkDT();try{getSelection().removeAllRanges()}catch(err){}fire(G.src,'dragstart',G.x,G.y,G.dt);
   const r=G.src.getBoundingClientRect(),gh=G.src.cloneNode(true);gh.classList.add('touchghost');gh.classList.remove('dragging');{const id=(G.src.dataset.drag||'').split('|')[1];if(msel.size>1&&msel.has(id)){gh.classList.add('dragmulti');gh.setAttribute('data-n',msel.size)}}
   gh.style.width=r.width+'px';G.dx=G.x-r.left;G.dy=G.y-r.top;document.body.appendChild(gh);G.ghost=gh;document.body.classList.add('touchdrag');if(!G.mouse)try{navigator.vibrate&&navigator.vibrate(10)}catch(err){}}
  e.preventDefault();G.ghost.style.transform=`translate(${x-G.dx}px,${y-G.dy}px)`;
  G.lx=x;G.ly=y;over();
  // défilement automatique près des bords (à la souris, dragover s'en charge déjà dans la liste)
  },{passive:false});
  // comme le glisser natif : la cible est revue régulièrement même sans mouvement (la liste s'écarte en s'animant)
 function over(){if(!G||!G.on)return;const el=document.elementFromPoint(G.lx,G.ly);if(el)fire(el,'dragover',G.lx,G.ly,G.dt);hEdge(el);
  // au doigt : défilement continu près du haut / du bas, de plus en plus vite vers le bord, même sans bouger le doigt
  const m=90;if(!G.mouse&&(G.ly<m||G.ly>innerHeight-m)){const sc=scroller(el||document.body),k=G.ly<m?-(m-G.ly)/m:(G.ly-(innerHeight-m))/m;if(sc)sc.scrollTop+=Math.round(k*18)}
  clearTimeout(G.ti);G.ti=setTimeout(over,G.mouse?80:30)}
 // de côté (la Semaine : au téléphone un jour à la fois) : tenu près du bord, la bande passe au jour suivant / précédent
 function hEdge(el){const hs=hscroller(el)||hscroller(G.src);if(!hs)return;const r=hs.getBoundingClientRect(),m=Math.min(48,r.width/6),x=G.lx;
  const dir=x<r.left+m?-1:x>r.right-m?1:0;if(!dir){G.hsAt=0;return}const now=Date.now();if(!G.hsAt){G.hsAt=now;return}if(now-G.hsAt<450)return;G.hsAt=now;
  const col=hs.firstElementChild,step=col?col.getBoundingClientRect().width+(parseFloat(getComputedStyle(hs).columnGap)||0):r.width*.8;
  hs.scrollBy({left:dir*step,behavior:lvMotion()?'smooth':'auto'})}
 const end=(e,cancel)=>{if(!G||e.pointerId!==G.id)return;const t=G;G=null;if(t.on&&!t.mouse)gestAt=Date.now();clearTimeout(t.ti);if(!t.on)return;e.preventDefault();
  if(t.ghost){try{window.__ghostTop=t.ghost.getBoundingClientRect().top}catch(err){}t.ghost.remove()}document.body.classList.remove('touchdrag');
  const el=cancel?null:document.elementFromPoint(e.clientX,e.clientY);if(el)fire(el,'drop',e.clientX,e.clientY,t.dt);
  fire(t.src.isConnected?t.src:document.body,'dragend',e.clientX,e.clientY,t.dt);
  // le clic qui suit le relâcher ne doit pas ouvrir l'élément
  swallowClick(t.mouse)};
 document.addEventListener('pointerup',e=>end(e,false));document.addEventListener('pointercancel',e=>end(e,true));
 // le glisser natif du navigateur (images, liens) ne doit pas concurrencer ce moteur
 document.addEventListener('dragstart',e=>{if(e.isTrusted&&e.target.closest&&e.target.closest('[data-drag],[data-sid]'))e.preventDefault()},true);
})();

/* ---------- réordonner une liste (projets, routines, habitudes, listes) : elle se réarrange pendant le geste ---------- */
let SRT=null;
(function(){
 document.addEventListener('pointerdown',e=>{if(SRT||e.button>0)return;const mouse=e.pointerType==='mouse',g=e.target.closest('[data-sgrip]');let it;
  if(g)it=g.closest('[data-sid]');
  else if(mouse&&!(e.ctrlKey||e.metaKey||e.shiftKey)){it=e.target.closest('[data-sid]');if(!it||e.target.closest(GEST_SKIP)&&it.contains(e.target.closest(GEST_SKIP)))return;const dg=e.target.closest('[data-drag]');if(dg&&it.contains(dg))return}
  const box=it&&it.closest('[data-sort]');if(!box||it.parentElement!==box)return;
  if(g)e.preventDefault();
  SRT={box,it,x0:e.clientX,y0:e.clientY,pid:e.pointerId,on:false,mouse};
  if(g)srtOn()});
 function srtOn(){SRT.on=true;if(!SRT.mouse)gestAt=Date.now();SRT.it.classList.add('sorting');document.body.classList.add('sortingnow');try{getSelection().removeAllRanges()}catch(err){}}
 document.addEventListener('pointermove',e=>{if(!SRT||e.pointerId!==SRT.pid)return;
  if(!SRT.on){if(Math.hypot(e.clientX-SRT.x0,e.clientY-SRT.y0)<5)return;srtOn()}
  e.preventDefault();const {box,it}=SRT;
  it.style.transform=`translateY(${e.clientY-SRT.y0}px)`;
  const sib=[...box.children].filter(x=>x!==it&&x.dataset.sid);
  const before=sib.find(x=>{const r=x.getBoundingClientRect();return e.clientY<r.top+r.height/2});
  const next=before||null;if((next&&it.nextElementSibling===next)||(!next&&it===box.lastElementChild))return;
  const first=new Map(sib.map(x=>[x,x.getBoundingClientRect().top])),top0=it.getBoundingClientRect().top-(e.clientY-SRT.y0);
  box.insertBefore(it,next);
  const top1=it.getBoundingClientRect().top-(e.clientY-SRT.y0);SRT.y0+=top1-top0;it.style.transform=`translateY(${e.clientY-SRT.y0}px)`;
  if(lvMotion())sib.forEach(x=>{const dy=first.get(x)-x.getBoundingClientRect().top;if(!dy)return;x.style.transition='none';x.style.transform=`translateY(${dy}px)`;x.offsetHeight;x.style.transition='transform .18s cubic-bezier(.2,.8,.2,1)';x.style.transform=''})},{passive:false});
 function srtEnd(e){if(!SRT||(e&&e.pointerId!==SRT.pid))return;const {box,it,on}=SRT;SRT=null;if(!on)return;it.classList.remove('sorting');document.body.classList.remove('sortingnow');it.style.transform='';
  const ids=[...box.children].map(x=>x.dataset.sid).filter(Boolean),pre=undoSnap();
  sortApply(box.dataset.sort,ids);undoCommit(pre,'sort');save();render();
  swallowClick(e&&e.pointerType==='mouse')}
 document.addEventListener('pointerup',srtEnd);document.addEventListener('pointercancel',srtEnd);
})();

/* ---------- balayer à gauche / à droite : jour suivant / précédent (au doigt) ----------
   Vues Aujourd'hui et Revue (une semaine par balayage dans la Revue, comme les flèches du clavier).
   Ne gêne pas le glisser (poignée ⋮⋮), le réordonnancement, l'appui long, les champs,
   les zones qui défilent de côté, ni le geste « retour » du téléphone sur les bords de l'écran. */
(function(){let W=null;
 const SWIPE_SKIP='input,textarea,select,[contenteditable],[data-tgrip],[data-sgrip],[data-rz],[data-adrz],.sidegrip';
 const sideScroll=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.scrollWidth>n.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowX))return true}return false};
 document.addEventListener('touchstart',e=>{W=null;if(e.touches.length!==1||!(view==='today'||view==='objectives'))return;
  const t=e.touches[0],el=e.target;
  if(!el.closest||!el.closest('#main')||el.closest(SWIPE_SKIP)||!$('#modal').classList.contains('hidden')||focusOn)return;
  if(t.clientX<24||t.clientX>innerWidth-24||sideScroll(el))return;
  W={x:t.clientX,y:t.clientY,dx:0,dy:0,t0:Date.now()}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!W)return;if(e.touches.length!==1){W=null;return}const t=e.touches[0];W.dx=t.clientX-W.x;W.dy=t.clientY-W.y;
  if(Math.abs(W.dy)>40&&Math.abs(W.dy)>Math.abs(W.dx))W=null},{passive:true}); // on fait défiler la page : ce n'est pas un balayage
 document.addEventListener('touchend',()=>{const w=W;W=null;if(!w)return;
  // pendant un glisser, un réordonnancement ou juste après un appui long : rien
  if(document.body.classList.contains('touchdrag')||document.body.classList.contains('sortingnow')||SRT||Date.now()-lpSheetAt<900||touchHeld>=w.t0)return;
  if(Math.abs(w.dx)<60||Math.abs(w.dx)<Math.abs(w.dy)*1.6)return;
  dayStep(w.dx<0?1:-1)},{passive:true});
 document.addEventListener('touchcancel',()=>{W=null});
 // Mac : deux doigts vers la gauche / la droite sur le pavé tactile = jour suivant / précédent (un seul pas par geste : on attend la fin de l'inertie)
 let wx=0,wAt=0,wLock=0,wPrev=0,wStep=0;
 document.addEventListener('wheel',e=>{if(!(view==='today'||view==='objectives')||e.ctrlKey||multiOn())return;
  const el=e.target;if(!el.closest||!el.closest('#main')||el.closest(SWIPE_SKIP)||!$('#modal').classList.contains('hidden')||focusOn||sideScroll(el))return;
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.5)return;
  const now=Date.now(),dx=Math.abs(e.deltaX),gap=now-wAt;wAt=now;
  if(gap>150)wx=0;
  // l'inertie du pavé (événements qui décroissent) ne compte pas ; un nouveau geste = une pause, ou un regain net de vitesse après le dernier pas
  if(now<wLock){const fresh=gap>150||(now-wStep>400&&dx>wPrev*1.6+8);wPrev=dx;if(!fresh){if(dx>=3)wLock=Math.max(wLock,now+150);return}wLock=0;wx=0}
  wPrev=dx;wx+=e.deltaX;
  if(Math.abs(wx)>=90){const sg=wx>0?1:-1;wx=0;wStep=now;wLock=now+600;dayStep(sg)}},{passive:true});
})();
