CREATE OR REPLACE FUNCTION public.check_login_lockout(p_email text)
 RETURNS TABLE(is_locked boolean, locked_until timestamp with time zone, attempts_count integer, seconds_remaining integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
