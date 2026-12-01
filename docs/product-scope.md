# Alcance del producto — NovaERP

## Visión

NovaERP es una PWA gratuita de gestión empresarial y asistencia contable dirigida inicialmente a microempresas, pequeños comerciantes y pymes colombianas. Busca reducir la carga administrativa, comercial, documental y burocrática del negocio sin obligar a cambiar de contador ni de proveedor de facturación electrónica.

Toma inspiración funcional de Alegra, SIIGO, Odoo y ERPNext, con identidad, implementación y experiencia de usuario propias.

## Módulos previstos para el MVP

1. Empresas, usuarios, roles y permisos.
2. Clientes y proveedores.
3. Productos y servicios.
4. Cotizaciones comerciales.
5. Órdenes de venta.
6. Órdenes de compra.
7. Remisiones.
8. Proformas no fiscales.
9. Inventario, bodegas y Kardex.
10. Compras y gastos.
11. Cuentas por cobrar y por pagar.
12. Pagos parciales y anticipos.
13. Caja y bancos.
14. Estados de cuenta.
15. Gestión documental.
16. Registro e importación de facturas externas.
17. Asistencia tributaria colombiana.
18. Reportes administrativos.
19. Exportación de información para el contador.
20. Portal del contador.

## Límites del MVP

- No se actúa como proveedor tecnológico de facturación electrónica y no se emiten facturas fiscales.
- Las proformas son documentos comerciales no fiscales, identificados explícitamente como no válidos como factura de venta.
- Se permite el registro/importación de facturas emitidas por sistemas externos, incluido el facturador gratuito de la DIAN, sin asumir una API pública de este.
- La asistencia tributaria ofrece estimaciones, no declaraciones oficiales.
- Los reportes son administrativos, no estados financieros certificados.
- La contabilidad formal y la facturación electrónica directa se estudian en fases posteriores.

## Principios de producto

- Aislamiento total de la información entre empresas.
- Simplicidad para negocios pequeños; evitar sobreingeniería.
- Portabilidad y exportación de la información del usuario.
- Trazabilidad de las operaciones y reversión segura de movimientos confirmados.
- Cálculos monetarios exactos con decimales y redondeo explícito.

## Fuera de alcance en esta fase

Cualquier implementación de los módulos anteriores. Esta fase solo establece documentación y estructura base. Para la secuencia de entrega, ver `roadmap.md`.
