import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// The page colour, used for the status bar and the launch screen.
const pageColor = '#fafaf9'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Wait for the user to choose Reload, so an update never interrupts a workout being logged.
      registerType: 'prompt',
      // The workbox globPatterns below already precache the icons; listing them twice is noise.
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Forge',
        short_name: 'Forge',
        description: 'Forge, a personal workout logger.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: pageColor,
        background_color: pageColor,
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // The app shell: everything the build produces, so the app opens offline.
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // Any app route offline gets index.html, and React Router takes over.
        navigateFallback: '/index.html',
        // Only the Inter font is cached at runtime. The API and sign-in are never cached:
        // workouts must be current, and auth responses must not be stored.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-stylesheets' },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-files',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
