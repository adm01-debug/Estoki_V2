# Autenticação e segurança

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 37            | 43       | 11                | 6                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Bloqueio contra força bruta / lockout após tentativas falhas com backoff exponencial

- **Fonte:** `docs/SECURITY.md:35 \| README.md:74 \| README_PT.md:74 \| docs/SOC2_GAP_ANALYSIS.md:37` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nenhum fluxo de login chama as funções de lockout
  - sem mensagem de bloqueio na UI
- **Evidência no HEAD:**
  - src/pages/Auth.tsx:45 chama apenas signIn(loginEmail, loginPassword); src/contexts/AuthContext.tsx:100-102 (signIn) chama só supabase.auth.signInWithPassword — nenhuma chamada a check_login_lockout antes ou record_failed_login/reset_login_attempts depois
  - grep 'check_login_lockout\|record_failed_login\|reset_login_attempts' em src/ e supabase/functions/ só acha referências de tipo em src/integrations/supabase/types.ts:5491,5589,5619 (definições geradas do schema), nenhuma chamada real (.rpc(...)) em código de produto
  - supabase/functions/auth-login/index.ts não contém nenhuma referência a lockout ou login_attempts

### M2. Consentimento no cadastro

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:125` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - não existe tela/fluxo de cadastro no produto
  - schema de aceite de termos nunca é usado
  - nenhum registro de consentimento persistido
- **Evidência no HEAD:**
  - src/contexts/AuthContext.tsx:105-107 define signUp (supabase.auth.signUp), mas grep 'signUp' em src/pages e src/components não acha nenhum chamador: não existe tela de cadastro
  - src/lib/schemas/authFormSchemas.ts:21 ainda define acceptTerms: z.boolean().refine(...), e 'grep -rln acceptTerms src/' só acha esse próprio arquivo — schema continua código morto, sem formulário que o use
  - grep -iE 'passkey\|consent\|terms\|termos' em src/pages/Auth.tsx: nada; não há tela de cadastro com aceite de termos em lugar nenhum do app

### M3. Erro 403 para violação de RLS

- **Fonte:** `docs/ARCHITECTURE.md:229` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - nenhum caminho de código gera 403 por RLS nesta função; a doc continua desalinhada com o uso de service_role
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts não contém nenhum 'status: 403' (grep no arquivo inteiro não retorna nada)
  - index.ts:138-139 cria o client com SUPABASE_SERVICE_ROLE_KEY (createClient(supabaseUrl, supabaseKey) onde supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')), que ignora RLS — não há como essa função gerar um 403 de violação de RLS; erros de SELECT/INSERT caem em catch e voltam como 500 (index.ts:208-212)
  - docs/ARCHITECTURE.md:229 ('403 \| Violação de Política RLS') continua na tabela de erros padronizados, mas nenhuma função deste fluxo usa client autenticado para avaliar RLS

### M4. Hard-delete de usuário via admin

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:60` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Continua sem edge function, RPC ou UI para apagar usuário do auth.admin
  - Doc continua afirmando ✅ sem evidência de código
- **Evidência no HEAD:**
  - grep 'auth.admin.deleteUser\|deleteUser(\|delete_user\|admin-delete-user' em supabase/ e src/: nenhum resultado
  - ls supabase/functions \| grep 'delete\|user': bulk-delete, delete-file, notify-user — nenhuma delas chama auth.admin.deleteUser (grep confirmado dentro das 3)
  - docs/SOC2_GAP_ANALYSIS.md:60 ainda afirma '✅ ... hard-delete via admin' para CC6.2, sem código que sustente

### M5. Rotação periódica de chaves

- **Fonte:** `docs/SECURITY.md:27` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum cron.schedule em migration nem workflow dedicado a rotação de chaves/segredos
  - docs/SECURITY.md:27 continua com ✅ sem base real
