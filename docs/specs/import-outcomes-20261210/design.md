# Diseño y reversa

Un analizador puro cuenta campos Email normalizados con normalizeEmail/validEmail; no produce ni exporta identidades. POST de vista previa ya analiza todas las filas antes de devolver diez de muestra: se añade un resumen de la columna detectada. Es presencia/formato, no clasificación de entregabilidad. ImportWizard lo muestra solo si coincide con el mapeo actual; otros mapeos conservan la revisión habitual al importar.

Reemplazar la lista plana de historial por filas con resumen de resultados y detalle de verificación bajo demanda. Reutilizar campaign_import_status, sesión/MFA/RLS y campaignRead cancelable. Sin polling, consultas históricas globales o backend nuevo. No inferir consumo de créditos a partir de contactos válidos, ya que pueden reutilizar resultados anteriores.

Reversa: revertir el commit del arreglo y desplegar, sin migraciones ni datos que restaurar. No corregir las filas sin correo con direcciones deducidas, datos del dominio o nombres. La corrección de esas fuentes requiere direcciones reales.
