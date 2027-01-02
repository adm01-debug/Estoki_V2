# public.indicadores_360_chaves

> Chaves de leitura da porta indicadores-360 (Q70). Uma por consumidor; guarda so o hash sha256.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `nome` | `text` | não |  |  |  |
| 3 | `empresa_id` | `text` | sim |  |  |  |
| 4 | `chave_hash` | `text` | não |  |  |  |
| 5 | `ativo` | `boolean` | não | `true` |  |  |
| 6 | `expira_em` | `timestamp with time zone` | sim |  |  |  |
| 7 | `criado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `tenant_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| indicadores_360_chaves_chave_hash_key | UNIQUE | `UNIQUE (chave_hash)` |  |  | sim |
| indicadores_360_chaves_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| indicadores_360_chaves_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| indicadores_360_chaves_chave_hash_key | btree | chave_hash | sim | sim |  | `CREATE UNIQUE INDEX indicadores_360_chaves_chave_hash_key ON public.indicadores_360_chaves USING btree (chave_hash)` |
| indicadores_360_chaves_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX indicadores_360_chaves_pkey ON public.indicadores_360_chaves USING btree (id)` |
| indicadores_360_chaves_tenant_idx | btree | tenant_id | não | sim |  | `CREATE INDEX indicadores_360_chaves_tenant_idx ON public.indicadores_360_chaves USING btree (tenant_id)` |


## Policies (RLS)

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `((tenant_id IS NULL) OR (tenant_id = effective_tenant_id()))` |
| WITH CHECK | `((tenant_id IS NULL) OR (tenant_id = effective_tenant_id()))` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
