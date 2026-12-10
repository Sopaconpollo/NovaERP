# Despliegue de demostración

La PWA estática se aloja en Cloudflare Pages Free. La API NestJS se ejecuta en Render Free y la PWA la consulta por HTTPS en un origen separado. La demo no usa ninguna base de datos. Neon queda reservado para desarrollo y testing. No usar datos reales ni presentar esta infraestructura como producción empresarial.

## Render Free

Usar un único Web Service Node, con checkout de la raíz de NovaERP y el plan **Free**. El archivo `render.yaml` es la referencia reproducible. Crear o sincronizar un Blueprint puede iniciar el primer despliegue, incluso con auto-deploy deshabilitado. Cuando se autorice, revisar la política de la cuenta y preferir configurar manualmente el servicio desde el SHA aprobado. Dejar el campo Root Directory vacío, elegir Node 24 según `.nvmrc` y deshabilitar auto-deploy y previews. No añadir método de pago ni bases, discos o planes de pago.

Build desde la raíz:

```sh
npm --prefix backend ci --include=dev
npm --prefix backend run db:generate
npm --prefix backend run build
npm --prefix backend prune --omit=dev
```

Arrancar con `npm --prefix backend run start:prod`. Configurar el health check HTTP en `/api/health`.

| Variable | Valor |
| --- | --- |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `PORT` | Asignado por Render |
| `NOVAERP_DEMO_MODE` | `true` como variable del proceso en build y runtime |
| `SWAGGER_ENABLED` | `false` |
| `CORS_ORIGINS` | Origen HTTPS exacto de la PWA, sin ruta ni comodines |

La demo omite archivos de entorno locales, ignora la configuración de persistencia y deshabilita Swagger. No configurar variables de Neon, URLs de migraciones ni secretos. Generar Prisma es una operación local. El runtime conserva el cliente generado y sus dependencias de producción. El modo demo admite GET en `/api/health` y preflight GET desde el origen configurado, sin cabeceras solicitadas o solo con `Accept`. Rechaza los demás métodos, la barra final y variantes de mayúsculas y codificación. Una respuesta de salud comprueba el proceso HTTP.

CORS determina qué orígenes pueden leer respuestas desde un navegador. No autentica usuarios ni bloquea clientes HTTP directos. Express mantiene su configuración por defecto sin confiar en el proxy. No se usa una cuota por IP hasta verificar en Render qué cabeceras sobrescribe el proxy y qué dirección representa al cliente. Para esta superficie sin base se conserva el límite de cuerpo HTTP y se vigila el uso. Si la exposición pública requiere un límite de solicitudes, evaluar controles en el perímetro que cubran también la URL directa de Render. No introducir un limitador por IP que agrupe a todos los clientes detrás del proxy ni aceptar valores de cabeceras aportados por clientes como identidad.

## Cloudflare Pages Free

Configurar el directorio `frontend`, Node 24 mediante `NODE_VERSION=24`, build `npm ci && npm run build` y salida `dist`. Establecer `VITE_API_BASE_URL` al URL HTTPS real del backend con ruta `/api` antes del build. Esta variable es pública y queda integrada en el JavaScript. Deshabilitar despliegue automático y previews. Elegir antes de crear el proyecto entre Git Integration y Direct Upload. Ambas opciones permiten publicar desde un checkout aprobado, aunque un proyecto de Direct Upload no se puede convertir después a Git Integration.

Se conserva el fallback SPA de Pages. El 404 acotado a `/api/` evita usar el shell de la SPA en rutas API equivocadas y no se precarga en Workbox. La regla para `/api` dirige al mismo espacio rechazado. `_headers` aplica políticas compatibles con el service worker sin sustituir el control de caché de la API. No hay Pages Functions. Verificar los códigos reales en Pages durante la primera publicación autorizada, especialmente la ruta exacta, rutas anidadas, barra final y HTML de fallback.

## Promoción manual y rollback

1. Registrar el SHA de `main` revisado y verificar Backend, Frontend y Playwright Chromium en success para ese SHA. Confirmar Free y ausencia de método de pago en el workspace. Revisar que conectar la integración no publique automáticamente un commit distinto del autorizado.
2. En Render, seleccionar el SHA aprobado desde la opción de despliegue manual de un commit específico. Registrar el ID del despliegue y comprobar `/api/health`: 200, JSON y `Cache-Control: no-store`. Verificar 404 para Swagger, métodos distintos de GET y rutas ajenas. Probar preflight permitido y origen denegado.
3. Compilar Pages desde el mismo SHA con la URL real de Render y publicar manualmente el artefacto. Registrar el ID del despliegue. Verificar rutas directas, manifest, instalación, actualización aceptada por el usuario, offline, y ausencia de respuestas API en Cache Storage. Comprobar que `/api` y `/api/prueba` no terminan en un HTML exitoso de la SPA. El primer acceso después de 15 minutos de inactividad puede exceder los cinco segundos del cliente; verificar que la interfaz permanece usable y permite volver a comprobar.
4. Ante un fallo, usar el rollback de cada proveedor al par de despliegues compatible previamente verificado. Registrar SHA y versiones, comprobar CORS y salud y probar clientes con un service worker ya instalado. Si se perdió el artefacto retenido, reconstruir desde el SHA anterior y revisar la configuración histórica que Render restaurará. En esta demo no hay esquema ni datos que revertir.

## Presupuesto y límites

La demo tiene presupuesto de **0 COP**. Cloudflare Pages Free ofrece 500 builds mensuales y tráfico estático gratuito. Render Free ofrece 512 MB de RAM, 0,1 CPU y 750 horas al mes por workspace. Hobby incluye 5 GB de egreso y 500 minutos de compilación al mes. Sin método de pago, el exceso puede suspender el servicio o las nuevas compilaciones. Render documenta un arranque en frío de aproximadamente un minuto tras suspender la instancia. La interfaz contempla el retraso de forma condicional y conserva el reintento manual, sin tráfico periódico.

En Windows con Node 24.18.0, el backend compilado ocupó 96.010 bytes y la PWA 380.789 bytes. La prueba en un directorio temporal con solo dependencias de producción registró 107.425.792 bytes de memoria residente (working set), 108.036.096 bytes de pico, 4,691 s hasta la primera respuesta y 3,41 ms de media para 20 solicitudes HTTP en loopback. El primer tiempo incluye lanzamiento del proceso y sondeo. Estas mediciones no validan el límite de Render.

En el emulador local de Pages, la navegación directa a `/ventas` obtuvo 200 con el shell SPA. `/api`, `/api/`, `/api/prueba` y `/api/nested/prueba` terminaron en 404 sin servir ese shell. Manifest y service worker respondieron 200; las respuestas probadas incluyeron `X-Frame-Options: DENY`.

La verificación de proxy, los headers efectivos de Pages, la memoria en Linux y los tiempos de Render quedan para una publicación autorizada. Railway Free queda como alternativa pendiente de validación.

Fuentes oficiales: [Render Free](https://render.com/docs/free), [Blueprint](https://render.com/docs/blueprint-spec), [rollback de Render](https://render.com/docs/rollbacks), [límites de Pages](https://developers.cloudflare.com/pages/platform/limits/), [rutas de Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) y [rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/).
