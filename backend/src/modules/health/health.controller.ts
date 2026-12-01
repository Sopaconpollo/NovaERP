import { Controller, Get, Header } from '@nestjs/common'
import { ApiInternalServerErrorResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { ErrorResponseDto } from '../../common/filters/error-response.dto'
import { HealthResponseDto } from './dto/health-response.dto'
import { HealthService } from './health.service'

@ApiTags('Salud')
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Comprueba que responde el proceso HTTP de NovaERP' })
  @ApiOkResponse({
    type: HealthResponseDto,
    headers: {
      'Cache-Control': { schema: { type: 'string', example: 'no-store' } },
      'X-Request-Id': { schema: { type: 'string', format: 'uuid' } },
    },
  })
  @ApiInternalServerErrorResponse({ type: ErrorResponseDto })
  check(): HealthResponseDto {
    return this.health.check()
  }
}
