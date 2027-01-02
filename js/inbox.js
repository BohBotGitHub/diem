// Diem — boîte de réception Claude.
// Dans n'importe quelle conversation Claude, la compétence « diem » dépose un fichier JSON dans le dossier
// « Diem · boîte de réception » de ton Google Drive (connecteur Drive). Diem lit ces fichiers à chaque synchro :
//  - kind « add »     : ce que tu as demandé toi-même, ajouté directement ;
//  - kind « suggest » : des suggestions tirées de tes conversations, présentées par le Génie (à accepter une par une).
// Diem ne fait que lire (accès drive.readonly) ; les fichiers déjà traités sont retenus par leur identifiant.
const INBOX_NAME='Diem · boîte de réception';
let inboxBusy=false,inboxState='';
function inboxOk(){return !!gTok()&&/auth\/drive(\.readonly)?(\s|$)/.test(gScope())}
function inboxAllow(){lsSet('diem.g.inbox','1');gLogin()}
function inboxStop(){lsDel('diem.g.inbox');const t=gTok();
 if(t){toast('Lien avec Claude arrêté : reconnexion à Google…');fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(t),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'}}).catch(()=>{}).finally(()=>{lsDel('diem.g');setTimeout(()=>gLogin(),600)});return}
 render()}

async function inboxPoll(){
 if(!inboxOk()||inboxBusy)return;inboxBusy=true;
 try{
  let fid=S.settings.inboxFolder;
  // « 'me' in owners » : un dossier ou un fichier du même nom partagé par quelqu'un d'autre est ignoré
  if(!fid){const q=encodeURIComponent(`name='${INBOX_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false and 'me' in owners`);
   const l=await (await dfetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`)).json();
   fid=l.files&&l.files[0]&&l.files[0].id;if(!fid){inboxState='Dossier pas encore créé : il le sera à ta première demande dans Claude.';return}
   S.settings.inboxFolder=fid}
  const q=encodeURIComponent(`'${fid}' in parents and trashed=false and 'me' in owners and mimeType!='application/vnd.google-apps.folder'`);
  const l=await (await dfetch(`https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=createdTime%20desc&pageSize=100&fields=files(id,name,createdTime)`)).json();
  const seen=new Set(S.settings.inboxSeen||[]),n0=seen.size;let n=0;
  // les 100 plus récents, traités du plus ancien au plus récent
  for(const f of (l.files||[]).sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))){if(seen.has(f.id))continue;
   let j=null,txt;try{txt=await (await dfetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`)).text()}catch(e){continue} // pas lu (réseau) : on réessaiera
   try{j=JSON.parse(txt)}catch(e){j=null}
   if(j&&j.diem&&j.kind!=='test')try{n+=inboxApply(j,f.id,Date.parse(f.createdTime)||Date.now())}catch(e){} // un fichier mal formé n'empêche pas de lire les suivants
   seen.add(f.id)}
  S.settings.inboxSeen=[...seen].slice(-400);
  inboxState='Vérifiée à '+hm(new Date());
  if(n){genRecurring();save();render();renderSide&&renderSide()}
  else if(seen.size!==n0)save();
 }catch(e){inboxState='Erreur : '+e.message;if(/insufficient|scope|403/i.test(e.message))inboxState='Accès Drive manquant : clique « Autoriser » à nouveau.'}
 finally{inboxBusy=false;document.querySelectorAll('[data-live="inbox"]').forEach(x=>x.textContent=inboxState)}
}

