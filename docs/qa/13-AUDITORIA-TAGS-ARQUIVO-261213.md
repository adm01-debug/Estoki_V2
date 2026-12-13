# Auditoria das 332 tags `arquivo/*` — método e resultado

Objetivo: provar, com evidência de conteúdo e não de histórico, que nenhuma branch arquivada
carregava trabalho ausente da `main`. Rodado em 13/12/2026 sobre `main@bf8322a55`.

## Por que tag e não branch

Toda branch remota foi deletada só depois de receber tag `arquivo/<AAAAMMDD-HHMM>/<nome>` e de o
`git ls-remote` confirmar o push da tag. As tags são, hoje, a **única cópia** das branches antigas —
por isso a auditoria tem de ser feita nelas.

## Método

1. **Ancestralidade**: `git merge-base --is-ancestor <tag> origin/main`. Resultado: **23** tags são
   ancestrais da `main` (o conteúdo está literalmente no histórico) e **309** não são.
2. **Patch-id**: `git cherry origin/main <tag>`. Resultado: **172** tags com `0` commits fora da
   `main` (patch equivalente, ou seja, mergulhado por squash com o mesmo diff) e **160** com ≥1
   commit "pendente". O `git cherry` **não basta**: squash-merge troca o patch-id, então todo merge
   por squash aparece como pendente.
3. **Conteúdo (o teste que decide)**: para cada commit pendente, `git diff <merge-base> <tag>` lista os
   arquivos tocados; para cada arquivo, o blob da tag é procurado no histórico da `main` com
   `git log --find-object=<blob> origin/main -1`. Blob encontrado = **aquele conteúdo já esteve na
   `main`**; blob não encontrado = conteúdo que a `main` nunca teve.
4. **Desempate**: para os arquivos que existem hoje na `main`, `git diff origin/main:<p> <tag>:<p>` e
   contagem de linhas `+` (linhas que a tag tem e a `main` não).

## Resultado

| Etapa                                            | Número |
| ------------------------------------------------ | ------ |
| Tags `arquivo/*`                                 | 332    |
| Ancestrais da `main`                             | 23     |
| `git cherry` = 0 pendentes                       | 172    |
| Avaliadas pelo teste de blob                     | 160    |
| Pares tag/arquivo com blob nunca visto na `main` | 710    |
| Tags com pelo menos um blob fora                 | 98     |

O número de 710 pares é inflado por um artefato **automático**: a tag
`arquivo/2026-12-12/estoki-contexto-artefato-gerado` carrega `docs/contexto/**` inteiro gerado pelo
workflow `contexto` — 436 dos 710 pares. Sem ele: **274 pares, 97 tags, 126 arquivos distintos**.

## Os 126 arquivos, por categoria

- **`package-lock.json`** (4.055 linhas numa tag): estado antigo do lockfile. `main` está à frente.
- **`src/integrations/supabase/types.ts`** (276–489 linhas): arquivo **gerado** a partir de um estado
  do banco naquele momento. A `main` tem o estado mais recente que ela conseguiu gerar; o `tsc` da
  `main` passa em 0 erros, então nenhum código da `main` depende de coluna ausente.
- **`docs/qa/08-PROGRESSO-300-ETAPAS.md` e `docs/qa/09-BACKLOG-ACHADOS-SEM-ETAPA.md`** (290–342
  linhas): documentos de progresso, reescritos a cada rodada. As tags guardam estados intermediários;
  a `main` tem o fechamento (296 feitas · 0 parciais · 2 pendentes · 2 inválidas).
- **`scripts/automation.config.json`** (+217 na tag): a tag tem **menos** entradas (`rls-audit.test.mjs`
  existe na `main` e não na tag) — `main` à frente.
- **`src/components/common/OnboardingTour.tsx`** (+98 na tag): a tag tem a versão monolítica; a `main`
  tem a refatorada, com `FocusTrap` e `onboardingTourSteps`.
- **`src/services/productService.ts` / `src/pages/Produtos.tsx`** (24 linhas cada): a tag é a variante
  do mesmo trabalho de `produtos.ativo`. A `main` **já tem** `ativo` completo (`.eq("ativo", true)`,
  `update({ ativo: false })`, `update({ ativo: true })` — `productService.ts:22,133,143`), e a coluna
  existe em produção (`boolean`). A variante da tag ainda tem uma regressão própria: `contarPorCurva`
  sem `.eq("ativo", true)`.
- **`src/routes/wmsRoutes.tsx`, `MobileNavigation.tsx`, `haptics.ts`, `prefetch.ts`,
  `useScrollRestoration.ts`, `NotFound.tsx`, `OcupacaoVisual.tsx`, `useDashboard.ts`**: versões
  anteriores dos arquivos, todas substituídas na `main`. São exatamente as branches que a auditoria
  anterior (`docs/qa/12-AUDITORIA-BRANCHES-261212.md`) resolveu em #995, #997 e #996.

## O único artefato sem equivalente na `main`

```
supabase/migrations/20261213140000_PERF_posicoes_estoque_mapa_ordem.sql   (F236)
```

Presente em **6** tags (`20261212-2210/claude/{feat-sla-trocas,fix-serie-movimentacoes,
perf-importacao-lote,perf-ocupacao-visual,perf-realtime-counters}`, `20261212-2211/...`), **ausente da
`main`**. O conteúdo:

```sql
CREATE INDEX IF NOT EXISTS idx_posicoes_mapa_ordem
  ON public.posicoes_estoque (tenant_id, porta_palete, secao, nivel);
ANALYZE public.posicoes_estoque;
```

**Não está perdido**: a **#1019** (`supabase/migrations/20261219130000_PERF_idx_posicoes_mapa_ordem_e_fk_produtos_restrict.sql`,
linhas 10-20 do diff) recria exatamente esse índice — e registra que ele **já existe em produção**, o
que o caracteriza como drift de histórico, não como trabalho descartado. A #1019 está aberta por ser
DDL (Regra 8).

## Conclusão

Nenhum código de outro agente ficou fora da `main`. O único delta real é uma migration de índice cujo
efeito já está em produção e cujo registro está na #1019. As tags **permanecem** — são a única cópia
das branches deletadas e custam zero.
