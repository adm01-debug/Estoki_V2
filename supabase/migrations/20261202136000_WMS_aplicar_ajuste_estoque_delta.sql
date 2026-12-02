-- Aprovar um ajuste de estoque sobrescreve o saldo do lote com valor absoluto e apaga tudo o que
-- entrou ou saiu desde que o ajuste foi pedido. E nao existe estorno.
--
-- Evidencia: 20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:3-38 e a definicao vigente
-- de aplicar_ajuste_estoque. :12-15 grava
-- UPDATE public.lotes SET quantidade_atual = NEW.quantidade_nova (absoluto, nao delta), e :10 so
-- cobre OLD.status='pendente' AND NEW.status='aprovado' — reverter um ajuste aprovado nao desfaz
-- nada. O gatilho e o de 20260512184350_7521ec5d-dede-4abe-af59-a1a559379106.sql:94-98
-- (AFTER UPDATE ... WHEN OLD.status IS DISTINCT FROM NEW.status) e NAO e recriado aqui.
--
-- O defeito nao e latente: o formulario preenche lote_id de verdade
-- (src/pages/AjustesEstoque.tsx:111-113 bloqueia sem lote, :119 envia o id, :241-274 tem o
-- seletor), e src/hooks/useAdjustments.ts:102 aprova de dentro da tela.
--
-- Correcao: aplicar o DELTA (NEW.diferenca, coluna gerada em 20260512184350:9 — nao recalcular)
-- e acrescentar o ramo de estorno quando um ajuste aprovado volta para pendente ou rejeitado.
-- O INSERT em public.audit_log de :18-34 e preservado integralmente e o estorno tambem e
-- registrado, com old/new trocados.
--
-- Depende de 20261202135000_WMS_ajustes_estoque_vocabulario.sql (carimbo anterior), que garante
-- que status so assume 'pendente', 'aprovado' ou 'rejeitado' — e o que permite confiar no
-- literal minusculo aqui.
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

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
            'adjust',
            'estoque',
            COALESCE(NEW.lote_id::text, NEW.produto_id::text),
            'Estorno de ajuste de estoque: ' || NEW.motivo,
            jsonb_build_object('quantidade', NEW.quantidade_nova),
            jsonb_build_object('quantidade', NEW.quantidade_anterior)
        );
    END IF;
    RETURN NEW;
END;
$function$;
