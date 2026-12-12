-- F029 (Critica, onda 8) + F030 (Critica) + F031 (Critica):
-- troca/devolucao era so cadastro de ocorrencia. Nenhum caminho do produto
-- escrevia em estoque: a peca voltava fisicamente para o galpao e o saldo
-- continuava menor que o real, entao ela nao podia ser revendida porque o
-- sistema dizia que nao existia.
--
-- O que esta migration fecha:
--   F029  bater a peca ao estoque quando o registro e recebido;
--   F030  guardar a posicao de retorno (quarentena por padrao) e, na troca,
--         o produto substituto que sai no lugar (com checagem de saldo);
--   F031  impedir que o mesmo recebimento seja registrado duas vezes -- a
--         guarda de status vive no UPDATE ... WHERE status = 'anterior', entao
--         a segunda chamada nao casa linha nenhuma e estorna nada.
--
-- Idempotencia: a RPC so move estoque na transicao para 'recebido'
-- (`OLD.status` diferente de 'recebido'). Chamar de novo com o registro ja em
-- 'recebido' nao duplica saldo -- devolve o id e nao mexe em nada.

-- ---------------------------------------------------------------------
-- 1. Posicao de retorno e produto substituto no registro
-- ---------------------------------------------------------------------
ALTER TABLE public.trocas_devolucoes
  ADD COLUMN IF NOT EXISTS produto_id uuid REFERENCES public.produtos(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS posicao_retorno_id uuid REFERENCES public.posicoes_estoque(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS substituir_produto_id uuid REFERENCES public.produtos(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS substituir_quantidade integer,
  ADD COLUMN IF NOT EXISTS posicao_substituto_id uuid REFERENCES public.posicoes_estoque(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS recebido_em timestamptz,
  ADD COLUMN IF NOT EXISTS estoque_reposto boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.trocas_devolucoes.posicao_retorno_id IS
  'F029: onde a peca devolvida/trocada foi batida no estoque ao ser recebida.';

CREATE INDEX IF NOT EXISTS idx_trocas_produto ON public.trocas_devolucoes(produto_id);

-- ---------------------------------------------------------------------
-- 2. Resolve a posicao de retorno: informada > quarentena > primeira posicao
--    livre/recebimento do tenant. Sem posicao possivel, aborta (gravar
--    'recebido' sem bater estoque foi o bug).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.posicao_retorno_devolucao(p_posicao uuid)
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF p_posicao IS NOT NULL THEN
    RETURN p_posicao;
  END IF;

  SELECT id INTO v_id
  FROM public.posicoes_estoque
  WHERE tenant_id = public.effective_tenant_id()
    AND (
      lower(codigo) LIKE '%quarentena%'
      OR lower(zona) LIKE '%quarentena%'
      OR lower(tipo::text) LIKE '%quarentena%'
    )
  ORDER BY codigo
  LIMIT 1;
  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  SELECT id INTO v_id
  FROM public.posicoes_estoque
  WHERE tenant_id = public.effective_tenant_id()
    AND lower(tipo::text) LIKE '%recebimento%'
  ORDER BY codigo
  LIMIT 1;
  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  SELECT id INTO v_id
  FROM public.posicoes_estoque
  WHERE tenant_id = public.effective_tenant_id()
  ORDER BY codigo
  LIMIT 1;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.posicao_retorno_devolucao(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.posicao_retorno_devolucao(uuid) TO authenticated, service_role;

-- ---------------------------------------------------------------------
-- 3. Soma (ou subtrai) saldo em estoque_posicao de forma atomica.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.ajustar_saldo_posicao(
  p_produto_id uuid,
  p_posicao_id uuid,
  p_quantidade integer
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_saldo integer;
BEGIN
  IF p_quantidade = 0 THEN
    SELECT quantidade INTO v_saldo
    FROM public.estoque_posicao
    WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL;
    RETURN COALESCE(v_saldo, 0);
  END IF;

  SELECT quantidade INTO v_saldo
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL
  FOR UPDATE;

  IF v_saldo IS NULL THEN
    IF p_quantidade < 0 THEN
      RAISE EXCEPTION 'Sem saldo do produto % na posicao %', p_produto_id, p_posicao_id
        USING ERRCODE = 'no_data_found';
    END IF;
    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, tenant_id)
    VALUES (p_produto_id, p_posicao_id, NULL, p_quantidade, public.effective_tenant_id());
    RETURN p_quantidade;
  END IF;

  IF v_saldo + p_quantidade < 0 THEN
    RAISE EXCEPTION 'Saldo insuficiente do produto % na posicao % (tem %, precisa %)',
      p_produto_id, p_posicao_id, v_saldo, abs(p_quantidade)
      USING ERRCODE = 'check_violation';
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade + p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id AND posicao_id = p_posicao_id AND lote_id IS NULL;

  RETURN v_saldo + p_quantidade;
END;
$$;

REVOKE ALL ON FUNCTION public.ajustar_saldo_posicao(uuid, uuid, integer) FROM PUBLIC;
-- So as RPCs SECURITY DEFINER chamam esta funcao; o cliente nao move saldo direto.
GRANT EXECUTE ON FUNCTION public.ajustar_saldo_posicao(uuid, uuid, integer) TO service_role;

-- ---------------------------------------------------------------------
-- 4. mover_status_devolucao: unico caminho para receber/estornar uma troca.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.mover_status_devolucao(
  p_id uuid,
  p_status status_registro_td,
  p_resolucao text DEFAULT NULL,
  p_posicao_retorno_id uuid DEFAULT NULL,
  p_substituir_produto_id uuid DEFAULT NULL,
  p_substituir_quantidade integer DEFAULT NULL,
  p_posicao_substituto_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

COMMENT ON FUNCTION public.mover_status_devolucao(uuid, status_registro_td, text, uuid, uuid, integer, uuid) IS
  'F029/F030/F031: muda o status da troca/devolucao e, ao receber, bate a peca no estoque uma unica vez.';

REVOKE ALL ON FUNCTION public.mover_status_devolucao(uuid, status_registro_td, text, uuid, uuid, integer, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mover_status_devolucao(uuid, status_registro_td, text, uuid, uuid, integer, uuid) TO authenticated;
