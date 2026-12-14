# Auditoria dos refs de backup (`refs/remotes/all/*`) — 14/12/2026

## Por que existe

O repositório carrega 1.825 refs do namespace `all/` vindos de um remoto de backup já
removido do config (`admirals/Estoki_V2`). Sem uma prova de conteúdo, qualquer agente
conclui que "tem trabalho perdido em branch antiga" e refaz o que já está na `main`.
Esta auditoria verifica **ref por ref** se o conteúdo está na `main`.

## Método (não use `git cherry`)

Todos os imports dessas branches entraram por squash, então `git cherry` marca tudo como
"não aplicado" e mente. A prova tem de ser por conteúdo:

```bash
git for-each-ref refs/remotes/all --format='%(refname)' | wc -l
# arquivo novo:
git cat-file -e origin/main:caminho/do/arquivo && echo "presente"
# linha a linha:
git show origin/main:arquivo | grep -Fqx "<linha exata da branch>"
# migration: comparar com supabase/migrations/** ou supabase/migrations/_history/**
```

## Composição do namespace

776 `arquivo/`, 763 `pull/`, 247 `tags`, 22 `heads`, 17 `autosave`
(303 dos `arquivo/` são bundles `.git` empacotados, não branches de trabalho).

## `all/heads` — 22 refs, 12 branches (06–08/12/2026): nada perdido

| branch                                             | conteúdo                                                                                          | prova na `main`                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `feat-sync-mestres-singu-dp-261206-1520`           | `mestres-sync/index.ts`, migrations `SYNC_mestres_singu_dp`, `WMS9_fase2`                         | arquivo presente; migrations byte-idênticas em `_history`                                                            |
| `feat-triagem-quantidades-261206-2345`             | `triagemConclusao.ts`, `GruposReprovacaoCard.tsx`, `RB100`                                        | presentes; `RB100` da `main` = branch + `F724` (melhoria)                                                            |
| `chore-varredura-corrige-v1-v40-261208-1630`       | doc de varredura                                                                                  | 19/19 linhas                                                                                                         |
| `feat-botoes-inertes-261207-1130`                  | `admin-convidar-usuario`, `offlineQueue.ts`, migrations `handle_new_user`, `V008`, `V016`, `F724` | presentes; `V008` da `main` tem `REVOKE ... FROM anon` extra; `handle_new_user` difere só em 1 palavra de comentário |
| `feat-estorno-trocas-261207-0400`                  | `F029`                                                                                            | byte-idêntica                                                                                                        |
| `feat-fefo-sugestao-lote-261208-1300`              | `sugestaoLote.ts`, `useFEFO`, `romaneiopdf`                                                       | presentes                                                                                                            |
| `feat-ondas-planejar-otimizar-261208-1500`         | `_shared/ondaRota.ts`, `wave-optimize`                                                            | presentes                                                                                                            |
| `feat-page-view-ga4-261208-2000`                   | `PageViewTracker.tsx`                                                                             | presente; remoção dos `hoc/*` foi intencional (sem chamador)                                                         |
| `feat-todo-fixme-mfa-sw-261207-0800`               | `F725`, `CodigosDeRecuperacao`, `mfaCodigosBackup`, `filaOfflineIdb`, `register-sw`               | presentes; `F725` byte-idêntica                                                                                      |
| `feat-v12-transicoes-romaneio-entrega-261208-1610` | `state-machines` + testes                                                                         | presentes                                                                                                            |
| `fix-truncate-authenticated-261207-0510`           | `SEC_revoke_truncate_authenticated`                                                               | byte-idêntica                                                                                                        |
| `fix-upstream-25-mkt-261208-2300`                  | `08-PROGRESSO-300-ETAPAS.md`                                                                      | 49/55 linhas                                                                                                         |

## `all/autosave` — 17 refs (10–13/11/2026): nada perdido

| branch                                  | situação                          | prova                                                                                                                                                              |
| --------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `env-supabase-vercel-261113`            | preservado, forma melhor          | `vite.config.ts:87-95` (`envCarregado` + `Object.assign`)                                                                                                          |
| `fix-branch-hygiene`                    | preservado                        | 4/4 linhas                                                                                                                                                         |
| `fix-cd-release-tag`                    | preservado                        | 2/2                                                                                                                                                                |
| `fix-inventario-estado`                 | preservado                        | 6/6                                                                                                                                                                |
| `seguranca-workflows`                   | preservado                        | 24/25                                                                                                                                                              |
| `rls-falso-sucesso-261113`              | preservado, forma melhor          | `exigirLinhaAfetada` em 5+ arquivos; as telas viraram soft delete (`CustomersPage.tsx:118-150`)                                                                    |
| `fix-qa-gate-261112-1333`               | superado                          | meta do branch (branches 7 / statements 5) < `vitest.config.ts:30-33` (6/8/5/6)                                                                                    |
| `seriais-codigo-261113`                 | **branch estava errada**          | branch usou `serial_numbers.codigo`; produção tem `numero_serial` — `SerialsPage.tsx:10-13` documenta                                                              |
| `types-zero-261112`                     | **branch estava errada**          | branch adivinhou `clientes.cnpj_cpf`, `categorias.codigo`, `armazens.capacidade_total_kg/m3`; produção: `cpf_cnpj`, sem `codigo` (tem `icone`), `capacidade_total` |
| `dependabot/globals-17.13.0`            | superado                          | `package.json` em `^17.15.0`                                                                                                                                       |
| `infra-cd-vercel-261113-0856`           | preservado                        | `vercel.json:5` `installCommand: npm ci`                                                                                                                           |
| `fix-cd-prebuilt`                       | intenção preservada, **conferir** | `cd.yml` hoje não usa `--prebuilt=false` nem `&#124;&#124; true` (escopo atual `promo-brindes-2027`) — se a CLI voltar a exigir, reaplicar                         |
| `hermes-h261110-estoki-automacao-local` | preservado                        | 5.075/5.200 linhas; `scripts/graphify-local.mjs` presente com import list maior                                                                                    |

## Conclusão

**Nenhuma das 22 refs de `all/heads` e das 17 de `all/autosave` contém trabalho ausente da
`main`.** As duas que divergem por mérito (`seriais-codigo`, `types-zero`) estão _erradas_
em relação ao schema real de produção — a `main` é a versão correta. Nada foi apagado: os
refs continuam no GitHub e podem ser reauditados a qualquer momento com o método acima.

Único item a monitorar: `fix-cd-prebuilt` (ver acima).
