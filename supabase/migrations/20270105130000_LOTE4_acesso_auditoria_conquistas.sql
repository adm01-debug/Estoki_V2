-- LOTE 4 - ACESSO POR UNIDADE, AUDITORIA E CONQUISTAS (F365, F365b e leitura de conquistas)
--
-- Substitui 20261226090000_F365, 20261226100000_F365b e 20261229220000, arquivadas em
-- _archived/2026-12-27-nunca-aplicadas. As duas primeiras dividiam o numero com outra migration ja
-- aplicada, e por isso nunca entraram. Conteudo igual ao delas.
--
-- Nenhum dado muda. Idempotente. Volta: estado-anterior-estoki/volta-lote4.sql (coordenacao).
set local lock_timeout = '5s';

-- 1. pagamentos e membros: administrador de uma unidade deixa de ver as outras -------------------
-- As regras permissivas somam por OU; so a restritiva garante o recorte. Quem ja via a propria
-- unidade continua vendo. O login (`supabase_auth_admin`) nao e afetado.
drop policy if exists tenant_isolation on public.pagamentos;
create policy tenant_isolation on public.pagamentos
  as restrictive for all to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

drop policy if exists tenant_isolation on public.tenant_members;
create policy tenant_isolation on public.tenant_members
  as restrictive for all to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

comment on policy tenant_isolation on public.pagamentos is
  'F365: administrador de uma unidade nao le nem grava pagamento de outra.';
comment on policy tenant_isolation on public.tenant_members is
  'F365: administrador de uma unidade nao ve nem gerencia membro de outra.';

-- 2. Conquistas ativas visiveis a operador e supervisor (a regra por unidade continua valendo) ---
drop policy if exists conquistas_definicoes_leitura_autenticada on public.conquistas_definicoes;
create policy conquistas_definicoes_leitura_autenticada on public.conquistas_definicoes
  for select to authenticated
  using (ativo);

-- 3. Auditoria: a unidade vem do registro auditado ----------------------------------------------
-- Rotina e funcao de borda rodam sem sessao: `effective_tenant_id()` volta nulo, a coluna e
-- obrigatoria e o INSERT da auditoria derrubava a gravacao do pedido, ajuste ou pontuacao.
CREATE OR REPLACE FUNCTION public.audit_sensitive_row_change() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_user_nome text;
  v_action text;
  v_entity_id text;
  v_entity_label text;
  v_old jsonb;
  v_new jsonb;
  v_tenant_id uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
    v_tenant_id := (v_new ->> 'tenant_id')::uuid;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
    v_tenant_id := COALESCE((v_new ->> 'tenant_id')::uuid, (v_old ->> 'tenant_id')::uuid);
  ELSE
    v_action := 'delete';
    v_old := to_jsonb(OLD);
    v_entity_id := (OLD).id::text;
    v_tenant_id := (v_old ->> 'tenant_id')::uuid;
  END IF;

  -- Sem sessao (edge, cron, service_role) effective_tenant_id() volta NULL; o registro
  -- auditado e a fonte confiavel do tenant.
  IF v_tenant_id IS NULL THEN
    v_tenant_id := public.effective_tenant_id();
  END IF;

  IF v_user_id IS NOT NULL THEN
    SELECT p.email, p.nome INTO v_user_email, v_user_nome
    FROM public.profiles p WHERE p.id = v_user_id;
  END IF;

  v_entity_label := TG_TABLE_NAME || ' ' || v_action;
  IF TG_TABLE_NAME = 'ajustes_estoque' THEN
    v_entity_label := 'Ajuste: ' || COALESCE((COALESCE(v_new, v_old) ->> 'motivo'), '-');
  ELSIF TG_TABLE_NAME = 'orders' THEN
    v_entity_label := 'Pedido ' || COALESCE((COALESCE(v_new, v_old) ->> 'codigo'), v_entity_id);
  ELSIF TG_TABLE_NAME = 'gamificacao_transacoes' THEN
    v_entity_label := 'Transacao gamificacao (' || v_action || ')';
  END IF;

  INSERT INTO public.audit_log (
    tenant_id, user_id, action, entity_type, entity_id,
    old_values, new_values, user_email, user_nome, entity_label, metadata
  ) VALUES (
    v_tenant_id, v_user_id, v_action, TG_TABLE_NAME, v_entity_id,
    v_old, v_new, v_user_email, v_user_nome, v_entity_label,
    jsonb_build_object('trigger_op', TG_OP, 'schema', TG_TABLE_SCHEMA)
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;
