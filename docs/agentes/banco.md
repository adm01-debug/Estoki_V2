# Banco de dados — referência para agentes

Ler antes de rodar SQL, criar/aplicar migration ou mexer em RLS. Resumo das regras no `AGENTS.md`;
aqui está o detalhe. Este repo tem armadilhas reais de banco — leia a seção "Armadilhas" antes de agir.

## Banco OFICIAL

| O que            | Valor                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projeto Supabase | **`ookjbflsnoefnsixrspc`** (Supabase Cloud) — `supabase/config.toml:1`                                                                                                     |
| URL              | `https://ookjbflsnoefnsixrspc.supabase.co` (pré-conectada em `index.html:75,78`)                                                                                           |
| Dashboard        | https://supabase.com/dashboard/project/ookjbflsnoefnsixrspc                                                                                                                |
| MCP para SQL     | **`supabase-estoki`**, declarado em `.mcp.json` (worker `supabase-estoki-v2-mcp.adm01.workers.dev`); habilitado por `.claude/settings.json` (`enableAllProjectMcpServers`) |
| Tipos gerados    | `src/integrations/supabase/types.ts` (≈204 KB, exporta `Database`; regerado da produção em 12/12/2026)                                                                     |
| Cliente do front | `src/integrations/supabase/client.ts` — lê `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` e lança erro no load se faltar                                                   |

### Bancos que NÃO são deste projeto (nunca escrever neles)

Vários MCP de Supabase podem estar carregados na mesma sessão. **Confira qual MCP respondeu antes de
rodar SQL.** Nenhum dos abaixo é o Estoki:

- `pgxfvjmuubtbowutlide` — MCP "SUPABASE - GESTÃO DE CLIENTES" (CRM de outro sistema).
- `doufsxqlfjyuvxuezpln` — MCP "SUPABASE - GESTÃO DE PRODUTOS" (catálogo de outro sistema).
- `tnnnlkbymytvtqngbbqh` — MCP "SUPABASE - ZAPP WEB V2 - MCP" (banco do Zapp Web V2).
- `wrhidiguevvnqywlueps` — aparece em `public/openapi.json:11` (exemplo de documentação, não é o banco real).
- `oztttjpqtbubfyhiypld` — aparece em `supabase/functions/health-check/index.test.ts:6` (fixture de teste).

## Baseline do schema (etapa 202, 12/12/2026)

O schema de `public` agora tem **baseline**: `supabase/migrations/00000000000000_baseline_public.sql`
(dump `--schema-only` de produção, `pg_dump` 17.11, gerado 12/12/2026). As **313** migrations
históricas foram movidas para `supabase/migrations/_history/` e não são mais executadas — continuam
versionadas como registro, com `_history/README.md` explicando o motivo.

**Por que foi feito.** A série histórica **não era replicável**: aplicada num Postgres vazio (imagem
`public.ecr.aws/supabase/postgres:17.11.0.018`, mesmo 17.11 de produção) ela parava em **34 arquivos**
com erro — 8 objetos que existem em produção e não nascem de nenhuma migration (`roles`,
`ip_whitelist`, `user_devices`, `login_logs`, `produtos_sync_estado`, `conferido_por`,
`responsavel_id`, `tenant_id`), 6 guards de estado global que só passam com o banco completo, 7 guards
de Vault (segredo obrigatório) e 2 objetos criados duas vezes na série.

**Replay verificado (12/12/2026).** `scripts/db/bootstrap_local.sql` (o que a plataforma Supabase
fornece: `pg_cron`, `pg_net`, `pgcrypto`, `pg_trgm`, `unaccent`, `uuid-ossp`, `supabase_vault`,
`auth.jwt()`, mínimo de `storage`, publication `supabase_realtime`) + baseline em container vazio →
**100 tabelas, 329 policies, 124 funções, 458 índices, 71 triggers**. Inventário comparado com produção
(tabelas, policies, índices, funções, triggers, constraints, views, sequences): **1.490 objetos de cada
lado, 0 diferenças** nos dois sentidos.

**Gate de replay no CI (etapa 115).** O job `migrations` do `qa.yml` roda
`node scripts/ci/migrations-replay.mjs --continuar --check` sobre `scripts/ci/pg-bootstrap.sql` — o
bootstrap de **dublês**, não o `bootstrap_local.sql`: a imagem de serviço é `postgres:17-alpine`, que não
tem `pg_cron`/`pg_net`/`supabase_vault` reais. Duas correções foram necessárias para o gate continuar
verdadeiro depois da consolidação: a imagem era `postgres:16-alpine`, e o baseline (dump do 17) abre com
`SET transaction_timeout`, que o 16 não conhece — o replay abortava na linha 12 de 17.694; e o dump
termina com `ALTER DEFAULT PRIVILEGES ... ROLE supabase_admin`, papel que o bootstrap não criava.
`.migrations-replay-baseline.json` foi regravado (**1 arquivo, 0 falhas**). O gate agora protege duas
coisas: o baseline continua aplicando no zero e **toda migration nova precisa aplicar em cima dele**.

**Auditoria de RLS depois da consolidação.** `scripts/rls-audit.mjs` passou a resolver o arquivo da
Fase 2 em `_history/` (a fonte do `ARRAY v_tabelas` continua sendo ele) e `.rls-audit-baseline.json` foi
regravado com `--update`, porque o passivo congelado era **por arquivo** e agora está todo no baseline
(69 policies sem `TO`, 17 de escrita sem `WITH CHECK`). Efeito colateral útil: o gate, que antes só
enxergava tabela criada por migration, passou a ver o schema inteiro e revelou `convites_usuario` e
`feature_flags` com RLS e sem `tenant_id` — ficaram como dívida declarada `PENDENTE`, não reprovam.

