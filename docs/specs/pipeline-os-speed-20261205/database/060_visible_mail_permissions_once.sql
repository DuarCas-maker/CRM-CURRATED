-- Pipeline OS load recovery. Requires explicit production approval and private definition backup.
begin;
set local lock_timeout='2s';
set local statement_timeout='10s';
do $pre$ begin
 if not pg_try_advisory_xact_lock(hashtextextended('pipeline-os-visible-mail-recovery',0)) then
   raise exception 'MAIL_PROJECTION_RELEASE_BUSY';
 end if;
 if (select md5(prosrc) from pg_proc where oid=to_regprocedure('s01_i02.visible_conversations()'))
   is distinct from '5aec37664aba3b60375426679e39929b' then raise exception 'MAIL_PROJECTION_SOURCE_DRIFT';end if;
 if not (select prosecdef and provolatile='s' and proconfig=array['search_path=""']::text[]
   from pg_proc where oid='s01_i02.visible_conversations()'::regprocedure) then
   raise exception 'MAIL_PROJECTION_CONTRACT_DRIFT';
 end if;
 if (select md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='current_app_role') is distinct from 'f81c041915e2a0d97e6eaeb529c1d347' then raise exception 'MAIL_PERMISSION_CONTRACT_DRIFT';end if;
 if (select md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='can_area') is distinct from '4329a704837d04032f27d1432b50e55b' then raise exception 'MAIL_PERMISSION_CONTRACT_DRIFT';end if;
 if (select md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='can_edit_case') is distinct from 'c4ba93428d3fcdc4b2ffc72ef0fc8b10' then raise exception 'MAIL_PERMISSION_CONTRACT_DRIFT';end if;
 if (select md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='can_case') is distinct from '73d56de5781b54b99ea8a4e0992c16a0' then raise exception 'MAIL_PERMISSION_CONTRACT_DRIFT';end if;
 if (select md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='can_manage_case_flow') is distinct from '57a647f1f00e3320e41a4efcab687149' then raise exception 'MAIL_PERMISSION_CONTRACT_DRIFT';end if;
 if (select md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='s01_i02' and p.proname='phase') is distinct from 'd9ea918398bd62fcdfd05c48fdc6371f' then raise exception 'MAIL_PERMISSION_CONTRACT_DRIFT';end if;
end $pre$;
create temporary table pipeline_projection_before on commit drop as
 select to_jsonb(p)-'prosrc' as attributes from pg_proc p
 where oid='s01_i02.visible_conversations()'::regprocedure;
CREATE OR REPLACE FUNCTION s01_i02.visible_conversations()
 RETURNS TABLE(id uuid, opportunity_id uuid, submission_id uuid, account_id uuid, gmail_thread_id text, subject text, area case_area, needs_attention boolean, updated_at timestamp with time zone, process_id uuid, recipient_email text, inbox_activated_at timestamp with time zone, manually_incorporated_at timestamp with time zone, gmail_delivery_thread_id text, can_reply boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 with actor as materialized (
   select auth.uid() as id, public.current_app_role() as role
 ), case_ids as materialized (
   select distinct c.opportunity_id from public.conversations c
 ), permissions as materialized (
   -- Equivalent to 055 can_case/can_area/can_manage_case_flow/can_edit_case.
   -- The release checks their exact source hashes; changes to these rules must update this projection.
   select o.id as opportunity_id,
     (o.archived_at is null and (a.role in ('superadmin','seller_admin','closer_admin')
       or coalesce(o.closer_id,o.seller_id)=a.id)) as closer_allowed
   from public.opportunities o join case_ids i on i.opportunity_id=o.id cross join actor a
   where (o.email_qualified_at is not null or o.historical_approved_at is not null)
     and (a.role in ('superadmin','seller_admin','closer_admin')
       or (a.role='seller' and o.seller_id=a.id)
       or (a.role='closer' and o.closer_id=a.id))
 )
 select c.id,c.opportunity_id,
   case when p.closer_allowed then c.submission_id end,c.account_id,c.gmail_thread_id,
   case when p.closer_allowed then c.subject else
     coalesce((select a.subject from public.gmail_archive_messages a where a.id=m.archive_message_id),
       (select x.subject from public.outbox x where x.message_id_header=m.internet_message_id
         and x.conversation_id=c.id and public.can_area(x.opportunity_id,x.area) limit 1),
       'Conversation') end,
   coalesce(m.area,c.area),coalesce(m.direction='inbound',false),m.sent_at,
   case when p.closer_allowed then c.process_id end,
   (select participant->>'email' from jsonb_array_elements(coalesce(m.participants,'[]')) participant
     where participant->>'role'='to' limit 1),
   null::timestamptz,null::timestamptz,null::text,p.closer_allowed
 from public.conversations c
 join permissions p on p.opportunity_id=c.opportunity_id
 left join lateral (
   select x.* from public.messages x where x.conversation_id=c.id and
     case x.area when 'general' then true
       when 'seller' then true when 'closer' then p.closer_allowed end
   order by x.sent_at desc,x.id desc limit 1
 ) m on true
 where m.id is not null or (
   not exists(select 1 from public.messages x where x.conversation_id=c.id)
   and case c.area when 'general' then true
     when 'seller' then true when 'closer' then p.closer_allowed end
 )
$function$;
do $post$ begin
 if (select to_jsonb(p)-'prosrc' from pg_proc p where oid='s01_i02.visible_conversations()'::regprocedure)
   is distinct from (select attributes from pipeline_projection_before) then
   raise exception 'MAIL_PROJECTION_ATTRIBUTES_CHANGED';end if;
 if (select md5(prosrc) from pg_proc where oid='s01_i02.visible_conversations()'::regprocedure)
   is distinct from 'c9446bcecc03fd93158ce69b1320d6bc' then raise exception 'MAIL_PROJECTION_HASH_MISMATCH';end if;
end $post$;
commit;
