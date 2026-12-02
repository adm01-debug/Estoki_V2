# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — services-contratos

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 5                  | 0        | 12         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F255. F255 — Seis services consultam tabelas que não existem no banco

- **Fonte:** `docs/qa/03-ACHADOS.md:2651` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 6 services corrigido para nome real em português
  - Casts 'as any'/'as unknown as SupabaseFrom' continuam escondendo o erro de typecheck
- **Evidência no HEAD:**
  - src/services/warehouseService.ts:3-7 — from('warehouses') via cast 'as unknown as SupabaseFrom'
  - src/services/lotService.ts:2,5 — from('lots') via cast 'as any'
  - src/services/categoryService.ts:4 — (supabase.from as any)('categorys')

### F256. F256 — Três services gravam em colunas que não existem nas tabelas reais

- **Fonte:** `docs/qa/03-ACHADOS.md:2661` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos três services remapeado para o schema real
  - Nenhum uso de Database["public"]["Tables"][...] tipado
- **Evidência no HEAD:**
  - src/services/analyticsService.ts:6-11 — insert({action, metadata, entity_type}) em 'analytics_events' as 'audit_log', sem a coluna NOT NULL 'event'
  - src/services/analyticsService.ts:19-23 — filtra .eq('event_name', type) e 'created_at', colunas inexistentes (reais: event, properties, timestamp)
  - src/services/stockService.ts:5-16,58-63 — interface StockMovement ainda com location_id/reference/reason/previous_qty/new_qty; insert({...movement, previous_qty, new_qty}) em stock_movements

### F259. F259 — Zero validação de entrada: nenhum dos services usa Zod

- **Fonte:** `docs/qa/03-ACHADOS.md:2695` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum schema Zod criado
  - Nenhum .parse(input) nos pontos de entrada
- **Evidência no HEAD:**
  - grep -rln 'zod' src/services/ src/features/*/services/ não retorna nenhum arquivo
  - src/services/warehouseService.ts:16,21 — create(item: Record<string, unknown>)/update(...: Record<string, unknown>) sem parse
  - src/services/qualityService.ts:41 — update(id, updates: any)

### F397. F397 — Consultas sem teto .limit(500) continuam nos mesmos ~11 métodos de serviço

- **Fonte:** `docs/qa/03-ACHADOS.md:4138` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 11 métodos listados no achado recebeu .limit(500)
  - inventoryService.getAll ainda usa default 1000, não foi reduzido para 500
  - pickingService/movimentacaoService ainda não filtram por status/janela de data
- **Evidência no HEAD:**
  - `grep -rn "\.limit(" src/services/ src/features/*/services/` retorna só customerService.ts:7, alertService.ts:27, fornecedorScoreService.ts:75/81, inventoryService.ts:28, categoryService.ts:7, gamificacaoService.ts:149, consertoService.ts:131, shippingService.ts:287 (este último é `.limit(1)` de outra query, não da listagem de romaneios) — nenhuma linha nova cobre os métodos do achado
  - src/features/picking/services/pickingService.ts:7-17 — `.from("tarefas")...eq("tipo","separacao")...` ainda sem .limit nem filtro de status
  - src/features/shipping/services/shippingService.ts:1-20 — listagem de romaneios ainda sem .limit

### F398. F398 — batchService continua gravando status fora do enum status_recebimento ('vencido'/'cancelado' para esgotado)

- **Fonte:** `docs/qa/03-ACHADOS.md:4148` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - BatchStatus ainda inclui os 3 literais fora do enum do banco
  - createBatch ainda tenta persistir 'vencido' via cast
  - updateQuantity ainda usa 'cancelado' para lote esgotado
- **Evidência no HEAD:**
  - src/services/batchService.ts:9-10 — `export type BatchStatus = Database["public"]["Enums"]["status_recebimento"] \| "ativo" \| "vencido" \| "esgotado";` inalterado
  - src/services/batchService.ts:46-48 — `const status = (... ? "vencido" : "recebido") as Database["public"]["Enums"]["status_recebimento"];` cast continua forçando literal inexistente no enum
  - src/integrations/supabase/types.ts:5678/5926 — enum status_recebimento real não contém 'vencido', 'ativo' nem 'esgotado'

### F399. F399 — gamificacaoService.addXP ainda insere coluna 'motivo' inexistente e ignora o erro do insert

- **Fonte:** `docs/qa/03-ACHADOS.md:4158` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Insert continua usando 'motivo' em vez de 'descricao'
  - Erro do insert em xp_historico continua sendo descartado
  - addXP continua retornando true mesmo quando o histórico falha
- **Evidência no HEAD:**
  - src/services/gamificacaoService.ts:37-42 — `await (supabase.from("xp_historico") as any).insert({ user_id: userId, quantidade: amount, motivo: reason, tipo: "xp" });` continua com `motivo` e sem `descricao`
  - src/integrations/supabase/types.ts:5386-5396 — Insert de xp_historico exige `descricao: string` (obrigatória) e não tem campo `motivo`
  - src/services/gamificacaoService.ts:44 — `return true;` continua após o insert sem checar `error`, mesmo com o insert acima destruturado sem variável de erro

### F400. F400 — supplierService ainda grava em suppliers sem GRANT de INSERT/UPDATE/DELETE para authenticated

- **Fonte:** `docs/qa/03-ACHADOS.md:4175` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - suppliers continua só com GRANT SELECT para authenticated — insert/update/delete do supplierService falhariam com 42501
  - stock_alerts também continua sem GRANT de escrita
  - reorder_suggestions ganhou só 'update (status)', não cobre o caso geral do achado
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:96-101 — `GRANT SELECT ON public.suppliers TO authenticated;` (e mesmo padrão para reorder_suggestions e stock_alerts); `grep -n "GRANT.*suppliers\\|GRANT.*reorder_suggestions\\|GRANT.*stock_alerts" supabase/migrations/*.sql` só retorna essas 6 linhas da migration original
  - src/services/supplierService.ts:16 (create/insert), :21 (update), :26 (delete) continuam chamando insert/update/delete em 'suppliers' sem nenhum GRANT de escrita correspondente
  - supabase/migrations/20261121210700_SEC_rls_policies_suppliers_reorder_stock.sql:6-11 — policy 'FOR ALL' continua existindo, mas policy não concede privilégio de tabela

### F401. F401 - stockService/batchService sem transação (leitura-modificação-escrita perde baixa concorrente)

- **Fonte:** `docs/qa/03-ACHADOS.md:4185` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Mover a lógica para RPC no banco (move_stock/transferir_estoque já existem) e fazer o service só chamar o RPC
  - Em batchService.updateQuantity, usar .eq("version", versaoLida) e tratar zero linhas afetadas como conflito
- **Evidência no HEAD:**
  - src/services/stockService.ts:34-65 (createMovement) ainda lê products.stock_quantity, calcula newQty em JS e faz update separado — 3 round-trips sem lock/versão
  - src/services/stockService.ts:67-108 (transfer) ainda encadeia select/update em location_stock + createMovement, mesmo padrão
  - src/services/batchService.ts:77-99 (updateQuantity) ainda lê quantidade_atual e grava newQty sem usar a coluna version para trava otimista

### F402. F402 - testes de service mockam supabase.from e travam colunas inexistentes como corretas

- **Fonte:** `docs/qa/03-ACHADOS.md:4195` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar assert do nome da tabela passada a .from() nos testes existentes
  - Trocar o assert de payload para colunas reais da tabela (ou remover, já que o service é código morto)
- **Evidência no HEAD:**
  - src/services/**tests**/stockService.test.ts:5-7 ainda substitui o cliente inteiro (vi.mock supabase: { from: vi.fn() })
  - src/services/**tests**/stockService.test.ts:81-83 ainda assert objectContaining({ previous_qty: 5, new_qty: 8 })
  - src/integrations/supabase/types.ts:4799-4810 confirma que stock_movements não tem as colunas previous_qty/new_qty (tem from_location, to_location, type, quantity, user_id)

