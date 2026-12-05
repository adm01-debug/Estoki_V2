# public.login_logs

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
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `device_id` | `uuid` | sim |  |  |  |
| 4 | `ip_address` | `inet` | sim |  |  |  |
| 5 | `browser` | `text` | sim |  |  |  |
| 6 | `os` | `text` | sim |  |  |  |
| 7 | `location` | `text` | sim |  |  |  |
| 8 | `is_new_device` | `boolean` | sim | `false` |  |  |
| 9 | `login_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 10 | `success` | `boolean` | sim | `true` |  |  |
| 11 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| login_logs_device_id_fkey | FOREIGN KEY | `FOREIGN KEY (device_id) REFERENCES user_devices(id)` | NO ACTION | NO ACTION | sim |
| login_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_login_logs_device_id | btree | device_id | não | sim |  | `CREATE INDEX idx_login_logs_device_id ON public.login_logs USING btree (device_id)` |
| idx_login_logs_login_at | btree | login_at | não | sim |  | `CREATE INDEX idx_login_logs_login_at ON public.login_logs USING btree (login_at DESC)` |
| idx_login_logs_user_id | btree | user_id | não | sim |  | `CREATE INDEX idx_login_logs_user_id ON public.login_logs USING btree (user_id)` |
| idx_login_logs_user_success | btree | user_id, success, login_at | não | sim |  | `CREATE INDEX idx_login_logs_user_success ON public.login_logs USING btree (user_id, success, login_at DESC)` |
| login_logs_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX login_logs_pkey ON public.login_logs USING btree (id)` |


## Policies (RLS)

### `Users can view their own login logs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((auth.uid() = user_id) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | REFERENCES, SELECT, TRIGGER |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
