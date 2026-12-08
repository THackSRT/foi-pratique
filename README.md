# Foi & pratique

Application web pour suivre une feuille de route spirituelle en quatre phases
(Fondations, Consolidation, Approfondissement, Vers l’iḥsān) : grille du jour,
bilan de la semaine, indicateurs de passage de phase, adhkār avec compteur et
bibliothèque de livres.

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
2. Dans **SQL Editor**, exécuter `supabase/migrations/0001_init.sql` (tables et
   politiques de sécurité : chaque utilisateur ne voit que ses données).
3. Dans **Authentication → URL Configuration**, ajouter l’adresse du site
   (par exemple `https://foi-pratique.vercel.app`) dans *Site URL* et
   *Redirect URLs*.
4. Copier `.env.example` en `.env.local` et renseigner `VITE_SUPABASE_URL` et
   `VITE_SUPABASE_ANON_KEY` (Project Settings → API). La clé « anon » est
   publique : la sécurité repose sur les politiques RLS.

La connexion se fait par lien envoyé par e-mail, sans mot de passe.

## Déployer

Vercel ou Netlify : importer le dépôt, commande de build `npm run build`,
dossier de sortie `dist`, et ajouter les deux variables `VITE_SUPABASE_*`.
L’application utilise des routes côté client : configurer la réécriture de toutes
les routes vers `index.html` (fichiers `vercel.json` et `public/_redirects`
fournis).

## Contenu à vérifier

Certaines formules du matin et du soir portent la mention « texte arabe à
vérifier » : leur texte complet doit être contrôlé sur une édition imprimée de
*La Citadelle du musulman* avant d’être diffusé.
