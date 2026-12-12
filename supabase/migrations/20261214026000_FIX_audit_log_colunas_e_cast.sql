-- FIX de auditoria: `public.audit_log` foi criada em 20251230000001 com 11 colunas, mas tres
-- consumidores foram escritos esperando o schema rico de `public.audit_logs`:
--
--   * public.log_audit_event() (20260513140135:48-70, redefinida em 20260619152035) insere
--     user_email, user_nome e entity_label — e usada por src/services/auditService.ts:82;
--   * public.audit_sensitive_row_change() (20260715174907:53 e 20260715174925) insere as mesmas
--     colunas, e roda em AFTER INSERT/UPDATE/DELETE de ajustes_estoque, orders e
--     gamificacao_transacoes;
--   * src/pages/admin/AuditoriaCriticaPage.tsx:127 le entity_label, e src/services/auditService.ts:65
--     filtra por user_email.
--
-- Medido em ensaio: `insert into ajustes_estoque` falha com
--   column "user_email" of relation "audit_log" does not exist
-- ou seja, o operador nao consegue solicitar ajuste de estoque.
--
-- Segundo defeito no mesmo trigger: `COALESCE(NEW, OLD)::jsonb` — o Postgres nao converte
-- registro para jsonb por cast; precisa de to_jsonb(). Erro: cannot cast type
-- ajustes_estoque to jsonb.
--
-- Correcao pela causa raiz: criar as 3 colunas que todo o codigo espera em audit_log (e o
-- indice que o filtro por prefixo do auditService usa) e trocar o cast do rotulo. Nao mexe em
-- policies, GRANT nem em audit_logs.

alter table public.audit_log
  add column if not exists user_email text,
  add column if not exists user_nome text,
  add column if not exists entity_label text;

create index if not exists idx_audit_log_user_email on public.audit_log (user_email);

do $mig$
declare
  v_def text;
  v_antes text;
begin
  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace and p.proname = 'audit_sensitive_row_change';

  if v_def is null then
    raise notice 'audit_sensitive_row_change ausente: nada a corrigir';
    return;
  end if;

  v_antes := v_def;
  v_def := replace(
    v_def,
    'COALESCE((COALESCE(NEW, OLD)::jsonb ->> ''motivo''), ''-'')',
    'COALESCE((to_jsonb(COALESCE(NEW, OLD)) ->> ''motivo''), ''-'')'
  );

  if v_def = v_antes then
    raise notice 'audit_sensitive_row_change: cast ja corrigido ou expressao ausente';
  else
    execute v_def;
    raise notice 'audit_sensitive_row_change: cast de registro trocado por to_jsonb';
  end if;
end
$mig$;
