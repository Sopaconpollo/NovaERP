import { spawn, type ChildProcess } from 'node:child_process'
import { once } from 'node:events'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

const backendDirectory = fileURLToPath(new URL('../../backend/', import.meta.url))

async function stopApi(api: ChildProcess) {
  if (api.pid === undefined || api.exitCode !== null || api.signalCode !== null) return
  const exited = once(api, 'exit')
  api.kill()
  await exited
}

test('comprueba NestJS real, reconexión, navegación por teclado y PWA offline', async ({
  page, context, baseURL,
}, testInfo) => {
  const apiOrigin = String(testInfo.config.metadata.apiOrigin)
  const healthUrl = apiOrigin + '/api/health'
  const apiStatus = page.getByRole('status', { name: 'Disponibilidad de la API' })
  const connectivity = page.getByRole('status', { name: 'Conectividad del navegador' })
  const retry = page.getByRole('button', { name: 'Volver a comprobar la API' })

  await expect(fetch(healthUrl)).rejects.toThrow()
  await page.goto('/')
  await expect(apiStatus).toContainText('No disponible')
  await expect(connectivity).toContainText('En línea')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const api = spawn(process.execPath, ['dist/src/main.js'], {
    cwd: backendDirectory,
    windowsHide: true,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      NOVAERP_DEMO_MODE: 'true',
      HOST: '127.0.0.1',
      PORT: new URL(apiOrigin).port,
      CORS_ORIGINS: baseURL,
      SWAGGER_ENABLED: 'true',
      NOVAERP_RUNTIME_URL: 'invalid-demo-guard-test',
    },
    stdio: ['ignore', 'inherit', 'inherit'],
  })

  let startupError: Error | undefined
  api.once('error', (error) => { startupError = error })

  try {
    await expect.poll(async () => {
      if (startupError) throw startupError
      if (api.exitCode !== null || api.signalCode !== null) {
        throw new Error('NestJS terminó antes de responder a la comprobación de salud.')
      }
      try {
        return (await fetch(healthUrl, { signal: AbortSignal.timeout(1000) })).status
      } catch {
        return 0
      }
    }, { timeout: 30_000 }).toBe(200)

    expect((await fetch(apiOrigin + '/api/docs')).status).toBe(404)
    expect((await fetch(apiOrigin + '/api/health', { method: 'POST' })).status).toBe(404)
    const manifest = await (await page.request.get('/manifest.webmanifest')).json()
    expect(manifest).toMatchObject({ name: 'NovaERP', display: 'standalone', start_url: '/' })
    await page.goto('/ventas')
    await expect(page.getByRole('heading', { level: 1, name: 'Ventas' })).toBeVisible()
    await page.goto('/')
    await page.evaluate(async () => { await navigator.serviceWorker.ready })
    await page.reload()
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
    await expect(apiStatus.getByText('Disponible', { exact: true })).toBeVisible()

    const checked = page.waitForResponse((response) => response.url() === healthUrl)
    await retry.focus()
    await page.keyboard.press('Enter')
    const response = await checked
    expect(response.status()).toBe(200)
    expect(response.headers()['cache-control']).toBe('no-store')
    expect(response.fromServiceWorker()).toBe(false)
    expect(await response.json()).toMatchObject({ status: 'ok', service: 'novaerp-api' })
    await expect(retry).toBeFocused()
    await expect(apiStatus.getByText('Disponible', { exact: true })).toBeVisible()

    const cacheEntries = await page.evaluate(async () => {
      const groups = await Promise.all((await caches.keys()).map(async (key) => (await caches.open(key)).keys()))
      return groups.flat().map((request) => new URL(request.url).pathname)
    })
    expect(cacheEntries).toContain('/index.html')
    expect(cacheEntries.filter((path) => /^\/api(?:\/|$)/i.test(path))).toEqual([])

    await stopApi(api)
    await retry.press('Enter')
    await expect(apiStatus).toContainText('No disponible')
    await expect(apiStatus.getByText('Disponible', { exact: true })).toHaveCount(0)
    await expect(connectivity).toContainText('En línea')

    await context.setOffline(true)
    await expect(connectivity).toContainText('Sin conexión')
    await expect(apiStatus).toContainText('No disponible')

    const menu = page.getByRole('button', { name: 'Abrir menú de navegación' })
    await menu.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Menú de navegación' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('link', { name: 'Ventas', exact: true }).press('Enter')
    await expect(page.getByRole('heading', { level: 1, name: 'Ventas' })).toBeVisible()
    await expect(page.getByRole('main')).toBeFocused()
    const offlinePage = await page.reload()
    expect(offlinePage?.fromServiceWorker()).toBe(true)
    await expect(page.getByRole('heading', { level: 1, name: 'Ventas' })).toBeVisible()
    await expect(page.goto('/api/health')).rejects.toThrow(/net::ERR_/)
  } finally {
    await stopApi(api)
  }
})

test('una segunda versión de la PWA espera confirmación antes de activarse', async ({ page }) => {
  const workerFile = fileURLToPath(new URL('../.playwright/dist/sw.js', import.meta.url))
  const worker = await readFile(workerFile, 'utf8')

  await page.goto('/')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)

  try {
    await writeFile(workerFile, worker + '\n// Nueva revisión local para la prueba de actualización.\n')
    await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update() })
    const update = page.getByRole('button', { name: 'Actualizar', exact: true })
    await expect(update).toBeVisible()
    expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state)).toBe('installed')
    const reloaded = page.waitForEvent('load')
    await update.click()
    await reloaded
    await expect(update).toHaveCount(0)
    expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting)).toBeNull()
  } finally {
    await writeFile(workerFile, worker)
  }
})
