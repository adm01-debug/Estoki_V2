# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Produtos e estoque

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 5                  | 2        | 8          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F024. F024 — move_stock e transferir_estoque com ON CONFLICT sem constraint correspondente

- **Fonte:** `docs/qa/03-ACHADOS.md:235` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Reescrever o ON CONFLICT de move_stock (20260619152035:179) para (posicao_id, produto_id, lote_id)
  - Reescrever o ON CONFLICT de transferir_estoque (20260712221346:78) para (posicao_id, produto_id, lote_id)
  - Sem isso, qualquer chamada a essas RPCs com destino preenchido ainda deve abortar com 42P10, igual ao erro documentado em produção pela própria migration 20261128100000
- **Evidência no HEAD:**
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:179 ainda tem 'ON CONFLICT (posicao_id, lote_id)' (2 colunas) dentro de move_stock — é a definição mais recente da função (nenhuma migration posterior recria move_stock)
  - supabase/migrations/20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:78 ainda tem 'ON CONFLICT (produto_id, posicao_id)' (2 colunas) dentro de transferir_estoque — também é a definição vigente, sem CREATE OR REPLACE posterior
  - A única UNIQUE existente em estoque_posicao continua de 3 colunas (posicao_id, produto_id, lote_id) — supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:105 e reafirmada em supabase/migrations/20261128100000_WMS_estoque_posicao_chave_upsert.sql:21-26 (só ganhou NULLS NOT DISTINCT)

### F126. F126 — /produtos sem ProtectedRoute

- **Fonte:** `docs/qa/03-ACHADOS.md:1250` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Rota /produtos (wmsRoutes.tsx:143-152) sem ProtectedRoute/allowedRoles
  - UI de Produtos.tsx não esconde 'Novo Produto'/Importar CSV para quem não é admin/supervisor
  - useProdutos.ts não traduz erro 42501 em mensagem de permissão
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:143-152 — rota /produtos continua só com RouteErrorBoundary + Suspense, sem ProtectedRoute
  - src/routes/wmsRoutes.tsx:168,180 — rotas vizinhas /posicoes e /inventario usam <ProtectedRoute allowedRoles={["admin","supervisor"]}>, /produtos não
  - grep -n "ProtectedRoute\|allowedRoles\|role" src/pages/Produtos.tsx — nenhuma ocorrência; botões "Novo Produto" (linha 195-198) e BulkImportDialog (linha 183) renderizados sem checar papel

### F128. F128 — Importação CSV por split(',') sem validação

- **Fonte:** `docs/qa/03-ACHADOS.md:1268` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Parser (BulkImportDialog.tsx:51-58) não trata campos entre aspas nem decimal pt-BR
  - Nenhuma validação Zod antes do envio do CSV
  - bulkCreate (productService.ts:101-109) continua em INSERT único, sem relatório de erro por linha
- **Evidência no HEAD:**
  - src/components/produtos/BulkImportDialog.tsx:51-70 — parser ainda é line.split("\n") + line.split(","), sem suporte a campo entre aspas nem a vírgula decimal pt-BR
  - src/components/produtos/BulkImportDialog.tsx — produtoSchema (Zod) não é importado nem usado no fluxo de importação
  - src/services/productService.ts:101-109 — bulkCreate continua fazendo um único supabase.from("produtos").insert(produtos) com o array inteiro, sem lotes nem relatório por linha

### F129. F129 — EstoqueToolbar código morto para tabela inexistente

- **Fonte:** `docs/qa/03-ACHADOS.md:1277` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - EstoqueToolbar.tsx não foi removido nem reescrito contra estoque_posicao/RPC real
  - Casts 'as any' na linha 34 continuam blindando o typecheck para uma tabela inexistente
- **Evidência no HEAD:**
  - src/features/inventory/components/EstoqueToolbar.tsx:34 — (supabase.from("produtos_estoque" as any) as any).insert(produtos) ainda presente, com o duplo cast as any
  - grep -rn "EstoqueToolbar" src/ — só ocorrências dentro do próprio arquivo (declaração/export), nenhum importador em EstoquePage ou outro lugar

### F285. F285 — Edição e exclusão de produto não existem na UI, e produtos não tem policy de DELETE

