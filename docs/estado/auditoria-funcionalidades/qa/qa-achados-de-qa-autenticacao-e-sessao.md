# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Autenticacao e sessao

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 4                  | 3        | 6          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F093. F093 — Proteção contra força bruta sem chamador

- **Fonte:** `docs/qa/03-ACHADOS.md:953` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum fluxo de login chama check_login_lockout/record_failed_login/reset_login_attempts
  - AuthContext.signIn continua sem bloqueio progressivo
- **Evidência no HEAD:**
  - grep -rn 'record_failed_login\|check_login_lockout\|reset_login_attempts' --include=_.ts --include=_.tsx src/ supabase/functions/ (excluindo types.ts) → zero ocorrências neste HEAD
  - src/contexts/AuthContext.tsx:100-102 — signIn ainda chama supabase.auth.signInWithPassword direto, sem pré-check de lockout
  - supabase/functions/auth-login/index.ts:1-38 — a função existe e tem rate limit próprio em memória (rateLimit/RateLimitPresets.auth), mas não chama check_login_lockout/record_failed_login

### F094. F094 — 2FA/MFA nunca exigida no login; rota /2fa inalcançável

- **Fonte:** `docs/qa/03-ACHADOS.md:962` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - login nunca consulta getAuthenticatorAssuranceLevel()/needsMFAVerification() para desviar a /2fa
  - cadastro de MFA restrito a admin
- **Evidência no HEAD:**
  - grep -rn 'needsMFAVerification\|getAssuranceLevel\|needsMfa' src/ (fora de useMFA.ts) → zero chamadores
  - grep -rn "'/2fa'" src/ → só src/routes/publicRoutes.tsx:56 (declaração da rota, nenhum navigate até ela)
  - src/pages/Auth.tsx:45-56 e src/pages/auth/Login.tsx:38-49 — ambos chamam navigate("/") direto após signIn, sem checar nível de garantia

### F096. F096 — "Acesso Negado" falso: loading vira false antes do papel chegar

- **Fonte:** `docs/qa/03-ACHADOS.md:980` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - falha de rede/RLS na leitura de user_roles continua indistinguível de 'sem papel', travando em Acesso Negado sem retry automático
- **Evidência no HEAD:**
  - src/contexts/AuthContext.tsx:12,30 — novo estado `roleLoading`; linhas 34-45 (fetchUserData) e 58-70 (onAuthStateChange) setam roleLoading=true antes de buscar o papel e false no finally
  - src/components/auth/ProtectedRoute.tsx:14,16-22 — agora mostra spinner enquanto `loading \|\| (user && roleLoading)`, cobrindo a corrida descrita no achado
  - src/services/authService.ts:45-61 — getRole continua retornando `null` tanto para 'zero papel' quanto para erro de rede/RLS (catch genérico), sem distinguir os dois casos

### F097. F097 — Papel no frontend ignora o tenant

- **Fonte:** `docs/qa/03-ACHADOS.md:989` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - getRole continua sem selecionar/filtrar tenant_id; usuário com papéis distintos em tenants diferentes navega com o papel de maior poder em qualquer tenant no frontend
- **Evidência no HEAD:**
  - src/services/authService.ts:45-51 — getRole ainda faz `.from("user_roles").select("role").eq("user_id", userId)` sem nenhum filtro de tenant_id
  - src/utils/role.ts:8-20 — highestRole continua devolvendo o papel de maior prioridade entre todas as linhas, com o mesmo comentário admitindo o cenário multi-tenant ('Um usuario pode ter a mesma role em varios tenants... A UI mostra a de maior poder')

### F270. F270 — Nova senha sem política de senha nem exigência de sessão de recuperação

- **Fonte:** `docs/qa/03-ACHADOS.md:2801` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Página não valida a senha nova contra nenhuma política de complexidade
  - Página não verifica sessão de recuperação nem exige reautenticação
