# Diem : consignes pour Claude Code

Diem est l'appli perso de planification de Jonathan (équivalent de Sunsama), en PWA statique.
En ligne : https://bohbotgithub.github.io/diem/ (GitHub Pages, branche `main`). Dépôt `BohBotGitHub/diem` (ex-`journee`, renommé le 4/12 ; l'ancienne adresse /journee/ n'est plus servie).
Réponds toujours en **français**.

## Façon de travailler avec Jonathan (à respecter)

- Messages courts, pas de pavés. Une question à la fois. Toujours donner ton avis.
- « bd » / « braindump » / « nsa » = noter au plan sans appliquer. Ses remarques en cours de travail se notent au plan, sauf demande explicite ou bug qui casse ce que tu livres.
- Priorités : bugs, puis fonctionnel, puis design. Avant chaque version : revoir la file et proposer un ordre.
- Mise en ligne **seulement** quand il dit « mets en ligne ». Toujours mettre la démo à jour avant.
- Vérifier visuellement à 3 largeurs (1440, 820, 390) avant de livrer.
- Ne jamais inventer de menus ou de chemins d'appli : dire qu'on ne sait pas.
- Ne jamais saisir de mot de passe, clé API ou code ; il colle lui-même ses clés et accepte lui-même les écrans OAuth.
- Démos : données fictives uniquement.
- Proposer des plugins quand une mission sort de tes attributions.

- Un réglage d’ergonomie demandé s’applique partout où c’est pertinent (unité d’action) : mêmes options, même disposition dans tous les menus.

## Leçons (fil d'audit permanent « Anticiper les correctifs ») — à appliquer dans CHAQUE nouveau travail

