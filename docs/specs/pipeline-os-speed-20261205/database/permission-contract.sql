CREATE OR REPLACE FUNCTION public.current_app_role()
 RETURNS app_role
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select role from public.profiles where id=auth.uid() and active and coalesce(auth.jwt()->>'aal','')='aal2'
$function$;

CREATE OR REPLACE FUNCTION public.can_area(case_id uuid, area case_area)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select public.can_case(case_id) and (area<>'closer' or public.can_manage_case_flow(case_id))
$function$;

CREATE OR REPLACE FUNCTION public.can_edit_case(case_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select public.can_manage_case_flow(case_id) $function$;

CREATE OR REPLACE FUNCTION public.can_case(case_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select exists(select 1 from public.opportunities o where o.id=case_id and (o.email_qualified_at is not null or o.historical_approved_at is not null) and
 (public.current_app_role() in ('superadmin','seller_admin','closer_admin') or (public.current_app_role()='seller' and o.seller_id=auth.uid()) or (public.current_app_role()='closer' and o.closer_id=auth.uid())))
$function$;

CREATE OR REPLACE FUNCTION public.can_manage_case_flow(case_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select public.can_case(case_id) and exists(select 1 from public.opportunities o where o.id=case_id and o.archived_at is null and
 (public.current_app_role() in ('superadmin','seller_admin','closer_admin') or coalesce(o.closer_id,o.seller_id)=auth.uid()))
$function$;

CREATE OR REPLACE FUNCTION s01_i02.phase(case_id uuid)
 RETURNS case_area
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select case when o.handed_off_at is null then 'seller'::public.case_area else 'closer'::public.case_area end
 from public.opportunities o where o.id=case_id
$function$;
