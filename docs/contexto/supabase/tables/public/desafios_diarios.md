# public.desafios_diarios

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `titulo` | `text` | não |  |  |  |
| 3 | `descricao` | `text` | não |  |  |  |
| 4 | `tipo` | `text` | não |  |  |  |
| 5 | `meta` | `integer` | não |  |  |  |
| 6 | `xp_recompensa` | `integer` | não | `50` |  |  |
| 7 | `dificuldade` | `text` | não | `'normal'::text` |  |  |
| 8 | `data_ativo` | `date` | não |  |  |  |
| 9 | `ativo` | `boolean` | não | `true` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `tenant_id` | `uuid` | sim | `effective_tenant_id()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| desafios_diarios_dificuldade_check | CHECK | `CHECK (dificuldade = ANY (ARRAY['facil'::text, 'normal'::text, 'dificil'::text]))` |  |  | sim |
| desafios_diarios_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| desafios_diarios_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.desafios_usuarios | desafios_usuarios_desafio_id_fkey | desafio_id | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| desafios_diarios_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX desafios_diarios_pkey ON public.desafios_diarios USING btree (id)` |
| idx_desafios_diarios_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_desafios_diarios_tenant_id ON public.desafios_diarios USING btree (tenant_id)` |


## Policies (RLS)

### `Admins can manage desafios`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| WITH CHECK | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |

### `Authenticated users can view active daily challenges`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(ativo = true)` |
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