**Antes do próximo `supabase db push`.** O ledger de produção (402 linhas) não conhece a versão
`00000000000000`; sem registrar, o push tentaria reaplicar o baseline e falharia em `type "app_role"
already exists`. Rode `supabase migration repair --status applied 00000000000000` (dono).

## Migrations: `main` × banco em 27/12/2026

Vence o quadro de 12/12 mais abaixo. Conferido objeto por objeto, só leitura: montado do zero com a
`main` já aplicada, o banco de ensaio fica igual ao de produção em colunas, chaves, índices, policies,
gatilhos e permissões.

- 25 migrations da `main` nunca tinham ido ao banco, 4 delas escondidas atrás de um número já usado.
  Estão em `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/`, com o motivo e o destino de cada
  uma. O que valia virou os lotes `20270105100000` a `20270105180000`.
- Destino de cada uma e das 97 versões que só o banco tem: `docs/banco/versoes-main-e-banco.md`. A trava
  `scripts/ci/migrations-preservadas.mjs` recusa, em toda PR, a volta de qualquer uma para a pasta. A
  "Lista 3" mais abaixo é a medição antiga da mesma coisa.
- Aplicar é uma por vez: `migrations-producao.yml` com o campo `arquivo`. Sem ele, com mais de uma
  pendente, o aplicador para antes de tocar no banco.
- Antes de criar migration, confira se o número já existe na `main` **e** em
  `supabase_migrations.schema_migrations`: número repetido é aplicado uma vez só, em silêncio.
- **Função nova ou recriada em `public` nasce executável por `authenticated`** (gatilho de evento
  `fechar_execute_anon_funcao_nova`, em produção; o replay do CI não o tem). `revoke ... from public, anon`
  não basta: função só do servidor precisa de `revoke ... from public, anon, authenticated` depois do
  `create or replace`.
- Tabela nova com chave estrangeira leva índice na coluna, senão a prova da `20261126150000` volta a acusar
  pendência.

## Onde se trabalha

| Situação                                    | Onde                                               | Como                                                             |
| ------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| Diagnóstico                                 | **produção, só leitura**                           | `SELECT` pelo MCP `supabase-estoki`; nunca escrita para "testar" |
| Migration nova                              | arquivo em `supabase/migrations/`                  | PR → merge → aplicar (seção "Regras de migration")               |
| Teste de comportamento de banco             | Postgres descartável / stack local do Supabase CLI | nunca no banco oficial                                           |
| DDL destrutivo, segredos, rotação de chaves | **só com o dono**                                  | —                                                                |

## Migrations — estado real

### Estado em 12/12/2026 — repo × ledger de produção (etapas 091 e 188)

Medido pela Management API (`POST /v1/projects/{ref}/database/query`) em produção
`ookjbflsnoefnsixrspc`, repo em `main` = `c3b96197`. **Vence os números de 02/12/2026 desta página.**

|                                               |                                          |
| --------------------------------------------- | ---------------------------------------- |
| arquivos `.sql` em `supabase/migrations/`     | **313**                                  |
| registros no ledger de produção               | **402** (versão máxima `20261216160000`) |
| arquivos **sem** versão no ledger             | **0**                                    |
| registros **sem** versão de arquivo idêntica  | **89**                                   |
| desses, casam com um arquivo do repo a ±2 min | **87**                                   |

**Como ler isso.** O ledger `supabase_migrations.schema_migrations` grava o instante do `INSERT`, e
não o nome do arquivo: em 87 das 89 linhas sem versão idêntica o carimbo caiu 1 a 3 segundos fora do
nome (`20260512154025` no ledger × `20260512154028` no arquivo). Três linhas têm segundos
fisicamente inválidos (`20261130096000`, `20261202136000`, `20261207260000` — o campo de segundos
chega a `60`), então não casam por horário de jeito nenhum. **A única linha comprovadamente aplicada
fora do repo é `20261210030000_watchdog_cron_alerta_26h`.** Nada disso é migration pendente.

#### Lista 1 — aplicadas (arquivo no repo com versão no ledger)

As **313** versões abaixo têm as duas pontas. Agrupadas pelo mês do prefixo; dentro do
grupo, a ordem é a do nome do arquivo.

