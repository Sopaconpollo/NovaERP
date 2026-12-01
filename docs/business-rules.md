# Reglas de negocio — NovaERP

Reglas obligatorias de diseño e implementación. Las decisiones marcadas como **pendientes de validación** requieren aprobación antes de fijarse en código.

## 1. Valores monetarios

- Prohibido usar `float`/`double` para dinero. Usar aritmética decimal en el backend y tipos decimales en base de datos.
- **Propuesta de escala (pendiente de aprobación):** `NUMERIC(20,6)` para importes monetarios, costos unitarios y cantidades; `NUMERIC(12,8)` para tasas.
- Separar precisión interna, presentación monetaria y reglas de redondeo; documentar la política de redondeo por operación.
- **Pendiente de validación:** modo de redondeo por defecto para COP (propuesta: `HALF_UP`) y tratamiento de tasas/porcentajes. No fijar en código sin aprobación.

## 2. Aislamiento y permisos

- Toda entidad de negocio pertenece a una empresa; el contexto de empresa se valida en servidor en cada operación.
- Autorización del lado del servidor, con roles y permisos granulares.
- Principio de mínimo privilegio: cada rol solo accede a lo necesario.
- El portal del contador expone solo la información autorizada para ese rol.

## 3. Integridad de movimientos

- Operaciones críticas se ejecutan en transacciones atómicas (por ejemplo: venta + inventario + cartera).
- No eliminar arbitrariamente movimientos confirmados.
- Proveer mecanismos de **reversión y corrección** con auditoría de quién, cuándo y por qué.
- Prevenir duplicados con controles de idempotencia en operaciones críticas.
- No permitir operaciones financieras definitivas sin conexión en el MVP.
- No almacenar información financiera sensible en la caché de la PWA.

## 4. Numeración y documentos

- Separar la **numeración comercial interna** de la **numeración fiscal**.
- No generar CUFE ficticios ni numeraciones fiscales simuladas.
- Las proformas llevan una leyenda visible: **"Documento no válido como factura de venta"**.
- Los documentos externos (facturas de terceros) se registran/importan como datos de terceros, sin presentarlos como emitidos por NovaERP.

## 5. Tributación y reportes

- Versionar las reglas tributarias por **fecha de vigencia**; cada cálculo debe poder reproducirse con la versión vigente aplicable.
- Los resultados son estimaciones sujetas a revisión profesional, no declaraciones oficiales.
- Los reportes son administrativos y no se certifican como estados financieros.
- Las reglas fiscales y contables definitivas requieren validación profesional antes de aplicarse.

## 6. Inventario y cartera

- Kardex por producto y bodega con movimientos auditables.
- Pagos parciales y anticipos se registran aplicando a saldos de forma trazable.
- Estados de cuenta derivados de movimientos confirmados, no de valores editables directamente.

## 7. Datos del usuario

- Garantizar exportación y portabilidad de la información.
- No almacenar credenciales ni datos empresariales reales en Git.
- La documentación de supuestos y cálculos debe acompañar a cada regla implementada.

## 8. Pruebas

- Toda funcionalidad se entrega con pruebas: unitarias (Jest/Vitest) y de extremo a extremo (Playwright) cuando corresponda.
- Las reglas monetarias, de aislamiento y de reversión requieren cobertura explícita.
