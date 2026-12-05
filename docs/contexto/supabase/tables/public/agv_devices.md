# public.agv_devices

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
| 2 | `serial_number` | `text` | não |  |  |  |
| 3 | `manufacturer` | `text` | não |  |  |  |
| 4 | `model` | `text` | sim |  |  |  |
| 5 | `protocol` | `text` | não | `'vda5050'::text` |  |  |
| 6 | `endpoint` | `text` | sim |  |  |  |
| 7 | `status` | `text` | não | `'offline'::text` |  |  |
| 8 | `battery_pct` | `integer` | sim |  |  |  |
| 9 | `current_location` | `text` | sim |  |  |  |
| 10 | `last_heartbeat_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `metadata` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 12 | `ativo` | `boolean` | não | `true` |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 15 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| agv_devices_battery_pct_check | CHECK | `CHECK (battery_pct IS NULL OR battery_pct >= 0 AND battery_pct <= 100)` |  |  | sim |
| agv_devices_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| agv_devices_protocol_check | CHECK | `CHECK (protocol = ANY (ARRAY['vda5050'::text, 'rest'::text, 'mqtt'::text, 'custom'::text]))` |  |  | sim |
| agv_devices_serial_number_key | UNIQUE | `UNIQUE (serial_number)` |  |  | sim |
| agv_devices_status_check | CHECK | `CHECK (status = ANY (ARRAY['offline'::text, 'idle'::text, 'busy'::text, 'error'::text, 'maintenance'::text]))` |  |  | sim |
| agv_devices_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.agv_missions | agv_missions_device_id_fkey | device_id | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| agv_devices_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX agv_devices_pkey ON public.agv_devices USING btree (id)` |
| agv_devices_serial_number_key | btree | serial_number | sim | sim |  | `CREATE UNIQUE INDEX agv_devices_serial_number_key ON public.agv_devices USING btree (serial_number)` |
| idx_agv_devices_heartbeat | btree | last_heartbeat_at | não | sim |  | `CREATE INDEX idx_agv_devices_heartbeat ON public.agv_devices USING btree (last_heartbeat_at DESC)` |
| idx_agv_devices_status | btree | status | não | sim | `(ativo = true)` | `CREATE INDEX idx_agv_devices_status ON public.agv_devices USING btree (status) WHERE (ativo = true)` |
| idx_agv_devices_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_agv_devices_tenant_id ON public.agv_devices USING btree (tenant_id)` |


## Policies (RLS)

### `Admins/supervisores gerenciam AGVs`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | public |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| agv_devices_updated | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