/* ---------- lecture d'un fichier ---------- */
// une vraie date AAAA-MM-JJ (« 2026-13-45 » ou « vendredi » n'en sont pas)
const isYmd=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&ymd(parseYmd(d))===d;
const ixDay=d=>{if(!d)return undefined;if(d==='backlog')return null;if(d==='today'||d==='aujourd’hui'||d==='aujourd\'hui')return today();if(d==='tomorrow'||d==='demain')return addDays(today(),1);return isYmd(d)?d:undefined};
const ixCat=n=>{if(!n)return null;const c=(typeof findNode==='function'&&findNode(n))||chByName(n);return c?c.id:null};
const DOWS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
// ce qui vient de l'extérieur (fichier, Génie) n'a que des textes là où on attend un texte, et des durées d'une journée au plus
const ixStr=v=>typeof v==='string'?v.slice(0,5000):typeof v==='number'?String(v):'',ixMin=v=>{v=Math.round(+v);return v>0?Math.min(v,1440):0};
function ixClean(it){const o=Object.assign({},it);
 for(const k of ['type','title','name','quick','day','due','end','from','cat','category','project','prio','where','notes','at','rule','freq','kind','icon','reason'])if(o[k]!==undefined)o[k]=ixStr(o[k]);
 if(!['home','out','any'].includes(o.where))delete o.where;
 if(o.est!==undefined)o.est=ixMin(o.est);
 if(o.subtasks!==undefined)o.subtasks=(Array.isArray(o.subtasks)?o.subtasks:[]).slice(0,100).map(ixStr).filter(Boolean);
 if(o.tasks!==undefined)o.tasks=(Array.isArray(o.tasks)?o.tasks:[]).slice(0,200).filter(Boolean).map(x=>typeof x==='object'?ixClean(x):ixStr(x)).filter(Boolean);
 if(!Array.isArray(o.days))delete o.days;return o}
// qui envoie : « from » en tête du fichier, sinon le début de la note (« Finances : … », protocole de liaisons.md)
const ixSender=j=>{const m=ixStr(j.note).match(/^\s*(Architecte|Finances|Sana\/Sano|Sana|Sano|Conversation)\s*:/i),s=(ixStr(j.from).replace(/\s+/g,' ').trim()||(m?m[1]:'')).slice(0,20);return /^claude$/i.test(s)?'':s};
// ce qui est demandé mais n'existe pas dans Diem (catégorie, projet) : dit à Jonathan, jamais ignoré en silence
function ixWarns(it,inProj){const ty=it.type||'task',W=[],c=ixStr(it.cat||it.category).trim(),add=x=>{if(!W.includes(x))W.push(x)},noCat=n=>add('catégorie « '+n+' » inconnue'),noProj=n=>add('projet « '+n+' » introuvable');
 if(ty==='task'){const q=parseQuick(it.quick||it.title||''),ok=ixCat(c)||q.channel;
  if(!ok&&(c||q.badCat))noCat(c||q.badCat);
  const p=ixStr(it.project).trim();if(!inProj&&!(p&&findProject(p))&&!q.proj&&(p||q.badProj))noProj(p||q.badProj)}
 else if(ty==='project')(it.tasks||[]).forEach(x=>ixWarns(typeof x==='string'?{quick:x}:x,true).forEach(add));
 else if(c&&!ixCat(c))noCat(c);
 return W.slice(0,5)}
function ixLabel(it){it=ixClean(it);
 const ty=it.type||'task',x=it.title||it.name||it.quick||'';
 if(ty==='project')return 'Projet : '+x+(it.tasks&&it.tasks.length?' · '+it.tasks.length+' tâche'+(it.tasks.length>1?'s':''):'');
 if(ty==='routine')return 'Routine : '+x+' ('+(RULES[it.rule]?recLabel({rule:it.rule,n:+it.n,dom:+it.dom,dow:typeof it.dow==='number'?it.dow:DOWS.indexOf(String(it.dow||'').toLowerCase())}):'chaque semaine')+')';
 if(ty==='habit')return 'Habitude : '+x;
 return 'Tâche : '+x+(it.est?' ('+fmtMin(+it.est)+')':'');
}
// une tâche : la syntaxe rapide (« quick ») et/ou des champs explicites, qui priment
function ixTask(it,proj,uidp){
 const q=parseQuick(it.quick||it.title||'');if(!q.title)return null;
 let day=ixDay(it.day);if(day===undefined)day=q.day!==undefined?q.day:(proj?null:today());
 const id=uidp||uid();if(T(id))return null;
 const pj=proj||(it.project&&findProject(it.project))||null;
 const t=newTask({id,title:it.title&&it.quick?it.title:q.title,est:ixMin(it.est||q.est),channel:ixCat(it.cat||it.category)||q.channel||null,day,order:nextOrder(day),
  due:ixDay(it.due)||q.due||null,proj:pj?(pj.id||pj):q.proj||null,prio:it.prio==='high'||it.prio==='low'?it.prio:q.prio||'',where:it.where||q.where||'',notes:it.notes||'',
  subtasks:[...(it.subtasks||[]),...(q.subtasks||[])].filter(Boolean).map(s=>({id:uid(),t:String(s),d:false})),from:'claude'});
 const W=ixWarns(it,!!proj);if(it.cxf)t.cxf=it.cxf;if(W.length)t.cxw=W;
 t.cx=1; // arrivée de Claude : contour étincelle jusqu'à ce que tu la gardes (3.9.13)
 if(q.notes&&!it.notes)t.notes=q.notes;
 autoCat(t);S.tasks.push(t);
 const at=it.at||(q.at!=null?String(Math.floor(q.at/60)).padStart(2,'0')+':'+String(q.at%60).padStart(2,'0'):null);
 if(at&&t.day&&/^\d{1,2}:\d{2}$/.test(at)&&typeof setBlock==='function'){const[hh,mm]=at.split(':').map(Number),dt=parseYmd(t.day);dt.setHours(hh,mm,0,0);t.pinned=true;setBlock(t,dt,true)}
 if(q.repeat&&t.day&&!it.noRepeat)setRecur(t,q.repeat,{n:q.rn,dom:q.rdom});
 return t}
