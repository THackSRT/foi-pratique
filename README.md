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
├── content/             Contenu typé : phases, pratiques, adhkār, livres
├── domain/              Types et logique métier pure (scores, séries, indicateurs)
├── data/                Accès aux données
│   ├── repository.ts        Interface ProgressRepository
│   ├── localRepository.ts   Stockage dans le navigateur
│   ├── supabaseRepository.ts Stockage distant (Postgres + RLS)
│   ├── syncedRepository.ts  Local d’abord, puis synchronisation
│   └── createRepository.ts  Choix de l’implémentation selon la session
├── features/            Une fonctionnalité = ses pages, composants, hooks et styles
│   ├── auth/                Connexion par lien e-mail
│   ├── tracking/            Journée, semaine, parcours
│   ├── faith-degrees/       Mon degré de foi (77 branches)
│   ├── install/             Installation de l’application (PWA)
│   ├── adhkar/              Formules et compteur
│   ├── library/             Bibliothèque
│   └── settings/            Phase en cours, compte
├── shared/              Composants d’interface et utilitaires réutilisables
└── styles/              Jetons de design et styles de base
```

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
   `supabase/migrations/` (`0001_init.sql`, puis `0002_faith_assessments.sql`) :
   tables et politiques de sécurité (chaque utilisateur ne voit que ses données).
3. Dans **Authentication → URL Configuration**, ajouter l’adresse du site
   (par exemple `https://foi-pratique.vercel.app`) dans *Site URL* et
   *Redirect URLs*.
4. Copier `.env.example` en `.env.local` et renseigner `VITE_SUPABASE_URL` et
   `VITE_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API ; l'ancien nom `VITE_SUPABASE_ANON_KEY` marche aussi). La clé publique est
   publique : la sécurité repose sur les politiques RLS.

La connexion se fait par lien envoyé par e-mail, sans mot de passe.

## Déployer

Vercel ou Netlify : importer le dépôt, commande de build `npm run build`,
dossier de sortie `dist`, et ajouter les deux variables `VITE_SUPABASE_*`.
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
