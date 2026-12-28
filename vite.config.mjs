import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { brand } from './src/brand.ts'
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'brand',
      transformIndexHtml(html) {
        return html.replaceAll('__BRAND__', brand.name).replaceAll('__THEME__', brand.colors.navy)
      },
    },
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        id: '/',
        name: brand.name,
        short_name: brand.name,
        lang: 'en',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        theme_color: brand.colors.navy,
        background_color: brand.colors.navy,
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        clientsClaim: true,
      },
    }),
  ],
  test: { include: ['tests/unit/**/*.test.ts'] },
  build: { target: ['es2022', 'safari16.4'] },
})
