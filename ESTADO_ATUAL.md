# ESTADO ATUAL DO SISTEMA — ESTOKI V2

> Auditoria de estado executada em **16/08/2026** sobre a branch `claude/system-status-features-87vzl5`.
> Método: medição direta do código e do banco de produção (somente leitura). Documentação do projeto
> tratada como hipótese a testar, nunca como fonte.
>
> ⚠️ **Esta auditoria está INCOMPLETA.** Leia a seção _Cobertura desta auditoria_ antes de decidir
> qualquer coisa com base nela. O que está aqui foi verificado; o que não foi está declarado.
>
> **Precedência (22/12/2026):** onde houver divergência, valem nesta ordem a seção _Atualização
> 12/12/2026_ abaixo, depois `docs/estado/` (auditorias mais recentes) e por fim esta cabeça de
> 16/08/2026. As medições de schema/cron desta cabeça são de agosto e já não descrevem produção.

---

## 🔄 Atualização 12/12/2026 — releitura de produção (etapas 091 e 188)

> Medição direta do banco de produção `ookjbflsnoefnsixrspc` pela Management API
> (`POST /v1/projects/{ref}/database/query`, somente leitura), repo em `main` = `c3b96197`.
> **Esta seção vence a de 02/12/2026 e a de 10/12/2026 abaixo, onde houver divergência** — o schema
> cresceu e o ledger foi reconciliado desde então.

**Schema vivo (12/12/2026):**

| Métrica                                        | Valor medido                                      |
| ---------------------------------------------- | ------------------------------------------------- |
| Postgres                                       | **17.11**                                         |
| Tabelas em `public`                            | **100**                                           |
| Tabelas sem RLS                                | **0**                                             |
| Tabelas com RLS e nenhuma policy               | **0**                                             |
| Policies                                       | **329** (238 `PERMISSIVE` · 91 `RESTRICTIVE`)     |
| Policies que citam o papel `anon`              | **6** — todas de negação, nenhuma concede acesso  |
| Colunas `tenant_id`                            | **79** (78 `NOT NULL` com default; 1 nullable)    |
| Colunas `warehouse_id`                         | **6**                                             |
| Policies com `tenant` no nome                  | **86**                                            |
| Funções em `public`                            | **124** (76 `SECURITY DEFINER`)                   |
| `SECURITY DEFINER` sem `search_path` fixo      | **0**                                             |
| Cron jobs                                      | **8**, todos ativos                               |
| Ledger `supabase_migrations.schema_migrations` | **402** registros, versão máxima `20261216160000` |

Os 8 crons: `db-health-check` @hourly · `calculate-kpis-hourly` 5 \* · `dashboard-mv-refresh` 07:20 ·
`produtos-sync-catalogo` \*/30 · `relatorios-agendados-enviar-hourly` 10 \* · `reorder-check-daily`
06:30 · `stock-alert-daily` 06:45 · `alert-expiration-daily` 07:00.

As 6 policies que citam `anon` são todas _denies_ restritivos: `login_attempts.sem_select_anon`,
`login_attempts.sem_insert`, `login_attempts.sem_update`, `login_attempts.sem_delete`,
`lot_movements.sem_delete` e `stock_movements.sem_delete` — nenhuma delas concede leitura ou escrita.
Isso é coerente com a ausência de policy permissiva para `anon` registrada em 02/12.

**Etapa 091 — isolamento multi-empresa.** Os invariantes que a etapa cobrava estão medidos acima:
79 tabelas carregam `tenant_id` (só `integration_logs` aceita nulo, porque registra chamada de integração
antes de haver tenant resolvido), 0 tabelas com `tenant_id` e RLS ligada ficaram sem nenhuma policy, e
0 tabelas de `public` estão sem RLS. Duas consequências que o número sozinho não mostra:

- **`RLS FORCE` está desligado em 100% das tabelas** (0 com `relforcerowsecurity`), e o `service_role`
  do Supabase ignora RLS por desenho. Toda edge function e todo cron escrevem com essa chave — por isso
  o isolamento real depende de **cada RPC/edge validar o tenant no corpo**. Foi exatamente esse o defeito
  fechado na etapa 174 (`transferir_estoque` sem nenhuma referência a tenant, `move_stock` quebrando sob
  service_role porque `auth.uid()`/`effective_tenant_id()` são nulos nesse contexto).
- **`tenant_id` tem default `effective_tenant_id()`**, que resolve nulo fora de sessão autenticada. Os
  triggers `trg_estoque_posicao_fill_tenant` e `trg_rastreamento_fill_tenant` (migration
  `20261216160000`) existem para preencher a coluna derivando-a da posição/produto/lote quando o INSERT
  vem sem tenant.

**Etapa 188 — migrations do repo × ledger de produção.** Medido no mesmo dia:

