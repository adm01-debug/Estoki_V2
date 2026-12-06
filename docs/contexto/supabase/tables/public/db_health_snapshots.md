# public.db_health_snapshots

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
| 2 | `wal_bytes` | `bigint` | não | `0` |  |  |
| 3 | `xact_commit` | `bigint` | não | `0` |  |  |
| 4 | `xact_rollback` | `bigint` | não | `0` |  |  |
| 5 | `deadlocks` | `bigint` | não | `0` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| db_health_snapshots_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| db_health_snapshots_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX db_health_snapshots_pkey ON public.db_health_snapshots USING btree (id)` |
| idx_db_health_snapshots_created_at | btree | created_at | não | sim |  | `CREATE INDEX idx_db_health_snapshots_created_at ON public.db_health_snapshots USING btree (created_at DESC)` |


## Policies (RLS)

### `Admins podem ver snapshots de saude`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
