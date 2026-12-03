# Persistencia de NovaERP en Neon

PostgreSQL 18 y Prisma sostienen Company, User, Membership y AuditEvent. El backend abre conexiones bajo demanda y cierra su pool al detener NestJS. La salud HTTP sigue disponible cuando la persistencia no está configurada.

## Roles y aislamiento

| Objeto | Migraciones | Ejecución o pruebas |
|---|---|---|
| Esquema y tablas | Propietario, con política administrativa explícita | Uso del esquema, sin DDL |
| Company y Membership | Administración controlada | Lectura de la empresa en contexto |
| User | Aprovisionamiento de identidades | Lectura de `id` y estado propios con membresía en contexto |
| AuditEvent | Mantenimiento administrativo sujeto a política | Lectura e inserción bajo contexto. Sin modificación, borrado ni truncado |

Las cuatro tablas usan RLS forzada. Los roles de ejecución no son propietarios ni tienen membresía en el rol de migraciones. No hay políticas de actualización o borrado para ellos. La inserción de auditoría verifica empresa, tipo de actor, identificador y correlación de solicitud. Una referencia compuesta exige que el actor humano tenga membresía en la misma empresa. Una restricción exige que los eventos de sistema carezcan de actor humano. Las políticas de usuario consultan membresías sin recursión y sin funciones privilegiadas.

`withTenantContext` valida UUID, verifica empresa activa y, para un actor humano, membresía y usuario activos. Usa `set_config` parametrizado y local a la transacción. Solo entrega el cliente transaccional al callback. Las llamadas de sistema deben provenir de componentes internos autorizados. RLS limita errores de aislamiento con contexto correcto y no autentica actores. Un proceso capaz de emitir SQL arbitrario puede cambiar el contexto. Los roles administrativos y los respaldos conservan su capacidad de acceso. Durante el aprovisionamiento, limita el uso de las credenciales administrativas a la consola o a procesos aislados. PostgreSQL gestionado puede registrar sentencias de aprovisionamiento según su configuración. Usa credenciales temporales para esa operación cuando las reglas de la organización requieran rotarlas después.

No existen flujos de registro público. El primer alta se ejecutará fuera de la API en una transacción administrativa, con empresa, identidad, membresía y evento inicial. Un flujo futuro deberá autenticar al solicitante, validar el derecho de registro y separar esa capacidad del rol normal. El rol de ejecución no puede crear empresas, identidades ni membresías.

## Aprovisionamiento y verificación

Desde `backend/`, ejecuta `npm ci`, `npm run db:validate` y `npm run db:generate`. Desde la raíz, `npm run build` genera Prisma y compila backend y frontend. Usa `npm start` para arrancar la API compilada y `npm --prefix frontend run preview` para servir la PWA localmente.

| Rama Neon | Base de la aplicación | Conexiones |
|---|---|---|
| development | `novaerp_dev` | Ejecución agrupada y migraciones directas |
| testing | `novaerp_test` | Ejecución directa y agrupada con el rol de pruebas |
| shadow | `novaerp_shadow` | Migrador directo, base descartable para Prisma |

Crea el proyecto en Neon Free. Conserva un endpoint distinto por rama. Si Neon obliga a derivar ramas con copia del estado, verifica primero que la rama de origen carece de datos empresariales. Usa bases nuevas y comprueba que el esquema `public` está vacío antes de migrar. Las copias heredadas de `novaerp_dev` quedan fuera del flujo de pruebas. El rol restringido de testing no tiene CONNECT a la copia de desarrollo. Las bases auxiliares del proveedor conservan sus permisos de conexión por defecto; no contienen el esquema empresarial.

Crea los roles restringidos mediante SQL. Mantén credenciales diferentes por rama y vuelve a emitir las credenciales heredadas de migración en cada rama derivada. El rol de desarrollo queda sin inicio de sesión en las ramas derivadas. Habilita `novaerp_test_runtime` solamente en testing. Revoca los privilegios de `PUBLIC` sobre las bases y sus esquemas `public`. Concede `CONNECT` y `USAGE` al rol de ejecución de la base correspondiente. El migrador posee las bases y sus tablas. Para el entorno local opcional, consulta [aprovisionamiento local](scripts/README.md).

