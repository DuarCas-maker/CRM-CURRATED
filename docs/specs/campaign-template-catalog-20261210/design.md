# Diseño

Extender GET /api/campaign-templates sin id con un listado de plantillas y assets bajo sesión/MFA y rol de administración de campañas. El GET con id conserva el contrato de historial. Cliente de usuario y RLS, nunca clave de servicio. Paginación estable y cancelación propagada; respuestas privadas sin cache.

CampaignFlowPanel obtiene el catálogo al montarse mediante un hook local; no depende del workspace bootstrap ni bloquea estadísticas o leads. Compositor y biblioteca comparten la misma respuesta. Solo se permite abrir el compositor cuando terminó la carga y hay una plantilla activa; el usuario puede seguir seleccionando leads mientras carga. Los refrescos de estadísticas no solicitan el catálogo de nuevo; guardar/archivar o reintentar sí. No cambiar el algoritmo de envíos ni la revisión SQL de candidatos.

Reversa: publicar el commit anterior; no hay migración ni datos que revertir. Riesgo: expiración de sesión o lectura de catálogo fallida; se muestra error y reintento, sin tratarlo como catálogo vacío.
