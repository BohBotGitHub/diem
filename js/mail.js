// Diem — Trier mes mails : le Génie lit les non-lus (lecture seule) et propose des tâches
/* Rien n'est lu tant que l'accès n'a pas été accordé (Gmail : gmail.readonly ; Outlook : Mail.Read).
   Les mails ne sont jamais enregistrés : seules les tâches proposées restent dans la conversation. */
function gmailOk(){return !!gTok()&&/gmail\.(readonly|modify)/.test(gScope())}
function gmailMod(){return !!gTok()&&/gmail\.modify/.test(gScope())}
// promotions, enquêtes de satisfaction et notifications sans action : écartées sur l'appareil, avant tout appel au Génie
const MAIL_NOISE=/(enqu[eê]te|satisfaction|donnez? (nous )?votre avis|votre avis (nous )?(compte|int[eé]resse)|laissez? (un|votre) avis|noter (votre|ce)|survey|feedback|review your|rate your|how (was|did we)|promo|soldes?|%\s*(de )?(r[eé]duction|remise)|-\s?\d+\s?%|code (promo|de r[eé]duction)|offre (sp[eé]ciale|limit[eé]e|exclusive)|vente priv[eé]e|bon plan|newsletter|d[eé]sinscri|unsubscribe|black friday|cyber monday|derni[eè]res? (heures?|chance)|ne manquez pas)/i;
const mailNoise=m=>MAIL_NOISE.test((m.subject||'')+' '+(m.from||''))||(m.bulk&&MAIL_NOISE.test(m.snippet||''));
function outlookOk(){try{const o=JSON.parse(lsGet('diem.m')||'null');return !!(o&&/Mail\.Read/i.test(o.scope||''))}catch(e){return false}}
function mailOn(){return gmailOk()||outlookOk()}
let mailBusy=false;
/* Message clair selon la cause réelle du refus Gmail */
function gmailErr(st,j){
 const e=(j&&j.error)||{},m=(e.message||'')+' '+JSON.stringify(e.details||e.errors||'');
 if(st===401)return 'ta connexion Google a expiré : Réglages › Réglages avancés › Trier mes mails › Gmail › Arrêter puis Autoriser';
 if(/accessNotConfigured|SERVICE_DISABLED|has not been used|is disabled/i.test(m))return 'l’API Gmail n’est pas activée dans ton projet Google Cloud (Bibliothèque › Gmail API › Activer), puis réessaie dans quelques minutes';
 if(st===403&&/insufficient|scope|ACCESS_TOKEN_SCOPE/i.test(m))return 'Google n’a pas donné l’accès aux mails : Réglages › Réglages avancés › Trier mes mails › Gmail › Arrêter puis Autoriser, et coche « Afficher vos e-mails » sur l’écran Google';
 if(st===403)return 'accès Gmail refusé ('+(e.message||'403')+')';
 if(st===429)return 'Gmail limite les lectures pour l’instant, réessaie dans une minute';
 return e.message||'Gmail : erreur '+st;
}
async function gmailUnread(){
 const t=gTok(),H={Authorization:'Bearer '+t},B='https://gmail.googleapis.com/gmail/v1/users/me/messages';
 const r=await fetchT(B+'?maxResults=25&q='+encodeURIComponent('is:unread in:inbox newer_than:14d -category:promotions -category:social -category:forums'),{headers:H});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(gmailErr(r.status,j));
 const out=[];
 for(const m of (j.messages||[]).slice(0,25)){
  const x=await fetchT(`${B}/${m.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date&metadataHeaders=List-Unsubscribe`,{headers:H}).then(r=>r.ok?r.json():null).catch(()=>null);if(!x)continue;
  const h=n=>((x.payload&&x.payload.headers)||[]).find(y=>y.name.toLowerCase()===n.toLowerCase())?.value||'';
  if(h('List-Unsubscribe')&&/no-?reply|newsletter|news@|info@|marketing/i.test(h('From')))continue;
  out.push({id:m.id,bulk:!!h('List-Unsubscribe'),src:'Gmail',from:h('From'),subject:h('Subject'),date:h('Date'),snippet:(x.snippet||'').slice(0,300)});
 }
 return out;
}
async function outlookUnread(){
 const j=await graph("/me/mailFolders/inbox/messages?$top=25&$filter="+encodeURIComponent('isRead eq false')+"&$select=subject,from,receivedDateTime,bodyPreview");
 return (j&&j.value||[]).map(m=>({src:'Outlook',from:((m.from||{}).emailAddress||{}).name||((m.from||{}).emailAddress||{}).address||'',subject:m.subject||'',date:m.receivedDateTime||'',snippet:(m.bodyPreview||'').slice(0,300)}));
}
async function unreadMails(){const all=[],errs=[];
 if(gmailOk())try{all.push(...await gmailUnread())}catch(e){errs.push(e.message)}
 if(outlookOk())try{all.push(...await outlookUnread())}catch(e){errs.push('Outlook : '+e.message)}
 return{all:all.filter(m=>!mailNoise(m)),errs}}
