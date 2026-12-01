import { HealthService } from './health.service'
import metadata from '../../../package.json'

describe('HealthService', () => {
  it('reports the service version and current UTC time', () => {
    const before = Date.now()
    const response = new HealthService().check()
    expect(response).toEqual({
      status: 'ok',
      service: 'novaerp-api',
      version: metadata.version,
      timestamp: expect.any(String),
    })
    const timestamp = new Date(response.timestamp)
    expect(timestamp.toISOString()).toBe(response.timestamp)
    expect(timestamp.getTime()).toBeGreaterThanOrEqual(before)
    expect(timestamp.getTime()).toBeLessThanOrEqual(Date.now())
  })
})
