CREATE OR REPLACE FUNCTION public.fechar_execute_anon_funcao_nova()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  alvo text;
BEGIN
  FOR alvo IN
    SELECT c.object_identity
      FROM pg_event_trigger_ddl_commands() c
      JOIN pg_proc p ON p.oid = c.objid
     WHERE c.schema_name = 'public'
       AND c.command_tag = 'CREATE FUNCTION'
       AND p.prokind = 'f'
       AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = p.oid AND d.deptype = 'e')
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', alvo);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', alvo);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', alvo);
    END IF;
  END LOOP;
END
$function$
