// Diem — copie lisible des tâches (02/01/2027) : un seul fichier texte visible, « taches-diem.md », dans le dossier Drive « Architecte »,
// pour que Claude puisse lire les tâches de Jonathan. Sens unique : Diem écrit ce fichier et n'en relit JAMAIS le contenu.
// Accès drive.file (le même que les Remarques) : Diem ne voit que les fichiers qu'il a créés ; le sien est retrouvé par une marque privée
// (TC_MARK), donc jamais confondu avec un autre, même déplacé ou renommé. Format décrit dans liaisons.md : le changer = monter TC_VER.
const TC_NAME='taches-diem.md',TC_DIR='1DTaBurAXADtZAMiWXX_al_lFiuPZm2eO',TC_MARK={key:'diem',value:'taches'},TC_VER=2,TC_GAP=20000;
const tcOn=()=>S.settings.taskCopy!==false;
/* ---------- le texte : seulement les champs nommés ici (ni notes, ni réglages, ni clé) ---------- */
const tcTxt=x=>String(x??'').replace(/\s+/g,' ').replace(/\|/g,'/').trim()||'-';
const tcCat=id=>tcTxt(pathOf(id).map(n=>n.name).join(' › '));
const tcLine=t=>{const p=t.proj&&proj(t.proj);return '- '+[tcTxt(t.title),'jour : '+(t.day||'-'),'échéance : '+(t.due||'-'),'durée : '+(t.est>0?Math.round(t.est)+' min':'-'),
 'priorité : '+(PRIOS.find(x=>x[0]===(t.prio||''))||PRIOS[1])[1].toLowerCase(),'catégorie : '+tcCat(t.channel),'projet : '+(p?tcTxt(p.name):'-'),'reports : '+(t.roll||0)].join(' | ')};
// les catégories, écrites comme la boîte de réception les accepte (« cat »)
const tcCats=()=>hasTree()?pillars().flatMap(p=>kids(p.id)).flatMap(d=>{const L=kids(d.id);return L.length?L.map(c=>tcTxt(d.name)+' › '+tcTxt(c.name)):[tcTxt(d.name)]}):S.channels.map(c=>tcTxt(c.name));
function tcBody(){
 const t0=today(),open=S.tasks.filter(t=>!t.done),by=(a,b)=>a.day<b.day?-1:a.day>b.day?1:(a.order||0)-(b.order||0);
 const sec=(h,L,f)=>`## ${h} (${L.length})\n${L.length?L.map(f).join('\n'):'(rien)'}\n`,past=open.filter(t=>t.day&&t.day<t0).sort(by);
 return [sec('Aujourd’hui, '+t0,open.filter(t=>t.day===t0).sort(by),tcLine),
  ...(past.length?[sec('Jours passés, pas encore reportées',past,tcLine)]:[]),
  sec('Jours à venir',open.filter(t=>t.day>t0).sort(by),tcLine),
  sec('Plus tard, sans jour',open.filter(t=>!t.day).sort((a,b)=>(a.order||0)-(b.order||0)),tcLine),
  sec('Projets en cours',activeProjects(),p=>`- ${tcTxt(p.name)} | fin : ${p.end||'-'}`),
  sec('Routines et tâches récurrentes',S.recurring||[],r=>`- ${tcTxt(r.title)} | fréquence : ${tcTxt(recLabel(r))}`),
  sec('Habitudes actives',habits().filter(h=>!h.paused),h=>`- ${tcTxt(h.name)}${h.kind==='quit'?' (à arrêter)':''} | fréquence : ${tcTxt(hbFreqLabel(h))}`),
  sec('Catégories',tcCats(),c=>'- '+c)].join('\n')}
function tcText(body){const n=new Date();let z='';try{z=' ('+Intl.DateTimeFormat().resolvedOptions().timeZone+')'}catch(e){}
 return `# Tâches de Diem\nCopie du ${ymd(n)} à ${hm(n)}${z}, format ${TC_VER}\nFichier écrit par Diem, jamais relu : le modifier ne change rien dans Diem.\n\n${body}`}

