// Diem — citations des rituels : textes authentiques, sources vérifiées.
// Traductions : publiques (XIXe s.) quand elles existent, sinon traduites par Diem depuis l'original (indiqué « trad. Diem »).
// Camus (protégé par le droit d'auteur) n'est pas cité.
// tags : matin, soir, charge (journée pleine), calme (énergie basse, trouble), retard (reports), reussi (journée faite), dur (journée difficile)
const QUOTES=[
 {t:'Il suffit que tu disposes bien du moment où tu es.',a:'Marc Aurèle',w:'Pensées, VI, 2 (trad. Barthélemy-Saint-Hilaire, 1876)',s:'stoïcien',tags:['matin','charge','calme']},
 {t:'Que l’obstacle même qui te gêne soit l’occasion pour toi de t’exercer à une autre vertu.',a:'Marc Aurèle',w:'Pensées, VI, 50 (trad. Barthélemy-Saint-Hilaire, 1876)',s:'stoïcien',tags:['soir','dur','retard']},
 {t:'Quand, par suite de circonstances inévitables, tu te sens profondément troublé, reviens à toi le plus vite que tu peux.',a:'Marc Aurèle',w:'Pensées, VI, 11 (trad. Barthélemy-Saint-Hilaire, 1876)',s:'stoïcien',tags:['calme','dur']},
 {t:'Regarde le dedans des choses.',a:'Marc Aurèle',w:'Pensées, VI, 3 (trad. Barthélemy-Saint-Hilaire, 1876)',s:'stoïcien',tags:['matin']},
 {t:'Nous n’avons point reçu une vie courte, c’est nous qui l’avons rendue telle.',a:'Sénèque',w:'De la brièveté de la vie, I, 4 (trad. Charpentier, 1860)',s:'stoïcien',tags:['matin','charge','retard']},
 {t:'Nous ne vivons que la moindre partie du temps de notre vie.',a:'Sénèque',w:'De la brièveté de la vie, II (trad. Charpentier, 1860)',s:'stoïcien',tags:['matin','retard']},
 {t:'Toi qui n’es pas maître de demain, tu remets la joie à plus tard ; la vie se perd à attendre.',a:'Épicure',w:'Sentences vaticanes, 14 (trad. Diem)',s:'épicurien',tags:['soir','reussi','retard']},
 {t:'Nous sommes nés une fois ; il n’est pas possible de naître deux fois.',a:'Épicure',w:'Sentences vaticanes, 14 (trad. Diem)',s:'épicurien',tags:['matin','reussi']},
 {t:'Celui qui a commencé a fait la moitié de la tâche.',a:'Horace',w:'Épîtres, I, 2, 40 (trad. Diem)',tags:['matin','charge']},
 {t:'Il y a deux péchés capitaux dont tous les autres dérivent : l’impatience et la nonchalance.',a:'Franz Kafka',w:'Aphorismes de Zürau, 3 (trad. Diem)',s:'absurde',tags:['retard','calme']},
 {t:'Je suis pessimiste par l’intelligence, mais optimiste par la volonté.',a:'Antonio Gramsci',w:'Lettre de prison, 19 décembre 1929 (trad. Diem)',s:'révolutionnaire',tags:['matin','dur','charge']},
 {t:'Je hais les indifférents. Je crois que vivre veut dire prendre parti.',a:'Antonio Gramsci',w:'« Indifferenti », La Città futura, 1917 (trad. Diem)',s:'révolutionnaire',tags:['matin']},
 {t:'Fais en sorte de rester un être humain.',a:'Rosa Luxemburg',w:'Lettre à Mathilde Wurm, 28 décembre 1916 (trad. Diem)',s:'révolutionnaire',tags:['soir','dur','calme']},
 {t:'Supprime l’opinion « on m’a fait du tort », tu as supprimé le tort.',a:'Marc Aurèle',w:'Pensées, IV, 7 (trad. Diem)',tags:['calme','dur']},
 {t:'Nulle part l’homme ne trouve de retraite plus paisible ni plus libre qu’en sa propre âme.',a:'Marc Aurèle',w:'Pensées, IV, 3 (trad. Diem)',tags:['calme','matin','soir']},
 {t:'Ce qui ne rend pas l’homme pire ne rend pas sa vie pire.',a:'Marc Aurèle',w:'Pensées, IV, 8 (trad. Diem)',tags:['dur','soir']},
 {t:'L’âme prend la couleur de ses pensées.',a:'Marc Aurèle',w:'Pensées, V, 16 (trad. Diem)',tags:['matin','calme']},
 {t:'Ce qui fait obstacle à l’action fait avancer l’action ; ce qui barre la route devient la route.',a:'Marc Aurèle',w:'Pensées, V, 20 (trad. Diem)',tags:['dur','retard']},
 {t:'Le meilleur moyen de se venger est de ne pas ressembler à celui qui t’a fait du tort.',a:'Marc Aurèle',w:'Pensées, VI, 6 (trad. Diem)',tags:['dur','soir']},
 {t:'Voici la perfection du caractère : passer chaque jour comme si c’était le dernier, sans agitation, sans torpeur, sans feinte.',a:'Marc Aurèle',w:'Pensées, VII, 69 (trad. Diem)',tags:['matin','charge']},
 {t:'Ne vis pas comme si tu devais vivre dix mille ans. Tant que tu vis, tant que tu le peux, deviens bon.',a:'Marc Aurèle',w:'Pensées, IV, 17 (trad. Diem)',tags:['matin','retard']},
 {t:'Ce ne sont pas les choses qui troublent les hommes, mais les jugements qu’ils portent sur les choses.',a:'Épictète',w:'Manuel, 5 (trad. Diem)',tags:['calme','dur']},
 {t:'Parmi les choses, les unes dépendent de nous, les autres n’en dépendent pas.',a:'Épictète',w:'Manuel, 1 (trad. Diem)',tags:['matin','charge','dur']},
 {t:'Ne demande pas que les événements arrivent comme tu le veux ; veuille-les comme ils arrivent, et tu couleras des jours heureux.',a:'Épictète',w:'Manuel, 8 (trad. Diem)',tags:['soir','calme','dur']},
 {t:'Ce n’est pas parce que les choses sont difficiles que nous n’osons pas ; c’est parce que nous n’osons pas qu’elles sont difficiles.',a:'Sénèque',w:'Lettres à Lucilius, 104, 26 (trad. Diem)',tags:['matin','charge']},
 {t:'Nous souffrons plus souvent en imagination que dans la réalité.',a:'Sénèque',w:'Lettres à Lucilius, 13, 4 (trad. Diem)',tags:['calme','charge','dur']},
 {t:'Il n’est pas pauvre, celui qui a peu, mais celui qui désire davantage.',a:'Sénèque',w:'Lettres à Lucilius, 2, 6 (trad. Diem)',tags:['soir','reussi']},
 {t:'Pendant qu’on remet à plus tard, la vie passe.',a:'Sénèque',w:'Lettres à Lucilius, 1, 2 (trad. Diem)',tags:['matin','retard']},
 {t:'Rien n’est à nous, Lucilius, sauf le temps.',a:'Sénèque',w:'Lettres à Lucilius, 1, 3 (trad. Diem)',tags:['matin','charge','retard']},
 {t:'Si l’on ne sait pas vers quel port l’on navigue, aucun vent n’est favorable.',a:'Sénèque',w:'Lettres à Lucilius, 71, 3 (trad. Diem)',tags:['matin','charge']},
 {t:'Rien n’est suffisant pour celui à qui le suffisant paraît peu.',a:'Épicure',w:'Sentences vaticanes, 68 (trad. Diem)',tags:['soir','reussi']},
 {t:'Que nul ne tarde à philosopher quand il est jeune, ni ne se lasse de philosopher quand il est vieux.',a:'Épicure',w:'Lettre à Ménécée, 122 (trad. Diem)',tags:['matin','retard']},
 {t:'Il faut nous réserver une arrière-boutique tout à nous, toute franche, en laquelle nous établissions notre vraie liberté et principale retraite et solitude.',a:'Montaigne',w:'Essais, I, 39',tags:['calme','soir','charge']},
 {t:'Quand je danse, je danse ; quand je dors, je dors.',a:'Montaigne',w:'Essais, III, 13',tags:['matin','calme']},
 {t:'Mon métier et mon art, c’est vivre.',a:'Montaigne',w:'Essais, II, 6',tags:['matin','reussi']},
 {t:'La plus grande chose du monde, c’est de savoir être à soi.',a:'Montaigne',w:'Essais, I, 39',tags:['calme','soir']},
 {t:'Que sais-je ?',a:'Montaigne',w:'Essais, II, 12',tags:['calme']},
 {t:'Tout le malheur des hommes vient d’une seule chose, qui est de ne savoir pas demeurer en repos dans une chambre.',a:'Blaise Pascal',w:'Pensées (Brunschvicg 139)',tags:['charge','calme']},
 {t:'Nous ne nous tenons jamais au temps présent.',a:'Blaise Pascal',w:'Pensées (Brunschvicg 172)',tags:['matin','retard']},
 {t:'Le cœur a ses raisons que la raison ne connaît point.',a:'Blaise Pascal',w:'Pensées (Brunschvicg 277)',tags:['soir','calme']},
 {t:'Patience et longueur de temps font plus que force ni que rage.',a:'Jean de La Fontaine',w:'Fables, II, 11 « Le Lion et le Rat »',tags:['dur','retard']},
 {t:'Rien ne sert de courir ; il faut partir à point.',a:'Jean de La Fontaine',w:'Fables, VI, 10 « Le Lièvre et la Tortue »',tags:['matin','charge','retard']},
 {t:'Aide-toi, le ciel t’aidera.',a:'Jean de La Fontaine',w:'Fables, VI, 18 « Le Chartier embourbé »',tags:['matin','dur']},
 {t:'Hâtez-vous lentement, et sans perdre courage, vingt fois sur le métier remettez votre ouvrage.',a:'Nicolas Boileau',w:'L’Art poétique, chant I',tags:['matin','charge','retard']},
 {t:'Les grandes pensées viennent du cœur.',a:'Vauvenargues',w:'Réflexions et maximes, 127',tags:['matin','soir']},
 {t:'Notre vie se dissipe en détails.',a:'Henry David Thoreau',w:'Walden, « Où j’ai vécu » (trad. Diem)',tags:['charge','matin']},
 {t:'Le seul véritable voyage, le seul bain de Jouvence, ce ne serait pas d’aller vers de nouveaux paysages, mais d’avoir d’autres yeux.',a:'Marcel Proust',w:'La Prisonnière (1923)',tags:['matin','calme']},
 {t:'Reste donc ! Tu es si beau !',a:'Goethe',w:'Faust I, v. 1700 (trad. Diem)',tags:['soir','reussi']},
 {t:'Soyez patient envers tout ce qui n’est pas résolu dans votre cœur, et tâchez d’aimer les questions elles-mêmes.',a:'Rainer Maria Rilke',w:'Lettres à un jeune poète, 4e lettre, 16 juillet 1903 (trad. Diem)',tags:['calme','retard','dur']},
 {t:'La vie ne peut être comprise qu’en regardant en arrière, mais elle doit être vécue en regardant en avant.',a:'Søren Kierkegaard',w:'Journal, 1843 (trad. Diem)',tags:['soir','retard']},
 {t:'Celui qui a un pourquoi pour vivre supporte presque n’importe quel comment.',a:'Friedrich Nietzsche',w:'Crépuscule des idoles, Maximes et traits, 12 (trad. Diem)',tags:['dur','charge']},
 {t:'Il faut porter en soi un chaos pour pouvoir mettre au monde une étoile dansante.',a:'Friedrich Nietzsche',w:'Ainsi parlait Zarathoustra, Prologue, 5 (trad. Diem)',tags:['dur','calme']},
 {t:'Le sage ne pense à rien moins qu’à la mort, et sa sagesse est une méditation non de la mort mais de la vie.',a:'Spinoza',w:'Éthique, IV, proposition 67 (trad. Diem)',tags:['matin','reussi']},
 {t:'Le matin, c’est quand je suis éveillé et qu’il y a une aube en moi.',a:'Henry David Thoreau',w:'Walden, « Où j’ai vécu » (trad. Diem)',tags:['matin']},
 {t:'Je suis allé dans les bois parce que je voulais vivre délibérément, n’affronter que les faits essentiels de la vie.',a:'Henry David Thoreau',w:'Walden, « Où j’ai vécu » (trad. Diem)',tags:['matin','charge']},
 {t:'Simplifiez, simplifiez.',a:'Henry David Thoreau',w:'Walden, « Où j’ai vécu » (trad. Diem)',tags:['matin','charge']},
 {t:'Il ne suffit pas d’être occupé : les fourmis le sont. La question est : à quoi sommes-nous occupés ?',a:'Henry David Thoreau',w:'Lettre à Harrison Blake, 16 novembre 1857 (trad. Diem)',tags:['charge','soir']},
 {t:'Le prix d’une chose est la quantité de vie qu’on en échange, tout de suite ou à la longue.',a:'Henry David Thoreau',w:'Walden, « Économie » (trad. Diem)',tags:['charge','retard']},
 {t:'Comme si l’on pouvait tuer le temps sans blesser l’éternité.',a:'Henry David Thoreau',w:'Walden, « Économie » (trad. Diem)',tags:['retard']},
 {t:'Si l’on avance avec confiance dans la direction de ses rêves, en s’efforçant de vivre la vie qu’on a imaginée, on rencontrera un succès inattendu aux heures ordinaires.',a:'Henry David Thoreau',w:'Walden, « Conclusion » (trad. Diem)',tags:['matin']},
 {t:'Termine chaque jour et sois quitte avec lui. Quelques bévues et absurdités s’y sont sans doute glissées : oublie-les aussi vite que tu peux. Demain est un jour nouveau.',a:'Ralph Waldo Emerson',w:'Lettre à sa fille Ellen, 8 avril 1854 (trad. Diem)',tags:['soir','dur']},
 {t:'Rien de grand ne s’est jamais accompli sans enthousiasme.',a:'Ralph Waldo Emerson',w:'« Circles », Essais, 1841 (trad. Diem)',tags:['matin']},
 {t:'Mon expérience est ce que j’accepte de remarquer.',a:'William James',w:'Principles of Psychology, 1890, chap. XI (trad. Diem)',tags:['matin','calme']},
 {t:'Aimes-tu la vie ? Alors ne gaspille pas le temps, car c’est l’étoffe dont la vie est faite.',a:'Benjamin Franklin',w:'La Science du bonhomme Richard (The Way to Wealth), 1758, citant « Poor Richard » (trad. Diem)',tags:['charge','retard']},
 {t:'Un voyage de mille lieues commence sous les pieds.',a:'Lao-tseu',w:'Tao-tö-king, 64 (trad. Diem)',tags:['matin','charge','retard']},
 {t:'Qui connaît les autres est avisé ; qui se connaît lui-même est éclairé.',a:'Lao-tseu',w:'Tao-tö-king, 33 (trad. Diem)',tags:['matin','calme']},
 {t:'Qui sait se contenter est riche.',a:'Lao-tseu',w:'Tao-tö-king, 33 (trad. Diem)',tags:['soir','reussi']},
 {t:'Rien au monde n’est plus mou ni plus faible que l’eau, et rien ne la surpasse pour venir à bout du dur et du fort.',a:'Lao-tseu',w:'Tao-tö-king, 78 (trad. Diem)',tags:['dur','calme']},
 {t:'Qui se dresse sur la pointe des pieds ne tient pas debout ; qui enjambe trop ne peut marcher.',a:'Lao-tseu',w:'Tao-tö-king, 24 (trad. Diem)',tags:['charge','calme','retard']},
 {t:'Entreprends le difficile quand il est encore facile ; accomplis le grand quand il est encore petit.',a:'Lao-tseu',w:'Tao-tö-king, 63 (trad. Diem)',tags:['matin','charge','retard']},
 {t:'Savoir s’arrêter, c’est éviter le danger.',a:'Lao-tseu',w:'Tao-tö-king, 32 (trad. Diem)',tags:['charge','soir']},
 {t:'Notre vie a des limites, mais le savoir n’en a pas. Courir après l’illimité avec ce qui est limité, c’est se mettre en danger.',a:'Zhuangzi',w:'Chapitre 3 (trad. Diem)',tags:['charge','calme']},
 {t:'Apprendre sans réfléchir est vain ; réfléchir sans apprendre est dangereux.',a:'Confucius',w:'Entretiens, II, 15 (trad. Diem)',tags:['matin']},
 {t:'Qui ne songe pas au lointain aura des soucis proches.',a:'Confucius',w:'Entretiens, XV, 12 (trad. Diem)',tags:['matin','charge']},
 {t:'Quand tu sais une chose, tiens que tu la sais ; quand tu ne la sais pas, avoue que tu l’ignores : c’est là savoir.',a:'Confucius',w:'Entretiens, II, 17 (trad. Diem)',tags:['soir']},
 {t:'L’homme de bien est paisible et à l’aise ; le petit homme est toujours soucieux.',a:'Confucius',w:'Entretiens, VII, 36 (trad. Diem)',tags:['calme']},
 {t:'Ce que nous sommes est le résultat de ce que nous avons pensé.',a:'Dhammapada',w:'Verset 1, ancien texte bouddhique (trad. Diem)',tags:['matin','calme']},
 {t:'Mieux vaut un seul jour vécu en voyant naître et disparaître les choses que cent ans passés sans les voir.',a:'Dhammapada',w:'Verset 113, ancien texte bouddhique (trad. Diem)',tags:['matin','reussi']},
 {t:'Comme un roc massif n’est pas ébranlé par le vent, le sage n’est pas ébranlé par le blâme ni par la louange.',a:'Dhammapada',w:'Verset 81, ancien texte bouddhique (trad. Diem)',tags:['dur','calme']},
 {t:'Goutte à goutte l’eau emplit la jarre ; ainsi le sage s’emplit de bien, peu à peu.',a:'Dhammapada',w:'Verset 122, ancien texte bouddhique (trad. Diem)',tags:['retard','reussi']},
 {t:'Ne cours pas après le passé, ne place pas d’attentes dans l’avenir. Le passé est abandonné, l’avenir n’est pas encore là ; ce qui est présent, vois-le clairement, ici même.',a:'Bhaddekaratta-sutta',w:'Majjhima Nikāya 131, ancien texte bouddhique (trad. Diem d’après la version anglaise de Thanissaro)',tags:['calme','retard']},
 {t:'Étudier la Voie, c’est s’étudier soi-même ; s’étudier soi-même, c’est s’oublier soi-même.',a:'Dōgen',w:'Genjōkōan, XIIIe siècle (trad. Diem)',tags:['matin','calme']},
 {t:'Tu as fini ton riz ? — Oui. — Alors lave ton bol.',a:'Zhaozhou',w:'Wumenguan (Mumonkan), cas 7 (trad. Diem)',tags:['matin','charge']},
 {t:'Le vieil étang — une grenouille plonge : bruit de l’eau.',a:'Bashō',w:'Haïku, 1686 (trad. Diem)',tags:['matin','calme']},
 {t:'Le monde de la rosée n’est que le monde de la rosée — et pourtant, et pourtant.',a:'Issa',w:'Haïku, 1819 (trad. Diem)',tags:['dur']},
 {t:'Tout doucement, tout doucement, escargot, grimpe jusqu’au mont Fuji.',a:'Issa',w:'Haïku (trad. Diem)',tags:['matin','retard']},
 {t:'Le voleur l’a laissée : la lune à ma fenêtre.',a:'Ryōkan',w:'Poème, début du XIXe siècle (trad. Diem)',tags:['soir','reussi']},
 {t:'Tu as droit à l’action, jamais à ses fruits.',a:'Bhagavad-Gîtâ',w:'Chant II, 47 (trad. Diem)',tags:['charge','retard']},
 {t:'Si tu verses des larmes quand le soleil te manque, tu manques aussi les étoiles.',a:'Rabindranath Tagore',w:'Stray Birds (Oiseaux égarés), 1916, n° 6 (trad. Diem)',tags:['soir','dur']},
 {t:'Cueille le jour, en te fiant le moins possible au lendemain.',a:'Horace',w:'Odes, I, 11 (trad. Diem)',tags:['matin','retard']},
 {t:'Souviens-toi de garder une âme égale dans les moments difficiles.',a:'Horace',w:'Odes, II, 3 (trad. Diem)',tags:['dur','calme']},
 {t:'Ceux qui courent au-delà des mers changent de ciel, non d’âme.',a:'Horace',w:'Épîtres, I, 11 (trad. Diem)',tags:['calme','retard']},
 {t:'Un travail obstiné vient à bout de tout.',a:'Virgile',w:'Géorgiques, I, 145 (trad. Diem)',tags:['dur','charge']},
 {t:'La goutte creuse la pierre, non par sa force, mais en tombant souvent.',a:'Ovide',w:'Pontiques, IV, 10 (trad. Diem)',tags:['retard','reussi']},
 {t:'Si tu as un jardin dans ta bibliothèque, il ne te manquera rien.',a:'Cicéron',w:'Lettres à ses familiers, IX, 4 (trad. Diem)',tags:['soir','calme']},
 {t:'Sur ceux qui entrent dans les mêmes fleuves, d’autres et d’autres eaux s’écoulent.',a:'Héraclite',w:'Fragment 12 (Diels-Kranz), cité par Arius Didyme (trad. Diem)',tags:['calme','retard']},
 {t:'Une hirondelle ne fait pas le printemps, ni un seul jour : un jour, ou peu de temps, ne rend personne heureux.',a:'Aristote',w:'Éthique à Nicomaque, I, 7 (trad. Diem)',tags:['reussi','dur']},
 {t:'Une vie sans examen ne vaut pas d’être vécue.',a:'Socrate',w:'Platon, Apologie de Socrate, 38a (trad. Diem)',tags:['soir']},
 {t:'Au réveil, quand tu as peine à te lever, pense : je me lève pour faire un travail d’homme.',a:'Marc Aurèle',w:'Pensées, V, 1 (trad. Diem)',tags:['matin','charge']},
 {t:'Dès l’aurore, dis-toi : je rencontrerai aujourd’hui des importuns et des ingrats. Rien de tout cela ne peut me nuire.',a:'Marc Aurèle',w:'Pensées, II, 1 (trad. Diem)',tags:['matin','dur']},
 {t:'Il n’est rien de si beau et de si légitime que de bien faire l’homme, et comme il faut.',a:'Montaigne',w:'Essais, III, 13',tags:['soir','reussi']}
];
// choisit une citation selon la journée ; stable pour un même jour et un même rituel
function pickQuote(kind,d){
 const ts=dayTasks(d),done=ts.filter(t=>t.done).length,L=loadInfo(d),info=S.days[d]||{};
 const want=[kind];
 if(kind==='matin'){if(L.over>0||ts.length>=8)want.push('charge');if(info.energy==='low')want.push('calme');if(ts.some(t=>(t.roll||0)>=2))want.push('retard')}
 else{if(ts.length&&done/ts.length>=0.7)want.push('reussi');else want.push('dur');if(ts.some(t=>!t.done&&(t.roll||0)>=2))want.push('retard')}
 const score=q=>want.reduce((a,w)=>a+(q.tags.includes(w)?1:0),0);
 // mémoire locale : citations déjà montrées (tour en cours) et choix du jour, pour qu’une même séance garde sa citation
 let m;try{m=JSON.parse(localStorage.getItem('diem.quotes')||'{}')}catch(e){m={}}
 m.seen=Array.isArray(m.seen)?m.seen:[];m.pick=m.pick||{};
 const key=d+'|'+kind,idx=m.pick[key];
 if(typeof idx==='number'&&QUOTES[idx])return QUOTES[idx];
 let free=QUOTES.map((q,i)=>i).filter(i=>!m.seen.includes(i));
 if(!free.length){m.seen=[];free=QUOTES.map((q,i)=>i)}
 const best=Math.max(...free.map(i=>score(QUOTES[i]))),pool=free.filter(i=>score(QUOTES[i])===best);
 let h=0;for(const c of key)h=(h*31+c.charCodeAt(0))>>>0;
 const i=pool[h%pool.length];
 m.seen.push(i);m.pick[key]=i;
 const ks=Object.keys(m.pick);if(ks.length>40)for(const k of ks.slice(0,ks.length-40))delete m.pick[k];
 try{localStorage.setItem('diem.quotes',JSON.stringify(m))}catch(e){}
 return QUOTES[i];
}
const quoteHtml=q=>`<figure class="quote"><blockquote>${q.kind==='idea'?esc(q.t):'«\u00a0'+esc(q.t)+'\u00a0»'}</blockquote><figcaption>${esc(q.a)} · <span>${esc(q.w)}</span></figcaption></figure>`;

