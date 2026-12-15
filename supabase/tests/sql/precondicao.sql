CREATE OR REPLACE FUNCTION ok(n int, descricao text, condicao boolean) RETURNS text
LANGUAGE plpgsql AS $$
begin
  if condicao is not true then
    raise exception 'FALHOU [%] %', n, descricao;
  end if;
  raise notice 'ok % %', n, descricao;
  return 'ok ' || n;
end
$$;