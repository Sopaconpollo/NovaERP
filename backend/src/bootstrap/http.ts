import { randomUUID } from 'node:crypto'
import { HttpException, INestApplication, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { json, type NextFunction, type Request, type Response } from 'express'
import helmet from 'helmet'
import { HttpErrorFilter } from '../common/filters/http-error.filter'
import { ErrorResponseDto } from '../common/filters/error-response.dto'
import { Environment } from '../config/environment'
import { SERVICE_NAME, SERVICE_VERSION } from '../config/service'

export function configureHttp(app: INestApplication, config: ConfigService<Environment, true>): void {
  app.use((_req: Request, res: Response, next: NextFunction) => {
    const requestId = randomUUID()
    res.locals.requestId = requestId
    res.setHeader('X-Request-Id', requestId)
    next()
  })
  app.use(helmet())
  const origins = new Set(config.get('CORS_ORIGINS', { infer: true }))
  const demo = config.get('NOVAERP_DEMO_MODE', { infer: true })
  if (demo) {
    app.use((request: Request, response: Response, next: NextFunction) => {
      response.setHeader('Cache-Control', 'no-store')
      const requestedHeaders = request.get('Access-Control-Request-Headers')?.split(',')
      const preflight = request.method === 'OPTIONS'
        && (requestedHeaders?.every((header) => header.trim().toLowerCase() === 'accept') ?? true)
        && origins.has(request.get('Origin') ?? '')
        && request.get('Access-Control-Request-Method') === 'GET'
      if (request.path !== '/api/health' || (request.method !== 'GET' && !preflight)) {
        return next(new HttpException('Recurso no encontrado', 404))
      }
      next()
    })
  }
  app.enableCors({
    ...(demo ? { methods: ['GET'], allowedHeaders: ['Accept'], maxAge: 0 } : {}),
    origin: (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => callback(null, origin !== undefined && origins.has(origin)),
    credentials: false,
  })
  const parseJson = json({ limit: '100kb' })
  app.use((request: Request, response: Response, next: NextFunction) => {
    parseJson(request, response, (error?: unknown) => {
      const status = error && typeof error === 'object' && 'status' in error ? error.status : undefined
      if (typeof status === 'number' && Number.isInteger(status) && status >= 400 && status < 500) {
        return next(new HttpException('Solicitud inválida', status))
      }
      next(error)
    })
  })
  app.setGlobalPrefix('api')
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
    validationError: { target: false, value: false },
  }))
  app.useGlobalFilters(new HttpErrorFilter())

  if (config.get('SWAGGER_ENABLED', { infer: true })) {
    const options = new DocumentBuilder()
      .setTitle(SERVICE_NAME)
      .setDescription('Fundamentos HTTP de NovaERP. Los errores siguen ErrorResponseDto, incluidos 404 y 500.')
      .setVersion(SERVICE_VERSION)
      .build()
    SwaggerModule.setup('api/docs', app, () =>
      SwaggerModule.createDocument(app, options, { extraModels: [ErrorResponseDto] }),
    { jsonDocumentUrl: 'api/docs-json', raw: ['json'], swaggerOptions: { validatorUrl: null } })
  }
}
