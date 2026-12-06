// Démo design uniquement : trois directions pour l'identité du Génie (marque, bouton, voix). Ouvert par show('genie').
(function(){
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=(inner,s)=>`<svg viewBox="0 0 64 64" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const MARKS={
 A:s=>`<span class="gp-mark" style="width:${s}px;height:${s}px;display:inline-block">${LAMP_SVG.replace('class="logo glogo"',`class="logo glogo" style="width:${s}px;height:${s}px"`)}</span>`,
 B:s=>svg('<path d="M32 6c2 14 8 20 22 26-14 6-20 12-22 26-2-14-8-20-22-26 14-6 20-12 22-26z" fill="currentColor" stroke="none"/><path d="M50 8v8M46 12h8" />',s),
 C:s=>svg('<path d="M32 58c-10 0-16-7-16-15 0-12 12-16 12-30 8 6 20 14 20 30 0 8-6 15-16 15z"/><path d="M32 52c-4 0-7-3-7-7 0-5 5-7 7-12 3 5 7 7 7 12 0 4-3 7-7 7z" fill="currentColor" stroke="none" opacity=".5"/>',s)
};
const P={
 A:['Lampe d’or','On garde la lampe actuelle, mais on la cadre : un seul dessin, une seule teinte dorée partout (bouton, étiquette, réflexion). Voix : « tu », phrases courtes, un brin de chaleur.','Je te propose de mettre « Appeler la mutuelle » demain matin, quand tu as le plus d’énergie.'],
 B:['Étincelle','La lampe disparaît au profit d’une étincelle à quatre branches, très sobre, qui se lit à 16 px. Moderne, proche des assistants actuels. Voix : neutre et brève.','Suggestion : déplacer « Appeler la mutuelle » à demain, 9 h.'],
 C:['Flamme','Juste la flamme (plus de lampe, plus de fumée) : un signe calme, qui évoque la veilleuse. Voix : douce, rassurante, sans ordre.','Si ça te va, « Appeler la mutuelle » pourrait attendre demain matin.']
};
function card(k){const [t,d,v]=P[k];return `<div class="gpc"><h3>${k} · ${t}</h3><p>${E(d)}</p>
 <div class="gprow">${MARKS[k](16)}${MARKS[k](24)}${MARKS[k](48)}</div>
 <div class="gprow"><button class="genie gpb">${MARKS[k](18)}<span>Organiser</span></button><b class="gtag gpt">${MARKS[k](18)}Génie</b></div>
 <div class="gpbub">${MARKS[k](22)}<span>${E(v)}</span></div></div>`}
window.geniePistes=function(){
 let ov=document.getElementById('gpov');if(!ov){ov=document.createElement('div');ov.id='gpov';document.body.appendChild(ov)}
 ov.innerHTML=`<div class="gphead"><b>Identité du Génie · trois directions</b><button data-gp="x" aria-label="Fermer">×</button></div><div class="gpgrid">${['A','B','C'].map(card).join('')}</div>`;
 ov.onclick=e=>{if(e.target.closest('[data-gp="x"]'))ov.remove()};
};
const st=document.createElement('style');st.textContent=`
#gpov{position:fixed;inset:0;z-index:900;background:var(--bg,#f4f2ee);padding:14px 18px;overflow:auto}
#gpov .gphead{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
#gpov .gphead button{width:36px;height:36px;font-size:22px;border-radius:10px}
#gpov .gpgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
#gpov .gpc{background:var(--panel,#fff);border-radius:16px;padding:16px;box-shadow:var(--e1);display:flex;flex-direction:column;gap:12px;color:var(--acc)}
#gpov .gpc h3{margin:0;font-size:18px;color:var(--ink)}#gpov .gpc p{margin:0;font-size:14px;color:var(--mute)}
#gpov .gprow{display:flex;align-items:center;gap:16px}
#gpov .gpbub{display:flex;gap:10px;align-items:flex-start;background:color-mix(in srgb,var(--acc) 8%,var(--panel,#fff));border-radius:14px;padding:12px;color:var(--ink);font-size:14.5px}
#gpov .gpbub svg{flex:none;color:var(--acc)}
`;
document.head.appendChild(st);
})();
