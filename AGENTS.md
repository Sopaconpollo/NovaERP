# AGENTS.md — Instrucciones permanentes para agentes de NovaERP

Este archivo contiene reglas permanentes para cualquier agente de programación que trabaje en este repositorio. Su documentación de referencia está en `docs/`.

## 1. Principios generales

- Respetar la fase vigente y el alcance aprobado; no adelantarse a fases posteriores.
- Evitar sobreingeniería. No introducir microservicios, Kubernetes, Redis, servicios de pago ni dependencias innecesarias.
- Codificar en TypeScript en frontend y backend. No implementar funcionalidad sin pruebas asociadas.
- Documentar decisiones relevantes en `docs/` y registrar cambios en `CHANGELOG.md`.
- No crear, modificar ni eliminar archivos fuera del alcance solicitado sin aprobación.

## 2. Arquitectura aprobada

- Frontend: React + Vite + TypeScript, Tailwind CSS, shadcn/ui, PWA con `vite-plugin-pwa`.
- Backend: NestJS + TypeScript, monolito modular, API REST documentada con OpenAPI/Swagger.
- Datos: PostgreSQL con Prisma, con Neon como proveedor de desarrollo y pruebas. Mantener la lógica empresarial independiente del proveedor.
- Precisión: aritmética decimal en el backend; separar precisión interna, presentación monetaria y reglas de redondeo (escalas propuestas en `docs/business-rules.md`).
- Pruebas: Jest, Vitest y Playwright según la capa. CI con GitHub Actions.
- Node.js 24 (`.nvmrc`); npm como gestor inicial. Docker pospuesto a la fase de infraestructura de base de datos.

## 3. Reglas críticas de negocio y dinero

- **Nunca usar números de punto flotante para cálculos monetarios.** Usar tipos decimales y políticas de redondeo explícitas.
- Garantizar aislamiento de información entre empresas (multi-tenancy) en todas las capas.
- La autorización se ejecuta **siempre en el servidor**; nunca confiar solo en el cliente.
- Operaciones críticas (movimientos, pagos, inventario) deben ser transacciones atómicas.
- Mantener trazabilidad y auditoría de cambios. No eliminar arbitrariamente movimientos confirmados: proveer reversión y corrección.
- Separar la numeración comercial interna de la numeración fiscal. No generar CUFE ficticios ni numeraciones fiscales simuladas.
- Versionar las reglas tributarias por fecha de vigencia.
- Prevenir operaciones duplicadas (idempotencia en operaciones críticas).
- Aplicar principio de mínimo privilegio.
- No permitir operaciones financieras definitivas sin conexión en el MVP.
- Mantener exportación y portabilidad de datos.

## 4. Límites legales

- NovaERP no es proveedor de facturación electrónica y no emite facturas fiscales.
- Las proformas deben identificarse claramente como **no válidas como factura de venta**.
- No asumir una API pública del facturador gratuito de la DIAN; el registro de facturas externas se diseñará como importación/registro, sin depender de esa suposición.
- Los cálculos tributarios son estimaciones sujetas a revisión profesional, no declaraciones oficiales.
- Los reportes administrativos no se presentan como estados financieros certificados.
- La contabilidad formal y la facturación electrónica directa quedan para fases posteriores.
- Las reglas fiscales y contables definitivas requieren validación profesional antes de aplicarse.
- No inventar disposiciones legales ni afirmar cumplimiento de Ley 1314 de 2009, Decreto 2420 de 2015, Ley 43 de 1990, Ley 1581 de 2012, Código de Comercio, Estatuto Tributario o normativa DIAN vigente sin validación profesional. Ver `docs/legal-scope.md`.

## 5. Seguridad y datos

- Nunca almacenar credenciales, tokens ni datos empresariales reales en Git. Usar variables de entorno ignoradas por `.gitignore` (por ejemplo `.env`).
- No exponer secretos en logs, mensajes de error, commits ni informes.
- No almacenar información financiera sensible en la caché de la PWA.
- No ejecutar `push`, `merge` ni commits sin aprobación explícita. No crear remotos duplicados.

## 6. Flujo de trabajo

- El commit fundacional se publica en `main`; el trabajo posterior se realiza en ramas `feature/*` y se integra mediante pull requests revisadas.
- Usar commits convencionales (por ejemplo `docs: ...`, `feat: ...`, `fix: ...`, `test: ...`).
- Revisar `git status` y `git diff` antes de proponer cambios.
- La aprobación del supervisor de arquitectura es requisito para avanzar de fase.
- Consultar `docs/roadmap.md` para la secuencia de versiones y `docs/development-workflow.md` para el flujo detallado.
