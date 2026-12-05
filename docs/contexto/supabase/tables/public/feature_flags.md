# public.feature_flags

> Flags de funcionalidade lidas por src/lib/featureFlags.ts. Leitura: authenticated. Escrita: admin.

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
| 1 | `key` | `text` | não |  |  |  |
| 2 | `enabled` | `boolean` | não | `false` |  |  |
| 3 | `value` | `jsonb` | sim |  |  |  |
| 4 | `description` | `text` | sim |  |  |  |
| 5 | `active` | `boolean` | não | `true` |  | false esconde a flag do app sem apagar o registro (kill switch). |
| 6 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `updated_by` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| feature_flags_key_formato | CHECK | `CHECK (key ~ '^[a-z][a-z0-9._-]{2,63}$'::text)` |  |  | sim |
| feature_flags_pkey | PRIMARY KEY | `PRIMARY KEY (key)` |  |  | sim |
| feature_flags_updated_by_fkey | FOREIGN KEY | `FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| feature_flags_pkey | btree | key | sim | sim |  | `CREATE UNIQUE INDEX feature_flags_pkey ON public.feature_flags USING btree (key)` |
| idx_feature_flags_active | btree | active | não | sim | `active` | `CREATE INDEX idx_feature_flags_active ON public.feature_flags USING btree (active) WHERE active` |
| idx_feature_flags_key | btree | key | não | sim |  | `CREATE INDEX idx_feature_flags_key ON public.feature_flags USING btree (key)` |
| idx_feature_flags_updated_by | btree | updated_by | não | sim |  | `CREATE INDEX idx_feature_flags_updated_by ON public.feature_flags USING btree (updated_by)` |


## Policies (RLS)

### `feature_flags_atualizacao`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `is_tenant_admin(effective_tenant_id(), auth.uid())` |
| WITH CHECK | `is_tenant_admin(effective_tenant_id(), auth.uid())` |

### `feature_flags_exclusao`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `is_tenant_admin(effective_tenant_id(), auth.uid())` |
| WITH CHECK |  |

### `feature_flags_insercao`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `is_tenant_admin(effective_tenant_id(), auth.uid())` |

### `feature_flags_leitura`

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
| trigger_tocar_feature_flag | BEFORE | UPDATE | ROW | enabled | public.tocar_feature_flag |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