En `novaerp_test`, el migrador crea `novaerp_test_guard.identity(marker uuid PRIMARY KEY)` con una sola fila de UUID aleatorio. Concede `USAGE` sobre el esquema y `SELECT` sobre esa tabla al rol de pruebas. Guarda el UUID y las conexiones directas y agrupadas en `backend/.env.test.local` según la plantilla. `npm run test:db` exige habilitación explícita, host de pruebas, roles, base y marcador válido antes de cargar fixtures. Ejecuta ambas conexiones y retira únicamente sus datos sintéticos. Jest usa los módulos de VM de Node para cargar el compilador WASM de Prisma durante esta suite.

Para reproducir el historial en testing desde PowerShell, en `backend/`:

```powershell
@'
const { spawnSync } = require('node:child_process')
const env = {
  ...process.env,
  NOVAERP_MIGRATION_URL: process.env.NOVAERP_TEST_PRISMA_URL,
  NOVAERP_NEON_MIGRATION_HOST: process.env.NOVAERP_TEST_DIRECT_HOST,
}
if (process.env.NOVAERP_TEST_ENABLED !== '1' || !env.NOVAERP_MIGRATION_URL || !env.NOVAERP_NEON_MIGRATION_HOST) {
  throw new Error('Configura la base dedicada de testing antes de migrar.')
}
if (new URL(env.NOVAERP_MIGRATION_URL).pathname !== '/novaerp_test') {
  throw new Error('El comando requiere novaerp_test.')
}
for (const action of ['deploy', 'deploy', 'status']) {
  const result = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', action], { stdio: 'inherit', env })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
'@ | node --env-file=.env.test.local
if ($LASTEXITCODE -ne 0) { throw 'Falló la verificación de migraciones.' }
npm run test:db
```

Para validar la reconstrucción de shadow, con esa misma configuración de proceso ejecuta `prisma migrate diff --from-migrations ../database/prisma/migrations --to-config-datasource --exit-code`. Para cambios intencionados, revisa el SQL de `npm run db:migrate:dev -- --create-only --name <nombre>` antes de aplicar una migración. Las migraciones aprobadas se conservan en el historial SQL.

### Aprovisionar las bases de Neon

1. Crea un proyecto gratuito de PostgreSQL 18 dedicado a NovaERP. Configura `development` como rama principal y prepara `testing` y `shadow` antes de cargar datos. Identifica los endpoints y mantenlos en la configuración privada.
2. En cada rama, con un administrador autorizado, crea mediante SQL los tres roles si aún no existen. Usa `CREATE ROLE <rol> NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT`. Habilita `LOGIN` para `novaerp_migrate` y, según la rama, para `novaerp_runtime` en desarrollo o `novaerp_test_runtime` en pruebas. En shadow solo se habilita el migrador. Si heredaste roles, verifica sus atributos y membresías y rota las credenciales de los que se habiliten.
3. Usa una sesión de administración privada con TLS para establecer contraseñas aleatorias distintas por rol y rama. No las pongas en scripts versionados ni en el historial de comandos. Si el proveedor requiere inicializar el rol por SQL, limita el acceso a ese procedimiento y considera rotar luego la contraseña desde el gestor autorizado.
4. Crea en cada rama su base con `CREATE DATABASE <base> OWNER novaerp_migrate TEMPLATE template0`. El administrador debe tener autorización para asignar esa propiedad. Revoca `ALL ON DATABASE <base> FROM PUBLIC` y, conectado a la base nueva como migrador, `ALL ON SCHEMA public FROM PUBLIC`. Donde exista un rol de ejecución habilitado, concede solo `CONNECT ON DATABASE <base>` y `USAGE ON SCHEMA public` a ese rol. La migración versionada crea las tablas y sus permisos.
5. En testing, antes de migrar, crea `novaerp_test_guard` como migrador, crea `identity(marker uuid PRIMARY KEY)` dentro de ese esquema e inserta un único UUID generado para ese entorno. Concede al rol de pruebas `USAGE` sobre el esquema y `SELECT` sobre esa tabla. Verifica que el marcador no exista en desarrollo ni en shadow.
6. Configura los archivos privados según `backend/.env.example`. Aplica el historial de desarrollo con `npm run db:migrate:deploy` desde `backend/`. Para testing, sigue el procedimiento de selección de URL de pruebas anterior. Si vas a generar migraciones desde desarrollo, configura también la URL directa y el host de shadow en `backend/.env.local`.

