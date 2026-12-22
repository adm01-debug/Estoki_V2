-- Resgatado de volume Docker orfao (esquema 87e2d4053193); NAO e migration.
-- Itens: FUNCTION:nova6
-- Bancos de origem (exemplos): 72f20c091fa1/t (+0)

CREATE FUNCTION public.nova6() RETURNS integer
    LANGUAGE sql
    AS $$ select 1 $$;