- Arquivos `.sql` em `supabase/migrations/`: **313**.
- Registros no ledger de produção: **402** (versão máxima `20261216160000`).
- **Arquivos sem registro no ledger: 0.** Todo arquivo do repo tem a sua versão carimbada — o risco
  registrado antes ("qualquer `db push` reexecuta as pendentes e trava em `CREATE POLICY`/`CREATE INDEX`
  duplicado") **não existe mais**.
- **Registros no ledger sem versão de arquivo idêntica: 89.** Destes, **87 casam com um arquivo do repo
  dentro de ±2 minutos** — o ledger grava o instante do `INSERT`, que caiu 1 a 3 segundos fora do nome do
  arquivo. Os outros 2 e um punhado de linhas com segundos inválidos (`20261130096000`,
  `20261207260000`: o campo de segundos chega a `60`) não casam por horário, mas o efeito de cada um está
  no schema. **A única linha comprovadamente sem origem no repo é `20261210030000_watchdog_cron_alerta_26h`**,
  aplicada direto em produção por uma sessão anterior. As três listas completas estão em
  `docs/agentes/banco.md`.
- Os nomes batem em **234 dos 313** pares repo×ledger. A diferença é só de forma: o ledger antigo grava
  `<timestamp>_<uuid>` ou nome vazio, e a comparação que importa — a **versão** — casa em 313 de 313.

---

## 🔄 Atualização 02/12/2026 — medição de produção e dos gates (etapas 091, 188, 159, 280)

> ⚠️ **Vencida pela seção de 12/12/2026 acima** (tabelas 96 → 100, policies 323 → 329, funções 85 → 124,
> crons 6 → 8, arquivos 215 → 313, ledger 125 → 402). Mantida como registro histórico da medição.

> Produção lida pelo workflow `inventario-estado` (run
> [46799626364](https://github.com/adm01-debug/Estoki_V2/actions/runs/46799626364), somente leitura
> via Management API), carimbo `medido_em = 2026-12-02T03:09:18Z` no `banco.json` que esse run gerou.
> **A branch `automation/inventario-estado` recebe force-push a cada run** — citá-la sem commit não
> deixa rastro: todos os números desta seção foram reconferidos no commit `7561e1d5` dessa branch
> (`inventario/estado/banco.json`, `medido_em = 2026-12-02T03:56:07Z`) e batem um a um. Repo medido em
> `main` = `d2449c61`. Esta seção vence as anteriores onde houver divergência.

**Banco de produção `ookjbflsnoefnsixrspc` (02/12/2026 03:09 UTC):**

| Métrica                        | Valor medido              |
| ------------------------------ | ------------------------- |
| Postgres                       | **17.11**                 |
| Tabelas em `public`            | **96**                    |
| Tabelas sem RLS                | **0**                     |
| Policies                       | **323**                   |
| Policies permissivas p/ `anon` | **nenhuma** (lista vazia) |
| Funções em `public`            | **85**                    |
| Cron jobs                      | **6**, todos ativos       |

Os 6 crons: `db-health-check` @hourly · `produtos-sync-catalogo` \*/30 · `reorder-check-daily` 06:30 ·
`stock-alert-daily` 06:45 · `alert-expiration-daily` 07:00 · `dashboard-mv-refresh` 07:20.

**Migrations — número único, para acabar com as três contagens divergentes (163 / 166 / 212):**

- Arquivos em `supabase/migrations/`: **215** (`ls supabase/migrations/*.sql | wc -l`, 02/12/2026).
- Ledger de produção `supabase_migrations.schema_migrations`: **125 registros**, versão máxima
  **20261130140000**.
- **Não conclua daí que 125 dos 215 arquivos estão aplicados.** O ledger do projeto oficial grava
  `version` com segundos diferentes do nome do arquivo (ver `inventario/estado/README.md`), então a
  comparação arquivo-por-arquivo não é confiável sem ler o schema. O que está provado é: 215 arquivos
  no repo e 125 linhas no ledger. Nenhum workflow aplica DDL automaticamente; o único caminho de apply
  pelo CI é o dispatch manual `.github/workflows/migrations-producao.yml` com `modo = aplicar` e a
  confirmação `APLICAR` (o padrão é `ler`, somente leitura).
- **Divergência que sobra:** `docs/agentes/banco.md:39` e `:56` dizem **212 arquivos** (texto que
  entrou na `main` pelo PR #495). Medi **215** na `main` e nesta branch; `banco.md` está errado e
  **fora da lista de arquivos desta PR** — até ser corrigido, vale o 215 desta seção.

**Isolamento multi-empresa (etapa 091) — medido em 10/12/2026.** Consulta direta a
`information_schema.columns` e `pg_policies` em produção (`ookjbflsnoefnsixrspc`), via Management API
`/database/query/read-only` (o MCP `supabase-estoki` continua respondendo 401 "Invalid access token"
nesta sessão também — mesmo erro de sessões anteriores; o contorno é o mesmo mecanismo de
`scripts/db-audit/aplicar-pendentes.mjs`, que não depende desse MCP):

- **102 tabelas** em `public` (número sobe com o tempo; a seção de 29/11 abaixo registrava 96).
- **82 tabelas com coluna `tenant_id`**, **6 com `warehouse_id`**.
- **342 policies** em `public` (vs. 323 em 29/11 — cresceu com as migrations de SEC/tenant isolation de
  02/12 e as de F7xx).
- Postgres **17.11** (mesma versão de 29/11).

Não confunda com `scripts/rls-audit.mjs`, que é **estático** (lê os `.sql` de `supabase/migrations/`,
não o banco) e reporta números diferentes (150 sem `TO`, 88 sem `WITH CHECK`) porque conta por
_declaração no arquivo_, não por policy viva — os dois números medem coisas diferentes, nenhum está
errado.

**Build, typecheck, lint e testes — executados em 02/12/2026 nesta sessão (Node v22.23.5, npm 10.9.9,
`main` = `d2449c61` + este diff):**

| Comando             | Resultado real                                                       |
| ------------------- | -------------------------------------------------------------------- |
| `npm run typecheck` | **exit 0**, 0 erros                                                  |
| `npm run build`     | **exit 0**, `✓ built in 58.80s` (com `VITE_SUPABASE_*` de teste)     |
| `npx vitest run`    | **85 arquivos / 462 testes, 0 falhas**                               |
| `npm run lint`      | **exit 0** — 0 erros, 1017 avisos                                    |
| `npm run audit:zod` | 246 functions · 209 leem body · 144 com Zod · **65 schema genérico** |

Isso aposenta o parágrafo que ficava no fim de `README.md`/`README_PT.md` ("36 erros de TypeScript",
"testes não iniciam", "build falha por Tailwind 4"): nenhuma das quatro afirmações se reproduz. O repo
está em **Vite 6.4.6**, **Vitest 5.1.2** e **Tailwind 4.3.5** com o plugin atual
`@tailwindcss/postcss` (`package.json:187,190,191`, `postcss.config.js:3`).

**Gates do `qa.yml` (etapa 280) — contados no arquivo em 02/12/2026:** o bloco "Falhar se qualquer
verificação crítica quebrou" (`.github/workflows/qa.yml:197`) tem **10** verificações bloqueantes
(`:202-211`): `agents_md`, `lint`, `typecheck`, `test`, `build`, `rls`, `i18n_hard`, `deno`, `deps` e
`e2e`. As informativas (com `continue-on-error` e fora do bloco) são **5**: `size` (`:73`), `zod`
(`:83`), `i18n` (`:88`), `migrations_todo` (`:98`) e `security` (`:133`). Qualquer texto que fale de
"6+1 gates" está vencido — `AGENTS.md:159-163` e `docs/agentes/github-ci.md:53-63` ainda não foram
corrigidos (ficaram fora da lista de arquivos desta PR).

---

## 🔄 Atualização 29/11/2026 — estado real medido (fechamento do backlog)

> Medição desta sessão contra `main` = `f664ad21` e produção `ookjbflsnoefnsixrspc`.
> Substitui os números da seção de 21/11 onde houver divergência. O histórico acima fica preservado.

| #   | Item da seção 21/11                  | Estado real (29/11/2026)                                                                                                                                                                                                    | Veredito     |
| --- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 🔴3 | "2 crons ativos"                     | **6 jobs ativos**, `falhas_7d: 0` em todos: `db-health-check` @hourly, `produtos-sync-catalogo` \*/30, `reorder-check-daily` 06:30, `stock-alert-daily` 06:45, `alert-expiration-daily` 07:00, `dashboard-mv-refresh` 07:20 | ✅ RESOLVIDO |
| 🟡9 | "47 Math.random · 11 TODO · 10 MOCK" | **Math.random 38 · TODO/FIXME 0 · MOCK 0**; os 38 restantes são todos legítimos (ids realtime, toasts, animações, skeletons — triados um a um)                                                                              | ✅ RESOLVIDO |

**Números que mudaram (medição direta 29/11/2026):**

- Edge Functions com `index.ts` no repo: **247**. Publicadas em produção: **100**. Sem deploy: **147**.
- `decisao-edges.json`: **247 funções, 247 únicas, 0 sem decisão** — `{mantem: 90, nao-publicada: 118, removido: 29, publica-por-design: 10}`.
- **22 edges invocadas pela UI; 0 delas sem deploy.** Nenhum botão morto.
- Crons chamam **4 edges** (`produtos-sync`, `reorder-check`, `stock-alert`, `alert-expiration`) + 2 jobs de SQL puro. `cron-daily`, `cron-weekly` e `edi-process` **não são chamadas por ninguém** — ficam `nao-publicada`, não devem ser publicadas.
- Banco: **96 tabelas**, **0 sem RLS**, **323 policies**, **61 triggers**, **0 constraints não validadas**, Postgres 17.11, `ledger_versao_max = 20261130140000`.
- Backlog `docs/pendencias/_ordem.md`: itens **1 a 8 todos ✔ EXECUTADOS**.
- **SEC-02 provado**: o bundle do Vercel usa `sb_publishable_lBoxcGwOv0lccSjiahKbng_0XD1m9RO` (mesma do ambiente local) e ela responde `200` em `rest/v1` e `functions/v1`.
- O inventário media errado: dizia **75 publicadas** quando eram **102**, porque dependia de token. Corrigido com [sonda HTTP que dispensa token](scripts/inventario/gerar-banco.mjs) — `404` = não existe, qualquer outro código = existe.

**Pendente de decisão do dono:** SEC-01 (rotacionar o Management token exposto), política de exclusão de usuário (relações que apontam para `profiles`/`auth.users`) e a `SUPABASE_DB_URL` real para regenerar a branch `contexto`.

---

## 🔄 Atualização 21/11/2026 — estado real medido (Fase 1 do backlog)

> Documento original acima reflete a auditoria de 16/08/2026. Esta seção anexa o estado real medido
> na sessão de 20–21/11/2026 (código `main` + banco de produção, verificado em vez de presumido).
> O histórico original foi preservado para auditoria; a fonte de verdade para **agentes futuros** é
> esta seção + [`docs/pendencias/_linha-de-base.md`](docs/pendencias/_linha-de-base.md) +
> [`docs/pendencias/_ordem.md`](docs/pendencias/_ordem.md). Nada aqui foi escrito à mão: cada
> afirmação tem comando/medição própria na sessão, registrada nos docs de execução linkados.
>
> **Ordem de precedência quando os três divergirem** (regra criada em 02/12/2026, etapa 064):
> a seção datada mais recente deste arquivo > `docs/pendencias/_ordem.md` >
> `docs/pendencias/_linha-de-base.md` (congelado em 20/11/2026, marcado SUPERADO no próprio topo).

| #    | Risco (auditoria 16/08)            | Estado real (21/11/2026)                                                                                                                                            | Veredito                                                                      | Prova (doc de execução)                            |
| ---- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------- |
| 🔴1  | Migrations sem controle (`42P01`)  | `supabase_migrations.schema_migrations` **existe**                                                                                                                  | ✅ RESOLVIDO                                                                  | `_linha-de-base.md` (verificado via MCP read-only) |
| 🔴2  | 52 fns p/ tabela inexistente       | **20 deploys mortos removidos** (100→80) + `reorder-check` corrigida e **deployada**; tabelas de EST01 criadas (`suppliers`, `reorder_suggestions`, `stock_alerts`) | ✅ RESOLVIDO (gap morto removido; backbone criado)                            | `BANCO-01-*.md` + `EST01-*.md`                     |
| 🔴3  | Automações sem disparo (0 jobs)    | **2 crons ativos em produção**: `db-health-check` (jobid 4, @hourly) e `reorder-check-daily` (jobid 7, @06:30)                                                      | 🔄 PARCIAL (núcleo ativo; `cron-weekly`/alertas dependem de decisão/retensão) | `AUTO-01-*.md` + `EST01-*.md`                      |
| 🔴4  | CI quebrado (0/8)                  | **CI verde**: run mais recente de `main` `completed/success`; pipeline e gates de PR verdes (incl. PR #139 100% verde)                                              | ✅ RESOLVIDO                                                                  | `CICD-01-*.md` + runs GitHub                       |
| 🟠5  | Gate de cobertura falso (12/12/25) | thresholds reais **6/8/5/6** (PR #135)                                                                                                                              | 🟡 CONFIRMADO/baixo (ambicionar mais depois)                                  | `CICD-01-*.md`                                     |
| 🟠6  | Documentação defasada              | **este documento** atualizado                                                                                                                                       | ✅ RESOLVIDO                                                                  | este diff                                          |
| 🟠7  | Workflow morto `github/`           | diretório removido                                                                                                                                                  | ✅ RESOLVIDO                                                                  | `git log` (hard): removido em sessão anterior      |
| 🟡8  | Páginas órfãs (24/108)             | **34/34 removidas** com prova de varredura completa                                                                                                                 | ✅ RESOLVIDO                                                                  | `FRONT-01-paginas-orfas.md`                        |
| 🟡9  | Math.random/TODO/mock              | **47 Math.random · 11 TODO · 10 MOCK** em `src/`                                                                                                                    | 🔄 AGUARDANDO triagem (QUAL-01 no backlog)                                    | `QUAL-01-mathrandom-todo-mock.md`                  |
| 🟡10 | 10 tabelas sem consumidor          | 0 tabelas sem referência em código                                                                                                                                  | ✅ OBSOLETO                                                                   | `_linha-de-base.md`                                |

**Números que mudaram (medição direta 21/11/2026):**

- Edge Functions com `index.ts`: **248**; deployadas em produção: **80** (100→80 após BANCO-01).
- Páginas em `src/pages` + subpastas: **76 arquivos** (após FRONT-01, 0 órfãs).
- Migrations: **166** arquivos; cron ativo: **2 jobs** (db-health-check, reorder-check-daily).
- Coverage gate (`vitest.config.ts`): **6/8/5/6**.
- Backbone EST01: 10 colunas novas em `products`, 3 tabelas novas, 2 RPCs (`get_reorder_point`,
  `get_min_stock_threshold`); **thresholds aplicados em produção** (min_stock 12% piso 5;
  `reorder_point = min_stock + 10` — 21 produtos); roda `reorder-check-daily` @06:30 UTC.
- PRs: **#137, #138 e #139 mergeadas** (#139 mergeada em 21/11/2026 14:24 UTC — `GET
/repos/adm01-debug/Estoki_V2/pulls/139` devolve `merged: true`).

**Pendências abertas (decisão humana ou item em aberto da Fase 2):** QUAL-01 (triagem de risco 🟡9),
QUAL-02 (OpenAPI das functions), SEC-01 (rotacionar token management exposto no chat), SEC-02
(confirmar publishable key no Vercel), multi-tenant Fase 2, ERPs SAP/TOTVS, picking por voz, builder
de relatórios, dashboard multi-filial, integrar ERPs, e o roadmap Q1–Q4 2025 a reconciliar. O que é
plano futuro × o que é gap real está separado em [`docs/pendencias/_ordem.md`](docs/pendencias/_ordem.md).

---

## Veredito em uma tela

O ESTOKI V2 é, na prática, **dois sistemas sobrepostos com maturidade muito diferente**:

1. **Frontend + banco de dados: coerente e real.** 81 rotas declaradas, 53 páginas na raiz de
   `src/pages` mais subpastas, e o frontend acessa 68 tabelas — das quais **63 existem de fato** no
   banco de produção. Essa camada foi construída contra o schema real e conversa com ele.

2. **Camada de Edge Functions: majoritariamente desconectada.** São **248 funções** no repositório.
   Apenas **18 têm chamador comprovado** (7,3%). E **52 delas (21,0%) acessam tabelas ou funções de
   banco que não existem** — de um
   total de 82 tabelas que as funções referenciam, **47 (57%) não existem**, e **43 dessas nunca
   foram declaradas em nenhuma das 163 migrations**. Não é drift: é código escrito contra um schema
   imaginado que nunca existiu.

O risco estrutural nº 1 não é falta de funcionalidade — é que **o ambiente de produção não nasce do
repositório**. O banco não tem tabela de controle de migrations (`supabase_migrations.schema_migrations`
não existe). As 163 migrations versionadas não têm registro de aplicação. Não há caminho comprovado
para reconstruir o ambiente a partir do código.

**O que está bom, e é justo dizer:** todas as 86 tabelas de `public` têm RLS habilitado; o frontend
está bem ancorado no schema real; o desenho do CI é completo (lint, type-check, testes, build, size-limit e E2E Playwright em duas
matrizes) — ainda que hoje ele não execute, ver risco 🔴 4; a arquitetura `src/features/` existe e funciona onde foi adotada.

---

## Contagem honesta

As classificações abaixo cobrem **as dimensões que consegui medir de ponta a ponta**. Não é o
inventário funcionalidade-a-funcionalidade que o método exige — esse não foi concluído.

| Dimensão medida                                           | Medida                | Classificação predominante       |
| --------------------------------------------------------- | --------------------- | -------------------------------- |
| Edge Functions com chamador comprovado                    | **18 de 248 (7,3%)**  | 🟦 SUGERIDO_OU_INICIADO          |
| Edge Functions quebradas (tabela ou RPC inexistente)      | **52 de 248 (21,0%)** | 🟦 (não podem funcionar)         |
| Tabelas referenciadas por functions que existem           | **35 de 82 (43%)**    | —                                |
| Tabelas referenciadas pelo frontend que existem           | **63 de 68 (93%)**    | ✅                               |
| Tabelas de `public` com ao menos 1 linha                  | **57 de 86 (66%)**    | 🟨 (origem do dado não separada) |
| Tabelas de `public` com zero linhas                       | **29 de 86 (34%)**    | 🟦 dormentes                     |
| Tabelas vivas que ninguém acessa (nem src, nem functions) | **9 de 86 (10,5%)**   | ⬛                               |
| Rotas apontando para `src/features` (arquitetura nova)    | **12 de 81 (14,8%)**  | 🟨 refactor parcial              |
| Páginas órfãs em `src/pages`                              | **24 de 108 (22,2%)** | ⬛                               |
| Páginas em `src/features` não roteadas                    | **2**                 | 🟦                               |
| Arquivos de teste                                         | **35**, 12 sem runner | 🟨                               |
| Jobs de cron ativos                                       | **1**                 | 🟦 automações sem disparo        |
| Execuções recentes do CI em `main` que passaram           | **0 de 8**            | 🔴 pipeline quebrado             |

---

## Riscos estruturais, por gravidade

### 🔴 1. O ambiente não é reconstruível a partir do repositório

`supabase_migrations.schema_migrations` **não existe** no banco de produção (erro `42P01` ao
consultar). Há 163 arquivos de migration versionados e **zero registro de aplicação**. Consequência
prática: ninguém consegue provar que o banco atual corresponde às migrations, nem recriar o ambiente
em staging/DR a partir do código. Este é o achado mais grave da auditoria.

### 🔴 2. 52 Edge Functions operam sobre um schema que não existe

Exemplos verificados linha a linha:

- `supabase/functions/reorder-check/index.ts:42` grava em `reorder_suggestions` — tabela inexistente.
- `supabase/functions/integration-mercado-livre/index.ts:118` grava em `integration_logs` — inexistente.

Além das tabelas, **5 das 8 funções de banco (RPC) chamadas pelas Edge Functions não existem**:
`decrease_location_stock`, `get_inventory_summary`, `get_min_stock_threshold`, `get_reorder_point`,
`recalculate_weekly_stats` — quebrando `picking-confirm`, `reports`, `stock-alert`, `cron-weekly` e
`check-reorder` (esta última não aparecia na contagem por tabela).

43 tabelas (`users`, `suppliers`, `sales_orders`, `shipments`, `invoices`, `payments`, `pick_lists`,
`picking_waves`, `stock_balances`, `stock_transfers`, `sessions`, `notifications`, `lots`, `nfe`,
`categories`, `units_of_measure`…) **nunca foram declaradas em migration alguma**. O código de
backend foi escrito contra um modelo de dados que nunca saiu do papel.

Note a gravidade específica: `users`, `suppliers`, `sales_orders` e `shipments` são entidades
centrais de um WMS. O backend as pressupõe; o banco tem `profiles`, `orders`, `fornecedor_scores`.

### 🟡 3. Parte das automações agendadas não tem quem as dispare

**Corrigido em 02/12/2026, medido em produção pela Management API.** O texto anterior dizia que o
`pg_cron` tinha "exatamente 1 job ativo: `update-profile-nome-daily-v3`". Falso nos dois pontos:
são **6 jobs ativos** e nenhum deles é esse. Medição (`select jobname, schedule, active from
cron.job`):

| Job                      | Agenda         |
| ------------------------ | -------------- |
| `alert-expiration-daily` | `0 7 * * *`    |
| `dashboard-mv-refresh`   | `20 7 * * *`   |
| `db-health-check`        | `@hourly`      |
| `produtos-sync-catalogo` | `*/30 * * * *` |
| `reorder-check-daily`    | `30 6 * * *`   |
| `stock-alert-daily`      | `45 6 * * *`   |

`cron.job_run_details` nos últimos 7 dias: **519 execuções, 0 falhas**. `pg_cron` 1.6.4 e `pg_net`
0.20.4 instalados.

O que **continua** verdadeiro, e por isso o item não foi apagado: `cron-daily`, `cron-weekly`,
`scheduler-daily-tasks`, `scheduler-reports`, `scheduler-sync`, `scheduler-cleanup`, `check-*` e
`cleanup-*` seguem sem agendamento no banco. Essas sim falham sem erro visível. A severidade caiu
de 🔴 para 🟡 porque a cadeia de alertas e o sync de catálogo — o que o dono enxerga — está
rodando.

### 🔴 4. O CI está quebrado — nenhum check passa desde antes desta auditoria

`npm ci` falha com `EUSAGE: package.json and package-lock.json are not in sync` (faltam entradas
`@esbuild/*@0.28.2` no lockfile). **Todo job do CI começa por `npm ci`**, então lint, format,
typecheck, teste, build, size-limit e Playwright **nunca chegam a executar**.

Verificado: as **8 execuções mais recentes do `ci.yml` na branch `main` terminaram em `failure`**
(commits `455831e`, `a28624d`, `f7e3df5`, `6018de8`, `41e54c9`, `1b3f27e`, `3ae6127`, `11d7229` —
todos de 16/08/2026). O lockfile provavelmente dessincronizou numa das PRs recentes do Dependabot.

Consequência direta: **nenhum dos gates de qualidade do repositório está em vigor hoje.** Qualquer
afirmação de que "o CI valida" o código é falsa no estado atual — inclusive as dos relatórios em
`.qa-report/`.

Correção provável: `npm install` para regenerar o `package-lock.json`, e commit do lockfile. Não a
apliquei: regenerar um lockfile de ~1 milhão de linhas é mudança de repositório inteiro, fora do
escopo desta auditoria, e merece PR própria. Ver _Próximos passos_.

### 🟠 5. Gate de cobertura quase vazio

`vitest.config.ts:29-33` define thresholds de **lines 12%, statements 12%, functions 25%**. Pior:
`vitest.config.ts:20` restringe a medição a `src/services/**`, `src/features/**/services/**` e
`src/lib/**` — ou seja, a cobertura **não mede** `src/components` (46.570 linhas), `src/pages`
(16.887), `src/hooks` (15.212). Um "✅ cobertura" no CI não diz nada sobre 80% do código.

### 🟠 6. Documentação canônica desatualizada

- `.qa-report/rls-audit.md` afirma **76 tabelas** em `public`. O banco tem **86**. Defasagem de 10.
- `.qa-report/execucao-final-v4.md` carimba **"10/10"** em Segurança, Performance, RLS, Índices e
  Health, e conclui _"Nenhum gap crítico"_. Os três achados 🔴 acima não aparecem em nenhum desses
  relatórios.
- `docs/ROADMAP.md` planeja Q1–Q4 **2025**. Hoje é agosto de **2026**: o roadmap está vencido há um
  ano e não foi reconciliado.
- `.lovable/plan.md` declara _"certified Elite WMS interface"_ e _"operational excellence"_.

### 🟠 7. Workflow morto em `github/` (sem ponto)

Existe `github/workflows/ci.yml` (42 linhas), **diferente** de `.github/workflows/ci.yml`. O GitHub
lê apenas `.github/` — esse arquivo nunca executou e nunca executará. É um pipeline fantasma que
pode enganar quem for auditar o CI pelo diretório.

### 🟡 8. Refactor `src/features/` parado no meio, e 24 páginas órfãs

Apenas **12 das 81 rotas** apontam para `src/features`; 69 ainda apontam para `src/pages`. Efeito
colateral já materializado: `src/pages/DashboardTempoReal.tsx` está **morto** — a rota
`src/routes/featureRoutes.tsx:30` carrega `@/features/analytics/pages/RealtimeDashboardPage`. Quem
editar a página antiga não muda nada em produção. Outras 2 páginas em `src/features` não estão
roteadas (`dashboard/pages/DashboardPage.tsx`, `analytics/pages/OperationalMonitorPage.tsx`).

Efeito colateral maior: **24 das 108 páginas de `src/pages` não têm nenhum importador** (22,2%).
Nove diretórios inteiros estão órfãos — `products/`, `reports/`, `suppliers/`, `lots/`, `locations/`,
`receiving/`, `alerts/`, `cycle-count/`, `error/`. São páginas de negócio completas que nenhuma rota
alcança.

### 🟡 9. Sinais de trabalho inacabado e dado fabricado

Em `src/`: **47 ocorrências de `Math.random(`** (concentradas em `hooks/` 6, `lib/` 3, `charts/` 2,
`feedback/` 2), **219 `TODO`**, **221 ocorrências de `mock`**, **265 de `placeholder`**. Não
classifiquei uma a uma — ver limitações.

### 🟡 10. Dez tabelas vivas sem nenhum consumidor

`db_health_snapshots`, `inventario_config`, `ip_whitelist`, `login_attempts`, `produtividade_operador`,
`quality_inspections`, `recuperacao_materiais`, `regras_ponto_pedido`, `setores_checkpoint`, `tenants`
não são acessadas nem pelo frontend nem pelas Edge Functions. `tenants`/`tenant_members` (1 linha cada)
indicam multi-tenant iniciado e não concluído.

---

## Errata — erros da própria auditoria, encontrados na revisão

Submeti este documento a uma revisão adversarial, refazendo cada medição com um método diferente do
original. **Seis afirmações estavam erradas.** Os números acima já estão corrigidos; registro aqui o
que estava errado e por quê, para que a versão errada não circule.

| #   | Afirmação original                                                     | Valor correto           | Causa do erro                                                                                                                                                                                                             |
| --- | ---------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `reorder-check/index.ts:41` e `integration-mercado-livre/index.ts:112` | linhas **42** e **118** | Citei número de linha sem conferir. Violação direta da regra "não invente evidência" — a mais grave desta lista, porque evidência falsa contamina tudo                                                                    |
| 2   | 8 Edge Functions com chamador (3,2%)                                   | **18 (7,3%)**           | Meu regex casava `invoke("x")` mas não `invoke<T>("x")`, nem chamada quebrada em várias linhas, nem o dispatcher `aiInvoke(nome)`. É exatamente a armadilha de falso-negativo que eu tinha listado na Fase B — e caí nela |
| 3   | 3 páginas órfãs de 53                                                  | **24 de 108**           | Só varri a raiz de `src/pages`. As 55 páginas em subpastas ficaram fora da varredura inteira                                                                                                                              |
| 4   | 10 tabelas sem consumidor                                              | **9**                   | `tenants` é consumida em `src/hooks/useCurrentTenant.ts:24`, via join embutido no `select` — forma que meu grep de `.from()` não enxerga                                                                                  |
| 5   | 63 de 67 tabelas do frontend existem                                   | **63 de 68**            | Faltou `triagem` na lista de inexistentes (são 5, não 4)                                                                                                                                                                  |
| 6   | 23 arquivos de teste                                                   | **35**                  | Ignorei 12 testes Deno em `supabase/functions/`                                                                                                                                                                           |

**Dois achados novos surgiram da revisão:**

- 🔴 **5 das 8 funções de banco (RPC) chamadas pelas Edge Functions não existem** — quebra que a
  contagem por tabela não capturava. Incorporado ao risco 2.
- 🟠 **Os 12 testes Deno não têm runner.** Nenhum workflow nem script do `package.json` executa
  `deno test`. São testes que não protegem nada. Incorporado ao risco 5.

**Um resultado positivo confirmado:** as 5 RPCs chamadas pelo **frontend**
(`collect_challenge_reward`, `get_current_user_permissions`, `log_audit_event`, `move_stock`,
`registrar_checkin_diario`) **existem todas** no banco. A camada de RPC do frontend é sólida.

**Limitação de método que fica declarada:** busca por `.from("tabela")` é cega a tabelas acessadas
apenas por join embutido no `select` do PostgREST. Testei o alcance disso: afeta somente `profiles`
e `tenants`. As demais conclusões sobre tabelas sem consumidor se sustentam.

**O que a revisão _confirmou_, sem alteração:** as 86 tabelas e 29 vazias; a inexistência de
`supabase_migrations.schema_migrations`; o job único de cron; as 47 tabelas inexistentes e as 43
nunca declaradas (testei com regex ampla, incluindo identificadores entre aspas — nenhum falso
negativo); o denominador de 248 funções (250 diretórios, menos `_shared/` e `tests/`); as 81 rotas;
a quebra do CI. Também confirmei que `.from()` com aspas simples não existe nas Edge Functions —
zero ocorrências —, então esse grep não teve falso-negativo.

---

## Correção de rota durante a auditoria

Um dos agentes desta auditoria relatou que as Edge Functions curtas _"instanciam um cliente Supabase
que nunca é usado e ecoam a entrada"_. **Verifiquei e refutei.** Abri `reorder-check/index.ts` (29
linhas de corpo útil) e `integration-mercado-livre/index.ts`: ambas têm lógica de negócio real, e a
segunda chama a API do Mercado Livre de verdade (`https://api.mercadolibre.com`, 7 ações). O
problema dessas funções **não é serem vazias — é gravarem em tabelas inexistentes**, que é um
diagnóstico diferente e leva a uma correção diferente. Registro aqui para que a afirmação errada não
circule.

---

## Cobertura desta auditoria — o que NÃO foi feito

Sejamos exatos: **a auditoria funcionalidade-a-funcionalidade não foi concluída.** Lancei 10
subagentes em paralelo sobre ~146.000 linhas e **todos foram interrompidos pelo limite de sessão da
API antes de gravar qualquer saída**. Nenhum arquivo de detalhe por dimensão foi produzido. O que
está neste documento foi medido diretamente por mim, depois da falha, com análise estática e
consultas de leitura ao banco.

**Não coberto:**

| Escopo                                                    | Situação                                                |
| --------------------------------------------------------- | ------------------------------------------------------- |
| `src/components/` (46.570 linhas, 520 arquivos)           | ⛔ não inventariado — órfãos não identificados          |
| `src/hooks/` (15.212 linhas, 288 arquivos)                | ⛔ não inventariado individualmente                     |
| `src/features/` (16.398 linhas)                           | 🟡 só o mapeamento de roteamento                        |
| `src/pages/` (16.887 linhas)                              | 🟡 só órfãos e alvos de rota; conteúdo não classificado |
| Classificação das 47 `Math.random`                        | ⛔ contadas, não analisadas                             |
| Conteúdo das 248 Edge Functions                           | 🟡 2 lidas integralmente + medição de tabelas em todas  |
| Integrações de terceiros, uma a uma                       | ⛔ só Mercado Livre verificada                          |
| Migrations duplicadas (`20240115_*` × `20240115000001_*`) | ⛔ detectadas, não analisadas                           |
| Dado semeado × dado operacional (20 scripts `seed-*.cjs`) | ⛔ não separado                                         |
| Políticas RLS permissivas (`USING (true)`)                | ⛔ não verificadas                                      |

**`NAO_VERIFICADO` — sem acesso, não simulei:**

- **Quais Edge Functions estão de fato deployadas.** A Management API do Supabase exige token
  `sbp_...`, indisponível via `service_role`. As 248 podem estar todas deployadas, ou nenhuma.
- **Se o código compila, se os testes passam, se o bundle cabe no budget.** `node_modules` está
  vazio e `npm ci` falhou nesta sessão (exit 1). Nenhuma afirmação de build/teste/lint neste
  documento — inclusive as do `.qa-report/` foram tratadas como não confirmadas.
- **Conclusão real dos checks do CI** no GitHub.
- **Se as tabelas com dado têm uso real ou apenas seed.**

**Nada foi alterado em produção.** Todas as consultas ao banco usaram `read_only:true`. Nenhum DDL,
DML, migration ou deploy. Nenhum arquivo pré-existente do repositório foi editado.

---

## Próximos passos, por valor

### Barato e seguro (posso fazer sozinho, sem tocar produção)

1. **Concluir a auditoria** nas dimensões faltantes, em lotes sequenciais menores — sem frota
   paralela, que foi o que estourou a sessão. Prioridade: `src/components` (órfãos) e `src/hooks`
   (dado fabricado).
2. **Listar as 51 Edge Functions quebradas** com a tabela inexistente de cada uma, para virar
   backlog acionável.
3. **Reconciliar `docs/ROADMAP.md`** com o estado real de 2026 e corrigir a contagem de tabelas no
   `.qa-report/rls-audit.md` — via errata, sem apagar o original.
4. **Remover `github/`** (sem ponto): workflow que nunca roda.

5. **Regenerar o `package-lock.json`** (`npm install` + commit) para destravar o CI. É a correção
   de maior retorno imediato: sem ela, nenhum gate de qualidade do repositório funciona. Merece PR
   própria, separada desta.

### Decisão sua — toca produção ou muda arquitetura

6. **Restabelecer o controle de migrations.** Decidir entre baseline do schema atual (`supabase db
pull`) ou reconstrução verificada. É a única correção que devolve reprodutibilidade ao ambiente,
   e é DDL em produção: não faço sem sua palavra.
7. **Decidir o destino das 51 funções quebradas**: criar as 43 tabelas ausentes, reescrever contra o
   schema real, ou arquivar. São três custos muito diferentes.
8. **Agendar as automações que faltam** (`cron-daily`, `cron-weekly`, `scheduler-*`, `check-*`,
   `cleanup-*`) ou assumir que não existem. Medido em 02/12/2026: são **6 jobs ativos** no
   `pg_cron`, não 1 — a cadeia de alertas (`alert-expiration-daily`, `stock-alert-daily`,
   `reorder-check-daily`), o refresh das matviews e o sync de catálogo já rodam, com 519
   execuções e 0 falhas em 7 dias.
9. **Concluir ou reverter o refactor `src/features/`.** 14,8% das rotas migradas é o pior dos dois
   mundos: mantém duas arquiteturas vivas e produz código morto silencioso.
10. **Subir o gate de cobertura e ampliar o escopo medido.** 12% de linhas sobre 3 diretórios não
    protege nada.

---

_Evidências detalhadas em [`docs/estado/EVIDENCIAS.md`](docs/estado/EVIDENCIAS.md)._
