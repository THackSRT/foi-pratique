# Foi & pratique

Application web pour suivre une feuille de route spirituelle en quatre phases
(Fondations, Consolidation, Approfondissement, Vers l’iḥsān) : grille du jour,
bilan de la semaine, indicateurs de passage de phase, auto-évaluation sur les
77 branches de la foi, adhkār avec compteur et bibliothèque de livres.

L’application est **installable** (PWA) sur téléphone et ordinateur, et
fonctionne hors ligne.

Les pratiques et les formules viennent du Coran et des recueils de hadiths, avec
leurs références. L’application ne remplace pas un professeur qualifié.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

Sans configuration, les données restent dans le navigateur (mode invité).

## Scripts

| Commande            | Rôle                                   |
| ------------------- | -------------------------------------- |
| `npm run dev`       | Serveur de développement               |
| `npm run build`     | Vérification des types puis build      |
| `npm run preview`   | Sert le build de production            |
| `npm test`          | Tests unitaires (Vitest)               |
| `npm run lint`      | Analyse statique (oxlint)              |
| `npm run typecheck` | Vérification TypeScript                |
| `npm run build:artifact` | Build en adresses `#`, sans PWA, pour un hébergement de test |

## Architecture

Le code est organisé par couches et par fonctionnalités. Les dépendances vont
toujours vers l’intérieur : les pages utilisent le domaine et les données, le
domaine ne dépend de rien.

```
src/
├── app/                 Assemblage : App, routes (chargées à la demande), mise en page
├── config/              Lecture des variables d’environnement
├── content/             Contenu typé : phases, pratiques (et leur application), adhkār, livres
├── domain/              Types et logique métier pure (scores, séries, indicateurs)
├── data/                Accès aux données
│   ├── repository.ts        Interface ProgressRepository
│   ├── localRepository.ts   Stockage dans le navigateur
│   ├── localFirstRepository.ts Écritures locales mises en file d’envoi
│   ├── syncEngine.ts        File d’envoi, réception incrémentale, conflits
│   ├── supabaseRemote.ts    Serveur (Postgres + RLS)
│   └── createRepository.ts  Choix de l’implémentation selon la session
├── features/            Une fonctionnalité = ses pages, composants, hooks et styles
│   ├── hub/                 Accueil : liste des applications
│   ├── auth/                Connexion par code (ou lien) e-mail
│   ├── account/             Compte, synchronisation, suppression
│   ├── tracking/            Application Parcours : jour par application, semaine, phases
│   ├── tracks/              Pages communes des applications de suivi (jour, semaine)
│   ├── prayers/             Application Prières
│   ├── invocations/         Application Invocations (dont invocations personnelles)
│   ├── aumone/              Application Aumône
│   ├── jeune/               Application Jeûne : jour, semaine, suivi, rattrapage
│   ├── calendar/            Application Calendrier : mois hégirien, événements, conversion
│   ├── hijri/               Date hégirienne et décalage, communs à toutes les applications
│   ├── journal/             Application Journal : bilans du soir et de la semaine
│   ├── names/               Application 99 noms
│   ├── faith-degrees/       Mon degré de foi (77 branches)
│   ├── install/             Installation de l’application (PWA)
│   ├── adhkar/              Formules et compteur (onglet de l’application Invocations)
│   ├── library/             Bibliothèque
│   ├── reminders/           Rappels (notifications)
│   └── settings/            Réglages communs
├── shared/              Composants d’interface et utilitaires réutilisables
└── styles/              Jetons de design et styles de base
```

Applications :

- **Mon parcours** : *Parcours* (4 phases) relie les applications de suivi
  *Prières*, *Invocations*, *Coran*, *Étude*, *Aumône*, *Jeûne* et *Journal*. Chaque pratique de la feuille de route appartient à une application
  (`content/practices.ts`, champ `track`) ; la phase en cours décide de ce qui
  est à faire dans chacune.
  *Prières* regroupe tout ce qui touche à la prière (obligatoires, surérogatoires,
  horaires, rappels et vendredi) ; *Invocations* inclut les formules authentiques (ancienne
  application Dua) ; *Étude* inclut la bibliothèque.
