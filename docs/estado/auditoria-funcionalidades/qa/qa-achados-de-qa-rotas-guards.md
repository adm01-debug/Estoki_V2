# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — rotas-guards

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 2                  | 1        | 12         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F071. F071 — EXECUTE de has_role() revogado de authenticated, policy de user_roles ainda depende dela

- **Fonte:** `docs/qa/03-ACHADOS.md:742` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança media
- **O que falta:**
  - Falta GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated em migration nova (append-only)
  - Confirmação do erro 42501 em runtime é NÃO VERIFICÁVEL sem acesso ao banco de produção
- **Evidência no HEAD:**
  - supabase/migrations/20260619201509_d5557536-26d7-4286-828b-8e84c1ec773d.sql:1-7 — REVOKE EXECUTE ON FUNCTION public.has_role(...) FROM authenticated, anon, PUBLIC; GRANT ... TO service_role (único grant a has_role após este ponto)
  - grep -n 'GRANT EXECUTE._has_role' supabase/migrations/_.sql no HEAD mostra só 3 arquivos, todos anteriores ao revoke de 201509 (nenhum GRANT a authenticated depois dele)
  - supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql:33 e 20261129150000_SEC_anon_preserva_privilegio_authenticated.sql:57 colocam 'has_role' na lista `publico` excluída da varredura — nunca re-concedem EXECUTE a authenticated para has_role

### F247. F247 — 47 das 78 rotas autenticadas sem exigência de papel

- **Fonte:** `docs/qa/03-ACHADOS.md:2571` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma camada de rota-pai por papel foi introduzida; guard continua caso a caso
- **Evidência no HEAD:**
  - grep -c allowedRoles src/routes/wmsRoutes.tsx src/routes/featureRoutes.tsx → 5 e 5 ocorrências, contra 89 e 79 `<Route` respectivamente — maioria das rotas sem allowedRoles
  - src/routes/wmsRoutes.tsx:266-273 rota `ajustes` sem ProtectedRoute/allowedRoles (exemplo citado no achado)
  - src/components/layout/AppLayout.tsx segue sendo o único portão comum de sessão (não de papel)

### F248. F248 — /ajustes sem guard e SELECT de ajustes_estoque fechado ao operador

