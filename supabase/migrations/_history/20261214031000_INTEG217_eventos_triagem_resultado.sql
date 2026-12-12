-- Etapa 217 (achado F557) -- fecha o vocabulario de eventos_triagem.resultado.
--
-- Defeito: `resultado` e TEXT livre e nullable desde
-- 20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:69 (so um comentario dizia
-- `-- 'aprovado', 'reprovado', 'parcial'`). Sem constraint, cada caminho de escrita adotou
-- um nome diferente para o mesmo conceito e o indicador de qualidade saiu menor que o real.
--
-- Inventario completo no CODIGO (o banco de producao nao foi consultado: o MCP Supabase nao
-- tem acesso de leitura nesta sessao, e a contagem real fica como passo pos-deploy).
--
--   escrevem hoje:
--     * supabase/migrations/20261206235000_RB100_triagem_quantidades_e_grupos.sql:250-254
--       (RPC concluir_triagem) -> 'aprovado' | 'reprovado' | 'aprovado_parcial'
--     * src/services/qualityService.ts:8 (zod do finalize)
--       -> 'aprovado' | 'reprovado' | 'ressalva'
--
--   leem/comparam (nao podem sair do dominio, mesmo sem escritor vivo: a coluna e TEXT desde
--   2025 e o historico pode conter esses valores):
--     * src/components/charts/TriagemCharts.tsx:63 -> 'ressalva' | 'conferido_ressalva'
--     * src/features/quality/components/DefeitoHistorico.tsx:62-65
--       -> 'reprovado' | 'parcial' | 'conserto' | 'ressalva'
--     * src/features/quality/pages/TriagemPage.tsx:229 -> 'ressalva' | 'triagem_conferencia'
--     * src/features/quality/pages/TriagemPage.tsx:233 -> 'divergente'
--     * src/features/quality/types/index.ts:10 e src/types/triagem.ts:9 -> 'pendente'
--
-- 'rejeitado' e 'condicional' NAO entram: sao de inspecoes_qualidade, que ja tem CHECK proprio
-- (supabase/migrations/20260512191837_f5adf735-91d3-42eb-ad33-5df7971ca664.sql:5) e e a tabela
-- consultada por src/hooks/useQualityControl.ts:9.
--
-- Uniao dos vocabularios = 10 valores. Esta migration absorve as duas implementacoes paralelas
-- da etapa 217 (a lista de 6 valores e a de 4): qualquer leitor do repo fica dentro do CHECK, e
-- nenhuma escrita legitima passa a ser barrada.
--
-- NULL continua valido de proposito: triagem em andamento (sem data_fim) ainda nao tem resultado.
--
-- Idempotente: drop if exists antes do add. `NOT VALID` + VALIDATE para nao travar a tabela;
-- o VALIDATE fica em bloco guardado para que historico legado fora do vocabulario nao aborte o
-- deploy -- nesse caso a constraint fica NOT VALID, segue guardando escritas novas, e o NOTICE
-- mostra a divergencia para tratamento posterior (padronizar historico e decisao do dono).
do $mig$
begin
  if to_regclass('public.eventos_triagem') is null then
    raise notice 'etapa 217: public.eventos_triagem ausente, nada a fazer';
    return;
  end if;

  alter table public.eventos_triagem
    drop constraint if exists ck_eventos_triagem_resultado;

  alter table public.eventos_triagem
    add constraint ck_eventos_triagem_resultado
    check (
      resultado is null
      or resultado in (
        'aprovado',
        'aprovado_parcial',
        'conferido_ressalva',
        'conserto',
        'divergente',
        'parcial',
        'pendente',
        'reprovado',
        'ressalva',
        'triagem_conferencia'
      )
    ) not valid;

  begin
    alter table public.eventos_triagem
      validate constraint ck_eventos_triagem_resultado;
  exception when check_violation then
    raise notice 'etapa 217: historico de eventos_triagem.resultado tem valor fora do vocabulario; constraint fica NOT VALID e continua bloqueando escritas novas';
  end;
end
$mig$;