- **Au quotidien** : *Calendrier* hégirien (mois en grille, événements de
  l’année, conversion de dates). La date hégirienne s’affiche aussi sur
  l’accueil et sous chaque navigation entre les jours.
- **Apprendre** : *99 noms*.

### Jeûne

Le calendrier hégirien est calculé par le navigateur (Umm al-Qurā, via
`Intl.DateTimeFormat`) ; un décalage de −2 à +2 jours, propre à l’appareil, suit
l’observation locale du croissant. `domain/hijri.ts` classe chaque jour :
Ramaḍān, jours interdits (deux fêtes, tashrīq), jours recommandés (lundi, jeudi,
jours blancs, ʿArafa, ʿĀshūrāʾ, Shawwāl…), avec mises en garde (vendredi seul,
veille de Ramaḍān). Le jeûne du jour est noté dans le journal (`jeune.type`) ;
les jours à rattraper et « Mes jeûnes » (lundi, jeudi, jours blancs, ʿArafa,
ʿĀshūrāʾ, six jours de Shawwāl) forment le document synchronisé `fasting`.
L’onglet *Suivi* compte les jeûnes prévus faits (`domain/fastingPlan.ts`) ; le
rappel « Jeûne demain » part la veille au soir d’un jeûne prévu
(`domain/fastingReminders.ts`), une seule fois même si plusieurs raisons se cumulent.

### Lire le Coran

Application `/lire` : 20 leçons (lettres, voyelles, mots), révision espacée, sourates
courtes mot par mot (1 et 93 à 114) et règles de tajwīd. La lecture, Ḥafṣ ou Warsh, se
choisit dans Réglages ; elle change le texte, la police, les leçons et les règles.

- Le texte est dans `content/reading/shortSurahs.json`, comparé entre deux éditions
  numériques. Les mots des leçons sont désignés par leur place (« 112:1:4 »), jamais recopiés.
- La prononciation (`domain/reading/transliterate.ts`) et les règles
  (`domain/reading/tajweed.ts`) sont déduites des signes du texte ; un test vérifie que
  chaque exemple illustre bien sa règle.
- Warsh : `content/reading/warshSurahs.json` est produit par `scripts/lecture-warsh.py` à
  partir de [quran-ws/quran-text](https://github.com/quran-ws/quran-text) (texte et police
  du Complexe du Roi Fahd, Médine ; alignement CC BY 4.0). Voie d’al-Azraq, versets
  numérotés selon le compte de Médine.
- La progression est le document synchronisé `reading` : exécuter
  `supabase/migrations/0006_lecture.sql` pour qu’elle suive le compte.
- Les lettres n’ont pas encore de son.

### Récitation du Coran

L’onglet *Écouter* de l’application Coran lit des fichiers `001.mp3` à `114.mp3`
(récitation d’Anas al-Malik, d’après les métadonnées ; 91 sourates présentes).
Les fichiers (1,1 Go) ne sont pas dans le dépôt :

- en développement, Vite sert le dossier `../quran/recitateur_x`, ou celui
  indiqué par `QURAN_AUDIO_DIR` ;
- en production, renseigner `VITE_QURAN_AUDIO_URL` avec l’adresse du dossier
  hébergé (stockage objet, CDN). Vérifier d’abord les droits de diffusion de
  l’enregistrement.

Choix principaux :

- **Dépôt abstrait (repository pattern)** : les pages ne savent pas où sont
  stockées les données. On passe du mode local au mode synchronisé sans toucher
  à l’interface.
- **Local d’abord** : chaque écriture est enregistrée sur l’appareil, puis envoyée
  au serveur. En cas de conflit, la version la plus récente gagne. L’application
  reste utilisable hors ligne.
