# Outras quebras de fluxo de negócio

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 86 vieram da varredura de 20/11 e foram reconferidos no HEAD; 7 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 81.

### V1. Backfill deu papel 'owner' a todos os usuários existentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Todo usuário de auth.users na data da migration virou 'owner' do tenant default. Com isso, is_tenant_admin() é verdadeiro para todos eles, e a policy tenant_members_manage_admin (FOR ALL) deixa qualquer um desses usuários, inclusive operadores, inserir, alterar ou remover membros e editar o tenant. Novos cadastros entram como 'member'.
- **O que falta:**
  - O excesso de 'owner' do backfill original continua intacto no código (append-only).
  - A Fase 3 amplifica o impacto: esses 'owner' agora ganham role 'admin' real em user_roles via trigger trg_sync_member_role, com poder via has_role() nas policies que dependem dela — confirmado no arquivo de migration.
- **Evidência no HEAD:**
  - supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:128-134 (INSERT ... 'owner' FROM auth.users) — linhas nunca corrigidas/removidas
  - supabase/migrations/20261122132000_WMS9_fix_tenant_trigger_e_backfill.sql:13-22 só insere membros FALTANTES como 'member' (WHERE NOT EXISTS), não toca nas linhas 'owner' já existentes
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:63-70 propaga quem já é 'owner'/'admin' em tenant_members para public.user_roles como 'admin' real (INSERT ... role 'admin' FROM tenant_members WHERE papel IN ('owner','admin')), e o trigger trg_sync_member_role (linhas 72-94) mantém essa sincronia para sempre

### V2. Cobertura mede só services e lib; components, pages, hooks, features (exceto services) e utils ficam fora

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** coverage.include restringe a medição a src/services/**, src/features/**/services/** e src/lib/**, e ainda exclui src/lib/schemas/**. Os testes de componentes e páginas existentes (ExportButton, RichTextEditor, ProductGrid, Produtos, Auth, CategoriesPage, SerialsPage, useDashboard, registry e logger) não contam para o gate.
- **Evidência no HEAD:**
  - vitest.config.ts:20 `include: ["src/services/**", "src/features/**/services/**", "src/lib/**"]` — inalterado
  - vitest.config.ts:21-26 exclude ainda lista `src/lib/schemas/**`
  - find agora mostra 30 testes em src/components, 16 em src/pages e 3 em src/hooks (ex.: src/components/produtos/**tests**/ProductGrid.test.tsx, src/pages/auth/**tests**/Auth.test.tsx) — todos continuam fora do include de cobertura, então não contam para o gate

### V3. Coluna tenants.ativo é ignorada pelos helpers

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** is_tenant_member, is_tenant_admin e current_tenant_id não consultam tenants.ativo. Um tenant desativado continua dando acesso.
- **O que falta:**
  - Nenhum helper (antigo ou novo: effective_tenant_id/default_tenant_id) filtra por tenants.ativo = true
  - Um tenant desativado continua dando acesso total, incluindo nas novas policies RESTRICTIVE de isolamento (fase 2/3)
- **Evidência no HEAD:**
  - supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:8 (coluna ativo) nunca é lida por is_tenant_member/is_tenant_admin/current_tenant_id (mesma migration, linhas 37-49, 50-63, 64-91) — função não foi redefinida em nenhuma migration posterior (grep 'CREATE OR REPLACE FUNCTION public.(is_tenant_member\|is_tenant_admin\|current_tenant_id)' só aparece na migration original)
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:24-40 cria default_tenant_id()/effective_tenant_id(), novos helpers que também não consultam tenants.ativo

### V4. Contract test do stock-movement valida um schema que a função não usa

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** contract.test.ts testa StockMovementSchema de _shared/schemas.ts, mas o index.ts valida a entrada com GenericPayloadSchema. O teste não cobre o contrato real da função. Nas outras 22 funções com contract test, o schema testado aparece no index.ts.
- **O que falta:**
  - O problema persiste com nomes de schema trocados: o contract test continua testando um schema (StockMovementSchema) diferente do que index.ts valida de fato (StockMovementActionSchema).
