# Archive (12/12/2026) : ancienne section de CLAUDE.md

Retirée de CLAUDE.md lors de la restructuration du 12/12 : périmée (état du 4/12). Le plan vit dans le doc de référence.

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


## Ancienne procédure de mise en ligne (remplacée le 12/12 : elle copiait tout dev, y compris le non validé)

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

