// Démo Diem : panneau « à tester » (n'existe pas dans la vraie appli)
(function(){
 const ITEMS=[
  ['v3.3 · Clic droit partout','Clic droit (ou appui long, souris ou doigt) sur une tâche, un projet, une routine ou une habitude : son menu, avec les mêmes flèches ⤒ ↑ ↓ ⤓ pour le ranger.','habits'],
  ['v3.3 · Projets comme Aujourd’hui','Glisse une tâche de projet comme dans Aujourd’hui (la tuile entière, plus de double poignée). Dépose-la sur « Aujourd’hui » ou « Plus tard » dans le menu de gauche.','projects'],
  ['v3.3 · Glisser à la souris','Habitudes, routines et projets se glissent aussi par la ligne entière, pas seulement par la poignée ⋮⋮ (au téléphone : la poignée).','habits'],
  ['v3.3 · Plus fluide','L’écran n’est plus redessiné en entier à chaque action : tape dans « Ajouter une tâche à ce projet », coche une tâche ailleurs : le champ garde ce que tu tapes.','projects'],
  ['v3.2.1 · Focus flottant','Lance le focus sur une tâche, puis « Flottant » en haut : une petite fenêtre reste par-dessus tes autres applis (Chrome ou Edge sur ordinateur, hors de claude.ai).','today'],
  ['v3.2.1 · Rituel express','⇧P, ou ••• puis « Rituel express » : heures, charge, tâches du jour (Demain / Plus tard), une phrase, « C’est parti ».','today'],
  ['v3.2 · Horloge et surprise','Petite horloge à côté de la date. Coche la dernière tâche du jour… (ou clique l’horloge).','today'],
  ['v3.2 · Sous « Ajouter une tâche »','Une ligne Habitudes, une ligne Suggestions : seulement des tâches pour aujourd’hui (suite d’un projet, routine à venir, Plus tard, souvent ce jour-là).','today'],
  ['v3.2 · Mode focus','Titre en haut à gauche ; lampe et minuteur ensemble avec Pause, ↺, −5 / +5 min ; grosse case Terminée à droite.','today'],
  ['v3.2 · Projets','Corbeille pour supprimer, poignées pour réordonner, « Aujourd’hui » sur chaque tâche, catégorie du projet, ◆ cliquable. Clic droit sur une tâche à sous-tâches : « En faire un projet ».','projects'],
  ['v3.2 · Plus tard groupé','Les tâches d’un projet restent ensemble quel que soit le tri, puis « Hors projet ».','backlog'],
  ['v3.2 · Routines','Clique une routine : titre, rythme, durée, place, sous-tâches ; « En faire une habitude » ou supprimer.','habits'],
  ['v3.2 · Bascule liste / agenda','Toujours au même endroit, à gauche du bouton du volet de droite, sur toutes les pages.','today'],
  ['v3.1 · Agenda','Zoom − / + (ou ⌘ molette), tâches côte à côte qui s’élargissent, pauses automatiques hachurées (Réglages › Journée type).','today'],
  ['v3.1 · Menu d’une tâche','Clic droit : Demain, Dans 3 jours, Semaine prochaine, Plus tard sur une ligne ; mêmes choix dans la sélection multiple.','today'],
  ['v3.1 · Cibles plus larges','Cases, ⋯ et bouton focus réagissent un peu autour d’eux ; gros bouton focus sur « Maintenant ».','today']];
 const K='diem.demo33.checks';let st={};try{st=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
 const box=document.createElement('div');box.id='demopanel';document.body.appendChild(box);
 const css=document.createElement('style');css.textContent=`body:has(#mselbar:not(.hidden)) #demopanel{bottom:190px}#demopanel{position:fixed;right:12px;bottom:12px;z-index:90;width:min(360px,calc(100vw - 24px));max-height:min(70vh,560px);display:flex;flex-direction:column;background:var(--panel);color:var(--ink);border:2px solid #c2410c;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.2);font-size:14px}
 #demopanel.min{width:auto;max-height:none}#demopanel.min .dpbody{display:none}
 #demopanel .dph{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line);cursor:pointer}#demopanel.min .dph{border:0}
 #demopanel .dph b{flex:1}#demopanel .dpbody{overflow:auto;padding:6px 12px 12px}
 #demopanel .it{padding:8px 0;border-bottom:1px solid var(--line)}#demopanel .it:last-child{border:0}
 #demopanel .it b{display:block;margin-bottom:2px}#demopanel .it p{margin:0 0 6px;color:var(--mute);font-size:13px;line-height:1.4}
 #demopanel .row2{display:flex;gap:6px;flex-wrap:wrap}#demopanel button{min-height:32px;font-size:13px;padding:4px 10px}
 #demopanel .ok{background:#1f7a4f;border-color:#1f7a4f;color:#fff}#demopanel .ko{background:#b4232c;border-color:#b4232c;color:#fff}
 #demopanel .tag{font-size:12px;border-radius:99px;padding:1px 8px;background:var(--panel2);color:var(--mute)}
 @media (max-width:760px){#demopanel{bottom:70px}}`;document.head.appendChild(css);
 let min=window.innerWidth<760;
 function show(k){
  if(['habits','stats','week','settings','dump'].includes(k)){if(typeof go==='function')go(k);return}
  if(k==='today'){window.diem&&location.hash!=='#today'&&(location.hash='#today');document.querySelector('#nav [data-view="today"]').click()}
  if(k==='future'){document.querySelector('#nav [data-view="today"]').click()}
  if(k==='mvision'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{cur=addDays(today(),3);render()},120)}
  if(k==='backlog')document.querySelector('#nav [data-view="backlog"]').click();
  if(k==='tree')document.querySelector('#nav [data-view="tree"]').click();
  if(k==='add'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const i=document.querySelector('#main form.add input');if(i)i.focus()},100)}
  if(k==='picker'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const c=document.querySelector('#main .chip.pc');if(c)c.click()},150)}
  if(k==='projects')document.querySelector('#nav [data-view="projects"]').click();
  if(k==='review')document.querySelector('#nav [data-view="review"]').click();
  if(k==='mail'){sideTab='ai';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
  if(k==='cal'){document.querySelector('#nav [data-view="today"]').click();sideTab='cal';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
  if(k==='settings')document.querySelector('#nav [data-view="settings"]').click();
  if(k==='shutdown')startRitual('shutdown',today());
  if(k==='plan')startRitual('plan',today());
  if(window.innerWidth<760){min=true;draw()}
 }
 function draw(){
  const n=Object.values(st).filter(v=>v==='ok').length,pb=Object.values(st).filter(v=>v==='ko').length;
  box.className=min?'min':'';
  box.innerHTML=`<div class="dph" data-d="tog"><b>Démo · à tester (${n}/${ITEMS.length} ✓${pb?' · '+pb+' ✗':''})</b><span class="tag">${min?'Ouvrir':'Réduire'}</span></div>
  <div class="dpbody"><p style="margin:6px 0;font-size:13px;color:var(--mute)">Version de test avec des tâches fictives. Teste chaque point, puis dis-moi dans la conversation ce qui va ou pas.</p>
  ${ITEMS.map(([t,p,k],i)=>`<div class="it"><b>${i+1}. ${t} ${st[i]==='ok'?'✓':st[i]==='ko'?'✗':''}</b><p>${p}</p><div class="row2"><button data-d="show" data-k="${k}">Montrer</button><button class="${st[i]==='ok'?'ok':''}" data-d="ok" data-i="${i}">Ça me va</button><button class="${st[i]==='ko'?'ko':''}" data-d="ko" data-i="${i}">Pas bon</button></div></div>`).join('')}
  <div class="row2" style="margin-top:8px"><button data-d="reset">Remettre la démo à zéro</button></div></div>`;
 }
 box.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;e.stopPropagation();const d=b.dataset.d;
  if(d==='tog'){min=!min;draw()}
  if(d==='show')show(b.dataset.k);
  if(d==='ok'||d==='ko'){const i=b.dataset.i;st[i]=st[i]===d?undefined:d;save();draw()}
  if(d==='reset'){['diem.v1','diem.demo','diem.demo321.checks'].forEach(k=>localStorage.removeItem(k));location.reload()}});
 draw();
})();
