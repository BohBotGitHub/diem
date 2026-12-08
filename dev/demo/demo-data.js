// Démo Diem : données fictives, rien n'est envoyé nulle part (pas de Google, pas de synchro)
(function(){
 const KEY='diem.v1',VER='demo-44';
 try{if(localStorage.getItem('diem.demo')===VER)return}catch(e){return}
 const d=new Date(),ymd=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
 const t0=ymd(d),y=ymd(new Date(d.getTime()-864e5)),id=()=>Math.random().toString(36).slice(2,10);
 const mk=(title,channel,est,o={})=>Object.assign({id:id(),title,notes:'',channel,est,actual:0,day:t0,done:false,doneAt:null,subtasks:[],order:0,objId:null,recurId:null,src:null,block:null,prio:'',due:null,proj:null},o);
 const tasks=[
  mk('Appeler la mutuelle pour comprendre pourquoi le remboursement de la séance de kiné du mois dernier n’est toujours pas arrivé','c-admin',0),
  mk('Préparer la valise','d-foyer',20,{subtasks:[{id:'dv1',t:'Plier les vêtements',d:false}]}),
  // 7/12 : doublon d'habitude venu d'un « autre appareil » : Diem n'en garde qu'une
  mk('5 min de piano','c-piano',5,{habitId:'h1'}),mk('5 min de piano','c-piano',5,{habitId:'h1'}),
  mk('Relire le devis lumière pour le spectacle','c-villette',10,{prio:'high',due:ymd(new Date(d.getTime()+864e5))}),
  mk('Natation 1 km','c-natation',45),
  mk('Mesures du salon pour l’étagère','d-foyer',10),
  mk('Préparer la séance de JDR de samedi','c-jdr',60,{prio:'low'}),
  mk('Tonte barbe','c-routines',10),
  mk('Passer l’aspirateur',null,20),
  mk('Méditation du matin','c-meditation',10,{done:true,doneAt:Date.now()-3*3600e3,actual:600}),
  mk('Duolingo','c-langues',10,{done:true,doneAt:Date.now()-2*3600e3,actual:540}),
  mk('Envoyer le plan de feu à l’équipe','c-villette',15,{day:y,roll:3}),
  mk('Trier les papiers de la banque','c-budget',30,{day:null,due:ymd(new Date(d.getTime()+3*864e5))}),
  mk('Monter le meuble de l’entrée','c-bricolage',60,{day:null}),
  mk('Faire les cartons de livres','d-foyer',45,{day:null,proj:'pr-dem',po:0}),
  mk('Résilier la box internet','c-admin',15,{day:null,proj:'pr-dem',po:1}),
  mk('Réserver le camion','c-admin',20,{day:null,proj:'pr-dem',po:2}),
  // v3.5 : du temps déjà suivi (statistiques par projet) et une échéance dépassée laissée dans Plus tard
  mk('Trier les vêtements','d-foyer',40,{day:ymd(new Date(d.getTime()-2*864e5)),done:true,doneAt:Date.now()-2*864e5,actual:2700,proj:'pr-dem',po:3}),
  mk('Comparer les assurances habitation','c-admin',30,{day:ymd(new Date(d.getTime()-12*864e5)),done:true,doneAt:Date.now()-12*864e5,actual:3000,proj:'pr-dem',po:4}),
  mk('Réglages lumière acte 1','c-villette',90,{day:ymd(new Date(d.getTime()-4*864e5)),done:true,doneAt:Date.now()-4*864e5,actual:6300}),
  mk('Natation 1 km','c-natation',45,{day:ymd(new Date(d.getTime()-3*864e5)),done:true,doneAt:Date.now()-3*864e5,actual:2900}),
  mk('Renvoyer le formulaire de la CAF','c-admin',15,{day:null,due:y}),
  // 8/12 : après-demain, rendez-vous à la banque à 10 h : la grosse tâche passe après, les petites remplissent le temps libre avant
  mk('Monter l’étagère du salon','c-bricolage',75,{day:ymd(new Date(d.getTime()+2*864e5))}),
  mk('Appeler l’assurance','c-admin',20,{day:ymd(new Date(d.getTime()+2*864e5))}),
  mk('Ranger le bureau','d-foyer',30,{day:ymd(new Date(d.getTime()+2*864e5))}),
  // 8/12 : tâches déjà planifiées plus loin : visibles dans Plus tard, à part (tri « Quand »)
  mk('Rendre les clés de l’ancien appartement','c-admin',20,{day:ymd(new Date(d.getTime()+9*864e5)),proj:'pr-dem',po:5}),
  mk('Révision de la voiture','c-admin',60,{day:ymd(new Date(d.getTime()+20*864e5)),prio:'high'}),
  mk('Accrocher les cadres','c-bricolage',30,{day:ymd(new Date(d.getTime()+45*864e5))}),
 ];
 tasks.forEach((t,i)=>t.order=i+1);
 // habitudes fictives, avec un historique sur 2 mois
 const back=n=>ymd(new Date(d.getTime()-n*864e5)),lg=(p)=>{const o={};for(let i=1;i<62;i++)if(p(i))o[back(i)]=1;return o};
 const habits=[
  {id:'h1',name:'5 min de piano',kind:'build',freq:'daily',channel:'c-piano',icon:'piano',est:5,toDay:true,log:lg(i=>i%5!==0&&i<40),created:d.getTime()-62*864e5,order:1},
  {id:'h2',name:'Lecture',kind:'build',freq:'days',days:[1,3,5],channel:null,icon:'book',log:lg(i=>i%2===0),created:d.getTime()-62*864e5,order:2},
  {id:'h3',name:'Natation',kind:'build',freq:'week',n:2,channel:'c-natation',icon:'swim',log:lg(i=>i%4===1),created:d.getTime()-62*864e5,order:3},
  {id:'h4',name:'Pas d’écran après 23 h',kind:'quit',freq:'daily',icon:'nophone',log:lg(i=>i%3!==0),created:d.getTime()-62*864e5,order:4}];
 localStorage.setItem(KEY,JSON.stringify({seeded:true,habits,tasks,settings:{dayStart:7,dayEnd:21,workStart:9,workEnd:18,aiKey:'',aiAuto:false},channels:[],projects:[{id:'pr-dem',name:'Déménagement',end:null,done:false,channel:'d-foyer'}],recurring:[{id:'rc1',title:'Arroser les plantes',rule:'weekly',dow:(d.getDay()+2)%7,from:t0,skip:[],est:10,subs:['Balcon','Salon'],pos:'bottom'},{id:'rc2',title:'Faire le point budget',rule:'weekly',dow:(d.getDay()+1)%7,from:t0,skip:[],est:20,pos:'top'},{id:'rc3',title:'Actualiser mon dossier en ligne',rule:'monthly',dom:28,from:t0,skip:[],est:10,kind:'task'},{id:'rc4',title:'Changer les draps',rule:'after',n:7,last:ymd(new Date(d.getTime()-3*864e5)),from:t0,skip:[],est:15,kind:'task'}]}));
 localStorage.setItem('diem.sync.hide',t0);localStorage.removeItem('diem.ritauto');localStorage.removeItem('diem.rit');
 localStorage.setItem('diem.demo',VER);
})();
// démo : deux projets fictifs pour la revue de la semaine
(function(){try{const K=Object.keys(localStorage).find(k=>k==='diem.v1');if(!K)return;const s=JSON.parse(localStorage.getItem(K));if((s.projects||[]).some(p=>p.id==='pj-spec'))return;const d=new Date(),iso=x=>x.toISOString().slice(0,10),e1=new Date(d);e1.setDate(d.getDate()+3);const e2=new Date(d);e2.setDate(d.getDate()+40);s.projects=(s.projects||[]).concat([{id:'pj-spec',name:'Spectacle Villette',end:iso(e1)},{id:'pj-salon',name:'Salon',end:iso(e2)}]);(s.tasks||[]).forEach(t=>{if(/plan de feu|devis lumi/i.test(t.title))t.proj='pj-spec';if(/salon|étagère/i.test(t.title))t.proj='pj-salon'});localStorage.setItem(K,JSON.stringify(s))}catch(e){}})();
