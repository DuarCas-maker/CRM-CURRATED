# Diseño

Añadir modo explícito bootstrap=1 a view=pipeline cuando no hay case. Misma autenticación y cliente Supabase del usuario. Reutilizar readWorkspace y sus convenciones; omitir catálogo de expedientes y fuentes relacionadas, campañas y plantillas que los módulos vivos cargan mediante APIs propias. Conservar perfiles/cuentas, importaciones recientes, notificaciones, lenders/contactos, preferencias y banderas reales. Etiquetar pipeline_bootstrap; no presentar listTotal/hasMore como un total real.

Page y refresh sin expediente usan bootstrap. Detalle por case mantiene el camino completo, con metadatos/archivos/accesos intactos. Conversaciones obtiene datos/permiso del hilo en su API y el selector de clientes consulta su API al abrirse; las plantillas y Campañas ya poseen lectores dedicados. No cambiar UI/cifras o módulos de otro checkout.

Regresión: cliente falso rechaza cualquier consulta histórica/catálogo o RPC por expediente en bootstrap, pero responde directorios/preferencias. Prueba bootstrap rojo/verde, el mismo flag junto a case mantiene detalle completo y consultas de CRM normales siguen iguales. La página debe pasar el flag; live sidebar/hero conserva guiones hasta Board real.

Tras logs actuales, actualizar este diseño con la segunda causa y su prueba antes de implementar cambios de consultas. Una migración SQL requerirá STRICT, preparación, respaldo/reversa y aprobación específica nueva; las autorizaciones previas del diagnóstico y059 no se amplían a otra mutación de BD.

Segundo hallazgo trazado: GET no propaga Request.signal a los clientes Supabase; al cancelar el navegador, las siguientes páginas/lotes siguen pudiendo despacharse. readRequestFetch transmite cancelación de ruta/SDK/Request y rechaza nuevas peticiones abandonadas. Se usa exclusivamente en GET/lectores; POST/acciones/envíos conservan su transporte. Telemetría de Board y Campañas reutiliza el observador seguro de Tareas, solo recursos/códigos/duración.

Campañas: el intervalo30s se ejecutaba también durante loading y cambiaba revision, abortando la solicitud pendiente. useCampaignPolling queda pausado mientras carga; al terminar vuelve a iniciar el intervalo y conserva la pausa en pestañas ocultas. Refresh es estable con useCallback. Los GET de campañas usan WorkspaceReader con el mismo límite30s, nunca una ampliación, y cancelación del componente; un transporte bloqueado termina en error visible, sin reintentos de comandos ni contadores falsos.

Regresión real del hook con timers: política anterior reinicia tres veces en90s durante la carga inicial; política nueva cero. Se comprueban lectura lenta, refresco pendiente, pestaña oculta y cleanup. Bootstrap rojo por57014 de opportunity_workspace y verde sin esa petición; detalle/CRM intactos. No se acredita velocidad productiva con estas pruebas.

Rollout: código en worktree aislado, Node22/dependencias existentes, pruebas offline/build sin env. Main actual verificado antes de fast-forward/push; Coolify/health/postflight de listas y no solo título. Publicación de la misma web autorizada en este chat. Reversa de delta propio, sin reset/stash/clean de WIP ajeno o cambios de worker/envíos.

Postflight confirma060: correo330ms total, máximo163ms; Tareas aún25554ms por messages(38 lecturas,total46298ms), documents(17403ms) y case_events(13106ms). Cambio STANDARD adicional: solo esas tres relaciones pasan de COUNT exacto repetido a cursor ID con terminación vacía, mismo filtro RLS, columnas/lotes≤50/cap4 y presupuesto6. No usar página corta como prueba de fin; errores, IDs repetidos/decrecientes y límite fallan sin éxito parcial. Los catálogos y sus totales exactos conservan el lector actual. Se verifican caps1/17/500 y regresión con COUNT rechazado antes de publicar.
