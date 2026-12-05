// Démo design uniquement : trois pistes visuelles pour le nouvel Arbre (pas de code final dans l'appli).
// Lit le vrai arbre (pillars/kids) et les tâches fictives de la démo. Ouvert par show('arbreA'|'arbreB'|'arbreC').
(function(){
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function counts(){const c={};for(const t of S.tasks)for(const p of pathOf(t.channel))c[p.id]=(c[p.id]||0)+1;return c}
const soft=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`};
const rad=d=>d*Math.PI/180,P=(x,y,a,r)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
const FONT='font-family="inherit"';
// A · Étoile éclatée : quatre étoiles séparées, pas de centre, texte toujours horizontal
function pisteA(){
 const cnt=counts(),ps=pillars(),ang=[-45,45,135,-135],nar=innerWidth<760;let g='';
 ps.forEach((p,i)=>{const a=rad(ang[i%4]),[px,py]=nar?[0,i*440]:P(0,0,a,265),col=p.color,ds=kids(p.id);
  g+=`<circle cx="${px}" cy="${py}" r="165" fill="${soft(col,.06)}"/>`;
  ds.forEach((d,j)=>{const n=ds.length,da=nar?rad(-90+j*360/n+(n===2?0:30)):a+rad((j-(n-1)/2)*(n>2?62:70)),[dx,dy]=P(px,py,da,118),cs=kids(d.id);
   g+=`<path d="M${px},${py}Q${(px+dx)/2+8*Math.sin(da)},${(py+dy)/2-8*Math.cos(da)} ${dx},${dy}" stroke="${col}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>`;
   cs.forEach((c,k)=>{const m=cs.length,span=Math.min(150,m*26),ca=da+rad(m>1?(k/(m-1)-.5)*span:0),[cx,cy]=P(dx,dy,ca,88),v=cnt[c.id]||0,right=Math.cos(ca)>-.15;
    g+=`<path d="M${dx},${dy}L${cx},${cy}" stroke="${col}" stroke-width="1.4" opacity=".4"/><circle cx="${cx}" cy="${cy}" r="${3.5+Math.min(5,Math.sqrt(v)*1.6)}" fill="${col}" opacity="${v?1:.45}"/>
    <text x="${cx+(right?9:-9)}" y="${cy+4}" text-anchor="${right?'start':'end'}" font-size="14" fill="${v?'#2b2b2b':'#8a8a85'}" ${FONT}>${E(c.name)}${v?` <tspan fill="${col}" font-weight="600">${v}</tspan>`:''}</text>`});
   const w=E(d.name).length*7.4+22;
   g+=`<rect x="${dx-w/2}" y="${dy-13}" width="${w}" height="26" rx="13" fill="${soft(col,.18)}" stroke="${soft(col,.5)}"/><text x="${dx}" y="${dy+4.5}" text-anchor="middle" font-size="13" font-weight="600" fill="${col}" ${FONT}>${E(d.name)}</text>`});
  g+=`<circle cx="${px}" cy="${py}" r="34" fill="${col}"/><text x="${px}" y="${py+5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" ${FONT}>${E(p.name)}</text>`});
 return `<svg class="apsvg" viewBox="${nar?`-330 -230 660 ${ps.length*440+20}`:'-600 -440 1200 880'}" ${nar?'style="max-height:none"':''}>${g}</svg>`;
}
// B · Jardin : une carte par pilier, domaines en bandeau estompé, catégories en pastilles avec leur activité
function pisteB(){
 const cnt=counts();
 return `<div class="apgrid">${pillars().map(p=>{const col=p.color,max=Math.max(1,...S.channels.filter(c=>c.lvl===2).map(c=>cnt[c.id]||0));
  return `<section class="apcard" style="--pc:${col};--ps:${soft(col,.12)};--pl:${soft(col,.35)}"><header><b>${E(p.name)}</b><span>${cnt[p.id]||0} tâches</span></header>
  ${kids(p.id).map(d=>`<div class="apdom"><h4>${E(d.name)}<span>${cnt[d.id]||0}</span></h4><div class="apcats">${kids(d.id).map(c=>{const v=cnt[c.id]||0;return `<span class="apcat${v?'':' z'}"><i style="width:${Math.round(v/max*100)}%"></i><em>${E(c.name)}</em>${v?`<b>${v}</b>`:''}</span>`}).join('')}</div></div>`).join('')}</section>`}).join('')}</div>`;
}
// C · Arbre vivant : un tronc, quatre branches (piliers), des rameaux (domaines), des feuilles (catégories) qui grossissent avec l'activité
function pisteC(){
 const cnt=counts(),ps=pillars(),units=ps.reduce((n,p)=>n+kids(p.id).length,0)+(ps.length-1)*.7,W=1380,cw=W/units;
 let g=`<path d="M-640,430Q0,414 640,430" stroke="#c9bfae" stroke-width="2" fill="none"/><path d="M-30,430C-20,360 -15,290 -11,235L11,235C15,290 20,360 30,430Z" fill="#8a6f55"/>`,x=-W/2,lab='';
 ps.forEach(p=>{const col=p.color,ds=kids(p.id),x0=x,px=x0+cw*ds.length/2,py=120;
  g+=`<path d="M0,240C0,170 ${px*.6},${py+60} ${px},${py}" stroke="#8a6f55" stroke-width="12" stroke-linecap="round" fill="none"/>`;
  const mx=Math.max(...ds.map(d=>kids(d.id).length)),top=-10-34-mx*36;
  ds.forEach((d,j)=>{const dx=x0+cw*(j+.5),dy=-10,cs=kids(d.id);
   g+=`<path d="M${px},${py}C${px},${py-60} ${dx},${dy+60} ${dx},${dy}L${dx},${top+14}" stroke="${col}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`;
   cs.forEach((c,k)=>{const side=k%2?-1:1,ly=dy-34-k*36,v=cnt[c.id]||0,s=8+Math.min(7,Math.sqrt(v)*2.6),lx=dx+side*(s+3);
    g+=`<ellipse cx="${lx}" cy="${ly}" rx="${s}" ry="${s*.55}" transform="rotate(${side*-28} ${lx} ${ly})" fill="${col}" opacity="${v?.95:.3}"/>`;
    const tx=lx+side*(s+5),nb=v?` <tspan fill="${col}" font-weight="600">${v}</tspan>`:'',li=c.name.lastIndexOf(' '),ln=c.name.length>12&&li>0?[c.name.slice(0,li),c.name.slice(li+1)]:null;
    lab+=`<text x="${tx}" y="${ly+4}" text-anchor="${side>0?'start':'end'}" font-size="12.5" fill="${v?'#2b2b2b':'#8a8a85'}" ${FONT}>${ln?`<tspan x="${tx}" dy="-7">${E(ln[0])}</tspan><tspan x="${tx}" dy="14">${E(ln[1])}${nb}</tspan>`:E(c.name)+nb}</text>`});
   lab+=`<text x="${dx}" y="${top-2}" text-anchor="middle" font-size="13" font-weight="700" fill="${col}" ${FONT}>${E(d.name)}</text>`});
  lab+=`<text x="${px}" y="${py+34}" text-anchor="middle" font-size="16" font-weight="700" fill="${col}" stroke="#fff" stroke-width="5" paint-order="stroke" ${FONT}>${E(p.name)}</text>`;
  x+=cw*(ds.length+.7)});
 return `<svg class="apsvg" viewBox="-790 -310 1580 760">${g}${lab}</svg>`;
}
const PISTES={A:['Étoile éclatée','Quatre étoiles séparées, sans centre noir. Pilier = rond plein, domaine = pastille estompée, catégorie = point (plus gros si actif). Texte toujours à l’horizontale.',pisteA],
 B:['Jardin','Une carte par pilier, pas de diagramme. Domaine = bandeau estompé, catégorie = pastille avec une barre d’activité. Le plus lisible au téléphone.',pisteB],
 C:['Arbre vivant','Un vrai arbre : tronc, branches (piliers), rameaux (domaines), feuilles (catégories) qui grossissent avec l’activité. Prépare l’Arbre de compétences (v4).',pisteC]};