// texte d'un mail donné au Génie : sans chevrons, pour qu'un mail ne puisse pas se faire passer pour la demande elle-même
const mTxt=v=>String(v||'').replace(/[<>]+/g,' ').replace(/\s+/g,' ').trim();
const MAIL_ASK=`Voici mes mails non lus. Propose des tâches concrètes (new_items, type task) seulement pour ce qui demande une action de ma part :
- une question directe qui attend ma réponse (« Répondre à … sur … ») ;
- un colis ou un retrait à faire (« Retirer le colis … au point relais … », avec la date limite si elle est donnée) ;
- un rendez-vous à noter ou confirmer ;
- une facture à payer ou un document à envoyer, avec l’échéance ;
- toute autre échéance.
Ignore TOUT ce qui est promotion, newsletter, enquête de satisfaction ou demande d’avis, notification automatique sans action, réseaux sociaux : en cas de doute, ne propose rien. Une tâche seulement si un humain ou une échéance réelle attend quelque chose de moi. Une tâche par action, titre court à l’infinitif, durée réaliste (5 à 30 min), catégorie de la liste, day = aujourd’hui si c’est urgent, sinon le bon jour ou backlog. Dans reason, indique l’expéditeur et l’objet du mail. Pas d’order, pas d’updates. Message : une phrase qui résume (combien de mails lus, combien demandent une action).`;
const MAIL_ONE=`J’ai choisi ce mail : propose UNE tâche (new_items, type task) pour ce qu’il demande, avec tous ses paramètres : titre court à l’infinitif (title), durée réaliste (est), catégorie de la liste (cat), jour (day : aujourd’hui si urgent, sinon le bon jour ou backlog), échéance (due) si le mail en donne une. Dans reason, indique l’expéditeur et l’objet. Pas d’order, pas d’updates. Si le mail n’appelle vraiment aucune action, dis-le dans le message et ne propose rien.`;
// le bouton d'un mail : le Génie prépare la tâche (titre, durée, catégorie, jour), la fenêtre « Ajouter une tâche » s'ouvre déjà remplie
let mailAdding=false;
async function mailAdd(i){
 const m=(mailList||[])[i];if(!m||mailAdding||aiBusy)return;
 if(!aiOn()){toast('Ajoute d’abord une clé Claude dans Réglages');return}
 mailAdding=aiBusy=true;toast('Le Génie prépare la tâche…');renderSide();
 let n=null;
 try{const r=await callClaude([{role:'user',content:`<contexte>\n${aiContext()}\n</contexte>\n\n${MAIL_ONE}\n\n<mails>\n1. [${m.src}] De : ${mTxt(m.from)} | Objet : ${mTxt(m.subject)} | ${mTxt(m.date)}\n   ${mTxt(m.snippet)}\n</mails>`}],true);
  n=r&&r.prop&&[...(r.prop.new_items||[]).filter(x=>x&&(x.type||'task')==='task'&&(x.title||x.quick)),...(r.prop.new_tasks||[])][0]||null}catch(e){toast('Le Génie n’a pas pu répondre : '+e.message)}
 finally{mailAdding=aiBusy=false;renderSide()}
 const c=n&&chByName(n.cat||n.channel),nd=n?ixDay(n.day):undefined;
 openAdd(nd===null?'':nd||cur);
 ad.title=((n&&(n.title||n.quick))||(m.subject||'')).slice(0,120);if(n){ad.est=+n.est||0;ad.channel=c?c.id:null;ad.due=ixDay(n.due)||null}
 renderAdd(true);if(!n)toast('Le Génie ne voit pas d’action : à toi de voir')
}
async function mailSort(){
 if(!aiOn()){toast('Ajoute d’abord une clé Claude dans Réglages');return}
 if(!mailOn()||mailBusy||aiBusy)return;
 mailBusy=aiBusy=true;S.chat.push({role:'user',text:'Trie mes mails non lus.',at:Date.now()});save();renderSide();
 try{
  const {all,errs}=await unreadMails();
  if(!all.length){S.chat.push({role:'assistant',text:errs.length?'Je n’ai pas pu lire tes mails : '+errs.join(' ; '):'Aucun mail non lu ces 14 derniers jours. Boîte de réception tranquille !',at:Date.now()})}
  else{
   const list=all.map((m,i)=>`${i+1}. [${m.src}] De : ${mTxt(m.from)} | Objet : ${mTxt(m.subject)} | ${mTxt(m.date)}\n   ${mTxt(m.snippet)}`).join('\n');
   const r=await callClaude([{role:'user',content:`<contexte>\n${aiContext()}\n</contexte>\n\n${MAIL_ASK}\n\n<mails>\n${list}\n</mails>`}],true);
   if(r.prop)r.prop={message:r.prop.message,new_items:(Array.isArray(r.prop.new_items)?r.prop.new_items:[]).filter(x=>x&&(x.type||'task')==='task'),new_tasks:r.prop.new_tasks}; // un mail ne peut proposer que des tâches nouvelles, jamais toucher à l'existant
   S.chat.push({role:'assistant',text:(r.text||'Voici les tâches tirées de tes mails.')+(errs.length?' ('+errs.join(' ; ')+')':''),prop:r.prop,at:Date.now(),mail:all.length});
  }
 }catch(e){S.chat.push({role:'assistant',text:'Je n’ai pas pu trier tes mails : '+e.message,at:Date.now()})}
 finally{mailBusy=aiBusy=false;S.chat=S.chat.slice(-30);save();renderSide();renderBadge()}
}
// autoriser la lecture : on relance la connexion avec l'accès en plus (la page de consentement officielle s'ouvre)
function mailAllow(k){if(k==='g'){lsSet('diem.g.mail','1');gLogin()}else{lsSet('diem.m.mail','1');msLogin()}}
function mailStop(k){if(k==='g'){
  // vraiment arrêter : Google retire l'accès donné à Diem (agenda compris), puis on se reconnecte sans les mails
  lsDel('diem.g.mail');lsDel('diem.g.mailmod');const t=gTok();
  if(t){toast('Gmail arrêté : reconnexion à Google pour garder l’agenda…');fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(t),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'}}).catch(()=>{}).finally(()=>{lsDel('diem.g');setTimeout(()=>gLogin(),600)});return}
  toast('Gmail : lecture des mails arrêtée')}else{lsDel('diem.m.mail');toast('Outlook : lecture des mails désactivée à la prochaine connexion')}render()}
function mailSettingsHtml(){
 const g=gmailOk(),o=outlookOk();
 return `<section><h2>Trier mes mails</h2><p>Le Génie lit tes mails non lus des 14 derniers jours (lecture seule, sans rien enregistrer) quand tu cliques « Trier mes mails » dans son onglet, et propose des tâches : réponses attendues, colis, rendez-vous, factures, échéances. Les mails partent seulement vers Claude, avec ta clé.</p>
  <div class="connrow"><b>Gmail</b><span class="mute">${gmailMod()?'Lecture, corbeille, marquer comme lu':'Lecture seule'}</span><span class="sp"></span><span class="status${g?' on':''}">${g?'Autorisé':'Non autorisé'}</span>${g?'<button class="sm ghost" data-act="mailstop" data-k="g">Arrêter</button>':`<button class="sm" data-act="mailallow" data-k="g" ${S.settings.googleClientId?'':'disabled'}>Autoriser</button>`}</div>
  <div class="connrow"><b>Outlook</b><span class="mute">Lecture seule, compte personnel</span><span class="sp"></span><span class="status${o?' on':''}">${o?'Autorisé':'Non autorisé'}</span>${o?'<button class="sm ghost" data-act="mailstop" data-k="m">Arrêter</button>':`<button class="sm" data-act="mailallow" data-k="m" ${S.settings.msClientId?'':'disabled title="Ajoute d’abord l’identifiant Azure (Réglages avancés)"'}>Autoriser</button>`}</div>
  <div class="grid2" style="margin-top:10px"><label>Tâche « Lire mes mails » à partir de (non lus, 0 = jamais)<input type="number" min="0" max="500" data-set="mailThresh" value="${esc(S.settings.mailThresh??20)}"></label></div>
  <p class="mute" style="font-size:13px;margin:8px 0 0">Avant d’autoriser : ajoute l’accès <code>gmail.readonly</code> à Diem dans la console Google Cloud (et <code>Mail.Read</code> dans Azure pour Outlook), sinon Google ou Microsoft refusera.</p></section>`;
}
/* suggestion « Lire mes mails » quand les non-lus s'accumulent (seuil réglable, 0 = jamais) */
async function unreadCount(){let n=0;
 if(gmailOk())try{const r=await fetchT('https://gmail.googleapis.com/gmail/v1/users/me/labels/INBOX',{headers:{Authorization:'Bearer '+gTok()}});if(r.ok){const j=await r.json();n+=j.messagesUnread||0}}catch(e){}
 if(outlookOk())try{const j=await graph('/me/mailFolders/inbox?$select=unreadItemCount');n+=(j&&j.unreadItemCount)||0}catch(e){}
 return n}
async function mailWatch(){
 const th=+(S.settings.mailThresh??20);if(!th||!mailOn())return;
 const d=today();if(gTok()&&typeof syncTried!=='undefined'&&!syncTried){setTimeout(mailWatch,5000);return} // attendre la première synchro : l'autre appareil l'a peut-être déjà créée
 if(S.tasks.some(t=>t.auto==='mail'&&!t.done&&t.day&&t.day<=d)||(S.days[d]||{}).mailAuto)return;
 const n=await unreadCount();if(n<th)return;
 S.days[d]=Object.assign(S.days[d]||{},{mailAuto:true,mailSug:n});
 if(T('gmail-'+d))return;
 // 10/12 : plus aucune tâche ajoutée sans accord de Jonathan : c'est une suggestion (+ Mail : Lire mes mails) dans la journée
 save();render();
}
setTimeout(mailWatch,4000);setInterval(mailWatch,30*60000);

/* ---------- onglet « Mails » du volet de droite : tes non-lus (jamais enregistrés) + le Génie propose des tâches ---------- */
let mailList=null,mailLoading=false,mailErr='';
const mailNeedLoad=()=>mailOn()&&mailList===null&&!mailLoading;
// supprimer (corbeille Gmail, récupérable 30 jours) ou marquer comme lu : demande l'accès gmail.modify (une seule fois)
function mailAllowMod(){lsSet('diem.g.mail','1');lsSet('diem.g.mailmod','1');gLogin()}
async function mailAct(i,how){
 const x=(mailList||[])[i];if(!x)return;
 if(window.DEMO_MAILACT){mailList=mailList.filter(y=>y!==x);renderSide();toast(how==='del'?'Mail mis à la corbeille (démo)':'Marqué comme lu (démo)');return}
 if(!x.id)return;
 if(!gmailMod()){toast('Il faut d’abord autoriser la modification des mails');return}
 const B='https://gmail.googleapis.com/gmail/v1/users/me/messages/'+x.id,H={Authorization:'Bearer '+gTok(),'Content-Type':'application/json'};
 try{const r=how==='del'?await fetchT(B+'/trash',{method:'POST',headers:H}):await fetchT(B+'/modify',{method:'POST',headers:H,body:JSON.stringify({removeLabelIds:['UNREAD']})});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(gmailErr(r.status,j))}
  mailList=mailList.filter(y=>y!==x);renderSide();renderBadge();toast(how==='del'?'Mail mis à la corbeille':'Marqué comme lu')}
 catch(e){toast('Gmail : '+e.message)}
}
async function mailLoad(force){
 if(!mailOn()||mailLoading)return;
 mailLoading=true;if(force)mailList=null;renderSide();
 try{const r=await unreadMails();mailList=r.all;mailErr=r.errs.join(' ; ')}catch(e){mailList=[];mailErr=e.message}
 finally{mailLoading=false;renderSide()}
}
const mailAgo=d=>{const t=Date.parse(d);return isNaN(t)?'':fmtDay(ymd(new Date(t)),{day:'numeric',month:'short'})};
function viewMail(){
 if(!mailOn())return `<div class="sinfo"><b>Tes mails</b><span>Autorise la lecture (lecture seule) pour voir tes mails non lus ici et laisser le Génie en tirer des tâches. Rien n’est enregistré : seules les tâches que tu acceptes restent.</span><span><button class="sm" data-act="mailallow" data-k="g">Autoriser Gmail</button></span><span class="mute" style="font-size:12px">Gmail doit d’abord être activé dans la console Google Cloud (voir Réglages › Réglages avancés › Trier mes mails).</span></div>`;
 const last=(()=>{for(let i=S.chat.length-1;i>=0;i--)if(S.chat[i].mail&&S.chat[i].role==='assistant')return i;return -1})(),m=last>=0?S.chat[last]:null,items=m?propItems(m.prop):[],ap=(m&&m.applied)||{};
 const props=m?`<div class="msg a">${esc(m.text)}${items.length?`<div class="prop">${items.map(it=>`<div class="pitem${ap[it.k]?' ok':''}"><div>${esc(it.label)}${it.reason?`<small class="mute">${esc(it.reason)}</small>`:''}</div>${ap[it.k]?'<small>Fait</small>':`<button class="sm pri" data-act="aiapply" data-m="${last}" data-k="${it.k}">Appliquer</button>`}</div>`).join('')}${items.filter(it=>!ap[it.k]).length>1?`<button class="sm" data-act="aiapplyall" data-m="${last}">Tout appliquer</button>`:''}</div>`:''}</div>`:'';
 return `<div class="mailtab"><div class="row" style="padding:10px 14px;gap:8px;flex-wrap:wrap"><b>Non lus${mailList?` (${mailList.length})`:''}</b><span class="sp"></span><button class="sm ghost" data-act="mailload" title="Actualiser" aria-label="Actualiser">${ico('refresh')}</button>${aiOn()?`<button class="genie" data-act="mailsort" ${aiBusy||mailLoading?'disabled':''} title="Le Génie propose des tâches d’après tes mails">${LAMP_SVG}<span>Proposer des tâches</span></button>`:'<span class="mute" style="font-size:12px">Clé du Génie requise pour proposer des tâches</span>'}</div>
 ${aiBusy?`<div class="thinking gthink">${LAMP_SVG}Le Génie réfléchit…</div>`:''}${props}
 ${mailLoading?'<div class="sinfo"><span>Lecture de tes mails…</span></div>':mailErr&&!(mailList||[]).length?`<div class="sinfo"><span>${esc(mailErr)}</span></div>`:''}
 <div class="list" style="padding:0 14px 14px">${(mailList||[]).map((x,i)=>`<div class="pitem"><div><b>${esc(x.subject||'(sans objet)')}</b><small class="mute">${esc((x.from||'').replace(/<.*>/,'').trim())} · ${esc(mailAgo(x.date))}${x.snippet?' · '+esc(x.snippet.slice(0,90)):''}</small></div><button class="sm" data-act="mailtask" data-i="${i}" ${aiBusy||!aiOn()?'disabled':''} title="${aiOn()?'Le Génie propose la tâche (titre, durée, catégorie, jour)':'Clé du Génie requise'}" aria-label="Le Génie propose une tâche">${LAMP_SVG}</button>${x.src==='Gmail'?(gmailMod()?`<button class="sm ghost" data-act="mailread" data-i="${i}" title="Marquer comme lu" aria-label="Marquer comme lu">${ico('check')}</button><button class="sm ghost" data-act="maildel" data-i="${i}" title="Supprimer (corbeille)" aria-label="Supprimer">${ico('trash')}</button>`:`<button class="sm ghost" data-act="mailmod" title="Autoriser Supprimer et Marquer comme lu" aria-label="Autoriser la modification">${ico('check')}</button>`):''}</div>`).join('')||(mailLoading||mailList===null?'':'<div class="sinfo"><span>Aucun mail non lu ces 14 derniers jours.</span></div>')}</div></div>`;
}
