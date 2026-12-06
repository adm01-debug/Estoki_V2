CREATE OR REPLACE FUNCTION public.record_failed_login(p_email text, p_ip_address inet DEFAULT NULL::inet)
 RETURNS TABLE(is_locked boolean, locked_until timestamp with time zone, attempts_count integer, seconds_remaining integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
