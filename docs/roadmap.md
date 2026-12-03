# Roadmap — NovaERP

Versiones planificadas. La documentación fundacional y el frontend PWA están integrados. Los fundamentos HTTP del backend se encuentran en revisión. Los alcances detallados se definirán y aprobarán antes de iniciar cada versión.

| Versión | Etapa | Estado |
|---|---|---|
| v0.1.0 | Fundamentos, PWA e infraestructura | Frontend y backend HTTP integrados. Persistencia aprobada para desarrollo y pruebas, en revisión para integración |
| v0.2.0 | Empresas, usuarios y permisos | Planificada |
| v0.3.0 | Contactos y catálogo | Planificada |
| v0.4.0 | Cotizaciones y ventas | Planificada |
| v0.5.0 | Inventario | Planificada |
| v0.6.0 | Compras y gastos | Planificada |
| v0.7.0 | Tesorería y cartera | Planificada |
| v0.8.0 | Gestión documental y facturación externa | Planificada |
| v0.9.0 | Asistencia tributaria y reportes | Planificada |
| v1.0.0 | Primera versión estable, seguridad y pruebas piloto | Planificada |

## Notas de alcance por etapa

- **v0.1.0:** bases del proyecto, estructura PWA e infraestructura necesaria, sin funcionalidades de negocio. La Fase 0.5 incorpora PostgreSQL 18 en Neon, Prisma, migraciones SQL y aislamiento multiempresa. La exposición pública queda para una fase posterior. GitHub Actions queda para una fase posterior de infraestructura. Docker se pospone a la fase de infraestructura de base de datos dentro de esta etapa.
- **v0.2.0:** multi-tenancy, autenticación, roles y permisos con autorización en servidor.
- **v0.3.0:** clientes, proveedores, productos y servicios.
- **v0.4.0:** cotizaciones, proformas no fiscales, órdenes de venta y remisiones.
- **v0.5.0:** bodegas, inventario y Kardex con movimientos atómicos.
- **v0.6.0:** órdenes de compra, compras, gastos y cuentas por pagar.
- **v0.7.0:** cuentas por cobrar, pagos parciales, anticipos, caja, bancos y estados de cuenta.
- **v0.8.0:** gestión documental, registro e importación de facturas externas y portal del contador.
- **v0.9.0:** asistencia tributaria colombiana como estimación y reportes administrativos.
- **v1.0.0:** endurecimiento de seguridad, auditoría, pruebas piloto y exportación para el contador.

La secuencia puede ajustarse por decisión del supervisor de arquitectura. No se iniciará una versión sin aprobación explícita de la anterior.
