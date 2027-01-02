CREATE OR REPLACE FUNCTION private_utils.calculate_lockout_duration(attempt_count integer)
 RETURNS interval
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF attempt_count < 5 THEN
    RETURN INTERVAL '0 seconds';
  END IF;
  RETURN LEAST(
    INTERVAL '30 seconds' * POWER(2, LEAST(attempt_count - 5, 6)),
    INTERVAL '30 minutes'
  );
END;
$function$
