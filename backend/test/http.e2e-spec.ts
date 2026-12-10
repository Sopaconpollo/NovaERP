import 'reflect-metadata'
import { Body, Controller, Get, HttpException, Logger, Post } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestExpressApplication } from '@nestjs/platform-express'
import { Test } from '@nestjs/testing'
import { IsString } from 'class-validator'
import { Server } from 'node:http'
import request from 'supertest'
import metadata from '../package.json'
import { AppModule } from '../src/app.module'
import { configureHttp } from '../src/bootstrap/http'
import { Environment, validateEnvironment } from '../src/config/environment'

class ValidationFixtureDto {
  @IsString()
  label!: string
}

@Controller('fixture')
class HttpFixtureController {
  @Get('unexpected/:id')
  unexpected(): never {
    throw new Error('internal-private-marker')
  }

  @Get('known')
  known(): never {
    throw new HttpException('internal-private-marker', 429)
  }

  @Post()
  validate(@Body() body: ValidationFixtureDto): { transformed: boolean } {
    return { transformed: body instanceof ValidationFixtureDto }
  }
}

const allowedOrigin = 'http://localhost:5173'
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/

async function createApp(swagger: boolean, demo = false): Promise<NestExpressApplication> {
  const config = new ConfigService<Environment, true>(validateEnvironment({
    NODE_ENV: 'test',
    CORS_ORIGINS: allowedOrigin,
    SWAGGER_ENABLED: String(swagger),
    NOVAERP_DEMO_MODE: String(demo),
  }))
  const module = await Test.createTestingModule({
    imports: [AppModule],
    controllers: [HttpFixtureController],
  }).overrideProvider(ConfigService).useValue(config).compile()
  const app = module.createNestApplication<NestExpressApplication>({ bodyParser: false, logger: false })
  configureHttp(app, config)
  await app.init()
  return app
}

describe('HTTP de demostración', () => {
  let app: NestExpressApplication
  let server: Server

  beforeAll(async () => {
    app = await createApp(true, true)
    server = app.getHttpServer() as Server
  })
  afterAll(async () => { await app?.close() })

  it('solo sirve salud y el preflight GET desde el origen configurado', async () => {
    await request(server).get('/api/health').set('Origin', allowedOrigin)
      .expect(200).expect('Cache-Control', 'no-store').expect('Access-Control-Allow-Origin', allowedOrigin)
    await request(server).options('/api/health').set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'Accept')
      .expect(204).expect('Access-Control-Allow-Methods', 'GET')
      .expect('Access-Control-Allow-Headers', 'Accept')
    await request(server).get('/api/health').set('Origin', 'https://denied.example.test')
      .expect(200).expect((response) => expect(response.headers['access-control-allow-origin']).toBeUndefined())
  })

  it('rechaza Swagger, controladores adicionales y métodos fuera de la lista', async () => {
    await request(server).get('/api/docs').expect(404)
    await request(server).get('/api/docs-json').expect(404)
    await request(server).get('/api/fixture/known').expect(404)
    await request(server).post('/api/health').expect(404)
    await request(server).head('/api/health').expect(404)
    await request(server).put('/api/health').expect(404)
    await request(server).patch('/api/health').expect(404)
    await request(server).delete('/api/health').expect(404)
    await request(server).get('/api/health/').expect(404)
    await request(server).get('/API/HEALTH').expect(404)
    await request(server).get('/api/%68ealth').expect(404)
    await request(server).options('/api/health').expect(404)
    await request(server).options('/api/health/').set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'GET').expect(404)
    await request(server).options('/API/HEALTH').set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'GET').expect(404)
    await request(server).options('/api/health').set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'Authorization').expect(404)
    await request(server).options('/api/health').set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'POST').expect(404)
    await request(server).options('/api/health').set('Origin', 'https://denied.example.test')
      .set('Access-Control-Request-Method', 'GET').expect(404)
  })
})