### Verificación de la fase

La validación aprobada reúne **56 pruebas**: 16 unitarias y 14 HTTP E2E del backend, 12 del frontend y 14 de aislamiento en Neon, repartidas por igual entre conexión directa y agrupada. El backend obtuvo 88,88 % de cobertura de líneas en las suites unitarias y HTTP. El historial de Prisma se reprodujo en testing y se verificó en shadow. El presupuesto de desarrollo y pruebas es **USD 0** en Neon Free. Esta aprobación no autoriza exposición pública ni tratamiento de datos empresariales reales.

## Riesgos y continuidad

La auditoría es de solo inserción para ejecución. La administración puede modificarla y la tabla no constituye una garantía criptográfica de inmutabilidad. Evitar datos personales, cuerpos HTTP, credenciales y JSON arbitrario. Retención, visibilidad y exportación requieren aprobación. Antes de usar datos reales hay que separar respaldos y credenciales, probar restauración aislada y documentar objetivos de recuperación.

Se conservan como propuestas `NUMERIC(20,6)` para importes, costos y cantidades y `NUMERIC(12,8)` para tasas. Las cuatro entidades no incorporan columnas monetarias. Los cálculos futuros usarán Decimal y validación explícita de precisión y escala. El redondeo contable queda sujeto a validación profesional.

## Dependencias

Se fijan Prisma CLI, Client y adaptador en 7.10.1 y pg y sus tipos en 8.23.1. El backend conserva CommonJS. El lockfile fija Effect 3.22.1 únicamente en @prisma/config, que declara 3.20.0, para corregir [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw). Retirar el override cuando Prisma fije una versión corregida. La auditoría npm cubre las dependencias JavaScript. El motor PostgreSQL administrado se revisa por separado. Revisar los [avisos de PostgreSQL 18](https://www.postgresql.org/support/security/18/) antes de usar datos reales.

### PostgreSQL administrado en Neon

La CLI de Neon vincula el proyecto desde la raíz y descarga la conexión de
aprovisionamiento a `.env.local`. Mantén ese archivo privado. NestJS lee su
propia configuración desde `backend/.env.local`, que debe contener
`NOVAERP_RUNTIME_URL` con el rol restringido `novaerp_runtime` y
`NOVAERP_NEON_RUNTIME_HOST` con el host exacto del endpoint pooled. La URL
de ejecución no lleva parámetros de consulta. El adaptador valida el
certificado TLS y el nombre del host.

PrismaPg y pg validan certificado y nombre del servidor mediante la configuración TLS explícita. Prisma Migrate 7.10.1 rechazó un certificado no confiable y un certificado de confianza presentado para un nombre incorrecto. En un servidor temporal de loopback, ambos rechazos ocurrieron antes del mensaje de inicio de PostgreSQL. El control con CA y nombre válidos sí alcanzó esa etapa con credenciales ficticias.

Para aplicar migraciones desde `backend/`, configura
`NOVAERP_MIGRATION_URL` con el endpoint directo, el rol `novaerp_migrate` y
`?sslmode=require&sslaccept=strict`. Configura también
`NOVAERP_NEON_MIGRATION_HOST` con ese host directo. El rol de ejecución
requiere CONNECT a la base y USAGE en public. El historial SQL concede
los permisos sobre las tablas y aplica las políticas RLS.

Con las dependencias del backend y frontend instaladas y el cliente Prisma
generado, ejecuta `npm run build` y `npm start` desde la raíz. El inicio
sirve la API local. `GET /api/health` verifica el proceso HTTP.

### Presupuesto y operación

Neon Free permite 10 ramas, 100 CU-horas al mes, 1 GB de PostgreSQL y 5 GB de transferencia pública mensual por proyecto. Las ramas comparten el presupuesto y el cómputo se suspende después de cinco minutos de inactividad. Las pausas pueden aumentar la latencia de la primera conexión. Alcanzar una cuota puede suspender el cómputo o impedir escrituras. [Límites de Neon Free](https://neon.com/docs/introduction/plans).
