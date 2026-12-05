# public.comprovantes_entrega

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `romaneio_id` | `uuid` | não |  |  |  |
| 3 | `romaneio_item_id` | `uuid` | sim |  |  |  |
| 4 | `status` | `status_entrega` | não | `'pendente'::status_entrega` |  |  |
| 5 | `data_entrega` | `timestamp with time zone` | sim |  |  |  |
| 6 | `recebedor_nome` | `text` | sim |  |  |  |
| 7 | `recebedor_documento` | `text` | sim |  |  |  |
| 8 | `assinatura_url` | `text` | sim |  |  |  |
| 9 | `foto_entrega_url` | `text` | sim |  |  |  |
| 10 | `latitude` | `numeric` | sim |  |  |  |
| 11 | `longitude` | `numeric` | sim |  |  |  |
| 12 | `observacoes` | `text` | sim |  |  |  |
| 13 | `motivo_recusa` | `text` | sim |  |  |  |
| 14 | `data_reagendamento` | `date` | sim |  |  |  |
| 15 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 17 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| comprovantes_entrega_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| comprovantes_entrega_romaneio_id_fkey | FOREIGN KEY | `FOREIGN KEY (romaneio_id) REFERENCES romaneios(id)` | NO ACTION | NO ACTION | sim |
| comprovantes_entrega_romaneio_item_id_fkey | FOREIGN KEY | `FOREIGN KEY (romaneio_item_id) REFERENCES romaneio_itens(id)` | NO ACTION | NO ACTION | sim |
| comprovantes_entrega_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| comprovantes_entrega_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX comprovantes_entrega_pkey ON public.comprovantes_entrega USING btree (id)` |
| idx_comprovantes_entrega_romaneio_id | btree | romaneio_id | não | sim |  | `CREATE INDEX idx_comprovantes_entrega_romaneio_id ON public.comprovantes_entrega USING btree (romaneio_id)` |
| idx_comprovantes_entrega_romaneio_item_id | btree | romaneio_item_id | não | sim |  | `CREATE INDEX idx_comprovantes_entrega_romaneio_item_id ON public.comprovantes_entrega USING btree (romaneio_item_id)` |
| idx_comprovantes_entrega_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_comprovantes_entrega_tenant_id ON public.comprovantes_entrega USING btree (tenant_id)` |


## Policies (RLS)

### `Admins and supervisors can manage delivery proofs`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

### `Assigned drivers can view delivery proofs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role) OR (EXISTS ( SELECT 1    FROM romaneios r   WHERE ((r.id = comprovantes_entrega.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))))` |
| WITH CHECK |  |

### `Assigned users can insert delivery proofs`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `((EXISTS ( SELECT 1    FROM romaneios r   WHERE ((r.id = comprovantes_entrega.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |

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
| update_comprovantes_entrega_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
