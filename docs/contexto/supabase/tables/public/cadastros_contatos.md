# public.cadastros_contatos

> Espelho de contatos (pessoas) das empresas do Singu.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 3 | `origem` | `text` | não |  |  |  |
| 4 | `origem_id` | `uuid` | não |  |  |  |
| 5 | `origem_atualizada_em` | `timestamp with time zone` | sim |  |  |  |
| 6 | `empresa_origem_id` | `uuid` | não |  |  |  |
| 7 | `nome` | `text` | não |  |  |  |
| 8 | `cargo` | `text` | sim |  |  |  |
| 9 | `email` | `text` | sim |  |  |  |
| 10 | `telefone` | `text` | sim |  |  |  |
| 11 | `celular` | `text` | sim |  |  |  |
| 12 | `ativo` | `boolean` | não | `true` |  |  |
| 13 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `falta_nome` | `boolean` | sim | `(nome ~~ 'Sem nome (%'::text)` | s | Verdadeiro quando o Singu ainda nao tem o nome do contato. Calculada pelo nome; ninguem grava. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| cadastros_contatos_origem_check | CHECK | `CHECK (origem = 'singu'::text)` |  |  | sim |
| cadastros_contatos_origem_unica | UNIQUE | `UNIQUE (origem, origem_id)` |  |  | sim |
| cadastros_contatos_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| cadastros_contatos_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| cadastros_contatos_origem_unica | btree | origem, origem_id | sim | sim |  | `CREATE UNIQUE INDEX cadastros_contatos_origem_unica ON public.cadastros_contatos USING btree (origem, origem_id)` |
| cadastros_contatos_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX cadastros_contatos_pkey ON public.cadastros_contatos USING btree (id)` |
| idx_cadastros_contatos_empresa | btree | empresa_origem_id | não | sim |  | `CREATE INDEX idx_cadastros_contatos_empresa ON public.cadastros_contatos USING btree (empresa_origem_id)` |
| idx_cadastros_contatos_tenant | btree | tenant_id | não | sim |  | `CREATE INDEX idx_cadastros_contatos_tenant ON public.cadastros_contatos USING btree (tenant_id)` |


## Policies (RLS)

### `cadastros_contatos_select_logado`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(auth.uid() IS NOT NULL)` |
| WITH CHECK |  |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| tr_cadastros_contatos_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
