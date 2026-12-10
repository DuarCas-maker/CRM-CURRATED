# Plantillas ausentes en Campañas — STANDARD

El usuario solicita restaurar la selección de plantillas y poder preparar campañas. Sin decisiones nuevas de negocio; se reutilizan permisos, plantillas, firma, secuencia y aprobación manual existentes. La publicación del módulo ya está autorizada en este chat. No se activan campañas ni envían correos durante pruebas.

Causa: el bootstrap de Pipeline OS desde ddcd1c0 omite email_templates y campaign_assets para evitar consultas históricas. CampaignFlowPanel seguía pasando ese workspace parcial al compositor y la biblioteca, sin lector propio. La revisión quedaba además en «Revisando» cuando no había plantilla. Lectura productiva del 10/12, 16:16 UTC: tres plantillas activas, tres secuencias de cuatro pasos y una con funding_model. No se recuperan ni recrean plantillas: los datos existen.

- FR-001 / AC-001: abrir Campañas carga su catálogo autorizado completo, incluidos modelo financiero, pasos, versiones y assets, sin volver a leer el historial o modificar bootstrap.
- FR-002 / AC-002: carga, vacío y error son estados distintos; error permite reintento manual y no habilita crear una campaña con catálogo desconocido. Se conservan selección de leads y demás configuración.
- FR-003 / AC-003: catálogo sirve al selector y biblioteca; tras guardar una plantilla se refresca. Lecturas se cancelan al salir y no se comparten entre usuarios.
- FR-004 / AC-004: mantener sesión/MFA/RLS, historial de versiones y escrituras existentes. Cero SQL, cambios de permisos, Bouncer o envíos de prueba reales.
