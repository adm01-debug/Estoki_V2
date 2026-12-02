# Resgate de trabalho em branches — 02/12/2026

Auditoria byte a byte de **68 branches remotas** de `adm01-debug/Estoki_V2` para garantir que nenhum
trabalho de agente anterior ficasse perdido antes de qualquer limpeza.

## Método (reprodutível)

O clone desta sessão vinha **raso** (`--depth 50`). Com histórico truncado, `git diff main...branch`
usa uma base de merge errada e **mostra como pendente trabalho que já foi squash-merged**. Primeiro
passo foi `git fetch --unshallow` (50 → 6.384 commits). Depois, para cada branch:

```
mb=$(git merge-base origin/main origin/$b)
for f in $(git diff --name-only $mb origin/$b); do
  compara  git rev-parse -q --verify "origin/$b:$f"  com  "origin/main:$f"
done
```

Compara **hash de blob**, não patch: igual = incorporado byte a byte; ausente na `main` = trabalho a
resgatar; diferente = análise manual.

## Resultado

| Classe                                                            | Branches | Ação                               |
| ----------------------------------------------------------------- | -------- | ---------------------------------- |
| Docs de auditoria ausentes na `main`                              | 45       | **resgatadas neste PR** (170 arq.) |
| Conteúdo 100% idêntico à `main` (blob a blob)                     | 6        | seguras para apagar                |
| Divergência só de formatação (prettier já aplicado na main)       | 2        | seguras para apagar                |
| Predecessores renomeados já incorporados                          | 1        | seguras para apagar                |
| Código real ainda aberto (PR #412)                                | 1        | integrar, não apagar               |
| Branches de dado gerado por workflow (`contexto`, `automation/*`) | 2        | manter                             |
| Dependabot                                                        | 9        | decidir por PR                     |

## O que foi resgatado

- `docs/estado/auditoria-funcionalidades/` — **126 arquivos, 30.787 linhas**: o inventário
  funcionalidade-a-funcionalidade por módulo que o `ESTADO_ATUAL.md` declarava **não concluído**
  ("⛔ não inventariado"). Vinha da branch `claude/amazing-noether-bj3enn`, sem PR aberta.
- **44 relatórios de auditoria** em `docs/qa/`, `docs/estado/`, `docs/pendencias/` e `docs/auditoria/`,
  um por branch, nenhum com PR aberta.

### Colisão de nome resolvida sem perda

Duas branches gravaram `docs/estado/auditoria-mudancas-1412962-37217c6.md` com **conteúdo diferente**
(uma audita `rv_D.json`, a outra `rv_neg.json`). Em vez de uma sobrescrever a outra, as duas foram
mantidas, renomeadas pela faixa de índices, seguindo a convenção dos arquivos vizinhos:

- `auditoria-mudancas-idx102-120-1412962-37217c6.md` (de `claude/docs-auditoria-mudancas-item102-120-261129-1449`)
- `auditoria-mudancas-idx501-525-1412962-37217c6.md` (de `claude/docs-auditoria-idx501-525-261129-1654`)

## Provas de equivalência das branches liberadas para apagar

| Branch                                           | Prova                                                                                                                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude/chore-auditoria-qa-plano300-261201-1027` | 6 arquivos, 6 blobs idênticos à `main`                                                                                                                                                |
| `claude/ci-e2e-timeout-261201-0833`              | blob idêntico ao da `main` (squash #482)                                                                                                                                              |
| `claude/docs-regra-pastas-locais-261130-1000`    | blob de `AGENTS.md` idêntico à `main`                                                                                                                                                 |
| `claude/docs-verificacao-inv183-192-261129-1543` | blob idêntico à `main`                                                                                                                                                                |
| `claude/fix-cross-spawn-critico-261201-0751`     | blob de `package-lock.json` idêntico à `main` (squash #480)                                                                                                                           |
| `claude/fix-cross-spawn-bunlock-261201-0811`     | blob de `bun.lock` idêntico à `main` (squash #481)                                                                                                                                    |
| `claude/chore-auditoria-idx280-301-261129-1757`  | `git diff -w --ignore-blank-lines` vazio contra a `main` — só linhas em branco                                                                                                        |
| `claude/docs-auditoria-idx289-298-261129-1608`   | `git diff -w --ignore-blank-lines` vazio contra a `main` — só recuo de continuação                                                                                                    |
| `claude/chore-auditoria-qa-261123-0108`          | `04-PLANO.md`/`05-PROGRESSO.md`/`06-BACKLOG.md` são os predecessores renomeados de `07-PLANO-300-ETAPAS.md`/`08-`/`09-`: diff = só o título, o cabeçalho de aviso e os links internos |

## Correção de fato ao `AGENTS.md`

O `AGENTS.md` afirma que **`npm ci` está quebrado** e aborta em `#loadPeerSet` por peer do
`vitest@5.0.3`. **Não se reproduz** em Node 22.23.5 + npm 10.9.9: a resolução completa e instala
1.378 pacotes em 17s. O que falha é o **postinstall do `cypress`**, que baixa um binário de
`download.cypress.io` — bloqueado por proxy nesta sessão (`statusCode=403`). Com
`CYPRESS_INSTALL_BINARY=0` o `npm ci` termina em 0.

Achado junto: `cypress` e `@percy/cypress` são **dependências mortas** — zero teste Cypress, zero
arquivo de config, zero import em `src/`; só aparecem no `package.json` e em inventários gerados.
