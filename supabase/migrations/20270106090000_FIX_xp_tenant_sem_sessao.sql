-- Preenche tenant_id das tabelas de XP quando o INSERT não tem sessão (service_role/cron).
-- Mesmo padrão de tg_estoque_posicao_fill_tenant (20261216160000): só age com tenant_id NULL.
-- Critério igual ao de current_tenant_id()/auth hook: vínculo mais antigo. Sem vínculo, continua NULL (F469).
CREATE OR REPLACE FUNCTION public.tg_gamificacao_fill_tenant()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    SELECT tm.tenant_id INTO NEW.tenant_id
      FROM public.tenant_members tm
     WHERE tm.user_id = NEW.user_id
     ORDER BY tm.created_at ASC, tm.id ASC
     LIMIT 1;
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.tg_gamificacao_fill_tenant() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_gamificacao_usuarios_fill_tenant ON public.gamificacao_usuarios;
CREATE TRIGGER trg_gamificacao_usuarios_fill_tenant BEFORE INSERT ON public.gamificacao_usuarios
  FOR EACH ROW EXECUTE FUNCTION public.tg_gamificacao_fill_tenant();

DROP TRIGGER IF EXISTS trg_xp_historico_fill_tenant ON public.xp_historico;
CREATE TRIGGER trg_xp_historico_fill_tenant BEFORE INSERT ON public.xp_historico
  FOR EACH ROW EXECUTE FUNCTION public.tg_gamificacao_fill_tenant();

DROP TRIGGER IF EXISTS trg_conquistas_usuarios_fill_tenant ON public.conquistas_usuarios;
CREATE TRIGGER trg_conquistas_usuarios_fill_tenant BEFORE INSERT ON public.conquistas_usuarios
  FOR EACH ROW EXECUTE FUNCTION public.tg_gamificacao_fill_tenant();

DROP TRIGGER IF EXISTS trg_desafios_usuarios_fill_tenant ON public.desafios_usuarios;
CREATE TRIGGER trg_desafios_usuarios_fill_tenant BEFORE INSERT ON public.desafios_usuarios
  FOR EACH ROW EXECUTE FUNCTION public.tg_gamificacao_fill_tenant();