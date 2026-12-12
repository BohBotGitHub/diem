// Démo Diem : panneau « à tester » (n'existe pas dans la vraie appli)
(function(){
 const OUTER=!!window.DEMO_OUTER;
 const MINI=/[?&]mini=1/.test(location.search),BC=window.BroadcastChannel?new BroadcastChannel('diem-demo'):null;
 // 8/12 : seulement les points en cours de validation (les points validés sortent de la liste)
 const ITEMS=[
  ['12/12 · Synchro fiable entre appareils (3.9.6)','Téléphone et ordinateur montrent exactement la même chose, dans le même ordre. 1) L’ordre que tu ranges à la main n’est plus défait quand tu ouvres Diem sur un autre appareil. 2) La même tâche modifiée sur deux appareils garde les deux modifications (titre ici, sous-tâche cochée là). 3) Une tâche que Diem retire toute seule (routine, report) n’efface plus une modification faite ailleurs. 4) Catégories retirées, indisponibilités, réglages de rendez-vous : fusionnés au lieu de « le dernier écrase l’autre ». Ça ne se voit pas dans la démo (pas de Drive) : à vérifier en vrai sur tes deux appareils après la mise en ligne.',''],
  ['12/12 · Glisser et cases (3.9.7)','1) Projets : une tâche déposée tout en haut y reste (ordre libre, la date n’est plus qu’une pastille). 2) Habitudes et routines : l’ordre des routines que tu choisis est gardé. 3) Fenêtre flottante : la coche valide la sous-tâche en cours ; la dernière termine la tâche. 4) Plusieurs tâches cochées d’affilée (prévues plus tard) s’enchaînent dans l’agenda sans se chevaucher.','today'],
  ['12/12 · Routines : plus de suppression par erreur','Corrige la disparition de « Ménage » : une occurrence de routine que tu as déplacée (samedi → dimanche) ou complétée (une sous-tâche ajoutée) n’est plus jamais supprimée quand tu changes le rythme de la routine ; si deux occurrences se retrouvent le même jour, celle que tu as modifiée est gardée et leurs sous-tâches sont fusionnées. Ça ne se voit pas : rien à tester dans la démo.',''],
  ['12/12 · Récupérer une ancienne version (déjà en ligne)','Réglages › Connexions : lit les anciennes versions de ta synchro Drive et remet ce qui manque. Déjà en ligne en 3.9.4.1 ; dans la démo il n’y a pas de Drive.','settings'],
  ['12/12 · Le Génie sous « Ajouter »','Clique sur « Ajouter » (ou touche A) : sous le champ, le Génie propose une idée par type (tâche, habitude, routine, projet, tâche de projet, mails), jusqu’à 2 sur téléphone et 5 sur grand écran. « + » la prend sans fermer la fenêtre, l’icône ↻ écarte celle-ci et la suivante la remplace. Elles disparaissent dès que tu écris. Celles des pages Habitudes, Routines et Projets restent.','add']
 ];
 // 8/12 : plus de « Ça me va » / « Pas bon » ici : la validation se fait point par point dans le chat ; on efface les anciennes coches
 try{Object.keys(localStorage).filter(k=>/^diem\.demo(\d+\.checks|\.checks\.)/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}
 if(MINI){if(BC)BC.onmessage=e=>{if(e.data&&e.data.show)show(e.data.show)};return}
 const box=document.createElement('div');box.id='demopanel';document.body.appendChild(box);
 const css=document.createElement('style');css.textContent=`body:has(#mselbar:not(.hidden)) #demopanel{bottom:190px}#demopanel{position:fixed;right:12px;bottom:12px;z-index:90;width:min(360px,calc(100vw - 24px));max-height:min(70vh,560px);display:flex;flex-direction:column;background:var(--panel);color:var(--ink);border:2px solid #c2410c;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.2);font-size:14px}
 #demopanel.min{width:auto;max-height:none}#demopanel.min .dpbody{display:none}
 #demopanel .dph{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line);cursor:pointer}#demopanel.min .dph{border:0}
 #demopanel .dph b{flex:1}#demopanel .dpbody{overflow:auto;padding:6px 12px 12px}
 #demopanel .it{padding:8px 0;border-bottom:1px solid var(--line)}#demopanel .it:last-child{border:0}
 #demopanel .it b{display:block;margin-bottom:2px}#demopanel .it p{margin:0 0 6px;color:var(--mute);font-size:13px;line-height:1.4}
 #demopanel .row2{display:flex;gap:6px;flex-wrap:wrap}#demopanel button{min-height:32px;font-size:13px;padding:4px 10px}
 #demopanel .tag{font-size:12px;border-radius:99px;padding:1px 8px;background:var(--panel2);color:var(--mute)}
 #demopanel .vq{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}#demopanel .vq textarea{width:100%;margin-top:6px;font-size:13px;min-height:44px}#demopanel .vst{display:block;margin-top:2px;color:var(--mute);font-size:12px}
@media (max-width:760px){#demopanel{bottom:70px}}`;document.head.appendChild(css);
 let min=window.innerWidth<760;
 function show(k){
  if(typeof closeModal==='function')try{closeModal()}catch(e){}
  if(['habits','stats','week','settings','dump'].includes(k)){if(typeof go==='function')go(k);return}
  if(k==='today'){window.diem&&location.hash!=='#today'&&(location.hash='#today');document.querySelector('#nav [data-view="today"]').click()}
  if(k==='future'){document.querySelector('#nav [data-view="today"]').click()}
  if(k==='mvision'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{cur=addDays(today(),3);render()},120)}
  if(k==='backlog')document.querySelector('#nav [data-view="backlog"]').click();
  if(k==='tree')document.querySelector('#nav [data-view="tree"]').click();
  if(k==='add'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const b=document.querySelector('#main [data-act="addopen"]');if(b)b.click()},100)}
  if(k==='picker'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const c=document.querySelector('#main .chip.pc');if(c)c.click()},150)}
  if(k==='habits')document.querySelector('#nav [data-view="habits"]').click();
  if(k==='projects')document.querySelector('#nav [data-view="projects"]').click();
  if(k==='review')document.querySelector('#nav [data-view="review"]').click();
  if(k==='mail'){sideTab='ai';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
  if(k==='cal'){document.querySelector('#nav [data-view="today"]').click();sideTab='cal';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
  if(k==='recat'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>showModal(recatListHtml()),120)}
  if(k==='focusone'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const t=S.tasks.find(x=>x.title==='Préparer le sac de régie'&&!x.done)||dayTasks(today()).find(x=>!x.done);if(t)openFocus(t.id)},150)}
  if(k==='fiche'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const t=S.tasks.find(x=>x.title==='Préparer le sac de régie'&&!x.done);if(t)openTask(t.id)},150)}
  if(k==='notifs'){document.querySelector('#nav [data-view="settings"]').click();setTimeout(()=>{const h=[...document.querySelectorAll('#main h2')].find(x=>/Notifications/.test(x.textContent));if(h)h.scrollIntoView({block:'start'})},150)}
  if(k==='settings')document.querySelector('#nav [data-view="settings"]').click();
  if(k==='shutdown')startRitual('shutdown',today());
  if(k==='pvr'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{sideTab='cal';if(window.innerWidth<=760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide();if(typeof uiOpen!=='undefined'&&uiOpen!=='pvr'){const c=document.querySelector('#main .sumchip[data-k="pvr"]');if(c)c.click()}},150)}
  if(k==='subren'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const t=S.tasks.find(x=>x.title==='Préparer le sac de régie'&&!x.done);if(t&&t.subtasks[0])subSheet(t.id,t.subtasks[0].id)},150)}
  if(k==='multi'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const b=document.querySelector('[data-act="multi"]');if(b&&!multiOn())b.click()},200)}
  if(k==='plan')startRitual('plan',today());
  if(k==='jour2'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const t=dayTasks(today()).find(x=>!x.done);if(t)taskSheet(t.id)},150)}
  if(k==='pin'){document.querySelector('#nav [data-view="today"]').click();setTimeout(()=>{const t=dayTasks(today()).find(x=>!x.done&&x.block);if(t)openTask(t.id)},150)}
  if(!MINI&&window.innerWidth<760){min=true;draw()}
 }
 function draw(){
  box.className=min?'min':'';
  box.innerHTML=`<div class="dph" data-d="tog"><b>Démo · à tester (${ITEMS.length})</b><span class="tag">${min?'Ouvrir':'Réduire'}</span></div>
  <div class="dpbody"><p style="margin:6px 0;font-size:13px;color:var(--mute)">Version de test avec des tâches fictives, sur une journée déjà entamée. « Montrer » t’emmène au bon endroit ; « Ça me va » part tout de suite à Claude ; pour « Pas bon », écris ta remarque puis « Envoyer ».</p>
  ${ITEMS.map(([t,p,k],i)=>`<div class="it"><b>${i+1}. ${t}</b><p>${p}</p><div class="row2"><button data-d="show" data-k="${k}">Montrer</button></div>${MINI?'':`<div class="vq" data-i="${i}"><div class="row2"><button data-d="ok" data-i="${i}">Ça me va</button><button data-d="ko" data-i="${i}">Pas bon</button></div><textarea data-d="note" data-i="${i}" rows="2" placeholder="Remarque (surtout si pas bon)…" aria-label="Remarque"></textarea><div class="row2" style="margin-top:6px"><button data-d="send" data-i="${i}" class="vsend">Envoyer</button></div><small class="vst" aria-live="polite"></small></div>`}</div>`).join('')}
  <div class="row2" style="margin-top:8px"><button data-d="reset">Remettre la démo à zéro</button></div></div>`;
 }
 box.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;e.stopPropagation();const d=b.dataset.d;
  if(d==='tog'){min=!min;draw();if(typeof paint==='function')paint()}
  if(d==='show'){if(!OUTER)show(b.dataset.k);if(BC)BC.postMessage({show:b.dataset.k})}
  if(d==='reset'){['diem.v1','diem.demo','diem.ritauto'].forEach(k=>localStorage.removeItem(k));location.reload()}});

 // Réponses de validation : une fiche par point dans la base de l'artefact (collection « validation »), relue par Claude pour répartir dans les fils
 const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
 const VER=()=>{if(window.DEMO_VER)return 'v'+window.DEMO_VER;const b=document.querySelector('.navver b');return b?b.textContent.split(' ')[0]:''};
 let vdb=null;const ans={};
 const paint=()=>box.querySelectorAll('.vq').forEach(q=>{const i=+q.dataset.i,a=ans[slug(ITEMS[i][0])]||{};
  q.querySelectorAll('[data-d=ok],[data-d=ko]').forEach(b=>{const on=a.verdict===b.dataset.d;b.style.fontWeight=on?'700':'';b.style.outline=on?'2px solid '+(b.dataset.d==='ok'?'#2e7d4f':'#c0392b'):''});
  const ta=q.querySelector('textarea');if(document.activeElement!==ta)ta.value=a.note||'';
  const st=q.querySelector('.vst');if(!st.textContent||/enregistré$/.test(st.textContent))st.textContent=a.at?(a.verdict==='ok'?'Ça me va':a.verdict==='ko'?'Pas bon':'Remarque')+' · enregistré':''});
 const save=(i,patch)=>{const key=slug(ITEMS[i][0]),a=Object.assign({key,title:ITEMS[i][0],verdict:'',note:'',version:VER()},ans[key]||{},patch,{at:new Date().toISOString()});ans[key]=a;paint();
  if(vdb)vdb.doc('validation/'+key).set(a).catch(()=>{const st=box.querySelector('.vq[data-i="'+i+'"] .vst');if(st)st.textContent='Non enregistré (hors ligne ?)'});else{const st=box.querySelector('.vq[data-i="'+i+'"] .vst');if(st)st.textContent='Non enregistré : ouvre la démo depuis claude.ai'}};
 let cm=null;const thr={};
 const stat=(i,t)=>{const st=box.querySelector('.vq[data-i="'+i+'"] .vst');if(st)st.textContent=t};
 // envoie la réponse à Claude (commentaire envoyé à Claude : il traite le point aussitôt, en parallèle) ; sinon elle reste dans la base
 const toClaude=async(i,text)=>{if(!cm)return false;try{if((await cm.canSendToClaude())!=='available')return false;const key=slug(ITEMS[i][0]);
  if(thr[key])await cm.sendToClaude({threadId:thr[key],text});else{const anchor=await cm.anchorFor(box.querySelector('.vq[data-i="'+i+'"]'));const r=await cm.sendToClaude({anchor,text});thr[key]=r.threadId}return true}catch(e){return false}};
 const sendIt=async(i,verdict,note)=>{const lab=verdict==='ok'?'Ça me va':verdict==='ko'?'Pas bon':'Remarque';const text='[Validation '+VER()+'] Point '+(i+1)+' « '+ITEMS[i][0]+' » : '+lab+(note?' — '+note:'');
  stat(i,'Envoi…');save(i,{verdict,note});const ok=await toClaude(i,text);stat(i,ok?lab+' · envoyé à Claude':lab+' · enregistré (Claude le lira)')};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-d=ok],[data-d=ko],[data-d=send]');if(!b)return;const i=+b.dataset.i,q=box.querySelector('.vq[data-i="'+i+'"]'),n=q.querySelector('textarea').value.trim(),a=ans[slug(ITEMS[i][0])]||{};
  if(b.dataset.d==='ok')sendIt(i,'ok',n);
  else if(b.dataset.d==='ko')save(i,{verdict:'ko',note:n});
  else{if(!n&&a.verdict!=='ko')return;sendIt(i,a.verdict==='ko'?'ko':'note',n)}});
 box.addEventListener('change',e=>{const t=e.target.closest('textarea[data-d=note]');if(t)save(+t.dataset.i,{note:t.value})});
 if(!MINI&&window.claude&&claude.use)claude.use('comments').then(c=>{cm=c}).catch(()=>{});
 if(!MINI&&window.claude&&claude.use)claude.use('db').then(db=>{if(!db)return;vdb=db;db.collection('validation').onSnapshot(sn=>{sn.docs.forEach(d=>{ans[d.id]=d.data()});paint()},()=>{})}).catch(()=>{});
 draw();paint();
})();
