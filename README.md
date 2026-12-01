# NovaERP

> PWA gratuita de gestión empresarial y asistencia contable para microempresas, pequeños comerciantes y pymes colombianas.

## Estado actual

**Fases 0.3 y 0.3.1 — Frontend y PWA.** Ya existe una aplicación React/Vite/TypeScript con diseño responsive, navegación, dashboard vacío y service worker. **El backend, la base de datos, la autenticación y las funcionalidades de negocio siguen sin implementarse.**

## Propósito

Reducir la carga administrativa, comercial, documental y burocrática de los negocios colombianos, sin obligar a cambiar de contador ni de proveedor de facturación electrónica. NovaERP inspira su funcionamiento en Alegra, SIIGO, Odoo y ERPNext, pero construye una identidad, implementación y experiencia de usuario propias.

## Stack aprobado

| Capa | Tecnología |
|---|---|
| Frontend | React, Vite, TypeScript estricto |
| Estilos | Tailwind CSS, shadcn/ui |
| PWA | vite-plugin-pwa |
| Backend | NestJS, TypeScript (aún no inicializado) |
| Base de datos | PostgreSQL, independiente del proveedor de alojamiento |
| ORM | Prisma (aún no inicializado) |
| API | REST, documentada con OpenAPI/Swagger |
| Arquitectura | Monolito modular |
| Pruebas | Jest, Vitest, Playwright según corresponda |
| Integración continua | GitHub Actions, prevista para una fase posterior |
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
├── backend/               (vacía, .gitkeep)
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

## PWA y política de caché

La caché del service worker se limita a recursos estáticos públicos de la aplicación (JS, CSS, HTML, SVG, PNG y fuentes). **No se cachean respuestas de APIs, documentos privados, credenciales, datos financieros ni información personal.** El fallback de navegación excluye `/api` y sus subrutas. No hay sincronización en segundo plano ni operaciones financieras sin conexión. La actualización es controlada: la app muestra un aviso y aplica la nueva versión solo cuando la usuaria lo confirma. Ver [docs/architecture.md](docs/architecture.md).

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

La rama de trabajo de esta fase es `feature/frontend-pwa`, creada desde `main`. No se realizan push ni merge sin aprobación del supervisor de arquitectura; ver [docs/development-workflow.md](docs/development-workflow.md).
