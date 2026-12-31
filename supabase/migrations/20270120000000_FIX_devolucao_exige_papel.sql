-- DEVOLUCAO ABERTA PARA QUALQUER PESSOA LOGADA: registrar e mover devolucao mexem no estoque.
--
-- Medido em producao (30/12/2026, projeto ookjbflsnoefnsixrspc):
--   registrar_devolucao    acl = postgres | authenticated | service_role
--   mover_status_devolucao acl = postgres | authenticated | service_role
-- e o unico papel exigido dentro delas e "existe sessao" (auth.uid() is not null). Quem se cadastra
-- ganha sessao e, com ela, grava devolucao e move o registro para 'recebido', que chama
-- ajustar_saldo_posicao e CREDITA estoque. Tambem da baixa em peca de reposicao no mesmo commit.
--
-- Correcao: as duas passam a exigir papel de gestao (admin ou supervisor) no tenant do registro.
-- Operador e visitante sao recusados. A assinatura nao muda, nenhuma linha existente e alterada e o
-- resto do corpo fica identico ao que esta no ar.
--
-- Idempotente: CREATE OR REPLACE. Volta: supabase/rollbacks/<esta versao>.volta.sql

-- Trava unica das duas funcoes: papel de gestao na empresa certa.
CREATE OR REPLACE FUNCTION public.devolucao_exige_papel(p_tenant_id uuid, p_para_que text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Nao autenticado' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.user_roles ur
     where ur.user_id = v_uid
       and ur.role = any (case when p_para_que = 'registrar'
             then array['admin','supervisor','operador']::public.app_role[]
             else array['admin','supervisor']::public.app_role[] end)
       and (ur.tenant_id is null or p_tenant_id is null or ur.tenant_id = p_tenant_id)
  ) then
    raise exception 'Sem permissao para % em devolucao (registrar exige operador, supervisor ou admin; mover exige supervisor ou admin)', p_para_que
      using errcode = '42501';
  end if;
end;
$function$;

revoke all on function public.devolucao_exige_papel(uuid, text) from public, anon;
grant execute on function public.devolucao_exige_papel(uuid, text) to authenticated, service_role;

DROP FUNCTION IF EXISTS public.registrar_devolucao(public.tipo_registro_td, text, text, integer, public.motivo_td, text, text, text, text);

