import { validTenantContext } from './tenant-context'

const companyId = '12345678-1234-4234-8234-123456789abc'
const userId = '23456789-1234-4234-8234-123456789abc'

describe('tenant context validation', () => {
  it('accepts valid internal actors and request IDs', () => {
    expect(validTenantContext({ companyId, actor: { type: 'SYSTEM' } })).toBe(true)
    expect(validTenantContext({ companyId, actor: { type: 'USER', userId }, requestId: companyId })).toBe(true)
  })

  it('rejects malformed company, actor and request IDs', () => {
    expect(validTenantContext({ companyId: 'no', actor: { type: 'SYSTEM' } })).toBe(false)
    expect(validTenantContext({ companyId, actor: { type: 'USER', userId: 'no' } })).toBe(false)
    expect(validTenantContext({ companyId, actor: { type: 'SYSTEM' }, requestId: 'no' })).toBe(false)
  })
})
