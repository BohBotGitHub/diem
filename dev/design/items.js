// Branche design : points à tester dans la démo design (le lot le plus récent en haut).
// [titre, explication, vue à montrer]
window.DESIGN_ITEMS=[
 ['Identité du Génie · 3 directions','A Lampe d’or (on garde la lampe, un seul dessin doré), B Étincelle (sobre, moderne), C Flamme (douce, veilleuse). Chaque carte montre la marque en 3 tailles, le bouton, l’étiquette et la voix.','genie',1],
 ['Mantra et citations','Même police que le reste de l’appli, en italique discret (avant : Georgia).','today'],
 ['Icônes · Focus','Lance un focus (▶ sur une tâche) : un seul bouton ▶ / ⏸ qui bascule, comme dans la fenêtre flottante. Réduire et Quitter sont en icônes seules (le texte s’affiche au survol).','today'],
 ['Icônes · Aujourd’hui et Modifier','Dans Plus tard et Projets, « Aujourd’hui » devient le soleil du menu Aujourd’hui ; dans Habitudes, « Modifier » devient le crayon. Mêmes icônes partout, texte au survol.','backlog'],
 ['Coche des tuiles courtes','Grand agenda : une tâche de 5 ou 10 min se coche, même en visant à côté de sa petite coche.','bigcal'],
 ['c · Menus et fiches','Clic droit sur une tâche, un projet ou une habitude : la fenêtre prend juste la hauteur de son contenu (plus de grand vide dessous). Dans la fiche d’une habitude, les flèches ⤒ ↑ ↓ ⤓ ont le même style que dans les autres menus.','habits'],
 ['c · En-têtes','Toutes les pages ont le même en-tête : titre et sous-titre à gauche, boutons à droite sur la ligne du sous-titre (avant, Projets et Habitudes les renvoyaient dessous). En fenêtre étroite, les boutons passent dessous, à droite, partout pareil.','projects'],
 ['b · Semaine','Les tâches de la Semaine ont la même allure que dans l’agenda : liseré de la catégorie, titre sur toute la largeur, coche au survol. Les rendez-vous aussi. Quand la place manque (820 px), les jours défilent et s’ouvrent sur aujourd’hui.','week'],
 ['b · Durées alignées','Dans Plus tard, Aujourd’hui et Projets, les durées et les boutons à droite tombent au même endroit d’une tuile à l’autre.','backlog'],
 ['b · Tuile au téléphone','Durée et ▶ empilés à droite : le titre garde la largeur (à voir en fenêtre étroite ou au téléphone).','today'],
 ['a · Tuiles de l’agenda','Une seule taille de texte et une seule disposition : longue = titre puis horaire ; courte = horaire puis titre sur une ligne. Un petit espace entre deux tuiles qui se suivent. Les boutons ↗ et + d’un rendez-vous n’apparaissent qu’au survol.','bigcal'],
 ['a · Agenda du volet','Même rendu dans l’agenda à droite d’Aujourd’hui.','side'],
 ['a · Tâches en colonne étroite','En grand agenda, la liste des tâches à droite : le titre prend toute la largeur (le ▶ apparaît au survol), fini les titres coupés en 3 lignes.','bigcal']];
