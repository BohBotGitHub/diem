// Diem — vue « Arbre » (diagramme radial éditable), sélecteur de catégorie, suppression avec transfert
let treeFocus=null,treeSel=null,treeMode=null,tvPrevView=null;
const isNarrow=()=>window.innerWidth<760;
/* ---------- disposition radiale ---------- */
function treeLayout(){
 const R=[0,92,190,280];
 const vis=n=>{ // enfants visibles d'un nœud selon le focus
  const ks=kids(n?n.id:null);if(!treeFocus)return ks;
  const f=node(treeFocus);if(!f)return ks;const fp=pathOf(f.id).map(x=>x.id);
  if(!n)return ks;
  if(n.lvl===0)return fp[0]===n.id?ks:[];
  if(n.lvl===1)return f.lvl===0||fp.includes(n.id)?ks:[];
  return ks;
 };
 const leaves=[],items=[];
 (function walk(n,depth,group){const ch=vis(n);if(n){const it={n,depth,kids:[]};items.push(it);if(!ch.length){it.leaf=true;leaves.push({it,group})}}ch.forEach(c=>walk(c,depth+1,depth===0?c.id:group))})(null,0,null);
 // un espace entre deux piliers pour bien séparer les arbres
 let slots=0,prev=null;const pos=new Map();
 for(const l of leaves){if(prev!==null&&l.group!==prev)slots+=0.9;pos.set(l.it,slots);slots+=1;prev=l.group}
 const total=Math.max(slots,1),ang=s=>(s+0.5)/total*2*Math.PI;
 const byId=new Map(items.map(it=>[it.n.id,it]));
 for(let i=items.length-1;i>=0;i--){const it=items[i];
  if(it.leaf)it.a=ang(pos.get(it));else{const cs=items.filter(x=>x.n.parent===it.n.id&&byId.has(x.n.id));it.a=(Math.min(...cs.map(c=>c.a))+Math.max(...cs.map(c=>c.a)))/2;it.span=[Math.min(...cs.map(c=>c.a)),Math.max(...cs.map(c=>c.a))]}
  it.r=R[it.depth];
 }
 return items;
}
const P2=(a,r)=>[r*Math.sin(a),-r*Math.cos(a)];
function treeSvg(){
 const items=treeLayout(),cnt={};
 for(const t of S.tasks)if(!t.done)for(const p of pathOf(t.channel))cnt[p.id]=(cnt[p.id]||0)+1;
 const link=(pa,pr,ca,cr)=>{const [x0,y0]=P2(pa,pr),[x1,y1]=P2(ca,pr),[x2,y2]=P2(ca,cr);return pr?`M${x0},${y0}A${pr},${pr} 0 0 ${ca>pa?1:0} ${x1},${y1}L${x2},${y2}`:`M0,0L${x2},${y2}`};
 const byId=new Map(items.map(it=>[it.n.id,it]));
 let paths='',dots='',labels='';const placed=[];
 for(const it of items){
  const par=it.n.parent?byId.get(it.n.parent):null,col=esc(it.n.color||'#888');
  paths+=`<path d="${link(par?par.a:it.a,par?par.r:0,it.a,it.r)}" stroke="${col}" stroke-width="${[0,3.2,2.1,1.4][it.depth]}" stroke-opacity="${[1,.95,.8,.6][it.depth]}" stroke-linecap="round" fill="none" pathLength="1"/>`;
  const [x,y]=P2(it.a,it.r),sel=treeSel===it.n.id;
  dots+=`<g class="tvn${sel?' sel':''}" data-act="tvsel" data-id="${esc(it.n.id)}"><circle cx="${x}" cy="${y}" r="${sel?11:[0,8,6,5][it.depth]+4}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${it.depth===3?Math.min(8,4.5+Math.sqrt(cnt[it.n.id]||0)*1.4):[0,7.5,5.5][it.depth]}" fill="${col}"${sel?' stroke="var(--ink)" stroke-width="2.5"':' stroke="var(--panel)" stroke-width="1.5"'}/>${it.leaf&&it.depth<3&&kids(it.n.id).length?`<circle cx="${x}" cy="${y}" r="${[0,12,10][it.depth]}" fill="none" stroke="${col}" stroke-dasharray="3 3"/>`:''}</g>`;
  const name=esc(it.n.name)+(cnt[it.n.id]&&it.depth===3?` <tspan class="tvc">(${cnt[it.n.id]})</tspan>`:'');
  if(it.leaf){
   // libellés toujours horizontaux, ancrés du côté où ils partent
   const sn=Math.sin(it.a),base=it.r+(it.depth===3?12:16),anc=sn>0.06?'start':sn<-0.06?'end':'middle',fs=it.depth===3?15:16.5,w=(it.n.name.length+(cnt[it.n.id]?4:0))*fs*0.56,h=fs*1.25;
   // on écarte le libellé vers l'extérieur tant qu'il chevauche un libellé déjà posé
   let lr=base,lx,ly,dy,box;for(let g=0;g<8;g++){[lx,ly]=P2(it.a,lr);dy=anc==='middle'?(Math.cos(it.a)>0?-4:14):5;const x0=anc==='start'?lx:anc==='end'?lx-w:lx-w/2,y0=ly+dy-h*0.8;box=[x0,y0,x0+w,y0+h];if(!placed.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))break;lr+=14}
   placed.push(box);const stag=lr-base;
   if(stag)paths+=`<path d="M${P2(it.a,it.r+5).join(',')}L${P2(it.a,lr-6).join(',')}" stroke="${col}" stroke-width="1" opacity=".45"/>`;
   labels+=`<text class="tvl d${it.depth} ${sel?' sel':''}" data-act="tvsel" data-id="${esc(it.n.id)}" x="${lx.toFixed(1)}" y="${(ly+dy).toFixed(1)}" text-anchor="${anc}" style="--c:${col}">${name}${it.depth<3&&kids(it.n.id).length?' +':''}</text>`}
  else{const [lx,ly]=P2(it.a,it.r);labels+=`<text class="tvl d${it.depth} ${sel?' sel':''}" data-act="tvsel" data-id="${esc(it.n.id)}" x="${lx}" y="${ly-(it.depth===1?14:11)}" text-anchor="middle" style="--c:${col}">${esc(it.n.name)}</text>`}
 }
 // décor « étoile » : orbites, secteur coloré par pilier, cœur lumineux
 const R=[0,92,190,280];let deco=R.slice(1).map((r,i)=>`<circle class="tvorb" r="${r}" style="--o:${.5-i*.12}"/>`).join('');
 const arc=(a0,a1,r0,r1)=>{const [x0,y0]=P2(a0,r1),[x1,y1]=P2(a1,r1),[x2,y2]=P2(a1,r0),[x3,y3]=P2(a0,r0),lg=a1-a0>Math.PI?1:0;return `M${x0},${y0}A${r1},${r1} 0 ${lg} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${lg} 0 ${x3},${y3}Z`};
 let defs='';
 for(const it of items.filter(x=>x.depth===1)){const col=esc(it.n.color||'#888'),gid='tvg'+esc(it.n.id).replace(/[^a-z0-9]/gi,'');const sp=it.span||[it.a,it.a],pad=.13;
  defs+=`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="330"><stop offset="0" stop-color="${col}" stop-opacity=".02"/><stop offset=".55" stop-color="${col}" stop-opacity=".09"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
}
 const core=`<g class="tvcore"><path d="M0,-15 L3.2,-3.2 L15,0 L3.2,3.2 L0,15 L-3.2,3.2 L-15,0 L-3.2,-3.2Z" fill="var(--acc)"/><circle r="3.2" fill="var(--panel)"/></g>`;
 defs+=`<radialGradient id="tvcoreg"><stop offset="0" stop-color="var(--acc)" stop-opacity=".45"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></radialGradient>`;
 return `<svg class="tvsvg tvstar${tvPrevView!=='tree'?' anim':''}" viewBox="-580 -400 1160 800" role="img" aria-label="Arbre des catégories"><defs>${defs}</defs>${deco}<g class="tvpaths">${paths}</g>${core}${dots}${labels}</svg>`;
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
 const mode=treeMode||'map';
 const tabs=`<div class="seg tvtabs"><button class="sm${!treeFocus?' on':''}" data-act="tvfocus" data-id="">Tout</button>${pillars().map(p=>`<button class="sm${treeFocus&&pillarOf(treeFocus)&&pillarOf(treeFocus).id===p.id?' on':''}" data-act="tvfocus" data-id="${esc(p.id)}" style="--c:${esc(p.color)}"><i class="pdot"></i>${esc(p.name)}</button>`).join('')}</div>`;
 const rn=refineCands().length,refine=rn?`<button class="sm tvrefine" data-act="refine" ${aiOn()?`title="${rn} tâche${rn>1?'s':''} à classer ou rangée${rn>1?'s':''} seulement dans un domaine : le Génie propose une catégorie"`:'disabled title="Ajoute ta clé Claude dans Réglages"'}>${ico('wand')}<span>${rn} à classer · Affiner</span></button>`:'';
 const modeSeg=`<div class="seg tvmodes"><button class="sm${mode==='map'?' on':''}" data-act="tvmode" data-m="map">Diagramme</button><button class="sm${mode==='list'?' on':''}" data-act="tvmode" data-m="list">Liste</button></div>`;
 return `<div class="head tvhead"><div><h1>Arbre</h1></div></div>
 <div class="tvbar">${tabs}<span class="sp"></span>${refine}${modeSeg}</div>
 ${dupBanner()}
 ${mode==='map'?`<div class="tvwrap"><div class="tvmap"><div class="tvzoom" role="group" aria-label="Zoom du diagramme"><button data-act="tvz" data-v="out" title="Dézoomer" aria-label="Dézoomer">−</button><b>100 %</b><button data-act="tvz" data-v="in" title="Zoomer" aria-label="Zoomer">+</button><button data-act="tvz" data-v="fit" title="Tout voir" aria-label="Tout voir">⤢</button></div>${treeSvg()}<p class="tvleg"><span>(3)</span> = tâches en cours · cercle pointillé = arbre replié · molette ou pincement pour zoomer, glisser pour déplacer</p></div>${tvPanel()}</div>`:`<div class="tvlist">${tvList()}</div>`}`;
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
function fitTree(){const sv=document.querySelector('#main .tvsvg');if(!sv)return;try{sv.setAttribute('viewBox','-580 -400 1160 800');const b=sv.getBBox(),p=18;tvFit={x:b.x-p,y:b.y-p,w:b.width+2*p,h:b.height+2*p};tvApply()}catch(e){}}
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
