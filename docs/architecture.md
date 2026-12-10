# Arquitectura — NovaERP

## Stack aprobado

| Capa | Tecnología |
|---|---|
| Cliente | React + Vite + TypeScript, PWA con `vite-plugin-pwa` |
| Estilos | Tailwind CSS y componentes shadcn/ui |
| Servidor | NestJS + TypeScript |
| Persistencia | PostgreSQL con Prisma, independiente del proveedor de alojamiento |
| Precisión | Aritmética decimal en el backend; `NUMERIC(20,6)` propuesto para importes, costos unitarios y cantidades, y `NUMERIC(12,8)` para tasas |
| API | REST, documentación OpenAPI/Swagger |
| Pruebas | Jest (backend), Vitest (frontend), Playwright (e2e) |
| CI | GitHub Actions |
| Paquetes | npm |
| Runtime | Node.js 24 (`.nvmrc`), sujeto a compatibilidad de dependencias |

## Estilo arquitectónico

**Monolito modular.** Los módulos de negocio (empresas, contactos, catálogo, ventas, inventario, compras, tesorería, documentos, tributaria, reportes) conviven en una sola aplicación con límites claros, sin microservicios. La separación por módulos debe facilitar la futura extracción de componentes sin dividir el sistema prematuramente.

## Estructura de carpetas prevista

```
frontend/   aplicación React/Vite/TypeScript y PWA
backend/    API NestJS/TypeScript con Express, salud y OpenAPI
database/   esquema Prisma, migraciones y datos semilla (vacía en esta fase)
scripts/    generador de iconos PWA
docs/       documentación del producto y del proyecto
```

## Decisiones técnicas obligatorias

- **Dinero:** aritmética decimal en el backend, nunca coma flotante. Escala propuesta en base de datos: `NUMERIC(20,6)` para importes monetarios, costos unitarios y cantidades; `NUMERIC(12,8)` para tasas. Separar precisión interna, presentación monetaria y reglas de redondeo, con política explícita por operación.
- **Multi-tenancy:** aislamiento de información entre empresas en modelo de datos, consultas y autorización.
- **Autorización:** verificada en servidor en cada operación; principio de mínimo privilegio.
- **Transacciones:** operaciones críticas (movimientos, pagos, inventario) atómicas.
- **Auditoría:** trazabilidad de cambios y motivos; no borrado arbitrario de movimientos confirmados, sino reversión/corrección.
- **Numeración:** comercial interna separada de la fiscal; sin CUFE ni numeraciones fiscales simuladas.
- **Reglas tributarias:** versionadas por fecha de vigencia.
- **Idempotencia:** prevención de operaciones duplicadas en procesos críticos.
- **Conectividad:** sin operaciones financieras definitivas sin conexión en el MVP.
- **PWA:** no almacenar información financiera sensible en la caché.
- **Validación profesional:** las reglas fiscales y contables definitivas requieren validación antes de aplicarse.
- **Datos:** exportación y portabilidad garantizadas; credenciales y datos reales fuera de Git.

## Frontend y PWA (Fases 0.3 y 0.3.1)

- Estructura de `src/`: `app/`, `components/`, `layouts/`, `features/`, `pages/`, `hooks/`, `lib/`, `styles/`, `types/` y `test/` para la configuración de pruebas.
- Navegación: React Router con diez rutas funcionales agrupadas en Operaciones, Gestión y Sistema; los submódulos del alcance del producto se presentan como «Próximamente».
- Identidad visual provisional: paleta `#0F172A`, `#0D9488`, `#F8FAFC`, `#64748B` y `#DC2626`; componentes reutilizables estilo shadcn/ui en `src/components/ui/`.
- Dashboard: únicamente estados vacíos; se prohíben cifras ficticias que puedan interpretarse como resultados reales.
- Los módulos redirigen a sus rutas canónicas en minúsculas y sin barra final. Las rutas desconocidas muestran la página 404. Cada pantalla usa un encabezado principal visible y el menú móvil usa un diálogo modal nativo.
- Indicador de conectividad basado en `navigator.onLine` y los eventos `online`/`offline`.
- PWA: manifiesto `es-CO`, `display: standalone`, iconos PNG originales de 192 y 512 píxeles más variante maskable, y service worker generado solo en compilaciones de producción.
- Política de caché: precache exclusivamente de recursos estáticos públicos (JS, CSS, HTML, SVG, PNG y fuentes). El fallback excluye `/api` y sus subrutas. Sin `runtimeCaching` de APIs, sin documentos privados, credenciales ni datos financieros en caché; sin IndexedDB para información empresarial sensible y sin sincronización en segundo plano.
- Actualización controlada mediante `registerType: 'prompt'`: la nueva versión se aplica solo después de la confirmación de la usuaria.
- Versiones fijadas: React 19.3.1, Vite 8.4.0, TypeScript 5.9.3, Tailwind 4.3.5, vite-plugin-pwa 2.0.0 y Vitest 5.1.2, verificadas con Node 24.18. No se usaron `--force` ni `--legacy-peer-deps`.
- `npm audit`: cuatro avisos moderados en dependencias transitivas de build de `vite-plugin-pwa` (`workbox-build`, `glob`, `minimatch`). Las versiones corregidas quedan fuera de los rangos de Workbox 7.4.1 y glob 11.1.0. El riesgo residual corresponde a la compilación. Usar patrones estáticos controlados por el repositorio, compilar código de confianza y volver a evaluar cuando Workbox publique rangos compatibles, antes de v0.1.0 y antes de cualquier despliegue público.