- **Evidência no HEAD:**
  - src/pages/auth/ResetPassword.tsx:18-30 — handleSubmit só compara 'password !== confirmPassword' e chama 'supabase.auth.updateUser({ password })'; nenhum import de schema/zod
  - src/components/auth/authSchema.ts:9-23 — 'signupSchema' com a política completa (8+ caracteres, maiúscula, minúscula, número, especial) continua existindo mas não é referenciado em ResetPassword.tsx
  - ResetPassword.tsx (101 linhas) não chama onAuthStateChange/PASSWORD_RECOVERY nem pede senha atual antes do updateUser

### F271. F271 — Falha no login com Google navega para "/" e volta para /auth sem explicação

- **Fonte:** `docs/qa/03-ACHADOS.md:2810` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta `return;` após o toast de erro em ambos os arquivos
- **Evidência no HEAD:**
  - src/pages/Auth.tsx:65-69: handleGoogleLogin faz toast de erro na linha 66 sem `return` e continua para `if (result.redirected) return;` (68) e `navigate("/")` (69), idêntico ao achado
  - src/pages/auth/Login.tsx:52-61: mesmo padrão, toast sem return seguido de navigate("/")

### F272. F272 — Logout não limpa o cache do TanStack Query

- **Fonte:** `docs/qa/03-ACHADOS.md:2819` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - AuthContext.signOut ainda não chama queryClient.clear()/removeQueries; cache do usuário anterior permanece até expirar (gcTime 10min, AppProviders.tsx:32)
  - QueryClient de AppProviders.tsx continua não exportado
- **Evidência no HEAD:**
  - src/lib/queryClient.ts não existe mais no HEAD (removido pelo commit 6fe1756 'chore: remove QueryClient duplicado... (E-189 lote A) #263'), eliminando o segundo QueryClient morto citado no achado
  - src/contexts/AuthContext.tsx:116-131 (signOut): nenhuma chamada a queryClient/clear/removeQueries; só zera user/session/profile/role em memória
  - src/components/common/AppProviders.tsx:29-44: o QueryClient real não é exportado (`const queryClient = ...` sem export), então AuthContext não tem como acessá-lo mesmo se quisesse

### F273. F273 — E-mail de login é enviado sem trim, embora o Zod já produza a versão limpa

- **Fonte:** `docs/qa/03-ACHADOS.md:2828` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - signIn continua recebendo loginEmail/loginPassword do state em vez de result.data.email/password já trimado pelo Zod
- **Evidência no HEAD:**
  - src/components/auth/authSchema.ts:4: loginSchema ainda usa z.string().trim().email(...), produzindo e-mail normalizado em result.data
  - src/pages/Auth.tsx:35-45: handleLogin descarta result.data e chama `signIn(loginEmail, loginPassword)` com o state cru (linha 45)

### F407. F407 - código morto na jornada de autenticação mantido ao lado do caminho vivo

- **Fonte:** `docs/qa/03-ACHADOS.md:4254` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - authService.signIn, AuthContext.signUp, useRefreshToken.ts, PermissionGuard.tsx, AuthGuard.tsx, RoleGuard.tsx, withAuth.tsx continuam sem uso — apagar em PR de chore
  - Decidir com o dono se /auth/verify-email e /unauthorized ganham uso real ou saem das rotas
- **Evidência no HEAD:**
  - src/lib/queryClient.ts foi REMOVIDO — confirmado pela ausência do arquivo e por src/lib/**tests**/cache-unico.test.ts:26 que faz expect(existsSync('src/lib/queryClient.ts')).toBe(false)
  - src/hooks/usePermission.ts (hook standalone) também foi REMOVIDO (arquivo não existe mais)
  - src/services/authService.ts:16-23 (signIn) ainda sem nenhum chamador em src/ (grep 'authService.signIn' vazio) — login real continua via supabase direto em AuthContext.tsx:100-103
