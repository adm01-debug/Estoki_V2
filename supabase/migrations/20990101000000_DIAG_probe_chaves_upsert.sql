-- PROBE TEMPORARIO (nao mergear): confere se os indices unicos reais das tabelas
-- alvo de upsert do front casam com o onConflict que o app usa.
do $probe$
declare
  alvos text[] := array['estoque_posicao','posicoes_estoque','system_settings','gamificacao_usuarios','desafios_usuarios','fornecedor_scores','notificacoes','produtos','fornecedores'];
  t text;
  parte text;
  txt text := '';
begin
  foreach t in array alvos loop
    if to_regclass('public.'||t) is null then
      txt := txt || '[' || t || '] NAO-EXISTE || ';
      continue;
    end if;
    select coalesce(string_agg(pg_get_indexdef(i.indexrelid), ' ; '), 'SEM-INDICE-UNICO')
      into parte
      from pg_index i
      where i.indrelid = ('public.'||t)::regclass and i.indisunique;
    txt := txt || '[' || t || '] ' || parte || ' || ';
  end loop;
  raise exception 'PROBE %', txt;
end $probe$;