- **2025-12** (29): `20251216141003` · `20251216141010` · `20251216155903` · `20251216160741` · `20251216161138` · `20251216161833` · `20251216162229` · `20251216164246` · `20251220110629` · `20251220111527` · `20251220112337` · `20251220114459` · `20251220114813` · `20251220120926` · `20251220123220` · `20251220131534` · `20251220131737` · `20251220133014` · `20251220143942` · `20251230000001` · `20251230000002` · `20251231000001` · `20251231000002` · `20251231124632` · `20251231130323` · `20251231131107` · `20251231131407` · `20251231132442` · `20251231133108`
- **2026-03** (18): `20260315142013` · `20260315150034` · `20260315152726` · `20260315220450` · `20260317184851` · `20260317202521` · `20260317214736` · `20260317222315` · `20260317222353` · `20260317222408` · `20260317222422` · `20260317222825` · `20260317223100` · `20260317223432` · `20260317223746` · `20260317224322` · `20260317225622` · `20260323120938`
- **2026-04** (17): `20260404152649` · `20260404154739` · `20260404154748` · `20260404155145` · `20260404160244` · `20260404160346` · `20260404160612` · `20260404160621` · `20260404160700` · `20260404160737` · `20260404160815` · `20260404160950` · `20260404161033` · `20260404161204` · `20260405111312` · `20260405111355` · `20260405113017`
- **2026-05** (37): `20260512154028` · `20260512154401` · `20260512162853` · `20260512174934` · `20260512175156` · `20260512175225` · `20260512180116` · `20260512184350` · `20260512184408` · `20260512191304` · `20260512191837` · `20260512193751` · `20260512213303` · `20260513140135` · `20260513191534` · `20260513191848` · `20260513191947` · `20260515143030` · `20260515144649` · `20260516140930` · `20260516141406` · `20260517130725` · `20260519161332` · `20260519173951` · `20260519174114` · `20260519174137` · `20260519174225` · `20260519174247` · `20260519174315` · `20260520120000` · `20260521103249` · `20260522135907` · `20260522141942` · `20260522150305` · `20260522151811` · `20260531123940` · `20260531125120`
- **2026-06** (16): `20260619145956` · `20260619150429` · `20260619150507` · `20260619150658` · `20260619150921` · `20260619151321` · `20260619151450` · `20260619151600` · `20260619151639` · `20260619152035` · `20260619152232` · `20260619152502` · `20260619153602` · `20260619183230` · `20260619183459` · `20260619201509`
- **2026-07** (36): `20260712221346` · `20260712221606` · `20260712221844` · `20260712222109` · `20260712222326` · `20260712222551` · `20260712222818` · `20260712223703` · `20260712232041` · `20260712232217` · `20260712232307` · `20260712232442` · `20260713102242` · `20260713104838` · `20260713104923` · `20260713105124` · `20260713105204` · `20260713105350` · `20260713105443` · `20260713105554` · `20260713105700` · `20260713105810` · `20260713122433` · `20260713122452` · `20260713124545` · `20260715150837` · `20260715150859` · `20260715174652` · `20260715174907` · `20260715174925` · `20260715181401` · `20260723151620` · `20260723153520` · `20260723162825` · `20260726161300` · `20260726161907`
- **2026-11** (49): `20261120185000` · `20261121090000` · `20261121110000` · `20261121120000` · `20261121130000` · `20261121161500` · `20261121170237` · `20261121201000` · `20261121210700` · `20261122100000` · `20261122132000` · `20261122134000` · `20261122141000` · `20261122150000` · `20261122220000` · `20261123080000` · `20261123100000` · `20261124120000` · `20261124130000` · `20261125120000` · `20261126090000` · `20261126120000` · `20261126130000` · `20261126140000` · `20261126150000` · `20261126160000` · `20261126170000` · `20261126180000` · `20261126190000` · `20261126194000` · `20261126201000` · `20261126220000` · `20261127090000` · `20261127200000` · `20261127210000` · `20261127230000` · `20261128100000` · `20261128230000` · `20261129000000` · `20261129100000` · `20261129150000` · `20261130090000` · `20261130095000` · `20261130096000` · `20261130100000` · `20261130110000` · `20261130120000` · `20261130130000` · `20261130140000`
- **2026-12** (111): `20261202030000` · `20261202031000` · `20261202032000` · `20261202040000` · `20261202120000` · `20261202130000` · `20261202131000` · `20261202132000` · `20261202133000` · `20261202134000` · `20261202135000` · `20261202136000` · `20261202140000` · `20261202141000` · `20261202142000` · `20261202143000` · `20261202144000` · `20261202145000` · `20261202146000` · `20261202147000` · `20261202148000` · `20261203090000` · `20261203100000` · `20261203101000` · `20261203102000` · `20261204090000` · `20261204090100` · `20261205090000` · `20261205100000` · `20261205110000` · `20261205111000` · `20261205120000` · `20261205130000` · `20261205140000` · `20261205150000` · `20261205160000` · `20261205170000` · `20261205171000` · `20261205172000` · `20261205173000` · `20261206090000` · `20261206120000` · `20261206140000` · `20261206160000` · `20261206235000` · `20261207120000` · `20261207120001` · `20261207130000` · `20261207130001` · `20261207140000` · `20261207150000` · `20261207160000` · `20261207170000` · `20261207180000` · `20261207190000` · `20261207200000` · `20261207210000` · `20261207220000` · `20261207230000` · `20261207240000` · `20261207250000` · `20261207260000` · `20261207270000` · `20261207280000` · `20261207290000` · `20261208090000` · `20261208120000` · `20261209120000` · `20261209140000` · `20261209172800` · `20261210001000` · `20261210020000` · `20261210021000` · `20261210050000` · `20261210060000` · `20261210070000` · `20261210080000` · `20261210090000` · `20261210190000` · `20261210210000` · `20261212091000` · `20261212092000` · `20261212170000` · `20261212171000` · `20261212172000` · `20261213230000` · `20261214002000` · `20261214006000` · `20261214007000` · `20261214009000` · `20261214018000` · `20261214019000` · `20261214020000` · `20261214021000` · `20261214029000` · `20261214031000` · `20261214032000` · `20261214033000` · `20261214040000` · `20261214041000` · `20261214042000` · `20261214043000` · `20261214044000` · `20261214045000` · `20261214046000` · `20261214047000` · `20261216120000` · `20261216130000` · `20261216140000` · `20261216150000` · `20261216160000`

#### Lista 2 — pendentes (arquivo no repo sem versão no ledger)

**Nenhuma.** Todo arquivo de `supabase/migrations/` tem a sua versão carimbada. É por isso que
`supabase db push` hoje não tem o que reaplicar — o risco de travar em `CREATE POLICY`/
`CREATE INDEX` duplicado descrito na seção de 02/12 deixou de existir.

#### Lista 3 — no ledger sem versão de arquivo idêntica

