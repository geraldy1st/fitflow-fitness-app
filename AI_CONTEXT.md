# FitFlow — AI project context

> Document de continuité pour les assistants IA qui contribuent au dépôt.  
> Dernière mise à jour : 30 novembre 2026.  
> Le code du dépôt reste la source de vérité : ce document est un résumé de travail et peut devenir obsolète.

## 1. Mission du projet

FitFlow est une application web mobile-first de fitness et de nutrition. L'objectif produit est de proposer une expérience simple et motivante pour organiser les entraînements, suivre les séries réellement effectuées et journaliser les repas.

- Dépôt : https://github.com/geraldy1st/fitflow-fitness-app
- Application publiée : https://geraldy1st.github.io/fitflow-fitness-app/
- Langue de l'interface : français.
- Cible principale : téléphone, avec une expérience adaptée à l'ordinateur.
- Direction visuelle : fond sombre vert/noir, accent vert lime (#b8f35a), typographies DM Sans et Space Grotesk, composants arrondis et contrastés.

## 2. Stack et architecture

- React 18 avec composants fonctionnels et hooks.
- Vite 6 pour le serveur de développement et le build.
- JavaScript (ES modules), CSS global dans `src/index.css`.
- Lucide React pour les icônes.
- Persistance prototype principalement dans le navigateur via LocalStorage.
- Déploiement GitHub Pages par GitHub Actions.
- Base Vite configurée pour le chemin GitHub Pages : `/fitflow-fitness-app/`.

Commandes usuelles :

```bash
npm install
npm run dev
npm run build
npm run preview
```

Le workflow de déploiement utilise Node.js 22, `npm ci` et `npm run build`. Il publie le dossier `dist` lorsque des commits arrivent sur `main`.

## 3. Parcours et fonctionnalités existantes

### Profil et objectifs
- Écran de configuration du profil via `src/components/ProfileSetup.jsx`.
- Profil, objectifs et informations utiles au calcul nutritionnel conservés dans le navigateur.
- Estimations de métabolisme et de besoins énergétiques : ce sont des estimations générales, pas des prescriptions médicales.

### Entraînement
- Catalogue d'exercices dans `src/data/exercises.json`.
- Génération de séances selon le profil et l'équipement.
- Lecteur de séance dans `src/components/WorkoutPlayer.jsx`.
- Hook de repos dans `src/hooks/useWorkoutTimer.js`.
- Le suivi d'une séance expose `onFinish` et transmet le nombre de séries validées ainsi que le détail par exercice/série. Préserver ce contrat : l'historique de l'agenda en dépend.
- Les résultats des séances terminées ou partielles sont enregistrés depuis `src/App.jsx` dans `fitflow-workout-history`.

### Agenda hebdomadaire
- Interface dans `src/components/WeeklyAgenda.jsx` et son CSS associé.
- Navigation semaine précédente/suivante et vue lundi-dimanche.
- Planification de séances et de repas, modification et suppression des éléments futurs.
- Affichage distinct des éléments planifiés et des activités réellement effectuées.
- Les éléments planifiés et l'historique d'entraînement sont stockés dans LocalStorage (clés utilisées dans le code, notamment `fitflow-planned-items` et `fitflow-workout-history`).
- Les repas consommés du journal apparaissent dans l'agenda.

### Nutrition et journal alimentaire
- Suggestions de repas et journal alimentaire.
- Composant de scan photo : `src/components/MealScanner.jsx` et CSS associé.
- Les éléments estimés sont modifiables ; seuls les repas confirmés sont ajoutés au journal.
- Clé LocalStorage du journal : `fitflow-meal-log`.

### Analyse photo par IA — backend à configurer
- Une fonction Supabase Edge Function est présente dans `supabase/functions/meal-scan/index.ts`.
- Migration de quota : `supabase/migrations/202611290001_meal_scan_rate_limit.sql`.
- L'interface appelle `VITE_MEAL_ANALYSIS_URL`, mais l'analyse réelle reste inactive tant que le projet Supabase, le secret serveur `OPENAI_API_KEY`, la fonction et la variable GitHub Actions ne sont pas configurés.
- Ne jamais placer de clé OpenAI dans le code client, dans une variable `VITE_*`, ou dans le dépôt.
- Voir `README.md` pour les étapes de configuration.

## 4. Décisions produit et expérience utilisateur

- Priorité au mobile et aux actions rapides.
- Réduire les manipulations du téléphone pendant l'entraînement : l'utilisateur peut avoir posé son appareil au sol ou l'avoir rangé.
- Les informations importantes doivent être très grandes, visibles à distance et compréhensibles en un coup d'œil.
- Éviter les écrans d'entraînement qui nécessitent de défiler.
- Distinguer explicitement les activités prévues de celles réellement effectuées.
- Privilégier les interactions simples et les retours audio facultatifs pendant l'effort.
- Préserver l'identité sombre/verte de FitFlow et la cohérence des composants.

## 5. État de la refonte du lecteur d'entraînement

Refonte fusionnée dans `main` via la PR [#2](https://github.com/geraldy1st/fitflow-fitness-app/pull/2), commit de merge squash `ac6cf384f2ce3957adf3b99be2f1f074274a8095`.

- Build sur la branche de la PR : réussi (workflow Build FitFlow, run 28).
- Build + publication GitHub Pages sur `main` : réussis (run 22, `46418086305`).
- URL de production : https://geraldy1st.github.io/fitflow-fitness-app/

Objectifs et éléments implémentés :
- Lecteur occupant la hauteur de l'écran, sans défilement de la page.
- Ordre visuel : média de l'exercice, identité de l'exercice, chronomètre de repos et résumé numérique des séries.
- Utilisation d'une vidéo via `videoUrl`, d'une image via `imageUrl` ou d'un `demoUrl` compatible ; affichage d'un pictogramme de remplacement en l'absence de média.
- Progression des séries sous forme de grand compteur et de points, sans liste de cases à cocher sur l'écran principal.
- Résumé des répétitions et de la charge pour la série active.
- Bouton principal large « SÉRIE TERMINÉE » ; au terme d'un exercice, proposition de passer à l'exercice suivant ou d'enregistrer la séance.
- Édition des répétitions et charges dans une fenêtre secondaire « Modifier » ; les consignes techniques sont accessibles via le panneau « Consignes ».
- Contrôles du temps de repos (pause, relance, +/- 15 s, passer).
- Sons et guidage vocal optionnels ; retour vocal/signal à la fin du repos et avertissement à dix secondes.
- Demande de Screen Wake Lock lorsqu'elle est prise en charge par le navigateur.
- Commande de plein écran natif lorsqu'elle est disponible.
- CSS spécifique aux petits écrans et au mode paysage.

Vérifications fonctionnelles complémentaires à réaliser sur appareils réels :
1. Lancer `npm run build` ou vérifier le job GitHub Actions correspondant.
2. Vérifier le rendu sur mobile portrait, mobile paysage et desktop.
3. Vérifier les transitions série → repos → série suivante, puis exercice suivant.
4. Vérifier le marquage d'une séance partielle et d'une séance complète dans l'agenda.
5. Vérifier sur un vrai appareil les sons, la synthèse vocale et le verrouillage d'écran ; ces capacités dépendent du navigateur, du matériel et des réglages.
6. Confirmer que le composant conserve le contrat de `onFinish` et que `onClose` fonctionne comme avant.
7. Pour toute évolution ultérieure, vérifier à nouveau le build et le déploiement Pages.

## 6. Évolution du lecteur : blocs 30/60/10, Tabata et langues

Le socle de cette évolution a été fusionné via la [PR #3](https://github.com/geraldy1st/fitflow-fitness-app/pull/3) (commit `9d2df7f5513274ecca246e6efe15a5e772a20723`) et déployé avec succès. Les raffinements post-fusion destinés à la PR complémentaire [#5](https://github.com/geraldy1st/fitflow-fitness-app/pull/5) sont sur la branche `fix/tabata-language-followup` ; ne pas les considérer publiés avant fusion et déploiement.

### Organisation de l’écran d’entraînement
- Lecteur vertical fixe, sans défilement.
- Répartition visuelle approximative de l’espace disponible : démonstration (image/vidéo) 30 %, chronomètre et commandes 60 %, résumé des séries 10 %.
- Le bouton principal « Série terminée » est en bas du bloc chronomètre.
- Le résumé des séries garde un compte très lisible, des points de progression, la prescription en répétitions et, si définie, la charge.
- Les répétitions/charges et les consignes restent dans des panneaux secondaires.

### Mode manuel et mode Tabata
- Paramètre de profil `showSetCompleteButton` : `true` par défaut pour préserver l’expérience existante.
- Quand ce bouton est masqué depuis « Personnaliser tes séries », le lecteur bascule en mode Tabata automatique.
- Préférences profil : `tabataWorkSeconds` (20 s par défaut), `tabataRestSeconds` (10 s par défaut) et `tabataSoundEnabled`.
- Le mode Tabata démarre par un intervalle d’effort. À expiration, le lecteur valide automatiquement une série, joue un signal sonore de type sifflet lorsque le son est activé, puis lance un repos facultatif. À la fin du repos, le prochain effort démarre automatiquement.
- À la fin des séries d’un exercice, le lecteur démarre automatiquement l’exercice suivant ; après le dernier, il enregistre la séance complète.
- Les durées d’effort et de repos sont modifiables (effort 5–300 s, repos 0–180 s). Un repos à 0 permet un enchaînement direct.
- Le son et le guidage vocal restent facultatifs. Les API audio, de synthèse vocale, de vibration et de Screen Wake Lock dépendent du navigateur/appareil.

### Langues
- Préférence persistée dans le profil LocalStorage : `language` = `fr` (par défaut), `en` ou `es`.
- Dictionnaire et helpers centralisés dans `src/i18n.js` : `t`, `localizeExercise`, `localizeMeal`, `localeTag`.
- Le choix est présent dans `ProfileSetup.jsx`. L’application transmet la langue active à l’accueil, la navigation, le catalogue, le lecteur, l’agenda et le scanner nutritionnel.
- Le scanner transmet désormais `locale` à `supabase/functions/meal-scan/index.ts`. Le prompt demande au modèle de produire `mealName`, les noms d’aliments et les incertitudes en français, anglais ou espagnol selon la langue choisie ; les messages d’erreur connus du service sont également traduits dans l’interface.
- Les données existantes du profil sont conservées ; l’absence de `language` doit rester équivalente au français.
- Les noms d’exercices et les repas prédéfinis ont des traductions. Les contenus saisis librement par l’utilisateur (noms de séances, aliments ou notes) et les anciennes entrées du journal restent dans leur langue d’origine ; seuls les textes d’interface et les contenus générés après l’activation de la langue sont localisés.
- Les données stockées et les valeurs de catégories doivent rester compatibles avec l’historique existant ; traduire l’affichage sans modifier les identifiants canoniques ni les clés LocalStorage.

### Vérifications manuelles recommandées
1. Confirmer portrait/paysage et les proportions de blocs sur plusieurs hauteurs d’écran.
2. En manuel : valider plusieurs séries, démarrer/pause/ajuster le repos, puis passer à l’exercice suivant.
3. En Tabata : faire plusieurs cycles avec repos > 0 puis repos = 0, vérifier les sons et le passage automatique entre exercices.
4. Vérifier qu’une séance complète Tabata est enregistrée comme terminée dans l’agenda, avec le détail des séries.
5. Changer la langue dans Profil et vérifier le retour après rechargement ; vérifier les noms traduits et que l’agenda/historique existants restent présents.
6. Vérifier que l’absence de support audio/Wake Lock n’empêche pas l’entraînement.

## 7. Sifflet réel et son personnalisé (30 novembre 2026)

- Le sifflet synthétique Web Audio a été remplacé par un véritable son court de sifflet d'arbitre de football.
- Fichier embarqué : `public/audio/football-referee-whistle.wav`, servi avec `import.meta.env.BASE_URL` pour respecter le chemin GitHub Pages.
- Provenance : « Referee whistle sound.wav » de Rosa-Orenes256, Freesound sound ID 538422, sous Creative Commons 0 / CC0 (domaine public). Source : https://freesound.org/people/Rosa-Orenes256/sounds/538422/ . La page source décrit explicitement un arbitre qui souffle dans son sifflet pour des sports comme le football ; elle affiche CC0.
- Dans « Personnaliser tes séries », section « Son des alertes », l'utilisateur peut choisir un fichier audio local (MP3, WAV, M4A, AAC, OGG, OPUS ou WEBM), jusqu'à 10 Mo, écouter un aperçu, puis revenir au sifflet de football d'origine.
- Le son choisi est conservé sur l'appareil dans IndexedDB (`fitflow-media`, store `audio`, clé `workout-signal`) ; le binaire n'est pas sérialisé dans LocalStorage ni envoyé au serveur. Le son personnalisé est propre à ce navigateur/appareil.
- Le bouton de volume du lecteur continue de mettre en sourdine les signaux ; le guidage vocal est indépendant. Les alertes d'avertissement de 10 secondes restent un bref bip Web Audio, tandis que les transitions utilisent le sifflet choisi.
- Fichiers touchés : `public/audio/football-referee-whistle.wav`, `public/audio/SOURCES.md`, `src/utils/workoutSoundStorage.js`, `src/components/WorkoutPlayer.jsx`, `src/index.css`, `src/i18n.js`.
- À vérifier : build Vite, test du sifflet embarqué, import/lecture/rechargement/suppression d'un son personnalisé, fonctionnement du son après minuterie longue sur Chrome Android et Safari iOS, mode muet et traductions FR/EN/ES.

## 8. Règles de contribution à respecter

1. **Lire avant de modifier.** Au début d'une nouvelle session, lire ce fichier, le `README.md`, puis les fichiers source directement concernés. Vérifier la branche et l'état du dépôt.
2. **Le code fait foi.** Si une information de ce contexte contredit le code actuel, investiguer et mettre à jour ce document.
3. **Préserver les contrats.** Examiner les props, callbacks, formats de données et clés LocalStorage utilisés par les autres composants avant une refonte.
4. **Éviter les régressions.** Ne pas supprimer de fonctionnalité existante sans décision explicite. Privilégier des modifications ciblées.
5. **Sécurité.** Aucun secret, jeton, clé API ou identifiant privé dans le code client ou dans les commits. Les secrets doivent rester côté serveur.
6. **Données utilisateur.** Le prototype stocke beaucoup de données localement : toute modification de schéma LocalStorage doit prévoir compatibilité ou migration.
7. **Responsive.** Vérifier au minimum 320 px de largeur et les hauteurs d'écran réduites.
8. **Accessibilité.** Garder des libellés accessibles sur les boutons icon-only, des contrastes suffisants et des contrôles de taille confortable.
9. **Valider avant publication.** Exécuter le build et regarder les jobs GitHub Actions. Une modification sur une branche de fonctionnalité n'est pas encore en production.
10. **Mettre ce fichier à jour.** Après chaque fonctionnalité significative, noter ce qui a changé, les décisions validées, les éventuelles limites et les prochaines étapes.

### Journal de développement — 2026-11-30

- **Fonctionnalité :** lecteur d'entraînement recentré sur l'usage pendant l'effort ; carnet de continuité IA.
- **Fichiers touchés :** `src/components/WorkoutPlayer.jsx`, `src/index.css`, `README.md`, `AI_CONTEXT.md`.
- **Décisions :** interface plein écran sans défilement, compteur de séries visible, CTA principal unique, réglages et consignes dans des fenêtres secondaires, aides audio facultatives.
- **Validation :** build PR réussi ; build de production et déploiement GitHub Pages réussis (run 46418086305).
- **État :** fusionné dans `main` et déployé.
- **À suivre :** essais fonctionnels sur téléphones réels (portrait/paysage, audio, synthèse vocale, Wake Lock, plein écran) et ajout ultérieur de vraies images/vidéos de démonstration dans le catalogue.

## 9. Format conseillé pour les prochaines notes

À la fin d'une tâche importante, ajouter ou actualiser un bref bloc :

- **Date :** YYYY-MM-DD
- **Fonctionnalité :** description
- **Fichiers touchés :** chemins concernés
- **Décisions :** choix validés
- **Validation :** build/tests/Actions et résultat
- **État :** en cours, fusionné ou publié
- **À suivre :** prochaine étape concrète


## 10. Refonte accueil, agenda liste et lecteur WORK/REST (1 décembre 2026)

- **Accueil et profil :** ajout d'une photo de profil carrée recadrée automatiquement en 480 × 480, compressée en JPEG côté navigateur et conservée dans le profil LocalStorage. Affichage en avatar circulaire sur l'accueil et dans la barre supérieure. La photo peut être remplacée ou supprimée depuis le profil. Aucun envoi vers un serveur.
- **Agenda :** les deux groupes « Planning prévu » et « Réalisé / consommé » sont conservés avec leurs compteurs, mais les événements sont désormais affichés sous forme de listes verticales compactes avec heure/statut à gauche et détail à droite. Les repas réalisés conservent leurs kcal et macros ; les séances gardent le résumé des séries.
- **Lecteur d'entraînement :** priorité visuelle au chronomètre ; affichage permanent de WORK ou REST, en mode manuel comme en Tabata. En manuel, WORK correspond à la phase d'exécution et REST au compte à rebours après validation d'une série. En Tabata, les phases restent automatiques. Le nom de l'exercice est placé sous le chronomètre et ouvre une fenêtre de démonstration ; la fenêtre se ferme avec une coche en haut à droite.
- **Préservation :** le contrat onFinish, les données de séries, le calcul du timer, les sons, le guidage vocal et le passage automatique Tabata restent en place. Les images/vidéos de démonstration ne sont visibles que si imageUrl, videoUrl ou demoUrl est renseigné dans le catalogue ; le catalogue actuel ne contient pas encore de médias pour la plupart des exercices, donc le fallback pictogramme reste utile.
- **À valider :** build Vite, rendu responsive sur 320 px et téléphone, sélection/suppression de photo, transitions WORK → REST → WORK en manuel, transitions Tabata et fermeture de la modale avec la coche.


## 11. Ajustement des références visuelles Accueil et Chronomètre (1 décembre 2026)

- La maquette mobile de référence fournie par l'utilisateur précise l'accueil : photo ronde, message personnalisé, notification, période hebdomadaire, carte Workout Overview avec progression circulaire, indicateurs, barre de progression et bouton Start Now. La version FitFlow utilise les données réelles : séances planifiées/terminées, minutes enregistrées et progression des séances hebdomadaires. Les boutons notification/période ouvrent l'agenda.
- Le chronomètre reprend la référence Tabata : en-tête, titre de phase grand, nom de l'exercice cliquable juste sous WORK/REPOS, anneau circulaire autour du compte à rebours, contrôle Pause, statistiques séries/exercices/temps restant estimé. La démonstration s'ouvre dans une fenêtre superposée et se ferme avec la coche.
- Décision produit confirmée : option 2. Tabata alterne automatiquement WORK et REST ; le mode manuel n'a pas de chronomètre de travail, affiche WORK et attend le bouton de validation de série ; après validation, REST est chronométré puis WORK réapparaît. En français, le libellé de phase est WORK puis REPOS ; en anglais WORK/REST.
- L'estimation manuelle est volontairement limitée au temps de repos restant, puisque le temps d'effort manuel n'est pas mesuré. En Tabata, l'estimation utilise les durées des intervalles et les séries restantes.
- À valider : build Vite, rendu mobile (320 px et hauteurs réduites), cycle manuel WORK → REST → WORK, pause/reprise et skip REST, cycle Tabata WORK/REST, temps estimé, fenêtre de démonstration et navigation accueil/agenda.
