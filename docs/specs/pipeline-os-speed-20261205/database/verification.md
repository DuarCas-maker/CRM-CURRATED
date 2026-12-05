# Verificación SQL y aceptación STRICT

AC-DB01: resultados completos de059 y candidato iguales para superadmin, seller_admin, closer_admin, seller, closer y ajeno; incluidos casos archivados/no cualificados, conversaciones vacías, áreas mixtas, redacción de asunto/submission/process y respuesta. MFA ausente, actor inactivo y anon conservan denegación. Prueba en PGlite con las definiciones exactas de permisos leídas del catálogo autorizado.

AC-DB02: prueba de200 casos:1911 evaluaciones de current_app_role antes,10 después (incluye comprobaciones de asunto seguro preservadas). El CTE de permisos evalúa actor una vez. Benchmark ficticio1889 casos/1889 conversaciones/5667 mensajes:1744 filas idénticas;059437/425/431ms, candidato50/45/50ms. No representa latencia nativa de producción.

AC-DB03: migración/reversa preservan todos los atributos pg_proc excepto prosrc; repetición falla por drift y el hash incorrecto causa rollback. Hash fuente5aec37664aba3b60375426679e39929b → c9446bcecc03fd93158ce69b1320d6bc. No se cambia vista, RLS, firma, ACL o propietario.

Riesgo revisado: proyección duplica las reglas055 para evitar miles de invocaciones SQL anidadas. Se bloquea la aplicación si difiere uno de6 hashes de helpers, y la prueba compara columnas completas bajo cada rol. El contrato debe mantenerse junto a futuras modificaciones de permisos.

Aplicación/backup/postflight remotos todavía pendientes de aprobación específica. No declarar velocidad real hasta comprobar los datos en Tareas y Campañas.

060 autorizado y aplicado: backupVerified=true, attributesUnchanged=true, clientRowsWritten=false;983ms. Correo en Tareas:3 lecturas,330ms total, máximo163ms frente al timeout previo8017–8021ms. Fuente despuésc9446bcecc03fd93158ce69b1320d6bc. El bloqueo SQL de correo se corrigió; Tareas completa pero25,554ms por otros históricos, tratado en el delta de código adicional.
