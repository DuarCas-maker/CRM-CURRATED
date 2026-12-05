# Aplicación060 — preparada, no aplicada

Destino fijo https://supabase.finlabinc.com, CRM crm.finlabinc.com. Reemplaza exclusivamente s01_i02.visible_conversations(), sin registros/grants/políticas. Artefactos:060_visible_mail_permissions_once.sql, rollback.sql y production-function.mjs. Las dependencias y fuente deben coincidir con los hashes diagnosticados.

1. Con autorización explícita para060 y reutilizar.env.local solo en memoria, cargar las credenciales existentes sin imprimirlas. Ejecutar production-function.mjs --execute desde el worktree propio.
2. El runner comprueba destino/hash, guarda definición y atributos en.local propia ignorada y verifica el respaldo antes de modificar. SQL transaccional con advisory lock, lock_timeout2s/statement_timeout10s y guardas de6 helpers. Postflight comprueba nuevo hash y atributos intactos.
3. Comprobar tres entradas auténticas, Tareas con filas/filtros y Campañas sin comandos/envíos. Registrar métricas sanitizadas.
4. Si hay regresión atribuible, ejecutar production-function.mjs --execute --rollback bajo la misma autorización. Comprobar hash previo y atributos. No revertir el código ajeno ni reiniciar DB/worker ni aplicar la configuración pendiente del panel.

No se ejecuta automáticamente con el despliegue web. El plan sin--execute es completamente offline y no carga credenciales.
