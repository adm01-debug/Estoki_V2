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

## Poda das branches — 02/12/2026, depois do merge do resgate

Com a #483 na `main`, as branches cujo trabalho foi resgatado deixaram de ter conteúdo exclusivo.
Antes de apagar qualquer uma, apliquei **quatro critérios em cascata**, do mais barato ao mais
caro, e só apaguei o que passou em algum deles.

### Critério 1 — blob idêntico

Para cada arquivo que a branch tocou, `git rev-parse origin/<branch>:<arquivo>` igual a
`git rev-parse origin/main:<arquivo>`. É igualdade byte a byte, sem interpretação.

### Critério 2 — só formatação

`git diff -w --ignore-blank-lines` vazio: a divergência é espaço em branco e linha vazia.

### Critério 3 — `prettier(arquivo da branch) == arquivo da main`

Este foi o que resolveu a maioria. O resgate passou os docs pelo `prettier --write`, que **repagina
tabela, reflui linha longa e normaliza ênfase** — então o blob muda sem o conteúdo mudar. O teste:
escrever a versão da branch num diretório temporário, rodar

```bash
npx prettier --config /home/user/Estoki_V2/.prettierrc --write "<tmp>/**/*"
```

e comparar com `diff -rq` contra a versão da `main`. **`--config` explícito é obrigatório**: rodando
o prettier de dentro do diretório temporário ele não acha o `.prettierrc` do repo, `printWidth` cai
de 100 para o default 80, e 10 branches "divergiam" por motivo de ferramenta, não de conteúdo — foi
exatamente o falso negativo que apareceu na primeira rodada deste teste.

Passaram por aqui as **126 páginas** de `docs/estado/auditoria-funcionalidades/`
(`claude/amazing-noether-bj3enn`): todas byte a byte iguais ao `prettier` da versão da branch.

### Critério 4 — contenção da contribuição própria

Para branch cujo arquivo a `main` alterou **depois**, comparar o arquivo inteiro não responde nada.
O teste correto é: toda linha que a branch **adicionou** está presente na versão da `main`?

| Branch                                        | Linhas adicionadas                               | Presentes na `main`                                                                                   |
| --------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `claude/docs-regra-pastas-locais-261130-1000` | 13 em `AGENTS.md`                                | **13 de 13** — as outras linhas do arquivo divergem porque a #486 reescreveu 8 fatos desatualizados   |
| `claude/fix-cross-spawn-critico-261201-0751`  | 3 em `package-lock.json` (`cross-spawn` → 7.1.2) | **3 de 3** — o resto do lockfile divergiu porque a #484 removeu `axios`, `lodash-es` e `@storybook/*` |

### Casos tratados à mão, com prova própria