function ixApplyOne(it,key){it=ixClean(it);
 const ty=it.type||'task',gone=S.deleted||{};
 // déjà arrivé puis supprimé (ici ou sur un autre appareil) : il ne revient pas
 if(gone[({project:'projects:',routine:'recurring:',habit:'habits:'}[ty]||'tasks:')+key])return 0;
 if(ty==='project'){
  const name=(it.name||it.title||'').trim();if(!name)return 0;
  if((S.projects||[]).some(p=>p.id===key))return 0;
  S.projects=S.projects||[];const pj={id:key,name,end:isYmd(it.end)?it.end:null,done:false,notes:it.notes||'',cx:1,...(it.cxf&&{cxf:it.cxf})};S.projects.push(pj);
  (it.tasks||[]).forEach((x,i)=>ixTask(Object.assign({},typeof x==='string'?{quick:x}:x,{cxf:it.cxf}),pj,key+'-'+i));return 1}
 const W=ixWarns(it),mark={cx:1,...(it.cxf&&{cxf:it.cxf}),...(W.length&&{cxw:W})};
 if(ty==='routine'){
  const title=(it.title||it.name||'').trim();if(!title||S.recurring.some(r=>r.id===key))return 0;
  const rule=RULES[it.rule]?it.rule:'weekly',from=ixDay(it.from)||today();
  let dow=typeof it.dow==='number'?it.dow:DOWS.indexOf(String(it.dow||'').toLowerCase());if(dow<0)dow=parseYmd(from).getDay();
  S.recurring.push({id:key,title,channel:ixCat(it.cat||it.category),est:+it.est||0,notes:it.notes||'',subs:(it.subtasks||[]).map(String),from,skip:[],rule,dow,dom:+it.dom||parseYmd(from).getDate(),n:+it.n||undefined,kind:(it.subtasks||[]).length?'pack':'task',...mark});return 1}
 if(ty==='habit'){
  const name=(it.name||it.title||'').trim();if(!name||(S.habits||[]).some(h=>h.id===key))return 0;
  const freq=['daily','days','week'].includes(it.freq)?it.freq:'daily';
  S.habits=S.habits||[];S.habits.push({id:key,name,kind:it.kind==='quit'?'quit':'build',freq,days:(it.days||[1,2,3,4,5]).map(d=>typeof d==='number'?d:DOWS.indexOf(String(d).toLowerCase())).filter(d=>d>=0),n:+it.n||3,
   channel:ixCat(it.cat||it.category),icon:HB_ICONS.some(x=>x[0]===it.icon)?it.icon:'spark',est:+it.est||0,toDay:!!(it.toDay&&it.kind!=='quit'),paused:false,log:{},skip:[],created:Date.now(),...mark,order:Math.max(0,...S.habits.map(x=>x.order||0))+1});return 1}
 return ixTask(it,null,key)?1:0}

