# Alcance legal y límites — NovaERP

Este documento describe límites y pendientes. **No constituye asesoría jurídica, contable ni tributaria**, y no declara que el software cumpla normativa alguna sin verificación profesional.

## Límites operativos del MVP

- NovaERP **no es proveedor tecnológico de facturación electrónica** y **no emite facturas fiscales**.
- Las proformas son documentos comerciales; deben identificarse claramente como **no válidos como factura de venta**.
- No se generan **CUFE ficticios** ni se usan numeraciones fiscales simuladas.
- Se prevé registrar/importar facturas emitidas por el facturador gratuito de la DIAN u otros sistemas externos. **No se asume la existencia de una API pública** de dicho facturador.
- Los cálculos tributarios son **estimaciones sujetas a revisión profesional**, no declaraciones oficiales.
- Los reportes administrativos **no se presentan como estados financieros certificados**.
- La contabilidad formal y la facturación electrónica directa podrán estudiarse en fases posteriores, previa validación.
- Las reglas fiscales y contables definitivas requieren validación profesional antes de aplicarse; mientras tanto solo se manejan estimaciones.

## Normativa pendiente de validación profesional

Las siguientes obligaciones y su aplicabilidad al producto quedan **pendientes de validación por un profesional competente**:

- Ley 1314 de 2009.
- Decreto 2420 de 2015.
- Ley 43 de 1990.
- Ley 1581 de 2012.
- Código de Comercio.
- Estatuto Tributario.
- Normativa DIAN vigente.

No se reproducen aquí disposiciones específicas porque no han sido verificadas para este proyecto. Toda afirmación de cumplimiento deberá basarse en una revisión documentada.

## Protección de datos y secreto profesional

- El tratamiento de datos personales y empresariales debe revisarse con criterio profesional antes de manejar datos reales.
- No almacenar credenciales, tokens ni datos empresariales reales en Git.
- Aplicar mínimo privilegio y aislamiento entre empresas.
- No almacenar información financiera sensible en la caché de la PWA ni permitir operaciones financieras definitivas sin conexión en el MVP.

## Regla de oro para el equipo

No inventar disposiciones legales, no afirmar cumplimiento sin verificar y mantener las advertencias de este documento visibles en las funciones donde apliquen (proformas, estimaciones tributarias, reportes).
