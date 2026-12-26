CREATE OR REPLACE FUNCTION public.trigger_xp_triagem_completa()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
