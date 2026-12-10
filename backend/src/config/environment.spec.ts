import { validateEnvironment } from './environment'

describe('validateEnvironment', () => {
  it('uses loopback and local frontend origins in development', () => {
    expect(validateEnvironment({})).toEqual({
      NODE_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: 3000,
      CORS_ORIGINS: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      SWAGGER_ENABLED: true,
      NOVAERP_DEMO_MODE: false,
    })
  })

  it('disables Swagger and CORS by default in production', () => {
    expect(validateEnvironment({ NODE_ENV: 'production' })).toMatchObject({
      SWAGGER_ENABLED: false,
      CORS_ORIGINS: [],
    })
  })

  it('normalizes explicit valid settings', () => {
    expect(validateEnvironment({
      NODE_ENV: 'test',
      PORT: '65535',
      HOST: '::1',
      CORS_ORIGINS: ' https://app.example.test, https://app.example.test ',
      SWAGGER_ENABLED: 'true',
    })).toEqual({
      NODE_ENV: 'test',
      PORT: 65535,
      HOST: '::1',
      CORS_ORIGINS: ['https://app.example.test'],
      SWAGGER_ENABLED: true,
      NOVAERP_DEMO_MODE: false,
    })
  })

  it('keeps the demo configuration independent of persistence and Swagger', () => {
    const config = validateEnvironment({
      NODE_ENV: 'production', NOVAERP_DEMO_MODE: 'true', SWAGGER_ENABLED: 'true',
      NOVAERP_RUNTIME_URL: 'unexpected', NOVAERP_NEON_RUNTIME_HOST: 'unexpected',
    })
    expect(config).toMatchObject({ NOVAERP_DEMO_MODE: true, SWAGGER_ENABLED: false })
    expect(config).not.toHaveProperty('NOVAERP_RUNTIME_URL')
    expect(config).not.toHaveProperty('NOVAERP_NEON_RUNTIME_HOST')
  })

  it.each([
    ['NODE_ENV', 'secret-mode'],
    ['PORT', '65536'],
    ['PORT', '0'],
    ['PORT', '2.5'],
    ['HOST', 'https://localhost'],
    ['SWAGGER_ENABLED', '1'],
    ['NOVAERP_DEMO_MODE', 'enabled-on-accident'],
    ['CORS_ORIGINS', '*'],
    ['CORS_ORIGINS', 'https://user:secret@example.test'],
    ['CORS_ORIGINS', 'https://example.test/path'],
    ['CORS_ORIGINS', 'ftp://example.test'],
  ])('rejects invalid %s without including the value', (key, value) => {
    expect(() => validateEnvironment({ [key]: value })).toThrow(`Configuración inválida en ${key}.`)
    try {
      validateEnvironment({ [key]: value })
    } catch (error) {
      expect((error as Error).message).not.toContain(value === '0' || value === '1' ? `"${value}"` : value)
    }
  })
})
