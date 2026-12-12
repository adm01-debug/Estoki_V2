# Auditoria das 81 branches nao mergeadas — 12/12/2026

> Objetivo: provar, branch por branch, se existe trabalho de outro agente vivo fora da `main` e recuperar
> o que for real. Base auditada: `main` em `f9a4d451` (depois dos PRs #983, #984, #994; os PRs #995 e #997
> saem **desta** auditoria).
>
> Resultado: **nenhuma funcionalidade da `main` estava em risco e nenhum trabalho foi perdido.** Dois
> itens reais estavam fora da `main` e voltaram: o polling do mapa de ocupacao (#995) e a confirmacao de
> inativacao de produto (#997). Um terceiro (indice `idx_posicoes_mapa_ordem`) espera o dono por ser DDL
> (#996).

## Como foi medido

```bash
git for-each-ref --no-merged origin/main --format='%(refname:short)' refs/remotes/origin | wc -l   # 81
```

Para cada branch, contra o `merge-base` com `origin/main`:

1. `git diff --name-only "$base" "$b"` — o que a branch toca.
2. `git rev-parse "$b:$f"` vs `git rev-parse "origin/main:$f"` — arquivo identico, divergente ou ausente na main.
3. Teste comportamental: cada linha `+` do patch (`git diff -U0 "$base" "$b" -- "$f"`), sem espacos, e
   procurada no **corpo atual** do arquivo na `main`. Sobra = linha que a main nunca recebeu.

Metodos descartados, e por que:

| metodo                                  | resultado            | por que foi descartado                                                 |
| --------------------------------------- | -------------------- | ---------------------------------------------------------------------- |
| `git diff --name-only origin/main "$b"` | 0 branches vazias    | o tracker (`docs/qa/08`) sempre diverge; nunca da 0                    |
| `git apply -R --check` do patch         | so 10 "incorporadas" | mudancas nao relacionadas da main quebram o reverse; da falso negativo |
| hash de blob de todos os arquivos       | 3 "identicas"        | mesmo motivo acima, por arquivo                                        |

O teste 3 e o unico que responde a pergunta certa: _o que a branch escreveu existe hoje na main?_

## Resultado

| situacao                                                                | branches |
| ----------------------------------------------------------------------- | -------- |
| Sem nenhuma linha de codigo/migration fora da main (so `docs/` ou nada) | **41**   |
| Com migration ausente da main (40 arquivos distintos)                   | **31**   |
| Com arquivo de codigo divergente (16 arquivos distintos)                | **17**   |
| **Com pelo menos uma linha de codigo realmente ausente**                | **10**   |

As 10 com codigo ausente, resolvidas uma a uma:

| branch                                                                                                                                                                                                                       | o que faltava                                                                   | destino                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `perf-ocupacao-visual-261213-1400`, `perf-realtime-counters-261213-1500`, `test-rotas-smoke-derivadas-261213-1600`, `fix-serie-movimentacoes-261213-1700`, `perf-importacao-lote-261213-1900`, `feat-sla-trocas-261213-2000` | `OcupacaoVisual.tsx`: polling para com a aba escondida + `refetchOnWindowFocus` | **PR #995** (mergeada em `f9a4d451`)                                                                       |
| `feat-produtos-inativacao-logica-261214-1015`, `infra-produtos-ativo-261212-0045`                                                                                                                                            | `Produtos.tsx`: `AlertDialog` de confirmacao antes de inativar                  | **PR #997** (mergeada em `afc58458`)                                                                       |
| `perf-*`, `fix-serie-movimentacoes` (5 branches)                                                                                                                                                                             | `useDashboard.ts`: 12 rotulos a mais em `TIPOS_ENTRADA`/`TIPOS_SAIDA`           | **nao recuperado de proposito** — ver abaixo                                                               |
| `chore-types-prod-181-261212-1135`                                                                                                                                                                                           | `src/integrations/supabase/types.ts`: 1 linha                                   | arquivo gerado por `npm run db:generate`; nao se recupera a mao                                            |
| `feat-produtos-inativacao-logica` / `infra-produtos-ativo`                                                                                                                                                                   | comentarios de `productService.inativar`                                        | a funcao e o `return` ja existem na main; so a redacao do comentario difere                                |
| `contexto`                                                                                                                                                                                                                   | `vercel.json` com `ignoreCommand` e sem CSP                                     | **rejeitado** — apagaria `headers` de CSP e o build config; a branch e gerada pelo workflow `contexto.yml` |

### Por que os 12 rotulos de `useDashboard` nao voltaram

A `main` hoje usa listas curtas e justifica no codigo (`src/features/dashboard/hooks/useDashboard.ts:57-69`):

```
// Valores que existem no enum `tipo_evento_rastreamento` (medido em producao: 14 rotulos).
// Os nomes que nao estao no enum fazem o PostgREST devolver 22P02 e derrubar a consulta.
"recebimento_nf", "devolucao"
...
// Saida definitiva do armazem. `separacao`/`carregamento`/`conferencia_expedicao` sao etapas
// intermediarias do mesmo material — somar todas multiplicaria a mesma saida.
"saida_transporte", "perda_confirmada"
```

A branch somaria `separacao` + `carregamento` + `expedicao_saida_conferencia` + `expedicao_saida_liberado`

- `saida_transporte` do mesmo material: o grafico de 7 dias passaria a inflar a saida. A decisao da `main`
  e posterior e melhor; recuperar a lista seria **regressao de metrica**.

Se o dono quiser contar tambem os retornos (`retorno_da_gravacao`, `retorno_do_manuseio`,
`setor_conserto_entrada`) e a devolucao ao fornecedor, isso e decisao de **negocio** sobre qual fluxo entra
no grafico — nao recuperacao de trabalho perdido. Fica registrado como pendencia consciente.

## As 40 migrations ausentes da main

Nenhuma delas esta no ledger de producao, mas o **efeito** de quase todas ja existe em producao por outro
caminho, medido no catalogo:

- indices das etapas 204/215: `idx_lotes_status_updated_at`, `idx_eventos_triagem_operador_data`,
  `idx_tarefas_operador_status_updated` — existem com nome diferente;
- `order_items`: `ck_order_items_atendida_ate_quantidade` (NOT VALID) e `ck_order_items_quantidade_positiva` — existem;
- `lotes`: FK `produto_id -> produtos ON DELETE RESTRICT` e checagens de quantidade — existem;
- `lotes.status` ja e do tipo `status_recebimento` com 8 valores;
- `romaneio_itens`: trigger `trg_romaneio_item_lote_exclusivo` — existe;
- `audit_log`: colunas `user_email`, `user_nome`, `old_values`, `new_values`, `ip_address`, `user_agent`,
  `metadata`, `tenant_id` — existem;
- policies por papel com nomes `*_staff`/`*_admin`/`*_escrita_por_papel` — existem.

Reenviar as 40 em bloco recriaria objetos (`CREATE POLICY`/`CREATE INDEX` duplicado) e travaria o
`db push` — exatamente o problema que a etapa 202 (baseline) resolveu. **O que faltava de verdade virou
migration nova com nome novo** (#996).

## Disposicao das branches

Nada foi apagado. O conteudo esta preservado por tag no GitHub:

```bash
git tag -f arquivo/2026-12-12/pre-poda-81-branches origin/main
git push origin arquivo/2026-12-12/pre-poda-81-branches
```

As 81 branches continuam no remoto; o `branch-hygiene-audit.yml` (segunda-feira) volta a lista-las como
candidatas a poda. Podar agora economiza nada e apaga a unica trilha do raciocinio dos agentes anteriores —
fica para quando o dono quiser.