/* ---------- l'envoi : après une synchro réussie, seulement si le texte a changé, au plus toutes les 20 s ---------- */
// rien n'est gardé entre deux ouvertures : chaque ouverture retrouve le fichier et le réécrit une fois
// (sinon un appareil pourrait croire à jour un fichier réécrit entre-temps par un autre)
let tcSent=null,tcFile=null,tcAt=0,tcHold=0,tcBusy=false,tcState='';
const TC_F='id,parents,webViewLink',TC_API='https://www.googleapis.com/drive/v3/files',TC_UP='https://www.googleapis.com/upload/drive/v3/files';
async function tcFind(){
 const q=encodeURIComponent(`appProperties has { key='${TC_MARK.key}' and value='${TC_MARK.value}' } and trashed=false`);
 const l=await (await dfetch(`${TC_API}?q=${q}&orderBy=createdTime&fields=files(${TC_F})`)).json(),L=l.files||[];
 // deux appareils l'ont créé au même instant : le plus ancien reste, l'autre (créé par Diem aussi) va à la corbeille
 for(const x of L.slice(1))await dfetch(`${TC_API}/${x.id}?fields=id`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{"trashed":true}'});
 return L[0]||null}
async function tcCreate(text){
 const mk1=async dir=>{const b='diemcopie'+Date.now(),meta={name:TC_NAME,mimeType:'text/markdown',appProperties:{[TC_MARK.key]:TC_MARK.value}};if(dir)meta.parents=[dir];
  return (await dfetch(`${TC_UP}?uploadType=multipart&fields=${TC_F}`,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: text/markdown; charset=UTF-8\r\n\r\n${text}\r\n--${b}--`})).json()};
 // « Architecte » n'a pas été créé par Diem : si Google refuse d'y écrire, le fichier naît dans « Mon Drive » et Jonathan le déplace une fois
 try{return await mk1(TC_DIR)}catch(e){if(/not found|parent|permission|not granted|authorized/i.test(e.message))return mk1(null);throw e}}
async function taskCopy(now){
 const t=Date.now();
 if(!tcOn()||tcBusy||!remOk()||navigator.onLine===false||!S.syncedAt||!/^Synchronisé/.test(syncState)||t<tcHold||t<pollHold||(!now&&(syncPending()||t-tcAt<TC_GAP)))return;
 const body=tcBody();if(body===tcSent)return;
 tcBusy=true;tcAt=t;
 try{
  const text=tcText(body);
  if(!tcFile)tcFile=await tcFind();
  if(tcFile){
   const up=await (await dfetch(`${TC_UP}/${tcFile.id}?uploadType=media&fields=${TC_F},trashed`,{method:'PATCH',headers:{'Content-Type':'text/markdown; charset=UTF-8'},body:text})).json();
   tcFile=up.trashed?null:Object.assign({},tcFile,up)}
  if(!tcFile)tcFile=await tcCreate(text);
  tcSent=body;tcState='Copie à jour à '+hm(new Date());
 }catch(e){tcFile=null;tcHold=Date.now()+(/rate ?limit|quota/i.test(e.message)?60000:300000);tcState='Copie en attente : '+e.message} // jamais de message : la synchro, elle, n'est pas touchée
 finally{tcBusy=false;document.querySelectorAll('[data-live="tcopy"]').forEach(el=>el.textContent=tcState)}
}
// Diem passe à l'arrière-plan : le dernier changement part sans attendre
document.addEventListener('visibilitychange',()=>{if(document.hidden)taskCopy(true)});

/* ---------- Réglages ---------- */
function tcView(){showModal(`<div class="rit">${closeBtn()}<h2>Ce que Claude peut lire</h2><p class="mute">Le texte exact de la copie : rien d’autre ne part.</p><div class="note tcopy" tabindex="0">${esc(tcText(tcBody()))}</div></div>`)}
function tcSet(on){S.settings.taskCopy=on;if(on)tcSent=null;save();render();toast(on?'Copie automatique reprise':'Copie arrêtée : le dernier fichier reste dans ton Drive')}
function taskCopySettingsHtml(){
 const ok=remOk(),on=tcOn(),there=tcFile&&(tcFile.parents||[]).includes(TC_DIR);
 return `<section id="tcopy"><h2>Copie lisible de tes tâches</h2><p>Diem tient à jour un fichier texte, « ${TC_NAME} », dans ton Google Drive, pour que l’architecte (Claude) lise tes tâches, projets, routines et habitudes. Avec la liste de tes catégories. Jamais tes notes, ta clé du Génie ni tes réglages.</p>
  <div class="connrow"><b>${TC_NAME}</b><span class="mute">Écriture seule</span><span class="sp"></span><span class="status${ok&&on?' on':''}">${!on?'Arrêtée':ok?'Automatique':'Non reliée'}</span><button class="sm" data-act="tcview">Voir la copie</button>${!on?'<button class="sm" data-act="tcstart">Reprendre</button>':(ok?'':`<button class="sm" data-act="tcallow" ${S.settings.googleClientId?'':'disabled'}>Autoriser</button>`)+'<button class="sm ghost" data-act="tcstop">Arrêter</button>'}</div>
  ${ok&&on?`<p class="mute" style="font-size:13px;margin:6px 0 0"><span data-live="tcopy">${esc(tcState||'Mise à jour après chaque synchro.')}</span>${tcFile&&/^https:\/\/(drive|docs)\.google\.com\//.test(tcFile.webViewLink||'')?` · <a href="${esc(tcFile.webViewLink)}" target="_blank" rel="noopener">Ouvrir dans Drive</a>`:''}</p>${tcFile&&!there?'<p class="mute" style="font-size:13px;margin:6px 0 0">Si le fichier n’est pas dans ton dossier « Architecte », déplace-le une seule fois : Diem le suivra.</p>':''}`:''}</section>`}
