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

## Segunda rodada: `claude/*` recentes, `resgate/*` e `arquivo/*`

Mesmo metodo (`comm -23` de `git ls-tree -r`, nunca `git cherry` nem `git diff` de dois
pontos, que marcava `D` para arquivo que a branch simplesmente nao tem).

| Branch                                                                  | Pendencia real                      | Veredito                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `claude/feat-ocorrencia-ao-finance-ligada-261229-0900`                  | 1 migration                         | **Preservada na PR #1542**. O destino `finance_ocorrencias` existe desligado em producao; a migration liga. O pre-requisito (`20261229190300` no Finance, `745f446b0`) foi conferido em producao: `GET /rest/v1/compras_ajustes` responde 200. Aguarda liberacao do dono porque altera producao. |
| `claude/fix-xp-tenant-sem-sessao-261227-1516`                           | 1 migration                         | **Preservada na PR #1510** (aberta, DDL). Aproveitada a pendencia que ela mesma listava sobre repeticao de `grant-xp`: corrigida na PR #1554, que nao depende da DDL.                                                                                                                            |
| `resgate/20261223/NAO-COMMITADO-3eaacb2`                                | 6+ arquivos `src/`                  | **Removidos de proposito**. `src/hooks/useAsync.ts` saiu em `f3189582d chore: remove 282 arquivos de src/ sem nenhum consumidor (#1475)`.                                                                                                                                                        |
| `arquivo/2026-12-18/*` e `arquivo/soltos-*`                             | dezenas                             | **Removidos de proposito**. Amostra rastreada um a um: `VersionHistory.tsx` e `SavedFiltersDropdown.tsx` sairam em `b2da92f47 chore(limpeza): remove 149 arquivos orfaos verificados um a um (#1265)`. Mesmo padrao para o resto: snapshot de 17/12 de pastas sem consumidor.                    |
| `resgate/20261228/*`, `resgate/f181-1319`, `resgate/20261223/copilot/*` | diff grande, zero arquivo exclusivo | **Superadas**: nenhum arquivo ou migration exclusiva.                                                                                                                                                                                                                                            |

As branches `arquivo/bundles/*` sao copia de backup do proprio repositorio (bundle do
`Estoki_V2.git`), nao trabalho novo.

## Terceira rodada: as `claude/*` de conteudo grande

Fecham o inventario as tres branches `claude/*` que ainda tinham arquivo exclusivo
significativo. Metodo igual ao anterior: `comm -23` de `git ls-tree -r` contra a `main`,
depois busca por **hash do blob** na arvore inteira da `main` (pega o arquivo mesmo com outro
caminho, o que `git diff` entre dois pontos nao encontra).

| Branch                                           | Exclusivos                                             | Veredito e prova                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude/chore-provas-migrations-261226-1630`     | 96 (72 `src/` + 24 migrations + `capacitor.config.ts`) | **Removidos de proposito**. Os 72 `src/` sao o mesmo lote orfao da #1265/#1475. As 24 migrations estao em `_archived/2026-12-27-nunca-aplicadas/` com blob identico. `capacitor.config.ts` saiu em `156946d99 chore(F383): remove 13 dependencias que nenhum arquivo importava (#1487)` — blob `167c947c050` e o mesmo da branch, e a `main` nao tem nenhuma referencia a `capacitor`. |
| `claude/fix-papel-tarefas-e-pedidos-261227-1014` | 29                                                     | **Tudo preservado.** As 28 migrations tem blob identico em `_archived/2026-12-27-nunca-aplicadas/`. O restante e o `capacitor.config.ts` acima.                                                                                                                                                                                                                                        |
| `claude/fix-f367-armazens`                       | 0                                                      | **Superada**: diff grande, zero arquivo exclusivo.                                                                                                                                                                                                                                                                                                                                     |

### Residuo do worktree

`supabase/migrations/20261226110000_F313_move_stock_saldo_todos_eventos.sql` estava solto
(untracked) no worktree de auditoria, heranca da sessao anterior. Conferido contra o arquivado:
o corpo SQL e **equivalente** — a unica diferenca real e a extraccao das listas de eventos para
`v_baixa` / `v_entrada`, ja que na `main` o trabalho entrou completo na #1443
(`0d02b12a5 fix: move_stock ajusta saldo do lote nos 14 eventos (F313)`) e foi refinado na #1506.
Nada novo a preservar; o orfao foi removido para nao poluir a arvore.

**Conclusao do inventario**: nenhuma branch do remoto contem trabalho de agente que nao esteja
na `main`, arquivado de proposito ou preservado em PR aberta.
