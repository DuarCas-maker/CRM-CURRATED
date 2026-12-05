# Aceptación060

- AC-DB01: dada059 y las definiciones actuales055, al consultar cada rol se conserva cada columna y el mismo conjunto autorizado, incluidos archivos, redacciones, caso sin cualificar/archivado, MFA y desactivación. Pasa comparación SQL con datos ficticios; anon sigue denegado.
- AC-DB02: dado volumen1889 casos, al ejecutar el candidato el actor de permisos se materializa una vez;1744 filas idénticas. Pasa; el benchmark local reduce~430ms a~45–50ms. Contador estable en200 casos1911→10, incluidos checks seguros de asunto.
- AC-DB03: dada una fuente/helper distinta, el release falla cerrado y revierte su transacción; dada060, rollback restaura059 y todos los atributos. Pasa prueba de fuente, helpers y hash de postflight.
- AC-DB04: en producción, antes de aplicar se comprueba destino y respaldo; después coincide hash y atributos. Pasa receipt production-result.json,983ms, sin escritura de registros. Tareas antes fallaba57014; después devuelve datos y correo máximo163ms. No hubo regresión que exigiera reversa.
- AC-03 general: rapidez de Tareas tras lector de historial y tres cargas reales, todavía en comprobación. El éxito SQL no se considera cierre de ese criterio.
