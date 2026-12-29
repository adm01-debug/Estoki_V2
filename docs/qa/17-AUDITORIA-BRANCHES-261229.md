# Auditoria de branches — 29/12/2026

Varredura de **1.081 branches remotas** (`origin/*`, sem dependabot) pelo metodo
`git cherry origin/main origin/<branch>`, que lista so o que a `main` ainda nao contem.
Depois, cada branch com conteudo pendente foi conferida **arquivo a arquivo** contra a `main`
(`git ls-tree` + comparacao de blob), para separar trabalho perdido de trabalho velho.

## Resultado

| Branch                                                 | Commits fora da `main` | Veredito                   | Prova                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------ | ---------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resgate/20261228/f313-edges`                          | 20                     | **Superada pela `main`**   | `search-orders/index.ts` e `validate-ean/index.ts` na `main` usam `corpoValidado`/`semValidacao` (Zod + envelope); a branch tem a versao anterior com `req.json()` cru e 400 sem lista de campos. As migrations que a branch "remove" sao anteriores as da `main`.                                        |
| `claude/feat-ocorrencia-quantidade-real-261227-1825`   | 38                     | **Superada pela `main`**   | `src/services/quantidadeDaOcorrencia.ts` existe **so na `main`** (a branch nao o tem). `compras_sem_lote()` e o aviso `estoki_lote_id` estao na `main` em `20270105230000_RECEBIMENTO_compras_sem_lote.sql` e `20270105270000_OCORRENCIA_com_o_lote_e_compras_sem_lote.sql`. Nenhuma migration exclusiva. |
| `resgate/20261228/ocorrencia-qtd`                      | 36                     | **Superada pela `main`**   | Mesma migration `20270105260000_OCORRENCIA_...`; a branch nao tem nenhum arquivo de `src/` que a `main` nao tenha.                                                                                                                                                                                        |
| `claude/feat-o-que-vai-chegar-261227-1650`             | 35                     | **Superada pela `main`**   | Zero migrations exclusivas, zero arquivos `src/` exclusivos.                                                                                                                                                                                                                                              |
| `claude/feat-inventario-gera-contagens-261227-1615`    | 31                     | **Superada pela `main`**   | Zero migrations exclusivas (`20270105220000_INVENTARIO_ciclo_gera_contagens.sql` ja esta na `main`), zero arquivos `src/` exclusivos.                                                                                                                                                                     |
| `claude/feat-chegada-e-cancelamento-261227-1002`       | 23                     | **Superada pela `main`**   | Zero migrations exclusivas (`20270105200000_E356_chegada_do_material.sql` ja esta na `main`), zero arquivos `src/` exclusivos.                                                                                                                                                                            |
| `claude/fix-recebimento-e-estoque-junto-261227-1018`   | 11                     | **Arquivada de proposito** | As 3 migrations exclusivas estao em `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/` na `main`: foram descartadas por decisao registrada, nao perdidas.                                                                                                                                        |
| `claude/feat-pessoas-tarefas-0231-261227-0103`         | 9                      | **Preservada em PR**       | `20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` (5.507 linhas), `src/features/tarefas/clienteDoKit.ts` e seu teste estao na **PR #1521**, aberta. E DDL: aguarda liberacao do dono.                                                                                                              |
| `claude/fix-papel-tarefas-e-pedidos-261227-1014`       | 1                      | **Recuperada**             | O codigo (`exigirPapel` nas 5 funcoes) ja estava na `main`; so o teste faltava. Trazido byte a byte na **PR #1549** (20 testes passando com `deno test`).                                                                                                                                                 |
| `claude/fix-aplicar-so-pelo-fluxo-oficial-261229-0800` | 1                      | **Ja incorporada**         | `git cherry-pick` retornou "previous cherry-pick is now empty". `FLUXO_OFICIAL` esta em `scripts/db-audit/aplicar-pendentes.mjs:32-34` e a trava em `:3627`.                                                                                                                                              |

As demais branches sem conteudo pendente ja estao integralmente na `main`.

## Conclusao

Nenhum trabalho de agente de IA ficou perdido. O que parecia pendente se divide em tres
casos: trabalho **superado** por versoes melhores ja na `main`, migrations **descartadas
de proposito** (arquivadas) e um conjunto **preservado em PR aberta** (#1521 e #1549).
