import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { defineConfig } from 'prisma/config'

const demo = process.env.NOVAERP_DEMO_MODE === 'true'
for (const file of ['.env.local', '.env']) {
  if (!demo && existsSync(file)) loadEnvFile(file)
}

function migrationUrl(value: string | undefined, databases: string[], name: string): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) && !url.search
    const hostVariable = name === 'NOVAERP_SHADOW_URL' ? 'NOVAERP_NEON_SHADOW_HOST' : 'NOVAERP_NEON_MIGRATION_HOST'
    const neon = url.hostname === process.env[hostVariable]
      && url.hostname.endsWith('.neon.tech') && !url.hostname.split('.')[0].endsWith('-pooler')
      && (!url.port || url.port === '5432')
      && url.search === '?sslmode=require&sslaccept=strict'
    if (['postgres:', 'postgresql:'].includes(url.protocol)
      && (local || neon)
      && databases.includes(url.pathname)
      && url.username === 'novaerp_migrate' && url.password && !url.hash) return value
  } catch {
    // Never display connection strings.
  }
  throw new Error(`Configuración inválida en ${name}.`)
}

const url = migrationUrl(demo ? undefined : process.env.NOVAERP_MIGRATION_URL, ['/novaerp_dev', '/novaerp_test'], 'NOVAERP_MIGRATION_URL')
const shadowDatabaseUrl = migrationUrl(demo ? undefined : process.env.NOVAERP_SHADOW_URL, ['/novaerp_shadow'], 'NOVAERP_SHADOW_URL')
if (url && shadowDatabaseUrl && new URL(url).hostname.endsWith('.neon.tech')
  && new URL(url).hostname === new URL(shadowDatabaseUrl).hostname) {
  throw new Error('La base shadow de Neon requiere un endpoint distinto.')
}

export default defineConfig({
  schema: '../database/prisma/schema.prisma',
  migrations: { path: '../database/prisma/migrations' },
  datasource: { url, shadowDatabaseUrl },
})