As **89** linhas abaixo estão em produção. A coluna da direita mostra o arquivo do repo
cujo carimbo caiu a ±2 minutos — quando existe, é a mesma migration com segundos deslocados.

| versão no ledger | nome no ledger                                        | arquivo do repo (a ±2 min) |
| ---------------- | ----------------------------------------------------- | -------------------------- |
| `20260512154025` | —                                                     | `20260512154028`           |
| `20260512154359` | —                                                     | **nenhum**                 |
| `20260512162850` | —                                                     | `20260512162853`           |
| `20260512174931` | —                                                     | `20260512174934`           |
| `20260512175154` | —                                                     | `20260512175156`           |
| `20260512175223` | —                                                     | `20260512175225`           |
| `20260512180114` | —                                                     | `20260512180116`           |
| `20260512184348` | —                                                     | `20260512184350`           |
| `20260512184406` | —                                                     | `20260512184408`           |
| `20260512191301` | —                                                     | `20260512191304`           |
| `20260512191835` | —                                                     | `20260512191837`           |
| `20260512193748` | —                                                     | `20260512193751`           |
| `20260512213300` | —                                                     | `20260512213303`           |
| `20260513140131` | —                                                     | `20260513140135`           |
| `20260513191532` | —                                                     | `20260513191534`           |
| `20260513191847` | —                                                     | `20260513191848`           |
| `20260513191946` | —                                                     | `20260513191947`           |
| `20260515143029` | —                                                     | `20260515143030`           |
| `20260515144648` | —                                                     | `20260515144649`           |
| `20260516140929` | —                                                     | `20260516140930`           |
| `20260516141405` | —                                                     | `20260516141406`           |
| `20260517130723` | —                                                     | `20260517130725`           |
| `20260519161330` | —                                                     | `20260519161332`           |
| `20260519173949` | —                                                     | `20260519173951`           |
| `20260519174113` | —                                                     | `20260519174114`           |
| `20260519174136` | —                                                     | `20260519174137`           |
| `20260519174224` | —                                                     | `20260519174225`           |
| `20260519174246` | —                                                     | `20260519174247`           |
| `20260519174314` | —                                                     | `20260519174315`           |
| `20260521103247` | —                                                     | `20260521103249`           |
| `20260522135905` | —                                                     | `20260522135907`           |
| `20260522141940` | —                                                     | `20260522141942`           |
| `20260522150303` | —                                                     | `20260522150305`           |
| `20260522151809` | —                                                     | `20260522151811`           |
| `20260531123939` | —                                                     | `20260531123940`           |
| `20260531125119` | —                                                     | `20260531125120`           |
| `20260619145955` | —                                                     | `20260619145956`           |
| `20260619150427` | —                                                     | `20260619150429`           |
| `20260619150506` | —                                                     | `20260619150507`           |
| `20260619150657` | —                                                     | `20260619150658`           |
| `20260619150919` | —                                                     | `20260619150921`           |
| `20260619151320` | —                                                     | `20260619150921`           |
| `20260619151449` | —                                                     | `20260619151450`           |
| `20260619151559` | —                                                     | **nenhum**                 |
| `20260619151637` | —                                                     | `20260619151639`           |
| `20260619152033` | —                                                     | `20260619152035`           |
| `20260619152231` | —                                                     | `20260619152232`           |
| `20260619152500` | —                                                     | `20260619152502`           |
| `20260619153601` | —                                                     | `20260619153602`           |
| `20260619183228` | —                                                     | `20260619183230`           |
| `20260619183457` | —                                                     | `20260619183459`           |
| `20260619201507` | —                                                     | `20260619201509`           |
| `20260712221349` | `20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8` | `20260712221346`           |
| `20260712221607` | `20260712221606_7a435ddf-56fc-4028-9278-b25ae89c61b7` | `20260712221606`           |
| `20260712221845` | `20260712221844_1c79c221-9294-4335-8f50-b4681a2570d2` | `20260712221844`           |
| `20260712222111` | `20260712222109_df467d81-33ae-40a6-8a68-bba66a0acf12` | `20260712222109`           |
| `20260712222330` | `20260712222326_18df344b-aaa0-428d-a1fc-e08349f41f48` | `20260712222326`           |
| `20260712222552` | `20260712222551_834d08bb-8703-422d-aeaf-ae5c6bd443c4` | `20260712222551`           |
| `20260712222822` | `20260712222818_625661f5-6323-4a17-936b-8ac9a64ddb27` | `20251220123220`           |
| `20260712223706` | `20260712223703_4a76e5e0-3a25-43d6-8283-b700a8a659a5` | `20260712223703`           |
| `20260712232046` | `20260712232041_ca8dfdf7-578a-43e8-a1fa-80fe5aa0bb16` | `20260712232041`           |
| `20260712232219` | `20260712232217_87a3f433-9ad6-44e5-94f5-723ed0c00a07` | `20260712232217`           |
| `20260712232314` | `20260712232307_63eaf038-eefe-407c-b988-8a0bc0a5f8c6` | `20260712232307`           |
| `20260712232444` | `20260712232442_8728739b-7868-466a-9995-e6a3a88b1917` | `20251231132442`           |
| `20260713102243` | `20260713102242_1ebdfcbc-00e4-4985-9d07-2623fca0aa82` | `20260713102242`           |
| `20260713104839` | `20260713104838_09833c38-e0d9-4435-8687-7df227b97c37` | `20260713104838`           |
| `20260713104925` | `20260713104923_d20b30b3-1da0-4d49-8d8c-9f69eb8f2f9f` | `20260713104923`           |
| `20260713105127` | `20260713105124_36c810d8-e085-40c0-b7ac-2439f814f664` | `20260713105124`           |
| `20260713105206` | `20260713105204_8576d8a3-2e45-418c-8b39-fa3c979db81c` | `20260713105204`           |
| `20260713105352` | `20260713105350_d9d31578-c39f-4e12-94dc-dfd638e13e55` | `20260713105350`           |
| `20260713105445` | `20260713105443_865dfc58-538d-4fb7-8566-837286eeeef8` | `20260713105443`           |
| `20260713105557` | `20260713105554_713da96b-72bf-412d-a27d-7c8beceb2f97` | `20260713105554`           |
| `20260713105702` | `20260713105700_a8d08ecb-f6a5-4dbd-b127-e19accb90d2f` | `20260713105700`           |
| `20260713105812` | `20260713105810_26be9f48-73b8-468f-8ce2-afe952a40ae5` | `20260713105810`           |
| `20260713122435` | `20260713122433_ebc44c79-e831-405f-a2c8-5f309e379057` | `20260713122433`           |
| `20260713122453` | `20260713122452_d237c146-04f9-4680-8f86-442fae1a02b3` | `20260713122452`           |
| `20260713124547` | `20260713124545_e57887ba-fe8a-4524-b11b-15731f1c1a47` | `20260713124545`           |
| `20260715150838` | `20260715150837_a6b3e6c5-6198-4344-be9b-27cfdd9170a6` | `20260715150837`           |
| `20260715150901` | `20260715150859_a42205e5-9fb6-427d-be59-c270912f0366` | `20260619150921`           |
| `20260715174655` | `20260715174652_804d6330-54cb-4cd2-876b-d6eb2fa585c6` | `20260715174652`           |
| `20260715174909` | `20260715174907_1610e522-0ec7-43d5-93ed-38c625a19cb0` | `20260715174907`           |
| `20260715174928` | `20260715174925_f05c7df1-16ec-4eb2-bede-01d6dd3fb627` | `20260715174925`           |
| `20260715181404` | `20260715181401_23bbed71-fd85-4ffb-a059-01ac6868420a` | `20260715181401`           |
| `20260723151623` | `20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33` | `20260723151620`           |
| `20260723153521` | `20260723153520_cbc1631c-2a8f-43fe-832b-18563a710c15` | `20260723153520`           |
| `20260723162827` | `20260723162825_46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8` | `20260723162825`           |
| `20260726161303` | `20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5` | `20260726161300`           |
| `20260726161908` | `20260726161907_d9e2dad7-6254-4fc2-a1ec-3490475ef55d` | `20260726161907`           |
| `20261210030000` | `watchdog_cron_alerta_26h`                            | `20261121130000`           |