### F403. F403 - services devolvem formatos e políticas de erro incompatíveis entre si

- **Fonte:** `docs/qa/03-ACHADOS.md:4205` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Padronizar listas paginadas em { data, total } e deixar erro de banco subir para o TanStack Query tratar via isError
  - Começar por gamificacaoService.getRanking/getDesafiosDiarios, que hoje escondem falha atrás de lista vazia
- **Evidência no HEAD:**
  - src/services/orderService.ts:45 ainda devolve { data, total, page, pageSize, totalPages }, formato distinto de auditService ({data,count}) e productService/movimentacaoService ({data,total})
  - src/services/gamificacaoService.ts:15,34,47,140 devolvem false; :92,106,153 devolvem [] em erro
  - src/services/notificacaoService.ts:18 'if (error) return false;'

### F404. F404 - inventoryService.updateStatus descarta erro do log de auditoria e não grava status anterior

- **Fonte:** `docs/qa/03-ACHADOS.md:4215` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Ler status atual das posições antes do UPDATE (um select .in("id", ids)) e preencher status_anterior
  - Desestruturar o erro do insert em posicao_status_log e logar com logger.error
- **Evidência no HEAD:**
  - src/services/inventoryService.ts:122-130: await supabase.from("posicao_status_log").insert(logs) sem desestruturar { error }, ao contrário das linhas 30-33,57-60,84-87,117-120 do mesmo arquivo que checam e logam erro
  - src/services/inventoryService.ts:123-128: payload do log (posicao_id, status_novo, operador_id, motivo) ainda omite status_anterior
  - src/services/inventoryService.ts:122: log só é gravado 'if (operadorId)', embora o UPDATE da linha 115 (posicoes_estoque) aconteça sempre

### F431. F431 — gamificacaoService.checkConquistas faz INSERT por conquista no laço (N+1)

- **Fonte:** `docs/qa/03-ACHADOS.md:4501` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Loop ainda faz um insert por conquista, deveria acumular num array e usar um único `.insert(array)`.
  - Consulta de conquistas_definicoes (linha 53) continua sem `.eq("ativo", true)` e sem `.limit(500)`.
- **Evidência no HEAD:**
  - src/services/gamificacaoService.ts:53 — `const { data: definicoes } = await supabase.from("conquistas_definicoes").select("*");` sem `.eq("ativo", true)` nem `.limit(500)`
  - src/services/gamificacaoService.ts:69-87 — `for (const def of definicoes \|\| []) { ... if (conquistou) { await supabase.from("conquistas_usuarios").insert({...}); } }`, um `await` de insert individual dentro do laço
  - Grep repo-wide por `checkConquistas` só retorna a própria definição em src/services/gamificacaoService.ts:51 — segue sem consumidor (confirma impacto 'pequeno hoje' do achado, mas o defeito em si não foi tocado)
