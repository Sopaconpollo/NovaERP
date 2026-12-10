import { getApiJson } from '../../lib/http-client'

interface ApiHealth {
  status: 'ok'
  service: 'novaerp-api'
  version: string
  timestamp: string
}

function decodeHealth(payload: unknown): ApiHealth | undefined {
  if (typeof payload !== 'object' || payload === null) return
  const { status, service, version, timestamp } = payload as Record<string, unknown>
  if (status !== 'ok' || service !== 'novaerp-api' || typeof version !== 'string'
    || !/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(version) || typeof timestamp !== 'string') return

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime()) || date.toISOString() !== timestamp) return

  return { status, service, version, timestamp }
}

export function getApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  return getApiJson('health', decodeHealth, { signal })
}
