# Publicación del código

Destino: CRM CURRATADED, aplicación rv8rpfxhf0mbxprge6h6ki9c de Coolify, crm.finlabinc.com. Misma web y autorización explícita de producción/push de este chat. Base remota2ce90e4 comprobada antes de integrar únicamente este delta. Docker/manifest/dependencias/variables/worker sin cambios; no migración automática.

Preflight ejecutado:125 pruebas relacionadas, TypeScript, build Next webpack aislado sin env y diff-check pasan. Fuentes del WIP original preservadas mediante worktree separado. Commit propio y push fast-forward a main; confirmar Coolify Finished, commit y healthy. Si webhook no despliega, Redeploy desde esta aplicación, sin reiniciar DB/worker.

Postflight: health200; APIs protegidas anónimas401/no-store; entrada autenticada, Tareas y Campañas con datos/filtros y tiempos repetidos. Consultar métricas nuevas sanitizadas. No enviar campañas, verificar leads ni tocar configuración en vivo. El bloqueo57014 de correo permanece pendiente hasta una corrección SQL aprobada; no declararlo solucionado por renderizar la navegación.

Reversa: revertir exclusivamente el commit de este delta y publicar ese revert, tras comprobar main actual. No reset, force push ni reversa del SQL059 previo. Para cualquier nueva migración remota: preparar artefactos STRICT, respaldo privado verificable, reversa y autorización específica.
