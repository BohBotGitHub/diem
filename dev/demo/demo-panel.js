// Démo Diem : panneau « à tester » (n'existe pas dans la vraie appli)
(function(){
 const OUTER=!!window.DEMO_OUTER;
 const MINI=/[?&]mini=1/.test(location.search),BC=window.BroadcastChannel?new BroadcastChannel('diem-demo'):null;
 // 8/12 : seulement les points en cours de validation (les points validés sortent de la liste)
 const ITEMS=[
  ['13/12 · Rituel du matin : réorganiser','Ouvre le rituel du matin, va à l’étape « Organiser » : déplace une tâche (flèches ou glisser), la liste se met à jour tout de suite. À l’étape « Ce qui peut attendre », chaque tâche a maintenant Demain, Dans 2 jours, Semaine prochaine et Plus tard. À l’étape « Choisir », la liste « Plus tard » met d’abord les échéances proches puis les projets ; cocher une tâche ne te ramène plus au début.',''],
  ['13/12 · Habitude : place dans la journée','Habitudes › ouvre une habitude › « Place dans la journée » (toujours visible) : en bas, en haut ou selon le Génie. Elle vaut aussi quand tu ajoutes l’habitude à la main (pastille sous « Ajouter ») et pour ses tâches déjà prévues.','habits'],
  ['13/12 · Éclater une tâche à sous-tâches','Aujourd’hui › clic droit (ou toucher) sur « Préparer le sac de régie » : « Transformer en tâches » (chaque sous-tâche devient une tâche au même endroit) ou « En faire un projet » (la première sous-tâche reste dans le jour, les autres vont dans le projet).','today'],
  ['13/12 · Mails : plus intelligents, boutons Lu et Supprimer','Onglet Mails du volet de droite : la lampe d’un mail ouvre « Ajouter une tâche » déjà remplie par le Génie, et le bouton « Proposer des tâches » en haut propose des tâches pour tous les mails (pas de clé dans la démo, donc pas de réponse du Génie) ; à droite de chaque mail, « Marquer comme lu » (coche) et « Supprimer » (corbeille). Dans la vraie appli, promotions, newsletters et enquêtes de satisfaction n’apparaissent plus. Sur le vrai Diem, ces deux boutons demandent d’abord une autorisation Gmail plus large.','mail']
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
  if(k==='mail'){sideTab='mail';if(window.innerWidth<760){document.body.classList.add('side-open')}else{lsSet('diem.pside','show');applyPanes()}renderSide()}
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
  <div class="dpbody"><p style="margin:6px 0;font-size:13px;color:var(--mute)">Version de test avec des tâches fictives, sur une journée déjà entamée. « Montrer » t’emmène au bon endroit ; coche « Ça me va » ou « Pas bon » (et écris une remarque si besoin) ; tout part d’un seul coup avec « Envoyer le bilan » en bas.</p>
  ${ITEMS.map(([t,p,k],i)=>`<div class="it"><b>${i+1}. ${t}</b><p>${p}</p><div class="row2"><button data-d="show" data-k="${k}">Montrer</button></div>${MINI?'':`<div class="vq" data-i="${i}"><div class="row2"><button data-d="ok" data-i="${i}">Ça me va</button><button data-d="ko" data-i="${i}">Pas bon</button></div><textarea data-d="note" data-i="${i}" rows="2" placeholder="Remarque (surtout si pas bon)…" aria-label="Remarque"></textarea><small class="vst" aria-live="polite"></small></div>`}</div>`).join('')}
  ${MINI?'':`<div class="vq" id="dpfinal" style="margin-top:8px"><div class="row2"><button data-d="bilan" class="vsend">Envoyer le bilan</button></div><small class="vfin" aria-live="polite"></small></div>`}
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
 const paint=()=>box.querySelectorAll('.vq[data-i]').forEach(q=>{const i=+q.dataset.i,a=ans[slug(ITEMS[i][0])]||{};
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
 // un seul envoi, à la fin : le bilan de tous les points (Ça me va, Pas bon, remarques)
 const bilan=async()=>{const fin=box.querySelector('#dpfinal .vfin'),say=t=>{if(fin)fin.textContent=t};
  const rows=ITEMS.map(([t],i)=>{const a=ans[slug(t)]||{},v=a.verdict==='ok'?'Ça me va':a.verdict==='ko'?'Pas bon':(a.note?'Remarque':'Pas testé');return {i,t,v,n:(a.note||'').trim()}});
  if(rows.every(r=>r.v==='Pas testé')){say('Réponds d’abord à au moins un point.');return}
  const text='[Bilan démo '+VER()+']\n'+rows.map(r=>(r.i+1)+'. « '+r.t+' » : '+r.v+(r.n?' — '+r.n:'')).join('\n');
  say('Envoi…');let ok=false,saved=false;
  try{if(vdb){await vdb.doc('validation/bilan-'+Date.now()).set({key:'bilan',title:'Bilan',version:VER(),text,at:new Date().toISOString()});saved=true}}catch(e){}
  try{if(cm&&(await cm.canSendToClaude())==='available'){const anchor=await cm.anchorFor(box.querySelector('#dpfinal'));await cm.sendToClaude({anchor,text});ok=true}}catch(e){}
  say(ok?'Bilan envoyé à Claude.':saved?'Bilan enregistré dans la démo : Claude le lit de là.':'Envoi impossible ici : copie le bilan et colle-le dans le chat.');
  if(!ok&&!saved)try{await navigator.clipboard.writeText(text);say('Envoi impossible ici : bilan copié, colle-le dans le chat.')}catch(e){}};
 box.addEventListener('click',e=>{const bb=e.target.closest('[data-d=bilan]');if(bb){bilan();return}const b=e.target.closest('[data-d=ok],[data-d=ko]');if(!b)return;const i=+b.dataset.i,q=box.querySelector('.vq[data-i="'+i+'"]'),n=q.querySelector('textarea').value.trim();
  save(i,{verdict:b.dataset.d,note:n})});
 box.addEventListener('change',e=>{const t=e.target.closest('textarea[data-d=note]');if(t)save(+t.dataset.i,{note:t.value})});
 if(!MINI&&window.claude&&claude.use)claude.use('comments').then(c=>{cm=c}).catch(()=>{});
 if(!MINI&&window.claude&&claude.use)claude.use('db').then(db=>{if(!db)return;vdb=db;db.collection('validation').onSnapshot(sn=>{sn.docs.forEach(d=>{ans[d.id]=d.data()});paint()},()=>{})}).catch(()=>{});
 draw();paint();
})();
