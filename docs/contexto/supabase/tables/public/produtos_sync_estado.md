# public.produtos_sync_estado

> Cursor da replicacao do catalogo mestre para produtos (edge produtos-sync).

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
| 1 | `id` | `boolean` | não | `true` |  |  |
| 2 | `origem` | `text` | não | `'doufsxqlfjyuvxuezpln'::text` |  |  |
| 3 | `origem_atualizada_ate` | `timestamp with time zone` | sim |  |  |  |
| 4 | `origem_sku` | `text` | sim |  |  |  |
| 5 | `ultima_execucao` | `timestamp with time zone` | sim |  |  |  |
| 6 | `ultima_duracao_ms` | `integer` | sim |  |  |  |
| 7 | `ultimo_resultado` | `jsonb` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| produtos_sync_estado_id_check | CHECK | `CHECK (id)` |  |  | sim |
| produtos_sync_estado_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| produtos_sync_estado_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX produtos_sync_estado_pkey ON public.produtos_sync_estado USING btree (id)` |


## Policies (RLS)

### `produtos_sync_estado_leitura`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `true` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| tr_produtos_sync_estado_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