- **Logique métier pure et testée** : `domain/progress.ts` ne dépend ni de React
  ni du stockage.
- **Contenu séparé du code** : ajouter une formule ou un livre se fait dans
  `src/content/`, et un test vérifie l’intégrité du contenu.
- **Découpage du code** : chaque page est un fichier JavaScript chargé à la
  demande ; React et Supabase sont dans des fichiers séparés mis en cache.

## Activer la synchronisation (Supabase)

1. Créer un projet gratuit sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécuter dans l’ordre les fichiers de
   `supabase/migrations/` : `0001_init.sql`, `0002_faith_assessments.sql`, puis
   `0003_sync_securise.sql` (heure serveur de chaque écriture, rejet des versions
   plus anciennes, limites de taille, accès réservé aux comptes connectés,
   suppression de son propre compte) et `0004_jeune.sql` (jours de jeûne à
   rattraper).
3. Dans **Authentication → URL Configuration** :
   - *Site URL* : `https://foi-pratique.vercel.app` ;
   - *Redirect URLs* : `https://foi-pratique.vercel.app/**` et, pour le
     développement, `http://localhost:5173/**`.
4. Dans **Authentication → Emails**, modèles *Magic Link* et *Confirm signup* :
   ajouter le code à usage unique, par exemple
   `<p>Ton code de connexion : <strong>{{ .Token }}</strong></p>`, à côté du lien
   `{{ .ConfirmationURL }}`. Le code permet de se connecter depuis l’application
   installée sur téléphone, où le lien s’ouvrirait dans le navigateur.
