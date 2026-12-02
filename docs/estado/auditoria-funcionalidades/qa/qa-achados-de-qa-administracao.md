# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Administracao

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 3                  | 3        | 7          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F002. F002 — Mudança de papel não entra na auditoria; aba 'Ações Críticas' filtra ações nunca emitidas

- **Fonte:** `docs/qa/03-ACHADOS.md:37` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum trigger em public.user_roles grava role_grant/role_revoke em audit_log
  - handleAssignRole (UsersPage.tsx:110-151) não registra a troca de papel na auditoria
  - Aba 'Ações Críticas' (AuditoriaCriticaPage.tsx:34-46) continua filtrando ações que nenhum emissor produz
- **Evidência no HEAD:**
  - src/pages/admin/UsersPage.tsx:110-150 (handleAssignRole, já corrigida para F001) não chama auditService, useAuditLog nem supabase.rpc('log_audit_event') em nenhum ponto.
  - grep -rn 'role_change\|role_grant\|role_revoke' src/ só retorna src/pages/admin/AuditoriaCriticaPage.tsx:39-41 (lista de filtro CRITICAL_ACTIONS); nenhum emissor dessas strings existe em src/.
  - grep -rl 'user_roles' supabase/migrations/ (24 arquivos) não contém nenhum 'CREATE TRIGGER' associado a user_roles nem inserção em audit_log a partir dela.

### F005. F005 — /admin/simulacao disparava até 2000 chamadas reais de escrita com a chave anônima

- **Fonte:** `docs/qa/03-ACHADOS.md:64` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Cenários de escrita (gerar-desafios-diarios, nfe-import xml, export-data) continuam entre os 10 cenários cicláveis até 2000x (SimulationPage.tsx:39-65,97)
  - Sem confirmação explícita digitando o alvo/URL do projeto antes de disparar (SimulationPage.tsx:156-195)
- **Evidência no HEAD:**
  - src/pages/admin/SimulationPage.tsx:25-30 — agora usa supabase.auth.getSession() e Authorization: Bearer <access_token da sessão>, só cai para a anon key se não houver sessão (TOKEN = sessao.session?.access_token ?? SUPABASE_KEY). Corrige o ponto 'autenticando com a chave anônima' do achado.
  - src/pages/admin/SimulationPage.tsx:39-65 — a lista de cenários ainda inclui 'gerar-desafios-diarios' (grava desafios), 'nfe-import' com xml_content real e 'export-data' — funções de escrita continuam no simulador de stress.
  - Nenhum campo de confirmação com a URL do projeto escrita pelo usuário antes de disparar (grep no arquivo não encontra input de confirmação).

### F075. F075 — Nenhuma proteção contra remover/rebaixar o último admin

- **Fonte:** `docs/qa/03-ACHADOS.md:791` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta trigger BEFORE DELETE/UPDATE em public.user_roles bloqueando zerar o último admin do tenant
  - Falta bloqueio na UI para o usuário logado alterar o próprio papel
