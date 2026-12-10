# Verificación

Conciliación exclusivamente de lectura con el CSV local y base productiva: 969 filas; 770 missing_email, 198 incorporados/verificados y un correo ya conocido por Gmail. Proveedor identificado por el ID suministrado en la captura; las 198 filas CRM tienen ese provider_batch_id y estado completed. No se llamó a la API de Bouncer. Los resultados ya están conciliados y no requieren recuperación.

Conciliación adicional por SHA256 de los correos normalizados, sin exponer direcciones: los 199 correos únicos del archivo coinciden con 198 contactos incorporados de ese lote y una dirección ya conocida por Gmail; cero direcciones sin conciliar. Los hashes se usaron únicamente en memoria/archivos privados, no en evidencia pública.

Implementado: resumen previo sobre todas las filas de la columna detectada, oculto si el usuario elige otro mapeo; historial con filas revisadas, incorporados, duplicados y errores, más clasificación bajo demanda usando el lector autorizado existente. No se crean correos ni se alteran reglas de importación o verificación.

Quince pruebas offline pasaron: 969/199/770 sin limitarse a la muestra; normalización/duplicados/mapeo distinto; progreso completado con errores; clasificación malformada no se vuelve un cero; endpoint real con sesión/origen/rol, muestra de diez filas y resumen completo; regresiones del lector, importación idempotente, XLSX rich text y catálogo. TypeScript, build Next.js webpack y diff --check pasan. La primera ejecución detectó una expectativa demasiado amplia del test para un lote sin errores (la frase «0 filas con errores» es correcta); se acotó a la etiqueta de estado sin cambiar ninguna condición del producto.

Revisión propia: sin SQL ni permisos, envíos, jobs o POST a proveedores; lectura de estado de un lote solo al expandirlo, cancelable y con reintento manual. El máximo autorizado de verificación sigue siendo el contrato original y no se aumentó. No se almacenan datos de clientes en Git ni logs. Pendiente publicar y verificar el lote existente.

Rollout: push fast-forward de este cambio a main, comprobar Success/Running en Coolify y estado del lote desde sesión humana; probar solo vista previa ficticia, nunca confirmar su registro. Reversa: revert/publicación de este commit; cero migraciones o backfill.

Primer postflight de d21be25: web/worker Success/Running. El lote real muestra 969 filas revisadas, 198 nuevos, un conocido y 770 errores; el detalle autorizado muestra 198 únicos, 175 válidos, diecinueve dudosos/inconclusos, cuatro inválidos y cero pendientes/en curso/revisión técnica. Vista previa ficticia de 969 filas confirma 199 correos únicos y 770 faltantes. Se cerró con Salir sin guardar, sin registrar una importación. La revisión visual detectó que el estilo global info-banner colocaba título y párrafos en columnas estrechas; se corrige solo ese aviso a distribución vertical. Ningún dato real se subió para probar la vista previa.
