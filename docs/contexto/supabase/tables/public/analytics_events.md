# public.analytics_events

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
| 2 | `user_id` | `uuid` | sim |  |  |  |
| 3 | `session_id` | `text` | sim |  |  |  |
| 4 | `event` | `text` | não |  |  |  |
| 5 | `properties` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 6 | `user_agent` | `text` | sim |  |  |  |
| 7 | `timestamp` | `timestamp with time zone` | não | `timezone('utc'::text, now())` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| analytics_events_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| analytics_events_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| analytics_events_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX analytics_events_pkey ON public.analytics_events USING btree (id)` |
| idx_analytics_events_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_analytics_events_user_id ON public.analytics_events USING btree (user_id)` |


## Policies (RLS)

### `Authenticated users can insert own analytics events`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(user_id = ( SELECT auth.uid() AS uid))` |

### `Users can read their own analytics events`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
