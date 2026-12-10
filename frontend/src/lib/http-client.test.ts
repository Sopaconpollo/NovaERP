import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getApiHealth } from '../features/api-health/health-api'
import { getApiJson, resolveApiBaseUrl } from './http-client'

const health = {
  status: 'ok',
  service: 'novaerp-api',
  version: '0.1.0',
  timestamp: '2026-12-03T00:00:00.000Z',
}
const fetchRequest = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchRequest.mockReset()
  vi.stubGlobal('fetch', fetchRequest)
  vi.stubEnv('VITE_API_BASE_URL', '')
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function rejectOnAbort(signal: AbortSignal | null | undefined): Promise<never> {
  return new Promise((_, reject) => {
    signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
  })
}

describe('Configuración HTTP', () => {
  it('usa loopback en desarrollo y el mismo origen en el artefacto compilado', () => {
    expect(resolveApiBaseUrl(undefined, true)).toBe('http://127.0.0.1:3000/api')
    expect(resolveApiBaseUrl(undefined, false)).toBe('/api')
    expect(resolveApiBaseUrl('https://api.example.test/api/', false)).toBe('https://api.example.test/api')
  })

  it.each([
    '//api.example.test/api',
    'http://api.example.test/api',
    'https://user:password@api.example.test/api',
    'https://api.example.test/api?secret=example',
    'https://api.example.test/otra-ruta',
    'https://public.example.neon.tech./api',
  ])('rechaza una base no admitida (%s)', (base) => {
    expect(() => resolveApiBaseUrl(base, true)).toThrow('configuration')
  })

  it('impide que una ruta salga del prefijo API', async () => {
    await expect(getApiJson('../private', (value) => value)).rejects.toMatchObject({ kind: 'configuration' })
    expect(fetchRequest).not.toHaveBeenCalled()
  })
})

describe('Consulta de salud', () => {
  it('valida la respuesta y evita la caché, las credenciales y las redirecciones', async () => {
    fetchRequest.mockResolvedValue(Response.json({ ...health, extra: 'ignored' }))
    await expect(getApiHealth()).resolves.toEqual(health)
    expect(fetchRequest).toHaveBeenCalledWith('http://127.0.0.1:3000/api/health', expect.objectContaining({
      method: 'GET',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: expect.any(AbortSignal),
    }))
  })

  it.each([
    () => Response.json({ ...health, status: 'degraded' }),
    () => Response.json({ ...health, timestamp: '2026-02-30T00:00:00.000Z' }),
    () => Response.json({ ...health, service: 'other-service' }),
    () => new Response('{', { headers: { 'Content-Type': 'application/json' } }),
    () => new Response('<html>fallback</html>', { headers: { 'Content-Type': 'text/html' } }),
  ])('rechaza el contenido inesperado', async (response) => {
    fetchRequest.mockResolvedValue(response())
    await expect(getApiHealth()).rejects.toMatchObject({ kind: 'response' })
  })

  it('clasifica un error HTTP sin leer el cuerpo', async () => {
    const response = Response.json({ internal: 'private detail' }, { status: 503 })
    const body = vi.spyOn(response, 'text')
    fetchRequest.mockResolvedValue(response)
    await expect(getApiHealth()).rejects.toMatchObject({ kind: 'http', message: 'http' })
    expect(body).not.toHaveBeenCalled()
  })

  it('clasifica un fallo de red sin reflejar su mensaje original', async () => {
    fetchRequest.mockRejectedValue(new TypeError('private network detail'))
    await expect(getApiHealth()).rejects.toMatchObject({ kind: 'network', message: 'network' })
  })

  it('distingue un fallo de red durante la lectura de un JSON inválido', async () => {
    const response = Response.json(health)
    vi.spyOn(response, 'text').mockRejectedValue(new TypeError('interrupted stream'))
    fetchRequest.mockResolvedValue(response)
    await expect(getApiHealth()).rejects.toMatchObject({ kind: 'network', message: 'network' })
  })

  it('aplica el timeout también durante la lectura del cuerpo', async () => {
    vi.useFakeTimers()
    fetchRequest.mockImplementation(async (_, options) => {
      const response = Response.json(health)
      vi.spyOn(response, 'text').mockImplementation(() => rejectOnAbort(options?.signal))
      return response
    })
    const result = expect(getApiHealth()).rejects.toMatchObject({ kind: 'timeout' })
    await vi.advanceTimersByTimeAsync(5000)
    await result
    expect(fetchRequest.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('distingue la cancelación del tiempo de espera y retira el temporizador', async () => {
    vi.useFakeTimers()
    fetchRequest.mockImplementation((_, options) => rejectOnAbort(options?.signal))
    const controller = new AbortController()
    const result = expect(getApiHealth(controller.signal)).rejects.toMatchObject({ kind: 'cancelled' })
    controller.abort()
    await result
    expect(vi.getTimerCount()).toBe(0)
  })

  it('no envía una solicitud ya cancelada', async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(getApiHealth(controller.signal)).rejects.toMatchObject({ kind: 'cancelled' })
    expect(fetchRequest).not.toHaveBeenCalled()
  })
})