// at = date du dépôt : la même sur tous les appareils, donc un message n'arrive jamais en double
function inboxApply(j,fileId,at){at=at||Date.now();
 const items=(Array.isArray(j.items)?j.items:[]).filter(x=>x&&typeof x==='object'||typeof x==='string').slice(0,200).map(x=>typeof x==='string'?{quick:x}:ixClean(x));j=Object.assign({},j,{note:ixStr(j.note)});if(!items.length)return 0;
 const base='cx'+fileId.slice(-8),from=ixSender(j);
 items.forEach(it=>{delete it.cxf;delete it.cxw;if(from)it.cxf=from});
 if(j.kind==='suggest'){
  S.chat=S.chat||[];
  S.chat.push({role:'assistant',text:'Suggestions tirées de tes conversations Claude'+(j.note?' : '+j.note:'.'),prop:{cx:items,cxBase:base},at,from:'claude'});
  S.chat=S.chat.slice(-30);aiUnread++;if(typeof renderBadge==='function')renderBadge();toast('Le Génie a '+items.length+' suggestion'+(items.length>1?'s':'')+' tirée'+(items.length>1?'s':'')+' de tes conversations');return 1}
 let n=0;const W=[];items.forEach((it,i)=>{const w=ixWarns(it),k=ixApplyOne(it,base+'-'+i);n+=k;if(k&&w.length)W.push('• '+(it.title||it.name||it.quick)+' : '+w.join(', '))});
 if(n){S.chat=S.chat||[];S.chat.push({role:'assistant',text:'Arrivé depuis Claude'+(from&&!j.note.toLowerCase().startsWith(from.toLowerCase())?' · '+from:'')+(j.note?' ('+j.note+')':'')+' :\n'+items.map(it=>'• '+ixLabel(it)).join('\n')+(W.length?'\nÀ vérifier :\n'+W.join('\n'):'')+'\nDéjà dans ta journée, avec un contour étincelle : garde ou retire chaque élément en haut de ce volet.',at,from:'claude'});S.chat=S.chat.slice(-30);
  aiUnread++;if(typeof renderBadge==='function')renderBadge();
  toast(n+' élément'+(n>1?'s':'')+' arrivé'+(n>1?'s':'')+' de '+(from||'Claude')+(W.length?' · catégorie ou projet à vérifier':' : à garder ou retirer')+' (volet du Génie)')}
 return n}

function inboxSettingsHtml(){
 const ok=inboxOk();
 return `<section><h2>Claude : tes conversations</h2><p><button class="sm" data-act="remopen">Écrire une remarque à Claude</button></p><p>Dans n’importe quelle conversation Claude, dis « ajoute ça dans Diem » ou demande un plan d’attaque : Claude dépose tes tâches, projets, routines et habitudes dans le dossier « ${INBOX_NAME} » de ton Drive, et Diem les ajoute. Les suggestions tirées de tes conversations arrivent dans l’onglet du Génie, à accepter une par une.</p>
  <div class="connrow"><b>Google Drive</b><span class="mute">Lecture seule</span><span class="sp"></span><span class="status${ok?' on':''}">${ok?'Relié':'Non relié'}</span>${ok?'<button class="sm" data-act="inboxnow">Vérifier</button><button class="sm ghost" data-act="inboxstop">Arrêter</button>':`<button class="sm" data-act="inboxallow" ${S.settings.googleClientId?'':'disabled'}>Autoriser</button>`}</div>
  ${ok?`<p class="mute" style="font-size:13px;margin:6px 0 0" data-live="inbox">${esc(inboxState||'Vérifiée à chaque synchro.')}</p>`:''}
  <p class="mute" style="font-size:13px;margin:8px 0 0">Avant d’autoriser : ajoute l’accès <code>drive.readonly</code> à Diem dans la console Google Cloud, sinon Google refusera.</p></section>`}

