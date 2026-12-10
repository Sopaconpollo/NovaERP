import { defineConfig } from '@playwright/test'

const frontendOrigin = 'http://127.0.0.1:4178'
const apiOrigin = 'http://127.0.0.1:3378'

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  outputDir: '.playwright/results',
  timeout: 90_000,
  use: {
    baseURL: frontendOrigin,
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    viewport: { width: 320, height: 800 },
    reducedMotion: 'reduce',
  },
  metadata: { apiOrigin },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js build --outDir .playwright/dist --emptyOutDir'
      + ' && node node_modules/vite/bin/vite.js preview --outDir .playwright/dist --host 127.0.0.1 --port 4178 --strictPort',
    url: frontendOrigin,
    env: { VITE_API_BASE_URL: apiOrigin + '/api' },
    reuseExistingServer: false,
  },
})