- **Fonte:** `docs/qa/03-ACHADOS.md:2581` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Rota ajustes continua sem allowedRoles
  - Falta policy de SELECT USING (auth.uid() = operador_id) ou remoção do .select().single() no insert
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:266-273 — path="ajustes" → AjustesEstoque, sem <ProtectedRoute>
  - src/hooks/useAdjustments.ts:63-65 — `.insert([...]).select().single()` ainda presente no insert
  - grep -rn ajustes_estoque supabase/migrations/*.sql \| grep -i CREATE POLICY → só existem 'Ajustes são visíveis para admins e supervisores' (SELECT) e 'Qualquer operador autenticado pode criar pedido de ajuste' (INSERT com operador_id=auth.uid()); nenhuma policy de SELECT para o próprio operador foi adicionada (checado inclusive em supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql,

### F249. F249 — 2FA cadastrado mas nenhum fluxo de login exige o segundo fator

- **Fonte:** `docs/qa/03-ACHADOS.md:2591` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum desvio pós-login para /2fa quando há fator MFA cadastrado
  - MFASettings continua só acessível em /seguranca (admin)
- **Evidência no HEAD:**
  - grep -rn "/2fa" src/ → única ocorrência em src/routes/publicRoutes.tsx:56 (declaração da rota, sem sessão exigida)
  - src/pages/Auth.tsx:54 e :69 `navigate("/")`; src/pages/auth/Login.tsx:22,47,61 `navigate("/")` — login vai direto à raiz, sem checar AAL
  - grep -in "mfa\|aal\|enroll\|challenge" src/pages/Auth.tsx src/pages/auth/Login.tsx src/contexts/AuthContext.tsx → nenhuma ocorrência

### F386. F386 — O menu mostra a qualquer papel 20 itens cujas rotas exigem admin ou supervisor, e a busca da sidebar vaza os itens de Administração

- **Fonte:** `docs/qa/03-ACHADOS.md:4028` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Campo roles não adicionado a NavItem
  - Não existe função única visibleNavItems(role) usada por menu/busca/favoritos
  - src/config/menu.ts não foi revisado nesta verificação
- **Evidência no HEAD:**
  - src/components/layout/sidebar/sidebarNavData.ts:43-49 — interface NavItem sem campo `roles?: AppRole[]`
  - src/components/organisms/layout/Sidebar.tsx:57-59 ainda `const allItems = getAllNavItems(); const filteredItems = searchQuery ? allItems.filter(...) : [];` sem nenhum filtro por papel
  - src/components/organisms/layout/Sidebar.tsx:171 ainda `{userRole === "admin" && (` é o único ponto que filtra a seção Administração; getAllNavItems() (sidebarNavData.ts:180-186) continua concatenando sidebarAdminItems sem checagem de papel para a busca

### F387. F387 — Cinco rotas de administração não têm nenhuma entrada na interface — só existem para quem digitar a URL

- **Fonte:** `docs/qa/03-ACHADOS.md:4038` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Os 5 destinos continuam ausentes de sidebarAdminItems/qualquer menu
  - Não existe rota índice /admin
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:27,39,51,123,183 confirmam as rotas vivas: admin/saude-backend, admin/circuit-breakers, admin/api, admin/auditoria-critica, admin/telemetria
  - grep -rn de cada um dos 5 caminhos em src excluindo src/routes/ retorna zero ocorrências — nenhuma entrada de UI
  - src/components/layout/sidebar/sidebarNavData.ts:162-170 — sidebarAdminItems hoje tem 9 itens (cresceu desde o achado: ganhou /admin/automacoes, /admin/observabilidade, /admin/funcionalidades), mas nenhum dos 5 caminhos do achado foi adicionado

### F388. F388 — Os três sistemas de autorização do front: dois estão mortos e um deles quebra qualquer rota que o adote

- **Fonte:** `docs/qa/03-ACHADOS.md:4048` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - src/guards/, src/hoc/withAuth.tsx e src/middleware/index.ts continuam sem remoção
- **Evidência no HEAD:**
  - src/guards/ ainda contém AuthGuard.tsx, PermissionGuard.tsx, RoleGuard.tsx, index.ts; grep por @/guards, AdminGuard, SupervisorGuard, OperatorGuard em src/tests fora de src/guards/ retorna zero
  - src/hoc/withAuth.tsx continua sem consumidor fora do próprio barrel src/hoc/index.ts
  - grep por @/middleware retorna zero consumidores

### F389. F389 — canAccess sem hierarquia convive com hasRole hierárquico no mesmo contexto

- **Fonte:** `docs/qa/03-ACHADOS.md:4058` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum comentário explicando que hasRole é só para UI
  - hasRole não delega para canAccess
- **Evidência no HEAD:**
  - src/contexts/AuthContext.tsx:157-158 ainda `const hierarchy: Record<AppRole, number> = { operador: 1, supervisor: 2, admin: 3 }; return hierarchy[role] >= hierarchy[requiredRole];` dentro de hasRole
  - src/contexts/AuthContext.tsx:161 canAccess continua por inclusão exata (allowedRoles.includes(role))
  - src/components/auth/ProtectedRoute.tsx:28 ainda usa `canAccess(allowedRoles)`, sem comentário distinguindo as duas semânticas

### F390. F390 — O link profundo é perdido no login: ninguém preenche o parâmetro redirectTo que a tela de login lê

- **Fonte:** `docs/qa/03-ACHADOS.md:4068` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - AppLayout.tsx:58 e ProtectedRoute.tsx:25 não incluem ?redirectTo=... no Navigate
- **Evidência no HEAD:**
  - src/pages/Auth.tsx:27-28 ainda lê `const redirectTo = params.get("redirectTo") \|\| "/"; navigate(redirectTo, { replace: true });`
  - src/components/layout/AppLayout.tsx:58 ainda `if (!user) return <Navigate to="/auth" replace />;` sem passar redirectTo
  - src/components/auth/ProtectedRoute.tsx:25 ainda `return <Navigate to="/auth" replace />;` idêntico, sem redirectTo

### F391. F391 — Smoke de rotas cobre só 29/86 rotas e nenhum teste unitário cobre ProtectedRoute/guard

- **Fonte:** `docs/qa/03-ACHADOS.md:4078` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - ROUTES não cobre wmsRoutes nem a maioria de featureRoutes
  - Nenhum teste unitário de ProtectedRoute com papéis permitido/negado/sem usuário
  - Nenhum teste de inventário de allowedRoles por rota admin
- **Evidência no HEAD:**
  - tests/e2e/routes-smoke.spec.ts:12-46 — array ROUTES lista exatamente 29 caminhos (7 públicas + 4 layout + 9 analytics + 9 admin), igual ao achado; wmsRoutes (26 rotas) e quase todo featureRoutes (ex.: /ajustes, /import-export, /clientes, /pedidos) seguem fora
  - tests/e2e/routes-smoke.spec.ts:98-101 — `const errorBoundary = page.locator(...); await expect(errorBoundary).toHaveCount(0);` é a única asserção de conteúdo; não distingue tela renderizada de 'Acesso Negado'
  - Busquei teste de ProtectedRoute: `grep -rln "ProtectedRoute" src --include=*.test.*` e `find src -path "*__tests__*" -iname "*protected*"` não retornaram nada — nenhum teste unitário cobre src/components/auth/ProtectedRoute.tsx

### F427. F427 — src/constants/routes.ts com caminhos que não existem

- **Fonte:** `docs/qa/03-ACHADOS.md:4461` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - constantes INVENTARIO, TROCAS, NOT_FOUND, ERROR, MAINTENANCE continuam incorretas/inexistentes e sem uso, mesmo o arquivo não sendo mais totalmente morto
- **Evidência no HEAD:**
  - `grep -rn "constants/routes" src/` agora retorna 2 importadores: src/hooks/usePasswordResetRequests.ts:4 e src/pages/auth/ForgotPassword.tsx:10 — o arquivo deixou de ser morto (usam ROUTES.RESET_PASSWORD, que está correto e corresponde a src/routes/publicRoutes.tsx `/auth/reset-password`)
  - mas src/constants/routes.ts:12 `INVENTARIO: "/inventario-ciclico"` ainda diverge da rota real `inventario` (src/routes/wmsRoutes.tsx:176), e :14 `TROCAS: "/trocas-devolucoes"` diverge de `trocas` (src/routes/analyticsRoutes.tsx:107); `grep -rn "\"/404\"\|\"/error\"\|\"/maintenance\"" src/routes/*.tsx src/App.tsx` não retorna nada — essas três rotas continuam inexistentes

### F428. F428 — Prefetch de rota por hover cobre só 18 dos destinos do menu

- **Fonte:** `docs/qa/03-ACHADOS.md:4471` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Derivar o mapa de prefetch da mesma fonte das rotas, ou completar routeImports para os destinos de maior tráfego do menu (sidebarNavData.ts).
- **Evidência no HEAD:**
  - src/lib/prefetch.ts: routeImports ainda tem 18 entradas (`grep -c "=>.*import("`), com retorno silencioso em `if (!loader) return;`
  - src/components/layout/sidebar/sidebarNavData.ts (sidebarNavData.ts mudou de pasta, de organisms/layout para layout/sidebar) tem 76 `path:` — proporção de cobertura piorou (18/76 vs 18/72 citado)
  - src/components/organisms/layout/Sidebar.tsx:52,117,141,156,168,182,196 ainda chama `onHover={preloadRoute}` via useRoutePreload

### F429. F429 — Rotas públicas sem RouteErrorBoundary

- **Fonte:** `docs/qa/03-ACHADOS.md:4481` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Envolver os 7 elements de src/routes/publicRoutes.tsx em <RouteErrorBoundary>, igual ao padrão de src/routes/adminRoutes.tsx.
- **Evidência no HEAD:**
  - src/routes/publicRoutes.tsx:1-70: as 7 rotas (Auth, Login, ForgotPassword, ResetPassword, VerifyEmail, TwoFactorAuth, Unauthorized) continuam só com `<Suspense fallback={<LoadingFallback />}>`, `grep -c "RouteErrorBoundary" src/routes/publicRoutes.tsx` = 0
  - src/routes/adminRoutes.tsx:5,29,35 confirma que o padrão RouteErrorBoundary continua em uso nas rotas autenticadas, só não foi replicado nas públicas
