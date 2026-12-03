import { ForbiddenException } from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { Pool, PoolClient } from 'pg'
import { DatabaseService } from '../../src/database/database.service'
import type { TenantContext } from '../../src/database/tenant-context'

const directHost = process.env.NOVAERP_TEST_DIRECT_HOST
const pooledHost = directHost?.replace(/^([^.]+)/, '$1-pooler')
const marker = process.env.NOVAERP_TEST_MARKER

function testUrl(name: string, role: string, host: string | undefined): string {
  const value = process.env[name]
  try {
    if (value) {
      const url = new URL(value)
      if (['postgres:', 'postgresql:'].includes(url.protocol)
        && process.env.NOVAERP_TEST_ENABLED === '1' && marker
        && host && url.hostname === host && url.hostname.endsWith('.neon.tech')
        && (!url.port || url.port === '5432')
        && url.pathname === '/novaerp_test' && url.username === role
        && url.password && !url.search && !url.hash) return value
    }
  } catch {
    // Do not echo the original connection string.
  }
  throw new Error(`Configura ${name} para novaerp_test con el rol indicado en database/README.md.`)
}

describe.each([
  ['directa', 'NOVAERP_TEST_URL', directHost],
  ['agrupada', 'NOVAERP_TEST_POOLED_URL', pooledHost],
])('Aislamiento en PostgreSQL real (%s)', (mode, runtimeVariable, host) => {
  const a = randomUUID()
  const b = randomUUID()
  const [ua, ub, uc, inactive, disabled] = Array.from({ length: 5 }, () => randomUUID())
  const previousRuntime = process.env.NOVAERP_RUNTIME_URL
  const previousHost = process.env.NOVAERP_NEON_RUNTIME_HOST
  let owner: Pool
  let runtime: Pool
  let service: DatabaseService
  let seeded = false

  async function inPg<T>(company: string, fn: (db: PoolClient) => Promise<T>, commit = true): Promise<T> {
    const db = await runtime.connect()
    try {
      await db.query('BEGIN')
      await db.query("SELECT set_config('novaerp.company_id', $1, true), set_config('novaerp.actor_type', 'SYSTEM', true), set_config('novaerp.actor_id', '', true), set_config('novaerp.request_id', '', true)", [company])
      const result = await fn(db)
      await db.query(commit ? 'COMMIT' : 'ROLLBACK')
      return result
    } catch (error) {
      await db.query('ROLLBACK')
      throw error
    } finally {
      db.release()
    }
  }

  const user = (companyId: string, userId: string): TenantContext => ({ companyId, actor: { type: 'USER', userId } })
  const system = (companyId: string): TenantContext => ({ companyId, actor: { type: 'SYSTEM' } })

  beforeAll(async () => {
    const ownerUrl = testUrl('NOVAERP_TEST_MIGRATION_URL', 'novaerp_migrate', directHost)
    const runtimeUrl = testUrl(runtimeVariable, 'novaerp_test_runtime', host)
    owner = new Pool({ connectionString: ownerUrl, max: 1, connectionTimeoutMillis: 10000, ssl: { rejectUnauthorized: true } })
    runtime = new Pool({ connectionString: runtimeUrl, max: 1, connectionTimeoutMillis: 10000, ssl: { rejectUnauthorized: true } })
    process.env.NOVAERP_RUNTIME_URL = runtimeUrl
    process.env.NOVAERP_NEON_RUNTIME_HOST = host
    for (const pool of [owner, runtime]) {
      const result = await pool.query('SELECT marker::text FROM novaerp_test_guard.identity')
      if (result.rows.length !== 1 || result.rows[0].marker !== marker) {
        throw new Error('Identidad de la base de pruebas no autorizada.')
      }
    }
    service = new DatabaseService()
    const db = await owner.connect()
    try {
      await db.query('BEGIN')
      await db.query("INSERT INTO companies (id, name) VALUES ($1,'Fixture A'),($2,'Fixture B')", [a,b])
      for (const id of [ua,ub,uc,inactive,disabled]) {
        await db.query('INSERT INTO users (id,email,status) VALUES ($1,$2,$3)', [id, `  ${id.toUpperCase()}@EXAMPLE.TEST  `, id === disabled ? 'INACTIVE' : 'ACTIVE'])
      }
      await db.query("INSERT INTO memberships (company_id,user_id,role,status) VALUES ($1,$3,'OWNER','ACTIVE'),($2,$4,'OWNER','ACTIVE'),($1,$5,'VIEWER','ACTIVE'),($2,$5,'VIEWER','ACTIVE'),($1,$6,'VIEWER','INACTIVE'),($1,$7,'VIEWER','ACTIVE')", [a,b,ua,ub,uc,inactive,disabled])
      await db.query("INSERT INTO audit_events (company_id,actor_type,action,entity_type) VALUES ($1,'SYSTEM','fixture','Company'),($2,'SYSTEM','fixture','Company')", [a,b])
      await db.query('COMMIT')
      seeded = true
    } catch (error) {
      await db.query('ROLLBACK')
      throw error
    } finally {
      db.release()
    }
  })

  afterAll(async () => {
    try {
      if (seeded) {
        const db = await owner.connect()
        try {
          await db.query('BEGIN')
          await db.query('DELETE FROM audit_events WHERE company_id = ANY($1::uuid[])', [[a,b]])
          await db.query('DELETE FROM memberships WHERE company_id = ANY($1::uuid[])', [[a,b]])
          await db.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [[ua,ub,uc,inactive,disabled]])
          await db.query('DELETE FROM companies WHERE id = ANY($1::uuid[])', [[a,b]])
          await db.query('COMMIT')
        } catch (error) {
          await db.query('ROLLBACK')
          throw error
        } finally { db.release() }
      }
    } finally {
      if (previousRuntime === undefined) delete process.env.NOVAERP_RUNTIME_URL
      else process.env.NOVAERP_RUNTIME_URL = previousRuntime
      if (previousHost === undefined) delete process.env.NOVAERP_NEON_RUNTIME_HOST
      else process.env.NOVAERP_NEON_RUNTIME_HOST = previousHost
      await Promise.all([service?.onModuleDestroy(), runtime?.end(), owner?.end()])
    }
  })

  it('uses a restricted login without ownership, DDL, role membership or bypass', async () => {
    const result = await runtime.query(`SELECT current_user AS role, current_database() AS db,
      r.rolsuper, r.rolbypassrls, r.rolcreatedb, r.rolcreaterole,
      pg_has_role('novaerp_migrate','MEMBER') AS migrator,
      pg_has_role('neon_superuser','MEMBER') AS admin,
      has_schema_privilege('public','CREATE') AS ddl,
      EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public' AND tableowner=current_user) AS owns
      FROM pg_roles r WHERE r.rolname=current_user`)
    expect(result.rows[0]).toEqual({
      role: 'novaerp_test_runtime', db: 'novaerp_test', rolsuper: false, rolbypassrls: false,
      rolcreatedb: false, rolcreaterole: false, migrator: false, admin: false, ddl: false, owns: false,
    })
  })

  it('applies row isolation and denies missing or malformed context at the database', async () => {
    expect((await runtime.query('SELECT id FROM companies')).rows).toEqual([])
    expect(await inPg('invalid', async db => (await db.query('SELECT id FROM companies')).rows)).toEqual([])
    expect(await inPg(a, async db => (await db.query('SELECT id FROM companies')).rows)).toEqual([{ id: a }])
    expect(await inPg(a, async db => (await db.query('SELECT company_id FROM audit_events WHERE company_id=$1', [b])).rows)).toEqual([])
  })

  it('prevents cross-tenant inserts, membership escalation, updates, deletes and truncate', async () => {
    await expect(inPg(a, db => db.query("INSERT INTO audit_events (company_id,actor_type,action,entity_type) VALUES ($1,'SYSTEM','probe','Company')",[b]), false)).rejects.toMatchObject({code:'42501', message: expect.stringContaining('row-level security')})
    const attempts: [string, string[]][] = [
      ["INSERT INTO memberships (company_id,user_id,role) VALUES ($1,$2,'ADMIN')",[a,ub]],
      ["INSERT INTO companies (name) VALUES ('forbidden')",[]],
      ["INSERT INTO users (email) VALUES ('forbidden@example.test')",[]],
      ["UPDATE memberships SET role='OWNER' WHERE user_id=$1",[uc]],
      ["UPDATE audit_events SET action='changed' WHERE company_id=$1",[a]],
      ["UPDATE audit_events SET company_id=$1 WHERE company_id=$2",[b,a]],
      ["UPDATE companies SET name='changed' WHERE id=$1",[b]],
      ["DELETE FROM audit_events WHERE company_id=$1",[b]],
      ["DELETE FROM audit_events WHERE company_id=$1",[a]],
      ['TRUNCATE audit_events',[]],
      ['SET ROLE novaerp_migrate',[]],
      ['ALTER TABLE companies DISABLE ROW LEVEL SECURITY',[]],
    ]
    await expect(inPg(a, db => db.query('SET ROLE neon_superuser'), false)).rejects.toMatchObject({
      code: 'XX000', message: 'It is not allowed to change role to neon_superuser',
    })
    for (const [sql, args] of attempts) {
      await expect(inPg(a, db => db.query(sql,args), false)).rejects.toMatchObject({code:'42501'})
    }
  })

  it('rejects cross-company actor references and inconsistent actors at the database', async () => {
    const insert = 'INSERT INTO audit_events (company_id,actor_user_id,actor_type,action,entity_type) VALUES ($1,$2,$3,$4,$5)'
    await expect(owner.query(insert,[a,ub,'USER','probe','Company'])).rejects.toMatchObject({code:'23503'})
    await expect(owner.query(insert,[a,null,'USER','probe','Company'])).rejects.toMatchObject({code:'23514'})
    await expect(owner.query(insert,[a,ua,'SYSTEM','probe','Company'])).rejects.toMatchObject({code:'23514'})
  })

  it('normalizes emails and enforces uniqueness without granting the global directory', async () => {
    expect((await owner.query('SELECT email FROM users WHERE id=$1',[ua])).rows).toEqual([{email:`${ua}@example.test`}])
    await expect(owner.query('INSERT INTO users (email) VALUES ($1)',[` ${ua.toUpperCase()}@EXAMPLE.TEST `])).rejects.toMatchObject({code:'23505'})
    await expect(inPg(a, db => db.query('SELECT email FROM users'))).rejects.toMatchObject({code:'42501'})
    expect(await inPg(a, async db => (await db.query('SELECT id FROM users')).rows)).toEqual([])
  })

  it('checks user and membership status independently and accepts dual membership', async () => {
    for (const context of [user(a,ub),user(a,inactive),user(a,disabled),user('invalid',ua)]) {
      await expect(service.withTenantContext(context, tx => tx.company.findMany())).rejects.toBeInstanceOf(ForbiddenException)
    }
    expect((await service.withTenantContext(user(a,ua), tx => tx.company.findMany())).map(x=>x.id)).toEqual([a])
    const [first,second] = await Promise.all([
      service.withTenantContext(user(a,uc), tx => tx.company.findMany()),
      service.withTenantContext(user(b,uc), tx => tx.company.findMany()),
    ])
    expect(first.map(x=>x.id)).toEqual([a])
    expect(second.map(x=>x.id)).toEqual([b])
  })

  it('supports authorized append and clears context on reused connections after commit and rollback', async () => {
    await service.withTenantContext(system(a), tx => tx.auditEvent.create({
      data: { companyId:a, actorType:'SYSTEM', action:'test', entityType:'Company' },
    }))
    const visible = () => runtime.query('SELECT id FROM companies')
    const before = (await runtime.query('SELECT pg_backend_pid() AS pid')).rows[0]
    await inPg(a, db => db.query('SELECT id FROM companies'))
    expect((await visible()).rows).toEqual([])
    await expect(inPg(a, async () => { throw new Error('fixture rollback') })).rejects.toThrow('fixture rollback')
    expect((await visible()).rows).toEqual([])
    if (mode === 'directa') expect((await runtime.query('SELECT pg_backend_pid() AS pid')).rows[0]).toEqual(before)
    await expect(service.withTenantContext(system(a), async () => { throw new Error('callback rollback') })).rejects.toThrow('callback rollback')
    expect((await service.withTenantContext(system(b), tx => tx.company.findMany())).map(x=>x.id)).toEqual([b])
  })
})
