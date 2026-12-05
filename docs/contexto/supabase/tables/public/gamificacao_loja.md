# public.gamificacao_loja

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
| 2 | `nome` | `text` | não |  |  |  |
| 3 | `descricao` | `text` | sim |  |  |  |
| 4 | `preco` | `integer` | não |  |  |  |
| 5 | `imagem_url` | `text` | sim |  |  |  |
| 6 | `categoria` | `text` | sim | `'cosmetico'::text` |  |  |
| 7 | `estoque` | `integer` | sim | `'-1'::integer` |  |  |
| 8 | `ativo` | `boolean` | sim | `true` |  |  |
| 9 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 10 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| gamificacao_loja_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| gamificacao_loja_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.gamificacao_transacoes | gamificacao_transacoes_item_id_fkey | item_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| gamificacao_loja_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX gamificacao_loja_pkey ON public.gamificacao_loja USING btree (id)` |
| idx_gamificacao_loja_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_gamificacao_loja_tenant_id ON public.gamificacao_loja USING btree (tenant_id)` |


## Policies (RLS)

### `Authenticated users can view store`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | public |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
