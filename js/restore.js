// Diem — « Récupérer une ancienne version » : Google Drive garde les anciennes versions du fichier de synchro (journee.json).
// On les lit, on compare avec ce que tu as maintenant, et on remet seulement ce qui manque (ou la version la plus complète) : le reste n'est pas touché.
const REST_COLS=[['tasks','Tâche'],['recurring','Routine'],['habits','Habitude'],['projects','Projet'],['templates','Modèle'],['objectives','Objectif']];
let rest={revs:null,cur:null,items:[],q:'',busy:'',err:''};
const restTitle=(c,x)=>x.title||x.name||x.t||'(sans titre)';
const restSig=x=>{const {u,uu,rf,rfAt,...r}=x;return JSON.stringify(r)};
const restSubs=x=>(x.subtasks||x.subs||[]).length;
async function restFileId(){const q=encodeURIComponent("name='journee.json'");const l=await (await dfetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id)`)).json();return l.files&&l.files[0]&&l.files[0].id}
async function restOpen(){rest={revs:null,cur:null,items:[],q:'',busy:'Lecture des anciennes versions…',err:''};restRender();
 try{const id=await restFileId();if(!id)throw new Error('fichier de synchro introuvable');rest.fid=id;
  const l=await (await dfetch(`https://www.googleapis.com/drive/v3/files/${id}/revisions?fields=revisions(id,modifiedTime)&pageSize=200`)).json();
  rest.revs=(l.revisions||[]).sort((a,b)=>a.modifiedTime<b.modifiedTime?1:-1);rest.busy=''}
 catch(e){rest.busy='';rest.err=/insufficient|scope|403/i.test(e.message)?'Accès Drive manquant : reconnecte Google dans Réglages.':e.message}
 restRender()}
async function restPick(rid){rest.busy='Lecture de cette version…';rest.cur=rid;rest.items=[];restRender();
 try{const old=await (await dfetch(`https://www.googleapis.com/drive/v3/files/${rest.fid}/revisions/${rid}?alt=media`)).json();rest.old=old;
  const items=[];
  for(const [c,lab] of REST_COLS)for(const x of old[c]||[]){const now=(S[c]||[]).find(y=>y.id===x.id);
   if(!now)items.push({c,lab,x,why:'absente maintenant'});
   else if(restSubs(x)>restSubs(now))items.push({c,lab,x,why:`version plus complète (${restSubs(x)} sous-tâches, ${restSubs(now)} maintenant)`,repl:true})
   else if(c!=='tasks'&&restSig(x)!==restSig(now))items.push({c,lab,x,why:'réglée autrement dans cette version (nom, sous-tâches, rythme, durée…)',repl:true})}
  rest.items=items;rest.busy=''}
 catch(e){rest.busy='';rest.err=e.message}
 restRender()}
function restApply(c,id){const it=rest.items.find(i=>i.c===c&&i.x.id===id);if(!it)return;
 const x=JSON.parse(JSON.stringify(it.x));x.u=Date.now();x.uu=Date.now();S[c]=S[c]||[];
 if(S.deleted)delete S.deleted[c+':'+id];
 const i=S[c].findIndex(y=>y.id===id);if(i>=0)S[c][i]=x;else S[c].push(x);
 rest.items=rest.items.filter(y=>y!==it);save();render();restRender();toast('« '+restTitle(c,x)+' » récupérée')}
function restRender(){if(!$('#sheet .restsheet')&&$('#modal').classList.contains('hidden')===false&&!rest.keep){}
 const q=norm(rest.q||'');
 const revs=rest.revs?`<div class="restrevs">${rest.revs.slice(0,60).map(r=>{const d=new Date(r.modifiedTime);return `<button class="sm${rest.cur===r.id?' pri':''}" data-act="restpick" data-rid="${esc(r.id)}">${esc(fmtDay(ymd(d),{weekday:'short',day:'numeric',month:'short'}))} ${hm(d)}</button>`}).join('')}</div>`:'';
 const its=rest.items.filter(i=>!q||norm(restTitle(i.c,i.x)).includes(q));
 showModal(`<div class="rit restsheet"><h2>Récupérer une ancienne version</h2>
  <p class="mute" style="margin:6px 0 10px">Google Drive garde les anciennes versions de ta synchro. Choisis un moment d’avant la disparition : Diem montre ce qui manque maintenant ; tu remets seulement ce que tu veux.</p>
  ${rest.err?`<p class="mute">${esc(rest.err)}</p>`:''}${rest.busy?`<p class="mute">${esc(rest.busy)}</p>`:''}${revs}
  ${rest.cur?`<input class="restq" data-restq placeholder="Filtrer par nom (ex. Ménage)…" value="${esc(rest.q||'')}" aria-label="Filtrer">
  <div class="restitems">${its.length?its.map(i=>`<div class="restrow"><div><b>${esc(restTitle(i.c,i.x))}</b><small class="mute"> ${i.lab} · ${restSubs(i.x)} sous-tâche${restSubs(i.x)>1?'s':''} · ${esc(i.why)}</small></div><button class="sm pri" data-act="restitem" data-c="${i.c}" data-id="${esc(i.x.id)}">${i.repl?'Remplacer':'Récupérer'}</button></div>`).join(''):'<p class="mute">Rien de manquant dans cette version.</p>'}</div>`:''}
  <div class="mfoot"><button class="sm ghost" data-act="close">Fermer</button></div></div>`)}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-restq]')){rest.q=e.target.value;const v=e.target.value;restRender();const i=document.querySelector('[data-restq]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}}});
