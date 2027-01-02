# public.cadastros_parceiros

> Espelho de clientes/fornecedores/transportadoras do Singu. A origem e a unica verdade.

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
| 6 | `papel` | `text` | não |  |  |  |
| 7 | `nome` | `text` | não |  |  |  |
| 8 | `razao_social` | `text` | sim |  |  |  |
| 9 | `nome_fantasia` | `text` | sim |  |  |  |
| 10 | `documento` | `text` | sim |  |  |  |
| 11 | `inscricao_estadual` | `text` | sim |  |  |  |
| 12 | `situacao_cadastral` | `text` | sim |  |  |  |
| 13 | `logo_url` | `text` | sim |  |  |  |
| 14 | `ativo` | `boolean` | não | `true` |  |  |
| 15 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 17 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| cadastros_parceiros_origem_check | CHECK | `CHECK (origem = 'singu'::text)` |  |  | sim |
| cadastros_parceiros_origem_unica | UNIQUE | `UNIQUE (origem, origem_id, papel)` |  |  | sim |
| cadastros_parceiros_papel_check | CHECK | `CHECK (papel = ANY (ARRAY['cliente'::text, 'fornecedor'::text, 'transportadora'::text]))` |  |  | sim |
| cadastros_parceiros_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| cadastros_parceiros_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| cadastros_parceiros_origem_unica | btree | origem, origem_id, papel | sim | sim |  | `CREATE UNIQUE INDEX cadastros_parceiros_origem_unica ON public.cadastros_parceiros USING btree (origem, origem_id, papel)` |
| cadastros_parceiros_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX cadastros_parceiros_pkey ON public.cadastros_parceiros USING btree (id)` |
| idx_cadastros_parceiros_documento | btree | documento | não | sim |  | `CREATE INDEX idx_cadastros_parceiros_documento ON public.cadastros_parceiros USING btree (documento)` |
| idx_cadastros_parceiros_papel_nome | btree | papel, nome | não | sim |  | `CREATE INDEX idx_cadastros_parceiros_papel_nome ON public.cadastros_parceiros USING btree (papel, nome)` |
| idx_cadastros_parceiros_tenant | btree | tenant_id | não | sim |  | `CREATE INDEX idx_cadastros_parceiros_tenant ON public.cadastros_parceiros USING btree (tenant_id)` |


## Policies (RLS)

### `cadastros_parceiros_select_logado`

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
| tr_cadastros_parceiros_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