/* ---------- rituel du matin : section « Le Génie propose » (suggestions tirées de tes conversations) ---------- */
function cxPending(){return (S.chat||[]).map((m,mi)=>({m,mi})).filter(({m})=>m.from==='claude'&&m.prop&&m.prop.cx&&!m.cxDismiss&&propItems(m.prop).some(it=>!(m.applied||{})[it.k])).slice(-3)}
function cxRitualHtml(){
 const P=cxPending();if(!P.length)return '';
 return `<div class="rsec gtag">${LAMP_SVG}Le Génie propose</div><p class="mute" style="font-size:13px;margin:0 0 8px">D’après tes conversations Claude. Ce que tu acceptes est ajouté tout de suite.</p>
 <div class="rlist">${P.map(({m,mi})=>{const ap=m.applied||{};return propItems(m.prop).filter(it=>!ap[it.k]).map(it=>`<div class="rrow"><div><b>${esc(it.label)}</b>${(()=>{const x=m.prop.cx[+it.k.slice(1)],w=x?ixWarns(x):[];return (x&&x.cxf?`<small>${esc(x.cxf)}</small>`:'')+(w.length?`<small class="cxwarn">${esc(cap1(w.join(', ')))}</small>`:'')})()}${it.reason?`<small>${esc(it.reason)}</small>`:''}</div><div class="btns"><button class="sm" data-act="cxapply" data-m="${mi}" data-k="${it.k}">Accepter</button></div></div>`).join('')+`<div class="row" style="justify-content:flex-end;margin:2px 0 6px"><button class="sm ghost" data-act="cxdismiss" data-m="${mi}">Ignorer ces suggestions</button></div>`}).join('')}</div>`}

/* ---------- arrivées de Claude (3.9.13) ----------
 Ce que Claude dépose (« ajoute ça dans Diem ») entre tout de suite dans Diem, marqué cx=1 : contour étincelle sur la tuile,
 le projet, la routine ou l'habitude, et une liste « Arrivées de Claude » en haut du volet du Génie. Garder = la marque disparaît ;
 Retirer = l'élément est supprimé (⌘/Ctrl Z pour annuler). Une tâche cochée est gardée d'office. La marque se synchronise comme le reste. */
const CXKIND={task:['Tâche','check'],proj:['Projet','folder'],rec:['Routine','refresh'],hab:['Habitude','spark']};
function cxObj(k,id){return k==='task'?T(id):k==='proj'?proj(id):k==='rec'?(S.recurring||[]).find(x=>x.id===id):k==='hab'?(S.habits||[]).find(x=>x.id===id):null}
function cxArrivals(){const L=[],pOn=id=>{const p=id&&proj(id);return !!(p&&p.cx&&!p.done)};
 (S.projects||[]).filter(p=>p.cx&&!p.done).forEach(p=>{const n=S.tasks.filter(t=>t.proj===p.id&&!t.done).length;L.push({k:'proj',id:p.id,t:p.name,m:n?n+' tâche'+(n>1?'s':''):'sans tâche'})});
 S.tasks.filter(t=>t.cx&&!t.done&&!pOn(t.proj)).forEach(t=>L.push({k:'task',id:t.id,t:t.title,m:[t.day?cap1(whenLbl(t.day)):'Plus tard',t.est?fmtMin(t.est):''].filter(Boolean).join(' · ')}));
 (S.recurring||[]).filter(r=>r.cx).forEach(r=>L.push({k:'rec',id:r.id,t:r.title,m:recLabel(r)}));
 (S.habits||[]).filter(h=>h.cx).forEach(h=>L.push({k:'hab',id:h.id,t:h.name,m:typeof hbFreqLabel==='function'?hbFreqLabel(h):''}));
 return L}
function cxKeep(k,id){const o=cxObj(k,id);if(!o)return false;delete o.cx;delete o.cxw;if(k==='proj')S.tasks.forEach(t=>{if(t.proj===id){delete t.cx;delete t.cxw}});return true}
function cxDrop(k,id){const o=cxObj(k,id);if(!o)return false;
 if(k==='task')deleteTask(id);
 else if(k==='proj')projDelete(id,true);
 else if(k==='rec'){const t0=today();S.recurring=S.recurring.filter(x=>x!==o);S.tasks=S.tasks.filter(t=>!(t.recurId===id&&!t.done&&t.day&&t.day>=t0));S.tasks.filter(t=>t.recurId===id).forEach(t=>t.recurId=null)}
 else if(k==='hab'){S.habits=(S.habits||[]).filter(x=>x!==o);S.tasks=S.tasks.filter(t=>!(t.habitId===id&&!t.done&&t.day>=today()))}
 return true}