- **Evidência no HEAD:**
  - supabase/functions/stock-movement/contract.test.ts:6 const { StockMovementSchema, validateInput } = await import("../_shared/schemas.ts")
  - supabase/functions/stock-movement/index.ts:14 import { StockMovementActionSchema } from "../_shared/schemas.ts" (mudou de GenericPayloadSchema para este nome no commit 37217c6/#368)
  - supabase/functions/stock-movement/index.ts:174 const parsed = await corpoValidado(req, StockMovementActionSchema)

### V5. Contrato OpenAPI diverge do Zod de quase todas as funções listadas

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** As 13 funções do spec existem, mas os campos documentados não batem com os schemas Zod. Uma chamada feita conforme o spec recebe 400. Divergências: nfe-import (xml × xml_content/access_key); picking-confirm (onda_id/item_id/quantidade × pick_list_id/picker_id/items[]); inventory-reserve (order_id/itens × produto_id/quantidade); calculate-shipping (cep_origem/cep_destino/peso × carrier/originZip/destZip/weight); pix-generate (valor/descricao × amount/description); boleto-generate (valor/venciment
- **O que falta:**
  - A lacuna antiga específica "função usa GenericPayloadSchema" não procede mais (agora é StockMovementActionSchema), mas a divergência de fundo com o spec continua idêntica
- **Evidência no HEAD:**
  - public/openapi.json componentes (python dump): AiAssistantInput={prompt}, NfeImportInput={xml}, PickingConfirmInput={onda_id,item_id,quantidade}, PixGenerateInput={valor,descricao}, BoletoGenerateInput={valor,vencimento,pagador}, AdjustInventoryInput={produto_id,quantidade_nova,motivo} (sem posicao_id), ReserveInput={order_id,itens}, ShippingQuoteInput={cep_origem,cep_destino,peso}, StockMovementI
  - supabase/functions/_shared/schemas.ts:359-362 AiAssistantSchema exige `message` (não `prompt`)
  - supabase/functions/_shared/schemas.ts:62-74 NfeImportSchema exige xml_content/access_key (não `xml`)

### V6. Docs de CI desatualizadas: linhas do gate, matriz E2E, versão do Node e alvo do deploy

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** AGENTS.md diz que o gate fica em qa.yml:167-172 e que o check-agents-integrity entra 'quando a PR que liga o guard no CI entrar'. Na verdade o guard já está no qa.yml e o gate fica em 177-188. github-ci.md descreve matriz E2E preview/build, mas o ci.yml só tem build. github-ci.md, AGENTS.md e toolchain.json falam em Node 20, mas ci, cd e qa usam 22 e automation-local usa 24. toolchain.json fixa playwright 1.63.0, mas o package.json pede ^1.65.1. AGENTS.md diz que o CI aponta para Lovable, mas o
- **O que falta:**
  - Piorou de fato: além das defasagens originais (Node, matriz E2E, Lovable), o toolchain.json ganhou um comentário novo e também incorreto sobre a versão de Node de ci/cd/qa, e github-ci.md classifica como 'informativos' dois checks (i18n_hard, e2e) que no HEAD atual bloqueiam o gate em qa.yml:200,203.
- **Evidência no HEAD:**
  - AGENTS.md:131,133 ainda diz 'Barram a PR (qa.yml:167-172)... passam a ser 7... qa.yml:177-183' — o guard já está ativo (qa.yml:30-35) e o gate real está em qa.yml:189-204 com 10 checks (194-203), não 7
  - docs/agentes/github-ci.md:53-57 ainda classifica i18n:hardcoded e E2E smoke como 'informativos' (não bloqueiam) — no HEAD atual ambos (steps.i18n_hard e steps.e2e) estão na lista de checks que falham o gate em qa.yml:200,203
  - docs/agentes/github-ci.md:42 ainda descreve 'matriz preview/build' para e2e-tests; .github/workflows/ci.yml:55 tem matrix.target: [build] só

### V7. Enum status_recebimento criado duas vezes com valores diferentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** 20251220114459 cria status_recebimento ('aguardando','chegou','conferencia','divergencia','ok','finalizado') e 20251220131737 faz CREATE TYPE do mesmo nome com ('aguardando','em_transito','recebido','em_conferencia','conferido','divergencia','cancelado') sem DROP. Aplicadas em ordem, a segunda falha; o código (RecebimentoPage, Kanban, conferência) usa o segundo conjunto. Qual existe em produção é incerto.
- **O que falta:**
  - Duas CREATE TYPE para o mesmo nome continuam no histórico de migrations, sem DROP entre elas
  - Qual delas de fato se aplicou/aplica em produção continua NÃO VERIFICADO (sem acesso ao banco, conforme restrição desta tarefa)
- **Evidência no HEAD:**
  - supabase/migrations/20251220114459_create_recebimentos_table.sql:5 CREATE TYPE public.status_recebimento (1º conjunto) ainda presente, sem DROP
  - supabase/migrations/20251220131737_519dad07-0fa6-4fae-a817-4733b51ee14b.sql:2 CREATE TYPE public.status_recebimento (2º conjunto) ainda presente, nenhuma migration posterior remove a duplicidade
  - supabase/migrations/20260513191848_cf991444-9a15-4486-94cd-3d43a5f8c14d.sql:2 só adiciona 'quarentena' via ALTER TYPE ADD VALUE ao enum (não resolve a duplicidade de criação)

### V8. Frontend insere em produtos_estoque, tabela inexistente em migrations e em types.ts

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A importação em massa do EstoqueToolbar grava em uma tabela que não existe. O cast 'as any' esconde o erro de tipo, e em runtime a resposta seria 'relation does not exist'. O componente não é importado por nenhum outro arquivo de src (grep -rln EstoqueToolbar só encontra ele mesmo).
- **O que falta:**
  - Componente continua código morto, sem nenhuma rota/página que o importe; o insert em tabela inexistente nunca chega a executar em produção.
- **Evidência no HEAD:**
  - src/features/inventory/components/EstoqueToolbar.tsx:34 (supabase.from("produtos_estoque" as any) as any).insert(produtos) — arquivo inalterado (git log 1412962..HEAD vazio)
  - grep produtos_estoque supabase/migrations -> 0 ocorrências
  - grep -rln EstoqueToolbar src (excluindo o próprio arquivo) -> 0 ocorrências: continua sem nenhum importador

### V9. Mapas/geocoding: leaflet e react-leaflet instalados sem nenhum uso; único geocoding é ViaCEP

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** package.json declara leaflet/react-leaflet/@types/leaflet, mas nenhum arquivo em src importa leaflet; não há geocoding (Google/Mapbox/Nominatim). O único lookup de endereço é ViaCEP em integration-correios, sem chamador.
- **O que falta:**
  - Remover leaflet/react-leaflet do package.json ou efetivamente usá-los; nenhum geocoding real (Google/Mapbox/Nominatim)
- **Evidência no HEAD:**
  - package.json:143 'leaflet': '^1.9.4'; :160 'react-leaflet'; :194 '@types/leaflet'
  - grep -rln leaflet src/: sem resultado
  - grep -rni 'geocod\|nominatim\|maps.googleapis\|mapbox' src/: sem resultado

### V10. Migrations 2024 referenciam profiles.role e tabelas criadas só depois (profiles, products, locations): falham num replay limpo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os arquivos 20240115-20240119 rodam antes de 20251216141003, que cria profiles, e de 20260522135907, que cria products e locations. Policies com subquery em profiles e FKs para products, locations e lot_tracking falham com 'relation does not exist'. Além disso, profiles nunca teve coluna role: o papel fica em user_roles, e não há ADD COLUMN role em nenhuma migration. lot_tracking nunca é criada.
- **O que falta:**
  - Replay do zero dessas migrations de 2024 continuaria falhando por tabela/coluna inexistente.
- **Evidência no HEAD:**
  - supabase/migrations/20240115000002_audit_logs.sql:22-24, 20240116_audit_logs.sql:43-46, 20240119_import_logs.sql:27-30 — continuam com EXISTS (SELECT 1 FROM profiles WHERE ... role = ...), inalterados.
  - supabase/migrations/20251216141003_be18c84e-38e4-4274-bec8-f15d12e7fefe.sql:5-11 — profiles continua sem coluna role; o papel fica em user_roles.
  - Migrations novas que tocam profiles (20261122134000_WMS9_fase2_tenant_isolation.sql, 20261122220000_WMS9_restaura_trigger_handle_new_user.sql, 20261126150000_PERF_indices_fk.sql) não adicionam coluna role a profiles nem alteram as migrations de 2024 — e não poderiam, pela regra append-only.

### V11. Migrations duplicadas 20240115_notifications vs 20240115000001_notifications: índice e policy repetidos quebram o replay

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Dois arquivos criam a mesma tabela notifications com colunas diferentes (o segundo tem read_at e CHECKs). Na ordem lexical, 20240115000001_* roda antes de 20240115_*. O segundo arquivo faz CREATE INDEX idx_notifications_created sem IF NOT EXISTS (já criado) e CREATE POLICY "Users can view own notifications" (mesmo nome): ambos dão erro. Além disso, a tabela notifications não existe em produção (types.ts só tem notificacoes), mas é usada pelas edges notifications e stock-movement.
- **O que falta:**
  - Conflito de nome de índice/policy em replay limpo continua; nenhuma migration recente passou a usar IF NOT EXISTS/DROP IF EXISTS para neutralizar.
- **Evidência no HEAD:**
  - supabase/migrations/20240115000001_notifications.sql e supabase/migrations/20240115_notifications.sql — ambos continuam presentes, sem consolidação.
  - git log 1412962..HEAD -- esses dois arquivos → vazio; git log 1412962..HEAD -- supabase/migrations/_notifications_ → vazio.

### V12. Migrations duplicadas de audit_logs (3 CREATE com schemas diferentes) e RENAME para audit_log que já existe

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Três arquivos criam audit_logs, cada um com colunas diferentes: changes/metadata, depois old_values/new_values, depois user_email/entity_label. Como todos usam IF NOT EXISTS, só o primeiro schema vale, e audit_trigger_func (20240116) insere em old_values/new_values, colunas que não existem nesse schema. 20240116:17 cria o índice idx_audit_entity sem IF NOT EXISTS. Depois, 20260513140135:2 faz ALTER TABLE audit_logs RENAME TO audit_log, mas audit_log já foi criada em 20251230000001:4. Num replay
- **O que falta:**
  - Nenhuma mudança: replay do zero ainda quebraria no RENAME ('relation already exists').
- **Evidência no HEAD:**
  - Os três CREATEs de audit_logs continuam intactos: supabase/migrations/20240115000002_audit_logs.sql:2, 20240116_audit_logs.sql:4, 20260512174934_e668fb50-a788-4a81-8f37-6c071e42fb6e.sql:2.
  - supabase/migrations/20260513140135_415e8ffb-e33e-407b-a9ee-996af6aee255.sql:2 — ALTER TABLE ... RENAME TO audit_log continua coexistindo com a criação direta de audit_log em 20251230000001_create_audit_log_table.sql:4, sem nenhuma migration nova que resolva a colisão num replay limpo.

### V13. Particionamento prometido nunca implementado (sem tabela particionada nem criação periódica)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A migration de MVs/BRIN diz que particionamento declarativo será ativado acima de 10M linhas; não há PARTITION BY/PARTITION OF em nenhuma migration nem função de criação de partições. Não há automação de partição a agendar.
- **O que falta:**
  - Continua sem PARTITION BY/PARTITION OF em qualquer migration e sem função/job que crie partições.
- **Evidência no HEAD:**
  - supabase/migrations/20260723162825_46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8.sql:1-5 (comentário inalterado: 'Partitioning declarativo será ativado quando volume passar de 10M linhas por tabela')
  - grep -in 'partition by\|partition of' supabase/migrations/*.sql → vazio (confirmado novamente no HEAD atual)

### V14. PluginContext.query(sql) e invoke sem implementação no host

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O contrato expõe query(sql, params) e invoke, mas não existe fábrica de contexto no host nem RPC genérica de SQL. Nenhum plugin conseguiria ler dados.
- **O que falta:**
  - Nenhuma implementação de invoke/query no host; nenhum plugin consegue de fato ler dados
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:41-52 — PluginContext.query/invoke continuam só como contrato de tipos
  - src/plugins/registry.ts:19-23 — setContextFactory nunca é chamado (confirmado nos itens 351/353), logo não há fábrica de contexto real no host

### V15. SAP update_stock: validação invertida rejeita requisição válida

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A condição usa data?.warehouse sem negação: se o warehouse for informado, lança 'item_code, warehouse e quantity são obrigatórios'; se faltar, segue e envia WarehouseCode undefined ao SAP.
- **O que falta:**
  - Trocar para !data?.warehouse (correção de 1 caractere, nunca aplicada)
- **Evidência no HEAD:**
  - supabase/functions/integration-sap/index.ts:68 if (!data?.item_code \|\| data?.warehouse \|\| data?.quantity === undefined) { — ainda sem o '!' antes de data?.warehouse, byte-idêntico ao achado original
  - git log --oneline -S "warehouse e quantity são obrigatórios" -- supabase/functions/integration-sap/index.ts: só retorna o commit original (52b02f6), nunca tocado depois

### V16. SECURITY DEFINER sem SET search_path: audit_trigger_func e release_expired_reservations

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Funções SECURITY DEFINER sem search_path, sem guarda de autorização na primeira linha e sem REVOKE EXECUTE de anon. Nenhum ALTER FUNCTION posterior as corrige. release_expired_reservations também faz UPDATE em stock_balances, tabela nunca criada em migration.
- **O que falta:**
  - Nenhum ALTER FUNCTION ... SET search_path foi adicionado para essas duas funções nos 224 commits.
  - stock_balances continua inexistente em qualquer CREATE TABLE do repo.
- **Evidência no HEAD:**
  - supabase/migrations/20240116_audit_logs.sql:23-38 audit_trigger_func() ... SECURITY DEFINER sem SET search_path — inalterado
  - supabase/migrations/20240118_stock_reservations.sql:25-52 release_expired_reservations() ... SECURITY DEFINER; UPDATE stock_balances — inalterado
  - grep CREATE TABLE.*stock_balances supabase/migrations -> 0 ocorrências: tabela ainda não existe em nenhuma migration

### V17. SW guarda respostas do Supabase (dados autenticados) por 24h

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O runtimeCaching NetworkFirst cobre qualquer *.supabase.co, incluindo REST e auth GET. As respostas ficam no Cache Storage por 24h e não são limpas no logout, o que expõe dados em aparelho compartilhado de armazém.
- **O que falta:**
  - cache 'supabase-cache' continua sem limpeza no logout
- **Evidência no HEAD:**
  - vite.config.ts:111-121 runtimeCaching NetworkFirst para urlPattern /^https:\/\/._\.supabase\.co\/._/i, cacheName 'supabase-cache', maxAgeSeconds 60*60*24
  - grep -rn 'caches.delete\|caches.keys' src: só aparece em src/lib/serviceWorker.ts (arquivo morto, não registrado), nenhuma chamada em fluxo de logout (useAuditLog.ts, useAppLayoutState.ts, auditService.ts não limpam Cache Storage)

### V18. Scripts do package.json chamam CLIs que não estão instalados nem configurados

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os scripts release (semantic-release), deploy:preview (netlify), analyze (npx vite-bundle-visualizer), storybook e build-storybook chamam ferramentas ausentes do package.json e do package-lock. Também não existe .releaserc, release.config.* nem netlify.toml. scripts/test-db-connection.ts manda rodar com `npx tsx`, e tsx também não está no lock. Os arquivos de script referenciados por caminho (scripts/*.mjs\|py\|sh) existem todos.
- **O que falta:**
  - analyze:stats usa rollup-plugin-visualizer, que está instalado (package.json:214) — não é um caso quebrado, confirmado de novo.
- **Evidência no HEAD:**
  - package.json:43 "release": "semantic-release" — 'semantic-release' ausente de package-lock.json (grep sem resultado em node_modules/)
  - package.json:42 "deploy:preview": "netlify deploy" — sem netlify-cli no lock e sem netlify.toml no repo
  - package.json:28 "analyze": "npx vite-bundle-visualizer" — pacote ausente do lock

### V19. Smoke de staging no cd.yml nunca falha

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O 'Smoke test staging' tem continue-on-error e, quando o domínio não responde 200, só imprime WARN. Só o smoke de produção (acionado manualmente) falha de verdade.
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:74-79 'Smoke test staging': continue-on-error: true; else echo "WARN: dominio nao respondeu 200" (não há exit 1)
  - .github/workflows/cd.yml:113-117 'Smoke test production' sem continue-on-error, com exit 1 quando o http_code != 200

### V20. Storybook: scripts apontam para CLI inexistente, sem .storybook e sem stories

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os scripts storybook e build-storybook chamam o binário `storybook`, mas o pacote `storybook` não está em package.json nem no package-lock. Não existe .storybook/ nem arquivo _.stories._. As devDeps são incompatíveis: @storybook/react ^10.6.0 (lock 10.6.7) e @storybook/addon-essentials ^8.6.14. No lock, os peers pedem storybook ^10.6.7 e ^8.6.14 ao mesmo tempo, o que não tem solução.
- **O que falta:**
  - Que esse conflito de peer seja a causa raiz de qualquer erro de instalação continua NÃO VERIFICADO (não executei npm ci, por restrição da tarefa).
- **Evidência no HEAD:**
  - package.json:26-27 `"storybook": "storybook dev -p 6006"` e `"build-storybook": "storybook build"` — inalterado
  - .storybook/ não existe no checkout (`ls .storybook` → 'No such file or directory'); nenhum `*.stories.*` encontrado
  - package.json:186-187 `@storybook/addon-essentials: ^8.6.14` e `@storybook/react: ^10.6.0` — versões de major incompatíveis continuam coexistindo

### V21. Triagem aprovada não move lote para estoque nem cria tarefa de armazenagem

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os únicos triggers em eventos_triagem são de XP; handle_triagem_completion foi removido. Nada muda status do lote nem gera tarefa tipo 'armazenagem' após aprovação, quebrando o elo triagem → armazenagem.
- **O que falta:**
  - Nenhum trigger ou código de frontend altera status do lote nem cria tarefa tipo 'armazenagem' após triagem aprovada
  - Triggers criados fora de migration, direto em produção: continua NÃO VERIFICADO (sem acesso ao banco nesta tarefa)
- **Evidência no HEAD:**
  - supabase/migrations/20260712221606_7a435ddf-56fc-4028-9278-b25ae89c61b7.sql DROP TRIGGER tr_triagem_completion_xp + DROP FUNCTION handle_triagem_completion (remove duplicado quebrado, mas não adiciona lógica de armazenagem)
  - supabase/migrations/20251220111527_981c4c2f-f461-411f-8dac-32098966b562.sql:2-48 único trigger ativo em eventos_triagem (trigger_xp_on_triagem_complete/trigger_xp_triagem_completa) continua só concedendo XP via adicionar_xp
  - grep -n 'from("lotes")\|from("tarefas")\|armazenagem' em FormularioTriagem.tsx e useTriagens.ts → nenhuma ocorrência

### V22. Triagem é criada sem lote_id

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** handleIniciarTriagem cria eventos_triagem só com operador_id; a triagem fica sem lote/produto e o formulário cai no default de 100 unidades.
- **O que falta:**
  - handleIniciarTriagem continua sem vincular lote/produto na criação do evento de triagem
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:181-183 createTriagem.mutateAsync({ operador_id: user?.id }) continua sem lote_id/produto_id
  - src/features/quality/pages/FormularioTriagem.tsx:86-87 quantidadeTotal continua caindo no default \|\| 100 quando não há lotes.quantidade_inicial nem quantidade_total

### V23. URL de webhook Bitrix24 com token embutida em código-fonte

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** src/config/bitrix24-client.ts fixa a URL REST do Bitrix24 com o token no caminho como fallback. O arquivo não é importado, então não deveria entrar no bundle, mas o token está no repositório e no histórico git. Precisa ser rotacionado.
- **O que falta:**
  - Token segue no código-fonte e no histórico git; precisa ser rotacionado no Bitrix24 (decisão do dono)
  - Mover URL para variável de servidor ou apagar o cliente morto (bitrix24-client.ts + reexport em config/index.ts:47)
  - Ausência no bundle de produção: NÃO VERIFICADO (sem build)
  - Validade atual do token: NÃO VERIFICADO
- **Evidência no HEAD:**
  - src/config/bitrix24-client.ts:11 `const BITRIX_WEBHOOK_URL = "https://promobrindes.bitrix24.com.br/rest/1/<token>"` continua fixa (nem lê env)
  - src/config/index.ts:47 reexporta bitrix24 de ./bitrix24-client; src/lib/init.ts:2 importa @/config; grep '@/lib/init' em src => nenhum importador
  - git log 1412962..HEAD -- src/config/bitrix24-client.ts src/config/index.ts src/lib/init.ts => nenhum commit

### V24. auth-change-password, auth-logout, auth-refresh-token, auth-reset-password, auth-verify-email duplicam o SDK do cliente e não têm uso

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** As telas usam o SDK direto (ResetPassword: supabase.auth.updateUser; ForgotPassword: resetPasswordForEmail). As edges equivalentes não têm chamador. auth-change-password e auth-logout chamam updateUser/signOut num client criado só com header global, sem sessão persistida, o que tende a falhar ('session missing').
- **O que falta:**
  - As 5 funções seguem no repo sem nenhum chamador e repetindo o que o SDK já faz no cliente
  - auth-logout foi tirada de produção só segundo o decisao-edges.json; isso não foi conferido e o fonte continua em supabase/functions/auth-logout/
  - auth-change-password segue chamando updateUser sem sessão persistida (tende a dar AuthSessionMissingError); não verificado em execução
  - Sobre o 'mudou': o status antigo 'implementado' parece ter significado 'achado confirmado'. No código o defeito está igual
- **Evidência no HEAD:**
  - src/pages/auth/ResetPassword.tsx:24 - a tela troca a senha direto com supabase.auth.updateUser
  - src/pages/auth/ForgotPassword.tsx:23 - a tela chama direto supabase.auth.resetPasswordForEmail
  - supabase/functions/auth-change-password/index.ts:20-26 - client montado só com o header global, depois updateUser (o mesmo padrão de antes)

### V25. auth-login e auth-register herdam security global e exigem bearer no spec

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Esses endpoints não definem security: [] por operação, então herdam bearerAuth/apiKey globais. O spec fica incoerente para quem ainda não tem token.
- **O que falta:**
  - Spec continua incoerente para quem ainda não tem token
- **Evidência no HEAD:**
  - public/openapi.json: security global = [{'bearerAuth': []}, {'apiKey': []}]
  - python dump de public/openapi.json: /auth-login (post) e /auth-register (post) não têm chave 'security' própria → herdam a global (INHERIT_GLOBAL)

### V26. auth-register sem chamador cria usuário já confirmado sem checar quem chama

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** A UI cadastra via supabase.auth.signUp (AuthContext). auth-register fica órfã, mas publicada: usa service_role com auth.admin.createUser(email_confirm:true) e não valida Authorization/papel, só rate limit. Qualquer portador da anon key pode criar contas confirmadas, pulando a verificação de e-mail.
- **O que falta:**
  - Defeito continua: qualquer portador da anon key cria conta confirmada pulando verificação de e-mail
  - Remover a função ou exigir JWT admin (has_role) antes do createUser
  - Publicação em produção NÃO VERIFICADA
- **Evidência no HEAD:**
  - src/contexts/AuthContext.tsx:105-106: cadastro da UI via supabase.auth.signUp
  - supabase/functions/auth-register/index.ts:9-10: só rateLimit, sem exigirSessao/getUser/has_role
  - supabase/functions/auth-register/index.ts:31-40: service_role + auth.admin.createUser com email_confirm: true

### V27. carrier-track tem dois contract tests duplicados com versões diferentes de std

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Existem contract.test.ts e contract_test.ts para o mesmo CarrierTrackSchema, importando std@0.203.0 e std@0.224.0. Os testes Deno usam ao todo 4 versões diferentes de deno.land/std (0.168, 0.203, 0.208, 0.224), e nenhuma está fixada num import map.
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/contract.test.ts:1 std@0.203.0
  - supabase/functions/carrier-track/contract_test.ts:1 std@0.224.0 (os dois arquivos ainda coexistem)
  - grep -rho 'deno.land/std@[0-9.]*' supabase/functions --include='_test_.ts' \| sort \| uniq -c = 4x 0.168.0, 32x 0.203.0, 1x 0.208.0, 10x 0.224.0 (era 32/6/4/1; total subiu de 43 para 47, 0.224.0 cresceu de 6→10, mas seguem 4 versões distintas sem import map)

### V28. cd.yml e qa.yml tratam size-limit de forma oposta

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** No cd.yml, `npx size-limit` é passo obrigatório do build: se falhar, deploy_staging e deploy_production não rodam. No qa.yml da PR, o mesmo check é continue-on-error e fica fora do gate final. Uma PR pode estourar o orçamento do bundle, ser mergeada e só travar o deploy depois do merge. O cd.yml também depende de npm ci, então hoje nunca chega ao deploy.
- **O que falta:**
  - Continua NÃO VERIFICADO se o cd.yml de fato nunca chega ao deploy por causa do npm ci quebrado — não executei npm ci (vedado pela tarefa); AGENTS.md ainda afirma 'npm ci está quebrado' no HEAD atual.
- **Evidência no HEAD:**
  - .github/workflows/cd.yml:37 run: npx size-limit (sem continue-on-error)
  - .github/workflows/cd.yml:46 deploy_staging: needs: build
  - .github/workflows/qa.yml:72-75 step 'Bundle budget (size-limit)' id: size, run: npx size-limit, continue-on-error: true

### V29. devDependencies de teste e visual-regression sem nenhum uso: cypress, @percy/cypress, chromatic, msw

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** cypress, @percy/cypress, chromatic e msw estão em devDependencies, mas não há cypress.config, pasta cypress/, public/mockServiceWorker.js, nenhum import em src/ ou tests/, nem script ou workflow que os use. Aumentam a árvore que o npm ci precisa resolver sem retorno.
- **Evidência no HEAD:**
  - package.json:182,202,203,210 — @percy/cypress, chromatic, cypress, msw em devDependencies
  - sem cypress.config.*, sem diretório cypress/, sem public/mockServiceWorker.js no HEAD atual
  - grep -rlE "from ['\"](cypress|msw|chromatic|@percy)" src/ tests/ — 0 resultados

### V30. health-check/index.test.ts usa fallback para outro projeto Supabase com anon JWT fixa no código

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Sem as variáveis de ambiente definidas, o teste chama https://oztttjpqtbubfyhiypld.supabase.co com uma anon key JWT fixa no código. Esse não é o projeto oficial (ookjbflsnoefnsixrspc, supabase/config.toml:1). O teste também chama outras funções (calculate-kpis, nfe-import, gerar-desafios-diarios, previsao-demanda) no projeto remoto.
- **O que falta:**
  - De quem é o projeto oztttjpqtbubfyhiypld continua NÃO VERIFICADO (não investigado aqui, fora de escopo estático).
- **Evidência no HEAD:**
  - supabase/functions/health-check/index.test.ts:3-6 fallback 'https://oztttjpqtbubfyhiypld.supabase.co' (projeto ≠ oficial ookjbflsnoefnsixrspc)
  - supabase/functions/health-check/index.test.ts:7-10 fallback de SUPABASE_ANON_KEY com JWT literal
  - supabase/functions/health-check/index.test.ts:12 baseUrl = `${SUPABASE_URL}/functions/v1`

### V31. inventory_counts recriada em 20240117 com schema diferente e índice duplicado

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** 20240117 redefine inventory_counts e inventory_count_items: colunas started_at, completed_by e adjustments_applied, expected_quantity no lugar de system_quantity, e variance sem GENERATED. Como o CREATE usa IF NOT EXISTS, nada disso é aplicado, e o arquivo cria idx_count_items_count sem IF NOT EXISTS, que já existe.
- **O que falta:**
  - Mesma duplicidade de antes: 2º arquivo não aplica nada por IF NOT EXISTS e quebraria num replay do zero por índice duplicado sem IF NOT EXISTS.
  - Como migrations são append-only (AGENTS.md), não há correção possível sem nova migration que faça DROP/ALTER — nenhuma foi criada nos 224 commits.
- **Evidência no HEAD:**
  - supabase/migrations/20240115000003_inventory_counts.sql:2-31 (CREATE TABLE IF NOT EXISTS, variance GENERATED) e :33 CREATE INDEX IF NOT EXISTS idx_count_items_count — inalterado
  - supabase/migrations/20240117_inventory_count.sql:4-32 (schema divergente: started_at, completed_by, adjustments_applied, expected_quantity) e :34 CREATE INDEX idx_count_items_count sem IF NOT EXISTS — inalterado
  - git log --oneline 1412962..HEAD -- esses 2 arquivos: sem nenhum commit

### V32. notifica-falha-main não observa o CD: nome do workflow não confere

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O workflow_run escuta 'CD — Staging & Production', mas o cd.yml se chama 'CD - Deploy Vercel'. Falha de build ou deploy na main nunca vira issue. db-manifesto, automation-local e branch-hygiene também não estão na lista.
- **Evidência no HEAD:**
  - .github/workflows/notifica-falha-main.yml:14-18 `workflows: ["CI Pipeline", "CD — Staging & Production", "Contexto para agentes de IA", "Inventario do estado real (semanal)"]` — inalterado
  - .github/workflows/cd.yml:1 `name: CD - Deploy Vercel` — continua com nome diferente (hífen simples, não travessão, e texto diferente) do listado
  - .github/workflows/db-manifesto.yml existe (name: 'Manifesto do banco (catalogo, manifesto e grants)') e não está na lista de workflows observados

### V33. offline.html incluído no SW, mas nunca usado como fallback

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** offline.html está em includeAssets, mas navigateFallback aponta para /index.html. A página offline nunca é servida.
- **O que falta:**
  - offline.html continua empacotado mas nunca servido como fallback (navigateFallback aponta pra /index.html)
- **Evidência no HEAD:**
  - vite.config.ts:79 includeAssets: ["favicon.ico", "robots.txt", "offline.html"]
  - vite.config.ts:96 navigateFallback: "/index.html"
  - grep -rn 'offline.html' repo (fora node_modules): só a entrada em includeAssets

### V34. pendingOps começa em 0 ignorando a fila salva

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O estado inicial não lê wms-pending-ops do localStorage. Após recarregar a página, o contador mostra 0 mesmo com operações pendentes.
- **Evidência no HEAD:**
  - src/hooks/useOfflineCache.ts:7 — `const [pendingOps, setPendingOps] = useState(0);` continua sem ler `wms-pending-ops` do localStorage na inicialização

### V35. routes-smoke cobre 29 de 87 rotas e deixa as rotas operacionais do WMS de fora

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O único E2E que roda em PR (qa.yml) lista 29 rotas: públicas, layout, analytics e admin. /estoque, /recebimento, /triagem, /picking, /expedicao, /romaneios e /inventory ficam de fora. O wms-flow.spec.ts, que cobre parte dessas rotas, só roda no ci.yml, que está morto.
- **O que falta:**
  - Total real de rotas no HEAD é 93, não 87 (o achado antigo usava um inventário mais velho) — a proporção cobertura/total mudou de 29/87 para 29/93, mas a lacuna (rotas WMS de fora) é a mesma.
- **Evidência no HEAD:**
  - tests/e2e/routes-smoke.spec.ts:12-41 const ROUTES com 29 entradas (públicas, layout, analytics, admin)
  - /tmp/.../scratchpad/base_fatos_head.md linhas 4-96 — inventário de rotas do HEAD atual lista 93 rotas (não 87 como no achado original)
  - /estoque, /recebimento, /triagem, /picking, /expedicao, /romaneios e /inventory continuam ausentes do array ROUTES de routes-smoke.spec.ts

### V36. syncPendingOps descarta operações que falham (perda de dado)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O supabase-js não lança exceção em erro e devolve { error }. O código só reenfileira no catch e ignora o error retornado, então um insert ou update rejeitado (RLS, validação) some da fila sem aviso.
- **O que falta:**
  - Impacto real continua nulo hoje porque a fila nunca recebe operações (idx 368: queueOfflineOp nunca é chamado)
- **Evidência no HEAD:**
  - src/hooks/useOfflineCache.ts:62-71 — `await supabase.from(op.table).insert/update(...)` sem checar o `{ error }` retornado
  - src/hooks/useOfflineCache.ts:72-74 — só reenfileira (`remaining.push(op)`) dentro do `catch`, então um erro retornado (não lançado) é silenciosamente tratado como sucesso e a operação é descartada da fila

### V37. trocas_devolucoes: dois arquivos criam os mesmos ENUMs e a mesma tabela sem IF NOT EXISTS

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** 20251220120926 cria os tipos tipo_registro_td, status_registro_td e motivo_td e a tabela. 20251220131534 repete CREATE TYPE e CREATE TABLE sem IF NOT EXISTS, o que dá erro 'already exists' no replay. As policies também ficam duplicadas, com nomes diferentes: 3 em cada arquivo.
- **O que falta:**
  - A duplicidade de CREATE TYPE/CREATE TABLE sem IF NOT EXISTS continua idêntica; nenhum commit nos 224 desde 1412962 tocou esses dois arquivos.
- **Evidência no HEAD:**
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql e 20251220131534_db6fc727-11ce-4564-950a-f265c5c097e0.sql — git log 1412962..HEAD vazio para ambos, conteúdo inalterado (CREATE TYPE/CREATE TABLE duplicados, o 2º sem IF NOT EXISTS)
  - src/integrations/supabase/types.ts:5193 trocas_devolucoes agora confirmado em produção (reduz a incerteza antiga sobre a tabela nunca ter sido aplicada), mas isso não corrige a duplicidade nos arquivos

### V38. Ajuste aprovado não altera saldo por posição nem gera rastreio

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O trigger aplicar_ajuste_estoque só atualiza lotes.quantidade_atual (e só se lote_id não for nulo) e grava audit_log. Não toca estoque_posicao, apesar de o ajuste ter posicao_id, nem registra 'ajuste_estoque' em rastreamento_historico.
- **O que falta:**
  - Trigger aplicar_ajuste_estoque continua só atualizando lotes.quantidade_atual quando lote_id não é nulo
  - Nenhum INSERT em rastreamento_historico para o evento 'ajuste_estoque'
  - posicao_id do ajuste aprovado continua sem efeito no saldo por posição
- **Evidência no HEAD:**
  - supabase/migrations/20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:1-33 — definição mais recente de aplicar_ajuste_estoque (corrigiu só o nome da tabela de auditoria, audit_logs->audit_log); o UPDATE continua restrito a public.lotes (linhas 10-15), nunca toca estoque_posicao
  - Migrations posteriores que tocam a função (20260519174225, 20260619145956, 20260712221346, 20260713105700) são todas REVOKE/GRANT de privilégio ou search_path; nenhuma reescreve a lógica para gravar em estoque_posicao ou rastreamento_historico
  - supabase/migrations/20260512184350:5-6 — coluna posicao_id continua existindo na tabela ajustes_estoque e não é usada pelo trigger

### V39. Aprovações de movimentação: sem origem de solicitações e aprovação não executa nada

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Nenhum código de src/ ou de edge insere em aprovacoes_movimentacao; os dados vêm só de scripts/seed-aprovacoes.cjs. handleDecisao só atualiza status, e nenhum trigger aplica a movimentação aprovada.
- **O que falta:**
  - Nenhum código em src/ ou supabase/functions insere em aprovacoes_movimentacao (fonte real de solicitação continua não identificada no repo)
  - Decisão de aprovar/rejeitar não aplica a movimentação em nenhuma tabela de estoque
- **Evidência no HEAD:**
  - src/pages/AprovacaoMovimentacoes.tsx:57-76 — handleDecisao continua só fazendo supabase.from('aprovacoes_movimentacao').update({status, aprovador_id, data_decisao, observacao_aprovador}); nenhuma aplicação da movimentação
  - grep 'aprovacoes_movimentacao' em src/ e supabase/functions: únicas ocorrências em src/pages/AprovacaoMovimentacoes.tsx (select e update de status); nenhum INSERT em código do repo
  - scripts/seed-aprovacoes.cjs ainda é a única fonte de dados conhecida no repo (script de seed, não fluxo de produção)

### V40. Bucket triagem-fotos tornado privado, mas o código salva getPublicUrl (fotos quebram)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Migration de 2026-04-04 mudou triagem-fotos para public=false; useTriagemFotos e AssinaturaConferenciaDialog continuam gerando URL pública, que retorna erro para bucket privado. Nenhum createSignedUrl em src.
- **O que falta:**
  - AssinaturaConferenciaDialog.tsx:56 continua usando getPublicUrl para o bucket privado triagem-fotos; só useTriagemFotos foi corrigido
- **Evidência no HEAD:**
  - supabase/migrations/20260404160737_...sql:2 UPDATE storage.buckets SET public = false WHERE id = 'triagem-fotos'
  - src/hooks/useTriagemFotos.ts:63-66 comentário 'Bucket é privado: gera URL assinada em vez de pública (F035)' + createSignedUrl(data.path, 60*60*24*7) — CORRIGIDO
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx:56 const { data: urlData } = supabase.storage.from("triagem-fotos").getPublicUrl(fileName) — AINDA quebrado (bucket privado, URL pública não funciona)

### V41. Cadeia de custódia só recebe eventos de move_stock: etapas sem registro

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** As únicas inserções em rastreamento_historico estão em move_stock, chamada só por registrarEntrada (recebimento_nf), e no insert inválido do putaway. Conferência, triagem_inicio/fim, reserva, separação, conferência de expedição, carregamento, entrega e devolução nunca são registradas, então a tela mostra buracos.
- **O que falta:**
  - Triagem_inicio/fim, reserva, conferência de expedição, carregamento, entrega e devolução continuam sem INSERT identificável em rastreamento_historico
  - O texto do achado subestima o número de pontos de INSERT pré-existentes (há mais de 2), mas isso não altera o veredito de 'parcial'
- **Evidência no HEAD:**
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:150-158 — concluir_tarefa_picking agora faz INSERT INTO public.rastreamento_historico (tipo_evento='separacao', ...) além do INSERT em eventos_picking; essa RPC é chamada pela tela de picking (rpcs=['concluir_tarefa_picking'] aparece em quase toda rota no índice regerado)
  - Continuam existindo só 3 pontos de INSERT em rastreamento_historico no total: move_stock (20260619152035:202, usado só por registrarEntrada), e o novo em concluir_tarefa_picking (20261123100000:152)
  - Triagem_inicio/fim, reserva, conferência de expedição, carregamento, entrega e devolução continuam sem INSERT identificável em rastreamento_historico (grep confirma só os 2 pontos citados)

### V42. Capacitor: sem scripts, sem android/ios e sem uso de plugins nativos

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O package.json tem @capacitor/* como dependências, mas nenhum script cap:_. As pastas android/ e ios/ não existem, e src não importa @capacitor/_. É só PoC, sem build nativo reproduzível.
- **O que falta:**
  - continua só PoC: sem scripts cap:*, sem pastas android/ e ios/, sem import de plugin nativo em src
- **Evidência no HEAD:**
  - package.json:71-73,180 só as deps @capacitor/android, @capacitor/core, @capacitor/ios, @capacitor/cli
  - grep -n 'cap:\|"cap' package.json: nenhum script
  - ls android ios: 'No such file or directory' para ambos

### V43. Claim JWT tenant_id lido por current_tenant_id() nunca é emitido

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A função prefere o claim 'tenant_id' do JWT, mas o repo não configura nenhum custom access token hook que o injete. Na prática, ela sempre cai no fallback 'primeiro tenant do usuário', e não há como trocar de tenant.
- **O que falta:**
  - Configuração de hook direto no painel do Supabase (fora do repo) continua NÃO VERIFICADO estaticamente.
  - Piora de impacto (não de status): como a Fase 2 (idx 333/334) agora faz 72 tabelas dependerem de effective_tenant_id() -> current_tenant_id(), essa lacuna deixou de ser teórica — hoje, sem o claim, todo usuário multi-tenant fica permanentemente travado no seu primeiro tenant por ordem de created_at, sem forma de alternar.
- **Evidência no HEAD:**
  - supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:64-90 current_tenant_id() inalterada no HEAD: lê request.jwt.claims->>'tenant_id' e cai no fallback 'primeiro tenant_members por created_at ASC'
  - grep 'custom_access_token\|auth.hook\|\[auth\.' em supabase/config.toml e supabase/migrations: nenhum resultado
  - src/hooks/useCurrentTenant.ts:14-16 documenta que o frontend usa 'o mesmo critério de current_tenant_id()' (primeiro item da lista) — nenhuma UI de troca de tenant

### V44. Contract tests das edge functions testam só o Zod de _shared, não o handler

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Os *contract.test.ts fazem import dinâmico de ../_shared/schemas.ts e chamam validateInput direto. Eles não importam nem executam o index.ts, então resposta, auth, CORS e acesso ao banco das funções ficam sem teste. Das 248 funções com index.ts, só 26 têm algum arquivo de teste.
- **O que falta:**
  - Exceções continuam: health-check/index.test.ts testa via HTTP real; db-alert-monitor/contract_test.ts e carrier-track/contract_test.ts importam ./index.ts (disparando Deno.serve).
- **Evidência no HEAD:**
  - find supabase/functions -mindepth 1 -maxdepth 1 -type d ! -name _shared ! -name tests -exec test -e {}/index.ts \; -print \| wc -l = 247 (era 248)
  - 27 diretórios com arquivo de teste (confirmado; já corrigido nas lacunas_antigas como 27, não 26)
  - supabase/functions/adjust-inventory/contract.test.ts e stock-movement/contract.test.ts seguem no padrão de importar só ../_shared/schemas.ts

### V45. Cron reorder-check-daily calcula reposição sobre a tabela legada `products`, com estoque congelado desde 21/11

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** O job das 06:30 chama reorder-check. A função lê `products` (EN) e compara `current_stock <= reorder_point`. O catálogo real, porém, é `produtos` + `estoque_posicao`: é o que o stock-alert e o produtos-sync usam (o produtos-sync replica 20.785 SKUs para `produtos`). `products.current_stock` foi preenchido uma única vez no backfill do EST01 (21 produtos) e nenhum código do repo volta a gravar essa coluna. Resultado: as sugestões de compra saem de um estoque parado, para um catálogo que não é o do
- **O que falta:**
  - Citação 'docs/pendencias/EST01-stock-alert-backbone.md:51' está incorreta: o arquivo tem só 30 linhas (wc -l). O trecho sobre o backfill único (current_stock=stock_quantity nos 21 produtos) está na linha 16, não na 51. Conteúdo da afirmação é verdadeiro, mas a citação de linha precisa ser corrigida para EST01-stock-alert-backbone.md:16.
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:28-34 (from('products') e filtro current_stock <= reorder_point)
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16 (current_stock e reorder_point DEFAULT 0)
  - docs/pendencias/EST01-stock-alert-backbone.md:51 (backfill único: current_stock=stock_quantity nos 21 produtos)

### V46. Documentação contradiz o banco sobre pg_cron/pg_net disponíveis

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** OBSERVABILIDADE.md e PLANO_MELHORIAS afirmam que pg_cron/pg_net não estão habilitados e que por isso o agendamento seria externo; EVIDENCIAS.md mediu pg_cron 1.6.4 instalado com 1 job ativo. A própria docs/agentes/edge-functions.md marca a contradição como NÃO VERIFICADO. Efeito: a justificativa para não agendar via pg_cron pode ser falsa, e nenhum agendamento externo foi de fato configurado.
- **O que falta:**
  - Nenhum dos 3 arquivos de doc foi atualizado para refletir os 6 jobs pg_cron agora versionados em supabase/migrations/.
  - docs/agentes/edge-functions.md:115 ainda recomenda 'confirme no banco antes de criar função que presuma cron', mas o próprio repo já prova que pg_cron está ativo.
- **Evidência no HEAD:**
  - docs/OBSERVABILIDADE.md:181 ('pg_cron`/`pg_net` não estão habilitados neste projeto — por isso o agendamento é externo') — inalterado
  - docs/agentes/edge-functions.md:115 (ainda cita a contradição como NÃO VERIFICADO, mesmas linhas de OBSERVABILIDADE.md)
  - docs/PLANO_MELHORIAS_2026.md:41 ('pg_cron`/`pg_net` indisponíveis no projeto') — inalterado

### V47. ESTADO_ATUAL.md descreve os diretórios órfãos como 'páginas de negócio completas' — são stubs de 15 linhas

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O documento que todo agente deve ler antes de qualquer tarefa afirma que products/, reports/, suppliers/, lots/, locations/, receiving/, alerts/, cycle-count/ são páginas completas sem rota. Verificado: 15 dos 17 arquivos desses diretórios imprimem só 'Conteúdo da página X' (ProductsPage tem 55 linhas, o resto é scaffold). Também diz que features/dashboard/pages/DashboardPage.tsx e OperationalMonitorPage.tsx não estão roteadas — ambas estão (App.tsx:17 e via wrapper DashboardOperacional em /moni
- **O que falta:**
  - Seção §8 (ESTADO_ATUAL.md linhas 181-192) ficou obsoleta e contradiz a própria linha 30/37 do mesmo documento; precisa remover ou atualizar esse parágrafo
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:30 — tabela-resumo agora diz "Páginas órfãs (24/108) \| 34/34 removidas com prova de varredura completa \| ✅ RESOLVIDO \| `FRONT-01-paginas-orfas.md`" (atualizado pelos commits 4f1a984 #145 e 3bcbfb8 #409)
  - ESTADO_ATUAL.md:37 — "Páginas em src/pages + subpastas: 76 arquivos (após FRONT-01, 0 órfãs)" — confirma a remoção
  - docs/pendencias/FRONT-01-paginas-orfas.md existe com a prova da remoção

### V48. Endereçamento automático grava saldo sem lote e sem movimentação

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** confirmarArmazenamento insere em estoque_posicao sem lote_id e sem passar por move_stock: não há rastreamento_historico nem ajuste em lotes. Com lote nulo, a unicidade não impede saldo duplicado. Coexiste com /armazenamento e /putaway, três fluxos de putaway diferentes.
- **O que falta:**
  - Saldo continua gravado sem lote_id e sem passar por move_stock/rastreamento_historico
  - Erro do update em posicoes_estoque continua ignorado
- **Evidência no HEAD:**
  - src/pages/EndereçamentoAutomatico.tsx:181-198 confirmarArmazenamento: insert em estoque_posicao (linhas 182-186) sem lote_id, sem chamar move_stock; update de posicoes_estoque (linhas 192-195) sem verificar o erro
  - grep 'move_stock' em src/**: só em src/services/movimentacaoService.ts e types gerados — EndereçamentoAutomatico.tsx não usa

### V49. Frontend usa login_logs e user_devices (e as migrations alteram ip_whitelist), mas nenhuma migration cria essas tabelas

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** As três tabelas existem em produção (types.ts), mas não há CREATE TABLE no repo, só DROP/CREATE POLICY e índices. O schema não é reproduzível a partir das migrations, e a RLS dessas tabelas não pode ser auditada pelo rls-audit estático.
- **O que falta:**
  - O schema dessas 3 tabelas continua irreproduzível a partir das migrations do repo; apenas policies/índices as referenciam, nunca um CREATE TABLE.
- **Evidência no HEAD:**
  - grep 'CREATE TABLE.*login_logs\\|CREATE TABLE.*user_devices\\|CREATE TABLE.*ip_whitelist' supabase/migrations -> 0 ocorrências, inclusive nas migrations novas (20261122134000_WMS9_fase2_tenant_isolation.sql:16-18 só cita os nomes em comentário)
  - src/integrations/supabase/types.ts:2318 login_logs e :5285 user_devices continuam presentes (tabelas de produção confirmadas)
  - src/components/security/SecurityAlerts.tsx, DeviceManagement.tsx etc. continuam consultando essas tabelas (sem alteração relevante)

### V50. Importação de NF-e aborta no meio quando item não tem produto cadastrado

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** ImportarNFDialog grava nfe_documents e depois, por item, chama createRecebimento com produto_id: prodData?.id \|\| null; o hook lança 'ID do produto é obrigatório' quando produto_id é falsy. O laço para no primeiro SKU não cadastrado, deixando nfe_documents/nfe_items parciais sem rollback. xml_content é gravado vazio.
- **O que falta:**
  - Loop ainda para no primeiro item sem produto cadastrado, deixando nfe_documents/nfe_items parciais sem rollback
  - xml_content continua gravado vazio em vez do XML real
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:81-97 insert em nfe_documents idêntico, xml_content: "" continua vazio
  - src/features/receiving/components/ImportarNFDialog.tsx:109-118 insert em nfe_items sem checar erro (ainda sem rollback)
  - src/features/receiving/components/ImportarNFDialog.tsx:127 produto_id: prodData?.id \|\| null continua

### V51. Importação de NF-e na UI ignora a edge nfe-import e grava direto em nfe_documents

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** ImportarNFDialog faz insert direto em nfe_documents pelo client; a edge nfe-import (que também insere nfe_items) só é chamada pela SimulationPage e por testes. Duas implementações de import divergentes.
- **O que falta:**
  - Duas implementações divergentes de import de NF-e continuam coexistindo
  - xml_content gravado vazio pelo dialog, perdendo o XML original
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:82-92 ainda faz .from('nfe_documents').insert([...]) direto pelo client, incluindo `xml_content: ""` na linha 92 (XML original não é guardado)
  - grep -rn nfe-import src/ supabase/functions: únicos chamadores são src/pages/admin/SimulationPage.tsx:52-55 e os testes supabase/functions/nfe-import/contract.test.ts e supabase/functions/health-check/index.test.ts — nenhum chamador de produto além da simulação/testes
  - supabase/functions/nfe-import/index.ts:1-11 continua sendo a edge 'oficial' (com exigirSessao, XMLParser, NfeImportSchema), não usada pelo dialog de recebimento

### V52. Kanban pipeline com colunas para status que o enum não tem e lotes em quarentena invisíveis

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** As colunas 'Armazenado', 'Em Separação' e 'Expedido/Entregue' filtram armazenado, em_separacao, expedido e entregue, valores que não existem em status_recebimento e ficam sempre vazias. O valor 'quarentena', adicionado ao enum, não está em coluna nenhuma. O quadro é só leitura, sem drag para mudar status.
- **O que falta:**
  - Colunas 'Armazenado', 'Em Separação' e 'Expedido/Entregue' continuam vazias (status inexistentes no enum)
  - Valor 'quarentena' continua sem coluna no quadro
  - Quadro continua só leitura (sem drag/persistência)
- **Evidência no HEAD:**
  - src/components/kanban/constants.ts:33-57 colunas 'armazenado', 'em_separacao', 'expedido'/'entregue' continuam usando esses literais em `statuses`
  - supabase/migrations/20251220131737_519dad07-0fa6-4fae-a817-4733b51ee14b.sql:2 enum status_recebimento = ('aguardando','em_transito','recebido','em_conferencia','conferido','divergencia','cancelado') — nenhum dos 4 valores existe
  - supabase/migrations/20251220114459_create_recebimentos_table.sql:5-12 segunda definição conflitante do mesmo enum ('aguardando','chegou','conferencia','divergencia','ok','finalizado') também não tem os 4 valores

### V53. Multi-tenant só nominal: nenhuma tabela de negócio tem tenant_id e ~50 policies SELECT USING (true) cruzam todos os tenants

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** 20260723151620 cria tenants, tenant_members, is_tenant_member e current_tenant_id. Nenhuma migration adiciona tenant_id às tabelas operacionais: grep -l tenant_id retorna só 20260723151620 e 20260726161907. Todas as leituras com USING (true) para authenticated (produtos, lotes, estoque_posicao, receivings, pick_orders, clientes, armazens, metricas_*, etc.) expõem dados de todos os tenants.
- **O que falta:**
  - recebimentos e triagens continuam fora da lista de 71 tabelas — sem tenant_id e sem policy restritiva
  - Hoje há só 1 tenant em uso real em produção segundo o próprio comentário da migration; isolamento multi-tenant real segue sem caso vivido
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:53-69 — bloco dinâmico que roda ALTER TABLE ... ADD COLUMN IF NOT EXISTS tenant_id uuid DEFAULT effective_tenant_id() REFERENCES tenants(id), backfill (UPDATE ... SET tenant_id = default_tenant_id() WHERE tenant_id IS NULL), índice e policy RESTRICTIVE para uma lista de 71 tabelas de negócio (produtos, clientes, estoque_posicao, pi
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql e 20261122150000_WMS9_fase3b_isola_user_roles.sql — estendem o isolamento a user_roles/RBAC.
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:1-30 — torna tenant_id NOT NULL com DEFAULT em toda coluna tenant_id de public, endurece o predicado da policy tenant_isolation removendo a aceitação de tenant_id IS NULL, e documenta medição em produção de 27/11: 'TEN 9: 73 colunas tenant_id nullable antes', 'TEN 8: 1 tenant distinto por tabela' (ou seja, hoje só existe 1 tenan

### V54. Não existe tabela para credenciais/config de integrações; marketplaces e ERPs exigem credencial no corpo da requisição

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** integration-sap/totvs/mercado-livre/amazon/ifood/rappi leem config/credentials (access_token, session_id, password, base_url) do body, não de env nem de tabela. Nenhuma migration cria tabela de integrações. Sem UI que envie esses dados, as integrações reais não têm como ser acionadas.
- **O que falta:**
  - Nenhuma migration cria tabela para persistir credenciais/config de integração
  - Integração contínua (sync agendado) ainda não existe, só teste pontual
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:103-116 handleTest monta body.config/credentials por integração e chama supabase.functions.invoke(def.fn,...) — chamador real agora existe para as 6 funções
  - supabase/functions/integration-sap/index.ts:7,13-14 agora usa exigirSessao (commit 8874e2a, PR #296) e _shared/erp.ts erpFetch com circuit breaker, além de exigir config.base_url/session_id do body
  - supabase/functions/integration-totvs/index.ts: mesmo padrão exigirSessao + erpFetch + config.base_url/token

### V55. Ondas sem vínculo com tarefas e sem transição para concluída/cancelada

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** NovoOndaDialog cria a onda com total_tarefas 0. Nenhum código de src/ grava tarefas.onda_id, e a tela só tem o botão 'Iniciar' (pendente→em_andamento). Os estados concluida e cancelada aparecem no statusConfig, mas nada os alcança, e o progresso fica sempre 0.
- **O que falta:**
  - nenhuma tela grava tarefas.onda_id
  - nenhum trigger SQL recalcula tarefas_concluidas/total_tarefas
  - sem transição para concluida/cancelada
- **Evidência no HEAD:**
  - src/pages/Ondas.tsx:131 handleIniciar (único botão de transição, pendente→em_andamento)
  - src/pages/Ondas.tsx:53-54 'concluida'/'cancelada' continuam no statusConfig sem botão que leve a eles
  - src/hooks/useTarefas.ts:26-28 createTarefa.insert(nova: Record<string, unknown>) — nenhum caller fixo seta onda_id

### V56. OpenAPI pública documenta como prontas edges que gravam em tabelas inexistentes

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** public/openapi.json (servido em /admin/api) publica pix-generate, boleto-generate, calculate-shipping e carrier-track como API; as três primeiras são simuladas e as gravações de pix_payments/boletos/shipments falham por falta de tabela.
- **O que falta:**
  - pix-generate e boleto-generate continuam gravando em tabelas inexistentes (pix_payments, boletos)
  - calculate-shipping continua simulado com tarifas fixas
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:1-3 'QUAL01: reabilita carrier-track (BANCO-01 removeu deploy por tabela inexistente)' + CREATE TABLE IF NOT EXISTS public.shipments (...) com ENABLE ROW LEVEL SECURITY + 3 CREATE POLICY + GRANT — CORRIGIDO: shipments agora existe com RLS
  - supabase/functions/carrier-track/index.ts:76-81 update em shipments (tabela agora existe)
  - grep -rln 'CREATE TABLE.*pix_payments\\|CREATE TABLE._boletos' supabase/migrations/_.sql: sem resultado — pix_payments e boletos continuam inexistentes

### V57. Painel de saúde dos crons mostra 'todos os jobs em ordem' mesmo quando a edge responde 401, 500 ou timeout

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** Quatro dos seis jobs agendados só disparam `net.http_post`, que é assíncrono: `cron.job_run_details` registra succeeded assim que o pedido é enfileirado. A própria migration PERF documenta isso. Mesmo assim, `get_automacoes_saude()` calcula `ultimo_status` e `falhas_48h` só a partir de `cron.job_run_details` e não olha `net._http_response`. A tela admin usa esses dois campos para mostrar o badge. Recusa da guarda (secret trocado), erro 500 ou timeout aparecem como sucesso. Fora o produtos-sync,
- **O que falta:**
  - Ler net._http_response exige grant/SECURITY DEFINER; desenho NÃO VERIFICADO
- **Evidência no HEAD:**
  - supabase/migrations/20261126220000_AUT_saude_crons.sql:31-45 (status e falhas só de cron.job_run_details)
  - supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:3-7 (4 de 12 execuções em timeout com o job marcado succeeded)
  - src/pages/admin/AutomacoesPage.tsx:198-199 (cronsComFalha só por falhas_48h/ultimo_status)

### V58. Rodar de novo edges-guarda-cron.yml ou edges-produtos-sync.yml devolve os 4 crons de edge ao timeout de 5s

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** A 20261126190000 reagendou os 4 jobs com `timeout_milliseconds := 120000` porque o padrão de 5s cortava execuções. Os dois workflows de implantação, porém, ainda reaplicam as migrations anteriores, que recriam os jobs SEM esse parâmetro: o edges-guarda-cron reaplica a 20261126120000 (3 jobs) e o edges-produtos-sync reaplica a 20261126130000 (produtos-sync-catalogo). As verificações dos workflows conferem só o header x-cron-secret e não o timeout. A rerrodada não é hipotética: a 20261126090000 ma
- **O que falta:**
  - Se o aplicar-pendentes.mjs detectaria e repararia a regressão depende de rodar migrations-producao.yml depois; NÃO VERIFICADO
- **Evidência no HEAD:**
  - .github/workflows/edges-guarda-cron.yml:51 (MIGRATION=20261126120000)
  - .github/workflows/edges-guarda-cron.yml:152-165 (aplica a migration e só confere x-cron-secret)
  - supabase/migrations/20261126120000_SEC_cron-header-x-cron-secret.sql:29-38 (net.http_post sem timeout_milliseconds)

### V59. SAP/TOTVS: base_url vinda do corpo, chamada com client service_role e sem autenticação de papel (SSRF)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A URL de destino é config.base_url do body, sem allowlist; qualquer portador de JWT válido (verify_jwt padrão aceita a anon key) faz a edge requisitar URLs arbitrárias. erp.ts tem isSimulationMode mas nenhuma função o usa. PLANO_MELHORIAS marca SAP/TOTVS como pendente.
- **O que falta:**
  - base_url continua vindo do body sem allowlist de host: qualquer usuário autenticado (não só admin) pode fazer a edge chamar uma URL arbitrária via erpFetch
  - Circuit breaker de erp.ts é por host, não é controle de acesso
  - Comportamento real em produção permanece não verificável neste checkout (sem acesso a logs/produção)
- **Evidência no HEAD:**
  - supabase/functions/integration-sap/index.ts:13-14,37 exigirSessao(req) antes de montar baseUrl = config.base_url.replace(...)
  - supabase/functions/integration-totvs/index.ts:13-14,37 idem
  - supabase/functions/_shared/auth.ts:29-52 exigirSessao chama usuarioDaSessao -> admin.auth.getUser(token); token invalido/anon (nao e sessao real) retorna 401 — fecha o caminho 'qualquer anon key' citado no achado antigo

### V60. SECURITY DEFINER sem SET search_path e sem guarda: create_entity_version, restore_entity_version, get_entity_history

- **Hoje (37217c6):** **PARCIAL** · confiança media
- **Problema:** As três funções são SECURITY DEFINER sem search_path e nunca recebem ALTER FUNCTION ... SET search_path. restore_entity_version e get_entity_history devolvem o snapshot de qualquer entidade a qualquer chamador, sem checar auth.uid() nem papel, e contornam a RLS.
- **O que falta:**
  - create_entity_version e get_entity_history permanecem, no texto do arquivo, SECURITY DEFINER sem search_path/guarda — só restore_entity_version foi corrigida.
  - Se as duas funções antigas chegaram a existir em produção é não verificável estaticamente (depende do histórico real de deploy).
- **Evidência no HEAD:**
  - supabase/migrations/20251231000002_create_entity_versions_table.sql:43 create_entity_version e :122-150 get_entity_history continuam SECURITY DEFINER sem search_path e sem guarda — arquivo inalterado
  - supabase/migrations/20261127200000_WMS_entity_versions.sql:174-182 CREATE OR REPLACE FUNCTION restore_entity_version(...) agora com 'security definer set search_path = pg_catalog, public' e guarda 'if auth.uid() is null then raise exception' (:190-192) e allowlist de tabela (:188,194-196)
  - supabase/migrations/20261127200000...sql:308-315 prova estrutural que falha se restore_entity_version não tiver SECURITY DEFINER com search_path

### V61. Script qa:all não reproduz o gate do CI

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** qa:all roda lint, typecheck, test:coverage, build, size, qa:rls e audit:deps. Fica de fora a integridade de agentes (check-agents-integrity), que é a 1ª linha do gate do qa.yml, além de audit:zod, i18n:check, i18n:hardcoded e migrations-todo-check. Não existe script que chame scripts/check-agents-integrity.mjs nem migrations-todo-check.mjs.
- **O que falta:**
  - A lacuna cresceu desde o commit antigo: agora também faltam em qa:all os testes Deno (deno test supabase/functions/_shared/) e o E2E smoke, que se tornaram bloqueantes no qa.yml neste HEAD e não existiam como gate no commit 1412962.
- **Evidência no HEAD:**
  - package.json:33 "qa:all": lint && typecheck && test:coverage && build && size && qa:rls && audit:deps
  - grep -n 'check-agents-integrity\|migrations-todo' package.json — 0 resultados (nenhum script npm chama scripts/check-agents-integrity.mjs nem scripts/migrations-todo-check.mjs; só aparecem direto em .github/workflows/qa.yml e em arquivos de dados inventario/ia/*.json)
  - .github/workflows/qa.yml:189-204 — o gate real hoje tem 10 checks (agents_md, lint, typecheck, test, build, rls, i18n_hard, deno, deps, e2e); qa:all cobre só 4 deles (lint, typecheck, build, e indiretamente test via test:coverage) e nenhum dos outros 6

### V62. Só 20 testes unitários Vitest no front

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O include do Vitest (src/**/_.{test,spec}.{ts,tsx}) pega 20 arquivos. Há 5 testes em src/services/**tests**, 4 de páginas e 2 de services em features. Nenhum teste em src/hooks/ (que tem centenas de hooks) nem nas páginas de src/features/_/pages que as rotas carregam (EstoquePage, RecebimentoPage, TriagemPage, PickingPage, ShippingPage).
- **O que falta:**
  - EstoquePage, RecebimentoPage, TriagemPage, PickingPage e ShippingPage continuam sem teste próprio, confirmado por busca vazia em src/features/*/pages.
- **Evidência no HEAD:**
  - find src -name '_.test._' -o -name '_.spec._' agora retorna 84 arquivos (não mais 20)
  - src/hooks/**tests**/ agora tem 3 testes: useApplyDefaultSavedFilter.test.tsx, useDocumentTitle.test.tsx, useKeyboardShortcuts.test.tsx — antes não havia nenhum teste em src/hooks/
  - find em src/features/{inventory,receiving,quality,picking,shipping}/pages não encontrou nenhum `*.test.*` — EstoquePage.tsx, RecebimentoPage.tsx, TriagemPage.tsx, PickingPage.tsx, ShippingPage.tsx continuam sem teste próprio

### V63. Tabelas usadas pelo código que estão nas migrations mas ausentes do types.ts de produção (migration provavelmente não aplicada)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** As migrations criam estas tabelas, mas o types.ts gerado de produção (último commit em 13/11/2026) não as tem: feature_flags, entity_versions, notifications, import_logs, stock_reservations, recebimentos. Os consumidores estão no código.
- **O que falta:**
  - 4 das 6 tabelas originais (notifications, import_logs, stock_reservations, recebimentos) continuam fora do types.ts.
  - Existência real dessas 4 no banco de produção não verificada (banco não consultado).
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts:1213 entity_versions e :1478 feature_flags agora PRESENTES (antes ausentes)
  - supabase/migrations/20261130090000_FLAGS_feature_flags.sql:1-10 comentário cita teste real via REST API em 26/11/2026 (HTTP 404 PGRST205) antes da correção, e cria a tabela com GRANT/RLS/policy — commit 82528aa (#350)
  - entity_versions corrigida por 20261127200000_WMS_entity_versions.sql — commit b907903 (#330)

### V64. Thresholds de cobertura reais (6/7/5/5) divergem da documentação (12/55/25/12)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O gate de cobertura está em lines 6, branches 7, functions 5, statements 5. AGENTS.md, docs/agentes/mapa-repo.md e ESTADO_ATUAL.md citam 12/55/25/12 ou 12/12/25. O gate real está bem abaixo do documentado.
- **O que falta:**
  - AGENTS.md:144 e docs/agentes/mapa-repo.md:59 continuam com os números antigos (12/55/25/12); só ESTADO_ATUAL.md:27 foi corrigido.
- **Evidência no HEAD:**
  - vitest.config.ts:28-33 thresholds reais agora `{ lines: 6, branches: 8, functions: 5, statements: 6 }` (antes 6/7/5/5) — comentário na linha 27: 'valores reais medidos (12/2026); sobe 5pp por rodada até 70/60/60/70'
  - ESTADO_ATUAL.md:27 já foi corrigido: 'thresholds reais 6/8/5/6 (PR #135)' — bate com o código atual
  - AGENTS.md:144 ainda diz `thresholds \`12/55/25/12\`` — não foi atualizado

### V65. Troca/devolução nunca passa por 'recebido' e não reintegra estoque

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O workflow de UI tem 5 etapas (pendente, em_analise, autorizado, enviado, concluido) e mapUIStatusToDB leva 'enviado'→em_transito e 'concluido'→finalizado. O valor 'recebido' do enum nunca é gravado, e finalizar não movimenta estoque.
- **O que falta:**
  - UI continua sem caminho de escrita para o status 'recebido' do enum
  - Finalizar troca/devolução continua sem reintegrar estoque (sem UPDATE em estoque_posicao/lotes)
- **Evidência no HEAD:**
  - src/components/trocas/WorkflowProgress.tsx:5-11 — statusWorkflow continua com 5 etapas (pendente, em_analise, autorizado, enviado, concluido), sem 'recebido'
  - src/components/trocas/RegistroCard.tsx:31-40 — mapUIStatusToDB continua mapeando só os 5 UI status (enviado->em_transito, concluido->finalizado); 'recebido' nunca é alvo de escrita pela UI (mapStatusToUI, linha 19-29, apenas lê 'recebido' do banco como 'enviado' na tela, não o grava)
  - src/hooks/useTrocasDevolucoes.ts:142-158 — update continua só setando status/data_análise/data_resolucao/resolucao, sem tocar estoque_posicao ou lotes

### V66. Três lockfiles convivendo; bun.lock está muito defasado em relação ao package.json

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** package-lock.json, bun.lock e bun.lockb existem juntos e o package.json não declara packageManager. O bun.lock resolve versões de outra geração: vitest 4.1.11 (o package.json pede ^5.1.0), vite 5.4.19 (pede ^6.4.6), @storybook/* 7.6.24 (pede ^8/^10) e @playwright/test 1.62.1 (pede ^1.65.1). Quem instalar com bun recebe uma árvore diferente da do CI.
- **O que falta:**
  - bun.lockb continua defasado (parado em 52b02f6) e os três lockfiles continuam coexistindo sem packageManager declarado em package.json.
- **Evidência no HEAD:**
  - package-lock.json, bun.lock e bun.lockb continuam coexistindo na raiz; `grep packageManager package.json` não retorna nada — packageManager ainda não declarado
  - bun.lock (28/11, mesma data do HEAD) agora resolve `vitest@5.1.2` e `vite@6.4.6`, batendo com package.json (`vitest: ^5.1.0`, `vite: ^6.4.6`) — antes resolvia vitest 4.1.11 e vite 5.4.19
  - bun.lock agora resolve `@storybook/react@10.6.9` (satisfaz `^10.6.0`) e `@playwright/test@1.65.1` (satisfaz `^1.65.1`) — antes resolvia 7.6.24 e 1.62.1

### V67. apikey anônima basta para escrever via funções públicas com service_role

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O spec aceita 'apiKey' (header apikey) como alternativa ao JWT. Não existe tabela de API keys nem validação de chave própria: a única 'apikey' aceita é a anon key do Supabase, que é pública no bundle e passa no verify_jwt do gateway. stock-movement, inventory-reserve, nfe-import, picking-confirm, pix-generate, boleto-generate e carrier-track usam SUPABASE_SERVICE_ROLE_KEY sem ler o header Authorization, então qualquer pessoa com a anon key grava estoque e gera cobranças, ignorando a RLS.
- **O que falta:**
  - No HEAD 37217c6 pedido pela tarefa: inventory-reserve, picking-confirm, pix-generate, boleto-generate e adjust-inventory continuam graváveis com a anon key pública. (Já corrigido no origin/main 063b234 via commit f1249f5/#385 — vale reauditar contra o main atual.)
- **Evidência no HEAD:**
  - PR #296 (commit 8874e2a, "fix: exige sessao nas edges que so o app logado deve chamar") adicionou `exigirSessao` em supabase/functions/nfe-import/index.ts:6,10 e supabase/functions/carrier-track/index.ts:6,10
  - PR #368 (commit 37217c6) adicionou `exigirSessao` em supabase/functions/stock-movement/index.ts:4,167
  - Continuam SEM checagem de Authorization/sessão, usando apenas SUPABASE_SERVICE_ROLE_KEY: supabase/functions/inventory-reserve/index.ts:14 (nenhum exigirSessao/Authorization no arquivo), supabase/functions/picking-confirm/index.ts (idem), supabase/functions/pix-generate/index.ts:55 (idem), supabase/functions/boleto-generate/index.ts:47 (idem), supabase/functions/adjust-inventory/index.ts:23 (checag

### V68. entity_versions criada 2 vezes; nome de policy duplicado quebra a segunda migration

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** 20251231000002 recria entity_versions com colunas diff, change_type, ip_address e user_agent, mas o IF NOT EXISTS não aplica nada se a tabela já existe. Em seguida, CREATE POLICY "Users can view versions" colide com a policy de 20241231000001:19. As funções get_entity_history e create_entity_version usam ev.diff e change_type, que não existem no schema anterior. A tabela também não está em types.ts, mas src/hooks/useVersions.ts:23 e src/hooks/useEntityVersions.ts:45 a consultam.
- **O que falta:**
  - Os dois arquivos antigos conflitantes continuam no repo inalterados — um replay do zero na ordem dos arquivos quebraria em 20251231000002.
  - Correção depende de assumir que as migrations antigas nunca rodaram em produção, sem remoção/consolidação dos arquivos.
- **Evidência no HEAD:**
  - supabase/migrations/20241231000001_entity_versions.sql:19 e 20251231000002_create_entity_versions_table.sql:34 CREATE POLICY "Users can view versions" — ambos inalterados, colisão de nome continua no texto das migrations
  - supabase/migrations/20261127200000_WMS_entity_versions.sql:1-20 (comentário) reconhece que as duas migrations antigas 'nunca chegaram ao banco' e cria a tabela/policies/trigger/funções do zero com DROP POLICY IF EXISTS + CREATE POLICY, tenant_id NOT NULL, policy restritiva, revoke de anon/authenticated
  - supabase/migrations/20261127200000...sql:251-330 bloco DO de prova estrutural que falha a migration se RLS, policies, SECURITY DEFINER+search_path ou privilégios de anon não estiverem corretos

### V69. external-db-bridge não é ponte para banco externo: é telemetria com service_role sem checagem de papel, incluindo DELETE

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Apesar do nome, só lê/insere/apaga query_telemetry. Usa SERVICE_ROLE e não lê Authorization; com verify_jwt padrão, qualquer JWT válido (inclusive a anon key pública) pode executar cleanup_telemetry e apagar telemetria. Sem chamador em src.
- **O que falta:**
  - days_old=0 ainda apaga toda a telemetria, sem checagem de papel no corpo da função
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:138 const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  - supabase/functions/external-db-bridge/index.ts:188-195 action cleanup_telemetry: daysOld = body.days_old \|\| 7 (sem limite mínimo) -> .from("query_telemetry").delete()
  - grep -n 'Authorization\|getUser\|has_role' supabase/functions/external-db-bridge/index.ts: sem resultado

### V70. integration-correios aceita ação 'prazo' no schema mas a função a rejeita

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O schema Zod permite action 'prazo', mas o switch só trata cep/frete/rastreio/prepostagem e cai no default 'Ação inválida'. Ações frete/rastreio também caem para simulação silenciosa.
- **O que falta:**
  - Ação 'prazo' continua inatingível (schema permite, função rejeita) — nenhuma mudança nos 224 commits
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:633 IntegrationCorreiosSchema action: z.enum(['cep','frete','rastreio','prazo','prepostagem']) (linha confirmada com conteúdo equivalente no HEAD)
  - supabase/functions/integration-correios/index.ts:147-148 default: throw 'Ação inválida. Use: cep, frete, rastreio, prepostagem' — 'prazo' continua ausente do switch
  - supabase/functions/integration-correios/index.ts:76-91 frete cai em mode:'simulated' marcado explicitamente quando sem credencial/erro

### V71. move_stock insere p_tipo_evento text em coluna enum sem cast

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** rastreamento_historico.tipo_evento é tipo_evento_rastreamento e a função passa p_tipo_evento (text) direto no VALUES, sem ::tipo_evento_rastreamento. Em PL/pgSQL isso costuma gerar erro de tipo em toda chamada.
- **O que falta:**
  - Sem cast explícito, toda chamada de move_stock que chega a esse INSERT ainda quebraria por incompatibilidade de tipo
- **Evidência no HEAD:**
  - git diff 1412962 HEAD -- supabase/migrations/20260619152035_...sql → sem diferença
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:202-220 INSERT INTO rastreamento_historico (tipo_evento, ...) VALUES (p_tipo_evento, ...) ainda sem ::tipo_evento_rastreamento
  - supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:30 tipo_evento tipo_evento_rastreamento NOT NULL — coluna continua enum, sem ALTER COLUMN TYPE text em nenhuma migration posterior

### V72. qa.yml: nenhum dos 14 checks barra sozinho; só o passo final e o npm ci falham o job

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Todos os checks têm continue-on-error: true: integridade, lint, typecheck, testes, build, size-limit, rls, zod, i18n, i18n-hardcoded, migrations-todo, e2e, npm audit e dep-audit. O passo final checa só 7 deles (agents_md, lint, typecheck, test, build, rls, deps). size-limit, audit-zod, i18n:check, i18n:hardcoded, migrations-todo-check, E2E smoke e npm audit não barram nada. Como a main não tem branch protection, nem o gate final impede o merge.
- **O que falta:**
  - Branch protection/ruleset da main não foram consultados via API nesta verificação (mesma lacuna já registrada antes)
  - 5 dos 14 checks com continue-on-error (size-limit, zod coverage, i18n parity, migrations-todo, npm audit) ainda não bloqueiam o merge
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:35,43,48,53,70,75,80,85,90,95,100,113,127,132 — 14 steps com continue-on-error: true (mesma contagem de antes)
  - .github/workflows/qa.yml:189-204 'Falhar se qualquer verificação crítica quebrou' agora checa 10: agents_md(194), lint(195), typecheck(196), test(197), build(198), rls(199), i18n_hard(200, NOVO), deno(201, NOVO — testes das edge functions), deps(202), e2e(203, NOVO) — antes eram só 7 (sem i18n_hard, deno, e2e)
  - qa.yml:30-35 'Integridade das instruções para agentes' (id agents_md) já está no gate — a condição de AGENTS.md 'quando a PR que liga o guard... entrar (aí são 7)' já ocorreu e o CI evoluiu além disso

### V73. registrarEntrada/registrarSaida/ajustarEstoque sempre falham em move_stock

- **Hoje (37217c6):** **PARCIAL** · confiança media
- **Problema:** Os helpers passam só 'localizacao' (texto), sem from_posicao_id/to_posicao_id; move_stock lança 'Informe posição de origem ou destino'. ajustarEstoque nem envia lote_id, e o service lança 'ID do lote é obrigatório'. registrarEntrada é o único usado (Armazenamento).
- **O que falta:**
  - Quando o item carrega loteId, registrarEntrada vai pela RPC move_stock — comportamento dessa RPC não verificado nesta tarefa (depende dos itens 401/402)
  - registrarSaida e ajustarEstoque continuam sem nenhum chamador em src/features ou src/pages — uso real NÃO VERIFICADO
- **Evidência no HEAD:**
  - src/hooks/useMovimentacoes.ts:114-124 registrarEntrada agora recebe toPosicaoId e envia to_posicao_id (UUID), não mais só 'localizacao' texto
  - src/pages/Armazenamento.tsx:258-264 único chamador real passa posicaoSelecionada.id (UUID) como toPosicaoId
  - src/services/movimentacaoService.ts:54-116 registrar() foi reescrito: sem lote_id cai num fallback de upsert direto em estoque_posicao (não lança mais 'ID do lote é obrigatório'); com lote_id vai por RPC move_stock

### V74. reorder-check engole os erros de leitura e de gravação e responde 200 'success' ao cron

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** Nenhuma das três chamadas ao banco confere `error`: o select de suppliers, o de products e o upsert em reorder_suggestions. Se a leitura falhar, a função responde 200 com zero sugestões. Se o upsert falhar (grant, RLS ou constraint), ela responde 200 com `success: true`. Como o pg_net/pg_cron também marca o job como succeeded, uma falha real do cron de reposição não aparece em lugar nenhum.
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:20-22 (select suppliers sem checar error)
  - supabase/functions/reorder-check/index.ts:28-30 (select products sem checar error)
  - supabase/functions/reorder-check/index.ts:57-62 (upsert sem checar error)

### V75. reorder-check volta toda sugestão para 'pending' a cada execução e apaga a decisão do comprador

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** A tela /admin/automacoes grava em `reorder_suggestions.status` a decisão do comprador (approved ou dismissed); o grant de coluna foi criado exatamente para isso. O cron diário faz upsert com onConflict product_id e manda `status: 'pending'` em toda linha. Assim, todo dia às 06:30 cada sugestão ainda abaixo do ponto volta a 'Pendente', e o que o comprador aprovou ou ignorou se perde.
- **O que falta:**
  - Não há coluna de histórico da decisão: corrigir exige escolher entre preservar o status no upsert e criar uma nova linha por ciclo
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:58-61 (upsert com status 'pending' e onConflict 'product_id')
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:42 (UNIQUE (product_id))
  - src/pages/admin/AutomacoesPage.tsx:179-183 (update de status pela tela)

### V76. saved_filters criada 3 vezes com schemas incompatíveis; hook useSavedFilters usa colunas que não existem em produção

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Os dois primeiros arquivos usam entity_type, name, filters, is_shared e usage_count. O terceiro usa CREATE TABLE sem IF NOT EXISTS, com nome, modulo e filtros. types.ts (produção) tem o terceiro schema. O segundo arquivo também repete o nome de policy "Users can view own filters", o que dá erro. Em src convivem dois consumidores: SavedFiltersManager (nome/modulo, compatível) e useSavedFilters (entity_type/usage_count/name, incompatível). Os dropdowns que usam useSavedFilters falham com 'column d
- **O que falta:**
  - O mismatch de colunas (entity_type/usage_count vs nome/modulo/filtros) continua sem correção
  - Antes era código morto; agora os mesmos componentes foram ligados a 6 páginas reais, então a falha passa a ser erro real de produção ao abrir o dropdown — NÃO VERIFICADO em runtime (sem acesso a banco/produção nesta tarefa)
- **Evidência no HEAD:**
  - src/hooks/useSavedFilters.ts:44 .from("saved_filters").eq("entity_type",...).order("usage_count",...) — schema incompatível, inalterado
  - src/integrations/supabase/types.ts:4537-4546 saved_filters.Row em produção: nome, modulo, filtros, tenant_id, user_id (sem entity_type/usage_count)
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54 só dá ADD COLUMN tenant_id via ALTER, não resolve o mismatch de schema

### V77. stock-alert e alert-expiration leem sem paginação: com cerca de 20,8 mil produtos, o teto de linhas do PostgREST corta a varredura e a deduplicação

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** O stock-alert (job das 06:45) busca `produtos` com embed de `estoque_posicao` sem range ou limit. Depois do produtos-sync, `produtos` tem cerca de 20.801 linhas. Com o max_rows padrão do Supabase (1000), só os primeiros cerca de mil produtos são avaliados e o resto nunca gera alerta. A consulta de deduplicação dos alertas ativos em `alertas_historico` também não tem paginação, no stock-alert e no alert-expiration: passando de mil alertas ativos, a deduplicação deixa de ver os mais antigos e grav
- **O que falta:**
  - max_rows efetivo do projeto ookjbflsnoefnsixrspc NÃO VERIFICADO (padrão do Supabase Cloud é 1000)
  - Contagem atual de alertas ativos em alertas_historico NÃO VERIFICADA
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:21-23 (select de produtos sem range)
  - supabase/functions/stock-alert/index.ts:41-46 (dedup em alertas_historico sem range)
  - supabase/functions/alert-expiration/index.ts:67-72 (dedup sem range)

### V78. webhook-handler aceita qualquer requisição quando WEBHOOK_SECRET não está definido; webhook-receiver é eco

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A validação do segredo só ocorre se a env existir (fail-open) e grava em alertas_historico com service_role. webhook-receiver é o template eco de 29 linhas. Se WEBHOOK_SECRET está setado em produção é NÃO VERIFICADO.
- **O que falta:**
  - Se WEBHOOK_SECRET está setado em produção continua NÃO VERIFICADO (nenhuma chamada real feita nesta sessão)
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:28-31 const webhookSecret = Deno.env.get("WEBHOOK_SECRET"); if (webhookSecret && providedSecret !== webhookSecret) return 401 — fail-open se a env não existir
  - supabase/functions/webhook-handler/index.ts:50 insert em alertas_historico com client service_role
  - supabase/functions/webhook-receiver/index.ts: 29 linhas, cria createClient service_role (linha 13) e segue sendo o template eco

### V79. Causa do npm ci quebrado é contraditória entre ESTADO_ATUAL.md e AGENTS.md; o lock atual não confirma o EUSAGE

- **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **Problema:** ESTADO_ATUAL.md diz que o npm ci falha com EUSAGE (faltam @esbuild/*@0.28.2 no lockfile). AGENTS.md e docs/agentes/github-ci.md dizem que falha em #loadPeerSet do vitest@5.0.3 com o lockfile em sincronia. No lock atual, as deps e devDeps da raiz batem com o package.json e só existe esbuild 0.25.12, sem nenhuma referência a 0.28.2. O vitest no lock é 5.1.1, não 5.0.3. As duas descrições parecem desatualizadas.
- **O que falta:**
  - A causa real de uma eventual falha de `npm ci` no HEAD atual continua NÃO VERIFICADA: não executei `npm ci` nem `npm ci --dry-run` (proibido pela tarefa).
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:142-143 ainda diz 'EUSAGE: ... faltam entradas @esbuild/*@0.28.2 no lockfile'
  - AGENTS.md:146-147 e docs/agentes/github-ci.md:70-79 ainda dizem que a falha é em `#loadPeerSet` por peer do `vitest@5.0.3`, com lockfile não dessincronizado — mesma contradição de causa
  - package-lock.json: `node_modules/esbuild` resolvido em 0.25.12 (sem nenhuma referência a 0.28.2); `node_modules/vitest` resolvido em 5.1.1 (não 5.0.3); package.json:221 pede `vitest: "^5.1.0"`

### V80. ai-assistant usa host Lovable diferente das demais funções de IA

- **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **Problema:** A tela /assistente-ia chama ai-assistant, que faz fetch em https://ai.lovable.dev, enquanto previsao-demanda e scanner-ocr usam https://ai.gateway.lovable.dev. Se o host funciona é NÃO VERIFICADO (sem chamada real nesta sessão).
- **O que falta:**
  - Confirmar por log de produção se ai.lovable.dev responde (não há chamada real nesta sessão)
- **Evidência no HEAD:**
  - supabase/functions/ai-assistant/index.ts:47 fetch("https://ai.lovable.dev/v1/chat/completions"
  - supabase/functions/previsao-demanda/index.ts:123 fetch("https://ai.gateway.lovable.dev/v1/chat/completions"
  - supabase/functions/scanner-ocr/index.ts:34 fetch("https://ai.gateway.lovable.dev/v1/chat/completions"

### V81. db-alert-monitor/contract_test.ts importa o index.ts, que chama Deno.serve no carregamento

- **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **Problema:** O teste faz `import { DbAlertMonitorSchema } from "./index.ts"`. O index.ts executa Deno.serve(...) no topo do módulo, então importar o arquivo sobe um servidor HTTP durante o teste. O sanitizer de recursos do `deno test` provavelmente acusa vazamento ou o teste trava.
- **O que falta:**
  - Depende de rodar `deno test` de fato para confirmar vazamento de recurso/travamento; não verificável só por leitura estática.
- **Evidência no HEAD:**
  - supabase/functions/db-alert-monitor/contract_test.ts:2 import { DbAlertMonitorSchema } from "./index.ts"
  - supabase/functions/db-alert-monitor/index.ts:94 Deno.serve(withLogging("db-alert-monitor", handler))
  - supabase/functions/carrier-track/contract_test.ts:16-17 'const mod = await import("./index.ts").catch(() => null); // O import roda serve(); só validamos o schema aqui.' (mesmo padrão)
