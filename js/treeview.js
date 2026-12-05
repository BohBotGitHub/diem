// Diem — vue « Arbre » (diagramme radial éditable), sélecteur de catégorie, suppression avec transfert
let treeAll=false,treeFocus=null,treeSel=null,treeMode=null,tvPrevView=null;
const isNarrow=()=>window.innerWidth<760;
// « Arbre vivant » (choix de Jonathan, 5/12) : tronc, branches = piliers, rameaux = domaines, feuilles = catégories (taille = tâches en cours)
function treeSvg(){
 const cnt={};for(const t of S.tasks)if(!t.done)for(const p of pathOf(t.channel))cnt[p.id]=(cnt[p.id]||0)+1;
 const fp=treeFocus&&node(treeFocus)?pathOf(treeFocus).map(x=>x.id):null,open=p=>!fp||fp[0]===p.id;
 const ps=pillars(),units=ps.reduce((n,p)=>n+(open(p)?Math.max(1,kids(p.id).length):.8),0)+(ps.length-1)*.7,W=Math.max(fp?460:700,units*118),cw=W/units;
 const sel=id=>treeSel===id,A=(id,lvl)=>`class="tvl d${lvl}${sel(id)?' sel':''}" data-act="tvsel" data-id="${esc(id)}"`;
 let minY=-60,paths=`<path class="tvtrunk" d="M-30,430C-20,360 -15,290 -11,235L11,235C15,290 20,360 30,430Z"/>`,nodes='',labels='',x=-W/2;
 for(const p of ps){const ds=open(p)?kids(p.id):[],w=open(p)?Math.max(1,ds.length):.8,px=x+cw*w/2,py=120,pc=esc(p.color||'#888');
  paths+=`<path class="tvbranch" d="M0,240C0,170 ${px*.6},${py+60} ${px},${py}" pathLength="1"/>`;
  const mx=Math.max(0,...ds.map(d=>kids(d.id).length)),top=-44-mx*36;if(ds.length)minY=Math.min(minY,top);
  ds.forEach((d,j)=>{const dx=x+cw*(j+.5),dy=-10,cs=kids(d.id),dc=esc(d.color||p.color||'#888');
   paths+=`<path d="M${px},${py}C${px},${py-60} ${dx},${dy+60} ${dx},${dy}L${dx},${top+14}" stroke="${dc}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8" pathLength="1"/>`;
   cs.forEach((c,k)=>{const side=k%2?-1:1,ly=dy-34-k*36,v=cnt[c.id]||0,r=8+Math.min(7,Math.sqrt(v)*2.6),lx=dx+side*(r+3),cc=esc(c.color||d.color||'#888');
    nodes+=`<g class="tvn${sel(c.id)?' sel':''}" data-act="tvsel" data-id="${esc(c.id)}"><circle cx="${lx}" cy="${ly}" r="${r+6}" fill="transparent"/><ellipse class="tvleaf" cx="${lx}" cy="${ly}" rx="${r}" ry="${(r*.55).toFixed(1)}" transform="rotate(${side*-28} ${lx} ${ly})" fill="${cc}" opacity="${v?.95:.32}"${sel(c.id)?' stroke="var(--ink)" stroke-width="2"':''}/></g>`;
    const tx=lx+side*(r+5),nb=v?` <tspan class="tvc">${v}</tspan>`:'',li=c.name.lastIndexOf(' '),ln=c.name.length>12&&li>0?[c.name.slice(0,li),c.name.slice(li+1)]:null;
    labels+=`<text ${A(c.id,3)} x="${tx}" y="${ly+4}" text-anchor="${side>0?'start':'end'}" style="--c:${cc}"${v?'':' opacity=".7"'}>${ln?`<tspan x="${tx}" dy="-7">${esc(ln[0])}</tspan><tspan x="${tx}" dy="14">${esc(ln[1])}${nb}</tspan>`:esc(c.name)+nb}</text>`});
   nodes+=`<g class="tvn${sel(d.id)?' sel':''}" data-act="tvsel" data-id="${esc(d.id)}"><circle cx="${dx}" cy="${dy}" r="11" fill="transparent"/><circle cx="${dx}" cy="${dy}" r="5" fill="${dc}"${sel(d.id)?' stroke="var(--ink)" stroke-width="2"':''}/></g>`;
   labels+=`<text ${A(d.id,2)} x="${dx}" y="${top-2}" text-anchor="middle" style="--c:${dc}">${esc(d.name)}</text>`});
  nodes+=`<g class="tvn${sel(p.id)?' sel':''}" data-act="tvsel" data-id="${esc(p.id)}"><circle cx="${px}" cy="${py}" r="14" fill="transparent"/><circle cx="${px}" cy="${py}" r="7" fill="${pc}"${sel(p.id)?' stroke="var(--ink)" stroke-width="2.5"':''}/>${!open(p)&&kids(p.id).length?`<circle cx="${px}" cy="${py}" r="13" fill="none" stroke="${pc}" stroke-dasharray="3 3"/>`:''}</g>`;
  labels+=`<text ${A(p.id,1)} x="${px}" y="${py+34}" text-anchor="middle" style="--c:${pc}">${esc(p.name)}${cnt[p.id]?` <tspan class="tvc">${cnt[p.id]}</tspan>`:''}</text>`;
  x+=cw*(w+.7)}
 const g=`<path class="tvground" d="M${-W/2-60},430Q0,414 ${W/2+60},430"/>`;
 return `<svg class="tvsvg tvlive${tvPrevView!=='tree'?' anim':''}" viewBox="${-W/2-110} ${minY-40} ${W+220} ${470-minY}" role="img" aria-label="Arbre des catégories">${g}<g class="tvpaths">${paths}</g>${nodes}${labels}</svg>`;
}
/* ---------- panneau d'édition du nœud choisi ---------- */
function tvPanel(){
 const n=node(treeSel);
 if(!n)return `<div class="tvp tvpmini"><span class="mute">Clique un nom pour le modifier</span><button class="sm" data-act="tvaddpil">+ Pilier</button></div>`;
 const path=pathOf(n.id),act=S.tasks.filter(t=>!t.done&&pathOf(t.channel).some(x=>x.id===n.id)).length,done=allDone().filter(x=>pathOf(x.c).some(p=>p.id===n.id)).length;
 const inh=n.lvl===0?'Agenda par défaut':'Hérite : '+(()=>{const c=nodeCal(n.parent);const g=gCals&&gCals.find(x=>x.id===c);return g?g.name:'agenda par défaut'})();
 const cal=gCals?`<label>Agenda Google<select data-ncal="${esc(n.id)}"><option value="">${esc(inh)}</option>${gCals.filter(c=>c.write).map(c=>`<option value="${esc(c.id)}" ${n.cal===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:`<p class="mute" style="font-size:13px">${gTok()?(loadCals().then(()=>{if(view==='tree')render()}),'Chargement des agendas…'):'Connecte Google pour choisir un agenda.'}</p>`;
 return `<div class="tvp"><button class="tvpx" data-act="tvclose" title="Fermer" aria-label="Fermer">×</button><small class="mute">${LVL[n.lvl]}${path.length>1?' · '+path.slice(0,-1).map(p=>esc(p.name)).join(' › '):''}</small>
 <div class="tvrow">${n.lvl===0?`<label class="cdot" style="--c:${esc(n.color)}" title="Changer la couleur"><input type="color" data-nc="${esc(n.id)}" value="${esc(n.color)}" aria-label="Couleur de ${esc(n.name)}"></label>`:`<span class="dot" style="--c:${esc(n.color)}"></span>`}<input class="tvname" data-nn="${esc(n.id)}" value="${esc(n.name)}" aria-label="Nom"></div>
 ${n.lvl===2?`<label>Raccourci à la saisie<div class="tvkey"><span>#</span><input data-nk="${esc(n.id)}" value="${esc(n.key||'')}" placeholder="ex. natation" aria-label="Raccourci"></div></label>`:''}
 ${cal}
 <p class="mute" style="font-size:13px;margin:8px 0">${act} tâche${act>1?'s':''} en cours · ${done} terminée${done>1?'s':''}</p>
 <div class="tvacts">
  ${n.lvl<2?`<button class="sm" data-act="nodeadd" data-id="${esc(n.id)}">+ ${n.lvl===0?'Domaine':'Catégorie'}</button>`:''}
  ${n.lvl<2&&kids(n.id).length?`<button class="sm" data-act="tvfocus" data-id="${esc(n.id)}">${treeFocus===n.id?'Replier':'Déployer cet arbre'}</button>`:''}
  ${n.lvl?`<button class="sm" data-act="nodemove" data-id="${esc(n.id)}">Déplacer…</button>`:''}
  <button class="sm ghost" data-act="nodeup" data-id="${esc(n.id)}" aria-label="Monter" title="Monter"></button><button class="sm ghost" data-act="nodedown" data-id="${esc(n.id)}" aria-label="Descendre" title="Descendre"></button>
  <span class="sp"></span><button class="sm danger" data-act="nodedelask" data-id="${esc(n.id)}">Supprimer…</button>
 </div></div>`;
}
function viewTree(){
 if(!hasTree())return `<div class="head"><div><h1>Arbre des catégories</h1></div></div><div class="empty">Tes tâches utilisent encore les anciennes catégories Sunsama.<br><button class="pri" data-act="treeask" style="margin-top:10px">Passer à l’arbre</button></div>`;
 if(window.innerWidth<=900&&!treeFocus&&!treeAll&&pillars().length)treeFocus=pillars()[0].id; // petit écran : un arbre à la fois, lisible (« Tout » reste au choix)
 const mode=treeMode||'map';
 const tabs=`<div class="seg tvtabs"><button class="sm${!treeFocus?' on':''}" data-act="tvfocus" data-id="">Tout</button>${pillars().map(p=>`<button class="sm${treeFocus&&pillarOf(treeFocus)&&pillarOf(treeFocus).id===p.id?' on':''}" data-act="tvfocus" data-id="${esc(p.id)}" style="--c:${esc(p.color)}"><i class="pdot"></i>${esc(p.name)}</button>`).join('')}</div>`;
 const rn=refineCands().length,refine=rn?`<button class="sm tvrefine" data-act="refine" ${aiOn()?`title="${rn} tâche${rn>1?'s':''} à classer ou rangée${rn>1?'s':''} seulement dans un domaine : le Génie propose une catégorie"`:'disabled title="Ajoute ta clé Claude dans Réglages"'}>${ico('wand')}<span>${rn} à classer · Affiner</span></button>`:'';
 const modeSeg=`<div class="seg tvmodes"><button class="sm${mode==='map'?' on':''}" data-act="tvmode" data-m="map">Diagramme</button><button class="sm${mode==='list'?' on':''}" data-act="tvmode" data-m="list">Liste</button></div>`;
 return `<div class="head tvhead"><div><h1>Arbre</h1></div></div>
 <div class="tvbar">${tabs}<span class="sp"></span>${refine}${modeSeg}</div>
 ${dupBanner()}
 ${mode==='map'?`<div class="tvwrap"><div class="tvmap"><div class="tvzoom" role="group" aria-label="Zoom du diagramme"><button data-act="tvz" data-v="out" title="Dézoomer" aria-label="Dézoomer">−</button><b>100 %</b><button data-act="tvz" data-v="in" title="Zoomer" aria-label="Zoomer">+</button><button data-act="tvz" data-v="fit" title="Tout voir" aria-label="Tout voir">⤢</button></div>${treeSvg()}<p class="tvleg">feuille plus grosse et chiffre = tâches en cours · cercle pointillé = branche repliée · molette ou pincement pour zoomer, glisser pour déplacer</p></div>${tvPanel()}</div>`:`<div class="tvlist">${tvList()}</div>`}`;
}
function tvList(){
 const ps=treeFocus?[pillarOf(treeFocus)]:pillars();
 const cnt=id=>S.tasks.filter(t=>!t.done&&pathOf(t.channel).some(x=>x.id===id)).length;
 const row=n=>`<div class="tnode l${n.lvl}" data-node="${esc(n.id)}">${n.lvl===0?`<label class="cdot" style="--c:${esc(n.color)}" title="Changer la couleur"><input type="color" data-nc="${esc(n.id)}" value="${esc(n.color)}" aria-label="Couleur de ${esc(n.name)}"></label>`:`<span class="dot" style="--c:${esc(n.color)}"></span>`}<input class="tname" data-nn="${esc(n.id)}" value="${esc(n.name)}" aria-label="Nom">${n.lvl===2?`<input class="tkey" data-nk="${esc(n.id)}" value="${esc(n.key||'')}" placeholder="raccourci" aria-label="Raccourci #">`:''}${cnt(n.id)?`<span class="tcnt" title="Tâches en cours">${cnt(n.id)} en cours</span>`:''}<button class="x" data-act="nodemenu" data-id="${esc(n.id)}" aria-label="Options de ${esc(n.name)}">⋯</button></div>`;
 return `<div class="tree">${ps.map(p=>`<div class="tpil">${row(p)}${kids(p.id).map(d=>`<details class="tdom" ${treeFocus===d.id||ps.length===1?'open':''}><summary>${row(d)}</summary><div class="tcats">${kids(d.id).map(row).join('')}<button class="sm ghost" data-act="nodeadd" data-id="${esc(d.id)}">+ Catégorie</button></div></details>`).join('')}<button class="sm ghost" data-act="nodeadd" data-id="${esc(p.id)}">+ Domaine</button></div>`).join('')}</div>`;
}
function nodeMenu(id){const n=node(id);if(!n)return;treeSel=id;showModal(`<div class="rit"><h2>${esc(n.name)}</h2>${tvPanel()}</div>`)}
/* ---------- suppression : où vont les tâches ? ---------- */
function nodeDelAsk(id){
 const n=node(id);if(!n)return;
 const sub=new Set([id,...S.channels.filter(c=>pathOf(c.id).some(p=>p.id===id)).map(c=>c.id)]);
 const ts=S.tasks.filter(t=>sub.has(t.channel)),ar=(S.archive||[]).filter(a=>sub.has(a.c)),kidsN=sub.size-1;
 const doDel=to=>{
  S.tasks.forEach(t=>{if(sub.has(t.channel)){t.channel=to||null;if(t.block)pushBlock(t)}});(S.archive||[]).forEach(a=>{if(sub.has(a.c))a.c=to||null});
  (S.recurring||[]).forEach(r=>{if(sub.has(r.channel))r.channel=to||null});(S.templates||[]).forEach(tp=>(tp.items||[]).forEach(i=>{if(sub.has(i.channel))i.channel=to||null}));
  S.channels=S.channels.filter(c=>!sub.has(c.id));if(sub.has(treeSel))treeSel=null;if(sub.has(treeFocus))treeFocus=null;treeColors();save();closeModal();closePicker();render();
  toast(`« ${n.name} » supprimé${ts.length+ar.length?` · ${ts.length+ar.length} tâches déplacées${to?' vers '+nodeLabel(to):''}`:''}`);
 };
 if(!ts.length&&!ar.length){showModal(`<div class="rit"><h2>Supprimer « ${esc(n.name)} » ?</h2><p class="lead">${kidsN?`Ses ${kidsN} sous-éléments seront supprimés aussi. `:''}Aucune tâche n’y est rangée.</p><div class="row"><button class="ghost" data-act="close">Annuler</button><span class="sp"></span><button class="danger" data-act="nodedelgo" data-id="${esc(id)}">Supprimer</button></div></div>`);nodeDelGo=()=>doDel(null);return}
 nodeDelGo=null;
 openPicker({title:`Supprimer « ${n.name} »`,lead:`${ts.length} tâche${ts.length>1?'s':''} en cours${ar.length?` et ${ar.length} dans l’historique`:''} y ${ts.length+ar.length>1?'sont rangées':'est rangée'}${kidsN?` (avec ses ${kidsN} sous-éléments)`:''}. Choisis où les déplacer :`,exclude:sub,suggest:n.parent?[n.parent]:[],noneLabel:'Les laisser sans catégorie',confirm:to=>`Supprimer et déplacer vers ${to?nodeLabel(to):'« sans catégorie »'}`,onPick:doDel});
}
let nodeDelGo=null;
/* ---------- sélecteur de catégorie (tâche, déplacement, suppression) ---------- */
let pick=null;
function recentCats(){const seen=[];for(const t of [...S.tasks].sort((a,b)=>(b.u||0)-(a.u||0))){if(t.channel&&node(t.channel)&&node(t.channel).lvl===2&&!seen.includes(t.channel))seen.push(t.channel);if(seen.length>=6)break}return seen}
function openPicker(o){pick=Object.assign({q:'',exclude:new Set(),suggest:[],levels:[1,2]},o);
 // ouvre directement au bon étage : le domaine de la catégorie actuelle, sinon les piliers
 if(!pick.path){const cp=pick.current&&node(pick.current)?pathOf(pick.current).map(n=>n.id):[];pick.path=cp.slice(0,Math.min(Math.max(...pick.levels),Math.max(0,cp.length-1)))}renderPicker();setTimeout(()=>{const i=document.querySelector('#pickov .pkq');if(i&&!isNarrow())i.focus()},30)}
function closePicker(){pick=null;const ov=document.getElementById('pickov');if(ov)ov.remove()}
function pickMatches(n){if(!pick.q)return true;const q=norm(pick.q);return pathOf(n.id).some(p=>norm(p.name).includes(q))||norm(n.key||'').startsWith(q)}
function renderPicker(){
 let ov=document.getElementById('pickov');if(!pick){if(ov)ov.remove();return}
 if(!ov){ov=document.createElement('div');ov.id='pickov';ov.addEventListener('click',e=>{if(e.target===ov)closePicker()});document.body.appendChild(ov)}
 const ok=n=>!pick.exclude.has(n.id)&&pick.levels.includes(n.lvl);
 const chip=(id,extra)=>{const n=node(id);if(!n)return '';return `<button class="pkc${pick.sel===id?' on':''}${pick.current===id?' cur':''}" data-act="pkpick" data-id="${esc(id)}" style="--c:${esc(n.color)}">${extra||esc(n.name)}</button>`};
 const sug=[...new Set([...(pick.suggest||[]),...(pick.levels.includes(2)?recentCats():[])])].filter(id=>node(id)&&ok(node(id))&&id!==pick.current).slice(0,7);
 const cols=pillars().map(p=>{const ds=kids(p.id).map(d=>{const cs=kids(d.id).filter(c=>ok(c)&&pickMatches(c));const dOk=ok(d)&&pickMatches(d);if(!cs.length&&!dOk)return '';
   return `<div class="pkdom">${ok(d)?`<button class="pkdh" data-act="pkpick" data-id="${esc(d.id)}" style="--c:${esc(d.color)}">${esc(d.name)}${pick.levels.includes(2)&&kids(d.id).length?' <small>tout le domaine</small>':''}</button>`:`<div class="pkdh off" style="--c:${esc(d.color)}">${esc(d.name)}</div>`}<div class="pkcs">${cs.map(c=>chip(c.id)).join('')}</div></div>`}).join('');
  const pOk=ok(p)&&pickMatches(p);if(!ds&&!pOk)return '';
  return `<div class="pkcol"><div class="pkph" style="--c:${esc(p.color)}">${pOk?`<button data-act="pkpick" data-id="${esc(p.id)}">${esc(p.name)}</button>`:esc(p.name)}</div>${ds}</div>`}).join('');
 const sel=pick.sel!==undefined;
 ov.innerHTML=`<div class="pk" role="dialog" aria-label="${esc(pick.title||'Choisir une catégorie')}"><div class="pkhead"><b>${esc(pick.title||'Choisir une catégorie')}</b><button class="x" data-act="pkclose" aria-label="Fermer">×</button></div>
 ${pick.lead?`<p class="mute pklead">${esc(pick.lead)}</p>`:''}
 <input class="pkq" placeholder="Rechercher (ex. nata, villette, ménage)…" value="${esc(pick.q)}" aria-label="Rechercher une catégorie" autocomplete="off">
 ${sug.length&&!pick.q?`<div class="pksug"><small class="mute">Suggestions</small>${sug.map(id=>chip(id,esc(nodeLabel(id)))).join('')}</div>`:''}
 ${pick.q?`<div class="pkgrid">${cols||'<p class="mute">Aucune catégorie ne correspond.</p>'}</div>`:pickSteps(ok)}
 <div class="pkfoot">${pick.noneLabel!==false?`<button class="sm ghost${pick.sel===null?' on':''}" data-act="pkpick" data-id="">${esc(pick.noneLabel||'Sans catégorie')}</button>`:''}<span class="sp"></span>${pick.confirm?`<button class="pri" data-act="pkok" ${sel?'':'disabled'}>${esc(sel?pick.confirm(pick.sel):'Choisis une destination')}</button>`:''}</div></div>`;
}
function pickChoose(id){
 if(!pick)return;id=id||null;
 if(pick.confirm){pick.sel=id;renderPicker();return}
 const f=pick.onPick;closePicker();f(id);
}
document.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('pkq')&&pick){pick.q=e.target.value;const pos=e.target.selectionStart;renderPicker();const i=document.querySelector('#pickov .pkq');if(i){i.focus();i.setSelectionRange(pos,pos)}}});
document.addEventListener('keydown',e=>{if(!pick)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePicker()}else if(e.key==='Enter'&&e.target.classList.contains('pkq')){e.preventDefault();const b=document.querySelector('#pickov .pkgrid .pkc')||document.querySelector('#pickov .pkgrid [data-act="pkpick"]');if(b)pickChoose(b.dataset.id)}},true);
const plural=(n,w)=>n+' '+w+(n>1?'s':'');
// choix en 3 clics : pilier → domaine → catégorie, en grandes tuiles
function pickSteps(ok){
 const path=(pick.path||[]).filter(id=>node(id)),stage=path.length,cnt=id=>S.tasks.filter(t=>!t.done&&t.channel&&pathOf(t.channel).some(n=>n.id===id)).length;
 const tile=(n,act,sub)=>`<button class="pkt${pick.current===n.id?' cur':''}${pick.sel===n.id?' on':''}" data-act="${act}" data-id="${esc(n.id)}" style="--c:${esc(n.color)}"><b>${esc(n.name)}</b><small>${sub}</small></button>`;
 const crumbs=`<div class="pkcrumbs"><button class="sm ghost${stage===0?' on':''}" data-act="pkup" data-i="0">Piliers</button>${path.map((id,i)=>`<span aria-hidden="true">›</span><button class="sm ghost${i===stage-1?' on':''}" data-act="pkup" data-i="${i+1}" style="--c:${esc(node(id).color)}">${esc(node(id).name)}</button>`).join('')}</div>`;
 let tiles='';
 if(stage===0)tiles=pillars().filter(p=>!pick.exclude.has(p.id)).map(p=>tile(p,'pkgo',plural(kids(p.id).length,'domaine')+' · '+plural(cnt(p.id),'tâche'))).join('');
 else{const parent=node(path[stage-1]),ks=kids(parent.id).filter(n=>!pick.exclude.has(n.id));
  // « tout le domaine » en premier, bien marqué, avec son nom
  const all=ok(parent)?`<button class="pkt all${pick.current===parent.id?' cur':''}" data-act="pkpick" data-id="${esc(parent.id)}" style="--c:${esc(parent.color)}"><b>${esc(parent.name)}</b><small>${stage===1?'Tout le pilier':'Tout le domaine'} · ${plural(cnt(parent.id),'tâche')}</small></button>`:'';
  tiles=all+ks.map(n=>{const deeper=kids(n.id).some(k=>ok(k)&&!pick.exclude.has(k.id));return deeper?tile(n,'pkgo',plural(kids(n.id).length,'catégorie')+' · '+plural(cnt(n.id),'tâche')):ok(n)?tile(n,'pkpick',plural(cnt(n.id),'tâche')):''}).join('')}
 return `${crumbs}<div class="pktiles">${tiles||'<p class="mute">Rien à choisir ici.</p>'}</div>`}
// catégorie d'une tâche
function pickTaskCat(id,reopen){
 const t=T(id);if(!t)return;const g=ruleFor(t.title);
 openPicker({title:'Catégorie de « '+t.title+' »',current:t.channel,suggest:[g,t.aiSug&&t.aiSug.channel].filter(Boolean),noneLabel:'Sans catégorie',onPick:to=>{catManual(t,to);t.aiCat=false;t.aiSug=null;if(t.block)pushBlock(t);save();if(reopen)openTask(id);else render()}});
}

// le diagramme occupe toute la place : cadrage serré sur son contenu, puis zoom et déplacement
let tvZ={k:1,cx:null,cy:null},tvFit=null;
function tvApply(){const sv=document.querySelector('#main .tvsvg');if(!sv||!tvFit)return;const F=tvFit,k=tvZ.k,w=F.w/k,h=F.h/k,cx=tvZ.cx??F.x+F.w/2,cy=tvZ.cy??F.y+F.h/2;sv.setAttribute('viewBox',`${cx-w/2} ${cy-h/2} ${w} ${h}`);const z=document.querySelector('#main .tvzoom b');if(z)z.textContent=Math.round(k*100)+' %'}
function fitTree(){const sv=document.querySelector('#main .tvsvg');if(!sv)return;try{const b=sv.getBBox(),p=18;tvFit={x:b.x-p,y:b.y-p,w:b.width+2*p,h:b.height+2*p};tvApply()}catch(e){}}
function tvZoomBy(f,px,py){if(!tvFit)return;const sv=document.querySelector('#main .tvsvg');const k0=tvZ.k,k=Math.max(1,Math.min(6,k0*f));if(k===k0)return;
 const vb=sv.viewBox.baseVal,cx0=vb.x+vb.width/2,cy0=vb.y+vb.height/2;let ax=cx0,ay=cy0;
 if(px!=null){const r=sv.getBoundingClientRect(),m=sv.getScreenCTM().inverse(),pt=new DOMPoint(px,py).matrixTransform(m);ax=pt.x;ay=pt.y}
 tvZ.k=k;tvZ.cx=ax+(cx0-ax)*k0/k;tvZ.cy=ay+(cy0-ay)*k0/k;if(k===1){tvZ.cx=tvZ.cy=null}tvApply()}
(function(){let pan=null,moved=false;const pts=new Map();let pinch=null;
 document.addEventListener('wheel',e=>{const m=e.target.closest('#main .tvmap');if(!m)return;e.preventDefault();tvZoomBy(e.deltaY<0?1.15:1/1.15,e.clientX,e.clientY)},{passive:false});
 document.addEventListener('pointerdown',e=>{const m=e.target.closest('#main .tvmap');if(!m||e.target.closest('button,.tvp'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:tvZ.k};pan=null;return}
  const sv=m.querySelector('.tvsvg');if(!sv)return;const vb=sv.viewBox.baseVal;pan={x:e.clientX,y:e.clientY,vx:vb.x+vb.width/2,vy:vb.y+vb.height/2,s:vb.width/sv.getBoundingClientRect().width};moved=false});
 document.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);const f=(pinch.k*d/pinch.d)/tvZ.k;tvZoomBy(f,(a.x+b.x)/2,(a.y+b.y)/2);moved=true;return}
  if(!pan||tvZ.k<=1)return;const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;document.querySelector('#main .tvmap')?.classList.add('panning');tvZ.cx=pan.vx-dx*pan.s;tvZ.cy=pan.vy-dy*pan.s;tvApply()});
 const end=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(pan){pan=null;document.querySelector('#main .tvmap')?.classList.remove('panning')}};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 document.addEventListener('click',e=>{if(moved&&e.target.closest('#main .tvmap')){moved=false;e.stopPropagation();e.preventDefault()}},true);
})();
