import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * En développement seulement : sert la récitation du Coran depuis un dossier
 * local (QURAN_AUDIO_DIR, par défaut ../quran/recitateur_x) sous /quran-audio/,
 * sans copier 1 Go de fichiers dans le projet. Gère les requêtes par morceaux
 * (Range) pour pouvoir avancer dans une sourate.
 */
function quranAudioDev(): Plugin {
  const dir = path.resolve(process.env.QURAN_AUDIO_DIR ?? path.join(import.meta.dirname, '../quran/recitateur_x'));
  return {
    name: 'quran-audio-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/quran-audio', (req, res, next) => {
        const name = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\//, '');
        // Seuls les noms « 001.mp3 » à « 114.mp3 » sont servis : aucun accès au reste du disque.
        if (!/^\d{3}\.mp3$/.test(name)) return next();
        const file = path.join(dir, name);
        if (!existsSync(file)) {
          res.statusCode = 404;
          res.end();
          return;
        }
        const size = statSync(file).size;
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Accept-Ranges', 'bytes');
        const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
        if (range) {
          const start = range[1] ? Number(range[1]) : 0;
          const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
          if (start >= size || start > end) {
            res.statusCode = 416;
            res.setHeader('Content-Range', `bytes */${size}`);
            res.end();
            return;
          }
          res.statusCode = 206;
          res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
          res.setHeader('Content-Length', end - start + 1);
          createReadStream(file, { start, end }).pipe(res);
        } else {
          res.setHeader('Content-Length', size);
          createReadStream(file).pipe(res);
        }
      });
    },
  };
}

/**
 * Variables d'environnement publiques, sans préfixe VITE_, mêmes noms que dans
 * Supabase. Seules celles listées ici entrent dans le code envoyé au navigateur :
 * une clé secrète (SUPABASE_SERVICE_ROLE_KEY, VAPID_PRIVATE_KEY…) n'y entre jamais,
 * même présente dans l'environnement de build.
 * Valeur : noms acceptés, par ordre de préférence (les anciens noms VITE_ servent
 * le temps de renommer les variables chez l'hébergeur).
 */
const PUBLIC_ENV: Record<string, string[]> = {
  SUPABASE_URL: ['SUPABASE_URL', 'VITE_SUPABASE_URL'],
  // Supabase propose maintenant une clé « publishable » à la place de la clé « anon » : les deux marchent.
  SUPABASE_PUBLISHABLE_KEY: [
    'SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'VITE_SUPABASE_ANON_KEY',
  ],
  VAPID_PUBLIC_KEY: ['VAPID_PUBLIC_KEY', 'VITE_VAPID_PUBLIC_KEY'],
  SITE_URL: ['SITE_URL', 'VITE_SITE_URL'],
  QURAN_AUDIO_URL: ['QURAN_AUDIO_URL', 'VITE_QURAN_AUDIO_URL'],
  ROUTER: ['ROUTER', 'VITE_ROUTER'],
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Préfixe vide : lit toutes les variables (fichiers .env* et environnement), puis
  // ne garde que celles de PUBLIC_ENV.
  const all = loadEnv(mode, import.meta.dirname, '');
  const pick = (names: string[]) => names.map((n) => all[n]).find((v) => v !== undefined && v !== '');
  const publicEnv = Object.fromEntries(Object.entries(PUBLIC_ENV).map(([key, names]) => [key, pick(names)]));

  // La version publiée comme page de test (ROUTER=hash) tourne dans un cadre
  // qui refuse les service workers : l'installation n'y est donc pas activée.
  const isArtifactBuild = publicEnv.ROUTER === 'hash';

  return {
    define: Object.fromEntries(
      Object.entries(publicEnv).map(([key, value]) => [
        `import.meta.env.${key}`,
        value === undefined ? 'undefined' : JSON.stringify(value),
      ]),
    ),
    plugins: [
      react(),
      quranAudioDev(),
      VitePWA({
        disable: isArtifactBuild,
        // La nouvelle version prend la main dès qu'elle est téléchargée, et la page se
        // recharge dessus (voir src/app/pwa/registerServiceWorker.ts) : plus besoin de
        // réinstaller l'application à chaque mise à jour.
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
        manifest: {
          // Identité stable de l'application installée, indépendante de l'adresse de départ.
          id: '/',
          name: 'Foi & pratique',
          short_name: 'Foi & pratique',
          description: 'Suivre sa feuille de route spirituelle : prières, Coran, adhkār, étude et les 77 branches de la foi.',
          lang: 'fr',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#faf7f0',
          theme_color: '#1f5e4b',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Toute l'application est mise en cache : elle fonctionne hors ligne.
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          navigateFallback: '/index.html',
          // Gestion du toucher sur les notifications de rappel.
          importScripts: ['notification-sw.js'],
          cleanupOutdatedCaches: true,
          // La prononciation des noms n'est pas téléchargée d'avance (5 Mo) : elle est gardée
          // après la première écoute, pour fonctionner ensuite hors ligne. Les requêtes par
          // morceaux (Range) sont nécessaires à la lecture sur iPhone.
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/audio/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'audio-noms',
                rangeRequests: true,
                cacheableResponse: { statuses: [200] },
              },
            },
          ],
          // La nouvelle version s'active tout de suite et prend la main sur les pages ouvertes.
          skipWaiting: true,
          clientsClaim: true,
        },
      }),
    ],
    build: {
      rolldownOptions: {
        output: {
          // Bibliothèques tierces dans des fichiers séparés, mis en cache indépendamment du code de l'application.
          codeSplitting: {
            groups: [
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
              { name: 'vendor-supabase', test: /node_modules[\\/]@supabase[\\/]/ },
            ],
          },
        },
      },
    },
  };
});
