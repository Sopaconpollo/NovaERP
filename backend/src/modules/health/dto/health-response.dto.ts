import { ApiProperty } from '@nestjs/swagger'
import { SERVICE_NAME, SERVICE_VERSION } from '../../../config/service'

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok'] })
  status!: 'ok'

  @ApiProperty({ example: SERVICE_NAME })
  service!: string

  @ApiProperty({ example: SERVICE_VERSION })
  version!: string

  @ApiProperty({ format: 'date-time' })
  timestamp!: string
}
