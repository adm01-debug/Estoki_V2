-- Etapa 253: o trigger de ajuste de estoque passa a aplicar DELTA, com estorno.
--
-- Desenho (o porque esta no corpo para sobreviver a mudancas):
--   * a versao anterior (20260712221346) gravava `quantidade_atual = NEW.quantidade_nova`,
--     isto e, o saldo absoluto que o solicitante viu no momento do pedido. Se o lote se
--     movesse entre o pedido e a aprovacao, as entradas e saidas do periodo eram apagadas.
--   * `diferenca` ja existe e e GENERATED ALWAYS AS (quantidade_nova - quantidade_anterior):
--     o delta correto vem do banco, nunca recalculado aqui.
--   * aprovado -> pendente/rejeitado estorna o mesmo delta. Antes nao havia caminho de volta
--     e desaprovar um ajuste ja aplicado deixava o estoque alterado para sempre.
--   * o trigger `trigger_aplicar_ajuste_estoque` NAO e tocado; muda so o corpo da funcao.
--   * SET search_path TO 'public' fica: sem isso, funcao SECURITY DEFINER e furo de seguranca.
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
$function$;