window.arbrePistes=function(k){
 let ov=document.getElementById('apov');if(!ov){ov=document.createElement('div');ov.id='apov';document.body.appendChild(ov)}
 const [t,d,f]=PISTES[k];
 ov.innerHTML=`<div class="aphead"><div class="apseg">${Object.keys(PISTES).map(x=>`<button class="${x===k?'on':''}" data-ap="${x}">${x} · ${PISTES[x][0]}</button>`).join('')}</div><button class="apx" data-ap="x" aria-label="Fermer">×</button></div><p class="apdesc"><b>${k} · ${t}</b> : ${E(d)}</p><div class="apbody">${f()}</div>`;
 ov.onclick=e=>{const b=e.target.closest('[data-ap]');if(!b)return;if(b.dataset.ap==='x')ov.remove();else arbrePistes(b.dataset.ap)};
};
const st=document.createElement('style');st.textContent=`
#apov{position:fixed;inset:0;z-index:900;background:var(--bg,#f4f2ee);display:flex;flex-direction:column;padding:14px 18px;overflow:auto}
#apov .aphead{display:flex;gap:10px;align-items:center}
#apov .apseg{display:flex;flex-wrap:wrap;gap:4px;flex:1}
#apov .apseg button{border:1px solid var(--line,#ddd);background:var(--panel,#fff);border-radius:10px;padding:8px 12px;font:inherit;font-size:13.5px;cursor:pointer}
#apov .apseg button.on{background:var(--ink,#1c1c1b);color:#fff;border-color:transparent}
#apov .apx{border:0;background:transparent;font-size:26px;cursor:pointer;width:40px;height:40px}
#apov .apdesc{margin:10px 2px;font-size:13.5px;color:var(--mute,#666);max-width:760px}
#apov .apbody{flex:1;min-height:0;display:flex;align-items:flex-start;justify-content:center;background:var(--panel,#fff);border-radius:14px;padding:12px}
#apov .apsvg{width:100%;height:100%;max-height:calc(100vh - 140px)}
#apov .apgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;width:100%}
@media (max-width:1100px){#apov .apgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){#apov .apgrid{grid-template-columns:1fr}#apov{padding:10px}#apov .apbody{padding:8px}}
#apov .apcard{border-radius:14px;background:var(--ps);padding:0 0 10px;overflow:hidden}
#apov .apcard header{display:flex;justify-content:space-between;align-items:baseline;background:var(--pc);color:#fff;padding:10px 14px}
#apov .apcard header b{font-size:17px}#apov .apcard header span{font-size:12.5px;opacity:.85}
#apov .apdom{padding:8px 12px 2px}
#apov .apdom h4{margin:4px 0 6px;font-size:13px;color:var(--pc);display:flex;justify-content:space-between;text-transform:uppercase;letter-spacing:.04em}
#apov .apdom h4 span{font-weight:500;opacity:.8}
#apov .apcats{display:flex;flex-wrap:wrap;gap:5px}
#apov .apcat{position:relative;display:inline-flex;gap:6px;align-items:center;background:#fff;border:1px solid var(--pl);border-radius:999px;padding:4px 10px;font-size:12.5px;overflow:hidden}
#apov .apcat i{position:absolute;left:0;bottom:0;height:3px;background:var(--pc)}
#apov .apcat em{font-style:normal}#apov .apcat b{color:var(--pc);font-size:11.5px}
#apov .apcat.z{opacity:.6}`;
document.head.appendChild(st);
})();