- **252 arquivos** em `supabase/migrations/`, sem subpastas e sem arquivo não-`.sql` (medido 02/12/2026,
  em `092652dd`: `ls supabase/migrations/*.sql | wc -l` = 252, e o mesmo número casa o padrão
  `^[0-9]+_.*\.sql$`). **Era 212 mais cedo no mesmo dia**: a PR #489 (`34e7cc7c`) acrescentou as três
  migrations de segurança `20261202030000`, `20261202031000` e `20261202032000`. Se o número divergir
  de novo, meça antes de corrigir o texto — ele muda a cada PR com DDL.
- 145 têm nome gerado (`<timestamp 14 dígitos>_<uuid>.sql`, assinatura Lovable/Studio); 67 têm nome
  descritivo. Primeiro: `20240115000001_notifications.sql`. Último:
  `20261130140000_UI_pagamentos_registro.sql`.
- **Não existe ledger, manifesto ou catálogo de schema commitado** neste repo (diferente do Zapp Web V2).
  Mas **produção tem ledger, e a contradição que estava registrada aqui está RESOLVIDA.**

  `ESTADO_ATUAL.md:65-67` dizia que `supabase_migrations.schema_migrations` **não existe** (erro `42P01`);
  a atualização de 29/11 do mesmo arquivo dizia o contrário. **Medido em produção em 02/12/2026 03:09 UTC**
  (run `success` de `.github/workflows/inventario-estado.yml`, que roda `scripts/inventario/banco.sql`
  pela Management API com o secret `SUPABASE_MANAGEMENT_TOKEN`; resultado em
  `inventario/estado/banco.json`): a tabela **existe** e tem

  |                                    |                      |
  | ---------------------------------- | -------------------- |
  | `ledger_registros`                 | **125**              |
  | `ledger_versao_max`                | **`20261130140000`** |
  | arquivos em `supabase/migrations/` | **252**              |

  Ou seja: **90 arquivos a mais no repo do que registros no ledger**. **Isso NÃO são 90 migrations
  pendentes** — ver a seção seguinte, onde as 90 foram abertas uma a uma: **87 já estão no banco e só
  não foram carimbadas; 3 estão de fato pendentes.**

  As 3 pendentes são as de segurança de 02/12: `20261202030000_SEC_restaura_execute_has_role.sql`,
  `20261202031000_SEC_policies_legadas_tabela_roles.sql` e
  `20261202032000_SEC_fecha_policies_de_anon_e_denies_restritivos.sql`. Confirmação independente na
  mesma medição: `funcoes_executaveis_anon` ainda lista `has_role`, `is_tenant_admin` e
  `is_tenant_member` — exatamente o que a primeira dessas migrations revoga.

### As 90 da lacuna, abertas uma a uma (medido 02/12/2026 — histórico)

> **Fechado em 12/12/2026:** a lista 2 acima é vazia — os 90 arquivos daquela lacuna já estão no ledger.
> O texto abaixo fica como registro de como cada um foi aberto e conferido, um a um.

