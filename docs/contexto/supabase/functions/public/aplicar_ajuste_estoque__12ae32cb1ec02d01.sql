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
$function$
