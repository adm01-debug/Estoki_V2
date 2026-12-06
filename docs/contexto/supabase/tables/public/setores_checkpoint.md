# public.setores_checkpoint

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
| 2 | `produto_id` | `uuid` | sim |  |  |  |
| 3 | `lote_id` | `uuid` | sim |  |  |  |
| 4 | `setor_origem` | `text` | não |  |  |  |
| 5 | `setor_destino` | `text` | não |  |  |  |
| 6 | `quantidade` | `integer` | não |  |  |  |
| 7 | `operador_id` | `uuid` | sim |  |  |  |
| 8 | `status_integridade` | `text` | sim | `'completo'::text` |  |  |
| 9 | `observacoes` | `text` | sim |  |  |  |
| 10 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 11 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| checkpoint_quantidade_positiva | CHECK | `CHECK (quantidade > 0)` |  |  | sim |
| checkpoint_setores_distintos | CHECK | `CHECK (setor_origem <> setor_destino)` |  |  | sim |
| setores_checkpoint_lote_id_fkey | FOREIGN KEY | `FOREIGN KEY (lote_id) REFERENCES lotes(id)` | NO ACTION | NO ACTION | sim |
| setores_checkpoint_operador_id_fkey | FOREIGN KEY | `FOREIGN KEY (operador_id) REFERENCES profiles(id)` | NO ACTION | NO ACTION | sim |
| setores_checkpoint_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| setores_checkpoint_produto_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_id) REFERENCES produtos(id)` | NO ACTION | NO ACTION | sim |
| setores_checkpoint_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_checkpoint_lote_created | btree | lote_id, created_at | não | sim |  | `CREATE INDEX idx_checkpoint_lote_created ON public.setores_checkpoint USING btree (lote_id, created_at DESC)` |
| idx_setores_checkpoint_lote_id | btree | lote_id | não | sim |  | `CREATE INDEX idx_setores_checkpoint_lote_id ON public.setores_checkpoint USING btree (lote_id)` |
| idx_setores_checkpoint_operador_id | btree | operador_id | não | sim |  | `CREATE INDEX idx_setores_checkpoint_operador_id ON public.setores_checkpoint USING btree (operador_id)` |
| idx_setores_checkpoint_produto_id | btree | produto_id | não | sim |  | `CREATE INDEX idx_setores_checkpoint_produto_id ON public.setores_checkpoint USING btree (produto_id)` |
| idx_setores_checkpoint_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_setores_checkpoint_tenant_id ON public.setores_checkpoint USING btree (tenant_id)` |
| setores_checkpoint_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX setores_checkpoint_pkey ON public.setores_checkpoint USING btree (id)` |


## Policies (RLS)

### `Admins can manage checkpoints`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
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
