# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — edge-auth

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 6        | 9          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F039. F039 — Portão de autenticação das Edge Functions aceita a chave pública: 55 funções com service_role abertas

- **Fonte:** `docs/qa/03-ACHADOS.md:373` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Guard cobre 52 de ~247 funções, mas não cobre as destrutivas citadas como exemplo (cleanup-old-data, delete-file, create-purchase-order, import-csv, audit-log)
  - Onde existe, o guard exige só sessão autenticada, não has_role/admin para rotas administrativas
- **Evidência no HEAD:**
  - supabase/functions/_shared/auth.ts — guard novo (exigirSessao/exigirSessaoOuCron) criado; comentário no topo cita a própria medição do achado ('a chave pública do site é aceita como Bearer... reorder-check e send-email-alert')
  - grep -rl 'exigirSessao' supabase/functions/*/index.ts → 52 funções adotaram o guard, incluindo reorder-check, send-email-alert, dashboard-stats, abc-analysis (citadas no achado)
  - Das funções citadas como exemplo de exploração no achado: cleanup-old-data, delete-file, create-purchase-order, import-csv, audit-log — nenhuma usa exigirSessao (grep 'exigirSessao\|has_role\|Authorization' retorna vazio nesses 5 arquivos); só nfe-import (também citada) foi corrigida

### F040. F040 — cleanup-old-data apaga dados de produção sem autenticação, parâmetro de corte com default

- **Fonte:** `docs/qa/03-ACHADOS.md:383` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta gate de papel/segredo de serviço na primeira linha do handler
  - Falta remover o .default(90) para tornar a chamada destrutiva sempre explícita
- **Evidência no HEAD:**
  - supabase/functions/cleanup-old-data/index.ts:1-41 — nenhuma leitura de header Authorization, nenhuma chamada a exigirSessao/auth.getUser/has_role; usa SUPABASE_SERVICE_ROLE_KEY direto (linha 13)
  - supabase/functions/_shared/schemas.ts:441-443 — CleanupOldDataSchema ainda com `days: z.number().int().min(1).max(3650).default(90)`, corpo vazio `{}` continua válido (index.ts:16 `req.json().catch(() => ({}))`)
  - index.ts:29-41 — DELETE em alertas_historico e notificacoes permanece idêntico ao achado

### F043. F043 — audit-log sem autenticação: despeja log de auditoria e aceita entradas forjadas

- **Fonte:** `docs/qa/03-ACHADOS.md:413` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta checagem de papel admin na ação 'query' (reusar padrão requireAdmin de outra função)
  - Falta derivar user_id do auth.getUser() do chamador na ação 'log', em vez de aceitar do corpo
  - Schema ainda aberto (z.record(z.unknown())), não valida nem limita 'limit'
- **Evidência no HEAD:**
  - supabase/functions/audit-log/index.ts:1-14 ainda cria client só com SUPABASE_SERVICE_ROLE_KEY; nenhuma leitura de header Authorization, nenhuma chamada a auth.getUser ou requireAdmin/exigirSessao no arquivo inteiro
  - supabase/functions/audit-log/index.ts:28-50 ação 'log' ainda insere `user_id` e `ip_address` direto do corpo (`data.user_id`), sem derivar de sessão
  - supabase/functions/audit-log/index.ts:60-82 ação 'query' ainda faz `.from('audit_log').select('*, user:profiles(full_name, email)')` com `limit` vindo do body, sem checagem de papel admin

### F168. F168 — audit-log aceita registro forjado por qualquer um e sua consulta está quebrada

- **Fonte:** `docs/qa/03-ACHADOS.md:1704` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem requireUser/requireAdmin na função
  - Embed user:profiles ainda sem FK/join explícito
- **Evidência no HEAD:**
  - supabase/functions/audit-log/index.ts:1-20 — nenhuma leitura de Authorization, nenhuma chamada a auth.getUser/exigirSessao; action 'log' (linhas ~28-50) ainda insere em audit_log com user_id vindo direto do corpo da requisição
  - action 'query' (linhas ~60-85) ainda faz .select("*, user:profiles(full_name, email)") sem FK declarada — mesmo embed quebrado do achado original

### F169. F169 — 66 funções usam service_role sem ler Authorization, 24 deployadas escrevendo em tabela de negócio

- **Fonte:** `docs/qa/03-ACHADOS.md:1714` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 63 funções de negócio ainda sem nenhum gate de autorização, confirmado por recontagem independente
- **Evidência no HEAD:**
  - supabase/functions/_shared/auth.ts agora existe (commit e4492fa, PR #303), exportando tokenDoBearer, veioDoInterno, veioDoCron, exigirSessaoOuCron — o helper compartilhado que o achado pedia foi criado
  - reorder-check, stock-alert e alert-expiration (3 das 12 citadas) agora usam o helper (grep 'exigirSessao' retorna match nelas) e supabase/config.toml:13-16 confirma que são fechadas pela migration de credencial de cron
  - cancel-order, notifications, analytics, integration-mercado-livre e stock-movement também passaram a referenciar o _shared/auth.ts

### F170. F170 — check-permission: oráculo que revela permissões de qualquer userId sem autenticar o chamador

- **Fonte:** `docs/qa/03-ACHADOS.md:1724` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum guard de autenticação/autorização adicionado — IDOR clássico continua
- **Evidência no HEAD:**
  - supabase/functions/check-permission/index.ts — const { userId, permission, resource } = v.data ainda recebe userId do corpo (linha 15), sem nenhuma leitura de Authorization nem auth.getUser
  - A função ainda consulta supabase.from("user_roles").select("permissions").eq("user_id", userId) com SUPABASE_SERVICE_ROLE_KEY filtrando por esse userId arbitrário do body — grep 'exigirSessao\|requireUser\|requireAdmin' no arquivo retorna 0

### F171. F171 — external-db-bridge expõe leitura e exclusão da telemetria sem autenticação

- **Fonte:** `docs/qa/03-ACHADOS.md:1733` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum requireAdmin/exigirSessao nas ações query_telemetry e cleanup_telemetry
  - Schema ainda genérico, sem discriminatedUnion por ação
  - user_id da telemetria ainda vem do corpo
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts:1-5 não importa `_shared/auth.ts`; não há `exigirSessao`/`exigirSessaoOuCron` nem checagem de role no arquivo (confirmado lendo o arquivo completo, 220 linhas)
  - supabase/functions/external-db-bridge/index.ts:137-139 ainda cria o client com `SUPABASE_SERVICE_ROLE_KEY` sem ler `Authorization`
  - supabase/functions/external-db-bridge/index.ts:166-184 (`query_telemetry`) continua com `.from("query_telemetry").select("*")` sem gate; :188-201 (`cleanup_telemetry`) continua com `.delete().lt("created_at", threshold)` com `days_old` do corpo, sem gate

### F172. F172 — Identidade da operação vem do corpo: dá para agir em nome de outro usuário

- **Fonte:** `docs/qa/03-ACHADOS.md:1742` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 5 das 8 funções citadas (complete-job, transfer-stock, receiving-confirm, receiving-putaway, packing-start) seguem sem gate de sessão e com identidade vinda do corpo
  - analytics tem gate de sessão mas ainda aceita user_id arbitrário do corpo para o insert
- **Evidência no HEAD:**
  - supabase/functions/cancel-order/index.ts:4,22-23,61 — corrigido: usa `exigirSessao`+`usuarioDaSessao`; `cancelado_por`/autor do log vem de `usuarioDaSessao(req)`, não mais de `userId` do corpo (PR #296/#368)
  - supabase/functions/notifications/index.ts:4,38-66 — corrigido: `exigirSessao` + bloqueia `destinatario !== autor` salvo admin/interno (`ehAdministrador`, linhas 27-35) (PR #368)
  - supabase/functions/analytics/index.ts:6,12-13,28-34 — só ganhou o gate `exigirSessao`; o `insert` continua usando `user_id` lido direto do corpo (`const { event, properties, user_id, session_id } = v.data`), sem derivar da sessão

### F173. F173 — Chave anon pública como único gate; nenhuma função consulta has_role

- **Fonte:** `docs/qa/03-ACHADOS.md:1752` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - has_role() continua nunca chamada nas edges
  - Chave anon continua pública no bundle (arquitetura do Supabase, não corrigível aqui)
- **Evidência no HEAD:**
  - supabase/functions/_shared/auth.ts:1-79 — novo módulo (`exigirSessao`, `exigirSessaoOuCron`, `veioDoInterno`, `veioDoCron`) citando a própria medição do achado ("medido em producao em 25/11/2026") como motivação
  - `grep -rln exigirSessao supabase/functions` retorna 49 arquivos de index.ts — passou de 3/247 funções que checavam papel para pelo menos 49 que exigem sessão/cron real
  - docs/agentes/edge-functions.md:45-46,59 já documenta '`auth.getUser`/`Authorization`: 36/247' e '21/247 leem o header' e chama isso de 'risco estrutural' — a doc já reflete o estado real, não está desatualizada

### F324. F324 — webhook-handler: gate de segredo fail-open se WEBHOOK_SECRET não estiver configurado

- **Fonte:** `docs/qa/03-ACHADOS.md:3309` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Condição não invertida para `if (!webhookSecret) return 503`
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:28-31: `const webhookSecret = Deno.env.get("WEBHOOK_SECRET"); const providedSecret = req.headers.get("x-webhook-secret"); if (webhookSecret && providedSecret !== webhookSecret) { return jsonResponse({ error: "Unauthorized" }, 401, req); }` — ainda com o `&&` fail-open, idêntico ao citado no achado
  - supabase/functions/metrics/index.ts:40 mantém o padrão `&&` benigno (com fallback JWT admin), sem alteração

### F325. F325 — adjust-inventory tem a checagem de autenticação comentada no código

- **Fonte:** `docs/qa/03-ACHADOS.md:3319` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum requireUser/exigirSessao adicionado
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts:21-23: `// Auth check (optional but recommended in real scenarios)` / `// const authHeader = ...` / `// ... logic to verify user ...` — comentário intacto, nenhuma checagem ativa
  - supabase/functions/adjust-inventory/index.ts:25-28 cria client com `SUPABASE_SERVICE_ROLE_KEY` normalmente, sem gate antes

### F326. F326 — inventory-transfer delega autorização à RPC transferir_estoque (security definer)

- **Fonte:** `docs/qa/03-ACHADOS.md:3329` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - requireUser(req) explícito no handler não foi adicionado
  - Apply da migration 20261124 em produção é não_verificável_estaticamente
- **Evidência no HEAD:**
  - supabase/functions/inventory-transfer/index.ts:12-20 ainda igual ao achado: client com `SUPABASE_ANON_KEY`, header `Authorization: req.headers.get("Authorization")!` forçado, sem `auth.getUser()` no arquivo
  - supabase/migrations/20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:42-60: a definição ATUAL de `transferir_estoque` TEM `SECURITY DEFINER`, `SET search_path TO 'public'` e guarda na 1ª linha do corpo (`v_auth_user uuid := auth.uid(); IF v_auth_user IS NULL THEN RAISE EXCEPTION...`) — a hipótese do achado (RPC sem guarda) está refutada no código atual
  - supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql:1-14 revoga EXECUTE de `anon`/`PUBLIC` em toda função de `public` fora de allowlist, citando nominalmente `transferir_estoque` como uma das 78/79 funções que estavam com EXECUTE liberado para `anon` em produção (medição de 24/11/2026) — fecha exatamente o vetor de risco levantado no achado, por migration (apply em produção não verificá

### F327. F327 — auth-change-password troca a senha sem exigir a senha atual

- **Fonte:** `docs/qa/03-ACHADOS.md:3339` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Endpoint ainda não revalida senha atual
  - `!` no header ainda não trocado por checagem explícita
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:47-49: `ChangePasswordOnlySchema = z.object({ newPassword: z.string().min(8).max(128) })` — sem campo de senha atual
  - supabase/functions/auth-change-password/index.ts:12,19-25: usa `ChangePasswordOnlySchema`, lê `req.headers.get("Authorization")!` sem checagem explícita, chama `supabase.auth.updateUser({ password: newPassword })` direto, sem `signInWithPassword` prévio
  - Existe `ChangePasswordSchema` com `currentPassword` em schemas.ts:21-24, mas `grep` não encontrou nenhum `index.ts` que a importe — schema órfão, não ligado ao endpoint real

### F328. F328 — withLogging() em 2 das 247 funções: sem trilha de quem chamou cada edge

- **Fonte:** `docs/qa/03-ACHADOS.md:3349` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma função nova recebeu withLogging()
  - Nenhum gate estático novo no CI
- **Evidência no HEAD:**
  - `grep -rl withLogging --include=index.ts supabase/functions \| wc -l` → 2 (db-alert-monitor, metrics) — idêntico ao achado
  - Total de `index.ts` em supabase/functions = 247 (confirmado)
  - `grep -rl rateLimit --include=index.ts \| wc -l` → 11 (achado citava 11)

### F329. F329 — Funções integration-* aceitam credenciais de marketplace pelo corpo da requisição

- **Fonte:** `docs/qa/03-ACHADOS.md:3359` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Validação continua decorativa (campos saem de __raw)
  - Gate de sessão não diferencia papel
- **Evidência no HEAD:**
  - supabase/functions/integration-mercado-livre/index.ts:6,19-20 e as outras 5 (integration-amazon, integration-ifood, integration-rappi, integration-sap, integration-totvs) agora importam e chamam `exigirSessao(req)` de `_shared/auth.ts` antes de processar — gate de autorização que não existia no achado (exige sessão de usuário real ou service_role interno)
  - Mas `_shared/auth.ts:45-49` (`exigirSessao`) só exige QUALQUER sessão autenticada, não papel de operador/admin como a correção sugeria (`requireRole`)
  - supabase/functions/integration-mercado-livre/index.ts:27,29: `const __v = validateInput(...)` seguido de `const { action, credentials, data } = __raw;` — AINDA usa `__raw` em vez de `__v.data`, bug idêntico ao achado, presente também em integration-amazon:23-26, integration-ifood:23-26, integration-rappi:23-26, integration-sap:22-25, integration-totvs:22-25
