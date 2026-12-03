type TenantActor =
  | { type: 'USER'; userId: string }
  | { type: 'SYSTEM' }

export interface TenantContext {
  companyId: string
  actor: TenantActor
  requestId?: string
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function validTenantContext(context: TenantContext): boolean {
  return uuid.test(context.companyId)
    && (context.requestId === undefined || uuid.test(context.requestId))
    && (context.actor.type === 'SYSTEM' || (context.actor.type === 'USER' && uuid.test(context.actor.userId)))
}
