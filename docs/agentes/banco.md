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
| Tipos gerados    | `src/integrations/supabase/types.ts` (≈143 KB, exporta `Database`)                                                                                                         |
| Cliente do front | `src/integrations/supabase/client.ts` — lê `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` e lança erro no load se faltar                                                   |

### Bancos que NÃO são deste projeto (nunca escrever neles)

Vários MCP de Supabase podem estar carregados na mesma sessão. **Confira qual MCP respondeu antes de
rodar SQL.** Nenhum dos abaixo é o Estoki:

- `pgxfvjmuubtbowutlide` — MCP "SUPABASE - GESTÃO DE CLIENTES" (CRM de outro sistema).
- `doufsxqlfjyuvxuezpln` — MCP "SUPABASE - GESTÃO DE PRODUTOS" (catálogo de outro sistema).
- `tnnnlkbymytvtqngbbqh` — MCP "SUPABASE - ZAPP WEB V2 - MCP" (banco do Zapp Web V2).
- `wrhidiguevvnqywlueps` — aparece em `public/openapi.json:11` (exemplo de documentação, não é o banco real).
- `oztttjpqtbubfyhiypld` — aparece em `supabase/functions/health-check/index.test.ts:6` (fixture de teste).

## Onde se trabalha

| Situação                                    | Onde                                               | Como                                                             |
| ------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| Diagnóstico                                 | **produção, só leitura**                           | `SELECT` pelo MCP `supabase-estoki`; nunca escrita para "testar" |
| Migration nova                              | arquivo em `supabase/migrations/`                  | PR → merge → aplicar (seção "Regras de migration")               |
| Teste de comportamento de banco             | Postgres descartável / stack local do Supabase CLI | nunca no banco oficial                                           |
| DDL destrutivo, segredos, rotação de chaves | **só com o dono**                                  | —                                                                |

## Migrations — estado real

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

### As 90 da lacuna, abertas uma a uma (medido 02/12/2026)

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
3. **Nenhum workflow aplica DDL.** `.github/workflows/` não tem `supabase db push`, `apply_migration`,
   `supabase link` nem deploy de edge function (confirmado por grep). `cd.yml:56,77` dizem
   explicitamente que a publicação é da hospedagem Lovable. Aplicar migration é, hoje, **ato manual** —
   e portanto ponto único de erro: registre o que aplicou na PR.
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

## RLS e guardas de banco

| Script                              | O que faz                                                                                                                                                                                                    | Falha quando                                                                                                                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `scripts/rls-audit.mjs`             | Estático: lê só `supabase/migrations/*.sql`, cruza `CREATE TABLE` × `ENABLE ROW LEVEL SECURITY` × `CREATE POLICY` × `DROP TABLE` e lê o **corpo** de cada `CREATE POLICY`. Escreve `.qa-report/rls-audit.md` | exit 1 em 4 casos: tabela de `public` sem `ENABLE ROW LEVEL SECURITY`; tabela de `public` **sem nenhuma policy**; e regressão por arquivo contra `.rls-audit-baseline.json` de policy sem `TO` (hoje 150) ou de policy de escrita sem `WITH CHECK` (hoje 88) |
| `scripts/audit-zod.mjs`             | Cobertura de validação Zod nas edge functions; escreve `.qa-report/zod-coverage.md`                                                                                                                          | **nunca** (exit 0 sempre)                                                                                                                                                                                                                                    |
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
código → apply`, mas nenhum workflow aplica DDL e `db:migrate:local` está proibido contra produção. O último passo depende do
  dono definir o meio (MCP, painel ou `db push` com `--db-url` próprio). Não improvise.
- **Como regenerar `src/integrations/supabase/types.ts` sem stack local.** `db:generate` usa `--local`
  (`package.json:38`). Sem instrução alternativa, mudar schema deixa os 142 KB de tipos desalinhados.
