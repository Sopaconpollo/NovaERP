# Changelog

Todos los cambios relevantes de NovaERP se registran aquí. El formato sigue las ideas de [Keep a Changelog](https://keepachangelog.com/) y el versionado semántico cuando corresponda. **No se han publicado versiones todavía.**

## [Unreleased]

### Added

- Documentación fundacional del producto, arquitectura, alcance legal, reglas de negocio, roadmap y flujo de desarrollo.
- `README.md`, `AGENTS.md`, `.gitignore` y `.nvmrc` (Node.js 24).
- Carpetas vacías `frontend/`, `backend/`, `database/` y `scripts/` con `.gitkeep`.
- Commit fundacional publicado en `main` sobre un repositorio remoto que no tenía commits ni archivos previos.

### Changed

- N/A.

### Fixed

- N/A.

### Decisiones documentadas

- PostgreSQL independiente del proveedor de alojamiento; Docker continúa pospuesto.
- Licencia pendiente de aprobación: se consideran MIT y AGPL v3.
- Aritmética decimal en el backend; propuesta de `NUMERIC(20,6)` para importes, costos unitarios y cantidades, y `NUMERIC(12,8)` para tasas.
- Precisión interna, presentación monetaria y reglas de redondeo tratadas por separado.
- Reglas fiscales y contables definitivas sujetas a validación profesional.
- Sin información financiera sensible en la caché de la PWA y sin operaciones financieras definitivas sin conexión en el MVP.

## [0.1.0] — Planificada

Fundamentos, PWA e infraestructura. Pendiente de implementación y aprobación; ver `docs/roadmap.md`.

## [0.2.0] — Planificada

Empresas, usuarios y permisos.

## Licencia

Pendiente de decisión de la propietaria. Se consideran MIT y AGPL v3; no se ha creado un archivo `LICENSE`.
