# Pipeline OS: timeout recurrente —05/12/2026 — STANDARD

Incidente urgente en producción, base2ce90e4. Foto del usuario: banner WorkspaceReader30s, Inicio sin contadores; Tareas abiertas y Campañas no completan. Continúa el alcance confirmado: revisar/aplicar mejoras en la web habitual y publicarlas, conservar cifras/permisos y no enviar campañas. Sin nuevas decisiones de negocio pendientes. Acceso a logs pendiente de inicio de sesión del usuario; no se abren env reales.

FR-01: entrada y módulos completan sin depender de datos ajenos a la pantalla ni requerir recargas manuales. AC-01: bootstrap de Pipeline no consulta expedientes/historial de correo/permisos por expediente; las pantallas usan sus lectores reales y los contadores no cargados permanecen desconocidos, no cero.
FR-02: conservar conteos completos, filtros por cuenta, autorización/MFA y detalle del expediente. AC-02: modo bootstrap solo para pipeline sin case; con case siempre se ejecuta la lectura completa. Sin caché compartida, service role, timeouts ampliados o retorno exitoso de datos parciales.
FR-03: comprobar Tareas y Campañas reales y medir fuentes antes de optimizar otra consulta. AC-03: pruebas con volumen/cap real reducido y errores; typecheck/build; postflight humano de entrada/listas/filtros y métricas sanitizadas. No declarar optimizado por mostrar únicamente el encabezado.

Hallazgo confirmado en código: SSR carga100 expedientes, todas sus relaciones y100 mail_access_context antes de devolver la interfaz, aunque Tareas/Campañas consultan APIs independientes. La página ya aisló Board (bb21a7b), pero no aisló ese Workspace completo. Navegación real de comprobación llegó al encabezado en≤25.499ms incluyendo control; los contadores seguían desconocidos. No es una prueba de que Board completó.

Coolify revisado05/12: CRM y worker Running; DB healthy. Dos fallos reales de Tareas:15695ms y15032ms, ambos pipeline_os.mail_conversations_visible/57014, consulta individual8021/8017ms. Workspace16298–28322ms con100 mail_access_context y3–4 lecturas de la proyección. Confirmado H2 para correo; Campañas requiere nueva telemetría, no se atribuye aún a un SQL concreto.

Diagnóstico de catálogo autorizado y ejecutado05/12: función visible_conversations conserva hash5aec37664aba3b60375426679e39929b; aproximadamente1889 conversaciones,10172 mensajes,2143 oportunidades y31394 mensajes de archivo. El Function Scan materializa el conjunto global antes del filtro externo. No se modificó la base ni se consultaron registros de clientes.
