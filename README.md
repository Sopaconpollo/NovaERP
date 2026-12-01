# NovaERP

> PWA gratuita de gestión empresarial y asistencia contable para microempresas, pequeños comerciantes y pymes colombianas.

## Estado actual

Proyecto tras la **Fase 0.2.1 — Validación y commit fundacional**. En este momento solo existe documentación fundacional publicada en `main`: **no hay frontend, backend, base de datos, dependencias ni funcionalidades implementadas**. Las carpetas `frontend/`, `backend/`, `database/` y `scripts/` están vacías y se mantienen con `.gitkeep`.

## Propósito

Reducir la carga administrativa, comercial, documental y burocrática de los negocios colombianos, sin obligar a cambiar de contador ni de proveedor de facturación electrónica. NovaERP inspira su funcionamiento en Alegra, SIIGO, Odoo y ERPNext, pero construye una identidad, implementación y experiencia de usuario propias.

## Stack aprobado

| Capa | Tecnología |
|---|---|
| Frontend | React, Vite, TypeScript |
| Estilos | Tailwind CSS, shadcn/ui |
| PWA | vite-plugin-pwa |
| Backend | NestJS, TypeScript |
| Base de datos | PostgreSQL, independiente del proveedor de alojamiento |
| ORM | Prisma |
| Precisión monetaria | Aritmética decimal en el backend; `NUMERIC(20,6)` propuesto para importes, costos unitarios y cantidades, y `NUMERIC(12,8)` para tasas |
| API | REST, documentada con OpenAPI/Swagger |
| Arquitectura | Monolito modular |
| Pruebas | Jest, Vitest, Playwright según corresponda |
| Integración continua | GitHub Actions |
| Gestor de paquetes | npm |
| Node.js | Rama 24 (ver `.nvmrc`), sujeta a compatibilidad de dependencias |
| Docker | Pospuesto hasta la fase de infraestructura de base de datos |

## Estructura del repositorio

```
.
├── README.md
├── AGENTS.md
├── CHANGELOG.md
├── .gitignore
├── .nvmrc
├── docs/
│   ├── product-scope.md
│   ├── architecture.md
│   ├── legal-scope.md
│   ├── business-rules.md
│   ├── roadmap.md
│   └── development-workflow.md
├── frontend/     (vacía, .gitkeep)
├── backend/      (vacía, .gitkeep)
├── database/     (vacía, .gitkeep)
└── scripts/      (vacía, .gitkeep)
```

## Puesta en marcha (planificada)

Requisitos previos previstos: Node.js 24 y npm. Docker no es necesario en esta fase y su incorporación está pospuesta a la fase de infraestructura de base de datos. Los comandos de instalación, desarrollo y pruebas se definirán cuando se inicialicen los proyectos frontend y backend; **en esta fase no se instalan dependencias**.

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

El historial remoto estaba vacío al iniciar el proyecto. El commit fundacional se publica en `main`. El trabajo posterior se realiza en ramas `feature/*` mediante pull requests; no se realizan push ni merge sin aprobación del supervisor de arquitectura; ver [docs/development-workflow.md](docs/development-workflow.md).