- **Evidência no HEAD:**
  - docs/SECURITY.md:27 ainda marca '✅ Rotação periódica de chaves'
  - Busca por rotação em .github/workflows/ e scripts/: grep 'rotat' não encontra nenhum workflow/cron de rotação de chaves (só scripts/ci/issue-rotativa.mjs, que rotaciona assignee de issue, não chave/segredo)
  - As duas evidências concretas que contradiziam o ✅ foram corrigidas: scripts/apply_rls_helper.cjs agora lê DATABASE_URL de process.env (linha 6; arquivo caiu de ~21 linhas sem senha em claro — commit 4df3f7b 'fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT', #191) e migrate-helper (ACCESS_KEY hardcoded) foi removida (commit e8f9298, #182)

### M6. Senha de produção hardcoded em apply_rls_helper.cjs:18

- **Fonte:** `docs/agentes/banco.md:102-106` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - AGENTS.md:27 continua com a afirmação desatualizada sobre senha hardcoded em scripts/apply_rls_helper.cjs:18; precisa ser corrigida/removida
- **Evidência no HEAD:**
  - scripts/apply_rls_helper.cjs (21 linhas) linha 6: const dbUrl = process.env.DATABASE_URL — NÃO HÁ MAIS connection string hardcoded; linha 18 hoje é só '});' de fechamento do spawnSync
  - git log mostra commit 4df3f7b 'fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT (F072/F007/F042) (#191)' como única alteração relevante do arquivo desde 52b02f6

### M7. Teste AuthGuard.test.tsx

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:45` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo de teste continua inexistente
  - AuthGuard continua sem importador fora de src/guards (não ligado a rotas)
- **Evidência no HEAD:**
  - find . -iname 'AuthGuard.test*' (excluindo node_modules): nenhum arquivo
  - src/guards/AuthGuard.tsx existe; grep 'AuthGuard' em src/ só retorna src/guards/AuthGuard.tsx e src/guards/index.ts — sem uso fora de src/guards (código morto)
  - Rotas continuam usando ProtectedRoute (ex.: src/routes/adminRoutes.tsx), não AuthGuard

### M8. Teste PermissionGuard.test.tsx

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:47` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo de teste continua inexistente
  - PermissionGuard continua sem uso real (código morto)
- **Evidência no HEAD:**
  - find . -iname 'PermissionGuard.test*' (excluindo node_modules): nenhum arquivo
  - src/guards/PermissionGuard.tsx existe; grep 'PermissionGuard' em src/ retorna src/guards/PermissionGuard.tsx, src/guards/index.ts e uma menção em src/features/dashboard/**tests**/status-sistema.test.ts (não é um teste do próprio componente, nem importa/renderiza PermissionGuard)
  - Nenhum uso de PermissionGuard fora de src/guards em rotas ou páginas

### M9. Teste RoleGuard.test.tsx

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:46` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Teste ainda inexistente
  - RoleGuard ainda sem uso fora do próprio diretório (código morto)
- **Evidência no HEAD:**
  - find . -iname 'RoleGuard.test*' (exceto node_modules): nenhum arquivo no HEAD 37217c6
  - src/guards/RoleGuard.tsx existe; grep 'RoleGuard' em src/: só aparece em src/guards/RoleGuard.tsx e src/guards/index.ts (sem importador fora de src/guards)

### M10. Teste withAuth.test.tsx

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:52` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Teste ainda inexistente
  - HOC withAuth ainda sem uso (código morto)
- **Evidência no HEAD:**
  - find . -iname 'withAuth.test*': nenhum arquivo no HEAD 37217c6
  - src/hoc/withAuth.tsx existe; grep 'withAuth' em src/: só em src/hoc/withAuth.tsx e src/hoc/index.ts

### M11. adjust-inventory com checagem de usuário comentada

- **Fonte:** `docs/agentes/edge-functions.md:54-58` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sem autenticação/guard de papel
  - tabela ajustes_inventario nunca criada em migration
  - sem transação entre update de saldo e log de auditoria
  - sem chamador e sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/adjust-inventory/index.ts:22-24: comentário '// Auth check (optional but recommended in real scenarios)' seguido de código de verificação comentado — nenhuma autenticação é feita, continua usando apenas SUPABASE_SERVICE_ROLE_KEY (index.ts:26-29)
  - grep 'adjust-inventory' em src/ (fora de supabase/functions) não retorna nenhum chamador: ainda código morto
  - update/insert de estoque_posicao (index.ts:46-61) e insert em ajustes_inventario (index.ts:64-78) continuam em chamadas separadas, não transacionais

### M12. 2FA edge functions auth-2fa-setup / auth-2fa-verify

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:61` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edge functions auth-2fa-setup/verify continuam sem chamador (código morto)
  - Ainda sem withLogging
  - Tela de 2FA (Seguranca) ainda restrita a admin
- **Evidência no HEAD:**
  - supabase/functions/auth-2fa-setup/index.ts:6,13-14 e auth-2fa-verify/index.ts:6,12-13 agora chamam rateLimit (RateLimitPresets.auth) — rate-limit novo, não existia antes
  - grep 'auth-2fa' em src/ continua sem nenhum resultado: ainda sem chamador (código morto)
  - ambas continuam com serve() puro (auth-2fa-setup/index.ts:8, auth-2fa-verify/index.ts:8), sem withLogging

### M13. 36/248 casam auth.getUser ou Authorization

- **Fonte:** `docs/agentes/edge-functions.md:40` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Inconsistência interna do doc (36 vs 35) nunca foi corrigida
  - Número documentado (35-36) está cada vez mais distante da contagem real medida (50 raw / 78 combinado com exigirSessao)
- **Evidência no HEAD:**
  - docs/agentes/edge-functions.md:45 continua afirmando '36 / 247' e linha 59 continua afirmando '(35/247)' — a mesma inconsistência interna de antes (36 vs 35), só o denominador mudou de /248 para /247 porque a contagem total de funções mudou (52b02f6 é o único commit tocando o arquivo além de remoções de função)
  - Medição real no HEAD diverge ainda mais: grep -lE 'auth.getUser\|Authorization' supabase/functions/*/index.ts = 50 (não 35 nem 36); somando o novo helper exigirSessao (supabase/functions/_shared/auth.ts), chegam a 78/247 funções com alguma checagem de sessão

### M14. Auth JWT + WebAuthn

- **Fonte:** `README.md:32 \| README_PT.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - login por passkey (authenticateWithPasskey) ainda sem chamador em nenhuma tela
  - cadastro de passkey ainda restrito a admin
- **Evidência no HEAD:**
  - src/hooks/useWebAuthn.ts:168-237 define authenticateWithPasskey (navigator.credentials.get + invoke 'webauthn-auth-options'/'webauthn-auth-verify') e a expõe no retorno do hook (linha 289), mas 'grep -rn authenticateWithPasskey src/' só acha a própria definição/export em useWebAuthn.ts — nenhuma tela chama a função: login por passkey continua sem chamador
  - grep -iE 'passkey\|webauthn' em src/pages/Auth.tsx não retorna nada: a tela de login não oferece passkey
  - cadastro/remoção de passkey permanecem em src/pages/Seguranca.tsx, cuja rota em src/routes/adminRoutes.tsx:199-200 exige allowedRoles=['admin']

### M15. CORS restrito / cors.ts com allowlist estática de 5 origens e fallback ALLOWED_ORIGINS[0]

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:64 \| docs/agentes/edge-functions.md:60-61` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 3 funções (backend-health, metrics, simulation-test) ainda liberam '*'
  - allowlist ainda sem localhost:8080 (porta real do dev)
  - bulk-* e batch-processor sem nenhum CORS
- **Evidência no HEAD:**
  - supabase/functions/_shared/cors.ts foi reescrito: agora lê APP_ORIGINS (env, csv) via origensPermitidas() (linhas 19-26) e só cai na lista fixa ORIGENS_CONHECIDAS (linhas 9-17, com 8 origens, incluindo estoki.app e vercel.app) se a env não estiver setada; comentário (linhas 3-7) já documenta que origem fora da lista não é refletida e cai no primeiro item (getCorsHeaders:32)
  - a função migrate-helper não existe mais no repo (find não encontra supabase/functions/migrate-helper) — o caso de wildcard dessa função desapareceu junto com ela
  - ainda restam 3 funções com 'Access-Control-Allow-Origin': '*' hardcoded: supabase/functions/backend-health/index.ts:4, metrics/index.ts:13, simulation-test/index.ts (grep confirma as 3)

### M16. CSP headers configurados

- **Fonte:** `docs/SECURITY.md:46` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - CSP continua só via meta tag
  - unsafe-inline/unsafe-eval mantidos
  - sem host do Sentry no connect-src
  - sem header HTTP de CSP
- **Evidência no HEAD:**
  - index.html:41-44 continua com CSP só via <meta http-equiv='Content-Security-Policy'>, portanto sem frame-ancestors/report-uri funcionais (que exigem header HTTP)
  - mesma linha: script-src 'self' 'unsafe-inline' 'unsafe-eval' ... — ainda com unsafe-inline e unsafe-eval
  - connect-src da CSP (index.html:44) lista apenas 'self', _.supabase.co, wss://_.supabase.co, *.lovable.app, cdn.gpteng.co — sem nenhum host do Sentry (ingest.sentry.io); grep 'sentry' em index.html não retorna nada

### M17. Checklist: inputs validados e sanitizados

- **Fonte:** `docs/SECURITY.md:59` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Zod coverage ainda não barra o CI
  - sanitização de HTML ainda não centralizada em todos os pontos
  - checklist ainda desmarcado
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:82-85 step 'Zod coverage (Edge Functions)' roda node scripts/audit-zod.mjs com continue-on-error: true — não barra a PR
  - docs/SECURITY.md:59 '- [ ] Inputs validados e sanitizados' continua desmarcado
  - src/components/forms/MarkdownEditor.tsx:2,22 continua importando DOMPurify diretamente em vez de usar src/lib/sanitize.ts (que também existe e usa DOMPurify)

### M18. Controle por Permissão PermissionGuard

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:145` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - PermissionGuard/usePermission continuam sem nenhum uso em rota ou tela (código morto)
  - Caminho do doc src/components/auth/PermissionGuard.tsx não existe
  - Rotas não declaram permissão; controle real é só por papel
- **Evidência no HEAD:**
  - src/guards/PermissionGuard.tsx:58 chama supabase.rpc('get_current_user_permissions'); :65 exporta PermissionGuard, :118 usePermission
  - src/guards/index.ts:9-13 reexporta; grep 'PermissionGuard\|@/guards' fora de src/guards só acha src/features/dashboard/**tests**/status-sistema.test.ts:24, que lê o fonte como texto (não é uso)
  - src/components/auth/ProtectedRoute.tsx:10 e :28 controlam só por allowedRoles; grep 'permission=' em src/routes vazio

### M19. Controle por Role RoleGuard HOC

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:144` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - RoleGuard e variantes continuam código morto
  - Caminho do doc src/components/auth/RoleGuard.tsx não existe
- **Evidência no HEAD:**
  - src/guards/RoleGuard.tsx:15 RoleGuard, :47 AdminGuard, :51 SupervisorGuard, :55 OperatorGuard
  - src/guards/index.ts:2-8 reexporta; grep 'RoleGuard\|AdminGuard\|SupervisorGuard\|OperatorGuard\|@/guards' fora de src/guards: nenhum import
  - Mecanismo real: src/components/auth/ProtectedRoute.tsx:10,14,28 (allowedRoles + canAccess); 35 ocorrências de allowedRoles em src/routes/*.tsx

### M20. Edge Functions com rate-limit (era 4/245)

- **Fonte:** `.qa-report/simulacao-preventiva.md:15` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ainda ~236 funções sem rate-limit, incluindo todas as que não são de auth/pagamento/webhook
- **Evidência no HEAD:**
  - grep -rl '_shared/rate-limit' supabase/functions/*/index.ts retorna exatamente as mesmas 11 funções do achado antigo: auth-2fa-setup, auth-2fa-verify, auth-change-password, auth-login, auth-refresh-token, auth-register, auth-reset-password, boleto-generate, create-payment-intent, pix-generate, webhook-handler
  - total de diretórios de função (excluindo _shared, README.md e tests) hoje é 247: 11/247 usam rate-limit — proporção praticamente igual à antiga (11/248), sem avanço

### M21. Edge function rate-limit (Rate Limiting Geral)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:169` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edges rate-limit/rate-limiter seguem stubs sem lógica e sem chamador
  - Sem withLogging; catch devolve 400
  - Rate limit real é em memória e cobre 11/247 funções — não é 'geral'
- **Evidência no HEAD:**
  - supabase/functions/rate-limit/index.ts e rate-limiter/index.ts diferem de scheduler-reports/index.ts só na linha 20: stub que ecoa payload (:17-25), catch 400 (:27)
  - grep 'rate-limit'/'rate-limiter' entre aspas/barras em src/, supabase/, .github/, scripts/: nenhum chamador
  - supabase/functions/_shared/rate-limit.ts:1-8 segue limitador em memória por instância ('soft limit'); importado por 11 dos 247 index.ts

### M22. Edge functions rejeitam payload inválido com 400 antes de tocar o banco

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - upload-file e upload-multiple (não lido neste turno) seguem como código sem validação de tipo/tamanho, segundo a evidência original e a amostra confirmada de upload-file
  - parse-excel, parse-pdf, merge-pdfs sem validação de entrada (parse-excel confirmado; parse-pdf/merge-pdfs não reconferidos neste turno)
  - Varredura completa das 247 functions não repetida neste turno — número exato de funções sem validação não reverificado integralmente
- **Evidência no HEAD:**
  - Varredura no HEAD (python, read-only) das 247 supabase/functions/*/index.ts: só 6 leem corpo (req.json/formData/text) sem validateInput/safeParse/.parse/createBulkHandler/corpoValidado/semValidacao: merge-pdfs, parse-excel, parse-pdf, produtos-sync, upload-file, upload-multiple; outras 25 não leem corpo
  - supabase/functions/_shared/envelope.ts:135 corpoValidado (Zod) usado em report-daily/index.ts:28 e abc-analysis/index.ts:32 (envelope criado em 602f804 #366)
  - supabase/functions/upload-image/index.ts:34-46 agora valida tipo (TIPOS) e tamanho (MAX_BYTES 10 MB) antes do upload (37217c6 #368)

### M23. Evidência SOC 2: WebAuthn

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - authenticateWithPasskey (src/hooks/useWebAuthn.ts:168) continua sem chamador de UI — login/2FA por passkey não está integrado em tela
  - As 4 funções webauthn-* continuam sem withLogging
  - _shared/webauthn.ts e detalhes de verifyAuthenticationResponse/counter não reconferidos linha a linha neste turno
  - Deploy das funções e secret WEBAUTHN_ORIGINS não verificáveis estaticamente
- **Evidência no HEAD:**
  - supabase/functions/webauthn-auth-options/index.ts:14-20 e webauthn-auth-verify/index.ts:14-20: exigem sessão real via usuarioDaSessao (401 sem sessão); o bypass 'só o email basta' fechou (comentário :22-23)
  - supabase/functions/webauthn-auth-verify/index.ts:47-53 e :71-76 filtram challenge e credencial por user_id da sessão; :91-99 chama verifyAuthenticationCredential, sem emitir JWT
  - supabase/functions/_shared/webauthn.ts:8-13 usa @simplewebauthn/server@13.1.2; :178-215 verifyAuthenticationResponse com storedCounter (a lib valida o counter) e lança erro se !verified

### M24. Guards AuthGuard/PermissionGuard/RoleGuard

- **Fonte:** `docs/agentes/mapa-repo.md:31` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - src/guards continua código morto: nenhuma rota importa os guards; só um teste lê o arquivo como string
  - Proteção real das rotas continua sendo ProtectedRoute.tsx
- **Evidência no HEAD:**
  - src/guards/AuthGuard.tsx, PermissionGuard.tsx, RoleGuard.tsx, index.ts ainda existem, sem uso em rotas
  - grep 'AuthGuard\|RoleGuard\|PermissionGuard\|@/guards' fora de src/guards: só aparece em src/features/dashboard/**tests**/status-sistema.test.ts:24 — e esse teste apenas lê o texto-fonte de PermissionGuard.tsx com readFileSync (teste estático de conteúdo), não importa nem usa o componente
  - src/routes/adminRoutes.tsx continua usando ProtectedRoute (não os guards) para proteger rotas — ex.: linhas 111 e 123 (admin/auditoria e admin/auditoria-critica) usam <ProtectedRoute allowedRoles=...>, não AuthGuard/RoleGuard/PermissionGuard

### M25. HTTPS forçado / obrigatório

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:64 \| docs/SECURITY.md:47` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem cabeçalho HSTS HTTP real (só meta tag ineficaz)
  - Sem redirecionamento HTTP->HTTPS versionado no repo
- **Evidência no HEAD:**
  - index.html:46-49 — HSTS continua só como <meta http-equiv="Strict-Transport-Security">, que navegadores ignoram (só vale como cabeçalho HTTP real)
  - vercel.json — ainda sem bloco 'headers' (confirmado: grep 'headers' vercel.json não encontra nada; arquivo só tem framework/buildCommand/outputDirectory/installCommand/rewrites)
  - index.html:42-44 — CSP continua sem 'upgrade-insecure-requests'

### M26. Login/Signup via Supabase Auth em src/pages/Auth.tsx

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:142` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Cadastro por email/senha sem tela: signUp (src/contexts/AuthContext.tsx:105) sem chamador
  - Duas telas de login com lógica duplicada (/auth e /auth/login)
- **Evidência no HEAD:**
  - src/routes/publicRoutes.tsx:5,16-20 /auth carrega src/pages/Auth.tsx; :6,24-29 /auth/login carrega src/pages/auth/Login.tsx (duas telas de login seguem convivendo)
  - src/pages/Auth.tsx:15,45 signIn; :62 OAuth Google; :165 LoginForm — sem cadastro
  - src/pages/auth/Login.tsx:14,38,55,106 repete a mesma lógica (signIn, OAuth Google, LoginForm)

### M27. Middleware de Auth authMiddleware

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:146` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - authMiddleware e adminMiddleware continuam sem nenhum chamador em src/ (código morto)
  - Caminho citado em documentação externa (src/middleware/authMiddleware.ts) não corresponde ao arquivo real (src/middleware/index.ts)
- **Evidência no HEAD:**
  - src/middleware/authMiddleware.ts não existe; o arquivo é src/middleware/index.ts:4-9 authMiddleware
  - src/middleware/index.ts:19-20 adminMiddleware agora lê user_roles sem .single() e usa highestRole() (comentário :16-18 sobre papel em vários tenants) — defeito do .single() corrigido
  - grep 'authMiddleware\|adminMiddleware\|@/middleware' em src fora de src/middleware/: nenhum import (código morto)

### M28. Nunca commitar credenciais

- **Fonte:** `docs/SECURITY.md:28` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - A senha de produção exposta no commit 52b02f6 continua no histórico do git (sem reescrita de histórico) — rotação real em produção é NÃO VERIFICADO e decisão do dono
  - Ainda não há scanner de segredos automatizado no CI nem em hook de commit
- **Evidência no HEAD:**
  - scripts/apply_rls_helper.cjs (lido via Read, 21 linhas): não tem mais string de conexão hardcoded. Linha 6: `const dbUrl = process.env.DATABASE_URL;` — a credencial agora vem de variável de ambiente, não do código
  - grep -c 'postgresql://postgres:' scripts/apply_rls_helper.cjs = 0 (confirma ausência da senha em texto)
  - git log --oneline -- scripts/apply_rls_helper.cjs: commit 4df3f7b 'fix(seguranca): remove senha DB exposta + bloqueia webauthn sem JWT (F072/F007/F042) (#191)' corrigiu depois de 52b02f6 (onde a senha foi introduzida)

### M29. Painel de auditoria de ações críticas

- **Fonte:** `README.md:25 \| README_PT.md:25` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem entrada em menu/sidebar/busca global — só alcançável por URL direta
  - Componente com 571 linhas, muito acima do limite de 150 da convenção
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:123 — rota admin/auditoria-critica continua existindo
  - src/components/layout/sidebar/sidebarNavData.ts:166 — ainda só tem a entrada '/admin/auditoria' (Auditoria); grep 'auditoria-critica' em src/components/ não acha nada — continua sem entrada de menu/sidebar nem no GlobalSearchDialog
  - src/pages/admin/AuditoriaCriticaPage.tsx (571 linhas, antes 551): agora importa ErrorState (@/components/common/AsyncStates, linha 30) e renderiza `query.isError ? <ErrorState ... />` em pelo menos duas queries (linhas 161-164 e 278-281) — o estado de erro que antes só era 'throw' agora é exibido na UI

### M30. Passkey/WebAuthn sem dados: passkey_credentials, webauthn_challenges, user_devices

- **Fonte:** `docs/estado/EVIDENCIAS.md:39-48` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - user_devices sem CREATE TABLE
  - Nenhuma das 3 tabelas tem GRANT explícito
  - 4 edges webauthn-* continuam sem rate limit
- **Evidência no HEAD:**
  - grep 'CREATE TABLE._user_devices' em supabase/migrations/_.sql: zero resultados — ainda sem CREATE TABLE versionado para user_devices
  - grep 'GRANT .* ON ._(passkey_credentials\|webauthn_challenges\|user_devices)' em supabase/migrations/_.sql: zero resultados — ainda sem GRANT explícito
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:18 confirma de novo que user_devices/passkey_credentials/webauthn_challenges são tabelas de 'identidade e plataforma' fora do escopo das migrations novas

### M31. Rate limit aplicado em auth-2fa-setup e auth-2fa-verify

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Funções sem chamador; MFA real roda no client via supabase.auth.mfa.*
  - Sem withLogging
  - catch e caminhos de erro devolvem error.message ao cliente
  - Rate limit não distribuído (Map em memória por isolate)
  - Sem teste do rate limit; auth-2fa-setup sem teste
- **Evidência no HEAD:**
  - supabase/functions/auth-2fa-setup/index.ts:6,12-13 e auth-2fa-verify/index.ts:6,12-13 aplicam rateLimit (inalterado; último commit nas pastas é 52b02f6)
  - grep 'auth-2fa' em src, supabase/migrations e .github: vazio — sem chamador
  - src/hooks/useMFA.ts:56,87,94,124,131 faz MFA direto por supabase.auth.mfa.* (não passa pelo rate limit)

### M32. Rate limit aplicado em auth-change-password

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador no repo (front não chama esta edge function para troca de senha)
  - Sem withLogging()
  - Limitador continua soft/in-memory (por instância)
  - Header Authorization lido com '!' sem checagem explícita de ausência
- **Evidência no HEAD:**
  - supabase/functions/auth-change-password/index.ts:8 aplica rateLimit (RateLimitPresets.auth) e :9 rateLimitResponse
  - supabase/functions/auth-change-password/index.ts:12 valida com ChangePasswordOnlySchema via validateInput
  - supabase/functions/auth-change-password/index.ts:20 ainda lê 'Authorization' com '!' sem checar existência

### M33. Rate limit aplicado em auth-login

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem chamador real; o login de fato (supabase-js) não passa por esta edge nem pelo rate limit
  - Ainda sem withLogging
  - Limitador ainda em memória, por instância, soft
- **Evidência no HEAD:**
  - grep por 'auth-login' em src/ e supabase/functions/ só encontra menções em supabase/functions/README.md:55,62 (que o próprio README identifica como falso-positivo de 'casca') e no comentário de exemplo em _shared/rate-limit.ts:13 — nenhum chamador real (fetch/invoke) em src/ ou outra edge chama esta function
  - supabase/functions/auth-login/index.ts não importa nem chama withLogging (grep sem resultado)
  - supabase/functions/_shared/rate-limit.ts:4-8 o comentário do próprio arquivo ainda descreve o limitador como 'Per-instance in-memory sliding-window limiter... this is a soft limit'

### M34. Rate limit aplicado em auth-refresh-token

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador no repo
  - Sem withLogging()
  - Limitador continua soft/in-memory
- **Evidência no HEAD:**
  - supabase/functions/auth-refresh-token/index.ts:8 aplica rateLimit (RateLimitPresets.auth) e :9 rateLimitResponse
  - supabase/functions/auth-refresh-token/index.ts:12 valida com RefreshTokenSchema via validateInput
  - grep -rn 'auth-refresh-token' em src/, supabase/ e .github/ (excluindo a própria função): nenhum resultado — supabase-js do front renova token sozinho, sem invocar a edge function

### M35. Rate limit aplicado em auth-register

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua código morto, sem chamador
  - Ainda sem withLogging
  - Único controle de abuso continua sendo o limitador soft em memória
- **Evidência no HEAD:**
  - grep por 'auth-register' em src/, supabase/migrations/, supabase/functions/ e .github/ não encontrou nenhum chamador fora da própria function (código morto confirmado)
  - supabase/functions/auth-register/index.ts não importa withLogging (grep sem resultado)
  - supabase/functions/auth-register/index.ts:33,35,38 ainda usa SUPABASE_SERVICE_ROLE_KEY e auth.admin.createUser com email_confirm: true, endpoint público protegido só pelo rate limit soft em memória (_shared/rate-limit.ts:4-8)

### M36. Rate limit aplicado em auth-reset-password

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:11` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem chamador; fluxo real não passa pela edge
  - redirectTo ainda aponta para rota errada (/reset-password em vez de /auth/reset-password)
  - Ainda sem withLogging; limitador ainda soft em memória
- **Evidência no HEAD:**
  - grep por 'auth-reset-password' em src/, supabase/migrations/ e .github/ não encontrou chamador — o fluxo real continua em src/pages/auth/ForgotPassword.tsx:23 chamando supabase.auth.resetPasswordForEmail direto, sem passar pela edge
  - supabase/functions/auth-reset-password/index.ts:25 continua redirectTo: `${APP_URL}/reset-password`, diferente da rota real /auth/reset-password (src/routes/publicRoutes.tsx:40)
  - supabase/functions/auth-reset-password/index.ts não importa withLogging (grep sem resultado)

### M37. Rate limit em edge functions sensíveis / autenticação (RateLimitPresets.auth, 11 funções)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:37,51 \| docs/agentes/edge-functions.md:49 \| README.md:74 \| docs/SECURITY.md:34` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Limiter continua em memória por instância, sem garantia entre réplicas/cold start
  - As edges auth-* e webauthn continuam sem chamador real no fluxo de login/2FA do front, que usa o Supabase Auth direto
- **Evidência no HEAD:**
  - grep -rl 'rateLimit(' supabase/functions/*/index.ts: continuam exatamente 11 funções (auth-2fa-setup, auth-2fa-verify, auth-change-password, auth-login, auth-refresh-token, auth-register, auth-reset-password, boleto-generate, create-payment-intent, pix-generate, webhook-handler)
  - supabase/functions/_shared/rate-limit.ts:1-8 — comentário ainda descreve limiter 'Per-instance in-memory sliding-window', soft limit, sem Redis/KV
  - src/services/authService.ts:17 e src/contexts/AuthContext.tsx:101,106 — login/cadastro reais continuam usando supabase.auth.signInWithPassword/signUp diretamente, não as edges auth-login/auth-register

### M38. Rate limiting em webhooks

- **Fonte:** `README.md:74 \| README_PT.md:74` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - shipping-track-webhook, stripe-webhook, carrier-webhooks e webhook-receiver continuam sem rate limit
  - O limite do webhook-handler continua em memória, por instância
- **Evidência no HEAD:**
  - supabase/functions/webhook-handler/index.ts:6,17-18 — continua chamando rateLimit(req, { key: 'webhook-handler', ...RateLimitPresets.webhook })
  - supabase/functions/shipping-track-webhook/index.ts, stripe-webhook/index.ts, carrier-webhooks/index.ts, webhook-receiver/index.ts: grep 'rateLimit' sem resultado nas 4 — continuam sem rate limit

### M39. Referência canônica auth-login/index.ts:1-43

- **Fonte:** `docs/agentes/edge-functions.md:43` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem withLogging(), então não é referência do padrão completo citado em edge-functions.md
  - catch genérico ainda devolve error.message/400 para qualquer falha
  - Ainda sem chamador real em src/ (login de fato via AuthContext.tsx + authService.ts usando o SDK direto)
- **Evidência no HEAD:**
  - supabase/functions/auth-login/index.ts tem 43 linhas, conteúdo idêntico ao auditado (confirmado via git log -S/ausência de commits -- supabase/functions/auth-login/index.ts desde 1412962)
  - index.ts:5,19-20 rateLimit(RateLimitPresets.auth); :3,8 CORS; :4,23-28 Zod via validateInput; sem import de withLogging (grep 'withLogging' em supabase/functions/*/index.ts só retorna 2 funções no repo todo, nenhuma é auth-login)
  - index.ts:40-41: catch único devolve JSON.stringify({error:error.message}) com status 400 para qualquer erro, inclusive erro interno/JSON inválido

