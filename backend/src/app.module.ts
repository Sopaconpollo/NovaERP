import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { validateEnvironment } from './config/environment'
import { DatabaseModule } from './database/database.module'
import { HealthModule } from './modules/health/health.module'

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: ['.env.local', '.env'], validate: validateEnvironment, skipProcessEnv: true }),
    HealthModule,
    DatabaseModule,
  ],
})
export class AppModule {}
