# Changelog

## Fase 0.8.2

- Preparación de una demo sin persistencia, con un único servicio Render Free y una PWA estática en Cloudflare Pages Free.
- Configuración reproducible, exclusión de API en el alojamiento estático y en la precarga PWA, y aviso condicional de arranque en frío.
- Guía de verificación, promoción y rollback manual.

## Fase 0.7.1

- CI en GitHub Actions con jobs de backend, frontend y Playwright Chromium sobre Ubuntu y Node.js 24.
- Auditorías de producción bloqueantes y propuesta de ejecución aislada de las pruebas Neon.

## Fase 0.6.2

- Vite valida la URL pública en todos los modos de compilación. La limpieza de Playwright admite fallos al iniciar NestJS. El cliente distingue un corte durante la descarga de un JSON inválido.

## Fase 0.6.1

- Inicio comprueba la disponibilidad HTTP mediante un cliente fetch tipado, con cancelación, reintento y un estado independiente de la conectividad del navegador.
- Prueba de navegador sobre NestJS real y la PWA compilada, incluidos el modo offline y la exclusión de respuestas API de la caché.

## Fase 0.5.5

- Aprobación de la persistencia para desarrollo, pruebas y revisión en GitHub.
- Guía de aprovisionamiento privado y evidencia de 56 pruebas aprobadas entre backend, frontend y aislamiento en Neon.

## Fase 0.5.4

- Consolidación de Neon Free con bases separadas de desarrollo, pruebas y shadow.
- Suite de aislamiento sobre conexiones directas y agrupadas, con verificación de destino antes de escribir fixtures.


Todos los cambios relevantes de NovaERP se registran aquí. El formato sigue las ideas de [Keep a Changelog](https://keepachangelog.com/) y el versionado semántico cuando corresponda. **No se han publicado versiones todavía.**

## [Unreleased]

### Added

- Documentación fundacional del producto, arquitectura, alcance legal, reglas de negocio, roadmap y flujo de desarrollo.
- `README.md`, `AGENTS.md`, `.gitignore` y `.nvmrc` (Node.js 24).
- Carpetas vacías `frontend/`, `backend/`, `database/` y `scripts/` con `.gitkeep`.
- Commit fundacional publicado en `main` sobre un repositorio remoto que no tenía commits ni archivos previos.
- Frontend base: React 19, Vite 8, TypeScript estricto, Tailwind CSS 4, componentes estilo shadcn/ui, React Router 7, Lucide, ESLint 10, Vitest 5 y Testing Library.
- Layout responsive con menú lateral, navegación móvil, barra superior, identidad visual provisional e indicador de conectividad.
- Dashboard con estados vacíos y sin cifras ficticias; rutas de los diez módulos con estado «Módulo en desarrollo» y página 404.
- PWA con manifiesto `es-CO`, iconos originales 192/512 y maskable, service worker, pantalla sin conexión y actualización controlada.
- `.gitattributes` en la raíz y `robots.txt` público para evitar indexar la versión preliminar.
- Pruebas iniciales de layout, navegación, dashboard, 404, conectividad y módulos pendientes.

- Fundamentos del backend NestJS y Express con configuración validada, salud del proceso, contrato de errores, Helmet, CORS y OpenAPI configurable.
- Pruebas Jest y Supertest sobre el mismo bootstrap HTTP utilizado en ejecución local.

- Fundamentos locales de PostgreSQL y Prisma, cuatro entidades, roles restringidos, RLS, contexto transaccional y suite de aislamiento.

### Changed

- N/A.

### Fixed

- Contrato HTTP de errores con rutas públicas conservadas, segmentos privados redactados y regresiones de identidad de solicitud.

- Menú móvil con diálogo modal nativo, foco de teclado y cierre con Escape.
- Rutas de módulos canónicas en minúsculas, encabezados principales por pantalla y exclusión de la API del fallback offline.

### Decisiones documentadas

- PostgreSQL independiente del proveedor de alojamiento; Docker continúa pospuesto.
- Licencia pendiente de aprobación: se consideran MIT y AGPL v3.
- Aritmética decimal en el backend; propuesta de `NUMERIC(20,6)` para importes, costos unitarios y cantidades, y `NUMERIC(12,8)` para tasas.
- Precisión interna, presentación monetaria y reglas de redondeo tratadas por separado.
- Reglas fiscales y contables definitivas sujetas a validación profesional.
- Sin información financiera sensible en la caché de la PWA y sin operaciones financieras definitivas sin conexión en el MVP.
- TypeScript se fija en 5.9.3 porque `typescript-eslint` aún no declara soporte para TS 7; se descartaron `--force` y `--legacy-peer-deps`.
- La caché del service worker cubre solo recursos estáticos públicos; la actualización requiere confirmación de la usuaria.
- `npm audit` reporta 4 avisos moderados en la cadena de build `vite-plugin-pwa` → `workbox-build` → `glob`/`minimatch`; no se aplicó `npm audit fix --force`.

## [0.1.0] — Planificada

Fundamentos, PWA e infraestructura. Frontend y API inicial integrados. Persistencia de desarrollo y pruebas en revisión de integración. Consulta `docs/roadmap.md`.

## [0.2.0] — Planificada

Empresas, usuarios y permisos.

## Licencia

Pendiente de decisión de la propietaria. Se consideran MIT y AGPL v3; no se ha creado un archivo `LICENSE`.
