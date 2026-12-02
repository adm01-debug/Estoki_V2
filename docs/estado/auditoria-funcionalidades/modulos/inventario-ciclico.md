# Inventário cíclico

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 5             | 9        | 2                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function counting-service (Serviço de Contagem)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:480` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Função inexistente; a contagem é feita direto do front no hook (src/hooks/useInventarioCiclico/index.ts:180-246), sem edge — o doc histórico (docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:480) segue descrevendo algo que não existe
- **Evidência no HEAD:**
  - ls -d supabase/functions/_count_: só cycle-count, inventory-count e integration-accounting; não há supabase/functions/counting-service/
  - grep 'counting-service' em src/ e supabase/: 0 ocorrências

### M2. Edge function cycle-count (Contagem Cíclica)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:479` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem lógica (stub que ecoa)
  - Sem chamador
  - Sem withLogging()
  - catch com 400 em vez de 500
  - Candidata a remoção (docs/agentes/edge-functions.md) — decisão do dono
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- supabase/functions/cycle-count: nenhum commit
  - supabase/functions/cycle-count/index.ts:13-16 cria client service_role e nunca o usa
  - supabase/functions/cycle-count/index.ts:17-25 só ecoa {success, function, timestamp, ...input} — stub sem acesso a inventario_ciclos/inventario_contagens

### M3. Componente de Execução de Contagem (ContagemExecution.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:473` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nada gera linhas 'pendente' de inventario_contagens ao iniciar ciclo — sem elas a tela fica vazia
  - Erros de leitura viram [] silenciosamente, nunca disparam toast de erro
  - registrarContagem/finalizarCiclo retornam false em vez de lançar — página mostra sucesso mesmo em falha
  - mapContagem não preenche produto_nome; quantidade_contada=0 vira undefined
  - Textos fora de i18n
- **Evidência no HEAD:**
  - grep 'ContagemExecution' em src/ e supabase/: 0 — o nome do doc não existe, mas a funcionalidade foi criada em src/pages/InventarioCicloDetalhe.tsx
  - src/routes/wmsRoutes.tsx:24 lazy import e :187-197 rota 'inventario/:id' (ProtectedRoute admin/supervisor) carregando InventarioCicloDetalhe
  - src/pages/InventarioCiclico.tsx:183-184 'Continuar' e 'Ver detalhes' navegam para /inventario/${id} (rota agora existe)

### M4. Página de Gestão de Inventário (Inventario.tsx)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:472` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Estado de erro do hook não é exibido na página (só desestruturado parcialmente)
  - Lista não atualiza após criar/iniciar/pausar ciclo — nenhuma chamada a refetch/fetchCiclos
  - Exclusão em lote é placeholder com toast fixo
  - Sem ação de cancelar ciclo
- **Evidência no HEAD:**
  - src/pages/Inventario.tsx não existe; /inventario carrega src/pages/InventarioCiclico.tsx (src/routes/wmsRoutes.tsx:23,175-186)
  - Detalhe agora existe: wmsRoutes.tsx:187-197 'inventario/:id' -> src/pages/InventarioCicloDetalhe.tsx; navegação em InventarioCiclico.tsx:183-184
  - finalizarCiclo passou a ser usado pela UI: InventarioCicloDetalhe.tsx:34,100,256-263

### M5. Schema Zod cycleCountFormSchema.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:118` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum formulário ou teste importa cycleCountFormSchema/cycleCountItemSchema/CycleCountFormData (código morto)
  - Caminho declarado no doc (src/schemas/) continua divergindo do real (src/lib/schemas/)
- **Evidência no HEAD:**
  - src/lib/schemas/cycleCountFormSchema.ts existe, inalterado (git diff 1412962 HEAD vazio)
  - grep -rln 'cycleCountFormSchema\|CycleCountFormData\|cycleCountItemSchema' src tests: só o próprio arquivo e src/lib/schemas/cycleCountSchema.ts (que define SEU PRÓPRIO cycleCountItemSchema, sem relação de import com cycleCountFormSchema.ts)
  - src/lib/schemas/index.ts:16 exporta './cycleCountSchema', NÃO exporta './cycleCountFormSchema' — o arquivo do doc continua fora do barrel de schemas

