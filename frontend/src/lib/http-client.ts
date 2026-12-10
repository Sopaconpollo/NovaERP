type ApiErrorKind = 'configuration' | 'http' | 'network' | 'timeout' | 'cancelled' | 'response'

export class ApiError extends Error {
  constructor(readonly kind: ApiErrorKind) {
    super(kind)
    this.name = 'ApiError'
  }
}

export function resolveApiBaseUrl(value: string | undefined, development: boolean): string {
  const base = value?.trim() || (development ? 'http://127.0.0.1:3000/api' : '/api')
  if (base === '/api' || base === '/api/') return '/api'

  try {
    const url = new URL(base)
    const host = url.hostname.replace(/\.$/, '')
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(host)
    if ((url.protocol === 'https:' || (url.protocol === 'http:' && loopback))
      && !url.username && !url.password && !url.search && !url.hash
      && host !== 'neon.tech' && !host.endsWith('.neon.tech')
      && (url.pathname === '/api' || url.pathname === '/api/')) {
      return url.origin + '/api'
    }
  } catch {
    // Report only an invalid configuration, never the supplied value.
  }
  throw new ApiError('configuration')
}

interface RequestOptions {
  signal?: AbortSignal
  timeoutMs?: number
}

export async function getApiJson<T>(
  path: string,
  decode: (payload: unknown) => T | undefined,
  { signal, timeoutMs = 5000 }: RequestOptions = {},
): Promise<T> {
  if (!/^[a-z\d_-]+(?:\/[a-z\d_-]+)*$/i.test(path)) throw new ApiError('configuration')
  const base = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL, import.meta.env.DEV)
  const controller = new AbortController()
  const cancel = () => controller.abort('cancelled')
  const timeout = setTimeout(() => controller.abort('timeout'), timeoutMs)
  signal?.addEventListener('abort', cancel, { once: true })

  try {
    if (signal?.aborted) cancel()
    controller.signal.throwIfAborted()
    const response = await fetch(base + '/' + path, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (!response.ok) throw new ApiError('http')

    const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    if (contentType !== 'application/json') throw new ApiError('response')
    const body = await response.text()
    let payload: unknown
    try {
      payload = JSON.parse(body)
    } catch {
      throw new ApiError('response')
    }
    controller.signal.throwIfAborted()
    const value = decode(payload)
    if (value === undefined) throw new ApiError('response')
    return value
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ApiError(controller.signal.reason === 'timeout' ? 'timeout' : 'cancelled')
    }
    if (error instanceof ApiError) throw error
    throw new ApiError('network')
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', cancel)
  }
}