## Backend HTTP (Fase 0.4)

- Monolito modular en NestJS con Express. `src/bootstrap/` configura HTTP para producción y E2E. `src/config/` valida el entorno. `src/common/filters/` normaliza errores y `src/modules/health/` contiene el único módulo funcional. `test/` contiene las pruebas E2E. Se usa TypeScript directamente para compilar y Node para iniciar el servicio, por lo que la CLI de Nest no es necesaria.
- NestJS 11.2.12, Express 5.2.1, Swagger 11.4.8, Config 4.0.4, Helmet 8.3.0, TypeScript 5.9.3, ESLint 10.16.0, Jest 30.4.2 y Supertest 7.3.2. NestJS 11 permite conservar el flujo CommonJS de Jest y TypeScript sin opciones experimentales. Las versiones son estables y se fijan en el lockfile. Node 24 cumple los requisitos de esas herramientas y TypeScript 5.9 coincide con el frontend y con los rangos de Swagger, typescript-eslint y ts-jest.
- Prefijo REST `/api`. Salud reporta únicamente disponibilidad HTTP, versión del paquete y hora UTC. El filtro usa `statusCode`, `error`, `message`, `path`, `timestamp` y `requestId`. Usa la plantilla de Express si hay una ruta registrada, incluido el prefijo global `/api`. En errores sin ruta registrada lee `originalUrl`, descarta la consulta y conserva solo `/api` y su primer segmento si aparece en la lista pública (`health`, `docs`, `docs-json`, `ruta-inexistente`). Los demás segmentos no vacíos se sustituyen por `:redacted`, incluso si parecen nombres legibles o están codificados. Así, `/api/ruta-inexistente` se conserva sin divulgar segmentos de origen desconocido. La respuesta tampoco refleja cuerpos ni mensajes internos. El servidor genera un UUID v4 por solicitud, ignora todo `X-Request-Id` entrante y devuelve el UUID en `X-Request-Id` y en `requestId` de los errores.
- Helmet mantiene sus protecciones, Swagger se deshabilita por defecto en producción y CORS admite únicamente orígenes configurados y sin credenciales. Se limita JSON a 100 KiB, se rechazan campos desconocidos y se desactiva la conversión implícita de tipos. El proceso atiende señales de cierre del entorno.
- Swagger UI en `/api/docs` y OpenAPI en `/api/docs-json`, disponibles solo cuando Swagger está habilitado. El contrato documenta salud y el esquema común de errores.
- La API usa persistencia interna PostgreSQL con Prisma. Se ejecuta en loopback para desarrollo. La autenticación y la preparación para exposición pública o datos reales siguen pendientes.

### Verificación local y dependencias

