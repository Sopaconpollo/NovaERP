# Aprovisionamiento local

Antes de ejecutar SQL, confirmar que PostgreSQL está limitado al entorno local y que la autenticación y los permisos de red se han verificado. Usar una sesión interactiva de `psql` en loopback con una cuenta administrativa autorizada. Ejecutar `provision-local.sql` desde esa sesión. El script se detiene si ya existen bases o roles con los nombres previstos. Una interrupción puede dejar aprovisionamiento parcial porque PostgreSQL crea bases fuera de transacciones. Revisarlo manualmente sin borrar ni reutilizar objetos preexistentes.

El script crea `novaerp_dev`, `novaerp_test` y `novaerp_shadow`, y no establece contraseñas. Configurar las tres credenciales distintas mediante `\password novaerp_migrate`, `\password novaerp_runtime` y `\password novaerp_test_runtime` en la sesión privada. Usar SCRAM en el entorno verificado. Guardar las URLs únicamente en configuración local ignorada o en el entorno privado. Consultar `backend/.env.example` para los nombres.

Las revocaciones abarcan las bases NovaERP y sus esquemas. Otras bases del mismo clúster pueden tener permisos de conexión heredados de PUBLIC que este procedimiento no modifica. Revisar ese límite antes de compartir el clúster con cargas de trabajo ajenas a NovaERP.
