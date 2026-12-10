# Flujo de desarrollo — NovaERP

## Estado actual

Repositorio: `https://github.com/Sopaconpollo/NovaERP.git`. Al iniciar la Fase 0.2 el remoto estaba vacío (sin branches, commits ni archivos), por lo que no existía historial que preservar ni sobrescribir. El commit fundacional se publica directamente en `main`; a partir de la siguiente fase todo trabajo se realiza en ramas `feature/*` y se integra mediante pull requests revisadas.

## Ramas

- `main`: rama principal, protegida. El commit fundacional se realizó directamente por autorización excepcional; en adelante solo recibe cambios mediante PR revisada y aprobada.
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
- GitHub Actions se pospone a una fase posterior de infraestructura.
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

## Aprobación

El supervisor de arquitectura revisa cada entrega. El avance a la siguiente fase requiere su aprobación explícita.
