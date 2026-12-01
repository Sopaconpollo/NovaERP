import { Injectable } from '@nestjs/common'
import { SERVICE_NAME, SERVICE_VERSION } from '../../config/service'
import { HealthResponseDto } from './dto/health-response.dto'

@Injectable()
export class HealthService {
  check(): HealthResponseDto {
    return {
      status: 'ok',
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      timestamp: new Date().toISOString(),
    }
  }
}