**87 aplicadas-sem-carimbo + 3 pendentes.** O critério: a lista de `migrations_nao_aplicadas.lista`
(`inventario/estado/banco.json`, `medido: true`) cruzada com os objetos que cada arquivo cria, contra
as tabelas, funções, triggers e cron jobs que a mesma medição encontrou em produção.

| Faixa                                               | Arquivos | Situação                                                                                                                                                                                                                 |
| --------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `< 20260512154025` (antes do 1º registro do ledger) | **74**   | aplicadas na era Lovable/Studio, antes de existir ledger — as 96 tabelas de produção são justamente as dessa série. **Não conferido arquivo por arquivo** (são 74); conferido por amostra e pela existência das tabelas. |
| `20260520` a `20261126`                             | **13**   | **aplicadas, não carimbadas — conferido objeto por objeto** (lista abaixo)                                                                                                                                               |
| `20261202`                                          | **3**    | **PENDENTES DE VERDADE** (entraram na `main` hoje, pela PR #489)                                                                                                                                                         |

Prova dos 13 do meio — todo objeto que esses arquivos criam já existe em produção:

- `20260520120000_create_cadastros_tables`: `clientes`, `categorias`, `armazens` → existem.
- `20261121090000_EST01_stock-alert-backbone`: tabelas `stock_alerts`, `reorder_suggestions`,
  `suppliers` e funções `get_min_stock_threshold`, `get_reorder_point` → existem.
- `20261121110000_EST01_reorder-check-cron` e `20261126130000_CAT_produtos-sync`: os cron jobs
  `reorder-check-daily`, `stock-alert-daily` e `produtos-sync-catalogo` estão **ativos** (chave `cron`,
  6 jobs ativos), e a tabela `produtos_sync_estado` existe com 1 linha.
- `20261122132000` / `134000` / `141000` / `150000` (WMS9 tenant): funções
  `attach_user_to_default_tenant`, `default_tenant_id`, `effective_tenant_id`, `current_tenant_id`,
  `has_role`, `sync_member_role_to_user_roles` → existem; `tenant_members` tem 1 trigger
  (`trg_sync_member_role`) e `user_roles` tem 6 policies.
- `20261120185000`, `20261126090000`, `20261126120000`, `20261126140000`, `20261126201000`: não criam
  objeto nenhum (`GRANT`/`REVOKE`/`ALTER FUNCTION`/config de cron), então não há objeto para conferir —
  são seguras de reaplicar, mas também não mudam nada se já estiverem aplicadas.

Consequência prática: **não reaplique as 87.** Reaplicar `CREATE TABLE IF NOT EXISTS` é inócuo, mas os
`INSERT` de backfill e os `DROP POLICY`/`CREATE POLICY` dessa série não são, e várias não são
idempotentes. O conserto certo para elas é **carimbar o ledger** (`INSERT INTO
supabase_migrations.schema_migrations`), não rodar o SQL de novo — e carimbar ledger de produção é
decisão do dono.

**A lacuna de 90 não é prova de 90 migrations pendentes.** O ledger carimba segundos próprios (visto:
ledger `20260512154025` para o arquivo `20260512154028_...`), então comparar versão por versão dá
lixo, e `banco.sql` publicava só os dois escalares acima — não a lista. A PR #494 faz o inventário
publicar `ledger` e derivar `migrations_nao_aplicadas` **por nome de arquivo**, casando por versão
igual → nome igual → versão a menos de 120s. Depois dela, a resposta definitiva sai do próprio
inventário; até então, trate o 90 como ordem de grandeza.

Para medir de novo sem credencial na mão: `workflow_dispatch` em `inventario-estado.yml` (é só
leitura) e leia `inventario/estado/banco.json` na branch `automation/inventario-estado`.

- Há **5 pares** que criam a mesma tabela em arquivos diferentes, e não só no começo da série:
  `20240115000001_notifications` × `20240115_notifications`; `20240115000002_audit_logs` ×
  `20240116_audit_logs`; `20240115000003_inventory_counts` × `20240117_inventory_count`;
  `20241231000000_saved_filters` × `20251231000001_create_saved_filters_table`;
  `20241231000001_entity_versions` × `20251231000002_create_entity_versions_table`. Todos usam
  `IF NOT EXISTS`, então o segundo é no-op se o primeiro rodou — e o schema efetivo depende da ordem.
  A causa é a série misturar `AAAAMMDDHHMMSS` (14 dígitos) com `AAAAMMDD` (8): **use sempre 14 dígitos**.

## Regras de migration

1. **Toda mudança de DDL nasce como arquivo em `supabase/migrations/`.** DDL aplicado fora disso vira
   drift invisível: não existe guard de drift neste repo e o `rls-audit` (abaixo) lê _arquivo_, não banco.
2. **Ordem: arquivo → PR → merge em `main` → deploy do código → aplicar o DDL.** Nunca aplicar DDL de
   branch aberta. `REVOKE`, `DROP`, rename ou mudança de contrato de função usada pelo front/edge
   functions: nunca antes do deploy do código correspondente.
3. **Nada aplica DDL sozinho.** Os workflows que aplicam migration (`migrations-producao.yml`,
   `edges-guarda-cron.yml`, `edges-produtos-sync.yml`) só rodam por `workflow_dispatch`, com confirmação
   digitada (relido em 26/12/2026). Aplicar migration é, hoje, **ato manual** e portanto ponto único de
   erro: registre o que aplicou na PR.
4. **Antes de criar arquivo de migration:** confira o maior timestamp (`ls supabase/migrations | tail`) e
   se há PR aberta tocando `supabase/migrations/`. Sessões paralelas usam o mesmo repo e o mesmo banco.
5. Migrations são **append-only** — regra que existe só como comentário em
   `scripts/migrations-todo-check.mjs:5`; **nenhum guard impede editar um `.sql` já aplicado**. O que o
   script faz é falhar se um `.sql` contiver
   `TODO|FIXME|XXX|HACK|PENDING` (allowlist de 2 arquivos em `scripts/migrations-todo-check.mjs:19-22`).
6. Os alvos `db:*` crus saíram do `package.json` (etapa 229/F254). Agora existem só `db:migrate:local`,
   `db:seed:local` e `db:reset:local`, que passam por `scripts/db-local.mjs`: o wrapper exige
   `SUPABASE_DB_URL` e **aborta** se o host contiver `ookjbflsnoefnsixrspc` (produção). Sem a variável,
   nada roda. **Não improvise `supabase db push` com o projeto linkado para "testar".** Só `db:generate`
   usa `--local` (`package.json:39`) — o que significa que regenerar tipos a partir do script oficial lê o
   stack **local**, não a produção.

### Chaves únicas entre tenants (decisão da etapa 220, 12/12/2026)

O plano pedia decidir duas `UNIQUE` globais. Só uma precisa mudar de escopo, e a diferença é a
**origem do número**:

- **`purchase_orders.order_number` — por tenant** desde
  `20261216170000_CONS_purchase_order_number_por_tenant.sql` (`UNIQUE (tenant_id, order_number)`). O
  número é gerado pelo próprio servidor (`create-purchase-order`: `PO-<epoch>` ou `PO-<hash da
Idempotency-Key>`), não vem de sistema externo — repetir entre tenants é legítimo, e com o UNIQUE
  global o segundo tenant levava "registro duplicado". O replay da Idempotency-Key agora procura por
  `(tenant_id, order_number)`: ali o cliente é `service_role`, que **ignora RLS**, então sem o filtro o
  retry de um tenant recebia o pedido de outro.
- **`shipments.tracking_number` — continua global.** A credencial de transportadora é uma só para o
  projeto (`hasCredentials`/`correiosTrack` leem secret de ambiente) e o webhook da transportadora não
  traz tenant: `carrier-webhooks/index.ts:91` acha a remessa pelo número sozinho. Reescrever por tenant
  faria o mesmo webhook atualizar mais de uma remessa de uma vez.

## RLS e guardas de banco

| Script                              | O que faz                                                                                                                                                                                                    | Falha quando                                                                                                                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `scripts/rls-audit.mjs`             | Estático: lê só `supabase/migrations/*.sql`, cruza `CREATE TABLE` × `ENABLE ROW LEVEL SECURITY` × `CREATE POLICY` × `DROP TABLE` e lê o **corpo** de cada `CREATE POLICY`. Escreve `.qa-report/rls-audit.md` | exit 1 em 4 casos: tabela de `public` sem `ENABLE ROW LEVEL SECURITY`; tabela de `public` **sem nenhuma policy**; e regressão por arquivo contra `.rls-audit-baseline.json` de policy sem `TO` (hoje 150) ou de policy de escrita sem `WITH CHECK` (hoje 88) |
| `scripts/audit-zod.mjs`             | Cobertura de validação Zod nas edge functions; escreve `.qa-report/zod-coverage.md`                                                                                                                          | exit 1 em regressão contra `.zod-audit-baseline.json` (barra a PR no `qa.yml`)                                                                                                                                                                               |
| `scripts/migrations-todo-check.mjs` | Marcador pendente em migration                                                                                                                                                                               | exit 1 por violação, mas **não está na lista de gates** do `qa.yml` → na prática não barra a PR                                                                                                                                                              |

**Limites de evidência do `rls-audit` — três, e todos deixam passar:**

1. **Ele lê texto de migration, não banco.** Com as migrations sem registro de aplicação (acima), o gate
   fica verde com o banco divergente. Para afirmar que uma tabela tem RLS em produção, consulte
   `pg_policies`/`pg_class` pelo MCP — não o relatório.
2. **`CREATE TABLE`/`ALTER TABLE`/`DROP TABLE` exigem o prefixo `public.`** (`rls-audit.mjs:50-58`).
   Tabela criada como `CREATE TABLE <nome>` sem schema é **invisível ao gate**: não é contada nem
   checada. Hoje são 10 (`notifications`, `audit_logs`, `audit_log`, `inventory_counts`,
   `inventory_count_items`, `stock_reservations`, `import_logs`, `saved_filters`, `entity_versions`,
   `feature_flags`) — todas com RLS nas suas migrations, então não há exposição ativa; mas uma migration
   nova sem `public.` e sem RLS **passa verde**. Escreva sempre `public.<tabela>`. O `CREATE POLICY`,
   ao contrário, **não** exige mais o prefixo (19 policies do repo escrevem `ON <tabela>`) — exigi-lo
   marcava a tabela como "sem policy" e, com a regra nova, reprovava a PR por engano.
   O que segue fora de alcance é a policy criada dentro de `EXECUTE '...'`/`EXECUTE format(...)`: o
   conteúdo dos literais é mascarado, então as duas regras de corpo não a enxergam (3 arquivos hoje).
3. **Rode os scripts, não leia o `.qa-report/` de cabeça.** Em 02/12/2026 o `rls-audit` dá **93
   tabelas ativas, 0 sem RLS, 0 sem policy, 150 policies sem `TO` e 88 sem `WITH CHECK`** e o `audit-zod` dá **247 funções / 210 com leitura de
   corpo / 145 com Zod / 0 faltando**. Os arquivos versionados foram regenerados junto desta medição,
   mas envelhecem a cada PR: rode.

## Armadilhas (verificadas no código)

1. **Credencial de produção em claro no repo:** `scripts/apply_rls_helper.cjs:18` tem a connection string
   Postgres do projeto `ookjbflsnoefnsixrspc` **com a senha** hardcoded e roda
   `supabase db query --db-url <produção> --file` — DDL direto em produção, sem migration. A senha está
   num `.cjs` versionado, não no `.env`. **Nunca copie, nunca imprima, nunca execute esse script.**
   Rotação da senha e remoção do histórico: só com o dono.
2. **Os 23 scripts `seed-*.cjs` / `probe-*.cjs` apontam para produção.** Todos usam
   `createClient(process.env.VITE_SUPABASE_URL, ...)` — a mesma URL do front — e 22 deles usam
   `SERVICE_ROLE_KEY`, que **bypassa RLS**. Não existe variável separada de dev/staging nem nenhum check
   de ambiente. `scripts/seed-db.cjs:15-16` imprime "não execute em produção", mas o alvo efetivo é a
   produção. Antes de rodar qualquer `seed-*`/`probe-*`: confirme com o dono.
3. **SQL solto fora de `supabase/migrations/`** (não é alcançado por `db push` nem pelo `rls-audit`):
   `scripts/create_cadastros_tables.sql` (cria as **mesmas 4 tabelas** da migration
   `20260520120000_create_cadastros_tables.sql` — `categorias`, `armazens`, `clientes`,
   `serial_numbers` — mas **sem `ENABLE ROW LEVEL SECURITY`, sem as 16 policies e sem os 4 triggers de
   `updated_at`**; aplicá-lo no lugar da migration deixa 4 tabelas abertas),
   `scripts/create_cadastros_rls.sql` (aplicado pelo `apply_rls_helper.cjs`). Nenhum deles é
   fonte de verdade; não os trate como migration. Os antigos `scripts/rls-fix-users.sql` (policies
   `USING (true)` para `authenticated` em `profiles` e `user_roles`) e `scripts/rls-fix-profile-update.sql`
   (`profiles_update_self`) foram **removidos** do repositório: alteração de policy entra por migration em
   `supabase/migrations/`, nunca por `.sql` solto em `scripts/`. Removê-los do repo não desfaz nada no banco —
   se foram aplicados, as policies continuam em produção e precisam ser procuradas em `pg_policies`
   (`profiles_select_authenticated`, `user_roles_select_authenticated`) antes de contar com as policies
   restritivas de `20260712222818_625661f5`. O `profiles_update_self` é redundante com
   `"Users can update their own profile"` (`20260522141942_17dd4f70`).
4. **`supabase/seed.sql` existe** (6.677 B, 10 `INSERT INTO`, cabeçalho "popula o banco com dados
   iniciais para produção"). Hoje só roda por `db:seed:local`/`db:reset:local` (que recusam o host de
   produção) ou por `db push --include-seed` manual. Ele insere em `categories`, `units_of_measure` e afins
   — tabelas que `ESTADO_ATUAL.md:82-88` lista como nunca declaradas em migration, então provavelmente
   falha. Não rode.

## Regra de GRANT × POLICY

Neste repositório o **papel se controla por POLICY** (`has_role()`/`tenant_id`), não por GRANT. O `GRANT`
acompanha exatamente os verbos que a policy cobre, só para o verbo chegar à policy; não concede acesso por
si. Nunca use `GRANT ALL` (inclui `TRUNCATE` e `REFERENCES`) nem conceda nada a `anon`.

O `ALTER DEFAULT PRIVILEGES` do Supabase já entrega `SELECT, INSERT, UPDATE, DELETE` a `authenticated` e
`SELECT` a `anon` em toda tabela nova de `public`, então "o repo só deu SELECT" não prova nada sobre o
acesso real: o que barra `anon` é a ausência de policy para ele (`tenant_isolation` é RESTRICTIVE e resolve
`effective_tenant_id()` para nulo). Declare o GRANT que você quer, não confie no default.

## O que estes docs não respondem (saiba antes de prometer)

- **Qual é o caminho sancionado para aplicar uma migration.** O fluxo é `arquivo → PR → merge → deploy do
código → apply`, mas nenhum workflow aplica DDL sozinho e `db:migrate:local` está proibido contra produção. O último passo depende do
  dono definir o meio (MCP, painel ou `db push` com `--db-url` próprio). Não improvise.
- **Como regenerar `src/integrations/supabase/types.ts` sem stack local.** `db:generate` já aponta para o
  projeto de produção (`package.json:39`, `supabase gen types typescript --project-id
ookjbflsnoefnsixrspc --schema public`). Sem o CLI instalado, o mesmo conteúdo sai da Management API:

  ```
  GET https://api.supabase.com/v1/projects/ookjbflsnoefnsixrspc/types/typescript?included_schemas=public
  Authorization: Bearer <token sbp_>
  ```

  A resposta é JSON com o campo `types`; grave esse campo (e só ele) em `src/integrations/supabase/types.ts`.
  Depois: `npx tsc --noEmit -p tsconfig.app.json`. Medido em 12/12/2026: o gerador atual emite
  `ComputedFields: never` e `NonNullable<Json>` onde a versão anterior emitia `Json`, e argumentos de RPC
  passam a vir como `?: string` em vez de `?: string | null` — ou seja, chamada que passa `null` para
  argumento com `DEFAULT NULL` precisa passar `undefined` (omitir o campo é equivalente).
