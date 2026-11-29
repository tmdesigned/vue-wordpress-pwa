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
        globIgnores: ['**/admin/**', '**/*.map', '**/manifest.json', 'img/uploads/**'],
        // Take control of open pages as soon as a new worker activates, so tabs stop
        // serving the previous deploy's cached app shell.
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/admin/]
      }
    })
  ],
  build: {
    sourcemap: true
  }
})
