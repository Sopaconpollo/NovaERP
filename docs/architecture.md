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
backend/    aplicación NestJS/TypeScript (vacía en esta fase)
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
- `npm audit`: cuatro avisos moderados en dependencias transitivas de build de `vite-plugin-pwa` (`workbox-build`, `glob`, `minimatch`). Las versiones corregidas quedan fuera de los rangos de Workbox 7.4.1 y glob 11.1.0. El riesgo residual corresponde a la compilación. Usar patrones estáticos controlados por el repositorio, compilar código de confianza y volver a evaluar cuando Workbox publique rangos compatibles.

## Integración y despliegue

- API documentada con OpenAPI/Swagger.
- GitHub Actions se pospone a una fase posterior de infraestructura.
- Docker pospuesto hasta la fase de infraestructura de base de datos.

## Explícitamente fuera de alcance

Microservicios, Kubernetes, Redis, servicios pagos, dependencias innecesarias, facturación electrónica directa e integraciones que asuman una API pública del facturador gratuito de la DIAN.
