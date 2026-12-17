CREATE OR REPLACE FUNCTION public.descontar_pontos(p_user_id uuid, p_valor integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
