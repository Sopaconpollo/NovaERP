import { ForbiddenException, Injectable, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'
import { Prisma, PrismaClient } from '../generated/prisma/client'
import { TenantContext, validTenantContext } from './tenant-context'

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly client?: PrismaClient

  constructor() {
    const connectionString = process.env.NOVAERP_RUNTIME_URL
    if (process.env.NOVAERP_DEMO_MODE === 'true' || !connectionString) return
    try {
      const url = new URL(connectionString)
      const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
      const neon = url.hostname.endsWith('.neon.tech')
        && url.hostname === process.env.NOVAERP_NEON_RUNTIME_HOST
        && (!url.port || url.port === '5432') && !url.search
      if (!['postgres:', 'postgresql:'].includes(url.protocol)
        || !['novaerp_dev', 'novaerp_test'].includes(url.pathname.slice(1))
        || !['novaerp_runtime', 'novaerp_test_runtime'].includes(decodeURIComponent(url.username))
        || !(local || neon)
        || (url.pathname === '/novaerp_test') !== (url.username === 'novaerp_test_runtime')
        || url.search || url.hash || !url.password) throw new Error()
      this.client = new PrismaClient({
        adapter: new PrismaPg({
          connectionString,
          max: 5,
          connectionTimeoutMillis: neon ? 10000 : 2000,
          ...(neon ? { ssl: { rejectUnauthorized: true } } : {}),
        }),
      })
    } catch {
      throw new Error('Configuración inválida en NOVAERP_RUNTIME_URL. Usa la base, el host autorizado y el rol restringido de NovaERP.')
    }
  }

  async withTenantContext<T>(
    context: TenantContext,
    callback: (client: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    if (!validTenantContext(context)) throw new ForbiddenException('Contexto de empresa inválido')
    const client = this.client
    if (!client) throw new ServiceUnavailableException('Persistencia no configurada')
    const userId = context.actor.type === 'USER' ? context.actor.userId : ''
    return client.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT set_config('novaerp.company_id', ${context.companyId.toLowerCase()}, true),
        set_config('novaerp.actor_id', ${userId.toLowerCase()}, true),
        set_config('novaerp.actor_type', ${context.actor.type}, true),
        set_config('novaerp.request_id', ${context.requestId?.toLowerCase() ?? ''}, true)`
      const company = await tx.company.findFirst({ where: { id: context.companyId, status: 'ACTIVE' }, select: { id: true } })
      if (!company) throw new ForbiddenException('Contexto de empresa no autorizado')
      if (context.actor.type === 'USER') {
        const member = await tx.membership.findFirst({
          where: { companyId: context.companyId, userId, status: 'ACTIVE', user: { status: 'ACTIVE' } },
          select: { userId: true },
        })
        if (!member) throw new ForbiddenException('Contexto de empresa no autorizado')
      }
      return callback(tx)
    })
  }

  async onModuleDestroy(): Promise<void> {
    await this.client?.$disconnect()
  }
}
