// Démo Diem : données fictives, rien n'est envoyé nulle part (pas de Google, pas de synchro)
// 8/12 : exemples inspirés de l'usage réel (régie à la Villette, JDR, piano, natation, callisthénie, France Travail, mails du matin),
// et la démo s'ouvre sur une journée déjà entamée : rituel du matin fait, plus de fenêtre qui s'ouvre toute seule.
(function(){
 const KEY='diem.v1',VER='demo-71';
 try{if(localStorage.getItem('diem.demo')===VER)return}catch(e){return}
 const d=new Date(),ymd=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
 const day=n=>ymd(new Date(d.getTime()+n*864e5)),ago=n=>Date.now()-n*864e5;
 const t0=ymd(d),y=day(-1),id=()=>Math.random().toString(36).slice(2,10);
 const mk=(title,channel,est,o={})=>Object.assign({id:id(),title,notes:'',channel,est,actual:0,day:t0,done:false,doneAt:null,subtasks:[],order:0,objId:null,recurId:null,src:null,block:null,prio:'',due:null,proj:null},o);
 const h=n=>Date.now()-n*3600e3;
 const tasks=[
  // déjà fait ce matin : la journée est entamée
  mk('Routine du matin','c-routines',30,{id:'gr-rc0-'+t0,recurId:'rc0',done:true,doneAt:h(4),actual:1800,sess:[[h(4.5),h(4)]],subtasks:[{id:'rm1',t:'Méditation',d:true,est:10},{id:'rm2',t:'Journal',d:true,est:10},{id:'rm3',t:'Duolingo',d:true,est:10}]}),
  mk('Lire mes mails','c-organisation',15,{done:true,doneAt:h(3.5),actual:1320,sess:[[h(3.5)-1320e3,h(3.5)]]}),
  mk('Callisthénie : tractions et gainage','c-callisthenie',30,{done:true,doneAt:h(2),actual:2700,sess:[[h(2.75),h(2)]]}),
  // reste à faire aujourd'hui
  mk('Envoyer le plan de feu à l’équipe','c-villette',15,{day:y,roll:3,proj:'pj-spec',po:0}),
  mk('Relire le devis lumière pour le spectacle','c-villette',10,{prio:'high',due:day(1),proj:'pj-spec',po:1}),
  mk('Préparer le sac de régie','c-villette',20,{actual:1500,sess:[[h(1.2),h(1.2)+900e3,'dv1'],[h(1.2)+900e3,h(1.2)+1500e3,'dv2']],subSec:{dv1:900,dv2:600},subtasks:[{id:'dv1',t:'Câbles et adaptateurs',d:true},{id:'dv2',t:'Casque et micros',d:false}]}),
  // 7/12 : doublon d'habitude venu d'un « autre appareil » : Diem n'en garde qu'une
  mk('5 min de piano','c-piano',5,{habitId:'h1'}),mk('5 min de piano','c-piano',5,{habitId:'h1'}),
  mk('Natation 1 km','c-natation',45),
  mk('Préparer la séance de JDR de samedi','c-jdr',60,{prio:'low'}),
  mk('Tonte barbe','c-routines',10),
  mk('Batch cooking de la semaine','c-cuisine',60),
  mk('Passer l’aspirateur',null,20),
  mk('Appeler la mutuelle pour comprendre pourquoi le remboursement de la séance de kiné du mois dernier n’est toujours pas arrivé','c-admin',0),
  // plus tard
  mk('Mettre à jour le synoptique vidéo','c-villette',45,{day:null,proj:'pj-spec',po:2}),
  mk('Trier les papiers de la banque','c-budget',30,{day:null,due:day(3)}),
  mk('Monter le LEGO du Faucon','c-lego',90,{day:null}),
  mk('Préparer un deck pour le draft Magic','c-magic',40,{day:null}),
  mk('Monter un set VJ sur Resolume','c-vj',60,{day:null,proj:'pj-vj',po:0}),
  mk('Trier les boucles vidéo','c-vj',45,{day:null,proj:'pj-vj',po:1}),
  mk('Renvoyer le formulaire de la CAF','c-admin',15,{day:null,due:y}),
  // du temps déjà suivi (statistiques par projet)
  mk('Réglages lumière acte 1','c-villette',90,{day:day(-4),done:true,doneAt:ago(4),actual:6300,proj:'pj-spec',po:3}),
  mk('Fiche technique du spectacle','c-villette',60,{day:day(-6),done:true,doneAt:ago(6),actual:4200,proj:'pj-spec',po:4}),
  mk('Choisir les visuels du set','c-vj',40,{day:day(-2),done:true,doneAt:ago(2),actual:2700,proj:'pj-vj',po:2}),
  mk('Natation 1 km','c-natation',45,{day:day(-3),done:true,doneAt:ago(3),actual:2900,habitId:'h3'}),
  mk('Routine du matin','c-routines',30,{id:'gr-rc0-'+y,recurId:'rc0',day:y,done:true,doneAt:ago(1),actual:2100,subtasks:[{id:'ry1',t:'Méditation',d:true,est:10},{id:'ry2',t:'Journal',d:true,est:10},{id:'ry3',t:'Duolingo',d:true,est:10}]}),
  mk('Lire mes mails','c-organisation',15,{day:y,done:true,doneAt:ago(1),actual:1020}),
  // 8/12 : après-demain, rendez-vous à la banque à 10 h : la grosse tâche passe après, les petites remplissent le temps libre avant
  mk('Monter l’étagère du salon','c-bricolage',75,{day:day(2),proj:'pj-salon',po:0}),
  mk('Appeler l’assurance','c-admin',20,{day:day(2)}),
  mk('Ranger le bureau','d-foyer',30,{day:day(2)}),
  mk('Prendre les mesures du salon','c-deco',10,{day:null,proj:'pj-salon',po:1}),
  // 8/12 : tâches déjà planifiées plus loin : visibles dans Plus tard, à part (tri « Quand »)
  mk('Rendre le matériel de régie','c-villette',20,{day:day(9),proj:'pj-spec',po:5}),
  mk('Rendez-vous chez le dentiste','c-soins',60,{day:day(20),prio:'high'}),
  mk('Accrocher les cadres','c-deco',30,{day:day(45),proj:'pj-salon',po:2}),
  // 3.9.13 : arrivées de Claude (déposées par la compétence « diem » depuis une conversation) : contour étincelle, à garder ou retirer
  mk('Réserver la salle de répétition','c-villette',15,{cx:1,from:'claude',cxf:'Architecte'}),
  mk('Commander les gélatines bleues','c-villette',10,{day:day(1),cx:1,from:'claude',cxf:'Finances',cxw:['catégorie « Décors » inconnue','projet « Tournée » introuvable'],subtasks:[{id:'cg1',t:'Vérifier les références',d:false},{id:'cg2',t:'Passer commande',d:false}]}),
  mk('Lister les invités','c-organisation',20,{day:null,proj:'pj-anniv',po:0,cx:1,from:'claude',cxf:'Conversation'}),
  mk('Réserver le restaurant','c-organisation',15,{day:day(3),proj:'pj-anniv',po:1,cx:1,from:'claude',cxf:'Conversation'}),
 ];
 tasks.forEach((t,i)=>t.order=i+1);
 // habitudes, avec un historique sur 2 mois
 const back=n=>day(-n),lg=p=>{const o={};for(let i=1;i<62;i++)if(p(i))o[back(i)]=1;return o};
 const habits=[
  {id:'h1',name:'5 min de piano',kind:'build',freq:'daily',channel:'c-piano',icon:'piano',est:5,toDay:true,log:lg(i=>i%5!==0&&i<40),created:ago(62),order:1},
  {id:'h2',name:'Callisthénie',kind:'build',freq:'week',n:3,channel:'c-callisthenie',icon:'spark',log:lg(i=>i%2===0),created:ago(62),order:2},
  {id:'h3',name:'Natation',kind:'build',freq:'week',n:2,channel:'c-natation',icon:'swim',est:45,log:lg(i=>i%4===1),created:ago(62),order:3},
  {id:'h4',name:'Lecture',kind:'build',freq:'days',days:[1,3,5],channel:'c-lecture',icon:'book',log:lg(i=>i%3===0),created:ago(62),order:4},
  {id:'h5',name:'Pas d’écran après 23 h',kind:'quit',freq:'daily',icon:'nophone',log:lg(i=>i%3!==0),created:ago(62),order:5}];
 const recurring=[
  {id:'rc0',title:'Routine du matin',rule:'daily',from:day(-30),skip:[],est:35,subs:['Méditation','Journal','Duolingo'],pos:'top',kind:'pack',channel:'c-routines'},
  {id:'rc1',title:'Ménage du week-end',rule:'weekly',dow:(d.getDay()+2)%7,from:t0,skip:[],est:40,subs:['Aspirateur','Salle de bain','Arroser les plantes'],pos:'bottom',kind:'pack',channel:'c-menage'},
  {id:'rc2',title:'Faire le point budget',rule:'weekly',dow:(d.getDay()+1)%7,from:t0,skip:[],est:20,pos:'top',kind:'task',channel:'c-budget'},
  {id:'rc3',title:'Actualiser France Travail',rule:'monthly',dom:28,from:t0,skip:[],est:10,kind:'task',channel:'c-admin'},
  {id:'rc4',title:'Changer les draps',rule:'after',n:7,last:day(-3),from:t0,skip:[],est:15,kind:'task',channel:'c-menage'},
  {id:'rc5',title:'Étirements du soir',rule:'daily',from:day(1),skip:[],est:10,kind:'task',channel:'c-callisthenie',cx:1}];
 const projects=[
  {id:'pj-spec',name:'Spectacle Villette',end:day(3),done:false,channel:'c-villette'},
  {id:'pj-vj',name:'Set VJ',end:day(20),done:false,channel:'c-vj'},
  {id:'pj-salon',name:'Aménager le salon',end:day(40),done:false,channel:'c-deco'},
  {id:'pj-anniv',name:'Anniversaire de Léa',end:day(12),done:false,channel:'c-organisation',cx:1,cxf:'Conversation'}];
 const chat=[{role:'assistant',text:'Arrivé depuis Claude (plan d’attaque de la répétition et de l’anniversaire) :\n• Tâche : Réserver la salle de répétition (15 min)\n• Tâche : Commander les gélatines bleues (10 min)\n• Projet : Anniversaire de Léa · 2 tâches\n• Routine : Étirements du soir (chaque jour)\nDéjà dans ta journée, avec un contour étincelle : garde ou retire chaque élément en haut de ce volet.',at:Date.now()-20*60e3,from:'claude'}];
 const days={[t0]:{planned:true,intent:'Boucler le plan de feu avant la régie'},[y]:{planned:true,shutdown:true}};
 localStorage.setItem(KEY,JSON.stringify({seeded:true,habits,tasks,days,settings:{dayStart:7,dayEnd:21,workStart:9,workEnd:18,aiKey:'',aiAuto:false},channels:[],projects,recurring,chat,unavail:[{id:'ua1',label:'Cours de piano',days:['1','3'],s:'12:00',e:'13:00'}]}));
 // journée entamée : le rituel du matin est déjà fait, il ne s'ouvre pas tout seul
 localStorage.setItem('diem.sync.hide',t0);localStorage.setItem('diem.ritauto',t0);localStorage.removeItem('diem.rit');
 localStorage.setItem('diem.demo',VER);
})();
