# Plano de 190 etapas (front-end e contratos) — F7 · Administração, permissões e segurança da aplicação (E-163 → E-169)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 3        | 1          | 0                |

Etapas de `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md` cuja ação ou aceite **não** está implementada no HEAD.

### E-163. E-163 Gestão de usuários: implementar ou remover a tela

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:437` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 'Convidar Usuário' sem handler/edge function de convite
  - 'Editar' e 'Desativar' sem handler; status sempre 'ativo'
  - sem Edge Function admin-invite-user nem userAdminService.ts
  - select sem .limit(500)/.range()
- **Evidência no HEAD:**
  - src/pages/admin/UsersPage.tsx:117-150 (lido): `handleAssignRole` agora faz insert/delete real em `user_roles` com toast de erro — 'Alterar Cargo' funcional
  - src/pages/admin/UsersPage.tsx:198-201: botão 'Convidar Usuário' continua sem `onClick`
  - src/pages/admin/UsersPage.tsx:264,273-275: itens 'Editar' e 'Desativar' do DropdownMenu continuam sem `onSelect`/handler

### E-166. E-166 Segurança: remover controles que não fazem nada

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:443` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - 'Encerrar Todas' em ActiveSessions.tsx continua um toast falso; a edge function auth-session-revoke existe mas é um stub sem chamador e sem revogação real
  - SecurityAlerts.tsx: 4 switches de alerta + switch de e-mail continuam sem persistência/handler real
- **Evidência no HEAD:**
  - src/components/security/ActiveSessions.tsx:58-60: `handleRevokeAll` ainda só faz `toast.info("Funcionalidade de revogar sessões será implementada em breve")`; botão 'Encerrar Todas' continua sem efeito real
  - supabase/functions/admin-revoke-sessions não existe (`ls` falhou)
  - src/components/security/SecurityAlerts.tsx:82-105,133-139,153: os 4 `alertSettings` (linhas 82-105) ainda têm `enabled` fixo (true/true/true/false) e o `<Switch checked={setting.enabled}>` (linha 139) continua sem `onCheckedChange`; o switch de e-mail (linha 153) também é `checked={true}` fixo sem handler. Só o switch de push (linhas 178-181) ganhou `onCheckedChange={handleTogglePush}`

### E-168. E-168 Ferramentas admin que agem em produção sem confirmação

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:447` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum AlertDialog de confirmação em SimulationPage.tsx nem em AdminTelemetriaPage.tsx
  - limpeza de telemetria continua direto do cliente, sem Edge Function/pg_cron
- **Evidência no HEAD:**
  - src/pages/admin/SimulationPage.tsx:97,186: `total = Math.min(Math.max(count, 1), 2000)` ainda permite até 2000 chamadas reais; botão 'Iniciar Simulação' (linha 186) chama `runSimulation` direto no `onClick`, sem nenhum `AlertDialog` de confirmação
  - src/pages/admin/SimulationPage.tsx:39-65: cenários continuam incluindo nfe-import, export-data e gerar-desafios-diarios (não restringiu a funções idempotentes/health)
  - src/pages/admin/AdminTelemetriaPage.tsx:134-146,361-362: `handleCleanup` deleta direto `query_telemetry` com `created_at < 7 dias`; botão 'Limpar +7d' (linha 361) chama `onClick={handleCleanup}` sem `AlertDialog` nem contagem prévia; não há Edge Function/pg_cron para essa limpeza

### E-169. E-169 Permissões, auditoria e redefinição de senha

- **Fonte:** `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md:449` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - usePermissions.ts sem .limit(500) e sem estado de erro exposto
  - PermissionsManager.tsx não checa se quem está logado é admin, só o papel sendo editado
  - AuditoriaCriticaPage.tsx: aba de Eventos de XP ainda esconde erro como 'nenhum registro'
  - src/guards/RoleGuard.tsx não foi removido e continua sem uso
  - ResetPassword.tsx sem authSchema/zod, sem PasswordStrengthMeter, erro genérico fixo
- **Evidência no HEAD:**
  - src/hooks/usePermissions.ts:35-50: `fetchPermissions` continua com `select("*")` sem `.limit()` em `permissions` e `role_permissions`, e o erro só vai para `console.error` em DEV — nenhum estado de erro é exposto no retorno do hook (ver `return` em linhas 197-221, sem campo `error`)
  - src/components/security/PermissionsManager.tsx:100,108,119: a edição ainda só é bloqueada quando `selectedRole === "admin"` (o papel que está sendo editado), não quando quem está logado não é admin; `src/components/security/AccessControl.tsx:251` renderiza `<PermissionsManager />` sem nenhum `isAdmin`/guard adicional — a única proteção é a rota `/seguranca` com `ProtectedRoute allowedRoles={["admi
  - src/pages/admin/AuditLogPage.tsx:54,191: hook `useAuditLog` expõe `isError` e a página agora renderiza um estado de erro — corrigido
