import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Keep the existing SCSS source compatible with the sass@1 API
        api: 'modern-compiler'
      }
    }
  },
  plugins: [
    vue(),
    VitePWA({
      // Service worker is generated at dist/service-worker.js, matching the old Vue CLI output
      filename: 'service-worker.js',
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: false,
      // Keep the same caching rules as the previous vue.config.js
      workbox: {
        // App shell only (as Vue CLI precached); post images are fetched at runtime.
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        // Never precache the CMS admin or source maps; the admin must always load fresh.
        globIgnores: ['**/admin/**', '**/*.map', '**/manifest.json', 'img/uploads/**', 'demos/**'],
        // Take control of open pages as soon as a new worker activates, so tabs stop
        // serving the previous deploy's cached app shell.
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/admin/],
        // Post markdown is fetched at runtime by Post.vue. Cache each file as it is
        // loaded so previously read posts work offline, capped to the most recent 100.
        // Cross-origin entries (fonts, Font Awesome) are opaque, so they use status 0.
        runtimeCaching: [
          {
            urlPattern: /\/content\/posts\/.+\.md$/,
            // NetworkFirst refreshes the stored copy from every successful online
            // response and falls back to it only when offline.
            handler: 'NetworkFirst',
            options: {
              cacheName: 'post-markdown',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 100 },
              cacheableResponse: { statuses: [200] }
            }
          },
          {
            // Post featured images and other uploads (excluded from precache).
            urlPattern: /\/img\/uploads\/.+/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'post-images',
              expiration: { maxEntries: 200 },
              cacheableResponse: { statuses: [0, 200] }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          },
          {
            urlPattern: /^https:\/\/cdnjs\.cloudflare\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cdn-assets',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ]
      }
    })
  ],
  build: {
    sourcemap: true
  }
})
