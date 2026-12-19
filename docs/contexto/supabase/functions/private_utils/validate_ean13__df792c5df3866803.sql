CREATE OR REPLACE FUNCTION private_utils.validate_ean13(ean text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    sum_even integer := 0;
    sum_odd  integer := 0;
    checksum integer;
    i        integer;
BEGIN
    IF length(ean) != 13 OR ean !~ '^[0-9]+$' THEN
        RETURN false;
    END IF;
    FOR i IN 1..12 LOOP
        IF i % 2 = 0 THEN
            sum_even := sum_even + (substring(ean from i for 1)::integer);
        ELSE
            sum_odd  := sum_odd  + (substring(ean from i for 1)::integer);
        END IF;
    END LOOP;
    checksum := (10 - ((sum_odd + (sum_even * 3)) % 10)) % 10;
    RETURN checksum = (substring(ean from 13 for 1)::integer);
END;
$function$
