// Diem — fenêtre « Remarques » (volet de gauche) : tes remarques partent dans le dossier Drive « Diem · remarques »,
// d'où Claude les lit pour les planifier. Accès drive.file : Diem ne voit que ce qu'il a lui-même créé.
const REM_NAME='Diem · remarques',REM_DRAFT='diem.remarks.draft';
const remOk=()=>!!gTok()&&/auth\/drive\.file/.test(gScope());
function remOpen(){
 const dr=lsGet(REM_DRAFT)||'';
 showModal(`<div class="rit"><h2>Remarques</h2><p class="muted" style="margin:6px 0 10px">Ce que tu écris ici part vers Claude, qui le range dans la planification.</p>
 <textarea id="remtxt" class="remtxt" rows="6" placeholder="Une remarque, un bug, une idée…">${esc(dr)}</textarea>
 <div class="mfoot"><button class="sm ghost" data-act="close">Fermer</button><button class="primary" data-act="remsend">Envoyer</button></div></div>`);
 setTimeout(()=>{const t=$('#remtxt');if(t)t.focus()},60)}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='remtxt')lsSet(REM_DRAFT,e.target.value)});
async function remSend(){
 const t=$('#remtxt'),txt=((t&&t.value)||'').trim();if(!txt){toast('Écris une remarque d’abord');return}
 lsSet(REM_DRAFT,txt);
 if(!remOk()){lsSet('diem.g.remarks','1');toast('Autorise l’accès Drive pour envoyer tes remarques…');gLogin();return}
 try{
  let fid=S.settings.remarksFolder;
  if(!fid){const q=encodeURIComponent(`name='${REM_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
   const l=await (await dfetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`)).json();fid=l.files&&l.files[0]&&l.files[0].id;
   if(!fid){const c=await (await dfetch('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:REM_NAME,mimeType:'application/vnd.google-apps.folder'})})).json();fid=c.id}
   S.settings.remarksFolder=fid;save()}
  const at=new Date().toISOString(),body=JSON.stringify({diem:1,kind:'remark',text:txt,at,ver:(document.querySelector('.navver b')||{}).textContent||''},null,1),bd='diemrem';
  const mp=`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:'remarque-'+at.replace(/[:.]/g,'-')+'.json',parents:[fid]})}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${bd}--`;
  await dfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:mp});
  lsDel(REM_DRAFT);closeModal();toast('Remarque envoyée à Claude');
 }catch(e){if(/not found|404/i.test(e.message))delete S.settings.remarksFolder;toast('Envoi impossible : '+e.message+' (ta remarque est gardée)')}
}
