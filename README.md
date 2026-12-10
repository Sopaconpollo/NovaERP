# NovaERP

> PWA gratuita de gestión empresarial y asistencia contable para microempresas, pequeños comerciantes y pymes colombianas.

## Estado actual

**Fase 0.7.1 — Integración continua.** El frontend PWA está integrado y el backend local expone un endpoint de salud y documentación OpenAPI. La Fase 0.5 usa Neon PostgreSQL para el desarrollo y las pruebas de persistencia. La CI de esta fase queda pendiente de revisión y de su primera ejecución en GitHub. La exposición pública, el uso de datos empresariales reales, la autenticación y las funcionalidades de negocio siguen fuera del alcance.

## Propósito

Reducir la carga administrativa, comercial, documental y burocrática de los negocios colombianos, sin obligar a cambiar de contador ni de proveedor de facturación electrónica. NovaERP inspira su funcionamiento en Alegra, SIIGO, Odoo y ERPNext, pero construye una identidad, implementación y experiencia de usuario propias.

## Stack aprobado

| Capa | Tecnología |
|---|---|
| Frontend | React, Vite, TypeScript estricto |
| Estilos | Tailwind CSS, shadcn/ui |
| PWA | vite-plugin-pwa |
| Backend | NestJS, TypeScript estricto, Express |
| Base de datos | PostgreSQL, independiente del proveedor de alojamiento |
| ORM | Prisma 7 |
| API | REST, documentada con OpenAPI/Swagger |
| Arquitectura | Monolito modular |
| Pruebas | Jest, Vitest, Playwright según corresponda |
| Integración continua | GitHub Actions con Ubuntu 24.04 y Node.js 24 |
| Gestor de paquetes | npm, con `package-lock.json` versionado |
| Node.js | Rama 24 (ver `.nvmrc`), sujeta a compatibilidad de dependencias |
| Docker | Pospuesto hasta la fase de infraestructura de base de datos |

## Estructura del repositorio

```
.
├── .gitattributes
├── .gitignore
├── .nvmrc
├── README.md
├── AGENTS.md
├── CHANGELOG.md
├── docs/
│   ├── product-scope.md
│   ├── architecture.md
│   ├── legal-scope.md
│   ├── business-rules.md
│   ├── roadmap.md
│   └── development-workflow.md
├── frontend/
│   ├── package.json / package-lock.json
│   ├── vite.config.ts / tsconfig.json / eslint.config.js / components.json
│   ├── index.html
│   ├── public/            (favicon.svg, icons/, robots.txt)
│   └── src/               (app, components, layouts, features, pages, hooks, lib, styles, types, test)
├── backend/               (NestJS, configuración, módulo de salud y pruebas)
├── database/              (vacía, .gitkeep)
└── scripts/               (generador original de iconos PWA)
```

## Puesta en marcha del frontend

Requisitos: **Node.js 24** y **npm**. No se requiere Docker ni servicios externos.

```bash
cd frontend
npm ci
npm run dev
```

La aplicación de desarrollo queda disponible en `http://localhost:5173`.

| Comando | Descripción |
|---|---|
| `npm ci` | Instalación reproducible desde `package-lock.json`. |
| `npm run dev` | Servidor de desarrollo (sin service worker). |
| `npm run lint` | ESLint sobre todo el frontend. |
| `npm run typecheck` | Verificación de TypeScript en modo estricto. |
| `npm run test` | Pruebas unitarias y de componentes con Vitest (modo no interactivo). |
| `npm run test:watch` | Pruebas en modo observación. |
| `npm run build` | Typecheck + compilación de producción con service worker en `dist/`. |
| `npm run preview` | Sirve `dist/` localmente para probar la PWA instalable. |

Para probar la compilación de producción y el service worker:

```bash
cd frontend
npm run build
npm run preview -- --port 4173
```

Luego abrir `http://localhost:4173`.

## Puesta en marcha del backend

Desde `backend/` con Node.js 24:

```bash
npm ci
npm run dev
```

Usa `backend/.env.example` como plantilla para `backend/.env` cuando quieras cambiar la configuración. El archivo local está ignorado por Git.

