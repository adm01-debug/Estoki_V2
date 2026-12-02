# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Picking

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 5                  | 3        | 5          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F120. F120 - Lista de picking sem filtro de status e sem limite

- **Fonte:** `docs/qa/03-ACHADOS.md:1196` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .in('status', [...]) no servidor
  - Sem .limit(500) (convenção do projeto) na query de tarefas
- **Evidência no HEAD:**
  - src/features/picking/services/pickingService.ts:6-17 — getTasks continua `.eq('tipo','separacao').order('prioridade', {ascending:false})` sem filtro de status e sem `.limit()`
  - src/features/picking/pages/PickingPage.tsx:52-58 — descarte de tarefas concluídas continua feito no cliente (`filteredTasks = tasks.filter(t => t.status !== 'concluida' && ...)`)

### F121. F121 — Picking sem isolamento por filial

- **Fonte:** `docs/qa/03-ACHADOS.md:1205` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma policy RESTRICTIVE por filial (warehouse_id) foi criada em tarefas — só existe isolamento por tenant_id, que é um eixo diferente
  - pickingService.getTasks não recebe nem aplica warehouse_id/filial ativa do usuário
- **Evidência no HEAD:**
  - supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:41 — só cria índice idx_tarefas_warehouse, nenhuma policy nova
  - supabase/migrations/20260315152726_5575178e-04b4-45fe-a25c-7f5b3ca49077.sql:53-57 — policy de SELECT em tarefas continua USING (true), sem filtro de warehouse_id
  - src/features/picking/services/pickingService.ts:6-17 — getTasks() só filtra .eq("tipo","separacao"), sem .eq warehouse_id/filial

### F122. F122 — Onda de separação não se conecta a nenhuma tarefa de picking

- **Fonte:** `docs/qa/03-ACHADOS.md:1214` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - "Iniciar onda" não gera tarefas tipo=separacao com onda_id preenchido (Ondas.tsx:131-143)
  - total_tarefas/tarefas_concluidas de ondas_separacao não são recalculados em nenhum lugar
  - picking-optimize (supabase/functions/picking-optimize) não tem chamador em src/
- **Evidência no HEAD:**
  - grep -rn "onda_id" src/ supabase/functions/ só retorna src/integrations/supabase/types.ts:5006,5033,5060,5081-5082 (tipo gerado) — zero leitor/escritor real
  - src/pages/Ondas.tsx:131-143 — handleIniciar faz só UPDATE em ondas_separacao (status/data_inicio), não gera tarefas com onda_id
  - src/components/ondas/NovoOndaDialog.tsx:75 — total_tarefas continua fixo em 0 na criação da onda

### F123. F123 — Picking ignora lote e validade (FIFO/FEFO)

- **Fonte:** `docs/qa/03-ACHADOS.md:1223` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Geração de tarefas ainda não grava lote_id escolhido por FEFO (tabela tarefas sem essa coluna)
  - PickingPage.tsx (linhas 109-246) não mostra lote/validade ao operador para conferência
  - useFEFO.ts/useFIFO.ts continuam sem nenhum consumidor
- **Evidência no HEAD:**
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:96-109 — concluir_tarefa_picking agora resolve a linha de estoque com ORDER BY data_validade NULLS LAST (FEFO) antes de debitar
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:133-138 — debita lotes.quantidade_atual do lote resolvido
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:152-160 — grava lote_id em rastreamento_historico (rastreabilidade de saída)

### F282. F282 — Validação de scan aceita o código da posição (e o literal '---') como se fosse o produto

- **Fonte:** `docs/qa/03-ACHADOS.md:2909` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma separação em dois passos (validar posição vs. validar produto); código da posição e o literal '---' continuam aceitos como se fossem o produto
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:70-78 — array `candidates` ainda inclui `activeTask.posicao_origem_codigo`
  - src/features/picking/services/pickingService.ts:29 — `posicao_origem_codigo: (t.posicao_origem as any)?.codigo \|\| "---"` continua como fallback literal

### F283. F283 — Quantidade 0 fecha a tarefa sem registrar evento; decimal estoura no banco

