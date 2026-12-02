# Pendências, inventário de QA e trechos novos dos documentos

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 293           | 154      | 188               | 96               |

Itens de `docs/pendencias/*`, `docs/qa/01-INVENTARIO.md`, `supabase/functions/README.md`, `scripts/diag/README.md` e das linhas acrescentadas desde 20/11 em `ESTADO_ATUAL.md`, `docs/PLANO_MELHORIAS_2026.md`, `docs/agentes/*` e `docs/estado/EVIDENCIAS.md`.

### BANCO-01#11. BANCO-01#11 — BANCO-01#11 — boleto-generate usa tabela boletos inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - tabela public.boletos não existe
  - sem chamador em src/, outra edge, migration com cron ou workflow
- **Evidência no HEAD:**
  - supabase/functions/boleto-generate/index.ts:65 — .from("boletos")
  - .edges-tabelas-baseline.json:10 — "boletos": ["boleto-generate"]
  - src/integrations/supabase/types.ts — sem bloco "boletos: {"

### BANCO-01#15. BANCO-01#15 — BANCO-01#15 — cleanup-sessions usa 5 tabelas inexistentes

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma das 5 tabelas existe
  - sem chamador e sem cron/job agendado
- **Evidência no HEAD:**
  - supabase/functions/cleanup-sessions/index.ts:34,40 (.from("user_sessions")), :49 (.from("temp_tokens")), :58 (.from("temp_files")), :67 (.from("cache_entries")), :75 (.from("cron_logs"))
  - .edges-tabelas-baseline.json:11,13,36,37,39 — cache_entries, cron_logs, temp_files, temp_tokens, user_sessions ainda listadas como quebradas para cleanup-sessions
  - src/integrations/supabase/types.ts — nenhuma das 5 tabelas existe

### BANCO-01#17. BANCO-01#17 — BANCO-01#17 — create-sales-order usa tabela sales_orders inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - tabela public.sales_orders não existe
  - sem chamador
- **Evidência no HEAD:**
  - supabase/functions/create-sales-order/index.ts:24 — .from("sales_orders")
  - .edges-tabelas-baseline.json:31 — "sales_orders": ["create-sales-order"]
  - src/integrations/supabase/types.ts — sem bloco "sales_orders: {"

### BANCO-01#29. BANCO-01#29 — BANCO-01#29 — "outras 37 seguem sem deploy" (conta não fecha)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:7` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 20 removidas − 1 (create-lot voltou) = 19, não 37; inconsistência nunca corrigida no doc
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:7 — "As outras 37 seguem sem deploy." (texto igual ao HEAD, lido agora)
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5-6 — lista original tem 20 funções; apenas create-lot é citada como tendo voltado

### BANCO-01#4. BANCO-01#4 — BANCO-01#4 — adjust-inventory usa .from('ajustes_inventario') inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - O insert em ajustes_inventario (linhas 66-80) falha sempre (relation does not exist); o resto da função (update/insert em estoque_posicao, linhas 32-63) funciona isoladamente
  - Mesmo trocando para ajustes_estoque, falta preencher operador_id (NOT NULL) — correção não é trivial de uma linha
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts:67 — `.from("ajustes_inventario")` (insert de log do ajuste)
  - grep -rln 'ajustes_inventario' supabase/migrations/*.sql → 0 resultados — a tabela não existe em nenhuma migration
  - supabase/migrations/20260512184350_7521ec5d-dede-4abe-af59-a1a559379106.sql:2 — existe `public.ajustes_estoque` (nome parecido, colunas quase idênticas: produto_id, posicao_id, quantidade_anterior, quantidade_nova, diferenca, motivo, lote_id), que é provavelmente a tabela que deveria ter sido usada

### BANCO-01#5. BANCO-01#5 — BANCO-01#5 — ai-classification usa .from('ai_logs') inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - O `.catch(() => {})` torna o erro não-fatal (a classificação principal responde 200 mesmo com o insert falhando), mas o log de auditoria nunca é gravado — o defeito citado no achado continua presente no código, apenas silenciado
- **Evidência no HEAD:**
  - supabase/functions/ai-classification/index.ts:106-114 — `.from("ai_logs").insert({...}).catch(() => {})`
  - grep -rln 'ai_logs' supabase/migrations/*.sql src/ → 0 resultados em todo o repo — tabela não existe e não é usada em nenhum outro lugar
  - grep -rln 'ai-classification' src/ supabase/migrations/*.sql → 0 resultados — função sem caller

### BANCO-01#9. BANCO-01#9 — BANCO-01#9 — backup-database usa tabela backups inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Correção de precisão: a linha 39 é `supabase.storage.from("backups")` (bucket de Storage), não um `.from()` de tabela do schema public como nos demais achados BANCO-01 — a falha não é 'relation does not exist' e sim o bucket de Storage não existir
  - Bug adicional: o upload (linhas 38-43) não verifica erro algum — se a chamada de storage falhar (bucket ausente), a função ainda retorna `success: true` (linha 47), mascarando a falha
  - public.backups (tabela) de fato não existe em nenhuma migration nem em src/integrations/supabase/types.ts; sem chamador no repo
- **Evidência no HEAD:**
  - supabase/functions/backup-database/index.ts:39 — .from("backups")
  - .edges-tabelas-baseline.json:9 — "backups": ["backup-database"] (guarda de teste ainda lista como quebrada)
  - src/integrations/supabase/types.ts — não há bloco "backups: {" em Tables (tabela não existe no banco real)

### BASE#29. BASE#29 — BASE#29 — Páginas órfãs → 35 órfãs → CONFIRMADO

- **Fonte:** `docs/pendencias/_linha-de-base.md:48` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não refiz a varredura completa dos 92 arquivos de página contra todas as rotas (aceitei o resultado do índice); validei apenas o único candidato remanescente citado (OperationalMonitorPage), que de fato tem consumidor real
- **Evidência no HEAD:**
  - Script próprio: mapeei os 92 arquivos de página em src/pages/** + src/features/_/pages/\** (excl. **tests**) contra todos os `import("...")` dinâmicos de src/App.tsx + src/routes/_.tsx (publicRoutes, adminRoutes, analyticsRoutes, featureRoutes, wmsRoutes) — resultado: 91 referenciados diretamente
  - O único candidato restante, src/features/analytics/pages/OperationalMonitorPage.tsx, É consumido indiretamente via src/pages/DashboardOperacional.tsx:1-2 ('import OperationalMonitorPage ...; export default OperationalMonitorPage;'), que por sua vez É importado pela rota /monitor em wmsRoutes/publicRoutes
  - Logo: 0 páginas órfãs reais no HEAD atual

### EA-03#2. EA-03#2 — EA-03#2 — cron-weekly/alertas dependem de decisão/retenção (ainda não agendados)

- **Fonte:** `ESTADO_ATUAL.md:25` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Não verificado se cron.job em produção tem algo com esse nome criado manualmente fora de migration (leitura de banco vedada nesta tarefa).
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:25 — 'cron-weekly/alertas dependem de decisão/retenção (ainda não agendados)'
  - grep -rn "cron-weekly" supabase/migrations/ — nenhum resultado: nenhuma migration agenda cron.schedule com jobname citando cron-weekly
  - supabase/functions/cron-weekly/ não aparece entre os chamadores de cron.schedule em nenhuma das 9 migrations listadas em base_fatos_head.md:217

### EA-06#1. EA-06#1 — EA-06#1 — documentação defasada: 'este documento atualizado' — RESOLVIDO

- **Fonte:** `ESTADO_ATUAL.md:28` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - A corroboração via commit #409 (fora do HEAD 37217c6 auditado) não pôde ser lida nesta checkout; a conclusão já se sustenta só com a evidência interna do HEAD (145 commits sem atualização do doc).
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:28 — marca o próprio risco de documentação defasada como RESOLVIDO ('este documento atualizado')
  - git log -1 -- ESTADO_ATUAL.md → commit 4f1a984 (2026-11-21T11:17:17-03:00, 'docs: DOC-01 executado'): o arquivo não foi tocado desde então
  - git log --oneline 4f1a984..HEAD -- supabase/functions supabase/migrations src → 145 commits no HEAD que alteraram functions/migrations/src depois de 21/11 sem refletir em ESTADO_ATUAL.md (ex.: 20 stubs de edge corrigidos #366, reports reescrito, notify-user corrigido #367, 6 funções reconectadas #368, policies EST01 #169/20261121210700, hardening de RLS/EXECUTE anon #336-#351, replicação de catálo

### EA-09#1. EA-09#1 — EA-09#1 — 47 Math.random · 11 TODO · 10 MOCK em src/; AGUARDANDO triagem (QUAL-01)

- **Fonte:** `ESTADO_ATUAL.md:31` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - A classificação ocorrência-a-ocorrência de 'uso legítimo vs. que precisa de determinismo' não foi refeita nesta tarefa (só contagem); QUAL-01 já tratou isso em 21/11.
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:31 — '47 Math.random · 11 TODO · 10 MOCK em src/ ... AGUARDANDO triagem (QUAL-01 no backlog)'
  - docs/pendencias/QUAL-01-mathrandom-todo-mock.md:4,11 — já no mesmo dia (21/11) recontou para 'Math.random 28 arquivos (55+ chamadas) ... TODO/FIXME 0 ... MOCK ~9 arquivos' e marcou 'Estado: ✅ TRIADO', contradizendo o 'AGUARDANDO' do ESTADO_ATUAL.md
  - Recontagem no HEAD 37217c6: grep -rl 'Math\.random' src/ (excluindo **tests**/.test./.spec./.stories) = 23 arquivos / 38 ocorrências; grep -rn 'TODO\\|FIXME' src/ (mesmo filtro) = 0; grep -rli 'mock' src/ (mesmo filtro) = 2 arquivos (src/types/test-modules.d.ts, src/test/setup.tsx — infraestrutura de teste, não mock de negócio)

### EA-10#1. EA-10#1 — EA-10#1 — 0 tabelas sem referência em código (OBSOLETO)

- **Fonte:** `ESTADO_ATUAL.md:32` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Não verificado se essas 5 tabelas são referenciadas via SQL dinâmico/RPC não capturado por grep textual simples (baixa probabilidade, mas não é prova absoluta de ausência de uso).
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts:2145 (ip_whitelist), :2285 (login_attempts), :3491 (produtividade_operador), :3755 (quality_inspections), :4157 (regras_ponto_pedido) — 5 tabelas declaradas no schema atual
  - grep -rl -F '"<tabela>"'/"'<tabela>'" em src/ e supabase/functions/ para as 95 tabelas de types.ts: as 5 acima retornam 0 arquivos
  - supabase/migrations/20260404160950_...sql:88-91 (ip_whitelist só em RLS/policy), 20260404160346_...sql:9 (login_attempts só em comentário de migration), 20260317222315_...sql:213-220 (produtividade_operador só em policy), 20260619145956_...sql:34-44 (quality_inspections só em policy), 20251216161138_...sql:56-95 (regras_ponto_pedido: CREATE TABLE + RLS + policy, nunca um .from() em código)

### EA-NUM#12. EA-NUM#12 — EA-NUM#12 — PR #139 aberta aguardando aprovação regra 8

- **Fonte:** `ESTADO_ATUAL.md:43-44` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Claim está desatualizado: o estado real em HEAD é 'mergeada', não 'aberta aguardando aprovação regra 8'
- **Evidência no HEAD:**
  - github_get_pull_request #139: state=closed, merged=true, merged_at=2026-11-21T14:24:52Z, merge_commit_sha=7b250a1c624598601692ec0853582fd4753d7cfd — a PR NÃO está aberta nem aguardando aprovação: já foi mergeada
  - ESTADO_ATUAL.md:43-44 (afirmação verificada) vs. realidade no GitHub em 29/11/2026 (HEAD 37217c6)

### EA-PEND#11. EA-PEND#11 — EA-PEND#11 — roadmap Q1–Q4 2025 a reconciliar

- **Fonte:** `ESTADO_ATUAL.md:49` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma reconciliação do roadmap com o backlog real (docs/pendencias/_ordem.md) foi feita; arquivo continua com datas de 2025
- **Evidência no HEAD:**
  - docs/ROADMAP.md:7-16 — ainda planeja 'Q1 2025 / Janeiro / Fevereiro' sem nenhuma referência a 2026
  - git log -p -1 -- docs/ROADMAP.md → commit 52b02f6 (12/11/2026), autor dependabot[bot], mensagem 'build(deps): bump @tanstack/react-query...' — o arquivo foi (re)criado nesse commit só como efeito colateral de um bump de dependência, sem reconciliar datas
  - ESTADO_ATUAL.md:171 — já registra 'docs/ROADMAP.md planeja Q1–Q4 2025. Hoje é agosto de 2026: o roadmap está vencido'; hoje é 29/11/2026 e nada mudou

### EF#10. EF#10 — EF#10 — 207/247 importam _shared/schemas.ts ou _shared/validation.ts

- **Fonte:** `docs/agentes/edge-functions.md:42` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Divergência de 22 funções frente ao número citado no doc
- **Evidência no HEAD:**
  - grep -rlE "_shared/(schemas\|validation)" supabase/functions --include=index.ts \| wc -l → 185 (de 247), não 207
  - grep -rl "_shared/validation" ... → 0 arquivos; todos os 185 importam só `_shared/schemas.ts`
  - docs/agentes/edge-functions.md:42

### EF#12. EF#12 — EF#12 — 36/247 casam auth.getUser ou Authorization no texto

- **Fonte:** `docs/agentes/edge-functions.md:45` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - docs/agentes/edge-functions.md:45 precisa de atualização (50, não 36)
- **Evidência no HEAD:**
  - grep -lE "auth\.getUser\|Authorization" supabase/functions --include=index.ts \| wc -l → 50 (de 247), não 36
  - docs/agentes/edge-functions.md:45

### EF#6. EF#6 — EF#6 — "as outras 247 funções herdam verify_jwt=true"

- **Fonte:** `docs/agentes/edge-functions.md:33` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Correção sobre o item original: são 14 funções com verify_jwt=false, não 13 — nem o comentário do próprio config.toml:6 ("13 das 94 funcoes") bate com a contagem real de 14 abaixo dele; a matemática correta é 247-14=233, não 247-13=234
- **Evidência no HEAD:**
  - supabase/config.toml:18-58 — tem 13 blocos `verify_jwt = false` (alert-expiration, carrier-track, nfe-import, previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr, send-email-alert, stock-alert, webauthn-auth-options, webauthn-auth-verify, webauthn-register-options, webauthn-register-verify), não só os 2 que o bloco de código de edge-functions.md:23-31 mostra
  - supabase/config.toml:6 — comentário do próprio arquivo diz "13 das 94 funcoes publicadas rodam com verify_jwt = false"
  - docs/agentes/edge-functions.md:33 — afirma "Só isso [reorder-check e stock-alert]. Logo: as outras 247 funções herdam verify_jwt = true"

### FNREADME#19. FNREADME#19 — FNREADME#19 — conflito interno no README entre :57-58 ('3 auth-* removidas') e :48 (ainda lista 200)

- **Fonte:** `supabase/functions/README.md:57-58` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma: a contradição interna persiste nas três passagens do README (linhas 48, 53 e 57-58) no HEAD atual; defeito de documentação não corrigido.
- **Evidência no HEAD:**
  - supabase/functions/README.md:48 — ainda lista 'auth-logout, auth-session-list, auth-session-revoke' na linha de HTTP 200 ('7 stubs sem corpo')
  - supabase/functions/README.md:57-58 — texto diz 'As 3 removidas nesta rodada eram as únicas auth-* sem nenhuma ação — devolviam {success:true} e ecoavam a entrada', tratando-as como já removidas
  - scripts/edge-functions/decisao-edges.json (remedido em 26/11, depois do commit f8837c7 de 25/11 que é o último a tocar o README) confirma via prova ao vivo que essas 3 (e as 4 integration-*) já são 'removido' (HTTP 404), reforçando que a frase de :57-58 está certa e a tabela de :48 está desatualizada

### INV#004. INV#004 — INV#004 — npm ci --dry-run passa e contradiz AGENTS.md (#loadPeerSet/vitest@5.0.3)

- **Fonte:** `docs/qa/01-INVENTARIO.md:37-41` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - AGENTS.md:146-147 continua desatualizado quanto à causa real do bloqueio de `npm ci`
- **Evidência no HEAD:**
  - AGENTS.md (seção 'Qualidade e guardas', carregado nesta conversa) ainda afirma que `npm ci --dry-run` 'aborta localmente em #loadPeerSet (peer do vitest@5.0.3)' — texto não corrigido no HEAD
  - .npmrc:1 = 'legacy-peer-deps=true' — essa flag desativa a resolução estrita de peer deps que geraria o abort #loadPeerSet descrito no AGENTS.md
  - package.json:221 declara "vitest": "^5.1.0" (não 5.0.3) e package-lock.json:8237/8337 resolvem vitest para 5.1.1 — a versão citada pelo AGENTS.md já está desatualizada

### INV#009. INV#009 — INV#009 — verify_jwt=false em reorder-check/stock-alert diverge de AGENTS.md ('só migrate-helper')

- **Fonte:** `docs/qa/01-INVENTARIO.md:109` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - AGENTS.md:102-104 não corrigido para refletir as 14 funções reais com verify_jwt=false
- **Evidência no HEAD:**
  - supabase/config.toml:18-58 declara HOJE 14 blocos [functions.*] com verify_jwt = false: alert-expiration, carrier-track, nfe-import, previsao-demanda, produtos-sync, reorder-check (linhas 33-34), safety-stock, scanner-ocr, send-email-alert, stock-alert (linhas 45-46), webauthn-auth-options, webauthn-auth-verify, webauthn-register-options, webauthn-register-verify
  - supabase/config.toml:6 (comentário do próprio arquivo, datado 24/11/2026) já diz '13 das 94 funcoes publicadas rodam com verify_jwt = false' — ou seja, o próprio repo documentou a divergência crescendo, mas o contador real hoje é 14, não 13
  - AGENTS.md (seção Serviços, carregado nesta conversa): ainda afirma 'só migrate-helper tem verify_jwt = false'; busquei 'migrate-helper' em supabase/config.toml e não há nenhuma ocorrência — a função nem aparece declarada lá

### INV#011. INV#011 — INV#011 — anomalia: VITE_SUPABASE_URL/VITE_SUPABASE_PUBLISHABLE_KEY lidos dentro de edge function

- **Fonte:** `docs/qa/01-INVENTARIO.md:119-120` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - index.test.ts:6 (URL de fallback) e :10 (chave anon literal) continuam hardcoded no arquivo de teste — segredo potencial para o dono avaliar rotação/remoção
- **Evidência no HEAD:**
  - grep em todo supabase/functions confirma exatamente 1 ocorrência de cada: supabase/functions/health-check/index.test.ts:5 (VITE_SUPABASE_URL) e :9 (VITE_SUPABASE_PUBLISHABLE_KEY) — bate com o 'anomalia... 1 cada' citado
  - supabase/functions/health-check/index.ts (a função em si, não o teste) só lê SUPABASE_URL (linha 40) — a leitura das vars VITE_* está isolada no arquivo de teste, mas continua existindo sem correção
  - git log -S confirma que esse trecho entrou no commit 52b02f6 (bump de dependência via dependabot) e não foi tocado depois

### INV#016. INV#016 — INV#016 — Só 16/247 edge functions têm chamador real no app

- **Fonte:** `docs/qa/01-INVENTARIO.md:131` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum novo chamador de edge function foi adicionado ao frontend desde o achado — persiste sem mudança
- **Evidência no HEAD:**
  - grep 'functions\.invoke(' em src/: os mesmos 7 nomes literais do achado continuam as únicas chamadas fixas — scanner-ocr (src/components/scanner/ScannerOCR.tsx:46), gerar-desafios-diarios (src/hooks/useDesafiosDiarios.ts:191), webauthn-register-options/verify e webauthn-auth-options/verify (src/hooks/useWebAuthn.ts:93,144,185,236), send-email-alert (src/pages/RelatoriosAgendados.tsx:124)
  - as mesmas 3 chamadas com nome dinâmico citadas no achado continuam idênticas: src/lib/ai-invoke.ts:31, src/pages/admin/IntegrationsPage.tsx:117 (linha mudou de 116→117 por 1 linha adicionada acima, mesmo call site), src/hooks/useDivergencias.ts:173

### INV#017. INV#017 — INV#017 — Não conformidade com CORS+Zod+try/catch+withLogging (AGENTS.md)

- **Fonte:** `docs/qa/01-INVENTARIO.md:132` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - withLogging() continua em só 2 das 247 funções — a regra do AGENTS.md ('Sempre... withLogging()') segue descumprida na quase totalidade do backend
  - a contagem de CORS recalculada agora é 239/247, não 242/247 — pequena diferença (3 arquivos), não compromete a conclusão de não conformidade
- **Evidência no HEAD:**
  - grep nos 247 index.ts de supabase/functions/*/index.ts (excluindo _shared/tests): CORS (getCorsHeaders\|handleCors\|cors.ts) = 242/247 — igual ao achado
  - try/catch ('try {') = 240/247 — igual ao achado
  - withLogging() = 2/247 — igual ao achado

### INV#026. INV#026 — INV#026 — bucket 'backups' referenciado em código sem migration de criação

- **Fonte:** `docs/qa/01-INVENTARIO.md:155` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma migration em supabase/migrations/ insere o bucket 'backups' em storage.buckets — se o bucket não existir manualmente em produção, list/upload/download falham
- **Evidência no HEAD:**
  - src/services/backupService.ts:5,14,21 — `supabase.storage.from("backups")` (list/upload/download)
  - supabase/functions/backup-database/index.ts:39 — `.from("backups")`
  - supabase/functions/upload-image/index.ts:14 — `const BUCKETS = new Set(["triagem-fotos", "backups"]);` (bucket 'backups' aceito como destino válido)

### INV#028. INV#028 — INV#028 — bucket 'files' referenciado em código sem migration de criação

- **Fonte:** `docs/qa/01-INVENTARIO.md:155` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - bucket 'files' nunca é criado via migration; upload-file/delete-file continuam chamando um bucket inexistente
  - confirmado nesta verificação: nenhum chamador em src/ para upload-file ou delete-file — a função em si está sem uso no app, além de referenciar bucket inexistente
- **Evidência no HEAD:**
  - supabase/functions/upload-file/index.ts:16,19 — `.from("files")` no upload e no `getPublicUrl(fileName)`
  - supabase/functions/delete-file/index.ts:17 — `supabase.storage.from(bucket \|\| "files").remove([path])`
  - `grep -rn "INSERT INTO storage.buckets" supabase/migrations/*.sql` só retorna a criação de 'triagem-fotos'; nenhuma migration cria 'files'

### INV#030. INV#030 — INV#030 — função SQL decrease_location_stock chamada por Edge Function sem migration

- **Fonte:** `docs/qa/01-INVENTARIO.md:163` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma migration cria public.decrease_location_stock; a chamada em picking-confirm falha em produção (RPC inexistente) se não foi criada manualmente fora do controle de versão
  - lido o corpo completo de picking-confirm/index.ts: o loop também faz .from("pick_list_items").update(...) e .select(...pick_lists(*)...) — grep 'CREATE TABLE._pick_list' em supabase/migrations/_.sql não encontra nem 'pick_list_items' nem 'pick_lists' (só existe 'pick_orders'), e grep -rn 'picking-confirm' em src/ supabase/ só acha o próprio contract.test.ts — ou seja, além da RPC ausente, a função referencia tabelas inexistentes e não tem chamado
- **Evidência no HEAD:**
  - supabase/functions/picking-confirm/index.ts:43-47 — `await supabase.rpc("decrease_location_stock", { p_product_id, p_location_id, p_quantity });`
  - `grep -rn "decrease_location_stock" supabase/migrations/*.sql` (209 arquivos) não retorna nenhuma ocorrência — função não é criada em nenhuma migration

### INV#032. INV#032 — INV#032 — função SQL recalculate_weekly_stats chamada por Edge Function sem migration

- **Fonte:** `docs/qa/01-INVENTARIO.md:163` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Função chamada pela edge function não existe em nenhuma migration versionada do repo; falha em produção se não existir no banco por outro meio
- **Evidência no HEAD:**
  - supabase/functions/cron-weekly/index.ts:39 — `const { data: stats } = await supabase.rpc("recalculate_weekly_stats");`
  - `grep -rn "recalculate_weekly_stats" supabase/migrations/*.sql` (209 arquivos) não retorna nenhuma ocorrência — função não é criada em nenhuma migration

### INV#037. INV#037 — INV#037 — Google Analytics com duas variáveis para a mesma coisa (VITE_GA_ID e VITE_GA_TRACKING_ID)

- **Fonte:** `docs/qa/01-INVENTARIO.md:214` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - src/lib/env.ts permanece morto (zero importadores no src/)
- **Evidência no HEAD:**
  - src/lib/analytics.ts:1-16 — initAnalytics() lê import.meta.env.VITE_GA_ID
  - src/config/environment.ts:57,62 — lê import.meta.env.VITE_GA_TRACKING_ID para a mesma feature de analytics
  - src/lib/env.ts:11 — um terceiro módulo concorrente também lê VITE_GA_ID

### INV#038. INV#038 — INV#038 — qa.yml exige 9 verificações obrigatórias vs. AGENTS.md diz 6 (ou 7): divergência de documentação

- **Fonte:** `docs/qa/01-INVENTARIO.md:227,238-239` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - O próprio número do doc antigo (9) também já está desatualizado: hoje são 10 checks, não 9
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:189-203 — bloco 'Falhar se qualquer verificação crítica quebrou' hoje checa 10 steps: agents_md(194), lint(195), typecheck(196), test(197), build(198), rls(199), i18n_hard(200), deno(201), deps(202), e2e(203)
  - AGENTS.md § Qualidade e guardas (texto atual do repo) continua afirmando 'Barram a PR (qa.yml:167-172 na main): lint, typecheck, testes unitários, build, rls-audit, dep-audit — e check-agents-integrity ... (aí são 7)'
  - git log --oneline -3 -- .github/workflows/qa.yml => ad723f5 'ci: roda os 49 testes Deno das edge functions no Quality Gate (#333)' — adicionou o step 'deno' depois da auditoria antiga ter contado 9

### INV#040. INV#040 — INV#040 — EstoquePage ignora o parâmetro ?posicao enviado pelo scanner

- **Fonte:** `docs/qa/01-INVENTARIO.md:291` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - EstoquePage não abre, destaca nem filtra pela posição vinda do parâmetro ?posicao
- **Evidência no HEAD:**
  - src/pages/Scanner.tsx:92 — `navigate(`/estoque?posicao=${result.localizacao}`)`
  - src/features/inventory/pages/EstoquePage.tsx (562 linhas, lido integralmente) — nenhum uso de `useSearchParams`, `URLSearchParams` ou `location.search`; o componente não lê query string nenhuma

### INV#042. INV#042 — INV#042 — src/routes/publicRoutes.tsx: as 7 rotas públicas não têm RouteErrorBoundary

- **Fonte:** `docs/qa/01-INVENTARIO.md:311` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Erro de render em qualquer uma das 7 telas públicas continua sem boundary próprio
- **Evidência no HEAD:**
  - src/routes/publicRoutes.tsx:13-72 (lido integralmente) — 7 `<Route>` (/auth, /auth/login, /auth/forgot-password, /auth/reset-password, /auth/verify-email, /2fa, /unauthorized), cada uma só envolvida em `<Suspense fallback={<LoadingFallback />}>`, nenhuma em RouteErrorBoundary
  - Grep por 'RouteErrorBoundary' em src/ encontra o componente usado em adminRoutes.tsx, featureRoutes.tsx, wmsRoutes.tsx, analyticsRoutes.tsx e App.tsx — mas publicRoutes.tsx não está nessa lista

### INV#043. INV#043 — INV#043 — wmsRoutes.tsx sem papel exigido na maioria das rotas

- **Fonte:** `docs/qa/01-INVENTARIO.md:312` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Contagem do doc original (22/26) não bate com HEAD atual (25/30); defeito em si continua verdadeiro
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:1-370 — 30 elementos <Route path=...> no arquivo (não 26)
  - src/routes/wmsRoutes.tsx:164-253 — só 5 rotas usam <ProtectedRoute allowedRoles={["admin","supervisor"]}>: posicoes (L164-168), inventario (L176-180), inventario/:id (L188-192), curva-abc (L200-204), ondas (L244-248)
  - src/App.tsx:59 — {wmsRoutes} é renderizado sem guard de papel adicional ao redor

### INV#044. INV#044 — INV#044 — adminRoutes.tsx com rotas sem entrada na UI

- **Fonte:** `docs/qa/01-INVENTARIO.md:314` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Total de rotas do arquivo é 16 (não 13 como o texto original diz); a contagem das 5 sem UI bate exatamente
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:1-219 — 16 <Route> no arquivo (14 sob admin/* + seguranca L195 + governanca L207), não 13
  - src/components/layout/sidebar/sidebarNavData.ts:163-171 — sidebarAdminItems só lista admin/usuarios, admin/roles, admin/configuracoes, admin/auditoria, admin/integracoes, admin/automacoes, admin/simulacao, admin/observabilidade, admin/funcionalidades (9 itens)
  - Rotas de admin/* sem entrada em sidebarNavData.ts: admin/saude-backend (adminRoutes.tsx:27), admin/circuit-breakers (L39), admin/api (L51), admin/auditoria-critica (L123), admin/telemetria (L183) — exatamente 5 rotas sem UI, como o item afirma

### INV#045. INV#045 — INV#045 — featureRoutes.tsx sem papel exigido + catch-all dentro do AppLayout

- **Fonte:** `docs/qa/01-INVENTARIO.md:315` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Contagem do doc original (21/26) não bate com HEAD (22/27); defeito (maioria sem papel + catch-all dentro do layout) continua verdadeiro
- **Evidência no HEAD:**
  - src/routes/featureRoutes.tsx:1-331 — 27 <Route path=...> no arquivo (não 26); só 5 usam allowedRoles: automacoes (L213), relatorios-agendados (L235), aprovacoes (L247), fornecedores-avancado (L259), previsao-demanda (L301)
  - src/routes/featureRoutes.tsx:319-328 — <Route path="*" element={...<NotFound/>...}/>
  - src/App.tsx:27 `<Route path="/" element={<AppLayout />}>` ... src/App.tsx:72 `{featureRoutes}` — o catch-all fica como filho dessa Route, ou seja, dentro do AppLayout, confirmado

### INV#046. INV#046 — INV#046 — AppLayout não preserva destino de origem ao redirecionar para /auth

- **Fonte:** `docs/qa/01-INVENTARIO.md:317` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Número de linha mudou de 54 para 58 em relação ao doc original, mas sem impacto no veredito
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:58 `if (!user) return <Navigate to="/auth" replace />;` — sem `state`/query com a rota de origem

### INV#047. INV#047 — INV#047 — guards (AuthGuard/RoleGuard/PermissionGuard/index) sem importador real

- **Fonte:** `docs/qa/01-INVENTARIO.md:320` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/guards/AuthGuard.tsx, src/guards/RoleGuard.tsx, src/guards/PermissionGuard.tsx, src/guards/index.ts existem; `grep -rln '@/guards"'` em src/ e tests/ não retorna nada
  - Único hit de 'PermissionGuard' fora da própria pasta é src/features/dashboard/**tests**/status-sistema.test.ts:24, que faz `readFileSync("src/guards/PermissionGuard.tsx")` para inspecionar o texto-fonte num teste de QA — não é um import/uso em código de produção

### INV#048. INV#048 — INV#048 — src/hoc/withAuth.tsx sem importador

- **Fonte:** `docs/qa/01-INVENTARIO.md:321` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/hoc/withAuth.tsx existe; `grep -rln '@/hoc"'` em src/ e tests/ não retorna nada
  - src/hoc/index.ts:1 reexporta `withAuth`, mas o próprio index.ts não tem importador (mesmo grep vazio)

### INV#049. INV#049 — INV#049 — src/middleware/index.ts (authMiddleware/adminMiddleware) sem importador

- **Fonte:** `docs/qa/01-INVENTARIO.md:322` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/middleware/index.ts:4-19 define `authMiddleware` e `adminMiddleware`; `grep -rln '@/middleware"'` em src/ e tests/ não retorna nada

### INV#051. INV#051 — INV#051 — sidebarNavData.ts sem campo de papel nos destinos

- **Fonte:** `docs/qa/01-INVENTARIO.md:325` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Contagem do doc original (72) não bate exatamente com a contagem no HEAD (75); defeito (nenhum item tem campo de papel) continua verdadeiro
- **Evidência no HEAD:**
  - src/components/layout/sidebar/sidebarNavData.ts — 75 objetos `{ path: ... }` no arquivo (sidebarMainItems L71-84 = 12, sidebarGroups L86-161 = 43, sidebarAdminItems L162-172 = 9, sidebarUtilityItems L174-177 = 3, mais itens fora dessas faixas)
  - `grep -n 'role'` no arquivo só retorna a label "/admin/roles" (L164) e as funções auxiliares `getRoleBadgeColor`/`getRoleLabel` (L189,200) — nenhum objeto NavItem tem campo role/papel

### INV#052. INV#052 — INV#052 — Sidebar.tsx filtra por papel só a seção Administração

- **Fonte:** `docs/qa/01-INVENTARIO.md:326` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/components/organisms/layout/Sidebar.tsx:172 `{userRole === "admin" && (...)}` envolvendo só o bloco `sidebarAdminItems.map` (L175-184, seção "Administração")
  - src/components/organisms/layout/Sidebar.tsx:57-60 — busca usa `allItems = getAllNavItems()` e filtra só por texto (`item.label.toLowerCase().includes(...)`), sem checar `userRole`
  - src/components/organisms/layout/Sidebar.tsx:128-146 — favoritos usam `allItems.find(...)`, mesma lista completa, sem checar `userRole`

### INV#053. INV#053 — INV#053 — menu.ts + SimpleSidebar sem papel por item

- **Fonte:** `docs/qa/01-INVENTARIO.md:327` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum item de menuItems tem campo role nem o componente consulta AuthContext/hasRole antes de listar
- **Evidência no HEAD:**
  - src/config/menu.ts:22-39 — array menuItems com 17 entradas (contei 17, não 16 como o doc cita), nenhuma com campo de papel/role
  - src/components/layout/SimpleSidebar.tsx:24-39 — renderiza menuItems.map(...) sem nenhum filtro por role/auth

### INV#054. INV#054 — INV#054 — routes.ts morto e divergente do roteador

- **Fonte:** `docs/qa/01-INVENTARIO.md:328` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 18 das 19 constantes não têm nenhum importador no repo
  - 5 das constantes divergem do path real do roteador (INVENTARIO, TROCAS, NOT_FOUND, ERROR, MAINTENANCE)
- **Evidência no HEAD:**
  - src/constants/routes.ts:1-21 — 19 constantes declaradas
  - grep em src/: só 2 importadores (src/hooks/usePasswordResetRequests.ts:4,132 e src/pages/auth/ForgotPassword.tsx:10,24), ambos usando só ROUTES.RESET_PASSWORD
  - Divergências confirmadas: ROUTES.INVENTARIO='/inventario-ciclico' vs rota real '/inventario'; ROUTES.TROCAS='/trocas-devolucoes' vs rota real '/trocas'; ROUTES.NOT_FOUND='/404' vs catch-all real '*'; ROUTES.ERROR='/error' e ROUTES.MAINTENANCE='/maintenance' não existem como rota em nenhum arquivo de src/routes/ ou src/App.tsx

### INV#055. INV#055 — INV#055 — prefetch.ts/useRoutePreload cobrem poucos destinos

- **Fonte:** `docs/qa/01-INVENTARIO.md:329` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 18 de 75 destinos do menu lateral têm prefetch; cobertura minoritária confirmada
- **Evidência no HEAD:**
  - src/lib/prefetch.ts:11-30 — objeto routeImports com 18 rotas mapeadas
  - src/hooks/useRoutePreload.ts:1-14 — só expõe prefetchRoute, sem lista própria
  - src/components/layout/sidebar/sidebarNavData.ts — 75 entradas com campo path (contagem real hoje é 75, não 72 como o doc cita)

### INV#056. INV#056 — INV#056 — routes-smoke.spec.ts sem asserção de autorização

- **Fonte:** `docs/qa/01-INVENTARIO.md:330` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem teste que confirme bloqueio de usuário sem o papel exigido nas rotas protegidas (admin/supervisor)
- **Evidência no HEAD:**
  - tests/e2e/routes-smoke.spec.ts:12-46 — array ROUTES com exatamente 29 rotas (7 públicas + 4 de layout raiz + 9 analytics + 9 admin)
  - tests/e2e/routes-smoke.spec.ts:56-69 — beforeEach injeta token fake (access_token: 'smoke-token', user: {id:'smoke-user'}) no localStorage para passar pelo ProtectedRoute
  - tests/e2e/routes-smoke.spec.ts:88-103 — único teste por rota checa status<500, #root não vazio e ausência de texto de Error Boundary; nenhuma linha verifica role, redirecionamento por papel ou RLS

### INV#057. INV#057 — INV#057 — páginas de feature roteadas porém inalcançáveis

- **Fonte:** `docs/qa/01-INVENTARIO.md:345` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - /triador e /formulario-triagem existem no roteador mas não há nenhum ponto de entrada de UI (menu, sidebar, botão, navigate) que leve o usuário até eles
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:310 path="triador" (carrega DashboardTriador.tsx) e :320 path="formulario-triagem" (carrega FormularioTriagem.tsx) — rotas declaradas e existentes
  - grep -rn 'triador' e 'formulario-triagem' em src/: zero ocorrência em sidebarNavData.ts ou menu.ts, e zero navigate()/Link to= apontando para esses paths — a única ocorrência fora das rotas é um rótulo cosmético em src/components/layout/Breadcrumbs.tsx:29,31

### INV#058. INV#058 — INV#058 — duplicação viva Romaneios.tsx × ShippingPage

- **Fonte:** `docs/qa/01-INVENTARIO.md:345` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Duas telas vivas e roteadas (/romaneios e /expedicao) renderizando UI distinta sobre o mesmo hook useRomaneios — nenhuma foi descontinuada
- **Evidência no HEAD:**
  - src/pages/Romaneios.tsx:21-26 — import useRomaneios de '@/features/shipping/hooks/useRomaneios' (rota /romaneios, 668 linhas)
  - src/features/shipping/pages/ShippingPage.tsx:29-30 — import useRomaneios de '../hooks/useRomaneios' (rota /expedicao, 384 linhas), mesmo hook/fonte de dados

### INV#059. INV#059 — INV#059 — duplicação viva Dashboard.tsx × DashboardPage.tsx

- **Fonte:** `docs/qa/01-INVENTARIO.md:345` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Duas rotas distintas ('/' e '/dashboard') renderizam dois componentes de dashboard diferentes consumindo o mesmo useDashboard
- **Evidência no HEAD:**
  - src/App.tsx:17 — const Index = lazy(() => import('./features/dashboard/pages/DashboardPage')), servido na rota raiz '/'
  - src/pages/Dashboard.tsx:7 — import useDashboard de '@/features/dashboard/hooks/useDashboard', servido na rota '/dashboard'
  - src/features/dashboard/pages/DashboardPage.tsx:7 — import useDashboard de '../hooks/useDashboard' (mesmo hook)

### INV#060. INV#060 — INV#060 — Curva ABC duplicada em 4 versões

- **Fonte:** `docs/qa/01-INVENTARIO.md:345` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As 4 implementações continuam todas presentes no HEAD, nenhuma foi removida/unificada
- **Evidência no HEAD:**
  - src/services/abcService.ts — existe
  - src/hooks/useABCAnalysis.ts — existe
  - src/features/analytics/hooks/useCurvaABC.ts — existe

### INV#061. INV#061 — INV#061 — performanceService duplicado em 2 versões

- **Fonte:** `docs/qa/01-INVENTARIO.md:345` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Duas implementações de serviço de performance continuam vivas e com chamadores próprios, sem unificação
- **Evidência no HEAD:**
  - src/features/analytics/services/performanceService.ts:1-25 — export const performanceService = {...} baseado em web-vitals (onCLS/onLCP/onFCP/onTTFB/onINP)
  - src/utils/performance.ts:10-30 — class PerformanceService (singleton via getInstance()) que rastreia métricas path/duration/error; usado por src/features/analytics/components/PerformanceMonitor.tsx, src/services/receivingService.ts e src/features/dashboard/hooks/useDashboard.ts

### INV#062. INV#062 — INV#062 — EstoqueToolbar órfão

- **Fonte:** `docs/qa/01-INVENTARIO.md:351` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Componente sem ponto de uso em src/ — código morto.
- **Evidência no HEAD:**
  - src/features/inventory/components/EstoqueToolbar.tsx:1-96 — componente existe, exporta EstoqueToolbar (named, linha 23) e default (linha 96)
  - grep -rln 'EstoqueToolbar' src/ (ts/tsx) retornou só o próprio arquivo — nenhum outro arquivo em src/ importa ou referencia o componente

### INV#063. INV#063 — INV#063 — componente TriagemTimer órfão

- **Fonte:** `docs/qa/01-INVENTARIO.md:354` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Componente de UI nunca renderizado — só o hook homônimo (lógica) é consumido.
- **Evidência no HEAD:**
  - src/features/quality/components/TriagemTimer.tsx:16 — export function TriagemTimer(...) definido aqui
  - grep -rn "from.*components/TriagemTimer" src → nenhum resultado além do próprio arquivo

### INV#066. INV#066 — INV#066 — AppContext órfão, duplica Theme/Notification

- **Fonte:** `docs/qa/01-INVENTARIO.md:368` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/components/common/AppProviders.tsx:8,55 — import e <AppProvider> montado na árvore
  - src/contexts/AppContext.tsx:56 — export function useApp() sem nenhuma chamada em src/ fora da própria definição (grep -n "useApp(" src → só esta linha)

### INV#067. INV#067 — INV#067 — ThemeContext sem listener de matchMedia

- **Fonte:** `docs/qa/01-INVENTARIO.md:369` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/contexts/ThemeContext.tsx:16-25 — useEffect(() => {... window.matchMedia("(prefers-color-scheme: dark)") ...}, [theme]) sem addEventListener("change", ...) no matchMedia

### INV#068. INV#068 — INV#068 — ToastContext nunca montado

- **Fonte:** `docs/qa/01-INVENTARIO.md:370` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/contexts/ToastContext.tsx:17 — export function ToastProvider(...) definido
  - grep -rn "<ToastProvider" src → nenhum resultado (nunca entra na árvore de componentes)

### INV#069. INV#069 — INV#069 — stores/index.ts (createStore/appStore) sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:372` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/stores/index.ts:4,25,31 — createStore/appStore/export default definidos
  - grep -rn "from.*stores" src (exceto o próprio arquivo) → nenhum resultado

### INV#071. INV#071 — INV#071 — usePresenceAnimation/useAriaLive/useRefreshToken sem cleanup

- **Fonte:** `docs/qa/01-INVENTARIO.md:374` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/hooks/usePresenceAnimation.ts:9,12 — dois setTimeout sem guardar id nem limpar no cleanup do useEffect
  - src/hooks/useAriaLive.tsx:7 — setTimeout(() => setMessage(text), 100) dentro de announce, sem guardar id nem limpar
  - src/hooks/useRefreshToken.ts:10 — refresh() sobrescreve timeoutRef.current com novo setTimeout sem clearTimeout do anterior; useEffect de cleanup (linhas 13-17) só limpa a referência mais recente

### INV#072. INV#072 — INV#072 — rollback manual + catches silenciosos em notificações

- **Fonte:** `docs/qa/01-INVENTARIO.md:375,377` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - src/hooks/useNotificationOperations.ts:113-115 — catch (err) { if (import.meta.env.DEV) console.error(...) } em markAsRead, sem rethrow
  - src/hooks/useNotificationOperations.ts:158-160 — mesmo padrão em markAllAsRead
  - src/contexts/NotificationContext.tsx:134-146 — markAsRead/markAllAsRead chamam await dbMarkAsRead/dbMarkAllAsRead e sempre atualizam setNotifications localmente na sequência, sem reversão caso a escrita no banco falhe (falha fica mascarada pelos catches acima)

### INV#073. INV#073 — INV#073 — useMFA.ts:176 engole erro ao remover fator de MFA

- **Fonte:** `docs/qa/01-INVENTARIO.md:377` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - catch continua vazio, sem log DEV nem setError, exatamente como no achado original de QA — defeito não corrigido.
- **Evidência no HEAD:**
  - src/hooks/useMFA.ts:171-182 cancelEnrollment: linha 176 `catch (err) { // Ignore errors - the factor might not exist or already be removed }` — bloco catch vazio, não loga nem propaga
  - comparação: removeFactor (linhas 150-169) do mesmo arquivo trata erro corretamente com setError; cancelEnrollment não

### INV#074. INV#074 — INV#074 — useIndexedDB.ts:13 exhaustive-deps; useSWR.ts:26 fetcher congelado sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:378` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum dos dois arrays de dependência foi corrigido
  - ambos os hooks continuam sem nenhum consumidor
- **Evidência no HEAD:**
  - src/hooks/useIndexedDB.ts:4-13 useEffect usa `db` no cleanup (linha 11 `db?.close()`) mas o array de deps (linha 13) é `[dbName, storeName]`, sem `db` — exhaustive-deps real
  - src/hooks/useSWR.ts:23-26 useEffect depende só de `[key]` (linha 26); `revalidate`/`fetcher` ficam fora das deps, então uma troca de fetcher não é detectada (closure congelada)
  - grep -rn 'useSWR\|useIndexedDB' src → só os próprios arquivos de definição aparecem, 0 consumidores em todo o repo

### INV#075. INV#075 — INV#075 — 32 consultas sem limite em src/hooks, src/contexts, src/stores e src/features

- **Fonte:** `docs/qa/01-INVENTARIO.md:379` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - nenhuma correção em massa foi feita nos arquivos citados
  - contagem exata de 32 não reconfirmada (só o padrão, por amostragem)
- **Evidência no HEAD:**
  - varredura própria (script heurístico em /tmp .../scratchpad/check_limits.py, regex sobre .from(...).select(...) sem .limit()/.range()/.single()/.maybeSingle() numa janela de 600 chars) encontrou dezenas de ocorrências ainda presentes nesses 4 diretórios, ex.: src/hooks/useGovernanca.ts:265, src/hooks/usePutaway.ts:30,81, src/features/shipping/services/shippingService.ts:30,42,54,197, src/features/

### INV#076. INV#076 — INV#076 — só 9 dos 27 services têm consumidor real; 15 só no barrel sem importador

- **Fonte:** `docs/qa/01-INVENTARIO.md:386` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - barrel src/services/index.ts continua existindo e sem nenhum importador
- **Evidência no HEAD:**
  - contagem por grep (excluindo o próprio arquivo, index.ts e .test.ts) em src/services/*.ts: abcService=0, alertService=0, analyticsService=0, backupService=0, barcodeService=0, batchService=0, categoryService=0, customerService=0, gamificacaoService=0, locationService=0, lotService=0, notificacaoService=0, relatorioService=0, stockService=0, supplierService=0, warehouseService=0 (16 serviços de 24,
  - grep -rn 'from "@/services"' src → 0 resultados, confirmando que src/services/index.ts (o barrel) não é importado em lugar nenhum
  - proporção 9 vivos / 15 só-no-barrel em src/services bate exatamente com o relatado pelo doc (os 3 services de src/features — consertoService, pickingService, shippingService — completam os 27, e picking/shipping já estavam confirmados VIVOS na auditoria)

### INV#079. INV#079 — INV#079 — abcService.ts sem Zod, sem limit, sem try/catch e sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:390` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem validação Zod de entrada/saída
  - sem .limit() na query de lotes
  - sem try/catch
  - sem consumidor real
- **Evidência no HEAD:**
  - src/services/abcService.ts (65 linhas): `grep -n 'try\|catch\|zod\|\.limit('` → 0 ocorrências no arquivo inteiro
  - src/services/abcService.ts:14-24 query `.from("lotes").select(...).gt(...)` sem `.limit()`; linha 24 `if (error) throw error;` sem try/catch envolvendo
  - grep -rn 'abcService' src → só aparece em src/services/abcService.ts e src/services/index.ts (barrel); 0 consumidores reais

### INV#080. INV#080 — INV#080 — alertService.ts sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:391` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - segue sem nenhum importador fora do barrel morto
- **Evidência no HEAD:**
  - grep -rn 'alertService' src --include='_.ts' --include='_.tsx' → só src/services/alertService.ts e src/services/index.ts (barrel); 0 consumidores reais em hooks/páginas/componentes

### INV#081. INV#081 — INV#081 — analyticsService.ts usa colunas inexistentes em analytics_events

- **Fonte:** `docs/qa/01-INVENTARIO.md:392` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - insert/select continuam incompatíveis com o schema tipado (casts `as any`/`as 'audit_log'` só escondem o erro de tipo)
  - sem consumidor real
- **Evidência no HEAD:**
  - src/services/analyticsService.ts:7-11 `trackEvent` insere `{action, metadata, entity_type}` em `.from('analytics_events' as 'audit_log')...as any` (casts forçados para escapar do typecheck)
  - src/services/analyticsService.ts:18-24 `getMetrics` filtra com `.eq('event_name', type)`, `.gte('created_at', ...)`, `.lte('created_at', ...)`
  - src/integrations/supabase/types.ts:402-431 — colunas reais de `analytics_events`: `event, id, properties, session_id, timestamp, user_agent, user_id`. Nenhuma das colunas usadas pelo service (action, metadata, entity_type, event_name, created_at) existe no tipo gerado

### INV#083. INV#083 — INV#083 — barcodeService sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:396` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum hook/página chama barcodeService; a funcionalidade não está ligada a nenhuma tela
- **Evidência no HEAD:**
  - src/services/barcodeService.ts:33 — export const barcodeService (findByBarcode/associateBarcode/generateBarcode)
  - grep -rn "barcodeService" src: único resultado fora de src/services/barcodeService.ts e src/services/index.ts é src/services/**tests**/barcodeService.test.ts — nenhum componente/hook de produção importa o serviço

### INV#084. INV#084 — INV#084 — batchService grava status fora do enum e faz read-modify-write sem version

- **Fonte:** `docs/qa/01-INVENTARIO.md:397` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - corrigir para usar apenas valores do enum real ou alterar o schema
  - adicionar controle de concorrência em updateQuantity (coluna version ou WHERE com valor lido)
- **Evidência no HEAD:**
  - src/services/batchService.ts:46-48 — status 'vencido' é calculado e enviado cast para Enums['status_recebimento']
  - supabase/migrations/20251220131737_519dad07-0fa6-4fae-a817-4733b51ee14b.sql:2 — CREATE TYPE public.status_recebimento AS ENUM ('aguardando','em_transito','recebido','em_conferencia','conferido','divergencia','cancelado') — 'vencido' não existe no enum
  - src/services/batchService.ts:77-98 — updateQuantity faz SELECT quantidade_atual, calcula newQty em memória e faz UPDATE sem nenhuma coluna de versão/optimistic lock (ex.: WHERE quantidade_atual = valor_lido)

### INV#085. INV#085 — INV#085 — categoryService consulta tabela 'categorys' inexistente

- **Fonte:** `docs/qa/01-INVENTARIO.md:398` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nome da tabela errado ('categorys' em vez de 'categorias') continua sem correção
  - sem consumidor real
- **Evidência no HEAD:**
  - src/services/categoryService.ts:4,12,20,28,37 — todas as operações usam (supabase.from as any)("categorys")
  - supabase/migrations: não há 'CREATE TABLE ... categorys'; a tabela real é 'categorias' (ex.: supabase/migrations/20260520120000_create_cadastros_tables.sql e lista de tenant isolation em 20261122134000_WMS9_fase2_tenant_isolation.sql:54 que cita 'categorias')

### INV#086. INV#086 — INV#086 — customerService consulta tabela 'customers' inexistente

- **Fonte:** `docs/qa/01-INVENTARIO.md:399` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Corrigir nome da tabela para 'clientes' em todas as 5 operações
  - Serviço sem nenhum chamador (hook/tela) — órfão, além de quebrado
- **Evidência no HEAD:**
  - src/services/customerService.ts:4,12,20,28,37 — todas as operações usam (supabase.from as any)("customers")
  - supabase/migrations: não há 'customers'; a tabela real é 'clientes' (supabase/migrations/20260520120000_create_cadastros_tables.sql e lista em 20261122134000_WMS9_fase2_tenant_isolation.sql:54)

### INV#087. INV#087 — INV#087 — gamificacaoService: coluna 'motivo' inexistente, erro descartado, N+1 e erros escondidos

- **Fonte:** `docs/qa/01-INVENTARIO.md:400` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Trocar 'motivo' por 'descricao' no insert de xp_historico e checar o erro retornado
  - Agrupar inserts de conquistas em uma única chamada (batch/upsert)
  - Propagar/logar erro específico em vez de mascarar com array vazio no catch
- **Evidência no HEAD:**
  - src/services/gamificacaoService.ts:37-42 — insert em xp_historico com campo 'motivo' e resultado não desestruturado (erro descartado)
  - supabase/migrations/20251220110629_640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql:94-100 — CREATE TABLE xp_historico (id, user_id, quantidade, tipo, descricao, referencia_id, created_at) — não existe coluna 'motivo' (coluna é 'descricao')
  - src/services/gamificacaoService.ts:80-86 — checkConquistas faz um INSERT por conquista nova dentro do loop 'for (const def of definicoes)' em vez de batch/upsert único

### INV#088. INV#088 — INV#088 — services/index.ts: barrel não importado em lugar nenhum

- **Fonte:** `docs/qa/01-INVENTARIO.md:401` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Barrel morto: nenhum arquivo importa de '@/services'; remover o arquivo ou passar a usá-lo
- **Evidência no HEAD:**
  - src/services/index.ts:1-24 — 24 linhas 'export * from "./<service>"'
  - grep -rn 'from "@/services"' src --include=_.tsx --include=_.ts → 0 resultados

### INV#089. INV#089 — INV#089 — inventoryService: limit acima do teto, getAllOccupied sem limite, log de auditoria com erro descartado e sem status_anterior

- **Fonte:** `docs/qa/01-INVENTARIO.md:402` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Baixar limit default de getAll para ≤500
  - Adicionar .limit()/paginação em getAllOccupied
  - Capturar erro do insert de log em updateStatus e preencher status_anterior
- **Evidência no HEAD:**
  - src/services/inventoryService.ts:10 — async getAll(limit = 1000) — acima do teto de 500 citado em AGENTS.md
  - src/services/inventoryService.ts:37-62 — getAllOccupied não tem .limit() em nenhum ponto da query
  - src/services/inventoryService.ts:122-129 — insert em posicao_status_log sem capturar 'error' (await supabase...insert(logs); sem desestruturar) e sem campo 'status_anterior'

### INV#090. INV#090 — INV#090 — locationService: interface Location com 5 colunas inexistentes em 'locations'

- **Fonte:** `docs/qa/01-INVENTARIO.md:403` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Ajustar interface Location para refletir as colunas reais (ex.: usar 'bin' em vez de 'position'/'code'; remover type/max_capacity/current_occupancy ou migration que as adicione)
  - Serviço sem nenhum chamador — órfão
- **Evidência no HEAD:**
  - src/services/locationService.ts:3-15 — interface Location declara code, position, type, max_capacity, current_occupancy (entre outras)
  - supabase/migrations/20260522135907_d6535911-4dd9-4eed-9112-efc0ed8e5940.sql:15-25 — CREATE TABLE public.locations (id, warehouse_id, zone, aisle, rack, level TEXT, bin, status, created_at, updated_at) — não existem colunas code, position, type, max_capacity, current_occupancy (exatamente 5 colunas inexistentes, confirmando o número do achado)

### INV#091. INV#091 — INV#091 — lotService consulta tabela 'lots' inexistente

- **Fonte:** `docs/qa/01-INVENTARIO.md:404` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Corrigir nome da tabela para 'lotes' (ou 'inventory_lots', conforme intenção de negócio) nas 5 operações
  - Serviço sem nenhum chamador — órfão
- **Evidência no HEAD:**
  - src/services/lotService.ts:2,5,10,15,20,25 — from("lots") em getAll/getById/create/update/delete
  - supabase/migrations: não há 'CREATE TABLE ... lots'; a tabela de lotes real é 'lotes' (supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql) e há também 'inventory_lots' (lista em 20261122134000_WMS9_fase2_tenant_isolation.sql:54), mas não 'lots'

### INV#092. INV#092 — INV#092 — movimentacaoService: posições nulas rejeitadas por move_stock no caminho de entrada; getByProduto/getByLote sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:405` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Tratar o caso de entrada sem posição (exigir posição no formulário ou escolher posição padrão antes de chamar move_stock)
  - Adicionar .limit()/paginação em getByProduto e getByLote
- **Evidência no HEAD:**
  - src/services/movimentacaoService.ts:56-82 — registrar(): quando input.lote_id está setado, chama RPC move_stock com p_from_posicao_id e p_to_posicao_id podendo ambos ser null (toPosicaoId só é resolvido se input.localizacao existir)
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql (função move_stock) — 'IF p_from_posicao_id IS NULL AND p_to_posicao_id IS NULL THEN RAISE EXCEPTION ''Informe posição de origem ou destino''' — rejeita entrada sem posição
  - src/services/movimentacaoService.ts:118-151 (getByProduto) e 153-186 (getByLote) — nenhuma das duas queries usa .limit() ou .range()

### INV#093. INV#093 — INV#093 — notificacaoService.ts sem consumidor, listar() sem limite, marcarComoLida engole erro

- **Fonte:** `docs/qa/01-INVENTARIO.md:406` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma tela/hook chama notificacaoService — serviço órfão
  - listar() continua sem .limit(500) da convenção do skill estoki-v2
  - marcarComoLida retorna false silenciosamente em erro em vez de lançar
- **Evidência no HEAD:**
  - src/services/notificacaoService.ts:4-14 — listar() faz select('*') com .order() mas nenhum .limit()
  - src/services/notificacaoService.ts:16-20 — marcarComoLida: 'if (error) return false; return true;' (engole o erro, não propaga)
  - src/services/index.ts:16 — único hit para 'notificacaoService' fora do próprio arquivo é o re-export; grep por 'notificacaoService\.' em src/ não achou nenhum chamador real (hook/componente)

### INV#096. INV#096 — INV#096 — qualityService.ts: getAll sem limite; update(updates: any) sem validação

- **Fonte:** `docs/qa/01-INVENTARIO.md:409` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - getAll() continua sem .limit(500)
  - update() não valida o payload (any passa direto para supabase.update)
- **Evidência no HEAD:**
  - src/services/qualityService.ts:5-18 — getAll() faz select com .order() sem .limit()
  - src/services/qualityService.ts:41 — 'async update(id: string, updates: any)' — parâmetro ainda tipado any, sem schema Zod aplicado antes do update

### INV#097. INV#097 — INV#097 — receivingService.ts: getRecebimentos sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:410` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - getRecebimentos() continua sem .limit(500), violando o padrão do skill estoki-v2
- **Evidência no HEAD:**
  - src/services/receivingService.ts:7-22 — getRecebimentos() faz select('*, produto:produtos(nome, sku)').order() sem .limit()

### INV#098. INV#098 — INV#098 — relatorioService.ts sem consumidor; agregações no cliente sobre selects sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:411` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - serviço órfão — export via index.ts não é consumidor
  - queries sem .limit(500) com agregação client-side
- **Evidência no HEAD:**
  - grep -rn 'relatorioService\.' src/ não retornou nenhum resultado — nenhuma tela/hook chama o serviço
  - src/services/relatorioService.ts:4-69 — todas as queries (getOcupacaoEstoque, getRelatorioTriagem, getRelatorioMovimentacao, getProdutividadePorOperador) fazem select sem .limit(), e as agregações (reduce/filter/map) ocorrem no cliente sobre o resultado completo

### INV#099. INV#099 — INV#099 — stockService.ts: tabela location_stock inexistente; colunas previous_qty/new_qty inexistentes; sem transação

- **Fonte:** `docs/qa/01-INVENTARIO.md:412` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - location_stock inexistente
  - colunas previous_qty/new_qty inexistentes em stock_movements
  - transfer() sem transação atômica
- **Evidência no HEAD:**
  - grep -rin 'location_stock' em supabase/migrations/*.sql não retornou nenhum CREATE TABLE — tabela não existe no banco; só é referenciada em src/services/stockService.ts:74,81,85,91,96
  - supabase/migrations/20260522135907_...sql:83-91 — CREATE TABLE stock_movements real tem colunas (id, product_id, quantity, type, from_location, to_location, user_id, created_at); grep por 'previous_qty\|new_qty' em todas as migrations não achou nenhuma ocorrência — colunas usadas em stockService.ts:14-15,61 não existem na tabela
  - src/services/stockService.ts:67-109 — transfer() faz select, depois dois update separados e um insert, sem transação/RPC atômica (read-modify-write)

### INV#101. INV#101 — INV#101 — warehouseService.ts consulta tabela 'warehouses' que não existe (nome real: armazens)

- **Fonte:** `docs/qa/01-INVENTARIO.md:414` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - trocar 'warehouses' por 'armazens' em todos os métodos
  - sem consumidor real
- **Evidência no HEAD:**
  - src/services/warehouseService.ts:7,12,17,22,27 — todas as chamadas usam from('warehouses')
  - grep -rln "CREATE TABLE._warehouses\b" em supabase/migrations/_.sql não retornou nenhum arquivo — tabela 'warehouses' não existe
  - grep -rln "CREATE TABLE.*armazens\b" encontrou supabase/migrations/20260520120000_create_cadastros_tables.sql — a tabela real se chama 'armazens'

### INV#102. INV#102 — INV#102 — performanceService.ts (analytics): TODO linha 22, sem envio a endpoint de monitoramento

- **Fonte:** `docs/qa/01-INVENTARIO.md:415` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - TODO sem implementação real de envio de métricas de performance
- **Evidência no HEAD:**
  - src/features/analytics/services/performanceService.ts:22 — comentário '// In a real scenario, this would send data to a monitoring endpoint (Sentry, LogRocket, etc.)' ainda presente, sem nenhum código de envio depois dele
  - src/features/analytics/services/performanceService.ts:19-23 — trackMetric só chama logger.info(...) com os dados do web-vitals; nenhuma chamada a Sentry/edge function/endpoint externo
  - src/features/analytics/components/PerformanceMonitor.tsx:9-11 chama performanceService.init() e é montado em src/components/common/AppProviders.tsx:17-62 (app-wide) — o componente tem consumidor real, mas a métrica nunca sai do console/log local

### INV#103. INV#103 — INV#103 — pickingService.getTasks sem limite e sem filtro de status

- **Fonte:** `docs/qa/01-INVENTARIO.md:416` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - adicionar .limit(500)
  - adicionar filtro que exclua tarefas já concluídas
- **Evidência no HEAD:**
  - src/features/picking/services/pickingService.ts:6-17 — getTasks() faz .from("tarefas").select(...).eq("tipo","separacao").order("prioridade",...) e retorna; não há .limit() em nenhum ponto do método
  - src/features/picking/services/pickingService.ts:16 — único .eq() é por 'tipo' ('separacao'); não existe filtro por 'status', embora a coluna exista (usada em updateTaskStatus, linha 35-39)

### INV#104. INV#104 — INV#104 — tabelas warehouses, lots, categorys, customers, location_stock inexistentes

- **Fonte:** `docs/qa/01-INVENTARIO.md:418` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 5 services apontam para tabelas inexistentes; usam bypass de tipo (as any/as unknown) que escondem o erro em compile-time
- **Evidência no HEAD:**
  - src/services/warehouseService.ts:4,7,12,17,22,27 — usa from("warehouses") via wrapper `(supabase.from as unknown as SupabaseFrom)`
  - src/services/lotService.ts:5,10,15,20,25 — usa from("lots") com o mesmo wrapper
  - src/services/categoryService.ts:4,12,20,28,37 — usa (supabase.from as any)("categorys")

### INV#107. INV#107 — INV#107 — 0/247 edge functions chamam has_role()

- **Fonte:** `docs/qa/01-INVENTARIO.md:425,438` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Padronizar as checagens de papel para chamar public.has_role(auth.uid(), 'admin') em vez de reimplementar a query em cada função (backend-health, metrics, db-alert-monitor e futuras)
- **Evidência no HEAD:**
  - grep -rl "has_role(" supabase/functions/*/index.ts — zero resultados no HEAD atual (247 arquivos verificados)
  - backend-health/index.ts:31-49, metrics/index.ts e db-alert-monitor/index.ts fazem a checagem de papel reimplementando a query `admin.from("user_roles").select("role")...` em vez de chamar a RPC has_role() já existente no banco

### INV#111. INV#111 — INV#111 — cleanup-old-data e external-db-bridge com caminhos de DELETE

- **Fonte:** `docs/qa/01-INVENTARIO.md:427` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar exigirSessao/exigirSessaoOuCron no início dos dois handlers, antes de qualquer .delete()
- **Evidência no HEAD:**
  - supabase/functions/cleanup-old-data/index.ts:13,29-31,35-38 — usa SERVICE_ROLE_KEY e faz .from("alertas_historico").delete() e .from("notificacoes").delete(); nenhuma leitura de Authorization, nenhum import de _shared/auth.ts
  - supabase/functions/external-db-bridge/index.ts:138,194 — usa SERVICE_ROLE_KEY e tem um .delete() na linha 194; mesma ausência de guarda
  - grep -n 'cleanup-old-data\\|external-db-bridge' supabase/config.toml — nenhuma entrada, ou seja, dependem só do verify_jwt padrão (aceita a chave pública anon do bundle, que não é barreira real, conforme o próprio comentário de supabase/functions/_shared/auth.ts:4-9)

### INV#113. INV#113 — INV#113 — webhook-handler fail-open sem WEBHOOK_SECRET

- **Fonte:** `docs/qa/01-INVENTARIO.md:429,445` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Severidade real depende de WEBHOOK_SECRET estar configurado em produção — não verificável nesta sessão
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:28-33 — `const webhookSecret = Deno.env.get("WEBHOOK_SECRET")` e `if (webhookSecret && providedSecret !== webhookSecret) return 401`: a condição só recusa quando webhookSecret está definido; sem o secret configurado no ambiente, qualquer POST passa sem checagem alguma de x-webhook-secret

### INV#115. INV#115 — INV#115 — check-permission sem gate, userId do corpo

- **Fonte:** `docs/qa/01-INVENTARIO.md:437` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Evidência no HEAD:**
  - supabase/functions/check-permission/index.ts:16 — `const { userId, permission, resource } = v.data;` userId vem direto do corpo validado só por schema Zod (CheckPermissionSchema), sem checagem de identidade do chamador
  - supabase/functions/check-permission/index.ts:21-24 — consulta `user_roles` filtrando por esse userId, sem nenhuma chamada a exigirSessao/usuarioDaSessao/veioDoInterno (não importa _shared/auth.ts)

### INV#117. INV#117 — INV#117 — divergência de enum front/banco não pega em tsc

- **Fonte:** `docs/qa/01-INVENTARIO.md:451` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - npx tsc --noEmit não foi executado nesta sessão (sem node_modules, npm install fora do permitido) — a divergência estrutural dos tipos foi confirmada por leitura direta, não por execução do compilador
- **Evidência no HEAD:**
  - src/types/inventario.ts:4 — `export type StatusContagem = "pendente" \| "em_contagem" \| "conferido" \| "divergente" \| "ajustado"` vs o enum real `status_contagem` em src/integrations/supabase/types.ts:5668 — `"pendente" \| "em_andamento" \| "concluido" \| "divergencia"`: conjuntos de strings completamente diferentes, e StatusContagem é um tipo solto, não deriva de `Database["public"]["Enums"]`
  - Em contraste, src/types/tarefas.ts:49-51 e src/types/inventory.ts:3-4 corretamente derivam de `Database["public"]["Enums"]` — mostra que a prática de tipo solto (sujeita a divergir sem erro de compilação) coexiste com a prática correta no mesmo repo

### INV#121. INV#121 — INV#121 — 0 dos fetch externos com timeout

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Zero dos fetch brutos (fora o wrapper erpFetch) têm timeout; só o universo total de locais com fetch bruto mudou (37→54/32 arquivos, vs. 31 do relato intermediário).
- **Evidência no HEAD:**
  - `grep -rln 'fetch(' supabase/functions/*/index.ts` (excl. _shared) = 31 arquivos / 54 ocorrências de `fetch(` (vs 37 citadas no inventário antigo — o universo cresceu com novas integrations e mais report-*)
  - Nenhum desses 31 arquivos usa `AbortController` nem `signal:` perto do fetch — confirmado por grep (0 ocorrências) em todos eles
  - supabase/functions/_shared/erp.ts (erpFetch, com AbortController de 15s) só é importado por integration-totvs/index.ts e integration-sap/index.ts, que chamam erpFetch em vez de fetch bruto — as únicas 2 integrações com timeout de fato, e nenhuma das 31 acima

### INV#122. INV#122 — INV#122 — funções com fetch sem checar response.ok (8 de 16)

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Universo de funções com fetch cresceu de 16 para 32; a contagem de 8 sem checagem coincide e a lista de arquivos é idêntica à citada, mas não há garantia formal de que sejam exatamente o mesmo subconjunto do inventário original (pode haver sobreposição parcial com funções novas).
- **Evidência no HEAD:**
  - Dos 31 arquivos com `fetch(` hoje, 8 não contêm `.ok` em nenhum ponto do arquivo: ai-classify/index.ts, ai-completion/index.ts, ai-embedding/index.ts, ai-summarize/index.ts, ai-translate/index.ts, batch-import/index.ts, integration-amazon/index.ts, integration-correios/index.ts — o número '8' bate exatamente com o achado original
  - supabase/functions/ai-completion/index.ts:16-35 — `const response = await fetch("https://api.openai.com/v1/chat/completions", ...)` seguido de uso direto da resposta, sem checar response.ok/response.status
  - supabase/functions/integration-correios/index.ts:26 — `const response = await fetch(`https://viacep.com.br/ws/${params.cep}/json/`)` sem checagem de status antes de consumir o corpo

### INV#123. INV#123 — INV#123 — 75 pontos de escrita em edge functions descartam o { error }

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Contagem exata de 75 não reproduzida (métodos de grep/heurística diferem do autor do inventário); o padrão qualitativo — escrita sem checar `{ error }` — continua presente em dezenas de arquivos.
- **Evidência no HEAD:**
  - grep -rn "await .*\.(insert\|update\|upsert\|delete)(" supabase/functions --include=index.ts \| wc -l = 48 chamadas de escrita no padrão
  - Subconjunto sem nenhuma atribuição a variável (erro nunca chega a existir no escopo): 20 ocorrências (ex.: padrão 'await supabase...insert(...)' sem 'const { error } =')
  - supabase/functions/boleto-generate/index.ts e outros confirmam o padrão fire-and-forget em escritas

### INV#124. INV#124 — INV#124 — 168 edge functions devolvem 400 para erro de servidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Não foi feita releitura individual das 168 funções citadas para confirmar cada catch posicional (vs. as ~10 exceções com jsonResponse(body,500,req) já documentadas como corretas); o padrão estrutural e a alta incidência estão confirmados, não o número exato.
- **Evidência no HEAD:**
  - grep -rn "status: *400" supabase/functions --include=index.ts \| wc -l = 353 ocorrências
  - grep -rl "status: *400" supabase/functions --include=index.ts (arquivos com catch devolvendo 400) = 241 arquivos
  - supabase/functions/_shared/bulk.ts:68-71 — catch de createBulkHandler devolve status 400 para qualquer erro capturado, incluindo falha de banco/serviço (confirma o padrão estrutural usado por todas as funções bulk-*)

### INV#125. INV#125 — INV#125 — 215 edge functions vazam error.message ao cliente

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Contagem própria (117 arquivos/142 ocorrências) não bate com os 215 do inventário — grep literal não cobre todas as variantes de vazamento; o padrão em si continua confirmado em >100 arquivos.
- **Evidência no HEAD:**
  - grep -rn "error\.message" supabase/functions --include=index.ts \| wc -l = 142 ocorrências em 117 arquivos distintos
  - supabase/functions/_shared/bulk.ts:68 — `JSON.stringify({ error: (error as Error).message })` devolvido direto na resposta HTTP, confirmando o padrão estrutural de vazar error.message

### INV#126. INV#126 — INV#126 — 44 edge functions com select() sem limit

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - 62 (heurística por arquivo) é maior que os 44 do inventário porque o critério real deveria ser "select sem limit na mesma query", não "arquivo nunca usa limit" — pareamento query-a-query não foi refeito; o problema de selects sem paginação continua presente em dezenas de funções.
- **Evidência no HEAD:**
  - grep -rl "\.select(" supabase/functions --include=index.ts \| wc -l = 82 arquivos usam .select(
  - grep -rl "\.limit(" supabase/functions --include=index.ts \| wc -l = 20 arquivos usam .limit( — ou seja, pelo menos 62 arquivos com .select() nunca chamam .limit() em nenhum lugar do arquivo

### INV#128. INV#128 — INV#128 — 100 funções stub devolvendo success:true (18 em produção), diverge de 107/26

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Recontagem de quantas estão deployadas em produção exigiria probe HTTP contra o projeto oficial, vedado nesta tarefa. A divergência 107/26 vs. 100/18 é um problema do próprio documento (duas passadas de contagem diferentes), não corrigível no código.
- **Evidência no HEAD:**
  - docs/qa/01-INVENTARIO.md:126 — tabela cita '107 de 247' funções stub e '26' deployadas
  - docs/qa/01-INVENTARIO.md:475 (parágrafo) — cita '100 funções que são stubs devolvendo success:true sem executar nada (18 em produção)' — confirma a divergência interna apontada pelo item (duas contagens diferentes no mesmo doc)
  - grep -rl 'success: true' supabase/functions --include=index.ts \| wc -l = 188 arquivos; desses, 117 não têm nenhum .from(/.rpc(/.storage — confirma que o padrão de função-stub (cria client, valida, devolve success sem tocar em dado) continua amplamente presente no HEAD atual

### INV#129. INV#129 — INV#129 — _shared/validation.ts é módulo morto (zero funções importam)

- **Fonte:** `docs/qa/01-INVENTARIO.md:480` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma; nenhuma função nova (incl. produtos-sync) passou a usar o módulo — continua morto no HEAD atual.
- **Evidência no HEAD:**
  - supabase/functions/_shared/validation.ts:1-56 — define methodGuard/errorResponse/successResponse/parseJsonBody/checkRateLimit, confirmados por leitura integral
  - grep -rl "_shared/validation" supabase/functions --include=index.ts \| wc -l = 0 — nenhum index.ts importa este módulo

### INV#130. INV#130 — INV#130 — _shared/cors.ts: handleCors importado por 115 funções e chamado por 0

- **Fonte:** `docs/qa/01-INVENTARIO.md:481` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Contagem de importadores (98) é menor que a do inventário (115), possivelmente por metodologia de grep diferente; o núcleo do achado — handleCors importado mas nunca chamado, código morto de fato — está confirmado (0 chamadas).
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts:44-49 — define handleCors(request), que devolve Response só se method === OPTIONS
  - grep -rl "handleCors" supabase/functions --include=index.ts \| wc -l = 98 arquivos importam o símbolo
  - grep -rn "handleCors(" supabase/functions --include=index.ts \| wc -l = 0 — nenhum index.ts efetivamente CHAMA handleCors(...); ex. supabase/functions/boleto-generate/index.ts:4 importa handleCors mas nas linhas 38-39 trata OPTIONS manualmente com getCorsHeaders(req), nunca invocando a função importada

### INV#131. INV#131 — INV#131 — _shared/bulk.ts: catch de createBulkHandler devolve 400 (l.68) para erro de servidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:482` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma diferenciação entre erro de input (4xx) e falha interna (5xx) no catch de bulk.ts:66-71
- **Evidência no HEAD:**
  - supabase/functions/_shared/bulk.ts:66-71 — bloco catch: `} catch (error) { return new Response(JSON.stringify({ error: (error as Error).message }), { status: 400, headers }); }` — linha 68 é exatamente o `status: 400` dentro do catch genérico, cobrindo qualquer exceção (DB, rede, etc.), não só erro de validação

### INV#132. INV#132 — INV#132 — _shared/rate-limit.ts é limitador in-memory autodeclarado soft, usado só por 11 funções

- **Fonte:** `docs/qa/01-INVENTARIO.md:484` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Contagem exata dos importadores (11 citados no item) não foi refeita nesta sessão, mas não afeta o veredito: a característica central (in-memory, por instância, sem garantia forte) está confirmada lendo o próprio arquivo
- **Evidência no HEAD:**
  - supabase/functions/_shared/rate-limit.ts:1-13 — comentário do próprio módulo: 'Per-instance in-memory sliding-window limiter... this is a soft limit — good enough to blunt brute-force / burst abuse without a Redis dependency. For per-user/per-tenant strong guarantees, upgrade to Deno KV or pg-based token bucket in a follow-up.' — confirma literalmente a autodeclaração de limitador 'soft' e in-memo

### INV#133. INV#133 — INV#133 — Edge functions sem lint/typecheck no CI

- **Fonte:** `docs/qa/01-INVENTARIO.md:491` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - deno test cobre só _shared/, não os 247 index.ts das funções
  - nenhum step de lint ou checagem de tipos Deno existe em qualquer workflow do repo
- **Evidência no HEAD:**
  - eslint.config.js:17 — ignores inclui "supabase/functions/**" (confirmado, bloco ignores:[...] linhas 8-18)
  - tsconfig.app.json:23 — "include": ["src"] (só src; exclude linhas 24-31 só tira .test/.stories/.spec de src, não cobre supabase/)
  - tsconfig.node.json:11 — "include": ["vite.config.ts", "src/config/supabaseEnvAlias.ts"] (arquivo tem só 11 linhas, não inclui supabase/functions)

### INV#134. INV#134 — INV#134 — _shared/correios.ts com fetch sem timeout

- **Fonte:** `docs/qa/01-INVENTARIO.md:495` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos 3 fetch do arquivo tem timeout configurado
- **Evidência no HEAD:**
  - supabase/functions/_shared/correios.ts:45 — `const res = await fetch(url, {` (autenticação) sem AbortController/signal
  - supabase/functions/_shared/correios.ts:74 — `const res = await fetch(\`${BASE_URL}${path}\`, { ...init, headers });` sem timeout
  - supabase/functions/_shared/correios.ts:81 — `return fetch(\`${BASE_URL}${path}\`, { ...init, headers });` (retry após 401) sem timeout

### INV#135. INV#135 — INV#135 — Nenhuma Edge Function tem teste rodando; cobertura só mede src/

- **Fonte:** `docs/qa/01-INVENTARIO.md:496` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 37 arquivos de teste de Edge Function existem mas estão desconectados de qualquer runner no CI
- **Evidência no HEAD:**
  - vitest.config.ts:14-15 — exclude inclui "supabase/**"; comentário l.11-13 diz que Deno tem runner próprio
  - vitest.config.ts:20 — coverage.include = ["src/services/**", "src/features/**/services/**", "src/lib/**"] (não cobre supabase/functions)
  - .github/workflows/qa.yml:112 — deno test roda só supabase/functions/_shared/, nunca os _.test.ts/__test.ts dentro das pastas de função

### INV#143. INV#143 — INV#143 — Duplicação reorder-check × check-reorder

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As duas implementações de reposição de estoque continuam duplicadas e divergentes; nenhuma unificação ou remoção ocorreu.
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:1-73 — existe, 73 linhas, lógica própria com join a suppliers e cálculo de safety stock
  - supabase/functions/check-reorder/index.ts:1-38 — existe, 38 linhas, lógica própria mais simples (threshold via RPC get_reorder_point)
  - docs/qa/03-ACHADOS.md:3376 — 'O mesmo par invertido existe em reorder-check/check-reorder' (ainda listado como pendente)

### INV#145. INV#145 — INV#145 — Duplicação picking-optimize × src/hooks/usePickingOptimization.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As duas implementações de otimização de picking continuam separadas, sem consolidação.
  - Lacuna adicional: usePickingOptimization.ts está completamente órfão (zero chamadores em src/), mais grave do que 'separado sem consolidação' sugere.
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts:1-108 — existe, 108 linhas
  - src/hooks/usePickingOptimization.ts:1-38 — existe, 38 linhas, implementa agrupamento por zona e rota otimizada (optimizedRoute, groupByZone, batchPicks) independentemente da edge function

### INV#146. INV#146 — INV#146 — Duplicação stock-movement × src/services/stockService.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Front continua com stockService em paralelo à edge function, sem unificação.
  - Lacuna adicional: stockService é exportado em src/services/index.ts mas não tem nenhum chamador real em UI — mais órfão do que 'front continua acessando em paralelo' sugere.
- **Evidência no HEAD:**
  - supabase/functions/stock-movement/index.ts:1-307 — existe, 307 linhas
  - src/services/stockService.ts:1-110 — existe, 110 linhas; stockService.getMovements (linhas 18-27) lê stock_movements direto do client, duplicando a função edge

### INV#147. INV#147 — INV#147 — Duplicação dashboard-stats × src/features/dashboard/hooks/useDashboard.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Cálculo de KPIs do dashboard continua duplicado entre a edge function e o hook do front, ambos potencialmente em uso.
- **Evidência no HEAD:**
  - supabase/functions/dashboard-stats/index.ts:1-61 — existe, 61 linhas
  - src/features/dashboard/hooks/useDashboard.ts:1-287 — existe, 287 linhas; define DashboardKPIs (linhas 7-17) e calcula os mesmos KPIs direto do client

### INV#148. INV#148 — INV#148 — Duplicação abc-analysis × src/hooks/useABCAnalysis.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Lógica de curva ABC continua implementada duas vezes (edge function e hook), sem unificação.
- **Evidência no HEAD:**
  - supabase/functions/abc-analysis/index.ts:1-127 — existe, 127 linhas
  - src/hooks/useABCAnalysis.ts:1-66 — existe, 66 linhas; queryFn (linhas 13-23) lê lotes/produtos e calcula a curva ABC direto do client, duplicando a edge function

### INV#149. INV#149 — INV#149 — Duplicação SimulationPage.tsx:36-60 × simulation-test/index.ts:26-37

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As duas listas de cenários de teste continuam mantidas manualmente em arquivos separados, sem fonte única.
- **Evidência no HEAD:**
  - src/pages/admin/SimulationPage.tsx:31-47 — array `scenarios` hardcoded com 10 cenários (health-check, dashboard-stats, calculate-kpis, abc-analysis, check-reorder, previsao-demanda, gerar-desafios-diarios, nfe-import x2, export-data)
  - supabase/functions/simulation-test/index.ts:26-37 — array `scenarios` quase idêntico, mesmos 10 nomes/fns

### INV#150. INV#150 — INV#150 — 111 de 210 leituras select sem teto (46 com select("*"))

- **Fonte:** `docs/qa/01-INVENTARIO.md:525` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Metodologia original (111/210 selects sem teto, 46 com select("*")) não foi reproduzida com exatidão nesta verificação; apenas a direção do achado foi confirmada, como já registrado na análise original.
- **Evidência no HEAD:**
  - Script próprio (scratchpad/count_selects.py) sobre src/**/_.ts(x): 263 cadeias .from().select() identificadas, 156 sem .limit()/.range()/.single()/.maybeSingle()/head:true, 61 delas com "_" no select
  - Metodologia própria (regex simples) difere da do achado original (script Python que isolava só leituras puras, excluindo insert/update/upsert), por isso os números absolutos não coincidem exatamente, mas a direção do achado (maioria dos selects sem teto, muitos com select("*")) se confirma

### INV#151. INV#151 — INV#151 — 14 locais de N+1 (chamada Supabase dentro de laço for)

- **Fonte:** `docs/qa/01-INVENTARIO.md:525` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Contagem exata de 14 locais não foi reconfirmada ponto a ponto; apenas a existência do padrão N+1 foi confirmada, como já registrado na análise original.
- **Evidência no HEAD:**
  - grep próprio: `for (...) {` seguido de `.from(`/`.rpc(`/`supabase.` dentro das 15 linhas seguintes encontrou 7 ocorrências em src/
  - Heurística própria (janela de 15 linhas) é mais conservadora que a do achado original (que varreu o laço completo), por isso o número é menor, mas confirma que o padrão de N+1 ainda está presente no código

### INV#152. INV#152 — INV#152 — 36 subscrições postgres_changes, só 3 com filter

- **Fonte:** `docs/qa/01-INVENTARIO.md:525,529` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das 33 subscrições sem filter foi corrigida — realtime continua recebendo todos os eventos da tabela.
- **Evidência no HEAD:**
  - grep -rn "postgres_changes" src --include="_.ts" --include="_.tsx" \| wc -l => 36 (bate exatamente com o achado original)
  - grep -rn "postgres_changes" ... -A8 \| grep -c "filter:" => 3 (bate exatamente com o achado original)

### INV#153. INV#153 — INV#153 — só 6 ocorrências de .limit(500)

- **Fonte:** `docs/qa/01-INVENTARIO.md:527` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta de teto em dezenas de outras queries listadas nos achados 592-598.
- **Evidência no HEAD:**
  - grep -rn '\.limit(500)' src/ (HEAD 37217c6) retorna exatamente 6 ocorrências, igual ao número citado no doc
  - src/components/kanban/useKanbanData.ts:25
  - src/hooks/useGovernanca.ts:134 e :149

### INV#155. INV#155 — INV#155 — Lotes.tsx: select(*) + join sem limite, filtro client-side

- **Fonte:** `docs/qa/01-INVENTARIO.md:533` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .limit()/.range() na query; filtro de busca/status client-side, não enviado ao servidor.
- **Evidência no HEAD:**
  - src/pages/Lotes.tsx:57-60: fetchLotes() faz supabase.from('lotes').select('*, produtos(nome, sku)').order(...) sem .limit()/.range()
  - src/pages/Lotes.tsx:93-115: filtragem por busca/status feita em memória (useMemo + .filter()) sobre o array completo já carregado do cliente

### INV#156. INV#156 — INV#156 — SerialsPage.tsx: select(*) + join sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:534` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem teto de linhas na query; filtro de busca inteiramente client-side.
- **Evidência no HEAD:**
  - src/pages/serials/SerialsPage.tsx:43-46: supabase.from('serial_numbers').select('*, produtos(nome)').order('numero_serial') sem .limit()/.range()
  - src/pages/serials/SerialsPage.tsx:52-56: filtro de busca também client-side (.filter() sobre array de serials)

### INV#157. INV#157 — INV#157 — Ondas.tsx: select(*) sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:535` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .limit()/.range() na query.
- **Evidência no HEAD:**
  - src/pages/Ondas.tsx:57-63: fetchOndas() faz supabase.from('ondas_separacao').select('*').order('data_criacao', ...) sem .limit()/.range()

### INV#158. INV#158 — INV#158 — CustomersPage/WarehousesPage/CategoriesPage: CRUDs select(*) sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:536` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As três listagens principais continuam sem teto de linhas.
- **Evidência no HEAD:**
  - src/pages/customers/CustomersPage.tsx:80: supabase.from('clientes').select('*').order('nome') sem .limit()
  - src/pages/warehouses/WarehousesPage.tsx:118: supabase.from('armazens').select('*').order('codigo') sem .limit()
  - src/pages/categories/CategoriesPage.tsx:105: supabase.from('categorias').select('*').order('nome') sem .limit()

### INV#159. INV#159 — INV#159 — UsersPage.tsx: profiles e user_roles com dois select sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:537` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum dos dois selects tem .limit()/.range().
- **Evidência no HEAD:**
  - src/pages/admin/UsersPage.tsx:64: supabase.from('profiles').select('*') sem .limit()
  - src/pages/admin/UsersPage.tsx:67: supabase.from('user_roles').select('user_id, role') sem .limit()

### INV#160. INV#160 — INV#160 — OcupacaoVisual.tsx: full scan posicoes_estoque + refetchInterval 30s + ordem 3 colunas

- **Fonte:** `docs/qa/01-INVENTARIO.md:538` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .limit(); polling de 30s sobre tabela sem teto, com ordenação em 3 colunas.
- **Evidência no HEAD:**
  - src/pages/OcupacaoVisual.tsx:38-44: supabase.from('posicoes_estoque').select(...).order('porta_palete').order('secao').order('nivel') sem .limit()
  - src/pages/OcupacaoVisual.tsx:47: refetchInterval: 30000 confirma o polling de 30s

### INV#161. INV#161 — INV#161 — Automacoes.tsx: full scan produtos/estoque_posicao + INSERT/UPDATE por registro

- **Fonte:** `docs/qa/01-INVENTARIO.md:539` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .limit() nas duas queries de full scan; dois loops fazem UPDATE/INSERT individual por registro em vez de batch.
- **Evidência no HEAD:**
  - src/pages/Automacoes.tsx:96-100: supabase.from('lotes').select(...).lt('data_validade',...).neq('status','quarentena') sem .limit()
  - src/pages/Automacoes.tsx:105-124: for (const lote of lotesVencidos) { await supabase.from('lotes').update(...); await supabase.from('notificacoes').insert(...) } — UPDATE/INSERT por registro dentro de loop (N+1)
  - src/pages/Automacoes.tsx:132-138: supabase.from('produtos').select(...) e supabase.from('estoque_posicao').select(...) sem .limit()

### INV#162. INV#162 — INV#162 — FornecedoresAvancado.tsx: recálculo de score com upsert por fornecedor

- **Fonte:** `docs/qa/01-INVENTARIO.md:540` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Upsert ainda é um por fornecedor dentro do loop (N round-trips), sem bulk upsert em array único
- **Evidência no HEAD:**
  - src/services/fornecedorScoreService.ts:183-209 (chamado por recalcularScores() em src/pages/FornecedoresAvancado.tsx:51-54): for (const metrica of metricas) { ... await supabase.from('fornecedor_scores').upsert(...) } — um upsert por fornecedor dentro de loop, não batch
  - src/services/fornecedorScoreService.ts:69-75 e :78-81: as queries de leitura (lotes, eventos_triagem) já têm .limit(2000), mas o gravar é sequencial por fornecedor

### INV#164. INV#164 — INV#164 — importação CSV com 2 round-trips por linha

- **Fonte:** `docs/qa/01-INVENTARIO.md:542` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum batch; select+insert por linha mantido para template 'lotes'
- **Evidência no HEAD:**
  - src/components/ImportExport/ImportSection.tsx:47-114 — loop for por linha do CSV
  - src/components/ImportExport/ImportSection.tsx:64-72 — para template "lotes", faz SELECT em produtos (1 round-trip) antes do INSERT (outro round-trip) a cada linha do CSV

### INV#165. INV#165 — INV#165 — ExportSection.tsx: export com select("*").limit(5000) sem ordem

- **Fonte:** `docs/qa/01-INVENTARIO.md:543` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Export continua sem .order(), resultado indeterminístico acima de 5000 linhas
- **Evidência no HEAD:**
  - src/components/ImportExport/ExportSection.tsx:20 — (supabase as any).from(template.table).select("*").limit(5000); sem .order(...)

### INV#166. INV#166 — INV#166 — histórico de rastreamento sem limite em Produtos

- **Fonte:** `docs/qa/01-INVENTARIO.md:544` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum .limit() na query de histórico de rastreamento
- **Evidência no HEAD:**
  - rota /produtos -> src/pages/Produtos.tsx:22 importa e renderiza ProdutoDetailDialog
  - src/components/produtos/ProdutoDetailDialog.tsx:49-58 — .from("rastreamento_historico").select("*").eq("produto_id",...).order("data_evento",...) sem .limit()

### INV#167. INV#167 — INV#167 — SystemHealthHUD.tsx: COUNT exact em posicoes_estoque a cada 30s

- **Fonte:** `docs/qa/01-INVENTARIO.md:546` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum endpoint de health check dedicado substituiu o COUNT exact a cada 30s
- **Evidência no HEAD:**
  - src/components/dashboard/SystemHealthHUD.tsx:16-19 — .from("posicoes_estoque").select("count",{count:"exact",head:true}).limit(1)
  - src/components/dashboard/SystemHealthHUD.tsx:33 — setInterval(checkLatency, 30000)

### INV#168. INV#168 — INV#168 — RealtimeDashboardPage.tsx: 8 COUNT exact + setInterval 30s + 6 tabelas em canal realtime

- **Fonte:** `docs/qa/01-INVENTARIO.md:547` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma redução de contagens exact, nenhum filtro nos canais, polling de 30s convive com realtime
- **Evidência no HEAD:**
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:43,46,48,51,55,59,63,67 — 8 ocorrências de select("id",{count:"exact",head:true})
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:183-186 — setInterval(..., 30000)
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:156-181 — 1 .channel("realtime-dashboard") com 6 .on("postgres_changes",...) cobrindo eventos_triagem, eventos_picking, tarefas, alertas_historico, lotes, notificacoes

### INV#170. INV#170 — INV#170 — useRealtimeKPIs.ts: 1 canal realtime cobrindo 9 tabelas sem filter

- **Fonte:** `docs/qa/01-INVENTARIO.md:549` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum filter adicionado às subscrições postgres_changes
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useRealtimeKPIs.ts:68-150 — 1 único .channel(`kpi-realtime-updates-...`) com .on("postgres_changes",...) para metricas_operacionais, posicoes_estoque, estoque_posicao, eventos_triagem, eventos_picking, tarefas, lotes, alertas_historico, rastreamento_historico (9 tabelas)
  - Nenhuma das chamadas .on(...) usa a chave "filter" no objeto de config — assina mudança em toda a tabela, sem filtro por linha/produto/armazém

### INV#171. INV#171 — INV#171 — useKPIsOperacionais/index.ts: metricas_operacionais e metas_kpi com select("*")

- **Fonte:** `docs/qa/01-INVENTARIO.md:550` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum .limit() em nenhuma das duas queries
- **Evidência no HEAD:**
  - rota /kpis-operacionais -> src/features/analytics/pages/KPIsPage.tsx:19,69 chama useKPIsOperacionais, que é o reexport (src/features/analytics/hooks/useKPIsOperacionais.ts:1-2) de ./useKPIsOperacionais/index.ts
  - src/features/analytics/hooks/useKPIsOperacionais/index.ts:27-31 — .from("metricas_operacionais").select("*").gte("data",...).order("data",...) sem .limit()
  - src/features/analytics/hooks/useKPIsOperacionais/index.ts:47-51 — .from("metas_kpi").select("*").eq("ativo",true).order("nome") sem .limit()

### INV#172. INV#172 — INV#172 — useDashboard.ts: 6 COUNT exact + limit(2000) + join aninhado

- **Fonte:** `docs/qa/01-INVENTARIO.md:551` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma redução das 6 contagens exact, limit(2000) e join aninhado permanecem
- **Evidência no HEAD:**
  - rota /dashboard -> src/pages/Dashboard.tsx usa useDashboard (src/features/dashboard/hooks/useDashboard.ts)
  - src/features/dashboard/hooks/useDashboard.ts:106,110,116,122,128,135 — 6 ocorrências de select("id",{count:"exact",head:true})
  - src/features/dashboard/hooks/useDashboard.ts:139 — .from("posicoes_estoque").select("porta_palete, status").limit(2000)

### INV#173. INV#173 — INV#173 — ImportarNFDialog.tsx: 3 round-trips por produto da NF

- **Fonte:** `docs/qa/01-INVENTARIO.md:552` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Loop sequencial com await dentro do for, 3 chamadas de rede por item da NF, mantido integralmente
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:102 — for (const produto of nfeData.produtos) { ... }
  - src/features/receiving/components/ImportarNFDialog.tsx:103-107 — select('id') em produtos dentro do loop (round-trip 1)
  - src/features/receiving/components/ImportarNFDialog.tsx:109-118 — insert em nfe_items dentro do loop (round-trip 2)

### INV#174. INV#174 — INV#174 — useRecebimentos + receivingService: lotes sem limite (vivo)

- **Fonte:** `docs/qa/01-INVENTARIO.md:553` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum .limit() ou paginação na query de lotes; full scan a cada chamada do hook, hook consumido normalmente (não está morto)
- **Evidência no HEAD:**
  - src/services/receivingService.ts:10-13 — supabase.from('lotes').select('*, produto:produtos(nome, sku)').order('created_at', ...) sem .limit()/.range()
  - src/features/receiving/hooks/useRecebimentos.ts:40-45 — useQuery com queryFn: receivingService.getRecebimentos (hook ativo, sem staleTime infinito, consumido por telas de recebimento)

### INV#175. INV#175 — INV#175 — Subscrições realtime em useEstoque, useTriagens, useRomaneios sem filter (só usePicking tem)

- **Fonte:** `docs/qa/01-INVENTARIO.md:554` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As 3 subscrições citadas continuam sem filter, recebendo todo evento das tabelas
- **Evidência no HEAD:**
  - src/features/inventory/hooks/useEstoque.ts:29-36 — .channel(...).on('postgres_changes', { event:'*', schema:'public', table:'posicoes_estoque' }) e table 'estoque_posicao', sem filter
  - src/features/quality/hooks/useTriagens.ts:24-28 — .on('postgres_changes', { event:'*', schema:'public', table:'eventos_triagem' }) sem filter
  - src/features/shipping/hooks/useRomaneios.ts:28-35 — .on(...) para 'romaneios' e 'romaneio_itens', sem filter

### INV#176. INV#176 — INV#176 — useProdutividade.ts: N+1 com 3 queries por operador, em série

- **Fonte:** `docs/qa/01-INVENTARIO.md:555` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - N+1 integral mantido: 3 round-trips por operador, em série dentro do for
- **Evidência no HEAD:**
  - src/hooks/useProdutividade.ts:92 — for (const op of ops) { ... } (loop sobre todos os operadores)
  - src/hooks/useProdutividade.ts:94-99 — await select em eventos_triagem por operador
  - src/hooks/useProdutividade.ts:102-107 — await select em tarefas por operador

### INV#177. INV#177 — INV#177 — Notificações: dois pollers de 60s e 4 canais realtime

- **Fonte:** `docs/qa/01-INVENTARIO.md:556` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma unificação entre useNotificacoes (standalone, com seus 2 canais) e o par NotificationContext+useNotificationRealtime (2 canais próprios); ambos continuam ativos no código
- **Evidência no HEAD:**
  - src/hooks/useNotificacoes.ts:135 — setInterval(fetchNotificacoes, 60000) (poller 1)
  - src/hooks/useNotificacoes.ts:139,147 — 2 channels: 'notificacoes_changes-_' e 'alertas_changes-_'
  - src/hooks/useNotificationRealtime.ts:13,22 — 2 channels: 'realtime_notificacoes-_' e 'realtime_alertas-_'

### INV#178. INV#178 — INV#178 — useCRUD.ts: select("*") + count exact + offset

- **Fonte:** `docs/qa/01-INVENTARIO.md:557` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Padrão select('*')+count exact+range mantido integralmente no hook genérico
- **Evidência no HEAD:**
  - src/hooks/useCRUD.ts:63 — let query = supabase.from(tableName as any).select('*', { count: 'exact' });
  - src/hooks/useCRUD.ts:76 — query = query.range(from, from + pageSize - 1);

### INV#179. INV#179 — INV#179 — useInfiniteScroll.tsx e useFulltextSearch.ts: paginação/busca por servidor prontas com ZERO consumidores

- **Fonte:** `docs/qa/01-INVENTARIO.md:558` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Zero consumidor confirmado tanto via barrel quanto via import direto do hook — defeito integral mantido
- **Evidência no HEAD:**
  - src/lib/crud/index.ts:6 — export { useFulltextSearch } from '@/hooks/useFulltextSearch';
  - src/lib/crud/index.ts:10 — export { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
  - grep -rln "lib/crud" src --include=_.ts --include=_.tsx → nenhum resultado (nenhum arquivo importa de @/lib/crud)

### INV#181. INV#181 — INV#181 — usePermissions.ts: UPDATE/INSERT por permissão em laço

- **Fonte:** `docs/qa/01-INVENTARIO.md:561` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - bulkUpdateRolePermissions continua fazendo update/insert item a item dentro do for, sem lote único
- **Evidência no HEAD:**
  - src/hooks/usePermissions.ts:155 — for (const update of permissionUpdates) { ... }
  - src/hooks/usePermissions.ts:160-164 — await supabase.from('role_permissions').update(...).eq('id', existingPermission.id) dentro do loop
  - src/hooks/usePermissions.ts:166-168 — await supabase.from('role_permissions').insert(...) dentro do loop (caminho alternativo, ainda dentro do for)

### INV#182. INV#182 — INV#182 — auditService.ts: audit_log com count exact + offset + ilike de curinga duplo

- **Fonte:** `docs/qa/01-INVENTARIO.md:562` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum índice funcional/trigram citado no arquivo nem cursor; padrão count exact + range + ilike bilateral mantido
- **Evidência no HEAD:**
  - src/services/auditService.ts:60 — let query = supabase.from('audit_log').select('*', { count: 'exact' });
  - src/services/auditService.ts:64 — query = query.ilike('user_email', `%${user_email}%`); (wildcard nos dois lados)
  - src/services/auditService.ts:71-73 — query.order('created_at', ...).range(from, to) (paginação por offset)

### INV#183. INV#183 — INV#183 — rastreamento_historico com join triplo + count exact + offset

- **Fonte:** `docs/qa/01-INVENTARIO.md:563` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma mudança: join triplo + count exact + range offset continuam na mesma função (src/services/movimentacaoService.ts:16-31)
- **Evidência no HEAD:**
  - src/services/movimentacaoService.ts:16-24 — select com join em produtos, lotes e profiles:operador_id, { count: "exact" }
  - src/services/movimentacaoService.ts:31 — .range(from, to) (offset)

### INV#184. INV#184 — INV#184 — productService.ts: getHistory sem limite

- **Fonte:** `docs/qa/01-INVENTARIO.md:564` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem limite/paginação em getHistory (src/services/productService.ts:111-123); produto com muito movimento retorna tudo
- **Evidência no HEAD:**
  - src/services/productService.ts:111-123 — getHistory faz .from("rastreamento_historico").select("*").eq("produto_id", produtoId).order(...) sem .limit() nem .range()

### INV#185. INV#185 — INV#185 — batchService/notificacaoService/analyticsService/gamificacaoService/relatorioService/locationService sem importador fora de src/services (código morto)

- **Fonte:** `docs/qa/01-INVENTARIO.md:565` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os 6 services continuam sem importador real em src/ e sem uso via barrel @/services
- **Evidência no HEAD:**
  - Os 6 arquivos existem em src/services/*.ts
  - grep -rn '\b<nome>\b' src só retorna a própria definição e o export * from "./<nome>" em src/services/index.ts:4,9,11,13,21
  - Nenhum import fora de src/services/ para nenhum dos 6

### INV#188. INV#188 — INV#188 — VirtualList/VirtualGrid sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:581` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - VirtualList.tsx e VirtualGrid.tsx continuam sem consumidor (código morto)
- **Evidência no HEAD:**
  - src/components/data/VirtualList.tsx e VirtualGrid.tsx sem nenhum import fora deles mesmos (grep -rn "data/VirtualList\|data/VirtualGrid" só acha as próprias definições)
  - O único consumidor de virtualização vivo é EstoqueVirtualList.tsx (componente diferente), usado em src/features/inventory/pages/EstoquePage.tsx:31 — não importa VirtualList/VirtualGrid genéricos

### INV#190. INV#190 — INV#190 — src/components/ui/modal.tsx: sem role=dialog/aria-modal/focus trap; 0 imports

- **Fonte:** `docs/qa/01-INVENTARIO.md:595` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - modal.tsx continua sem role/aria-modal/focus trap e sem nenhum consumidor
- **Evidência no HEAD:**
  - grep -n 'role=\|aria-modal\|focus' src/components/ui/modal.tsx não retorna nada
  - grep -rn 'ui/modal' fora do próprio arquivo não retorna nada (0 imports)

### INV#191. INV#191 — INV#191 — src/components/ui/sidebar.tsx: SheetContent sem SheetTitle (linha 186); 0 imports

- **Fonte:** `docs/qa/01-INVENTARIO.md:596` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sidebar.tsx continua sem SheetTitle no SheetContent mobile e sem nenhum consumidor
- **Evidência no HEAD:**
  - SheetContent em src/components/ui/sidebar.tsx:186-195 (bloco isMobile)
  - grep -n 'SheetTitle' src/components/ui/sidebar.tsx não retorna nada no arquivo de 734 linhas
  - grep -rn 'ui/sidebar' fora do próprio arquivo não retorna nada (0 imports)

### INV#193. INV#193 — INV#193 — Header/MobileNavigation duplicados mortos em src/components/layout/

- **Fonte:** `docs/qa/01-INVENTARIO.md:601` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Remover src/components/layout/Header.tsx, src/components/layout/MobileNavigation.tsx e a linha correspondente em src/components/layout/index.ts
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:19 — import { Header } from "@/components/organisms/layout/Header" (não do arquivo em layout/)
  - src/components/layout/AppLayout.tsx:21 — import { MobileNavigation } from "@/components/organisms/layout/MobileNavigation"
  - src/components/layout/Header.tsx e src/components/layout/MobileNavigation.tsx existem no HEAD

### INV#196. INV#196 — INV#196 — seleção/navegação por <div onClick> em Posicoes/InventarioCiclico/Etiquetas/Scanner

- **Fonte:** `docs/qa/01-INVENTARIO.md:606` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar role="button", tabIndex=0 e onKeyDown (Enter/Space) aos divs clicáveis citados, ou trocar por <button>, nos 4 arquivos
- **Evidência no HEAD:**
  - src/pages/Posicoes.tsx:362-368 — <div onClick={(e)=>{...toggleSelection}}> sem role/tabIndex/onKeyDown
  - src/pages/InventarioCiclico.tsx:163-171 — <div onClick={(e)=>{...toggleSelection}}> mesmo padrão
  - src/pages/Etiquetas.tsx:366-369 e 392-395 — <div onClick={() => setPreviewId(...)}> para abrir preview de lote/entrega

### INV#201. INV#201 — INV#201 — Lightbox/Gallery/ImageZoom/TreeView/Spotlight/TransferList/RichTextEditor/Stepper/ContextMenu com 0 imports

- **Fonte:** `docs/qa/01-INVENTARIO.md:610` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - 9 componentes continuam sem qualquer uso em produção; nenhuma tela os referencia
- **Evidência no HEAD:**
  - src/components/data/{Lightbox,Gallery,ImageZoom,TreeView}.tsx, src/components/navigation/{Spotlight,Stepper,ContextMenu}.tsx, src/components/forms/TransferList.tsx, src/components/ui/editor/RichTextEditor.tsx e src/components/forms/RichTextEditor.tsx: grep -rln pelo caminho de cada um em src (excl. próprio arquivo e **tests**) → 0 resultados para todos os 9
  - src/components/forms/index.ts:33,40 — exporta RichTextEditor e TransferList, mas grep -rln 'from "@/components/forms"' src → 0 importadores do barrel

### INV#202. INV#202 — INV#202 — 26 scripts legados de banco em scripts/ sem chamador em workflow/package.json

- **Fonte:** `docs/qa/01-INVENTARIO.md:619` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os 26 scripts seguem sem chamador automático; permanecem documentados apenas como execução manual isolada
- **Evidência no HEAD:**
  - ls scripts/seed-_.cjs scripts/probe-_.cjs scripts/check-eventos-triagem.cjs scripts/apply_rls_helper.cjs scripts/test-db-connection.ts → 26 arquivos, nenhum referenciado em package.json (grep vazio)
  - .github/workflows/diag-producao.yml:65,77,92,111,149 referenciam scripts/diag/probe-*.sh, não os .cjs citados — não são o mesmo chamador
  - scripts/automation.config.json:92-98 (exemplo apply_rls_helper.cjs) — "kind": "legacy", reason: "Legado sem chamador literal no inventário; execução manual controlada... O dispatcher não executa esta operação." — mesmo padrão repetido para os demais 25 scripts

### INV#203. INV#203 — INV#203 — scripts/create_cadastros_{tables,rls}.sql duplicam migration 20260520120000

- **Fonte:** `docs/qa/01-INVENTARIO.md:620` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os dois .sql de scripts/ continuam fora de supabase/migrations/, redundantes com a migration 20260520120000
- **Evidência no HEAD:**
  - scripts/create_cadastros_tables.sql — bloco DO $$ com 5 CREATE TABLE IF NOT EXISTS (categorias, armazens, clientes, serial_numbers), sem RLS
  - scripts/create_cadastros_rls.sql — ALTER TABLE ... ENABLE ROW LEVEL SECURITY + CREATE POLICY para as mesmas tabelas
  - supabase/migrations/20260520120000_create_cadastros_tables.sql — já existe, cria as mesmas tabelas com RLS inline (diff confirma redundância)

### INV#204. INV#204 — INV#204 — scripts/rls-fix-users.sql e rls-fix-profile-update.sql sem migration equivalente

- **Fonte:** `docs/qa/01-INVENTARIO.md:620` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma migration versionada registra essas 3 policies; permanecem só como scripts soltos
- **Evidência no HEAD:**
  - scripts/rls-fix-users.sql — DROP/CREATE POLICY profiles_select_authenticated e user_roles_select_authenticated
  - scripts/rls-fix-profile-update.sql — DROP/CREATE POLICY profiles_update_self
  - grep -rl 'profiles_select_authenticated\|profiles_update_self\|user_roles_select_authenticated' supabase/migrations/ => nenhum resultado

### INV#205. INV#205 — INV#205 — publish.sh declarado não usado mas registrado como comando manual

- **Fonte:** `docs/qa/01-INVENTARIO.md:626` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Divergência entre README (declara não-uso) e automation.config.json/docs (ainda registram como comando manual válido) continua sem correção
- **Evidência no HEAD:**
  - scripts/regras_negocio/README.md:21 — 'neste repo não é usado'
  - scripts/automation.config.json:487-488 — "files": ["scripts/regras_negocio/publish.sh"], "manual": ["sh", "scripts/regras_negocio/publish.sh"]
  - docs/AUTOMACAO_LOCAL.md:107 — repete o registro manual

### INV#206. INV#206 — INV#206 — src/utils/logger.ts no-op em produção

- **Fonte:** `docs/qa/01-INVENTARIO.md:632,636` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - utils/logger.ts:51-56 continua sem reportar a produção quando chamado diretamente (fora do handler global já corrigido)
- **Evidência no HEAD:**
  - vite.config.ts:166 — terserOptions.compress.drop_console: true (remove todo console.* do bundle de produção)
  - src/utils/logger.ts:51-52 — error() só reporta via window.Sentry.captureException
  - src/lib/sentry.ts:1,39 — Sentry é inicializado via SDK @sentry/react (Sentry.init), que não popula window.Sentry; nenhuma linha do repo faz window.Sentry = Sentry

### INV#207. INV#207 — INV#207 — src/lib/logger.ts com ZERO importadores

- **Fonte:** `docs/qa/01-INVENTARIO.md:637` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Arquivo morto: nenhuma tela, hook ou service usa este logger
- **Evidência no HEAD:**
  - src/lib/logger.ts existe (logger com máscara de PII, JSON estruturado, correlation id, createLogger)
  - grep -rl "from ['\"].*lib/logger['\"]" src/ (excluindo o próprio arquivo) => 0 resultados

### INV#209. INV#209 — INV#209 — src/lib/env.ts com ZERO importadores e divergente de config/environment.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:639` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Arquivo morto e divergente de config/environment.ts; nenhum código consome os campos únicos (appName/appVersion)
- **Evidência no HEAD:**
  - src/lib/env.ts:11 — lê VITE_GA_ID
  - src/config/environment.ts:57 — lê VITE_GA_TRACKING_ID (nome diferente para o mesmo propósito)
  - grep -rl "from ['\"].*lib/env['\"]" src/ (excluindo o próprio arquivo) => 0 resultados

### INV#211. INV#211 — INV#211 — analytics.ts: trackEvent sem destino real

- **Fonte:** `docs/qa/01-INVENTARIO.md:642` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das duas env vars (VITE_API_URL, VITE_GA_TRACKING_ID) está configurada em .env.example (valores vazios), vercel.json ou workflows — permanece sem destino real em runtime
- **Evidência no HEAD:**
  - src/config/analytics.ts:67-93 (flushEvents) — dois destinos no código: window.gtag (gated por envConfig.gaTrackingId) e fetch para `${envConfig.apiUrl}/api/analytics/events` (gated por envConfig.apiUrl && isProduction())
  - src/config/environment.ts:53,57 — apiUrl e gaTrackingId vêm de VITE_API_URL/VITE_GA_TRACKING_ID; grep não encontra essas variáveis em .env.example, vercel.json ou workflows — apiUrl cai no default ''
  - src/hooks/use-export.ts:3,130,197 — chama trackEvent normalmente (chamador real existe)

### INV#212. INV#212 — INV#212 — config/index.ts (barrel + initializeApp) morto por transitividade

- **Fonte:** `docs/qa/01-INVENTARIO.md:643` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - api-client.ts, bitrix24-client.ts e feature-flags.tsx (via barrel) só são alcançáveis pela cadeia morta config/index.ts -> lib/init.ts, que ninguém importa — decisão pendente: remover a cadeia ou religar init.ts em src/main.tsx
- **Evidência no HEAD:**
  - src/config/index.ts — barrel que reexporta environment/api-client/error-handler/analytics/feature-flags etc.
  - grep -rl do barrel src/config => único importador é src/lib/init.ts
  - grep -rl 'lib/init' src/ (excluindo o próprio arquivo) => 0 resultados

### INV#233. INV#233 — INV#233 — Dashboards com números fixos e cálculos que não batem com o rótulo

- **Fonte:** `docs/qa/01-INVENTARIO.md:673` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Calcular o 12% e o 15% a partir de dados reais (ex.: comparação de lead time com snapshot anterior) ou remover a seção enquanto não houver modelo de previsão real
  - Se não há IA/previsão real, remover o rótulo 'AI Prediction'/'Predição Proativa' para não insinuar cálculo que não existe
- **Evidência no HEAD:**
  - src/components/dashboard/DynamicAIInsights.tsx:77 — texto fixo "O Lead Time médio está 12% melhor que no mês passado" sempre incluído na lista de insights, sem nenhum cálculo real por trás do 12%
  - src/components/dashboard/DynamicAIInsights.tsx:87 — texto fixo "A IA prevê um aumento de 15% nas entradas para a próxima semana" com badge "AI Prediction"/rótulo "Predição Proativa", mas o 15% é string estática no array `insights`, não deriva de `kpis` nem de nenhuma chamada a IA
  - src/components/dashboard/DynamicAIInsights.tsx:19-23 — `useMemo(() => {... }, [kpis])` só gera condicionalmente os insights de alerta (taxaOcupacao, giroMedio etc.); os dois insights 'positivos' citados acima são sempre empurrados (`list.push`) independente de `kpis`, confirmando o rótulo (Performance/AI Prediction) não bater com o número exibido

### INV#235. INV#235 — INV#235 — docs/agentes/regras-dominio.md:66-67 desatualizado sobre Fase 2/3/3b

- **Fonte:** `docs/qa/01-INVENTARIO.md:706` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Atualizar docs/agentes/regras-dominio.md:65-67 para refletir que a Fase 2/3/3b já foram mergeadas (#173/#174/#175), descrevendo o estado real do isolamento por tenant (inclusive furos remanescentes, se houver)
- **Evidência no HEAD:**
  - docs/agentes/regras-dominio.md:66-67 (texto atual no HEAD) ainda diz: 'A Fase 2 (coluna tenant_id nas ~15 tabelas raiz + RLS por tenant) está pendente — ou seja, hoje não presuma isolamento por tenant'
  - git log --follow só mostra o commit ecbe999 (#170, WMS38) tocando este arquivo desde 52b02f6; não há commit atualizando a seção de RBAC após a Fase 2/3/3b
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql, 20261122141000_WMS9_fase3_rbac_por_tenant.sql e 20261122150000_WMS9_fase3b_isola_user_roles.sql existem no HEAD (são as Fases 2, 3 e 3b já mergeadas), contradizendo o 'está pendente' do doc

### INV#237. INV#237 — INV#237 — Multi-tenant furo 2: service_role nas edges ignora tenant_isolation

- **Fonte:** `docs/qa/01-INVENTARIO.md:706` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Criar um helper em supabase/functions/_shared/ que force filtro de tenant_id nas queries service_role, ou trocar o client das edges por anon/authenticated quando a operação não exigir bypass de RLS.
- **Evidência no HEAD:**
  - grep por SERVICE_ROLE_KEY em supabase/functions/**/*.ts (fora de _shared/ e tests) retorna 198 arquivos usando a service_role key, que no Postgres do Supabase tem BYPASSRLS — logo ignora qualquer RESTRICTIVE policy, inclusive tenant_isolation
  - grep por 'tenant_id'/'effective_tenant_id'/'current_tenant_id' em supabase/functions/**/*.ts só encontra 2 arquivos (notify-user/index.ts, notifications/index.ts) e nenhum helper compartilhado em supabase/functions/_shared/ aplica filtro de tenant_id nas queries feitas com service_role
  - nenhuma migration ou _shared cria um wrapper que force `set_config('request.jwt.claims', ...)` ou filtro manual de tenant_id para as chamadas service_role das edges

### INV#238. INV#238 — INV#238 — Multi-tenant furo 3: funções SECURITY DEFINER contornam o isolamento

- **Fonte:** `docs/qa/01-INVENTARIO.md:706` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar checagem explícita de tenant_id (via effective_tenant_id()) dentro de move_stock e das demais funções SECURITY DEFINER que tocam tabelas isoladas por tenant.
- **Evidência no HEAD:**
  - supabase/migrations/*.sql tem 51 ocorrências de 'SECURITY DEFINER' (grep -rl)
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:112-152 — `move_stock` é SECURITY DEFINER (linha 123) e seu corpo (134-152) só valida `p_operador_id`/role e quantidade; não há nenhuma referência a tenant_id/effective_tenant_id() dentro da função, então ela move estoque atravessando tenants sem checagem
  - SECURITY DEFINER roda com os privilégios do owner da função (fora do papel do chamador), o que contorna RLS/RESTRICTIVE policies independentemente do que a Fase 2 define

### INV#240. INV#240 — INV#240 — Multi-filial (warehouse_id, WMS-38) sem isolamento no banco ou frontend

- **Fonte:** `docs/qa/01-INVENTARIO.md:706` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma RLS policy por warehouse_id; nenhum vínculo usuário-filial no banco; UI não restringe o usuário a ver/operar apenas na sua filial.
- **Evidência no HEAD:**
  - supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql — grep por 'POLICY'/'RLS' não retorna nenhuma linha; o arquivo só adiciona coluna `warehouse_id` (linhas 8-17), backfill, índices (38-41) e a RPC `get_multi_warehouse_dashboard` (SECURITY DEFINER) que agrega TODAS as filiais por GROUP BY warehouse_id (linhas 82-108), sem filtrar por filial do usuário
  - grep por warehouse_id em src/features/multiWarehouse/, src/hooks/, src/services/ só encontra uso em locationService.ts e orderService.ts como filtro opcional de UI (ex.: locationService.ts:20,28,54 — `.eq("warehouse_id", warehouseId)` só quando o chamador passa o id), nunca como restrição obrigatória ligada ao usuário logado
  - docs/agentes/regras-dominio.md:69-73 confirma a leitura: 'Filial não é tenant: warehouse_id segmenta operação dentro do mesmo tenant, não isola dado entre clientes'

### INV#241. INV#241 — INV#241 — supabase/config.toml sem auth hook (custom access token) para tenant/papel

- **Fonte:** `docs/qa/01-INVENTARIO.md:742` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Configurar [auth.hook.custom_access_token] em supabase/config.toml e a função correspondente, se o objetivo é embutir tenant/papel no JWT em vez de consultar a cada request.
- **Evidência no HEAD:**
  - grep -n 'hook\\|auth\.' supabase/config.toml não retorna nenhuma seção `[auth.hook.*]` nem `custom_access_token`; só há comentários sobre WebAuthn/crons nas linhas 9-13
  - sem esse hook, o JWT emitido pelo Supabase não carrega tenant_id/role custom claims — o app depende de consultas separadas (`current_tenant_id()`, `has_role()`) em vez de claim no token

### INV#242. INV#242 — INV#242 — docs/agentes/mapa-repo.md é o mais defasado do conjunto docs/agentes

- **Fonte:** `docs/qa/01-INVENTARIO.md:759` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Atualizar os números de supabase/migrations/ (163→209) e scripts/ (38→43) em docs/agentes/mapa-repo.md.
- **Evidência no HEAD:**
  - docs/agentes/mapa-repo.md linha da tabela 'supabase/migrations/' diz '163 .sql, sem subpastas'; `ls supabase/migrations/*.sql \| wc -l` no HEAD atual retorna 209 — defasagem de 46 arquivos (~28%)
  - docs/agentes/mapa-repo.md linha 'scripts/' diz 'flat, 38 arquivos'; `find scripts -maxdepth 1 -type f \| wc -l` retorna 43 no HEAD atual
  - docs/agentes/edge-functions.md (via AGENTS.md) cita '248 funções', que bate com `ls supabase/functions \| wc -l` = 248 — ou seja, outro doc do mesmo conjunto está correto nesse número, reforçando que mapa-repo.md ficou para trás especificamente nos números de migrations/scripts

### INV#243. INV#243 — INV#243 — docs/ROADMAP.md vencido (planeja Q1-Q4 2025)

- **Fonte:** `docs/qa/01-INVENTARIO.md:763` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Arquivo continua planejando datas de 2025 sem nenhuma correção.
- **Evidência no HEAD:**
  - docs/ROADMAP.md:1-9 ainda tem cabeçalho '## 📅 Q1 2025' com itens 'Janeiro/Fevereiro/Março' não marcados
  - git log -1 --format=%ci -- docs/ROADMAP.md = 2026-11-12 (nunca atualizado desde então; HEAD atual é 2026-11-28)
  - AGENTS.md:121 confirma: 'docs/ROADMAP.md está vencido — não use'

### INV#244. INV#244 — INV#244 — 01-INVENTARIO.md repete 'Vite 5' e 'vite.config.ts:40' (ambos errados)

- **Fonte:** `docs/qa/01-INVENTARIO.md:764` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Linhas 19 e 28 de docs/qa/01-INVENTARIO.md continuam com versão e linha errados, mesmo após o próprio arquivo documentar o erro em outro ponto (linha 764).
- **Evidência no HEAD:**
  - docs/qa/01-INVENTARIO.md:19 ainda diz 'Vite 5'; package.json:220 tem `"vite": "^6.4.6"`
  - docs/qa/01-INVENTARIO.md:28 ainda cita `vite.config.ts:40` para a porta; grep real mostra `port: 8080` em vite.config.ts:59, não :40
  - git log -1 --format=%ci -- docs/qa/01-INVENTARIO.md = 2026-11-23 (arquivo não foi corrigido desde então)

### INV#245. INV#245 — INV#245 — Repo sem ledger de migrations (aplicada ≠ existe)

- **Fonte:** `docs/qa/01-INVENTARIO.md:781` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum mecanismo registra quais .sql de supabase/migrations/ foram de fato aplicados em produção.
- **Evidência no HEAD:**
  - Nenhum arquivo/tabela de ledger encontrado; busca ampla por 'ledger' só retorna documentação que afirma a ausência
  - AGENTS.md:91 (este repo) confirma: 'DDL = arquivo em supabase/migrations/ (163 hoje, sem ledger neste repo)' — hoje são 209 arquivos .sql, a lacuna persiste
  - docs/agentes/banco.md:42 confirma: 'Não existe ledger, manifesto ou catálogo de schema commitado neste repo'

### INV#248. INV#248 — INV#248 — AssinaturaConferenciaDialog.tsx morto (bucket triagem-fotos)

- **Fonte:** `docs/qa/01-INVENTARIO.md:785` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Componente sem rota, entrada de UI ou chamador — código morto
- **Evidência no HEAD:**
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx:44-56 usa bucket 'triagem-fotos' via supabase.storage, igual ao achado original
  - `grep -rn AssinaturaConferenciaDialog src` só retorna o próprio arquivo — nenhum import em página/rota/feature o consome

### INV#249. INV#249 — INV#249 — receivingService.ts consulta sem .limit()

- **Fonte:** `docs/qa/01-INVENTARIO.md:786` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .limit(), lotes antigos continuam fora de qualquer teto de paginação configurado no projeto
- **Evidência no HEAD:**
  - src/services/receivingService.ts:10-13 — `getRecebimentos()` faz `.from("lotes").select("*, produto:produtos(nome, sku)").order("created_at", {ascending:false})` sem `.limit(...)` em nenhum lugar da função

### INV#252. INV#252 — INV#252 — Frontend avalia papel de forma tenant-blind

- **Fonte:** `docs/qa/01-INVENTARIO.md:793` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum ponto de leitura de papel no frontend considera tenant_id/effective_tenant_id
- **Evidência no HEAD:**
  - src/services/authService.ts:45-57 — `getRole()` consulta `user_roles` filtrando só por `user_id` (sem tenant_id) e usa `highestRole()` sobre tudo que vier
  - src/hooks/useAuthorization.ts:21-24 — mesma consulta sem filtro de tenant
  - src/hooks/usePermissions.ts:57 e src/middleware/index.ts:19 — mesmo padrão (`.from("user_roles").select("role").eq("user_id", ...)`), sem tenant_id

### INV#258. INV#258 — INV#258 — P25: lista de picking sem filtro de status e sem limit

- **Fonte:** `docs/qa/01-INVENTARIO.md:803` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem .limit(500) nem filtro de status no server — tarefas pendentes continuam sujeitas a desaparecer acima do teto de linhas do PostgREST
- **Evidência no HEAD:**
  - src/features/picking/services/pickingService.ts:6-17 (getTasks): select('*') com .eq('tipo','separacao').order('prioridade',...) — sem filtro de status e sem .limit() em nenhum ponto do arquivo (77 linhas totais)
  - src/features/picking/pages/PickingPage.tsx:51-56 filtra 'concluida' apenas no cliente (filteredTasks), depois de o Supabase/PostgREST ja ter devolvido (ou cortado) o resultado

### INV#261. INV#261 — INV#261 — cronometro de triagem conta por tique de setInterval, nao por diferenca de relogio

- **Fonte:** `docs/qa/01-INVENTARIO.md:812` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - continua sujeito a deriva quando a aba fica em segundo plano/dispositivo pausa setInterval
- **Evidência no HEAD:**
  - src/hooks/useTriagemTimer.ts:79-94: useEffect cria setInterval(() => setElapsedSeconds(prev => prev + 1), 1000) — incrementa contador por tique
  - src/hooks/useTriagemTimer.ts:69-76 (stop) retorna elapsedSeconds (o contador de tiques), nao um calculo a partir de startTime
  - startTime (Date, linha 25/47) e armazenado mas nunca usado para calcular Date.now() - startTime em nenhum ponto do arquivo

### INV#262. INV#262 — INV#262 — sem teste para useTriagens, useTriagemFotos, useTriagemTimer, amostragemUtils, FormularioTriagem e TriagemPage

- **Fonte:** `docs/qa/01-INVENTARIO.md:813` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum teste unitário criado para nenhum dos seis arquivos
- **Evidência no HEAD:**
  - busca por arquivos _.test.ts_ no repo sob src/ retorna apenas src/services/**tests**/qualityService.test.ts e src/features/quality/services/**tests**/consertoService.test.ts (nenhum dos dois cobre os arquivos citados)
  - grep por 'useTriagens\|useTriagemFotos\|useTriagemTimer\|amostragemUtils\|FormularioTriagem\|TriagemPage' restrito a arquivos _.test.ts_ nao encontrou nenhum arquivo
  - arquivos-alvo existem e continuam sem teste: src/features/quality/hooks/useTriagens.ts, src/hooks/useTriagemFotos.ts, src/hooks/useTriagemTimer.ts, src/features/quality/components/amostragemUtils.ts, src/features/quality/pages/FormularioTriagem.tsx, src/features/quality/pages/TriagemPage.tsx

### INV#263. INV#263 — INV#263 — UPDATE de triagem bloqueado por RLS sem edge que contorne

- **Fonte:** `docs/qa/01-INVENTARIO.md:814` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não executado contra Postgres real — leitura é só de migrations e código estático
- **Evidência no HEAD:**
  - supabase/migrations/20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:41-49: policy de eventos_triagem só dá FOR ALL a admin/supervisor e FOR INSERT ao operador (auth.uid()=operador_id); não existe policy FOR UPDATE para operador.
  - supabase/functions/quality-inspection/index.ts:1-28: única function com 'quality' no nome é um stub que só valida payload genérico e devolve eco (success:true, ...v.data) — não toca eventos_triagem.
  - grep -rln eventos_triagem supabase/functions/ não retorna nenhuma função de triagem/qualidade (só backup-database, calculate-kpis, generate-pdf-report, generate-report e _shared/schemas.ts, nenhuma delas escreve na tabela).

### INV#270. INV#270 — INV#270 — Rastreio Correios fabricado/simulado quando credenciais ausentes

- **Fonte:** `docs/qa/01-INVENTARIO.md:831` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não verificado se CORREIOS_USER/CORREIOS_TOKEN estão configurados em produção hoje (exigiria supabase secrets list, fora do escopo); a simulação é certa no código quando as credenciais faltam
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/index.ts:32-72: quando !hasCredentials() ou a chamada real falha, 'events' é preenchido com 4 eventos hardcoded (postado/trânsito/saiu para entrega/entregue com datas relativas a Date.now()) e mode fica 'simulated'.
  - src/pages/IntegracaoTransportadoras.tsx:91-113 (buscarRastreio): tipa a resposta com mode:'real'\|'simulated' mas NUNCA lê data.mode — o retorno de 'Rastreio' não tem campo mode, então a tela não distingue rastreio real de simulado.
  - src/pages/IntegracaoTransportadoras.tsx:122-124: em caso de sucesso (mesmo simulado) mostra toast.success('Rastreio atualizado!') igual ao caso real.

### INV#272. INV#272 — INV#272 — Tabela produtos sem policy FOR DELETE (achado 7)

- **Fonte:** `docs/qa/01-INVENTARIO.md:838` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - sem policy FOR DELETE e com RLS habilitada, um DELETE em produtos retornaria 0 linhas afetadas silenciosamente em vez de erro — não testado contra Postgres real
  - como não há caminho de UI que exclua produto, é gap de defesa em profundidade, não bug ativo visível ao usuário hoje
- **Evidência no HEAD:**
  - grep -i 'ON public.produtos' + 'FOR DELETE' em todas as migrations: nenhum resultado — não existe nenhuma 'CREATE POLICY ... ON public.produtos FOR DELETE'.
  - supabase/migrations/20260619150429_bd079333-b6ad-46bc-90a1-a8292d5abecb.sql:30: cria 'Authenticated delete products' FOR DELETE, mas na tabela public.products (nome em inglês, tabela distinta) — não em public.produtos.
  - grep por padrões de delete de produto (deleteProduto/excluirProduto/removerProduto/.from('produtos').delete()) em src/: nenhum resultado — não há UI/hook que tente excluir produto hoje.

### INV#273. INV#273 — INV#273 — ON CONFLICT de move_stock/transferir_estoque sem constraint única correspondente

- **Fonte:** `docs/qa/01-INVENTARIO.md:838-839` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Bug confirmado por teste real de produção citado no próprio repo, não só por leitura estática; falta saber se algum fluxo de app evita invocar essas duas RPCs na prática.
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:96-106 — CREATE TABLE public.estoque_posicao com UNIQUE(posicao_id, produto_id, lote_id) — constraint de 3 colunas, sem índice único em (posicao_id, lote_id) nem em (produto_id, posicao_id)
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:176-181 — move_stock (versão vigente) faz INSERT ... ON CONFLICT (posicao_id, lote_id) DO UPDATE
  - supabase/migrations/20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:76-81 — transferir_estoque (versão vigente) faz INSERT ... ON CONFLICT (produto_id, posicao_id) DO UPDATE

### INV#276. INV#276 — INV#276 — log_audit_event grava entity_id nulo a partir de useProdutos

- **Fonte:** `docs/qa/01-INVENTARIO.md:843` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Cadeia de código é conclusiva; não executei o fluxo real para confirmar a linha gravada em produção (auditoria só leitura).
- **Evidência no HEAD:**
  - src/hooks/useProdutos.ts:74,91,106 — chama `log.custom("create"/"update"/"bulk_create", "produtos", {...})` sem passar entityId
  - src/hooks/useAuditLog.ts:69-70 — `custom: (action, entityType, metadata) => logAction.mutate({ action, entity_type: entityType, metadata })` — assinatura não aceita/propaga entity_id
  - src/services/auditService.ts:28,86 — `entity_id?: string` opcional e `p_entity_id: entry.entity_id` — fica `undefined`/null quando a chamada vem de `custom`

### INV#281. INV#281 — INV#281 — Nenhuma migration cria extensão pg_cron/pg_net; nada lê net._http_response

- **Fonte:** `docs/qa/01-INVENTARIO.md:851` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - O código, de fato, não cria as extensões nem lê net._http_response (confirmado); mas as extensões estão comprovadamente ativas em produção segundo medição citada no próprio repo — isso não está nas migrations, só no painel/plataforma.
- **Evidência no HEAD:**
  - grep -rn 'CREATE EXTENSION' supabase/migrations/*.sql \| grep -iE 'pg_cron\|pg_net' — zero resultados em todas as 163 migrations
  - supabase/migrations/20260522141942_*.sql:7 — única menção a pg_net é a linha comentada `-- ALTER EXTENSION pg_net SET SCHEMA extensions;`
  - grep -rn 'net._http_response' supabase/migrations/_.sql supabase/functions/\**/_.ts — zero resultados: nenhum código lê a tabela de respostas assíncronas do pg_net

### INV#283. INV#283 — INV#283 — Varreduras de alertas/reposição sem .limit()

- **Fonte:** `docs/qa/01-INVENTARIO.md:853` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Valor exato do db-max-rows do PostgREST do projeto não verificado (depende de produção).
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:21-23 — `.from("produtos").select(...)` sem `.limit()`, varre toda a tabela
  - supabase/functions/stock-alert/index.ts:33-35 e 41-46 — selects em alertas_config e alertas_historico também sem `.limit()`
  - supabase/functions/reorder-check/index.ts:20-22 e 28-30 — `.from("suppliers")` e `.from("products").select("*")` sem `.limit()`

### INV#287. INV#287 — INV#287 — SELECT-então-INSERT em papéis gera corrida com UNIQUE da Fase 3 (A16/A25)

- **Fonte:** `docs/qa/01-INVENTARIO.md:861` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Padrão select-então-insert não foi substituído por upsert com onConflict; corrida entre duas sessões continua possível
- **Evidência no HEAD:**
  - src/pages/admin/UsersPage.tsx:118-131 — `handleAssignRole` faz `select("id, role")` em user_roles, calcula `jaTemPapel` em memória e só então faz `.insert(...)`, sem `upsert`/`onConflict` e sem tratar violação de unicidade
  - src/pages/admin/UsersPage.tsx:320-322 — único guard existente é `disabled={savingRole}` no botão, que só impede duplo-clique na MESMA sessão/aba, não corrida entre duas sessões/admins simultâneos
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:31-41 — constraint `user_roles_user_role_tenant_key` (UNIQUE) continua vigente

### INV#288. INV#288 — INV#288 — Simulador de Stress (/admin/simulacao) dispara 10 edge functions escrevendo em produção (A44)

- **Fonte:** `docs/qa/01-INVENTARIO.md:862` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem checagem de deploy das 10 funções antes de disparar
  - Sem modo dry-run: funções que escrevem (calculate-kpis, check-reorder, gerar-desafios-diarios, nfe-import, export-data) gravam em produção a cada execução
- **Evidência no HEAD:**
  - src/pages/admin/SimulationPage.tsx:39-65 — array `scenarios` com 10 entradas (health-check, dashboard-stats, calculate-kpis, abc-analysis, check-reorder, previsao-demanda, gerar-desafios-diarios, nfe-import x2, export-data)
  - src/pages/admin/SimulationPage.tsx:67-99 — `runOne` faz `fetch` real contra `${SUPABASE_URL}/functions/v1/${s.fn}` com o JWT da sessão logada; `total` pode ir até 2000 chamadas com `CONCURRENCY = 20`
  - Nenhum grep por `dry_run`/`test_mode`/`modo_teste` encontrou qualquer guard nas 10 funções nem na página

### INV#291. INV#291 — INV#291 — Nenhum teste automatizado da jornada de trocas/devoluções

- **Fonte:** `docs/qa/01-INVENTARIO.md:870` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum teste unitário de componente ou hook (useTrocasDevolucoes) criado
  - Nenhum teste e2e funcional específico da jornada de trocas/devoluções
- **Evidência no HEAD:**
  - Busca por arquivos `*.test.*`/`*.spec.*` relacionados a trocas (TrocasDevolucoes, DashboardTrocas, useTrocasDevolucoes, TrocasKPIs, TrocasCharts, RegistroCard, TrocaRegistroItem) não retornou nenhum arquivo de teste
  - tests/e2e/routes-smoke.spec.ts:34-35 inclui "/trocas" e "/trocas-dashboard" apenas no smoke genérico (pré-existente desde o commit 52b02f6, anterior ao próprio achado), que só garante que a rota não cai em Error Boundary — não testa a jornada (abas, diálogos, status, parseInt, duplo clique) citada no achado original

### INV#292. INV#292 — INV#292 — Nenhuma edge function referencia trocas_devolucoes

- **Fonte:** `docs/qa/01-INVENTARIO.md:871` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem lado servidor para trocas/devoluções: toda a lógica roda só no client via PostgREST direto (useTrocasDevolucoes), sem edge function dedicada
- **Evidência no HEAD:**
  - `grep -rl "trocas_devolucoes" supabase/functions/` no HEAD atual não retornou nenhum arquivo

### INV#293. INV#293 — INV#293 — UPDATE em trocas_devolucoes sem .select() não detecta zero linhas afetadas

- **Fonte:** `docs/qa/01-INVENTARIO.md:872` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar .select() (ou checar count/data) nos dois updates e tratar zero linhas afetadas como falha explícita
- **Evidência no HEAD:**
  - src/hooks/useTrocasDevolucoes.ts:153-158 — atualizarStatus(): `.update(updates).eq("id", id)` sem `.select()`, só checa `updateError` antes de assumir sucesso (linha 158)
  - src/hooks/useTrocasDevolucoes.ts:185-193 — gerarCredito(): mesmo padrão, `.update({credito_gerado, valor_credito}).eq("id", id)` sem `.select()`, só checa `updateError` (linha 193)
  - src/hooks/useTrocasDevolucoes.ts:160-171 e 195-213 — em ambas, após o update sem erro, o hook atualiza estado local, dispara toast de sucesso e retorna `true`, mesmo que zero linhas tenham sido afetadas (id inexistente, já deletado ou bloqueado por RLS)

### ORDEM#14. ORDEM#14 — ORDEM#14 — Obsoleto 🟡10: 0 tabelas sem referência em código

- **Fonte:** `docs/pendencias/_ordem.md:27` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - A afirmação '0 tabelas sem referência em código' permanece incorreta tanto no HEAD pinado quanto em origin/main mais recente
- **Evidência no HEAD:**
  - docs/pendencias/_ordem.md:28 — "0 tabelas sem referência em código"
  - grep -rn em src/ e supabase/functions/ para ip_whitelist, login_attempts, produtividade_operador, quality_inspections, regras_ponto_pedido → única ocorrência de cada é em src/integrations/supabase/types.ts (arquivo de tipos auto-gerado do schema), zero .from()/hook/service/edge function usando qualquer uma das 5
  - ESTADO_ATUAL.md:220 (errata da própria auditoria original) já havia corrigido a contagem de 0 para 9 tabelas sem consumidor, incluindo essas 5

### ORDEM#15. ORDEM#15 — ORDEM#15 — AGUARDANDO HUMANO SEC-01: rotacionar Management token sbp_... exposto

- **Fonte:** `docs/pendencias/_ordem.md:31` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Rotação depende de ação do dono no painel Supabase; nenhuma evidência de execução no histórico git
- **Evidência no HEAD:**
  - docs/pendencias/_ordem.md:31
  - ESTADO_ATUAL.md:47 lista SEC-01 em "Pendências abertas (decisão humana)" no HEAD pinado
  - git show origin/main:docs/pendencias/_ordem.md (063b234, 29/11/2026, mais recente que o HEAD pinado) → linha final: "SEC-01 — pendente (ação exclusiva do dono, fora do alcance de MCP)" — confirma que mesmo na versão mais atual do repo o item continua aberto

### PM-11#7. PM-11#7 — PM-11#7 — 10 functions degradam para isSimulationMode quando base_url/credentials ausentes (_shared/erp.ts:157)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - isSimulationMode é código morto: nunca importado/chamado pelas 10 functions citadas; o comportamento real é rejeição 400 (nas com Zod) ou 200 incondicional (nos stubs), nunca simulação condicionada a credenciais ausentes
- **Evidência no HEAD:**
  - supabase/functions/_shared/erp.ts:156 define isSimulationMode(cfg) — a função existe, mas na linha 157 (citada pelo doc) não; o doc erra a linha por 1 (função começa em 156)
  - grep -rln "isSimulationMode" supabase/functions/ retorna só supabase/functions/_shared/erp.ts — nenhuma das 10 funções (integration-sap, integration-totvs, integration-amazon, integration-mercado-livre, integration-ifood, integration-rappi, integration-erp, integration-marketplace, integration-accounting, integration-ecommerce) importa ou chama isSimulationMode (confirmado por grep individual em c
  - O comportamento real em integration-sap/index.ts:27-29 (e equivalente em totvs/amazon/mercado-livre/ifood/rappi) é lançar Error e responder 400 quando falta base_url/credentials — não 'degradar para simulação'; os 4 stubs (erp/marketplace/accounting/ecommerce) sempre respondem {ok:true} 200 incondicionalmente, também sem checar isSimulationMode

### QUAL-01#7. QUAL-01#7 — QUAL-01#7 — MOCKs devem ser sinalizados explicitamente (COSMIC_MOCK, mockData etc.)

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:5` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma tag explícita (COSMIC_MOCK/mockData) existe no código; isolamento depende só do nome/pasta do arquivo de teste.
- **Evidência no HEAD:**
  - Busquei "COSMIC_MOCK" em todo src/ — grep -rn "COSMIC_MOCK" src: 0 ocorrências.
  - Busquei "mockdata" (case-insensitive) em src/ — só 1 arquivo (src/features/shipping/services/shippingService.test.ts), já dentro de teste.
  - Essa é uma recomendação (o que 'deve' ser feito), não um fato; não existe convenção de marcador explícito aplicada no código — o isolamento de mocks hoje é só implícito, pela localização em **tests**/.test.

### QUAL-01#8. QUAL-01#8 — QUAL-01#8 — falta classificar cada ocorrência (a/b/c/d) por família

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:6` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Classificação individual (a/b/c/d) não existe para nenhuma das 23 ocorrências atuais de Math.random.
- **Evidência no HEAD:**
  - Busquei por uma tabela de classificação por ocorrência em docs/pendencias/*, docs/qa/01-INVENTARIO.md e ESTADO_ATUAL.md — nenhuma encontrada.
  - ESTADO_ATUAL.md:276 — "Classificação das 47 Math.random \| ⛔ contadas, não analisadas" — confirma que a classificação por ocorrência nunca foi publicada, mesmo após a 'recontagem' de 21/11.
  - O próprio commit 812c42b que fechou o status do QUAL-01 só mudou a seção 'Triagem inicial' (visão geral) e o 'Estado' para ✅ TRIADO, sem alterar a linha 'O que falta: classificar cada ocorrência' (ainda presente em QUAL-01-mathrandom-todo-mock.md:6).

### AUTO-01#12. AUTO-01#12 — AUTO-01#12 — tabelas/RPCs pendentes (sessions, cron_logs, activity_logs, lots, get_reorder_point, get_min_stock_threshold, recalculate_weekly_stats)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:8` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - sessions, cron_logs, activity_logs e a tabela literal 'lots' seguem sem CREATE TABLE em supabase/migrations/.
  - recalculate_weekly_stats não existe em nenhum arquivo.
  - get_reorder_point/get_min_stock_threshold miram public.products (EN, não usada pelo resto do app) e não destravam cron-daily/cron-weekly — essas orquestradoras continuam sem chamador agendado.
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:57-72 cria get_reorder_point(uuid) e :75-89 cria get_min_stock_threshold(uuid) — essas 2 das 7 dependências citadas já existem no HEAD.
  - Essas RPCs leem public.products (schema EN legado, linha 69 e 86), não public.produtos/estoque_posicao (schema real usado pelo resto do sistema, confirmado em supabase/functions/stock-alert/index.ts:21-23).
  - grep 'CREATE TABLE' por sessions\|cron_logs\|activity_logs\|lots em supabase/migrations/*.sql: nenhum resultado — essas 4 tabelas continuam inexistentes.

### AUTO-01#17. AUTO-01#17 — AUTO-01#17 — estado EXECUTADO parcial (só monitor de saúde ativo)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:12` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - docs/pendencias/AUTO-01-cron-automacao.md:12 continua com o resumo desatualizado; é só documentação, não afeta o código em produção.
- **Evidência no HEAD:**
  - A frase descreve o estado em 20/11/2026, mas o próprio arquivo docs/pendencias/AUTO-01-cron-automacao.md:14-35 (seções 'Atualização 21/11') mostra que depois também stock-alert-daily e alert-expiration-daily passaram a ativos.
  - No HEAD atual existem pelo menos 4 jobs cron.schedule ativos para alertas (db-health-check, reorder-check-daily, stock-alert-daily, alert-expiration-daily), confirmados em supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:27-98.

### AUTO-01#20. AUTO-01#20 — AUTO-01#20 — cron stock-alert @06:45 (jobid 9) ativo e produzindo alertas

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:18` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - O jobid atual não está registrado em nenhum arquivo do repo (só visível consultando cron.job em produção); a doc de 21/11 não foi atualizada após os reagendamentos de 26/11.
- **Evidência no HEAD:**
  - O job 'stock-alert-daily' foi criado em supabase/migrations/20261121120000_EST01_stock-alert-cron.sql:13-16 (quando teria recebido o jobid 9 citado no doc).
  - Esse mesmo job foi explicitamente desagendado e reagendado (cron.unschedule + cron.schedule) em pelo menos duas migrations posteriores: supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql:43-47 (adiciona Authorization Bearer) e supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:64-67 (troca para x-cron-secret + timeout_milliseconds:=120000).
  - Cada cron.unschedule/cron.schedule gera um jobid novo no pg_cron — logo o 'jobid 9' documentado não corresponde mais ao job ativo hoje, embora o nome 'stock-alert-daily' e o horário '45 6 * * *' continuem os mesmos.

### AUTO-01#21. AUTO-01#21 — AUTO-01#21 — alertas_config vazio, thresholds por produto não definidos

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:19` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - alertas_config continua por TIPO (UNIQUE(tipo)), não por produto — thresholds individuais por produto continuam sendo as colunas estoque_minimo/ponto_pedido/estoque_maximo em produtos, cujo preenchimento é dado de negócio não verificável sem produção.
- **Evidência no HEAD:**
  - supabase/migrations/20261130120000_UI_alertas_config_edicao.sql:5-17 — GRANT SELECT/INSERT/UPDATE e INSERT idempotente das 8 regras (estoque_minimo, estoque_maximo, ponto_pedido, posicao_ociosa, vencimento_proximo, gargalo_triagem, divergencia_inventario, item_sem_movimentacao), com prova embutida de 8 linhas/8 tipos e policy de escrita + RLS
  - git show 0db6aec --stat (PR #355, 26/11): cria supabase/functions/_shared/alertas.ts, reescreve supabase/functions/stock-alert/index.ts e src/components/alertas/AlertasConfigTable.tsx (212 linhas) para ler/gravar alertas_config
  - src/pages/AlertasInteligentes.tsx:93-107,214 — hook consulta e faz update em alertas_config; UI <AlertasConfigTable> na rota /alertas

### AUTO-01#26. AUTO-01#26 — AUTO-01#26 — thresholds por produto pendentes; estoque máximo/posição ociosa/divergência dependem do fluxo de inventário

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:26` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - posicao_ociosa: tipo existe no enum e em alertas_config, mas nenhuma edge/cron/RPC encontrada insere alertas desse tipo — sem gerador, continua não implementado.
  - divergencia_inventario depende de lotes.quantidade_pedida/quantidade_atual preenchidos pelo fluxo de recebimento — dado operacional, não verificável sem produção.
  - Thresholds por produto em alertas_config continuam não existindo (ver idx 20).
- **Evidência no HEAD:**
  - supabase/functions/_shared/alertas.ts:108-119 (introduzido no PR #355, commit 0db6aec) — estoque_maximo agora É gerado por stock-alert a partir de produtos.estoque_maximo + soma de estoque_posicao, a MESMA fonte já usada para estoque_minimo; não está mais bloqueado
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:32-124 — divergencia_inventario é gerado lendo lotes.quantidade_pedida vs quantidade_atual; tem chamador em src/hooks/useDivergencias.ts (UI /divergencias)
  - grep em supabase/functions e src: nenhum gerador de tipo posicao_ociosa foi encontrado (só existe a linha de configuração em alertas_config/migrations e tipos TS) — continua sem implementação

### AUTO-01#27. AUTO-01#27 — AUTO-01#27 — 4 crons ativos em produção (db-health-check, reorder-check-daily, stock-alert-daily, alert-expiration-daily)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:30` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A contagem '4 crons' do doc está defasada: no HEAD há evidência estática de 6 jobs agendados via migration.
  - Jobids exatos são estado de runtime; como os 4 originais foram unschedule+schedule várias vezes, os jobids em produção certamente mudaram — não verificável sem consulta a cron.job em produção.
- **Evidência no HEAD:**
  - Os 4 crons citados continuam com cron.schedule em migrations: db-health-check em 20261120185000 (jobname confirmado linha 9), reorder-check-daily e stock-alert-daily e alert-expiration-daily reagendados em 20261126090000/20261126120000/20261126190000 — todos presentes e idempotentes
  - supabase/migrations/20261126130000_CAT_produtos-sync.sql — cron novo 'produtos-sync-catalogo' (*/30 * * * *), não existia no doc de 21/11
  - supabase/migrations/20261126194000_OBS_refresh_mv_dashboard_cron.sql — cron novo 'dashboard-mv-refresh' (07:20), comentário na própria migration: "os 5 jobs do pg_cron ativos são db-health-check, produtos-sync-catalogo, reorder-check-daily, stock-alert-daily e alert-expiration-daily" (antes de somar o 6º, dashboard-mv-refresh)

### AUTO-01#30. AUTO-01#30 — AUTO-01#30 — FK products.supplier_id -> suppliers criada (migration 20261121170237, PR #152); suppliers com 0 linhas

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:33` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - suppliers com 0 linhas é estado de dados em produção, não verificável sem acesso ao banco; cadastro de fornecedores é decisão de negócio, como o próprio doc já registrava.
- **Evidência no HEAD:**
  - supabase/migrations/20261121170237_EST01_fk_products_supplier.sql:3-6 — ALTER TABLE public.products ADD CONSTRAINT fk_products_supplier FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE SET NULL
  - supabase/functions/reorder-check/index.ts:20-29,37,50-51 — usa a tabela products (EN) e suppliers para resolver supplier_name/lead_time_days, consistente com o propósito da FK ('Reativa o embed do PostgREST no reorder-check')
  - supabase/migrations/20261126150000_PERF_indices_fk.sql:26 — cria índice idx_products_supplier_id, reforçando que a FK está em uso

### AUTO-01#32. AUTO-01#32 — AUTO-01#32 — alertas_config com 0 linhas; estoque usa estoque_minimo/ponto_pedido

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:35` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Config liga/desliga e sobrescreve severidade por tipo, mas o limiar numérico de estoque_minimo/estoque_maximo/ponto_pedido continua vindo das colunas do produto, não de alertas_config.threshold_valor
  - Linhas realmente inseridas em produção (se a migration foi aplicada) são NÃO VERIFICÁVEIS estaticamente
- **Evidência no HEAD:**
  - supabase/migrations/20261130120000_UI_alertas_config_edicao.sql: INSERT de 8 linhas (uma por tipo_alerta) com ON CONFLICT DO NOTHING + bloco DO $prova$ que falha a migration se a contagem não for 8/8 — ou seja, alertas_config NÃO está mais com 0 linhas, está populada por migration versionada
  - commit 0db6aec (PR #355, 26/11): 'fix: alertas obedecem a configuracao e a tela de config passa a gravar' — altera stock-alert/index.ts, AlertasConfigTable.tsx e cria supabase/functions/_shared/alertas.ts
  - supabase/functions/stock-alert/index.ts:34 lê alertas_config (tipo, ativo, threshold_valor, threshold_dias, severidade) e chama montarAlertas(withStock, config)

### AUTO-01#6. AUTO-01#6 — AUTO-01#6 — cron-daily/cron-weekly dependem de tabelas/RPCs inexistentes

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Tabelas sessions, cron_logs, activity_logs, lots seguem sem CREATE TABLE em qualquer migration.
  - recalculate_weekly_stats não existe em nenhum arquivo.
  - cron-daily/cron-weekly continuam sem cron.schedule em qualquer migration (confirmado no grep geral).
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts:16,47 — usa `supabase.from('sessions')` e `supabase.from('cron_logs')`.
  - supabase/functions/cron-weekly/index.ts:22-51 — usa `supabase.from('products')` (schema EN), `supabase.from('activity_logs')`, `supabase.rpc('recalculate_weekly_stats')`, `supabase.from('cron_logs')`.
  - Grep em todo supabase/migrations/*.sql por `CREATE TABLE IF NOT EXISTS public.sessions`, `public.cron_logs`, `public.activity_logs`, `public.lots` e por `recalculate_weekly_stats`: nenhum resultado — essas 5 dependências continuam inexistentes no HEAD.

### BANCO-01#10. BANCO-01#10 — BANCO-01#10 — batch-import usa import_logs/categories/units_of_measure/suppliers/receiving_documents

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - categories, units_of_measure, receiving_documents continuam sem existir em nenhuma migration; import_logs tem migration (20240119_import_logs.sql) mas não aparece no schema aplicado (types.ts)
  - suppliers existe mas sem a coluna 'code' usada no lookup — importReceiving sempre falha com 'Fornecedor não encontrado'
  - import de produtos (importProducts) roda contra a tabela real 'products', mas degrada silenciosamente sem categoria/unidade, mascarando o problema
  - sem chamador no repo
- **Evidência no HEAD:**
  - supabase/functions/batch-import/index.ts:85 (.from("import_logs")), :115 (.from("categories")), :116 (.from("units_of_measure")), :207 (.from("suppliers")), :209 (.eq("code", receiving.supplier_code)), :218 (.from("receiving_documents"))
  - .edges-tabelas-baseline.json:12,16,30,38 — categories, import_logs, receiving_documents e units_of_measure ainda listadas como quebradas para batch-import
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19-26 — criou public.suppliers (id,name,email,lead_time_days,created_at,updated_at), SEM coluna "code" que batch-import usa no .eq()

### BANCO-01#12. BANCO-01#12 — BANCO-01#12 — cancel-order corrigido para a tabela orders, ainda sem chamador

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhum componente/hook em src/ chama cancel-order
- **Evidência no HEAD:**
  - supabase/functions/cancel-order/index.ts:16-19 — comentário explícito: "Antes operava em sales_orders, que não existe no banco de produção"
  - supabase/functions/cancel-order/index.ts:41-45,62-71 — agora usa .from("orders") com select(id,codigo,status,cliente_nome) e update(status,observacoes,updated_at), colunas confirmadas na migration supabase/migrations/20260512180116_...sql:10-21
  - git log -1 --format=%B 37217c6 (PR #368, HEAD atual) — "cancel-order: orders (+ fluxo de status do kanban) no lugar de sales_orders"

### BANCO-01#13. BANCO-01#13 — BANCO-01#13 — carrier-track: shipments existe mas update usa coluna errada

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - update sempre falha silenciosamente por nome de coluna (status vs current_status); rastreio nunca é persistido
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql — cria public.shipments (comentário: "reabilita carrier-track (BANCO-01 removeu deploy por tabela inexistente)")
  - supabase/functions/carrier-track/index.ts:78-89 — faz .from("shipments").update({status: currentStatus, ...}).eq("tracking_number", ...) dentro de try/catch não-fatal
  - src/integrations/supabase/types.ts (bloco shipments) — colunas reais são carrier, created_at, current_status, id, last_tracking_update, tenant_id, tracking_events, tracking_number, updated_at — NÃO existe coluna "status" (só "current_status")

### BANCO-01#16. BANCO-01#16 — BANCO-01#16 — create-lot corrigido para tabela lotes, mas sem chamador

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - sem integração ponta a ponta — nenhuma tela/hook em src/ invoca create-lot
- **Evidência no HEAD:**
  - supabase/functions/create-lot/index.ts:35-56 — usa .from("produtos") e .from("lotes") com colunas numero_lote, produto_id, quantidade_inicial, quantidade_atual, fornecedor, data_fabricacao, data_validade, status; usa Authorization do chamador (RLS admin/supervisor)
  - git log -- supabase/functions/create-lot/index.ts → commit 5d60d81 "fix: create-lot volta a gravar em lotes com a sessao do chamador (#360)"
  - src/lib/**tests**/create-lot-tabela-real.test.ts — guarda de regressão que confere tabela "lotes" (não "lots") e valida colunas contra src/integrations/supabase/types.ts

### BANCO-01#18. BANCO-01#18 — BANCO-01#18 — create-shipment grava em shipments com colunas incompatíveis

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - insert sempre falha por colunas inexistentes (order_id, status, shipped_at)
  - sem chamador no repo
- **Evidência no HEAD:**
  - supabase/functions/create-shipment/index.ts:27-37 — insert em .from("shipments") com {order_id, carrier, tracking_number, status: "created", shipped_at}, e checa `if (error) throw error`
  - src/integrations/supabase/types.ts (bloco shipments) — colunas reais: carrier, created_at, current_status, id, last_tracking_update, tenant_id, tracking_events, tracking_number, updated_at — SEM order_id, status ou shipped_at
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql — a tabela shipments foi criada para o carrier-track (PR #167), com schema diferente do que create-shipment espera

### BANCO-01#22. BANCO-01#22 — BANCO-01#22 — generate-pdf-report usa .from('recebimentos') inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - sem chamador em src/, outra edge, migration com cron/pg_net ou workflow
- **Evidência no HEAD:**
  - supabase/functions/generate-pdf-report/index.ts:33 — .from("recebimentos") (também usa posicoes_estoque:25 e eventos_triagem:29)
  - supabase/migrations/20251220114459_create_recebimentos_table.sql — CREATE TABLE public.recebimentos existe no HEAD (com enums status_recebimento/tipo_embalagem)
  - a tabela 'recebimentos' referenciada ainda em 20251231130323_8be970af...sql e 20260522135907_d6535911...sql
- **Contestação adversarial mudou o status:** O item já reconhece na própria lacuna que a afirmação original (tabela 'recebimentos' inexistente) está desatualizada: confirmei que supabase/migrations/20251220114459_create_recebimentos_table.sql cria public.recebimentos, e a tabela continua referenciada em migrations posteriores (20251231130323 e 20260522135907), sem DROP. supabase/functions/generate-pdf-report/index.ts:25,29,33 usa posicoes_es

### BANCO-01#25. BANCO-01#25 — BANCO-01#25 — source das 20 permanece no repo em supabase/functions/<slug>/, reversível por redeploy

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:6` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - check-expiration teve o source deletado (commit 1637f78) e não é mais reversível por redeploy simples a partir do HEAD; os demais 19 permanecem reversíveis
- **Evidência no HEAD:**
  - Confirmado presentes no HEAD (supabase/functions/<slug>/index.ts): adjust-inventory, ai-classification, alert-expiration, alert-pending-orders, alert-stock-low, backup-database, batch-import, boleto-generate, cancel-order, carrier-track, cleanup-sessions, create-lot, create-sales-order, create-shipment, cron-daily, cron-weekly, edi-process, generate-pdf-report, generate-pick-list (19 dos 20)
  - supabase/functions/check-expiration/ NÃO existe mais — removido pelo commit 1637f78 'chore: remove check-expiration, fonte morta que consultava lots (#362)' (26/11/2026), git log --diff-filter=D confirma a exclusão de supabase/functions/check-expiration/index.ts

### BANCO-01#26. BANCO-01#26 — BANCO-01#26 — nenhuma function referenciada pelo app foi tocada (app_refs=0, cross_fn_refs=0 nas 20)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:6` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 2 dos 20 slugs (alert-expiration e carrier-track) passaram a ter chamador real depois da remoção original: alert-expiration ganhou cron.schedule+pg_net (migration AUTO01, 21/11/2026) e carrier-track ganhou chamada em src/pages/IntegracaoTransportadoras.tsx — a afirmação 'app_refs=0, cross_fn_refs=0 nas 20' não vale mais para essas 2 no HEAD atual; se elas não foram redeployadas, o app/cron agora chama function que pode não existir mais em produçã
- **Evidência no HEAD:**
  - grep nos 20 slugs em src/, supabase/functions/_/index.ts e supabase/migrations/_.sql: adjust-inventory, ai-classification, alert-pending-orders, alert-stock-low, backup-database, batch-import, boleto-generate, cancel-order, check-expiration(removida), cleanup-sessions, create-lot, create-sales-order, create-shipment, cron-daily, cron-weekly, edi-process, generate-pdf-report, generate-pick-list per
  - supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:9-15 — cria cron.schedule('alert-expiration-daily', ...) chamando net.http_post para a edge alert-expiration; migrations de 26/11 (SEC_edges-cron-com-credencial.sql, SEC_cron-header-x-cron-secret.sql) mantêm esse job
  - src/pages/IntegracaoTransportadoras.tsx:98 — chama functions.invoke("carrier-track", ...), ou seja carrier-track agora tem chamador real em src/

### BANCO-01#3. BANCO-01#3 — BANCO-01#3 — as 20 funções tinham 0 refs em src/, 0 chamada cruzada, 0 cron: mortas

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Para as outras ~17 funções, 'mortas, 0 referências' continua batendo com o HEAD atual
  - A contagem exata de referências em 20/11/2026 (estado histórico citado no item original) é NÃO VERIFICÁVEL
- **Evidência no HEAD:**
  - Confirmado 0 src_refs / 0 cron / 0 cross-fn HOJE para 17 das 20: adjust-inventory, ai-classification, alert-pending-orders, alert-stock-low, backup-database, batch-import, boleto-generate, cancel-order, cleanup-sessions, create-sales-order, create-shipment, cron-weekly, edi-process, generate-pdf-report, generate-pick-list (grep -rl em src/, supabase/migrations/_.sql, supabase/functions/_/index.ts)
  - EXCEÇÃO 1 — carrier-track: src/pages/IntegracaoTransportadoras.tsx:98 chama invoke('carrier-track', ...) de verdade; supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql recriou a tabela shipments (CREATE TABLE + GRANT + ENABLE RLS + POLICY) e o comentário da migration diz 'reabilita carrier-track (BANCO-01 removeu deploy por tabela inexistente)' — deixou de ser morta
  - EXCEÇÃO 2 — create-lot: src/lib/**tests**/create-lot-tabela-real.test.ts referencia e testa supabase/functions/create-lot/index.ts; docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:7 confirma retorno a produção gravando em public.lotes

### BANCO-01#31. BANCO-01#31 — BANCO-01#31 — 20 slots liberados, zero quebra ativa, limite 100 com folga

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:9` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - alert-expiration e carrier-track (2 das 20) ganharam chamador real/cron após a classificação de "zero refs"; o doc só registra o retorno de create-lot, não o dessas duas
  - não há como confirmar sem acesso a produção se ambas foram redeployadas; se não, há caller ativo batendo em function supostamente deletada
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:9
  - supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:13-16 — cron diário chamando .../functions/v1/alert-expiration em produção (ookjbflsnoefnsixrspc), criado 1 dia após a remoção (commit b6fac32, 2026-11-21, #149)
  - src/pages/IntegracaoTransportadoras.tsx:98 — chama a edge "carrier-track" (uma das 20 listadas); caller adicionado em 2026-11-22 (commit 5cdd8ec, #167), 2 dias após a remoção

### BANCO-01#32. BANCO-01#32 — BANCO-01#32 — critério: 20 classificadas com evidência (grep + cross-fn + tabela ausente)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:10` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - critério foi válido no momento da auditoria (20/11) mas não foi reverificado após as mudanças de 21-26/11 em 2 das 20 funções
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:10
  - grep -rn em src/ hoje: 0 refs para 17 das 20 (adjust-inventory, ai-classification, alert-pending-orders, alert-stock-low, backup-database, batch-import, boleto-generate, cancel-order, cleanup-sessions, create-sales-order, create-shipment, cron-daily, cron-weekly, edi-process, generate-pdf-report, generate-pick-list) — metodologia ainda confere para esse subconjunto
  - check-expiration: fonte removido do repo em 2026-11-26 (commit 1637f78, PR #362, "fonte morta que consultava lots") — classificação original de 'morta' se confirma

### BANCO-01#35. BANCO-01#35 — BANCO-01#35 — bloqueio nenhum, redeploy a partir do source versionado

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:11` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - para check-expiration não há mais source versionado para redeploy; a afirmação de "bloqueio: nenhum" não vale mais para essa função
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:11
  - 19 das 20 ainda têm pasta em supabase/functions/<slug>/ (confirmado por ls)
  - check-expiration (uma das 20): supabase/functions/check-expiration/index.ts deletado em 2026-11-26 (commit 1637f78, PR #362)

### BANCO-01#36. BANCO-01#36 — BANCO-01#36 — Estado: EXECUTADO

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:12` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - "EXECUTADO" como estado final não reflete os 2 eventos pós-doc não registrados (alert-expiration, check-expiration)
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:12
  - a remoção original (100→80 em produção) foi registrada e a PR #133 que documenta fechou com CI verde
  - desde então, pelo menos 3 das 20 mudaram de estado sem atualização equivalente no doc: create-lot voltou (documentado, #360/F435); alert-expiration voltou com cron diário (commit b6fac32, #149, 21/11, não citado no doc); check-expiration teve o fonte deletado do repo (commit 1637f78, #362, 26/11, não citado no doc)

### BANCO-01#7. BANCO-01#7 — BANCO-01#7 — alert-pending-orders usa .from('alerts') inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A tabela 'alerts' inexistente citada no achado original foi corrigida, mas a função não tem chamador nenhum e grava em stock_alerts, que a UI não consome
  - Bug adicional confirmado: filtro de status com valor 'aberto' inexistente no enum order_status quebra a query sempre que a função é chamada
- **Evidência no HEAD:**
  - supabase/functions/alert-pending-orders/index.ts:36 — agora usa `.from("orders")` (não mais 'alerts'/'customers'); linha 64 grava em `.from("stock_alerts")`
  - supabase/migrations/20260512180116_3205b2c7...sql:10-21 — CREATE TABLE public.orders com exatamente as colunas lidas (codigo, cliente_nome, status, data_prometida, created_at); supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:46 — CREATE TABLE stock_alerts
  - Commit HEAD 37217c6 (#368) é o que corrigiu isso: 'alert-stock-low / alert-pending-orders: produtos/estoque_posicao/orders -> stock_alerts'

### BANCO-01#8. BANCO-01#8 — BANCO-01#8 — alert-stock-low usa .from('alerts') inexistente

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Defeito da tabela inexistente corrigido, mas a função continua sem chamador e grava em stock_alerts, que a UI não lê — duplica o papel de stock-alert (que grava em alertas_historico, a tabela de fato consumida pela tela de alertas)
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/index.ts:22-24,58-61,91 — hoje lê `produtos`+`estoque_posicao` e grava em `.from("stock_alerts")`; comentário nas linhas 9-14 do próprio arquivo diz explicitamente 'Antes consultava products e location_stock... e gravava em alerts'
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:46 — stock_alerts existe
  - Commit HEAD 37217c6 (#368): mesma correção aplicada junto com alert-pending-orders

### BASE#14. BASE#14 — BASE#14 — Edge functions deployadas: 100; diretórios locais: 250

- **Fonte:** `docs/pendencias/_linha-de-base.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - "100 deployadas (limite plano)" exige Management API do Supabase em produção — bloqueado
  - AGENTS.md diz 248 index.ts, contagem real nesta sessão é 247 — discrepância menor na própria documentação, não no item em si
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:22 — "Edge functions deployadas: 100 (limite plano); diretórios locais: 250"
  - `ls supabase/functions \| wc -l` (rodado nesta sessão) = 250 — confere exatamente com "diretórios locais: 250"
  - AGENTS.md (seção Serviços) cita "248 funções com index.ts (+ _shared/ e tests/, que não são funções)" = 248+2 = 250, consistente com os 250 diretórios contados

### BASE#16. BASE#16 — BASE#16 — nenhuma das 20 funções problemáticas é referenciada pelo app (0 imports em src/)

- **Fonte:** `docs/pendencias/_linha-de-base.md:27` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Não há como confirmar quais eram exatamente "as 20" funções do baseline original (lista de deploy), então não é possível afirmar que todas as 20 originais continuam sem chamador
- **Evidência no HEAD:**
  - grep .from() em supabase/functions/_/index.ts (exceto \_shared/tests) vs CREATE TABLE em supabase/migrations/_.sql: hoje 28 functions locais citam 33 tabelas inexistentes (adjust-inventory, ai-classification, backup-database, batch-import, boleto-generate, carrier-label, cleanup-sessions, create-sales-order, cron-daily, cron-weekly, edi-process, generate-pick-list, inventory-reserve, invoice-genera
  - commit 5cdd8ec (fix(qual01): rastreio real via carrier-track, #167) mostra o caso inverso: carrier-track citava tabela inexistente (shipments) e não tinha chamador antes de 20/11; depois ganhou tabela real E chamador real em src/pages/IntegracaoTransportadoras.tsx:98

### BASE#17. BASE#17 — BASE#17 — 47 tabelas inexistentes citadas via .from() em 51 funções locais, 27 não deployadas

- **Fonte:** `docs/pendencias/_linha-de-base.md:28` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A parte "27 não deployadas" depende de saber quais das ~250 functions locais estão entre as ~100 deployadas em produção — não verificável neste checkout
- **Evidência no HEAD:**
  - checagem estática equivalente no HEAD atual (grep .from() em supabase/functions/_/index.ts contra CREATE TABLE em supabase/migrations/_.sql) encontra 33 tabelas inexistentes em 28 funções locais, abaixo de 47/51 do baseline
  - redução explicada em parte por supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3 (shipments) e supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6 (integration_logs), ambas criadas após 20/11

### BASE#18. BASE#18 — BASE#18 — 120 arquivos de página em src/pages/** + src/features/*/pages/**

- **Fonte:** `docs/pendencias/_linha-de-base.md:32` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Metodologia exata do "120" no doc-base não está documentada (incerto se incluía arquivos de teste), então a comparação numérica exata permanece incerta
- **Evidência no HEAD:**
  - find src/pages -type f \( -name '_.tsx' -o -name '_.ts' \) \| grep -v **tests** \| wc -l → 77; find src/features -path '_/pages/_' -type f ... \| grep -v **tests** → 15; total 92 sem testes (107-108 incluindo **tests**/.test.tsx) — bem abaixo dos 120 do baseline
  - git show 50bad1a --stat (commit 'docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134)', 20/11/2026 17:50:07 -03:00) lista 34 arquivos de página deletados (Recebimento.tsx, Triagem.tsx, Estoque.tsx, CurvaABC.tsx, DashboardTempoReal.tsx, KPIsOperacionais.tsx, PrevisaoDemandaIA.tsx, etc.), explicando a maior parte da queda

### BASE#19. BASE#19 — BASE#19 — 85 referências de página nos routers, 0 rota para arquivo inexistente

- **Fonte:** `docs/pendencias/_linha-de-base.md:33` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Evidência no HEAD:**
  - tabela de rotas regerada para este HEAD (93 linhas) tem 92 entradas apontando para arquivo; só '/ -> None' não resolve porque usa lazy() em src/App.tsx:17 (const Index = lazy(() => import('./features/dashboard/pages/DashboardPage')))
  - script local (os.path.isfile) sobre as 92 entradas confirma 0 arquivo inexistente — a parte qualitativa do baseline continua verdadeira
  - total atual de 92 é maior que os 85 do baseline

### BASE#23. BASE#23 — BASE#23 — Risco 2: 52 fns p/ tabelas inexistentes → 20 deployadas + 0 refs → CONFIRMADO (gap morto)

- **Fonte:** `docs/pendencias/_linha-de-base.md:42` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Não reconferi individualmente as 28 funções restantes citadas no índice como sem chamador — aceitei o índice como estava, só validei o ponto de maior impacto (carrier-track)
  - '20 deployadas' depende da Supabase Management API/produção, fora do escopo permitido nesta tarefa
- **Evidência no HEAD:**
  - mesma apuração estática do idx 182/BASE#17: hoje 28 funções locais citam 33 tabelas inexistentes (vs '52 fns' do risco / '47 tabelas-51 funções' da linha de base), nenhuma das 28 com chamador em src/, migration ou outra edge (confirmado via índice 'sem chamador' regerado para este HEAD)
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql + src/pages/IntegracaoTransportadoras.tsx:98 (commit 5cdd8ec, #167): carrier-track deixou de citar tabela inexistente e ganhou chamador real, reduzindo o gap

### BASE#24. BASE#24 — BASE#24 — Risco 3: cron sem trigger manual → 0 crons ativos → MUDOU

- **Fonte:** `docs/pendencias/_linha-de-base.md:43` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 'Ativo' é estado de cron.job em produção; AGENTS.md confirma que migrations são aplicadas manualmente, e acesso a produção está fora do escopo permitido — não há como confirmar aqui se essas 9 migrations já foram aplicadas
- **Evidência no HEAD:**
  - desde 20/11 entraram ao menos 9 migrations com cron.schedule(...): supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:13, 20261121120000_EST01_stock-alert-cron.sql:13, 20261121130000_AUTO01_alert-expiration-cron.sql:13, 20261126090000_SEC_edges-cron-com-credencial.sql, 20261126120000_SEC_cron-header-x-cron-secret.sql:29, 20261126130000_CAT_produtos-sync.sql:46, 20261126190000_PERF_cro
  - critério estático ('job: cron.schedule em migration') passa a ser atendido, o que não constava na medição de 20/11 ('0 crons ativos')

### BASE#26. BASE#26 — BASE#26 — Coverage gate falso → thresholds 6/7/5/5 reais → CONFIRMADO (baixo)

- **Fonte:** `docs/pendencias/_linha-de-base.md:45` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Inconsistência de documentação (AGENTS.md cita 12/55/25/12, desatualizado) não foi corrigida nesta sessão
  - Escopo de cobertura continua restrito a src/services/**, src/features/**/services/**, src/lib/** — risco de gate baixo/não cobrir UI procede
- **Evidência no HEAD:**
  - vitest.config.ts:29-34 — thresholds atuais: lines 6, branches 8, functions 5, statements 6 (não mais 6/7/5/5)
  - git log --oneline -- vitest.config.ts → commit 7827efb 'chore: CICD-01 sobe thresholds de cobertura para refletir valor real (#135)'
  - .github/workflows/qa.yml:52 roda 'npm run test:coverage' (gate real executa, não é só decorativo)

### BASE#27. BASE#27 — BASE#27 — Docs defasadas → ESTADO_ATUAL.md 16/08 → CONFIRMADO

- **Fonte:** `docs/pendencias/_linha-de-base.md:46` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Seção de 16/08 permanece sem correção, só com adendo — defasagem parcial por desenho (histórico preservado), como o próprio doc explica
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:3 — ainda mostra 'Auditoria de estado executada em 16/08/2026' no cabeçalho original
  - ESTADO_ATUAL.md:12 — seção '## 🔄 Atualização 21/11/2026 — estado real medido (Fase 1 do backlog)' já foi acrescentada, atualizando vários números

### BASE#30. BASE#30 — BASE#30 — Math.random/TODO/mock → 47 + 11 + 10 em src/ → CONFIRMADO

- **Fonte:** `docs/pendencias/_linha-de-base.md:49` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Números originais do doc-base (47/11/10) já estavam defasados antes da linha-de-base ser escrita; QUAL-01 triou mas não migrou Math.random para RNG determinístico (decisão consciente, não pendência ativa segundo o doc)
- **Evidência no HEAD:**
  - grep atual em src/ (excl. **tests**/.test./.spec./.stories): Math.random → 23 arquivos / 38 chamadas; TODO\|FIXME (\b) → 0; token 'MOCK' maiúsculo → 0 arquivos
  - docs/pendencias/QUAL-01-mathrandom-todo-mock.md: recontagem de 21/11/2026 (main@8bac5a94) já achava Math.random 28 arquivos/55 chamadas (majoritariamente efeito visual: Fireworks.tsx, Confetti.tsx), TODO/FIXME 0, MOCK ~9 arquivos (dev/teste) — status '✅ TRIADO'

### BASE#31. BASE#31 — BASE#31 — 10 tabelas sem consumidor → 0 tabelas sem ref em código → OBSOLETO

- **Fonte:** `docs/pendencias/_linha-de-base.md:50` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Não verifiquei se essas 3 tabelas têm uso via trigger SQL interno (fora do alcance de grep em src/ e supabase/functions/)
- **Evidência no HEAD:**
  - Script: para as ~94 tabelas criadas em supabase/migrations/*.sql (CREATE TABLE), grep em src/ e supabase/functions/ por referência — 3 tabelas sem nenhuma referência de código de app/edge: audit_logs, inventory_count_items, inventory_counts
  - Essas 3 só aparecem em migrations legadas (supabase/migrations/20240115000002_audit_logs.sql, 20240116_audit_logs.sql, 20240115000003_inventory_counts.sql, 20240117_inventory_count.sql) — nomes duplicados/legados de audit_log e inventario_contagens, que são as tabelas de fato usadas pelo app

### BASE#8. BASE#8 — BASE#8 — CI main: 8 runs success em 20/11/2026 incluindo QA Checklist

- **Fonte:** `docs/pendencias/_linha-de-base.md:13` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - A contagem exata '8 runs success' não foi reconferida run a run contra os 46 reais; há ao menos 1 cancelled no dia e o workflow 'QA Checklist' citado nunca roda em push para main.
- **Evidência no HEAD:**
  - `gh run list --branch main --created 2026-11-20` (somente leitura, rodado nesta sessão) retorna 46 execuções no dia; workflows distintos encontrados: "CI Pipeline", "Automação local", "CD - Deploy Vercel", "Contexto para agentes de IA", "Notifica falha na main" — nenhuma execução chamada "QA Checklist" aparece para branch=main nesse dia
  - .github/workflows/qa.yml:1 — `name: QA Checklist (PR)`: o workflow só dispara em evento de pull_request, não em push para main, o que explica a ausência na listagem de runs de main
  - No mesmo dia há 1 run com status "cancelled" (CI Pipeline, run 44802096470, associado ao commit do PR #131, 2026-11-20T19:26:11Z) — não é "success"

### BASE#9. BASE#9 — BASE#9 — Cobertura vitest.config.ts 6/7/5/5, gate até 70/60/60/70

- **Fonte:** `docs/pendencias/_linha-de-base.md:14` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Números citados na baseline (6/7/5/5) ficaram defasados; HEAD atual é 6/8/5/6 por commit posterior ao próprio baseline. Meta final 70/60/60/70 ainda distante.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:14 — "thresholds reais lines 6 / branches 7 / functions 5 / statements 5 ... Gate definido para subir 5pp/rodada até 70/60/60/70"
  - vitest.config.ts:28-34 (lido nesta sessão) — thresholds atuais no HEAD: `lines: 6, branches: 8, functions: 5, statements: 6`, com comentário "Coverage gate — valores reais medidos (12/2026); sobe 5pp por rodada até 70/60/60/70"
  - git log -- vitest.config.ts → commit 7827efb "chore: CICD-01 sobe thresholds de cobertura para refletir valor real (#135)" em 2026-11-20 18:13:21 -0300, POSTERIOR ao commit 100e8f9 (#132, 16:48:59 -0300) que introduziu a própria linha-de-base.md

### CICD-01#2. CICD-01#2 — CICD-01#2 — vitest.config.ts em 6/7/5/5, include services/features-services/lib

- **Fonte:** `docs/pendencias/CICD-01-cobertura-gate.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - item descreve o estado anterior ao PR #135 (branches caiu de 7 para a medida real 8, já superado); nenhuma ação pendente
- **Evidência no HEAD:**
  - docs/pendencias/CICD-01-cobertura-gate.md:4
  - vitest.config.ts:20 — include: ["src/services/**", "src/features/**/services/**", "src/lib/**"] (idêntico, confere)
  - vitest.config.ts:27-30 — thresholds atuais: lines 6, branches 8, functions 5, statements 6 (não mais 6/7/5/5)

### CICD-01#4. CICD-01#4 — CICD-01#4 — executar o plano de subida gradual dos thresholds

- **Fonte:** `docs/pendencias/CICD-01-cobertura-gate.md:5` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhuma rodada adicional de subida de threshold desde 20/11/2026 até o HEAD atual (28/11/2026) — plano gradual parou na 1ª rodada
  - gap entre threshold atual (6/8/5/6) e meta final (70/60/60/70) permanece enorme, sem próxima rodada agendada ou automatizada
- **Evidência no HEAD:**
  - git log --oneline -- vitest.config.ts: só 2 commits em toda a história do arquivo — 52b02f6 (criação, thresholds 6/7/5/5) e 7827efbd/#135 (20/11/2026, thresholds 6/8/5/6)
  - .github/workflows/qa.yml:50-52 e :189-204 — step 'Unit tests' (npm run test:coverage) é checagem obrigatória que barra o merge (steps.test.outcome precisa ser 'success')

### DOC-01#2. DOC-01#2 — DOC-01#2 — CI 0/8 (antigo) vs verde 8/8 (real 20/11)

- **Fonte:** `docs/pendencias/DOC-01-estado-defasado.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - CI principal ('CI Pipeline'/ci.yml) está atualmente quebrado em main: as 5 execuções mais recentes (29/11/2026) são todas 'failure', contradizendo a evidência de que elas seriam 'success'. A afirmação de que o estado 'verde 8/8' permanece válido hoje não se sustenta — só o snapshot pontual de 20/11 (PR #135) está provado.
- **Evidência no HEAD:**
  - docs/pendencias/DOC-01-estado-defasado.md:4
  - GitHub check runs do PR #135: total_count=8, 6 'success', 1 'skipped' (Supabase Preview, não é falha), 1 'neutral' (Vercel Agent Review) — nenhum 'failure', ou seja, 8/8 sem vermelho
  - GitHub Actions 'CI Pipeline' (ci.yml) nas 5 execuções mais recentes em main (HEAD 37217c6 e anteriores, 29/11/2026): todas status=completed conclusion=success
- **Contestação adversarial mudou o status:** A parte histórica (20/11) se sustenta: via GitHub MCP, os check runs do PR #135 (sha 856fa2c) têm total_count=8, com 6 'success' (Playwright E2E, Contratos da automação local, Quality Gate, Dependency Review, Validate Codebase, Vercel Preview Comments), 1 'skipped' (Supabase Preview) e 1 'neutral' (Vercel Agent Review) — nenhum 'failure', confirmando 'verde 8/8 real 20/11' tal como ESTADO_ATUAL.md

### DOC-01#6. DOC-01#6 — DOC-01#6 — 24 páginas órfãs (antigo) vs 35 (real, segundo DOC-01)

- **Fonte:** `docs/pendencias/DOC-01-estado-defasado.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - o número citado em DOC-01-estado-defasado.md:4 (35) não bate com o número medido e executado em FRONT-01-paginas-orfas.md e no PR #134 (34) — nenhum dos dois documentos foi corrigido para reconciliar a diferença
- **Evidência no HEAD:**
  - docs/pendencias/DOC-01-estado-defasado.md:4 — afirma 'real: 35'
  - docs/pendencias/FRONT-01-paginas-orfas.md:1,3,11 (título e corpo) — 'FRONT-01 — 34 páginas órfãs' / 'Estado real (20/11/2026): 34 páginas' / 'Executado: 34/34 removidas'
  - commit 50bad1a 'docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134)' — título do próprio PR confirma 34, não 35

### EA-00#4. EA-00#4 — EA-00#4 — 'nada aqui foi escrito à mão: cada afirmação tem comando/medição própria registrada'

- **Fonte:** `ESTADO_ATUAL.md:18-19` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Verificados em profundidade apenas BANCO-01 e _linha-de-base.md; AUTO-01, CICD-01, DOC-01, EST01 e QUAL-01 foram confirmados apenas como existentes, não lidos linha a linha para validar cada afirmação específica da tabela — amostragem, não cobertura total.
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:18-19 contém a frase exata
  - Todos os docs de execução referenciados na tabela existem: docs/pendencias/AUTO-01-cron-automacao.md, BANCO-01-functions-tabelas-inexistentes.md, CICD-01-cobertura-gate.md, DOC-01-estado-defasado.md, EST01-stock-alert-backbone.md, FRONT-01-paginas-orfas.md, QUAL-01-mathrandom-todo-mock.md
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:6-10 e docs/pendencias/_linha-de-base.md:19,41 trazem medição/critério de aceite detalhados, não apenas afirmação solta

### EA-NUM#1. EA-NUM#1 — EA-NUM#1 — Edge Functions com index.ts: 248

- **Fonte:** `ESTADO_ATUAL.md:36` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Não investigada a causa exata do drift de 1 função entre a medição original (21/11) e o HEAD (28/11) — não essencial para o veredito numérico.
- **Evidência no HEAD:**
  - find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts \| wc -l => 247 (não 248)
  - supabase/functions/_shared/ e supabase/functions/tests/ corretamente não contam (sem index.ts), confirmando que a metodologia de contagem é a mesma do doc

### EA-NUM#3. EA-NUM#3 — EA-NUM#3 — Páginas em src/pages + subpastas: 76 arquivos; 0 órfãs

- **Fonte:** `ESTADO_ATUAL.md:37` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Contagem de páginas desatualizada em 1 unidade (77 vs 76) por crescimento do código entre a medição original e o HEAD 28/11; a afirmação de 0 órfãs continua válida.
- **Evidência no HEAD:**
  - find src/pages -type f \( -name '_.tsx' -o -name '_.ts' \) -not -path '_**tests**_' -not -name '_.test._' \| wc -l => 77 (não 76)
  - scratchpad/base_fatos_head.md (inventário de rotas regerado no HEAD) lista 'problemas: []' no bloco de rotas — nenhuma página órfã detectada, então a parte '0 órfãs' se sustenta
  - git log --since=2026-11-21 --diff-filter=A --name-only -- 'src/pages/_.tsx' 'src/pages/\**/_.tsx' mostra páginas novas após a medição de 21/11: src/pages/SetorConserto.tsx, src/pages/admin/FeatureFlagsPage.tsx, src/pages/admin/AutomacoesPage.tsx, src/pages/admin/ObservabilidadePage.tsx, src/pages/InventarioCicloDetalhe.tsx

### EA-NUM#4. EA-NUM#4 — EA-NUM#4 — Migrations: 166 arquivos

- **Fonte:** `ESTADO_ATUAL.md:38` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Não foi feita uma contagem exata de quantas migrations foram adicionadas desde a medição original (apenas confirmado que o total subiu de 166 para 209).
- **Evidência no HEAD:**
  - ls supabase/migrations/*.sql \| wc -l => 209 (não 166)
  - git log --oneline --since=2026-11-21 --name-only -- supabase/migrations \| grep -c '\.sql$' => 45 toques em arquivos .sql desde a data da medição, consistente com o crescimento de 166 para 209

### EA-NUM#5. EA-NUM#5 — EA-NUM#5 — Cron ativo: 2 jobs (db-health-check, reorder-check-daily)

- **Fonte:** `ESTADO_ATUAL.md:38` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Confirmação ao vivo de quantos dos 6 jobs definidos em migration estão de fato ativos em pg_cron.job hoje exige consulta a produção, vedada nesta tarefa; a medição citada no comentário da migration é de uma execução anterior, não desta auditoria.
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:11-15 — job 'db-health-check' (@hourly)
  - supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:46-62 (última reescrita) — job 'reorder-check-daily' ('30 6 * * *')
  - supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:64-80 — job 'stock-alert-daily' ('45 6 * * *')

### EA-NUM#8. EA-NUM#8 — EA-NUM#8 — Backbone EST01: 2 RPCs get_reorder_point e get_min_stock_threshold

- **Fonte:** `ESTADO_ATUAL.md:40-41` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - get_min_stock_threshold é código morto (RPC+GRANT existem, zero chamador em todo o repo) — só get_reorder_point tem cadeia ponta a ponta (cron reorder-check-daily → check-reorder → RPC)
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:57-72 CREATE FUNCTION get_reorder_point; :75-90 CREATE FUNCTION get_min_stock_threshold; ambas com GRANT EXECUTE a authenticated/service_role (linhas 103-104) — as duas RPCs existem
  - supabase/functions/check-reorder/index.ts:17 — chama supabase.rpc('get_reorder_point') (único caller encontrado)
  - grep -rn get_min_stock_threshold em src/ e supabase/ => só aparece em src/integrations/supabase/types.ts:5528 (tipo gerado) e na própria migration — nenhuma chamada real

### EA-PEND#10. EA-PEND#10 — EA-PEND#10 — integrar ERPs

- **Fonte:** `ESTADO_ATUAL.md:49` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - credenciais/endpoints reais de SAP/TOTVS/marketplaces ausentes — dependem de segredo/produção, não verificável estaticamente
  - função genérica integration-erp permanece sem chamador no frontend, ao contrário das 6 integrações específicas da UI
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:20 item 11 — Fase 1 (backbone) ✅: migration ERP01_integration_backbone, 10 edge functions deployadas, cliente _shared/erp.ts com circuit breaker; Fase 2 pendente (credenciais reais) descrita como bloqueio de negócio
  - src/pages/admin/IntegrationsPage.tsx:29,38,47,58,68,78 — chama de fato integration-sap, integration-totvs, integration-amazon, integration-mercado-livre, integration-ifood, integration-rappi via supabase.functions.invoke (linha 117)
  - supabase/functions/integration-erp/index.ts existe mas, assim como integration-marketplace/accounting/ecommerce, não é chamado por nenhuma dessas 6 integrações listadas na UI (base_fatos_head.md:164 confirma 'integration-erp' entre as 206 sem chamador)

### EA-PEND#5. EA-PEND#5 — EA-PEND#5 — pendência aberta multi-tenant Fase 2

- **Fonte:** `ESTADO_ATUAL.md:48` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - tabela products (catálogo usado por reposição/alertas/integrações) fora do isolamento por tenant
  - sem mecanismo de troca de tenant no frontend (hook órfão) nem Auth Hook no servidor para o claim preferencial — o fallback por tenant_members não permite escolher entre múltiplos tenants
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:1-94 — migration 'WMS-9 Fase 2: isolamento de dado de negocio por tenant', já aplicada/mergeada antes do HEAD, cria effective_tenant_id()/default_tenant_id() e policies RESTRICTIVE por tenant_id em ~72 tabelas
  - docs/qa/03-ACHADOS.md:2355-2360 (achado sobre gap de cobertura) — de 99 tabelas com RLS, 11 ficaram fora da lista da Fase 2, entre elas `products` (o catálogo central usado por reposição, alertas e integrações ERP/marketplace), cuja policy continua `USING (true)` — supabase/migrations/20260619150429_...sql:27-30
  - docs/qa/03-ACHADOS.md:2362-2370 (F226) — 'Não existe troca de tenant': current_tenant_id() depende de um JWT claim que nenhum Auth Hook preenche, src/hooks/useCurrentTenant.ts:42-49 não é importado por nenhuma tela, e todo cadastro novo cai fixo no tenant 'default' (trigger trg_attach_user_default_tenant) — 'O multi-tenant está montado e inerte'

### EA-PEND#7. EA-PEND#7 — EA-PEND#7 — pendência aberta picking por voz

- **Fonte:** `ESTADO_ATUAL.md:48` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - só o código de barras é preenchido por voz; a quantidade coletada continua manual
  - useSpeechSynthesis existe mas é código morto — não há instrução/retorno falado, fluxo não é hands-free completo
- **Evidência no HEAD:**
  - git log --oneline --all -- src/hooks/useSpeechRecognition.ts: commit d5e0c45 'feat: picking por voz - liga useSpeechRecognition ao scan de produto (#156)'
  - src/features/picking/pages/PickingPage.tsx:23,37-51,178-193 — rota /picking carrega este arquivo; botão de microfone (Mic/MicOff) chama startVoice/stopVoice de useSpeechRecognition, preenche scannedCode com o transcript e valida contra o produto da tarefa
  - src/hooks/useSpeechRecognition.ts:1-37 — usa Web Speech API real (SpeechRecognition/webkitSpeechRecognition), não é mock/stub

### EA-PEND#8. EA-PEND#8 — EA-PEND#8 — builder de relatórios

- **Fonte:** `ESTADO_ATUAL.md:48-49` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhuma rota/página em src/routes ou src/pages chama report-custom
  - sem UI de seleção de campos/filtros/formato para o usuário montar um relatório ad-hoc
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:48-49 — lista 'builder de relatórios' como pendência aberta
  - grep -i 'builder.*relat\|ReportBuilder\|report-builder' em src/ → 0 arquivos
  - src/pages/Relatorios.tsx:55,124,396,410 — só tem drag-and-drop de widgets (dnd-kit) para reordenar o que já existe, não construtor de relatório

### EF#1. EF#1 — EF#1 — supabase/functions/ tem 248 diretórios: 246 funções + _shared/ + tests/

- **Fonte:** `docs/agentes/edge-functions.md:7` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - docs/agentes/edge-functions.md:7 precisa de atualização de número (249/247, não 248/246)
- **Evidência no HEAD:**
  - `find supabase/functions -maxdepth 1 -mindepth 1 -type d \| wc -l` = 249 (não 248)
  - `find supabase/functions -maxdepth 2 -name index.ts \| wc -l` = 247 (não 246); loop confirmando que toda pasta além de `_shared` e `tests` tem `index.ts`
  - `supabase/functions/README.md` é o único arquivo (não-diretório) na raiz, explicando a diferença entre `ls \| wc -l` (250, inclui o README) e `ls -d */ \| wc -l` (249, só diretórios)

### EF#11. EF#11 — EF#11 — 201/247 usam SUPABASE_SERVICE_ROLE_KEY

- **Fonte:** `docs/agentes/edge-functions.md:44` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Doc precisa de correção pontual (198, não 201)
- **Evidência no HEAD:**
  - grep -rl "SUPABASE_SERVICE_ROLE_KEY" supabase/functions --include=index.ts \| wc -l → 198 (de 247), não 201
  - docs/agentes/edge-functions.md:44

### EF#14. EF#14 — EF#14: service_role é regra (201/247), autenticação de usuário é exceção (35/247)

- **Fonte:** `docs/agentes/edge-functions.md:59` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Nenhum script versionado no repo reproduz os números 201/35/36 do doc; valores medidos neste HEAD com grep simples: service_role 198/247, checagem de auth 14-50/247 dependendo do padrão — divergência relevante, não apenas arredondamento.
- **Evidência no HEAD:**
  - docs/agentes/edge-functions.md:59 contém exatamente o texto citado no item
  - find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts \| wc -l = 247 (confere com o universo medido pelo doc)
  - grep -rl SUPABASE_SERVICE_ROLE_KEY supabase/functions --include=index.ts \| wc -l = 198/247 (doc afirma 201/247 — mesma ordem de grandeza, ~80%)
- **Contestação adversarial mudou o status:** docs/agentes/edge-functions.md:59 contém de fato o texto citado ('autenticação de usuário é a exceção (35/247), enquanto service_role... é a regra (201/247)'), e a direção qualitativa (service_role domina) se confirma: grep -rl SUPABASE_SERVICE_ROLE_KEY --include=index.ts = 198/247 (próximo de 201). Mas o número 'exceção (35/247)' não se reproduz: testei 3 padrões neste HEAD — auth.getUser()\|Auth

### EST01#22. EST01#22 — EST01#22 — ligar alert-stock-low (pendente, dependia de location_stock/alerts)

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:30` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Função corrigida mas sem nenhum chamador (cron, workflow ou src) — não está 'ligada' como o item exige.
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/index.ts:1-15 — comentário no próprio código: 'Lê produtos + estoque_posicao (as tabelas que existem) e grava em stock_alerts... Antes consultava products e location_stock, que não existem aqui, e gravava em alerts' — bloqueio de schema removido
  - supabase/functions/alert-stock-low/index.ts:91 grava em public.stock_alerts, tabela real criada em 20261121090000_EST01_stock-alert-backbone.sql
  - base_fatos_head.md (índice regerado neste HEAD) lista 'alert-stock-low' entre as 206 edge functions 'sem chamador' — nenhum src/, migration com cron.schedule/pg_net ou workflow chama esta função

### EST01#6. EST01#6 — EST01#6 — raio de impacto: check-reorder/safety-stock deployadas e reorder-check/stock-alert em disco passam a ter schema válido

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:7` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - safety-stock nunca referenciou products/current_stock/suppliers — a alegação de que ela 'passa a ter schema válido' por causa do EST01 não se sustenta no código, em nenhum commit
  - stock-alert foi reescrita (PR #355) para usar produtos/alertas_historico, deixando de depender do schema EST01
  - correção necessária: a lacuna 'stock_alerts ficou sem nenhum escritor em supabase/functions/' está factualmente errada — há 3 escritores (alert-pending-orders/index.ts:64, alert-stock-low/index.ts:91, stock-movement/index.ts:152), mas todos são órfãos (sem chamador vivo no índice do HEAD), o que deveria substituir a frase atual
- **Evidência no HEAD:**
  - supabase/functions/check-reorder/index.ts:15-19 — lê products.stock_quantity/reorder_point/reorder_quantity, colunas criadas em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16; função já existia antes do EST01 (git log mostra criação em 52b02f6, antes de 21/11) e de fato dependia do schema novo para não falhar.
  - supabase/functions/reorder-check/index.ts:19-50 — lê suppliers/products (current_stock, reorder_point, safety_stock, avg_daily_sales, supplier_id, min_order_qty) e grava em reorder_suggestions, exatamente o schema de supabase/migrations/20261121090000_...sql:6-54.
  - supabase/functions/safety-stock/index.ts:21-29 — usa só a tabela produtos (PT) com estoque_minimo/ponto_pedido/giro_mensal; git log --follow nesse arquivo não mostra nenhum commit do EST01 nem referência a products/current_stock em nenhum momento do histórico.

### EV#2. EV#2 — EV#2: deltas (migrations sob controle, CI verde, 0 órfãs, cobertura 6/8/5/6, 2 crons ativos, EST01 em produção)

- **Fonte:** `docs/estado/EVIDENCIAS.md:6` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - "2 crons ativos" é medição datada de 21/11; o código de migrations de 26/11 já define 4-5 jobs distintos — se aplicados de fato em produção é não verificável estaticamente (migration é manual, sem ledger neste repo)
  - "Migrations sob controle", "CI verde" e "EST01 aplicado em produção" dependem do estado real de banco/CI em produção, fora do escopo desta verificação
  - "0 páginas órfãs" não foi reconferido nesta rodada
- **Evidência no HEAD:**
  - docs/estado/EVIDENCIAS.md:6 contém o texto exatamente como citado
  - vitest.config.ts:30-33 — thresholds lines:6, branches:8, functions:5, statements:6 → bate exatamente com 'cobertura 6/8/5/6'
  - ESTADO_ATUAL.md:30 (tabela, linha 🔴3) já registrava em 21/11 só 2 crons ativos (db-health-check, reorder-check-daily)

### FNREADME#10. FNREADME#10 — FNREADME#10 — sweep 25/11: 38 funções → 404 (lista remover→removido)

- **Fonte:** `supabase/functions/README.md:44` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - README (supabase/functions/README.md:44) não foi atualizado: ainda diz '38', decisao-edges.json atual tem 45 'removido' — divergência confirmada nos dois arquivos.
  - A prova viva de HTTP 404 para as 45 existe documentada em docs/qa/03-ACHADOS.md (F437), mas não foi reexecutada por mim nesta sessão (proibido acessar produção).
- **Evidência no HEAD:**
  - .github/workflows/edges-obsoletas.yml:1-173 — workflow real: lê scripts/edge-functions/decisao-edges.json, filtra decisao=='remover', em modo=aplicar+confirmacao=REMOVER faz backup, DELETE via Management API e prova 404 depois
  - scripts/edge-functions/decisao-edges.json — _medido_em '2026-11-26T22:52:54Z'; 0 entradas com decisao=='remover' e 45 entradas com decisao=='removido' (transição remover→removido confirmada no arquivo)

### FNREADME#15. FNREADME#15 — FNREADME#15 — 38 'removido' não existem em produção; fonte continua no repo; comando de redeploy

- **Fonte:** `supabase/functions/README.md:50-51` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Contagem '38' do README (linha 50) está desatualizada frente aos 45 'removido' medidos em decisao-edges.json (26/11).
  - 'Não existem em produção' é fato de produção não reverificável nesta sessão (há prova viva documentada em 03-ACHADOS.md/F437, mas não reexecutada por mim).
  - docs/qa/03-ACHADOS.md (F438) erra ao dizer que só integration-marketplace não tem fonte preservado — o arquivo supabase/functions/integration-marketplace/index.ts existe no HEAD atual.
- **Evidência no HEAD:**
  - supabase/functions/README.md:50-51 — claim original (38 removido; comando `npx supabase@3.1.0 functions deploy <slug> --project-ref ookjbflsnoefnsixrspc --use-api`)
  - scripts/edge-functions/decisao-edges.json — motivo de cada entrada 'removido' repete 'Rollback: o fonte permanece no repo'; fontes dos 7 casos checados (integration-accounting/ecommerce/erp/marketplace, auth-logout, auth-session-list, auth-session-revoke) confirmados existentes em supabase/functions/<slug>/index.ts
  - grep -c '"decisao": "removido"' scripts/edge-functions/decisao-edges.json → 45 (não 38)

### FNREADME#16. FNREADME#16 — FNREADME#16 — As 7 edges 200-sem-ação não têm chamador e estão marcadas 'remover'

- **Fonte:** `supabase/functions/README.md:52-53` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 'Sem chamador' confirmado por busca no HEAD atual.
  - README (supabase/functions/README.md:53) ainda usa o termo 'remover' (pendente), mas decisao-edges.json já registra 'removido' (ação executada, com prova de 404) — texto do README desatualizado.
- **Evidência no HEAD:**
  - supabase/functions/README.md:52-53 — claim original
  - grep -rn para auth-logout, auth-session-list, auth-session-revoke, integration-accounting, integration-ecommerce, integration-erp, integration-marketplace em src/, supabase/migrations/, supabase/functions/** (fora do próprio diretório) → 0 ocorrências (sem chamador confirmado)
  - scripts/edge-functions/decisao-edges.json (entradas dessas 7 slugs) — campo atual é 'decisao': 'removido', não 'remover' como o README ainda afirma

### FNREADME#9. FNREADME#9 — FNREADME#9 — guarda no código + credencial no header dos crons

- **Fonte:** `supabase/functions/README.md:34-36` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - README.md:34-36 desatualizado: credencial real dos crons é CRON_SECRET via x-cron-secret, não service_role
- **Evidência no HEAD:**
  - supabase/functions/{reorder-check,stock-alert,alert-expiration}/index.ts — verify_jwt=false + chamam exigirSessaoOuCron (guarda no código confirmada)
  - supabase/migrations/20261126120000_SEC_cron-header-x-cron-secret.sql:29-71 — migration mais recente (append-only, substitui a de 090000) reagenda os 3 jobs enviando header x-cron-secret lido de vault.decrypted_secrets where name='cron_secret'
  - supabase/migrations/20261126130000_CAT_produtos-sync.sql:46-52 e 20261126190000_PERF_cron_timeout_pgnet.sql — mesmos 3+1 jobs hoje usam x-cron-secret/cron_secret, não Authorization Bearer service_role

### INV#001. INV#001 — INV#001 — src/stores/ sem store criada, camada sem uso

- **Fonte:** `docs/qa/01-INVENTARIO.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A frase "nenhuma store criada" do inventário original é imprecisa: HÁ uma store criada (appStore), só que morta/sem consumidor — o achado válido é "camada sem consumidor", não "camada vazia"
  - git log --all -- src/stores/index.ts mostra 2 commits (52b02f6 e 745c9f2), não só 1 como afirmado, mas o segundo reintroduz conteúdo idêntico (confirmado via git show), então a conclusão de fundo não muda
- **Evidência no HEAD:**
  - src/stores/index.ts:1-31 — existe `createStore` genérico E uma instância `appStore` (linhas 25-29), já exportada em `export default { createStore, appStore }` (linha 31)
  - grep -rn "appStore" src/ fora de src/stores/index.ts → nenhum resultado: appStore nunca é importado/usado em nenhum componente, hook ou página
  - git log -- src/stores/ → só o commit original 52b02f6 (arquivo nunca mudou desde a criação)

### INV#012. INV#012 — INV#012 — 107 de 247 edge functions são stub (sem .from/.rpc/.storage)

- **Fonte:** `docs/qa/01-INVENTARIO.md:126` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Nenhum script original da auditoria (que gerou 107) está disponível para reconciliar com a recontagem atual (117)
  - O critério 'sem .from/.rpc/.storage' sozinho gera falsos positivos (ex.: auth-logout, cache) — contagem precisa exigiria revisão função por função, não só grep
- **Evidência no HEAD:**
  - Reproduzi a varredura estaticamente (script Python sobre todos os index.ts de supabase/functions, excluindo _shared/tests): confirmei o padrão descrito — ex.: supabase/functions/alert-monitor/index.ts:1-29 cria client Supabase, valida com Zod (_shared/schemas.ts AlertMonitorSchema) e devolve `{success:true, function:"alert-monitor", ...}` sem nenhum .from/.rpc/.storage
  - Minha contagem com o critério 'success:true presente e nenhum .from(/.rpc(/.storage. no arquivo' deu 117 funções, não 107 — ex.: alert-monitor, alert-productivity, alert-quality, auth-session-list, auth-social-login, batch-processor, cache, carrier-book, cte-import, cycle-count, export-pdf, export-products, entre outras, continuam no padrão stub

### INV#013. INV#013 — INV#013 — 26 stubs deployados em produção

- **Fonte:** `docs/qa/01-INVENTARIO.md:127` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 7 dos 26 (alert-productivity, alert-quality, alert-sla-breach, carrier-book, carrier-cancel, carrier-rates-cache, carrier-webhooks) continuam com corpo stub (echo de validação, zero .from/.rpc/.storage), apenas com checagem de sessão inline (getUser), não o helper exigirSessao citado no motivo do JSON
  - auth-social-login idem — ainda eco de input, sem guarda de sessão nenhuma
  - status de produção dos 11 não removidos é NÃO VERIFICADO nesta sessão (sem acesso a produção); baseado no registro committed de 26/11
- **Evidência no HEAD:**
  - scripts/edge-functions/decisao-edges.json (commit 13f6f66, PR #363, medido_em 2026-11-26): dos 26 slugs do achado, 15 estão com decisao='removido' (alert-monitor, auth-session-list, auth-session-revoke, batch-processor, cache-invalidate, cte-import, cycle-count, data-migration, download-file, expiration-check, export-pdf, export-products, generate-barcode, generate-sku, import-csv) — já saíram de
  - supabase/functions/abc-analysis/index.ts, dashboard-stats/index.ts, safety-stock/index.ts: hoje chamam .from/.rpc de verdade e exigem sessão (exigirSessao) — deixaram de ser stub (commit 602f804, PR #366)
  - supabase/functions/alert-productivity\|alert-quality\|alert-sla-breach\|carrier-book\|carrier-cancel\|carrier-rates-cache\|carrier-webhooks/index.ts: grep '\.(from\|rpc\|storage)\(' = 0 ocorrências em cada — corpo ainda é stub (só decisao='mantem' porque ganharam exigirSessao)

### INV#014. INV#014 — INV#014 — 59/94 deployadas usam service_role, 55 nunca validam o chamador

- **Fonte:** `docs/qa/01-INVENTARIO.md:128-129` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 8 funções publicadas ainda respondem 200 sem guarda real (README.md:38: health-check + 7 stubs: 4 integration-*, auth-logout, auth-session-list, auth-session-revoke — nota: README marca essas 7 como 'remover', ainda não removidas)
  - 198/247 arquivos usam SERVICE_ROLE_KEY no repo todo — universo diferente das '94 deployadas' citadas no achado original, não houve recálculo por slug nesta verificação
  - sweep do README é registro committed de 25/11, não reprova ao vivo nesta tarefa (sem acesso a produção)
- **Evidência no HEAD:**
  - supabase/functions/README.md:34-39 (commit dentro de f8837c7/#310, dado medido em 25/11/2026): sweep das 94 publicadas com a chave publicável — 401 (guarda): 38, 400 (validação pré-login): 9, 403: 1, 200 (sem guarda real): 8. Só 8 continuam abertas, não 55
  - supabase/functions/README.md:8-16 e supabase/config.toml:3-16: 10 das 13 funções com verify_jwt=false chamam exigirSessao; as 3 restantes (reorder-check, stock-alert, alert-expiration) passaram a exigir credencial via migration 20261126090000_SEC_edges-cron-com-credencial.sql

### INV#015. INV#015 — INV#015 — Só 14/94 funções deployadas validam o usuário

- **Fonte:** `docs/qa/01-INVENTARIO.md:130` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 8 funções ainda respondem 200 sem checagem real (README.md:38)
  - validação contra o número '14' do achado original não foi refeita função a função nesta sessão — baseada no registro committed de 25/11, não em reprova ao vivo
- **Evidência no HEAD:**
  - supabase/functions/README.md:34-39: das 56 funções publicadas que ainda respondem (94 - 38 removidas), 48 têm alguma validação (401 guarda de sessão: 38; 400 validação de payload pré-login: 9; 403 papel insuficiente: 1) — muito mais que as 14 do achado original
  - commit 8874e2a (#296) 'fix: exige sessao nas edges que só o app logado deve chamar' é posterior ao PR #190 que gerou docs/qa/01-INVENTARIO.md

### INV#018. INV#018 — INV#018 — verify_jwt=true satisfeito pela chave publicável, 55 funções abertas

- **Fonte:** `docs/qa/01-INVENTARIO.md:134-139` · **Hoje (37217c6):** **PARCIAL** · confiança baixa
- **O que falta:**
  - o comportamento do gateway relatado no achado em si não foi e não pode ser reconfirmado nesta tarefa (depende de chamada real a produção)
  - 8 funções ainda ficam abertas por falta de guarda própria (README.md:38)
- **Evidência no HEAD:**
  - O comportamento de gateway (JWT do projeto aceito = chave publicável do bundle) é padrão da plataforma Supabase, não corrigível por código da função; esta sessão não pode reprovar POST /functions/v1/health-check ao vivo (sem acesso a produção)
  - supabase/functions/README.md:34-39 (medido 25/11/2026): das funções ainda publicadas, só 8 respondem 200 sem guarda — não mais as 55 citadas no achado, porque exigirSessao foi adicionado a muitas (commit 8874e2a/#296)

### INV#024. INV#024 — INV#024 — rotas 'conferencia' e 'formulario-triagem' sem :id lido via useParams()

- **Fonte:** `docs/qa/01-INVENTARIO.md:146-148` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - rota 'formulario-triagem' sem :id continua registrada em src/routes/wmsRoutes.tsx:320 — defeito tecnicamente presente, porém inofensivo (sem navigate que a alvo e com guarda de id ausente implementada)
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:112 — `path="recebimento/:id"` → ConferenciaRecebimento (adicionada no commit 9262315)
  - src/routes/wmsRoutes.tsx:122 — `path="recebimento/conferencia/:id"` → ConferenciaRecebimento; não existe mais rota 'conferencia' sem :id
  - src/routes/wmsRoutes.tsx:72 — `path="triagem/:id"` → FormularioTriagem (rota com id funcional)

### INV#035. INV#035 — INV#035 — Senha de produção embutida em scripts/apply_rls_helper.cjs:18

- **Fonte:** `docs/qa/01-INVENTARIO.md:216-219` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Senha permanece no histórico do Git (reescrita de histórico + rotação são decisão do dono, não feitas aqui)
  - AGENTS.md deste próprio HEAD ainda contém o aviso desatualizado sobre a senha em scripts/apply_rls_helper.cjs:18
- **Evidência no HEAD:**
  - scripts/apply_rls_helper.cjs:1-21 (lido no HEAD) — não contém mais nenhuma string 'postgresql://postgres:'; a linha 6 agora é `const dbUrl = process.env.DATABASE_URL;` e o script falha com erro se a env var não existir (linhas 6-9)
  - git log --oneline -1 -- scripts/apply_rls_helper.cjs => commit 4df3f7b 'fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT (F072/F007/F042) (#191)'
  - git merge-base --is-ancestor 4df3f7b HEAD confirma que esse commit já está no HEAD 37217c6 atual

### INV#036. INV#036 — INV#036 — Integração ERPs SAP/TOTVS é apenas simulação (ERP_SIMULATION)

- **Fonte:** `docs/qa/01-INVENTARIO.md:212` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Nenhuma sincronização real de produtos/estoque com SAP/TOTVS: a function só testa conexão, não grava resultado em tabela alguma
  - Sucesso fim-a-fim contra SAP/TOTVS real é NÃO VERIFICADO (exige credenciais de produção)
- **Evidência no HEAD:**
  - supabase/functions/_shared/erp.ts:104-154 — sapLogin() faz POST real em `${base_url}/b1s/v1/Login`; totvsHeaders()/erpFetch fazem chamadas HTTP reais com retries/circuit breaker, não retornam dado mockado
  - supabase/functions/integration-sap/index.ts:1-120 e integration-totvs/index.ts chamam erpFetch contra o base_url/sessão informados pelo chamador (sem bypass de simulação)
  - grep por 'ERP_SIMULATION'/'isSimulationMode' em supabase/functions mostra uso só na própria definição (_shared/erp.ts:156-158) — nenhuma function real a chama; é código morto

### INV#039. INV#039 — INV#039 — Só 4 das 72 páginas de src/pages têm teste

- **Fonte:** `docs/qa/01-INVENTARIO.md:291` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Páginas de maior risco operacional (Produtos, Movimentação, Scanner, Expedição) continuam sem teste de página próprio
- **Evidência no HEAD:**
  - `find src/pages -name "*.tsx" -not -path "*__tests__*" \| wc -l` => 77 páginas hoje (não 72)
  - `find src/pages -name "*.test.tsx" \| wc -l` => 15 arquivos de teste hoje (não 4), cobrindo Auth, SerialsPage, FornecedoresAvancado, AjustesEstoqueLote, admin/AutomacoesPage, ProdutosPage, RelatorioFornecedores, admin/ObservabilidadePage, admin/FeatureFlagsPage, orders/OrderDetailPage, customers/CustomerDetailPage, categories/CategoriesPage, orders/OrdersPage, warehouses/WarehouseDetailPage, wareh

### INV#050. INV#050 — INV#050 — hook usePermission morto chamando RPC sem EXECUTE para authenticated

- **Fonte:** `docs/qa/01-INVENTARIO.md:323` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Caminho citado no item (src/hooks/usePermission.ts) não existe — o hook real está em src/guards/PermissionGuard.tsx
  - A grant efetiva no catálogo de produção é não_verificavel_estaticamente (depende do banco real, fora do escopo desta tarefa); a leitura estática das migrations por ordem de arquivo aponta para o contrário do que o item afirma, por isso o rebaixamento para 'parcial' permanece correto
- **Evidência no HEAD:**
  - src/hooks/usePermission.ts (singular) NÃO existe no HEAD — só existe src/hooks/usePermissions.ts (plural), que tem importadores reais (ex.: `grep -rn 'from "@/hooks/usePermissions"'`)
  - O hook `usePermission` (singular) de fato existe, mas em src/guards/PermissionGuard.tsx:118-129, exportado via src/guards/index.ts:11 — e é código morto, confirmando INV#047
  - src/guards/PermissionGuard.tsx:60 chama `supabase.rpc("get_current_user_permissions")`

### INV#065. INV#065 — INV#065 — hooks de src/hooks sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:362` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Minha recontagem (88/180) difere em 1 do laudo (87/181); não investiguei qual hook específico diverge — custo de token não justifica para um item já 'parcial'.
- **Evidência no HEAD:**
  - recontagem via script em src/hooks (arquivos use*.ts/.tsx, exclui **tests**): 268 arquivos; 87 com consumidor fora do próprio arquivo (grep -rl \buseXxx\b); 181 sem nenhum
  - sanity-check do método: useGovernanca/useMFA/useWebAuthn/usePermissions (ditos em uso) têm consumidor>0; usePresenceAnimation/useAriaLive/useRefreshToken (ditos mortos) têm 0 — método consistente

### INV#094. INV#094 — INV#094 — orderService.ts: count ausente no select; create() não atômico

- **Fonte:** `docs/qa/01-INVENTARIO.md:407` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - create() ainda não usa transação atômica de banco (ex.: RPC com BEGIN/COMMIT); a 'proteção' client-side pode falhar e deixar pedido órfão se o próprio delete de limpeza também falhar
- **Evidência no HEAD:**
  - src/services/orderService.ts:20-29 — select agora usa { count: 'exact' } e linha 41-46 retorna 'total: count \|\| 0' — o 'count ausente' do achado original já NÃO existe mais
  - src/services/orderService.ts:114-125 — create(): se o insert de order_items falhar, há bloco de compensação (delete order_items + delete orders) nas linhas 118-121, mas segue sendo duas chamadas separadas sem transação real de banco
  - src/services/orderService.ts:121-123 — se a própria limpeza (delete) falhar, o erro é só logado ('Falha ao desfazer pedido sem itens') e o pedido pode ficar órfão mesmo assim

### INV#100. INV#100 — INV#100 — supplierService.ts: GRANT só SELECT contra policy FOR ALL; tabela suppliers faltando nos tipos

- **Fonte:** `docs/qa/01-INVENTARIO.md:413` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - GRANT INSERT/UPDATE/DELETE em public.suppliers para authenticated continua faltando
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:96 — 'GRANT SELECT ON public.suppliers TO authenticated;' (nunca ampliado para INSERT/UPDATE/DELETE em nenhuma migration posterior)
  - supabase/migrations/20261121210700_SEC_rls_policies_suppliers_reorder_stock.sql:7-10 — policy 'Authenticated users can manage suppliers' FOR ALL USING(true) WITH CHECK(true), criada depois do GRANT — mismatch persiste: create/update/delete de supplierService.ts falhariam com 42501 por falta de privilégio de tabela (mesmo padrão documentado em supabase/migrations/20261126201000_AUT_reorder_status_g
  - src/integrations/supabase/types.ts:4929-4966 — tipo 'suppliers' JÁ EXISTE nos tipos gerados (Row/Insert/Update + FK para tenants) — a parte 'falta nos tipos' do achado original está corrigida

### INV#105. INV#105 — INV#105 — types.ts desatualizado em 3 migrations

- **Fonte:** `docs/qa/01-INVENTARIO.md:419` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 6 tabelas de migrations antigas (audit_logs, inventory_counts, inventory_count_items, notifications, recebimentos, triagens) continuam fora de types.ts — requer `supabase gen types` contra produção para fechar a dúvida
- **Evidência no HEAD:**
  - As 3 instâncias de defasagem citadas em docs/qa/01-INVENTARIO.md:418,793,802 já NÃO aparecem no HEAD atual: src/integrations/supabase/types.ts:5339 tem `tenant_id` em user_roles (doc dizia que faltava, linha 793); types.ts:5022 tem `warehouse_id` em tarefas (doc dizia que faltava, linha 802); types.ts:4929 tem a tabela `suppliers` (doc dizia 'ausente dos tipos', linha 418)
  - Varredura própria: grep de 'CREATE TABLE public.<nome>' em todas as 209 migrations vs. presença em types.ts aponta 6 tabelas realmente ausentes dos tipos hoje: audit_logs (supabase/migrations/20240115000002_audit_logs.sql), inventory_counts/inventory_count_items (20240115000003_inventory_counts.sql), notifications (20240115000001_notifications.sql), recebimentos (20251220114459_create_recebimentos
  - git log -1 --format=%ad -- src/integrations/supabase/types.ts = 26/11/2026 12:58 (commit 82528aa, PR #350); as 5 migrations seguintes nesse dia (93bdf61,eae57b5,1a01222,0db6aec,7663d53) só adicionam GRANT/POLICY/INDEX/CHECK em tabelas que já estavam nos tipos (feature_flags, produtos_sync_estado, inventario_config, alertas_config, recuperacao_materiais, setores_checkpoint) — não introduzem coluna/

### INV#106. INV#106 — INV#106 — 200/247 service_role, 21/247 leem Authorization, 16/247 auth.getUser, 3/247 barram por papel

- **Fonte:** `docs/qa/01-INVENTARIO.md:425` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 247-75 = 172 funções ainda sem nenhuma validação de Authorization no código
  - 0/247 usam has_role() — guardas reimplementam checagem de user_roles manualmente
  - apenas 3/247 (backend-health, metrics, db-alert-monitor) barram por papel
- **Evidência no HEAD:**
  - Recontagem no HEAD: 247 index.ts (find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts, excluindo _shared/tests); grep SERVICE_ROLE_KEY\|service_role = 198 arquivos; grep literal headers.get('Authorization') dentro do próprio index.ts = 21 (igual ao doc); grep auth.getUser( = 14; grep has_role( = 0; grep requireAdmin = 1 (backend-health) + metrics/index.ts e db-alert-monitor/index.ts rep
  - supabase/functions/_shared/auth.ts (criado, ver INV#109) é usado por 55 index.ts (grep exigirSessao\|veioDoInterno\|usuarioDaSessao\|exigirSessaoOuCron\|veioDoCron) — soma com os 21 que leem o header direto dá 75 funções que hoje efetivamente validam Authorization (sem dupla contagem), contra os 21/247 medidos pelo doc antigo
  - supabase/config.toml:12-14 — comentário novo explica que verify_jwt=false não libera a função, a guarda ficou no código (reorder-check, stock-alert, alert-expiration)

### INV#108. INV#108 — INV#108 — 66 funções escrevem com service_role sem ler Authorization (24 deployadas, 42 não)

- **Fonte:** `docs/qa/01-INVENTARIO.md:425,434` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Estado de deploy em produção (24 deployadas vs 42 não) não verificável neste checkout — depende de sondar produção, fora do escopo desta tarefa
  - As 42 funções escritoras sem qualquer guarda continuam expostas; aplicar exigirSessao/exigirSessaoOuCron nelas é o próximo passo natural
- **Evidência no HEAD:**
  - Script próprio: das funções que usam service_role E fazem .insert/.update/.upsert/.delete E não leem Authorization diretamente no index.ts, hoje há 69 (contra 66 do doc, diferença plausível por funções novas/renomeadas)
  - Dessas 69, 27 já importam o novo supabase/functions/_shared/auth.ts (exigirSessao/exigirSessaoOuCron) — ex.: alert-expiration, alert-pending-orders, alert-stock-low, cancel-order, carrier-track, integration-amazon/ifood/mercado-livre/rappi/sap/totvs, lot-tracking, nfe-import, notifications, notify-user, produtos-sync, reorder-check, stock-alert, stock-movement, webauthn-* — ou seja, já estão guard
  - Restam 42 funções escritoras com service_role genuinamente sem nenhuma guarda de autorização (nem direta nem via auth.ts) — mesma ordem de grandeza do '42 não deployadas' do doc, mas agora é contagem de 'sem guarda', não de deploy

### INV#116. INV#116 — INV#116 — docs de regras de negócio não se sustentam no código (achados 2, 3, 11)

- **Fonte:** `docs/qa/01-INVENTARIO.md:451` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Itens 2 (Qualidade/Triagem) e 3 (Contagem cíclica) de docs/pendencias/_regras-de-negocio.md não foram verificados nesta tarefa — só o item 11 (ABC) tem evidência direta de arquivo:linha
- **Evidência no HEAD:**
  - docs/pendencias/_regras-de-negocio.md:17 (item 11 'ABC/Analytics') e docs/agentes/regras-dominio.md:46-47 ('Curva ABC: A=alto giro, 80% do movimento') vs código real: src/features/analytics/hooks/useCurvaABC.ts usa peso_unitario como proxy de valor, não o movimento/giro declarado na doc
  - supabase/functions/abc-analysis/index.ts:48-53 tenta as colunas valor_unitario/preco_venda/preco_unitario em `produtos`, nenhuma das quais existe: src/integrations/supabase/types.ts:3548-3566 lista as colunas reais de produtos (barcode, curva_abc, descricao, estoque_maximo/minimo, fornecedor_principal, giro_mensal, peso_unitario, ponto_pedido, sku, tenant_id, unidade, volume_unitario) — sem nenhum

### INV#119. INV#119 — INV#119 — validação específica vs GenericPayloadSchema (210/120/90)

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 78/210 (~37%) das funções ainda usa GenericPayloadSchema em vez de schema específico
- **Evidência no HEAD:**
  - `grep -rlE 'validateInput\|corpoValidado\|\.safeParse\(\|\.parse\(' supabase/functions/*/index.ts` (excl. _shared) = 210 funções com alguma chamada de validação — mesmo total do inventário antigo
  - `grep -rl GenericPayloadSchema supabase/functions/*/index.ts` (excl. _shared) = 78 funções (vs 90 citadas no inventário antigo); logo específico = 210-78 = 132 (vs 120 do inventário antigo)
  - supabase/functions/_shared/schemas.ts:733-737 — GenericPayloadSchema continua `z.record(z.unknown())` (agora com refine de limite 100KB)

### INV#120. INV#120 — INV#120 — só 1 função com as 4 guardas, zero deployada com as 4

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Estado de deploy em produção (se db-alert-monitor e/ou metrics estão deployadas, e se alguma está entre as 'deployadas com as 4 guardas') não é verificável nesta sessão
- **Evidência no HEAD:**
  - `grep -rl withLogging supabase/functions/*/index.ts` (excl. _shared) = 2 arquivos: db-alert-monitor/index.ts e metrics/index.ts — mesmo número do inventário antigo
  - supabase/functions/metrics/index.ts — não importa nenhum schema Zod (sem `z` de 'zod' no arquivo); tem CORS + try/catch (l.195) + withLogging, mas falha a guarda Zod(400): fica em 3/4
  - supabase/functions/db-alert-monitor/index.ts:13,26-29,63-68,99 — tem CORS (getCorsHeaders), Zod com 400 (DbAlertMonitorSchema.safeParse), withLogging; não tem um `try {` literal no próprio arquivo (grep confirma ausência), dependendo do catch embutido em withLogging (_shared/logger.ts) para a guarda de try/catch

### INV#127. INV#127 — INV#127 — 0 ocorrências de idempotência em supabase/functions

- **Fonte:** `docs/qa/01-INVENTARIO.md:475` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A idempotência cobre só produtos-sync; as demais ~246 funções (bulk-*, payment-create, webhooks etc.) continuam sem nenhum mecanismo de idempotência (chave de idempotência, dedupe de retry etc.).
- **Evidência no HEAD:**
  - grep -rli 'idempoten' supabase/functions = 1 arquivo: supabase/functions/produtos-sync/index.ts
  - supabase/functions/produtos-sync/index.ts:16 — comentário explícito 'upsert por `sku` (UNIQUE em produtos), idempotente'
  - git log --oneline -- supabase/functions/produtos-sync/index.ts: commit 42085c4 'feat: replica o catalogo mestre de produtos (20.785 SKUs) para produtos (#306)' — função nova, não existia quando o inventário original (0 ocorrências) foi escrito

### INV#140. INV#140 — INV#140 — 3 stubs de eco entre as 31 com chamador: abc-analysis, dashboard-stats, expiration-check

- **Fonte:** `docs/qa/01-INVENTARIO.md:516` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - expiration-check (supabase/functions/expiration-check/index.ts:13-25) continua sendo stub de eco, não corrigido
- **Evidência no HEAD:**
  - supabase/functions/abc-analysis/index.ts:36-99 — faz `.from("lotes")` real (l.43), agrega e classifica em curva ABC real; NÃO é stub de eco
  - supabase/functions/dashboard-stats/index.ts:31 — `await supabase.rpc("get_dashboard_metrics", {...})`, devolve dados reais da RPC; NÃO é stub de eco
  - supabase/functions/expiration-check/index.ts:13-25 — cria client Supabase mas nunca chama .from/.rpc; só ecoa `v.data` validado com timestamp — É stub de eco (confirma a parte do item para esta função)

### INV#144. INV#144 — INV#144 — Duplicação alert-expiration × expiration-check × check-expiration

- **Fonte:** `docs/qa/01-INVENTARIO.md:519` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - expiration-check continua no repo duplicando alert-expiration, sem remoção junto com check-expiration.
  - Lacuna adicional: o único chamador de expiration-check (cron-daily) não tem cron.schedule ativo em nenhuma migration — a duplicação remanescente é ainda mais órfã (código morto chamando stub morto) do que o achado original registrou.
- **Evidência no HEAD:**
  - ls supabase/functions não retorna check-expiration — pasta não existe mais
  - git log -1 -- supabase/functions/check-expiration => commit 1637f78 'chore: remove check-expiration, fonte morta que consultava lots (#362)' (26/11/2026)
  - docs/qa/03-ACHADOS.md:4556-4563 (F436) confirma: 'check-expiration removida: fonte morta que duplicava alert-expiration'

### INV#163. INV#163 — INV#163 — select("*") sem limite em 3 telas de relatório/alerta

- **Fonte:** `docs/qa/01-INVENTARIO.md:541` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - RelatoriosAgendados.tsx e AprovacaoMovimentacoes.tsx sem .limit() nenhum
  - alertas_config em AlertasInteligentes.tsx:95 sem .limit()
- **Evidência no HEAD:**
  - src/pages/RelatoriosAgendados.tsx:41-44 — .from("relatorios_agendados").select("*").order(...) sem .limit()
  - src/pages/AprovacaoMovimentacoes.tsx:31-34 — .from("aprovacoes_movimentacao").select("*").order(...) sem .limit()
  - src/pages/AlertasInteligentes.tsx:58-62 — .from("alertas_historico").select("*").order(...).limit(50) JÁ TEM limite

### INV#180. INV#180 — INV#180 — useExport.ts (paginado) sem consumidor, enquanto UI usa use-export.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:559` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Duplicação useExport.ts vs use-export.ts permanece sem unificação, mesmo com o consumidor morto resolvido
- **Evidência no HEAD:**
  - src/pages/admin/AuditLogPage.tsx:26 — import { useTableExport } from '@/hooks/useExport';
  - src/pages/admin/AuditLogPage.tsx:56 — const { exportData, isExporting } = useTableExport<AuditLogEntry>({...})
  - src/pages/admin/AuditLogPage.tsx:178 — <ExportButton onExport={(format) => exportData(format)} isExporting={isExporting} /> (uso real na UI, não só import morto)

### INV#189. INV#189 — INV#189 — Libs duplicadas: sonner+radix toast em AppProviders.tsx:55-56; date-fns+dayjs; @zxing/library+html5-qrcode+jsqr

- **Fonte:** `docs/qa/01-INVENTARIO.md:582` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Remover dayjs e jsqr de package.json (dependências mortas sem import em src)
  - Unificar BarcodeScanner (@zxing/library) e QRScanner (html5-qrcode) numa só lib
- **Evidência no HEAD:**
  - sonner+radix toast CORRIGIDO: src/components/ui/use-toast.ts hoje só reexporta de @/hooks/use-toast; src/hooks/use-toast.ts é shim que chama sonnerToast (sem <Toaster/> radix); src/components/common/AppProviders.tsx (arquivo moveu de local) só monta <Sonner /> na linha 58
  - commit c81721e 'refactor: uma única região de toast via sonner (E-177) (#244)', 24/11/2026 00:11, depois do commit do inventário e06ce70 (23/11/2026 06:52)
  - date-fns+dayjs: dayjs está em package.json:126 mas grep -rn "dayjs" src não acha nenhum import em src/ (só em scripts/ai-context/gerar.mjs, fora do app) — não há duplicação real hoje

### INV#194. INV#194 — INV#194 — 6 componentes de src/components/a11y/ com 0 imports

- **Fonte:** `docs/qa/01-INVENTARIO.md:602` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - FocusTrap, FocusScope, LiveRegion, Announce e VisuallyHidden continuam com 0 imports reais em src/
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:7 — import { SkipLinks } from "@/components/a11y/SkipLinks"
  - src/components/layout/AppLayout.tsx:76 — <SkipLinks /> (passou a ser usado)
  - commit be8351c — fix: skip link vira o primeiro foco e move o foco para o conteudo (E-173) #237

### INV#198. INV#198 — INV#198 — CustomersPage.tsx: formulário de 8 Inputs só com placeholder, sem label

- **Fonte:** `docs/qa/01-INVENTARIO.md:608` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Faltam <Label> visíveis persistentes nos 7 campos do formulário de clientes
- **Evidência no HEAD:**
  - src/pages/customers/CustomersPage.tsx:214-269 — 6 <Input> e 1 <select> (UF) com aria-label igual ao placeholder (ex.: linha 216 aria-label="Nome")
  - commit 6140135 — feat: cadastros com soft delete, confirmacao e validacao Zod (E-159) #232 (introduziu os aria-label)
  - git grep '<Label' em src/pages/customers/CustomersPage.tsx → 0 ocorrências: nenhum <Label> visível no formulário

### INV#208. INV#208 — INV#208 — environment.ts depende de VITE_APP_ENV nunca definido fora de .env.example

- **Fonte:** `docs/qa/01-INVENTARIO.md:638` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - envConfig.name/features.debugMode continuam presos ao valor nunca definido; o único consumidor (feature-flags.tsx via config/index.ts) está dentro de uma cadeia de barrels sem nenhum importador vivo (src/lib/init.ts também tem 0 importadores)
- **Evidência no HEAD:**
  - .env.example:9 — único lugar com VITE_APP_ENV; grep em vercel.json e .github/workflows/*.yml não encontra a variável
  - src/config/environment.ts:49 — envConfig.name cai no default 'development' em qualquer build real
  - src/config/environment.ts:100-103 — isProduction()/isDevelopment() agora usam import.meta.env.PROD/DEV como fallback, não só envConfig.name (commit 4b36eaa, 'fix(error-handler): reporta erros em produção via Sentry (#200)')

### INV#221. INV#221 — INV#221 — src/constants/app.ts: USER_ROLES ainda sem uso e divergente do app_role, mas o arquivo já não é 'ZERO importadores'

- **Fonte:** `docs/qa/01-INVENTARIO.md:653` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - USER_ROLES continua exportado sem nenhum consumidor e divergente do enum app_role do banco — não corrigido
- **Evidência no HEAD:**
  - src/components/layout/AppLayout.tsx:5 — `import { APP_NAME } from "@/constants/app";`, adicionado no commit 165b1af (24/11/2026, PR #257, 'feat: título da aba por rota no AppLayout (E-184 lote B)'), ou seja DEPOIS da versão do doc (01-INVENTARIO.md commitado 23/11/2026 06:52)
  - src/features/dashboard/components/SystemHealthMonitor.tsx:5 — mesmo import de APP_NAME
  - grep por `USER_ROLES` em src/ só retorna a própria definição/objeto em src/constants/app.ts:32,115 — nenhum importador externo usa USER_ROLES

### INV#222. INV#222 — INV#222 — constants/api.ts ainda sem uso (API REST inexistente), mas constants/routes.ts já tem importadores reais

- **Fonte:** `docs/qa/01-INVENTARIO.md:655` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - constants/api.ts e API_ENDPOINTS continuam sem nenhum consumidor real — a API REST que descrevem não existe no produto (app fala direto com Supabase)
- **Evidência no HEAD:**
  - grep por `from "@/constants/api"` em src/ não retorna nenhum resultado — API_ENDPOINTS (src/constants/api.ts:1-8, com /auth, /estoque, /health) permanece sem consumidor
  - O app fala direto com Supabase (confirmado pelas tabelas/RPCs usadas pelas rotas no índice base_fatos_head.md) e não há rota REST implementada para esses endpoints
  - src/hooks/usePasswordResetRequests.ts:4,132 e src/pages/auth/ForgotPassword.tsx:10,24 — `import { ROUTES } from "@/constants/routes"` e uso de `ROUTES.RESET_PASSWORD`, adicionados no commit 24ba8be (23/11/2026 12:34, PR #206, 'fix(auth): link de reset de senha...'), ou seja depois da hora do commit do doc (23/11 06:52) no mesmo dia

### INV#229. INV#229 — INV#229 — lista de arquivos src/lib/ com zero consumidores

- **Fonte:** `docs/qa/01-INVENTARIO.md:667` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - featureFlags.ts tem consumidor real (FeatureFlagsPage.tsx) e deveria ser excluído da lista de 'zero consumidores'
  - webVitals.ts e index.ts citados no item não existem como arquivos distintos em src/lib/
- **Evidência no HEAD:**
  - api.ts, masks.ts, pdf.ts, print.ts, retry.ts, rateLimit.ts, rateLimiter.ts, offlineQueue.ts, encryption.ts, healthcheck.ts, security.ts, validators.ts, validation.ts, websocket.ts, serviceWorker.ts, performance.ts, a11y.ts, analytics.ts, supabase.ts, init.ts: grep -rln confirma zero importadores em src/
  - src/lib/featureFlags.ts TEM consumidor real: src/pages/admin/FeatureFlagsPage.tsx:9,58,68 importa featureFlags e chama featureFlags.reload()/setFlag() — a afirmação de 'zero consumidores' está errada para este arquivo
  - src/lib/webVitals.ts e src/lib/index.ts NÃO EXISTEM no HEAD (só existe src/lib/web-vitals.ts, já coberto no INV#225); 'ls src/lib/' confirma ausência de index.ts e webVitals.ts

### INV#232. INV#232 — INV#232 — Gamificação pela metade e furo de saldo (adicionar_xp/descontar_pontos/collect_challenge_reward)

- **Fonte:** `docs/qa/01-INVENTARIO.md:673` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Fix está em migration de supabase/migrations/ — por AGENTS.md DDL não é aplicado automaticamente; se o GRANT/REVOKE já está em produção é NÃO VERIFICÁVEL deste checkout (precisa consulta a has_function_privilege/pg_policies em produção)
  - Aspecto 'pela metade' da gamificação como funcionalidade ponta a ponta completa não foi reauditado nesta verificação — só o furo de saldo foi confirmado corrigido no código
- **Evidência no HEAD:**
  - supabase/migrations/20261125120000_SEC_guarda_xp_pontos.sql: REVOKE EXECUTE de adicionar_xp para PUBLIC/anon/authenticated (só service_role); descontar_pontos recriado com guarda (UPDATE ... WHERE pontos >= p_valor; RAISE EXCEPTION 'Saldo insuficiente' se NOT FOUND) e checagem auth.uid()/has_role
  - supabase/migrations/20261126170000_SEC_ultima_palavra_privilegios.sql reafirma os mesmos REVOKE (é a migration mais recente sobre o tema, aplicada em ordem para vencer um revoke genérico anterior)
  - collect_challenge_reward (supabase/migrations/20260619152035_...) já usa FOR UPDATE OF du e checa xp_coletado antes de creditar — sem furo aparente de corrida/duplicação

### INV#234. INV#234 — INV#234 — useDashboard.ts com variável hoje não usada; teste sem assert de valor

- **Fonte:** `docs/qa/01-INVENTARIO.md:673` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - O teste genérico 'should fetch and return dashboard metrics' (linhas 55-62) ainda não assert nenhum valor de KPI, só a forma do objeto
- **Evidência no HEAD:**
  - src/features/dashboard/hooks/useDashboard.ts:93 declara `const hoje = formatDataLocal(inicioDoDia)` e a mesma variável é usada em :130 (`.gte("data_recebimento", hoje)`) — não está mais sem uso, corrigido pelo commit 586351d (PR #217, 'fix: KPIs de hoje do dashboard contam apenas o dia local (E-152)')
  - git log -S"hoje" confirma que o commit 586351d introduziu `formatDataLocal`/`hoje` já como variável consumida, ao trocar `new Date().toISOString().split("T")[0]` pelo cálculo de início do dia local
  - src/features/dashboard/hooks/**tests**/useDashboard.test.tsx:65-93 — existe um segundo teste ('filtra entradas, saidas e triagens pelo inicio do dia local') que agora faz `expect(gteCalls).toContainEqual(...)` com valores concretos, isto é, passou a ter assert de valor

### INV#236. INV#236 — INV#236 — Multi-tenant furo 1: NULL permissivo em tenant_isolation

- **Fonte:** `docs/qa/01-INVENTARIO.md:706` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A migration exclui user_roles de propósito (linhas 18 e 47-48: 'user_roles nao tem a policy tenant_isolation... ficaria de fora do endurecimento'); aquela tabela mantém sua própria policy com 'tenant_id IS NULL OR...' (20261122150000_WMS9_fase3b_isola_user_roles.sql:30-38), tratando role global como furo separado (ver idx 676).
  - O bloco NOT NULL só age em tabelas com n_nulos=0 medido em produção no instante em que a migration rodou; se alguma tabela tivesse linha legada naquele momento ficaria 'PULADO' (linha 60) com o predicado antigo preservado. Sem acesso a banco de produção não é possível confirmar que nenhuma tabela foi pulada (migration no arquivo ≠ migration aplicada com sucesso em toda tabela, conforme o próprio idx 682).
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:84-85 — a policy RESTRICTIVE criada por tabela é `USING (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())`, ou seja, qualquer linha com tenant_id NULL passa para qualquer tenant
  - o próprio cabeçalho da migration (linhas 6-8) documenta a decisão: 'o predicado aceita tenant_id IS NULL. Depois do backfill não existe NULL, mas se aparecer linha legada ela fica visível em vez de sumir calada' — confirma que o furo é intencional e não removido
  - a coluna tenant_id criada (linha ~67, ALTER TABLE ... ADD COLUMN tenant_id) não tem NOT NULL, então nada no schema impede uma inserção futura com tenant_id explicitamente NULL
- **Contestação adversarial mudou o status:** A evidência original (supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:84-85, predicado 'tenant_id IS NULL OR...') está correta para 22/11/2026, mas existe no mesmo checkout uma migration posterior dedicada a este exato furo: supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql. Linhas 46-73: para toda coluna tenant_id nullable de public sem linha NULL (n_nulos=0

### INV#239. INV#239 — INV#239 — Multi-tenant furo 4: papel (role) global, não por tenant

- **Fonte:** `docs/qa/01-INVENTARIO.md:706` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Tratar/migrar as roles legadas com tenant_id NULL (globais por design) para não ficarem admin em todos os tenants indefinidamente.
  - UI de administração de roles (src/pages/admin/RolesPage.tsx) não mostra nem permite escolher o tenant da role.
- **Evidência no HEAD:**
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:21-42 adiciona `tenant_id` a `user_roles`, troca a unicidade para `(user_id, role, tenant_id)` e reescreve `has_role()` (linhas 45-58) para filtrar `WHERE ... AND (tenant_id IS NULL OR tenant_id = effective_tenant_id())` — ou seja, role passou a ser por tenant
  - porém a própria migration documenta (linha 61, COMMENT) que 'NULL = global, vale em todos' — qualquer role legada/criada sem tenant_id continua global, reproduzindo o mesmo padrão do furo 1
  - src/pages/admin/RolesPage.tsx e src/hooks/useCurrentTenant.ts não têm nenhuma referência a tenant_id (grep sem resultado em RolesPage.tsx), então a UI de atribuição de papéis não expõe nem força o escopo por tenant — depende só do DEFAULT do banco

### INV#247. INV#247 — INV#247 — Recebimento: falta entrada em estoque e importação transacional de NF-e

- **Fonte:** `docs/qa/01-INVENTARIO.md:784` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Entrada em estoque disparada por NF-e continua ausente
  - Nenhuma escrita (manual ou NF-e) usa transação real no banco
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:176-204 (comentário 'F026') HOJE grava em `lotes` (update) e depois em `estoque_posicao` (upsert) ao confirmar a conferência manual — commit 5088aff (#195)
  - supabase/functions/nfe-import/index.ts:73-114 só faz upsert em `nfe_documents` e insert/delete em `nfe_items`; não grava em `lotes` nem `estoque_posicao` — não há 'entrada em estoque' disparada pela NF-e
  - nfe-import faz as 3 operações (upsert nfe, delete items, insert items) como chamadas REST sequenciais, sem RPC/transação — não é transacional

### INV#255. INV#255 — INV#255 — sem teste E2E de autenticacao (ProtectedRoute, AuthContext, logout, MFA)

- **Fonte:** `docs/qa/01-INVENTARIO.md:797` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum teste E2E exercita o fluxo de verificação MFA/2FA
  - auth-navigation.spec.ts usa rotas ('/admin','/settings','/wms/inventory') que não correspondem às rotas reais do roteamento atual
- **Evidência no HEAD:**
  - tests/e2e/auth-navigation.spec.ts:4-11 testa redirect para /auth quando deslogado (equivalente a ProtectedRoute)
  - tests/e2e/auth-navigation.spec.ts:13-44 testa login + logout ('Login and Logout Flow', clique em 'Sair')
  - tests/e2e/auth-navigation.spec.ts:46-54 testa 'Protected Routes access control' e 56-68 testa persistencia de sessao apos reload

### INV#259. INV#259 — INV#259 — useTarefas.ts insere tipo=separacao sem consumidor na UI

- **Fonte:** `docs/qa/01-INVENTARIO.md:805` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Criação continua manual (formulário administrativo); nenhum INSERT automático em migrations/RPCs a partir de pedidos/ondas — origem real da fila de picking em operação normal permanece desconhecida
- **Evidência no HEAD:**
  - src/hooks/useTarefas.ts:26-36 (createTarefa) faz insert generico em 'tarefas'
  - src/hooks/useGestaoTarefasPage.ts:13,73-93 (handleCriarTarefa) consome createTarefa.mutateAsync com tipo default 'separacao' (linha 22: tipo: 'separacao' as TipoTarefa)
  - src/pages/GestaoTarefas.tsx:43,124,240-246 renderiza NovaTarefaDialog ligado a handleCriarTarefa/showNovaTarefa — ha entrada real na UI (rota /tarefas)

### INV#260. INV#260 — INV#260 — picking-confirm e picking-optimize sem chamador no front

- **Fonte:** `docs/qa/01-INVENTARIO.md:806` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador real — por critério do AGENTS.md classifica como parcial
  - Deploy das duas funções não verificável estaticamente nesta sessão
- **Evidência no HEAD:**
  - supabase/functions/picking-confirm/index.ts e supabase/functions/picking-optimize/index.ts existem (106 e 108 linhas), com CORS + validateInput (schemas) + try/catch
  - grep por 'picking-confirm'/'picking-optimize' em src/ nao encontrou nenhuma chamada (functions.invoke ou fetch)
  - base_fatos_head.md linha 164 lista ambas entre as 206 edge functions 'sem chamador' no repo

### INV#266. INV#266 — INV#266 — .single() com múltiplas linhas (PGRST116, C21) e UPDATE filtrado por RLS sem erro (C18/C19)

- **Fonte:** `docs/qa/01-INVENTARIO.md:823` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - código exato de erro PGRST116 não confirmado contra Postgres real
  - outros hooks de inventário/ajustes (ex. useInventoryCount.ts) não varridos nesta sessão
- **Evidência no HEAD:**
  - src/hooks/useAdjustments.ts:85-99 (updateStatus): usa .update(...).eq('id',id).select().single() — se a RLS filtrar para zero linhas, .single() gera erro e o catch/onError dispara; esse caminho JÁ TRATA o caso (diferente do achado original).
  - src/hooks/useInventarioCiclico/index.ts:112-178 (iniciarCiclo, pausarCiclo, finalizarCiclo): fazem .update({...}).eq('id', id) SEM .select()/.single() e só checam updateError — se a RLS filtrar para zero linhas, não há erro e o toast de sucesso ('Ciclo iniciado/pausado/finalizado') dispara mesmo sem nenhuma linha afetada (C18/C19 ainda presente aqui).
  - src/hooks/useInventarioCiclico/index.ts:187-192 (registrarContagem): faz .select('*').eq('ciclo_id',...).eq('posicao_id',...).single() e desestrutura só 'data' (sem 'error') — se houver duas linhas (PGRST116), o erro é silenciosamente ignorado e a contagem não é processada, sem avisar o usuário (C21 ainda presente).

### INV#274. INV#274 — INV#274 — Erro cru do Postgres e botão oculto do EmptyState em /estoque

- **Fonte:** `docs/qa/01-INVENTARIO.md:840` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Sub-achado específico de 'estado vazio no lugar de erro' continua não localizado nesta sessão.
  - Execução real da tela (fora do escopo só-leitura) não foi feita.
- **Evidência no HEAD:**
  - /estoque carrega src/features/inventory/pages/EstoquePage.tsx (confirmado em base_fatos_head.md linha 45 e no arquivo real)
  - src/features/inventory/pages/EstoquePage.tsx:236 — bloco de erro renderiza `{error instanceof Error ? error.message : "Erro desconhecido"}`, texto bruto do erro (pode ser mensagem crua do Postgres/PostgREST) exibido direto ao usuário
  - src/features/inventory/pages/EstoquePage.tsx:250-263 — EmptyState com `action.onClick` que só dispara haptics (comentário 'O dialog é aberto pelo wrapper'), e o botão real (`NovaPosicaoDialog`) fica envolto em `<Button className="hidden" />` — botão funcional oculto, confirmando literalmente o achado

### INV#275. INV#275 — INV#275 — produtos sem separação por filial/tenant e policy USING (true)

- **Fonte:** `docs/qa/01-INVENTARIO.md:842` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - 'Tenant' isola por cliente/organização, não necessariamente por filial/armazém dentro do mesmo tenant; produtos.Row não tem coluna de unidade distinta de tenant_id.
  - Esta sessão não consultou pg_policies diretamente; a confirmação vem de um comentário de migration que relata ter consultado produção, não de acesso direto desta auditoria.
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts:3549-3605 — produtos.Row JÁ tem `tenant_id: string` (contradiz 'sem coluna de filial' no sentido de tenant)
  - supabase/migrations/20260713105443_865dfc58-538d-4fb7-8566-837286eeeef8.sql:22-26 — policy de SELECT vigente em produtos é `USING (true)` (achado confirmado para esta parte)
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:50-94 — migration (datada 22/11/2026, antes do HEAD 28/11/2026) cria policy RESTRICTIVE `tenant_isolation` em 70 tabelas incluindo 'produtos' (linha 54), com `USING (tenant_id IS NULL OR tenant_id = effective_tenant_id())`, que combina por AND com a policy permissiva USING(true) — isto implementa isolamento por tenant mesmo com a p

### INV#277. INV#277 — INV#277 — Sem caminho funcional de entrada de saldo em Armazenamento/Endereçamento/EstoqueToolbar

- **Fonte:** `docs/qa/01-INVENTARIO.md:844` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - O INSERT de EndereçamentoAutomatico não usa ON CONFLICT; numa reentrada na mesma posição/produto sem lote colide com a UNIQUE(posicao_id, produto_id, lote_id) (ver idx 710) e falha ou duplica em vez de somar — não testado em runtime.
- **Evidência no HEAD:**
  - src/pages/Armazenamento.tsx (/armazenamento) — grep por insert/rpc/update não encontra NENHUMA chamada de escrita no arquivo inteiro (559 linhas); é puramente leitura via hooks — confirma a falta de caminho funcional nesta tela
  - src/features/inventory/components/EstoqueToolbar.tsx:34 — `handleImport` faz `supabase.from("produtos_estoque" as any).insert(produtos)`; a tabela `produtos_estoque` NÃO existe em nenhuma migration nem em src/integrations/supabase/types.ts (grep sem resultado) — a única ação de 'entrada' desta toolbar está quebrada (erro 42P01 em runtime)
  - src/pages/EndereçamentoAutomatico.tsx (/enderecamento):181-198 — `confirmarArmazenamento` FAZ um INSERT real em `estoque_posicao` com `quantidade` (state controlado por input, linha 57/248) e depois `UPDATE` em `posicoes_estoque` — este caminho é funcional e contradiz o achado para Endereçamento especificamente

### INV#284. INV#284 — INV#284 — Nenhum teste cobre /alertas, stock-alert ou reorder-check

- **Fonte:** `docs/qa/01-INVENTARIO.md:854` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - reorder-check continua com 0% de cobertura automatizada
  - stock-alert: só a lógica pura (alertas.ts) é testada; o handler HTTP não é exercitado
  - smoke e2e de /alertas só garante que a rota renderiza, não valida comportamento
- **Evidência no HEAD:**
  - supabase/functions/_shared/alertas_test.ts (6 casos) testa `montarAlertas`/`severidadeDe`, a lógica usada pelo handler de stock-alert
  - src/components/alertas/**tests**/AlertasConfigTable.test.tsx testa o componente de config usado em /alertas
  - tests/e2e/routes-smoke.spec.ts:30 inclui "/alertas" no smoke (só garante que a rota renderiza sem cair em erro)

### INV#286. INV#286 — INV#286 — profiles possivelmente sem policy de tenant (A18/A19)

- **Fonte:** `docs/qa/01-INVENTARIO.md:860` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - profiles não tem coluna tenant_id nem policy própria de isolamento; mitigação é só indireta via has_role()
  - role global/legada (tenant_id IS NULL) ainda vê profiles de todos os tenants
  - pg_policies em produção não verificado (sem acesso a banco nesta tarefa)
- **Evidência no HEAD:**
  - supabase/migrations/20260712222818_...sql:40-47 — política atual de SELECT em `profiles` ("View own or staff profiles"): `auth.uid() = id OR has_role(admin) OR has_role(supervisor)`, sem qualquer referência a tenant_id
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:14-18 — comentário explícito: `profiles` fica FORA do escopo da Fase 2 de isolamento por tenant, de propósito
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:48-61 — na Fase 3, `has_role()` passa a filtrar por `tenant_id IS NULL OR tenant_id = effective_tenant_id()`, o que torna o acesso admin/supervisor a `profiles` transitivamente escopado por tenant

### ORDEM#16. ORDEM#16 — ORDEM#16 — AGUARDANDO HUMANO SEC-02: conferir publishable key ativa na Vercel

- **Fonte:** `docs/pendencias/_ordem.md:32` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - No HEAD 37217c6 o item está documentado como ainda aberto (docs/pendencias/_ordem.md:32); a resolução alegada só existe em origin/main, uma PR adiante deste checkout
  - Verificação depende de artefato de produção (bundle Vercel, respostas HTTP reais), fora do alcance de uma auditoria estática deste código
- **Evidência no HEAD:**
  - docs/pendencias/_ordem.md:32 — texto do HEAD pinado (37217c6) ainda descreve SEC-02 como aberto
  - PORÉM: git fetch + git show origin/main:docs/pendencias/_ordem.md (origin/main @063b234, 29/11/2026 — mais novo que o HEAD pinado 37217c6 de 28/11) mostra PR #407 ("docs(pendencias): prova SEC-02 e mapeia os crons reais", mergeada) resolvendo o item: bundle estoki-v2.vercel.app/assets/index-C4W6JP0p.js contém sb_publishable_lBoxcGwOv0lccSjiahKbng_0XD1m9RO (mesma chave do ambiente local), responden
  - O 401 citado no texto original era pontual, não reproduzido nessa verificação
- **Contestação adversarial mudou o status:** No HEAD pinado desta auditoria (37217c6), docs/pendencias/_ordem.md:32 continua listando SEC-02 em 'AGUARDANDO HUMANO' sem nenhuma marca de resolução (confirmado por leitura direta do arquivo neste checkout). A evidência do item para 'implementado' vem inteiramente de origin/main@063b234 (PR #407), uma revisão que NÃO está neste checkout — o próprio item admite isso na seção de lacunas. Além disso

### PM-09#6. PM-09#6 — PM-09#6 — Hooks useCurrentTenant()/useUserTenants()

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:20` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Zero chamadores confirmados: nenhuma página ou componente em src/ importa useCurrentTenant ou useUserTenants — código funcional mas morto, sem entrada na UI
- **Evidência no HEAD:**
  - src/hooks/useCurrentTenant.ts:17-42 — useUserTenants() existe, consulta tenant_members join tenants
  - src/hooks/useCurrentTenant.ts:44-50 — useCurrentTenant() existe, retorna q.data?.[0]
  - grep por 'from ["\']@/hooks/useCurrentTenant' em src/ — 0 resultados (nenhum componente importa)

### PM-11#10. PM-11#10 — PM-11#10 — carrier-quote/carrier-quote-correios → 200 SEDEX/PAC; carrier-quote-jadlog → 200 EXPRESSO/PACKAGE

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - carrier-quote (função genérica) cota por transportadora com preço sintético, sem SEDEX/PAC — distinto de carrier-quote-correios
  - Execução real (200 efetivo em produção) não verificável estaticamente
  - Lacuna adicional encontrada: carrier-quote-correios/index.ts:60 e carrier-quote-jadlog/index.ts:30-32 geram delivery_days via Math.random() — os prazos de entrega das cotações 'reais' são dado fabricado (Math.random como dado), não resultado de cálculo ou consulta real à transportadora, reforçando o caráter parcial/simulado dessas duas functions
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-correios/index.ts:24,28,55-63: services default ['SEDEX','PAC'], com precificação e código de serviço específicos por SEDEX/PAC — confirma cotação SEDEX/PAC
  - supabase/functions/carrier-quote-jadlog/index.ts:21,25-35: services default ['EXPRESSO','PACKAGE'] com precificação por serviço — confirma EXPRESSO/PACKAGE
  - supabase/functions/carrier-quote/index.ts:1-47 (função genérica, diferente de carrier-quote-correios): usa carriers=['correios','jadlog','azul','loggi'] com multiplicadores genéricos (linhas 26-32) e NÃO usa os nomes de serviço 'SEDEX'/'PAC' em lugar nenhum (grep não encontrou SEDEX/PAC neste arquivo) — responde 200 com success:true, mas sem a granularidade SEDEX/PAC que o doc atribui a ela

### PM-11#2. PM-11#2 — PM-11#2: Migration ERP01_integration_backbone (integration_logs, colunas em products, RLS+grants)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 'Aplicada em produção' permanece não verificável sem acesso ao banco, que esta tarefa veda
- **Evidência no HEAD:**
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6-14 — CREATE TABLE IF NOT EXISTS public.integration_logs (id, integration, action, request, response, status, created_at)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:17-21 — ALTER TABLE public.products ADD COLUMN totvs_product_id/ml_item_id/erp_product_id/external_ref
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:24-33 — ENABLE ROW LEVEL SECURITY + CREATE POLICY + GRANT SELECT (authenticated) / GRANT ALL (service_role)

### PM-11#3. PM-11#3 — PM-11#3: 10 edge functions integration-{sap,totvs,amazon,mercado-livre,ifood,rappi,erp,marketplace,accounting,ecommerce} destravadas e deployadas

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 4 das 10 functions (erp, marketplace, accounting, ecommerce) são stubs vazios sem lógica de integração e sem nenhum chamador em src/
- **Evidência no HEAD:**
  - os 10 diretórios/arquivos existem: supabase/functions/integration-{sap,totvs,amazon,mercado-livre,ifood,rappi,erp,marketplace,accounting,ecommerce}/index.ts
  - supabase/functions/integration-erp/index.ts:4-20, integration-marketplace/index.ts, integration-accounting/index.ts, integration-ecommerce/index.ts — todos têm 20 linhas e só devolvem `{ ok: true, fn: '<nome>' }`, sem nenhuma lógica de integração real (stub que ecoa, conforme critério do AGENTS.md)
  - supabase/functions/integration-amazon/index.ts, integration-mercado-livre/index.ts, integration-ifood/index.ts, integration-rappi/index.ts — têm lógica real (fetch direto às APIs externas), mas não importam o cliente compartilhado _shared/erp.ts

### PM-11#4. PM-11#4 — PM-11#4: Cliente HTTP compartilhado _shared/erp.ts (retry + circuit breaker + timeout 15s; ERP_SIMULATION=1)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - O cliente compartilhado tem todos os recursos descritos, mas só 2 das 10 integration-* functions o consomem; as outras 8 não têm retry/circuit breaker/simulação
- **Evidência no HEAD:**
  - supabase/functions/_shared/erp.ts:58-67,77,81 — timeoutMs default 15_000, retryOn [408,429,500,502,503,504], AbortController com setTimeout, retry em attempt < retries
  - supabase/functions/_shared/erp.ts:20-43 — classe ErpCircuitOpenError + lógica de circuit breaker por host ('Circuito ERP aberto para ...')
  - supabase/functions/_shared/erp.ts:156-158 — isSimulationMode(): retorna true se Deno.env.get('ERP_SIMULATION') === '1'

### PM-38#10. PM-38#10 — PM-38#10 — PR #170 com CI 100% verde (Validate Codebase, Quality Gate, Playwright E2E, Dependency Review, Devin Review, Vercel)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:55` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 2 dos 16 checks no commit de merge estão com conclusion=failure (Vercel staging preview e Supabase Preview) — a PR foi mergeada (sem branch protection, por decisão do dono) mas o CI não estava 100% verde nesse commit; os nomes 'Quality Gate' e 'Dependency Review' citados no doc não correspondem a nenhum check-run encontrado
- **Evidência no HEAD:**
  - github_get_pull_request(170): merged=true, merge_commit_sha=ecbe999cace19b1d4dd15ffbb9549c835e759093, merged_at=2026-11-22T12:55:47Z
  - github_list_check_runs(ref=ecbe999...): 16 check-runs; 'Validate Codebase' success, 'Playwright E2E (build)' success, 'Build & artifact' success, 'Codigo' success, 'Regras de negocio' success — MAS 'Deploy to Vercel (staging preview)' conclusion=failure e 'Supabase Preview' (app Supabase) conclusion=failure com mensagem 'Remote migration versions not found in local migrations directory'
  - Não existe nenhum check-run literalmente chamado 'Quality Gate' ou 'Dependency Review' entre os 16 retornados; 'Devin Review' aparece apenas como badge/comentário no corpo da PR, não como check de CI

### PM-38#11. PM-38#11 — PM-38#11 — Pendente: merge da PR #170 e aplicação da migration WMS38 aguardam aprovação do dono

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:55` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Aplicação real da migration 20261122100000_WMS38_multi_filial_dashboard.sql em produção (GRANT efetivo, colunas existentes) só é confirmável consultando o banco, fora do escopo permitido
- **Evidência no HEAD:**
  - git log --oneline -- supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql → ecbe999 feat(wms38)... (#170), e ecbe999 é ancestral direto do HEAD atual 37217c6 (sem --all) — ou seja, o merge JÁ ACONTECEU, a pendência descrita (22/11) está desatualizada
  - github_is_pr_merged(170) → 204 (confirma merge)
  - A aplicação da migration em produção (DDL efetivo no banco) não pôde ser verificada: a tarefa proíbe acesso a banco de produção; docs/qa/03-ACHADOS.md:2075-2076 (F223) e docs/qa/01-INVENTARIO.md:782 já registram a mesma incerteza — 'types.ts gerado antes dessas migrations, ou migrations não aplicadas' e que nenhuma escrita no frontend preenche warehouse_id

### QUAL-01#11. QUAL-01#11 — QUAL-01#11 — critério: triagem documentada

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:9` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Classificação por ocorrência (idx146) e sinalização explícita de MOCK (idx145) continuam ausentes — mesmo critério de aceite da linha 9 do doc.
- **Evidência no HEAD:**
  - docs/pendencias/QUAL-01-mathrandom-todo-mock.md:11 — "Estado: ✅ TRIADO (execução de limpeza opcional, sem impacto funcional)." — existe sim uma triagem documentada (nível arquivo, qualitativa).
  - Mas o critério de aceite completo na mesma linha 9 do doc também exige 'MOCKs de teste sinalizados' (não implementado, idx145) e 'Math.random usados em lugares que exigem determinismo migrados' (só 2 de 23 arquivos — codigoOnda.ts, barcodeService.ts — usam random injetável; os outros 21 não foram migrados nem precisam, por serem só efeito visual/id de canal).

### QUAL-01#1. QUAL-01#1 — QUAL-01#1: contagem de Math.random/TODO/MOCK em src/ (título original 47/11/10)

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:1` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Números do título (47/11/10) desatualizados; nenhuma migração formal de Math.random para fonte determinística encontrada (o próprio doc classifica isso como não necessário).
- **Evidência no HEAD:**
  - Recontagem própria no HEAD 37217c6: grep -rl 'Math\.random' src/ (excluindo **tests**/.test./.spec./.stories.) = 23 arquivos / 38 ocorrências — abaixo do '28 arquivos (55+ chamadas)' que o próprio doc já registrou em 21/11/2026 e muito abaixo do título original (47)
  - grep -r 'TODO\|FIXME' (case-sensitive, para evitar falso-positivo da palavra PT-BR 'todo/todos') em src/ (excl. testes) = 0 ocorrências — bate com a recontagem do doc (TODO/FIXME 0), mas contradiz o título original (11)
  - grep -rli 'mock' src/*.ts(x) = 45 arquivos, mas TODOS são **tests**/.test. usando vi.mock (infra de teste) — 0 arquivos de produção com mock de dados; não reproduzo exatamente o '~9 arquivos (dev/teste)' citado no doc de 21/11 pois a metodologia de contagem deles não está detalhada no doc

### QUAL-01#3. QUAL-01#3 — QUAL-01#3 — recontagem 21/11: Math.random 28 arquivos/55+ chamadas, dominado por efeito visual

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Contagem do doc de 21/11 (28/55+) não reproduz no HEAD atual (23/38); metodologia da contagem de 21/11 não documentada.
- **Evidência no HEAD:**
  - Recontagem feita agora em src/ (excluindo **tests**/.test./.spec./.stories.): grep -rl "Math\.random" src --include="_.ts" --include="_.tsx" devolve 23 arquivos, não 28.
  - grep -rn "Math\.random" (mesmos filtros) devolve 38 ocorrências, não 55+.
  - Os 23 arquivos confirmados: src/components/feedback/Confetti.tsx, Fireworks.tsx, src/components/gamificacao/ConquistaNotificacoes.tsx, src/components/ui/sidebar.tsx:633, skeleton-card.tsx:27, src/config/analytics.ts:60, src/contexts/AppContext.tsx:40, ToastContext.tsx:21, src/features/quality/components/formulario/VisualDefectTagging.tsx:26, src/lib/codigoOnda.ts:4, src/services/barcodeService.ts:

### QUAL-01#5. QUAL-01#5 — QUAL-01#5 — MOCK em ~9 arquivos (dev/teste)

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - Metodologia de contagem do doc de 21/11 não descrita; não foi possível reproduzir ~9 com nenhum critério de busca razoável.
  - Pequena divergência de contagem (44 no item vs 45 nesta verificação) não documentada, mas não afeta a conclusão qualitativa.
- **Evidência no HEAD:**
  - grep -rli "mock" src --include="_.ts" --include="_.tsx" devolve 44 arquivos no HEAD atual, todos dentro de **tests**/ ou .test.ts(x), mais src/test/setup.tsx e src/types/test-modules.d.ts (infra de teste) — não 9.
  - grep -rl "vi\.mock(" dá 39 arquivos.
  - Excluindo **tests**/.test./.spec. sobram só 2 arquivos (test/setup.tsx, types/test-modules.d.ts) com a palavra mock.

### QUAL-02#2. QUAL-02#2 — QUAL-02#2 — Em 20/11/2026 não havia spec OpenAPI central no repo

- **Fonte:** `docs/pendencias/QUAL-02-doc-api-openapi.md:4` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - A frase do doc deveria dizer 'sem spec abrangente/central', não 'sem spec' — imprecisão factual confirmada.
- **Evidência no HEAD:**
  - docs/pendencias/QUAL-02-doc-api-openapi.md:4
  - git log mostra que public/openapi.json já existia desde o commit 52b02f6 (12/11/2026, 'build(deps): bump @tanstack/react-query #56') — ANTES de 20/11/2026
  - `git show 52b02f6:public/openapi.json` → apenas 13 paths (386 linhas), muito longe de uma spec central cobrindo as ~248 edge functions

### REGRAS#10. REGRAS#10 — REGRAS#10 — Produto↔categoria e fornecedor↔produto

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:15` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - produtos não tem categoria_id/FK; categorias é cadastro isolado sem ligação relacional
  - fornecedor_principal é texto livre, sem FK para suppliers
  - categoryService.ts (tabela inexistente) e supplierService.ts são código morto sem chamador
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_...sql:56-72 — tabela produtos sem coluna categoria_id/FK; nenhuma ocorrência de 'categoria_id' em supabase/migrations/ ou src/
  - supabase/migrations/20260520120000_create_cadastros_tables.sql:2-12 — categorias é cadastro isolado, sem FK para produtos
  - src/services/categoryService.ts — usa tabela 'categorys' (inexistente); zero chamadores; src/pages/categories/CategoriesPage.tsx:105 usa 'categorias' direto

### REGRAS#11. REGRAS#11 — REGRAS#11 — Controle de qualidade: inspeções/resultados por lote/produto

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:16` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - nenhum formulário/botão no app registra uma nova inspeção de qualidade; a escrita do hook é código não consumido
- **Evidência no HEAD:**
  - supabase/migrations/20260512191837_...sql:1-10 — tabela inspecoes_qualidade (lote_id, inspecionado_por, resultado, pontuacao, fotos)
  - src/hooks/useQualityControl.ts:16-58 — lê inspecoes_qualidade com join lotes/produtos; submitInspection insere e, se 'rejeitado', atualiza lotes.status
  - src/pages/quality/QualityPage.tsx:16 — const { inspections, isLoading, isError, refetch } = useQualityControl(); (não usa submitInspection)

### REGRAS#13. REGRAS#13 — REGRAS#13 — Alertas/Notificações/Gamificação via services alert/notificacao/gamificacao

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:18` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - os três services citados na doc são código morto; a feature funciona por hooks/.from() direto, caminho diferente do documentado
- **Evidência no HEAD:**
  - src/pages/AlertasInteligentes.tsx:56-59,93 — tela de alertas usa supabase.from('alertas_historico')/('alertas_config') direto, não alertService
  - src/pages/notifications/NotificationsPage.tsx:39 — usa hook useNotificacoes, não notificacaoService
  - src/pages/Gamificacao.tsx:9-12 — usa useGamificacao/useConquistas/useDesafiosDiarios/useStreaks, não gamificacaoService

### REGRAS#15. REGRAS#15 — REGRAS#15 — Auth/Perfil/Backup (services auth, backup)

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:20` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - backupService sem rota/UI e sem método restore no código
- **Evidência no HEAD:**
  - src/contexts/AuthContext.tsx:5,38 — authService.getUserData usado no fluxo real de login/perfil; rota /auth existe (base_fatos_head.md:29)
  - src/services/backupService.ts:3-26 — só list/createBackup/downloadBackup via Storage; sem método restore
  - grep: backupService só é importado em src/services/index.ts (barrel) — zero rota, zero página, zero consumidor real

### REGRAS#16. REGRAS#16 — REGRAS#16 — Front: 120 páginas, 35 órfãs

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:24` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - números do doc original (120 páginas/35 órfãs) são da baseline de 20/11 e já estão defasados no HEAD atual
- **Evidência no HEAD:**
  - contagem atual: 77 arquivos em src/pages/**/_.tsx + 15 em src/features/_/pages/*.tsx = 92 páginas (não 120)
  - docs/pendencias/FRONT-01-paginas-orfas.md:1,15 — '34 páginas órfãs'... 'Estado: EXECUTADO ✔ (20/11/2026)' — as 34 órfãs já foram removidas antes do HEAD atual
  - docs/pendencias/_ordem.md:14 — FRONT-01 listado como EXECUTADO

### REGRAS#18. REGRAS#18 — REGRAS#18 — Backend: 100 edge functions deployadas, 250 dirs locais, 20 com .from() para tabela inexistente

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:26` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - contagem de functions deployadas em produção não é verificável estaticamente neste checkout
  - estado atual exato de cada function não foi reconfirmado nesta auditoria
- **Evidência no HEAD:**
  - ls -d supabase/functions/*/ (excluindo _shared): 248 dirs locais hoje, não 250
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:6,12 — '100 → 80 functions ativas'... 'Estado: ✔ EXECUTADO' (20/11/2026)
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:7 — atualização 26/11/2026: create-lot voltou ao ar com fonte quebrado, corrigido no F435 (grava em public.lotes)

### REGRAS#19. REGRAS#19 — REGRAS#19 — Banco: 86 tabelas/RLS 100%/250 policies/56 triggers/produção vazia/BANCO-01/02

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:27` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - contagens de tabelas/policies/triggers desatualizadas para o HEAD
  - 'produção vazia' não verificável estaticamente
  - 'schema EN' não encontrado em nenhuma migration
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts (bloco Tables) — 95 tabelas hoje, não 86; 3 views; 20 functions
  - grep CREATE POLICY em supabase/migrations/*.sql: 530 ocorrências cumulativas (não 250); CREATE TRIGGER: 79 ocorrências cumulativas (não 56) — números da doc são de uma baseline antiga, não do HEAD
  - grep CREATE SCHEMA em supabase/migrations/*.sql: só 'extensions' e 'private_utils' — nenhum schema 'en' existe

### REGRAS#2. REGRAS#2 — REGRAS#2 — Recebimento gera conferência de recebimento e movimentação de entrada (features/receiving)

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:7` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Recebimento atualiza lotes + estoque_posicao mas não grava em rastreamento_historico (tabela de movimentação usada por src/pages/Movimentacao.tsx e src/services/movimentacaoService.ts) — rastreabilidade de entrada incompleta
- **Evidência no HEAD:**
  - docs/pendencias/_regras-de-negocio.md:7
  - rota /recebimento carrega src/features/receiving/pages/RecebimentoPage.tsx; /recebimento/:id e /recebimento/conferencia/:id carregam src/features/receiving/pages/ConferenciaRecebimento.tsx (confirmado no base_fatos_head.md e nos arquivos)
  - RecebimentoPage.tsx:78 usa useRecebimentos (hook real) + PageLoader/ErrorState/EmptyState (estados loading/erro/vazio presentes)

### REGRAS#4. REGRAS#4 — REGRAS#4 — Contagem cíclica: divergência pode gerar ajuste

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:9` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Divergência detectada não gera ajuste, nem automático nem manual via UI dedicada: nenhuma ação em InventarioCicloDetalhe.tsx leva a um ajuste de estoque
- **Evidência no HEAD:**
  - src/hooks/useInventarioCiclico/index.ts:195-207 — divergência calculada e status 'divergencia' salvo em inventario_contagens
  - base_fatos_head.md linhas 55-56 — rotas reais /inventario -> src/pages/InventarioCiclico.tsx e /inventario/:id -> src/pages/InventarioCicloDetalhe.tsx
  - src/pages/InventarioCicloDetalhe.tsx:237,244 — tela só exibe status 'divergencia', sem ação para criar ajuste

### REGRAS#5. REGRAS#5 — REGRAS#5 — Armazenagem: estoque em localização+lote via services

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:10` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - location/lot/stock/warehouse services (exceto parte de locationService via index) não têm chamador real e 3 deles referenciam tabelas inexistentes (lots, location_stock, warehouses); a regra é cumprida na prática por outras telas acessando posicoes_estoque/estoque_posicao/lotes/armazens direto
- **Evidência no HEAD:**
  - src/services/locationService.ts (tabela 'locations', real: supabase/migrations/20260522135907_...sql:15) — zero chamadores fora de src/services/index.ts
  - src/services/lotService.ts — usa tabela 'lots', inexistente nas migrations (a real é 'lotes', supabase/migrations/20251216155903_...sql:77); zero chamadores
  - src/services/warehouseService.ts — usa tabela 'warehouses', inexistente (a real é 'armazens'); zero chamadores; src/pages/warehouses/WarehousesPage.tsx:118 usa 'armazens' direto via supabase.from

### REGRAS#7. REGRAS#7 — REGRAS#7 — Picking: separação por localização, prioridade e rota

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:12` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Separação por localização e prioridade estão implementadas; a 'rota de separação' (otimização) não está integrada à UI nem invocada por nada
- **Evidência no HEAD:**
  - src/features/picking/services/pickingService.ts:6-19 — getTasks ordena por prioridade e faz join com posicoes_estoque
  - src/features/picking/pages/PickingPage.tsx:291-309 — exibe prioridade e posicao_origem_codigo na tela real /picking
  - src/hooks/usePickingOptimization.ts — hook de otimização de rota sem nenhum chamador em src/ (grep só encontra o próprio arquivo)

### REGRAS#8. REGRAS#8 — REGRAS#8 — Shipping: romaneio/carga e baixa de estoque no despacho

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:13` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Montagem de romaneio está completa; baixa de estoque no despacho (em_transito/entregue) não existe em código nem em trigger SQL
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:116-230 — criarRomaneio/confirmarRomaneio/atualizarStatus (em_transito/entregue) em tabelas reais romaneios/romaneio_itens
  - src/features/shipping/pages/ShippingPage.tsx:48,358 — atualizarStatus chamado de fato na tela real /expedicao
  - src/features/shipping/services/shippingService.ts (grep completo) — nenhuma chamada a move_stock ou update em estoque_posicao

### REGRAS#9. REGRAS#9 — REGRAS#9 — Pedido puxa estoque disponível; cliente referencia pedido

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:14` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Cliente referenciar o pedido está implementado (orders.cliente_id); 'pedido puxa estoque disponível' não existe em nenhum ponto do fluxo de criação de pedido
- **Evidência no HEAD:**
  - supabase/migrations/20260512180116_...sql:13 — orders.cliente_id ('Referência opcional a uma tabela de clientes')
  - src/pages/orders/OrderDetailPage.tsx:25,182-183 — cliente_id exibido e linkado para /clientes/:id
  - src/services/orderService.ts:14-134 — getAll/getById/create/updateStatus sem nenhuma verificação, reserva ou decremento de estoque

### ZC#10. ZC#10 — ZC#10 expiration-check usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:15` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Função tem chamador (supabase/functions/cron-daily/index.ts:32) mas não implementa nenhuma verificação de vencimento: client Supabase criado e não usado, resposta é só eco do payload (expiration-check/index.ts:13-24)
- **Evidência no HEAD:**
  - supabase/functions/expiration-check/index.ts:4 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/expiration-check/index.ts:11 const v = validateInput(GenericPayloadSchema, raw);
  - supabase/functions/_shared/schemas.ts:733-737 GenericPayloadSchema = z.record(z.unknown()).refine(len<=100KB) — schema genérico, sem validação de campo (confirma a leitura do doc)
- **Contestação adversarial mudou o status:** Import e validateInput confirmados em supabase/functions/expiration-check/index.ts:4 e :11; GenericPayloadSchema confirmado em supabase/functions/_shared/schemas.ts:732-737 (comentário na linha 732 diz 'Generic permissive payload — for stub/utility functions'). Esta é a única das 10 com chamador real: supabase/functions/cron-daily/index.ts:32 invoca 'expiration-check'. Mas o corpo da função não ve

### ZC#11. ZC#11 — ZC#11 external-db-bridge usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:16` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/external-db-bridge/index.ts (lógica e tabela existem, mas função não é invocada de nenhum lugar)
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:4 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/external-db-bridge/index.ts:142 const __v = validateInput(GenericPayloadSchema, __raw);
- **Contestação adversarial mudou o status:** Import confirmado em supabase/functions/external-db-bridge/index.ts:4, validateInput em :142 — evidência correta. Função tem lógica real (telemetria: emit/query/cleanup em query_telemetry, index.ts:148-202) e a tabela `query_telemetry` existe (supabase/migrations/20260323120938_019ca5cb-86b8-4c75-9531-290b955c4c3d.sql). Porém sem chamador em todo o repo: grep em src/, outras edges, migrations e .g

### ZC#12. ZC#12 — ZC#12 invoice-generate usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:17` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - validateInput nunca é chamado — corpo da requisição não é validado por nenhum schema
  - Mesmo em origin/main (commit f1249f5, posterior a 37217c6) a função ganhou exigirSessao(req) mas a lacuna de validação não foi corrigida
- **Evidência no HEAD:**
  - supabase/functions/invoice-generate/index.ts:5 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts"; (único uso do nome no arquivo)
  - supabase/functions/invoice-generate/index.ts:33 const invoice: InvoiceRequest = await req.json(); — body lido direto, sem passar por validateInput/GenericPayloadSchema
  - grep -n 'validateInput' supabase/functions/invoice-generate/index.ts não retorna nenhuma chamada

### ZC#13. ZC#13 — ZC#13 label-print usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:18` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/label-print/index.ts
- **Evidência no HEAD:**
  - supabase/functions/label-print/index.ts:5 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/label-print/index.ts:17 const __v = validateInput(GenericPayloadSchema, __raw);
- **Contestação adversarial mudou o status:** Import confirmado em supabase/functions/label-print/index.ts:5, validateInput em :17 — evidência correta. Função tem lógica real, consultando products/locations/shipments (index.ts:24-28,43-47,64-68) conforme o tipo de etiqueta. Porém sem chamador em todo o repo (grep em src/, outras edges, migrations e .github/ não encontra 'label-print').

### ZC#14. ZC#14 — ZC#14 location-utilization usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:19` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/location-utilization/index.ts
  - Não calcula utilização de posição/localização alguma: apenas ecoa o payload validado (index.ts:17-23)
- **Evidência no HEAD:**
  - supabase/functions/location-utilization/index.ts:4 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/location-utilization/index.ts:11 const v = validateInput(GenericPayloadSchema, raw);
- **Contestação adversarial mudou o status:** Import e validateInput confirmados em supabase/functions/location-utilization/index.ts:4 e :11. Mas o corpo é o mesmo padrão stub: client Supabase criado e nunca usado (index.ts:13-16), resposta é só eco de `...v.data` (index.ts:17-23) — não calcula utilização de localização nenhuma. Sem chamador em todo o repo (grep vazio).

### ZC#15. ZC#15 — ZC#15 lot-tracking usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:20` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/lot-tracking/index.ts (código e tabelas corretos, mas não integrado a nenhuma tela/edge/job)
- **Evidência no HEAD:**
  - supabase/functions/lot-tracking/index.ts:6 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/lot-tracking/index.ts:21 const __v = validateInput(GenericPayloadSchema, __raw);
- **Contestação adversarial mudou o status:** Import confirmado em supabase/functions/lot-tracking/index.ts:6, validateInput em :21 — evidência correta. É a implementação mais completa do lote: tem guarda de sessão (exigirSessao, index.ts:12-13) e CRUD real em inventory_lots/lot_movements (index.ts:30-93), tabelas que existem (supabase/migrations/20260522135907_...). Mesmo assim, sem chamador em todo o repo (grep em src/, outras edges, migrat

### ZC#16. ZC#16 — ZC#16 packing-repack usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:21` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/packing-repack/index.ts
  - Não implementa reembalagem real: apenas ecoa o payload validado (index.ts:17-23)
- **Evidência no HEAD:**
  - supabase/functions/packing-repack/index.ts:4 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/packing-repack/index.ts:11 const v = validateInput(GenericPayloadSchema, raw);
- **Contestação adversarial mudou o status:** Import e validateInput confirmados em supabase/functions/packing-repack/index.ts:4 e :11. Padrão stub idêntico aos demais: client Supabase não usado (index.ts:13-16), resposta só eco de `...v.data` (index.ts:17-23) — não reempacota nada de fato. Sem chamador em todo o repo (grep vazio).

### ZC#17. ZC#17 — ZC#17 packing-split usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:22` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/packing-split/index.ts
  - Não implementa split de embalagem real: apenas ecoa o payload validado (index.ts:17-23)
- **Evidência no HEAD:**
  - supabase/functions/packing-split/index.ts:4 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/packing-split/index.ts:11 const v = validateInput(GenericPayloadSchema, raw);
- **Contestação adversarial mudou o status:** Import e validateInput confirmados em supabase/functions/packing-split/index.ts:4 e :11. Mesmo padrão stub: client Supabase não usado (index.ts:13-16), resposta só eco de `...v.data` (index.ts:17-23) — não divide nenhuma embalagem de fato. Sem chamador em todo o repo (grep vazio).

### ZC#18. ZC#18 — ZC#18 packing-start usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:23` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado em src/, outras edge functions, migrations (cron.schedule/pg_net) ou workflows para 'packing-start'
- **Evidência no HEAD:**
  - supabase/functions/packing-start/index.ts:4 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
  - supabase/functions/packing-start/index.ts:14 const __v = validateInput(GenericPayloadSchema, __raw);
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/packing-start/index.ts:4 importa GenericPayloadSchema/validateInput e linha 14 chama validateInput(GenericPayloadSchema, __raw); há try/catch (linha 8). Mas o critério do AGENTS.md para edge function exige chamador (src/, outra edge function, migration com cron.schedule/pg_net, ou workflow) — "sem chamador = parcial". Busquei 'packing-start' em src/, sup

### ZC#19. ZC#19 — ZC#19 payment-create usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:24` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - validateInput nunca é chamado — corpo da requisição não é validado por nenhum schema
  - Mesmo em origin/main (commit f1249f5) a função ganhou exigirSessao(req) mas a validação continua ausente
- **Evidência no HEAD:**
  - supabase/functions/payment-create/index.ts:5 import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts"; (único uso do nome no arquivo)
  - supabase/functions/payment-create/index.ts:27 const payment: PaymentRequest = await req.json(); — body lido direto, sem passar por validateInput/GenericPayloadSchema
  - grep -n 'validateInput' supabase/functions/payment-create/index.ts não retorna nenhuma chamada

### ZC#20. ZC#20 — ZC#20 — picking-assign usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:25` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador em src/, outras edge functions ou migrations (confirmado via grep)
- **Evidência no HEAD:**
  - supabase/functions/picking-assign/index.ts:5 — `import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";`
  - supabase/functions/picking-assign/index.ts:17 — `const __v = validateInput(GenericPayloadSchema, __raw);`
  - supabase/functions/_shared/schemas.ts:733 — `export const GenericPayloadSchema = z.record(z.unknown()).refine(...)` — o próprio schema é rotulado no código como payload genérico/permissivo ("for stub/utility functions"), mesma leitura do .qa-report/zod-coverage.md:9 ("contrato vazio").
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/picking-assign/index.ts:5 e :17 (import e uso de GenericPayloadSchema/validateInput), try/catch presente (linha 10). O próprio relatório já registrou a lacuna de chamador, mas manteve status 'implementado' — incoerente com o critério do AGENTS.md (edge function sem chamador = parcial). Confirmei: grep de 'picking-assign' em src/, outras edge functions e

### ZC#21. ZC#21 — ZC#21 — picking-batch usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:26` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'picking-batch'
- **Evidência no HEAD:**
  - supabase/functions/picking-batch/index.ts:4 — import de GenericPayloadSchema/validateInput
  - supabase/functions/picking-batch/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/picking-batch/index.ts:4 e :11, try/catch na linha 9. Sem chamador confirmado (grep vazio em src/, supabase/functions, supabase/migrations) — pelo critério do AGENTS.md isso rebaixa para parcial, não implementado.

### ZC#22. ZC#22 — ZC#22 — picking-cancel usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:27` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'picking-cancel'
- **Evidência no HEAD:**
  - supabase/functions/picking-cancel/index.ts:4 — import de GenericPayloadSchema/validateInput
  - supabase/functions/picking-cancel/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/picking-cancel/index.ts:4 e :11, try/catch na linha 9. Sem chamador confirmado (grep vazio) — critério do AGENTS.md exige chamador para edge function ser 'implementado'.

### ZC#23. ZC#23 — ZC#23 — picking-optimize usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:28` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'picking-optimize'
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts:5 — import de GenericPayloadSchema/validateInput
  - supabase/functions/picking-optimize/index.ts:17 — `const __v = validateInput(GenericPayloadSchema, __raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/picking-optimize/index.ts:5 e :17, try/catch na linha 11. Sem chamador confirmado (grep vazio) — mesma regra do AGENTS.md.

### ZC#24. ZC#24 — ZC#24 — picking-skip usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:29` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'picking-skip'
- **Evidência no HEAD:**
  - supabase/functions/picking-skip/index.ts:4 — import de GenericPayloadSchema/validateInput
  - supabase/functions/picking-skip/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/picking-skip/index.ts:4 e :11, try/catch na linha 9. Sem chamador confirmado (grep vazio) — mesma regra do AGENTS.md.

### ZC#25. ZC#25 — ZC#25 — picking-split usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:30` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'picking-split'
- **Evidência no HEAD:**
  - supabase/functions/picking-split/index.ts:4 — import de GenericPayloadSchema/validateInput
  - supabase/functions/picking-split/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/picking-split/index.ts:4 e :11, try/catch na linha 9. Sem chamador confirmado (grep vazio) — mesma regra do AGENTS.md.

### ZC#27. ZC#27 — ZC#27 — process-queue usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:32` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'process-queue'
- **Evidência no HEAD:**
  - supabase/functions/process-queue/index.ts:4 — import de GenericPayloadSchema/validateInput
  - supabase/functions/process-queue/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/process-queue/index.ts:4 e :11, try/catch na linha 9. Sem chamador confirmado (grep vazio) — mesma regra do AGENTS.md.

### ZC#28. ZC#28 — ZC#28 — process-sales-order usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:33` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum chamador encontrado para 'process-sales-order'
- **Evidência no HEAD:**
  - supabase/functions/process-sales-order/index.ts:4 — import de GenericPayloadSchema/validateInput
  - supabase/functions/process-sales-order/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw);`
- **Contestação adversarial mudou o status:** Fato técnico confirmado: supabase/functions/process-sales-order/index.ts:4 e :11, try/catch na linha 9. Sem chamador confirmado (grep vazio) — mesma regra do AGENTS.md.

### ZC#7. ZC#7 — ZC#7 — data-migration usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:12` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Função não tem nenhum chamador no repo (src/, outra edge, migration com cron.schedule/pg_net, workflow) — supabase/functions/data-migration/index.ts
  - Corpo da função não faz nenhum trabalho real: cria client Supabase não usado e ecoa o payload validado (index.ts:13-23)
- **Evidência no HEAD:**
  - .qa-report/zod-coverage.md:12 — lista `data-migration`
  - supabase/functions/data-migration/index.ts:4 — `import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts"`
  - supabase/functions/data-migration/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw)`
- **Contestação adversarial mudou o status:** Confirmado em supabase/functions/data-migration/index.ts:4 e :11 (import GenericPayloadSchema/validateInput e chamada) — a evidência do item está correta. Mas a função é um stub: cria um client Supabase que nunca é usado (index.ts:13-16) e apenas ecoa de volta `...v.data` (index.ts:17-23), sem nenhuma tabela/RPC real. Sem chamador em todo o repo: grep em src/, supabase/functions/*, supabase/migrat

### ZC#8. ZC#8 — ZC#8 — download-file usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:13` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo — supabase/functions/download-file/index.ts
  - Não implementa download de arquivo nenhum: apenas valida e ecoa o payload (index.ts:17-23)
- **Evidência no HEAD:**
  - .qa-report/zod-coverage.md:13 — lista `download-file`
  - supabase/functions/download-file/index.ts:4 — `import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts"`
  - supabase/functions/download-file/index.ts:11 — `const v = validateInput(GenericPayloadSchema, raw)`
- **Contestação adversarial mudou o status:** Confirmado em supabase/functions/download-file/index.ts:4 e :11 — import e validateInput presentes como na evidência. Porém o corpo é idêntico ao padrão stub: client Supabase criado e nunca usado (index.ts:13-16), resposta é só eco de `...v.data` (index.ts:17-23), sem download real de arquivo algum. Sem chamador em nenhum lugar do repo (grep vazio em src/, outras edges, migrations e .github/).

### ZC#9. ZC#9 — ZC#9 — edi-process usa GenericPayloadSchema

- **Fonte:** `.qa-report/zod-coverage.md:14` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Tabela `edi_documents` usada no INSERT (index.ts:64-76) não existe em supabase/migrations/ — função falharia em runtime
  - Sem chamador em todo o repo — supabase/functions/edi-process/index.ts
- **Evidência no HEAD:**
  - .qa-report/zod-coverage.md:14 — lista `edi-process`
  - supabase/functions/edi-process/index.ts:5 — `import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts"`
- **Contestação adversarial mudou o status:** Import confirmado em supabase/functions/edi-process/index.ts:5, try/catch em :20 e :92 — evidência do item correta. Diferente dos demais, aqui há lógica real de parsing EDI (index.ts:32-60) e um INSERT em `edi_documents` (index.ts:63-76). Mas a tabela `edi_documents` NÃO existe em nenhuma migration (`grep -rl edi_documents supabase/migrations/` = 0 resultados) — a função quebraria em runtime no IN

### AUTO-01#1. AUTO-01#1 — AUTO-01#1 — origem: audit 16/08/2026 registrava 1 job pg_cron update-profile-nome-daily-v3

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:3` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Confirmação exigiria SELECT em cron.job de produção, fora do escopo permitido.
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:134 — "O pg_cron tem exatamente 1 job ativo: update-profile-nome-daily-v3 (0 9 * * *)" — a citação do item bate com o texto hoje no HEAD.
  - É uma citação de estado de produção em data passada (16/08/2026); produção não pode ser consultada nesta tarefa.

### AUTO-01#10. AUTO-01#10 — AUTO-01#10 — snapshot gravado (wal_bytes 83886544, xact_commit 145780); RPC retornou wal_mb 80 < 500 e alerts_created []

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:7` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Corrigir citação: o retorno com wal_mb/alerts_created está em supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:127,133 — não em 20261120185000_906555fff2864c878a2c604d14ac6c69.sql:124-134 (esse arquivo não tem 124 linhas).
  - Valores exatos de telemetria continuam dependentes de consulta ao banco de produção.
- **Evidência no HEAD:**
  - Valores concretos de telemetria (wal_bytes, xact_commit, alerts_created) só existem como linhas em public.db_health_snapshots / retorno de RPC em produção — dado de runtime, não presente em nenhum arquivo do checkout.
  - O esquema de retorno descrito (`wal_mb`, `alerts_created`) corresponde ao que a RPC de fato produz (supabase/migrations/20261120185000_...sql:124-134), o que é consistente, mas os valores específicos não são verificáveis sem consultar o banco.

### AUTO-01#11. AUTO-01#11 — AUTO-01#11 — pg_cron 1.6.4 com worker ativo

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:7` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Versão da extensão e shared_preload_libraries só são visíveis consultando pg_settings/pg_extension em produção.
- **Evidência no HEAD:**
  - Busquei 'CREATE EXTENSION...cron' e 'pg_cron' em supabase/: só aparece citado em docs/comentários e em supabase/functions/_shared/auth.ts, nenhum arquivo de migration faz CREATE EXTENSION pg_cron.
  - cron.schedule é de fato usado em várias migrations (ex. supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:13), o que mostra que o schema cron existe, mas versão exata da extensão e shared_preload_libraries são parâmetros de serviço do Supabase Cloud, não gravados em nenhum arquivo deste checkout.

### AUTO-01#16. AUTO-01#16 — AUTO-01#16 — critério de aceite: crons documentados/ativos com job log, declarado ATIVO E VERIFICADO

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:11` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Corrigir evidência: o bloco 'prova' de supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:100-119 cobre produtos-sync-catalogo/reorder-check-daily/stock-alert-daily/alert-expiration-daily, não db-health-check.
  - Nenhum log de execução (job_run_details) está versionado no repo; 'VERIFICADO' no doc refere-se a consulta em produção, não reproduzível estaticamente.
- **Evidência no HEAD:**
  - Os 4 jobs (db-health-check, reorder-check-daily, stock-alert-daily, alert-expiration-daily) continuam com cron.schedule presente nas migrations mais recentes que os tocam (supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:100-126 inclui um bloco 'prova' que levanta exceção se algum dos 4 não estiver ativo) — a parte 'documentados e ativos' é confirmável no código.
  - A parte 'verificação de execução (job log)' depende de cron.job_run_details em produção, tabela que não existe como arquivo no repo — não há como confirmar execução real a partir do checkout.

### AUTO-01#19. AUTO-01#19 — AUTO-01#19 — validação stock-alert em produção (10 alertas, dedup, visível na UI)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:17` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Números de execução (10, pending_dup) só existem em produção; não verificável a partir do checkout, como já indicado no item.
- **Evidência no HEAD:**
  - A rota /alertas carrega src/pages/AlertasInteligentes.tsx, que lê a tabela 'alertas_historico' (confirmado no índice de rotas/tabelas regerado para este HEAD), a mesma tabela em que supabase/functions/stock-alert/index.ts:57 grava — isso confirma estaticamente que o alerta gerado é visível na Central de Alertas.
  - As contagens específicas (10 alertas criados, dedup 0 novas + 10 pending_dup) são resultado de execução real em produção; não há log, fixture ou snapshot dessas execuções versionado no repo para confirmar os números.

### AUTO-01#2. AUTO-01#2 — AUTO-01#2 — em 20/11/2026 cron.job retornava 0 jobs em produção

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:4` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Corrigir citação: docs/pendencias/AUTO-01-cron-automacao.md:27 (não :7) é onde consta "4 crons ativos em produção".
- **Evidência no HEAD:**
  - Afirmação sobre estado de runtime do Postgres (tabela cron.job) numa data específica; não há como confirmar por leitura estática do checkout.
  - O próprio docs/pendencias/AUTO-01-cron-automacao.md:7 registra que, depois dessa data, 4 jobs passaram a existir (db-health-check, reorder-check-daily, stock-alert-daily, alert-expiration-daily) — ver migrations correspondentes.

### AUTO-01#24. AUTO-01#24 — AUTO-01#24 — validação real do alert-expiration (lotes de teste, pg_net, 0 resíduos)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:24` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Depende de cron.job_run_details e de alertas_historico em produção para confirmar; estaticamente só se confirma que o código é capaz de produzir esse comportamento.
- **Evidência no HEAD:**
  - Busquei no código algo que comprovasse a execução/dados de teste descritos (contagem de alertas, resíduos, execução via net.http_post em produção); o código do alert-expiration e a migration 20261121130000 são consistentes com o relato, mas a validação em si (dados reais de lotes, execução do cron, remoção de dados de teste) é estado de runtime/produção, que esta tarefa proíbe consultar (sem acess

### AUTO-01#28. AUTO-01#28 — AUTO-01#28 — alertas_historico ativos: 10 estoque_minimo + 14 sistema, dedup

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:31` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Requer SELECT count(*) em alertas_historico por tipo em produção.
- **Evidência no HEAD:**
  - Contagens de linhas em alertas_historico são dado de produção; a tarefa proíbe acesso a banco de produção. O mecanismo de dedup citado está confirmado no código (supabase/functions/stock-alert/index.ts:38-52 e alert-expiration/index.ts:66-78), mas as contagens específicas (10/14) não são verificáveis estaticamente

### AUTO-01#29. AUTO-01#29 — AUTO-01#29 — reorder_suggestions: 1 pendente (TEST-SKU-001) gerada pelo cron

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:32` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Requer SELECT em reorder_suggestions em produção para confirmar contagem/sku.
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql cria a tabela reorder_suggestions (grep confirma CREATE TABLE); supabase/functions/reorder-check/index.ts existe e grava sugestões, com cron reorder-check-daily agendado (20261126090000 etc.)
  - A existência de exatamente 1 linha pendente com sku TEST-SKU-001 é dado de produção, fora do alcance desta verificação (sem acesso a banco de produção)

### AUTO-01#3. AUTO-01#3 — AUTO-01#3 — 10+ funções de alerta/rotina deployadas, nenhuma agendada

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:4` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Precisar a frase 'nenhuma dessas 13 aparece em cron.schedule' para excluir alert-expiration, que passou a ter cron.schedule desde supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:13-17 (posterior à data do audit original).
  - Deploy real em produção continua não verificável estaticamente.
- **Evidência no HEAD:**
  - Código-fonte das 13 funções citadas existe no HEAD em supabase/functions/ — todas as pastas existem, EXCETO 'check-expiration': não há supabase/functions/check-expiration/; existe sim supabase/functions/expiration-check/ (nome invertido), confirmado por `ls supabase/functions/`.
  - 'Nenhuma estava agendada' é confirmável: nenhuma dessas 13 aparece em nenhum `cron.schedule(...)` de supabase/migrations/*.sql (grep no diretório completo).
  - 'Deployadas' (presença real no projeto Supabase de produção) não é verificável por leitura estática do repositório.

### AUTO-01#4. AUTO-01#4 — AUTO-01#4 — diagnóstico: maioria das funções NÃO está deployada (contradiz #3)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:5` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Nenhuma adicional; a ressalva sobre alert-expiration já está corretamente registrada no próprio item.
- **Evidência no HEAD:**
  - Deploy real em produção não é verificável estaticamente neste checkout.
  - O que é verificável e continua verdadeiro no HEAD: nenhuma das 9 funções citadas (cron-daily, cron-weekly, cleanup-sessions, alert-stock-low, alert-expiration, alert-pending-orders, alert-sla-breach, alert-quality, alert-productivity) tem `cron.schedule` em supabase/migrations/*.sql — confirmado por grep completo no diretório; só alert-expiration tem agendamento próprio desde então (ver idx 4/6 ad
  - Todas as 9 funções têm código-fonte presente em supabase/functions/<nome>/index.ts no HEAD.

### AUTO-01#9. AUTO-01#9 — AUTO-01#9 — validação: teste em ROLLBACK + execução real em cron.job_run_details (jobid 4, succeeded, 2026-11-20 21:39:00)

- **Fonte:** `docs/pendencias/AUTO-01-cron-automacao.md:7` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Confirmação de execução real (job_run_details) exigiria consulta ao banco de produção, vedada aqui.
- **Evidência no HEAD:**
  - Log de execução de job (cron.job_run_details) é estado de runtime do Postgres de produção, não constante em nenhum arquivo do repositório — não há como confirmar por leitura estática.
  - O que é verificável é que o job e a RPC descritos existem no código da migration (ver idx 6/7); a execução efetiva e seu resultado em produção estão fora do alcance desta auditoria (vedado acessar banco de produção).

### BANCO-01#1. BANCO-01#1 — BANCO-01#1 — citação de origem (ESTADO_ATUAL.md 52 funções, audit 16/08/2026)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:3` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Reproduzir o número exato 52 hoje exigiria reaudit completo do schema contra produção, fora do escopo estático deste item
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:112 '### 🔴 2. 52 Edge Functions operam sobre um schema que não existe' — confirma que a citação de origem está correta
  - ESTADO_ATUAL.md:24 — a mesma linha do sumário já marca esse risco como '✅ RESOLVIDO (gap morto removido; backbone criado)', citando BANCO-01-_.md e EST01-_.md como remediação

### BANCO-01#2. BANCO-01#2 — BANCO-01#2 — 20 de 100 funções deployadas chamavam tabela inexistente (20/11/2026)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:4` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - A contagem de deploy em produção em 20/11/2026 (20 de 100 funções) é um dado histórico de estado de produção, não reconferível estaticamente nem por acesso a produção (fora de escopo aqui)
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:4 — lista nominal das 20 funções e a tabela inexistente de cada
  - Lista bate com os arquivos em disco: todas as 20 (adjust-inventory, ai-classification, alert-expiration, alert-pending-orders, alert-stock-low, backup-database, batch-import, boleto-generate, cancel-order, carrier-track, check-expiration, cleanup-sessions, create-lot, create-sales-order, create-shipment, cron-daily, cron-weekly, edi-process, generate-pdf-report, generate-pick-list) existem ou exis

### BANCO-01#24. BANCO-01#24 — BANCO-01#24 — 20 deploys deletados via Supabase Management API (100→80 ativas)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:6` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - depende de consulta à Supabase Management API em produção, fora do escopo e das credenciais desta sessão
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:36 — 'Edge Functions com index.ts: 248; deployadas em produção: 80 (100→80 após BANCO-01)' repete o mesmo número, mas é o mesmo doc, não uma fonte independente
  - ESTADO_ATUAL.md:285-286 — o próprio ESTADO_ATUAL.md lista como NAO_VERIFICADO 'Quais Edge Functions estão de fato deployadas... As 248 podem estar todas deployadas, ou nenhuma' (sem acesso à Management API nesta sessão)
  - AGENTS.md confirma que não há ledger de deploy no repo e que o deploy é manual

### BANCO-01#27. BANCO-01#27 — BANCO-01#27 — em 26/11/2026 create-lot voltou a produção com fonte quebrado (deploy-functions.yml, versão 16 ACTIVE, gravando em lots)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:7` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - o fato de a versão 16 estar ACTIVE em produção em 26/11 depende do estado real do deploy (Management API), que esta auditoria não pode consultar; a evidência de repo (git log/commit message) é consistente com a afirmação mas não prova o estado do servidor de produção
- **Evidência no HEAD:**
  - commit 5d60d81 (#360) 'fix: create-lot volta a gravar em lotes com a sessao do chamador' — mensagem do commit confirma literalmente: 'A edge publicada em producao (ACTIVE, versao 16) escrevia em .from("lots")...' (2026-11-26)
  - git show cbcf2bd:supabase/functions/create-lot/index.ts linha 26 — confirma que o source no repo imediatamente antes do fix usava .from("lots")
  - .github/workflows/deploy-functions.yml existe e é o mecanismo manual de deploy citado

### BANCO-01#34. BANCO-01#34 — BANCO-01#34 — 80 ativas = 100 − 20 (20+80=100)

- **Fonte:** `docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:10` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - não acessei produção (vedado pela tarefa); supabase/functions/ no repo tem 247 pastas de código-fonte, número que não corresponde a "deployadas ativas" e não serve de prova
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:10 — contagem é de functions deployadas no projeto Supabase de produção (ookjbflsnoefnsixrspc)

### BASE#1. BASE#1 — BASE#1 — 'Estado verificado em 2026-11-20 em main @94df929c; lint revalidado pós-merge #131 @7d0945e'

- **Fonte:** `docs/pendencias/_linha-de-base.md:3` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - 222 commits depois, a baseline descreve apenas o que era verdade em 20/11, não o HEAD atual.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:3
  - git merge-base --is-ancestor 94df929c HEAD confirma que 94df929c é ancestral do HEAD atual (37217c6)
  - git log --oneline 94df929c..HEAD \| wc -l = 222 commits novos desde a linha de base (28/11 vs 20/11)

### BASE#10. BASE#10 — BASE#10 — Produção: 86 tabelas, 0 sem RLS, 250 policies, 56 triggers

- **Fonte:** `docs/pendencias/_linha-de-base.md:18` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Confirmação requer Management API ou SQL direto em produção — nenhum dos dois permitido nesta sessão.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:18 — "86 tabelas em public; 0 tabelas sem RLS; 250 policies; 56 triggers O"
  - Tarefa proíbe explicitamente acesso a banco de produção nesta sessão; a contagem só existe via Management API do projeto Supabase ookjbflsnoefnsixrspc

### BASE#11. BASE#11 — BASE#11 — supabase_migrations.schema_migrations existe

- **Fonte:** `docs/pendencias/_linha-de-base.md:19` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Confirmar com SELECT em supabase_migrations.schema_migrations em produção — bloqueado nesta sessão
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:19 — "supabase_migrations.schema_migrations existe — controle de migrations OK (audit dizia 42P01)"
  - Tarefa proíbe acesso a banco de produção; existência da tabela de controle só é verificável com SQL contra o projeto Supabase ookjbflsnoefnsixrspc

### BASE#12. BASE#12 — BASE#12 — cron.job: 0 jobs

- **Fonte:** `docs/pendencias/_linha-de-base.md:20` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Confirmar em produção se as 9 migrations de cron já foram aplicadas (cron.job real) — bloqueado
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:20 — "cron.job: 0 jobs — nenhuma automação agendada ativa"
  - `grep -rl "cron.schedule" supabase/migrations/` (lido nesta sessão) encontra 9 arquivos com chamada a cron.schedule: 20261120185000_906555fff2864c878a2c604d14ac6c69.sql, 20261121110000_EST01_reorder-check-cron.sql, 20261121120000_EST01_stock-alert-cron.sql, 20261121130000_AUTO01_alert-expiration-cron.sql, 20261126090000_SEC_edges-cron-com-credencial.sql, 20261126120000_SEC_cron-header-x-cron-secre

### BASE#13. BASE#13 — BASE#13 — Só desafios_diarios tem dados; inconsistência no total de 86

- **Fonte:** `docs/pendencias/_linha-de-base.md:21` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Contagem real de tabelas vazias (85 vs 86) exige SELECT count(*) em produção — bloqueado nesta sessão
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:20-21 — "Dados: 1 tabela com linhas — desafios_diarios (5). Todas as demais 86 têm 0 linhas", enquanto a linha 18 do mesmo arquivo afirma "86 tabelas" no total
  - Inconsistência aritmética confirmada por leitura direta do texto: se o total é 86 e 1 tabela tem dados, "as demais" deveriam ser 85, não 86 — o próprio documento se contradiz, sem necessidade de acesso a produção para constatar isso

### BASE#15. BASE#15 — BASE#15 — 20/100 deployadas .from() em tabela inexistente (sales_orders, shipments, lots, alerts, location_stock, integration_logs, cron_logs, pick_lists)

- **Fonte:** `docs/pendencias/_linha-de-base.md:26` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Quais das 247 functions locais estão entre as ~100 deployadas em produção não é visível neste checkout
  - Citação de linha do chamador estava em 98, a linha real é 92 — correção menor, não afeta a conclusão
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3 — CREATE TABLE IF NOT EXISTS public.shipments (tabela exemplo do baseline como 'inexistente' passou a existir após 20/11)
  - supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6 — CREATE TABLE IF NOT EXISTS public.integration_logs (idem)
  - git log --oneline -S"carrier-track" -- src/ → commit 5cdd8ec (#167) criou shipments + chamador em src/pages/IntegracaoTransportadoras.tsx:98 no mesmo PR

### BASE#2. BASE#2 — BASE#2 — fontes declaradas (CI GitHub, Management API Supabase ookjbflsnoefnsixrspc, leitura de código)

- **Fonte:** `docs/pendencias/_linha-de-base.md:4` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - Não há como confirmar estaticamente, nesta sessão, que a Management API e o CI foram de fato consultados na auditoria original.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:4
  - supabase/config.toml:1 confirma project_id = "ookjbflsnoefnsixrspc" (mesmo projeto citado) — consistente com AGENTS.md

### BASE#22. BASE#22 — BASE#22 — Risco 1: migrations sem controle (42P01) → schema_migrations existe → RESOLVIDO

- **Fonte:** `docs/pendencias/_linha-de-base.md:41` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Existência/estado real da tabela schema_migrations em produção não pode ser confirmada sem acessar o banco — bloqueado nesta tarefa
- **Evidência no HEAD:**
  - AGENTS.md:91 confirma 'sem ledger neste repo' (DDL = arquivo em supabase/migrations/, 163 hoje, sem ledger neste repo) — a tabela supabase_migrations.schema_migrations, se existe, só é visível via Management API/banco do projeto ookjbflsnoefnsixrspc
  - ls supabase/migrations/*.sql \| wc -l = 209 arquivos hoje, contra os '163' citados no próprio AGENTS.md:91 — a documentação interna já está defasada na contagem

### BASE#33. BASE#33 — BASE#33 — 8 edge functions resgatadas e 8 slots mortos removidos, rastreáveis em main @94df929c

- **Fonte:** `docs/pendencias/_linha-de-base.md:55` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - Confirmar as '8 resgatadas + 8 removidas' exigiria o histórico de deploy de Edge Functions na Supabase (produção), fora do escopo permitido nesta tarefa
- **Evidência no HEAD:**
  - git cat-file -t 94df929c → 'commit'; git merge-base --is-ancestor 94df929c HEAD → confirmado ancestral de 37217c6 (commit #130, 'fix: detector i18n captura termos pt sem acento', 20/11/2026)
  - grep -rn 'resgat' docs/ → só aparece nesta própria linha de _linha-de-base.md e em docs/qa/03-ACHADOS.md; nenhum doc de execução (BANCO-01, FRONT-01 etc.) documenta especificamente '8 resgatadas + 8 removidas'

### BASE#4. BASE#4 — BASE#4 — 'Vitest: 20 arquivos / 64 testes, 0 falhas'

- **Fonte:** `docs/pendencias/_linha-de-base.md:9` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Número '64 testes, 0 falhas' certamente desatualizado (81 arquivos de teste agora) mas sem execução real da suíte não há valor atual para citar.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:9
  - Contagem estática agora: `find src -path '*__tests__*' -name '*.test.*'` = 81 arquivos de teste no HEAD (vs 20 citados na linha de base de 20/11)
  - git log --oneline 94df929c..HEAD -- 'src/**/**tests**/*' = 54 commits tocaram arquivos de teste desde a linha de base

### BASE#5. BASE#5 — BASE#5 — ESLint 0 errors / 1085 warnings idêntico ao CI

- **Fonte:** `docs/pendencias/_linha-de-base.md:10` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - HEAD avançou 222 commits desde a baseline (94df929c); vários podem ter alterado a contagem de warnings, sem forma de confirmar aqui.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:10 — "ESLint: 0 errors, 1085 warnings preexistentes — idêntico ao CI."
  - ls node_modules → "No such file or directory" neste checkout (rodado nesta sessão)
  - Tarefa proíbe `npm install` e scripts qa:* nesta sessão — não há como executar `npx eslint .` para reconferir a contagem

### BASE#7. BASE#7 — BASE#7 — evidência pré-fix (2743 erros no bundle, 9570 no-unused-expressions)

- **Fonte:** `docs/pendencias/_linha-de-base.md:11-12` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Métrica histórica (pré-fix, já corrigida conforme BASE#6/idx171) irreproduzível neste checkout sem .vercel e sem poder rodar eslint.
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:11 — cita a medição antes do fix (top file .vercel/output/static/assets/index-*.js, top rule no-unused-expressions)
  - ls .vercel → "No such file or directory" neste checkout: não há build Vercel local para reproduzir a métrica
  - Mesma limitação do item BASE#5: sem node_modules/sem permissão de `npm install`, não há como rodar ESLint para checar os números históricos

### CICD-01#10. CICD-01#10 — CICD-01#10 — medição real lines 6.59/branches 8.79/functions 5.42/statements 6.11

- **Fonte:** `docs/pendencias/CICD-01-cobertura-gate.md:14` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - sem reexecução da suíte de cobertura no HEAD 37217c6 para confirmar se os percentuais de 20/11 ainda valem 9 dias depois
- **Evidência no HEAD:**
  - Medição exige rodar `npm run test:coverage`; node_modules ausente neste checkout (`ls node_modules/.bin/vitest` falhou) e a tarefa veda `npm install` e execução de scripts no repo, então os percentuais não foram reconferidos no HEAD atual
  - Os valores citados são compatíveis com os thresholds pós-ajuste (vitest.config.ts:29-34, lines 6/branches 8/functions 5/statements 6 — cada um ≤1pp abaixo da medição alegada), como a própria pendência descreve

### CICD-01#12. CICD-01#12 — CICD-01#12 — validação local npm run test:coverage EXIT 0 (20 files/64 tests)

- **Fonte:** `docs/pendencias/CICD-01-cobertura-gate.md:16` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - sem reexecução da suíte no HEAD atual para confirmar contagem de arquivos/testes e exit code
- **Evidência no HEAD:**
  - Claim de execução local pontual em 20/11/2026; não reproduzível sem rodar a suíte, e a tarefa veda `npm install` — node_modules não está presente neste checkout (`ls node_modules/.bin/vitest` falhou)
  - package.json:14 confirma que o script `test:coverage` existe (`vitest run --coverage`), então o comando citado é real, mas o resultado (EXIT 0, 20 files/64 tests) é dado de execução pontual, não estático

### DOC-01#3. DOC-01#3 — DOC-01#3 — migrations sem controle (antigo) vs schema_migrations existe (real)

- **Fonte:** `docs/pendencias/DOC-01-estado-defasado.md:4` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - a linha exata citada (19) não é onde o trecho está (23) em ESTADO_ATUAL.md — correção menor de referência
  - existência da tabela depende de acesso a produção, fora do escopo desta sessão
- **Evidência no HEAD:**
  - docs/pendencias/DOC-01-estado-defasado.md:4
  - supabase/migrations/20261122220000_WMS9_restaura_trigger_handle_new_user.sql:5 — comentário cita 'supabase_migrations.schema_migrations' como tabela de controle real (contexto: trigger que nunca foi registrada nela)
  - ESTADO_ATUAL.md:19 (linha 🔴1) — 'supabase_migrations.schema_migrations existe' marcado como verificado via MCP read-only em sessão anterior

### DP#11. DP#11 — DP#11 — cada branch gera deployment e PR recebe 2 checks da Vercel (Vercel Agent Review, Vercel Preview Comments)

- **Fonte:** `docs/agentes/deploy.md:52-53` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - Depende de produção/GitHub (acesso vedado nesta rodada para fins de prova estática, embora observado incidentalmente ao abrir o PR desta própria auditoria)
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:52-53 — afirma os dois checks por nome, como observado em PRs anteriores

### DP#9. DP#9 — DP#9 — restaurar caminho CLI: token Vercel (team juca1) + gh secret set VERCEL_TOKEN

- **Fonte:** `docs/agentes/deploy.md:41-43` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - É uma instrução operacional para o dono (ação manual fora do repo: gerar token, rotacionar secret), não uma funcionalidade de código para marcar implementada/faltando; nenhuma ferramenta desta sessão pode confirmar se o secret foi ou será rotacionado — rotação de segredo é exclusiva do dono (AGENTS.md)
- **Evidência no HEAD:**
  - docs/agentes/deploy.md:41-43 — recomendação textual para o dono (gerar token em Vercel Account Settings → Tokens, escopo team juca1, e rodar `gh secret set VERCEL_TOKEN --repo adm01-debug/Estoki_V2`)

### EA-01#1. EA-01#1 — EA-01#1 — Risco 🔴1 resolvido: supabase_migrations.schema_migrations existe em produção (MCP read-only)

- **Fonte:** `ESTADO_ATUAL.md:23` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Existência real da tabela em produção depende de consulta live ao Postgres via MCP, fora do escopo autorizado nesta sessão; só há o registro textual do doc como prova.
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:23 — linha da tabela com veredito ✅ RESOLVIDO, prova '_linha-de-base.md (verificado via MCP read-only)'
  - docs/pendencias/_linha-de-base.md:19 — '**supabase_migrations.schema_migrations existe** — controle de migrations OK (audit dizia 42P01).' e linha 41 repete o veredito RESOLVIDO
  - não há migration em supabase/migrations/ que crie essa tabela de sistema (ela é interna do Supabase/CLI), então não há evidência estática no código que a comprove — só o registro textual do doc

### EA-02#1. EA-02#1 — EA-02#1 — Risco 🔴2 resolvido: 20 deploys mortos de edge function removidos (100→80 em produção)

- **Fonte:** `ESTADO_ATUAL.md:24` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Contagem de 80 functions deployadas ativas em produção não confirmável sem Supabase Management API/MCP, fora do escopo autorizado; o repo não reflete estaticamente quais slots estão deployados.
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:24 — linha da tabela, veredito ✅ RESOLVIDO, prova 'BANCO-01-*.md'
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:6 — 'deleted 20 deploys via Supabase Management API — 100 → 80 functions ativas... Source permanece no repo (supabase/functions/<slug>/)...'
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md:10 — critério de aceite cita evidência por função (grep src/ + cross-fn) e '80 ativas restantes correspondem byte-a-byte ao snapshot original menos as 20'

### EA-03#1. EA-03#1 — EA-03#1 — 2 crons ativos em produção (db-health-check jobid4 @hourly, reorder-check-daily jobid7 @06:30), veredito PARCIAL

- **Fonte:** `ESTADO_ATUAL.md:25` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - jobid e contagem/falha real agora (hoje) exigem leitura de cron.job/pg_cron em produção, vedada nesta tarefa.
  - A medição de 5/6 jobs citada no comentário de 20261126194000 é de uma execução de workflow anterior (diag-producao.yml), não uma verificação ao vivo feita nesta auditoria — serve como forte indício, não como confirmação definitiva de hoje.
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:25 — afirma '2 crons ativos em produção'
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:9-15 — cron.schedule('db-health-check', '@hourly', ...)
  - supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql:25-70 e 20261126120000_SEC_cron-header-x-cron-secret.sql:25-56 — reescrevem 3 jobs: reorder-check-daily, stock-alert-daily, alert-expiration-daily

### EA-NUM#2. EA-NUM#2 — EA-NUM#2 — Edge Functions deployadas em produção: 80 (100→80 após BANCO-01)

- **Fonte:** `ESTADO_ATUAL.md:36` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - Nenhuma lacuna adicional relevante encontrada no código estático; a contagem de 80 permanece nem confirmada nem refutada por esta auditoria.
- **Evidência no HEAD:**
  - não há no repo nenhum manifesto do que está deployado no Supabase Cloud (ookjbflsnoefnsixrspc); deploy de edge function é manual (AGENTS.md) e não aparece em código estático

### EA-NUM#9. EA-NUM#9 — EA-NUM#9 — Thresholds aplicados em produção: min_stock 12% piso 5; reorder_point=min_stock+10 em 21 produtos

- **Fonte:** `ESTADO_ATUAL.md:41-42` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - valor real das colunas em produção não é verificável por leitura do repo; exigiria consultar a tabela products em produção, fora do escopo autorizado desta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:7-16 — as colunas nascem com DEFAULT 0/1 (min_stock DEFAULT 0, reorder_point DEFAULT 0); nenhuma migration contém UPDATE aplicando 12%/piso 5 ou min_stock+10
  - docs/pendencias/EST01-stock-alert-backbone.md:28 relata a aplicação ('Aplicado nos 21 produtos') como ação feita diretamente em produção, fora de migration versionada

### EA-PEND#3. EA-PEND#3 — EA-PEND#3 — pendência aberta SEC-01 (rotacionar token management)

- **Fonte:** `ESTADO_ATUAL.md:47` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - só confirmável no painel do Supabase (rotação do management token), ação exclusiva do dono — fora do alcance de leitura do repo
- **Evidência no HEAD:**
  - docs/pendencias/_ordem.md:31 — segue listado em 'Itens AGUARDANDO HUMANO': 'SEC-01 — Rotacionar o Management token sbp_... — foi exposto em chat/.env local. Tem poder de deploy/delete de functions.'
  - git log --all \| grep -i 'rotac\|sbp_\|management token' — nenhum commit relacionado a rotação de token no histórico do repo

### EA-PEND#4. EA-PEND#4 — EA-PEND#4 — pendência aberta SEC-02 (publishable key no Vercel)

- **Fonte:** `ESTADO_ATUAL.md:47-48` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - qual key o Vercel injeta é configuração da plataforma Vercel, fora do repo — não verificável estaticamente
- **Evidência no HEAD:**
  - docs/pendencias/_ordem.md:32 — segue em 'Itens AGUARDANDO HUMANO': 'SEC-02 — Conferir publishable key ativa no Vercel — a sb_publishable_... retornou 401 em momento anterior; confirmar qual o Vercel injeta para o Simulador de Stress.'

### EST01#12. EST01#12 — EST01#12 — backfill current_stock=stock_quantity nos 21 produtos (0 baixos, 0 zerados)

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:16` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - não há nenhum artefato versionado (migration ou script) do backfill; confirmar current_stock real dos 21 produtos exige consultar produção
- **Evidência no HEAD:**
  - grep -rn "UPDATE public.products" supabase/migrations/ → vazio: nenhuma migration versiona esse backfill.
  - docs/qa/03-ACHADOS.md:1765 (F.../achado sobre reorder-check) — 'Nenhuma migration faz INSERT em public.products' (grep confirmado também aqui); o backfill, se ocorreu, foi um UPDATE ad hoc fora de migration.

### EST01#13. EST01#13 — EST01#13 — migration validada em transação ROLLBACK completa

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:20` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - afirmação sobre teste pontual em ambiente real; sem log, script ou migration de teste que a capture no HEAD estático
- **Evidência no HEAD:**
  - Procurei por qualquer registro do teste em ROLLBACK (script, log, CI) em scripts/, docs/agentes/ e supabase/: não há arquivo que capture essa execução — é um procedimento manual de quem rodou a migration, sem rastro no repositório além do próprio texto da pendência.

### EST01#14. EST01#14 — EST01#14 — aplicada em produção: tabelas existem; '5 colunas confirmadas' (vs 10 declaradas) e RPCs respondem 10/5

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:21` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - o item nasce com contradição interna (5 vs 10) que nenhum commit posterior resolve explicitamente
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16 — a migration declara 10 colunas (confirmado no idx103), então a divergência '5 colunas confirmadas' que o próprio item cita fica sem explicação ou correção registrada em nenhum doc ou migration posterior.
  - grep -rn "5 colunas\\|10 colunas" docs/ → só aparece nesse mesmo trecho de docs/pendencias/EST01-stock-alert-backbone.md:21, sem nenhum follow-up que reconcilie o número.

### EST01#15. EST01#15 — EST01#15 — select get_reorder_point() → 10; get_min_stock_threshold() → 5

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:22` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - o código confirma os defaults 10 e 5, mas o resultado real de uma chamada select só existe em produção no momento em que foi rodada; não há como reexecutar ou confirmar essa chamada estaticamente
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:65-67 (get_reorder_point: 'IF p_product_id IS NULL THEN RETURN 10') e :83-84 (get_min_stock_threshold: 'IF p_product_id IS NULL THEN RETURN 5') — o código bate exatamente com os valores que o item afirma terem sido retornados.

### EST01#17. EST01#17 — EST01#17 — thresholds 12%/35% aplicados nos 21 produtos

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:27` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Backfill de min_stock/reorder_point para os 21 produtos depende de dado de produção, não versionado em migration/script do repo.
- **Evidência no HEAD:**
  - Nenhuma migration ou script no repo executa UPDATE de min_stock/reorder_point com a fórmula 12%/piso 5 — procurei por 'min_stock =', '0.12', '12%', 'piso 5' em supabase/migrations/_.sql e scripts/_.cjs: nada encontrado
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql só cria as colunas com DEFAULT 0 — o backfill de valores de negócio não está versionado

### EST01#18. EST01#18 — EST01#18 — reorder-check gera sugestão pending para TEST-SKU-001

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:28` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Persistência real da sugestão para TEST-SKU-001 em produção exige consulta ao banco, fora do escopo de auditoria estática.
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:19-63 — lógica confirmada: filtra products com current_stock<=reorder_point, calcula suggested_quantity e faz upsert em reorder_suggestions com status:'pending'
  - Linha de código não lê nenhum dado específico de TEST-SKU-001 — isso é conteúdo de uma linha de produção (tabela reorder_suggestions), não verificável a partir dos arquivos do repo

### EST01#2. EST01#2 — EST01#2 — products tinha só 6 colunas em 21/11/2026

- **Fonte:** `docs/pendencias/EST01-stock-alert-backbone.md:4` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - confirmar via banco/histórico de produção se products tinha de fato só 6 colunas em 21/11/2026 — depende de acesso que este checkout não tem
- **Evidência no HEAD:**
  - Afirmação é retrato de produção numa data passada; sem acesso ao histórico de produção daquele instante não é verificável por leitura estática do repo
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16 adiciona as 10 colunas via ADD COLUMN IF NOT EXISTS, compatível com a premissa de que não existiam antes

### FNREADME#11. FNREADME#11 — FNREADME#11 — Sweep: 38 → 401 (guarda exigirSessao)

- **Fonte:** `supabase/functions/README.md:45` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Contagem viva (HTTP 401 em produção) não é verificável sem acessar produção nesta sessão.
  - README (linha 45) desatualizado frente a decisao-edges.json (42 'mantem' vs 38 citado).
- **Evidência no HEAD:**
  - supabase/functions/README.md:45 — claim original
  - supabase/functions/_shared/auth.ts:42-49 — exigirSessao: 401 'sessao obrigatoria' quando não é cron/service_role nem sessão válida
  - grep -rl exigirSessao supabase/functions --include=index.ts → 52 arquivos usam a guarda (mecanismo amplamente implementado)

### FNREADME#12. FNREADME#12 — FNREADME#12 — Sweep: 9 → 400 (auth-_/webauthn-_ pré-login recusam {})

- **Fonte:** `supabase/functions/README.md:46` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Contagem exata de produção (9 respostas 400) não verificável estaticamente.
  - auth-verify-email (supabase/functions/auth-verify-email/index.ts, via _shared/envelope.ts:71-77 semValidacao) retorna 422 em payload inválido, não 400 — a evidência original citou essa função incorretamente como exemplo de 400.
- **Evidência no HEAD:**
  - supabase/functions/README.md:46 — claim original
  - supabase/functions/webauthn-auth-options/index.ts:34,42,56,70 — múltiplos status:400 em validação de payload
  - supabase/functions/webauthn-register-verify/index.ts:42,50,66,75,95,113 — idem

### FNREADME#14. FNREADME#14 — FNREADME#14 — Sweep: 8 → 200 (health + 7 stubs sem corpo)

- **Fonte:** `supabase/functions/README.md:48` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - Código HTTP atual (200 vs 404) é medição de produção; não reexecutável nesta sessão.
  - Contradição entre README (25/11, ainda diz 200) e decisao-edges.json/03-ACHADOS (26/11, já diz 404) permanece não resolvida no README.
- **Evidência no HEAD:**
  - supabase/functions/README.md:48 — claim original
  - supabase/functions/integration-accounting/index.ts, integration-ecommerce/index.ts, integration-erp/index.ts, integration-marketplace/index.ts (todas ~20 linhas) — criam client não usado e devolvem {ok:true,fn:...}; nenhuma leitura/escrita real
  - supabase/functions/auth-session-list/index.ts e auth-session-revoke/index.ts — validam payload e ecoam {success:true,...v.data} sem chamar o client criado; auth-logout/index.ts chama supabase.auth.signOut() de verdade (não é stub puro)

### FNREADME#2. FNREADME#2 — FNREADME#2 — medição 24/11/2026: 247/94/153/0 edge functions

- **Fonte:** `supabase/functions/README.md:9-10` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - 94 publicadas / 153 não deployadas são medição de produção de 24/11/2026, não reproduzível nesta sessão sem acesso ao projeto Supabase oficial
- **Evidência no HEAD:**
  - ls supabase/functions/*/index.ts \| wc -l = 247 (confere a parte estática)
  - docs/qa/01-INVENTARIO.md:106-108 — auditoria independente (22-23/11, probe HTTP real) registrou os mesmos 94 publicadas / 153 não deployadas sobre os mesmos 247 arquivos, corroborando a ordem de grandeza

### FRONT-01#20. FRONT-01#20 — FRONT-01#20: validação pós-exclusão (tsc/eslint/vitest/build)

- **Fonte:** `docs/pendencias/FRONT-01-paginas-orfas.md:12` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - 0 erros de tsc, 0 errors de eslint, contagem de testes vitest e o build não podem ser confirmados sem executar os comandos.
- **Evidência no HEAD:**
  - node_modules ausente neste checkout (ls node_modules falhou) — rodar tsc/eslint/vitest/vite build exigiria npm install, expressamente proibido para esta tarefa de auditoria
  - Busquei evidência estática alternativa (CI logs, artifacts) mas nenhuma foi fornecida/acessível nesta sessão; a afirmação depende de execução real de comando, não de leitura de código

### INV#003. INV#003 — INV#003 — npm install falha no postinstall do cypress@16.3.0

- **Fonte:** `docs/qa/01-INVENTARIO.md:35` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Exit code real não reexecutado nesta sessão (proibido pelo escopo da tarefa)
- **Evidência no HEAD:**
  - package.json:203 ainda declara "cypress": "^16.3.0" em devDependencies
  - .npmrc:1 só tem "legacy-peer-deps=true"; não há CYPRESS_INSTALL_BINARY=0 nem override de postinstall em package.json (sem script 'postinstall')
  - Esta tarefa proíbe `npm install`/scripts que gravem no repo — não executei o comando nesta sessão

### INV#005. INV#005 — INV#005 — Lovable usa projeto Supabase mtnsslmweggrmmdcklya, não o oficial

- **Fonte:** `docs/qa/01-INVENTARIO.md:49` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Medição HTTP real do bundle Lovable não verificável do checkout
- **Evidência no HEAD:**
  - supabase/config.toml:1 confirma que o projeto oficial do repo é ookjbflsnoefnsixrspc
  - Nenhuma referência a 'mtnsslmweggrmmdcklya' existe no código do app (src/, supabase/) — só aparece em docs/qa/01-INVENTARIO.md:49 e docs/qa/03-ACHADOS.md:608,613,618, que são os próprios registros da auditoria citada
  - Confirmar qual projeto o bundle do estoki.lovable.app usa exige requisição HTTP contra produção, fora do escopo e das restrições desta tarefa (só leitura do checkout)

### INV#006. INV#006 — INV#006 — estoki-main.vercel.app é 2º projeto Vercel servindo o mesmo bundle

- **Fonte:** `docs/qa/01-INVENTARIO.md:51` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Comparação de bundle entre os dois domínios Vercel não reexecutável do checkout
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts:12 lista "https://estoki-main.vercel.app" no allowlist de CORS — o domínio é tratado como origem legítima pelo próprio código
  - inventario/ia/ferramentas.json:1127-1128 também registra o host estoki-main.vercel.app
  - .github/workflows/cd.yml só referencia 'https://estoki-v2.vercel.app' (linhas 51 e 90) — não há job nem VERCEL_PROJECT_ID separado para estoki-main neste workflow, consistente com a hipótese de que é um projeto Vercel paralelo, fora do CI deste repo

### INV#007. INV#007 — INV#007 — três endereços de produção no ar (achado estrutural nº1)

- **Fonte:** `docs/qa/01-INVENTARIO.md:54-56` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Nenhuma consolidação de endereço de produção ocorreu no HEAD; decisão pendente do dono, não verificável estaticamente
- **Evidência no HEAD:**
  - Mesma evidência de INV#005/INV#006: cd.yml só gerencia estoki-v2.vercel.app; cors.ts:12 já aceita estoki-main.vercel.app; nenhuma referência a Lovable existe em .github/workflows/*.yml (grep vazio) — o que diverge do próprio AGENTS.md ('O CI aponta para Lovable')
  - AGENTS.md (seção Serviços/Deploy) já registra essa ambiguidade como NÃO VERIFICADO e explicitamente deixa a escolha da produção viva para o dono

### INV#008. INV#008 — INV#008 — só 94 de 247 edge functions deployadas em produção

- **Fonte:** `docs/qa/01-INVENTARIO.md:107-108` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Fração deployada em produção não verificável do checkout
- **Evidência no HEAD:**
  - Contagem estática confirma o total: `find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts` (excluindo _shared/tests) = 247, igual ao total citado pelo doc
  - A fração realmente deployada (94 vs 153 com 404) só pode ser medida fazendo OPTIONS contra /functions/v1/<nome> em produção — fora do permitido nesta tarefa (não acessar produção)

### INV#010. INV#010 — INV#010 — função metrics (painel /admin/saude-backend) responde 404

- **Fonte:** `docs/qa/01-INVENTARIO.md:113` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Status HTTP real de /functions/v1/metrics em produção não verificado
- **Evidência no HEAD:**
  - supabase/functions/metrics/index.ts existe e tem implementação real (Prometheus registry, auth via METRICS_TOKEN ou JWT admin) — não é stub
  - O status de deploy (404 em produção) exige probe HTTP contra produção, fora do permitido nesta tarefa
  - Achado adicional: src/pages/admin/BackendHealthPage.tsx:127 — o painel /admin/saude-backend hoje chama `supabase.functions.invoke<HealthReport>("backend-health", ...)`, não 'metrics'; a referência da AGENTS.md ao endpoint /functions/v1/metrics usado pelo painel já não corresponde ao chamador real no código

### INV#033. INV#033 — INV#033 — Projeto Lovable mtnsslmweggrmmdcklya: só profiles/user_roles existem, 83 tabelas dão PGRST205

- **Fonte:** `docs/qa/01-INVENTARIO.md:164` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Tarefa proíbe acessar banco de produção; nenhum MCP de Supabase disponível nesta sessão aponta para mtnsslmweggrmmdcklya (só GEST_O_DE_CLIENTES, GEST_O_DE_PRODUTOS e ZAPP_WEB_V2 — AGENTS.md proíbe escrever neles e nenhum é o projeto citado)
  - Não há como confirmar, a partir só do checkout, se as 83 tabelas continuam retornando PGRST205 hoje
- **Evidência no HEAD:**
  - docs/qa/01-INVENTARIO.md:164 — tabela com o achado original, marcado 'EXECUTADO' (probe REST feito pela auditoria anterior)
  - Claim é sobre o estado ao vivo de um projeto Supabase/Lovable (id mtnsslmweggrmmdcklya) diferente do projeto oficial (ookjbflsnoefnsixrspc, AGENTS.md); exige chamar o endpoint PostgREST desse projeto em produção

### INV#034. INV#034 — INV#034 — MCP supabase-estoki responde 'Management API 401: Invalid access token'

- **Fonte:** `docs/qa/01-INVENTARIO.md:185-192` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Tarefa proíbe acessar banco de produção, e o MCP do projeto oficial (ookjbflsnoefnsixrspc) nem está entre as ferramentas desta sessão para repetir a chamada e confirmar o 401
  - Não é possível, pelo código do repo, provar ou negar que o token do Management API continua inválido hoje
- **Evidência no HEAD:**
  - docs/qa/01-INVENTARIO.md:185-192 e 196 — erro 401 transcrito e consequência (pg_policies, pg_indexes, constraints e planos não consultáveis)
  - Na lista de ferramentas MCP desta sessão não existe nenhuma chamada 'supabase-estoki' (as disponíveis são SUPABASE_-_GEST_O_DE_CLIENTES, SUPABASE_-_GEST_O_DE_PRODUTOS..., SUPABASE_-_ZAPP_WEB_V2__MCP) — consistente com o projeto oficial não estar conectado, mas não é o mesmo teste do 401

### INV#041. INV#041 — INV#041 — Hipótese: REVOKE de has_role pode quebrar RLS para usuário autenticado

- **Fonte:** `docs/qa/01-INVENTARIO.md:306,340` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Estaticamente confirmo que o REVOKE de EXECUTE de `authenticated` sobre has_role/has_role_v2 permanece em vigor nas migrations do HEAD, sem contra-GRANT — mas isso não prova o efeito em runtime
  - Confirmar exige rodar uma query autenticada (JWT real) contra uma tabela cuja policy chama has_role() e ver se falha por falta de privilégio — depende de acesso a produção (ou staging), que esta tarefa proíbe
- **Evidência no HEAD:**
  - supabase/migrations/20260619201509_d5557536-26d7-4286-828b-8e84c1ec773d.sql:1-2 — `REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM authenticated, anon, PUBLIC;` e idem para has_role_v2
  - grep 'GRANT EXECUTE ON FUNCTION public.has_role' em todo supabase/migrations/*.sql só retorna GRANTs para `service_role` (20260619150921:54,56 e 20260619201509:6,7) — nenhuma migration posterior re-concede EXECUTE a `authenticated`
  - docs/qa/01-INVENTARIO.md:306,340 — a própria auditoria anterior já registra isso como hipótese não confirmada por falta de JWT de usuário real/MCP com 401

### INV#082. INV#082 — INV#082 — backupService.ts usa bucket 'backups' não verificável e sem consumidor

- **Fonte:** `docs/qa/01-INVENTARIO.md:395` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - ausência de consumidor no frontend está confirmada estaticamente
  - existência real do bucket 'backups' em produção depende de storage/produção, fora do que esta sessão pode verificar
- **Evidência no HEAD:**
  - src/services/backupService.ts:5,14,21 — listBackups/createBackup/downloadBackup usam `supabase.storage.from('backups')`
  - grep -rln 'backups' supabase/migrations/ → nenhum resultado (nenhuma migration cria o bucket 'backups')
  - grep -rn 'backupService' src → só o próprio arquivo e src/services/index.ts (barrel); 0 consumidores reais

### INV#112. INV#112 — INV#112 — inventory-transfer: achado de autorização mantido como hipótese

- **Fonte:** `docs/qa/01-INVENTARIO.md:429,444` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - GRANT efetivo de EXECUTE('authenticated') em transferir_estoque depende da ordem real de aplicação das migrations em produção (manual, sem ledger) — não verificável nesta sessão
  - Mesmo com EXECUTE concedido, a função só autentica (auth.uid() not null) e não autoriza por papel — qualquer usuário logado pode transferir estoque entre quaisquer posições
- **Evidência no HEAD:**
  - supabase/functions/inventory-transfer/index.ts:13-19 usa SUPABASE_ANON_KEY repassando o header Authorization do chamador (não service_role) e chama a RPC transferir_estoque (linha 33)
  - Definição mais recente encontrada em supabase/migrations/20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:42-103 — SECURITY DEFINER, SET search_path TO 'public' (linha 52), e guarda de autenticação como primeira instrução do corpo: `v_auth_user uuid := auth.uid(); IF v_auth_user IS NULL THEN RAISE EXCEPTION...` (linhas 56-60) — não há checagem de papel/role, só de usuário autenticado
  - supabase/migrations/20260715150859_a42205e5-9fb6-427d-be59-c270912f0366.sql revoga EXECUTE de 'authenticated' nessa função citando 'only called from edge function (service_role)' — afirmação que o próprio código do index.ts contradiz (usa anon+Authorization, não service_role)

### INV#136. INV#136 — INV#136 — 65 funções deployadas sem chamador no repo

- **Fonte:** `docs/qa/01-INVENTARIO.md:512` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - A função 'reports' tem chamador real via 13 edge-to-edge fetch (report-custom/index.ts:32 e equivalentes), não contado nos 31 'com chamador' do doc original — recontagem do split 65/151 é necessária
  - Status de deploy em produção dos 65 nomes continua não verificável sem Management API/produção
- **Evidência no HEAD:**
  - Lista completa de chamadores reais no front confirmada por grep: src/components/scanner/ScannerOCR.tsx:46, src/hooks/useDivergencias.ts:173, src/hooks/useDesafiosDiarios.ts:191, src/hooks/useWebAuthn.ts:93/144/185/236, src/lib/ai-invoke.ts:31, src/pages/admin/BackendHealthPage.tsx:127, src/pages/admin/IntegrationsPage.tsx:117 (6 nomes dinâmicos), src/pages/IntegracaoTransportadoras.tsx:92, src/pag
  - Amostra de 9 dos 65 nomes (auth-login, auth-logout, auth-session-list, auth-session-revoke, alert-monitor, audit-log, carrier-quote, export-pdf, safety-stock) checada por grep em todo o repo: nenhuma ocorrência é invocação real, só comentários/README/docs (ex.: grep só acha supabase/functions/README.md, docs/qa/*, _shared/rate-limit.ts:13 como exemplo de doc)
  - 247 funções reais no repo (confirmado: find supabase/functions -maxdepth 1 -type d exclui _shared/tests = 247); 247-31(com chamador)=216=65+151, bate com a soma do doc

### INV#137. INV#137 — INV#137 — 151 funções não deployadas e sem chamador

- **Fonte:** `docs/qa/01-INVENTARIO.md:513` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - A função 'reports' tem chamador edge-to-edge (13 funções report-*) não contado no levantamento original — o split 65/151 precisa ser recalculado
  - Corpo das 151 funções não foi lido individualmente, só a existência das pastas
- **Evidência no HEAD:**
  - Mesma verificação de INV#136: 247 funções totais, 31 com chamador confirmado por código, 216 sem chamador — consistente com 65+151=216 do doc
  - supabase/functions/<nome>/index.ts existe para os grupos citados (picking-, receiving-, packing-, wave-, inventory-, shipping-, report-, nfe-, ai-, scheduler-, notification-, send-, queue-, webhook, e avulsas) — confirmado por `ls supabase/functions`

### INV#138. INV#138 — INV#138 — queue-process chamada por cron-daily, ambos sem deploy confirmado

- **Fonte:** `docs/qa/01-INVENTARIO.md:515` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - status de deploy em produção de queue-process e cron-daily não pode ser verificado estaticamente (exigiria Management API/probe HTTP em produção, vedado pela tarefa)
- **Evidência no HEAD:**
  - supabase/functions/cron-daily/index.ts:40 — `await supabase.functions.invoke("queue-process", { body: { batch_size: 50 } });` — relação de chamada CONFIRMADA no código
  - supabase/functions/queue-process/index.ts e supabase/functions/cron-daily/index.ts existem no repo (ambos com index.ts)

### INV#139. INV#139 — INV#139 — stock-movement chamada por batch-import, ambos sem deploy confirmado

- **Fonte:** `docs/qa/01-INVENTARIO.md:515` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - status de deploy em produção de stock-movement e batch-import não pode ser verificado estaticamente (vedado pela tarefa)
- **Evidência no HEAD:**
  - supabase/functions/batch-import/index.ts:369 — `const response = await fetch(\`${Deno.env.get("SUPABASE_URL")}/functions/v1/stock-movement\`, {` — relação de chamada CONFIRMADA no código
  - supabase/functions/stock-movement/index.ts e supabase/functions/batch-import/index.ts existem no repo; stock-movement foi reescrita no commit HEAD (37217c6, #368) mas continua sendo chamada por batch-import

### INV#142. INV#142 — INV#142 — migrate-helper: única pasta de função apagada no histórico; responde 404

- **Fonte:** `docs/qa/01-INVENTARIO.md:503,518` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - A afirmação 'única pasta apagada no histórico' continua falsa no HEAD atual (37217c6): são 2 deleções, não 1 — já registrada corretamente na análise original.
  - 404 em produção exigiria probe HTTP contra produção, vedado pela tarefa.
- **Evidência no HEAD:**
  - git log --diff-filter=D --name-only -- 'supabase/functions/*/index.ts' mostra DUAS pastas de função apagadas na história, não uma: supabase/functions/migrate-helper/index.ts (commit e8f9298, PR #182, 'remove edge function migrate-helper (expunha service_role)') e supabase/functions/check-expiration/index.ts (commit 1637f78, PR #362, 'remove check-expiration, fonte morta que consultava lots')
  - commit e8f9298 confirma que migrate-helper 'Nao estava deployada em producao (lista de 94 funcoes ativas nao a contem)' — consistente com o 404 do item, mas é afirmação do commit, não medição minha

### INV#154. INV#154 — INV#154 — hipótese de índices ausentes (sem pg_indexes)

- **Fonte:** `docs/qa/01-INVENTARIO.md:529` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Depende de consulta a pg_indexes/pg_stat_statements em produção (ookjbflsnoefnsixrspc), fora do escopo permitido nesta tarefa.
- **Evidência no HEAD:**
  - docs/qa/01-INVENTARIO.md:531-532: o próprio doc marca este achado como 'hipótese' porque 'o MCP do banco está com token inválido' e pg_indexes/EXPLAIN não foram consultados
  - Nenhum MCP de Supabase disponível nesta sessão tem permissão de leitura de produção liberada para este agente (restrição do AGENTS.md: NÃO acessar banco de produção) — não há como confirmar índices efetivos via pg_indexes nesta tarefa

### INV#224. INV#224 — INV#224 — Sentry depende de VITE_SENTRY_DSN em produção

- **Fonte:** `docs/qa/01-INVENTARIO.md:661` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Não há como confirmar deste checkout se VITE_SENTRY_DSN está de fato setada em produção; depende de inspeção do painel do provedor de deploy
- **Evidência no HEAD:**
  - src/lib/sentry.ts:31-37 initSentry só chama Sentry.init quando import.meta.env.PROD é true e dsn (VITE_SENTRY_DSN) não é vazio; caso contrário retorna sem inicializar
  - AGENTS.md confirma: 'Sentry só com PROD + VITE_SENTRY_DSN' — valor da env var no painel Vercel não é lido deste checkout

### INV#250. INV#250 — INV#250 — Trigger on_auth_user_created em produção (migration 20261122220000)

- **Fonte:** `docs/qa/01-INVENTARIO.md:792` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Sem acesso a produção/ledger, não há confirmação de que esta migration foi de fato aplicada no banco real
- **Evidência no HEAD:**
  - supabase/migrations/20261122220000_WMS9_restaura_trigger_handle_new_user.sql:1-13 existe no repo e recria `on_auth_user_created` em `auth.users` + faz backfill de `user_roles` para quem não tinha role
  - Comentário do arquivo (linhas 3-9) afirma que em produção só existia `trg_attach_user_default_tenant` e que o trigger de role nunca rodava — causa do cenário A25 (role null)

### INV#254. INV#254 — INV#254 — login Google via cloud-auth-js com redirect_uri=window.location.origin (hipotese de dominio)

- **Fonte:** `docs/qa/01-INVENTARIO.md:796` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Não há como confirmar estaticamente se window.location.origin em produção casa com o domínio registrado no broker Lovable
- **Evidência no HEAD:**
  - src/integrations/lovable/index.ts:5,12-20 cria createLovableAuth() e repassa redirect_uri recebido para lovableAuth.signInWithOAuth
  - src/pages/Auth.tsx:62-63 e src/pages/auth/Login.tsx:55-56 chamam lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin })
  - AGENTS.md: qual dominio e a producao viva (Lovable vs Vercel) e explicitamente NAO VERIFICADO, decisao do dono

### INV#264. INV#264 — INV#264 — public.audit_logs criada por migrations mas ausente de types.ts

- **Fonte:** `docs/qa/01-INVENTARIO.md:820` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - existência real da tabela em produção (ookjbflsnoefnsixrspc) continua não verificada — acesso a produção fora do escopo desta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20240115000002_audit_logs.sql:2, 20240116_audit_logs.sql:4 e 20260512174934_e668fb50-a788-4a81-8f37-6c071e42fb6e.sql:2 — 3 migrations com CREATE TABLE audit_logs (confirma a contagem do achado).
  - grep 'audit_logs' em src/integrations/supabase/types.ts: nenhum resultado — tabela ainda não aparece nos types gerados.
  - grep 'audit_logs' em src/: nenhum resultado — nenhum código de app lê/escreve a tabela.

### INV#265. INV#265 — INV#265 — Aplicação de 20261122134000_WMS9_fase2_tenant_isolation.sql não verificada (C42)

- **Fonte:** `docs/qa/01-INVENTARIO.md:821` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - types.ts atualizado é indício forte mas não prova aplicação em produção — pg_policies real não consultado (proibido nesta tarefa); pode ter sido gerado de ambiente diferente
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:50-92: migration existe no HEAD, adiciona tenant_id + policy RESTRICTIVE tenant_isolation em ajustes_estoque (entre outras 70 tabelas).
  - git log --oneline -- (busca por tenant): existem migrations/PRs posteriores que assumem a fase2 já aplicada — 65cb2ca (#172, corrige usuários órfãos do trigger de vínculo), 642a226 (#174, Fase 3 RBAC por tenant), f5905df/749cfb6 (#175/#176, fixes de RBAC multi-tenant), f97a67e (#323, tenant_id NOT NULL), 04c6a0f (#326, prova de redundância da tenant_isolation).
  - src/integrations/supabase/types.ts:238 e bloco ajustes_estoque: agora lista tenant_id (string) em Row/Insert/Update — types.ts foi regerado (último commit 82528aa, 26/11) depois da migration (22/11), diferente do estado 'desatualizado' que o achado original registrou.

### INV#267. INV#267 — INV#267 — Policy aberta 'Authenticated users can manage manifests' podendo coexistir com versão admin/supervisor

- **Fonte:** `docs/qa/01-INVENTARIO.md:828` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - migrations são aplicadas manualmente e sem ledger neste repo — não há prova de que 20260317222315 foi de fato aplicada em produção depois de 20251216162229, na mesma ordem dos arquivos; exigiria pg_policies no banco real
- **Evidência no HEAD:**
  - supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:120: cria a policy aberta original 'Authenticated users can manage manifests' USING true.
  - supabase/migrations/20260317222315_eba763e3-4ed6-47d3-a81e-978955f1bbee.sql:252-254: DROP POLICY IF EXISTS "Authenticated users can manage manifests" ON public.romaneios seguido de CREATE POLICY "Admins and supervisors can manage manifests" — a migration substitui explicitamente a policy aberta, não a soma a ela.

### INV#271. INV#271 — INV#271 — Produção viva (Lovable × Vercel) não verificada

- **Fonte:** `docs/qa/01-INVENTARIO.md:832` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - decidir qual é a produção viva exige acesso a DNS/painéis externos (Lovable e Vercel), fora do alcance de auditoria estática do repositório
- **Evidência no HEAD:**
  - vercel.json (raiz do repo): config de build Vite/Vercel ainda presente (framework vite, outputDirectory dist).
  - package.json:78,209: @lovable.dev/cloud-auth-js e lovable-tagger ainda são dependências do projeto.
  - .github/workflows/cd.yml, diag-producao.yml, edges-env.yml, contexto.yml, e2e-real.yml: ainda referenciam lovable/vercel.

### INV#279. INV#279 — INV#279 — alert-stock-low e reorder-suggestions respondendo 404 (não deployadas)

- **Fonte:** `docs/qa/01-INVENTARIO.md:849` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Se as funções estão de fato deployadas (respondendo 404 ou não) é estado da plataforma, não verificável sem acesso a produção.
- **Evidência no HEAD:**
  - supabase/functions/alert-stock-low/ e supabase/functions/reorder-suggestions/ existem no repositório com index.ts (confirmado via find)
  - docs/qa/01-INVENTARIO.md / base_fatos_head.md listam ambas entre as 206 edge functions 'sem chamador' no repo — nenhum ponto do src/, migrations ou outra edge as invoca

### INV#280. INV#280 — INV#280 — Aplicação das migrations EST01 (stock-alert/reorder-check cron) não verificada

- **Fonte:** `docs/qa/01-INVENTARIO.md:850` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Aplicação efetiva em produção (cron.job) é fato de banco, não verificável nesta sessão (apply manual, sem ledger).
- **Evidência no HEAD:**
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql, 20261121110000_EST01_reorder-check-cron.sql e 20261121120000_EST01_stock-alert-cron.sql existem no repo e contêm `cron.schedule('reorder-check-daily', '30 6 * * *', ...)` e `cron.schedule('stock-alert-daily', '45 6 * * *', ...)`
  - supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql reagenda os mesmos dois jobs (mais alert-expiration-daily) com Authorization via vault.decrypted_secrets, substituindo a versão sem credencial — mostra que o código evoluiu a partir da suposição de que os jobs já existiam

### INV#282. INV#282 — INV#282 — Fuso horário do cron.schedule não verificado (UTC vs. Brasília)

- **Fonte:** `docs/qa/01-INVENTARIO.md:852` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Fuso efetivo do cron.schedule depende de GUC de produção (timezone/cron.timezone), não verificável nesta sessão.
- **Evidência no HEAD:**
  - supabase/migrations/20261121120000_EST01_stock-alert-cron.sql:2,14 e 20261121110000_EST01_reorder-check-cron.sql:2,14 — comentários dizem '06:45'/'06:30' mas o `cron.schedule` usa só a expressão cron '45 6 * * *'/'30 6 * * *', sem parâmetro de timezone
  - grep -rniE 'timezone' em supabase/migrations/*.sql não encontra nenhum `ALTER DATABASE ... SET timezone` nem `SET cron.timezone` — nada no repo define o fuso do banco ou do pg_cron

### INV#285. INV#285 — INV#285 — Hipótese: REVOKE de EXECUTE em log_audit_event quebra a auditoria

- **Fonte:** `docs/qa/01-INVENTARIO.md:858` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Sem ledger de migrations e apply manual (AGENTS.md), só has_function_privilege('authenticated','log_audit_event(...)','EXECUTE') em produção confirma qual estado vale hoje
- **Evidência no HEAD:**
  - supabase/migrations/20260712232041_...sql:8,16 — REVOKE EXECUTE em log_audit_event de `PUBLIC, anon, authenticated`; GRANT só a service_role
  - src/services/auditService.ts:81-84 — `auditService.log` chama `supabase.rpc("log_audit_event", ...)` pelo client do navegador (role `authenticated`, não service_role)
  - supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql:45-61 — migration posterior (catálogo, por `pg_proc`) faz `REVOKE ... FROM PUBLIC, anon` + `GRANT EXECUTE ... TO authenticated` para toda função de `public` fora da allowlist; log_audit_event não está na allowlist (linhas 32-43), logo recebe o GRANT de volta para `authenticated`

### INV#289. INV#289 — INV#289 — Existência da coluna tenant_id em trocas_devolucoes em produção NÃO VERIFICADA

- **Fonte:** `docs/qa/01-INVENTARIO.md:867` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Confirmação exige information_schema.columns em produção, fora do escopo desta tarefa (proibido acesso a banco)
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54 — `trocas_devolucoes` está na lista de tabelas que recebem coluna `tenant_id` (ALTER TABLE em lote) nesta migration
  - AGENTS.md (seção Banco): "163 migrations, sem ledger neste repo"; apply é manual — não há como confirmar estaticamente se esta migration já rodou em produção

### INV#290. INV#290 — INV#290 — Policies de trocas_devolucoes alteradas por 3 migrations + tenant_id em 20261122134000; conjunto aplicado é dedução

- **Fonte:** `docs/qa/01-INVENTARIO.md:868` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Achado original subcontou migrations (6, não 4, tocam trocas_devolucoes) embora a conclusão sobre dedução/apply-manual se mantenha
  - Sem ledger e apply manual, qual subconjunto está de fato aplicado em produção continua sendo dedução por ordem de arquivo
- **Evidência no HEAD:**
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:72-86 — cria a tabela com RLS e 3 policies iniciais
  - supabase/migrations/20260317222353_...sql:119-125 — substitui policies de insert/update de trocas_devolucoes por versões restritas a admin/supervisor
  - supabase/migrations/20260317224322_...sql:12-15 — substitui a policy de SELECT por "Users can view relevant trocas_devolucoes"

### ORDEM#1. ORDEM#1 — ORDEM#1 — Backlog gerado 2026-11-20, conferido em main @94df929c e no banco ookjbflsnoefnsixrspc

- **Fonte:** `docs/pendencias/_ordem.md:3` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - 'Conferido no banco ookjbflsnoefnsixrspc' depende de consulta a produção, explicitamente fora do escopo desta tarefa ('não acesse banco de produção')
- **Evidência no HEAD:**
  - 94df929c é um commit real, ancestral do HEAD atual (37217c6), datado de 20/11/2026 — coincide com a data 'gerado 2026-11-20' citada
  - AGENTS.md:§Banco confirma ookjbflsnoefnsixrspc como o projeto Supabase oficial deste repo

### ORDEM#11. ORDEM#11 — ORDEM#11 — Obsoleto 🔴1: supabase_migrations.schema_migrations existe

- **Fonte:** `docs/pendencias/_ordem.md:24` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Confirmar a existência da tabela exige consulta direta ao banco de produção ookjbflsnoefnsixrspc, vedada pela tarefa
- **Evidência no HEAD:**
  - docs/pendencias/_linha-de-base.md:19,41 — afirma 'supabase_migrations.schema_migrations existe — controle de migrations OK (audit dizia 42P01)', citando verificação 'via MCP read-only' contra produção
  - Esta é uma tabela interna gerenciada pela plataforma Supabase (populada ao aplicar migrations via CLI/plataforma), não criada por nenhum arquivo em supabase/migrations/ do repositório — não há como confirmar sua existência examinando apenas o código-fonte

### ORDEM#3. ORDEM#3 — ORDEM#3 — Backlog 1 BANCO-01: 20 deploys removidos (100→80), source preservado

- **Fonte:** `docs/pendencias/_ordem.md:13` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Contagem real de deploys ativos em produção (100→80) depende da Supabase Management API, fora do escopo desta tarefa
  - 'check-expiration' não localizado nem como pasta exata nem variante — não confirmei se foi renomeada ou removida de fato
  - Nenhuma validação end-to-end das 20 remoções foi reproduzida nesta sessão
- **Evidência no HEAD:**
  - docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md descreve a remoção via Supabase Management API (20/11) e a atualização de 26/11 (create-lot voltou ao ar corrigido)
  - git log: commit df4340c 'docs: BANCO-01 executado - 20 functions mortas removidas da producao (100->80) (#133)'
  - Source preservado: 19 das 20 pastas citadas ainda existem em supabase/functions/ (ex.: adjust-inventory, ai-classification, backup-database, create-lot); 'check-expiration' citado no doc não existe mais como pasta (possível rename/typo — não localizado nem como 'check-expiration' nem variante exata)

### ORDEM#7. ORDEM#7 — ORDEM#7 — Backlog 5 EST01: PRs #138/#139, reorder-check deployada, cron 06:30, thresholds 12%/35%

- **Fonte:** `docs/pendencias/_ordem.md:17` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Thresholds 12%/35% foram aplicados como UPDATE direto em produção, não como DDL em migration (grep em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql não encontra '12' nem '35' como regra de negócio) — confirmar valores reais exige consulta a produção, vedada nesta sessão
  - Estado de 'sugestão real persistida' depende de dado em produção, não verificável estaticamente
- **Evidência no HEAD:**
  - git log: commit 79577c0 'chore(estoque): backbone minimo aditivo para alertas de estoque (EST01) (#138)' e commit 7b250a1 'fix(estoque): reorder-check usa filtro em memoria (supabase.raw nao existe no JS) (#139)'
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql — cria colunas current_stock/reorder_point/min_stock em products, tabelas suppliers/reorder_suggestions/stock_alerts, RPCs get_reorder_point/get_min_stock_threshold, com RLS/GRANT
  - supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:13-14 — cron 'reorder-check-daily' às 06:30, confirmado

### PM-09#14. PM-09#14 — PM-09#14 — Validação da Fase 2: 10/10 tabelas, 72/72 colunas/policies/índices, isolamento bidirecional com escrita

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:20` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Nenhum artefato de teste automatizado reproduz os números exatos citados (10/10, 72/72); a validação só existe como relato em comentário de SQL
- **Evidência no HEAD:**
  - Busquei por script/teste versionado que reproduza essa validação: grep -rl 'WMS9\|tenant_isolation' no repo não encontra nenhum teste/notebook com as contagens 10/10, 72/72 ou o cenário 'A vê 16, B vê 0'
  - scripts/db-audit/aplicar-pendentes.mjs:357-375 verifica pós-condições de uma migration posterior (SEC_tenant_isolation_endurecer), não desta validação específica da Fase 2
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:3-11 registra uma medição real de produção 5 dias depois (74 restritivas / 261 permissivas) — números diferentes de 72/258, plausíveis mas não uma confirmação direta dos números exatos do item

### PM-09#15. PM-09#15 — PM-09#15 — Fase 2 aplicada em produção

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:20` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança alta
- **O que falta:**
  - Os números citados (74 restritivas/261 permissivas vs. 72/258 originais) não são reconfirmáveis sem acesso a pg_policies de produção; a diferença de 2 nas restritivas é parcialmente explicada por supabase/migrations/20261123080000_WMS_system_settings.sql:36 (cria outra policy 'tenant_isolation'), mas a diferença de 3 nas permissivas (261 vs 258) não é explicada por nenhuma evidência no item.
  - Confirmação definitiva de aplicação em produção exige consulta direta a pg_policies/pg_policy no banco de produção, fora do escopo desta auditoria estática.
- **Evidência no HEAD:**
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:3-6 — 'Medido em producao em 27/11/2026 (scripts/diag/probe-db.sh): PERM 1 tenant_isolation e RESTRICTIVE (74 restritivas contra 261 permissivas)' — confirma que a policy tenant_isolation da Fase 2 existe de fato em produção, medida 5 dias após o PR #173
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql (a própria migration da Fase 2) está presente e append-only no histórico de migrations do repo, ordem arquivo→PR→merge já cumprida
- **Contestação adversarial mudou o status:** O item afirma 'Fase 2 aplicada em produção', que é uma afirmação de estado de produção. A única evidência é um comentário em outra migration (supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:3-6) dizendo 'Medido em producao em 27/11/2026 (scripts/diag/probe-db.sh)'; isso é autorrelato de texto de migration, não prova verificável neste checkout — e o próprio AGENTS.md adverte q

### PM-09#19. PM-09#19 — PM-09#19: Fase 3 validada em transação com rollback (admin tenant B false/true; ti@ mantém admin)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:20` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - A validação em si (transação com ROLLBACK contra produção) não deixou artefato de teste no repo; confirmar os valores booleanos exatos exigiria SQL contra produção, fora do escopo desta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20261122150000_WMS9_fase3b_isola_user_roles.sql:1-21 — comentário do autor documenta o resultado medido em produção ('transacao com rollback: um admin do tenant B lia 1 role do tenant A e DELETE removia 1 linha do tenant A') e a correção aplicada (policy RESTRICTIVE)
  - busquei por algum teste/script no repo que reproduzisse esse cenário (ex. supabase/functions/**/tests, scripts/) e não encontrei nenhum artefato automatizado — só o comentário da migration

### PM-11#12. PM-11#12 — PM-11#12 — Pendente Fase 2: apenas credenciais/endpoints reais de ERP e marketplace

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Confirmar se o dono já testou/usa credenciais reais em algum momento depende de estado de produção (Supabase secrets, uso ao vivo), fora do alcance desta leitura de repositório
- **Evidência no HEAD:**
  - integration-sap/totvs/amazon/mercado-livre/ifood/rappi recebem base_url/credentials via payload do chamador (ex.: integration-sap/index.ts:27-37 usa config.base_url/session_id vindos do body, não de env/secret fixo) — consistente com a afirmação de que falta configurar endpoints/credenciais reais, mas não há como confirmar por leitura de código se segredos reais existem ou não em produção (Supabas

### PM-11#6. PM-11#6 — PM-11#6 — Validação 3/3 erp_test.ts, smoke 10/10 sem 5xx, Amazon list_catalog_items fluxo real

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Nenhum log ou artefato de execução no repo confirma que os 3 testes passaram ou que o smoke/Amazon rodaram com sucesso
- **Evidência no HEAD:**
  - supabase/functions/_shared/erp_test.ts tem exatamente 3 Deno.test (grep -c "Deno.test" = 3): 'erpFetch: retenta em 503 e conclui em 200', 'erpFetch: abre circuito após falhas consecutivas', 'sapHeaders/totvsHeaders montam credenciais corretas' — confirma a parte '3/3 erp_test.ts' como fato de código (existência/contagem), não que passaram ao rodar
  - 'smoke 10/10 sem 5xx' e 'Amazon list_catalog_items com fluxo real (200 + erro da SP-API)' são resultado de chamadas HTTP reais contra produção/SP-API — não reproduzíveis por leitura estática do checkout, e a tarefa veda acesso a produção/execução de rede

### PM-11#9. PM-11#9 — PM-11#9 — família de transporte: 9 functions ACTIVE; carrier-track → 200 com eventos e mode:"simulated"

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:22` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - 'ACTIVE' é estado do painel Supabase em produção, não verificável estaticamente; a lógica de código suporta o comportamento descrito mas não confirma a chamada real
- **Evidência no HEAD:**
  - ls supabase/functions \| grep carrier → 9 diretórios: carrier-book, carrier-cancel, carrier-label, carrier-quote, carrier-quote-correios, carrier-quote-jadlog, carrier-rates-cache, carrier-track, carrier-webhooks (confirma a contagem '9 functions')
  - supabase/functions/carrier-track/index.ts:31-99: se não há credenciais Correios ou falha, events fica vazio e cai no bloco de eventos simulados (linhas 45-72); mode é setado 'simulated' por default (linha 32) e só muda para 'real' em caso de sucesso real (linha 37); resposta final (linha 91-101) inclui success:true, mode, events — confirma a lógica de código para 200 + mode:"simulated"

### PM-38#5. PM-38#5 — PM-38#5 — Validação em transação com ROLLBACK sobre produção (números ARM-01/02/03/04)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:55` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Os números exatos do ROLLBACK (164/76/46,3%/37/4.185/4/40 para ARM-01; zeros para ARM-02/03/04) só são confirmáveis consultando produção — fora do escopo permitido
- **Evidência no HEAD:**
  - A afirmação é sobre um resultado de uma transação com ROLLBACK executada contra o banco de produção (164 posições/76 ocupadas/46,3%/37 lotes/4.185 un./4 pedidos/40 tarefas para ARM-01; zeros para ARM-02/03/04) — por ser ROLLBACK, não deixa rastro persistente no banco nem no repositório para confirmar os números exatos.
  - A tarefa veda consultar o banco de produção; busquei apenas suporte estrutural no código: supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:80-108 usa `LEFT JOIN` de `armazens` com `COALESCE(...,0)` em posições/lotes/orders/tarefas — isso é consistente com o comportamento descrito (filiais sem dados retornam zero), mas não confirma os valores específicos citados.

### QUAL-01#10. QUAL-01#10 — QUAL-01#10 — raio determinismo/qualidade; nenhuma funcionalidade ativa quebra

- **Fonte:** `docs/pendencias/QUAL-01-mathrandom-todo-mock.md:8` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - Sem execução dos hooks de realtime ou da geração de código de barras/onda em runtime para confirmar ausência de regressão.
- **Evidência no HEAD:**
  - Confirmado estaticamente (idx144) que os usos de Math.random não tocam cálculo de negócio, o que sustenta a afirmação de baixo raio de impacto.
  - Mas 'nenhuma funcionalidade ativa quebra' é uma garantia de comportamento em runtime (ex.: nome de canal realtime único, geração de EAN-13) que exige execução/teste e não só leitura de código.

### REGRAS#20. REGRAS#20 — REGRAS#20 — Regra RLS: toda tabela tem policy; cliente anon/publishable; sem bypass exceto service_role

- **Fonte:** `docs/pendencias/_regras-de-negocio.md:31` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança media
- **O que falta:**
  - ip_whitelist e user_devices sem CREATE TABLE em nenhuma migration do repo — origem dessas tabelas não rastreável estaticamente
  - confirmação completa de RLS 100%/sem bypass para as 95 tabelas exige rls-audit.mjs ou pg_policies, ambos vedados nesta auditoria
- **Evidência no HEAD:**
  - comparação types.ts (95 tabelas) × grep 'ALTER TABLE ... ENABLE ROW LEVEL SECURITY' em supabase/migrations/*.sql (101 nomes distintos): ip_whitelist e user_devices aparecem só em CREATE POLICY/DROP POLICY, sem nenhum CREATE TABLE nem ENABLE ROW LEVEL SECURITY correspondente em nenhuma migration do repo
  - AGENTS.md — scripts/rls-audit.mjs é estático e faria essa checagem completa, mas está na lista de scripts que esta auditoria não pode executar
  - pg_policies em produção (única fonte de verdade para RLS efetivo) está fora do escopo permitido (sem acesso a banco de produção)