describe('NovaERP HTTP', () => {
  let app: NestExpressApplication
  let server: Server

  beforeAll(async () => {
    app = await createApp(true)
    server = app.getHttpServer() as Server
  })
  afterAll(async () => { await app?.close() })

  it('returns process health, no-store, a server-generated ID and Helmet headers', async () => {
    const response = await request(server).get('/api/health')
      .set('X-Request-Id', 'client-supplied')
      .expect(200)
      .expect('Cache-Control', 'no-store')
      .expect('X-Content-Type-Options', 'nosniff')
      .expect('Content-Security-Policy', /default-src 'self'/)
    expect(response.headers['x-request-id']).toMatch(uuid)
    expect(response.body).toEqual({
      status: 'ok', service: 'novaerp-api', version: metadata.version, timestamp: expect.any(String),
    })
    const body = response.body as { timestamp: string }
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp)
  })

  it.each([
    ['/api/ruta-inexistente', 404, 'Not Found', 'Recurso no encontrado', '/api/ruta-inexistente'],
    ['/api/ruta-inexistente?secret=private-query', 404, 'Not Found', 'Recurso no encontrado', '/api/ruta-inexistente'],
    ['/api/ruta-inexistente/private-slug', 404, 'Not Found', 'Recurso no encontrado', '/api/ruta-inexistente/:redacted'],
    ['/api/private-slug/%70rivate-encoded', 404, 'Not Found', 'Recurso no encontrado', '/api/:redacted/:redacted'],
    ['/api/fixture/unexpected/private-slug?secret=private-query', 500, 'Internal Server Error', 'Error interno del servidor', '/api/fixture/unexpected/:id'],
    ['/api/fixture/known', 429, 'Too Many Requests', 'No se pudo procesar la solicitud', '/api/fixture/known'],
  ])('normalizes errors for %s without leaking details', async (url, status, error, message, path) => {
    const response = await request(server).get(url).expect(status)
    expect(response.headers['x-request-id']).toMatch(uuid)
    expect(response.body).toEqual({
      statusCode: status, error, message, path, timestamp: expect.any(String),
      requestId: response.headers['x-request-id'],
    })
    const body = response.body as { timestamp: string }
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp)
    expect(response.text).not.toMatch(/private-query|private-slug|private-encoded|%70rivate|internal-private-marker|stack/)
  })

  it('ignores supplied identifiers and never reuses an ID across requests', async () => {
    const supplied = '702e7191-e588-44e8-babf-db9f0a424d96'
    const first = await request(server).get('/api/ruta-inexistente').set('X-Request-Id', supplied).expect(404)
    const second = await request(server).get('/api/ruta-inexistente').set('X-Request-Id', supplied).expect(404)
    for (const response of [first, second]) {
      expect(response.headers['x-request-id']).toMatch(uuid)
      expect(response.body).toHaveProperty('requestId', response.headers['x-request-id'])
      expect(response.text).not.toContain(supplied)
    }
    expect(first.headers['x-request-id']).not.toBe(second.headers['x-request-id'])
  })

  it('uses only the server ID for logs and responses when the client sends a malformed ID', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {})
    try {
      const response = await request(server).get('/api/fixture/unexpected/private-slug')
        .set('X-Request-Id', 'invalid\tclient-marker')
        .expect(500)
      const requestId = response.headers['x-request-id'] as string
      expect(requestId).toMatch(uuid)
      expect(response.body).toHaveProperty('requestId', requestId)
      expect(response.text).not.toContain('client-marker')
      expect(warn.mock.calls).toEqual([[`Error HTTP 500 (requestId: ${requestId})`]])
    } finally {
      warn.mockRestore()
    }
  })

  it('allows an explicit origin and omits CORS headers on denied origins', async () => {
    await request(server).options('/api/health').set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'GET')
      .expect(204).expect('Access-Control-Allow-Origin', allowedOrigin)
    const denied = await request(server).get('/api/health').set('Origin', 'https://denied.example.test').expect(200)
    expect(denied.headers['access-control-allow-origin']).toBeUndefined()
    const allowed = await request(server).get('/api/health').set('Origin', allowedOrigin).expect(200)
    expect(allowed.headers['access-control-allow-credentials']).toBeUndefined()
  })

  it('transforms a DTO and rejects unknown properties and implicit conversion', async () => {
    await request(server).post('/api/fixture').send({ label: 'test' }).expect(201, { transformed: true })
    const unknown = await request(server).post('/api/fixture').send({ label: 'test', privateField: 'secret' }).expect(400)
    expect(unknown.text).not.toMatch(/privateField|secret/)
    await request(server).post('/api/fixture').send({ label: 42 }).expect(400)
  })

  it('normalizes malformed JSON and enforces the body limit', async () => {
    const malformed = await request(server).post('/api/fixture').type('json').send('{"token": "private",').expect(400)
    expect(malformed.text).not.toContain('private')
    await request(server).post('/api/fixture').send({ label: 'x'.repeat(105 * 1024) }).expect(413)
  })

  it('serves Swagger UI and the OpenAPI contract with security headers', async () => {
    await request(server).get('/api/docs').expect(200).expect('Content-Type', /html/)
      .expect('Content-Security-Policy', /script-src 'self'/)
    await request(server).get('/api/docs/swagger-ui-init.js').expect(200)
    const spec = await request(server).get('/api/docs-json').expect(200)
    expect(spec.body).toMatchObject({
      info: { title: 'novaerp-api', version: metadata.version },
      paths: { '/api/health': { get: { responses: { 200: {}, 500: {} } } } },
      components: { schemas: { HealthResponseDto: {}, ErrorResponseDto: {} } },
    })
  })

  it('removes Swagger UI and JSON when disabled', async () => {
    const disabled = await createApp(false)
    try {
      const disabledServer = disabled.getHttpServer() as Server
      await request(disabledServer).get('/api/docs').expect(404)
      await request(disabledServer).get('/api/docs-json').expect(404)
      await request(disabledServer).get('/api/health').expect(200)
    } finally {
      await disabled.close()
    }
  })
})