### M40. Refresh tokens seguros

- **Fonte:** `docs/SECURITY.md:33` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sessão ainda em localStorage (exposta a XSS), não cookie httpOnly
  - Rotação/reuse-interval de refresh token continua não declarada no repo; depende do painel Supabase Cloud, não verificável estaticamente
- **Evidência no HEAD:**
  - src/integrations/supabase/client.ts:18-21 ainda: storage: localStorage, persistSession: true, autoRefreshToken: true
  - supabase/config.toml (21 linhas, reescrito em 26/11 com o bloco de verify_jwt) não tem nenhuma chave de rotação/reuse-interval de refresh token (grep 'refresh_token\|enable_refresh_token_rotation' = 0 ocorrências)

### M41. Regra: função sensível usa _shared/rate-limit.ts

- **Fonte:** `docs/agentes/edge-functions.md:91` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Limiter continua soft (em memória por instância), não global
  - Cobertura ainda 11/248 funções
- **Evidência no HEAD:**
  - supabase/functions/_shared/rate-limit.ts:4-8 ainda é 'Per-instance in-memory sliding-window limiter' (soft limit, não global)
  - grep -rl '_shared/rate-limit' supabase/functions/*/index.ts ainda retorna exatamente 11 funções (mesma lista: auth-2fa-setup, auth-2fa-verify, auth-change-password, auth-login, auth-refresh-token, auth-register, auth-reset-password, boleto-generate, create-payment-intent, pix-generate, webhook-handler) de 248 funções totais
  - A função migrate-helper citada como exemplo de função sensível sem rate limit foi removida do repo (commit e8f9298 'fix(seguranca): remove edge function migrate-helper (expunha service_role)', #182) — ls supabase/functions/ confirma que não existe mais diretório migrate-helper

### M42. SECURITY DEFINER valida auth.uid()/has_role()

- **Fonte:** `README.md:72 \| README_PT.md:72` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Proporção de funções SECURITY DEFINER sem guarda auth.uid()/has_role() continua alta (~54% pela nova contagem regex)
  - Estado final (GRANT/REVOKE efetivo, pg_proc) continua não verificável estaticamente, exige produção
- **Evidência no HEAD:**
  - Nova varredura por regex (parsing de blocos CREATE [OR REPLACE] FUNCTION...SECURITY DEFINER) em supabase/migrations/*.sql no HEAD atual: 67 funções SECURITY DEFINER, 31 citam auth.uid()/has_role()/auth.role() no corpo (~46%), proporção semelhante à antiga (59/21, ~36%) — mesma limitação metodológica (regex, não pg_proc em produção)
  - Continuam aparecendo funções SECURITY DEFINER sem guarda de auth.uid/has_role que mutam dado sensível, ex.: public.move_stock (supabase/migrations/20260512213303_322cd0fe...sql) e public.aplicar_ajuste_estoque (supabase/migrations/20260512184350_7521ec5d...sql)
  - registrar_checkin_diario e adicionar_xp continuam sem precisar de guarda direta (a segunda tem EXECUTE revogado de anon/authenticated, conforme já registrado nas evidências antigas)

### M43. Sanitização de inputs no frontend

- **Fonte:** `docs/SECURITY.md:45` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - sanitize.ts/security.ts continuam código morto
  - MarkdownEditor (único consumidor de DOMPurify) continua sem uso em página real
  - chart.tsx:73 inalterado
- **Evidência no HEAD:**
  - src/lib/sanitize.ts e src/lib/security.ts seguem sem nenhum importador em src/ fora deles mesmos (grep confirma apenas os dois arquivos)
  - src/components/forms/MarkdownEditor.tsx segue reexportado só em src/components/forms/index.ts:23, sem uso em nenhuma página (grep 'MarkdownEditor' só acha o próprio arquivo e o index.ts)
  - src/components/ui/chart.tsx:73 ainda tem dangerouslySetInnerHTML sem sanitização (CSS gerado por config)

### M44. Schema Zod específico para auth-session

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - auth-session-list e auth-session-revoke continuam sem chamador em src/
  - auth-logout/index.ts ainda sem schema Zod e sem rate limit (grep por schema/Schema/rateLimit/RateLimit vazio)
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:739,743 AuthSessionListSchema e AuthSessionRevokeSchema
  - supabase/functions/auth-session-list/index.ts:4,11 e auth-session-revoke/index.ts:4,11 usam validateInput com esses schemas

### M45. Secrets em variáveis de ambiente / segredos não chegam ao cliente; APIs externas via Edge Functions

- **Fonte:** `docs/SECURITY.md:25 \| README.md:73 \| README_PT.md:73` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Config de Correios/Bitrix24/NFe continua como VITE_* no bundle público (risco latente)
  - Citação de .env.example:28-30 imprecisa quanto ao nome da variável Bitrix24 (é VITE_BITRIX, não VITE_BITRIX24_WEBHOOK_URL) — não invalida a conclusão, só a fonte exata
- **Evidência no HEAD:**
  - scripts/apply_rls_helper.cjs:6 agora usa process.env.DATABASE_URL (sem senha em claro) — corrigido pelo commit 4df3f7b (#191); arquivo tem 21 linhas, linha 18 tem só 3 caracteres (não é mais a connection string)
  - migrate-helper (ACCESS_KEY hardcoded que devolvia service_role/db_url) foi removida (commit e8f9298, #182)
  - src/config/environment.ts:68-77 e .env.example:28-30 continuam declarando VITE_BITRIX24_WEBHOOK_URL, VITE_CORREIOS_API_KEY, VITE_NFE_CERTIFICATE_PATH como VITE_* (bundle público); risco latente igual ao antigo, sem consumidor adicional identificado nesses três

### M46. Segurança de login sem dados: login_attempts, password_reset_requests, geo_whitelist, ip_whitelist

- **Fonte:** `docs/estado/EVIDENCIAS.md:37-39` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - login_attempts e ip_whitelist seguem sem qualquer chamador
  - geo_whitelist tem UI de gestão mas nenhum bloqueio é aplicado em lugar nenhum
- **Evidência no HEAD:**
  - password_reset_requests agora tem consumidor completo: src/hooks/usePasswordResetRequests.ts (CRUD real: createRequest/approveRequest com envio de supabase.auth.resetPasswordForEmail/rejectRequest) usado em src/components/security/PasswordResetApproval.tsx, montado em src/components/security/AccessControl.tsx:259, carregado por src/pages/Seguranca.tsx (rota em src/routes/adminRoutes.tsx:14,200)
  - geo_whitelist agora tem consumidor: src/hooks/useGeoWhitelist.ts (CRUD: addCountry/removeCountry/toggleActive) usado em src/components/security/GeoBlockingManager.tsx, montado no mesmo AccessControl.tsx:255 → mesma rota /admin (Seguranca.tsx)
  - Mas geo_whitelist não tem nenhum enforcement real: grep 'geo_whitelist' em supabase/functions/ = 0 ocorrências — é só uma lista administrável, nenhuma edge function ou middleware bloqueia login por país

### M47. Tabela sem consumidor: ip_whitelist

- **Fonte:** `docs/estado/EVIDENCIAS.md:65` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem nenhum consumidor real (nem UI, nem edge function)
  - Continua sem CREATE TABLE no repo (drift banco vs. migrations)
- **Evidência no HEAD:**
  - Único resultado em src/ ainda é src/integrations/supabase/types.ts:1699-area (tipo gerado); grep 'ip_whitelist' em supabase/functions/ = 0 ocorrências
  - Sem CREATE TABLE em supabase/migrations/ (grep -rli 'create table.*ip_whitelist' vazio); apenas policies (20260404160244:95-98, 20260404160950:88-91, 20260315220450:71-75) e índices (20260712221844:27, 20260712222109:8) — drift mantido
  - Nova migration 20261122134000_WMS9_fase2_tenant_isolation.sql cita ip_whitelist só em comentário, listando-a como fora do escopo da Fase 2

### M48. Tabela sem consumidor: login_attempts

- **Fonte:** `docs/estado/EVIDENCIAS.md:65` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Bloqueio por tentativas de login continua não aplicado em nenhum lugar do código
- **Evidência no HEAD:**
  - src/services/authService.ts:16-23 (signIn) continua chamando supabase.auth.signInWithPassword direto, sem passar por check_login_lockout/record_failed_login
  - grep 'login_attempts\|reset_login_attempts\|check_login_attempt' em src/ (fora de types.ts) e supabase/functions/ = 0 ocorrências
  - Funções relacionadas (calculate_lockout_duration, record_failed_login, check_login_lockout, reset_login_attempts) continuam existindo só em migrations (ex.: 20251231133108_3cea05b9...sql), sem chamador

### M49. Validação Zod em 212/212 Edge Functions (body blindado)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 6 funcoes multipart continuam sem validacao Zod
  - 37/247 funcoes sem marcador de validacao de body
  - Gate audit:zod continua apenas informativo, nao bloqueia CI
  - Numero declarado (212/248) nao corresponde a nenhuma contagem real sobre o total real de 247 funcoes
- **Evidência no HEAD:**
  - find supabase/functions -mindepth 2 -maxdepth 2 -name index.ts \| wc -l = 247 funções (não 212 nem 248)
  - grep -lE 'validateInput\|safeParse\|\.parse\(\|GenericPayloadSchema' direto no index.ts: 182/247; faltam 65 nessa contagem simples
  - dessas 65, 28 na verdade validam via novo wrapper supabase/functions/_shared/envelope.ts:135 corpoValidado() (schema.safeParse interno, ex. supabase/functions/dashboard-stats/index.ts:22 usa corpoValidado+DashboardStatsSchema) — cobertura real ~210/247 (85%)

### M50. WebAuthn/passkey (passkey_credentials)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:61` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem GRANT explícito sobre passkey_credentials em migration
  - As 4 edge functions webauthn-* ainda sem withLogging nem Zod
  - authenticateWithPasskey ainda sem chamador — passkey não serve como login
  - Cadastro de passkey ainda só acessível a admin em /seguranca
- **Evidência no HEAD:**
  - grep 'GRANT._passkey_credentials' em supabase/migrations/_.sql: nenhum resultado
  - grep 'withLogging\|zod' nos 4 index.ts de webauthn-register-options, webauthn-register-verify, webauthn-auth-options, webauthn-auth-verify: 0 ocorrências em cada
  - src/hooks/useWebAuthn.ts:168-289 define e exporta authenticateWithPasskey, mas grep 'authenticateWithPasskey' em src/ só mostra a definição e o export no próprio hook — nenhum componente/página a chama

### M51. config.toml declara só project_id e migrate-helper verify_jwt=false

- **Fonte:** `docs/agentes/edge-functions.md:21-30` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - A recontagem direta do config.toml no HEAD dá 14 blocos [functions.*] com verify_jwt=false, não 13 como a evidência do item e o comentário do próprio config.toml (linha 6) afirmam — pequena imprecisão a conferir antes de usar o número em outro lugar
  - docs/agentes/edge-functions.md:21-30 ainda cita só 2 exceções (reorder-check, stock-alert) e a afirmação de 'config.toml declara só project_id e migrate-helper' está definitivamente desatualizada
- **Evidência no HEAD:**
  - supabase/config.toml (HEAD) NÃO tem mais [functions.migrate-helper]; supabase/functions/migrate-helper/index.ts foi deletado (git diff --diff-filter=D 1412962 HEAD)
  - Commit e8f9298 'fix(seguranca): remove edge function migrate-helper (expunha service_role)' confirma remoção por motivo de segurança
  - config.toml agora declara 13 funções com verify_jwt=false (alert-expiration, carrier-track, nfe-import, previsao-demanda, produtos-sync, reorder-check, safety-stock, scanner-ocr, send-email-alert, stock-alert, webauthn-auth-options, webauthn-auth-verify, webauthn-register-options, webauthn-register-verify), cada uma comentada como exigindo guarda em _shared/auth.ts

### M52. external-db-bridge recebe POST + JWT do usuário

- **Fonte:** `docs/ARCHITECTURE.md:142` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ainda sem restrição de método a POST no código
  - ainda não decodifica/valida o JWT no código da função (depende do gateway)
  - ainda sem chamador em src/, apesar de a doc descrever o fluxo
  - ainda sem withLogging
- **Evidência no HEAD:**
  - a função foi reescrita por completo: hoje é um endpoint de telemetria (actions emit_telemetry/query_telemetry/cleanup_telemetry), não mais um 'bridge' genérico — mas os mesmos problemas do achado antigo persistem no código novo
  - supabase/functions/external-db-bridge/index.ts:131-133: só trata OPTIONS (sem checar req.method === 'POST' para o resto, aceita qualquer verbo)
  - index.ts:140-144: lê req.json() e valida com GenericPayloadSchema (Zod), mas não lê header Authorization nem chama auth.getUser() em nenhum ponto do arquivo (grep 'Authorization\|getUser' no arquivo não retorna nada)

### M53. geo_whitelist

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:64` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nenhuma aplicação real do bloqueio geográfico em login ou edge function
  - sem GRANT explícito na migration (RLS cobre só INSERT/UPDATE/DELETE via policy, não documenta GRANT)
- **Evidência no HEAD:**
  - grep -rln 'geo_whitelist' em supabase/functions/ e src/ só acha src/hooks/useGeoWhitelist.ts e o types.ts gerado: nenhuma edge function nem fluxo de login consulta a tabela para aplicar bloqueio geográfico — continua sendo só cadastro
  - grep -rn 'GRANT._geo_whitelist' supabase/migrations/_.sql retorna vazio: ainda sem GRANT explícito em migration
  - CREATE TABLE em supabase/migrations/20251231131107_...sql:2 + ENABLE ROW LEVEL SECURITY:12 continuam válidos; políticas 'Admins can manage geo_whitelist' existem (duplicadas) em 20260404160244:88 e 20260404160950:81, ambas com has_role(auth.uid(),'admin')

### M54. ip_whitelist

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:64` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela continua sem CREATE TABLE em supabase/migrations/ (só policy e índice a referenciam)
  - Sem UI/hook de gestão
  - Sem aplicação/bloqueio por IP em login ou edge function
- **Evidência no HEAD:**
  - grep -i 'create table._ip_whitelist' em supabase/migrations/_.sql: zero resultados — ainda sem CREATE TABLE versionado
  - supabase/migrations/20260404160950_95e75722-21d6-45e5-8c81-c795d0514125.sql:89-95 — só CREATE POLICY 'Admins can manage ip_whitelist'
  - supabase/migrations/20260712221844_1c79c221-9294-4335-8f50-b4681a2570d2.sql:27 — só CREATE INDEX idx_ip_whitelist_created_by

### M55. Avaliação RLS: JWT inválido → 401

- **Fonte:** `docs/ARCHITECTURE.md:158-159` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Nenhuma evidência estática no repo (migration, policy ou código) comprova o comportamento de RLS para JWT inválido — depende do comportamento da plataforma Supabase/PostgREST em produção
- **Evidência no HEAD:**
  - supabase/config.toml agora tem comentário explicando o contrato de verify_jwt e 13 funções com verify_jwt=false, cada uma com guarda no código (_shared/auth.ts)
  - supabase/functions/metrics/index.ts:192 ainda devolve status 401 explicitamente no código para falha de auth
- **Contestação adversarial mudou o status:** A evidência citada não sustenta o título ('Avaliação RLS: JWT inválido → 401'). supabase/functions/metrics/index.ts:192 de fato devolve status 401 (confirmado), mas é autorização própria da função (checa Bearer METRICS_TOKEN ou JWT admin), não avaliação de RLS por JWT inválido. supabase/config.toml:3-16 (confirmado) documenta o contrato verify_jwt e lista 13 funções com verify_jwt=false, mas isso

### M56. Erro 401 para JWT inválido ou expirado

- **Fonte:** `docs/ARCHITECTURE.md:228` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - depende de request real contra o projeto Supabase para confirmar o 401 do gateway
- **Evidência no HEAD:**
  - supabase/functions/external-db-bridge/index.ts não contém nenhum 'status: 401' nem chamada a auth.getUser (grep no arquivo confirma); os únicos status explícitos são 400 (linhas 143,152,205) e 500 (linha 210)
  - a função não aparece em nenhum bloco [functions.*] de supabase/config.toml, então mantém verify_jwt=true padrão da CLI: o 401 para JWT inválido/expirado, se ocorrer, vem do gateway do Supabase antes do código rodar — continua dependendo de comportamento de plataforma, não verificável lendo só o repositório

### M57. JWT com expiração

- **Fonte:** `docs/SECURITY.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Expiração real do JWT permanece configuração do Supabase Cloud, não versionada no repo — NÃO VERIFICADO estaticamente
- **Evidência no HEAD:**
  - supabase/config.toml ainda não tem seção [auth] nem jwt_expiry — a expiração do JWT continua sendo configuração do Supabase Cloud, fora do repo
  - src/integrations/supabase/client.ts:20-21 — persistSession: true, autoRefreshToken: true, inalterado
  - supabase/functions/webauthn-auth-verify/index.ts (133 linhas, reescrito): não tem mais 'expires_in' nem emite token algum — a função agora exige sessão prévia via usuarioDaSessao() (linha 14) e só confirma o 2º fator (retorna {success, verified, newCounter} nas linhas 118-126), sem criar/expor sessão própria. A divergência antiga (expires_in: 3600 fixo) não existe mais nesse arquivo

### M58. RPCs retornam 401 via PostgREST com chave anônima; zero SECURITY DEFINER acessíveis a anon

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:42` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Estado real em produção (anon sem EXECUTE, event trigger de fato criado) só se prova consultando o banco — não verificável a partir do código
  - O próprio código da migration admite que o event trigger pode falhar silenciosamente por falta de privilégio de superusuário
  - scripts/db-audit/grants-baseline.json continua ausente do repositório; o gate de paridade de grants do db-manifesto.yml não tem baseline versionada
- **Evidência no HEAD:**
  - supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql:29-62 REVOKE EXECUTE FROM PUBLIC, anon por catálogo em toda função de public fora da allowlist; :67-72 ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC (best-effort)
  - supabase/migrations/20261130095000_SEC_anon_autoprotecao_funcoes.sql:21-27 registra que ALTER DEFAULT PRIVILEGES não tem efeito; :69-115 event trigger fechar_execute_anon_funcao_nova revoga anon em toda CREATE FUNCTION futura; :117+ bloco de prova
  - Também 20261129100000_SEC_revoke_anon_todas_funcoes.sql e 20261129150000_SEC_anon_preserva_privilegio_authenticated.sql

### M59. Rate limiter bloqueou 70/100 chamadas por trace

- **Fonte:** `.qa-report/execucao-final.md:21` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Resultado de execução registrado em relatório, não reproduzível estaticamente; a explicação por 'trace' continua sem suporte no código do limiter
- **Evidência no HEAD:**
  - .qa-report/execucao-final.md:21 — mesma frase ainda presente: 'Rate limiter travou 70/100 chamadas — comportamento esperado (proteção contra burst do mesmo trace)'
  - supabase/functions/_shared/rate-limit.ts: grep 'trace' continua vazio — o limiter ainda usa chave key+IP, sem conceito de trace_id
  - supabase/functions/calculate-kpis/index.ts e supabase/functions/dashboard-stats/index.ts: grep 'rateLimit\|429' continua vazio — nenhuma das duas edges citadas no relatório usa o limiter

### M60. TLS 1.3 (Cloudflare) / Supabase over TLS

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:65` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Depende de inspeção do endpoint em produção, fora do escopo desta auditoria
- **Evidência no HEAD:**
  - Configuração TLS é de infraestrutura externa (Cloudflare/Supabase), sem artefato no repo que a defina
  - scripts/apply_rls_helper.cjs:18 continua usando db.ookjbflsnoefnsixrspc.supabase.co:5432 sem sslmode explícito na URL (não executado, apenas lido)