// la petite pastille sur l'élément arrivé : ✦ Claude ✓ ✕ (même allure que les suggestions du Génie sur la tuile)
const cxFrom=o=>o&&typeof o.cxf==='string'&&o.cxf||'Claude';
const cxChip=(k,id)=>{const o=cxObj(k,id),who=cxFrom(o);return `<span class="cxsug" title="${esc('Envoyé par '+who+' : le garder ?'+(o&&o.cxw?' ('+o.cxw.join(', ')+')':''))}">${ico('spark')}${esc(who)}<button data-act="cxok" data-k="${k}" data-id="${esc(id)}" aria-label="Garder" title="Garder">✓</button><button data-act="cxno" data-k="${k}" data-id="${esc(id)}" aria-label="Retirer" title="Retirer">✕</button></span>`};
// un projet porte aussi les avertissements de ses tâches (elles ne sont pas listées à part)
const cxWarnOf=x=>[...new Set([cxObj(x.k,x.id),...(x.k==='proj'?S.tasks.filter(t=>t.proj===x.id&&t.cx):[])].flatMap(o=>o&&Array.isArray(o.cxw)?o.cxw:[]))];
function cxPanelHtml(){const L=cxArrivals();if(!L.length)return '';
 return `<div class="cxpanel" role="region" aria-label="Arrivées de Claude"><div class="cxhead">${ico('spark')}<b>Arrivées de Claude</b><span class="mute">${L.length} à valider</span><span class="sp"></span>${L.length>1?'<button class="sm" data-act="cxall">Tout garder</button>':''}</div>
 <div class="cxlist">${L.map(x=>`<div class="cxrow"><span class="cxk" title="${CXKIND[x.k][0]}">${ico(CXKIND[x.k][1])}</span><button class="cxt" data-act="cxgo" data-k="${x.k}" data-id="${esc(x.id)}" title="Voir où il est arrivé"><b>${esc(x.t)}</b><small>${CXKIND[x.k][0]}${cxFrom(cxObj(x.k,x.id))!=='Claude'?' · '+esc(cxFrom(cxObj(x.k,x.id))):''}${x.m?' · '+esc(x.m):''}</small>${cxWarnOf(x).map(w=>`<small class="cxwarn">${esc(cap1(w))}</small>`).join('')}</button><button class="sm pri cxb" data-act="cxok" data-k="${x.k}" data-id="${esc(x.id)}" aria-label="Garder « ${esc(x.t)} »" title="Garder">${ico('check')}</button><button class="sm ghost cxb" data-act="cxno" data-k="${x.k}" data-id="${esc(x.id)}" aria-label="Retirer « ${esc(x.t)} »" title="Retirer">${ico('trash')}</button></div>`).join('')}</div></div>`}
// aller voir l'élément arrivé, mis en évidence (leçon 13 : pile au bon endroit)
function cxGo(k,id){const flash=sel=>setTimeout(()=>{const x=document.querySelector(sel);if(x){x.scrollIntoView({block:'center',behavior:lvMotion()?'smooth':'auto'});x.classList.add('flash');setTimeout(()=>x.classList.remove('flash'),1400)}},90);
 if(innerWidth<=1100)document.body.classList.remove('side-open');
 if(k==='proj'){const p=proj(id);if(p&&p.fold){delete p.fold;save()}go('projects');return flash('#proj-'+CSS.escape(id))}
 if(k==='rec'||k==='hab'){go('habits');return flash(k==='rec'?`.recrow[data-sid="${CSS.escape(id)}"]`:`.hbcard[data-hb="${CSS.escape(id)}"]`)}
 const t=T(id);if(!t)return;
 if(t.day){if(view!=='today')go('today');pickDay(t.day,t.id);render()}else if(t.proj&&proj(t.proj))go('projects');else go('backlog');
 flash(`#main .card[data-id="${CSS.escape(id)}"]`)}
// surprise de la 3.9.13 : gardée, l'étincelle se pose : un reflet doré traverse l'élément, puis il redevient comme les autres
function cxLand(L){if(!lvMotion())return;requestAnimationFrame(()=>L.forEach(({k,id})=>{const q=CSS.escape(id),sel=k==='task'?`.card[data-id="${q}"]`:k==='proj'?`#proj-${q}`:k==='rec'?`.recrow[data-sid="${q}"]`:`.hbcard[data-hb="${q}"]`;
 document.querySelectorAll(sel).forEach(x=>{x.classList.remove('cxland');void x.offsetWidth;x.classList.add('cxland');setTimeout(()=>x.classList.remove('cxland'),1200)})}))}
