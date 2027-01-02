# public.colaboradores_espelho

> Espelho de colaboradores e cargos do Departamento Pessoal. A origem e a unica verdade.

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
| 2 | `origem` | `text` | não |  |  |  |
| 3 | `origem_id` | `uuid` | não |  |  |  |
| 4 | `origem_atualizada_em` | `timestamp with time zone` | sim |  |  |  |
| 5 | `empresa_origem_id` | `uuid` | não |  |  |  |
| 6 | `matricula` | `text` | sim |  |  |  |
| 7 | `nome` | `text` | não |  |  |  |
| 8 | `nome_social` | `text` | sim |  |  |  |
| 9 | `cpf` | `text` | sim |  |  |  |
| 10 | `email` | `text` | sim |  |  |  |
| 11 | `telefone` | `text` | sim |  |  |  |
| 12 | `cargo` | `text` | sim |  |  |  |
| 13 | `departamento` | `text` | sim |  |  |  |
| 14 | `data_admissao` | `date` | sim |  |  |  |
| 15 | `data_demissao` | `date` | sim |  |  |  |
| 16 | `tipo_contrato` | `text` | sim |  |  |  |
| 17 | `ativo` | `boolean` | não | `true` |  |  |
| 18 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 19 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 20 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| colaboradores_espelho_origem_check | CHECK | `CHECK (origem = 'dp'::text)` |  |  | sim |
| colaboradores_espelho_origem_unica | UNIQUE | `UNIQUE (origem, origem_id)` |  |  | sim |
| colaboradores_espelho_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| colaboradores_espelho_origem_unica | btree | origem, origem_id | sim | sim |  | `CREATE UNIQUE INDEX colaboradores_espelho_origem_unica ON public.colaboradores_espelho USING btree (origem, origem_id)` |
| colaboradores_espelho_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX colaboradores_espelho_pkey ON public.colaboradores_espelho USING btree (id)` |
| idx_colaboradores_espelho_ativo | btree | ativo | não | sim |  | `CREATE INDEX idx_colaboradores_espelho_ativo ON public.colaboradores_espelho USING btree (ativo)` |
| idx_colaboradores_espelho_nome | btree | nome | não | sim |  | `CREATE INDEX idx_colaboradores_espelho_nome ON public.colaboradores_espelho USING btree (nome)` |


## Policies (RLS)

### `colaboradores_espelho_select_gestao`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| tr_colaboradores_espelho_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
