import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      injectRegister: 'script',
      registerType: 'prompt',
      manifest: {
        id: '/app',
        name: 'Forge',
        short_name: 'Forge',
        lang: 'pt-BR',
        start_url: '/app',
        scope: '/',
        display: 'standalone',
        background_color: '#0B0B0B',
        theme_color: '#0B0B0B',
        icons: [
          { src: '/icons/forge-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/forge-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{html,js,css,svg,webp,png,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackAllowlist: [/^\/$/, /^\/app(?:\/|$)/],
      },
    }),
  ],
  server: { host: '127.0.0.1', strictPort: true },
})