- **Fonte:** `docs/qa/03-ACHADOS.md:2918` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Nenhuma validação de número inteiro no front (PickingPage.tsx:219-227) nem na RPC concluir_tarefa_picking; quantidade decimal é aceita e silenciosamente arredondada ao gravar em tarefas.quantidade_executada (coluna INTEGER), substituindo o erro original por corrupção silenciosa de dado em vez de bloquear a entrada
- **Evidência no HEAD:**
  - src/features/picking/services/pickingService.ts:33-65 — `updateTaskStatus` para status='concluida' agora chama a RPC `concluir_tarefa_picking` (não mais UPDATE direto com guarda `&& qty`); mantém `if (!qty) throw new Error(...)` no front antes de chamar a RPC
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:48-82 — a RPC `concluir_tarefa_picking(p_tarefa_id UUID, p_quantidade NUMERIC, ...)` faz `IF p_quantidade IS NULL OR p_quantidade <= 0 THEN RAISE EXCEPTION 'Quantidade inválida'` antes de qualquer gravação, e insere o evento em `eventos_picking` (linhas 136-146) na mesma transação do UPDATE de status — não há mais caminho que feche a tarefa se
  - git log (commit eae0208, PR #197 'fix(picking): RPC transacional para iniciar/concluir e baixar estoque (F021/F022)') introduziu essa RPC
- **Contestação adversarial mudou o status:** O caminho que fechava a tarefa com quantidade 0 sem registrar evento está de fato bloqueado: front (PickingPage.tsx:88 `if (isNaN(qty) \|\| qty <= 0)` e :237 `disabled={!confirmQty \|\| ...}`) e a RPC concluir_tarefa_picking (migrations/20261123100000_WMS_picking_rpc.sql:83-85 `IF p_quantidade IS NULL OR p_quantidade <= 0 THEN RAISE EXCEPTION`) impedem isso. Porém o 'decimal estoura no banco' do a

### F284. F284 — Lock otimista existe no banco e é ignorado pelo código (last-write-wins)

- **Fonte:** `docs/qa/03-ACHADOS.md:2927` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Coluna version permanece infraestrutura morta no código: não é lida em getTasks (src/features/picking/services/pickingService.ts:6-30) nem usada em nenhum .eq()
  - Transições fora de iniciar/concluir (ex. cancelar, pickingService.ts:68-70) continuam sem qualquer proteção de concorrência
- **Evidência no HEAD:**
  - supabase/migrations/20261123100000_WMS_picking_rpc.sql:48,69-74 — `concluir_tarefa_picking` faz `SELECT ... FROM public.tarefas WHERE id=p_tarefa_id AND status='em_andamento' AND (operador_id=auth.uid() OR has_role(...)) FOR UPDATE`; uma segunda chamada concorrente bloqueia até a primeira comitar e então falha com `RAISE EXCEPTION 'Tarefa não encontrada ou não está em andamento'` porque o status j
  - src/features/picking/services/pickingService.ts:63-65 — o caminho genérico ('demais transições, ex. cancelar') ainda faz `supabase.from("tarefas").update(updates).eq("id", taskId)` sem filtrar por `version`
  - A coluna `version` e o trigger `trg_tarefas_version` continuam sem nenhum uso no código (grep por `.eq("version"` em src/: zero ocorrências)

### F410. F410 - lista de picking mostra tarefas canceladas/bloqueadas como pendentes e não destaca prioridade urgente

- **Fonte:** `docs/qa/03-ACHADOS.md:4281` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Filtrar por status in ('pendente','atribuida','em_andamento')
  - Rotular o badge pelo status real da tarefa
  - Trocar a comparação 'critica' por 'urgente' no mapa de destaque de prioridade
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:53-58 (filteredTasks) ainda só exclui status 'concluida' (t.status !== "concluida"), não filtra os demais status não-pendentes do enum status_tarefa
  - src/features/picking/pages/PickingPage.tsx:291-298 ainda compara task.prioridade === "critica" (valor que não existe no enum prioridade_tarefa = baixa\|media\|alta\|urgente) para o destaque visual
  - src/features/picking/pages/PickingPage.tsx:301 ainda imprime o texto fixo 'Pendente' no badge, independente do status real da tarefa
