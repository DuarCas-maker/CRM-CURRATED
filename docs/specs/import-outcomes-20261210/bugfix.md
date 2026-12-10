# Filas procesadas frente a correos verificados — STANDARD

El usuario pide explicar y corregir la aparente diferencia 969/198. No hay una decisión de negocio nueva: conservar correos únicos, no inventar direcciones, no repetir verificaciones ni consumir créditos para el diagnóstico. Publicación cubierta por el flujo de correcciones del módulo en este chat. Sin SQL ni cambios de datos.

Conciliación real: CSV 969 filas, 199 con correo de formato válido y único, 770 sin correo, cero errores de parseo. Lote CRM 00960471-503c-4099-b50d-bdd05df658ab: 198 incorporados, un duplicado conocido por Gmail (sin crear contacto) y 770 errores missing_email. Consentimiento y solicitud Bouncer: 198. El lote 6b1ae2af3e1113d541346af8 tiene las 198 verificaciones completed, 175 valid, cuatro invalid y diecinueve uncertain (Bouncer muestra dieciséis risky y tres unknown). Ningún contacto del lote queda pendiente o sin solicitud. La inscripción de 969/969 completed representa filas revisadas, no éxito total ni créditos consumidos.

- FR-001 / AC-001: historial distingue filas revisadas, leads incorporados, duplicados y errores; completed con errores nunca se presenta como éxito total de verificación.
- FR-002 / AC-002: expandir un lote permite consultar clasificación actual mediante el lector de estado autorizado existente; carga/error con reintento, sin acciones de verificación o envío.
- FR-003 / AC-003: la vista previa calcula sobre todas las filas la presencia/formato del correo en la columna detectada y distingue esa comprobación de Bouncer. Si cambia el mapeo de correo no muestra un resumen correspondiente a otra columna; mantiene advertencia general.
- FR-004 / AC-004: conservar validación, deduplicación, consentimiento y límites actuales. No reimportar ni modificar CSV/clientes; cero POST a proveedores, Bouncer o activación de campañas durante pruebas.
