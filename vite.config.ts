import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// La version publiée comme page de test (VITE_ROUTER=hash) tourne dans un cadre
// qui refuse les service workers : l'installation n'y est donc pas activée.
const isArtifactBuild = process.env.VITE_ROUTER === 'hash';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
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
});