// Mantra du jour (essai) : une courte phrase discrète en haut d’Aujourd’hui, qui change chaque jour.
// Réglage S.settings.mantra : absent = à l’essai, 'keep' = gardé, 'off' = refusé.
const MANTRAS=['Une chose à la fois.','Ici, maintenant.','Respire, puis commence.','Le pas suivant suffit.','Lentement, sans lâcher.','Faire peu, mais bien.','Ce qui compte d’abord.','Un geste après l’autre.','Pas de hâte, pas de retard.','Simple vaut mieux.','Commencer petit.','Rester présent.','Doucement, c’est déjà avancer.','Assez, c’est assez.','Ce jour suffit.','Choisir, puis lâcher le reste.','Garder le cap, sans forcer.','Accueillir ce qui vient.','Une respiration de plus.','Le calme d’abord.','Faire ce qui est devant moi.','Moins, mais mieux.','Le temps est large.','Je fais ce que je peux, c’est assez.','Un pas, puis un autre.','Revenir à l’essentiel.','Tout n’a pas à être fini aujourd’hui.','Garder le sourire en route.','Prendre soin de ce qui compte.','Être là, simplement.'];
function pickMantra(d){const n=Math.floor(+parseYmd(d)/864e5);return MANTRAS[((n%MANTRAS.length)+MANTRAS.length)%MANTRAS.length]}
function mantraHtml(d){const m=S.settings.mantra;if(m==='off')return '';return `<div class="mantra" role="note"><span>${esc(pickMantra(d))}</span>${m==='keep'?'':'<span class="mtry">À l’essai · <button type="button" data-act="mantrakeep">Garder</button> · <button type="button" data-act="mantraoff">Refuser</button></span>'}</div>`}
