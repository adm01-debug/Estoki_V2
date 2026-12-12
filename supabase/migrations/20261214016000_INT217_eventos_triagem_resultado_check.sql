-- INT217 / achado F557: eventos_triagem.resultado e TEXT livre e nullable, sem CHECK e sem
-- enum, mesmo sendo filtro de producao (idx_eventos_triagem_status indexa a coluna).
--
-- O dominio e documentado so em comentario na criacao da coluna
-- (20251216161833:69, "resultado TEXT, -- 'aprovado', 'reprovado', 'parcial'"). Como nada no
-- banco forca o vocabulario, cada tela grava e le termos diferentes e o erro aparece como
-- indicador de qualidade baixo, nao como falha.
--
-- Vocabulario inventariado no CODIGO (o banco de producao nao foi consultado):
--   grava: RPC concluir_triagem (20261206235000_RB100) -> aprovado | aprovado_parcial | reprovado
--          src/services/qualityService.ts:8 (TriagemUpdateSchema) -> aprovado | reprovado | ressalva
--          src/types/triagem.ts:9 (ResultadoTriagem) -> aprovado | aprovado_parcial | reprovado | pendente
--   le:    src/components/charts/TriagemCharts.tsx -> aprovado | reprovado | ressalva | conferido_ressalva
--
-- A lista do CHECK aceita todos esses valores. `rejeitado` NAO entra: pertence a
-- inspecoes_qualidade, que tem CHECK proprio. O ramo `resultado IS NULL` e obrigatorio: toda
-- triagem em andamento nao tem resultado e sem ele a tela para de criar registro novo.
--
-- NOT VALID de proposito: o historico de producao nao foi inventariado (MCP sem acesso de
-- leitura nesta sessao). O constraint passa a valer para toda escrita nova imediatamente;
-- o VALIDATE fica para depois do inventario
--   select resultado, count(*) from public.eventos_triagem group by 1 order by 2 desc;
-- Se aparecer valor fora desta lista, a padronizacao do historico e decisao do dono.

do $mig$
begin
  if to_regclass('public.eventos_triagem') is null then
    raise notice 'eventos_triagem inexistente: nada a fazer';
    return;
  end if;

  execute 'alter table public.eventos_triagem drop constraint if exists ck_eventos_triagem_resultado';
  execute $c$
    alter table public.eventos_triagem
      add constraint ck_eventos_triagem_resultado
      check (
        resultado is null
        or resultado in ('aprovado', 'aprovado_parcial', 'reprovado', 'ressalva',
                         'conferido_ressalva', 'pendente')
      ) not valid
  $c$;
end
$mig$;
