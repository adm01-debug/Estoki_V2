-- F016 (Alta, onda 8): ajuste aprovado sem lote_id nao alterava estoque nenhum,
-- mas registrava a mudanca no audit_log como se tivesse corrigido.
--
-- Todo o efeito sobre o estoque vivia dentro de `IF NEW.lote_id IS NOT NULL`:
-- ajuste por posicao (posicao_id preenchido) e ajuste por produto (nem lote nem
-- posicao) eram aprovados em silencio, o saldo ficava intacto e o audit_log
-- anunciava 'Ajuste de estoque aprovado'. As 4 linhas reais de ajustes_estoque
-- tinham lote_id NULL.
--
-- Ordem de resolucao do alvo:
--   1. lote_id       -> lotes.quantidade_atual (comportamento anterior, preservado)
--   2. posicao_id    -> estoque_posicao (uma linha por produto+posicao)
--   3. nenhum dos dois -> RAISE EXCEPTION: o trigger e AFTER UPDATE, entao a
--      excecao aborta a aprovacao inteira em vez de gravar mentira na auditoria.
--      A tela ja exige lote (src/pages/AjustesEstoque.tsx), entao este ramo so
--      e alcancado por escrita direta na tabela.
CREATE OR REPLACE FUNCTION public.aplicar_ajuste_estoque()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
    IF (OLD.status = 'pendente' AND NEW.status = 'aprovado') THEN
        IF NEW.lote_id IS NOT NULL THEN
            UPDATE public.lotes
            SET quantidade_atual = NEW.quantidade_nova,
                updated_at = now()
            WHERE id = NEW.lote_id;
        ELSIF NEW.posicao_id IS NOT NULL THEN
            -- O saldo por posicao pode nao existir ainda: nesse caso nao ha o que
            -- sobrescrever e o ajuste e recusado, para nao criar saldo do nada.
            IF NOT EXISTS (
                SELECT 1 FROM public.estoque_posicao
                WHERE produto_id = NEW.produto_id AND posicao_id = NEW.posicao_id
            ) THEN
                RAISE EXCEPTION 'Ajuste %: produto % nao tem saldo na posicao %',
                    NEW.id, NEW.produto_id, NEW.posicao_id
                    USING ERRCODE = 'no_data_found';
            END IF;

            UPDATE public.estoque_posicao
            SET quantidade = NEW.quantidade_nova,
                updated_at = now()
            WHERE produto_id = NEW.produto_id AND posicao_id = NEW.posicao_id;
        ELSE
            RAISE EXCEPTION 'Ajuste %: informe lote_id ou posicao_id para alterar o estoque',
                NEW.id
                USING ERRCODE = 'not_null_violation';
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
            COALESCE(NEW.lote_id::text, NEW.posicao_id::text, NEW.produto_id::text),
            'Ajuste de estoque aprovado: ' || NEW.motivo,
            jsonb_build_object('quantidade', NEW.quantidade_anterior),
            jsonb_build_object('quantidade', NEW.quantidade_nova)
        );
    END IF;
    RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.aplicar_ajuste_estoque() IS
    'F016: aplica ajuste aprovado em lote, posicao ou aborta quando nao ha alvo.';