El recuento de auditoría de esta sección es histórico. La [auditoría de CI](development-workflow.md#auditoría-de-dependencias-de-ci) documenta los avisos actuales y los rangos bloqueados.

- Backend verificado con Node 24.18.0 y npm 11.16.0. Pasaron instalación reproducible, lint, comprobación de tipos, compilación, 14 pruebas unitarias y 14 E2E. El reporte integrado cubre el 98.34% de líneas y el 92.22% de ramas. El arranque de `main.ts` se verifica por separado con el proceso compilado.
- La auditoría del backend reportó diez entradas moderadas de desarrollo y cero al excluir desarrollo. Las entradas representan dos avisos directos y ocho paquetes señalados por dependencia transitiva.
  - `glob@10.5.0` entra por `jest@30.4.2` → `@jest/core@30.4.2` → `@jest/reporters@30.4.1`, `jest-config@30.4.2` o `jest-runtime@30.4.2` → `glob`. Las tres rutas requieren `glob@^10.5.0`. El aviso [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) indica correcciones en 13.0.7 y 14.0.2 para sus respectivas ramas.
  - `glob@10.5.0` requiere `minimatch@^9.0.4` y el lockfile resuelve `9.0.9`. El aviso [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) indica corrección en 11.0.1.
  - Las demás entradas son `jest`, `jest-cli`, `@jest/core`, `@jest/reporters`, `jest-config`, `jest-runtime`, `jest-circus` y `jest-runner`. Las versiones corregidas quedan fuera de los rangos actuales. Resolver Jest 30.5.2 en una copia del lockfile elevó el total a 18 moderadas e introdujo [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c). Se conservaron las dependencias y el lockfile del backend.
  - El riesgo residual afecta la disponibilidad de herramientas de pruebas cuando procesan patrones o árboles no confiables. Su aceptación es provisional y requiere revisión del supervisor. Ejecutar la suite con código, patrones y árboles de archivos de confianza, y volver a auditar antes de publicar o al actualizar Jest.

## Persistencia de la Fase 0.5

La persistencia de desarrollo y pruebas usa Neon PostgreSQL 18 y Prisma 7.10.1 con adaptador pg y cliente CommonJS. El rol migrador se separa de los roles de ejecución. RLS usa un contexto transaccional interno y no autentica al actor. La API mantiene su endpoint de salud de proceso. El [modelo, los permisos y las limitaciones](../database/README.md) describen la infraestructura y las verificaciones.

Neon hospeda PostgreSQL 18 en tres ramas dedicadas. Prisma Migrate usa endpoints directos. NestJS usa PrismaPg en el endpoint agrupado y limita el contexto de empresa a la transacción. Las credenciales de ejecución y migración se configuran fuera de Git. El frontend no consume credenciales PostgreSQL. Consulta [la guía de persistencia](../database/README.md).

## Integración frontend-backend (Fase 0.6.1)

- El módulo `frontend/src/lib/http-client.ts` centraliza la URL pública, `fetch`, el límite de cinco segundos y la cancelación. La base termina en `/api`; permite HTTP solo en loopback y HTTPS en orígenes remotos. Vite valida la configuración antes de compilar. La solicitud omite credenciales, evita redirecciones y pide no almacenar la respuesta.
- Inicio consulta solo `GET /api/health` y valida el código HTTP, el tipo de contenido y los campos del contrato. El estado visible describe el resultado de la comprobación del proceso HTTP. El indicador del navegador utiliza sus propios eventos de conectividad. Al reintentar o cambiar la conexión, el cliente invalida el resultado anterior.
- En desarrollo se usa CORS explícito con los orígenes locales de Vite que ya admite NestJS. No se requiere un proxy. El artefacto compilado espera `/api` en el mismo origen o una URL HTTPS configurada durante la compilación.
- El service worker sigue precargando recursos públicos y excluye las navegaciones a `/api`. La PWA no guarda las respuestas de salud. El endpoint conserva `Cache-Control: no-store`.

## Integración y despliegue

- API documentada con OpenAPI/Swagger.
- GitHub Actions valida backend, frontend y navegador en Ubuntu. Los jobs ordinarios no acceden a Neon ni despliegan aplicaciones. Consulta el [flujo de CI](development-workflow.md#ci-en-github-actions).
- Docker pospuesto hasta la fase de infraestructura de base de datos.

## Explícitamente fuera de alcance

Microservicios, Kubernetes, Redis, servicios pagos, dependencias innecesarias, facturación electrónica directa e integraciones que asuman una API pública del facturador gratuito de la DIAN.

## Infraestructura de demostración

La [guía de despliegue](deployment.md) describe una PWA estática en Cloudflare Pages Free y NestJS en Render Free, con promoción manual desde el mismo SHA aprobado. El modo demo limita la API a salud HTTP y su preflight, deshabilita Swagger y mantiene desactivada la persistencia. Neon sigue reservado para desarrollo y testing. El frontend informa de una posible reactivación tras un fallo sin iniciar un ciclo de reintentos.