| Branch                                                   | Por que o teste automático não serve       | Prova                                                                                                                                                                           |
| -------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude/chore-auditoria-qa-261123-0108`                  | Os arquivos foram **renomeados** na `main` | `04-PLANO.md` → `07-PLANO-300-ETAPAS.md`, `05-PROGRESSO.md` → `08-…`, `06-BACKLOG.md` → `09-…`. O `diff` entre cada par é só o título, o cabeçalho de aviso e os links internos |
| `claude/docs-auditoria-idx501-525-261129-1654`           | Colisão de nome resolvida com renomeação   | Conteúdo idêntico (normalizado) a `docs/estado/auditoria-mudancas-idx501-525-1412962-37217c6.md`                                                                                |
| `claude/docs-auditoria-mudancas-item102-120-261129-1449` | Idem                                       | Conteúdo idêntico (normalizado) a `docs/estado/auditoria-mudancas-idx102-120-1412962-37217c6.md`                                                                                |

### Resultado

**74 branches remotas → 18.** Apagadas **56**, todas com prova registrada acima.

### O que NÃO foi apagado, e por quê

| Branch                                 | Motivo                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------- |
| `main`                                 | —                                                                       |
| `computador_local`                     | espelho que o dono usa na máquina local                                 |
| `contexto`                             | **dado gerado** pelo workflow `contexto.yml`; não é trabalho a resgatar |
| `automation/inventario-estado`         | **dado gerado** pelo `inventario-estado.yml`, com a PR #466 aberta      |
| 9 × `dependabot/*`                     | PRs #468 a #476 abertas; decisão por PR                                 |
| as branches desta sessão com PR aberta | #488, #489, #490, #491                                                  |

## Branches apagadas

- `claude/amazing-noether-bj3enn`
- `claude/chore-auditoria-defeitos-579-588-291126-1702`
- `claude/chore-auditoria-f312-f321-701-710-261129-1658`
- `claude/chore-auditoria-fnreadme-diag-261129-1750`
- `claude/chore-auditoria-idx162-193-261129-1742`
- `claude/chore-auditoria-idx280-301-261129-1757`
- `claude/chore-auditoria-idx508-616-261129-1729`
- `claude/chore-auditoria-inv063-072-261129-1516`
- `claude/chore-auditoria-qa-261123-0108`
- `claude/chore-auditoria-qa-plano300-261201-1027`
- `claude/chore-auditoria-rv-imp-261129-1413`
- `claude/chore-resgate-docs-auditoria-261202-0130`
- `claude/ci-e2e-timeout-261201-0833`
- `claude/docs-auditoria-advogado-idx376-438-261129-1641`
- `claude/docs-auditoria-alertas-cron-261129-1459`
- `claude/docs-auditoria-base180-189-261129-1105`
- `claude/docs-auditoria-doc01-est01-261129-1341`
- `claude/docs-auditoria-e043-052-261129-1542`
- `claude/docs-auditoria-fnreadme-261129-1426`
- `claude/docs-auditoria-idx0-1-118-120-125-145-146-147-151-154-261129-1716`
- `claude/docs-auditoria-idx123-132-261129-1735`
- `claude/docs-auditoria-idx144-175-261129-1629`
- `claude/docs-auditoria-idx207-217-261129-1602`
- `claude/docs-auditoria-idx267-276-261129-1750`
- `claude/docs-auditoria-idx289-298-261129-1608`
- `claude/docs-auditoria-idx335-358-261129-1640`
- `claude/docs-auditoria-idx360-395-261129-1504`
- `claude/docs-auditoria-idx374-401-261129-1645`
- `claude/docs-auditoria-idx396-406-261129-1507`
- `claude/docs-auditoria-idx405-428-261129-1647`
- `claude/docs-auditoria-idx501-525-261129-1654`
- `claude/docs-auditoria-idx558-567-261129-1659`
- `claude/docs-auditoria-idx586-597-261129-1637`
- `claude/docs-auditoria-idx598-608-261129-1341`
- `claude/docs-auditoria-idx621-631-261129-1530`
- `claude/docs-auditoria-idx632-642-261129-1646`
- `claude/docs-auditoria-idx673-682-261129-1714`
- `claude/docs-auditoria-idx679-689-261129-1655`
- `claude/docs-auditoria-idx691-703-261129-1708`
- `claude/docs-auditoria-idx705-725-261129-1711`
- `claude/docs-auditoria-idx753-762-261129-1705`
- `claude/docs-auditoria-idx77-109-261129-1623`
- `claude/docs-auditoria-idx783-793-261129-1711`
- `claude/docs-auditoria-inv193-202-261129-1545`
- `claude/docs-auditoria-inv203-212-261129-1551`
- `claude/docs-auditoria-lente-advogado-261129-1637`
- `claude/docs-auditoria-mudanca-idx97-142-261129-1328`
- `claude/docs-auditoria-mudancas-item102-120-261129-1449`
- `claude/docs-auditoria-qual01-front01-261129-1735`
- `claude/docs-auditoria-revisao-mudancas-261129-1448`
- `claude/docs-auditoria-rv130-139-261129-1331`
- `claude/docs-regra-pastas-locais-261130-1000`
- `claude/docs-verificacao-inv183-192-261129-1543`
- `claude/feat-edges-guard-papel-261202-0405`
- `claude/fix-cross-spawn-bunlock-261201-0811`
- `claude/fix-cross-spawn-critico-261201-0751`