- **Evidência no HEAD:**
  - grep -rniE 'ultimo admin\|last_admin\|último admin\|BEFORE DELETE\|BEFORE UPDATE ON public.user_roles' supabase/migrations/*.sql no HEAD → nenhum resultado (sem trigger de proteção)
  - src/pages/admin/UsersPage.tsx:110-151 (handleAssignRole) insere o novo papel e depois faz `.from('user_roles').delete().eq('user_id', roleUser.id).neq('role', selectedRole)` sem checar se roleUser.id é o próprio usuário logado nem quantos admins restam

### F076. F076 — Trilha de auditoria sem IP, user-agent e e-mail

- **Fonte:** `docs/qa/03-ACHADOS.md:800` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma captura de IP/user-agent no servidor (edge function lendo headers) foi adicionada
  - UI/export continuam prometendo colunas que o banco não preenche de verdade
- **Evidência no HEAD:**
  - src/hooks/useAuditLog.ts:27-29 ainda monta user_email, user_agent (navigator.userAgent) e ip_address:'client-side'
  - src/services/auditService.ts:82-97 — log() chama supabase.rpc('log_audit_event', {...}) repassando só 7 parâmetros (p_action, p_entity_type, p_entity_id, p_entity_label, p_old_values, p_new_values, p_metadata); user_email/user_agent/ip_address continuam descartados antes da RPC
  - src/pages/admin/AuditLogPage.tsx:65-69 e :276 — export CSV e detalhe ainda expõem coluna 'IP' (ip_address) e usuário (user_email) que chegam vazios do banco

### F077. F077 — /admin/auditoria preso em 100 eventos, filtros e paginação não ligados

- **Fonte:** `docs/qa/03-ACHADOS.md:809` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Ligar setFilters aos controles de filtro/paginação (auditService.getAll já aceita)
  - Mover a busca por usuário para o servidor
  - Adicionar onClick de refetch ao botão Atualizar
- **Evidência no HEAD:**
  - src/pages/admin/AuditLogPage.tsx:53 — `const [filters, setFilters] = useState({ page: 1, pageSize: 100 })` continua fixo
  - grep -n 'setFilters' src/pages/admin/AuditLogPage.tsx no HEAD só retorna a linha da declaração (53) — setFilters nunca é chamado em nenhum handler de filtro/paginação
  - src/pages/admin/AuditLogPage.tsx:76-86 — filteredLogs ainda filtra em memória apenas o lote de 100 já carregado (busca por user_email/entity_type/action/entity_id)

### F078. F078 — Admin de um tenant vê/promove usuários de outro tenant (profiles sem isolamento)

- **Fonte:** `docs/qa/03-ACHADOS.md:818` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta policy RESTRICTIVE por tenant em public.profiles (mesmo padrão da Fase 2/3b)
  - Falta filtrar a listagem de UsersPage pelo tenant efetivo
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:16 lista profiles como explicitamente fora do isolamento por tenant
  - `grep -rln 'ON public.profiles' supabase/migrations/*.sql` no HEAD não mostra nenhuma migration das fases WMS-9 (as mais recentes tocando profiles são de 2026-05/07, anteriores ao trabalho de tenant isolation de 2026-11-22)
  - src/pages/admin/UsersPage.tsx:64 — fetchUsers continua com `supabase.from('profiles').select('*')` sem filtro de tenant

### F079. F079 — Admin vê 'Acesso Negado' ao recarregar /admin, sem retry em falha

- **Fonte:** `docs/qa/03-ACHADOS.md:827` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Nenhum estado 'erro ao carregar papel' distinto de 'acesso negado' em AuthContext/ProtectedRoute
  - Sem botão de retry na tela de Acesso Negado (ProtectedRoute.tsx:28-43)
- **Evidência no HEAD:**
  - src/contexts/AuthContext.tsx:40-80 — agora existe roleLoading separado de loading; onAuthStateChange chama setRoleLoading(true) antes de fetchUserData e o finally de fetchUserData põe roleLoading(false)
  - src/components/auth/ProtectedRoute.tsx:16 — `if (loading \|\| (user && roleLoading))` mostra o spinner em vez de 'Acesso Negado' enquanto o papel ainda não resolveu, cobrindo o flash do F5
  - src/contexts/AuthContext.tsx:42-44 (fetchUserData catch) — em erro, retorna {profile:null, role:null} e só faz logger.error, sem expor nenhum estado de 'erro ao carregar papel'

### F080. F080 — 'Limpar +7d' apaga telemetria sem confirmação e sem registro

- **Fonte:** `docs/qa/03-ACHADOS.md:836` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta AlertDialog de confirmação antes de handleCleanup
  - Falta registrar a exclusão em audit_log (action='delete', entity_type='query_telemetry')
- **Evidência no HEAD:**
  - src/pages/admin/AdminTelemetriaPage.tsx:361-363 — botão 'Limpar +7d' chama handleCleanup diretamente no onClick, sem AlertDialog
  - src/pages/admin/AdminTelemetriaPage.tsx:134-146 — handleCleanup executa `supabase.from('query_telemetry').delete().lt('created_at', threshold)` direto, sem nenhuma chamada a audit_log/log_audit_event no arquivo

### F081. F081 — /admin/integracoes não persiste credenciais

- **Fonte:** `docs/qa/03-ACHADOS.md:845` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma tabela com RLS para persistir credencial cifrada
  - Nenhum secret de edge function associado às 6 integrações
  - Recarregar a página apaga tudo (useState local, sem persistência)
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:88-92 — creds/testing/results continuam useState local, sem leitura nem escrita em tabela ou secret
  - src/pages/admin/IntegrationsPage.tsx:116-138 — handleTest só invoca a function de teste; nenhum botão 'Salvar' no arquivo
  - src/pages/admin/IntegrationsPage.tsx:163-173 — Badge 'Ativo' deriva de results[def.kind] (estado da sessão), não de estado persistido

### F262. F262 — Cinco rotas de admin sem link na navegação

- **Fonte:** `docs/qa/03-ACHADOS.md:2729` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - admin/saude-backend, admin/circuit-breakers, admin/api, admin/auditoria-critica e admin/telemetria continuam só alcançáveis digitando a URL
- **Evidência no HEAD:**
  - src/components/layout/sidebar/sidebarNavData.ts:162-171 — sidebarAdminItems agora tem 9 itens (usuarios, roles, configuracoes, auditoria, integracoes, automacoes, simulacao, observabilidade, funcionalidades); 3 desses (automacoes, observabilidade, funcionalidades) foram adicionados desde o achado
  - src/routes/adminRoutes.tsx:27,39,51,123,183 — rotas 'admin/saude-backend', 'admin/circuit-breakers', 'admin/api', 'admin/auditoria-critica' e 'admin/telemetria' continuam existindo
  - grep por esses 5 paths fora de adminRoutes.tsx em src/ não retorna nenhum link de navegação (apenas uso interno em AuditoriaCriticaPage.tsx como queryKey, não como rota)