5. Copier `.env.example` en `.env.local` et renseigner `VITE_SUPABASE_URL` et
   `VITE_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API). Cette clé est
   publique : la sécurité repose sur les politiques RLS. Ne jamais utiliser la
   clé `secret` ni `service_role` dans l’application.

### Fonctionnement

- **Connexion** sans mot de passe : un code (et un lien) à usage unique par
  e-mail, flux PKCE (aucun jeton dans l’adresse).
- **Local d’abord** : tout s’enregistre sur l’appareil ; chaque modification
  entre dans une file d’attente gardée sur l’appareil, envoyée dès que le réseau
  le permet (même après une fermeture de l’application).
- **Réception incrémentale** : seules les lignes modifiées depuis le dernier
  passage sont téléchargées (colonne `synced_at`, heure serveur), au démarrage,
  au retour du réseau, au retour sur l’application et toutes les deux minutes.
- **Conflits** : la version la plus récente gagne ; le serveur ignore une
  écriture plus ancienne que la sienne.
- **Mode invité → compte** : à la connexion, ce qui a été saisi sur l’appareil
  est rattaché au compte.
- **Déconnexion** : ce qui reste est envoyé, puis les données du compte sont
  effacées de l’appareil. Possible aussi sur tous les appareils.
- **Suppression du compte** depuis la page Compte : le compte et toutes ses
  lignes sont supprimés du serveur.
- Synchronisés : journées, bilans, phase, évaluations, progression des 99 noms,
  invocations personnelles. Propres à chaque appareil : rappels, lieu des
  horaires de prière.

## Notifications application fermée (push)

Sans configuration, les rappels n'arrivent que tant que l'application est ouverte. Pour les recevoir application fermée, sur iPhone comme sur Android, il faut un petit serveur d'envoi : une fonction Supabase lancée chaque minute. Chaque appareil dépose dans Supabase son abonnement et le planning de ses 7 prochains jours (horaires de prière du lieu, jeûnes choisis, rappels personnels) ; la fonction envoie ce qui est dû.

Une fois, dans cet ordre :

1. **Migration** : exécuter `supabase/migrations/0005_push.sql` dans Supabase → SQL Editor (après 0001 à 0004).
2. **Clés VAPID** : sur ton ordinateur, `npx web-push generate-vapid-keys`. La clé *publique* va dans l'application, la clé *privée* uniquement dans Supabase. Ne les mets jamais dans le dépôt ni dans un message.
3. **Variable Vercel** : `VITE_VAPID_PUBLIC_KEY` = la clé publique, puis redéployer.
4. **Fonction** (avec la [CLI Supabase](https://supabase.com/docs/guides/cli), connectée à ton projet) :
   ```
   supabase secrets set VAPID_PUBLIC_KEY=… VAPID_PRIVATE_KEY=… VAPID_SUBJECT=mailto:ton@email CRON_SECRET=une-longue-phrase-au-hasard
   supabase functions deploy send-reminders --no-verify-jwt
   ```
   `--no-verify-jwt` est voulu : la fonction refuse tout appel qui ne porte pas le secret `CRON_SECRET`.
5. **Planification chaque minute** : Supabase → Database → Extensions, activer `pg_cron` et `pg_net`, puis dans SQL Editor (en remplaçant les deux valeurs ; ne pas enregistrer cette requête dans le dépôt) :
   ```sql
   select cron.schedule('send-reminders', '* * * * *', $$
     select net.http_post(
       url := 'https://TON-PROJET.supabase.co/functions/v1/send-reminders',
       headers := jsonb_build_object('x-cron-secret', 'LE-MEME-CRON_SECRET')
     );
   $$);
   ```
6. **Sur chaque téléphone** : installer l'application (iPhone : Partager → Sur l'écran d'accueil, iOS 16.4 ou plus), se connecter (page Compte), puis Rappels → « Activer application fermée ».

Limites : l'application doit être ouverte au moins une fois par semaine (elle prépare 7 jours) ; Android peut retarder un rappel en mode économie de batterie ; une notification en retard de plus de 15 minutes est abandonnée.

## Déployer

Vercel ou Netlify : importer le dépôt, commande de build `npm run build`,
dossier de sortie `dist`, et ajouter les deux variables `VITE_SUPABASE_*`.
Sur Vercel, choisir la visibilité `config` pour toutes les variables `VITE_*` :
Vercel refuse `secret` pour un préfixe public, puisque ces valeurs sont intégrées
au site et visibles par tous. Les vrais secrets (`VAPID_PRIVATE_KEY`,
`CRON_SECRET`, clé `service_role`) ne vont jamais sur Vercel, seulement dans
les secrets Supabase. Après tout changement de variable, redéployer : les
valeurs sont lues à la compilation.
L’application utilise des routes côté client : configurer la réécriture de toutes
les routes vers `index.html` (fichiers `vercel.json` et `public/_redirects`
fournis).

## Installer l’application (PWA)

Une fois le site déployé en HTTPS (Vercel, Netlify) :

- **Android (Chrome)** : menu ⋮ → « Installer l’application », ou le bouton
  « Installer » dans **Réglages** ;
- **iPhone / iPad (Safari)** : bouton Partager → « Sur l’écran d’accueil » ;
- **Ordinateur (Chrome, Edge)** : icône d’installation dans la barre d’adresse.

Le service worker (vite-plugin-pwa) met toute l’application en cache : elle
s’ouvre hors ligne, et les données sont synchronisées au retour du réseau.

## Mon degré de foi

Auto-évaluation sur les 77 branches de la foi, dans l’ordre d’al-Bayhaqī
(*Shuʿab al-Īmān*). Chaque branche a une explication, une référence et une
question ; la réponse va de « pas encore » à « bien ancré ». Les branches 26 à 30
et 59 (combat, frontières, butin, esclavage) ne sont pas évaluées
individuellement. Le regroupement en quatre thèmes est un choix de
présentation de l’application. L’outil sert à progresser : il ne mesure pas la
foi, que seul Allah connaît.

## Contenu à vérifier

Certaines formules du matin et du soir portent la mention « texte arabe à
vérifier » : leur texte complet doit être contrôlé sur une édition imprimée de
*La Citadelle du musulman* avant d’être diffusé.
