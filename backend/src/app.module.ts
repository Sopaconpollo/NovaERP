import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { validateEnvironment } from './config/environment'
import { HealthModule } from './modules/health/health.module'

@Module({
  imports: [
    ConfigModule.forRoot({ validate: validateEnvironment, skipProcessEnv: true }),
    HealthModule,
  ],
})
export class AppModule {}
