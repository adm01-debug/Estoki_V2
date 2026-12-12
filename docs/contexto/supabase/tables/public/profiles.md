# public.profiles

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
| 1 | `id` | `uuid` | não |  |  |  |
| 2 | `nome` | `text` | sim |  |  |  |
| 3 | `email` | `text` | sim |  |  |  |
| 4 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `avatar_url` | `text` | sim |  |  |  |
| 7 | `departamento` | `text` | sim |  |  |  |
| 8 | `warehouse_id` | `uuid` | sim |  |  | Filial (public.armazens) do usuario. Lida pela RLS via public.user_warehouse_id() (etapa 128). |
| 9 | `desativado_em` | `timestamp with time zone` | sim |  |  | V008/V018: NULL = acesso ativo; preenchido = usuario desativado em /admin/usuarios. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| profiles_id_fkey | FOREIGN KEY | `FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| profiles_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| profiles_warehouse_id_fkey | FOREIGN KEY | `FOREIGN KEY (warehouse_id) REFERENCES armazens(id)` | NO ACTION | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.alertas_historico | alertas_historico_reconhecido_por_fkey | reconhecido_por | NO ACTION |
| public.alertas_historico | alertas_historico_resolvido_por_fkey | resolvido_por | NO ACTION |
| public.armazens | armazens_responsavel_id_fkey | responsavel_id | SET NULL |
| public.eventos_picking | eventos_picking_operador_id_fkey | operador_id | NO ACTION |
| public.eventos_triagem | eventos_triagem_operador_id_fkey | operador_id | NO ACTION |
| public.inventario_ciclos | inventario_ciclos_responsavel_id_fkey | responsavel_id | NO ACTION |
| public.inventario_config | inventario_config_updated_by_fkey | updated_by | NO ACTION |
| public.inventario_contagens | inventario_contagens_ajustado_por_fkey | ajustado_por | NO ACTION |
| public.inventario_contagens | inventario_contagens_contado_por_fkey | contado_por | NO ACTION |
| public.inventario_contagens | inventario_contagens_recontado_por_fkey | recontado_por | NO ACTION |
| public.ondas_separacao | ondas_separacao_responsavel_id_fkey | responsavel_id | NO ACTION |
| public.rastreamento_historico | rastreamento_historico_operador_id_fkey | operador_id | NO ACTION |
| public.recuperacao_materiais | recuperacao_materiais_operador_responsavel_fkey | operador_responsavel | NO ACTION |
| public.romaneios | romaneios_responsavel_id_fkey | responsavel_id | NO ACTION |
| public.setores_checkpoint | setores_checkpoint_operador_id_fkey | operador_id | NO ACTION |
| public.tarefas | tarefas_operador_id_fkey | operador_id | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_profiles_warehouse_id | btree | warehouse_id | não | sim |  | `CREATE INDEX idx_profiles_warehouse_id ON public.profiles USING btree (warehouse_id)` |
| profiles_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id)` |


## Policies (RLS)

### `Users can update their own profile`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(( SELECT auth.uid() AS uid) = id)` |
| WITH CHECK | `(( SELECT auth.uid() AS uid) = id)` |

### `View own or staff profiles`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `((( SELECT auth.uid() AS uid) = id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| WITH CHECK |  |

### `profiles_tenant_isolation`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | RESTRICTIVE |
| roles | authenticated |
| USING | `((id = auth.uid()) OR is_tenant_member(effective_tenant_id(), id) OR (NOT (EXISTS ( SELECT 1    FROM tenant_members tm   WHERE (tm.user_id = profiles.id)))))` |
| WITH CHECK | `((id = auth.uid()) OR is_tenant_member(effective_tenant_id(), id) OR (NOT (EXISTS ( SELECT 1    FROM tenant_members tm   WHERE (tm.user_id = profiles.id)))))` |

### `profiles_update_self`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(id = auth.uid())` |
| WITH CHECK | `(id = auth.uid())` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_profiles_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
