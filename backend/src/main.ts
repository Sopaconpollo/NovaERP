import 'reflect-metadata'
import { ConsoleLogger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import { configureHttp } from './bootstrap/http'
import { Environment } from './config/environment'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    abortOnError: false,
    logger: false,
  })
  try {
    const config = app.get<ConfigService<Environment, true>>(ConfigService)
    configureHttp(app, config)
    app.enableShutdownHooks()
    await app.listen(config.get('PORT', { infer: true }), config.get('HOST', { infer: true }))
    app.useLogger(new ConsoleLogger({ logLevels: ['log', 'warn'] }))
    process.stdout.write('API HTTP disponible\n')
  } catch (error) {
    await app.close()
    throw error
  }
}

void bootstrap().catch((error: unknown) => {
  const message = error instanceof Error && error.message.startsWith('Configuración inválida en ')
    ? error.message
    : 'No se pudo iniciar la API. Verifica la configuración y la disponibilidad del puerto.'
  process.stderr.write(message + '\n')
  process.exitCode = 1
})
