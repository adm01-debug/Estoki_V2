# public.triagem_reprovacoes

> RB-100: ate 4 grupos de reprovacao por triagem (quantidade, motivo, foto, destino troca x conserto).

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
| 2 | `triagem_id` | `uuid` | não |  |  |  |
| 3 | `grupo` | `smallint` | não |  |  |  |
| 4 | `quantidade` | `integer` | não |  |  |  |
| 5 | `motivo` | `text` | não |  |  |  |
| 6 | `destino` | `text` | não |  |  |  |
| 7 | `foto_url` | `text` | sim |  |  |  |
| 8 | `observacao` | `text` | sim |  |  |  |
| 9 | `tenant_id` | `uuid` | não | `effective_tenant_id()` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| triagem_reprovacoes_destino_check | CHECK | `CHECK (destino = ANY (ARRAY['troca'::text, 'conserto'::text]))` |  |  | sim |
| triagem_reprovacoes_grupo_check | CHECK | `CHECK (grupo >= 1 AND grupo <= 4)` |  |  | sim |
| triagem_reprovacoes_motivo_check | CHECK | `CHECK (motivo = ANY (ARRAY['risco'::text, 'mancha'::text, 'amassado'::text, 'quebrado'::text, 'faltando_pecas'::text, 'cor_diferente'::text, 'tamanho_incorreto'::text, 'rachadura'::text, 'rasgado_perfurado'::text, 'modelo_diferente'::text, 'ziper'::text, 'embalagem'::text, 'outro'::text]))` |  |  | sim |
| triagem_reprovacoes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| triagem_reprovacoes_quantidade_check | CHECK | `CHECK (quantidade > 0)` |  |  | sim |
| triagem_reprovacoes_tenant_id_fkey | FOREIGN KEY | `FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |
| triagem_reprovacoes_triagem_id_fkey | FOREIGN KEY | `FOREIGN KEY (triagem_id) REFERENCES eventos_triagem(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| triagem_reprovacoes_triagem_id_grupo_key | UNIQUE | `UNIQUE (triagem_id, grupo)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_triagem_reprovacoes_tenant_id | btree | tenant_id | não | sim |  | `CREATE INDEX idx_triagem_reprovacoes_tenant_id ON public.triagem_reprovacoes USING btree (tenant_id)` |
| triagem_reprovacoes_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX triagem_reprovacoes_pkey ON public.triagem_reprovacoes USING btree (id)` |
| triagem_reprovacoes_triagem_id_grupo_key | btree | triagem_id, grupo | sim | sim |  | `CREATE UNIQUE INDEX triagem_reprovacoes_triagem_id_grupo_key ON public.triagem_reprovacoes USING btree (triagem_id, grupo)` |


## Policies (RLS)

### `Admins and supervisors can manage triage rejections`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |

### `Operators can add rejections to own open triage`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING |  |
| WITH CHECK | `(EXISTS ( SELECT 1    FROM eventos_triagem t   WHERE ((t.id = triagem_reprovacoes.triagem_id) AND (t.operador_id = auth.uid()) AND (t.data_fim IS NULL))))` |

### `tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `(tenant_id = effective_tenant_id())` |
| WITH CHECK | `(tenant_id = effective_tenant_id())` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
