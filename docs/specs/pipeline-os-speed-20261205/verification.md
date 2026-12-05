# Verificación

Código:125 pruebas relacionadas pasan,0 fallos/omisiones. Incluyen bootstrap, Page, Board/Master/Tareas, RLS, rutas reales de Campañas, funnel, financiación, cancelación, observaciones y polling. Node22.23.4; pruebas offline con loaders existentes. TypeScript y build de producción Next16.3.8 con copia pública sin env pasan (61 páginas generadas). git diff --check pasa. Se retiró reformateo ajeno al cambio.

Rojo/verde: bootstrap original tropieza con lectura histórica simulada57014; candidato no la despacha. Intervalo original inicia3 refrescos en90s mientras carga; candidato0. GET que ignora abort termina por plazo30s; se cancelan hermanos ante fallo y páginas posteriores tras abandono. No prueba cancelación garantizada de transacciones PostgreSQL ya ejecutándose.

Revisión propia: permisos y transporte de POST/envíos intactos; no nueva dependencia, caché compartida ni cifras parciales. Tres pollers protegidos:15s en leads,30s en resumen/detalle. Bootstrap no se usa con case y no publica listTotal ficticio. Limitación abierta: SQL global de correo sigue fallando hasta corregir su coste; los cambios de código no se presentan como recuperación completa.

Producción antes: Coolify muestra dos fallos de Tareas15695/15032ms por mail_conversations_visible/57014(8021/8017ms). Workspace16298–28322ms y100 comprobaciones de acceso. Worker Running, DB healthy; muestra reciente de100 líneas sin agotamiento de conexiones/memoria. Hay aviso de cambios de configuración de Supabase sin aplicar, preexistente; no se guardó ni reinició nada.

Diagnóstico autorizado:6 consultas de solo catálogo y EXPLAIN sin ANALYZE completadas, sin datos de clientes ni mutaciones. Salida privada en.local propia; solo volúmenes/hashes se resumen en bugfix.md. Corrección SQL requerirá STRICT, pruebas, respaldo/reversa y nueva aprobación.

Pendiente: despliegue del código y métricas nuevas de Campañas; optimizar correo con evidencia y verificar tres cargas reales con datos/filtros. Mostrar el título no acredita recuperación.

Segunda verificación:146 pruebas pasan,0 fallos/omisiones; incluye SQL con contrato de permisos portable en JSON (preserva CRLF de las fuentes al clonar), cursor de historial y límites reales17. Build Next webpack, TypeScript y diff-check pasan. Regresión de COUNT rojo en Board/Tareas/Master y verde tras lector de historial; no se omiten filas ni se usa página corta como fin.

Publicación ddcd1c0: Coolify Finished, primer healthcheck healthy y rolling update completado.060 aplicado con aprobación explícita: respaldo verificado, hashc9446bcecc03fd93158ce69b1320d6bc, atributos intactos,983ms, sin escritura de registros. Entrada observada1498ms. Tareas recupera52 filas semánticas(tabla+cabeceras) pero lectura25554ms: todavía no cumple mejora suficiente. Correo pasa a330ms total y163ms máximo. Campañas/control6504ms; pool1123–1192ms y leads2392–2536ms;21 checkboxes en la preparación completada. Nueva publicación del cursor de historial pendiente de postflight.

Medición e44317a: Tareas19255ms, datos visibles, sin57014; aún insuficiente. Delta siguiente consolida los3 históricos bajo RLS, filtro final de padres elegibles antes de uso, páginas hasta1000 y secuencia hasta vacío.87 regresiones relevantes, TypeScript, build Next webpack y diff-check correctos; prueba roja por lotes repetidos y verde con un stream, incluyendo evidencia ajena excluida. Se comprueba que una relación incompleta falle en vez de aparentar vacío. Pendiente la medida de este delta en producción.

8c335cd no aceptado: la secuencia global única de mensajes no completó bajo30s y la interfaz volvió a error. Se retira íntegramente ese delta de lectura y sus dos tests específicos, conservando060, bootstrap, polling/cancelación y cursor por lotes de e44317a. No se declara mejoría por esa prueba; no se mantiene un ajuste que empeoró producción. El siguiente release incluye la reversa y lectura de archivo de Master sin COUNT con telemetría propia para identificar su fallo.

Candidato de catálogo activo:132 pruebas de aplicación pasan(0 fallos/omisiones), incluyendo RLS SQL real con dos usuarios y lector nuevo sin COUNT de opportunity_workspace; TypeScript, build Next webpack y diff-check correctos. El adaptador de prueba implementa gt con parámetro SQL y respeta la ausencia de COUNT, sin relajar permisos. Mantiene lotes históricos≤50 y su concurrencia previa. No modifica SQL remoto ni las reglas de060.

Master03338bd: fallo real master_pipeline.lead_workspace/57014,8018ms en la consulta; total16000ms. El archivo no fue la causa de ese fallo. Nueva regresión reproduce exactamente57014 en COUNT de leads y pasa al reutilizar cursor sin COUNT, con351 filas/cap17 y permisos intactos.30 pruebas de rutas/lectores relacionadas más RLS real con expediente archivado excluido pasan; TypeScript/build Next webpack también. No hace falta ampliar la autorización SQL060.
