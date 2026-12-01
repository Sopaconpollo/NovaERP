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
frontend/   aplicación React/Vite/TypeScript (vacía en esta fase)
backend/    aplicación NestJS/TypeScript (vacía en esta fase)
database/   esquema Prisma, migraciones y datos semilla (vacía en esta fase)
scripts/    utilidades y tareas de soporte (vacía en esta fase)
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

## Integración y despliegue

- API documentada con OpenAPI/Swagger.
- CI con GitHub Actions una vez existan proyectos ejecutables.
- Docker pospuesto hasta la fase de infraestructura de base de datos.

## Explícitamente fuera de alcance

Microservicios, Kubernetes, Redis, servicios pagos, dependencias innecesarias, facturación electrónica directa e integraciones que asuman una API pública del facturador gratuito de la DIAN.
