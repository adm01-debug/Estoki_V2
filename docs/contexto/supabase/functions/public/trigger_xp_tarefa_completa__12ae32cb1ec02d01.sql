CREATE OR REPLACE FUNCTION public.trigger_xp_tarefa_completa()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