### M6. Status de ciclo de inventário: cancelado

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:489` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Criar cancelarCiclo no hook (update status='cancelado') e botão na UI
  - Tipos concorrentes com 'planejado' em src/types/inventario.ts:2 e StatusCicloCard.tsx:6 não batem com o enum do banco
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/types.ts:1 StatusCiclo inclui 'cancelado'; src/components/inventario/CicloCard.tsx:31 badge de cancelado
  - grep 'cancelado' em src/hooks/useInventarioCiclico, src/pages/InventarioCiclico.tsx, src/pages/InventarioCicloDetalhe.tsx: 0 — nenhuma função grava status 'cancelado'; só existe delete físico (src/hooks/useInventarioCiclico/index.ts:265-276)
  - src/types/inventario.ts:2 ainda define StatusCiclo concorrente com 'planejado' (arquivo hoje sem importador: grep "types/inventario['\"]" em src = 0)

### M7. Status de contagem: concluido e divergencia

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:497-498` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Só gera status real se já existir linha de inventario_contagens para a posição — nada cria essas linhas ao iniciar o ciclo (mesma causa raiz do idx 43/49)
  - Ramo de insert de registrarContagem ignora divergência, sempre grava 'concluido'
  - Tipo concorrente em src/types/inventario.ts diverge do enum real, sem importador (código morto)
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:195-200 registrarContagem define 'divergencia' ou 'concluido' usando divergenciaExcedeTolerancia com threshold de inventario_config (index.ts:19-35; useInventarioConfig.ts:51-60)
  - registrarContagem agora tem chamador: src/pages/InventarioCicloDetalhe.tsx:77, que também exibe os status (:23-28, :115-117, :237-248)
  - src/types/inventario.ts:4 StatusContagem concorrente ('em_contagem','conferido','divergente','ajustado') continua, porém sem importador

### M8. Status de contagem: pendente e em_andamento

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:495-496` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Gerar linhas 'pendente' (posições/produtos do escopo zona_alvo/tipo) ao iniciar o ciclo — RPC ou edge
  - Nenhum fluxo grava 'em_andamento' na contagem
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:112-135 iniciarCiclo só atualiza status/data_inicio do ciclo; não insere linhas 'pendente' por posição
  - grep de INSERT em inventario_contagens em supabase/: nenhuma migration/trigger/edge gera contagens; único gerador é scripts/seed-inventario-geral.cjs (produção, service_role)
  - grep 'em_andamento' no hook: só index.ts:117 (status do ciclo); nenhum código grava 'em_andamento' em inventario_contagens

### M9. Tabela inventario_ciclos (Ciclos de inventário)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:981` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem GRANT explícito na migration (depende de default privileges — NÃO VERIFICADO em produção)
  - Policy SELECT USING (true) continua: qualquer autenticado do mesmo tenant lê todos os ciclos, embora a rota seja só admin/supervisor
  - Policies efetivas em produção (pg_policies) NÃO VERIFICADAS
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:111 CREATE TABLE, :219 ENABLE RLS, :272-274 policy SELECT USING (true) para authenticated
  - grep 'can view inventory cycles' em supabase/migrations: só a criação (:272) — nunca dropada
  - supabase/migrations/20260619151639_16c56f29-0f9d-46ca-8897-dbbb2a087fc2.sql:7-12 policy FOR ALL has_role(admin\|supervisor)

### M10. Tabela inventario_contagens (Contagens de inventário)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:982` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - GRANT explícito ainda ausente na migration para inventario_contagens
  - Policy de UPDATE por operador ainda sem WITH CHECK e não cobre INSERT
  - Efetividade da RLS em produção permanece NÃO VERIFICADO (rls-audit é estático, leitura feita só nas migrations)
- **Evidência no HEAD:**
  - src/pages/InventarioCicloDetalhe.tsx:77 agora chama registrarContagem(contagem.ciclo_id, contagem.posicao_id, qty) a partir de um input de UI (handleRegistrar, linhas 66-91), com loading (loadingContagens) e toast de erro/sucesso — arquivo não existia no commit 1412962 (git cat-file -e 1412962:src/pages/InventarioCicloDetalhe.tsx falha)
  - rota /inventario/:id -> src/pages/InventarioCicloDetalhe.tsx confirmada em base_fatos_head.md:56 (prot=True)
  - commit que introduziu a tela: 5088aff 'fix(rotas): conferencia recebimento e detalhe inventario ciclico (F013/F026) (#195)' (git log --follow)

### M11. adjust-inventory grava em ajustes_inventario inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:134` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela ajustes_inventario não existe em nenhuma migration — o insert em :66 segue causando erro 500 sem rollback do update em estoque_posicao
  - Sem withLogging()
  - Sem chamador no frontend
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts sem diff entre 1412962 e HEAD (git diff vazio)
  - index.ts:66-74 continua inserindo em .from("ajustes_inventario")
  - grep -rl 'ajustes_inventario' supabase/migrations/ src/integrations/supabase/types.ts: zero resultados — tabela continua inexistente
