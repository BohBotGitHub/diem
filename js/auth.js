// Diem — retour des connexions OAuth et partage Android
/* ---------- retour de connexion OAuth ---------- */
(function handleAuth(){
 const h=new URLSearchParams(location.hash.slice(1));
 const gst=(h.get('state')||'').split('|');
 if(gst[0]==='g'||gst[0]==='gs'){
  const silent=gst[0]==='gs';
  if(gst[1]&&VIEWS.includes(gst[1]))view=gst[1];if(/^\d{4}-\d\d-\d\d$/.test(gst[2]||''))cur=gst[2];
  const mine=oauthCheck(gst[3]);
  if(!mine&&h.get('access_token')){if(!silent)setTimeout(()=>toast('Connexion Google ignorée : elle n’a pas été demandée depuis cet appareil. Réessaie depuis Diem.'),300)}
  else if(h.get('access_token')){const tok=h.get('access_token');lsSet('diem.g',JSON.stringify({t:tok,exp:Date.now()+(+h.get('expires_in')||3600)*1000,scope:h.get('scope')||''}));lsSet('diem.g.on','1');lsDel('diem.g.fail');if(!silent)setTimeout(()=>toast('Google Agenda connecté'),300);
   fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+tok}}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.email)lsSet('diem.g.email',j.email)}).catch(()=>{})}
  else if(h.get('error')){if(silent)lsSet('diem.g.fail',String(Date.now()));else setTimeout(()=>toast('Google : '+h.get('error')),300)}
  history.replaceState(null,'',REDIRECT+'#'+view);
 }
 const q=new URLSearchParams(location.search);
 if(q.has('share')||q.has('text')||q.has('url')){const txt=[q.get('title'),q.get('text'),q.get('url')].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' — ');if(txt){S.dump=(S.dump?S.dump.replace(/\s*$/,'')+'\n':'')+txt;persist();setTimeout(()=>toast('Ajouté au braindump'),400)}view='dump';history.replaceState(null,'',REDIRECT+'#dump')}
 if((q.get('state')||'').split('|')[0]==='m'){const mine=oauthCheck(q.get('state').split('|')[3]);
  history.replaceState(null,'',REDIRECT);
  if(q.get('code')&&!mine)setTimeout(()=>toast('Connexion Microsoft ignorée : elle n’a pas été demandée depuis cet appareil. Réessaie depuis Diem.'),300);
  else if(q.get('code')){const code=q.get('code');setTimeout(()=>msToken({grant_type:'authorization_code',code,redirect_uri:REDIRECT,code_verifier:lsGet('diem.m.v')||''}) // après le chargement complet de Diem : une réponse très rapide arrivait avant que les messages existent
   .then(()=>{lsDel('diem.m.v');toast('Microsoft To Do connecté');sideTab='todo';loadTodoLists()})
   .catch(e=>toast('Connexion Microsoft impossible : '+e.message)),300)}
  else if(q.get('error'))setTimeout(()=>toast('Microsoft : '+(q.get('error_description')||q.get('error'))),300);
 }
 {const v=location.hash.slice(1);if(VIEWS.includes(v))view=v;else if(v==='review'||v==='objectives')view='stats'; // anciennes adresses
  else if(v==='week'){view='today';lsSet('diem.multi','1')}}
})();