1. **Une action = tous ses chemins.** Souris, doigt, clavier, pastille réduite, fenêtre flottante, PC et téléphone : on corrige ou on ajoute partout d'un coup, dans la règle commune (gestures.js, focusChain, newTask, moveTask…), avec un test par chemin. Jamais un correctif sur une seule page.
2. **Affichage : un seul endroit.** Déplacer un bouton, changer une icône ou un espacement se fait dans le moteur commun, puis se vérifie à 1440 / 820 / 390 sur toutes les pages concernées, sans que Jonathan ait à le demander page par page.
3. **Deux appareils.** Tout ce que Diem crée tout seul a un numéro fixe (genId, `gmail-<jour>`…) et attend la première synchro ; tout texte ou liste écrit sur deux appareils se fusionne, jamais « le dernier écrase ».
4. **Et ensuite ?** Après chaque action qui se termine (focus, rituel, coche, fenêtre), on enchaîne sur la suite logique ; jamais de retour silencieux à l'accueil. On compte les gestes au téléphone avant de livrer.
5. **Fait = prouvé.** Avant de proposer un lot : vérifier dans le code et `git log` qu'il n'est pas déjà fait. Un point n'est « fait » dans le doc de référence qu'avec son SHA, mis à jour dans le même fil que le commit (ligne « En cours » et cases comprises).
6. **Démo = la version en cours.** La liste « à tester » contient exactement les points validés de la version en cours ; elle est vidée à chaque mise en ligne.
7. **Un seul « jour sélectionné ».** `cur` est le jour choisi, partagé par toutes les vues et écouté par le volet agenda. Toute vue qui choisit un jour ou ouvre une tâche datée passe par `pickDay(d)` (core.js), jamais `cur=` à la main ni un correctif page par page (Semaine : colonne `.wcol[data-day]`, `openday`, palette `day:`/`task:`, tâche datée ouverte hors Aujourd'hui). Au téléphone, un toucher hors du volet ouvert le ferme sans rien déclencher (écouteur de capture, events.js).
8. **Pas de nouveauté dans un correctif ou un lot de design.** Le Jeu vient en tout dernier.
9. **Zen, sans culpabilité.** Jamais de rouge, d'alerte ou de reproche pour un dépassement, un retard ou une tâche non faite (décision du 25/11, rappelée le 9/12 sur le prévu / temps réel). Un écart s'affiche en neutre.
10. **Référence citée = copie fidèle.** Quand Jonathan cite Sunsama (ou une autre appli), on reproduit son affichage tel quel, vérifié sur des captures ou la doc de cette appli, avant d'inventer une variante. Le niveau de détail suit ses mots : « une suggestion par type » (habitude, routine, tâche…), pas une par zone de l'écran.
11. **Une fonction = un seul espace, et relire les décisions avant.** Pas de dissémination : les suggestions vivent sous « Ajouter » (décision du 28/11, rappelée le 9/12), en nombre adapté à la taille de l'écran. Avant de placer un élément, relire la section « Décisions prises » du doc de référence ; une appli zen montre moins, pas plus.
12. **Un nouvel élément hérite de tout.** Un champ, un bouton ou une zone ajoutés gardent les gestes communs (clic droit, appui long, glisser) et le style commun (mode sombre compris : jamais de fond blanc codé en dur). Vérifier en clair ET en sombre, à la souris ET au doigt (leçon apprise le 9/12 : le champ « renommer une sous-tâche » cassait le clic droit et restait blanc en sombre).
13. **L'action mène pile au bon endroit.** Ouvrir ou choisir une tâche fait défiler l'agenda, la liste ou la page jusqu'à elle, visible et mise en évidence ; jamais « le bon jour, mais à chercher ».
14. **Ne jamais perdre un acquis.** Ce que Jonathan a validé une fois (ex. la démo sur 3 écrans, build `--ecrans`) reste en place ; tout changement de démo ou de vue repasse la liste des acquis. Tailles de vérification = ses appareils : Mac 16" en plein écran (environ 1728 × 1117) et téléphone HMD XR21 (environ 412 de large), en plus de 820.

## Branches

- `dev` : tout le travail. `main` : le site en ligne. Jamais de commit direct sur `main` hors mise en ligne.
- Les anciennes branches (`avant-audit`, `audit-structure`, `v3-structure`) ont été supprimées le 4/12 : leurs derniers commits sont notés dans `dev/archive/README.md`.

## Commandes

- Tests (Playwright, ~1 min 15 sur 4 processus ; `JOBS=1` pour un seul Chrome) : `python3 tests/e2e.py` ; un seul test : `ONLY="mot du titre" python3 tests/e2e.py`. Tous doivent passer (109/109 au 5/12, plus aucun rouge connu : l'import Sunsama utilise un export fictif). Le faux Google est obligatoire dès qu'il y a un jeton (`google=Google()`), le vrai est bloqué. Un seul lancement à la fois (port fixe). Pièges : le glisser HTML5 de Playwright demande un mouvement de souris de plus avant `mouse.up` ; `pushState` est coupé sous webdriver ; l'horloge est simulée (`clock=at(h,m)`, `tick`).
- Démo : `python3 dev/tools/build_demo.py` (écrit dans `/tmp/diem-demo`) puis `cp about.html /tmp/diem-demo/`.
- À chaque version : monter `?v=NN` dans `index.html` et `about.html` et `CACHE = 'diem-vNN'` dans `sw.js` (v108 au 5/12), et l'étiquette `<b>vX.Y · JJ/MM</b>` du menu.
- Mise en ligne (sur « mets en ligne ») :
  ```
  git fetch && [ "$(git rev-parse main)" = "$(git ls-remote origin refs/heads/main | cut -f1)" ]
  set -e  # sinon une commande ratée laisse la suite tourner sur dev
  git checkout main && git checkout dev -- . ':(exclude)dev' ':(exclude)CLAUDE.md'
  git rm -q --cached CLAUDE.md 2>/dev/null || true; rm -f CLAUDE.md
  git add -A && git commit -m "vX.Y : …" && git push origin main; git checkout dev
  ```
  `CLAUDE.md` et `dev/` restent sur `dev` uniquement.
  Puis vérifier `https://bohbotgithub.github.io/diem/sw.js?nc=<n>` (le cache doit avoir le nouveau numéro ; Pages met 1 à 3 min).

## Architecture (js/)

core (état `S`, tâches, récurrence, `parseQuick`, `today()` décalé par le réglage « fin de journée » `dayCut`, 4 h par défaut), sync (Drive appData ; fusion dans `mergeState` : `uu` = changement fait par Jonathan, prioritaire sur `u` = changement automatique), flow (placement auto, pauses automatiques, report `rollOver` et retour `unrollOver` si la fin de journée recule), google (agenda, OAuth), ai (le Génie : API Anthropic avec la clé de Jonathan), habits, inbox (lien Claude), mail, render (dont `patch` : affichage partiel, l'écran est comparé puis mis à jour, jamais `innerHTML` sur #main / #sidebody), views, events, icons (dont `LAMP_SVG`, la lampe du Génie).

**Gestes communs (v3.3, `js/gestures.js`)** : un seul code pour tous les éléments (tâches, sous-tâches, créneaux, tâches de projet, projets, routines, habitudes, listes), souris et doigt. Clic droit = appui long → `itemMenu` (menu de l'élément) ; glisser : un seul moteur (souris : l'élément entier ; doigt : la poignée `data-tgrip`) qui rejoue dragstart/dragover/drop/dragend, la logique de dépôt reste dans events.js (zones `day:`, `proj:`, `backlog`, `cal`) ; listes réordonnables `data-sort` + `sortApply`/`sortMove` ; flèches ⤒↑↓⤓ partagées (`mvRowHtml`). Balayage (v3.5) : au doigt, balayer à gauche / à droite dans #main = jour suivant / précédent (`dayStep`, events.js, partagé avec les flèches ; une semaine dans la vue Semaine), ignoré sur poignées, champs, bords d'écran (24 px), zones qui défilent de côté (bande des jours de la Semaine au téléphone), fenêtre ouverte, focus ; `overscroll-behavior-x:none` empêche le « retour » du navigateur. **Au doigt (v3.7)** : toucher = le menu de l'élément (comme le clic droit ; pas en sélection multiple ni sur bouton/case/champ) ; appui long (`LIFT_MS`, 400 ms) = l'élément se soulève (`.lifted`) : on le glisse (`dragBegin` pour tâches et sous-tâches, `SRT` pour les listes `data-sort`) ou on le lâche sur place pour son menu (`itemMenu`) ; le `contextmenu` du téléphone est ignoré pendant et juste après un geste au doigt (`touchOn`, `gestAt`) ; un toucher qui a soulevé ou glissé n'ouvre aucun menu. Dépôt : dans une colonne de la Semaine n'importe où (vide du bas compris) = sa liste, et jusqu'à 120 px sous une liste = en dernier (`dropZone`). Pendant un glisser, tenu près du bord d'une bande qui défile de côté (Semaine), elle passe au jour suivant (`hEdge`). Changer le jour (fiche, menu « Autre jour » `data-sheetday`, glisser) passe toujours par `moveTask` : routine / habitude pas recréées, heure fixe gardée. Règle : tout nouveau geste ou correctif de geste va dans ce fichier, jamais par page. Plus d'attribut `draggable`.

**Menus et sélection (v3.4)** : menu rapide d'une tâche = `taskSheet(id ou [ids])`, le même pour une tâche et pour la sélection (clic droit sur un élément sélectionné) ; libellés et icônes des champs dans `TFIELDS` (core.js), partagés avec la fiche (`openTask`) : même ordre Durée, Jour, Heure, Échéance, Priorité, Catégorie, Projet. Sélection multiple pour tâches, projets, routines, habitudes, listes (`msel` + `mselKind`, `MSELK`, `selActs`/`selAct` dans events.js) ; « Sélectionner plusieurs » dans chaque menu (`selManyBtn`). Catégorie automatique : `autoCat(t)` (core.js) partout où une tâche naît ou entre dans un projet ; `catManual` pour un choix à la main ; `catAuto` = posée par Diem. Sous-tâche → tâche : `subToTask` (menu de la sous-tâche `subSheet` et glisser).

**Recatégorisation unique (v3.5.2, `js/recat.js`)** : au premier lancement prêt (après la première synchro Drive s'il y a Google, Arbre en place), `recatCheck` classe une fois tout ce qui est sans catégorie (tâches + historique) : projet > même titre > mots-clés de l'Arbre (`recatPlan`). Marqueur `S.settings.recatAt` (synchronisé : un autre appareil ne refait pas). Copie des anciennes valeurs dans `diem.recatcopy` (cet appareil) pour `recatUndo` ; liste « à classer » groupée par titre (`recatListHtml`, `recatPick`), aussi dans Réglages. Dans les tests : coupé sous webdriver sauf `diem.recat.test`. Historique : `archUnion` garde la ligne qui a une catégorie ; `archSigOf` compte les lignes classées.

**Suivi (v3.5, fil G)** : statistiques sur `allTime()` (tâches finies + temps déjà passé sur les tâches en cours, champ `p` = projet), période `stPer` (7/30/365/0). Rappel avant : `remindMin()` (réglage `remind`, 5 min par défaut), le même pour rendez-vous et tâches à heure fixe (`pinned`, ou toutes en agenda manuel). Échéance : `scheduleDue` n'avance une tâche qu'une fois par échéance (`dueAdv`) et attend la première synchro. Hors ligne : `syncPending()`/`syncLabel()` et bandeau `#syncbar.soft` ; dans les tests, le faux Google répond même hors ligne : couper la route en plus de `set_offline`.

**Récurrence (v3.5)** : `S.recurring` contient les routines (paquets, `kind:'pack'`) et les tâches récurrentes isolées (`kind:'task'` ; sans `kind`, `recIsPack` devine). Rythmes `RULES` (core.js) : en plus de daily/weekdays/weekly/monthly/manual, `everyN` (tous les `n` jours depuis `from`), `monthly` avec `dom` choisi (31 → dernier jour des mois courts), `nweek` (`n` fois par semaine : proposée aujourd'hui tant que l'objectif n'est pas atteint) et `after` (`n` jours après le jour où on la coche : `r.last`, une seule à la fois, reportée si pas faite). Les deux derniers passent par `recDue`, pas `matches`. Libellé : `recLabel(r)` ; champs du rythme partagés fiche/routine : `recRhythmHtml`. Pastille d'habitude sous « Ajouter » : `hbAdd` (ajoute une tâche `hbManual`, une faite se décoche ; « à arrêter » se coche toujours).

**Fondation des données (5/12)** : une tâche a au plus UN parent (choix de Jonathan) : projet (`proj`) OU routine / tâche récurrente (`recurId`) OU habitude (`habitId`) ; `parentOf(t)`, `canProj(t)` (core.js), refus avec `NOPROJ_MSG`. Champs inchangés (anciens appareils). Routine, tâche récurrente et habitude = « modèles » avec les champs d'une tâche sous les mêmes noms (`TPL_KEYS` : est, channel, prio, where, dueIn = échéance N jours après, notes, subs) ; `tplTask` crée la tâche, `tplPut` change un champ, `tplPush` met à jour les tâches à venir non faites (sous-tâches cochées gardées). Une routine peut être rattachée à une habitude (`r.habit`, `habitOfTask`) : la cocher coche l'habitude, pas de 2e tâche d'habitude ce jour-là. **Fiche unique** : `ficheHtml(v,tg,x)` (render.js) pour la tâche (`openTask`), la routine / tâche récurrente (`recSheet`, modifiée en direct) et l'habitude (`hbEditRender`, brouillon `hbDraft` enregistré par « Enregistrer ») ; cible `data-tg` ('task:id' | 'rec:id' | 'hab'), `ficheSet`. **Création** : toute nouvelle tâche passe par `newTask(o)` (core.js ; `mk` ne s'appelle plus ailleurs, un test le vérifie) → `propose` : catégorie (autoCat puis `catNear`) et durée (apprise, modèle, projet `projEst`, sinon 15 min) toujours proposées.

**Historique** (`S.archive`) : à part, localement (`diem.archive`) et sur Drive (`diem-archive.json`, `archSync` dans sync.js) ; `persist()` remplace `lsSet(KEY,…)`.

**CSS** : `python3 dev/tools/css_consolidate.py css/app.css sortie.css` retire les déclarations écrasées ; vérifier avec `dev/tools/css_dump_styles.py` (styles calculés avant/après).

Noms : tout s'appelle Diem (4/12). Clés locales `diem.*` (reprise unique des anciennes `journee.*` dans `core.js`), objet global `window.diem`. Deux noms historiques gardés exprès pour ne rien casser entre appareils : le fichier de synchro Drive `journee.json` et la marque `journeeTask` des créneaux Google.

- **Rappels sur un seul appareil (v3.9, flow.js)** : TOUT passe par `notify()` ; il ne sonne que si `ringHere()` (réglage `notifWhere` : `last` = `S.settings.lastDev` écrit par `markActive` au toucher/clic/touche/retour à l'écran/fenêtre flottante, `one` = `notifDev`, `all`). Identifiant local `diem.dev`. Diem en arrière-plan : `driveSync(true)` avant de sonner. La clé du rappel est retenue même quand on ne sonne pas (pas de double rappel en changeant d'appareil). Bouton Tester = `notify(...,true)`. Blocage navigateur : `notifState()` (ok/off/blocked/frame/none) + `notifHelpHtml()` (étapes selon l'appareil) ; un refus ne coupe JAMAIS `S.settings.notif` (réglage partagé) ; `markActive` ne réclame les rappels que si `notifOk()`.
- **Le Génie selon l'heure, « Maintenant » (v3.9, views.js)** : `gnPick` (calculé sur l'appareil, zéro token) classe jusqu'à 3 tâches/routines d'aujourd'hui : tient avant le prochain rendez-vous, routine du moment (mots matin/soir/midi ou heure du créneau), déjà entamée, échéance, priorité. `gnSheet` l'affiche (Focus par ligne / D'autres idées). Un seul chemin : bouton `gnBtn` (en-tête d'Aujourd'hui, caché au téléphone), bouton de `#phonebar`, touche M. Ne pas confondre avec `nowPick` (la tuile « en cours » de la liste).
- **Suggestions du Génie partout (v3.9, views.js)** : UN composant, `structSugs()` (tous les candidats, calculés sur l'appareil, zéro token ; tri par l'heure) + `structSugHtml(kind,pid)`/`sugRow` (UNE par zone : habit, routine, recur, project, ptask par projet, later, week). `ssugadd` applique (`structSugApply`), `ssugno` écarte pour de bon (`S.settings.structNo`, synchronisé) et la suivante la remplace. Aujourd'hui garde `daySugs` + « Maintenant ». Les appels Claude (mails, boîte, Affiner) restent à la demande. Nouvelle zone = un `kind` dans structSugs + un `sugRow` dans la page.

## Lien avec Claude (v2.5)

- Dans claude.ai, la compétence de compte **diem** dépose un fichier JSON par demande dans le dossier Drive « Diem · boîte de réception » (id `1Bvr297YET366-SwwZqmdPaqJveV93-ot`). `js/inbox.js` les lit (scope `drive.readonly`, ajouté dans la console Google Cloud du projet `journee-515708`) : `kind:add` ajouté directement, `kind:suggest` présenté par le Génie (onglet Génie + section « Le Génie propose » à l'étape Choisir du rituel du matin).
- Suggestions tirées des conversations : à la demande dans une conversation (« Génie, regarde mes conversations ») ; la tâche programmée a été supprimée (pas d'accès aux conversations).

## Où en est le plan (4/12)

- En ligne : **v3.2.2** (main f8203dc, cache v104) : projets (ordre, catégorie, suppression, tâche→projet, suite proposée), routines-listes (« à la demande » remplace les modèles), focus harmonisé + fenêtre flottante (Document Picture-in-Picture, Chrome/Edge, pas dans un cadre), rituel express (⇧P), horloge et surprise de fin de journée, Plus tard groupé selon le tri, agenda du volet en défilement continu lié à la journée affichée, fin de journée rétroactive, synchro fiable entre appareils.
- Démo (artifact claude.ai `d3133bc8-48ab-40f2-ba0c-f60e40a36b16`) : liste « à tester » dans `dev/demo/demo-panel.js`, données dans `dev/demo/demo-data.js` (monter `VER` pour les renouveler).
- Le plan détaillé est un doc Claude (claude.ai), pas dans le dépôt. Copie des billets ouverts ci-dessous.

### Billets ouverts (1–4/12), par priorité

Bugs
1. ~~Les périodes d'indisponibilité ne bloquent pas vraiment le créneau.~~ Fait (9/12) : voir « Indisponibilités » plus bas.
2. Le logo n'est pas actualisé dans l'appli installée par Chrome (icônes du manifeste en cache).
3. Le logo disparaît parfois quand on replie le volet de droite (pas reproduit : demander une capture).

Fonctionnel
4. Une tâche ajoutée n'importe où prend automatiquement sa catégorie ; dans un projet, celle du projet par défaut.
5. Clic sur une habitude suggérée (ligne Habitudes sous « Ajouter ») : l'ajouter en tâche plutôt que la cocher.
6. Clic droit avec actions rapides partout où c'est pertinent ; les mêmes actions sur la sélection multiple.
7. Sous-tâches transformables facilement en tâches.
8. Routines = listes de tâches qui reviennent par paquets ; en dessous, des tâches récurrentes isolées (ex. « Actualiser France Travail ») avec plus d'options de récurrence.
9. Supprimer toute mention d'« exploitation » : une période de travail est soit occupée, soit en veille.
10. Téléphone : changer de jour en balayant à droite ou à gauche.
11. Téléphone : un widget (une PWA n'en a pas : passer par l'APK Android / TWA, à étudier).

Ergonomie
12. Pouvoir replier les projets.
13. Même glisser-déposer dans Aujourd'hui et dans les projets.
14. Réagencement compliqué dans Habitudes.
15. Design de l'Arbre à revoir (« trop soleil noir »).

Plus tard : démo sur 3 écrans synchronisés, nettoyage (CSS consolidé, archive hors du fichier de synchro, tests plus rapides), rappels, statistiques par projet, identité du Génie, citations (domaine public seulement : pas de Camus), APK Android, Microsoft To Do (bloqué par l'authentification).

- **Statistiques : rendez-vous Google** : `evStatItems` (google.js) ajoute au `allTime` (views.js) chaque rendez-vous passé et occupé (hors « disponible », hors ceux déjà tâche via `evId`, doublons d’agendas écartés), classé par l’agenda du pilier/domaine (`c.cal`), sinon `ruleFor` ; les rendez-vous d’agenda de boulot (`classifyEv`=busy) sont fusionnés par jour en une ligne « Boulot ». Marqués `ev:1` (jamais comptés « terminés » ni dans Par projet). La vue charge ses jours via `ensureRange` (render.js), 12 mois max.
## Citations et mantra (R24)
- js/quotes.js : 101 citations (domaine public seulement, pas de Camus). `pickQuote` ne repasse pas une citation avant la fin du tour (mémoire locale `diem.quotes`, stable pour un même jour et un même rituel).
- Mantra du jour : `mantraHtml` en haut d’Aujourd’hui ; réglage `S.settings.mantra` (absent = essai, `keep`, `off`). À garder ou refuser par Jonathan.
- **Sans doublon et focus enchaîné (7/12)** : tâches créées toutes seules (routine, récurrente, habitude) = numéro fixe `genId` (`gr-<modèle>-<jour>`, `gh-…`) pour que deux appareils retombent sur la même ; `dedupGen` (core.js, appelé par `genRecurring`, `rolloverAll` et un `moveTask` vers un jour qui l'a déjà) garde une seule tâche par modèle et par jour (faite > en cours > sous-tâches cochées > temps passé > plus petit numéro). `rolloverAll` ne reporte plus les tâches d'habitude (comme `rollOver`). Focus : la dernière sous-tâche cochée (grande coche ou liste) termine la tâche ; tâche terminée → `focusAfterDone` : le focus reste ouvert et propose la suivante (`focusNext`, `focusNextHtml`, « Lancer le focus » / « Revenir à la journée », Échap ferme) ; la petite fenêtre flottante propose aussi la suivante (`pipNext`, bouton ▶). Espace (hors focus, hors fenêtre) lance le focus de la tâche en cours, sinon la prochaine (`focusNextTask`) ; dans le focus Espace = pause ; un bouton de la page qui garde la main ne bloque pas. Respiration (`breathe`) : un toucher ou une touche l'efface (Échap réduit le focus). Fenêtre flottante : un clic hors boutons = retour dans Diem.
- **Correctifs anticipés (7/12)** : `focusChain(id)` (render.js) = une seule règle « la tâche du focus est terminée » (grand focus, pastille réduite, liste, touche C, fenêtre flottante) → `focusAfterDone`. Fin du rituel du matin/express sur aujourd'hui → `focusNext={next,intro:1}` (« On commence ? »). Touche C dans le focus = la grande coche (la 1re touche passe la respiration). Synchro : `mergeState(L,R,base)` fusionne `dump` (lignes) et `chat` (messages, clé `chatKey`) en 3 voies ; base locale `diem.mbase` notée à chaque synchro (`mergeBase`). « Lire mes mails » : numéro fixe `gmail-<jour>` et attend la première synchro.
- **Prévu / temps réel (v3.9, façon Sunsama)** : une seule règle dans views.js : `taskGap(t)` (écart en minutes, seulement si durée prévue + temps réel ; une tâche pas finie ne compte que si elle dépasse), `dayPvr(d)` (prévu = durées du jour, réel = temps passé, écart = somme des écarts), `pvrTable(d)`, `pvrLine(d)`, pastille `gapPill` (`.gapb.over/.under/.even`, seuil `GAP_OK` = 5 min). Utilisée par la tuile (`card`, toutes les vues et le téléphone), la puce « Réel » du résumé de la journée (`sum` k=`pvr` → tableau), le pied de journée, l'en-tête des colonnes de la Semaine, le bilan du soir (`.pvrstat`), la fiche (temps passé) et les Statistiques (`pvrStatsHtml` : 14 jours, tâches finies seulement, plus gros écarts). Mise à jour en direct de la tuile en cours dans render.js (classe `over`).
- **Renommer une sous-tâche (9/12)** : le nom est un champ modifiable sur place (`subNameIn`, render.js) dans la fiche de tâche, le focus, et les sous-tâches des routines / récurrentes / habitudes (`data-subname` / `data-subnamet`, enregistré au `change` dans events.js ; Entrée = valider) ; menu de la sous-tâche (`subSheet`) : « Renommer » (`subren`) ouvre la fiche avec le champ actif. Nom vide = ancien nom gardé. Clic droit autorisé sur le champ (`input.subname`, gestures.js) ; couleurs du thème (--panel, --ink), jamais de blanc fixe.
- **Renommer une sous-tâche (9/12)** : le nom est un champ modifiable sur place (`subNameIn`, render.js) dans la fiche de tâche, le focus, et les sous-tâches des routines / récurrentes / habitudes (`data-subname` / `data-subnamet`, enregistré au `change` dans events.js ; Entrée = valider) ; menu de la sous-tâche (`subSheet`) : « Renommer » (`subren`) ouvre la fiche avec le champ actif. Nom vide = ancien nom gardé.
- **Rituels v3.9 (9/12)** : matin = 2 écrans (`RIT.plan` = Choisir, Prêt), soir = 1 écran (`RIT.shutdown` = Bilan), voir `renderRitual0` dans render.js. Choisir : heures/boulot/énergie repliés (`ritual.hopen`, action `rithours`), jauge `loadBar`, rond `.rpick` = garder/retirer (`mv`), « Faite » et « Demain » sur les revenues ; en passant à Prêt, `autoBox` place tout dans les créneaux libres ; l'étoile (`phare`) est sur chaque ligne de Prêt. Soir : tout passe à demain à la fermeture (`closeDayRoll`). Supprimés : zones de glisser « repousser », étapes Heures/Revenues/Phare/Estimer/Planifier, Note et Citation séparées. Express et rituels de semaine inchangés.

### Indisponibilités (9/12)
- Règle commune dans `setRange` (google.js) : `uaClear` repousse tout créneau de tâche (hors rendez-vous Google, tâche faite ou en cours), quel que soit le chemin (flow, focus, glisser, heure tapée).
- Réglage d'un seul jour : clé par jour `ua-ID-date` (`evKey`), `S.uaDay['ID|date']={s,e}` (déplacer / durée), désactiver ce jour = `S.evMode[clé]='free'`. Clic sur la tuile → `uaSheet`. Anciennes clés `ua-ID` (toute la série, impossibles à rebasculer) ignorées. `unavail` et `uaDay` sont synchronisés entre appareils (SCAL).
- **Synchro fiable (v3.9.6, core.js + sync.js)** : la fusion se fait **champ par champ** par rapport à une *base* = ce sur quoi cet appareil et Drive étaient d'accord au dernier envoi (`mergeBase().items`, gardée dans `diem.mbase`, la précédente dans `diem.mbase0`). `mergeItem` : un seul côté a changé → il gagne en entier (règle d'origine `sideWins` : `uu` puis `u`) ; les deux ont changé → `mergeFields` garde ce que chacun a changé, sous-tâches et indisponibilités fusionnées par numéro (`mergeById`), tables `fixes`/`evMode`/`uaDay`/`merged` clé par clé (`mergeKeys`). Trois horodatages par élément : `u` (tout changement), `uu` (changement fait par Jonathan), `ou` (rangement fait par Jonathan : ordre, heure, épingle = champs `AUTOF`). `stamp(true)` / `save(true)` = passage fait par Diem seule (fin de `runFlow`, tout `save` pendant `inFlow`, numéro Google Agenda, après `genRecurring` à la synchro) : ni `uu` ni `ou`, et ses suppressions vont dans `S.delAuto`. Règles : l'ordre d'une journée vient EN ENTIER de l'appareil au `ou` le plus récent ce jour-là ; une tâche changée de jour garde tout le rangement du côté qui a choisi le jour ; une suppression automatique perd contre une modification faite ailleurs depuis la base. Envois numérotés par appareil (`diem.upn`, `S.seen[devId]`) : si le fichier Drive n'a pas vu mon dernier envoi (deux appareils ont envoyé en même temps), on fusionne sur la base d'avant, rien n'est annulé. Toute nouvelle action automatique qui modifie des tâches doit finir par `stamp(true)` ou `save(true)`.