CREATE OR REPLACE FUNCTION public.registrar_devolucao(
  p_tipo public.tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer,
  p_motivo public.motivo_td, p_descricao text, p_sku text DEFAULT NULL::text,
  p_cliente text DEFAULT NULL::text, p_fornecedor text DEFAULT NULL::text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    PERFORM public.devolucao_exige_papel(effective_tenant_id(), 'registrar');
    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade invalida';
    END IF;
    IF p_pedido IS NULL OR length(trim(p_pedido)) = 0 THEN
        RAISE EXCEPTION 'Pedido obrigatorio';
    END IF;

    INSERT INTO public.trocas_devolucoes (
        tipo, pedido, cliente, fornecedor, produto, sku, quantidade,
        motivo, descricao_problema, status, data_abertura, aberto_por, tenant_id
    ) VALUES (
        p_tipo, trim(p_pedido), p_cliente, p_fornecedor, p_produto, p_sku, p_quantidade,
        p_motivo, p_descricao, 'aberto', now(), auth.uid(), effective_tenant_id()
    )
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.mover_status_devolucao(
  p_id uuid, p_status public.status_registro_td, p_resolucao text DEFAULT NULL::text,
  p_posicao_retorno_id uuid DEFAULT NULL::uuid, p_substituir_produto_id uuid DEFAULT NULL::uuid,
  p_substituir_quantidade integer DEFAULT NULL::integer, p_posicao_substituto_id uuid DEFAULT NULL::uuid
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reg public.trocas_devolucoes;
  v_pos_retorno uuid;
  v_produto uuid;
  v_saldo integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Nao autenticado';
  END IF;

  SELECT * INTO v_reg
  FROM public.trocas_devolucoes
  WHERE id = p_id
  FOR UPDATE;

  IF v_reg.id IS NULL THEN
    RAISE EXCEPTION 'Registro % nao encontrado', p_id USING ERRCODE = 'no_data_found';
  END IF;

  -- A trava entra DEPOIS de achar o registro para valer a empresa DO REGISTRO, nao a da sessao:
  -- gestor de uma empresa nao move devolucao de outra.
  PERFORM public.devolucao_exige_papel(v_reg.tenant_id, 'mover');

  -- F031: a transicao ja aconteceu (duplo clique, duas abas, retry). Nao
  -- reaplica estoque nem sobrescreve a resolucao gravada.
  IF v_reg.status = p_status THEN
    RETURN v_reg.id;
  END IF;

  IF p_status = 'recebido' THEN
    IF v_reg.tipo = 'troca' AND p_substituir_produto_id IS NULL THEN
      RAISE EXCEPTION 'Troca %: informe o produto substituto que sai no lugar',
        v_reg.pedido USING ERRCODE = 'not_null_violation';
    END IF;

    v_produto := v_reg.produto_id;
    IF v_produto IS NULL THEN
      SELECT id INTO v_produto
      FROM public.produtos
      WHERE sku = v_reg.sku
        AND tenant_id = v_reg.tenant_id
      LIMIT 1;
    END IF;

    -- Produto sem cadastro no catalogo: nada a bater no estoque. O registro
    -- segue com estoque_reposto = false para a tela poder avisar.
    IF v_produto IS NOT NULL THEN
      v_pos_retorno := public.posicao_retorno_devolucao(
        COALESCE(p_posicao_retorno_id, v_reg.posicao_retorno_id)
      );
      IF v_pos_retorno IS NULL THEN
        RAISE EXCEPTION
          'Nenhuma posicao de estoque no tenant para receber o produto devolvido (registro %)',
          p_id USING ERRCODE = 'no_data_found';
      END IF;

      PERFORM public.ajustar_saldo_posicao(v_produto, v_pos_retorno, v_reg.quantidade);

      INSERT INTO public.rastreamento_historico (
        produto_id, posicao_id, tipo_evento, descricao, quantidade,
        documento_referencia, operador_id, tenant_id
      ) VALUES (
        v_produto, v_pos_retorno, 'devolucao',
        format('Devolucao de %s recebida: pedido %s (%s un.)', v_reg.tipo, v_reg.pedido, v_reg.quantidade),
        v_reg.quantidade, v_reg.pedido, auth.uid(), v_reg.tenant_id
      );

      -- F030: na troca, a peca de reposicao sai do estoque no mesmo commit.
      IF v_reg.tipo = 'troca' THEN
        IF p_substituir_quantidade IS NOT NULL AND p_substituir_quantidade <= 0 THEN
          RAISE EXCEPTION 'Quantidade do substituto invalida'
            USING ERRCODE = 'check_violation';
        END IF;
        v_saldo := public.ajustar_saldo_posicao(
          p_substituir_produto_id,
          public.posicao_retorno_devolucao(
            COALESCE(p_posicao_substituto_id, v_reg.posicao_substituto_id)
          ),
          -COALESCE(p_substituir_quantidade, v_reg.substituir_quantidade, v_reg.quantidade)
        );
      END IF;
    END IF;
  END IF;

  UPDATE public.trocas_devolucoes
  SET status = p_status,
      resolucao = COALESCE(p_resolucao, resolucao),
      data_resolucao = CASE
        WHEN p_status IN ('aprovado', 'recusado', 'finalizado') THEN now()
        ELSE data_resolucao
      END,
      data_analise = CASE
        WHEN data_analise IS NULL AND p_status <> 'aberto' THEN now()
        ELSE data_analise
      END,
      analisado_por = COALESCE(analisado_por, auth.uid()),
      recebido_em = CASE WHEN p_status = 'recebido' THEN now() ELSE recebido_em END,
      estoque_reposto = CASE WHEN p_status = 'recebido' THEN v_produto IS NOT NULL ELSE estoque_reposto END,
      posicao_retorno_id = COALESCE(p_posicao_retorno_id, posicao_retorno_id, v_pos_retorno),
      substituir_produto_id = COALESCE(p_substituir_produto_id, substituir_produto_id),
      substituir_quantidade = COALESCE(p_substituir_quantidade, substituir_quantidade),
      posicao_substituto_id = COALESCE(p_posicao_substituto_id, posicao_substituto_id),
      produto_id = COALESCE(produto_id, v_produto),
      updated_at = now()
  WHERE id = p_id;

  RETURN p_id;
END;
$function$;

-- As permissoes que a producao ja tinha continuam iguais (a trava e o papel, nao o grant).
revoke all on function public.registrar_devolucao(public.tipo_registro_td, text, text, integer, public.motivo_td, text, text, text, text) from public, anon;
revoke all on function public.mover_status_devolucao(uuid, public.status_registro_td, text, uuid, uuid, integer, uuid) from public, anon;
grant execute on function public.registrar_devolucao(public.tipo_registro_td, text, text, integer, public.motivo_td, text, text, text, text) to authenticated, service_role;
grant execute on function public.mover_status_devolucao(uuid, public.status_registro_td, text, uuid, uuid, integer, uuid) to authenticated, service_role;

COMMENT ON FUNCTION public.devolucao_exige_papel(uuid, text) IS
  'Trava das funcoes de devolucao, na empresa do registro. Registrar exige operador, supervisor ou admin; mover status exige supervisor ou admin (mesma regra das policies Operadores podem inserir/alterar trocas).';
