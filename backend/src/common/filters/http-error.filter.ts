import { STATUS_CODES } from 'node:http'
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common'
import type { Request, Response } from 'express'

const safeMessages: Readonly<Partial<Record<number, string>>> = {
  400: 'Solicitud inválida',
  401: 'Autenticación requerida',
  403: 'Acceso denegado',
  404: 'Recurso no encontrado',
  413: 'La solicitud supera el tamaño permitido',
  500: 'Error interno del servidor',
}

// These literal prefixes are public; unknown URL segments are never echoed.
const publicApiSegments = new Set(['health', 'docs', 'docs-json', 'ruta-inexistente'])

function resolveErrorPath(request: Request): string {
  const route = request.route as { path?: unknown } | undefined
  if (typeof route?.path === 'string') return route.path

  const pathname = request.originalUrl.split('?', 1)[0]
  const segments = pathname.split('/')
  const apiPath = pathname.startsWith('/') && segments[1] === 'api'
  return segments.map((segment, index) => {
    if (!segment || (apiPath && index === 1)) return segment
    if (apiPath && index === 2 && publicApiSegments.has(segment)) return segment
    return ':redacted'
  }).join('/') || '/'
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name)

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp()
    const request = context.getRequest<Request>()
    const response = context.getResponse<Response<unknown, { requestId: string }>>()
    const statusCode = exception instanceof HttpException ? exception.getStatus() : 500
    const requestId = response.locals.requestId
    if (statusCode >= 500) this.logger.warn(`Error HTTP ${statusCode} (requestId: ${requestId})`)
    if (response.headersSent) {
      response.end()
      return
    }
    response.status(statusCode).json({
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'HTTP Error',
      message: safeMessages[statusCode] ?? (statusCode >= 500 ? safeMessages[500] : 'No se pudo procesar la solicitud'),
      path: resolveErrorPath(request),
      timestamp: new Date().toISOString(),
      requestId,
    })
  }
}
