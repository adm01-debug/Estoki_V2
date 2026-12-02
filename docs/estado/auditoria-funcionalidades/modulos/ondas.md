# Ondas de separação

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 2             | 11       | 5                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Componente Planejamento de Ondas (src/components/ondas/WavePlanning.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:377` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum componente de planejamento de ondas existe
  - useWaveManagement.ts e os novos waveSchema.ts/waveFormSchema.ts continuam código morto, sem chamador
- **Evidência no HEAD:**
  - find src -iname '_wave_' -type f só retorna src/hooks/useWaveManagement.ts, src/lib/schemas/waveSchema.ts, src/lib/schemas/waveFormSchema.ts — nenhum componente WavePlanning.tsx
  - grep -rn 'useWaveManagement' src/ só encontra a própria declaração em src/hooks/useWaveManagement.ts — hook continua sem importador (código morto)
  - src/lib/schemas/waveSchema.ts e waveFormSchema.ts são novos desde 1412962 mas também sem importador fora de si mesmos e do barrel src/lib/schemas/index.ts (que também não é importado por nada que use 'wave')

### M2. Edge function wave-cancel (Cancelar Onda)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:386` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Continua stub: não altera ondas_separacao.status para 'cancelada'
  - Sem withLogging; Zod genérico; sem chamador; UI (src/pages/Ondas.tsx) não oferece ação de cancelar onda
- **Evidência no HEAD:**
  - supabase/functions/wave-cancel/index.ts lido na íntegra (29 linhas): continua apenas validando GenericPayloadSchema e retornando {success:true, function:'wave-cancel', ...v.data} sem nenhuma chamada a supabase.from(...)
  - git log --oneline 1412962..HEAD -- supabase/functions/wave-cancel retorna vazio (zero commits desde a auditoria antiga)
  - nenhum chamador encontrado em src/, migrations, outras edges, tests, .github

### M3. Edge function wave-create (Criar Onda)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:383` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Edge function wave-create não existe; criação de onda continua insert direto do front
- **Evidência no HEAD:**
  - ls -d supabase/functions/wave* ainda lista só wave-cancel, wave-merge, wave-optimize, wave-planning, wave-release, wave-split — sem wave-create
  - src/components/ondas/NovoOndaDialog.tsx:69 ainda faz supabase.from('ondas_separacao').insert([...]) direto do cliente (criação continua sem edge function)

### M4. Edge function wave-merge (Mesclar Ondas)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:387` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub sem lógica de mesclagem; sem withLogging; Zod genérico; sem chamador
- **Evidência no HEAD:**
  - supabase/functions/wave-merge/index.ts lido na íntegra (29 linhas): mesma estrutura stub, só ecoa {success:true, function:'wave-merge', ...v.data}
  - git log --oneline 1412962..HEAD -- supabase/functions/wave-merge retorna vazio
  - sem chamador encontrado

### M5. Edge function wave-split (Dividir Onda)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:388` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub sem lógica de divisão; sem withLogging; Zod genérico; sem chamador
- **Evidência no HEAD:**
  - supabase/functions/wave-split/index.ts lido na íntegra (29 linhas): mesma estrutura stub, só ecoa {success:true, function:'wave-split', ...v.data}
  - git log --oneline 1412962..HEAD -- supabase/functions/wave-split retorna vazio
  - sem chamador encontrado

### M6. Edge function wave-optimize (Otimizar Onda) com TSP de _shared/tsp.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:389; docs/PLANO_MELHORIAS_2026.md:24` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Coluna ondas_separacao.pedidos_ids continua inexistente nas migrations
  - Update com status:'otimizada' continua fora do enum status_onda
  - Sem withLogging
  - Sem chamador real (UI de Ondas não invoca wave-optimize)
- **Evidência no HEAD:**
  - supabase/functions/wave-optimize/index.ts lido na íntegra: ainda lê .from('ondas_separacao').select('pedidos_ids') (linha ~33) — coluna inexistente (grep 'pedidos_ids' em supabase/migrations/ sem resultado); ainda faz update status:'otimizada' (linha ~79), fora do enum status_onda ('pendente','em_andamento','concluida','cancelada' — supabase/migrations/20251216160741_...sql:2); ainda sem import de
  - nenhum chamador encontrado para 'wave-optimize' em src/, migrations, outras edges, tests, .github
  - .github/workflows/qa.yml:112 agora roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' (inclui tsp_test.ts) e qa.yml:201/212 barram a PR se esse step falhar — RESOLVE a lacuna antiga 'tsp_test.ts não é executado por nenhum runner de CI'

### M7. Edge function wave-plan (Planejar Onda)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:384` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome continua divergente (wave-planning, não wave-plan)
  - Tabelas/coluna picking_waves e orders.wave_id continuam ausentes nas migrations — função falharia em runtime
  - Não opera sobre ondas_separacao (tabela real da UI)
  - Sem chamador em src/, migrations, outras edges, tests ou .github
- **Evidência no HEAD:**
  - git log --oneline 1412962..HEAD -- supabase/functions/wave-planning retorna vazio: nenhum commit tocou o arquivo desde a auditoria antiga
  - grep -rn 'picking_waves' supabase/migrations/ e grep -rn 'wave_id' supabase/migrations/ ainda sem nenhum resultado (exit 1) — tabela/coluna continuam inexistentes
  - supabase/functions/wave-planning/index.ts ainda usa GenericPayloadSchema (sem Zod específico) e lê/grava em picking_waves/orders.wave_id, não em ondas_separacao

### M8. Edge function wave-release (Liberar Onda)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:385` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabelas picking_waves, pick_lists, pick_list_items e coluna orders.wave_id continuam ausentes das migrations
  - Não opera sobre ondas_separacao
  - Sem withLogging; Zod genérico; sem chamador
- **Evidência no HEAD:**
  - supabase/functions/wave-release/index.ts (108 linhas) lido na íntegra: ainda usa picking_waves (linha 30), insere em pick_lists (linha ~76) e pick_list_items (linha ~84), e faz orders.update por wave_id (linha ~97)
  - grep -rn 'picking_waves\\|pick_lists\\|pick_list_items\\|wave_id' em supabase/migrations/ continua sem resultado (exit 1)
  - nenhum caller encontrado para 'wave-release' fora da própria pasta

### M9. Enum onda de picking: pendente\|em_andamento\|concluida\|cancelada

- **Fonte:** `docs/agentes/regras-dominio.md:23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Tabela ainda é ondas_separacao, não ondas_picking
  - UI ainda só dispara transição para em_andamento
- **Evidência no HEAD:**
  - supabase/migrations/20251216160741_32595229-5a1f-47ac-b397-6f6efefc149e.sql:2 CREATE TYPE public.status_onda AS ENUM ('pendente','em_andamento','concluida','cancelada')
  - mesma migration :20 ondas_separacao.status status_onda DEFAULT 'pendente'
  - src/pages/Ondas.tsx:43-54 statusConfig com os 4 status; Ondas.tsx:135 só transiciona para em_andamento (sem ação para concluida/cancelada)

### M10. Gestão / picking por ondas

- **Fonte:** `README.md:21 \| README_PT.md:21; docs/agentes/regras-dominio.md:12` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma tela grava onda_id em tarefas: progresso de onda continua sem sentido real
  - Sem ação de concluir/cancelar onda na UI
  - RLS ainda bloqueia operador (só admin/supervisor), rota sem restrição de papel
  - Edges wave-* seguem sem chamador no front
  - Sem GRANT explícito para ondas_separacao
- **Evidência no HEAD:**
  - grep onda_id src/ só aparece em src/integrations/supabase/types.ts (gerado); nenhum código grava tarefas.onda_id
  - src/pages/Ondas.tsx: só existe handleIniciar (linha 131) e onClick em linha 362; não há handleConcluir/handleCancelar nem botões para esses estados, embora statusConfig (linhas 53-54) declare 'concluida' e 'cancelada'
  - supabase/migrations/20260317222315_*.sql:237-241 'Admins and supervisors can manage waves' — RLS de ondas_separacao continua restrita a admin/supervisor, enquanto rota /ondas é protegida sem allowedRoles (base_fatos_head.md linha 67)

### M11. Schema Zod específico para waves

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem WaveSchema compartilhado em _shared/schemas.ts usado pelas edges wave-*
  - Os novos src/lib/schemas/wave*.ts são código morto, não usados por nada
- **Evidência no HEAD:**
  - grep -n 'wave\|Wave' supabase/functions/_shared/schemas.ts não retorna nada — nenhum WaveSchema compartilhado
  - wave-cancel/merge/split/planning/release continuam usando GenericPayloadSchema; só wave-optimize/index.ts:8-14 tem BodySchema Zod específico (wave_id, order_ids, seeds)
  - src/lib/schemas/waveSchema.ts e waveFormSchema.ts são novos desde 1412962, mas são schemas de frontend para um modelo fictício diferente (campos wave_number/status planning-ready-released, picking_waves-like) e não têm nenhum importador fora de si mesmos/barrel — não alimentam nenhuma edge function nem resolvem a lacuna original

### M12. Schema Zod waveFormSchema.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:117` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Schema continua sem nenhum importador: NovoOndaDialog grava sem validação via waveFormSchema
- **Evidência no HEAD:**
  - src/lib/schemas/waveFormSchema.ts:12 export const waveFormSchema continua em src/lib/schemas (não src/schemas)
  - grep -rn waveFormSchema src/ (excluindo o próprio arquivo) = 0 resultados
  - src/components/ondas/NovoOndaDialog.tsx:69 grava direto supabase.from('ondas_separacao').insert([...]) sem importar/usar waveFormSchema

### M13. Status de onda `concluida` e `cancelada`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:397-398` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum caminho (UI, trigger ou edge function) leva uma onda a 'concluida' ou 'cancelada'
  - Contador 'Concluídas' permanece sempre 0
- **Evidência no HEAD:**
  - src/pages/Ondas.tsx:135 só grava .update({status:'em_andamento', ...}) — nenhuma ação na UI grava 'concluida' ou 'cancelada'
  - grep 'cancelada\|concluida' em src/components/ondas/ só acha o campo não relacionado 'tarefas_concluidas' em NovoOndaDialog.tsx:76
  - wave-cancel (supabase/functions/wave-cancel/index.ts) continua stub, não grava no banco (ver idx 57)

### M14. Tabela ondas_separacao (Ondas de picking)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:977` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - GRANT explícito ainda ausente
  - Policy de SELECT ainda USING(true) para qualquer authenticated dentro do tenant
  - Estado real das policies em produção permanece NÃO VERIFICADO
- **Evidência no HEAD:**
  - grep -rn 'GRANT.*ondas_separacao' supabase/migrations/ continua sem resultado — nenhum GRANT explícito
  - supabase/migrations/20260315152726_5575178e-04b4-45fe-a25c-7f5b3ca49077.sql:65-68 SELECT TO authenticated USING (true) permanece ativo, texto idêntico ao da auditoria antiga
  - supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:238-243 ainda restringe só o FOR ALL (escrita) a admin/supervisor, não o SELECT

### M15. wave-planning usa picking_waves inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:183` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela picking_waves continua inexistente: função quebra em runtime
  - Insert continua ignorando erro (falha silenciosa)
  - Sem chamador em nenhuma camada
- **Evidência no HEAD:**
  - supabase/functions/wave-planning/index.ts:96 '.from("picking_waves")'
  - grep -rln picking_waves supabase/migrations/*.sql = 0 (nenhum CREATE TABLE picking_waves)
  - wave-planning/index.ts:94-95 'const { data: savedWave } = await supabase...insert(...)' — error não é capturado, falha continua silenciosa

### M16. wave-release usa pick_list_items, pick_lists, picking_waves inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:184` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As 3 tabelas (picking_waves, pick_lists, pick_list_items) continuam inexistentes nas migrations — função quebra em runtime real
  - Validação ainda é genérica (GenericPayloadSchema/z.record), sem schema específico para wave_id/released_by
  - Sem withLogging
  - Sem chamador em nenhum lugar do repo
- **Evidência no HEAD:**
  - supabase/functions/wave-release/index.ts:30,93 '.from("picking_waves")'; :72 '.from("pick_lists")'; :84 '.from("pick_list_items")' — as 3 tabelas continuam inexistentes (grep -rln 'pick_lists\|pick_list_items' supabase/migrations/*.sql = 0)
  - wave-release/index.ts:16-18 agora VALIDA o corpo com GenericPayloadSchema antes de ler wave_id/released_by (diferente da evidência antiga que dizia 'schema importado e não usado') — melhoria pontual, mas validação ainda é genérica (z.record), não específica para wave_id/released_by
  - grep -rln wave-release src/ .github/ supabase/migrations/ = 0 (continua sem chamador)
