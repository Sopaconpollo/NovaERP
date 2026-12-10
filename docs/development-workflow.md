# Flujo de desarrollo — NovaERP

## Estado actual

Repositorio: `https://github.com/Sopaconpollo/NovaERP.git`. Al iniciar la Fase 0.2 el remoto estaba vacío (sin branches, commits ni archivos), por lo que no existía historial que preservar ni sobrescribir. El commit fundacional se publica directamente en `main`; a partir de la siguiente fase todo trabajo se realiza en ramas `feature/*` y se integra mediante pull requests revisadas.

## Ramas

- `main`: rama principal con revisión de PR como política. El ruleset [Protect main](https://github.com/Sopaconpollo/NovaERP/rules/29161082) está activo únicamente para `main`. Exige PR, la rama actualizada y los tres checks de GitHub Actions. Bloquea eliminación y force push. El commit fundacional se realizó directamente por autorización excepcional; en adelante solo recibe cambios mediante PR revisada y aprobada.
- `feature/*`: una rama por unidad de trabajo (ejemplo: `feature/project-foundation`).
- No se realizan `push`, `merge` ni commits sin aprobación del supervisor de arquitectura.
- No crear repositorios remotos duplicados.

## Commits

Usar commits convencionales en español o inglés, con prefijo claro:

- `docs:` documentación.
- `feat:` nueva funcionalidad.
- `fix:` corrección.
- `test:` pruebas.
- `chore:` tareas de mantenimiento.

Commit fundacional aprobado y ejecutado en esta fase:

```
docs: establish NovaERP product and architecture foundations
```

Antes de proponer cualquier commit, revisar `git status` y `git diff --stat` para confirmar que solo se incluyen archivos del alcance aprobado.

## Versiones y herramientas

- Node.js 24 según `.nvmrc`; npm como gestor de paquetes inicial.
- Compatibilidad de dependencias con Node 24 debe verificarse antes de fijarlas.
- Docker pospuesto a la fase de infraestructura de base de datos.
- No instalar dependencias ni frameworks sin aprobación.

## Calidad

- Toda funcionalidad se entrega con pruebas (Jest/Vitest/Playwright según la capa).
- API REST documentada con OpenAPI/Swagger.
- GitHub Actions ejecuta las verificaciones ordinarias descritas en la sección de CI.
- Reglas monetarias, de aislamiento entre empresas y de reversión requieren cobertura explícita.

## Seguridad

- `.env` y variantes están ignorados por Git; usar `.env.example` sin valores reales como plantilla.
- No almacenar información financiera sensible en la caché de la PWA ni permitir operaciones financieras definitivas sin conexión en el MVP.
- Nunca incluir credenciales, tokens, datos personales ni datos empresariales reales en commits, logs o informes.
- Revisar `git diff` buscando secretos antes de cualquier commit.

## Comandos locales del frontend

Desde `frontend/`, usar Node.js 24 y ejecutar `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` y `npm audit`. Usar `npm run dev` para desarrollo y `npm run preview` después de compilar para comprobar el service worker.

## Comandos locales del backend

Desde `backend/`, ejecutar `npm ci` con Node.js 24. Para iterar, usar `npm run dev`. Verificar con `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run test:cov`, `npm run build`, `npm audit` y `npm audit --omit=dev`. Las pruebas E2E comparten el bootstrap HTTP con la aplicación. El lint de verificación no reescribe archivos.

Para verificar el artefacto local, arrancar con `npm run start:prod` después de compilar. Comprobar salud, documentación si está habilitada y el contrato 404. Detener el proceso al terminar. Para configurar el entorno, usar la plantilla `backend/.env.example`.

## Integración HTTP y prueba de navegador

Ejecuta Vite en `http://127.0.0.1:5173` y NestJS en `http://127.0.0.1:3000`. Lee los comandos en el [README](../README.md). Si cambias el origen del frontend, declara ese origen en `CORS_ORIGINS` del backend. Para un artefacto servido en otro origen, establece `VITE_API_BASE_URL` antes de compilar. Esa variable llega al navegador y solo debe contener la base HTTP pública de NovaERP.

Para probar ambas aplicaciones en un navegador real, desde la raíz ejecuta:

```text
npm ci
npm --prefix backend ci
npm --prefix frontend ci
npm run build
cd frontend
npx playwright install chromium
npm run test:e2e
```

En un runner Linux limpio, sustituye el paso de instalación del navegador por `npx playwright install --with-deps chromium`.

También puedes usar Microsoft Edge instalado asignando `PLAYWRIGHT_CHANNEL=msedge` en el entorno de la terminal antes de ejecutar `npm run test:e2e`. La suite inicia y detiene la PWA de prueba en `127.0.0.1:4178` y NestJS en `127.0.0.1:3378`. Fuerza la ejecución de la API sin URL de base de datos. Comprueba la recuperación al arrancar la API, el reintento por teclado, la navegación offline, la ausencia de entradas API en Cache Storage y el rechazo de navegaciones offline a `/api`.

## Persistencia en Neon

Desde `backend/` ejecutar `npm ci`, `npm run db:validate` y `npm run db:generate` antes de compilar. Las migraciones y las pruebas de PostgreSQL requieren ejecución explícita. Seguir la [guía de persistencia](../database/README.md) y usar las bases Neon dedicadas y las credenciales del rol correspondiente.

## Preparación de despliegue

La publicación de la demo requiere autorización independiente. Consulta los [pasos de promoción, verificación y rollback](deployment.md). Mantén los despliegues automáticos deshabilitados y la demo sin credenciales de Neon.

## CI en GitHub Actions

El workflow `NovaERP CI` se ejecuta en PR hacia `main` y en push a `main`. Los tres jobs pasaron en la [ejecución de referencia de main](https://github.com/Sopaconpollo/NovaERP/actions/runs/48444001997). Usa Ubuntu 24.04 y Node.js 24 desde `.nvmrc`. Cada job instala sus paquetes con los lockfiles y ejecuta en un runner independiente. Los SHA de las acciones oficiales están fijados. El token tiene acceso de lectura y `checkout` no deja credenciales en Git.

| Job | Depende de | Verifica | Límite |
| --- | --- | --- | --- |
| Backend | — | Validación y generación de Prisma, lint, tipos, Jest, HTTP E2E, build y auditoría de producción | 10 min |
| Frontend | — | Lockfiles de raíz y frontend, lint, tipos, Vitest, build y auditorías de producción de ambos | 10 min |
| Playwright Chromium | Backend y Frontend | NestJS real y PWA compilada, CORS local, teclado, modo offline y exclusión de API de caché | 15 min |

El workflow carece de pasos de despliegue, configuración externa, migraciones, publicación de artefactos y acceso a secretos de proyectos. La CI ordinaria no ejecuta `test:db` ni mide permisos o disponibilidad de Neon. El endpoint de salud solo verifica el proceso HTTP.

### Reproducir los jobs

Desde la raíz, con Node.js 24, ejecuta cada bloque por separado en Bash. Para auditar desarrollo de forma informativa, ejecuta `npm audit` en el paquete correspondiente y registra su código de salida. `npm audit --omit=dev` es bloqueante en CI.

**Backend**

```bash
(
  set -e
  cd backend
  export NOVAERP_RUNTIME_URL= NOVAERP_MIGRATION_URL= NOVAERP_SHADOW_URL=
  npm ci --no-audit
  npm run db:validate
  npm run db:generate
  npm run lint
  npm run typecheck
  npm test
  npm run test:e2e
  npm run build
  npm audit --omit=dev
)
```

**Frontend**

```bash
(
  set -e
  npm ci --no-audit
  npm audit --omit=dev
  cd frontend
  export VITE_API_BASE_URL=
  npm ci --no-audit
  npm run lint
  npm run typecheck
  npm test
  npm run build
  npm audit --omit=dev
)
```

**Playwright Chromium en Ubuntu**

```bash
(
  set -e
  export NOVAERP_RUNTIME_URL= NOVAERP_MIGRATION_URL= NOVAERP_SHADOW_URL=
  unset PLAYWRIGHT_CHANNEL
  cd backend
  npm ci --no-audit
  npm run db:generate
  npm run build
  cd ../frontend
  npm ci --no-audit
  node node_modules/playwright/cli.js install --with-deps --only-shell chromium
  npm run test:e2e
)
```

Para verificar la compilación conjunta desde la raíz tras instalar los tres lockfiles, ejecuta `npm run build`. El job de navegador monta Vite y NestJS en `127.0.0.1`, puertos `4178` y `3378`. La prueba informa si NestJS se cierra antes de responder o si no responde en 30 segundos. Playwright limpia el servidor web y la prueba cierra el proceso NestJS al terminar.

### Interpretar fallos y proteger `main`

- Si falla `npm ci`, revisa primero la correspondencia entre `package.json` y el lockfile, la versión de Node y el acceso al registro. Si falla Prisma, revisa la validación y la generación antes de investigar tipos o pruebas.
- Si Playwright aparece omitido, corrige primero el job Backend o Frontend que falló. Si falla el navegador, distingue instalación de Chromium, arranque HTTP y un fallo de la aserción. Reproduce con los puertos libres y el Chromium fijado por el lockfile.
- Una auditoría de producción fallida bloquea el job. Si falla por conectividad, comprueba el acceso al registro. Si el registro notifica una vulnerabilidad, revisa su alcance antes de integrar.
- Tras confirmar una ejecución real en GitHub, proponer una regla de `main` que requiera PR aprobados y los tres checks `Backend`, `Frontend` y `Playwright Chromium`. Usar los nombres que GitHub registre, exigir que la rama esté al día y bloquear los pushes directos, los pushes forzados y el borrado. La activación queda para aprobación posterior.

En el repositorio público, los runners hospedados estándar son gratuitos y sus ejecuciones no descuentan una cuota mensual de minutos. El workflow limita cada ejecución a un máximo configurado de 35 minutos de runner sumando los tres jobs. Los runners de mayor capacidad y la facturación de almacenamiento adicional tienen reglas propias. Si el repositorio cambia de visibilidad, revisar la cuota aplicable en GitHub antes de ejecutar. [Facturación y uso de GitHub Actions](https://docs.github.com/en/actions/concepts/billing-and-usage).

### Propuesta para una futura prueba de aislamiento

Usar un workflow manual restringido a `refs/heads/main` o un runner aislado que descargue exclusivamente un commit revisado. Requerir aprobación independiente antes de liberar credenciales de un entorno protegido con acceso exclusivo a `testing`. Los PR y las referencias arbitrarias quedan fuera de ese circuito.

Antes de abrir la conexión, validar los hosts directo y agrupado exactos de la rama aprobada de Neon, la base `novaerp_test` y la identidad esperada. Comprobar después el marcador privado de testing antes de cargar fixtures. Denegar otros destinos, incluido development y shadow, mediante privilegios y controles de salida del runner. Usar `novaerp_test_runtime` para las aserciones. La preparación de fixtures de la suite actual usa además el rol migrador de pruebas. Para automatizarla, preaprovisionar los fixtures en un proceso de confianza o adaptar la suite a una cuenta de fixtures con permisos mínimos y sin DDL, exclusiva de testing. La automatización consumiría credenciales ya aprovisionadas fuera de la CI.

## Auditoría de dependencias de CI

Los `package-lock.json` se conservaron. El blob de `backend/package-lock.json` coincide con el de la Fase 0.5 publicada. La revalidación de la Fase 0.6 y las auditorías actuales registran 18 entradas moderadas en backend frente a las 10 del informe anterior. En frontend siguen siendo cuatro entradas. La raíz y las auditorías con `--omit=dev` no registran hallazgos.

El aumento del backend se explica por la ampliación de las versiones afectadas de `glob` en la base de avisos. El aviso del 4 de diciembre de 2026 incluye `glob@7.2.3`, además de `10.5.0`. El aviso de cancelación previo solo alcanza las ramas 9 y posteriores. El lockfile de Jest 30.4.2 contiene estas rutas:

- `@jest/reporters`, `jest-config` y `jest-runtime` requieren `glob ^10.5.0`. La resolución `glob@10.5.0` usa `minimatch@9.0.9` dentro de `^9.0.4`.
- `babel-plugin-istanbul@7.0.1` usa `test-exclude@6.0.0`, que trae `glob@7.2.3` y `minimatch@3.1.5`. Al quedar afectada esa versión de `glob`, npm añade a la ruta de impacto `test-exclude`, `babel-plugin-istanbul`, `babel-jest`, `@jest/transform`, `@jest/expect`, `@jest/globals`, `jest-snapshot` y `jest-resolve-dependencies`. Esas ocho entradas representan propagación por el árbol.
- En frontend, `vite-plugin-pwa@2.0.0` usa `workbox-build@7.4.1`, que requiere `glob ^11.0.1`. Se resuelven `glob@11.1.0` y su `minimatch@10.2.6` dentro de `^10.1.1`. El nuevo aviso afecta al mismo conjunto de cuatro paquetes. La copia superior de `minimatch@11.0.10` de ambos proyectos queda fuera de estos rangos.

| Aviso único | Impacto en las herramientas | Primera versión corregida publicada |
| --- | --- | --- |
| [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | El recorrido de archivos puede continuar después de cancelarse | `glob` 13.0.7 y 14.0.2 en sus ramas |
| [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | Ciertos directorios pueden anular filtros absolutos de exclusión | `glob` 14.0.6 |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | Patrones costosos pueden agotar recursos | `minimatch` 11.0.1 |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | El escape de patrones puede ampliar o reducir coincidencias | `minimatch` 11.0.8 |

Los cuatro avisos únicos afectan solo al árbol de desarrollo de los dos paquetes. En CI pueden consumir tiempo adicional o cambiar qué archivos recorre Jest o incluye Workbox. Los jobs de PR están aislados, usan tiempo acotado y tienen acceso de lectura, sin secretos de proyecto ni publicación de builds. Evita reutilizar resultados de PR en procesos privilegiados.

Reevaluar Jest y Workbox en cambios separados cuando sus rangos permitan versiones corregidas de todo el árbol. Para los avisos observados, las versiones que cubren ambos de cada paquete son `glob` 14.0.6 o posterior y `minimatch` 11.0.8 o posterior, sujetas a volver a auditar. Quedan fuera de rangos bloqueados en las rutas vulnerables. npm recomienda Jest 30.5.2, pero su `jest-config` publicado aún requiere `glob ^13.0.6`, rango que no admite 14.0.6. En frontend, la corrección que propone npm baja `vite-plugin-pwa` a 1.1.0 y cambia de versión mayor. Se conservan los lockfiles. `vite-plugin-pwa` 2.0.0 y `workbox-build` 7.4.1 siguen siendo las versiones publicadas consultadas. Revisar compatibilidad, lockfile, Jest/Vitest, build y Playwright antes de aceptar un cambio. No usar `npm audit fix --force` ni forzar saltos mayores con overrides.

## Aprobación

El supervisor de arquitectura revisa cada entrega. El avance a la siguiente fase requiere su aprobación explícita.
