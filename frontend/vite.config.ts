import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { loadEnv } from 'vite'
import { resolveApiBaseUrl } from './src/lib/http-client.ts'

const config = defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
      ],
      manifest: {
        name: 'NovaERP',
        short_name: 'NovaERP',
        description:
          'Gestión empresarial y asistencia contable para pequeñas empresas colombianas.',
        lang: 'es-CO',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F8FAFC',
        theme_color: '#0F172A',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/node_modules/**/*', 'api/**'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api(?:[/?]|$)/i],
        cleanupOutdatedCaches: true,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})

export default defineConfig(({ mode, command, isPreview }) => {
  if (!isPreview && (command === 'build' || mode !== 'test')) {
    const { VITE_API_BASE_URL } = loadEnv(mode, process.cwd(), 'VITE_API_BASE_URL')
    resolveApiBaseUrl(VITE_API_BASE_URL, command === 'serve')
  }
  return config
})