- **Fonte:** `docs/qa/03-ACHADOS.md:2936` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Exclusão de produto continua inexistente ponta a ponta: sem botão na UI, sem service/hook, sem policy FOR DELETE no banco
- **Evidência no HEAD:**
  - src/pages/Produtos.tsx:60,79-110,308-320 — `updateProduto` agora é consumido: `editingProduto`/`initialData` alimentam `ProdutoFormDialog`, `handleSave` chama `updateProduto.mutateAsync({id: editingProduto.id, ...payload})`, e `ProdutoDetailDialog` (linha 326) dispara `setEditingProduto(produto)` — edição está integrada ponta a ponta (commit 1a29e22, PR #233)
  - src/hooks/useProdutos.ts e src/services/productService.ts — `deleteProduto` foi removido por completo (grep por `delete`/`deleteProduto`: zero ocorrências); não há mais função de exclusão em nenhuma camada, nem na UI
  - Nenhuma migration em supabase/migrations/ com `ON public.produtos` cria `POLICY ... FOR DELETE` (confirmado varrendo as 10 migrations que tocam `public.produtos`: 20251216155903, 20260317222353, 20260513191534, 20260515144649, 20260516140930, 20260522150305, 20260619151639, 20260712223703, 20260713105443, 20260715174652) — restam só SELECT/INSERT/UPDATE

### F286. F286 — Código de barras é UNIQUE no banco e não existe em nenhum formulário de cadastro

- **Fonte:** `docs/qa/03-ACHADOS.md:2945` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Campo barcode continua ausente do schema, do formulário e do template CSV de importação; sem tratamento de erro de unicidade (23505) na UI
- **Evidência no HEAD:**
  - src/components/produtos/produtoSchema.ts — nenhum campo `barcode`
  - src/components/produtos/BulkImportDialog.tsx — template CSV (linhas 22-30) sem `barcode`
  - grep por `barcode` em src/components/produtos/, src/hooks/useProdutos.ts e src/services/productService.ts: zero ocorrências

### F287. F287 — Saldo duplicado na mesma posição: INSERT direto em estoque_posicao com lote nulo e quantidade sem validação

- **Fonte:** `docs/qa/03-ACHADOS.md:2954` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Caminho continua fora da RPC transacional move_stock; sem lote_id a constraint UNIQUE(posicao_id, produto_id, lote_id) com NULL não bloqueia duplicidade (NULLS DISTINCT)
  - Sem validação real de quantidade > 0 em JS, apenas atributo HTML min
- **Evidência no HEAD:**
  - src/pages/EndereçamentoAutomatico.tsx:180-194 — `confirmarArmazenamento` ainda faz `supabase.from("estoque_posicao").insert({posicao_id, produto_id, quantidade})` puro, sem `lote_id`, sem upsert, seguido de update de status sem checar erro do insert
  - src/pages/EndereçamentoAutomatico.tsx:247-252 — input de quantidade usa `Number(e.target.value)` com apenas `min={1}` HTML (sem clamp em JS)

### F289. F289 — Auditoria de cadastro e importação grava sem entity_id

- **Fonte:** `docs/qa/03-ACHADOS.md:2972` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - entity_id continua nulo para create/update/bulk_create de produtos; custom() não ganhou parâmetro entity_id
  - Importação em lote continua sem registrar lista de SKUs/ids criados
- **Evidência no HEAD:**
  - src/hooks/useAuditLog.ts:65-66 — `custom: (action, entityType, metadata?) => logAction.mutate({action, entity_type: entityType, metadata})` continua sem parâmetro `entity_id`
  - src/hooks/useProdutos.ts:70-78 — `createProduto` ainda chama `log.custom("create", "produtos", {detalhes, id: data.id})`, embutindo o id em metadata
  - src/hooks/useProdutos.ts:84-95 — `updateProduto` chama `log.custom("update", "produtos", {detalhes: ...})` sem nenhum id

### F290. F290 — Zod aceita decimal e min>max contra colunas INTEGER, derrubando o cadastro com erro cru

- **Fonte:** `docs/qa/03-ACHADOS.md:2981` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .int() em estoque_minimo/estoque_maximo/ponto_pedido — decimal e 1e21 continuam aceitos
  - sku sem .trim() — string só de espaços passa
  - Sem .refine() garantindo estoque_maximo >= estoque_minimo
- **Evidência no HEAD:**
  - src/components/produtos/produtoSchema.ts:8-10 — `estoque_minimo`, `estoque_maximo`, `ponto_pedido` ainda são `z.number().min(0)` sem `.int()`
  - src/components/produtos/produtoSchema.ts:4 — `sku: z.string().min(1).max(50)` sem `.trim()`, então string só de espaços ainda passa
  - Nenhum `.refine()` cruzado garantindo `estoque_maximo >= estoque_minimo`

### F412. F412 — Export CSV sem escaping (join(',') manual)

- **Fonte:** `docs/qa/03-ACHADOS.md:4299` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Lado de importação (BulkImportDialog.tsx:51-58) continua com o mesmo defeito em espelho citado no achado: nenhum parser CSV, split(',') ingênuo quebra em 'Caneta, azul'
- **Evidência no HEAD:**
  - src/pages/Produtos.tsx:28,140 — agora usa exportRowsToCSV(headers, rows, ...) de @/lib/export, não mais join(',') manual
  - src/lib/export.ts:18-25 — csvCell() escapa aspas/vírgula/quebra de linha e protege contra fórmula (`/^[=+\-@\t\r]/`), rowsToCSV usa csvCell
  - src/components/produtos/BulkImportDialog.tsx:51-58 — ainda faz text.split("\n") e line.split(",") sem parser CSV, sem tratar valor entre aspas/vírgula interna
