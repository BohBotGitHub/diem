// Démo Diem : panneau « à tester » (n'existe pas dans la vraie appli)
(function(){
 const MINI=/[?&]mini=1/.test(location.search),BC=window.BroadcastChannel?new BroadcastChannel('diem-demo'):null;
 const ITEMS=[
  ['8/12 · Plus tard : planifiées et backlog','Plus tard, tri « Quand » : ordre chronologique (Cette semaine, Semaine prochaine, Ce mois-ci…), le « Backlog » (tâches sans date) tout en bas. Les planifiées sont en pointillés avec leur date en pastille (« Demain », « Jeudi », « Sem. pro. · jeu. 17 »…) : clique la date pour la changer. Change de tri (Priorité, Projet…) : elles restent visibles et se rangent avec les autres. Le bouton « Planifiées » les cache ou les montre.','backlog'],
  ['8/12 · Projets : planifiées en haut','Projets › Déménagement : les tâches déjà planifiées sont en haut, dans l’ordre de leur date, avec la même pastille et les mêmes pointillés que dans Plus tard ; le backlog du projet suit en dessous.','projects'],
  ['8/12 · Le temps libre avant un rendez-vous se remplit','Volet Agenda à droite, avance de 2 jours avec + : rendez-vous à la banque à 10 h. « Monter l’étagère » (1 h 15) ne tient pas avant : elle passe après, et les tâches plus courtes remplissent le temps libre de 9 h à 10 h au lieu de le laisser vide.','week'],
  ['7/12 · Cocher depuis la pastille','Lance un focus, réduis-le (Échap), puis coche la tâche dans la petite pastille en bas : le focus propose la suivante, comme dans le grand focus.','focusone'],
  ['7/12 · Fin du rituel du matin','Planifie la journée jusqu’au bout (P) : au lieu de revenir à l’accueil, Diem propose « On commence ? » avec le focus de la première tâche.','today'],
  ['7/12 · C dans le focus','Dans le focus, la touche C coche (la sous-tâche en cours, sinon la tâche), comme C dans la liste.','focusone'],
  ['7/12 · Deux appareils','Braindump et discussion du Génie écrits sur le PC et le téléphone : les deux sont gardés, plus rien d’écrasé. « Lire mes mails » n’est plus créée deux fois le matin (pas testable dans la démo).','today'],
  ['7/12 · Statistiques au téléphone','Rétrécis la fenêtre (ou ouvre sur téléphone) : les valeurs au-dessus des barres « Temps suivi par semaine » tiennent sur une ligne, centrées sur leur barre.','stats'],
  ['7/12 · Projets au téléphone','Date de fin, Terminé, lampe et corbeille tiennent sur une seule ligne sous le titre du projet.','projects'],
  ['7/12 · La clôture reporte à demain','Clôture la journée jusqu’au bout (« Journée terminée ») : tout ce qui n’est pas coché passe à demain, en tête de liste, comme le report automatique du matin. Habitudes et routines non faites ne sont pas recopiées, elles reviennent à leur jour.','shutdown'],
  ['7/12 · Une seule coche dans le focus','Lance le focus sur « Préparer la valise » (une sous-tâche) : coche la grande coche une fois, la tâche est terminée.','focusone'],
  ['7/12 · Enchaîner les focus','Tâche finie dans le focus : il reste ouvert et propose la suivante, « Lancer le focus » ou « Revenir à la journée ». La petite fenêtre flottante (Chrome, Edge) propose aussi la suivante.','focusone'],
  ['7/12 · Espace lance le focus','Sur Aujourd’hui, appuie sur Espace : le focus s’ouvre sur la tâche en cours (sinon la prochaine). Dans le focus, Espace = pause.','today'],
  ['7/12 · Inspire / Expire se passe','Au début du focus, un toucher ou une touche efface la respiration tout de suite ; Échap revient dans l’appli.','focusone'],
  ['7/12 · Fenêtre flottante','Un clic n’importe où dans la petite fenêtre (hors boutons) ramène dans Diem (Chrome, Edge sur ordinateur, pas dans la démo intégrée).','today'],
  ['7/12 · Plus d’habitude en double','Corrigé à la source : la tâche d’une habitude ou d’une routine a désormais un numéro fixe par jour, donc PC et téléphone retombent sur la même au lieu d’en créer deux ; le report du soir ne la recopie plus. Les anciens doublons s’effacent seuls : ici « 5 min de piano » était en double, il n’en reste qu’une.','today'],
  ['7/12 · Toucher = le menu','Au téléphone : touche une tâche (ou une habitude, une routine) : son menu s’ouvre, comme le clic droit ; « Ouvrir la fiche » y est.','today'],
  ['7/12 · Appui long = glisser, sans menu en plus','Au téléphone : garde le doigt sur une tâche, elle se soulève : glisse-la ailleurs, le menu ne s’ouvre PAS en même temps. Lâchée sur place sans bouger : là seulement, le menu.','today'],
  ['7/12 · Glisser vers un autre jour','Semaine : glisse une tâche vers un autre jour, à la souris ou au doigt (au téléphone, tiens-la près du bord : on passe au jour suivant).','week'],
  ['7/12 · Lâcher dans le vide','Semaine : lâche une tâche dans le vide en bas d’une colonne, elle va dans ce jour. Aujourd’hui : lâchée sous la dernière tâche, elle passe en dernier.','week'],
  ['7/12 · Changer le jour','Ouvre une tâche de routine et change son jour : elle part vraiment, sans rester en double. Une tâche à heure fixe garde son heure. Menu rapide : « Autre jour » (calendrier).','week'],
  ['v3.7 · Durées des sous-tâches','Ouvre une tâche : chaque sous-tâche a sa petite durée ; dès qu’il y en a une, la durée de la tâche devient leur somme (la liste de durée est alors grisée, avec l’explication). Pareil dans une routine, et une sous-tâche transformée en tâche garde sa durée.','today'],
  ['v3.7 · Lampe d’or','Toutes les actions du Génie (Affiner, Organiser, découper…) et la pastille « catégorie devinée » ont la même lampe dorée, plus d’étoiles ni de baguettes.','today'],
  ['v3.7 · Une pastille par niveau','Sur les tuiles : le pilier est une pastille colorée, le domaine un carré en gras, la catégorie un rond. « Foyer » ne ressemble plus à « Gestion › Administratif ».','today'],
  ['v3.7 · Arbre plus lisible','Même Arbre, libellés plus gros et plus foncés, traits plus épais, contours clairs autour du texte.','tree'],
  ['v3.7 · Boutons en icône','Routines, tâches récurrentes : bouton « + » (nom en info-bulle) ; projets : « Plan d’attaque » en icône.','habits'],
  ['v3.7 · Clic droit sur une habitude','Menu rapide : ordre, ouvrir la fiche, pause, sélectionner plusieurs, supprimer.','habits'],
  ['v3.7 · Mantra','Même police que le reste de l’appli, en italique discret.','today'],
  ['v3.6 · À classer','Les tâches sans catégorie sont regroupées par titre : « Classer » une ligne range d’un coup toutes les tâches du même titre.','recat'],
  ['v3.6 · Fiche unique','Habitudes & routines : ouvre une routine, une tâche récurrente ou une habitude. C’est la même fiche qu’une tâche (durée, échéance, priorité, catégorie, puis le rythme).','fiche'],
  ['v3.6 · Mantra du jour','En haut d’Aujourd’hui, une phrase du jour, à l’essai : Garder ou Refuser (Réglages › Apparence).','today'],
  ['v3.6 · Rendez-vous dans les statistiques','Statistiques : le temps des rendez-vous passés où tu étais occupé compte aussi.','stats'],
  ['v3.6 · Une seule tuile','Les tâches ont la même allure dans la liste, l’agenda et la Semaine ; dans l’agenda, même une tâche de 5 min se coche.','week'],
  ['v3.6 · Icônes','Lance un focus : ▶ / ⏸ qui bascule. « Aujourd’hui » = soleil, « Modifier » = crayon ; la même icône pour la même action dans tous les menus.','today'],
  ['v3.6 · Réglages allégés','Réglages : un réglage par ligne ; la Journée type tient en 5 lignes. Tout en bas de la liste des sections : « Les mots de Diem ».','settings'],
  ['v3.6 · Pages harmonisées','Même en-tête et mêmes espacements sur toutes les pages (compare Projets, Habitudes et Statistiques).','projects']];
 // les coches repartent de zéro à chaque nouvelle démo : la clé dépend du contenu de la liste « à tester »
 const K='diem.demo.checks.'+[...JSON.stringify(ITEMS)].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7).toString(36);
 try{Object.keys(localStorage).filter(k=>/^diem\.demo(\d+\.checks|\.checks\.)/.test(k)&&k!==K).forEach(k=>localStorage.removeItem(k))}catch(e){}
 let st={};try{st=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
 if(MINI){if(BC)BC.onmessage=e=>{if(e.data&&e.data.show)show(e.data.show)};return}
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
  if(k==='add'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const b=document.querySelector('#main [data-act="addopen"]');if(b)b.click()},100)}
  if(k==='picker'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const c=document.querySelector('#main .chip.pc');if(c)c.click()},150)}
  if(k==='projects')document.querySelector('#nav [data-view="projects"]').click();
  if(k==='review')document.querySelector('#nav [data-view="review"]').click();
  if(k==='mail'){sideTab='ai';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
  if(k==='cal'){document.querySelector('#nav [data-view="today"]').click();sideTab='cal';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
  if(k==='recat'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>showModal(recatListHtml()),120)}
  if(k==='focusone'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const t=S.tasks.find(x=>x.title==='Préparer la valise'&&!x.done)||dayTasks(today()).find(x=>!x.done);if(t)openFocus(t.id)},150)}
  if(k==='fiche'){go('habits');setTimeout(()=>{const r=document.querySelector('#main .recrow');if(r)r.click()},150)}
  if(k==='settings')document.querySelector('#nav [data-view="settings"]').click();
  if(k==='shutdown')startRitual('shutdown',today());
  if(k==='plan')startRitual('plan',today());
  if(!MINI&&window.innerWidth<760){min=true;draw()}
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
  if(d==='show'){show(b.dataset.k);if(BC)BC.postMessage({show:b.dataset.k})}
  if(d==='ok'||d==='ko'){const i=b.dataset.i;st[i]=st[i]===d?undefined:d;save();draw()}
  if(d==='reset'){['diem.v1','diem.demo',K].forEach(k=>localStorage.removeItem(k));location.reload()}});
 draw();
})();
