--
-- PostgreSQL database dump
--


-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--



--
-- Name: app_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.app_role AS ENUM (
    'operador',
    'supervisor',
    'admin'
);


--
-- Name: motivo_td; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.motivo_td AS ENUM (
    'defeito',
    'cor_errada',
    'tamanho_errado',
    'quantidade_errada',
    'produto_errado',
    'avaria_transporte',
    'desistencia',
    'outro'
);


--
-- Name: order_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.order_status AS ENUM (
    'pendente',
    'em_separacao',
    'embalagem',
    'aguardando_transporte',
    'enviado',
    'cancelado'
);


--
-- Name: prioridade_tarefa; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.prioridade_tarefa AS ENUM (
    'baixa',
    'media',
    'alta',
    'urgente'
);


--
-- Name: severidade_alerta; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.severidade_alerta AS ENUM (
    'info',
    'aviso',
    'critico',
    'urgente'
);


--
-- Name: status_alerta; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_alerta AS ENUM (
    'ativo',
    'reconhecido',
    'resolvido',
    'ignorado'
);


--
-- Name: status_ciclo_inventario; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_ciclo_inventario AS ENUM (
    'agendado',
    'em_andamento',
    'concluido',
    'cancelado'
);


--
-- Name: status_contagem; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_contagem AS ENUM (
    'pendente',
    'em_andamento',
    'concluido',
    'divergencia'
);


--
-- Name: status_entrega; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_entrega AS ENUM (
    'pendente',
    'em_rota',
    'entregue',
    'recusado',
    'parcial',
    'reagendado'
);


--
-- Name: status_onda; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_onda AS ENUM (
    'pendente',
    'em_andamento',
    'concluida',
    'cancelada'
);


--
-- Name: status_posicao; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_posicao AS ENUM (
    'livre',
    'ocupado',
    'reservado',
    'bloqueado'
);


--
-- Name: status_recebimento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_recebimento AS ENUM (
    'aguardando',
    'em_transito',
    'recebido',
    'em_conferencia',
    'conferido',
    'divergencia',
    'cancelado',
    'quarentena'
);


--
-- Name: status_registro_td; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_registro_td AS ENUM (
    'aberto',
    'em_analise',
    'aprovado',
    'recusado',
    'em_transito',
    'recebido',
    'finalizado'
);


--
-- Name: status_romaneio; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_romaneio AS ENUM (
    'rascunho',
    'confirmado',
    'em_transito',
    'entregue',
    'parcial',
    'cancelado'
);


--
-- Name: status_tarefa; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_tarefa AS ENUM (
    'pendente',
    'atribuida',
    'em_andamento',
    'concluida',
    'bloqueada',
    'cancelada',
    'atrasada'
);


--
-- Name: tipo_alerta; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_alerta AS ENUM (
    'estoque_minimo',
    'estoque_maximo',
    'ponto_pedido',
    'posicao_ociosa',
    'vencimento_proximo',
    'gargalo_triagem',
    'divergencia_inventario',
    'item_sem_movimentacao',
    'webhook',
    'sistema'
);


--
-- Name: tipo_evento_rastreamento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_evento_rastreamento AS ENUM (
    'recebimento_nf',
    'conferencia',
    'triagem_inicio',
    'triagem_fim',
    'armazenamento',
    'reserva',
    'separacao',
    'conferencia_expedicao',
    'carregamento',
    'saida_transporte',
    'entrega',
    'devolucao',
    'ajuste_estoque',
    'perda_confirmada'
);


--
-- Name: tipo_evento_rastreamento_v2; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_evento_rastreamento_v2 AS ENUM (
    'recebimento_entrada',
    'triagem_conferencia',
    'armazenamento_pallet',
    'saida_para_gravacao',
    'retorno_da_gravacao',
    'saida_para_manuseio',
    'retorno_do_manuseio',
    'setor_conserto_entrada',
    'setor_conserto_saida',
    'expedicao_saida_conferencia',
    'expedicao_saida_liberado',
    'devolucao_fornecedor',
    'perda_confirmada'
);


--
-- Name: tipo_posicao; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_posicao AS ENUM (
    'porta_palete',
    'box'
);


--
-- Name: tipo_registro_td; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_registro_td AS ENUM (
    'troca',
    'devolucao'
);


--
-- Name: tipo_tarefa; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.tipo_tarefa AS ENUM (
    'separacao',
    'armazenagem',
    'transferencia',
    'inventario',
    'expedicao',
    'recebimento',
    'triagem',
    'manutencao'
);


--
-- Name: aceitar_contagem_ciclica(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  v_uid uuid := auth.uid();
  v_c public.inventario_contagens%rowtype;
  v_final integer;
  v_linhas integer;
  v_anterior integer := 0;
  v_ajuste uuid;
begin
  if v_uid is null
     or not (has_role(v_uid, 'admin'::app_role) or has_role(v_uid, 'supervisor'::app_role)) then
    raise exception 'aceitar contagem exige admin ou supervisor' using errcode = '42501';
  end if;

  if p_justificativa is null or length(btrim(p_justificativa)) < 5 then
    raise exception 'justificativa obrigatoria (minimo 5 caracteres)' using errcode = '22023';
  end if;

  select * into v_c from public.inventario_contagens where id = p_contagem_id for update;
  if not found then
    raise exception 'contagem nao encontrada' using errcode = 'P0002';
  end if;
  if v_c.status <> 'divergencia' then
    raise exception 'so contagem em divergencia pode ser aceita' using errcode = '22023';
  end if;
  if coalesce(v_c.ajuste_realizado, false) then
    raise exception 'contagem ja ajustada' using errcode = '22023';
  end if;
  if v_c.produto_id is null then
    raise exception 'contagem sem produto: nao ha saldo a ajustar' using errcode = '22023';
  end if;

  v_final := coalesce(v_c.quantidade_recontada, v_c.quantidade_contada);
  if v_final is null or v_final < 0 then
    raise exception 'contagem sem quantidade valida' using errcode = '22023';
  end if;

  select count(*), coalesce(sum(quantidade), 0)::integer
    into v_linhas, v_anterior
    from public.estoque_posicao
   where posicao_id = v_c.posicao_id and produto_id = v_c.produto_id;

  if v_linhas > 1 then
    raise exception 'posicao tem mais de uma linha de saldo deste produto: ajuste manual'
      using errcode = '22023';
  end if;

  if v_linhas = 0 and v_final > 0 then
    insert into public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade)
    values (v_c.posicao_id, v_c.produto_id, v_c.lote_id, 0);
    v_linhas := 1;
  end if;

  if v_linhas = 1 and v_final is distinct from v_anterior then
    insert into public.ajustes_estoque
      (produto_id, posicao_id, quantidade_anterior, quantidade_nova, motivo, observacoes,
       status, operador_id)
    values
      (v_c.produto_id, v_c.posicao_id, v_anterior, v_final,
       'inventario', btrim(p_justificativa), 'pendente', v_uid)
    returning id into v_ajuste;

    update public.ajustes_estoque
       set status = 'aprovado', aprovado_por = v_uid, data_aprovacao = now()
     where id = v_ajuste;
  end if;

  update public.inventario_contagens
     set ajuste_realizado = true,
         justificativa_ajuste = btrim(p_justificativa),
         ajustado_por = v_uid,
         data_ajuste = now()
   where id = p_contagem_id;

  return jsonb_build_object(
    'contagem_id', p_contagem_id,
    'ajuste_id', v_ajuste,
    'quantidade_anterior', v_anterior,
    'quantidade_nova', v_final
  );
end;
$$;


--
-- Name: effective_tenant_id(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.effective_tenant_id() RETURNS uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  -- has_role nao serve aqui: ela mesma chama effective_tenant_id (recursao infinita
  -- quando o papel tem tenant_id preenchido). A fonte direta e 	enant_members.papel.
  SELECT COALESCE(
    public.current_tenant_id(),
    CASE
      WHEN EXISTS (
        SELECT 1 FROM public.tenant_members tm
        WHERE tm.user_id = auth.uid() AND tm.papel IN ('owner', 'admin')
      ) THEN public.default_tenant_id()
      ELSE NULL
    END
  )
$$;


--
-- Name: FUNCTION effective_tenant_id(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.effective_tenant_id() IS 'Tenant da sessao para RLS e DEFAULT de tenant_id. NULL quando o usuario nao e membro de nenhum tenant (sem fallback para o default, F469).';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: gamificacao_usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gamificacao_usuarios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    xp_total integer DEFAULT 0 NOT NULL,
    nivel integer DEFAULT 1 NOT NULL,
    xp_proximo_nivel integer DEFAULT 100 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    pontos integer DEFAULT 0,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: adicionar_xp(uuid, integer, text, text, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.adicionar_xp(p_user_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_referencia_id uuid DEFAULT NULL::uuid) RETURNS public.gamificacao_usuarios
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_usuario public.gamificacao_usuarios;
  v_novo_xp integer;
  v_nivel_atual integer;
  v_xp_proximo integer;
BEGIN
  -- Get or create user gamification record
  INSERT INTO public.gamificacao_usuarios (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;
  
  SELECT * INTO v_usuario FROM public.gamificacao_usuarios WHERE user_id = p_user_id;
  
  v_novo_xp := v_usuario.xp_total + p_quantidade;
  v_nivel_atual := v_usuario.nivel;
  v_xp_proximo := v_usuario.xp_proximo_nivel;
  
  -- Check for level ups
  WHILE v_novo_xp >= v_xp_proximo LOOP
    v_novo_xp := v_novo_xp - v_xp_proximo;
    v_nivel_atual := v_nivel_atual + 1;
    v_xp_proximo := v_nivel_atual * 100; -- Each level requires level * 100 XP
  END LOOP;
  
  -- Update user
  UPDATE public.gamificacao_usuarios
  SET xp_total = v_novo_xp,
      nivel = v_nivel_atual,
      xp_proximo_nivel = v_xp_proximo
  WHERE user_id = p_user_id
  RETURNING * INTO v_usuario;
  
  -- Log XP transaction
  INSERT INTO public.xp_historico (user_id, quantidade, tipo, descricao, referencia_id)
  VALUES (p_user_id, p_quantidade, p_tipo, p_descricao, p_referencia_id);
  
  RETURN v_usuario;
END;
$$;


--
-- Name: ajustar_saldo_posicao(uuid, uuid, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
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


--
-- Name: aplicar_ajuste_estoque(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.aplicar_ajuste_estoque() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
    IF (OLD.status = 'pendente' AND NEW.status = 'aprovado') THEN
        IF NEW.lote_id IS NOT NULL THEN
            UPDATE public.lotes
            SET quantidade_atual = quantidade_atual + NEW.diferenca,
                updated_at = now()
            WHERE id = NEW.lote_id;
        END IF;

        INSERT INTO public.audit_log (
            user_id,
            action,
            entity_type,
            entity_id,
            entity_label,
            old_values,
            new_values
        ) VALUES (
            NEW.aprovado_por,
            'adjust',
            'estoque',
            COALESCE(NEW.lote_id::text, NEW.produto_id::text),
            'Ajuste de estoque aprovado: ' || NEW.motivo,
            jsonb_build_object('quantidade', NEW.quantidade_anterior),
            jsonb_build_object('quantidade', NEW.quantidade_nova)
        );
    ELSIF (OLD.status = 'aprovado' AND NEW.status IN ('pendente', 'rejeitado')) THEN
        IF NEW.lote_id IS NOT NULL THEN
            UPDATE public.lotes
            SET quantidade_atual = quantidade_atual - NEW.diferenca,
                updated_at = now()
            WHERE id = NEW.lote_id;
        END IF;

        INSERT INTO public.audit_log (
            user_id,
            action,
            entity_type,
            entity_id,
            entity_label,
            old_values,
            new_values
        ) VALUES (
            NEW.aprovado_por,
            'adjust_estorno',
            'estoque',
            COALESCE(NEW.lote_id::text, NEW.produto_id::text),
            'Ajuste de estoque estornado: ' || NEW.motivo,
            jsonb_build_object('quantidade', NEW.quantidade_nova),
            jsonb_build_object('quantidade', NEW.quantidade_anterior)
        );
    END IF;
    RETURN NEW;
END;
$$;


--
-- Name: FUNCTION aplicar_ajuste_estoque(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.aplicar_ajuste_estoque() IS 'F016: aplica ajuste aprovado em lote, posicao ou aborta quando nao ha alvo.';


--
-- Name: aplicar_aprovacao_movimentacao(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.aplicar_aprovacao_movimentacao() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_sinal integer;
  v_evento tipo_evento_rastreamento;
  v_saldo integer;
BEGIN
  IF NOT (OLD.status IN ('pendente', 'em_analise') AND NEW.status = 'aprovada') THEN
    RETURN NEW;
  END IF;

  IF NEW.quantidade IS NULL OR NEW.quantidade <= 0 THEN
    RAISE EXCEPTION 'Solicitação %: quantidade deve ser maior que zero', NEW.id
      USING ERRCODE = 'check_violation';
  END IF;

  CASE NEW.tipo
    WHEN 'entrada_manual' THEN
      v_sinal := 1; v_evento := 'recebimento_nf';
    WHEN 'descarte' THEN
      v_sinal := -1; v_evento := 'perda_confirmada';
    WHEN 'quebra_estoque' THEN
      v_sinal := -1; v_evento := 'perda_confirmada';
    WHEN 'saida_emergencial' THEN
      v_sinal := -1; v_evento := 'saida_transporte';
    WHEN 'ajuste_estoque' THEN
      RAISE EXCEPTION 'Aprovação de ajuste de estoque deve ser feita em /ajustes-estoque: aqui não há como saber se % é a diferença ou o saldo final', NEW.quantidade
        USING ERRCODE = 'feature_not_supported';
    WHEN 'transferencia' THEN
      RAISE EXCEPTION 'Transferência não pode ser aprovada aqui: a solicitação não tem posição de destino'
        USING ERRCODE = 'feature_not_supported';
    ELSE
      RAISE EXCEPTION 'Tipo de solicitação % não tem efeito definido sobre o estoque', NEW.tipo
        USING ERRCODE = 'check_violation';
  END CASE;

  IF NEW.lote_id IS NOT NULL THEN
    SELECT quantidade_atual INTO v_saldo FROM public.lotes WHERE id = NEW.lote_id FOR UPDATE;
    IF v_saldo IS NULL THEN
      RAISE EXCEPTION 'Lote % da solicitação % não existe', NEW.lote_id, NEW.id
        USING ERRCODE = 'no_data_found';
    END IF;
    IF v_sinal = -1 AND v_saldo < NEW.quantidade THEN
      RAISE EXCEPTION 'Saldo insuficiente no lote: tem %, pediu %', v_saldo, NEW.quantidade
        USING ERRCODE = 'check_violation';
    END IF;
    UPDATE public.lotes
       SET quantidade_atual = quantidade_atual + (v_sinal * NEW.quantidade),
           updated_at = now()
     WHERE id = NEW.lote_id;

  ELSIF NEW.posicao_id IS NOT NULL AND NEW.produto_id IS NOT NULL THEN
    SELECT quantidade INTO v_saldo FROM public.estoque_posicao
     WHERE produto_id = NEW.produto_id AND posicao_id = NEW.posicao_id AND lote_id IS NULL
       FOR UPDATE;
    IF v_sinal = -1 AND (v_saldo IS NULL OR v_saldo < NEW.quantidade) THEN
      RAISE EXCEPTION 'Saldo insuficiente na posição: tem %, pediu %',
        COALESCE(v_saldo, 0), NEW.quantidade USING ERRCODE = 'check_violation';
    END IF;
    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (NEW.produto_id, NEW.posicao_id, NULL, NEW.quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = public.estoque_posicao.quantidade + (v_sinal * NEW.quantidade),
                  updated_at = now();

  ELSE
    RAISE EXCEPTION 'Solicitação %: informe lote_id ou produto_id + posicao_id', NEW.id
      USING ERRCODE = 'null_value_not_allowed';
  END IF;

  INSERT INTO public.rastreamento_historico (
    produto_id, lote_id, posicao_id, tipo_evento, descricao, quantidade, operador_id, detalhes
  ) VALUES (
    NEW.produto_id, NEW.lote_id, NEW.posicao_id, v_evento,
    format('Aprovação de %s: %s', NEW.tipo, COALESCE(NEW.motivo, 'sem motivo informado')),
    NEW.quantidade, NEW.aprovador_id,
    jsonb_build_object('aprovacao_id', NEW.id, 'sinal', v_sinal)
  );

  INSERT INTO public.audit_log (
    user_id, action, entity_type, entity_id, entity_label, old_values, new_values
  ) VALUES (
    NEW.aprovador_id, 'approve', 'aprovacao_movimentacao', NEW.id::text,
    format('%s aprovado: %s unidades', NEW.tipo, NEW.quantidade),
    jsonb_build_object('status', OLD.status),
    jsonb_build_object('status', NEW.status, 'sinal', v_sinal, 'quantidade', NEW.quantidade)
  );

  RETURN NEW;
END;
$$;


--
-- Name: FUNCTION aplicar_aprovacao_movimentacao(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.aplicar_aprovacao_movimentacao() IS 'F709: aprovar solicitacao em aprovacoes_movimentacao move o saldo (lote ou posicao), grava rastreamento e auditoria; recusa ajuste_estoque e transferencia por falta de dado.';


--
-- Name: attach_user_to_default_tenant(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.attach_user_to_default_tenant() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_tenant UUID;
BEGIN
  -- Slug pedido no cadastro. Casa so com tenant existente: o valor vem do cliente.
  SELECT id INTO v_tenant
    FROM public.tenants
   WHERE slug = NEW.raw_user_meta_data->>'tenant_slug'
   LIMIT 1;

  IF v_tenant IS NULL THEN
    SELECT id INTO v_tenant FROM public.tenants WHERE slug = 'default' LIMIT 1;
  END IF;

  IF v_tenant IS NOT NULL THEN
    INSERT INTO public.tenant_members (tenant_id, user_id, papel)
    VALUES (v_tenant, NEW.id, 'member')
    ON CONFLICT (tenant_id, user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: audit_sensitive_row_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.audit_sensitive_row_change() RETURNS trigger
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
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
  ELSE
    v_action := 'delete';
    v_old := to_jsonb(OLD);
    v_entity_id := (OLD).id::text;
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
    user_id, action, entity_type, entity_id,
    old_values, new_values, user_email, user_nome, entity_label, metadata
  ) VALUES (
    v_user_id, v_action, TG_TABLE_NAME, v_entity_id,
    v_old, v_new, v_user_email, v_user_nome, v_entity_label,
    jsonb_build_object('trigger_op', TG_OP, 'schema', TG_TABLE_SCHEMA)
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;


--
-- Name: cancelar_onda_separacao(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.cancelar_onda_separacao(p_onda_id uuid, p_motivo text DEFAULT NULL::text) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_onda RECORD;
    v_tarefas INTEGER := 0;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor cancela onda';
    END IF;

    SELECT id, status INTO v_onda
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;
    IF v_onda.status IN ('concluida', 'cancelada') THEN
        RAISE EXCEPTION 'Onda ja esta %', v_onda.status;
    END IF;

    UPDATE public.tarefas
    SET status = 'cancelada',
        observacoes = CASE
            WHEN p_motivo IS NULL OR length(trim(p_motivo)) = 0 THEN observacoes
            ELSE coalesce(observacoes || E'\n', '') || 'Onda cancelada: ' || trim(p_motivo)
        END,
        updated_at = now()
    WHERE onda_id = p_onda_id
      AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada');
    GET DIAGNOSTICS v_tarefas = ROW_COUNT;

    UPDATE public.ondas_separacao
    SET status = 'cancelada',
        updated_at = now(),
        version = coalesce(version, 0) + 1
    WHERE id = p_onda_id;

    RETURN v_tarefas;
END;
$$;


--
-- Name: cancelar_tarefa_picking(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.cancelar_tarefa_picking(p_tarefa_id uuid, p_motivo text DEFAULT NULL::text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    UPDATE public.tarefas
    SET status = 'cancelada',
        observacoes = CASE
            WHEN p_motivo IS NULL OR length(trim(p_motivo)) = 0 THEN observacoes
            ELSE coalesce(observacoes || E'\n', '') || 'Cancelado: ' || trim(p_motivo)
        END,
        updated_at = now()
    WHERE id = p_tarefa_id
      AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou ja finalizada';
    END IF;

    RETURN v_id;
END;
$$;


--
-- Name: check_db_alert_thresholds(integer, numeric); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_db_alert_thresholds(p_wal_limit_mb integer DEFAULT 500, p_rollback_ratio numeric DEFAULT 0.05) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_is_service boolean := coalesce(
    (current_setting('request.jwt.claims', true)::jsonb ->> 'role') = 'service_role', false);
  v_wal_bytes bigint := 0;
  v_commit bigint;
  v_rollback bigint;
  v_deadlocks bigint;
  v_prev public.db_health_snapshots%ROWTYPE;
  v_d_commit bigint := 0;
  v_d_rollback bigint := 0;
  v_d_deadlocks bigint := 0;
  v_ratio numeric := 0;
  v_alerts jsonb := '[]'::jsonb;
  v_cron_jobname text;
  v_ultimo_sucesso timestamptz;
  v_tenant uuid := coalesce(public.effective_tenant_id(), public.default_tenant_id());
BEGIN
  IF NOT (v_is_service OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Acesso restrito a administradores';
  END IF;

  BEGIN
    SELECT coalesce(sum(size), 0) INTO v_wal_bytes FROM pg_ls_waldir();
  EXCEPTION WHEN OTHERS THEN
    v_wal_bytes := 0;
  END;

  SELECT xact_commit, xact_rollback, deadlocks
    INTO v_commit, v_rollback, v_deadlocks
  FROM pg_stat_database WHERE datname = current_database();

  SELECT * INTO v_prev FROM public.db_health_snapshots ORDER BY created_at DESC LIMIT 1;

  IF v_prev.id IS NOT NULL AND v_rollback >= v_prev.xact_rollback THEN
    v_d_commit    := v_commit    - v_prev.xact_commit;
    v_d_rollback  := v_rollback  - v_prev.xact_rollback;
    v_d_deadlocks := v_deadlocks - v_prev.deadlocks;
  END IF;

  IF (v_d_commit + v_d_rollback) > 0 THEN
    v_ratio := round(v_d_rollback::numeric / (v_d_commit + v_d_rollback), 4);
  END IF;

  INSERT INTO public.db_health_snapshots (wal_bytes, xact_commit, xact_rollback, deadlocks)
  VALUES (v_wal_bytes, v_commit, v_rollback, v_deadlocks);

  -- WAL acima do limite
  IF v_wal_bytes > p_wal_limit_mb::bigint * 1024 * 1024 THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.alertas_historico
      WHERE status = 'ativo' AND dados_contexto ->> 'codigo' = 'wal_size'
        AND created_at > now() - interval '6 hours'
    ) THEN
      INSERT INTO public.alertas_historico (tipo, severidade, titulo, mensagem, dados_contexto, tenant_id)
      VALUES ('sistema', 'critico', 'WAL acima do limite',
        format('O write-ahead log está em %s (limite %s MB). Verifique replicação ou slots inativos.',
               pg_size_pretty(v_wal_bytes), p_wal_limit_mb),
        jsonb_build_object('codigo', 'wal_size', 'wal_bytes', v_wal_bytes, 'limite_mb', p_wal_limit_mb),
        v_tenant);
      v_alerts := v_alerts || jsonb_build_array('wal_size');
    END IF;
  END IF;

  -- Taxa de rollbacks acima do limite
  IF v_ratio > p_rollback_ratio AND (v_d_commit + v_d_rollback) >= 100 THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.alertas_historico
      WHERE status = 'ativo' AND dados_contexto ->> 'codigo' = 'rollback_ratio'
        AND created_at > now() - interval '6 hours'
    ) THEN
      INSERT INTO public.alertas_historico (tipo, severidade, titulo, mensagem, dados_contexto, tenant_id)
      VALUES ('sistema', 'critico', 'Taxa de transações revertidas alta',
        format('%s%% das transações foram revertidas desde a última medição (%s de %s).',
               round(v_ratio * 100, 2), v_d_rollback, v_d_commit + v_d_rollback),
        jsonb_build_object('codigo', 'rollback_ratio', 'ratio', v_ratio,
                           'rollbacks', v_d_rollback, 'total', v_d_commit + v_d_rollback),
        v_tenant);
      v_alerts := v_alerts || jsonb_build_array('rollback_ratio');
    END IF;
  END IF;

  -- Deadlocks novos
  IF v_d_deadlocks > 0 THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.alertas_historico
      WHERE status = 'ativo' AND dados_contexto ->> 'codigo' = 'deadlocks'
        AND created_at > now() - interval '6 hours'
    ) THEN
      INSERT INTO public.alertas_historico (tipo, severidade, titulo, mensagem, dados_contexto, tenant_id)
      VALUES ('sistema', 'aviso', 'Deadlocks detectados',
        format('%s deadlock(s) desde a última medição.', v_d_deadlocks),
        jsonb_build_object('codigo', 'deadlocks', 'delta', v_d_deadlocks),
        v_tenant);
      v_alerts := v_alerts || jsonb_build_array('deadlocks');
    END IF;
  END IF;

  -- Crons de alerta sem execução bem-sucedida há mais de 26h
  BEGIN
    FOR v_cron_jobname IN
      SELECT * FROM unnest(ARRAY['reorder-check-daily', 'stock-alert-daily', 'alert-expiration-daily'])
    LOOP
      SELECT max(d.start_time) INTO v_ultimo_sucesso
        FROM cron.job_run_details d
        JOIN cron.job c ON c.jobid = d.jobid
       WHERE c.jobname = v_cron_jobname
         AND d.status = 'succeeded';

      IF v_ultimo_sucesso IS NULL OR v_ultimo_sucesso < now() - interval '26 hours' THEN
        IF NOT EXISTS (
          SELECT 1 FROM public.alertas_historico
          WHERE status = 'ativo' AND dados_contexto ->> 'codigo' = 'cron_atrasado'
            AND dados_contexto ->> 'jobname' = v_cron_jobname
            AND created_at > now() - interval '6 hours'
        ) THEN
          INSERT INTO public.alertas_historico (tipo, severidade, titulo, mensagem, dados_contexto, tenant_id)
          VALUES ('sistema', 'critico', format('Cron atrasado: %s', v_cron_jobname),
            CASE WHEN v_ultimo_sucesso IS NULL
              THEN format('%s nunca teve execução bem-sucedida registrada.', v_cron_jobname)
              ELSE format('%s está sem execução bem-sucedida há %s (limite 26h).',
                     v_cron_jobname, age(now(), v_ultimo_sucesso))
            END,
            jsonb_build_object('codigo', 'cron_atrasado', 'jobname', v_cron_jobname,
                               'ultima_execucao_sucesso', v_ultimo_sucesso),
            v_tenant);
          v_alerts := v_alerts || jsonb_build_array('cron_atrasado:' || v_cron_jobname);
        END IF;
      END IF;
    END LOOP;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- schema cron indisponivel no ambiente: nao quebra o resto do monitor
  END;

  RETURN jsonb_build_object(
    'checked_at', now(),
    'wal_bytes', v_wal_bytes,
    'wal_mb', round(v_wal_bytes::numeric / 1024 / 1024, 2),
    'wal_limit_mb', p_wal_limit_mb,
    'delta_commits', v_d_commit,
    'delta_rollbacks', v_d_rollback,
    'rollback_ratio', v_ratio,
    'delta_deadlocks', v_d_deadlocks,
    'alerts_created', v_alerts
  );
END;
$$;


--
-- Name: check_login_lockout(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_login_lockout(p_email text) RETURNS TABLE(is_locked boolean, locked_until timestamp with time zone, attempts_count integer, seconds_remaining integer)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_record login_attempts%ROWTYPE;
BEGIN
  SELECT * INTO v_record FROM public.login_attempts WHERE email = p_email;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::TIMESTAMP WITH TIME ZONE, 0, 0;
    RETURN;
  END IF;
  
  IF v_record.last_attempt_at < now() - INTERVAL '30 minutes' THEN
    DELETE FROM public.login_attempts WHERE id = v_record.id;
    RETURN QUERY SELECT false, NULL::TIMESTAMP WITH TIME ZONE, 0, 0;
    RETURN;
  END IF;
  
  RETURN QUERY SELECT 
    v_record.locked_until IS NOT NULL AND v_record.locked_until > now(),
    v_record.locked_until,
    v_record.attempts,
    CASE 
      WHEN v_record.locked_until IS NOT NULL AND v_record.locked_until > now() 
      THEN EXTRACT(EPOCH FROM (v_record.locked_until - now()))::INTEGER
      ELSE 0
    END;
END;
$$;


--
-- Name: collect_challenge_reward(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.collect_challenge_reward(p_desafio_id uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_user_id UUID;
    v_xp_recompensa INTEGER;
    v_concluido BOOLEAN;
    v_xp_coletado BOOLEAN;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário autenticado obrigatório';
    END IF;

    SELECT d.xp_recompensa, du.concluido, du.xp_coletado
    INTO v_xp_recompensa, v_concluido, v_xp_coletado
    FROM public.desafios_diarios d
    JOIN public.desafios_usuarios du ON du.desafio_id = d.id
    WHERE d.id = p_desafio_id AND du.user_id = v_user_id
    FOR UPDATE OF du;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Desafio não encontrado ou não vinculado ao usuário.');
    END IF;

    IF NOT v_concluido THEN
        RETURN jsonb_build_object('success', false, 'error', 'Desafio ainda não concluído.');
    END IF;

    IF v_xp_coletado THEN
        RETURN jsonb_build_object('success', false, 'error', 'Recompensa já coletada.');
    END IF;

    UPDATE public.desafios_usuarios
    SET xp_coletado = true, data_conclusao = now(), updated_at = now()
    WHERE desafio_id = p_desafio_id AND user_id = v_user_id;

    INSERT INTO public.gamificacao_usuarios (user_id, xp_total, nivel)
    VALUES (v_user_id, v_xp_recompensa, 1)
    ON CONFLICT (user_id)
    DO UPDATE SET
        xp_total = public.gamificacao_usuarios.xp_total + v_xp_recompensa,
        nivel = floor((public.gamificacao_usuarios.xp_total + v_xp_recompensa) / 1000) + 1,
        updated_at = now();

    RETURN jsonb_build_object('success', true, 'xp_ganho', v_xp_recompensa);
END;
$$;


--
-- Name: concluir_tarefa_picking(uuid, numeric, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.concluir_tarefa_picking(p_tarefa_id uuid, p_quantidade numeric, p_codigo_lido text DEFAULT NULL::text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_tarefa RECORD;
    v_lote_id UUID;
    v_produto_id UUID;
    v_posicao_id UUID;
    v_quantidade_solicitada NUMERIC;
    v_estoque_posicao_id UUID;
    v_quantidade_disponivel NUMERIC;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    SELECT * INTO v_tarefa
    FROM public.tarefas
    WHERE id = p_tarefa_id
      AND status = 'em_andamento'
      AND (operador_id = auth.uid() OR public.has_role(auth.uid(), 'admin')
           OR public.has_role(auth.uid(), 'supervisor'))
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tarefa não encontrada ou não está em andamento para este operador';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade inválida';
    END IF;

    IF p_quantidade > v_tarefa.quantidade THEN
        RAISE EXCEPTION 'Quantidade coletada (%) excede a solicitada (%)',
            p_quantidade, v_tarefa.quantidade;
    END IF;

    v_produto_id := v_tarefa.produto_id;
    v_posicao_id := v_tarefa.posicao_origem_id;
    v_quantidade_solicitada := v_tarefa.quantidade;

    SELECT ep.id, ep.lote_id, ep.quantidade
    INTO v_estoque_posicao_id, v_lote_id, v_quantidade_disponivel
    FROM public.estoque_posicao ep
    WHERE ep.posicao_id = v_posicao_id
      AND ep.produto_id = v_produto_id
      AND ep.quantidade > 0
      AND (v_lote_id IS NULL OR ep.lote_id = v_lote_id)
    ORDER BY
        (SELECT l.data_validade FROM public.lotes l WHERE l.id = ep.lote_id) NULLS LAST,
        ep.created_at ASC
    FOR UPDATE OF ep;

    IF v_estoque_posicao_id IS NULL THEN
        RAISE EXCEPTION 'Estoque não encontrado na posição de origem';
    END IF;

    IF v_quantidade_disponivel < p_quantidade THEN
        RAISE EXCEPTION 'Estoque insuficiente na posição (disponível %, solicitado %)',
            v_quantidade_disponivel, p_quantidade;
    END IF;

    UPDATE public.estoque_posicao
    SET quantidade = quantidade - p_quantidade,
        updated_at = now()
    WHERE id = v_estoque_posicao_id;

    DELETE FROM public.estoque_posicao
    WHERE id = v_estoque_posicao_id AND quantidade <= 0;

    IF NOT EXISTS (SELECT 1 FROM public.estoque_posicao WHERE posicao_id = v_posicao_id) THEN
        UPDATE public.posicoes_estoque SET status = 'livre', updated_at = now()
        WHERE id = v_posicao_id;
    END IF;

    IF v_lote_id IS NOT NULL THEN
        UPDATE public.lotes
        SET quantidade_atual = GREATEST(quantidade_atual - p_quantidade, 0),
            updated_at = now()
        WHERE id = v_lote_id;
    END IF;

    INSERT INTO public.eventos_picking (
        tarefa_id, operador_id, produto_id, posicao_id,
        quantidade_solicitada, quantidade_separada, correto,
        data_inicio, data_fim, observacoes
    ) VALUES (
        p_tarefa_id, auth.uid(), v_produto_id, v_posicao_id,
        v_quantidade_solicitada, p_quantidade,
        (p_quantidade = v_quantidade_solicitada),
        COALESCE(v_tarefa.data_inicio, now()), now(),
        p_codigo_lido
    );

    INSERT INTO public.rastreamento_historico (
        tipo_evento, produto_id, lote_id, quantidade, localizacao,
        descricao, operador_id, data_evento, created_at
    ) VALUES (
        'separacao', v_produto_id, v_lote_id, p_quantidade,
        (SELECT codigo FROM public.posicoes_estoque WHERE id = v_posicao_id),
        'Conclusão de picking',
        auth.uid(), now(), now()
    );

    UPDATE public.tarefas
    SET status = 'concluida',
        data_conclusao = now(),
        quantidade_executada = p_quantidade,
        updated_at = now()
    WHERE id = p_tarefa_id;

    -- F351: mantem o progresso da onda em sincronia e fecha quando for a ultima.
    IF v_tarefa.onda_id IS NOT NULL THEN
        PERFORM public.sincronizar_onda_separacao(v_tarefa.onda_id);
    END IF;

    RETURN p_tarefa_id;
END;
$$;


--
-- Name: concluir_triagem(uuid, integer, integer, integer, jsonb, boolean, text, text, jsonb, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer DEFAULT NULL::integer, p_quantidade_recebida integer DEFAULT NULL::integer, p_grupos jsonb DEFAULT '[]'::jsonb, p_teste_funcional_ok boolean DEFAULT NULL::boolean, p_teste_funcional_obs text DEFAULT NULL::text, p_observacoes text DEFAULT NULL::text, p_checklist jsonb DEFAULT NULL::jsonb, p_amostragem jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
DECLARE
  v_triagem public.eventos_triagem%ROWTYPE;
  v_grupos jsonb := coalesce(p_grupos, '[]'::jsonb);
  v_reprovada integer;
  v_liberada integer;
  v_resultado text;
  v_grupo jsonb;
  v_n integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sem sessao' USING ERRCODE = '42501';
  END IF;

  -- A RLS de SELECT/UPDATE decide quem enxerga e quem conclui.
  SELECT * INTO v_triagem FROM public.eventos_triagem WHERE id = p_triagem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'triagem % nao encontrada', p_triagem_id USING ERRCODE = 'P0002';
  END IF;
  IF v_triagem.data_fim IS NOT NULL THEN
    RAISE EXCEPTION 'triagem ja concluida' USING ERRCODE = '22023';
  END IF;
  -- Trava a linha; FOR UPDATE tambem passa pela policy de UPDATE (operador so na propria).
  PERFORM 1 FROM public.eventos_triagem WHERE id = p_triagem_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'sem permissao para concluir esta triagem' USING ERRCODE = '42501';
  END IF;

  IF jsonb_typeof(v_grupos) <> 'array' OR jsonb_array_length(v_grupos) > 4 THEN
    RAISE EXCEPTION 'no maximo 4 grupos de reprovacao' USING ERRCODE = '22023';
  END IF;
  IF p_quantidade_aprovada IS NULL OR p_quantidade_aprovada < 0 THEN
    RAISE EXCEPTION 'quantidade aprovada invalida' USING ERRCODE = '22023';
  END IF;

  SELECT coalesce(sum((g->>'quantidade')::integer), 0) INTO v_reprovada
    FROM jsonb_array_elements(v_grupos) g;

  IF p_quantidade_aprovada + v_reprovada = 0 THEN
    RAISE EXCEPTION 'informe as pecas aprovadas ou um grupo de reprovacao' USING ERRCODE = '22023';
  END IF;

  v_liberada := coalesce(p_quantidade_liberada, p_quantidade_aprovada);
  IF v_liberada < 0 OR v_liberada > p_quantidade_aprovada THEN
    RAISE EXCEPTION 'quantidade liberada (%) passa das aprovadas (%)', v_liberada, p_quantidade_aprovada
      USING ERRCODE = '22023';
  END IF;

  v_resultado := CASE
    WHEN v_reprovada = 0 THEN 'aprovado'
    WHEN p_quantidade_aprovada = 0 THEN 'reprovado'
    ELSE 'aprovado_parcial'
  END;

  FOR v_grupo IN SELECT * FROM jsonb_array_elements(v_grupos) LOOP
    v_n := v_n + 1;
    INSERT INTO public.triagem_reprovacoes
      (triagem_id, grupo, quantidade, motivo, destino, foto_url, observacao, tenant_id)
    VALUES (
      p_triagem_id, v_n, (v_grupo->>'quantidade')::integer, v_grupo->>'motivo',
      v_grupo->>'destino', nullif(v_grupo->>'foto_url', ''), nullif(v_grupo->>'observacao', ''),
      v_triagem.tenant_id
    );
  END LOOP;

  UPDATE public.eventos_triagem SET
    quantidade_recebida = coalesce(p_quantidade_recebida, quantidade_recebida),
    quantidade_aprovada = p_quantidade_aprovada,
    quantidade_reprovada = v_reprovada,
    quantidade_liberada = v_liberada,
    teste_funcional_ok = p_teste_funcional_ok,
    teste_funcional_obs = nullif(p_teste_funcional_obs, ''),
    observacoes = coalesce(p_observacoes, observacoes),
    resultado = v_resultado,
    -- Conserto sai dos proprios grupos (destino 'conserto'), sem parametro extra.
    quantidade_conserto = (
      SELECT coalesce(sum((g->>'quantidade')::integer), 0)
        FROM jsonb_array_elements(v_grupos) g
       WHERE g->>'destino' = 'conserto'
    ),
    checklist = coalesce(p_checklist, checklist),
    amostragem = coalesce(p_amostragem, amostragem),
    data_fim = now()
  WHERE id = p_triagem_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sem permissao para concluir esta triagem' USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'resultado', v_resultado,
    'quantidade_aprovada', p_quantidade_aprovada,
    'quantidade_reprovada', v_reprovada,
    'quantidade_liberada', v_liberada,
    'evento', public.triagem_evento_ok(p_triagem_id)
  );
END
$$;


--
-- Name: FUNCTION concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer, p_quantidade_recebida integer, p_grupos jsonb, p_teste_funcional_ok boolean, p_teste_funcional_obs text, p_observacoes text, p_checklist jsonb, p_amostragem jsonb); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer, p_quantidade_recebida integer, p_grupos jsonb, p_teste_funcional_ok boolean, p_teste_funcional_obs text, p_observacoes text, p_checklist jsonb, p_amostragem jsonb) IS 'RB-100: conclui a triagem com quantidades e grupos de reprovacao; devolve o resultado e o gancho triagem.ok.';


--
-- Name: confirmar_armazenamento(uuid, uuid, numeric); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.confirmar_armazenamento(p_posicao_id uuid, p_produto_id uuid, p_quantidade numeric) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_auth_user UUID := auth.uid();
    v_tenant UUID := public.effective_tenant_id();
    v_posicao_tenant UUID;
    v_posicao_existe BOOLEAN;
BEGIN
    IF v_auth_user IS NULL THEN
        RAISE EXCEPTION 'Usuário autenticado obrigatório';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade deve ser maior que zero';
    END IF;

    IF p_posicao_id IS NULL OR p_produto_id IS NULL THEN
        RAISE EXCEPTION 'Posição e produto são obrigatórios';
    END IF;

    SELECT TRUE, tenant_id INTO v_posicao_existe, v_posicao_tenant
    FROM public.posicoes_estoque
    WHERE id = p_posicao_id
    FOR UPDATE;

    IF v_posicao_existe IS NOT TRUE THEN
        RAISE EXCEPTION 'Posição não encontrada';
    END IF;

    -- Tolerante a linha legada com tenant_id NULL, como a policy tenant_isolation
    -- (20261122134000:84-85). A funcao e SECURITY DEFINER, logo aquela RESTRICTIVE nao vale aqui.
    IF v_posicao_tenant IS NOT NULL AND v_posicao_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Posição de outro tenant';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.produtos WHERE id = p_produto_id) THEN
        RAISE EXCEPTION 'Produto não encontrado';
    END IF;

    -- Soma no saldo existente. UPDATE + IF NOT FOUND, com lote_id IS NOT DISTINCT FROM NULL,
    -- em vez de ON CONFLICT: funciona esteja ou nao 20261128100000 (NULLS NOT DISTINCT) aplicada.
    UPDATE public.estoque_posicao
    SET quantidade = quantidade + p_quantidade,
        updated_at = now()
    WHERE posicao_id = p_posicao_id
      AND produto_id = p_produto_id
      AND lote_id IS NULL;

    IF NOT FOUND THEN
        INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada)
        VALUES (p_posicao_id, p_produto_id, NULL, p_quantidade, now());
    END IF;

    UPDATE public.posicoes_estoque
    SET status = 'ocupado',
        updated_at = now()
    WHERE id = p_posicao_id;

    INSERT INTO public.rastreamento_historico (
        tipo_evento,
        produto_id,
        posicao_id,
        quantidade,
        descricao,
        operador_id
    ) VALUES (
        'armazenamento'::public.tipo_evento_rastreamento,
        p_produto_id,
        p_posicao_id,
        p_quantidade,
        'Armazenamento confirmado no endereçamento automático',
        v_auth_user
    );
END;
$$;


--
-- Name: current_tenant_id(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.current_tenant_id() RETURNS uuid
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_claim TEXT;
  v_tenant UUID;
BEGIN
  -- Preferência: claim explícito no JWT
  BEGIN
    v_claim := current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id';
    IF v_claim IS NOT NULL AND v_claim <> '' THEN
      RETURN v_claim::UUID;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    -- ignora
  END;

  -- Fallback: primeiro tenant do usuário autenticado
  SELECT tenant_id INTO v_tenant
  FROM public.tenant_members
  WHERE user_id = auth.uid()
  ORDER BY created_at ASC
  LIMIT 1;

  RETURN v_tenant;
END;
$$;


--
-- Name: custom_access_token_hook(jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.custom_access_token_hook(event jsonb) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id UUID;
  v_tenant  UUID;
BEGIN
  IF event IS NULL THEN
    RETURN event;
  END IF;

  BEGIN
    v_user_id := (event ->> 'user_id')::UUID;
  EXCEPTION WHEN OTHERS THEN
    RETURN event; -- user_id ausente ou fora do formato UUID
  END;

  IF v_user_id IS NULL THEN
    RETURN event;
  END IF;

  BEGIN
    -- Mesmo criterio do fallback de `current_tenant_id()`: vinculo mais antigo.
    -- `id` como desempate para a escolha ser deterministica quando `created_at` empata.
    SELECT tm.tenant_id INTO v_tenant
    FROM public.tenant_members tm
    WHERE tm.user_id = v_user_id
    ORDER BY tm.created_at ASC, tm.id ASC
    LIMIT 1;
  EXCEPTION WHEN OTHERS THEN
    RETURN event;
  END;

  IF v_tenant IS NULL THEN
    RETURN event;
  END IF;

  RETURN jsonb_set(event, '{claims,tenant_id}', to_jsonb(v_tenant::text), true);
EXCEPTION WHEN OTHERS THEN
  -- Rede de seguranca final: qualquer falha inesperada devolve o event original.
  RETURN event;
END;
$$;


--
-- Name: FUNCTION custom_access_token_hook(event jsonb); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.custom_access_token_hook(event jsonb) IS 'Auth Hook (etapa 072 / F226): injeta claims.tenant_id com o vinculo mais antigo do usuario em tenant_members. Ligar em Authentication > Hooks no painel.';


--
-- Name: dashboard_agregados(integer, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.dashboard_agregados(p_limite_porta_palete integer DEFAULT 50, p_limite_itens_parados integer DEFAULT 500) RETURNS jsonb
    LANGUAGE plpgsql STABLE
    SET search_path TO 'public'
    AS $$
DECLARE
  v_pp jsonb;
  v_status jsonb;
  v_itens_parados jsonb;
  v_itens_parados_total bigint := 0;
  v_valor_parado numeric := 0;
BEGIN
  SELECT COALESCE(
           jsonb_agg(
             jsonb_build_object(
               'nome', pp.porta_palete,
               'total', pp.total,
               'ocupado', pp.ocupado,
               'percentual',
                 CASE WHEN pp.total > 0 THEN round((pp.ocupado::numeric / pp.total) * 100) ELSE 0 END
             )
             ORDER BY pp.total DESC, pp.porta_palete
           ),
           '[]'::jsonb
         )
    INTO v_pp
    FROM (
      SELECT COALESCE(porta_palete, 'Sem PP') AS porta_palete,
             count(*) AS total,
             count(*) FILTER (WHERE status = 'ocupado') AS ocupado
        FROM public.posicoes_estoque
       GROUP BY 1
       ORDER BY count(*) DESC, 1
       LIMIT p_limite_porta_palete
    ) pp;

  SELECT COALESCE(
           jsonb_agg(
             jsonb_build_object('name', st.status, 'value', st.total)
             ORDER BY st.total DESC
           ),
           '[]'::jsonb
         )
    INTO v_status
    FROM (
      -- `status` e NOT NULL (enum status_posicao), entao o COALESCE antigo era codigo morto
      -- e ainda assim quebrava: 'indefinido' nao existe no enum, e o Postgres resolve o
      -- literal ANTES de avaliar o COALESCE -- a funcao inteira dava 22P02 e o dashboard
      -- nao carregava. Medido em 07/12/2026 ao aplicar a F343 em producao.
      SELECT status::text AS status, count(*) AS total
        FROM public.posicoes_estoque
       GROUP BY 1
    ) st;

  SELECT count(*),
         COALESCE(sum(ep.quantidade * COALESCE(pr.peso_unitario, 0)), 0)
    INTO v_itens_parados_total, v_valor_parado
    FROM public.estoque_posicao ep
    LEFT JOIN public.produtos pr ON pr.id = ep.produto_id
   WHERE ep.data_entrada < now() - interval '30 days';

  SELECT COALESCE(
           jsonb_agg(
             jsonb_build_object(
               'id', ip.id,
               'sku', ip.sku,
               'descricao', ip.descricao,
               'posicao', ip.posicao,
               'diasParado', ip.dias_parado,
               'quantidade', ip.quantidade,
               'valor', ip.valor
             )
             ORDER BY ip.data_entrada
           ),
           '[]'::jsonb
         )
    INTO v_itens_parados
    FROM (
      SELECT ep.id,
             COALESCE(pr.sku, 'N/A') AS sku,
             COALESCE(pr.nome, 'Sem descricao') AS descricao,
             COALESCE(pe.codigo, 'N/A') AS posicao,
             floor(EXTRACT(EPOCH FROM (now() - ep.data_entrada)) / 86400)::integer AS dias_parado,
             ep.quantidade,
             ep.quantidade * COALESCE(pr.peso_unitario, 0) AS valor,
             ep.data_entrada
        FROM public.estoque_posicao ep
        LEFT JOIN public.produtos pr ON pr.id = ep.produto_id
        LEFT JOIN public.posicoes_estoque pe ON pe.id = ep.posicao_id
       WHERE ep.data_entrada < now() - interval '30 days'
       ORDER BY ep.data_entrada
       LIMIT p_limite_itens_parados
    ) ip;

  RETURN jsonb_build_object(
    'ocupacao_porta_palete', v_pp,
    'distribuicao_status', v_status,
    'itens_parados_total', v_itens_parados_total,
    'valor_parado_total', v_valor_parado,
    'itens_parados', v_itens_parados
  );
END;
$$;


--
-- Name: default_tenant_id(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.default_tenant_id() RETURNS uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT id FROM public.tenants WHERE slug = 'default' ORDER BY created_at LIMIT 1
$$;


--
-- Name: definir_papel_usuario(uuid, public.app_role); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.definir_papel_usuario(_user_id uuid, _role public.app_role) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_ator UUID := auth.uid();
  v_papel_anterior public.app_role;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode trocar papel' USING ERRCODE = '42501';
  END IF;

  IF _user_id = v_ator AND _role <> 'admin' THEN
    RAISE EXCEPTION 'admin nao pode remover o proprio papel de admin' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  SELECT ur.role INTO v_papel_anterior
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
  ORDER BY (ur.role = 'admin') DESC, (ur.role = 'supervisor') DESC
  LIMIT 1;

  -- Troca real: remove os papeis antigos e grava o novo. O trigger registra
  -- role_revoke e role_grant, entao a trilha fica completa.
  DELETE FROM public.user_roles WHERE user_id = _user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);

  RETURN jsonb_build_object(
    'user_id', _user_id,
    'anterior', v_papel_anterior,
    'atual', _role
  );
END;
$$;


--
-- Name: FUNCTION definir_papel_usuario(_user_id uuid, _role public.app_role); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.definir_papel_usuario(_user_id uuid, _role public.app_role) IS 'Troca o papel do usuario em uma transacao, so para admin, com trilha em audit_log.';


--
-- Name: definir_status_usuario(uuid, boolean); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.definir_status_usuario(_user_id uuid, _ativo boolean) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_ator UUID := auth.uid();
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode alterar o status de acesso' USING ERRCODE = '42501';
  END IF;

  -- Desativar a si mesmo tranca o ultimo admin para fora do sistema.
  IF _user_id = v_ator AND NOT _ativo THEN
    RAISE EXCEPTION 'admin nao pode desativar o proprio acesso' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  UPDATE public.profiles
     SET desativado_em = CASE WHEN _ativo THEN NULL ELSE now() END,
         updated_at = now()
   WHERE id = _user_id;

  RETURN jsonb_build_object('user_id', _user_id, 'ativo', _ativo);
END;
$$;


--
-- Name: FUNCTION definir_status_usuario(_user_id uuid, _ativo boolean); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.definir_status_usuario(_user_id uuid, _ativo boolean) IS 'V008/V018: ativa/desativa o acesso do usuario. So admin, nunca a si mesmo, com trilha.';


--
-- Name: descontar_pontos(uuid, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.descontar_pontos(p_user_id uuid, p_valor integer) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Usuario autenticado obrigatorio';
    END IF;

    IF p_valor IS NULL OR p_valor <= 0 THEN
        RAISE EXCEPTION 'Valor deve ser positivo';
    END IF;

    IF p_user_id <> auth.uid() AND NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Sem permissao para descontar pontos de outro usuario';
    END IF;

    UPDATE public.gamificacao_usuarios
    SET pontos = pontos - p_valor
    WHERE user_id = p_user_id AND pontos >= p_valor;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Saldo insuficiente ou usuario nao encontrado';
    END IF;
END;
$$;


--
-- Name: editar_usuario(uuid, text, text, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.editar_usuario(_user_id uuid, _nome text, _email text DEFAULT NULL::text, _warehouse_id uuid DEFAULT NULL::uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_ator UUID := auth.uid();
  v_nome TEXT := NULLIF(btrim(COALESCE(_nome, '')), '');
  v_email TEXT := NULLIF(btrim(COALESCE(_email, '')), '');
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode editar colaboradores' USING ERRCODE = '42501';
  END IF;

  IF v_nome IS NULL THEN
    RAISE EXCEPTION 'nome obrigatorio' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  UPDATE public.profiles
     SET nome = v_nome,
         email = COALESCE(v_email, email),
         warehouse_id = _warehouse_id,
         updated_at = now()
   WHERE id = _user_id;

  RETURN jsonb_build_object('user_id', _user_id, 'nome', v_nome, 'email', v_email);
END;
$$;


--
-- Name: FUNCTION editar_usuario(_user_id uuid, _nome text, _email text, _warehouse_id uuid); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.editar_usuario(_user_id uuid, _nome text, _email text, _warehouse_id uuid) IS 'V008/V018: edita nome, email de perfil e filial do colaborador. So admin, com trilha.';


--
-- Name: fechar_execute_anon_funcao_nova(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fechar_execute_anon_funcao_nova() RETURNS event_trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog', 'public'
    AS $$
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
$$;


--
-- Name: fn_romaneio_item_lote_exclusivo(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_romaneio_item_lote_exclusivo() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_catalog'
    AS $$
  declare
    v_status text;
    v_outro  uuid;
  begin
    if new.lote_id is null then
      return new;
    end if;

    select r.status::text into v_status
      from public.romaneios r
     where r.id = new.romaneio_id;

    if v_status is null or v_status not in ('rascunho', 'confirmado', 'em_transito') then
      return new;
    end if;

    perform pg_advisory_xact_lock(hashtext('romaneio_itens_lote:' || new.lote_id::text));

    select ri.romaneio_id into v_outro
      from public.romaneio_itens ri
      join public.romaneios r on r.id = ri.romaneio_id
     where ri.lote_id = new.lote_id
       and ri.romaneio_id <> new.romaneio_id
       and r.status::text in ('rascunho', 'confirmado', 'em_transito')
     limit 1;

    if v_outro is not null then
      raise exception 'lote % ja esta em outro romaneio ativo (%). Remova do romaneio anterior antes de adicionar aqui.',
        new.lote_id, v_outro
        using errcode = '23505';
    end if;

    return new;
  end
  $$;


--
-- Name: get_automacoes_saude(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_automacoes_saude() RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  v_http jsonb;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Acesso restrito a administradores';
  end if;

  with jobs_http as (
    select c.jobid
      from cron.job c
     where c.active
       and c.command ilike '%net.http_post%'
  ),
  execucoes as (
    select d.jobid, d.start_time
      from cron.job_run_details d
      join jobs_http j on j.jobid = d.jobid
     where d.start_time > now() - interval '6 hours'
  ),
  casadas as (
    select e.jobid, e.start_time, h.status_code, h.timed_out, h.error_msg, h.content
      from execucoes e
      cross join lateral (
        select r.status_code, r.timed_out, r.error_msg, r.content
          from net._http_response r
         where r.created >= e.start_time
           and r.created < e.start_time + interval '3 minutes'
         order by r.created
         limit 1
      ) h
     where not exists (
       select 1
         from execucoes o
        where o.jobid <> e.jobid
          and o.start_time > e.start_time - interval '3 minutes'
          and o.start_time < e.start_time + interval '3 minutes'
     )
  )
  select coalesce(jsonb_object_agg(s.jobid::text, s.info), '{}'::jsonb)
    into v_http
    from (
      select c.jobid,
             jsonb_build_object(
               'ultimo_status',
                 (array_agg(coalesce(c.status_code, 0) order by c.start_time desc))[1],
               'ultimo_em', max(c.start_time),
               'ultimo_erro',
                 (array_agg(
                    case
                      when c.status_code is null or c.status_code >= 400 or c.timed_out
                        then left(coalesce(c.error_msg, c.content, ''), 200)
                    end
                    order by c.start_time desc
                  ))[1],
               'falhas', count(*) filter (
                 where c.status_code is null or c.status_code >= 400 or c.timed_out
               ),
               'execucoes', count(*)
             ) as info
        from casadas c
       group by c.jobid
    ) s;

  return jsonb_build_object(
    'crons', coalesce((
      select jsonb_agg(j)
      from (
        select jsonb_build_object(
          'jobid', c.jobid,
          'jobname', c.jobname,
          'schedule', c.schedule,
          'ultima_execucao', (
            select max(d.start_time) from cron.job_run_details d where d.jobid = c.jobid
          ),
          'ultimo_status', (
            select d.status from cron.job_run_details d
            where d.jobid = c.jobid
            order by d.start_time desc
            limit 1
          ),
          'falhas_48h', (
            select count(*) from cron.job_run_details d
            where d.jobid = c.jobid
              and d.status = 'failed'
              and d.start_time > now() - interval '48 hours'
          ),
          'http', v_http -> c.jobid::text
        ) as j
        from cron.job c
        where c.active
        order by c.jobid
      ) s
    ), '[]'::jsonb),
    'catalogo', (
      select jsonb_build_object(
        'produtos', (select count(*) from public.produtos),
        'cursor_ate', e.origem_atualizada_ate,
        'cursor_sku', e.origem_sku,
        'ultima_execucao', e.ultima_execucao,
        'ultima_duracao_ms', e.ultima_duracao_ms,
        'ultimo_resultado', e.ultimo_resultado
      )
      from public.produtos_sync_estado e
      where e.id
    ),
    'gerado_em', now()
  );
end;
$$;


--
-- Name: FUNCTION get_automacoes_saude(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.get_automacoes_saude() IS 'Saude dos jobs do pg_cron e do cursor do catalogo mestre, para a tela admin de Automacoes.';


--
-- Name: get_backend_health(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_backend_health() RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_db_size_mb numeric;
  v_connections integer;
  v_active integer;
  v_idle integer;
  v_max_conn integer;
  v_deadlocks bigint;
  v_rolled_back bigint;
  v_commits bigint;
  v_cache_hit_ratio numeric;
  v_slow_queries jsonb;
  v_table_sizes jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito a administradores';
  END IF;

  -- DB size (MB)
  SELECT ROUND(pg_database_size(current_database())::numeric / 1024 / 1024, 2)
    INTO v_db_size_mb;

  -- Connection stats
  SELECT count(*) INTO v_connections FROM pg_stat_activity;
  SELECT count(*) INTO v_active FROM pg_stat_activity WHERE state = 'active';
  SELECT count(*) INTO v_idle FROM pg_stat_activity WHERE state = 'idle';
  SELECT setting::int INTO v_max_conn FROM pg_settings WHERE name = 'max_connections';

  -- Deadlocks / commits / rollbacks since boot
  SELECT deadlocks, xact_rollback, xact_commit
    INTO v_deadlocks, v_rolled_back, v_commits
  FROM pg_stat_database WHERE datname = current_database();

  -- Cache hit ratio (%)
  SELECT ROUND(
    100 * sum(blks_hit)::numeric / NULLIF(sum(blks_hit) + sum(blks_read), 0),
    2
  )
    INTO v_cache_hit_ratio
  FROM pg_stat_database;

  -- Top 5 slow queries from pg_stat_statements (best-effort)
  BEGIN
    SELECT jsonb_agg(row_to_json(t)) INTO v_slow_queries FROM (
      SELECT
        LEFT(query, 200) AS query,
        calls,
        ROUND(mean_exec_time::numeric, 2) AS mean_ms,
        ROUND(total_exec_time::numeric, 2) AS total_ms,
        ROUND(max_exec_time::numeric, 2) AS max_ms
      FROM extensions.pg_stat_statements
      WHERE query NOT ILIKE '%pg_stat_statements%'
        AND query NOT ILIKE '%pg_catalog%'
      ORDER BY total_exec_time DESC
      LIMIT 5
    ) t;
  EXCEPTION WHEN OTHERS THEN
    v_slow_queries := '[]'::jsonb;
  END;

  -- Top 10 largest tables (public schema)
  SELECT jsonb_agg(row_to_json(t)) INTO v_table_sizes FROM (
    SELECT
      relname AS table_name,
      ROUND(pg_total_relation_size(('public.' || quote_ident(relname))::regclass)::numeric / 1024 / 1024, 2) AS size_mb,
      n_live_tup AS rows_estimate
    FROM pg_stat_user_tables
    WHERE schemaname = 'public'
    ORDER BY pg_total_relation_size(('public.' || quote_ident(relname))::regclass) DESC
    LIMIT 10
  ) t;

  RETURN jsonb_build_object(
    'generated_at', now(),
    'database', jsonb_build_object(
      'size_mb', v_db_size_mb,
      'cache_hit_ratio_pct', v_cache_hit_ratio,
      'deadlocks_since_boot', v_deadlocks,
      'commits_since_boot', v_commits,
      'rollbacks_since_boot', v_rolled_back
    ),
    'connections', jsonb_build_object(
      'total', v_connections,
      'active', v_active,
      'idle', v_idle,
      'max', v_max_conn,
      'saturation_pct', ROUND(100.0 * v_connections / NULLIF(v_max_conn, 0), 2)
    ),
    'slow_queries', COALESCE(v_slow_queries, '[]'::jsonb),
    'largest_tables', COALESCE(v_table_sizes, '[]'::jsonb)
  );
END;
$$;


--
-- Name: get_current_user_permissions(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_current_user_permissions() RETURNS TABLE(permission text)
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  SELECT DISTINCT p.code AS permission
  FROM public.user_roles ur
  JOIN public.role_permissions rp ON rp.role = ur.role AND rp.granted = true
  JOIN public.permissions p ON p.id = rp.permission_id
  WHERE ur.user_id = auth.uid()
$$;


--
-- Name: get_dashboard_metrics(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_dashboard_metrics(_dias integer DEFAULT 30) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito a administradores';
  END IF;

  SELECT jsonb_build_object(
    'audit',        COALESCE((SELECT jsonb_agg(row_to_json(a)) FROM (
                       SELECT * FROM public.mv_audit_daily
                       WHERE dia >= current_date - _dias
                       ORDER BY dia DESC LIMIT 500
                    ) a), '[]'::jsonb),
    'alertas',      COALESCE((SELECT jsonb_agg(row_to_json(b)) FROM (
                       SELECT * FROM public.mv_alertas_severidade
                       WHERE dia >= current_date - _dias
                       ORDER BY dia DESC LIMIT 500
                    ) b), '[]'::jsonb),
    'notificacoes', COALESCE((SELECT jsonb_agg(row_to_json(c)) FROM (
                       SELECT * FROM public.mv_notificacoes_tipo
                       WHERE dia >= current_date - _dias
                       ORDER BY dia DESC LIMIT 500
                    ) c), '[]'::jsonb),
    'generated_at', now()
  ) INTO v_result;

  RETURN v_result;
END;
$$;


--
-- Name: get_min_stock_threshold(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_min_stock_threshold(p_product_id uuid DEFAULT NULL::uuid) RETURNS integer
    LANGUAGE plpgsql STABLE
    AS $$
DECLARE
  v_min integer;
BEGIN
  IF p_product_id IS NULL THEN
    RETURN 5;
  END IF;
  SELECT coalesce(min_stock, 0) INTO v_min FROM public.products WHERE id = p_product_id;
  RETURN coalesce(v_min, 0);
END;
$$;


--
-- Name: get_multi_warehouse_dashboard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_multi_warehouse_dashboard() RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')) THEN
    RAISE EXCEPTION 'Acesso restrito a administradores e supervisores';
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.codigo), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      a.id                AS armazem_id,
      a.codigo            AS codigo,
      a.nome              AS nome,
      a.cidade            AS cidade,
      a.estado            AS estado,
      a.ativo             AS ativo,
      a.capacidade_total  AS capacidade_total,
      COALESCE(p.total_posicoes, 0)   AS total_posicoes,
      COALESCE(p.posicoes_ocupadas, 0) AS posicoes_ocupadas,
      CASE WHEN COALESCE(p.total_posicoes,0) > 0
           THEN ROUND((p.posicoes_ocupadas::numeric * 100) / p.total_posicoes, 1)
           ELSE 0 END      AS taxa_ocupacao,
      COALESCE(l.total_lotes, 0)      AS total_lotes,
      COALESCE(l.quantidade_estoque, 0) AS quantidade_estoque,
      COALESCE(o.orders_pendentes, 0) AS orders_pendentes,
      COALESCE(o.orders_total, 0)     AS orders_total,
      COALESCE(t.tarefas_abertas, 0)  AS tarefas_abertas,
      COALESCE(t.tarefas_total, 0)    AS tarefas_total
    FROM public.armazens a
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS total_posicoes,
             count(*) FILTER (WHERE status = 'ocupado') AS posicoes_ocupadas
      FROM public.posicoes_estoque
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) p ON p.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS total_lotes,
             COALESCE(sum(quantidade_atual), 0) AS quantidade_estoque
      FROM public.lotes
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) l ON l.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS orders_total,
             count(*) FILTER (WHERE status IN ('pendente','em_separacao','embalagem')) AS orders_pendentes
      FROM public.orders
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) o ON o.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS tarefas_total,
             count(*) FILTER (WHERE status NOT IN ('concluida','cancelada')) AS tarefas_abertas
      FROM public.tarefas
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) t ON t.warehouse_id = a.id
    -- O filtro da tabela de fora fica DEPOIS dos LEFT JOIN: em SQL a clausula WHERE vem no fim do
    -- FROM, nao colada no `FROM public.armazens a` (ali seria erro de sintaxe).
    WHERE a.tenant_id = public.effective_tenant_id()
  ) t;

  RETURN jsonb_build_object('filiais', v_result, 'generated_at', now());
END;
$$;


--
-- Name: get_reorder_point(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_reorder_point(p_product_id uuid DEFAULT NULL::uuid) RETURNS integer
    LANGUAGE plpgsql STABLE
    AS $$
DECLARE
  v_point integer;
BEGIN
  IF p_product_id IS NULL THEN
    -- valor default global (usado como fallback pelo check-reorder)
    RETURN 10;
  END IF;
  SELECT coalesce(reorder_point, 0) INTO v_point FROM public.products WHERE id = p_product_id;
  RETURN coalesce(v_point, 0);
END;
$$;


--
-- Name: get_user_role(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_user_role(_user_id uuid) RETURNS public.app_role
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY CASE role
    WHEN 'admin' THEN 1
    WHEN 'supervisor' THEN 2
    WHEN 'operador' THEN 3
    ELSE 4
  END
  LIMIT 1
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_tenant uuid;
BEGIN
  v_tenant := public.default_tenant_id();

  INSERT INTO public.profiles (id, nome, email)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'nome', NEW.email)
  ON CONFLICT (id) DO NOTHING;

  IF v_tenant IS NOT NULL THEN
    INSERT INTO public.tenant_members (tenant_id, user_id, papel)
    VALUES (v_tenant, NEW.id, 'member')
    ON CONFLICT (tenant_id, user_id) DO NOTHING;
  END IF;

  INSERT INTO public.user_roles (user_id, role, tenant_id)
  VALUES (NEW.id, 'operador', v_tenant)
  ON CONFLICT (user_id, role, tenant_id) DO NOTHING;

  RETURN NEW;
END;
$$;


--
-- Name: FUNCTION handle_new_user(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.handle_new_user() IS 'Cadastro: cria profile, vinculo em tenant_members e papel operador no tenant default (tenant_id NOT NULL em user_roles).';


--
-- Name: has_role(uuid, public.app_role); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())
  )
$$;


--
-- Name: has_role_v2(uuid, public.app_role); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_role_v2(user_id uuid, required_role public.app_role) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT CASE required_role
    WHEN 'admin' THEN public.has_role(user_id, 'admin')
    WHEN 'supervisor' THEN public.has_role(user_id, 'admin') OR public.has_role(user_id, 'supervisor')
    WHEN 'operador' THEN public.has_role(user_id, 'admin') OR public.has_role(user_id, 'supervisor') OR public.has_role(user_id, 'operador')
    ELSE false
  END
$$;


--
-- Name: import_nfe(jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.import_nfe(p_payload jsonb) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $_$
DECLARE
  v_user        uuid := auth.uid();
  v_tenant      uuid := public.effective_tenant_id();
  v_nfe_id      uuid;
  v_access_key  text := nullif(p_payload->>'chave_acesso', '');
  v_numero      text := coalesce(nullif(p_payload->>'numero', ''), '');
  v_emitente    text := coalesce(p_payload->'emitente'->>'razao_social', '');
  v_item        jsonb;
  v_produto_id  uuid;
  v_qtd         numeric;
  v_numero_lote text;
  v_conhecidos  text[];
  v_skus_faltando text;
BEGIN
  IF NOT (public.has_role(v_user, 'admin') OR public.has_role(v_user, 'supervisor')) THEN
    RAISE EXCEPTION 'nao autorizado a importar NF-e'
      USING ERRCODE = '42501';
  END IF;

  IF v_access_key IS NULL THEN
    RAISE EXCEPTION 'chave de acesso obrigatoria' USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(p_payload->'itens') IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_payload->'itens') = 0 THEN
    RAISE EXCEPTION 'NF-e sem itens' USING ERRCODE = '22023';
  END IF;

  -- SECURITY DEFINER roda como o dono e portanto NAO passa por RLS: todo SELECT aqui e escopado
  -- por tenant na mao. Sem isso a busca por SKU poderia achar o produto de outro tenant (o SKU
  -- e unico por tenant desde a etapa 206, nao global).
  --
  -- Pre-validacao de SKU: fora da transacao o cliente checava item a item e quebrava no meio.
  SELECT array_agg(p.sku) INTO v_conhecidos
    FROM public.produtos p
   WHERE v_tenant IS NULL OR p.tenant_id = v_tenant;
  -- Aceita o codigo OU o EAN (o cliente ja casava os dois contra produtos.sku; sem isso um
  -- item cujo codigo do fornecedor e o EAN passaria na pre-checagem e quebraria aqui).
  SELECT string_agg(i->>'codigo', ', ')
    INTO v_skus_faltando
    FROM jsonb_array_elements(p_payload->'itens') AS i
   WHERE NOT ((i->>'codigo') = ANY (coalesce(v_conhecidos, ARRAY[]::text[])))
     AND NOT (nullif(i->>'ean', '') = ANY (coalesce(v_conhecidos, ARRAY[]::text[])));
  IF v_skus_faltando IS NOT NULL THEN
    RAISE EXCEPTION 'produtos sem cadastro: %', v_skus_faltando USING ERRCODE = '23503';
  END IF;

  INSERT INTO public.nfe_documents (
    access_key, number, series, issue_date, emitter_cnpj, emitter_name, total_nfe,
    xml_content, status
  )
  VALUES (
    v_access_key,
    nullif(v_numero, '')::integer,
    nullif(p_payload->>'serie', '')::integer,
    nullif(p_payload->>'data_emissao', '')::timestamptz,
    p_payload->'emitente'->>'cnpj',
    v_emitente,
    coalesce((p_payload->>'valor_total')::numeric, 0),
    coalesce(p_payload->>'xml_content', ''),
    'imported'
  )
  ON CONFLICT (access_key) DO UPDATE
    SET number     = excluded.number,
        series     = excluded.series,
        issue_date = excluded.issue_date,
        emitter_cnpj = excluded.emitter_cnpj,
        emitter_name = excluded.emitter_name,
        total_nfe  = excluded.total_nfe,
        status     = excluded.status,
        updated_at = now()
  RETURNING id INTO v_nfe_id;

  DELETE FROM public.nfe_items WHERE nfe_id = v_nfe_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'itens')
  LOOP
    v_qtd := coalesce((v_item->>'quantidade')::numeric, 0);
    IF v_qtd <= 0 THEN
      RAISE EXCEPTION 'quantidade invalida no item %', v_item->>'codigo' USING ERRCODE = '22023';
    END IF;

    INSERT INTO public.nfe_items (
      nfe_id, product_code, description, quantity, unit_price, total
    )
    VALUES (
      v_nfe_id,
      v_item->>'codigo',
      v_item->>'descricao',
      v_qtd,
      coalesce((v_item->>'valor_unitario')::numeric, 0),
      coalesce((v_item->>'valor_total')::numeric, 0)
    );

    SELECT p.id INTO v_produto_id
      FROM public.produtos p
     WHERE p.sku IN (v_item->>'codigo', nullif(v_item->>'ean', ''))
       AND (v_tenant IS NULL OR p.tenant_id = v_tenant)
     ORDER BY (p.sku = v_item->>'codigo') DESC
     LIMIT 1;
    IF v_produto_id IS NULL THEN
      CONTINUE;
    END IF;

    v_numero_lote := v_numero || '-' || (v_item->>'codigo');

    -- Regra de lote preservada do cliente: numero `${numero_nf}-${codigo}`, status 'recebido'.
    -- A existencia e checada na mao em vez de `on conflict`: a etapa 206 reescopa a unique de
    -- (produto_id, numero_lote) para (tenant_id, produto_id, numero_lote), e um `on conflict`
    -- fixo quebra ("no unique or exclusion constraint matching") conforme qual das duas valeu.
    INSERT INTO public.lotes (
      produto_id, numero_lote, quantidade_inicial, quantidade_atual, quantidade_pedida,
      fornecedor, nf_entrada, status
    )
    SELECT
      v_produto_id,
      v_numero_lote,
      round(v_qtd)::integer,
      round(v_qtd)::integer,
      round(v_qtd)::integer,
      v_emitente,
      v_numero,
      'recebido'::public.status_recebimento
    WHERE NOT EXISTS (
      SELECT 1 FROM public.lotes l
       WHERE l.produto_id = v_produto_id
         AND l.numero_lote = v_numero_lote
         AND (v_tenant IS NULL OR l.tenant_id IS NULL OR l.tenant_id = v_tenant)
    );
  END LOOP;

  RETURN v_nfe_id;
END;
$_$;


--
-- Name: FUNCTION import_nfe(p_payload jsonb); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.import_nfe(p_payload jsonb) IS 'Etapa 207/F028: importacao transacional e idempotente de NF-e (documento + itens + lotes). Reimportar a mesma chave de acesso atualiza o documento e recria os itens.';


--
-- Name: increment_filter_usage(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.increment_filter_usage(filter_id uuid) RETURNS void
    LANGUAGE sql
    SET search_path TO 'public'
    AS $$
  UPDATE public.saved_filters
     SET usage_count = usage_count + 1,
         last_used_at = now()
   WHERE id = filter_id;
$$;


--
-- Name: increment_version(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.increment_version() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.version := OLD.version + 1;
  RETURN NEW;
END;
$$;


--
-- Name: incrementar_metrica_dashboard(text, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.incrementar_metrica_dashboard(p_tipo text, p_valor integer DEFAULT 1) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
    INSERT INTO public.metricas_dashboard (data, tipo, valor)
    VALUES (CURRENT_DATE, p_tipo, p_valor)
    ON CONFLICT (data, tipo)
    DO UPDATE SET valor = public.metricas_dashboard.valor + p_valor, updated_at = now();
END;
$$;


--
-- Name: iniciar_onda_separacao(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.iniciar_onda_separacao(p_onda_id uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_onda RECORD;
    v_total INTEGER := 0;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor inicia onda';
    END IF;

    SELECT id, status, zona_alvo, rota, prioridade INTO v_onda
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;
    IF v_onda.status IN ('concluida', 'cancelada') THEN
        RAISE EXCEPTION 'Onda ja esta %', v_onda.status;
    END IF;

    UPDATE public.tarefas
    SET onda_id = p_onda_id,
        -- rota so e sobrescrita quando a onda define uma; prioridade idem.
        rota = coalesce(nullif(trim(v_onda.rota), ''), rota),
        prioridade = coalesce(v_onda.prioridade, prioridade),
        updated_at = now()
    WHERE onda_id IS NULL
      AND tipo = 'separacao'
      AND status = 'pendente'
      AND (nullif(trim(v_onda.zona_alvo), '') IS NULL
           OR zona = trim(v_onda.zona_alvo))
      AND (nullif(trim(v_onda.rota), '') IS NULL
           OR rota IS NULL
           OR rota = trim(v_onda.rota));

    SELECT count(*)::INTEGER INTO v_total
    FROM public.tarefas
    WHERE onda_id = p_onda_id;

    UPDATE public.ondas_separacao
    SET status = 'em_andamento',
        data_inicio = coalesce(data_inicio, now()),
        total_tarefas = v_total,
        updated_at = now()
    WHERE id = p_onda_id;

    RETURN v_total;
END;
$$;


--
-- Name: iniciar_tarefa_picking(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.iniciar_tarefa_picking(p_tarefa_id uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_tarefa_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Não autenticado';
    END IF;

    UPDATE public.tarefas
    SET operador_id = auth.uid(),
        data_inicio = now(),
        status = 'em_andamento',
        updated_at = now()
    WHERE id = p_tarefa_id
      AND status IN ('pendente', 'atribuida')
      AND (operador_id IS NULL OR operador_id = auth.uid())
    RETURNING id INTO v_tarefa_id;

    IF v_tarefa_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa não pode ser iniciada (status ou operador não permitido)';
    END IF;

    RETURN v_tarefa_id;
END;
$$;


--
-- Name: inspecionar_recebimento(uuid, text, boolean); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.inspecionar_recebimento(p_lote_id uuid, p_observacao text, p_aprovar boolean DEFAULT true) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF NOT (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')) THEN
        RAISE EXCEPTION 'Permissao negada: apenas admin ou supervisor inspeciona recebimento';
    END IF;

    UPDATE public.lotes
    SET status = CASE WHEN coalesce(p_aprovar, TRUE) THEN 'conferido' ELSE 'divergencia' END,
        observacoes_conferencia = trim(coalesce(p_observacao, '')),
        conferido_por = auth.uid(),
        data_conferencia = now(),
        updated_at = now()
    WHERE id = p_lote_id
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Lote nao encontrado';
    END IF;

    RETURN v_id;
END;
$$;


--
-- Name: is_tenant_admin(uuid, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_tenant_admin(_tenant_id uuid, _user_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_members
    WHERE tenant_id = _tenant_id AND user_id = _user_id
      AND papel IN ('owner','admin')
  )
$$;


--
-- Name: is_tenant_member(uuid, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_tenant_member(_tenant_id uuid, _user_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_members
    WHERE tenant_id = _tenant_id AND user_id = _user_id
  )
$$;


--
-- Name: log_audit_event(text, text, text, text, jsonb, jsonb, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.log_audit_event(p_action text, p_entity_type text, p_entity_id text DEFAULT NULL::text, p_entity_label text DEFAULT NULL::text, p_old_values jsonb DEFAULT NULL::jsonb, p_new_values jsonb DEFAULT NULL::jsonb, p_metadata jsonb DEFAULT NULL::jsonb) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id UUID;
  v_email TEXT;
  v_nome TEXT;
  v_log_id UUID;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  SELECT u.email, pr.nome
    INTO v_email, v_nome
    FROM auth.users u
    LEFT JOIN public.profiles pr ON pr.id = u.id
   WHERE u.id = v_user_id;

  INSERT INTO public.audit_log (
    user_id,
    user_email,
    user_nome,
    action,
    entity_type,
    entity_id,
    entity_label,
    old_values,
    new_values,
    metadata
  ) VALUES (
    v_user_id,
    v_email,
    v_nome,
    p_action,
    p_entity_type,
    p_entity_id,
    p_entity_label,
    p_old_values,
    p_new_values,
    p_metadata
  ) RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$$;


--
-- Name: log_posicao_status_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.log_posicao_status_change() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF (OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.posicao_status_log (posicao_id, status_anterior, status_novo, operador_id, tenant_id)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid(), NEW.tenant_id);
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: marcar_lote_inspecao_rejeitada(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.marcar_lote_inspecao_rejeitada() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  if new.resultado = 'rejeitado' and new.lote_id is not null then
    update public.lotes
       set status = 'divergencia'
     where id = new.lote_id
       and status is distinct from 'divergencia';
  end if;
  return null;
end;
$$;


--
-- Name: mfa_backup_codigo_consumir(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.mfa_backup_codigo_consumir(p_hash text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_fator uuid;
  v_hash_id text;
  v_codigos jsonb;
  v_restantes jsonb;
  v_achou boolean := false;
BEGIN
  IF to_regclass('auth.mfa_factors') IS NULL THEN
    RETURN false;
  END IF;

  IF p_hash IS NULL OR length(p_hash) < 32 THEN
    RETURN false;
  END IF;

  SELECT f.id INTO v_fator
    FROM auth.mfa_factors f
   WHERE f.user_id = auth.uid() AND f.factor_type = 'totp' AND f.status = 'verified'
   ORDER BY f.created_at DESC
   LIMIT 1;

  IF v_fator IS NULL THEN
    RETURN false;
  END IF;

  v_hash_id := encode(sha256(convert_to(p_hash, 'UTF8')), 'hex');

  SELECT COALESCE(factor_data -> 'codigos_backup', '[]'::jsonb)
    INTO v_codigos
    FROM auth.mfa_factors WHERE id = v_fator;

  SELECT COALESCE(jsonb_agg(c), '[]'::jsonb), bool_or(c ->> 'hash' = v_hash_id)
    INTO v_restantes, v_achou
    FROM jsonb_array_elements(v_codigos) c
   WHERE (c ->> 'hash') IS DISTINCT FROM v_hash_id;

  IF NOT COALESCE(v_achou, false) THEN
    RETURN false;
  END IF;

  -- O celular se perdeu: o codigo de backup autoriza destravar o acesso.
  -- Sem remover o fator, o usuario ficaria preso no /2fa para sempre (o TOTP
  -- nunca mais chegaria). Os codigos restantes vao junto: gere um lote novo
  -- depois de reativar o autenticador.
  DELETE FROM auth.mfa_factors WHERE id = v_fator AND user_id = auth.uid();

  RETURN true;
END;
$$;


--
-- Name: FUNCTION mfa_backup_codigo_consumir(p_hash text); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.mfa_backup_codigo_consumir(p_hash text) IS 'Consome um codigo de recuperacao de uso unico e remove o fator TOTP perdido quando aceita (F725).';


--
-- Name: mfa_backup_codigos_gravar(text[]); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[]) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_fator uuid;
  v_lista jsonb;
  v_total integer;
BEGIN
  IF to_regclass('auth.mfa_factors') IS NULL THEN
    RAISE EXCEPTION 'schema auth ausente' USING ERRCODE = '42501';
  END IF;

  IF p_hashes IS NULL OR array_length(p_hashes, 1) IS NULL OR array_length(p_hashes, 1) > 50 THEN
    RAISE EXCEPTION 'lote de hashes invalido' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM unnest(p_hashes) h WHERE h IS NULL OR length(h) < 32) THEN
    RAISE EXCEPTION 'hash invalido no lote' USING ERRCODE = '22023';
  END IF;

  SELECT f.id INTO v_fator
    FROM auth.mfa_factors f
   WHERE f.user_id = auth.uid() AND f.factor_type = 'totp' AND f.status = 'verified'
   ORDER BY f.created_at DESC
   LIMIT 1;

  IF v_fator IS NULL THEN
    RAISE EXCEPTION 'usuario sem fator TOTP verificado' USING ERRCODE = '42501';
  END IF;

  -- Um lote novo substitui o anterior: codigo velho deixa de valer.
  SELECT COALESCE(jsonb_agg(jsonb_build_object('hash', encode(sha256(convert_to(h, 'UTF8')), 'hex'))), '[]'::jsonb)
    INTO v_lista
    FROM unnest(p_hashes) h;

  UPDATE auth.mfa_factors
     SET factor_data = jsonb_set(COALESCE(factor_data, '{}'::jsonb), '{codigos_backup}', v_lista, true)
   WHERE id = v_fator AND user_id = auth.uid();

  v_total := jsonb_array_length(v_lista);
  RETURN v_total;
END;
$$;


--
-- Name: FUNCTION mfa_backup_codigos_gravar(p_hashes text[]); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[]) IS 'Substitui o lote de codigos de recuperacao pelos hashes SHA-256 informados (F725).';


--
-- Name: mfa_codigos_backup_contar(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.mfa_codigos_backup_contar() RETURNS integer
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_total integer;
BEGIN
  -- O schema auth nao existe no Postgres descartavel do replay de migrations;
  -- em plpgsql o nome so e resolvido em runtime (LANGUAGE sql resolveria na
  -- criacao e abortava o replay).
  IF to_regclass('auth.mfa_factors') IS NULL THEN
    RETURN 0;
  END IF;

  SELECT COALESCE(
    jsonb_array_length(
      COALESCE((SELECT f.factor_data -> 'codigos_backup' FROM auth.mfa_factors f WHERE f.user_id = auth.uid()), '[]'::jsonb)
    ),
    0
  ) INTO v_total;

  RETURN COALESCE(v_total, 0);
END;
$$;


--
-- Name: FUNCTION mfa_codigos_backup_contar(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.mfa_codigos_backup_contar() IS 'Quantos codigos de recuperacao o usuario logado ainda tem (F725).';


--
-- Name: move_stock(uuid, uuid, uuid, numeric, uuid, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.move_stock(p_lote_id uuid, p_from_posicao_id uuid, p_to_posicao_id uuid, p_quantidade numeric, p_operador_id uuid, p_tipo_evento text, p_descricao text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_produto_id UUID;
    v_jwt_tenant UUID := public.effective_tenant_id();
    v_tenant UUID;
    v_auth_user UUID;
    v_lote_tenant UUID;
    v_from_tenant UUID;
    v_to_tenant UUID;
    v_from_warehouse UUID;
    v_to_warehouse UUID;
BEGIN
    v_auth_user := COALESCE(auth.uid(), p_operador_id);

    IF v_auth_user IS NULL THEN
        RAISE EXCEPTION 'Usuário autenticado obrigatório';
    END IF;

    IF p_operador_id IS DISTINCT FROM v_auth_user
       AND NOT (public.has_role(v_auth_user, 'admin') OR public.has_role(v_auth_user, 'supervisor')) THEN
        RAISE EXCEPTION 'Operador inválido para a sessão atual';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade deve ser maior que zero';
    END IF;

    IF p_from_posicao_id IS NULL AND p_to_posicao_id IS NULL THEN
        RAISE EXCEPTION 'Informe posição de origem ou destino';
    END IF;

    SELECT tenant_id, produto_id INTO v_lote_tenant, v_produto_id
    FROM public.lotes
    WHERE id = p_lote_id
    FOR UPDATE;

    IF v_produto_id IS NULL THEN
        RAISE EXCEPTION 'Lote não encontrado';
    END IF;

    IF p_from_posicao_id IS NOT NULL THEN
        SELECT tenant_id, warehouse_id INTO v_from_tenant, v_from_warehouse
        FROM public.posicoes_estoque WHERE id = p_from_posicao_id;
    END IF;

    IF p_to_posicao_id IS NOT NULL THEN
        SELECT tenant_id, warehouse_id INTO v_to_tenant, v_to_warehouse
        FROM public.posicoes_estoque WHERE id = p_to_posicao_id;
    END IF;

    -- Tenant efetivo: claim do JWT quando existe; senao o contexto real dos objetos.
    v_tenant := COALESCE(v_jwt_tenant, v_lote_tenant, v_from_tenant, v_to_tenant);

    IF v_tenant IS NULL THEN
        RAISE EXCEPTION 'Não foi possível determinar o tenant da movimentação';
    END IF;

    -- Guarda de tenant e de filial. IS DISTINCT FROM, nunca <>: compara com NULL sem virar NULL.
    IF v_lote_tenant IS NOT NULL AND v_lote_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Lote de outro tenant';
    END IF;

    IF v_from_tenant IS NOT NULL AND v_from_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Posição de origem de outro tenant';
    END IF;

    IF v_to_tenant IS NOT NULL AND v_to_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Posição de destino de outro tenant';
    END IF;

    IF p_from_posicao_id IS NOT NULL AND p_to_posicao_id IS NOT NULL
       AND v_from_warehouse IS NOT NULL AND v_to_warehouse IS NOT NULL
       AND v_from_warehouse IS DISTINCT FROM v_to_warehouse THEN
        RAISE EXCEPTION 'Origem e destino em filiais diferentes';
    END IF;

    -- Sem claim de tenant (chamada service_role de edge) a autorizacao nao pode vir do RLS.
    IF v_jwt_tenant IS NULL
       AND NOT (public.is_tenant_member(v_tenant, v_auth_user) OR public.has_role(v_auth_user, 'admin')) THEN
        RAISE EXCEPTION 'Operador não pertence ao tenant da movimentação';
    END IF;

    IF p_from_posicao_id IS NOT NULL THEN
        UPDATE public.estoque_posicao
        SET quantidade = quantidade - p_quantidade,
            updated_at = now()
        WHERE lote_id = p_lote_id
          AND posicao_id = p_from_posicao_id
          AND tenant_id = v_tenant
          AND quantidade >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente na posição de origem';
        END IF;

        DELETE FROM public.estoque_posicao
        WHERE lote_id = p_lote_id AND posicao_id = p_from_posicao_id
          AND tenant_id = v_tenant AND quantidade <= 0;

        IF NOT EXISTS (
            SELECT 1 FROM public.estoque_posicao
            WHERE posicao_id = p_from_posicao_id AND tenant_id = v_tenant
        ) THEN
            UPDATE public.posicoes_estoque SET status = 'livre', updated_at = now() WHERE id = p_from_posicao_id;
        END IF;
    END IF;

    IF p_to_posicao_id IS NOT NULL THEN
        INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada, tenant_id)
        VALUES (p_to_posicao_id, v_produto_id, p_lote_id, p_quantidade, now(), v_tenant)
        ON CONFLICT (posicao_id, produto_id, lote_id)
        DO UPDATE SET quantidade = estoque_posicao.quantidade + p_quantidade,
                      updated_at = now();

        UPDATE public.posicoes_estoque SET status = 'ocupado', updated_at = now() WHERE id = p_to_posicao_id;
    END IF;

    IF p_tipo_evento IN ('saida_transporte', 'separacao') THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual - p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id AND quantidade_atual >= p_quantidade;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Saldo insuficiente no lote';
        END IF;
    ELSIF p_tipo_evento IN ('recebimento_nf') THEN
        UPDATE public.lotes
        SET quantidade_atual = quantidade_atual + p_quantidade,
            updated_at = now()
        WHERE id = p_lote_id;
    END IF;

    INSERT INTO public.rastreamento_historico (
        tipo_evento,
        produto_id,
        lote_id,
        quantidade,
        localizacao,
        descricao,
        operador_id,
        created_at,
        tenant_id
    ) VALUES (
        p_tipo_evento::public.tipo_evento_rastreamento,
        v_produto_id,
        p_lote_id,
        p_quantidade,
        (SELECT codigo FROM public.posicoes_estoque WHERE id = COALESCE(p_to_posicao_id, p_from_posicao_id)),
        p_descricao,
        p_operador_id,
        now(),
        v_tenant
    );
END;
$$;


--
-- Name: mover_status_devolucao(uuid, public.status_registro_td, text, uuid, uuid, integer, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text DEFAULT NULL::text, p_posicao_retorno_id uuid DEFAULT NULL::uuid, p_substituir_produto_id uuid DEFAULT NULL::uuid, p_substituir_quantidade integer DEFAULT NULL::integer, p_posicao_substituto_id uuid DEFAULT NULL::uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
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


--
-- Name: FUNCTION mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text, p_posicao_retorno_id uuid, p_substituir_produto_id uuid, p_substituir_quantidade integer, p_posicao_substituto_id uuid); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text, p_posicao_retorno_id uuid, p_substituir_produto_id uuid, p_substituir_quantidade integer, p_posicao_substituto_id uuid) IS 'F029/F030/F031: muda o status da troca/devolucao e, ao receber, bate a peca no estoque uma unica vez.';


--
-- Name: posicao_retorno_devolucao(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.posicao_retorno_devolucao(p_posicao uuid) RETURNS uuid
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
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


--
-- Name: pular_item_picking(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.pular_item_picking(p_tarefa_id uuid, p_motivo text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    IF p_motivo IS NULL OR length(trim(p_motivo)) < 3 THEN
        RAISE EXCEPTION 'Motivo obrigatorio (minimo 3 caracteres)';
    END IF;

    UPDATE public.tarefas
    SET status = 'bloqueada',
        observacoes = coalesce(observacoes || E'\n', '') || 'Pulado: ' || trim(p_motivo),
        updated_at = now()
    WHERE id = p_tarefa_id
      AND status IN ('pendente', 'atribuida', 'em_andamento')
      AND (operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor'))
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'Tarefa nao encontrada ou nao pode ser pulada por este operador';
    END IF;

    RETURN v_id;
END;
$$;


--
-- Name: record_failed_login(text, inet); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.record_failed_login(p_email text, p_ip_address inet DEFAULT NULL::inet) RETURNS TABLE(is_locked boolean, locked_until timestamp with time zone, attempts_count integer, seconds_remaining integer)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_record login_attempts%ROWTYPE;
  v_lockout_duration INTERVAL;
  v_locked_until TIMESTAMP WITH TIME ZONE;
BEGIN
  INSERT INTO public.login_attempts (email, ip_address, attempts, last_attempt_at)
  VALUES (p_email, p_ip_address, 1, now())
  ON CONFLICT (email) DO UPDATE SET
    attempts = CASE
      WHEN login_attempts.last_attempt_at < now() - INTERVAL '30 minutes' THEN 1
      ELSE login_attempts.attempts + 1
    END,
    ip_address = COALESCE(EXCLUDED.ip_address, login_attempts.ip_address),
    last_attempt_at = now(),
    updated_at = now()
  RETURNING * INTO v_record;

  -- lockout progressivo (inline; substitui private_utils.calculate_lockout_duration)
  v_lockout_duration := CASE
    WHEN v_record.attempts < 3  THEN INTERVAL '0 seconds'
    WHEN v_record.attempts < 5  THEN INTERVAL '5 minutes'
    WHEN v_record.attempts < 10 THEN INTERVAL '30 minutes'
    ELSE INTERVAL '2 hours'
  END;

  IF v_lockout_duration > INTERVAL '0 seconds' THEN
    v_locked_until := now() + v_lockout_duration;
    UPDATE public.login_attempts SET locked_until = v_locked_until WHERE id = v_record.id;
  ELSE
    v_locked_until := NULL;
  END IF;

  RETURN QUERY SELECT
    v_locked_until IS NOT NULL AND v_locked_until > now(),
    v_locked_until,
    v_record.attempts,
    CASE
      WHEN v_locked_until IS NOT NULL AND v_locked_until > now()
      THEN EXTRACT(EPOCH FROM (v_locked_until - now()))::INTEGER
      ELSE 0
    END;
END;
$$;


--
-- Name: refresh_dashboard_materialized_views(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.refresh_dashboard_materialized_views() RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_started_at timestamptz := clock_timestamp();
  v_durations  jsonb := '{}'::jsonb;
  v_t0         timestamptz;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito a administradores';
  END IF;

  v_t0 := clock_timestamp();
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_audit_daily;
  v_durations := v_durations || jsonb_build_object(
    'mv_audit_daily_ms',
    EXTRACT(EPOCH FROM (clock_timestamp() - v_t0)) * 1000
  );

  v_t0 := clock_timestamp();
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_alertas_severidade;
  v_durations := v_durations || jsonb_build_object(
    'mv_alertas_severidade_ms',
    EXTRACT(EPOCH FROM (clock_timestamp() - v_t0)) * 1000
  );

  v_t0 := clock_timestamp();
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_notificacoes_tipo;
  v_durations := v_durations || jsonb_build_object(
    'mv_notificacoes_tipo_ms',
    EXTRACT(EPOCH FROM (clock_timestamp() - v_t0)) * 1000
  );

  RETURN jsonb_build_object(
    'refreshed_at', v_started_at,
    'total_ms', EXTRACT(EPOCH FROM (clock_timestamp() - v_started_at)) * 1000,
    'per_view', v_durations
  );
END;
$$;


--
-- Name: streaks_usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.streaks_usuarios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    streak_atual integer DEFAULT 0 NOT NULL,
    streak_recorde integer DEFAULT 0 NOT NULL,
    ultimo_checkin date,
    xp_bonus_coletado integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: registrar_checkin_diario(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.registrar_checkin_diario(p_user_id uuid) RETURNS public.streaks_usuarios
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_streak public.streaks_usuarios;
  v_hoje date := CURRENT_DATE;
  v_ontem date := CURRENT_DATE - 1;
  v_novo_streak integer;
  v_xp_bonus integer;
  v_auth_user uuid := auth.uid();
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  IF v_auth_user <> p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  INSERT INTO public.streaks_usuarios (user_id, ultimo_checkin, streak_atual)
  VALUES (p_user_id, v_hoje, 1)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_streak FROM public.streaks_usuarios WHERE user_id = p_user_id FOR UPDATE;

  IF v_streak.ultimo_checkin = v_hoje THEN
    RETURN v_streak;
  END IF;

  IF v_streak.ultimo_checkin = v_ontem THEN
    v_novo_streak := v_streak.streak_atual + 1;
  ELSE
    v_novo_streak := 1;
  END IF;

  v_xp_bonus := CASE
    WHEN v_novo_streak >= 30 THEN 100
    WHEN v_novo_streak >= 14 THEN 50
    WHEN v_novo_streak >= 7 THEN 25
    WHEN v_novo_streak >= 3 THEN 10
    ELSE 5
  END;

  UPDATE public.streaks_usuarios
  SET streak_atual = v_novo_streak,
      streak_recorde = GREATEST(streak_recorde, v_novo_streak),
      ultimo_checkin = v_hoje,
      updated_at = now()
  WHERE user_id = p_user_id
  RETURNING * INTO v_streak;

  INSERT INTO public.streaks_historico (user_id, data, xp_ganho)
  VALUES (p_user_id, v_hoje, v_xp_bonus)
  ON CONFLICT (user_id, data) DO NOTHING;

  PERFORM public.adicionar_xp(p_user_id, v_xp_bonus, 'streak', 'Bônus de streak dia ' || v_novo_streak);

  RETURN v_streak;
END;
$$;


--
-- Name: registrar_devolucao(public.tipo_registro_td, text, text, integer, public.motivo_td, text, text, text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.registrar_devolucao(p_tipo public.tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer, p_motivo public.motivo_td, p_descricao text DEFAULT NULL::text, p_sku text DEFAULT NULL::text, p_cliente text DEFAULT NULL::text, p_fornecedor text DEFAULT NULL::text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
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
$$;


--
-- Name: registrar_movimentacao_produto(uuid, integer, text, text, uuid, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid DEFAULT NULL::uuid, p_posicao_origem uuid DEFAULT NULL::uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id uuid;
  v_hist_id uuid;
  v_saldo integer;
  v_alvo uuid;
  v_evento text;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF p_produto_id IS NULL THEN
    RAISE EXCEPTION 'produto_id é obrigatório' USING ERRCODE = 'null_value_not_allowed';
  END IF;

  IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
    RAISE EXCEPTION 'Quantidade deve ser maior que zero (recebido: %)', p_quantidade
      USING ERRCODE = 'check_violation';
  END IF;

  -- Mapa p_tipo -> rotulo valido de tipo_evento_rastreamento (ver nota no topo).
  -- `transferencia` vira `armazenamento`, o mesmo que a RPC move_stock ja usava.
  v_evento := CASE p_tipo
    WHEN 'recebimento_nf' THEN 'recebimento_nf'
    WHEN 'recebimento_entrada' THEN 'recebimento_nf'
    WHEN 'armazenamento' THEN 'armazenamento'
    WHEN 'armazenamento_pallet' THEN 'armazenamento'
    WHEN 'transferencia' THEN 'armazenamento'
    WHEN 'retorno_da_gravacao' THEN 'armazenamento'
    WHEN 'retorno_do_manuseio' THEN 'armazenamento'
    WHEN 'setor_conserto_saida' THEN 'armazenamento'
    WHEN 'devolucao' THEN 'devolucao'
    WHEN 'saida_para_gravacao' THEN 'saida_transporte'
    WHEN 'saida_para_manuseio' THEN 'saida_transporte'
    WHEN 'setor_conserto_entrada' THEN 'saida_transporte'
    WHEN 'saida_transporte' THEN 'saida_transporte'
    WHEN 'expedicao_saida_liberado' THEN 'saida_transporte'
    WHEN 'devolucao_fornecedor' THEN 'saida_transporte'
    WHEN 'expedicao_saida_conferencia' THEN 'conferencia_expedicao'
    WHEN 'separacao' THEN 'separacao'
    WHEN 'carregamento' THEN 'carregamento'
    WHEN 'entrega' THEN 'entrega'
    WHEN 'perda_confirmada' THEN 'perda_confirmada'
    WHEN 'conferencia' THEN 'conferencia'
    WHEN 'triagem_inicio' THEN 'triagem_inicio'
    WHEN 'triagem_fim' THEN 'triagem_fim'
    WHEN 'triagem_conferencia' THEN 'triagem_fim'
    WHEN 'reserva' THEN 'reserva'
    WHEN 'ajuste_estoque' THEN 'ajuste_estoque'
    ELSE NULL
  END;

  IF v_evento IS NULL THEN
    RAISE EXCEPTION 'Tipo de movimentação % não tem evento de rastreamento equivalente', p_tipo
      USING ERRCODE = 'check_violation';
  END IF;

  IF p_tipo = 'transferencia' THEN
    IF p_posicao_origem IS NULL OR p_posicao_destino IS NULL THEN
      RAISE EXCEPTION 'Transferência exige posição de origem e de destino'
        USING ERRCODE = 'null_value_not_allowed';
    END IF;

    SELECT quantidade INTO v_saldo
      FROM public.estoque_posicao
     WHERE produto_id = p_produto_id AND posicao_id = p_posicao_origem AND lote_id IS NULL
       FOR UPDATE;

    IF v_saldo IS NULL OR v_saldo < p_quantidade THEN
      RAISE EXCEPTION 'Saldo insuficiente na origem: tem %, pediu %',
        COALESCE(v_saldo, 0), p_quantidade USING ERRCODE = 'check_violation';
    END IF;

    UPDATE public.estoque_posicao
       SET quantidade = quantidade - p_quantidade, updated_at = now()
     WHERE produto_id = p_produto_id AND posicao_id = p_posicao_origem AND lote_id IS NULL;

    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (p_produto_id, p_posicao_destino, NULL, p_quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = public.estoque_posicao.quantidade + EXCLUDED.quantidade,
                  updated_at = now();

    v_alvo := p_posicao_destino;

  ELSIF p_tipo IN ('recebimento_nf', 'recebimento_entrada', 'armazenamento',
                   'armazenamento_pallet', 'retorno_da_gravacao', 'retorno_do_manuseio',
                   'devolucao', 'setor_conserto_saida') THEN
    IF p_posicao_destino IS NULL THEN
      RAISE EXCEPTION 'Entrada (%) exige posição de destino', p_tipo
        USING ERRCODE = 'null_value_not_allowed';
    END IF;

    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (p_produto_id, p_posicao_destino, NULL, p_quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = public.estoque_posicao.quantidade + EXCLUDED.quantidade,
                  updated_at = now();

    v_alvo := p_posicao_destino;

  ELSIF p_tipo IN ('saida_para_gravacao', 'saida_para_manuseio', 'saida_transporte',
                   'separacao', 'carregamento', 'entrega', 'expedicao_saida_conferencia',
                   'expedicao_saida_liberado', 'devolucao_fornecedor', 'perda_confirmada',
                   'setor_conserto_entrada') THEN
    v_alvo := COALESCE(p_posicao_origem, p_posicao_destino);
    IF v_alvo IS NULL THEN
      RAISE EXCEPTION 'Saída (%) exige a posição de onde o material sai', p_tipo
        USING ERRCODE = 'null_value_not_allowed';
    END IF;

    SELECT quantidade INTO v_saldo
      FROM public.estoque_posicao
     WHERE produto_id = p_produto_id AND posicao_id = v_alvo AND lote_id IS NULL
       FOR UPDATE;

    IF v_saldo IS NULL OR v_saldo < p_quantidade THEN
      RAISE EXCEPTION 'Saldo insuficiente na posição: tem %, pediu %',
        COALESCE(v_saldo, 0), p_quantidade USING ERRCODE = 'check_violation';
    END IF;

    UPDATE public.estoque_posicao
       SET quantidade = quantidade - p_quantidade, updated_at = now()
     WHERE produto_id = p_produto_id AND posicao_id = v_alvo AND lote_id IS NULL;

  ELSIF p_tipo = 'ajuste_estoque' THEN
    IF p_posicao_destino IS NULL THEN
      RAISE EXCEPTION 'Ajuste exige a posição a corrigir' USING ERRCODE = 'null_value_not_allowed';
    END IF;

    INSERT INTO public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade)
    VALUES (p_produto_id, p_posicao_destino, NULL, p_quantidade)
    ON CONFLICT (posicao_id, produto_id, lote_id)
    DO UPDATE SET quantidade = EXCLUDED.quantidade, updated_at = now();

    v_alvo := p_posicao_destino;

  ELSIF p_tipo IN ('conferencia', 'triagem_inicio', 'triagem_fim', 'triagem_conferencia',
                   'reserva') THEN
    v_alvo := COALESCE(p_posicao_destino, p_posicao_origem);

  ELSE
    RAISE EXCEPTION 'Tipo de movimentação % não tem efeito definido sobre o saldo', p_tipo
      USING ERRCODE = 'check_violation';
  END IF;

  INSERT INTO public.rastreamento_historico (
    produto_id, posicao_id, tipo_evento, descricao, quantidade, operador_id, detalhes
  ) VALUES (
    p_produto_id,
    v_alvo,
    v_evento::tipo_evento_rastreamento,
    p_descricao,
    p_quantidade,
    v_user_id,
    jsonb_build_object('posicao_origem', p_posicao_origem, 'posicao_destino', p_posicao_destino)
  ) RETURNING id INTO v_hist_id;

  RETURN v_hist_id;
END;
$$;


--
-- Name: FUNCTION registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid, p_posicao_origem uuid); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid, p_posicao_origem uuid) IS 'F707: movimentacao de produto sem lote — soma, subtrai ou define o saldo da posicao conforme o tipo de evento, numa transacao, e grava rastreamento_historico.';


--
-- Name: registrar_versao_entidade(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.registrar_versao_entidade() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog', 'public'
    AS $$
declare
  v_numero    integer;
  v_diff      jsonb;
  v_tentativa integer := 0;
  v_autor     uuid := auth.uid();
  v_tenant    uuid;
  v_tipo      text;
begin
  -- Replicacao do catalogo (service_role) e migrations rodam sem auth.uid(): nao versionam.
  if v_autor is null then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    select jsonb_object_agg(o.key, jsonb_build_object('old', o.value, 'new', n.value))
      into v_diff
      from jsonb_each(to_jsonb(old)) o
      join jsonb_each(to_jsonb(new)) n on n.key = o.key
     where o.value is distinct from n.value
       and o.key not in ('updated_at', 'created_at');

    -- UPDATE que nao mudou nada nao gera versao (evita ruido de save sem edicao).
    if v_diff is null then
      return new;
    end if;
  end if;

  v_tenant := coalesce(
    nullif(to_jsonb(new) ->> 'tenant_id', '')::uuid,
    public.effective_tenant_id(),
    public.default_tenant_id()
  );

  if v_tenant is null then
    return new;
  end if;

  if coalesce(current_setting('app.versao_restaurada', true), '') = 'true' then
    v_tipo := 'restore';
  elsif tg_op = 'INSERT' then
    v_tipo := 'create';
  else
    v_tipo := 'update';
  end if;

  -- unique (entity_type, entity_id, version_number) pode colidir com outra sessao editando
  -- o mesmo registro; recalcula e tenta de novo.
  loop
    v_tentativa := v_tentativa + 1;

    select coalesce(max(version_number), 0) + 1
      into v_numero
      from public.entity_versions
     where entity_type = tg_table_name
       and entity_id = new.id;

    begin
      insert into public.entity_versions (
        tenant_id, entity_type, entity_id, version_number,
        data, diff, changed_by, change_type, change_summary
      ) values (
        v_tenant, tg_table_name, new.id, v_numero,
        to_jsonb(new), v_diff, v_autor, v_tipo,
        case v_tipo
          when 'create'  then 'Registro criado'
          when 'restore' then 'Versao restaurada'
          else 'Registro atualizado'
        end
      );
      exit;
    exception when unique_violation then
      if v_tentativa >= 5 then
        raise;
      end if;
    end;
  end loop;

  return new;
end
$$;


--
-- Name: FUNCTION registrar_versao_entidade(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.registrar_versao_entidade() IS 'Trigger AFTER INSERT/UPDATE que grava em public.entity_versions quando ha sessao humana (auth.uid() nao nulo).';


--
-- Name: repescar_triagem(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.repescar_triagem(p_triagem_id uuid) RETURNS uuid
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
DECLARE
  v_origem public.eventos_triagem%ROWTYPE;
  v_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sem sessao' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_origem FROM public.eventos_triagem WHERE id = p_triagem_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'triagem % nao encontrada', p_triagem_id USING ERRCODE = 'P0002';
  END IF;
  IF v_origem.data_fim IS NULL THEN
    RAISE EXCEPTION 'conclua a triagem antes de repescar' USING ERRCODE = '22023';
  END IF;
  IF coalesce(v_origem.quantidade_reprovada, 0) = 0 THEN
    RAISE EXCEPTION 'nao ha pecas reprovadas para repescar' USING ERRCODE = '22023';
  END IF;
  IF v_origem.repescagem >= 4 THEN
    RAISE EXCEPTION 'limite de 4 repescagens atingido' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.eventos_triagem
    (lote_id, produto_id, operador_id, fila, quantidade_recebida, repescagem, triagem_origem_id, tenant_id)
  VALUES
    (v_origem.lote_id, v_origem.produto_id, auth.uid(), v_origem.fila, v_origem.quantidade_reprovada,
     v_origem.repescagem + 1, v_origem.id, v_origem.tenant_id)
  RETURNING id INTO v_id;

  RETURN v_id;
END
$$;


--
-- Name: FUNCTION repescar_triagem(p_triagem_id uuid); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.repescar_triagem(p_triagem_id uuid) IS 'RB-100: abre a repescagem das pecas reprovadas (no maximo 4 por cadeia).';


--
-- Name: reset_login_attempts(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.reset_login_attempts(p_email text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  DELETE FROM public.login_attempts WHERE email = p_email;
END;
$$;


--
-- Name: resetar_operacoes_wms(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.resetar_operacoes_wms() RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_tenant uuid;
  v_total integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Nao autenticado';
  END IF;

  IF NOT public.has_role(v_uid, 'admin') THEN
    RAISE EXCEPTION 'Apenas administradores podem resetar as operacoes';
  END IF;

  SELECT tenant_id INTO v_tenant FROM public.profiles WHERE id = v_uid;
  IF v_tenant IS NULL THEN
    RAISE EXCEPTION 'Usuario sem tenant definido';
  END IF;

  UPDATE public.tarefas
     SET status = 'cancelada',
         updated_at = now()
   WHERE tenant_id = v_tenant
     AND status IN ('pendente', 'atribuida', 'em_andamento', 'bloqueada', 'atrasada');
  GET DIAGNOSTICS v_total = ROW_COUNT;

  UPDATE public.ondas_separacao
     SET status = 'cancelada',
         updated_at = now()
   WHERE tenant_id = v_tenant
     AND status IN ('pendente', 'em_andamento');

  RETURN v_total;
END;
$$;


--
-- Name: FUNCTION resetar_operacoes_wms(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.resetar_operacoes_wms() IS 'Cancela tarefas e ondas em voo do tenant do admin logado (V016/V039).';


--
-- Name: restore_entity_version(text, uuid, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog', 'public'
    AS $_$
declare
  v_dados    jsonb;
  v_colunas  text;
  v_afetadas integer;
  v_allow    text[] := array['produtos'];
begin
  if auth.uid() is null then
    raise exception 'sessao obrigatoria' using errcode = '42501';
  end if;

  if not (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    or public.has_role(auth.uid(), 'supervisor'::public.app_role)
  ) then
    raise exception 'restaurar versao exige admin ou supervisor' using errcode = '42501';
  end if;

  if not (p_entity_type = any (v_allow)) then
    raise exception 'restauracao nao habilitada para %', p_entity_type using errcode = '22023';
  end if;

  select data
    into v_dados
    from public.entity_versions
   where entity_type = p_entity_type
     and entity_id = p_entity_id
     and version_number = p_version_number
     and tenant_id = public.effective_tenant_id();

  if v_dados is null then
    raise exception 'versao nao encontrada' using errcode = 'P0002';
  end if;

  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position)
    into v_colunas
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.table_name = p_entity_type
     and c.column_name not in ('id', 'tenant_id', 'created_at')
     and v_dados ? c.column_name;

  if v_colunas is null then
    raise exception 'versao sem colunas restauraveis' using errcode = '22023';
  end if;

  -- Marca a transacao para o trigger classificar a versao gerada como 'restore'.
  perform set_config('app.versao_restaurada', 'true', true);

  execute format(
    'update public.%I t set (%s) = (select %s from jsonb_populate_record(null::public.%I, $1)) '
    'where t.id = $2 and t.tenant_id = public.effective_tenant_id()',
    p_entity_type, v_colunas, v_colunas, p_entity_type
  ) using v_dados, p_entity_id;

  get diagnostics v_afetadas = row_count;

  perform set_config('app.versao_restaurada', 'false', true);

  if v_afetadas = 0 then
    raise exception 'registro inexistente ou fora do seu tenant' using errcode = 'P0002';
  end if;

  return v_dados;
end
$_$;


--
-- Name: FUNCTION restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer) IS 'Restaura o snapshot de uma versao em public.produtos e registra a nova versao como change_type=restore.';


--
-- Name: revogar_sessoes_usuario(uuid, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid DEFAULT NULL::uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_ator uuid := auth.uid();
  v_tenant uuid;
  v_qtd integer;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  v_tenant := public.effective_tenant_id();
  IF v_tenant IS NULL THEN
    RAISE EXCEPTION 'sem tenant' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = v_ator AND ur.tenant_id = v_tenant AND ur.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'permissao insuficiente' USING ERRCODE = '42501';
  END IF;

  IF p_user_id IS DISTINCT FROM v_ator AND NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p_user_id AND ur.tenant_id = v_tenant
  ) AND NOT EXISTS (
    SELECT 1 FROM public.tenant_members tm
    WHERE tm.user_id = p_user_id AND tm.tenant_id = v_tenant
  ) THEN
    RAISE EXCEPTION 'usuario fora do tenant' USING ERRCODE = '42501';
  END IF;

  -- auth.refresh_tokens.session_id tem ON DELETE CASCADE em auth.sessions: apagar a sessão já
  -- invalida os refresh tokens dela. Nenhuma escrita extra é necessária.
  IF p_sessao_id IS NULL THEN
    DELETE FROM auth.sessions s WHERE s.user_id = p_user_id;
  ELSE
    DELETE FROM auth.sessions s WHERE s.user_id = p_user_id AND s.id = p_sessao_id;
  END IF;

  GET DIAGNOSTICS v_qtd = ROW_COUNT;
  RETURN v_qtd;
END
$$;


--
-- Name: FUNCTION revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid) IS 'Encerra uma sessao (p_sessao_id) ou todas (NULL) de um usuario do tenant do chamador. So admin. Devolve quantas sessoes foram apagadas.';


--
-- Name: sessoes_do_usuario(uuid, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sessoes_do_usuario(p_user_id uuid, p_limite integer DEFAULT 50) RETURNS TABLE(id uuid, criada_em timestamp with time zone, atualizada_em timestamp with time zone, expira_em timestamp with time zone, aal text, ip inet, user_agent text, propria boolean)
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
  v_ator uuid := auth.uid();
  v_tenant uuid;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  v_tenant := public.effective_tenant_id();
  IF v_tenant IS NULL THEN
    RAISE EXCEPTION 'sem tenant' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = v_ator AND ur.tenant_id = v_tenant AND ur.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'permissao insuficiente' USING ERRCODE = '42501';
  END IF;

  -- Alvo do tenant: o papel em `user_roles` OU o vinculo em `tenant_members`. Um membro comum
  -- so tem o vinculo (o trigger `sync_member_role_to_user_roles` cria `user_roles` apenas para
  -- owner/admin), entao filtrar so por `user_roles` recusaria revogar a sessao de um membro.
  IF p_user_id IS DISTINCT FROM v_ator AND NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p_user_id AND ur.tenant_id = v_tenant
  ) AND NOT EXISTS (
    SELECT 1 FROM public.tenant_members tm
    WHERE tm.user_id = p_user_id AND tm.tenant_id = v_tenant
  ) THEN
    RAISE EXCEPTION 'usuario fora do tenant' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
    SELECT s.id,
           s.created_at,
           s.updated_at,
           s.not_after,
           s.aal::text,
           s.ip,
           s.user_agent,
           -- O JWT traz `session_id`; a tela usa isso para marcar "esta sessao" e nao deixar o
           -- admin encerrar a propria sessao por engano.
           (s.id::text = coalesce(auth.jwt() ->> 'session_id', ''))
      FROM auth.sessions s
     WHERE s.user_id = p_user_id
     ORDER BY s.updated_at DESC NULLS LAST, s.created_at DESC
     LIMIT greatest(1, least(coalesce(p_limite, 50), 500));
END
$$;


--
-- Name: FUNCTION sessoes_do_usuario(p_user_id uuid, p_limite integer); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.sessoes_do_usuario(p_user_id uuid, p_limite integer) IS 'Sessoes de auth.sessions de um usuario do tenant do chamador. So admin. Devolve no maximo 500.';


--
-- Name: set_system_settings_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_system_settings_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;


--
-- Name: sincronizar_onda_separacao(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sincronizar_onda_separacao(p_onda_id uuid) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    v_total INTEGER := 0;
    v_concluidas INTEGER := 0;
    v_status public.status_onda;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;

    SELECT status INTO v_status
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Onda nao encontrada';
    END IF;

    IF v_status = 'cancelada' THEN
        RETURN v_status::TEXT;
    END IF;

    SELECT count(*)::INTEGER,
           count(*) FILTER (WHERE status IN ('concluida', 'cancelada'))::INTEGER
    INTO v_total, v_concluidas
    FROM public.tarefas
    WHERE onda_id = p_onda_id;

    IF v_total = 0 THEN
        UPDATE public.ondas_separacao
        SET tarefas_concluidas = 0,
            updated_at = now()
        WHERE id = p_onda_id;
        RETURN v_status::TEXT;
    END IF;

    IF v_concluidas >= v_total THEN
        v_status := 'concluida';
        UPDATE public.ondas_separacao
        SET status = 'concluida',
            data_conclusao = coalesce(data_conclusao, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    ELSE
        v_status := 'em_andamento';
        UPDATE public.ondas_separacao
        SET status = 'em_andamento',
            data_inicio = coalesce(data_inicio, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    END IF;

    RETURN v_status::TEXT;
END;
$$;


--
-- Name: sync_member_role_to_user_roles(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sync_member_role_to_user_roles() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.papel IN ('owner', 'admin') THEN
    INSERT INTO public.user_roles (user_id, role, tenant_id)
    VALUES (NEW.user_id, 'admin'::public.app_role, NEW.tenant_id)
    ON CONFLICT DO NOTHING;
  ELSIF TG_OP = 'UPDATE' AND OLD.papel IN ('owner', 'admin') THEN
    DELETE FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'admin' AND tenant_id = NEW.tenant_id;
  END IF;
  RETURN NEW;
END
$$;


--
-- Name: sync_posicao_status_por_saldo(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sync_posicao_status_por_saldo() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  v_pos uuid;
  v_novo public.status_posicao;
begin
  for v_pos in
    select distinct x
      from unnest(array[
        case when tg_op <> 'INSERT' then old.posicao_id end,
        case when tg_op <> 'DELETE' then new.posicao_id end
      ]) as x
     where x is not null
  loop
    v_novo := case
      when exists (
        select 1 from public.estoque_posicao e
         where e.posicao_id = v_pos and e.quantidade > 0
      ) then 'ocupado'::public.status_posicao
      else 'livre'::public.status_posicao
    end;

    update public.posicoes_estoque p
       set status = v_novo
     where p.id = v_pos
       and p.status in ('livre', 'ocupado')
       and p.status is distinct from v_novo;
  end loop;
  return null;
end;
$$;


--
-- Name: tg_estoque_posicao_fill_tenant(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tg_estoque_posicao_fill_tenant() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.posicoes_estoque WHERE id = NEW.posicao_id;
  END IF;
  IF NEW.tenant_id IS NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.produtos WHERE id = NEW.produto_id;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: tg_rastreamento_fill_tenant(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tg_rastreamento_fill_tenant() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.tenant_id IS NULL AND NEW.produto_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.produtos WHERE id = NEW.produto_id;
  END IF;
  IF NEW.tenant_id IS NULL AND NEW.lote_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.lotes WHERE id = NEW.lote_id;
  END IF;
  IF NEW.tenant_id IS NULL AND NEW.posicao_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.posicoes_estoque WHERE id = NEW.posicao_id;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: tg_user_roles_auditoria(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tg_user_roles_auditoria() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_ator UUID := auth.uid();
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_log (user_id, action, entity_type, entity_id, new_values)
    VALUES (
      v_ator,
      'role_grant',
      'user_roles',
      NEW.user_id::text,
      jsonb_build_object('role', NEW.role, 'alvo', NEW.user_id)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_log (user_id, action, entity_type, entity_id, old_values)
    VALUES (
      v_ator,
      'role_revoke',
      'user_roles',
      OLD.user_id::text,
      jsonb_build_object('role', OLD.role, 'alvo', OLD.user_id)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;


--
-- Name: tg_user_roles_exige_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tg_user_roles_exige_admin() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
DECLARE
  v_tenant UUID := OLD.tenant_id;
  v_restam INTEGER;
BEGIN
  IF OLD.role <> 'admin' THEN
    RETURN NULL;
  END IF;

  SELECT count(*) INTO v_restam
  FROM public.user_roles
  WHERE role = 'admin'
    AND (tenant_id IS NULL OR tenant_id = v_tenant);

  IF v_restam = 0 THEN
    RAISE EXCEPTION
      'Operacao recusada: este e o ultimo administrador do tenant. Promova outro usuario a admin antes de remover ou rebaixar este.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NULL;
END;
$$;


--
-- Name: tocar_feature_flag(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tocar_feature_flag() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end;
$$;


--
-- Name: touch_pagamentos_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.touch_pagamentos_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;


--
-- Name: transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid DEFAULT NULL::uuid, p_user_id uuid DEFAULT NULL::uuid) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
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
$$;


--
-- Name: triagem_evento_ok(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.triagem_evento_ok(p_triagem_id uuid) RETURNS jsonb
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  SELECT jsonb_build_object(
    'tipo', 'triagem.ok',
    'origem', 'estoki',
    'chave_unica', 'triagem:' || t.id::text || ':ok',
    'ids', jsonb_strip_nulls(jsonb_build_object(
      'estoki_triagem_id', t.id,
      'estoki_lote_id', t.lote_id,
      'estoki_produto_id', t.produto_id,
      'pedido_compra', l.pedido_compra,
      'nf_entrada', l.nf_entrada
    )),
    'dados', jsonb_build_object(
      'resultado', t.resultado,
      'liberacao', CASE
        WHEN coalesce(t.quantidade_reprovada, 0) = 0
             AND t.quantidade_liberada = coalesce(t.quantidade_aprovada, 0)
             AND (t.quantidade_recebida IS NULL OR t.quantidade_liberada >= t.quantidade_recebida)
          THEN 'total' ELSE 'parcial' END,
      'quantidade_recebida', t.quantidade_recebida,
      'quantidade_aprovada', t.quantidade_aprovada,
      'quantidade_reprovada', t.quantidade_reprovada,
      'quantidade_liberada', t.quantidade_liberada,
      'repescagem', t.repescagem,
      'triagem_origem_id', t.triagem_origem_id,
      'fornecedor', l.fornecedor,
      'concluida_em', t.data_fim
    )
  )
  FROM public.eventos_triagem t
  LEFT JOIN public.lotes l ON l.id = t.lote_id
  WHERE t.id = p_triagem_id
    AND t.data_fim IS NOT NULL
    AND coalesce(t.quantidade_liberada, 0) > 0
$$;


--
-- Name: FUNCTION triagem_evento_ok(p_triagem_id uuid); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.triagem_evento_ok(p_triagem_id uuid) IS 'RB-100: gancho do evento triagem.ok (#22). O RB-101 publica com eventos_publicar(tipo, origem, dados, ids, chave_unica).';


--
-- Name: trigger_atualizar_conquistas(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.trigger_atualizar_conquistas() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_conquista RECORD;
  v_progresso_atual integer;
  v_novo_progresso integer;
  v_contagem integer;
BEGIN
  -- Para cada conquista ativa do usuário
  FOR v_conquista IN 
    SELECT cd.id, cd.codigo, cd.criterio, cd.meta, cd.pontos,
           COALESCE(cu.progresso, 0) as progresso,
           COALESCE(cu.desbloqueada, false) as desbloqueada
    FROM public.conquistas_definicoes cd
    LEFT JOIN public.conquistas_usuarios cu ON cu.conquista_id = cd.id AND cu.user_id = NEW.user_id
    WHERE cd.ativo = true
  LOOP
    -- Pula conquistas já desbloqueadas
    IF v_conquista.desbloqueada THEN
      CONTINUE;
    END IF;
    
    v_novo_progresso := v_conquista.progresso;
    
    -- Atualiza progresso baseado no critério
    CASE v_conquista.criterio
      -- Conquistas baseadas em contagem de triagens
      WHEN 'triagens_completadas' THEN
        IF NEW.tipo = 'triagem' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.xp_historico 
          WHERE user_id = NEW.user_id AND tipo = 'triagem';
          v_novo_progresso := v_contagem;
        END IF;
        
      -- Conquistas baseadas em contagem de tarefas
      WHEN 'tarefas_completadas' THEN
        IF NEW.tipo = 'tarefa' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.xp_historico 
          WHERE user_id = NEW.user_id AND tipo = 'tarefa';
          v_novo_progresso := v_contagem;
        END IF;
        
      -- Conquistas baseadas em XP total
      WHEN 'xp_total' THEN
        SELECT xp_total INTO v_contagem 
        FROM public.gamificacao_usuarios 
        WHERE user_id = NEW.user_id;
        v_novo_progresso := COALESCE(v_contagem, 0);
        
      -- Conquistas baseadas em nível
      WHEN 'nivel_alcancado' THEN
        SELECT nivel INTO v_contagem 
        FROM public.gamificacao_usuarios 
        WHERE user_id = NEW.user_id;
        v_novo_progresso := COALESCE(v_contagem, 0);
        
      -- Conquistas baseadas em streak
      WHEN 'streak_dias' THEN
        SELECT streak_atual INTO v_contagem 
        FROM public.streaks_usuarios 
        WHERE user_id = NEW.user_id;
        v_novo_progresso := COALESCE(v_contagem, 0);
        
      -- Conquistas baseadas em desafios completados
      WHEN 'desafios_completados' THEN
        SELECT COUNT(*) INTO v_contagem 
        FROM public.desafios_usuarios 
        WHERE user_id = NEW.user_id AND concluido = true;
        v_novo_progresso := v_contagem;
        
      -- Conquistas baseadas em triagens perfeitas (aprovadas + rápidas)
      WHEN 'triagens_perfeitas' THEN
        IF NEW.tipo = 'triagem' AND NEW.descricao LIKE '%bônus%' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.xp_historico 
          WHERE user_id = NEW.user_id 
            AND tipo = 'triagem' 
            AND descricao LIKE '%bônus%';
          v_novo_progresso := v_contagem;
        END IF;
        
      ELSE
        -- Critérios desconhecidos - incrementa se tipo bater
        IF NEW.tipo = v_conquista.criterio THEN
          v_novo_progresso := v_conquista.progresso + 1;
        END IF;
    END CASE;
    
    -- Se houve mudança no progresso
    IF v_novo_progresso != v_conquista.progresso THEN
      -- Upsert no progresso da conquista
      INSERT INTO public.conquistas_usuarios (user_id, conquista_id, progresso, desbloqueada, data_desbloqueio)
      VALUES (
        NEW.user_id, 
        v_conquista.id, 
        v_novo_progresso,
        v_novo_progresso >= v_conquista.meta,
        CASE WHEN v_novo_progresso >= v_conquista.meta THEN now() ELSE NULL END
      )
      ON CONFLICT (user_id, conquista_id) 
      DO UPDATE SET 
        progresso = v_novo_progresso,
        desbloqueada = v_novo_progresso >= v_conquista.meta,
        data_desbloqueio = CASE 
          WHEN v_novo_progresso >= v_conquista.meta AND conquistas_usuarios.data_desbloqueio IS NULL 
          THEN now() 
          ELSE conquistas_usuarios.data_desbloqueio 
        END,
        updated_at = now();
    END IF;
  END LOOP;
  
  RETURN NEW;
END;
$$;


--
-- Name: trigger_atualizar_desafios(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.trigger_atualizar_desafios() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_desafio RECORD;
  v_progresso_atual integer;
  v_contagem integer;
  v_hoje date := CURRENT_DATE;
BEGIN
  -- Para cada desafio ativo do dia
  FOR v_desafio IN 
    SELECT dd.id, dd.tipo, dd.meta, dd.xp_recompensa,
           COALESCE(du.progresso, 0) as progresso,
           COALESCE(du.concluido, false) as concluido,
           du.id as usuario_desafio_id
    FROM public.desafios_diarios dd
    LEFT JOIN public.desafios_usuarios du ON du.desafio_id = dd.id AND du.user_id = NEW.user_id
    WHERE dd.data_ativo = v_hoje AND dd.ativo = true
  LOOP
    -- Pula desafios já concluídos
    IF v_desafio.concluido THEN
      CONTINUE;
    END IF;
    
    v_progresso_atual := v_desafio.progresso;
    
    -- Atualiza progresso baseado no tipo do desafio
    CASE v_desafio.tipo
      -- Desafios de triagem
      WHEN 'triagem' THEN
        IF NEW.tipo = 'triagem' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.xp_historico 
          WHERE user_id = NEW.user_id 
            AND tipo = 'triagem'
            AND DATE(created_at) = v_hoje;
          v_progresso_atual := v_contagem;
        END IF;
        
      -- Desafios de tarefas
      WHEN 'tarefa' THEN
        IF NEW.tipo = 'tarefa' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.xp_historico 
          WHERE user_id = NEW.user_id 
            AND tipo = 'tarefa'
            AND DATE(created_at) = v_hoje;
          v_progresso_atual := v_contagem;
        END IF;
        
      -- Desafios de XP
      WHEN 'xp' THEN
        SELECT COALESCE(SUM(quantidade), 0) INTO v_contagem 
        FROM public.xp_historico 
        WHERE user_id = NEW.user_id 
          AND DATE(created_at) = v_hoje;
        v_progresso_atual := v_contagem;
        
      -- Desafios de velocidade (triagens rápidas)
      WHEN 'velocidade' THEN
        IF NEW.tipo = 'triagem' AND NEW.descricao LIKE '%ultra-rápida%' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.xp_historico 
          WHERE user_id = NEW.user_id 
            AND tipo = 'triagem'
            AND descricao LIKE '%ultra-rápida%'
            AND DATE(created_at) = v_hoje;
          v_progresso_atual := v_contagem;
        END IF;
        
      -- Desafios de qualidade (triagens aprovadas)
      WHEN 'qualidade' THEN
        IF NEW.tipo = 'triagem' THEN
          SELECT COUNT(*) INTO v_contagem 
          FROM public.eventos_triagem 
          WHERE operador_id = NEW.user_id 
            AND resultado = 'aprovado'
            AND DATE(data_fim) = v_hoje;
          v_progresso_atual := v_contagem;
        END IF;
        
      -- Desafios de streak (manter streak ativo)
      WHEN 'streak' THEN
        SELECT streak_atual INTO v_contagem 
        FROM public.streaks_usuarios 
        WHERE user_id = NEW.user_id;
        v_progresso_atual := COALESCE(v_contagem, 0);
        
      -- Outros tipos - incrementa se tipo bater
      ELSE
        IF NEW.tipo = v_desafio.tipo THEN
          v_progresso_atual := v_desafio.progresso + 1;
        END IF;
    END CASE;
    
    -- Se houve mudança no progresso
    IF v_progresso_atual != v_desafio.progresso OR v_desafio.usuario_desafio_id IS NULL THEN
      -- Upsert no progresso do desafio
      INSERT INTO public.desafios_usuarios (user_id, desafio_id, progresso, concluido, data_conclusao)
      VALUES (
        NEW.user_id, 
        v_desafio.id, 
        v_progresso_atual,
        v_progresso_atual >= v_desafio.meta,
        CASE WHEN v_progresso_atual >= v_desafio.meta THEN now() ELSE NULL END
      )
      ON CONFLICT (user_id, desafio_id) 
      DO UPDATE SET 
        progresso = v_progresso_atual,
        concluido = v_progresso_atual >= v_desafio.meta,
        data_conclusao = CASE 
          WHEN v_progresso_atual >= v_desafio.meta AND desafios_usuarios.data_conclusao IS NULL 
          THEN now() 
          ELSE desafios_usuarios.data_conclusao 
        END,
        updated_at = now();
    END IF;
  END LOOP;
  
  RETURN NEW;
END;
$$;


--
-- Name: trigger_notificacao_recebimento(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.trigger_notificacao_recebimento() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_produto_nome TEXT;
  v_titulo TEXT;
  v_mensagem TEXT;
  v_tipo TEXT;
BEGIN
  -- Only trigger on status change
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Get product name
    SELECT nome INTO v_produto_nome FROM public.produtos WHERE id = NEW.produto_id;
    
    -- Check for 'recebido' status
    IF NEW.status = 'recebido' THEN
      v_tipo := 'recebimento_chegou';
      v_titulo := 'Recebimento Chegou';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') chegou e está pronto para conferência.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'divergencia' status
    IF NEW.status = 'divergencia' THEN
      v_tipo := 'recebimento_divergencia';
      v_titulo := '⚠️ Divergência no Recebimento';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') tem divergência: ' ||
                   'Pedido ' || COALESCE(NEW.quantidade_pedida::TEXT, NEW.quantidade_inicial::TEXT) || ' un, ' ||
                   'Recebido ' || NEW.quantidade_atual::TEXT || ' un.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'conferido' status
    IF NEW.status = 'conferido' THEN
      v_tipo := 'recebimento_conferido';
      v_titulo := '✓ Recebimento Conferido';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') foi conferido com sucesso.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;


--
-- Name: trigger_xp_tarefa_completa(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.trigger_xp_tarefa_completa() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_xp_base integer := 20;
  v_xp_bonus integer := 0;
  v_descricao text;
BEGIN
  -- Só executa quando status muda para 'concluida'
  IF NEW.status = 'concluida' AND (OLD.status IS NULL OR OLD.status != 'concluida') THEN
    -- Verifica se tem operador_id
    IF NEW.operador_id IS NOT NULL THEN
      -- Bônus por prioridade
      CASE NEW.prioridade
        WHEN 'urgente' THEN v_xp_bonus := 15;
        WHEN 'alta' THEN v_xp_bonus := 10;
        WHEN 'media' THEN v_xp_bonus := 5;
        ELSE v_xp_bonus := 0;
      END CASE;
      
      -- Bônus por quantidade executada corretamente
      IF NEW.quantidade_executada = NEW.quantidade THEN
        v_xp_bonus := v_xp_bonus + 10;
      END IF;
      
      -- Monta descrição baseada no tipo
      v_descricao := 'Tarefa ' || NEW.tipo || ' concluída';
      IF v_xp_bonus > 0 THEN
        v_descricao := v_descricao || ' (+' || v_xp_bonus || ' bônus)';
      END IF;
      
      -- Adiciona XP
      PERFORM public.adicionar_xp(
        NEW.operador_id,
        v_xp_base + v_xp_bonus,
        'tarefa',
        v_descricao,
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;


--
-- Name: trigger_xp_triagem_completa(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.trigger_xp_triagem_completa() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_xp_base integer := 15;
  v_xp_bonus integer := 0;
  v_tempo_minutos integer;
  v_descricao text;
BEGIN
  -- Só executa quando data_fim é preenchido (triagem finalizada)
  IF NEW.data_fim IS NOT NULL AND (OLD.data_fim IS NULL OR TG_OP = 'INSERT') THEN
    -- Verifica se tem operador_id
    IF NEW.operador_id IS NOT NULL THEN
      -- Calcula tempo da triagem em minutos
      v_tempo_minutos := EXTRACT(EPOCH FROM (NEW.data_fim - NEW.data_inicio)) / 60;
      
      -- Bônus por velocidade (triagem rápida = mais XP)
      IF v_tempo_minutos <= 2 THEN
        v_xp_bonus := 10; -- Triagem ultra-rápida
      ELSIF v_tempo_minutos <= 5 THEN
        v_xp_bonus := 5; -- Triagem rápida
      END IF;
      
      -- Bônus por resultado aprovado
      IF NEW.resultado = 'aprovado' THEN
        v_xp_bonus := v_xp_bonus + 5;
      END IF;
      
      -- Monta descrição
      v_descricao := 'Triagem concluída';
      IF v_xp_bonus > 0 THEN
        v_descricao := v_descricao || ' (+' || v_xp_bonus || ' bônus)';
      END IF;
      
      -- Adiciona XP usando a função existente
      PERFORM public.adicionar_xp(
        NEW.operador_id,
        v_xp_base + v_xp_bonus,
        'triagem',
        v_descricao,
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;


--
-- Name: update_gamificacao_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_gamificacao_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;


--
-- Name: user_warehouse_id(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.user_warehouse_id() RETURNS uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT warehouse_id FROM public.profiles WHERE id = auth.uid()
$$;


--
-- Name: valida_lotes_romaneio_ativacao(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.valida_lotes_romaneio_ativacao() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_lote record;
BEGIN
  IF NEW.status NOT IN ('rascunho', 'confirmado', 'em_transito') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.status IN ('rascunho', 'confirmado', 'em_transito') THEN
    RETURN NEW;
  END IF;

  FOR v_lote IN
    SELECT ri.lote_id
      FROM public.romaneio_itens ri
     WHERE ri.romaneio_id = NEW.id
       AND ri.lote_id IS NOT NULL
  LOOP
    IF EXISTS (
      SELECT 1
        FROM public.romaneio_itens ri2
        JOIN public.romaneios r2 ON r2.id = ri2.romaneio_id
       WHERE ri2.lote_id = v_lote.lote_id
         AND ri2.romaneio_id <> NEW.id
         AND r2.status IN ('rascunho', 'confirmado', 'em_transito')
    ) THEN
      RAISE EXCEPTION 'Lote % ja esta em outro romaneio ativo; nao e possivel ativar este romaneio', v_lote.lote_id
        USING ERRCODE = '23505';
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$;


--
-- Name: FUNCTION valida_lotes_romaneio_ativacao(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.valida_lotes_romaneio_ativacao() IS 'Etapa 242/F106: barra ativar romaneio cujos lotes ja estao em outro romaneio ativo.';


--
-- Name: agv_devices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.agv_devices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    serial_number text NOT NULL,
    manufacturer text NOT NULL,
    model text,
    protocol text DEFAULT 'vda5050'::text NOT NULL,
    endpoint text,
    status text DEFAULT 'offline'::text NOT NULL,
    battery_pct integer,
    current_location text,
    last_heartbeat_at timestamp with time zone,
    metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT agv_devices_battery_pct_check CHECK (((battery_pct IS NULL) OR ((battery_pct >= 0) AND (battery_pct <= 100)))),
    CONSTRAINT agv_devices_protocol_check CHECK ((protocol = ANY (ARRAY['vda5050'::text, 'rest'::text, 'mqtt'::text, 'custom'::text]))),
    CONSTRAINT agv_devices_status_check CHECK ((status = ANY (ARRAY['offline'::text, 'idle'::text, 'busy'::text, 'error'::text, 'maintenance'::text])))
);


--
-- Name: agv_missions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.agv_missions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    device_id uuid,
    order_id uuid,
    mission_type text NOT NULL,
    origem text,
    destino text NOT NULL,
    nodes jsonb DEFAULT '[]'::jsonb NOT NULL,
    actions jsonb DEFAULT '[]'::jsonb NOT NULL,
    prioridade integer DEFAULT 5 NOT NULL,
    status text DEFAULT 'queued'::text NOT NULL,
    progresso_pct integer DEFAULT 0 NOT NULL,
    error_message text,
    requested_by uuid,
    dispatched_at timestamp with time zone,
    started_at timestamp with time zone,
    completed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT agv_missions_mission_type_check CHECK ((mission_type = ANY (ARRAY['pickup'::text, 'dropoff'::text, 'transfer'::text, 'charge'::text, 'custom'::text]))),
    CONSTRAINT agv_missions_prioridade_check CHECK (((prioridade >= 1) AND (prioridade <= 10))),
    CONSTRAINT agv_missions_progresso_pct_check CHECK (((progresso_pct >= 0) AND (progresso_pct <= 100))),
    CONSTRAINT agv_missions_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'dispatched'::text, 'running'::text, 'paused'::text, 'completed'::text, 'failed'::text, 'cancelled'::text])))
);


--
-- Name: ajustes_estoque; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ajustes_estoque (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid NOT NULL,
    lote_id uuid,
    posicao_id uuid,
    quantidade_anterior integer NOT NULL,
    quantidade_nova integer NOT NULL,
    diferenca integer GENERATED ALWAYS AS ((quantidade_nova - quantidade_anterior)) STORED,
    motivo text NOT NULL,
    observacoes text,
    status text DEFAULT 'pendente'::text NOT NULL,
    operador_id uuid NOT NULL,
    aprovado_por uuid,
    data_aprovacao timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_ajustes_motivo CHECK ((motivo = ANY (ARRAY['perda'::text, 'quebra'::text, 'correcao'::text, 'inventario'::text, 'vencimento'::text]))),
    CONSTRAINT ck_ajustes_qtd CHECK (((quantidade_anterior >= 0) AND (quantidade_nova >= 0))),
    CONSTRAINT ck_ajustes_status CHECK ((status = ANY (ARRAY['pendente'::text, 'aprovado'::text, 'rejeitado'::text])))
);


--
-- Name: alertas_config; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alertas_config (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tipo public.tipo_alerta NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    threshold_valor numeric,
    threshold_dias integer,
    severidade public.severidade_alerta DEFAULT 'aviso'::public.severidade_alerta NOT NULL,
    notificar_email boolean DEFAULT false,
    notificar_push boolean DEFAULT true,
    descricao text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: alertas_historico; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alertas_historico (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tipo public.tipo_alerta NOT NULL,
    severidade public.severidade_alerta NOT NULL,
    status public.status_alerta DEFAULT 'ativo'::public.status_alerta NOT NULL,
    titulo text NOT NULL,
    mensagem text NOT NULL,
    dados_contexto jsonb,
    produto_id uuid,
    posicao_id uuid,
    lote_id uuid,
    reconhecido_por uuid,
    data_reconhecimento timestamp with time zone,
    resolvido_por uuid,
    data_resolucao timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: analytics_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.analytics_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    session_id text,
    event text NOT NULL,
    properties jsonb DEFAULT '{}'::jsonb,
    user_agent text,
    "timestamp" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);


--
-- Name: aprovacoes_movimentacao; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.aprovacoes_movimentacao (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tipo text DEFAULT 'ajuste'::text NOT NULL,
    produto_id uuid,
    lote_id uuid,
    posicao_id uuid,
    quantidade integer DEFAULT 0 NOT NULL,
    motivo text,
    solicitante_id uuid NOT NULL,
    aprovador_id uuid,
    status text DEFAULT 'pendente'::text NOT NULL,
    data_solicitacao timestamp with time zone DEFAULT now() NOT NULL,
    data_decisao timestamp with time zone,
    observacao_aprovador text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: armazens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.armazens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    nome text NOT NULL,
    endereco text,
    cidade text,
    estado text,
    cep text,
    responsavel_id uuid,
    capacidade_total integer,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: audit_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    user_email text,
    user_nome text,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text,
    entity_label text,
    old_values jsonb,
    new_values jsonb,
    ip_address text,
    user_agent text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: cadastros_contatos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cadastros_contatos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    origem text NOT NULL,
    origem_id uuid NOT NULL,
    origem_atualizada_em timestamp with time zone,
    empresa_origem_id uuid NOT NULL,
    nome text NOT NULL,
    cargo text,
    email text,
    telefone text,
    celular text,
    ativo boolean DEFAULT true NOT NULL,
    sincronizado_em timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT cadastros_contatos_origem_check CHECK ((origem = 'singu'::text))
);


--
-- Name: TABLE cadastros_contatos; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.cadastros_contatos IS 'Espelho de contatos (pessoas) das empresas do Singu.';


--
-- Name: cadastros_parceiros; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cadastros_parceiros (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    origem text NOT NULL,
    origem_id uuid NOT NULL,
    origem_atualizada_em timestamp with time zone,
    papel text NOT NULL,
    nome text NOT NULL,
    razao_social text,
    nome_fantasia text,
    documento text,
    inscricao_estadual text,
    situacao_cadastral text,
    logo_url text,
    ativo boolean DEFAULT true NOT NULL,
    sincronizado_em timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT cadastros_parceiros_origem_check CHECK ((origem = 'singu'::text)),
    CONSTRAINT cadastros_parceiros_papel_check CHECK ((papel = ANY (ARRAY['cliente'::text, 'fornecedor'::text, 'transportadora'::text])))
);


--
-- Name: TABLE cadastros_parceiros; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.cadastros_parceiros IS 'Espelho de clientes/fornecedores/transportadoras do Singu. A origem e a unica verdade.';


--
-- Name: categorias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categorias (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    descricao text,
    cor text,
    icone text,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: checkpoints_zona; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.checkpoints_zona (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid,
    lote_id uuid,
    quantidade integer DEFAULT 1 NOT NULL,
    zona text NOT NULL,
    tipo text DEFAULT 'entrada'::text NOT NULL,
    operador_id uuid NOT NULL,
    posicao_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    observacoes text,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: clientes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clientes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    cpf_cnpj text,
    email text,
    telefone text,
    endereco text,
    cidade text,
    estado text,
    cep text,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: colaboradores_espelho; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.colaboradores_espelho (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    origem text NOT NULL,
    origem_id uuid NOT NULL,
    origem_atualizada_em timestamp with time zone,
    empresa_origem_id uuid NOT NULL,
    matricula text,
    nome text NOT NULL,
    nome_social text,
    cpf text,
    email text,
    telefone text,
    cargo text,
    departamento text,
    data_admissao date,
    data_demissao date,
    tipo_contrato text,
    ativo boolean DEFAULT true NOT NULL,
    sincronizado_em timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT colaboradores_espelho_origem_check CHECK ((origem = 'dp'::text))
);


--
-- Name: TABLE colaboradores_espelho; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.colaboradores_espelho IS 'Espelho de colaboradores e cargos do Departamento Pessoal. A origem e a unica verdade.';


--
-- Name: comprovantes_entrega; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comprovantes_entrega (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    romaneio_id uuid NOT NULL,
    romaneio_item_id uuid,
    status public.status_entrega DEFAULT 'pendente'::public.status_entrega NOT NULL,
    data_entrega timestamp with time zone,
    recebedor_nome text,
    recebedor_documento text,
    assinatura_url text,
    foto_entrega_url text,
    latitude numeric,
    longitude numeric,
    observacoes text,
    motivo_recusa text,
    data_reagendamento date,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: conquistas_definicoes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.conquistas_definicoes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    nome text NOT NULL,
    descricao text NOT NULL,
    icone text DEFAULT 'Trophy'::text NOT NULL,
    raridade text DEFAULT 'comum'::text NOT NULL,
    categoria text DEFAULT 'geral'::text NOT NULL,
    pontos integer DEFAULT 10 NOT NULL,
    meta integer,
    criterio text NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT conquistas_definicoes_categoria_check CHECK ((categoria = ANY (ARRAY['produtividade'::text, 'qualidade'::text, 'consistencia'::text, 'especial'::text, 'sazonal'::text]))),
    CONSTRAINT conquistas_definicoes_raridade_check CHECK ((raridade = ANY (ARRAY['comum'::text, 'raro'::text, 'epico'::text, 'lendario'::text])))
);


--
-- Name: conquistas_usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.conquistas_usuarios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    conquista_id uuid NOT NULL,
    progresso integer DEFAULT 0 NOT NULL,
    desbloqueada boolean DEFAULT false NOT NULL,
    data_desbloqueio timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: convites_usuario; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.convites_usuario (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    nome text,
    role public.app_role DEFAULT 'operador'::public.app_role NOT NULL,
    papel_origem text,
    convidado_por uuid,
    criado_em timestamp with time zone DEFAULT now() NOT NULL,
    aceito_em timestamp with time zone,
    cancelado_em timestamp with time zone,
    erro text
);


--
-- Name: TABLE convites_usuario; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.convites_usuario IS 'V008/V018: convites de acesso criados em /admin/usuarios. O usuario e criado em auth.users pela edge function admin-convidar-usuario e o convite fica marcado com aceito_em.';


--
-- Name: custodia_transferencias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.custodia_transferencias (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid,
    lote_id uuid,
    quantidade integer DEFAULT 1 NOT NULL,
    operador_origem_id uuid NOT NULL,
    operador_destino_id uuid NOT NULL,
    zona_origem text NOT NULL,
    zona_destino text NOT NULL,
    assinatura_origem boolean DEFAULT false NOT NULL,
    assinatura_destino boolean DEFAULT false NOT NULL,
    status text DEFAULT 'pendente'::text NOT NULL,
    motivo text,
    observacoes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    confirmado_em timestamp with time zone,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: db_health_snapshots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.db_health_snapshots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    wal_bytes bigint DEFAULT 0 NOT NULL,
    xact_commit bigint DEFAULT 0 NOT NULL,
    xact_rollback bigint DEFAULT 0 NOT NULL,
    deadlocks bigint DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: desafios_diarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.desafios_diarios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    titulo text NOT NULL,
    descricao text NOT NULL,
    tipo text NOT NULL,
    meta integer NOT NULL,
    xp_recompensa integer DEFAULT 50 NOT NULL,
    dificuldade text DEFAULT 'normal'::text NOT NULL,
    data_ativo date NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT desafios_diarios_dificuldade_check CHECK ((dificuldade = ANY (ARRAY['facil'::text, 'normal'::text, 'dificil'::text])))
);


--
-- Name: desafios_usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.desafios_usuarios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    desafio_id uuid NOT NULL,
    progresso integer DEFAULT 0 NOT NULL,
    concluido boolean DEFAULT false NOT NULL,
    xp_coletado boolean DEFAULT false NOT NULL,
    data_conclusao timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: entity_versions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.entity_versions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    version_number integer NOT NULL,
    data jsonb NOT NULL,
    diff jsonb,
    changed_by uuid,
    changed_at timestamp with time zone DEFAULT now() NOT NULL,
    change_summary text,
    change_type text DEFAULT 'update'::text NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT entity_versions_change_type_check CHECK ((change_type = ANY (ARRAY['create'::text, 'update'::text, 'restore'::text]))),
    CONSTRAINT entity_versions_version_number_check CHECK ((version_number > 0))
);


--
-- Name: TABLE entity_versions; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.entity_versions IS 'Historico imutavel de versoes por entidade. Populado pelo trigger registrar_versao_entidade apenas quando ha sessao humana.';


--
-- Name: estoque_posicao; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.estoque_posicao (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    posicao_id uuid NOT NULL,
    produto_id uuid NOT NULL,
    lote_id uuid,
    quantidade integer DEFAULT 0 NOT NULL,
    data_entrada timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_estoque_posicao_qtd_nao_negativa CHECK ((quantidade >= 0))
);


--
-- Name: eventos_picking; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eventos_picking (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tarefa_id uuid,
    operador_id uuid,
    produto_id uuid,
    posicao_id uuid,
    quantidade_solicitada integer NOT NULL,
    quantidade_separada integer NOT NULL,
    correto boolean DEFAULT true,
    data_inicio timestamp with time zone DEFAULT now() NOT NULL,
    data_fim timestamp with time zone,
    observacoes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_eventos_picking_quantidades_nao_negativas CHECK (((quantidade_solicitada >= 0) AND (quantidade_separada >= 0)))
);


--
-- Name: eventos_triagem; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eventos_triagem (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid,
    lote_id uuid,
    operador_id uuid,
    data_inicio timestamp with time zone DEFAULT now() NOT NULL,
    data_fim timestamp with time zone,
    resultado text,
    observacoes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    fotos text[] DEFAULT '{}'::text[],
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    fila text DEFAULT 'programada'::text NOT NULL,
    quantidade_recebida integer,
    quantidade_aprovada integer,
    quantidade_reprovada integer,
    quantidade_liberada integer,
    repescagem smallint DEFAULT 0 NOT NULL,
    triagem_origem_id uuid,
    teste_funcional_ok boolean,
    teste_funcional_obs text,
    quantidade_conserto integer,
    checklist jsonb,
    amostragem jsonb,
    CONSTRAINT ck_eventos_triagem_resultado CHECK (((resultado IS NULL) OR (resultado = ANY (ARRAY['aprovado'::text, 'aprovado_parcial'::text, 'conferido_ressalva'::text, 'conserto'::text, 'divergente'::text, 'parcial'::text, 'pendente'::text, 'reprovado'::text, 'ressalva'::text, 'triagem_conferencia'::text])))),
    CONSTRAINT eventos_triagem_fila_check CHECK ((fila = ANY (ARRAY['programada'::text, 'urgente'::text, 'diaria'::text, 'evento'::text]))),
    CONSTRAINT eventos_triagem_quantidades_check CHECK (((COALESCE(quantidade_recebida, 0) >= 0) AND (COALESCE(quantidade_aprovada, 0) >= 0) AND (COALESCE(quantidade_reprovada, 0) >= 0) AND (COALESCE(quantidade_liberada, 0) >= 0) AND ((quantidade_liberada IS NULL) OR (quantidade_liberada <= COALESCE(quantidade_aprovada, 0))) AND ((quantidade_recebida IS NULL) OR ((COALESCE(quantidade_aprovada, 0) + COALESCE(quantidade_reprovada, 0)) <= quantidade_recebida)))),
    CONSTRAINT eventos_triagem_repescagem_check CHECK (((repescagem >= 0) AND (repescagem <= 4)))
);


--
-- Name: COLUMN eventos_triagem.fila; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.fila IS 'RB-100: fila da triagem (programada, urgente, diaria, evento), herdada das etapas da SPA 2178.';


--
-- Name: COLUMN eventos_triagem.quantidade_aprovada; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.quantidade_aprovada IS 'Peças aprovadas na conferência da triagem (F724).';


--
-- Name: COLUMN eventos_triagem.quantidade_reprovada; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.quantidade_reprovada IS 'Peças reprovadas na conferência da triagem (F724).';


--
-- Name: COLUMN eventos_triagem.quantidade_liberada; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.quantidade_liberada IS 'RB-100: pecas liberadas para personalizacao. E a quantidade que o Design poe na O.S. e o gatilho do saldo do fabricado (DD-48).';


--
-- Name: COLUMN eventos_triagem.repescagem; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.repescagem IS 'RB-100: 0 = triagem original; 1..4 = numero da repescagem das pecas reprovadas.';


--
-- Name: COLUMN eventos_triagem.quantidade_conserto; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.quantidade_conserto IS 'Peças encaminhadas ao setor de conserto (F724).';


--
-- Name: COLUMN eventos_triagem.checklist; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.checklist IS 'Mapa {item_id: boolean} do checklist de triagem (F724).';


--
-- Name: COLUMN eventos_triagem.amostragem; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.eventos_triagem.amostragem IS 'Criterios e selo da amostragem aplicada (F724).';


--
-- Name: feature_flags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.feature_flags (
    key text NOT NULL,
    enabled boolean DEFAULT false NOT NULL,
    value jsonb,
    description text,
    active boolean DEFAULT true NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    CONSTRAINT feature_flags_key_formato CHECK ((key ~ '^[a-z][a-z0-9._-]{2,63}$'::text))
);


--
-- Name: TABLE feature_flags; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.feature_flags IS 'Flags de funcionalidade lidas por src/lib/featureFlags.ts. Leitura: authenticated. Escrita: admin.';


--
-- Name: COLUMN feature_flags.active; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.feature_flags.active IS 'false esconde a flag do app sem apagar o registro (kill switch).';


--
-- Name: fornecedor_scores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fornecedor_scores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    fornecedor text NOT NULL,
    total_entregas integer DEFAULT 0 NOT NULL,
    entregas_conformes integer DEFAULT 0 NOT NULL,
    entregas_divergentes integer DEFAULT 0 NOT NULL,
    lead_time_medio_dias numeric DEFAULT 0,
    score numeric DEFAULT 100,
    ultima_entrega timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: gamificacao_loja; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gamificacao_loja (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    descricao text,
    preco integer NOT NULL,
    imagem_url text,
    categoria text DEFAULT 'cosmetico'::text,
    estoque integer DEFAULT '-1'::integer,
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: gamificacao_transacoes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gamificacao_transacoes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    item_id uuid,
    valor integer NOT NULL,
    data_compra timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: geo_whitelist; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.geo_whitelist (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    country_code text NOT NULL,
    country_name text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid
);


--
-- Name: inspecoes_qualidade; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inspecoes_qualidade (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    lote_id uuid,
    inspecionado_por uuid,
    resultado text NOT NULL,
    pontuacao integer,
    observacoes text,
    fotos text[],
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT inspecoes_qualidade_pontuacao_check CHECK (((pontuacao >= 0) AND (pontuacao <= 100))),
    CONSTRAINT inspecoes_qualidade_resultado_check CHECK ((resultado = ANY (ARRAY['aprovado'::text, 'rejeitado'::text, 'condicional'::text])))
);


--
-- Name: integration_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.integration_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    integration text NOT NULL,
    action text NOT NULL,
    request jsonb,
    response jsonb,
    status text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id()
);


--
-- Name: inventario_ciclos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventario_ciclos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    descricao text,
    tipo text DEFAULT 'zona'::text NOT NULL,
    zona_alvo text,
    porta_palete_alvo text,
    data_agendada date NOT NULL,
    data_inicio timestamp with time zone,
    data_fim timestamp with time zone,
    status public.status_ciclo_inventario DEFAULT 'agendado'::public.status_ciclo_inventario NOT NULL,
    total_posicoes integer DEFAULT 0,
    posicoes_contadas integer DEFAULT 0,
    divergencias_encontradas integer DEFAULT 0,
    acuracidade numeric(5,2),
    responsavel_id uuid,
    observacoes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: inventario_config; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventario_config (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    threshold_divergencia numeric(5,2) DEFAULT 5.0 NOT NULL,
    meta_acuracidade numeric(5,2) DEFAULT 99.0 NOT NULL,
    frequencia_zona_a integer DEFAULT 7,
    frequencia_zona_b integer DEFAULT 14,
    frequencia_zona_c integer DEFAULT 30,
    alerta_posicao_ociosa_dias integer DEFAULT 30,
    alerta_vencimento_dias integer DEFAULT 30,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_by uuid,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: inventario_contagens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventario_contagens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ciclo_id uuid NOT NULL,
    posicao_id uuid NOT NULL,
    produto_id uuid,
    lote_id uuid,
    quantidade_sistema integer DEFAULT 0 NOT NULL,
    quantidade_contada integer,
    status public.status_contagem DEFAULT 'pendente'::public.status_contagem NOT NULL,
    contado_por uuid,
    data_contagem timestamp with time zone,
    recontagem_necessaria boolean DEFAULT false,
    quantidade_recontada integer,
    recontado_por uuid,
    data_recontagem timestamp with time zone,
    ajuste_realizado boolean DEFAULT false,
    justificativa_ajuste text,
    ajustado_por uuid,
    data_ajuste timestamp with time zone,
    observacoes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_inv_contagens_qtd_contada CHECK (((quantidade_contada IS NULL) OR (quantidade_contada >= 0))),
    CONSTRAINT ck_inv_contagens_qtd_recontada CHECK (((quantidade_recontada IS NULL) OR (quantidade_recontada >= 0))),
    CONSTRAINT ck_inv_contagens_qtd_sistema CHECK ((quantidade_sistema >= 0))
);


--
-- Name: inventory_lots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory_lots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    batch_number text NOT NULL,
    product_id uuid,
    quantity integer DEFAULT 0,
    location uuid,
    status text DEFAULT 'active'::text,
    received_at timestamp with time zone DEFAULT now(),
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: ip_whitelist; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ip_whitelist (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ip_address inet NOT NULL,
    description text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    is_active boolean DEFAULT true NOT NULL
);


--
-- Name: job_queue; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_queue (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    queue_name text DEFAULT 'default'::text NOT NULL,
    job_type text NOT NULL,
    payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    priority integer DEFAULT 0 NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    max_attempts integer DEFAULT 3 NOT NULL,
    scheduled_at timestamp with time zone DEFAULT now() NOT NULL,
    started_at timestamp with time zone,
    completed_at timestamp with time zone,
    worker_id text,
    result jsonb,
    error text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT job_queue_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'cancelled'::text])))
);


--
-- Name: locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    warehouse_id uuid,
    zone text,
    aisle text,
    rack text,
    level text,
    bin text,
    status text DEFAULT 'available'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: login_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.login_attempts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    ip_address inet,
    attempts integer DEFAULT 1 NOT NULL,
    last_attempt_at timestamp with time zone DEFAULT now() NOT NULL,
    locked_until timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: login_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.login_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    device_id uuid,
    ip_address inet,
    browser text,
    os text,
    location text,
    is_new_device boolean DEFAULT false,
    login_at timestamp with time zone DEFAULT now(),
    success boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: lot_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lot_movements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    lot_number text NOT NULL,
    movement_type text NOT NULL,
    quantity integer,
    to_location uuid,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: lotes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lotes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid NOT NULL,
    numero_lote text NOT NULL,
    data_fabricacao date,
    data_validade date,
    data_recebimento date DEFAULT CURRENT_DATE NOT NULL,
    quantidade_inicial integer NOT NULL,
    quantidade_atual integer NOT NULL,
    nf_entrada text,
    fornecedor text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    status public.status_recebimento DEFAULT 'aguardando'::public.status_recebimento NOT NULL,
    quantidade_pedida integer,
    previsao_chegada date,
    pedido_compra text,
    observacoes_conferencia text,
    conferido_por uuid,
    data_conferencia timestamp with time zone,
    version integer DEFAULT 1 NOT NULL,
    warehouse_id uuid,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    volumes_conferencia jsonb,
    CONSTRAINT ck_lotes_qtd_atual_nao_negativa CHECK ((quantidade_atual >= 0)),
    CONSTRAINT ck_lotes_qtd_inicial_nao_negativa CHECK ((quantidade_inicial >= 0))
);


--
-- Name: COLUMN lotes.volumes_conferencia; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.lotes.volumes_conferencia IS 'Volumes da conferencia: [{id, qtdContada, integridade, conferido, handoffConfirmado}] (F724).';


--
-- Name: mestres_sync_estado; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mestres_sync_estado (
    tema text NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    origem text NOT NULL,
    origem_atualizada_ate timestamp with time zone,
    origem_id text,
    ultima_execucao timestamp with time zone,
    ultima_duracao_ms integer,
    ultimo_resultado jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: TABLE mestres_sync_estado; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.mestres_sync_estado IS 'Cursor da sincronizacao dos cadastros-mestre para o WMS (edge mestres-sync).';


--
-- Name: metas_kpi; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.metas_kpi (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    descricao text,
    tipo text NOT NULL,
    metrica text NOT NULL,
    valor_meta numeric NOT NULL,
    unidade text DEFAULT '%'::text,
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: metricas_dashboard; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.metricas_dashboard (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    data date DEFAULT CURRENT_DATE NOT NULL,
    tipo text NOT NULL,
    valor integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT metricas_dashboard_tipo_check CHECK ((tipo = ANY (ARRAY['entrada'::text, 'saida'::text, 'triagem'::text])))
);


--
-- Name: metricas_operacionais; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.metricas_operacionais (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    data date DEFAULT CURRENT_DATE NOT NULL,
    itens_triados integer DEFAULT 0,
    tempo_total_triagem_minutos integer DEFAULT 0,
    itens_aprovados integer DEFAULT 0,
    itens_reprovados integer DEFAULT 0,
    pedidos_separados integer DEFAULT 0,
    itens_separados integer DEFAULT 0,
    erros_picking integer DEFAULT 0,
    tempo_total_picking_minutos integer DEFAULT 0,
    posicoes_totais integer DEFAULT 0,
    posicoes_ocupadas integer DEFAULT 0,
    volumes_recebidos integer DEFAULT 0,
    nfs_processadas integer DEFAULT 0,
    tempo_medio_recebimento_minutos numeric DEFAULT 0,
    movimentacoes_realizadas integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tempo_medio_triagem_minutos numeric GENERATED ALWAYS AS (
CASE
    WHEN (itens_triados > 0) THEN ((tempo_total_triagem_minutos)::numeric / (itens_triados)::numeric)
    ELSE (0)::numeric
END) STORED,
    taxa_aprovacao numeric GENERATED ALWAYS AS (
CASE
    WHEN (itens_triados > 0) THEN (((itens_aprovados)::numeric / (itens_triados)::numeric) * (100)::numeric)
    ELSE (0)::numeric
END) STORED,
    acuracidade_picking numeric GENERATED ALWAYS AS (
CASE
    WHEN (itens_separados > 0) THEN ((((itens_separados - erros_picking))::numeric / (itens_separados)::numeric) * (100)::numeric)
    ELSE (100)::numeric
END) STORED,
    taxa_ocupacao numeric GENERATED ALWAYS AS (
CASE
    WHEN (posicoes_totais > 0) THEN (((posicoes_ocupadas)::numeric / (posicoes_totais)::numeric) * (100)::numeric)
    ELSE (0)::numeric
END) STORED,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: mv_alertas_severidade; Type: MATERIALIZED VIEW; Schema: public; Owner: -
--

CREATE MATERIALIZED VIEW public.mv_alertas_severidade AS
 SELECT (date_trunc('day'::text, created_at))::date AS dia,
    severidade,
    tipo,
    status,
    count(*) AS total
   FROM public.alertas_historico
  WHERE (created_at >= (now() - '90 days'::interval))
  GROUP BY ((date_trunc('day'::text, created_at))::date), severidade, tipo, status
  WITH NO DATA;


--
-- Name: mv_audit_daily; Type: MATERIALIZED VIEW; Schema: public; Owner: -
--

CREATE MATERIALIZED VIEW public.mv_audit_daily AS
 SELECT (date_trunc('day'::text, created_at))::date AS dia,
    entity_type,
    action,
    count(*) AS total,
    count(DISTINCT user_id) AS usuarios_distintos
   FROM public.audit_log
  WHERE (created_at >= (now() - '90 days'::interval))
  GROUP BY ((date_trunc('day'::text, created_at))::date), entity_type, action
  WITH NO DATA;


--
-- Name: notificacoes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notificacoes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    tipo text NOT NULL,
    titulo text NOT NULL,
    mensagem text NOT NULL,
    referencia_tipo text,
    referencia_id uuid,
    lida boolean DEFAULT false NOT NULL,
    data_leitura timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: mv_notificacoes_tipo; Type: MATERIALIZED VIEW; Schema: public; Owner: -
--

CREATE MATERIALIZED VIEW public.mv_notificacoes_tipo AS
 SELECT (date_trunc('day'::text, created_at))::date AS dia,
    tipo,
    count(*) AS enviadas,
    count(*) FILTER (WHERE lida) AS lidas,
    round(((100.0 * (count(*) FILTER (WHERE lida))::numeric) / (NULLIF(count(*), 0))::numeric), 2) AS taxa_leitura_pct
   FROM public.notificacoes
  WHERE (created_at >= (now() - '90 days'::interval))
  GROUP BY ((date_trunc('day'::text, created_at))::date), tipo
  WITH NO DATA;


--
-- Name: nfe_documents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfe_documents (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    access_key text NOT NULL,
    number integer,
    series integer,
    issue_date timestamp with time zone,
    operation_type text DEFAULT 'entrada'::text,
    emitter_cnpj text,
    emitter_name text,
    total_products numeric(15,2) DEFAULT 0,
    total_nfe numeric(15,2) DEFAULT 0,
    status text DEFAULT 'imported'::text,
    xml_content text,
    imported_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: nfe_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfe_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nfe_id uuid,
    product_code text,
    description text,
    quantity numeric(15,4) DEFAULT 0,
    unit_price numeric(15,4) DEFAULT 0,
    total numeric(15,2) DEFAULT 0,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: ocorrencias_perda; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ocorrencias_perda (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    tipo text DEFAULT 'perda'::text NOT NULL,
    produto_id uuid,
    lote_id uuid,
    quantidade integer DEFAULT 1 NOT NULL,
    zona_detectada text,
    reportado_por uuid NOT NULL,
    status text DEFAULT 'aberto'::text NOT NULL,
    ultimo_operador_id uuid,
    ultimo_checkpoint_id uuid,
    ultima_custodia_id uuid,
    investigado_por uuid,
    data_investigacao timestamp with time zone,
    parecer text,
    acao_corretiva text,
    valor_prejuizo numeric,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    data_encerramento timestamp with time zone,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: ondas_separacao; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ondas_separacao (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    descricao text,
    zona_alvo text,
    rota text,
    status public.status_onda DEFAULT 'pendente'::public.status_onda NOT NULL,
    prioridade public.prioridade_tarefa DEFAULT 'media'::public.prioridade_tarefa NOT NULL,
    data_criacao timestamp with time zone DEFAULT now() NOT NULL,
    data_inicio timestamp with time zone,
    data_conclusao timestamp with time zone,
    total_tarefas integer DEFAULT 0,
    tarefas_concluidas integer DEFAULT 0,
    responsavel_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    produto_id uuid,
    quantidade integer NOT NULL,
    quantidade_atendida integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_order_items_quantidade_positiva CHECK ((quantidade > 0))
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    cliente_id uuid,
    cliente_nome text NOT NULL,
    status public.order_status DEFAULT 'pendente'::public.order_status,
    prioridade integer DEFAULT 1,
    data_prometida date,
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    warehouse_id uuid,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: pagamentos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pagamentos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    metodo text NOT NULL,
    origem text DEFAULT 'edge'::text NOT NULL,
    referencia_externa text,
    valor numeric(14,2) NOT NULL,
    descricao text,
    pagador_nome text,
    pagador_documento text,
    pagador_email text,
    status text DEFAULT 'pendente'::text NOT NULL,
    vencimento timestamp with time zone,
    codigo_pagamento text,
    linha_digitavel text,
    dados jsonb DEFAULT '{}'::jsonb NOT NULL,
    pedido_id uuid,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pagamentos_metodo_check CHECK ((metodo = ANY (ARRAY['pix'::text, 'boleto'::text, 'cartao'::text, 'transferencia'::text]))),
    CONSTRAINT pagamentos_status_check CHECK ((status = ANY (ARRAY['pendente'::text, 'processando'::text, 'pago'::text, 'expirado'::text, 'cancelado'::text, 'falhou'::text]))),
    CONSTRAINT pagamentos_valor_check CHECK ((valor > (0)::numeric))
);


--
-- Name: TABLE pagamentos; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.pagamentos IS 'Registro unico de cobrancas geradas pelas edges pix-generate, boleto-generate, payment-create, invoice-generate e nfe-process.';


--
-- Name: passkey_credentials; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.passkey_credentials (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    credential_id text NOT NULL,
    public_key text NOT NULL,
    counter integer DEFAULT 0 NOT NULL,
    device_name text,
    transports text[],
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_used_at timestamp with time zone
);


--
-- Name: password_reset_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_reset_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    user_email text NOT NULL,
    status text DEFAULT 'pendente'::text NOT NULL,
    motivo text,
    observacao_admin text,
    solicitado_em timestamp with time zone DEFAULT now() NOT NULL,
    aprovado_por uuid,
    aprovado_em timestamp with time zone,
    expira_em timestamp with time zone DEFAULT (now() + '24:00:00'::interval) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT password_reset_requests_status_check CHECK ((status = ANY (ARRAY['pendente'::text, 'aprovado'::text, 'rejeitado'::text, 'expirado'::text])))
);


--
-- Name: permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    category text DEFAULT 'geral'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: posicao_status_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posicao_status_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    posicao_id uuid NOT NULL,
    status_anterior text,
    status_novo text NOT NULL,
    motivo text,
    operador_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: posicoes_estoque; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posicoes_estoque (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    tipo public.tipo_posicao NOT NULL,
    porta_palete text,
    secao text,
    nivel text,
    box text,
    status public.status_posicao DEFAULT 'livre'::public.status_posicao NOT NULL,
    capacidade_kg numeric(10,2) DEFAULT 500,
    zona text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    bloqueado_por uuid,
    bloqueado_em timestamp with time zone,
    reservado_por uuid,
    reservado_em timestamp with time zone,
    warehouse_id uuid,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sku text NOT NULL,
    name text NOT NULL,
    stock_quantity integer DEFAULT 0,
    quality_status text DEFAULT 'pending'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    supplier_id uuid,
    current_stock integer DEFAULT 0 NOT NULL,
    reorder_point integer DEFAULT 0 NOT NULL,
    reorder_quantity integer DEFAULT 0 NOT NULL,
    min_stock integer DEFAULT 0 NOT NULL,
    safety_stock integer DEFAULT 0 NOT NULL,
    avg_daily_sales integer DEFAULT 0 NOT NULL,
    min_order_qty integer DEFAULT 1 NOT NULL,
    active boolean DEFAULT true NOT NULL,
    category text,
    totvs_product_id text,
    ml_item_id text,
    erp_product_id text,
    external_ref text,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: COLUMN products.tenant_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.products.tenant_id IS 'Tenant dono da linha (etapa 071). NOT NULL com DEFAULT effective_tenant_id(), igual as 72 tabelas da Fase 2.';


--
-- Name: produtos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.produtos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sku text NOT NULL,
    nome text NOT NULL,
    descricao text,
    unidade text DEFAULT 'UN'::text,
    peso_unitario numeric(10,3),
    volume_unitario numeric(10,6),
    curva_abc text DEFAULT 'C'::text,
    giro_mensal integer DEFAULT 0,
    estoque_minimo integer DEFAULT 0,
    estoque_maximo integer,
    ponto_pedido integer DEFAULT 0,
    fornecedor_principal text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    barcode text,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    ativo boolean DEFAULT true NOT NULL
);


--
-- Name: COLUMN produtos.tenant_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.produtos.tenant_id IS 'Tenant dono da linha (WMS-9 fase 2). NULL so em linha legada.';


--
-- Name: produtos_sync_estado; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.produtos_sync_estado (
    id boolean DEFAULT true NOT NULL,
    origem text DEFAULT 'doufsxqlfjyuvxuezpln'::text NOT NULL,
    origem_atualizada_ate timestamp with time zone,
    origem_sku text,
    ultima_execucao timestamp with time zone,
    ultima_duracao_ms integer,
    ultimo_resultado jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT produtos_sync_estado_id_check CHECK (id)
);


--
-- Name: TABLE produtos_sync_estado; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.produtos_sync_estado IS 'Cursor da replicacao do catalogo mestre para produtos (edge produtos-sync).';


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    nome text,
    email text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    avatar_url text,
    departamento text,
    warehouse_id uuid,
    desativado_em timestamp with time zone
);


--
-- Name: COLUMN profiles.warehouse_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.profiles.warehouse_id IS 'Filial (public.armazens) do usuario. Lida pela RLS via public.user_warehouse_id() (etapa 128).';


--
-- Name: COLUMN profiles.desativado_em; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.profiles.desativado_em IS 'V008/V018: NULL = acesso ativo; preenchido = usuario desativado em /admin/usuarios.';


--
-- Name: purchase_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.purchase_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_number text NOT NULL,
    supplier_id uuid,
    status text DEFAULT 'pending'::text,
    items jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    total numeric(14,2) DEFAULT 0 NOT NULL,
    expected_delivery date,
    notes text,
    CONSTRAINT purchase_orders_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'sent'::text, 'received'::text, 'cancelled'::text, 'pending'::text])))
);


--
-- Name: quality_inspections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quality_inspections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid,
    inspector_id uuid,
    inspection_type text NOT NULL,
    status text NOT NULL,
    passed boolean DEFAULT false NOT NULL,
    results jsonb DEFAULT '[]'::jsonb,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT quality_inspections_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])))
);


--
-- Name: query_telemetry; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.query_telemetry (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    operation text DEFAULT 'select'::text NOT NULL,
    table_name text,
    rpc_name text,
    duration_ms integer DEFAULT 0 NOT NULL,
    record_count integer,
    query_limit integer,
    query_offset integer,
    count_mode text,
    severity text DEFAULT 'normal'::text NOT NULL,
    error_message text,
    user_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: rastreamento_historico; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rastreamento_historico (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid,
    lote_id uuid,
    posicao_id uuid,
    tipo_evento public.tipo_evento_rastreamento NOT NULL,
    descricao text NOT NULL,
    detalhes jsonb,
    quantidade integer,
    documento_referencia text,
    operador_id uuid,
    data_evento timestamp with time zone DEFAULT now() NOT NULL,
    localizacao text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    setor_atual text,
    status_timeline text,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: receiving_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.receiving_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    receiving_id uuid,
    product_id uuid,
    expected_quantity integer NOT NULL,
    received_quantity integer DEFAULT 0,
    lot_number text,
    expiration_date date,
    quality_status text,
    status text DEFAULT 'pending'::text,
    notes text,
    received_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_receiving_items_quantidades_nao_negativas CHECK (((expected_quantity >= 0) AND ((received_quantity IS NULL) OR (received_quantity >= 0))))
);


--
-- Name: receivings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.receivings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    receiving_number text NOT NULL,
    purchase_order_id uuid,
    status text DEFAULT 'pending'::text,
    items jsonb,
    received_by uuid,
    confirmed_by uuid,
    confirmed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: recuperacao_materiais; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.recuperacao_materiais (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid,
    lote_id uuid,
    quantidade_original integer NOT NULL,
    quantidade_recuperada integer DEFAULT 0,
    quantidade_perda integer DEFAULT 0,
    defeito_identificado text,
    status text DEFAULT 'em_recuperacao'::text,
    operador_responsavel uuid,
    data_entrada timestamp with time zone DEFAULT now(),
    data_saida timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT recuperacao_nao_excede_original CHECK (((COALESCE(quantidade_recuperada, 0) + COALESCE(quantidade_perda, 0)) <= quantidade_original)),
    CONSTRAINT recuperacao_qtd_nao_negativas CHECK (((COALESCE(quantidade_recuperada, 0) >= 0) AND (COALESCE(quantidade_perda, 0) >= 0))),
    CONSTRAINT recuperacao_qtd_original_positiva CHECK ((quantidade_original > 0)),
    CONSTRAINT recuperacao_status_valido CHECK (((status IS NULL) OR (status = ANY (ARRAY['em_recuperacao'::text, 'recuperado'::text, 'sucata'::text]))))
);


--
-- Name: regras_ponto_pedido; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.regras_ponto_pedido (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid NOT NULL,
    estoque_minimo integer DEFAULT 0 NOT NULL,
    estoque_maximo integer,
    ponto_pedido integer DEFAULT 0 NOT NULL,
    lead_time_dias integer DEFAULT 7,
    quantidade_pedido_sugerida integer,
    fornecedor_preferencial text,
    ativo boolean DEFAULT true NOT NULL,
    ultimo_alerta_em timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: relatorios_agendados; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.relatorios_agendados (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    tipo text NOT NULL,
    frequencia text DEFAULT 'diario'::text NOT NULL,
    destinatarios text[] DEFAULT '{}'::text[] NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    ultimo_envio timestamp with time zone,
    proximo_envio timestamp with time zone,
    criado_por uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: reorder_suggestions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reorder_suggestions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid,
    product_name text,
    sku text,
    current_stock integer DEFAULT 0 NOT NULL,
    reorder_point integer DEFAULT 0 NOT NULL,
    suggested_quantity integer DEFAULT 0 NOT NULL,
    supplier_id uuid,
    supplier_name text,
    estimated_delivery date,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    role public.app_role NOT NULL,
    permission_id uuid NOT NULL,
    granted boolean DEFAULT true NOT NULL,
    granted_by uuid,
    granted_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: romaneio_itens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.romaneio_itens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    romaneio_id uuid NOT NULL,
    produto_id uuid,
    lote_id uuid,
    quantidade integer DEFAULT 1 NOT NULL,
    peso_kg numeric,
    cliente text NOT NULL,
    endereco_entrega text NOT NULL,
    contato_cliente text,
    telefone_cliente text,
    pedido_referencia text,
    nf_saida text,
    observacoes text,
    ordem_entrega integer DEFAULT 1,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: romaneios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.romaneios (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo text NOT NULL,
    data_criacao timestamp with time zone DEFAULT now() NOT NULL,
    data_prevista_entrega date,
    data_saida timestamp with time zone,
    data_retorno timestamp with time zone,
    status public.status_romaneio DEFAULT 'rascunho'::public.status_romaneio NOT NULL,
    motorista text,
    placa_veiculo text,
    tipo_veiculo text,
    rota text,
    observacoes text,
    total_volumes integer DEFAULT 0,
    total_peso_kg numeric DEFAULT 0,
    total_entregas integer DEFAULT 0,
    entregas_realizadas integer DEFAULT 0,
    responsavel_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: saved_filters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_filters (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    entity_type text NOT NULL,
    name text NOT NULL,
    filters jsonb DEFAULT '{}'::jsonb NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    is_shared boolean DEFAULT false NOT NULL,
    description text,
    icon text DEFAULT 'filter'::text NOT NULL,
    color text DEFAULT 'blue'::text NOT NULL,
    usage_count integer DEFAULT 0 NOT NULL,
    last_used_at timestamp with time zone
);


--
-- Name: serial_numbers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.serial_numbers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    numero_serial text NOT NULL,
    lote_id uuid,
    produto_id uuid,
    posicao_id uuid,
    status text DEFAULT 'disponivel'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: setores_checkpoint; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.setores_checkpoint (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    produto_id uuid,
    lote_id uuid,
    setor_origem text NOT NULL,
    setor_destino text NOT NULL,
    quantidade integer NOT NULL,
    operador_id uuid,
    status_integridade text DEFAULT 'completo'::text,
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT checkpoint_quantidade_positiva CHECK ((quantidade > 0)),
    CONSTRAINT checkpoint_setores_distintos CHECK ((setor_origem <> setor_destino))
);


--
-- Name: shipments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tracking_number text NOT NULL,
    carrier text,
    current_status text,
    last_tracking_update timestamp with time zone,
    tracking_events jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: stock_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_alerts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid,
    type text NOT NULL,
    message text,
    severity text DEFAULT 'warning'::text NOT NULL,
    status text DEFAULT 'open'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_movements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid,
    quantity integer NOT NULL,
    type text NOT NULL,
    from_location uuid,
    to_location uuid,
    user_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_stock_movements_quantity_positiva CHECK ((quantity > 0))
);


--
-- Name: streaks_historico; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.streaks_historico (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    data date NOT NULL,
    xp_ganho integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.suppliers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text,
    lead_time_days integer DEFAULT 7 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: system_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    key text NOT NULL,
    value jsonb DEFAULT '{}'::jsonb NOT NULL,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: tarefas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tarefas (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    onda_id uuid,
    tipo public.tipo_tarefa DEFAULT 'separacao'::public.tipo_tarefa NOT NULL,
    status public.status_tarefa DEFAULT 'pendente'::public.status_tarefa NOT NULL,
    prioridade public.prioridade_tarefa DEFAULT 'media'::public.prioridade_tarefa NOT NULL,
    produto_id uuid,
    posicao_origem_id uuid,
    posicao_destino_id uuid,
    quantidade integer DEFAULT 1 NOT NULL,
    quantidade_executada integer DEFAULT 0,
    operador_id uuid,
    zona text,
    rota text,
    instrucoes text,
    observacoes text,
    data_atribuicao timestamp with time zone,
    data_inicio timestamp with time zone,
    data_conclusao timestamp with time zone,
    tempo_estimado_minutos integer,
    tempo_real_minutos integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    warehouse_id uuid,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    CONSTRAINT ck_tarefas_quantidades_nao_negativas CHECK (((quantidade > 0) AND ((quantidade_executada IS NULL) OR (quantidade_executada >= 0))))
);


--
-- Name: tenant_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tenant_members (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    papel text DEFAULT 'member'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT tenant_members_papel_check CHECK ((papel = ANY (ARRAY['owner'::text, 'admin'::text, 'member'::text])))
);


--
-- Name: tenants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tenants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    nome text NOT NULL,
    slug text NOT NULL,
    plano text DEFAULT 'free'::text NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT tenants_plano_check CHECK ((plano = ANY (ARRAY['free'::text, 'pro'::text, 'enterprise'::text])))
);


--
-- Name: triagem_reprovacoes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.triagem_reprovacoes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    triagem_id uuid NOT NULL,
    grupo smallint NOT NULL,
    quantidade integer NOT NULL,
    motivo text NOT NULL,
    destino text NOT NULL,
    foto_url text,
    observacao text,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT triagem_reprovacoes_destino_check CHECK ((destino = ANY (ARRAY['troca'::text, 'conserto'::text]))),
    CONSTRAINT triagem_reprovacoes_grupo_check CHECK (((grupo >= 1) AND (grupo <= 4))),
    CONSTRAINT triagem_reprovacoes_motivo_check CHECK ((motivo = ANY (ARRAY['risco'::text, 'mancha'::text, 'amassado'::text, 'quebrado'::text, 'faltando_pecas'::text, 'cor_diferente'::text, 'tamanho_incorreto'::text, 'rachadura'::text, 'rasgado_perfurado'::text, 'modelo_diferente'::text, 'ziper'::text, 'embalagem'::text, 'outro'::text]))),
    CONSTRAINT triagem_reprovacoes_quantidade_check CHECK ((quantidade > 0))
);


--
-- Name: TABLE triagem_reprovacoes; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.triagem_reprovacoes IS 'RB-100: ate 4 grupos de reprovacao por triagem (quantidade, motivo, foto, destino troca x conserto).';


--
-- Name: trocas_devolucoes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.trocas_devolucoes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tipo public.tipo_registro_td NOT NULL,
    pedido text NOT NULL,
    cliente text NOT NULL,
    fornecedor text,
    produto text NOT NULL,
    sku text,
    quantidade integer DEFAULT 1 NOT NULL,
    valor_unitario numeric,
    valor_total numeric,
    motivo public.motivo_td NOT NULL,
    descricao_problema text,
    fotos text[],
    status public.status_registro_td DEFAULT 'aberto'::public.status_registro_td NOT NULL,
    data_abertura timestamp with time zone DEFAULT now() NOT NULL,
    data_analise timestamp with time zone,
    data_resolucao timestamp with time zone,
    aberto_por uuid DEFAULT auth.uid(),
    analisado_por uuid,
    resolucao text,
    credito_gerado boolean DEFAULT false,
    valor_credito numeric,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL,
    produto_id uuid,
    posicao_retorno_id uuid,
    substituir_produto_id uuid,
    substituir_quantidade integer,
    posicao_substituto_id uuid,
    recebido_em timestamp with time zone,
    estoque_reposto boolean DEFAULT false NOT NULL,
    CONSTRAINT trocas_devolucoes_quantidade_positiva CHECK ((quantidade > 0))
);


--
-- Name: COLUMN trocas_devolucoes.posicao_retorno_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.trocas_devolucoes.posicao_retorno_id IS 'F029: onde a peca devolvida/trocada foi batida no estoque ao ser recebida.';


--
-- Name: CONSTRAINT trocas_devolucoes_quantidade_positiva ON trocas_devolucoes; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON CONSTRAINT trocas_devolucoes_quantidade_positiva ON public.trocas_devolucoes IS 'F140: quantidade e peca fisica, nunca zero, negativa ou fracionaria.';


--
-- Name: user_devices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_devices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    device_fingerprint text NOT NULL,
    browser text,
    os text,
    ip_address inet,
    location text,
    is_trusted boolean DEFAULT false,
    first_seen_at timestamp with time zone DEFAULT now(),
    last_seen_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    role public.app_role DEFAULT 'operador'::public.app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: COLUMN user_roles.tenant_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.user_roles.tenant_id IS 'Tenant onde a role vale (WMS-9 fase 3). NULL = global, vale em todos.';


--
-- Name: webauthn_challenges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.webauthn_challenges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    challenge text NOT NULL,
    type text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '00:05:00'::interval) NOT NULL,
    CONSTRAINT webauthn_challenges_type_check CHECK ((type = ANY (ARRAY['registration'::text, 'authentication'::text])))
);


--
-- Name: webhook_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.webhook_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    source text NOT NULL,
    external_id text,
    event_type text NOT NULL,
    payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    processed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: xp_historico; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.xp_historico (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    quantidade integer NOT NULL,
    tipo text NOT NULL,
    descricao text NOT NULL,
    referencia_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    tenant_id uuid DEFAULT public.effective_tenant_id() NOT NULL
);


--
-- Name: agv_devices agv_devices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_devices
    ADD CONSTRAINT agv_devices_pkey PRIMARY KEY (id);


--
-- Name: agv_devices agv_devices_serial_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_devices
    ADD CONSTRAINT agv_devices_serial_number_key UNIQUE (serial_number);


--
-- Name: agv_missions agv_missions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_missions
    ADD CONSTRAINT agv_missions_pkey PRIMARY KEY (id);


--
-- Name: ajustes_estoque ajustes_estoque_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_pkey PRIMARY KEY (id);


--
-- Name: alertas_config alertas_config_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_config
    ADD CONSTRAINT alertas_config_pkey PRIMARY KEY (id);


--
-- Name: alertas_config alertas_config_tipo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_config
    ADD CONSTRAINT alertas_config_tipo_key UNIQUE (tipo);


--
-- Name: alertas_historico alertas_historico_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_pkey PRIMARY KEY (id);


--
-- Name: analytics_events analytics_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_pkey PRIMARY KEY (id);


--
-- Name: aprovacoes_movimentacao aprovacoes_movimentacao_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aprovacoes_movimentacao
    ADD CONSTRAINT aprovacoes_movimentacao_pkey PRIMARY KEY (id);


--
-- Name: armazens armazens_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.armazens
    ADD CONSTRAINT armazens_codigo_key UNIQUE (codigo);


--
-- Name: armazens armazens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.armazens
    ADD CONSTRAINT armazens_pkey PRIMARY KEY (id);


--
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);


--
-- Name: cadastros_contatos cadastros_contatos_origem_unica; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cadastros_contatos
    ADD CONSTRAINT cadastros_contatos_origem_unica UNIQUE (origem, origem_id);


--
-- Name: cadastros_contatos cadastros_contatos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cadastros_contatos
    ADD CONSTRAINT cadastros_contatos_pkey PRIMARY KEY (id);


--
-- Name: cadastros_parceiros cadastros_parceiros_origem_unica; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cadastros_parceiros
    ADD CONSTRAINT cadastros_parceiros_origem_unica UNIQUE (origem, origem_id, papel);


--
-- Name: cadastros_parceiros cadastros_parceiros_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cadastros_parceiros
    ADD CONSTRAINT cadastros_parceiros_pkey PRIMARY KEY (id);


--
-- Name: categorias categorias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT categorias_pkey PRIMARY KEY (id);


--
-- Name: checkpoints_zona checkpoints_zona_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkpoints_zona
    ADD CONSTRAINT checkpoints_zona_pkey PRIMARY KEY (id);


--
-- Name: order_items ck_order_items_atendida_ate_quantidade; Type: CHECK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE public.order_items
    ADD CONSTRAINT ck_order_items_atendida_ate_quantidade CHECK (((quantidade_atendida IS NULL) OR ((quantidade_atendida >= 0) AND (quantidade_atendida <= quantidade)))) NOT VALID;


--
-- Name: clientes clientes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT clientes_pkey PRIMARY KEY (id);


--
-- Name: colaboradores_espelho colaboradores_espelho_origem_unica; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colaboradores_espelho
    ADD CONSTRAINT colaboradores_espelho_origem_unica UNIQUE (origem, origem_id);


--
-- Name: colaboradores_espelho colaboradores_espelho_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colaboradores_espelho
    ADD CONSTRAINT colaboradores_espelho_pkey PRIMARY KEY (id);


--
-- Name: comprovantes_entrega comprovantes_entrega_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comprovantes_entrega
    ADD CONSTRAINT comprovantes_entrega_pkey PRIMARY KEY (id);


--
-- Name: conquistas_definicoes conquistas_definicoes_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_definicoes
    ADD CONSTRAINT conquistas_definicoes_codigo_key UNIQUE (codigo);


--
-- Name: conquistas_definicoes conquistas_definicoes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_definicoes
    ADD CONSTRAINT conquistas_definicoes_pkey PRIMARY KEY (id);


--
-- Name: conquistas_usuarios conquistas_usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_usuarios
    ADD CONSTRAINT conquistas_usuarios_pkey PRIMARY KEY (id);


--
-- Name: conquistas_usuarios conquistas_usuarios_user_id_conquista_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_usuarios
    ADD CONSTRAINT conquistas_usuarios_user_id_conquista_id_key UNIQUE (user_id, conquista_id);


--
-- Name: convites_usuario convites_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.convites_usuario
    ADD CONSTRAINT convites_usuario_pkey PRIMARY KEY (id);


--
-- Name: custodia_transferencias custodia_transferencias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custodia_transferencias
    ADD CONSTRAINT custodia_transferencias_pkey PRIMARY KEY (id);


--
-- Name: db_health_snapshots db_health_snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.db_health_snapshots
    ADD CONSTRAINT db_health_snapshots_pkey PRIMARY KEY (id);


--
-- Name: desafios_diarios desafios_diarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_diarios
    ADD CONSTRAINT desafios_diarios_pkey PRIMARY KEY (id);


--
-- Name: desafios_usuarios desafios_usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_usuarios
    ADD CONSTRAINT desafios_usuarios_pkey PRIMARY KEY (id);


--
-- Name: desafios_usuarios desafios_usuarios_user_id_desafio_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_usuarios
    ADD CONSTRAINT desafios_usuarios_user_id_desafio_id_key UNIQUE (user_id, desafio_id);


--
-- Name: entity_versions entity_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entity_versions
    ADD CONSTRAINT entity_versions_pkey PRIMARY KEY (id);


--
-- Name: entity_versions entity_versions_unica; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entity_versions
    ADD CONSTRAINT entity_versions_unica UNIQUE (entity_type, entity_id, version_number);


--
-- Name: estoque_posicao estoque_posicao_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_pkey PRIMARY KEY (id);


--
-- Name: estoque_posicao estoque_posicao_posicao_id_produto_id_lote_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_posicao_id_produto_id_lote_id_key UNIQUE NULLS NOT DISTINCT (posicao_id, produto_id, lote_id);


--
-- Name: eventos_picking eventos_picking_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_picking
    ADD CONSTRAINT eventos_picking_pkey PRIMARY KEY (id);


--
-- Name: eventos_triagem eventos_triagem_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_triagem
    ADD CONSTRAINT eventos_triagem_pkey PRIMARY KEY (id);


--
-- Name: feature_flags feature_flags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feature_flags
    ADD CONSTRAINT feature_flags_pkey PRIMARY KEY (key);


--
-- Name: fornecedor_scores fornecedor_scores_fornecedor_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fornecedor_scores
    ADD CONSTRAINT fornecedor_scores_fornecedor_key UNIQUE (fornecedor);


--
-- Name: fornecedor_scores fornecedor_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fornecedor_scores
    ADD CONSTRAINT fornecedor_scores_pkey PRIMARY KEY (id);


--
-- Name: gamificacao_loja gamificacao_loja_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_loja
    ADD CONSTRAINT gamificacao_loja_pkey PRIMARY KEY (id);


--
-- Name: gamificacao_transacoes gamificacao_transacoes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_transacoes
    ADD CONSTRAINT gamificacao_transacoes_pkey PRIMARY KEY (id);


--
-- Name: gamificacao_usuarios gamificacao_usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_usuarios
    ADD CONSTRAINT gamificacao_usuarios_pkey PRIMARY KEY (id);


--
-- Name: gamificacao_usuarios gamificacao_usuarios_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_usuarios
    ADD CONSTRAINT gamificacao_usuarios_user_id_key UNIQUE (user_id);


--
-- Name: geo_whitelist geo_whitelist_country_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.geo_whitelist
    ADD CONSTRAINT geo_whitelist_country_code_key UNIQUE (country_code);


--
-- Name: geo_whitelist geo_whitelist_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.geo_whitelist
    ADD CONSTRAINT geo_whitelist_pkey PRIMARY KEY (id);


--
-- Name: inspecoes_qualidade inspecoes_qualidade_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspecoes_qualidade
    ADD CONSTRAINT inspecoes_qualidade_pkey PRIMARY KEY (id);


--
-- Name: integration_logs integration_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integration_logs
    ADD CONSTRAINT integration_logs_pkey PRIMARY KEY (id);


--
-- Name: inventario_ciclos inventario_ciclos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_ciclos
    ADD CONSTRAINT inventario_ciclos_pkey PRIMARY KEY (id);


--
-- Name: inventario_config inventario_config_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_config
    ADD CONSTRAINT inventario_config_pkey PRIMARY KEY (id);


--
-- Name: inventario_contagens inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_ciclo_id_posicao_id_produto_id_lote_id_key UNIQUE (ciclo_id, posicao_id, produto_id, lote_id);


--
-- Name: inventario_contagens inventario_contagens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_pkey PRIMARY KEY (id);


--
-- Name: inventory_lots inventory_lots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_lots
    ADD CONSTRAINT inventory_lots_pkey PRIMARY KEY (id);


--
-- Name: inventory_lots inventory_lots_tenant_batch_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_lots
    ADD CONSTRAINT inventory_lots_tenant_batch_key UNIQUE NULLS NOT DISTINCT (tenant_id, batch_number);


--
-- Name: ip_whitelist ip_whitelist_ip_address_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_whitelist
    ADD CONSTRAINT ip_whitelist_ip_address_key UNIQUE (ip_address);


--
-- Name: ip_whitelist ip_whitelist_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_whitelist
    ADD CONSTRAINT ip_whitelist_pkey PRIMARY KEY (id);


--
-- Name: job_queue job_queue_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_queue
    ADD CONSTRAINT job_queue_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: login_attempts login_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_attempts
    ADD CONSTRAINT login_attempts_pkey PRIMARY KEY (id);


--
-- Name: login_logs login_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_logs
    ADD CONSTRAINT login_logs_pkey PRIMARY KEY (id);


--
-- Name: lot_movements lot_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lot_movements
    ADD CONSTRAINT lot_movements_pkey PRIMARY KEY (id);


--
-- Name: lotes lotes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes
    ADD CONSTRAINT lotes_pkey PRIMARY KEY (id);


--
-- Name: lotes lotes_tenant_produto_numero_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes
    ADD CONSTRAINT lotes_tenant_produto_numero_key UNIQUE NULLS NOT DISTINCT (tenant_id, produto_id, numero_lote);


--
-- Name: mestres_sync_estado mestres_sync_estado_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mestres_sync_estado
    ADD CONSTRAINT mestres_sync_estado_pkey PRIMARY KEY (tema);


--
-- Name: metas_kpi metas_kpi_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metas_kpi
    ADD CONSTRAINT metas_kpi_pkey PRIMARY KEY (id);


--
-- Name: metricas_dashboard metricas_dashboard_data_tipo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_dashboard
    ADD CONSTRAINT metricas_dashboard_data_tipo_key UNIQUE (data, tipo);


--
-- Name: metricas_dashboard metricas_dashboard_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_dashboard
    ADD CONSTRAINT metricas_dashboard_pkey PRIMARY KEY (id);


--
-- Name: metricas_operacionais metricas_operacionais_data_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_operacionais
    ADD CONSTRAINT metricas_operacionais_data_key UNIQUE (data);


--
-- Name: metricas_operacionais metricas_operacionais_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_operacionais
    ADD CONSTRAINT metricas_operacionais_pkey PRIMARY KEY (id);


--
-- Name: nfe_documents nfe_documents_access_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_documents
    ADD CONSTRAINT nfe_documents_access_key_key UNIQUE (access_key);


--
-- Name: nfe_documents nfe_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_documents
    ADD CONSTRAINT nfe_documents_pkey PRIMARY KEY (id);


--
-- Name: nfe_items nfe_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_items
    ADD CONSTRAINT nfe_items_pkey PRIMARY KEY (id);


--
-- Name: notificacoes notificacoes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificacoes
    ADD CONSTRAINT notificacoes_pkey PRIMARY KEY (id);


--
-- Name: ocorrencias_perda ocorrencias_perda_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocorrencias_perda
    ADD CONSTRAINT ocorrencias_perda_pkey PRIMARY KEY (id);


--
-- Name: ondas_separacao ondas_separacao_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ondas_separacao
    ADD CONSTRAINT ondas_separacao_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: orders orders_tenant_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_tenant_codigo_key UNIQUE NULLS NOT DISTINCT (tenant_id, codigo);


--
-- Name: pagamentos pagamentos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagamentos
    ADD CONSTRAINT pagamentos_pkey PRIMARY KEY (id);


--
-- Name: passkey_credentials passkey_credentials_credential_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.passkey_credentials
    ADD CONSTRAINT passkey_credentials_credential_id_key UNIQUE (credential_id);


--
-- Name: passkey_credentials passkey_credentials_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.passkey_credentials
    ADD CONSTRAINT passkey_credentials_pkey PRIMARY KEY (id);


--
-- Name: password_reset_requests password_reset_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_requests
    ADD CONSTRAINT password_reset_requests_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_code_key UNIQUE (code);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: posicao_status_log posicao_status_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicao_status_log
    ADD CONSTRAINT posicao_status_log_pkey PRIMARY KEY (id);


--
-- Name: posicoes_estoque posicoes_estoque_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicoes_estoque
    ADD CONSTRAINT posicoes_estoque_pkey PRIMARY KEY (id);


--
-- Name: posicoes_estoque posicoes_estoque_tenant_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicoes_estoque
    ADD CONSTRAINT posicoes_estoque_tenant_codigo_key UNIQUE NULLS NOT DISTINCT (tenant_id, codigo);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_tenant_sku_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_tenant_sku_key UNIQUE NULLS NOT DISTINCT (tenant_id, sku);


--
-- Name: produtos produtos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.produtos
    ADD CONSTRAINT produtos_pkey PRIMARY KEY (id);


--
-- Name: produtos_sync_estado produtos_sync_estado_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.produtos_sync_estado
    ADD CONSTRAINT produtos_sync_estado_pkey PRIMARY KEY (id);


--
-- Name: produtos produtos_tenant_barcode_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.produtos
    ADD CONSTRAINT produtos_tenant_barcode_key UNIQUE (tenant_id, barcode);


--
-- Name: produtos produtos_tenant_sku_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.produtos
    ADD CONSTRAINT produtos_tenant_sku_key UNIQUE NULLS NOT DISTINCT (tenant_id, sku);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: purchase_orders purchase_orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_order_number_key UNIQUE (order_number);


--
-- Name: purchase_orders purchase_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_pkey PRIMARY KEY (id);


--
-- Name: quality_inspections quality_inspections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quality_inspections
    ADD CONSTRAINT quality_inspections_pkey PRIMARY KEY (id);


--
-- Name: query_telemetry query_telemetry_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.query_telemetry
    ADD CONSTRAINT query_telemetry_pkey PRIMARY KEY (id);


--
-- Name: rastreamento_historico rastreamento_historico_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rastreamento_historico
    ADD CONSTRAINT rastreamento_historico_pkey PRIMARY KEY (id);


--
-- Name: receiving_items receiving_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receiving_items
    ADD CONSTRAINT receiving_items_pkey PRIMARY KEY (id);


--
-- Name: receivings receivings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receivings
    ADD CONSTRAINT receivings_pkey PRIMARY KEY (id);


--
-- Name: receivings receivings_tenant_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receivings
    ADD CONSTRAINT receivings_tenant_number_key UNIQUE NULLS NOT DISTINCT (tenant_id, receiving_number);


--
-- Name: recuperacao_materiais recuperacao_materiais_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacao_materiais
    ADD CONSTRAINT recuperacao_materiais_pkey PRIMARY KEY (id);


--
-- Name: regras_ponto_pedido regras_ponto_pedido_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regras_ponto_pedido
    ADD CONSTRAINT regras_ponto_pedido_pkey PRIMARY KEY (id);


--
-- Name: regras_ponto_pedido regras_ponto_pedido_produto_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regras_ponto_pedido
    ADD CONSTRAINT regras_ponto_pedido_produto_id_key UNIQUE (produto_id);


--
-- Name: relatorios_agendados relatorios_agendados_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.relatorios_agendados
    ADD CONSTRAINT relatorios_agendados_pkey PRIMARY KEY (id);


--
-- Name: reorder_suggestions reorder_suggestions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reorder_suggestions
    ADD CONSTRAINT reorder_suggestions_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_role_permission_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_role_permission_id_key UNIQUE (role, permission_id);


--
-- Name: romaneio_itens romaneio_itens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneio_itens
    ADD CONSTRAINT romaneio_itens_pkey PRIMARY KEY (id);


--
-- Name: romaneios romaneios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneios
    ADD CONSTRAINT romaneios_pkey PRIMARY KEY (id);


--
-- Name: romaneios romaneios_tenant_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneios
    ADD CONSTRAINT romaneios_tenant_codigo_key UNIQUE NULLS NOT DISTINCT (tenant_id, codigo);


--
-- Name: saved_filters saved_filters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_filters
    ADD CONSTRAINT saved_filters_pkey PRIMARY KEY (id);


--
-- Name: serial_numbers serial_numbers_numero_serial_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.serial_numbers
    ADD CONSTRAINT serial_numbers_numero_serial_key UNIQUE (numero_serial);


--
-- Name: serial_numbers serial_numbers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.serial_numbers
    ADD CONSTRAINT serial_numbers_pkey PRIMARY KEY (id);


--
-- Name: setores_checkpoint setores_checkpoint_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.setores_checkpoint
    ADD CONSTRAINT setores_checkpoint_pkey PRIMARY KEY (id);


--
-- Name: shipments shipments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_pkey PRIMARY KEY (id);


--
-- Name: shipments shipments_tracking_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_tracking_number_key UNIQUE (tracking_number);


--
-- Name: stock_alerts stock_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_pkey PRIMARY KEY (id);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (id);


--
-- Name: streaks_historico streaks_historico_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_historico
    ADD CONSTRAINT streaks_historico_pkey PRIMARY KEY (id);


--
-- Name: streaks_historico streaks_historico_user_id_data_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_historico
    ADD CONSTRAINT streaks_historico_user_id_data_key UNIQUE (user_id, data);


--
-- Name: streaks_usuarios streaks_usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_usuarios
    ADD CONSTRAINT streaks_usuarios_pkey PRIMARY KEY (id);


--
-- Name: streaks_usuarios streaks_usuarios_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_usuarios
    ADD CONSTRAINT streaks_usuarios_user_id_key UNIQUE (user_id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_tenant_id_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_tenant_id_key_key UNIQUE (tenant_id, key);


--
-- Name: tarefas tarefas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_pkey PRIMARY KEY (id);


--
-- Name: tenant_members tenant_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_members
    ADD CONSTRAINT tenant_members_pkey PRIMARY KEY (id);


--
-- Name: tenant_members tenant_members_tenant_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_members
    ADD CONSTRAINT tenant_members_tenant_id_user_id_key UNIQUE (tenant_id, user_id);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_slug_key UNIQUE (slug);


--
-- Name: triagem_reprovacoes triagem_reprovacoes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triagem_reprovacoes
    ADD CONSTRAINT triagem_reprovacoes_pkey PRIMARY KEY (id);


--
-- Name: triagem_reprovacoes triagem_reprovacoes_triagem_id_grupo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triagem_reprovacoes
    ADD CONSTRAINT triagem_reprovacoes_triagem_id_grupo_key UNIQUE (triagem_id, grupo);


--
-- Name: trocas_devolucoes trocas_devolucoes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trocas_devolucoes
    ADD CONSTRAINT trocas_devolucoes_pkey PRIMARY KEY (id);


--
-- Name: reorder_suggestions uq_reorder_tenant_product; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reorder_suggestions
    ADD CONSTRAINT uq_reorder_tenant_product UNIQUE (tenant_id, product_id);


--
-- Name: user_devices user_devices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_devices
    ADD CONSTRAINT user_devices_pkey PRIMARY KEY (id);


--
-- Name: user_devices user_devices_user_id_device_fingerprint_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_devices
    ADD CONSTRAINT user_devices_user_id_device_fingerprint_key UNIQUE (user_id, device_fingerprint);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_user_role_tenant_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_role_tenant_key UNIQUE NULLS NOT DISTINCT (user_id, role, tenant_id);


--
-- Name: webauthn_challenges webauthn_challenges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_pkey PRIMARY KEY (id);


--
-- Name: webhook_events webhook_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.webhook_events
    ADD CONSTRAINT webhook_events_pkey PRIMARY KEY (id);


--
-- Name: xp_historico xp_historico_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_historico
    ADD CONSTRAINT xp_historico_pkey PRIMARY KEY (id);


--
-- Name: armazens_pkey_codigo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX armazens_pkey_codigo ON public.armazens USING btree (codigo);


--
-- Name: brin_alertas_historico_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX brin_alertas_historico_created_at ON public.alertas_historico USING brin (created_at) WITH (pages_per_range='32');


--
-- Name: brin_audit_log_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX brin_audit_log_created_at ON public.audit_log USING brin (created_at) WITH (pages_per_range='32');


--
-- Name: brin_notificacoes_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX brin_notificacoes_created_at ON public.notificacoes USING brin (created_at) WITH (pages_per_range='32');


--
-- Name: convites_usuario_email_aberto_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX convites_usuario_email_aberto_key ON public.convites_usuario USING btree (lower(email)) WHERE ((aceito_em IS NULL) AND (cancelado_em IS NULL));


--
-- Name: idx_agv_devices_heartbeat; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_devices_heartbeat ON public.agv_devices USING btree (last_heartbeat_at DESC);


--
-- Name: idx_agv_devices_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_devices_status ON public.agv_devices USING btree (status) WHERE (ativo = true);


--
-- Name: idx_agv_devices_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_devices_tenant_id ON public.agv_devices USING btree (tenant_id);


--
-- Name: idx_agv_missions_device; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_missions_device ON public.agv_missions USING btree (device_id);


--
-- Name: idx_agv_missions_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_missions_order ON public.agv_missions USING btree (order_id) WHERE (order_id IS NOT NULL);


--
-- Name: idx_agv_missions_requested_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_missions_requested_by ON public.agv_missions USING btree (requested_by);


--
-- Name: idx_agv_missions_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_missions_status ON public.agv_missions USING btree (status, prioridade DESC, created_at);


--
-- Name: idx_agv_missions_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_agv_missions_tenant_id ON public.agv_missions USING btree (tenant_id);


--
-- Name: idx_ajustes_estoque_aprovado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_estoque_aprovado_por ON public.ajustes_estoque USING btree (aprovado_por);


--
-- Name: idx_ajustes_estoque_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_estoque_lote_id ON public.ajustes_estoque USING btree (lote_id);


--
-- Name: idx_ajustes_estoque_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_estoque_operador_id ON public.ajustes_estoque USING btree (operador_id);


--
-- Name: idx_ajustes_estoque_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_estoque_posicao_id ON public.ajustes_estoque USING btree (posicao_id);


--
-- Name: idx_ajustes_estoque_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_estoque_produto_id ON public.ajustes_estoque USING btree (produto_id);


--
-- Name: idx_ajustes_estoque_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_estoque_tenant_id ON public.ajustes_estoque USING btree (tenant_id);


--
-- Name: idx_ajustes_pendentes; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ajustes_pendentes ON public.ajustes_estoque USING btree (created_at DESC) WHERE (status = 'pendente'::text);


--
-- Name: idx_alertas_ativos; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_ativos ON public.alertas_historico USING btree (severidade, created_at DESC) WHERE (status = 'ativo'::public.status_alerta);


--
-- Name: idx_alertas_config_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_config_tenant_id ON public.alertas_config USING btree (tenant_id);


--
-- Name: idx_alertas_historico_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_created_at ON public.alertas_historico USING btree (created_at);


--
-- Name: idx_alertas_historico_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_lote_id ON public.alertas_historico USING btree (lote_id);


--
-- Name: idx_alertas_historico_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_posicao_id ON public.alertas_historico USING btree (posicao_id);


--
-- Name: idx_alertas_historico_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_produto_id ON public.alertas_historico USING btree (produto_id);


--
-- Name: idx_alertas_historico_reconhecido_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_reconhecido_por ON public.alertas_historico USING btree (reconhecido_por);


--
-- Name: idx_alertas_historico_resolvido_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_resolvido_por ON public.alertas_historico USING btree (resolvido_por);


--
-- Name: idx_alertas_historico_status_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_status_created_at ON public.alertas_historico USING btree (status, created_at DESC);


--
-- Name: idx_alertas_historico_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_alertas_historico_tenant_id ON public.alertas_historico USING btree (tenant_id);


--
-- Name: idx_analytics_events_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_analytics_events_user_id ON public.analytics_events USING btree (user_id);


--
-- Name: idx_aprovacoes_movimentacao_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_aprovacoes_movimentacao_lote_id ON public.aprovacoes_movimentacao USING btree (lote_id);


--
-- Name: idx_aprovacoes_movimentacao_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_aprovacoes_movimentacao_posicao_id ON public.aprovacoes_movimentacao USING btree (posicao_id);


--
-- Name: idx_aprovacoes_movimentacao_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_aprovacoes_movimentacao_produto_id ON public.aprovacoes_movimentacao USING btree (produto_id);


--
-- Name: idx_aprovacoes_movimentacao_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_aprovacoes_movimentacao_tenant_id ON public.aprovacoes_movimentacao USING btree (tenant_id);


--
-- Name: idx_armazens_ativo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_armazens_ativo ON public.armazens USING btree (ativo) WHERE (ativo = true);


--
-- Name: idx_armazens_responsavel_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_armazens_responsavel_id ON public.armazens USING btree (responsavel_id);


--
-- Name: idx_armazens_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_armazens_tenant_id ON public.armazens USING btree (tenant_id);


--
-- Name: idx_audit_log_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_log_created_at ON public.audit_log USING btree (created_at DESC);


--
-- Name: idx_audit_log_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_log_entity ON public.audit_log USING btree (entity_type, entity_id, created_at DESC);


--
-- Name: idx_audit_log_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_log_tenant_id ON public.audit_log USING btree (tenant_id);


--
-- Name: idx_audit_log_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_log_user_created ON public.audit_log USING btree (user_id, created_at DESC);


--
-- Name: idx_audit_log_user_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_log_user_email ON public.audit_log USING btree (user_email);


--
-- Name: idx_audit_logs_action; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_action ON public.audit_log USING btree (action);


--
-- Name: idx_audit_logs_entity_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_entity_type ON public.audit_log USING btree (entity_type);


--
-- Name: idx_audit_logs_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_user_id ON public.audit_log USING btree (user_id);


--
-- Name: idx_cadastros_contatos_empresa; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cadastros_contatos_empresa ON public.cadastros_contatos USING btree (empresa_origem_id);


--
-- Name: idx_cadastros_parceiros_documento; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cadastros_parceiros_documento ON public.cadastros_parceiros USING btree (documento);


--
-- Name: idx_cadastros_parceiros_papel_nome; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cadastros_parceiros_papel_nome ON public.cadastros_parceiros USING btree (papel, nome);


--
-- Name: idx_cadastros_parceiros_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_cadastros_parceiros_tenant ON public.cadastros_parceiros USING btree (tenant_id);


--
-- Name: idx_categorias_ativo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_categorias_ativo ON public.categorias USING btree (ativo) WHERE (ativo = true);


--
-- Name: idx_categorias_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_categorias_tenant_id ON public.categorias USING btree (tenant_id);


--
-- Name: idx_checkpoint_lote_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_checkpoint_lote_created ON public.setores_checkpoint USING btree (lote_id, created_at DESC);


--
-- Name: idx_checkpoints_zona_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_checkpoints_zona_lote_id ON public.checkpoints_zona USING btree (lote_id);


--
-- Name: idx_checkpoints_zona_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_checkpoints_zona_posicao_id ON public.checkpoints_zona USING btree (posicao_id);


--
-- Name: idx_checkpoints_zona_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_checkpoints_zona_produto_id ON public.checkpoints_zona USING btree (produto_id);


--
-- Name: idx_checkpoints_zona_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_checkpoints_zona_tenant_id ON public.checkpoints_zona USING btree (tenant_id);


--
-- Name: idx_clientes_ativo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clientes_ativo ON public.clientes USING btree (ativo) WHERE (ativo = true);


--
-- Name: idx_clientes_cpf_cnpj; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clientes_cpf_cnpj ON public.clientes USING btree (cpf_cnpj) WHERE (cpf_cnpj IS NOT NULL);


--
-- Name: idx_clientes_nome; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clientes_nome ON public.clientes USING btree (nome);


--
-- Name: idx_clientes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_clientes_tenant_id ON public.clientes USING btree (tenant_id);


--
-- Name: idx_colaboradores_espelho_ativo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_colaboradores_espelho_ativo ON public.colaboradores_espelho USING btree (ativo);


--
-- Name: idx_colaboradores_espelho_nome; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_colaboradores_espelho_nome ON public.colaboradores_espelho USING btree (nome);


--
-- Name: idx_comprovantes_entrega_romaneio_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_comprovantes_entrega_romaneio_id ON public.comprovantes_entrega USING btree (romaneio_id);


--
-- Name: idx_comprovantes_entrega_romaneio_item_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_comprovantes_entrega_romaneio_item_id ON public.comprovantes_entrega USING btree (romaneio_item_id);


--
-- Name: idx_comprovantes_entrega_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_comprovantes_entrega_tenant_id ON public.comprovantes_entrega USING btree (tenant_id);


--
-- Name: idx_conquistas_definicoes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_conquistas_definicoes_tenant_id ON public.conquistas_definicoes USING btree (tenant_id);


--
-- Name: idx_conquistas_usuarios_conquista; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_conquistas_usuarios_conquista ON public.conquistas_usuarios USING btree (conquista_id);


--
-- Name: idx_conquistas_usuarios_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_conquistas_usuarios_tenant_id ON public.conquistas_usuarios USING btree (tenant_id);


--
-- Name: idx_custodia_transferencias_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_custodia_transferencias_lote_id ON public.custodia_transferencias USING btree (lote_id);


--
-- Name: idx_custodia_transferencias_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_custodia_transferencias_produto_id ON public.custodia_transferencias USING btree (produto_id);


--
-- Name: idx_custodia_transferencias_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_custodia_transferencias_tenant_id ON public.custodia_transferencias USING btree (tenant_id);


--
-- Name: idx_db_health_snapshots_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_db_health_snapshots_created_at ON public.db_health_snapshots USING btree (created_at DESC);


--
-- Name: idx_desafios_diarios_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_desafios_diarios_tenant_id ON public.desafios_diarios USING btree (tenant_id);


--
-- Name: idx_desafios_usuarios_desafio; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_desafios_usuarios_desafio ON public.desafios_usuarios USING btree (desafio_id);


--
-- Name: idx_desafios_usuarios_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_desafios_usuarios_tenant_id ON public.desafios_usuarios USING btree (tenant_id);


--
-- Name: idx_desafios_usuarios_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_desafios_usuarios_user ON public.desafios_usuarios USING btree (user_id, concluido);


--
-- Name: idx_entity_versions_changed_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_entity_versions_changed_by ON public.entity_versions USING btree (changed_by);


--
-- Name: idx_entity_versions_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_entity_versions_tenant_id ON public.entity_versions USING btree (tenant_id);


--
-- Name: idx_estoque_posicao_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_estoque_posicao_lote ON public.estoque_posicao USING btree (lote_id);


--
-- Name: idx_estoque_posicao_posicao; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_estoque_posicao_posicao ON public.estoque_posicao USING btree (posicao_id);


--
-- Name: idx_estoque_posicao_produto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_estoque_posicao_produto ON public.estoque_posicao USING btree (produto_id);


--
-- Name: idx_estoque_posicao_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_estoque_posicao_tenant_id ON public.estoque_posicao USING btree (tenant_id);


--
-- Name: idx_eventos_picking_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_picking_operador_id ON public.eventos_picking USING btree (operador_id);


--
-- Name: idx_eventos_picking_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_picking_posicao_id ON public.eventos_picking USING btree (posicao_id);


--
-- Name: idx_eventos_picking_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_picking_produto_id ON public.eventos_picking USING btree (produto_id);


--
-- Name: idx_eventos_picking_tarefa_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_picking_tarefa_id ON public.eventos_picking USING btree (tarefa_id);


--
-- Name: idx_eventos_picking_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_picking_tenant_id ON public.eventos_picking USING btree (tenant_id);


--
-- Name: idx_eventos_triagem_data_fim; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_data_fim ON public.eventos_triagem USING btree (data_fim);


--
-- Name: idx_eventos_triagem_fila_aberta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_fila_aberta ON public.eventos_triagem USING btree (fila, created_at) WHERE (data_fim IS NULL);


--
-- Name: idx_eventos_triagem_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_lote ON public.eventos_triagem USING btree (lote_id);


--
-- Name: idx_eventos_triagem_operador; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_operador ON public.eventos_triagem USING btree (operador_id, data_fim DESC);


--
-- Name: idx_eventos_triagem_operador_data; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_operador_data ON public.eventos_triagem USING btree (operador_id, data_fim DESC) WHERE (data_fim IS NOT NULL);


--
-- Name: idx_eventos_triagem_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_operador_id ON public.eventos_triagem USING btree (operador_id);


--
-- Name: idx_eventos_triagem_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_produto_id ON public.eventos_triagem USING btree (produto_id);


--
-- Name: idx_eventos_triagem_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_status ON public.eventos_triagem USING btree (resultado) WHERE (data_fim IS NOT NULL);


--
-- Name: idx_eventos_triagem_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_eventos_triagem_tenant_id ON public.eventos_triagem USING btree (tenant_id);


--
-- Name: idx_feature_flags_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_feature_flags_active ON public.feature_flags USING btree (active) WHERE active;


--
-- Name: idx_feature_flags_key; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_feature_flags_key ON public.feature_flags USING btree (key);


--
-- Name: idx_feature_flags_updated_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_feature_flags_updated_by ON public.feature_flags USING btree (updated_by);


--
-- Name: idx_fornecedor_scores_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fornecedor_scores_tenant_id ON public.fornecedor_scores USING btree (tenant_id);


--
-- Name: idx_gamificacao_leaderboard; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_gamificacao_leaderboard ON public.gamificacao_usuarios USING btree (xp_total DESC, nivel DESC);


--
-- Name: idx_gamificacao_loja_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_gamificacao_loja_tenant_id ON public.gamificacao_loja USING btree (tenant_id);


--
-- Name: idx_gamificacao_transacoes_item_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_gamificacao_transacoes_item_id ON public.gamificacao_transacoes USING btree (item_id);


--
-- Name: idx_gamificacao_transacoes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_gamificacao_transacoes_tenant_id ON public.gamificacao_transacoes USING btree (tenant_id);


--
-- Name: idx_gamificacao_transacoes_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_gamificacao_transacoes_user_id ON public.gamificacao_transacoes USING btree (user_id);


--
-- Name: idx_gamificacao_usuarios_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_gamificacao_usuarios_tenant_id ON public.gamificacao_usuarios USING btree (tenant_id);


--
-- Name: idx_geo_whitelist_created_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_geo_whitelist_created_by ON public.geo_whitelist USING btree (created_by);


--
-- Name: idx_inspecoes_inspetor_data; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspecoes_inspetor_data ON public.inspecoes_qualidade USING btree (inspecionado_por, created_at DESC);


--
-- Name: idx_inspecoes_qualidade_inspecionado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspecoes_qualidade_inspecionado_por ON public.inspecoes_qualidade USING btree (inspecionado_por);


--
-- Name: idx_inspecoes_qualidade_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspecoes_qualidade_lote_id ON public.inspecoes_qualidade USING btree (lote_id);


--
-- Name: idx_inspecoes_qualidade_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspecoes_qualidade_tenant_id ON public.inspecoes_qualidade USING btree (tenant_id);


--
-- Name: idx_integration_logs_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_integration_logs_tenant_id ON public.integration_logs USING btree (tenant_id);


--
-- Name: idx_inventario_ciclos_data; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_ciclos_data ON public.inventario_ciclos USING btree (data_agendada);


--
-- Name: idx_inventario_ciclos_responsavel_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_ciclos_responsavel_id ON public.inventario_ciclos USING btree (responsavel_id);


--
-- Name: idx_inventario_ciclos_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_ciclos_status ON public.inventario_ciclos USING btree (status);


--
-- Name: idx_inventario_ciclos_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_ciclos_tenant_id ON public.inventario_ciclos USING btree (tenant_id);


--
-- Name: idx_inventario_config_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_config_tenant_id ON public.inventario_config USING btree (tenant_id);


--
-- Name: idx_inventario_config_updated_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_config_updated_by ON public.inventario_config USING btree (updated_by);


--
-- Name: idx_inventario_contagens_ajustado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_ajustado_por ON public.inventario_contagens USING btree (ajustado_por);


--
-- Name: idx_inventario_contagens_ciclo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_ciclo ON public.inventario_contagens USING btree (ciclo_id);


--
-- Name: idx_inventario_contagens_contado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_contado_por ON public.inventario_contagens USING btree (contado_por);


--
-- Name: idx_inventario_contagens_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_lote ON public.inventario_contagens USING btree (lote_id);


--
-- Name: idx_inventario_contagens_posicao; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_posicao ON public.inventario_contagens USING btree (posicao_id);


--
-- Name: idx_inventario_contagens_produto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_produto ON public.inventario_contagens USING btree (produto_id);


--
-- Name: idx_inventario_contagens_recontado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_recontado_por ON public.inventario_contagens USING btree (recontado_por);


--
-- Name: idx_inventario_contagens_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_status ON public.inventario_contagens USING btree (status);


--
-- Name: idx_inventario_contagens_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventario_contagens_tenant_id ON public.inventario_contagens USING btree (tenant_id);


--
-- Name: idx_inventory_lots_batch_number; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventory_lots_batch_number ON public.inventory_lots USING btree (batch_number);


--
-- Name: idx_inventory_lots_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventory_lots_product_id ON public.inventory_lots USING btree (product_id);


--
-- Name: idx_inventory_lots_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inventory_lots_tenant_id ON public.inventory_lots USING btree (tenant_id);


--
-- Name: idx_ip_whitelist_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ip_whitelist_active ON public.ip_whitelist USING btree (is_active) WHERE (is_active = true);


--
-- Name: idx_ip_whitelist_created_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ip_whitelist_created_by ON public.ip_whitelist USING btree (created_by);


--
-- Name: idx_job_queue_created_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_job_queue_created_by ON public.job_queue USING btree (created_by);


--
-- Name: idx_job_queue_pending; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_job_queue_pending ON public.job_queue USING btree (queue_name, priority DESC, scheduled_at) WHERE (status = 'pending'::text);


--
-- Name: idx_job_queue_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_job_queue_status ON public.job_queue USING btree (status, created_at DESC);


--
-- Name: idx_locations_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_locations_tenant_id ON public.locations USING btree (tenant_id);


--
-- Name: idx_login_logs_device_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_login_logs_device_id ON public.login_logs USING btree (device_id);


--
-- Name: idx_login_logs_login_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_login_logs_login_at ON public.login_logs USING btree (login_at DESC);


--
-- Name: idx_login_logs_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_login_logs_user_id ON public.login_logs USING btree (user_id);


--
-- Name: idx_login_logs_user_success; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_login_logs_user_success ON public.login_logs USING btree (user_id, success, login_at DESC);


--
-- Name: idx_lot_movements_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lot_movements_tenant_id ON public.lot_movements USING btree (tenant_id);


--
-- Name: idx_lotes_com_saldo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_com_saldo ON public.lotes USING btree (produto_id, data_validade) WHERE (quantidade_atual > 0);


--
-- Name: idx_lotes_conferido_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_conferido_por ON public.lotes USING btree (conferido_por);


--
-- Name: idx_lotes_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_created_at ON public.lotes USING btree (created_at);


--
-- Name: idx_lotes_numero; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_numero ON public.lotes USING btree (numero_lote);


--
-- Name: idx_lotes_produto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_produto ON public.lotes USING btree (produto_id);


--
-- Name: idx_lotes_produto_id_numero_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_produto_id_numero_lote ON public.lotes USING btree (produto_id, numero_lote);


--
-- Name: idx_lotes_status_updated_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_status_updated_at ON public.lotes USING btree (status, updated_at DESC);


--
-- Name: idx_lotes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_tenant_id ON public.lotes USING btree (tenant_id);


--
-- Name: idx_lotes_updated_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_updated_at ON public.lotes USING btree (updated_at DESC);


--
-- Name: idx_lotes_validade; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_validade ON public.lotes USING btree (data_validade);


--
-- Name: idx_lotes_warehouse; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lotes_warehouse ON public.lotes USING btree (warehouse_id);


--
-- Name: idx_metas_kpi_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_metas_kpi_tenant_id ON public.metas_kpi USING btree (tenant_id);


--
-- Name: idx_metricas_dashboard_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_metricas_dashboard_tenant_id ON public.metricas_dashboard USING btree (tenant_id);


--
-- Name: idx_metricas_operacionais_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_metricas_operacionais_tenant_id ON public.metricas_operacionais USING btree (tenant_id);


--
-- Name: idx_nfe_documents_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfe_documents_tenant_id ON public.nfe_documents USING btree (tenant_id);


--
-- Name: idx_nfe_items_nfe_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfe_items_nfe_id ON public.nfe_items USING btree (nfe_id);


--
-- Name: idx_nfe_items_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfe_items_tenant_id ON public.nfe_items USING btree (tenant_id);


--
-- Name: idx_notificacoes_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_created_at ON public.notificacoes USING btree (created_at);


--
-- Name: idx_notificacoes_lida; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_lida ON public.notificacoes USING btree (lida);


--
-- Name: idx_notificacoes_nao_lidas; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_nao_lidas ON public.notificacoes USING btree (user_id, created_at DESC) WHERE (lida = false);


--
-- Name: idx_notificacoes_referencia; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_referencia ON public.notificacoes USING btree (referencia_tipo, referencia_id);


--
-- Name: idx_notificacoes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_tenant_id ON public.notificacoes USING btree (tenant_id);


--
-- Name: idx_notificacoes_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_user_created ON public.notificacoes USING btree (user_id, created_at DESC);


--
-- Name: idx_notificacoes_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notificacoes_user_id ON public.notificacoes USING btree (user_id);


--
-- Name: idx_ocorrencias_perda_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocorrencias_perda_lote_id ON public.ocorrencias_perda USING btree (lote_id);


--
-- Name: idx_ocorrencias_perda_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocorrencias_perda_produto_id ON public.ocorrencias_perda USING btree (produto_id);


--
-- Name: idx_ocorrencias_perda_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocorrencias_perda_tenant_id ON public.ocorrencias_perda USING btree (tenant_id);


--
-- Name: idx_ocorrencias_perda_ultima_custodia_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocorrencias_perda_ultima_custodia_id ON public.ocorrencias_perda USING btree (ultima_custodia_id);


--
-- Name: idx_ocorrencias_perda_ultimo_checkpoint_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ocorrencias_perda_ultimo_checkpoint_id ON public.ocorrencias_perda USING btree (ultimo_checkpoint_id);


--
-- Name: idx_ondas_ativas; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ondas_ativas ON public.ondas_separacao USING btree (status, data_criacao DESC) WHERE (status = ANY (ARRAY['pendente'::public.status_onda, 'em_andamento'::public.status_onda]));


--
-- Name: idx_ondas_separacao_responsavel_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ondas_separacao_responsavel_id ON public.ondas_separacao USING btree (responsavel_id);


--
-- Name: idx_ondas_separacao_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ondas_separacao_tenant_id ON public.ondas_separacao USING btree (tenant_id);


--
-- Name: idx_order_items_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_order_id ON public.order_items USING btree (order_id);


--
-- Name: idx_order_items_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_produto_id ON public.order_items USING btree (produto_id);


--
-- Name: idx_order_items_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_tenant_id ON public.order_items USING btree (tenant_id);


--
-- Name: idx_orders_cliente_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_cliente_id ON public.orders USING btree (cliente_id);


--
-- Name: idx_orders_codigo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_codigo ON public.orders USING btree (codigo);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_status ON public.orders USING btree (status);


--
-- Name: idx_orders_status_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_status_created_at ON public.orders USING btree (status, created_at DESC);


--
-- Name: idx_orders_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_tenant_id ON public.orders USING btree (tenant_id);


--
-- Name: idx_orders_warehouse; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_warehouse ON public.orders USING btree (warehouse_id);


--
-- Name: idx_pagamentos_pedido; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pagamentos_pedido ON public.pagamentos USING btree (pedido_id);


--
-- Name: idx_pagamentos_referencia_externa; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX idx_pagamentos_referencia_externa ON public.pagamentos USING btree (referencia_externa) WHERE (referencia_externa IS NOT NULL);


--
-- Name: idx_pagamentos_status_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pagamentos_status_created ON public.pagamentos USING btree (status, created_at DESC);


--
-- Name: idx_passkey_credentials_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_passkey_credentials_user_id ON public.passkey_credentials USING btree (user_id);


--
-- Name: idx_password_reset_requests_aprovado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_password_reset_requests_aprovado_por ON public.password_reset_requests USING btree (aprovado_por);


--
-- Name: idx_password_reset_requests_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_password_reset_requests_user_id ON public.password_reset_requests USING btree (user_id);


--
-- Name: idx_permissions_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_permissions_category ON public.permissions USING btree (category);


--
-- Name: idx_posicao_status_log_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicao_status_log_operador_id ON public.posicao_status_log USING btree (operador_id);


--
-- Name: idx_posicao_status_log_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicao_status_log_posicao_id ON public.posicao_status_log USING btree (posicao_id);


--
-- Name: idx_posicao_status_log_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicao_status_log_tenant_id ON public.posicao_status_log USING btree (tenant_id);


--
-- Name: idx_posicoes_estoque_bloqueado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_estoque_bloqueado_por ON public.posicoes_estoque USING btree (bloqueado_por);


--
-- Name: idx_posicoes_estoque_codigo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_estoque_codigo ON public.posicoes_estoque USING btree (codigo);


--
-- Name: idx_posicoes_estoque_reservado_por; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_estoque_reservado_por ON public.posicoes_estoque USING btree (reservado_por);


--
-- Name: idx_posicoes_estoque_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_estoque_tenant_id ON public.posicoes_estoque USING btree (tenant_id);


--
-- Name: idx_posicoes_estoque_warehouse; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_estoque_warehouse ON public.posicoes_estoque USING btree (warehouse_id);


--
-- Name: idx_posicoes_livres; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_livres ON public.posicoes_estoque USING btree (zona, codigo) WHERE (status = 'livre'::public.status_posicao);


--
-- Name: idx_posicoes_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_status ON public.posicoes_estoque USING btree (status);


--
-- Name: idx_posicoes_tipo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_tipo ON public.posicoes_estoque USING btree (tipo);


--
-- Name: idx_posicoes_zona; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_posicoes_zona ON public.posicoes_estoque USING btree (zona);


--
-- Name: idx_products_sku; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_sku ON public.products USING btree (sku);


--
-- Name: idx_products_supplier_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_supplier_id ON public.products USING btree (supplier_id);


--
-- Name: idx_products_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_products_tenant_id ON public.products USING btree (tenant_id);


--
-- Name: idx_produtos_ativo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_produtos_ativo ON public.produtos USING btree (ativo) WHERE ativo;


--
-- Name: idx_produtos_barcode; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_produtos_barcode ON public.produtos USING btree (barcode);


--
-- Name: idx_produtos_curva; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_produtos_curva ON public.produtos USING btree (curva_abc);


--
-- Name: idx_produtos_nome; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_produtos_nome ON public.produtos USING btree (nome);


--
-- Name: idx_produtos_sku; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_produtos_sku ON public.produtos USING btree (sku);


--
-- Name: idx_produtos_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_produtos_tenant_id ON public.produtos USING btree (tenant_id);


--
-- Name: idx_profiles_warehouse_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_profiles_warehouse_id ON public.profiles USING btree (warehouse_id);


--
-- Name: idx_purchase_orders_supplier_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_purchase_orders_supplier_id ON public.purchase_orders USING btree (supplier_id);


--
-- Name: idx_purchase_orders_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_purchase_orders_tenant_id ON public.purchase_orders USING btree (tenant_id);


--
-- Name: idx_quality_inspections_inspector_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quality_inspections_inspector_id ON public.quality_inspections USING btree (inspector_id);


--
-- Name: idx_quality_inspections_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quality_inspections_product_id ON public.quality_inspections USING btree (product_id);


--
-- Name: idx_quality_inspections_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quality_inspections_tenant_id ON public.quality_inspections USING btree (tenant_id);


--
-- Name: idx_query_telemetry_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_query_telemetry_created_at ON public.query_telemetry USING btree (created_at DESC);


--
-- Name: idx_query_telemetry_severity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_query_telemetry_severity ON public.query_telemetry USING btree (severity);


--
-- Name: idx_rastreamento_data; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_data ON public.rastreamento_historico USING btree (data_evento DESC);


--
-- Name: idx_rastreamento_historico_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_historico_operador_id ON public.rastreamento_historico USING btree (operador_id);


--
-- Name: idx_rastreamento_historico_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_historico_posicao_id ON public.rastreamento_historico USING btree (posicao_id);


--
-- Name: idx_rastreamento_historico_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_historico_tenant_id ON public.rastreamento_historico USING btree (tenant_id);


--
-- Name: idx_rastreamento_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_lote ON public.rastreamento_historico USING btree (lote_id);


--
-- Name: idx_rastreamento_produto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_produto ON public.rastreamento_historico USING btree (produto_id);


--
-- Name: idx_rastreamento_produto_data; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rastreamento_produto_data ON public.rastreamento_historico USING btree (produto_id, created_at DESC);


--
-- Name: idx_receiving_items_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_receiving_items_product_id ON public.receiving_items USING btree (product_id);


--
-- Name: idx_receiving_items_receiving_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_receiving_items_receiving_id ON public.receiving_items USING btree (receiving_id);


--
-- Name: idx_receiving_items_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_receiving_items_tenant_id ON public.receiving_items USING btree (tenant_id);


--
-- Name: idx_receivings_purchase_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_receivings_purchase_order_id ON public.receivings USING btree (purchase_order_id);


--
-- Name: idx_receivings_receiving_number; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_receivings_receiving_number ON public.receivings USING btree (receiving_number);


--
-- Name: idx_receivings_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_receivings_tenant_id ON public.receivings USING btree (tenant_id);


--
-- Name: idx_recuperacao_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recuperacao_lote ON public.recuperacao_materiais USING btree (lote_id);


--
-- Name: idx_recuperacao_materiais_operador_responsavel; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recuperacao_materiais_operador_responsavel ON public.recuperacao_materiais USING btree (operador_responsavel);


--
-- Name: idx_recuperacao_materiais_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recuperacao_materiais_produto_id ON public.recuperacao_materiais USING btree (produto_id);


--
-- Name: idx_recuperacao_materiais_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recuperacao_materiais_tenant_id ON public.recuperacao_materiais USING btree (tenant_id);


--
-- Name: idx_recuperacao_status_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recuperacao_status_created ON public.recuperacao_materiais USING btree (status, created_at DESC);


--
-- Name: idx_regras_ponto_pedido_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_regras_ponto_pedido_tenant_id ON public.regras_ponto_pedido USING btree (tenant_id);


--
-- Name: idx_relatorios_agendados_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_relatorios_agendados_tenant_id ON public.relatorios_agendados USING btree (tenant_id);


--
-- Name: idx_reorder_suggestions_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reorder_suggestions_product_id ON public.reorder_suggestions USING btree (product_id);


--
-- Name: idx_reorder_suggestions_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reorder_suggestions_tenant_id ON public.reorder_suggestions USING btree (tenant_id);


--
-- Name: idx_role_permissions_granted_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_role_permissions_granted_by ON public.role_permissions USING btree (granted_by);


--
-- Name: idx_role_permissions_permission; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_role_permissions_permission ON public.role_permissions USING btree (permission_id);


--
-- Name: idx_role_permissions_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_role_permissions_role ON public.role_permissions USING btree (role);


--
-- Name: idx_romaneio_itens_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneio_itens_lote_id ON public.romaneio_itens USING btree (lote_id);


--
-- Name: idx_romaneio_itens_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneio_itens_produto_id ON public.romaneio_itens USING btree (produto_id);


--
-- Name: idx_romaneio_itens_romaneio_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneio_itens_romaneio_id ON public.romaneio_itens USING btree (romaneio_id);


--
-- Name: idx_romaneio_itens_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneio_itens_tenant_id ON public.romaneio_itens USING btree (tenant_id);


--
-- Name: idx_romaneios_codigo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneios_codigo ON public.romaneios USING btree (codigo);


--
-- Name: idx_romaneios_responsavel_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneios_responsavel_id ON public.romaneios USING btree (responsavel_id);


--
-- Name: idx_romaneios_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_romaneios_tenant_id ON public.romaneios USING btree (tenant_id);


--
-- Name: idx_saved_filters_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_saved_filters_tenant_id ON public.saved_filters USING btree (tenant_id);


--
-- Name: idx_saved_filters_user_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_saved_filters_user_entity ON public.saved_filters USING btree (user_id, entity_type);


--
-- Name: idx_serial_numbers_lote; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_serial_numbers_lote ON public.serial_numbers USING btree (lote_id);


--
-- Name: idx_serial_numbers_posicao; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_serial_numbers_posicao ON public.serial_numbers USING btree (posicao_id) WHERE (posicao_id IS NOT NULL);


--
-- Name: idx_serial_numbers_posicao_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_serial_numbers_posicao_id ON public.serial_numbers USING btree (posicao_id);


--
-- Name: idx_serial_numbers_produto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_serial_numbers_produto ON public.serial_numbers USING btree (produto_id);


--
-- Name: idx_serial_numbers_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_serial_numbers_status ON public.serial_numbers USING btree (status);


--
-- Name: idx_serial_numbers_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_serial_numbers_tenant_id ON public.serial_numbers USING btree (tenant_id);


--
-- Name: idx_setores_checkpoint_lote_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_setores_checkpoint_lote_id ON public.setores_checkpoint USING btree (lote_id);


--
-- Name: idx_setores_checkpoint_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_setores_checkpoint_operador_id ON public.setores_checkpoint USING btree (operador_id);


--
-- Name: idx_setores_checkpoint_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_setores_checkpoint_produto_id ON public.setores_checkpoint USING btree (produto_id);


--
-- Name: idx_setores_checkpoint_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_setores_checkpoint_tenant_id ON public.setores_checkpoint USING btree (tenant_id);


--
-- Name: idx_shipments_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_shipments_tenant_id ON public.shipments USING btree (tenant_id);


--
-- Name: idx_stock_alerts_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_alerts_tenant_id ON public.stock_alerts USING btree (tenant_id);


--
-- Name: idx_stock_movements_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_movements_created_at ON public.stock_movements USING btree (created_at DESC);


--
-- Name: idx_stock_movements_product_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_movements_product_date ON public.stock_movements USING btree (product_id, created_at DESC);


--
-- Name: idx_stock_movements_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_movements_product_id ON public.stock_movements USING btree (product_id);


--
-- Name: idx_stock_movements_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_movements_tenant_id ON public.stock_movements USING btree (tenant_id);


--
-- Name: idx_streaks_historico_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_streaks_historico_tenant_id ON public.streaks_historico USING btree (tenant_id);


--
-- Name: idx_streaks_ranking; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_streaks_ranking ON public.streaks_usuarios USING btree (streak_atual DESC);


--
-- Name: idx_streaks_usuarios_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_streaks_usuarios_tenant_id ON public.streaks_usuarios USING btree (tenant_id);


--
-- Name: idx_suppliers_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_suppliers_tenant_id ON public.suppliers USING btree (tenant_id);


--
-- Name: idx_system_settings_updated_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_system_settings_updated_by ON public.system_settings USING btree (updated_by);


--
-- Name: idx_tarefas_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_created_at ON public.tarefas USING btree (created_at);


--
-- Name: idx_tarefas_onda_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_onda_id ON public.tarefas USING btree (onda_id);


--
-- Name: idx_tarefas_operador; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_operador ON public.tarefas USING btree (operador_id) WHERE (operador_id IS NOT NULL);


--
-- Name: idx_tarefas_operador_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_operador_id ON public.tarefas USING btree (operador_id);


--
-- Name: idx_tarefas_operador_status_updated; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_operador_status_updated ON public.tarefas USING btree (operador_id, status, updated_at DESC);


--
-- Name: idx_tarefas_pendentes; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_pendentes ON public.tarefas USING btree (operador_id, prioridade, created_at DESC) WHERE (status = ANY (ARRAY['pendente'::public.status_tarefa, 'em_andamento'::public.status_tarefa]));


--
-- Name: idx_tarefas_posicao_destino_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_posicao_destino_id ON public.tarefas USING btree (posicao_destino_id);


--
-- Name: idx_tarefas_posicao_origem_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_posicao_origem_id ON public.tarefas USING btree (posicao_origem_id);


--
-- Name: idx_tarefas_produto_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_produto_id ON public.tarefas USING btree (produto_id);


--
-- Name: idx_tarefas_status_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_status_created_at ON public.tarefas USING btree (status, created_at);


--
-- Name: idx_tarefas_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_tenant_id ON public.tarefas USING btree (tenant_id);


--
-- Name: idx_tarefas_warehouse; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tarefas_warehouse ON public.tarefas USING btree (warehouse_id);


--
-- Name: idx_tenant_members_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tenant_members_tenant ON public.tenant_members USING btree (tenant_id);


--
-- Name: idx_tenant_members_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tenant_members_user ON public.tenant_members USING btree (user_id);


--
-- Name: idx_triagem_reprovacoes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_triagem_reprovacoes_tenant_id ON public.triagem_reprovacoes USING btree (tenant_id);


--
-- Name: idx_trocas_devolucoes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_trocas_devolucoes_tenant_id ON public.trocas_devolucoes USING btree (tenant_id);


--
-- Name: idx_trocas_produto; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_trocas_produto ON public.trocas_devolucoes USING btree (produto_id);


--
-- Name: idx_user_devices_fingerprint; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_devices_fingerprint ON public.user_devices USING btree (device_fingerprint);


--
-- Name: idx_user_devices_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_devices_user_id ON public.user_devices USING btree (user_id);


--
-- Name: idx_user_roles_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_roles_tenant_id ON public.user_roles USING btree (tenant_id);


--
-- Name: idx_user_roles_user_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_roles_user_tenant ON public.user_roles USING btree (user_id, tenant_id);


--
-- Name: idx_versions_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_versions_date ON public.entity_versions USING btree (changed_at DESC);


--
-- Name: idx_versions_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_versions_entity ON public.entity_versions USING btree (entity_type, entity_id);


--
-- Name: idx_versions_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_versions_user ON public.entity_versions USING btree (changed_by);


--
-- Name: idx_webauthn_challenges_expires; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_webauthn_challenges_expires ON public.webauthn_challenges USING btree (expires_at);


--
-- Name: idx_webhook_events_source_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_webhook_events_source_created ON public.webhook_events USING btree (source, created_at DESC);


--
-- Name: idx_xp_historico_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_xp_historico_tenant_id ON public.xp_historico USING btree (tenant_id);


--
-- Name: idx_xp_historico_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_xp_historico_user_created ON public.xp_historico USING btree (user_id, created_at DESC);


--
-- Name: idx_xp_historico_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_xp_historico_user_id ON public.xp_historico USING btree (user_id);


--
-- Name: login_attempts_email_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX login_attempts_email_idx ON public.login_attempts USING btree (email);


--
-- Name: login_attempts_last_attempt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX login_attempts_last_attempt_idx ON public.login_attempts USING btree (last_attempt_at);


--
-- Name: mv_alertas_severidade_pk; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX mv_alertas_severidade_pk ON public.mv_alertas_severidade USING btree (dia, severidade, tipo, status);


--
-- Name: mv_audit_daily_dia; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX mv_audit_daily_dia ON public.mv_audit_daily USING btree (dia DESC);


--
-- Name: mv_audit_daily_pk; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX mv_audit_daily_pk ON public.mv_audit_daily USING btree (dia, entity_type, action);


--
-- Name: mv_notificacoes_tipo_pk; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX mv_notificacoes_tipo_pk ON public.mv_notificacoes_tipo USING btree (dia, tipo);


--
-- Name: trocas_devolucoes_item_ativo_uidx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX trocas_devolucoes_item_ativo_uidx ON public.trocas_devolucoes USING btree (tenant_id, pedido, COALESCE((produto_id)::text, sku, produto)) WHERE (status = ANY (ARRAY['aberto'::public.status_registro_td, 'em_analise'::public.status_registro_td, 'aprovado'::public.status_registro_td, 'em_transito'::public.status_registro_td]));


--
-- Name: uq_alertas_aberto_produto_tipo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_alertas_aberto_produto_tipo ON public.alertas_historico USING btree (tenant_id, produto_id, tipo) WHERE ((produto_id IS NOT NULL) AND (status = ANY (ARRAY['ativo'::public.status_alerta, 'reconhecido'::public.status_alerta])));


--
-- Name: INDEX uq_alertas_aberto_produto_tipo; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON INDEX public.uq_alertas_aberto_produto_tipo IS 'F091: no maximo um alerta aberto por (tenant, produto, tipo). Fecha a corrida entre rodadas do stock-alert.';


--
-- Name: uq_eventos_triagem_origem; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_eventos_triagem_origem ON public.eventos_triagem USING btree (triagem_origem_id) WHERE (triagem_origem_id IS NOT NULL);


--
-- Name: uq_saved_filters_user_entity_name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_saved_filters_user_entity_name ON public.saved_filters USING btree (user_id, entity_type, name);


--
-- Name: webhook_events_source_external_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX webhook_events_source_external_id_key ON public.webhook_events USING btree (source, external_id) WHERE (external_id IS NOT NULL);


--
-- Name: agv_devices agv_devices_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER agv_devices_updated BEFORE UPDATE ON public.agv_devices FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: agv_missions agv_missions_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER agv_missions_updated BEFORE UPDATE ON public.agv_missions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: eventos_triagem tr_eventos_triagem_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER tr_eventos_triagem_updated_at BEFORE UPDATE ON public.eventos_triagem FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: posicoes_estoque tr_log_posicao_status; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER tr_log_posicao_status AFTER UPDATE OF status ON public.posicoes_estoque FOR EACH ROW EXECUTE FUNCTION public.log_posicao_status_change();


--
-- Name: lotes tr_lotes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER tr_lotes_updated_at BEFORE UPDATE ON public.lotes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: posicoes_estoque tr_posicoes_estoque_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER tr_posicoes_estoque_updated_at BEFORE UPDATE ON public.posicoes_estoque FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: produtos tr_produtos_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER tr_produtos_updated_at BEFORE UPDATE ON public.produtos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: aprovacoes_movimentacao trg_aplicar_aprovacao_movimentacao; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_aplicar_aprovacao_movimentacao AFTER UPDATE ON public.aprovacoes_movimentacao FOR EACH ROW EXECUTE FUNCTION public.aplicar_aprovacao_movimentacao();


--
-- Name: armazens trg_armazens_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_armazens_updated_at BEFORE UPDATE ON public.armazens FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: ajustes_estoque trg_audit_ajustes_estoque; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_ajustes_estoque AFTER INSERT OR DELETE OR UPDATE ON public.ajustes_estoque FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_row_change();


--
-- Name: gamificacao_transacoes trg_audit_gamificacao_transacoes; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_gamificacao_transacoes AFTER INSERT OR DELETE OR UPDATE ON public.gamificacao_transacoes FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_row_change();


--
-- Name: orders trg_audit_orders; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_orders AFTER INSERT OR DELETE OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_row_change();


--
-- Name: categorias trg_categorias_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_categorias_updated_at BEFORE UPDATE ON public.categorias FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: clientes trg_clientes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_clientes_updated_at BEFORE UPDATE ON public.clientes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: estoque_posicao trg_estoque_posicao_fill_tenant; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_estoque_posicao_fill_tenant BEFORE INSERT ON public.estoque_posicao FOR EACH ROW EXECUTE FUNCTION public.tg_estoque_posicao_fill_tenant();


--
-- Name: estoque_posicao trg_estoque_posicao_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_estoque_posicao_version BEFORE UPDATE ON public.estoque_posicao FOR EACH ROW EXECUTE FUNCTION public.increment_version();


--
-- Name: inspecoes_qualidade trg_inspecao_rejeitada_marca_lote; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_inspecao_rejeitada_marca_lote AFTER INSERT ON public.inspecoes_qualidade FOR EACH ROW EXECUTE FUNCTION public.marcar_lote_inspecao_rejeitada();


--
-- Name: inventario_contagens trg_inventario_contagens_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_inventario_contagens_version BEFORE UPDATE ON public.inventario_contagens FOR EACH ROW EXECUTE FUNCTION public.increment_version();


--
-- Name: job_queue trg_job_queue_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_job_queue_updated_at BEFORE UPDATE ON public.job_queue FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: lotes trg_lotes_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_lotes_version BEFORE UPDATE ON public.lotes FOR EACH ROW EXECUTE FUNCTION public.increment_version();


--
-- Name: ondas_separacao trg_ondas_separacao_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_ondas_separacao_version BEFORE UPDATE ON public.ondas_separacao FOR EACH ROW EXECUTE FUNCTION public.increment_version();


--
-- Name: rastreamento_historico trg_rastreamento_fill_tenant; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_rastreamento_fill_tenant BEFORE INSERT ON public.rastreamento_historico FOR EACH ROW EXECUTE FUNCTION public.tg_rastreamento_fill_tenant();


--
-- Name: romaneio_itens trg_romaneio_item_lote_exclusivo; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_romaneio_item_lote_exclusivo BEFORE INSERT OR UPDATE OF romaneio_id, lote_id ON public.romaneio_itens FOR EACH ROW EXECUTE FUNCTION public.fn_romaneio_item_lote_exclusivo();


--
-- Name: romaneios trg_romaneios_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_romaneios_version BEFORE UPDATE ON public.romaneios FOR EACH ROW EXECUTE FUNCTION public.increment_version();


--
-- Name: saved_filters trg_saved_filters_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_saved_filters_updated_at BEFORE UPDATE ON public.saved_filters FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: serial_numbers trg_serial_numbers_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_serial_numbers_updated_at BEFORE UPDATE ON public.serial_numbers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: tenant_members trg_sync_member_role; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_sync_member_role AFTER INSERT OR UPDATE OF papel ON public.tenant_members FOR EACH ROW EXECUTE FUNCTION public.sync_member_role_to_user_roles();


--
-- Name: estoque_posicao trg_sync_posicao_status_por_saldo; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_sync_posicao_status_por_saldo AFTER INSERT OR DELETE OR UPDATE OF posicao_id, quantidade ON public.estoque_posicao FOR EACH ROW EXECUTE FUNCTION public.sync_posicao_status_por_saldo();


--
-- Name: system_settings trg_system_settings_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_system_settings_updated_at BEFORE UPDATE ON public.system_settings FOR EACH ROW EXECUTE FUNCTION public.set_system_settings_updated_at();


--
-- Name: tarefas trg_tarefas_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_tarefas_version BEFORE UPDATE ON public.tarefas FOR EACH ROW EXECUTE FUNCTION public.increment_version();


--
-- Name: tenants trg_tenants_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_tenants_updated_at BEFORE UPDATE ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: romaneios trg_valida_lotes_romaneio_ativacao; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_valida_lotes_romaneio_ativacao BEFORE INSERT OR UPDATE OF status ON public.romaneios FOR EACH ROW EXECUTE FUNCTION public.valida_lotes_romaneio_ativacao();


--
-- Name: produtos trg_versao_produtos; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_versao_produtos AFTER INSERT OR UPDATE ON public.produtos FOR EACH ROW EXECUTE FUNCTION public.registrar_versao_entidade();


--
-- Name: ajustes_estoque trigger_aplicar_ajuste_estoque; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_aplicar_ajuste_estoque AFTER UPDATE ON public.ajustes_estoque FOR EACH ROW WHEN ((old.status IS DISTINCT FROM new.status)) EXECUTE FUNCTION public.aplicar_ajuste_estoque();


--
-- Name: xp_historico trigger_conquistas_on_xp; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_conquistas_on_xp AFTER INSERT ON public.xp_historico FOR EACH ROW EXECUTE FUNCTION public.trigger_atualizar_conquistas();


--
-- Name: xp_historico trigger_desafios_on_xp; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_desafios_on_xp AFTER INSERT ON public.xp_historico FOR EACH ROW EXECUTE FUNCTION public.trigger_atualizar_desafios();


--
-- Name: lotes trigger_notificacao_lote_status; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_notificacao_lote_status AFTER UPDATE ON public.lotes FOR EACH ROW EXECUTE FUNCTION public.trigger_notificacao_recebimento();


--
-- Name: feature_flags trigger_tocar_feature_flag; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_tocar_feature_flag BEFORE UPDATE ON public.feature_flags FOR EACH ROW EXECUTE FUNCTION public.tocar_feature_flag();


--
-- Name: pagamentos trigger_touch_pagamentos; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_touch_pagamentos BEFORE UPDATE ON public.pagamentos FOR EACH ROW EXECUTE FUNCTION public.touch_pagamentos_updated_at();


--
-- Name: tarefas trigger_xp_on_tarefa_complete; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_xp_on_tarefa_complete AFTER INSERT OR UPDATE ON public.tarefas FOR EACH ROW EXECUTE FUNCTION public.trigger_xp_tarefa_completa();


--
-- Name: eventos_triagem trigger_xp_on_triagem_complete; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_xp_on_triagem_complete AFTER INSERT OR UPDATE ON public.eventos_triagem FOR EACH ROW EXECUTE FUNCTION public.trigger_xp_triagem_completa();


--
-- Name: ajustes_estoque update_ajustes_estoque_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_ajustes_estoque_updated_at BEFORE UPDATE ON public.ajustes_estoque FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: alertas_config update_alertas_config_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_alertas_config_updated_at BEFORE UPDATE ON public.alertas_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: alertas_historico update_alertas_historico_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_alertas_historico_updated_at BEFORE UPDATE ON public.alertas_historico FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: armazens update_armazens_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_armazens_updated_at BEFORE UPDATE ON public.armazens FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: categorias update_categorias_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_categorias_updated_at BEFORE UPDATE ON public.categorias FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: clientes update_clientes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_clientes_updated_at BEFORE UPDATE ON public.clientes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: comprovantes_entrega update_comprovantes_entrega_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_comprovantes_entrega_updated_at BEFORE UPDATE ON public.comprovantes_entrega FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: conquistas_usuarios update_conquistas_usuarios_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_conquistas_usuarios_updated_at BEFORE UPDATE ON public.conquistas_usuarios FOR EACH ROW EXECUTE FUNCTION public.update_gamificacao_updated_at();


--
-- Name: desafios_usuarios update_desafios_usuarios_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_desafios_usuarios_updated_at BEFORE UPDATE ON public.desafios_usuarios FOR EACH ROW EXECUTE FUNCTION public.update_gamificacao_updated_at();


--
-- Name: estoque_posicao update_estoque_posicao_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_estoque_posicao_updated_at BEFORE UPDATE ON public.estoque_posicao FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: gamificacao_usuarios update_gamificacao_usuarios_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_gamificacao_usuarios_updated_at BEFORE UPDATE ON public.gamificacao_usuarios FOR EACH ROW EXECUTE FUNCTION public.update_gamificacao_updated_at();


--
-- Name: inventario_ciclos update_inventario_ciclos_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_inventario_ciclos_updated_at BEFORE UPDATE ON public.inventario_ciclos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: inventario_contagens update_inventario_contagens_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_inventario_contagens_updated_at BEFORE UPDATE ON public.inventario_contagens FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: metas_kpi update_metas_kpi_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_metas_kpi_updated_at BEFORE UPDATE ON public.metas_kpi FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: metricas_operacionais update_metricas_operacionais_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_metricas_operacionais_updated_at BEFORE UPDATE ON public.metricas_operacionais FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: nfe_documents update_nfe_documents_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_nfe_documents_updated_at BEFORE UPDATE ON public.nfe_documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: ocorrencias_perda update_ocorrencias_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_ocorrencias_updated_at BEFORE UPDATE ON public.ocorrencias_perda FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: ondas_separacao update_ondas_separacao_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_ondas_separacao_updated_at BEFORE UPDATE ON public.ondas_separacao FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: orders update_orders_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: profiles update_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: quality_inspections update_quality_inspections_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_quality_inspections_updated_at BEFORE UPDATE ON public.quality_inspections FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: regras_ponto_pedido update_regras_ponto_pedido_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_regras_ponto_pedido_updated_at BEFORE UPDATE ON public.regras_ponto_pedido FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: romaneios update_romaneios_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_romaneios_updated_at BEFORE UPDATE ON public.romaneios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: serial_numbers update_serial_numbers_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_serial_numbers_updated_at BEFORE UPDATE ON public.serial_numbers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: streaks_usuarios update_streaks_usuarios_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_streaks_usuarios_updated_at BEFORE UPDATE ON public.streaks_usuarios FOR EACH ROW EXECUTE FUNCTION public.update_gamificacao_updated_at();


--
-- Name: tarefas update_tarefas_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_tarefas_updated_at BEFORE UPDATE ON public.tarefas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: trocas_devolucoes update_trocas_devolucoes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_trocas_devolucoes_updated_at BEFORE UPDATE ON public.trocas_devolucoes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: user_roles user_roles_auditoria; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER user_roles_auditoria AFTER INSERT OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.tg_user_roles_auditoria();


--
-- Name: user_roles user_roles_exige_admin; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER user_roles_exige_admin AFTER DELETE OR UPDATE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.tg_user_roles_exige_admin();


--
-- Name: agv_devices agv_devices_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_devices
    ADD CONSTRAINT agv_devices_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: agv_missions agv_missions_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_missions
    ADD CONSTRAINT agv_missions_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.agv_devices(id) ON DELETE SET NULL;


--
-- Name: agv_missions agv_missions_requested_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_missions
    ADD CONSTRAINT agv_missions_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: agv_missions agv_missions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agv_missions
    ADD CONSTRAINT agv_missions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: ajustes_estoque ajustes_estoque_aprovado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_aprovado_por_fkey FOREIGN KEY (aprovado_por) REFERENCES auth.users(id);


--
-- Name: ajustes_estoque ajustes_estoque_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: ajustes_estoque ajustes_estoque_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES auth.users(id);


--
-- Name: ajustes_estoque ajustes_estoque_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: ajustes_estoque ajustes_estoque_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: ajustes_estoque ajustes_estoque_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ajustes_estoque
    ADD CONSTRAINT ajustes_estoque_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: alertas_config alertas_config_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_config
    ADD CONSTRAINT alertas_config_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: alertas_historico alertas_historico_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: alertas_historico alertas_historico_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: alertas_historico alertas_historico_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: alertas_historico alertas_historico_reconhecido_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_reconhecido_por_fkey FOREIGN KEY (reconhecido_por) REFERENCES public.profiles(id);


--
-- Name: alertas_historico alertas_historico_resolvido_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_resolvido_por_fkey FOREIGN KEY (resolvido_por) REFERENCES public.profiles(id);


--
-- Name: alertas_historico alertas_historico_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alertas_historico
    ADD CONSTRAINT alertas_historico_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: analytics_events analytics_events_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);


--
-- Name: aprovacoes_movimentacao aprovacoes_movimentacao_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aprovacoes_movimentacao
    ADD CONSTRAINT aprovacoes_movimentacao_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: aprovacoes_movimentacao aprovacoes_movimentacao_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aprovacoes_movimentacao
    ADD CONSTRAINT aprovacoes_movimentacao_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: aprovacoes_movimentacao aprovacoes_movimentacao_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aprovacoes_movimentacao
    ADD CONSTRAINT aprovacoes_movimentacao_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: aprovacoes_movimentacao aprovacoes_movimentacao_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aprovacoes_movimentacao
    ADD CONSTRAINT aprovacoes_movimentacao_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: armazens armazens_responsavel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.armazens
    ADD CONSTRAINT armazens_responsavel_id_fkey FOREIGN KEY (responsavel_id) REFERENCES public.profiles(id) ON DELETE SET NULL;


--
-- Name: armazens armazens_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.armazens
    ADD CONSTRAINT armazens_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: audit_log audit_log_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: audit_log audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);


--
-- Name: cadastros_contatos cadastros_contatos_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cadastros_contatos
    ADD CONSTRAINT cadastros_contatos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: cadastros_parceiros cadastros_parceiros_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cadastros_parceiros
    ADD CONSTRAINT cadastros_parceiros_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: categorias categorias_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT categorias_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: checkpoints_zona checkpoints_zona_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkpoints_zona
    ADD CONSTRAINT checkpoints_zona_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: checkpoints_zona checkpoints_zona_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkpoints_zona
    ADD CONSTRAINT checkpoints_zona_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: checkpoints_zona checkpoints_zona_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkpoints_zona
    ADD CONSTRAINT checkpoints_zona_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: checkpoints_zona checkpoints_zona_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkpoints_zona
    ADD CONSTRAINT checkpoints_zona_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: clientes clientes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT clientes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: comprovantes_entrega comprovantes_entrega_romaneio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comprovantes_entrega
    ADD CONSTRAINT comprovantes_entrega_romaneio_id_fkey FOREIGN KEY (romaneio_id) REFERENCES public.romaneios(id);


--
-- Name: comprovantes_entrega comprovantes_entrega_romaneio_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comprovantes_entrega
    ADD CONSTRAINT comprovantes_entrega_romaneio_item_id_fkey FOREIGN KEY (romaneio_item_id) REFERENCES public.romaneio_itens(id);


--
-- Name: comprovantes_entrega comprovantes_entrega_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comprovantes_entrega
    ADD CONSTRAINT comprovantes_entrega_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: conquistas_definicoes conquistas_definicoes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_definicoes
    ADD CONSTRAINT conquistas_definicoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: conquistas_usuarios conquistas_usuarios_conquista_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_usuarios
    ADD CONSTRAINT conquistas_usuarios_conquista_id_fkey FOREIGN KEY (conquista_id) REFERENCES public.conquistas_definicoes(id) ON DELETE CASCADE;


--
-- Name: conquistas_usuarios conquistas_usuarios_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_usuarios
    ADD CONSTRAINT conquistas_usuarios_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: conquistas_usuarios conquistas_usuarios_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conquistas_usuarios
    ADD CONSTRAINT conquistas_usuarios_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: convites_usuario convites_usuario_convidado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.convites_usuario
    ADD CONSTRAINT convites_usuario_convidado_por_fkey FOREIGN KEY (convidado_por) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: custodia_transferencias custodia_transferencias_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custodia_transferencias
    ADD CONSTRAINT custodia_transferencias_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: custodia_transferencias custodia_transferencias_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custodia_transferencias
    ADD CONSTRAINT custodia_transferencias_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: custodia_transferencias custodia_transferencias_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.custodia_transferencias
    ADD CONSTRAINT custodia_transferencias_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: desafios_diarios desafios_diarios_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_diarios
    ADD CONSTRAINT desafios_diarios_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: desafios_usuarios desafios_usuarios_desafio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_usuarios
    ADD CONSTRAINT desafios_usuarios_desafio_id_fkey FOREIGN KEY (desafio_id) REFERENCES public.desafios_diarios(id) ON DELETE CASCADE;


--
-- Name: desafios_usuarios desafios_usuarios_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_usuarios
    ADD CONSTRAINT desafios_usuarios_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: desafios_usuarios desafios_usuarios_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.desafios_usuarios
    ADD CONSTRAINT desafios_usuarios_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: entity_versions entity_versions_changed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entity_versions
    ADD CONSTRAINT entity_versions_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: entity_versions entity_versions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entity_versions
    ADD CONSTRAINT entity_versions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: estoque_posicao estoque_posicao_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id) ON DELETE SET NULL;


--
-- Name: estoque_posicao estoque_posicao_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id) ON DELETE CASCADE;


--
-- Name: estoque_posicao estoque_posicao_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;


--
-- Name: estoque_posicao estoque_posicao_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: eventos_picking eventos_picking_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_picking
    ADD CONSTRAINT eventos_picking_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES public.profiles(id);


--
-- Name: eventos_picking eventos_picking_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_picking
    ADD CONSTRAINT eventos_picking_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: eventos_picking eventos_picking_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_picking
    ADD CONSTRAINT eventos_picking_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: eventos_picking eventos_picking_tarefa_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_picking
    ADD CONSTRAINT eventos_picking_tarefa_id_fkey FOREIGN KEY (tarefa_id) REFERENCES public.tarefas(id);


--
-- Name: eventos_picking eventos_picking_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_picking
    ADD CONSTRAINT eventos_picking_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: eventos_triagem eventos_triagem_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_triagem
    ADD CONSTRAINT eventos_triagem_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: eventos_triagem eventos_triagem_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_triagem
    ADD CONSTRAINT eventos_triagem_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES public.profiles(id);


--
-- Name: eventos_triagem eventos_triagem_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_triagem
    ADD CONSTRAINT eventos_triagem_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: eventos_triagem eventos_triagem_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_triagem
    ADD CONSTRAINT eventos_triagem_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: eventos_triagem eventos_triagem_triagem_origem_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos_triagem
    ADD CONSTRAINT eventos_triagem_triagem_origem_id_fkey FOREIGN KEY (triagem_origem_id) REFERENCES public.eventos_triagem(id);


--
-- Name: feature_flags feature_flags_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feature_flags
    ADD CONSTRAINT feature_flags_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: products fk_products_supplier; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT fk_products_supplier FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE SET NULL;


--
-- Name: fornecedor_scores fornecedor_scores_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fornecedor_scores
    ADD CONSTRAINT fornecedor_scores_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: gamificacao_loja gamificacao_loja_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_loja
    ADD CONSTRAINT gamificacao_loja_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: gamificacao_transacoes gamificacao_transacoes_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_transacoes
    ADD CONSTRAINT gamificacao_transacoes_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.gamificacao_loja(id);


--
-- Name: gamificacao_transacoes gamificacao_transacoes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_transacoes
    ADD CONSTRAINT gamificacao_transacoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: gamificacao_transacoes gamificacao_transacoes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_transacoes
    ADD CONSTRAINT gamificacao_transacoes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);


--
-- Name: gamificacao_usuarios gamificacao_usuarios_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_usuarios
    ADD CONSTRAINT gamificacao_usuarios_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: gamificacao_usuarios gamificacao_usuarios_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gamificacao_usuarios
    ADD CONSTRAINT gamificacao_usuarios_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: geo_whitelist geo_whitelist_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.geo_whitelist
    ADD CONSTRAINT geo_whitelist_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);


--
-- Name: inspecoes_qualidade inspecoes_qualidade_inspecionado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspecoes_qualidade
    ADD CONSTRAINT inspecoes_qualidade_inspecionado_por_fkey FOREIGN KEY (inspecionado_por) REFERENCES auth.users(id);


--
-- Name: inspecoes_qualidade inspecoes_qualidade_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspecoes_qualidade
    ADD CONSTRAINT inspecoes_qualidade_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id) ON DELETE CASCADE;


--
-- Name: inspecoes_qualidade inspecoes_qualidade_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspecoes_qualidade
    ADD CONSTRAINT inspecoes_qualidade_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: integration_logs integration_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integration_logs
    ADD CONSTRAINT integration_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: inventario_ciclos inventario_ciclos_responsavel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_ciclos
    ADD CONSTRAINT inventario_ciclos_responsavel_id_fkey FOREIGN KEY (responsavel_id) REFERENCES public.profiles(id);


--
-- Name: inventario_ciclos inventario_ciclos_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_ciclos
    ADD CONSTRAINT inventario_ciclos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: inventario_config inventario_config_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_config
    ADD CONSTRAINT inventario_config_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: inventario_config inventario_config_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_config
    ADD CONSTRAINT inventario_config_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.profiles(id);


--
-- Name: inventario_contagens inventario_contagens_ajustado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_ajustado_por_fkey FOREIGN KEY (ajustado_por) REFERENCES public.profiles(id);


--
-- Name: inventario_contagens inventario_contagens_ciclo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_ciclo_id_fkey FOREIGN KEY (ciclo_id) REFERENCES public.inventario_ciclos(id) ON DELETE CASCADE;


--
-- Name: inventario_contagens inventario_contagens_contado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_contado_por_fkey FOREIGN KEY (contado_por) REFERENCES public.profiles(id);


--
-- Name: inventario_contagens inventario_contagens_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: inventario_contagens inventario_contagens_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id) ON DELETE CASCADE;


--
-- Name: inventario_contagens inventario_contagens_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: inventario_contagens inventario_contagens_recontado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_recontado_por_fkey FOREIGN KEY (recontado_por) REFERENCES public.profiles(id);


--
-- Name: inventario_contagens inventario_contagens_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventario_contagens
    ADD CONSTRAINT inventario_contagens_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: inventory_lots inventory_lots_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_lots
    ADD CONSTRAINT inventory_lots_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: inventory_lots inventory_lots_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_lots
    ADD CONSTRAINT inventory_lots_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: ip_whitelist ip_whitelist_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ip_whitelist
    ADD CONSTRAINT ip_whitelist_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);


--
-- Name: job_queue job_queue_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_queue
    ADD CONSTRAINT job_queue_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: locations locations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: login_logs login_logs_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_logs
    ADD CONSTRAINT login_logs_device_id_fkey FOREIGN KEY (device_id) REFERENCES public.user_devices(id);


--
-- Name: lot_movements lot_movements_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lot_movements
    ADD CONSTRAINT lot_movements_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: lotes lotes_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes
    ADD CONSTRAINT lotes_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;


--
-- Name: lotes lotes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes
    ADD CONSTRAINT lotes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: lotes lotes_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes
    ADD CONSTRAINT lotes_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.armazens(id) ON DELETE SET NULL;


--
-- Name: mestres_sync_estado mestres_sync_estado_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mestres_sync_estado
    ADD CONSTRAINT mestres_sync_estado_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: metas_kpi metas_kpi_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metas_kpi
    ADD CONSTRAINT metas_kpi_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: metricas_dashboard metricas_dashboard_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_dashboard
    ADD CONSTRAINT metricas_dashboard_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: metricas_operacionais metricas_operacionais_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_operacionais
    ADD CONSTRAINT metricas_operacionais_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: nfe_documents nfe_documents_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_documents
    ADD CONSTRAINT nfe_documents_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: nfe_items nfe_items_nfe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_items
    ADD CONSTRAINT nfe_items_nfe_id_fkey FOREIGN KEY (nfe_id) REFERENCES public.nfe_documents(id) ON DELETE CASCADE;


--
-- Name: nfe_items nfe_items_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_items
    ADD CONSTRAINT nfe_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: notificacoes notificacoes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificacoes
    ADD CONSTRAINT notificacoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: ocorrencias_perda ocorrencias_perda_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocorrencias_perda
    ADD CONSTRAINT ocorrencias_perda_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: ocorrencias_perda ocorrencias_perda_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocorrencias_perda
    ADD CONSTRAINT ocorrencias_perda_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: ocorrencias_perda ocorrencias_perda_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocorrencias_perda
    ADD CONSTRAINT ocorrencias_perda_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: ocorrencias_perda ocorrencias_perda_ultima_custodia_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocorrencias_perda
    ADD CONSTRAINT ocorrencias_perda_ultima_custodia_id_fkey FOREIGN KEY (ultima_custodia_id) REFERENCES public.custodia_transferencias(id);


--
-- Name: ocorrencias_perda ocorrencias_perda_ultimo_checkpoint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocorrencias_perda
    ADD CONSTRAINT ocorrencias_perda_ultimo_checkpoint_id_fkey FOREIGN KEY (ultimo_checkpoint_id) REFERENCES public.checkpoints_zona(id);


--
-- Name: ondas_separacao ondas_separacao_responsavel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ondas_separacao
    ADD CONSTRAINT ondas_separacao_responsavel_id_fkey FOREIGN KEY (responsavel_id) REFERENCES public.profiles(id);


--
-- Name: ondas_separacao ondas_separacao_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ondas_separacao
    ADD CONSTRAINT ondas_separacao_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: order_items order_items_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: orders orders_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.clientes(id) ON DELETE SET NULL;


--
-- Name: orders orders_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: orders orders_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.armazens(id) ON DELETE SET NULL;


--
-- Name: password_reset_requests password_reset_requests_aprovado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_requests
    ADD CONSTRAINT password_reset_requests_aprovado_por_fkey FOREIGN KEY (aprovado_por) REFERENCES auth.users(id);


--
-- Name: password_reset_requests password_reset_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_requests
    ADD CONSTRAINT password_reset_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: posicao_status_log posicao_status_log_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicao_status_log
    ADD CONSTRAINT posicao_status_log_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES auth.users(id);


--
-- Name: posicao_status_log posicao_status_log_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicao_status_log
    ADD CONSTRAINT posicao_status_log_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id) ON DELETE CASCADE;


--
-- Name: posicao_status_log posicao_status_log_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicao_status_log
    ADD CONSTRAINT posicao_status_log_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: posicoes_estoque posicoes_estoque_bloqueado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicoes_estoque
    ADD CONSTRAINT posicoes_estoque_bloqueado_por_fkey FOREIGN KEY (bloqueado_por) REFERENCES auth.users(id);


--
-- Name: posicoes_estoque posicoes_estoque_reservado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicoes_estoque
    ADD CONSTRAINT posicoes_estoque_reservado_por_fkey FOREIGN KEY (reservado_por) REFERENCES auth.users(id);


--
-- Name: posicoes_estoque posicoes_estoque_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicoes_estoque
    ADD CONSTRAINT posicoes_estoque_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: posicoes_estoque posicoes_estoque_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posicoes_estoque
    ADD CONSTRAINT posicoes_estoque_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.armazens(id) ON DELETE SET NULL;


--
-- Name: products products_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: produtos produtos_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.produtos
    ADD CONSTRAINT produtos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.armazens(id);


--
-- Name: purchase_orders purchase_orders_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE RESTRICT;


--
-- Name: purchase_orders purchase_orders_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: quality_inspections quality_inspections_inspector_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quality_inspections
    ADD CONSTRAINT quality_inspections_inspector_id_fkey FOREIGN KEY (inspector_id) REFERENCES auth.users(id);


--
-- Name: quality_inspections quality_inspections_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quality_inspections
    ADD CONSTRAINT quality_inspections_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.produtos(id);


--
-- Name: quality_inspections quality_inspections_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quality_inspections
    ADD CONSTRAINT quality_inspections_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: rastreamento_historico rastreamento_historico_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rastreamento_historico
    ADD CONSTRAINT rastreamento_historico_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: rastreamento_historico rastreamento_historico_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rastreamento_historico
    ADD CONSTRAINT rastreamento_historico_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES public.profiles(id);


--
-- Name: rastreamento_historico rastreamento_historico_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rastreamento_historico
    ADD CONSTRAINT rastreamento_historico_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: rastreamento_historico rastreamento_historico_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rastreamento_historico
    ADD CONSTRAINT rastreamento_historico_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: rastreamento_historico rastreamento_historico_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rastreamento_historico
    ADD CONSTRAINT rastreamento_historico_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: receiving_items receiving_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receiving_items
    ADD CONSTRAINT receiving_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: receiving_items receiving_items_receiving_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receiving_items
    ADD CONSTRAINT receiving_items_receiving_id_fkey FOREIGN KEY (receiving_id) REFERENCES public.receivings(id);


--
-- Name: receiving_items receiving_items_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receiving_items
    ADD CONSTRAINT receiving_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: receivings receivings_purchase_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receivings
    ADD CONSTRAINT receivings_purchase_order_id_fkey FOREIGN KEY (purchase_order_id) REFERENCES public.purchase_orders(id);


--
-- Name: receivings receivings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.receivings
    ADD CONSTRAINT receivings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: recuperacao_materiais recuperacao_materiais_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacao_materiais
    ADD CONSTRAINT recuperacao_materiais_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: recuperacao_materiais recuperacao_materiais_operador_responsavel_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacao_materiais
    ADD CONSTRAINT recuperacao_materiais_operador_responsavel_fkey FOREIGN KEY (operador_responsavel) REFERENCES public.profiles(id);


--
-- Name: recuperacao_materiais recuperacao_materiais_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacao_materiais
    ADD CONSTRAINT recuperacao_materiais_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: recuperacao_materiais recuperacao_materiais_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recuperacao_materiais
    ADD CONSTRAINT recuperacao_materiais_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: regras_ponto_pedido regras_ponto_pedido_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regras_ponto_pedido
    ADD CONSTRAINT regras_ponto_pedido_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;


--
-- Name: regras_ponto_pedido regras_ponto_pedido_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regras_ponto_pedido
    ADD CONSTRAINT regras_ponto_pedido_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: relatorios_agendados relatorios_agendados_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.relatorios_agendados
    ADD CONSTRAINT relatorios_agendados_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: reorder_suggestions reorder_suggestions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reorder_suggestions
    ADD CONSTRAINT reorder_suggestions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: role_permissions role_permissions_granted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_granted_by_fkey FOREIGN KEY (granted_by) REFERENCES auth.users(id);


--
-- Name: role_permissions role_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE;


--
-- Name: romaneio_itens romaneio_itens_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneio_itens
    ADD CONSTRAINT romaneio_itens_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: romaneio_itens romaneio_itens_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneio_itens
    ADD CONSTRAINT romaneio_itens_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: romaneio_itens romaneio_itens_romaneio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneio_itens
    ADD CONSTRAINT romaneio_itens_romaneio_id_fkey FOREIGN KEY (romaneio_id) REFERENCES public.romaneios(id) ON DELETE CASCADE;


--
-- Name: romaneio_itens romaneio_itens_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneio_itens
    ADD CONSTRAINT romaneio_itens_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: romaneios romaneios_responsavel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneios
    ADD CONSTRAINT romaneios_responsavel_id_fkey FOREIGN KEY (responsavel_id) REFERENCES public.profiles(id);


--
-- Name: romaneios romaneios_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.romaneios
    ADD CONSTRAINT romaneios_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: saved_filters saved_filters_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_filters
    ADD CONSTRAINT saved_filters_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: serial_numbers serial_numbers_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.serial_numbers
    ADD CONSTRAINT serial_numbers_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id) ON DELETE CASCADE;


--
-- Name: serial_numbers serial_numbers_posicao_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.serial_numbers
    ADD CONSTRAINT serial_numbers_posicao_id_fkey FOREIGN KEY (posicao_id) REFERENCES public.posicoes_estoque(id) ON DELETE SET NULL;


--
-- Name: serial_numbers serial_numbers_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.serial_numbers
    ADD CONSTRAINT serial_numbers_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE CASCADE;


--
-- Name: serial_numbers serial_numbers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.serial_numbers
    ADD CONSTRAINT serial_numbers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: setores_checkpoint setores_checkpoint_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.setores_checkpoint
    ADD CONSTRAINT setores_checkpoint_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: setores_checkpoint setores_checkpoint_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.setores_checkpoint
    ADD CONSTRAINT setores_checkpoint_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES public.profiles(id);


--
-- Name: setores_checkpoint setores_checkpoint_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.setores_checkpoint
    ADD CONSTRAINT setores_checkpoint_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: setores_checkpoint setores_checkpoint_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.setores_checkpoint
    ADD CONSTRAINT setores_checkpoint_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: shipments shipments_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: stock_alerts stock_alerts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_alerts
    ADD CONSTRAINT stock_alerts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: stock_movements stock_movements_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;


--
-- Name: stock_movements stock_movements_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: streaks_historico streaks_historico_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_historico
    ADD CONSTRAINT streaks_historico_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: streaks_historico streaks_historico_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_historico
    ADD CONSTRAINT streaks_historico_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: streaks_usuarios streaks_usuarios_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_usuarios
    ADD CONSTRAINT streaks_usuarios_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: streaks_usuarios streaks_usuarios_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks_usuarios
    ADD CONSTRAINT streaks_usuarios_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: suppliers suppliers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: system_settings system_settings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES auth.users(id);


--
-- Name: tarefas tarefas_onda_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_onda_id_fkey FOREIGN KEY (onda_id) REFERENCES public.ondas_separacao(id) ON DELETE CASCADE;


--
-- Name: tarefas tarefas_operador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_operador_id_fkey FOREIGN KEY (operador_id) REFERENCES public.profiles(id);


--
-- Name: tarefas tarefas_posicao_destino_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_posicao_destino_id_fkey FOREIGN KEY (posicao_destino_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: tarefas tarefas_posicao_origem_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_posicao_origem_id_fkey FOREIGN KEY (posicao_origem_id) REFERENCES public.posicoes_estoque(id);


--
-- Name: tarefas tarefas_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id);


--
-- Name: tarefas tarefas_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: tarefas tarefas_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tarefas
    ADD CONSTRAINT tarefas_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.armazens(id) ON DELETE SET NULL;


--
-- Name: tenant_members tenant_members_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_members
    ADD CONSTRAINT tenant_members_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: triagem_reprovacoes triagem_reprovacoes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triagem_reprovacoes
    ADD CONSTRAINT triagem_reprovacoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: triagem_reprovacoes triagem_reprovacoes_triagem_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triagem_reprovacoes
    ADD CONSTRAINT triagem_reprovacoes_triagem_id_fkey FOREIGN KEY (triagem_id) REFERENCES public.eventos_triagem(id) ON DELETE CASCADE;


--
-- Name: trocas_devolucoes trocas_devolucoes_posicao_retorno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trocas_devolucoes
    ADD CONSTRAINT trocas_devolucoes_posicao_retorno_id_fkey FOREIGN KEY (posicao_retorno_id) REFERENCES public.posicoes_estoque(id) ON DELETE SET NULL;


--
-- Name: trocas_devolucoes trocas_devolucoes_posicao_substituto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trocas_devolucoes
    ADD CONSTRAINT trocas_devolucoes_posicao_substituto_id_fkey FOREIGN KEY (posicao_substituto_id) REFERENCES public.posicoes_estoque(id) ON DELETE SET NULL;


--
-- Name: trocas_devolucoes trocas_devolucoes_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trocas_devolucoes
    ADD CONSTRAINT trocas_devolucoes_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE SET NULL;


--
-- Name: trocas_devolucoes trocas_devolucoes_substituir_produto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trocas_devolucoes
    ADD CONSTRAINT trocas_devolucoes_substituir_produto_id_fkey FOREIGN KEY (substituir_produto_id) REFERENCES public.produtos(id) ON DELETE SET NULL;


--
-- Name: trocas_devolucoes trocas_devolucoes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trocas_devolucoes
    ADD CONSTRAINT trocas_devolucoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: user_roles user_roles_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: xp_historico xp_historico_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_historico
    ADD CONSTRAINT xp_historico_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE RESTRICT;


--
-- Name: xp_historico xp_historico_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_historico
    ADD CONSTRAINT xp_historico_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: eventos_triagem Admins and supervisors can delete triage; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can delete triage" ON public.eventos_triagem FOR DELETE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: alertas_historico Admins and supervisors can insert alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can insert alerts" ON public.alertas_historico FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: lotes Admins and supervisors can insert lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can insert lots" ON public.lotes FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: nfe_documents Admins and supervisors can insert nfe_documents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can insert nfe_documents" ON public.nfe_documents FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: posicoes_estoque Admins and supervisors can insert positions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can insert positions" ON public.posicoes_estoque FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: produtos Admins and supervisors can insert products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can insert products" ON public.produtos FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: trocas_devolucoes Admins and supervisors can insert trocas_devolucoes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can insert trocas_devolucoes" ON public.trocas_devolucoes FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: alertas_historico Admins and supervisors can manage alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage alerts" ON public.alertas_historico TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: custodia_transferencias Admins and supervisors can manage custody transfers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage custody transfers" ON public.custodia_transferencias TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: comprovantes_entrega Admins and supervisors can manage delivery proofs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage delivery proofs" ON public.comprovantes_entrega TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: ocorrencias_perda Admins and supervisors can manage incidents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage incidents" ON public.ocorrencias_perda TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: inventario_contagens Admins and supervisors can manage inventory counts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage inventory counts" ON public.inventario_contagens TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: inventario_ciclos Admins and supervisors can manage inventory cycles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage inventory cycles" ON public.inventario_ciclos TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: romaneio_itens Admins and supervisors can manage manifest items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage manifest items" ON public.romaneio_itens TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: romaneios Admins and supervisors can manage manifests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage manifests" ON public.romaneios TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: metricas_operacionais Admins and supervisors can manage metrics; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage metrics" ON public.metricas_operacionais TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: nfe_documents Admins and supervisors can manage nfe_documents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage nfe_documents" ON public.nfe_documents TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: nfe_items Admins and supervisors can manage nfe_items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage nfe_items" ON public.nfe_items TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: eventos_picking Admins and supervisors can manage picking events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage picking events" ON public.eventos_picking TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: posicoes_estoque Admins and supervisors can manage positions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage positions" ON public.posicoes_estoque TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: regras_ponto_pedido Admins and supervisors can manage reorder rules; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage reorder rules" ON public.regras_ponto_pedido TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: estoque_posicao Admins and supervisors can manage stock positions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage stock positions" ON public.estoque_posicao TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: tarefas Admins and supervisors can manage tasks; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage tasks" ON public.tarefas TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: rastreamento_historico Admins and supervisors can manage tracking history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage tracking history" ON public.rastreamento_historico TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: eventos_triagem Admins and supervisors can manage triage events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage triage events" ON public.eventos_triagem TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: triagem_reprovacoes Admins and supervisors can manage triage rejections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage triage rejections" ON public.triagem_reprovacoes TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: ondas_separacao Admins and supervisors can manage waves; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can manage waves" ON public.ondas_separacao TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: aprovacoes_movimentacao Admins and supervisors can update approvals; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can update approvals" ON public.aprovacoes_movimentacao FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: lotes Admins and supervisors can update lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can update lots" ON public.lotes FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: posicoes_estoque Admins and supervisors can update positions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can update positions" ON public.posicoes_estoque FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: produtos Admins and supervisors can update products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can update products" ON public.produtos FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: trocas_devolucoes Admins and supervisors can update trocas_devolucoes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can update trocas_devolucoes" ON public.trocas_devolucoes FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: ip_whitelist Admins and supervisors can view IP whitelist; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can view IP whitelist" ON public.ip_whitelist FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: nfe_documents Admins and supervisors can view nfe_documents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can view nfe_documents" ON public.nfe_documents FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: nfe_items Admins and supervisors can view nfe_items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can view nfe_items" ON public.nfe_items FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: role_permissions Admins and supervisors can view role permissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can view role permissions" ON public.role_permissions FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: relatorios_agendados Admins and supervisors can view scheduled reports; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins and supervisors can view scheduled reports" ON public.relatorios_agendados FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: quality_inspections Admins can delete inspections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can delete inspections" ON public.quality_inspections FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: user_roles Admins can delete roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: inventario_config Admins can insert config; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can insert config" ON public.inventario_config FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: user_roles Admins can insert roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: metas_kpi Admins can manage KPI targets; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage KPI targets" ON public.metas_kpi TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: alertas_config Admins can manage alertas_config; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage alertas_config" ON public.alertas_config TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: setores_checkpoint Admins can manage checkpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage checkpoints" ON public.setores_checkpoint TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: conquistas_definicoes Admins can manage conquistas; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage conquistas" ON public.conquistas_definicoes TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: desafios_diarios Admins can manage desafios; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage desafios" ON public.desafios_diarios TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: geo_whitelist Admins can manage geo_whitelist; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage geo_whitelist" ON public.geo_whitelist TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: ip_whitelist Admins can manage ip_whitelist; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage ip_whitelist" ON public.ip_whitelist TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: metricas_dashboard Admins can manage metrics dashboard; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage metrics dashboard" ON public.metricas_dashboard TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: permissions Admins can manage permissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage permissions" ON public.permissions TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: recuperacao_materiais Admins can manage recuperacao; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage recuperacao" ON public.recuperacao_materiais TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: role_permissions Admins can manage role_permissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage role_permissions" ON public.role_permissions TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: relatorios_agendados Admins can manage scheduled reports; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage scheduled reports" ON public.relatorios_agendados TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: fornecedor_scores Admins can manage supplier scores; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage supplier scores" ON public.fornecedor_scores TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: query_telemetry Admins can manage telemetry; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage telemetry" ON public.query_telemetry TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: inventario_config Admins can update config; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update config" ON public.inventario_config FOR UPDATE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: password_reset_requests Admins can update reset requests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update reset requests" ON public.password_reset_requests FOR UPDATE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: user_roles Admins can update roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update roles" ON public.user_roles FOR UPDATE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: job_queue Admins can view all jobs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all jobs" ON public.job_queue FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: login_attempts Admins can view login attempts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view login attempts" ON public.login_attempts FOR SELECT TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: agv_missions Admins deletam; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins deletam" ON public.agv_missions FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: db_health_snapshots Admins podem ver snapshots de saude; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins podem ver snapshots de saude" ON public.db_health_snapshots FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: agv_missions Admins/supervisores atualizam; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins/supervisores atualizam" ON public.agv_missions FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: agv_devices Admins/supervisores gerenciam AGVs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins/supervisores gerenciam AGVs" ON public.agv_devices TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: ajustes_estoque Ajustes são visíveis para admins e supervisores; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Ajustes são visíveis para admins e supervisores" ON public.ajustes_estoque FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: ajustes_estoque Apenas admins e supervisores podem atualizar status de ajuste; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Apenas admins e supervisores podem atualizar status de ajuste" ON public.ajustes_estoque FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: comprovantes_entrega Assigned drivers can view delivery proofs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Assigned drivers can view delivery proofs" ON public.comprovantes_entrega FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role) OR (EXISTS ( SELECT 1
   FROM public.romaneios r
  WHERE ((r.id = comprovantes_entrega.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid)))))));


--
-- Name: comprovantes_entrega Assigned users can insert delivery proofs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Assigned users can insert delivery proofs" ON public.comprovantes_entrega FOR INSERT TO authenticated WITH CHECK (((EXISTS ( SELECT 1
   FROM public.romaneios r
  WHERE ((r.id = comprovantes_entrega.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: agv_missions Autenticados criam missões; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Autenticados criam missões" ON public.agv_missions FOR INSERT TO authenticated WITH CHECK (((requested_by = auth.uid()) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: agv_missions Autenticados leem missões; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Autenticados leem missões" ON public.agv_missions FOR SELECT TO authenticated USING (true);


--
-- Name: posicao_status_log Authenticated can view status logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated can view status logs" ON public.posicao_status_log FOR SELECT TO authenticated USING (true);


--
-- Name: inventory_lots Authenticated read inventory_lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read inventory_lots" ON public.inventory_lots FOR SELECT TO authenticated USING (true);


--
-- Name: locations Authenticated read locations; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read locations" ON public.locations FOR SELECT TO authenticated USING (true);


--
-- Name: lot_movements Authenticated read lot_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read lot_movements" ON public.lot_movements FOR SELECT TO authenticated USING (true);


--
-- Name: products Authenticated read products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read products" ON public.products FOR SELECT TO authenticated USING (true);


--
-- Name: purchase_orders Authenticated read purchase_orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read purchase_orders" ON public.purchase_orders FOR SELECT TO authenticated USING (true);


--
-- Name: receiving_items Authenticated read receiving_items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read receiving_items" ON public.receiving_items FOR SELECT TO authenticated USING (true);


--
-- Name: receivings Authenticated read receivings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read receivings" ON public.receivings FOR SELECT TO authenticated USING (true);


--
-- Name: stock_movements Authenticated read stock_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated read stock_movements" ON public.stock_movements FOR SELECT TO authenticated USING (true);


--
-- Name: audit_log Authenticated users can create own audit logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can create own audit logs" ON public.audit_log FOR INSERT TO authenticated WITH CHECK (((auth.uid() IS NOT NULL) AND (user_id = auth.uid()) AND (user_email IS NULL) AND (user_nome IS NULL) AND (ip_address IS NULL) AND (user_agent IS NULL)));


--
-- Name: analytics_events Authenticated users can insert own analytics events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert own analytics events" ON public.analytics_events FOR INSERT TO authenticated WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));


--
-- Name: aprovacoes_movimentacao Authenticated users can insert own approvals; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert own approvals" ON public.aprovacoes_movimentacao FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = solicitante_id));


--
-- Name: checkpoints_zona Authenticated users can insert own checkpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert own checkpoints" ON public.checkpoints_zona FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = operador_id));


--
-- Name: query_telemetry Authenticated users can insert own telemetry; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can insert own telemetry" ON public.query_telemetry FOR INSERT TO authenticated WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));


--
-- Name: quality_inspections Authenticated users can read inspections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can read inspections" ON public.quality_inspections FOR SELECT TO authenticated USING (true);


--
-- Name: ocorrencias_perda Authenticated users can report incidents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can report incidents" ON public.ocorrencias_perda FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = reportado_por));


--
-- Name: desafios_diarios Authenticated users can view active daily challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can view active daily challenges" ON public.desafios_diarios FOR SELECT TO authenticated USING ((ativo = true));


--
-- Name: inventario_config Authenticated users can view config; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can view config" ON public.inventario_config FOR SELECT TO authenticated USING (true);


--
-- Name: lotes Authenticated users can view lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can view lots" ON public.lotes FOR SELECT TO authenticated USING (true);


--
-- Name: gamificacao_loja Authenticated users can view store; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can view store" ON public.gamificacao_loja FOR SELECT TO authenticated USING (true);


--
-- Name: suppliers Authenticated users can view suppliers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authenticated users can view suppliers" ON public.suppliers FOR SELECT TO authenticated USING (true);


--
-- Name: romaneio_itens Authorized users can view manifest items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Authorized users can view manifest items" ON public.romaneio_itens FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role) OR (EXISTS ( SELECT 1
   FROM public.romaneios r
  WHERE ((r.id = romaneio_itens.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid)))))));


--
-- Name: orders Gestão para supervisores e admins; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Gestão para supervisores e admins" ON public.orders TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: POLICY "Gestão para supervisores e admins" ON orders; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY "Gestão para supervisores e admins" ON public.orders IS 'Achado da 266: papel via public.has_role(); WITH CHECK explicito igual ao USING.';


--
-- Name: quality_inspections Inspectors and admins can update inspections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Inspectors and admins can update inspections" ON public.quality_inspections FOR UPDATE TO authenticated USING (((inspector_id = ( SELECT auth.uid() AS uid)) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK (((inspector_id = ( SELECT auth.uid() AS uid)) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: quality_inspections Inspectors create own inspections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Inspectors create own inspections" ON public.quality_inspections FOR INSERT TO authenticated WITH CHECK ((inspector_id = auth.uid()));


--
-- Name: user_roles Only admins can manage roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only admins can manage roles" ON public.user_roles TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)) WITH CHECK (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: audit_log Only service role can insert audit logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Only service role can insert audit logs" ON public.audit_log FOR INSERT TO service_role WITH CHECK (true);


--
-- Name: trocas_devolucoes Operadores podem inserir trocas; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operadores podem inserir trocas" ON public.trocas_devolucoes FOR INSERT TO authenticated WITH CHECK ((auth.uid() IS NOT NULL));


--
-- Name: triagem_reprovacoes Operators can add rejections to own open triage; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can add rejections to own open triage" ON public.triagem_reprovacoes FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1
   FROM public.eventos_triagem t
  WHERE ((t.id = triagem_reprovacoes.triagem_id) AND (t.operador_id = auth.uid()) AND (t.data_fim IS NULL)))));


--
-- Name: inventario_contagens Operators can insert and update own counts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can insert and update own counts" ON public.inventario_contagens FOR UPDATE TO authenticated USING (((contado_por = ( SELECT auth.uid() AS uid)) OR (recontado_por = ( SELECT auth.uid() AS uid))));


--
-- Name: inventario_contagens Operators can insert own counts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can insert own counts" ON public.inventario_contagens FOR INSERT TO authenticated WITH CHECK ((contado_por = auth.uid()));


--
-- Name: custodia_transferencias Operators can insert own custody transfers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can insert own custody transfers" ON public.custodia_transferencias FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = operador_origem_id));


--
-- Name: eventos_picking Operators can insert own picking events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can insert own picking events" ON public.eventos_picking FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = operador_id));


--
-- Name: eventos_triagem Operators can insert own triage events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can insert own triage events" ON public.eventos_triagem FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = operador_id));


--
-- Name: eventos_triagem Operators can update own open triage; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can update own open triage" ON public.eventos_triagem FOR UPDATE TO authenticated USING (((operador_id = auth.uid()) AND (data_fim IS NULL))) WITH CHECK ((operador_id = auth.uid()));


--
-- Name: POLICY "Operators can update own open triage" ON eventos_triagem; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY "Operators can update own open triage" ON public.eventos_triagem IS 'Etapa 043: operador conclui a propria triagem enquanto ela estiver em aberto.';


--
-- Name: tarefas Operators can update own tasks; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Operators can update own tasks" ON public.tarefas FOR UPDATE TO authenticated USING ((operador_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((operador_id = ( SELECT auth.uid() AS uid)));


--
-- Name: produtos Produtos: Leitura autenticados; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Produtos: Leitura autenticados" ON public.produtos FOR SELECT TO authenticated USING (true);


--
-- Name: ajustes_estoque Qualquer operador autenticado pode criar pedido de ajuste; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Qualquer operador autenticado pode criar pedido de ajuste" ON public.ajustes_estoque FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = operador_id));


--
-- Name: webauthn_challenges Service role can manage challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage challenges" ON public.webauthn_challenges TO service_role USING (true) WITH CHECK (true);


--
-- Name: passkey_credentials Service role can manage passkeys; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role can manage passkeys" ON public.passkey_credentials TO service_role USING (true) WITH CHECK (true);


--
-- Name: job_queue Service role manages job_queue; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Service role manages job_queue" ON public.job_queue TO service_role USING (true) WITH CHECK (true);


--
-- Name: ajustes_estoque Solicitante ve o proprio ajuste; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Solicitante ve o proprio ajuste" ON public.ajustes_estoque FOR SELECT TO authenticated USING ((auth.uid() = operador_id));


--
-- Name: checkpoints_zona Staff can view checkpoints; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff can view checkpoints" ON public.checkpoints_zona FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'operador'::public.app_role)));


--
-- Name: order_items Staff can view order items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff can view order items" ON public.order_items FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'operador'::public.app_role)));


--
-- Name: orders Staff can view orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff can view orders" ON public.orders FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'operador'::public.app_role)));


--
-- Name: inspecoes_qualidade Staff can view quality inspections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff can view quality inspections" ON public.inspecoes_qualidade FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'operador'::public.app_role)));


--
-- Name: inventory_lots Staff delete inventory_lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete inventory_lots" ON public.inventory_lots FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: locations Staff delete locations; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete locations" ON public.locations FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: lot_movements Staff delete lot_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete lot_movements" ON public.lot_movements FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: products Staff delete products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete products" ON public.products FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: purchase_orders Staff delete purchase_orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete purchase_orders" ON public.purchase_orders FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: receiving_items Staff delete receiving_items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete receiving_items" ON public.receiving_items FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: receivings Staff delete receivings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete receivings" ON public.receivings FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: stock_movements Staff delete stock_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete stock_movements" ON public.stock_movements FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: suppliers Staff delete suppliers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff delete suppliers" ON public.suppliers FOR DELETE TO authenticated USING (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role));


--
-- Name: inventory_lots Staff insert inventory_lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert inventory_lots" ON public.inventory_lots FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: locations Staff insert locations; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert locations" ON public.locations FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: lot_movements Staff insert lot_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert lot_movements" ON public.lot_movements FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: products Staff insert products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert products" ON public.products FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: purchase_orders Staff insert purchase_orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert purchase_orders" ON public.purchase_orders FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: receiving_items Staff insert receiving_items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert receiving_items" ON public.receiving_items FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: receivings Staff insert receivings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert receivings" ON public.receivings FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: stock_movements Staff insert stock_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert stock_movements" ON public.stock_movements FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: suppliers Staff insert suppliers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff insert suppliers" ON public.suppliers FOR INSERT TO authenticated WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: romaneios Staff or assigned driver can view romaneios; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff or assigned driver can view romaneios" ON public.romaneios FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR (responsavel_id = auth.uid())));


--
-- Name: custodia_transferencias Staff or involved operators can view custody transfers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff or involved operators can view custody transfers" ON public.custodia_transferencias FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR (operador_origem_id = auth.uid()) OR (operador_destino_id = auth.uid())));


--
-- Name: entity_versions Staff read entity_versions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff read entity_versions" ON public.entity_versions FOR SELECT TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: inventory_lots Staff update inventory_lots; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update inventory_lots" ON public.inventory_lots FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: locations Staff update locations; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update locations" ON public.locations FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: lot_movements Staff update lot_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update lot_movements" ON public.lot_movements FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: products Staff update products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update products" ON public.products FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: purchase_orders Staff update purchase_orders; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update purchase_orders" ON public.purchase_orders FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: receiving_items Staff update receiving_items; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update receiving_items" ON public.receiving_items FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: receivings Staff update receivings; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update receivings" ON public.receivings FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: stock_movements Staff update stock_movements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update stock_movements" ON public.stock_movements FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: suppliers Staff update suppliers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Staff update suppliers" ON public.suppliers FOR UPDATE TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: password_reset_requests Users can create own reset requests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create own reset requests" ON public.password_reset_requests FOR INSERT TO authenticated WITH CHECK (((( SELECT auth.uid() AS uid) = user_id) AND (user_email = (( SELECT users.email
   FROM auth.users
  WHERE (users.id = ( SELECT auth.uid() AS uid))))::text)));


--
-- Name: passkey_credentials Users can delete their own passkeys; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own passkeys" ON public.passkey_credentials FOR DELETE TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: notificacoes Users can insert own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert own notifications" ON public.notificacoes FOR INSERT TO authenticated WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));


--
-- Name: rastreamento_historico Users can insert own tracking history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert own tracking history" ON public.rastreamento_historico FOR INSERT TO authenticated WITH CHECK ((operador_id = ( SELECT auth.uid() AS uid)));


--
-- Name: saved_filters Users can manage own saved filters; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can manage own saved filters" ON public.saved_filters TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: user_devices Users can manage their own devices; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can manage their own devices" ON public.user_devices TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: webauthn_challenges Users can only delete their own challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can only delete their own challenges" ON public.webauthn_challenges FOR DELETE TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: webauthn_challenges Users can only insert their own challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can only insert their own challenges" ON public.webauthn_challenges FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: webauthn_challenges Users can only see their own challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can only see their own challenges" ON public.webauthn_challenges FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: notificacoes Users can read own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can read own notifications" ON public.notificacoes FOR SELECT TO authenticated USING (((user_id = ( SELECT auth.uid() AS uid)) OR ((user_id IS NULL) AND (public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)))));


--
-- Name: webauthn_challenges Users can read own unexpired challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can read own unexpired challenges" ON public.webauthn_challenges FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) AND (expires_at > now())));


--
-- Name: saved_filters Users can read shared saved filters; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can read shared saved filters" ON public.saved_filters FOR SELECT TO authenticated USING ((is_shared = true));


--
-- Name: analytics_events Users can read their own analytics events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can read their own analytics events" ON public.analytics_events FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)));


--
-- Name: notificacoes Users can update their own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own notifications" ON public.notificacoes FOR UPDATE TO authenticated USING ((user_id = ( SELECT auth.uid() AS uid)));


--
-- Name: profiles Users can update their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING ((( SELECT auth.uid() AS uid) = id)) WITH CHECK ((( SELECT auth.uid() AS uid) = id));


--
-- Name: conquistas_usuarios Users can view own achievements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own achievements" ON public.conquistas_usuarios FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: gamificacao_usuarios Users can view own gamification data; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own gamification data" ON public.gamificacao_usuarios FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: streaks_usuarios Users can view own streaks; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own streaks" ON public.streaks_usuarios FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: query_telemetry Users can view own telemetry; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view own telemetry" ON public.query_telemetry FOR SELECT TO authenticated USING ((user_id = ( SELECT auth.uid() AS uid)));


--
-- Name: produtos Users can view products; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view products" ON public.produtos FOR SELECT TO authenticated USING (true);


--
-- Name: aprovacoes_movimentacao Users can view relevant approvals; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view relevant approvals" ON public.aprovacoes_movimentacao FOR SELECT TO authenticated USING (((solicitante_id = ( SELECT auth.uid() AS uid)) OR (aprovador_id = ( SELECT auth.uid() AS uid)) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: ocorrencias_perda Users can view relevant incidents; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view relevant incidents" ON public.ocorrencias_perda FOR SELECT TO authenticated USING (((reportado_por = ( SELECT auth.uid() AS uid)) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: trocas_devolucoes Users can view relevant trocas_devolucoes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view relevant trocas_devolucoes" ON public.trocas_devolucoes FOR SELECT TO authenticated USING (((aberto_por = ( SELECT auth.uid() AS uid)) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: xp_historico Users can view their own XP history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own XP history" ON public.xp_historico FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: desafios_usuarios Users can view their own challenge progress; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own challenge progress" ON public.desafios_usuarios FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: user_devices Users can view their own devices; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own devices" ON public.user_devices FOR SELECT TO authenticated USING ((auth.uid() = user_id));


--
-- Name: login_logs Users can view their own login logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own login logs" ON public.login_logs FOR SELECT TO authenticated USING (((auth.uid() = user_id) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: passkey_credentials Users can view their own passkeys; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own passkeys" ON public.passkey_credentials FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: streaks_historico Users can view their own streak history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own streak history" ON public.streaks_historico FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: notificacoes Users create own notifications or staff broadcast; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users create own notifications or staff broadcast" ON public.notificacoes FOR INSERT TO authenticated WITH CHECK (((user_id = auth.uid()) OR ((user_id IS NULL) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))));


--
-- Name: audit_log Usuario autenticado insere a propria auditoria; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuario autenticado insere a propria auditoria" ON public.audit_log FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));


--
-- Name: inspecoes_qualidade Usuários inserem inspeções próprias; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuários inserem inspeções próprias" ON public.inspecoes_qualidade FOR INSERT TO authenticated WITH CHECK ((inspecionado_por = auth.uid()));


--
-- Name: posicao_status_log Usuários inserem logs de posição próprios; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuários inserem logs de posição próprios" ON public.posicao_status_log FOR INSERT TO authenticated WITH CHECK (((operador_id = auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: desafios_usuarios Usuários podem atualizar seus próprios desafios; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuários podem atualizar seus próprios desafios" ON public.desafios_usuarios FOR UPDATE TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: gamificacao_transacoes Usuários podem comprar itens; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuários podem comprar itens" ON public.gamificacao_transacoes FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: desafios_usuarios Usuários podem ver seus próprios desafios; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuários podem ver seus próprios desafios" ON public.desafios_usuarios FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: gamificacao_transacoes Usuários veem suas próprias transações; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Usuários veem suas próprias transações" ON public.gamificacao_transacoes FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));


--
-- Name: audit_log View own or admin audit logs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "View own or admin audit logs" ON public.audit_log FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)));


--
-- Name: password_reset_requests View own or admin reset requests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "View own or admin reset requests" ON public.password_reset_requests FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)));


--
-- Name: user_roles View own or admin roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "View own or admin roles" ON public.user_roles FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = user_id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)));


--
-- Name: profiles View own or staff profiles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "View own or staff profiles" ON public.profiles FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = id) OR public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role)));


--
-- Name: agv_devices; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.agv_devices ENABLE ROW LEVEL SECURITY;

--
-- Name: agv_missions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.agv_missions ENABLE ROW LEVEL SECURITY;

--
-- Name: ajustes_estoque; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ajustes_estoque ENABLE ROW LEVEL SECURITY;

--
-- Name: alertas_config; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.alertas_config ENABLE ROW LEVEL SECURITY;

--
-- Name: alertas_historico; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.alertas_historico ENABLE ROW LEVEL SECURITY;

--
-- Name: analytics_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

--
-- Name: aprovacoes_movimentacao; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.aprovacoes_movimentacao ENABLE ROW LEVEL SECURITY;

--
-- Name: armazens; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.armazens ENABLE ROW LEVEL SECURITY;

--
-- Name: armazens armazens_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY armazens_delete ON public.armazens FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: armazens armazens_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY armazens_insert ON public.armazens FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: armazens armazens_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY armazens_select ON public.armazens FOR SELECT TO authenticated USING (true);


--
-- Name: armazens armazens_select_all; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY armazens_select_all ON public.armazens FOR SELECT TO authenticated USING (true);


--
-- Name: armazens armazens_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY armazens_update ON public.armazens FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: audit_log; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

--
-- Name: audit_log audit_log_select_por_tenant; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY audit_log_select_por_tenant ON public.audit_log FOR SELECT TO authenticated USING ((tenant_id = public.effective_tenant_id()));


--
-- Name: cadastros_contatos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cadastros_contatos ENABLE ROW LEVEL SECURITY;

--
-- Name: cadastros_contatos cadastros_contatos_select_logado; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY cadastros_contatos_select_logado ON public.cadastros_contatos FOR SELECT TO authenticated USING ((auth.uid() IS NOT NULL));


--
-- Name: cadastros_parceiros; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cadastros_parceiros ENABLE ROW LEVEL SECURITY;

--
-- Name: cadastros_parceiros cadastros_parceiros_select_logado; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY cadastros_parceiros_select_logado ON public.cadastros_parceiros FOR SELECT TO authenticated USING ((auth.uid() IS NOT NULL));


--
-- Name: categorias; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;

--
-- Name: categorias categorias_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY categorias_delete ON public.categorias FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: categorias categorias_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY categorias_insert ON public.categorias FOR INSERT TO authenticated WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: categorias categorias_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY categorias_select ON public.categorias FOR SELECT TO authenticated USING (true);


--
-- Name: categorias categorias_select_all; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY categorias_select_all ON public.categorias FOR SELECT TO authenticated USING (true);


--
-- Name: categorias categorias_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY categorias_update ON public.categorias FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: checkpoints_zona; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.checkpoints_zona ENABLE ROW LEVEL SECURITY;

--
-- Name: clientes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;

--
-- Name: clientes clientes_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY clientes_delete ON public.clientes FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: clientes clientes_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY clientes_insert ON public.clientes FOR INSERT TO authenticated WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: clientes clientes_select_staff; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY clientes_select_staff ON public.clientes FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: clientes clientes_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY clientes_update ON public.clientes FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: colaboradores_espelho; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.colaboradores_espelho ENABLE ROW LEVEL SECURITY;

--
-- Name: colaboradores_espelho colaboradores_espelho_select_gestao; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY colaboradores_espelho_select_gestao ON public.colaboradores_espelho FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: POLICY colaboradores_espelho_select_gestao ON colaboradores_espelho; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY colaboradores_espelho_select_gestao ON public.colaboradores_espelho IS 'Achado da 266: papel via public.has_role(), que aplica o filtro por tenant.';


--
-- Name: comprovantes_entrega; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.comprovantes_entrega ENABLE ROW LEVEL SECURITY;

--
-- Name: conquistas_definicoes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.conquistas_definicoes ENABLE ROW LEVEL SECURITY;

--
-- Name: conquistas_usuarios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.conquistas_usuarios ENABLE ROW LEVEL SECURITY;

--
-- Name: convites_usuario; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.convites_usuario ENABLE ROW LEVEL SECURITY;

--
-- Name: convites_usuario convites_usuario_escrita_admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY convites_usuario_escrita_admin ON public.convites_usuario TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: convites_usuario convites_usuario_leitura; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY convites_usuario_leitura ON public.convites_usuario FOR SELECT TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR (lower(email) = lower(COALESCE((auth.jwt() ->> 'email'::text), ''::text)))));


--
-- Name: custodia_transferencias; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.custodia_transferencias ENABLE ROW LEVEL SECURITY;

--
-- Name: db_health_snapshots; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.db_health_snapshots ENABLE ROW LEVEL SECURITY;

--
-- Name: desafios_diarios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.desafios_diarios ENABLE ROW LEVEL SECURITY;

--
-- Name: desafios_usuarios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.desafios_usuarios ENABLE ROW LEVEL SECURITY;

--
-- Name: entity_versions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.entity_versions ENABLE ROW LEVEL SECURITY;

--
-- Name: estoque_posicao; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.estoque_posicao ENABLE ROW LEVEL SECURITY;

--
-- Name: eventos_picking; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.eventos_picking ENABLE ROW LEVEL SECURITY;

--
-- Name: eventos_triagem; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.eventos_triagem ENABLE ROW LEVEL SECURITY;

--
-- Name: feature_flags; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

--
-- Name: feature_flags feature_flags_atualizacao; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY feature_flags_atualizacao ON public.feature_flags FOR UPDATE TO authenticated USING (public.is_tenant_admin(public.effective_tenant_id(), auth.uid())) WITH CHECK (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()));


--
-- Name: feature_flags feature_flags_exclusao; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY feature_flags_exclusao ON public.feature_flags FOR DELETE TO authenticated USING (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()));


--
-- Name: feature_flags feature_flags_insercao; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY feature_flags_insercao ON public.feature_flags FOR INSERT TO authenticated WITH CHECK (public.is_tenant_admin(public.effective_tenant_id(), auth.uid()));


--
-- Name: feature_flags feature_flags_leitura; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY feature_flags_leitura ON public.feature_flags FOR SELECT TO authenticated USING (true);


--
-- Name: lotes filial_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY filial_isolation ON public.lotes AS RESTRICTIVE TO authenticated USING (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))) WITH CHECK (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: orders filial_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY filial_isolation ON public.orders AS RESTRICTIVE TO authenticated USING (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))) WITH CHECK (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: posicoes_estoque filial_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY filial_isolation ON public.posicoes_estoque AS RESTRICTIVE TO authenticated USING (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))) WITH CHECK (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: tarefas filial_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY filial_isolation ON public.tarefas AS RESTRICTIVE TO authenticated USING (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))) WITH CHECK (((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: fornecedor_scores; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.fornecedor_scores ENABLE ROW LEVEL SECURITY;

--
-- Name: gamificacao_loja; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.gamificacao_loja ENABLE ROW LEVEL SECURITY;

--
-- Name: gamificacao_transacoes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.gamificacao_transacoes ENABLE ROW LEVEL SECURITY;

--
-- Name: gamificacao_usuarios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.gamificacao_usuarios ENABLE ROW LEVEL SECURITY;

--
-- Name: geo_whitelist; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.geo_whitelist ENABLE ROW LEVEL SECURITY;

--
-- Name: inspecoes_qualidade; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.inspecoes_qualidade ENABLE ROW LEVEL SECURITY;

--
-- Name: integration_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.integration_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: integration_logs integration_logs_read_admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY integration_logs_read_admin ON public.integration_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: POLICY integration_logs_read_admin ON integration_logs; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY integration_logs_read_admin ON public.integration_logs IS 'Etapa 090/F674: leitura dos logs de integracao restrita a admin (payload traz dado pessoal de terceiro).';


--
-- Name: inventario_ciclos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.inventario_ciclos ENABLE ROW LEVEL SECURITY;

--
-- Name: inventario_config; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.inventario_config ENABLE ROW LEVEL SECURITY;

--
-- Name: inventario_contagens; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.inventario_contagens ENABLE ROW LEVEL SECURITY;

--
-- Name: inventory_lots; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.inventory_lots ENABLE ROW LEVEL SECURITY;

--
-- Name: ip_whitelist; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ip_whitelist ENABLE ROW LEVEL SECURITY;

--
-- Name: job_queue; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.job_queue ENABLE ROW LEVEL SECURITY;

--
-- Name: locations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

--
-- Name: login_attempts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

--
-- Name: login_attempts login_attempts_deny_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_deny_delete ON public.login_attempts AS RESTRICTIVE FOR DELETE TO authenticated USING (false);


--
-- Name: login_attempts login_attempts_deny_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_deny_insert ON public.login_attempts AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (false);


--
-- Name: login_attempts login_attempts_deny_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_deny_update ON public.login_attempts AS RESTRICTIVE FOR UPDATE TO authenticated USING (false) WITH CHECK (false);


--
-- Name: login_attempts login_attempts_sem_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_sem_delete ON public.login_attempts AS RESTRICTIVE FOR DELETE TO authenticated, anon USING (false);


--
-- Name: login_attempts login_attempts_sem_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_sem_insert ON public.login_attempts AS RESTRICTIVE FOR INSERT TO authenticated, anon WITH CHECK (false);


--
-- Name: login_attempts login_attempts_sem_select_anon; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_sem_select_anon ON public.login_attempts AS RESTRICTIVE FOR SELECT TO anon USING (false);


--
-- Name: login_attempts login_attempts_sem_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY login_attempts_sem_update ON public.login_attempts AS RESTRICTIVE FOR UPDATE TO authenticated, anon USING (false);


--
-- Name: login_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.login_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: lot_movements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.lot_movements ENABLE ROW LEVEL SECURITY;

--
-- Name: lot_movements lot_movements_sem_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY lot_movements_sem_delete ON public.lot_movements AS RESTRICTIVE FOR DELETE TO authenticated, anon USING (false);


--
-- Name: lotes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.lotes ENABLE ROW LEVEL SECURITY;

--
-- Name: mestres_sync_estado; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.mestres_sync_estado ENABLE ROW LEVEL SECURITY;

--
-- Name: metas_kpi; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.metas_kpi ENABLE ROW LEVEL SECURITY;

--
-- Name: metricas_dashboard; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.metricas_dashboard ENABLE ROW LEVEL SECURITY;

--
-- Name: metricas_operacionais; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.metricas_operacionais ENABLE ROW LEVEL SECURITY;

--
-- Name: nfe_documents; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.nfe_documents ENABLE ROW LEVEL SECURITY;

--
-- Name: nfe_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.nfe_items ENABLE ROW LEVEL SECURITY;

--
-- Name: notificacoes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

--
-- Name: ocorrencias_perda; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ocorrencias_perda ENABLE ROW LEVEL SECURITY;

--
-- Name: ondas_separacao; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ondas_separacao ENABLE ROW LEVEL SECURITY;

--
-- Name: order_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

--
-- Name: orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

--
-- Name: pagamentos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

--
-- Name: pagamentos pagamentos_escrita_gestor; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY pagamentos_escrita_gestor ON public.pagamentos TO authenticated USING ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) AND (tenant_id = public.effective_tenant_id()))) WITH CHECK ((public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) AND (tenant_id = public.effective_tenant_id())));


--
-- Name: pagamentos pagamentos_leitura_autenticada; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY pagamentos_leitura_autenticada ON public.pagamentos FOR SELECT TO authenticated USING (((tenant_id = public.effective_tenant_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: passkey_credentials; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.passkey_credentials ENABLE ROW LEVEL SECURITY;

--
-- Name: password_reset_requests; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.password_reset_requests ENABLE ROW LEVEL SECURITY;

--
-- Name: permissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;

--
-- Name: posicao_status_log; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posicao_status_log ENABLE ROW LEVEL SECURITY;

--
-- Name: posicoes_estoque; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posicoes_estoque ENABLE ROW LEVEL SECURITY;

--
-- Name: products; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

--
-- Name: produtos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;

--
-- Name: produtos produtos_delete_admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY produtos_delete_admin ON public.produtos FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: POLICY produtos_delete_admin ON produtos; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY produtos_delete_admin ON public.produtos IS 'F471: exclusao de produto restrita a admin. Sem policy de DELETE o PostgREST devolve 204 apagando 0 linha.';


--
-- Name: produtos_sync_estado; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.produtos_sync_estado ENABLE ROW LEVEL SECURITY;

--
-- Name: produtos_sync_estado produtos_sync_estado_leitura; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY produtos_sync_estado_leitura ON public.produtos_sync_estado FOR SELECT TO authenticated USING (true);


--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles profiles_tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY profiles_tenant_isolation ON public.profiles AS RESTRICTIVE TO authenticated USING (((id = auth.uid()) OR public.is_tenant_member(public.effective_tenant_id(), id) OR (NOT (EXISTS ( SELECT 1
   FROM public.tenant_members tm
  WHERE (tm.user_id = profiles.id)))))) WITH CHECK (((id = auth.uid()) OR public.is_tenant_member(public.effective_tenant_id(), id) OR (NOT (EXISTS ( SELECT 1
   FROM public.tenant_members tm
  WHERE (tm.user_id = profiles.id))))));


--
-- Name: POLICY profiles_tenant_isolation ON profiles; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY profiles_tenant_isolation ON public.profiles IS 'RESTRICTIVE (etapa 050): admin/supervisor de outro tenant deixa de ler o profile. Proprio profile e usuario sem vinculo continuam visiveis.';


--
-- Name: profiles profiles_update_self; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY profiles_update_self ON public.profiles FOR UPDATE TO authenticated USING ((id = auth.uid())) WITH CHECK ((id = auth.uid()));


--
-- Name: purchase_orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;

--
-- Name: quality_inspections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.quality_inspections ENABLE ROW LEVEL SECURITY;

--
-- Name: query_telemetry; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.query_telemetry ENABLE ROW LEVEL SECURITY;

--
-- Name: rastreamento_historico; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.rastreamento_historico ENABLE ROW LEVEL SECURITY;

--
-- Name: receiving_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.receiving_items ENABLE ROW LEVEL SECURITY;

--
-- Name: receivings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.receivings ENABLE ROW LEVEL SECURITY;

--
-- Name: recuperacao_materiais; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.recuperacao_materiais ENABLE ROW LEVEL SECURITY;

--
-- Name: regras_ponto_pedido; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.regras_ponto_pedido ENABLE ROW LEVEL SECURITY;

--
-- Name: relatorios_agendados; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.relatorios_agendados ENABLE ROW LEVEL SECURITY;

--
-- Name: reorder_suggestions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.reorder_suggestions ENABLE ROW LEVEL SECURITY;

--
-- Name: reorder_suggestions reorder_suggestions_escrita_por_papel; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY reorder_suggestions_escrita_por_papel ON public.reorder_suggestions TO authenticated USING (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))) WITH CHECK (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))));


--
-- Name: role_permissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

--
-- Name: romaneio_itens; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.romaneio_itens ENABLE ROW LEVEL SECURITY;

--
-- Name: romaneios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.romaneios ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_filters; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.saved_filters ENABLE ROW LEVEL SECURITY;

--
-- Name: serial_numbers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.serial_numbers ENABLE ROW LEVEL SECURITY;

--
-- Name: serial_numbers serial_numbers_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY serial_numbers_delete ON public.serial_numbers FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: serial_numbers serial_numbers_delete_admin_supervisor; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY serial_numbers_delete_admin_supervisor ON public.serial_numbers FOR DELETE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: serial_numbers serial_numbers_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY serial_numbers_insert ON public.serial_numbers FOR INSERT TO authenticated WITH CHECK ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'operador'::public.app_role)));


--
-- Name: serial_numbers serial_numbers_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY serial_numbers_select ON public.serial_numbers FOR SELECT TO authenticated USING (true);


--
-- Name: serial_numbers serial_numbers_select_all; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY serial_numbers_select_all ON public.serial_numbers FOR SELECT TO authenticated USING (true);


--
-- Name: serial_numbers serial_numbers_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY serial_numbers_update ON public.serial_numbers FOR UPDATE TO authenticated USING ((public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)));


--
-- Name: setores_checkpoint; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.setores_checkpoint ENABLE ROW LEVEL SECURITY;

--
-- Name: shipments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;

--
-- Name: shipments shipments_delete_admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY shipments_delete_admin ON public.shipments FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: shipments shipments_insert_tenant; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY shipments_insert_tenant ON public.shipments FOR INSERT TO authenticated WITH CHECK (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'operador'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'admin'::public.app_role))));


--
-- Name: shipments shipments_select_authenticated; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY shipments_select_authenticated ON public.shipments FOR SELECT TO authenticated USING (true);


--
-- Name: shipments shipments_update_tenant; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY shipments_update_tenant ON public.shipments FOR UPDATE TO authenticated USING (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'operador'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'admin'::public.app_role)))) WITH CHECK (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'operador'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'admin'::public.app_role))));


--
-- Name: stock_alerts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.stock_alerts ENABLE ROW LEVEL SECURITY;

--
-- Name: stock_alerts stock_alerts_escrita_por_papel; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY stock_alerts_escrita_por_papel ON public.stock_alerts TO authenticated USING (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))) WITH CHECK (((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))));


--
-- Name: stock_movements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

--
-- Name: stock_movements stock_movements_sem_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY stock_movements_sem_delete ON public.stock_movements AS RESTRICTIVE FOR DELETE TO authenticated, anon USING (false);


--
-- Name: streaks_historico; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.streaks_historico ENABLE ROW LEVEL SECURITY;

--
-- Name: streaks_usuarios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.streaks_usuarios ENABLE ROW LEVEL SECURITY;

--
-- Name: suppliers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

--
-- Name: system_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: system_settings system_settings_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY system_settings_insert ON public.system_settings FOR INSERT TO authenticated WITH CHECK (((tenant_id = public.effective_tenant_id()) AND public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: system_settings system_settings_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY system_settings_select ON public.system_settings FOR SELECT TO authenticated USING ((tenant_id = public.effective_tenant_id()));


--
-- Name: system_settings system_settings_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY system_settings_update ON public.system_settings FOR UPDATE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK (((tenant_id = public.effective_tenant_id()) AND public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: tarefas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tarefas ENABLE ROW LEVEL SECURITY;

--
-- Name: agv_devices tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.agv_devices AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: agv_missions tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.agv_missions AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: ajustes_estoque tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.ajustes_estoque AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: alertas_config tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.alertas_config AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: alertas_historico tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.alertas_historico AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: aprovacoes_movimentacao tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.aprovacoes_movimentacao AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: armazens tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.armazens AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: categorias tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.categorias AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: checkpoints_zona tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.checkpoints_zona AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: clientes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.clientes AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: comprovantes_entrega tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.comprovantes_entrega AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: conquistas_definicoes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.conquistas_definicoes AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: conquistas_usuarios tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.conquistas_usuarios AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: custodia_transferencias tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.custodia_transferencias AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: desafios_diarios tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.desafios_diarios AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: desafios_usuarios tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.desafios_usuarios AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: entity_versions tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.entity_versions AS RESTRICTIVE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: estoque_posicao tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.estoque_posicao AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: eventos_picking tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.eventos_picking AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: eventos_triagem tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.eventos_triagem AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: fornecedor_scores tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.fornecedor_scores AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: gamificacao_loja tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.gamificacao_loja AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: gamificacao_transacoes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.gamificacao_transacoes AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: gamificacao_usuarios tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.gamificacao_usuarios AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: inspecoes_qualidade tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.inspecoes_qualidade AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: integration_logs tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.integration_logs AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: inventario_ciclos tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.inventario_ciclos AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: inventario_config tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.inventario_config AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: inventario_contagens tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.inventario_contagens AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: inventory_lots tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.inventory_lots AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: locations tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.locations AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: lot_movements tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.lot_movements AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: lotes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.lotes AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: mestres_sync_estado tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.mestres_sync_estado AS RESTRICTIVE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: metas_kpi tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.metas_kpi AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: metricas_dashboard tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.metricas_dashboard AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: metricas_operacionais tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.metricas_operacionais AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: nfe_documents tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.nfe_documents AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: nfe_items tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.nfe_items AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: notificacoes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.notificacoes AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: ocorrencias_perda tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.ocorrencias_perda AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: ondas_separacao tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.ondas_separacao AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: order_items tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.order_items AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: orders tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.orders AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: posicao_status_log tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.posicao_status_log AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: posicoes_estoque tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.posicoes_estoque AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: products tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.products AS RESTRICTIVE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: produtos tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.produtos AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: purchase_orders tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.purchase_orders AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: quality_inspections tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.quality_inspections AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: rastreamento_historico tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.rastreamento_historico AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: receiving_items tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.receiving_items AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: receivings tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.receivings AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: recuperacao_materiais tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.recuperacao_materiais AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: regras_ponto_pedido tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.regras_ponto_pedido AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: relatorios_agendados tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.relatorios_agendados AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: reorder_suggestions tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.reorder_suggestions AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: romaneio_itens tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.romaneio_itens AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: romaneios tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.romaneios AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: saved_filters tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.saved_filters AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: serial_numbers tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.serial_numbers AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: setores_checkpoint tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.setores_checkpoint AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: shipments tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.shipments AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: stock_alerts tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.stock_alerts AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: stock_movements tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.stock_movements AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: streaks_historico tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.streaks_historico AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: streaks_usuarios tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.streaks_usuarios AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: suppliers tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.suppliers AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: system_settings tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.system_settings AS RESTRICTIVE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: tarefas tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.tarefas AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: triagem_reprovacoes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.triagem_reprovacoes AS RESTRICTIVE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: trocas_devolucoes tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.trocas_devolucoes AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: xp_historico tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_isolation ON public.xp_historico AS RESTRICTIVE USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: tenant_members; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tenant_members ENABLE ROW LEVEL SECURITY;

--
-- Name: tenant_members tenant_members_auth_hook_072; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_members_auth_hook_072 ON public.tenant_members FOR SELECT TO supabase_auth_admin USING (true);


--
-- Name: tenant_members tenant_members_manage_admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_members_manage_admin ON public.tenant_members TO authenticated USING ((public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role))) WITH CHECK ((public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: tenant_members tenant_members_select_self; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_members_select_self ON public.tenant_members FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR public.is_tenant_admin(tenant_id, auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: tenants; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

--
-- Name: tenants tenants_select_membros; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenants_select_membros ON public.tenants FOR SELECT TO authenticated USING ((public.is_tenant_member(id, auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: tenants tenants_update_admins; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenants_update_admins ON public.tenants FOR UPDATE TO authenticated USING ((public.is_tenant_admin(id, auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role))) WITH CHECK ((public.is_tenant_admin(id, auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));


--
-- Name: triagem_reprovacoes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.triagem_reprovacoes ENABLE ROW LEVEL SECURITY;

--
-- Name: trocas_devolucoes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.trocas_devolucoes ENABLE ROW LEVEL SECURITY;

--
-- Name: user_devices; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_devices ENABLE ROW LEVEL SECURITY;

--
-- Name: user_roles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: user_roles user_roles_tenant_isolation_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY user_roles_tenant_isolation_delete ON public.user_roles AS RESTRICTIVE FOR DELETE TO authenticated USING ((tenant_id = public.effective_tenant_id()));


--
-- Name: user_roles user_roles_tenant_isolation_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY user_roles_tenant_isolation_insert ON public.user_roles AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: user_roles user_roles_tenant_isolation_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY user_roles_tenant_isolation_select ON public.user_roles AS RESTRICTIVE FOR SELECT TO authenticated USING (((tenant_id = public.effective_tenant_id()) OR (user_id = ( SELECT auth.uid() AS uid))));


--
-- Name: user_roles user_roles_tenant_isolation_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY user_roles_tenant_isolation_update ON public.user_roles AS RESTRICTIVE FOR UPDATE TO authenticated USING ((tenant_id = public.effective_tenant_id())) WITH CHECK ((tenant_id = public.effective_tenant_id()));


--
-- Name: webauthn_challenges; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.webauthn_challenges ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_events webhook_events_leitura_admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY webhook_events_leitura_admin ON public.webhook_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: xp_historico; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.xp_historico ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: FUNCTION aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text) TO authenticated;
GRANT ALL ON FUNCTION public.aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text) TO service_role;


--
-- Name: FUNCTION effective_tenant_id(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.effective_tenant_id() FROM PUBLIC;
GRANT ALL ON FUNCTION public.effective_tenant_id() TO authenticated;
GRANT ALL ON FUNCTION public.effective_tenant_id() TO service_role;
GRANT ALL ON FUNCTION public.effective_tenant_id() TO anon;


--
-- Name: TABLE gamificacao_usuarios; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.gamificacao_usuarios TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.gamificacao_usuarios TO authenticated;
GRANT ALL ON TABLE public.gamificacao_usuarios TO service_role;


--
-- Name: FUNCTION adicionar_xp(p_user_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_referencia_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.adicionar_xp(p_user_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_referencia_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.adicionar_xp(p_user_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_referencia_id uuid) TO service_role;


--
-- Name: FUNCTION ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer) TO authenticated;
GRANT ALL ON FUNCTION public.ajustar_saldo_posicao(p_produto_id uuid, p_posicao_id uuid, p_quantidade integer) TO service_role;


--
-- Name: FUNCTION aplicar_ajuste_estoque(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.aplicar_ajuste_estoque() FROM PUBLIC;
GRANT ALL ON FUNCTION public.aplicar_ajuste_estoque() TO service_role;
GRANT ALL ON FUNCTION public.aplicar_ajuste_estoque() TO authenticated;


--
-- Name: FUNCTION aplicar_aprovacao_movimentacao(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.aplicar_aprovacao_movimentacao() FROM PUBLIC;
GRANT ALL ON FUNCTION public.aplicar_aprovacao_movimentacao() TO authenticated;
GRANT ALL ON FUNCTION public.aplicar_aprovacao_movimentacao() TO service_role;


--
-- Name: FUNCTION attach_user_to_default_tenant(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.attach_user_to_default_tenant() FROM PUBLIC;
GRANT ALL ON FUNCTION public.attach_user_to_default_tenant() TO service_role;
GRANT ALL ON FUNCTION public.attach_user_to_default_tenant() TO authenticated;


--
-- Name: FUNCTION audit_sensitive_row_change(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.audit_sensitive_row_change() FROM PUBLIC;
GRANT ALL ON FUNCTION public.audit_sensitive_row_change() TO service_role;
GRANT ALL ON FUNCTION public.audit_sensitive_row_change() TO authenticated;


--
-- Name: FUNCTION cancelar_onda_separacao(p_onda_id uuid, p_motivo text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.cancelar_onda_separacao(p_onda_id uuid, p_motivo text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.cancelar_onda_separacao(p_onda_id uuid, p_motivo text) TO authenticated;
GRANT ALL ON FUNCTION public.cancelar_onda_separacao(p_onda_id uuid, p_motivo text) TO service_role;


--
-- Name: FUNCTION cancelar_tarefa_picking(p_tarefa_id uuid, p_motivo text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.cancelar_tarefa_picking(p_tarefa_id uuid, p_motivo text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.cancelar_tarefa_picking(p_tarefa_id uuid, p_motivo text) TO authenticated;
GRANT ALL ON FUNCTION public.cancelar_tarefa_picking(p_tarefa_id uuid, p_motivo text) TO service_role;


--
-- Name: FUNCTION check_db_alert_thresholds(p_wal_limit_mb integer, p_rollback_ratio numeric); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.check_db_alert_thresholds(p_wal_limit_mb integer, p_rollback_ratio numeric) FROM PUBLIC;
GRANT ALL ON FUNCTION public.check_db_alert_thresholds(p_wal_limit_mb integer, p_rollback_ratio numeric) TO service_role;
GRANT ALL ON FUNCTION public.check_db_alert_thresholds(p_wal_limit_mb integer, p_rollback_ratio numeric) TO authenticated;


--
-- Name: FUNCTION check_login_lockout(p_email text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.check_login_lockout(p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.check_login_lockout(p_email text) TO service_role;


--
-- Name: FUNCTION collect_challenge_reward(p_desafio_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.collect_challenge_reward(p_desafio_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.collect_challenge_reward(p_desafio_id uuid) TO service_role;
GRANT ALL ON FUNCTION public.collect_challenge_reward(p_desafio_id uuid) TO authenticated;


--
-- Name: FUNCTION concluir_tarefa_picking(p_tarefa_id uuid, p_quantidade numeric, p_codigo_lido text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.concluir_tarefa_picking(p_tarefa_id uuid, p_quantidade numeric, p_codigo_lido text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.concluir_tarefa_picking(p_tarefa_id uuid, p_quantidade numeric, p_codigo_lido text) TO service_role;
GRANT ALL ON FUNCTION public.concluir_tarefa_picking(p_tarefa_id uuid, p_quantidade numeric, p_codigo_lido text) TO authenticated;


--
-- Name: FUNCTION concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer, p_quantidade_recebida integer, p_grupos jsonb, p_teste_funcional_ok boolean, p_teste_funcional_obs text, p_observacoes text, p_checklist jsonb, p_amostragem jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer, p_quantidade_recebida integer, p_grupos jsonb, p_teste_funcional_ok boolean, p_teste_funcional_obs text, p_observacoes text, p_checklist jsonb, p_amostragem jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer, p_quantidade_recebida integer, p_grupos jsonb, p_teste_funcional_ok boolean, p_teste_funcional_obs text, p_observacoes text, p_checklist jsonb, p_amostragem jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.concluir_triagem(p_triagem_id uuid, p_quantidade_aprovada integer, p_quantidade_liberada integer, p_quantidade_recebida integer, p_grupos jsonb, p_teste_funcional_ok boolean, p_teste_funcional_obs text, p_observacoes text, p_checklist jsonb, p_amostragem jsonb) TO service_role;


--
-- Name: FUNCTION confirmar_armazenamento(p_posicao_id uuid, p_produto_id uuid, p_quantidade numeric); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.confirmar_armazenamento(p_posicao_id uuid, p_produto_id uuid, p_quantidade numeric) FROM PUBLIC;
GRANT ALL ON FUNCTION public.confirmar_armazenamento(p_posicao_id uuid, p_produto_id uuid, p_quantidade numeric) TO authenticated;
GRANT ALL ON FUNCTION public.confirmar_armazenamento(p_posicao_id uuid, p_produto_id uuid, p_quantidade numeric) TO service_role;


--
-- Name: FUNCTION current_tenant_id(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.current_tenant_id() TO anon;
GRANT ALL ON FUNCTION public.current_tenant_id() TO authenticated;
GRANT ALL ON FUNCTION public.current_tenant_id() TO service_role;


--
-- Name: FUNCTION custom_access_token_hook(event jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.custom_access_token_hook(event jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.custom_access_token_hook(event jsonb) TO service_role;
GRANT ALL ON FUNCTION public.custom_access_token_hook(event jsonb) TO supabase_auth_admin;


--
-- Name: FUNCTION dashboard_agregados(p_limite_porta_palete integer, p_limite_itens_parados integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.dashboard_agregados(p_limite_porta_palete integer, p_limite_itens_parados integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.dashboard_agregados(p_limite_porta_palete integer, p_limite_itens_parados integer) TO authenticated;
GRANT ALL ON FUNCTION public.dashboard_agregados(p_limite_porta_palete integer, p_limite_itens_parados integer) TO service_role;


--
-- Name: FUNCTION default_tenant_id(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.default_tenant_id() FROM PUBLIC;
GRANT ALL ON FUNCTION public.default_tenant_id() TO anon;
GRANT ALL ON FUNCTION public.default_tenant_id() TO authenticated;
GRANT ALL ON FUNCTION public.default_tenant_id() TO service_role;


--
-- Name: FUNCTION definir_papel_usuario(_user_id uuid, _role public.app_role); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.definir_papel_usuario(_user_id uuid, _role public.app_role) FROM PUBLIC;
GRANT ALL ON FUNCTION public.definir_papel_usuario(_user_id uuid, _role public.app_role) TO authenticated;
GRANT ALL ON FUNCTION public.definir_papel_usuario(_user_id uuid, _role public.app_role) TO service_role;


--
-- Name: FUNCTION definir_status_usuario(_user_id uuid, _ativo boolean); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.definir_status_usuario(_user_id uuid, _ativo boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.definir_status_usuario(_user_id uuid, _ativo boolean) TO authenticated;
GRANT ALL ON FUNCTION public.definir_status_usuario(_user_id uuid, _ativo boolean) TO service_role;


--
-- Name: FUNCTION descontar_pontos(p_user_id uuid, p_valor integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.descontar_pontos(p_user_id uuid, p_valor integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.descontar_pontos(p_user_id uuid, p_valor integer) TO service_role;
GRANT ALL ON FUNCTION public.descontar_pontos(p_user_id uuid, p_valor integer) TO authenticated;


--
-- Name: FUNCTION editar_usuario(_user_id uuid, _nome text, _email text, _warehouse_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.editar_usuario(_user_id uuid, _nome text, _email text, _warehouse_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.editar_usuario(_user_id uuid, _nome text, _email text, _warehouse_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.editar_usuario(_user_id uuid, _nome text, _email text, _warehouse_id uuid) TO service_role;


--
-- Name: FUNCTION fechar_execute_anon_funcao_nova(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.fechar_execute_anon_funcao_nova() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fechar_execute_anon_funcao_nova() TO authenticated;
GRANT ALL ON FUNCTION public.fechar_execute_anon_funcao_nova() TO service_role;


--
-- Name: FUNCTION fn_romaneio_item_lote_exclusivo(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.fn_romaneio_item_lote_exclusivo() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_romaneio_item_lote_exclusivo() TO authenticated;
GRANT ALL ON FUNCTION public.fn_romaneio_item_lote_exclusivo() TO service_role;


--
-- Name: FUNCTION get_automacoes_saude(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_automacoes_saude() FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_automacoes_saude() TO service_role;
GRANT ALL ON FUNCTION public.get_automacoes_saude() TO authenticated;


--
-- Name: FUNCTION get_backend_health(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_backend_health() FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_backend_health() TO authenticated;
GRANT ALL ON FUNCTION public.get_backend_health() TO service_role;


--
-- Name: FUNCTION get_current_user_permissions(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_current_user_permissions() FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_current_user_permissions() TO service_role;
GRANT ALL ON FUNCTION public.get_current_user_permissions() TO authenticated;


--
-- Name: FUNCTION get_dashboard_metrics(_dias integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_dashboard_metrics(_dias integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_dashboard_metrics(_dias integer) TO service_role;
GRANT ALL ON FUNCTION public.get_dashboard_metrics(_dias integer) TO authenticated;


--
-- Name: FUNCTION get_min_stock_threshold(p_product_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_min_stock_threshold(p_product_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_min_stock_threshold(p_product_id uuid) TO service_role;
GRANT ALL ON FUNCTION public.get_min_stock_threshold(p_product_id uuid) TO authenticated;


--
-- Name: FUNCTION get_multi_warehouse_dashboard(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_multi_warehouse_dashboard() FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_multi_warehouse_dashboard() TO service_role;
GRANT ALL ON FUNCTION public.get_multi_warehouse_dashboard() TO authenticated;


--
-- Name: FUNCTION get_reorder_point(p_product_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_reorder_point(p_product_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_reorder_point(p_product_id uuid) TO service_role;
GRANT ALL ON FUNCTION public.get_reorder_point(p_product_id uuid) TO authenticated;


--
-- Name: FUNCTION get_user_role(_user_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.get_user_role(_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_user_role(_user_id uuid) TO service_role;


--
-- Name: FUNCTION handle_new_user(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
GRANT ALL ON FUNCTION public.handle_new_user() TO service_role;
GRANT ALL ON FUNCTION public.handle_new_user() TO authenticated;


--
-- Name: FUNCTION has_role(_user_id uuid, _role public.app_role); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.has_role(_user_id uuid, _role public.app_role) FROM PUBLIC;
GRANT ALL ON FUNCTION public.has_role(_user_id uuid, _role public.app_role) TO authenticated;
GRANT ALL ON FUNCTION public.has_role(_user_id uuid, _role public.app_role) TO service_role;


--
-- Name: FUNCTION has_role_v2(user_id uuid, required_role public.app_role); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.has_role_v2(user_id uuid, required_role public.app_role) FROM PUBLIC;
GRANT ALL ON FUNCTION public.has_role_v2(user_id uuid, required_role public.app_role) TO service_role;
GRANT ALL ON FUNCTION public.has_role_v2(user_id uuid, required_role public.app_role) TO authenticated;


--
-- Name: FUNCTION import_nfe(p_payload jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.import_nfe(p_payload jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.import_nfe(p_payload jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.import_nfe(p_payload jsonb) TO service_role;


--
-- Name: FUNCTION increment_filter_usage(filter_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.increment_filter_usage(filter_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.increment_filter_usage(filter_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.increment_filter_usage(filter_id uuid) TO service_role;


--
-- Name: FUNCTION increment_version(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.increment_version() FROM PUBLIC;
GRANT ALL ON FUNCTION public.increment_version() TO service_role;


--
-- Name: FUNCTION incrementar_metrica_dashboard(p_tipo text, p_valor integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.incrementar_metrica_dashboard(p_tipo text, p_valor integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.incrementar_metrica_dashboard(p_tipo text, p_valor integer) TO service_role;


--
-- Name: FUNCTION iniciar_onda_separacao(p_onda_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.iniciar_onda_separacao(p_onda_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.iniciar_onda_separacao(p_onda_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.iniciar_onda_separacao(p_onda_id uuid) TO service_role;


--
-- Name: FUNCTION iniciar_tarefa_picking(p_tarefa_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.iniciar_tarefa_picking(p_tarefa_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.iniciar_tarefa_picking(p_tarefa_id uuid) TO service_role;
GRANT ALL ON FUNCTION public.iniciar_tarefa_picking(p_tarefa_id uuid) TO authenticated;


--
-- Name: FUNCTION inspecionar_recebimento(p_lote_id uuid, p_observacao text, p_aprovar boolean); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.inspecionar_recebimento(p_lote_id uuid, p_observacao text, p_aprovar boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION public.inspecionar_recebimento(p_lote_id uuid, p_observacao text, p_aprovar boolean) TO authenticated;
GRANT ALL ON FUNCTION public.inspecionar_recebimento(p_lote_id uuid, p_observacao text, p_aprovar boolean) TO service_role;


--
-- Name: FUNCTION is_tenant_admin(_tenant_id uuid, _user_id uuid); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_tenant_admin(_tenant_id uuid, _user_id uuid) TO anon;
GRANT ALL ON FUNCTION public.is_tenant_admin(_tenant_id uuid, _user_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.is_tenant_admin(_tenant_id uuid, _user_id uuid) TO service_role;


--
-- Name: FUNCTION is_tenant_member(_tenant_id uuid, _user_id uuid); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_tenant_member(_tenant_id uuid, _user_id uuid) TO anon;
GRANT ALL ON FUNCTION public.is_tenant_member(_tenant_id uuid, _user_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.is_tenant_member(_tenant_id uuid, _user_id uuid) TO service_role;


--
-- Name: FUNCTION log_audit_event(p_action text, p_entity_type text, p_entity_id text, p_entity_label text, p_old_values jsonb, p_new_values jsonb, p_metadata jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.log_audit_event(p_action text, p_entity_type text, p_entity_id text, p_entity_label text, p_old_values jsonb, p_new_values jsonb, p_metadata jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.log_audit_event(p_action text, p_entity_type text, p_entity_id text, p_entity_label text, p_old_values jsonb, p_new_values jsonb, p_metadata jsonb) TO service_role;
GRANT ALL ON FUNCTION public.log_audit_event(p_action text, p_entity_type text, p_entity_id text, p_entity_label text, p_old_values jsonb, p_new_values jsonb, p_metadata jsonb) TO authenticated;


--
-- Name: FUNCTION log_posicao_status_change(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.log_posicao_status_change() FROM PUBLIC;
GRANT ALL ON FUNCTION public.log_posicao_status_change() TO service_role;
GRANT ALL ON FUNCTION public.log_posicao_status_change() TO authenticated;


--
-- Name: FUNCTION marcar_lote_inspecao_rejeitada(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.marcar_lote_inspecao_rejeitada() FROM PUBLIC;
GRANT ALL ON FUNCTION public.marcar_lote_inspecao_rejeitada() TO service_role;


--
-- Name: FUNCTION mfa_backup_codigo_consumir(p_hash text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.mfa_backup_codigo_consumir(p_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.mfa_backup_codigo_consumir(p_hash text) TO authenticated;
GRANT ALL ON FUNCTION public.mfa_backup_codigo_consumir(p_hash text) TO service_role;


--
-- Name: FUNCTION mfa_backup_codigos_gravar(p_hashes text[]); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[]) FROM PUBLIC;
GRANT ALL ON FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[]) TO authenticated;
GRANT ALL ON FUNCTION public.mfa_backup_codigos_gravar(p_hashes text[]) TO service_role;


--
-- Name: FUNCTION mfa_codigos_backup_contar(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.mfa_codigos_backup_contar() FROM PUBLIC;
GRANT ALL ON FUNCTION public.mfa_codigos_backup_contar() TO authenticated;
GRANT ALL ON FUNCTION public.mfa_codigos_backup_contar() TO service_role;


--
-- Name: FUNCTION move_stock(p_lote_id uuid, p_from_posicao_id uuid, p_to_posicao_id uuid, p_quantidade numeric, p_operador_id uuid, p_tipo_evento text, p_descricao text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.move_stock(p_lote_id uuid, p_from_posicao_id uuid, p_to_posicao_id uuid, p_quantidade numeric, p_operador_id uuid, p_tipo_evento text, p_descricao text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.move_stock(p_lote_id uuid, p_from_posicao_id uuid, p_to_posicao_id uuid, p_quantidade numeric, p_operador_id uuid, p_tipo_evento text, p_descricao text) TO service_role;
GRANT ALL ON FUNCTION public.move_stock(p_lote_id uuid, p_from_posicao_id uuid, p_to_posicao_id uuid, p_quantidade numeric, p_operador_id uuid, p_tipo_evento text, p_descricao text) TO authenticated;


--
-- Name: FUNCTION mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text, p_posicao_retorno_id uuid, p_substituir_produto_id uuid, p_substituir_quantidade integer, p_posicao_substituto_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text, p_posicao_retorno_id uuid, p_substituir_produto_id uuid, p_substituir_quantidade integer, p_posicao_substituto_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text, p_posicao_retorno_id uuid, p_substituir_produto_id uuid, p_substituir_quantidade integer, p_posicao_substituto_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.mover_status_devolucao(p_id uuid, p_status public.status_registro_td, p_resolucao text, p_posicao_retorno_id uuid, p_substituir_produto_id uuid, p_substituir_quantidade integer, p_posicao_substituto_id uuid) TO service_role;


--
-- Name: FUNCTION posicao_retorno_devolucao(p_posicao uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.posicao_retorno_devolucao(p_posicao uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.posicao_retorno_devolucao(p_posicao uuid) TO authenticated;
GRANT ALL ON FUNCTION public.posicao_retorno_devolucao(p_posicao uuid) TO service_role;


--
-- Name: FUNCTION pular_item_picking(p_tarefa_id uuid, p_motivo text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.pular_item_picking(p_tarefa_id uuid, p_motivo text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.pular_item_picking(p_tarefa_id uuid, p_motivo text) TO authenticated;
GRANT ALL ON FUNCTION public.pular_item_picking(p_tarefa_id uuid, p_motivo text) TO service_role;


--
-- Name: FUNCTION record_failed_login(p_email text, p_ip_address inet); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.record_failed_login(p_email text, p_ip_address inet) FROM PUBLIC;
GRANT ALL ON FUNCTION public.record_failed_login(p_email text, p_ip_address inet) TO service_role;


--
-- Name: FUNCTION refresh_dashboard_materialized_views(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.refresh_dashboard_materialized_views() FROM PUBLIC;
GRANT ALL ON FUNCTION public.refresh_dashboard_materialized_views() TO service_role;
GRANT ALL ON FUNCTION public.refresh_dashboard_materialized_views() TO authenticated;


--
-- Name: TABLE streaks_usuarios; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.streaks_usuarios TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.streaks_usuarios TO authenticated;
GRANT ALL ON TABLE public.streaks_usuarios TO service_role;


--
-- Name: FUNCTION registrar_checkin_diario(p_user_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.registrar_checkin_diario(p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.registrar_checkin_diario(p_user_id uuid) TO service_role;
GRANT ALL ON FUNCTION public.registrar_checkin_diario(p_user_id uuid) TO authenticated;


--
-- Name: FUNCTION registrar_devolucao(p_tipo public.tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer, p_motivo public.motivo_td, p_descricao text, p_sku text, p_cliente text, p_fornecedor text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.registrar_devolucao(p_tipo public.tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer, p_motivo public.motivo_td, p_descricao text, p_sku text, p_cliente text, p_fornecedor text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.registrar_devolucao(p_tipo public.tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer, p_motivo public.motivo_td, p_descricao text, p_sku text, p_cliente text, p_fornecedor text) TO authenticated;
GRANT ALL ON FUNCTION public.registrar_devolucao(p_tipo public.tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer, p_motivo public.motivo_td, p_descricao text, p_sku text, p_cliente text, p_fornecedor text) TO service_role;


--
-- Name: FUNCTION registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid, p_posicao_origem uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid, p_posicao_origem uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid, p_posicao_origem uuid) TO authenticated;
GRANT ALL ON FUNCTION public.registrar_movimentacao_produto(p_produto_id uuid, p_quantidade integer, p_tipo text, p_descricao text, p_posicao_destino uuid, p_posicao_origem uuid) TO service_role;


--
-- Name: FUNCTION registrar_versao_entidade(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.registrar_versao_entidade() FROM PUBLIC;
GRANT ALL ON FUNCTION public.registrar_versao_entidade() TO service_role;


--
-- Name: FUNCTION repescar_triagem(p_triagem_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.repescar_triagem(p_triagem_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.repescar_triagem(p_triagem_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.repescar_triagem(p_triagem_id uuid) TO service_role;


--
-- Name: FUNCTION reset_login_attempts(p_email text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.reset_login_attempts(p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.reset_login_attempts(p_email text) TO service_role;


--
-- Name: FUNCTION resetar_operacoes_wms(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.resetar_operacoes_wms() FROM PUBLIC;
GRANT ALL ON FUNCTION public.resetar_operacoes_wms() TO authenticated;
GRANT ALL ON FUNCTION public.resetar_operacoes_wms() TO service_role;


--
-- Name: FUNCTION restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer) TO service_role;
GRANT ALL ON FUNCTION public.restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer) TO authenticated;


--
-- Name: FUNCTION revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.revogar_sessoes_usuario(p_user_id uuid, p_sessao_id uuid) TO service_role;


--
-- Name: FUNCTION sessoes_do_usuario(p_user_id uuid, p_limite integer); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.sessoes_do_usuario(p_user_id uuid, p_limite integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.sessoes_do_usuario(p_user_id uuid, p_limite integer) TO authenticated;
GRANT ALL ON FUNCTION public.sessoes_do_usuario(p_user_id uuid, p_limite integer) TO service_role;


--
-- Name: FUNCTION set_system_settings_updated_at(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.set_system_settings_updated_at() FROM PUBLIC;
GRANT ALL ON FUNCTION public.set_system_settings_updated_at() TO service_role;


--
-- Name: FUNCTION sincronizar_onda_separacao(p_onda_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.sincronizar_onda_separacao(p_onda_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.sincronizar_onda_separacao(p_onda_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.sincronizar_onda_separacao(p_onda_id uuid) TO service_role;


--
-- Name: FUNCTION sync_member_role_to_user_roles(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.sync_member_role_to_user_roles() FROM PUBLIC;
GRANT ALL ON FUNCTION public.sync_member_role_to_user_roles() TO service_role;


--
-- Name: FUNCTION sync_posicao_status_por_saldo(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.sync_posicao_status_por_saldo() FROM PUBLIC;
GRANT ALL ON FUNCTION public.sync_posicao_status_por_saldo() TO service_role;


--
-- Name: FUNCTION tg_estoque_posicao_fill_tenant(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.tg_estoque_posicao_fill_tenant() FROM PUBLIC;
GRANT ALL ON FUNCTION public.tg_estoque_posicao_fill_tenant() TO authenticated;
GRANT ALL ON FUNCTION public.tg_estoque_posicao_fill_tenant() TO service_role;


--
-- Name: FUNCTION tg_rastreamento_fill_tenant(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.tg_rastreamento_fill_tenant() FROM PUBLIC;
GRANT ALL ON FUNCTION public.tg_rastreamento_fill_tenant() TO authenticated;
GRANT ALL ON FUNCTION public.tg_rastreamento_fill_tenant() TO service_role;


--
-- Name: FUNCTION tg_user_roles_auditoria(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.tg_user_roles_auditoria() FROM PUBLIC;
GRANT ALL ON FUNCTION public.tg_user_roles_auditoria() TO authenticated;
GRANT ALL ON FUNCTION public.tg_user_roles_auditoria() TO service_role;


--
-- Name: FUNCTION tg_user_roles_exige_admin(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.tg_user_roles_exige_admin() FROM PUBLIC;
GRANT ALL ON FUNCTION public.tg_user_roles_exige_admin() TO service_role;


--
-- Name: FUNCTION tocar_feature_flag(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.tocar_feature_flag() FROM PUBLIC;
GRANT ALL ON FUNCTION public.tocar_feature_flag() TO service_role;


--
-- Name: FUNCTION touch_pagamentos_updated_at(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.touch_pagamentos_updated_at() FROM PUBLIC;
GRANT ALL ON FUNCTION public.touch_pagamentos_updated_at() TO authenticated;
GRANT ALL ON FUNCTION public.touch_pagamentos_updated_at() TO service_role;


--
-- Name: FUNCTION transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid, p_user_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid, p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid, p_user_id uuid) TO service_role;
GRANT ALL ON FUNCTION public.transferir_estoque(p_produto_id uuid, p_origem_id uuid, p_destino_id uuid, p_quantidade integer, p_lote_id uuid, p_user_id uuid) TO authenticated;


--
-- Name: FUNCTION triagem_evento_ok(p_triagem_id uuid); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.triagem_evento_ok(p_triagem_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.triagem_evento_ok(p_triagem_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.triagem_evento_ok(p_triagem_id uuid) TO service_role;


--
-- Name: FUNCTION trigger_atualizar_conquistas(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.trigger_atualizar_conquistas() FROM PUBLIC;
GRANT ALL ON FUNCTION public.trigger_atualizar_conquistas() TO service_role;


--
-- Name: FUNCTION trigger_atualizar_desafios(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.trigger_atualizar_desafios() FROM PUBLIC;
GRANT ALL ON FUNCTION public.trigger_atualizar_desafios() TO service_role;


--
-- Name: FUNCTION trigger_notificacao_recebimento(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.trigger_notificacao_recebimento() FROM PUBLIC;
GRANT ALL ON FUNCTION public.trigger_notificacao_recebimento() TO service_role;


--
-- Name: FUNCTION trigger_xp_tarefa_completa(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.trigger_xp_tarefa_completa() FROM PUBLIC;
GRANT ALL ON FUNCTION public.trigger_xp_tarefa_completa() TO service_role;


--
-- Name: FUNCTION trigger_xp_triagem_completa(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.trigger_xp_triagem_completa() FROM PUBLIC;
GRANT ALL ON FUNCTION public.trigger_xp_triagem_completa() TO service_role;


--
-- Name: FUNCTION update_gamificacao_updated_at(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.update_gamificacao_updated_at() FROM PUBLIC;
GRANT ALL ON FUNCTION public.update_gamificacao_updated_at() TO service_role;


--
-- Name: FUNCTION update_updated_at_column(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC;
GRANT ALL ON FUNCTION public.update_updated_at_column() TO service_role;


--
-- Name: FUNCTION user_warehouse_id(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.user_warehouse_id() FROM PUBLIC;
GRANT ALL ON FUNCTION public.user_warehouse_id() TO authenticated;
GRANT ALL ON FUNCTION public.user_warehouse_id() TO service_role;


--
-- Name: FUNCTION valida_lotes_romaneio_ativacao(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.valida_lotes_romaneio_ativacao() FROM PUBLIC;
GRANT ALL ON FUNCTION public.valida_lotes_romaneio_ativacao() TO authenticated;
GRANT ALL ON FUNCTION public.valida_lotes_romaneio_ativacao() TO service_role;


--
-- Name: TABLE agv_devices; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.agv_devices TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.agv_devices TO authenticated;
GRANT ALL ON TABLE public.agv_devices TO service_role;


--
-- Name: TABLE agv_missions; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.agv_missions TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.agv_missions TO authenticated;
GRANT ALL ON TABLE public.agv_missions TO service_role;


--
-- Name: TABLE ajustes_estoque; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.ajustes_estoque TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.ajustes_estoque TO authenticated;
GRANT ALL ON TABLE public.ajustes_estoque TO service_role;


--
-- Name: TABLE alertas_config; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.alertas_config TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.alertas_config TO authenticated;
GRANT ALL ON TABLE public.alertas_config TO service_role;


--
-- Name: TABLE alertas_historico; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.alertas_historico TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.alertas_historico TO authenticated;
GRANT ALL ON TABLE public.alertas_historico TO service_role;


--
-- Name: TABLE analytics_events; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.analytics_events TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.analytics_events TO authenticated;
GRANT ALL ON TABLE public.analytics_events TO service_role;


--
-- Name: TABLE aprovacoes_movimentacao; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.aprovacoes_movimentacao TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.aprovacoes_movimentacao TO authenticated;
GRANT ALL ON TABLE public.aprovacoes_movimentacao TO service_role;


--
-- Name: TABLE armazens; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.armazens TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.armazens TO authenticated;
GRANT ALL ON TABLE public.armazens TO service_role;


--
-- Name: TABLE audit_log; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.audit_log TO anon;
GRANT SELECT,INSERT ON TABLE public.audit_log TO authenticated;
GRANT ALL ON TABLE public.audit_log TO service_role;


--
-- Name: TABLE cadastros_contatos; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.cadastros_contatos TO service_role;
GRANT SELECT ON TABLE public.cadastros_contatos TO authenticated;


--
-- Name: TABLE cadastros_parceiros; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.cadastros_parceiros TO service_role;
GRANT SELECT ON TABLE public.cadastros_parceiros TO authenticated;


--
-- Name: TABLE categorias; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.categorias TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.categorias TO authenticated;
GRANT ALL ON TABLE public.categorias TO service_role;


--
-- Name: TABLE checkpoints_zona; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.checkpoints_zona TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.checkpoints_zona TO authenticated;
GRANT ALL ON TABLE public.checkpoints_zona TO service_role;


--
-- Name: TABLE clientes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.clientes TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.clientes TO authenticated;
GRANT ALL ON TABLE public.clientes TO service_role;


--
-- Name: TABLE colaboradores_espelho; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.colaboradores_espelho TO service_role;
GRANT SELECT ON TABLE public.colaboradores_espelho TO authenticated;


--
-- Name: TABLE comprovantes_entrega; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.comprovantes_entrega TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.comprovantes_entrega TO authenticated;
GRANT ALL ON TABLE public.comprovantes_entrega TO service_role;


--
-- Name: TABLE conquistas_definicoes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.conquistas_definicoes TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.conquistas_definicoes TO authenticated;
GRANT ALL ON TABLE public.conquistas_definicoes TO service_role;


--
-- Name: TABLE conquistas_usuarios; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.conquistas_usuarios TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.conquistas_usuarios TO authenticated;
GRANT ALL ON TABLE public.conquistas_usuarios TO service_role;


--
-- Name: TABLE convites_usuario; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.convites_usuario TO authenticated;
GRANT ALL ON TABLE public.convites_usuario TO service_role;


--
-- Name: TABLE custodia_transferencias; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.custodia_transferencias TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.custodia_transferencias TO authenticated;
GRANT ALL ON TABLE public.custodia_transferencias TO service_role;


--
-- Name: TABLE db_health_snapshots; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.db_health_snapshots TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.db_health_snapshots TO authenticated;
GRANT ALL ON TABLE public.db_health_snapshots TO service_role;


--
-- Name: TABLE desafios_diarios; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.desafios_diarios TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.desafios_diarios TO authenticated;
GRANT ALL ON TABLE public.desafios_diarios TO service_role;


--
-- Name: TABLE desafios_usuarios; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.desafios_usuarios TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.desafios_usuarios TO authenticated;
GRANT ALL ON TABLE public.desafios_usuarios TO service_role;


--
-- Name: TABLE entity_versions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.entity_versions TO service_role;
GRANT SELECT ON TABLE public.entity_versions TO authenticated;


--
-- Name: TABLE estoque_posicao; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.estoque_posicao TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.estoque_posicao TO authenticated;
GRANT ALL ON TABLE public.estoque_posicao TO service_role;


--
-- Name: TABLE eventos_picking; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.eventos_picking TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.eventos_picking TO authenticated;
GRANT ALL ON TABLE public.eventos_picking TO service_role;


--
-- Name: TABLE eventos_triagem; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.eventos_triagem TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.eventos_triagem TO authenticated;
GRANT ALL ON TABLE public.eventos_triagem TO service_role;


--
-- Name: TABLE feature_flags; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.feature_flags TO authenticated;
GRANT ALL ON TABLE public.feature_flags TO service_role;


--
-- Name: TABLE fornecedor_scores; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.fornecedor_scores TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.fornecedor_scores TO authenticated;
GRANT ALL ON TABLE public.fornecedor_scores TO service_role;


--
-- Name: TABLE gamificacao_loja; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.gamificacao_loja TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.gamificacao_loja TO authenticated;
GRANT ALL ON TABLE public.gamificacao_loja TO service_role;


--
-- Name: TABLE gamificacao_transacoes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.gamificacao_transacoes TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.gamificacao_transacoes TO authenticated;
GRANT ALL ON TABLE public.gamificacao_transacoes TO service_role;


--
-- Name: TABLE geo_whitelist; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.geo_whitelist TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.geo_whitelist TO authenticated;
GRANT ALL ON TABLE public.geo_whitelist TO service_role;


--
-- Name: TABLE inspecoes_qualidade; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.inspecoes_qualidade TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.inspecoes_qualidade TO authenticated;
GRANT ALL ON TABLE public.inspecoes_qualidade TO service_role;


--
-- Name: TABLE integration_logs; Type: ACL; Schema: public; Owner: -
--

GRANT MAINTAIN ON TABLE public.integration_logs TO anon;
GRANT SELECT ON TABLE public.integration_logs TO authenticated;
GRANT ALL ON TABLE public.integration_logs TO service_role;


--
-- Name: TABLE inventario_ciclos; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.inventario_ciclos TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.inventario_ciclos TO authenticated;
GRANT ALL ON TABLE public.inventario_ciclos TO service_role;


--
-- Name: TABLE inventario_config; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.inventario_config TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.inventario_config TO authenticated;
GRANT ALL ON TABLE public.inventario_config TO service_role;


--
-- Name: TABLE inventario_contagens; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.inventario_contagens TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.inventario_contagens TO authenticated;
GRANT ALL ON TABLE public.inventario_contagens TO service_role;


--
-- Name: TABLE inventory_lots; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.inventory_lots TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.inventory_lots TO authenticated;
GRANT ALL ON TABLE public.inventory_lots TO service_role;


--
-- Name: TABLE ip_whitelist; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.ip_whitelist TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.ip_whitelist TO authenticated;
GRANT ALL ON TABLE public.ip_whitelist TO service_role;


--
-- Name: TABLE job_queue; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.job_queue TO anon;
GRANT SELECT ON TABLE public.job_queue TO authenticated;
GRANT ALL ON TABLE public.job_queue TO service_role;


--
-- Name: TABLE locations; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.locations TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.locations TO authenticated;
GRANT ALL ON TABLE public.locations TO service_role;


--
-- Name: TABLE login_attempts; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.login_attempts TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.login_attempts TO authenticated;
GRANT ALL ON TABLE public.login_attempts TO service_role;


--
-- Name: TABLE login_logs; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.login_logs TO anon;
GRANT SELECT ON TABLE public.login_logs TO authenticated;
GRANT ALL ON TABLE public.login_logs TO service_role;


--
-- Name: TABLE lot_movements; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.lot_movements TO anon;
GRANT SELECT,INSERT,UPDATE ON TABLE public.lot_movements TO authenticated;
GRANT ALL ON TABLE public.lot_movements TO service_role;


--
-- Name: TABLE lotes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.lotes TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.lotes TO authenticated;
GRANT ALL ON TABLE public.lotes TO service_role;


--
-- Name: TABLE mestres_sync_estado; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.mestres_sync_estado TO service_role;


--
-- Name: TABLE metas_kpi; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.metas_kpi TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.metas_kpi TO authenticated;
GRANT ALL ON TABLE public.metas_kpi TO service_role;


--
-- Name: TABLE metricas_dashboard; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.metricas_dashboard TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.metricas_dashboard TO authenticated;
GRANT ALL ON TABLE public.metricas_dashboard TO service_role;


--
-- Name: TABLE metricas_operacionais; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.metricas_operacionais TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.metricas_operacionais TO authenticated;
GRANT ALL ON TABLE public.metricas_operacionais TO service_role;


--
-- Name: TABLE mv_alertas_severidade; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.mv_alertas_severidade TO service_role;


--
-- Name: TABLE mv_audit_daily; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.mv_audit_daily TO service_role;


--
-- Name: TABLE notificacoes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.notificacoes TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.notificacoes TO authenticated;
GRANT ALL ON TABLE public.notificacoes TO service_role;


--
-- Name: TABLE mv_notificacoes_tipo; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.mv_notificacoes_tipo TO service_role;


--
-- Name: TABLE nfe_documents; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.nfe_documents TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.nfe_documents TO authenticated;
GRANT ALL ON TABLE public.nfe_documents TO service_role;


--
-- Name: TABLE nfe_items; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.nfe_items TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.nfe_items TO authenticated;
GRANT ALL ON TABLE public.nfe_items TO service_role;


--
-- Name: TABLE ocorrencias_perda; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.ocorrencias_perda TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.ocorrencias_perda TO authenticated;
GRANT ALL ON TABLE public.ocorrencias_perda TO service_role;


--
-- Name: TABLE ondas_separacao; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.ondas_separacao TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.ondas_separacao TO authenticated;
GRANT ALL ON TABLE public.ondas_separacao TO service_role;


--
-- Name: TABLE order_items; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.order_items TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.order_items TO authenticated;
GRANT ALL ON TABLE public.order_items TO service_role;


--
-- Name: TABLE orders; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.orders TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.orders TO authenticated;
GRANT ALL ON TABLE public.orders TO service_role;


--
-- Name: TABLE pagamentos; Type: ACL; Schema: public; Owner: -
--

GRANT MAINTAIN ON TABLE public.pagamentos TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.pagamentos TO authenticated;
GRANT ALL ON TABLE public.pagamentos TO service_role;


--
-- Name: TABLE passkey_credentials; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.passkey_credentials TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.passkey_credentials TO authenticated;
GRANT ALL ON TABLE public.passkey_credentials TO service_role;


--
-- Name: TABLE password_reset_requests; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.password_reset_requests TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.password_reset_requests TO authenticated;
GRANT ALL ON TABLE public.password_reset_requests TO service_role;


--
-- Name: TABLE permissions; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.permissions TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.permissions TO authenticated;
GRANT ALL ON TABLE public.permissions TO service_role;


--
-- Name: TABLE posicao_status_log; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.posicao_status_log TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.posicao_status_log TO authenticated;
GRANT ALL ON TABLE public.posicao_status_log TO service_role;


--
-- Name: TABLE posicoes_estoque; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.posicoes_estoque TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.posicoes_estoque TO authenticated;
GRANT ALL ON TABLE public.posicoes_estoque TO service_role;


--
-- Name: TABLE products; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.products TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.products TO authenticated;
GRANT ALL ON TABLE public.products TO service_role;


--
-- Name: TABLE produtos; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.produtos TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.produtos TO authenticated;
GRANT ALL ON TABLE public.produtos TO service_role;


--
-- Name: TABLE produtos_sync_estado; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.produtos_sync_estado TO service_role;
GRANT SELECT ON TABLE public.produtos_sync_estado TO authenticated;


--
-- Name: TABLE profiles; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.profiles TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;


--
-- Name: TABLE purchase_orders; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.purchase_orders TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.purchase_orders TO authenticated;
GRANT ALL ON TABLE public.purchase_orders TO service_role;


--
-- Name: TABLE quality_inspections; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.quality_inspections TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.quality_inspections TO authenticated;
GRANT ALL ON TABLE public.quality_inspections TO service_role;


--
-- Name: TABLE query_telemetry; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.query_telemetry TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.query_telemetry TO authenticated;
GRANT ALL ON TABLE public.query_telemetry TO service_role;


--
-- Name: TABLE rastreamento_historico; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.rastreamento_historico TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.rastreamento_historico TO authenticated;
GRANT ALL ON TABLE public.rastreamento_historico TO service_role;


--
-- Name: TABLE receiving_items; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.receiving_items TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.receiving_items TO authenticated;
GRANT ALL ON TABLE public.receiving_items TO service_role;


--
-- Name: TABLE receivings; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.receivings TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.receivings TO authenticated;
GRANT ALL ON TABLE public.receivings TO service_role;


--
-- Name: TABLE recuperacao_materiais; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.recuperacao_materiais TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.recuperacao_materiais TO authenticated;
GRANT ALL ON TABLE public.recuperacao_materiais TO service_role;


--
-- Name: TABLE regras_ponto_pedido; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.regras_ponto_pedido TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.regras_ponto_pedido TO authenticated;
GRANT ALL ON TABLE public.regras_ponto_pedido TO service_role;


--
-- Name: TABLE relatorios_agendados; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.relatorios_agendados TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.relatorios_agendados TO authenticated;
GRANT ALL ON TABLE public.relatorios_agendados TO service_role;


--
-- Name: TABLE reorder_suggestions; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.reorder_suggestions TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.reorder_suggestions TO authenticated;
GRANT ALL ON TABLE public.reorder_suggestions TO service_role;


--
-- Name: TABLE role_permissions; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.role_permissions TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.role_permissions TO authenticated;
GRANT ALL ON TABLE public.role_permissions TO service_role;


--
-- Name: TABLE romaneio_itens; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.romaneio_itens TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.romaneio_itens TO authenticated;
GRANT ALL ON TABLE public.romaneio_itens TO service_role;


--
-- Name: TABLE romaneios; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.romaneios TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.romaneios TO authenticated;
GRANT ALL ON TABLE public.romaneios TO service_role;


--
-- Name: TABLE saved_filters; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.saved_filters TO authenticated;
GRANT ALL ON TABLE public.saved_filters TO service_role;


--
-- Name: TABLE serial_numbers; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.serial_numbers TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.serial_numbers TO authenticated;
GRANT ALL ON TABLE public.serial_numbers TO service_role;


--
-- Name: TABLE setores_checkpoint; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.setores_checkpoint TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.setores_checkpoint TO authenticated;
GRANT ALL ON TABLE public.setores_checkpoint TO service_role;


--
-- Name: TABLE shipments; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.shipments TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.shipments TO authenticated;
GRANT ALL ON TABLE public.shipments TO service_role;


--
-- Name: TABLE stock_alerts; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.stock_alerts TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.stock_alerts TO authenticated;
GRANT ALL ON TABLE public.stock_alerts TO service_role;


--
-- Name: TABLE stock_movements; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.stock_movements TO anon;
GRANT SELECT,INSERT,UPDATE ON TABLE public.stock_movements TO authenticated;
GRANT ALL ON TABLE public.stock_movements TO service_role;


--
-- Name: TABLE streaks_historico; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.streaks_historico TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.streaks_historico TO authenticated;
GRANT ALL ON TABLE public.streaks_historico TO service_role;


--
-- Name: TABLE suppliers; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.suppliers TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.suppliers TO authenticated;
GRANT ALL ON TABLE public.suppliers TO service_role;


--
-- Name: TABLE system_settings; Type: ACL; Schema: public; Owner: -
--

GRANT MAINTAIN ON TABLE public.system_settings TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.system_settings TO authenticated;
GRANT ALL ON TABLE public.system_settings TO service_role;


--
-- Name: TABLE tarefas; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.tarefas TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tarefas TO authenticated;
GRANT ALL ON TABLE public.tarefas TO service_role;


--
-- Name: TABLE tenant_members; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.tenant_members TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tenant_members TO authenticated;
GRANT ALL ON TABLE public.tenant_members TO service_role;
GRANT SELECT ON TABLE public.tenant_members TO supabase_auth_admin;


--
-- Name: TABLE tenants; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.tenants TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tenants TO authenticated;
GRANT ALL ON TABLE public.tenants TO service_role;


--
-- Name: TABLE triagem_reprovacoes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.triagem_reprovacoes TO authenticated;
GRANT ALL ON TABLE public.triagem_reprovacoes TO service_role;


--
-- Name: TABLE trocas_devolucoes; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.trocas_devolucoes TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.trocas_devolucoes TO authenticated;
GRANT ALL ON TABLE public.trocas_devolucoes TO service_role;


--
-- Name: TABLE user_devices; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.user_devices TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.user_devices TO authenticated;
GRANT ALL ON TABLE public.user_devices TO service_role;


--
-- Name: TABLE user_roles; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.user_roles TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.user_roles TO authenticated;
GRANT ALL ON TABLE public.user_roles TO service_role;


--
-- Name: TABLE webauthn_challenges; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.webauthn_challenges TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.webauthn_challenges TO authenticated;
GRANT ALL ON TABLE public.webauthn_challenges TO service_role;


--
-- Name: TABLE webhook_events; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,REFERENCES,TRIGGER,MAINTAIN ON TABLE public.webhook_events TO anon;
GRANT SELECT ON TABLE public.webhook_events TO authenticated;
GRANT ALL ON TABLE public.webhook_events TO service_role;


--
-- Name: TABLE xp_historico; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT,MAINTAIN ON TABLE public.xp_historico TO anon;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.xp_historico TO authenticated;
GRANT ALL ON TABLE public.xp_historico TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT,REFERENCES,TRIGGER,MAINTAIN ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT,INSERT,DELETE,UPDATE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--


