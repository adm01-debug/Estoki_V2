-- Etapa 174 (onda 3, Critica) — corpo real conferido em producao em 16/12/2026.
--
-- Defeito medido: `transferir_estoque` e SECURITY DEFINER e a edge `inventory-transfer` a chama
-- com a SERVICE_ROLE_KEY (index.ts:23-26), ou seja RLS nao se aplica dentro do corpo. O corpo nao
-- tem nenhuma referencia a tenant_id/warehouse_id (medido: `tem_tenant = false`,
-- `tem_filial = false`) — so confere `auth.uid()` coerente. Resultado: um usuario de qualquer
-- tenant que saiba os ids de `produto_id`/`origem_id`/`destino_id` de OUTRO tenant move o saldo
-- alheio, porque o corpo busca `estoque_posicao` sem filtro de tenant e grava `stock_movements`
-- com `tenant_id` = default `effective_tenant_id()`, que sob service_role e nulo/errado.
--
-- `move_stock` ja tem as guardas (tenant do lote, tenant/filial das posicoes, papel do operador);
-- esta migration leva a mesma forma para `transferir_estoque`, sem mudar assinatura — a edge
-- continua chamando com os mesmos parametros.
--
-- Tambem corrige o trigger de log de status de posicao (ver bloco no fim do arquivo).
-- Nao muda GRANT: a funcao segue so com service_role (medido: anon=false, authenticated=false),
-- porque o caminho sancionado e a edge validando a sessao e passando p_user_id explicito.

CREATE OR REPLACE FUNCTION public.transferir_estoque(
  p_produto_id uuid,
  p_origem_id uuid,
  p_destino_id uuid,
  p_quantidade integer,
  p_lote_id uuid DEFAULT NULL::uuid,
  p_user_id uuid DEFAULT NULL::uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo_origem  integer;
  v_auth_user     uuid := COALESCE(p_user_id, auth.uid());
  v_tenant        uuid;
  v_tenant_dest   uuid;
  v_from_wh       uuid;
  v_to_wh         uuid;
  v_produto_tenant uuid;
  v_lote_tenant   uuid;
  v_lote_produto  uuid;
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
    RAISE EXCEPTION 'Quantidade deve ser maior que zero';
  END IF;

  -- Tenant sai das posicoes, nunca do chamador: sob service_role effective_tenant_id() e nulo.
  SELECT tenant_id, warehouse_id INTO v_tenant, v_from_wh
  FROM public.posicoes_estoque WHERE id = p_origem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Posição de origem não encontrada';
  END IF;

  SELECT tenant_id, warehouse_id INTO v_tenant_dest, v_to_wh
  FROM public.posicoes_estoque WHERE id = p_destino_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Posição de destino não encontrada';
  END IF;

  IF v_tenant_dest IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Posições de origem e destino em tenants diferentes';
  END IF;

  IF v_from_wh IS NOT NULL AND v_to_wh IS NOT NULL AND v_from_wh IS DISTINCT FROM v_to_wh THEN
    RAISE EXCEPTION 'Origem e destino em filiais diferentes';
  END IF;

  IF NOT (public.is_tenant_member(v_tenant, v_auth_user) OR public.has_role(v_auth_user, 'admin')) THEN
    RAISE EXCEPTION 'Usuário não pertence ao tenant da transferência';
  END IF;

  SELECT tenant_id INTO v_produto_tenant FROM public.produtos WHERE id = p_produto_id;
  IF v_produto_tenant IS NULL THEN
    RAISE EXCEPTION 'Produto não encontrado';
  END IF;
  IF v_produto_tenant IS DISTINCT FROM v_tenant THEN
    RAISE EXCEPTION 'Produto de outro tenant';
  END IF;

  IF p_lote_id IS NOT NULL THEN
    SELECT tenant_id, produto_id INTO v_lote_tenant, v_lote_produto
    FROM public.lotes WHERE id = p_lote_id;
    IF v_lote_produto IS NULL THEN
      RAISE EXCEPTION 'Lote não encontrado';
    END IF;
    IF v_lote_tenant IS DISTINCT FROM v_tenant THEN
      RAISE EXCEPTION 'Lote de outro tenant';
    END IF;
    IF v_lote_produto IS DISTINCT FROM p_produto_id THEN
      RAISE EXCEPTION 'Lote pertence a outro produto';
    END IF;
  END IF;

  SELECT quantidade INTO v_saldo_origem
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND tenant_id = v_tenant
    AND lote_id IS NOT DISTINCT FROM p_lote_id
  FOR UPDATE;

  IF v_saldo_origem IS NULL OR v_saldo_origem < p_quantidade THEN
    RETURN json_build_object('success', false, 'error', 'Saldo insuficiente na origem');
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade - p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND tenant_id = v_tenant
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada, tenant_id)
  VALUES (p_destino_id, p_produto_id, p_lote_id, p_quantidade, now(), v_tenant)
  ON CONFLICT ON CONSTRAINT estoque_posicao_posicao_id_produto_id_lote_id_key
  DO UPDATE SET quantidade = public.estoque_posicao.quantidade + p_quantidade,
                updated_at = now();

  INSERT INTO public.stock_movements (
    product_id, type, quantity, from_location, to_location, user_id, tenant_id
  ) VALUES (
    p_produto_id, 'transferencia', p_quantidade, p_origem_id, p_destino_id, v_auth_user, v_tenant
  );

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$;

-- Achado acoplado (medido no ensaio): `posicao_status_log.tenant_id` e NOT NULL com default
-- `effective_tenant_id()`, e o trigger `log_posicao_status_change` nao preenche a coluna. Sob
-- service_role (que e como `inventory-transfer` chama o RPC) `effective_tenant_id()` resolve nulo,
-- entao QUALQUER mudanca de status de posicao feita por edge function estoura
-- `null value in column "tenant_id"` e derruba a operacao inteira — inclusive a transferencia
-- legitima para uma posicao vazia (o insert em estoque_posicao dispara a troca livre -> ocupado).
-- O tenant da linha de log e o tenant da propria posicao: deriva de NEW.tenant_id, nao do chamador.
CREATE OR REPLACE FUNCTION public.log_posicao_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF (OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.posicao_status_log (posicao_id, status_anterior, status_novo, operador_id, tenant_id)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid(), NEW.tenant_id);
  END IF;
  RETURN NEW;
END;
$function$;

-- Terceiro achado acoplado (medido): `stock_movements.product_id` aponta para a tabela legada
-- `products` (21 linhas, ZERO ids em comum com `produtos`, 21.216 linhas). O RPC grava o id de
-- `produtos`, entao todo INSERT em stock_movements viola `stock_movements_product_id_fkey` e a
-- transferencia aborta no fim — a tabela tem 0 linhas, ou seja o historico de movimentacao nunca
-- funcionou e as telas `useStock`/`AuditoriaCriticaPage` sempre apareceram vazias.
-- `product_id` sempre foi id de `produtos` no codigo (nenhuma tela faz join com `products`);
-- com a tabela vazia, repontar a FK nao migra dado nenhum.
ALTER TABLE public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_product_id_fkey;
ALTER TABLE public.stock_movements
  ADD CONSTRAINT stock_movements_product_id_fkey
  FOREIGN KEY (product_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;