| Variable | Predeterminado | Valores |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `test` o `production`. |
| `PORT` | `3000` | Entero de 1 a 65535. |
| `HOST` | `127.0.0.1` | Dirección IP o `localhost`. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` en desarrollo y lista vacía en otros entornos | Orígenes HTTP(S) canónicos separados por comas, sin rutas ni comodines. |
| `SWAGGER_ENABLED` | `true` en desarrollo y `false` en otros entornos | `true` o `false`. |

- `GET /api/health` devuelve la salud del proceso HTTP y `Cache-Control: no-store`.
- `GET /api/docs` y `GET /api/docs-json` sirven Swagger UI y el documento OpenAPI cuando se habilitan.
- `npm run start` inicia el código TypeScript sin observación. Para probar el artefacto compilado usa `npm run build` y `npm run start:prod`.

La API es para desarrollo local. La persistencia solo está disponible para operaciones internas. La API carece de autenticación y no está preparada para exposición pública ni datos empresariales reales. El frontend y el backend se ejecutan por separado.

## Comprobar la API desde la PWA

En `backend/`, ejecuta `npm ci`, `npm run db:generate` y `npm run dev`. En otra terminal, desde `frontend/`, ejecuta `npm ci` y `npm run dev -- --host 127.0.0.1 --strictPort`. Abre `http://127.0.0.1:5173` y busca **Estado de la API** en Inicio. La comprobación solo solicita `GET /api/health` y mide la respuesta del proceso HTTP.

`VITE_API_BASE_URL` es pública y opcional. En desarrollo el valor predeterminado es `http://127.0.0.1:3000/api`. Al compilar, el valor predeterminado es `/api` en el mismo origen. Para usar otro servidor, configura la variable en `frontend/.env.local` antes de iniciar Vite o compilar. Usa HTTPS para orígenes remotos, con el prefijo `/api`, y configura el origen exacto del frontend en `CORS_ORIGINS` del backend si los orígenes son distintos. Consulta la [plantilla de configuración](frontend/.env.example).

## Persistencia de desarrollo

Consulta la [guía de persistencia](database/README.md) para generar el cliente Prisma y preparar bases y roles exclusivos. El backend permite iniciar el proceso HTTP sin una URL de ejecución y conserva el significado de `/api/health`.

## PWA y política de caché

La caché del service worker se limita a recursos estáticos públicos de la aplicación (JS, CSS, HTML, SVG, PNG y fuentes). **No se cachean respuestas de APIs, documentos privados, credenciales, datos financieros ni información personal.** El fallback de navegación excluye `/api` y sus subrutas. No hay sincronización en segundo plano ni operaciones financieras sin conexión. La actualización es controlada: la app muestra un aviso y aplica la nueva versión solo cuando la usuaria lo confirma. Ver [docs/architecture.md](docs/architecture.md).

## Integración continua

NovaERP CI verifica backend, frontend y Playwright Chromium en PR hacia `main` y en push a `main`. Las comprobaciones ordinarias funcionan sin conexiones a Neon. Consulta la [guía de CI y reproducción local](docs/development-workflow.md#ci-en-github-actions).

## Documentación

- [Alcance del producto](docs/product-scope.md)
- [Arquitectura](docs/architecture.md)
- [Alcance legal y límites](docs/legal-scope.md)
- [Reglas de negocio](docs/business-rules.md)
- [Roadmap](docs/roadmap.md)
- [Flujo de desarrollo](docs/development-workflow.md)

## Ámbito legal

NovaERP no es proveedor de facturación electrónica y no emite facturas fiscales. Las proformas se identifican como documentos no válidos como factura de venta. Los cálculos tributarios son estimaciones sujetas a revisión profesional y los reportes administrativos no son estados financieros certificados. Las obligaciones normativas listadas en [docs/legal-scope.md](docs/legal-scope.md) están pendientes de validación profesional; no se afirma cumplimiento normativo sin verificación.

## Licencia

Sin licencia definitiva: pendiente de aprobación de la propietaria. Se consideran **MIT y AGPL v3** como opciones, pero **no se ha creado un archivo `LICENSE`**.

## Control de cambios

La rama de trabajo de esta fase es `feature/github-actions-ci`, creada desde `main`. No se realizan push ni merge sin aprobación del supervisor de arquitectura; ver [docs/development-workflow.md](docs/development-workflow.md).
