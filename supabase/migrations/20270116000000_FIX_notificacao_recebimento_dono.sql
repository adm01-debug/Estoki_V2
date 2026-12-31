-- NOTIFICACAO DE RECEBIMENTO SEM DONO: todo lote que muda de status quebrava a atualizacao.
--
-- Sintoma (30/12/2026, prova no banco reconstruido pela E265): o gatilho trigger_notificacao_recebimento
-- insere em public.notificacoes sem a coluna tenant_id. A coluna e NOT NULL com default
-- public.effective_tenant_id(), que devolve NULL quando nao ha sessao (rotina, service_role, reprocessamento).
-- Resultado: registrar chegada, marcar divergencia e concluir conferencia estouram
--   'null value in column "tenant_id" of relation "notificacoes"'
-- e o recebimento NUNCA chega ao fim. Efeito em producao: 16 lotes em 'recebido'/'divergencia'/'conferido'
-- e ZERO notificacoes de recebimento (a ultima notificacao da base e de 12/08/2026).
--
-- Correcao: a notificacao passa a nascer da funcao public.criar_notificacao, que usa o dono explicito
-- quando recebe (o lote) e senao effective_tenant_id(). O texto e os tipos das notificacoes nao mudam.
--
-- Idempotente: CREATE OR REPLACE. Volta: supabase/rollbacks/<esta versao>.volta.sql

CREATE OR REPLACE FUNCTION public.criar_notificacao(
  p_tipo text, p_titulo text, p_mensagem text,
  p_referencia_tipo text DEFAULT NULL, p_referencia_id uuid DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
declare
  v_id uuid;
  v_tenant uuid;
begin
  if coalesce(nullif(btrim(coalesce(p_tipo, '')), ''), nullif(btrim(coalesce(p_titulo, '')), '')) is null then
    raise exception 'notificacao sem tipo e sem titulo' using errcode = '22023';
  end if;

  -- O dono NUNCA vem de quem chama. Vem da propria sessao (effective_tenant_id) ou, quando a referencia e
  -- um lote, do lote. Assim ninguem grava notificacao na empresa de outro.
  v_tenant := public.effective_tenant_id();
  if v_tenant is null and p_referencia_tipo = 'lote' and p_referencia_id is not null then
    select l.tenant_id into v_tenant from public.lotes l where l.id = p_referencia_id;
  end if;
  if v_tenant is null then
    raise exception 'notificacao_sem_dono: sem sessao e sem lote para dizer a empresa' using errcode = '22023';
  end if;

  insert into public.notificacoes (tenant_id, tipo, titulo, mensagem, referencia_tipo, referencia_id)
  values (v_tenant, p_tipo, p_titulo, p_mensagem, p_referencia_tipo, p_referencia_id)
  returning id into v_id;
  return v_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notificar_recebimento_lote(
  p_id uuid, p_status text, p_titulo text, p_mensagem text
) RETURNS uuid
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
begin
  return public.criar_notificacao(
    'recebimento_' || p_status, p_titulo, p_mensagem, 'lote', p_id);
end;
$function$;

CREATE OR REPLACE FUNCTION public.trigger_notificacao_recebimento()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_produto_nome text;
begin
  -- As colunas do registro entram qualificadas (new.status, new.numero_lote...): sem o prefixo, o plpgsql
  -- procura primeiro uma coluna da tabela do gatilho e explode com 'record new has no field'.
  if old.status is distinct from new.status then
    select nome into v_produto_nome from public.produtos where id = new.produto_id;

    if new.status = 'recebido' then
      perform public.notificar_recebimento_lote(new.id, 'chegou', 'Recebimento Chegou',
        'Lote ' || new.numero_lote || ' (' || coalesce(v_produto_nome, 'Produto') || ') chegou e está pronto para conferência.');
    end if;

    if new.status = 'divergencia' then
      -- Lote antigo sem conferencia deixa a quantidade NULL e o texto virava NULL; como mensagem e NOT NULL,
      -- o INSERT daria erro e derrubaria a propria mudanca de status. Zero e o valor honesto aqui.
      perform public.notificar_recebimento_lote(new.id, 'divergencia', 'Divergência no Recebimento',
        'Lote ' || new.numero_lote || ' (' || coalesce(v_produto_nome, 'Produto') || ') tem divergência: ' ||
        'Pedido ' || coalesce(new.quantidade_pedida::text, new.quantidade_inicial::text) || ' un, ' ||
        'Recebido ' || coalesce(new.quantidade_conferida, new.quantidade_atual, new.quantidade_inicial, 0)::text || ' un.');
    end if;

    if new.status = 'conferido' then
      perform public.notificar_recebimento_lote(new.id, 'conferido', 'Recebimento Conferido',
        'Lote ' || new.numero_lote || ' (' || coalesce(v_produto_nome, 'Produto') || ') foi conferido com sucesso.');
    end if;
  end if;

  return new;
end;
$function$;

COMMENT ON FUNCTION public.criar_notificacao(text, text, text, text, uuid) IS
  'Cria notificacao com o dono da sessao ou, sem sessao, o dono do lote referenciado. Nao aceita empresa de quem chama.';

COMMENT ON FUNCTION public.notificar_recebimento_lote(uuid, text, text, text) IS
  'Notificacao de mudanca de status de lote; o dono vem do proprio lote.';
revoke all on function public.criar_notificacao(text, text, text, text, uuid) from public, anon;
revoke all on function public.notificar_recebimento_lote(uuid, text, text, text) from public, anon;
grant execute on function public.criar_notificacao(text, text, text, text, uuid) to authenticated, service_role;
grant execute on function public.notificar_recebimento_lote(uuid, text, text, text) to authenticated, service_role;
