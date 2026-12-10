# Verificación

Discovery: main ff67128 (05/12/2026). Workspace aislado desde esa base para conservar los cambios recientes y el WIP previo. Consulta productiva exclusivamente agregada: tres plantillas activas, todas con cuatro pasos, una con modelo financiero. No se leyeron clientes ni se modificaron datos.

Reproducción UI antes de publicar, desde sesión humana existente: Campañas → Plantillas dice «Todavía no hay plantillas guardadas», aunque la lectura agregada confirma tres activas. No se crea ni activa ninguna campaña.

Implementación: lector propio del catálogo al abrir Campañas, compartido entre biblioteca y compositor; GET existente conserva historial por id y agrega listado administrativo autorizado. UI distingue carga/error/vacío, permite reintento y conserva la selección de leads. Sin plantilla no simula una revisión en curso. Bootstrap e historial no se modifican.

Pruebas offline: 18 pasaron, cero fallos. Incluyen endpoint real con sesión/MFA denegada, rol no administrativo, paginación 1.001 filas, campos financieros/cuatro pasos, historial compatible y error sin falsa lista vacía; lector cliente con error/malformado/cancelación, mensajes accesibles y compositor vacío; regresión de bootstrap, entrada aislada, cancelación/polling, readiness y secuencia. TypeScript, build Next.js webpack y diff --check pasan. Sin dependencias nuevas ni SQL.

Revisión propia: solo cliente autenticado/RLS, sin credenciales de servicio; lectura privada/no-store y cancelación de solicitudes. Las estadísticas y listas de leads siguen independientes del catálogo. Pendiente publicación y comprobación del selector y vista previa en producción.

Rollout: push fast-forward a main desde ff67128; Coolify web/worker existentes sin cambios de configuración. Verificar Success/Running y UI autenticada sin Enviar campaña. Reversa: publicar revert del commit del arreglo, sin datos que restaurar.
