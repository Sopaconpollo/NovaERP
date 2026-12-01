import { ApiProperty } from '@nestjs/swagger'

export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode!: number

  @ApiProperty({ example: 'Not Found' })
  error!: string

  @ApiProperty({ example: 'Recurso no encontrado' })
  message!: string

  @ApiProperty({
    example: '/api/ruta-inexistente',
    description: 'Ruta registrada o ruta solicitada con segmentos privados redactados y sin consulta',
  })
  path!: string

  @ApiProperty({ format: 'date-time' })
  timestamp!: string

  @ApiProperty({ format: 'uuid' })
  requestId!: string
}
