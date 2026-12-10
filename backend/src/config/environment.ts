import { isIP } from 'node:net'

export interface Environment {
  NODE_ENV: 'development' | 'test' | 'production'
  PORT: number
  HOST: string
  CORS_ORIGINS: string[]
  SWAGGER_ENABLED: boolean
  NOVAERP_DEMO_MODE: boolean
  NOVAERP_RUNTIME_URL?: string
  NOVAERP_NEON_RUNTIME_HOST?: string
}

function invalid(name: keyof Environment, requirement: string): never {
  throw new Error(`Configuración inválida en ${name}. ${requirement}`)
}

function parseOrigins(value: unknown): string[] {
  if (typeof value !== 'string') invalid('CORS_ORIGINS', 'Se espera una lista de orígenes HTTP(S).')
  if (!value.trim()) return []
  return [...new Set(value.split(',').map((item) => {
    const origin = item.trim()
    try {
      const url = new URL(origin)
      if (['http:', 'https:'].includes(url.protocol) && url.origin === origin) return origin
    } catch {
      // Only the name of the invalid setting is reported.
    }
    return invalid('CORS_ORIGINS', 'Usa orígenes HTTP(S) explícitos, sin rutas ni comodines.')
  }))]
}

export function validateEnvironment(raw: Record<string, unknown>): Environment {
  const mode = raw.NODE_ENV ?? 'development'
  if (mode !== 'development' && mode !== 'test' && mode !== 'production') {
    invalid('NODE_ENV', 'Usa development, test o production.')
  }

  const port = String(raw.PORT ?? '3000')
  if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    invalid('PORT', 'Introduce un entero de 1 a 65535.')
  }

  const host = raw.HOST ?? '127.0.0.1'
  if (typeof host !== 'string' || (host !== 'localhost' && !isIP(host))) {
    invalid('HOST', 'Usa localhost o una dirección IP.')
  }

  const demo = raw.NOVAERP_DEMO_MODE ?? 'false'
  if (demo !== 'true' && demo !== 'false') {
    invalid('NOVAERP_DEMO_MODE', 'Usa true o false.')
  }
  const swagger = raw.SWAGGER_ENABLED ?? String(mode === 'development')
  if (swagger !== 'true' && swagger !== 'false') invalid('SWAGGER_ENABLED', 'Usa true o false.')
  const defaultOrigins = mode === 'development' ? 'http://localhost:5173,http://127.0.0.1:5173' : ''

  const databaseUrl = raw.NOVAERP_RUNTIME_URL
  if (databaseUrl !== undefined && typeof databaseUrl !== 'string') {
    invalid('NOVAERP_RUNTIME_URL', 'Usa una URL PostgreSQL.')
  }

  const neonHost = raw.NOVAERP_NEON_RUNTIME_HOST
  if (neonHost !== undefined && typeof neonHost !== 'string') {
    invalid('NOVAERP_NEON_RUNTIME_HOST', 'Usa el nombre del host de Neon.')
  }
  return {
    ...(demo === 'false' && neonHost ? { NOVAERP_NEON_RUNTIME_HOST: neonHost } : {}),
    ...(demo === 'false' && databaseUrl ? { NOVAERP_RUNTIME_URL: databaseUrl } : {}),
    NODE_ENV: mode,
    PORT: Number(port),
    HOST: host,
    CORS_ORIGINS: parseOrigins(raw.CORS_ORIGINS ?? defaultOrigins),
    SWAGGER_ENABLED: demo === 'false' && swagger === 'true',
    NOVAERP_DEMO_MODE: demo === 'true',
  }
}
