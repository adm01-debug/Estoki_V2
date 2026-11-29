# Auditoria de mudança — commit 1412962 → HEAD 37217c6 (28/11/2026)

Reverificação cética de 10 achados do relatório de QA (`rv_D.json`) que a análise automática marcou
como tendo mudado de status entre o commit `1412962` e o HEAD `37217c6`. Cada item foi reaberto no
HEAD e, quando necessário, comparado com `git show 1412962:<arquivo>`. Critério de "implementado":
AGENTS.md (integração ponta a ponta, sem mock/hardcode/TODO).

## idx 102 — Hooks de hardware mockados (useCarrierIntegration, useWeightScale, useRFID)

**Veredito: implementado** (mudou: melhorou — os mocks foram removidos, não substituídos por versão real)

- `src/hooks/useCarrierIntegration.ts`, `src/hooks/useWeightScale.ts`, `src/hooks/useRFID.ts` não
  existem no HEAD 37217c6 (`ls` confirma "No such file or directory").
- Nos três, `git show 1412962:<arquivo>` retorna conteúdo (hooks existiam e eram mockados: ex.
  `useWeightScale` e `useRFID` tinham `import { toast } from "sonner"` e estado local simulado, sem
  nenhuma integração real de hardware).
- `git log --oneline -- <os três arquivos>` aponta `beb469c` "fix: apaga hooks simulados, remove
  leitura falsa da balanca e usa a fila real de armazenagem (E-161) (#235)" como o commit que os
  removeu, 2026-11-23 — após `1412962` (19/11).
- Busca ampla por `carrier|weightscale|rfid` em `src/**/*.ts(x)` não encontra nada que reintroduza os
  hooks mockados; os únicos resultados são `src/types/carrier.ts`, `src/components/wms/CarrierLogo.tsx`,
  `src/lib/schemas/carrierSchema.ts` e afins — tipos/esquemas de integração de transportadora real
  (via `src/pages/IntegracaoTransportadoras.tsx`), não os hooks de hardware simulado.

Sem lacuna: o defeito (hook mockado e sem uso) foi eliminado por remoção do código morto, o que
satisfaz o critério de "implementado" para um achado de QA.

## idx 103 — Páginas órfãs com botões inertes (ProductsPage, AuditLogs)

**Veredito: implementado** (mudou: melhorou)

- `src/pages/products/` não existe no HEAD (pasta inteira removida); `git show
  1412962:src/pages/products/ProductsPage.tsx` mostra que o arquivo existia no commit de referência.
- `src/pages/admin/AuditLogs.tsx` não existe no HEAD; `git show 1412962:src/pages/admin/AuditLogs.tsx`
  confirma que existia. Os nomes atuais em `src/pages/admin/` são `AuditLogPage.tsx` e
  `AuditoriaCriticaPage.tsx` (arquivos diferentes, não o antigo `AuditLogs.tsx`).
- `git log --oneline --all --diff-filter=D -- src/pages/products/ProductsPage.tsx
  src/pages/admin/AuditLogs.tsx` aponta um único commit, `50bad1a` "docs: FRONT-01 executado - 34
  paginas orfas removidas com prova byte-a-byte (#134)".

Lacuna: nenhuma — as páginas órfãs e os botões inertes citados foram removidos do repositório.

## idx 105 — /admin/configuracoes: "Salvar Alterações" só mostrava toast

**Veredito: implementado** (mudou: melhorou)

- `src/pages/admin/SettingsPage.tsx:45-64` (`useEffect`) carrega settings reais via
  `supabase.from("system_settings").select("value").eq("key","wms_config").maybeSingle()`.
- `src/pages/admin/SettingsPage.tsx:66-90` (`handleSave`) persiste via
  `supabase.from("system_settings").upsert({ key: "wms_config", value: settings }, { onConflict:
  "tenant_id,key" })`, com tratamento de erro e toast de sucesso/erro reais.
- `src/pages/admin/SettingsPage.tsx:140-144, 182-186, 197-201, 210-214` — `Input`/`Switch` controlados
  por `value`/`checked` + `onChange`/`onCheckedChange` que chamam `set(...)`, refletindo e alterando o
  estado real (não mais decorativos).
- `supabase/migrations/20261123080000_WMS_system_settings.sql` cria `public.system_settings` com
  `ENABLE ROW LEVEL SECURITY`, políticas `system_settings_select/insert/update` e `tenant_isolation`
  (checagem por `effective_tenant_id()`/`has_role(auth.uid(),'admin')`), `GRANT ALL ... TO
  authenticated` e `GRANT SELECT ... TO anon` — DDL completo (tabela + RLS + policy + grant).
- `git log --oneline -- src/pages/admin/SettingsPage.tsx` tem `10c0fd8` "fix(admin): role demotion
  funcional + settings persistente - REGRA 8 DDL (F001/F004) (#193)" como o commit da mudança.

Lacuna: nenhuma para este item específico (ver idx 106/107 para partes da mesma página ainda
incompletas).

## idx 106 — /admin/configuracoes: "Limpar Cache Global" e "Resetar Operações" sem ação

**Veredito: parcial** (mudou: melhorou)

- `src/pages/admin/SettingsPage.tsx:265-275` — os dois botões agora têm `disabled` explícito
  (`<Button variant="destructive" size="sm" disabled>Limpar Cache Global</Button>` e `<Button
  variant="outline" size="sm" className="border-red-500/20 text-red-500" disabled>Resetar
  Operacoes</Button>`), com texto de aviso em `277-279`: "Ações críticas disponíveis após confirmação
  dupla (em desenvolvimento)."

Lacuna: os botões deixaram de parecer clicáveis sem fazer nada (o engano original foi corrigido), mas
a funcionalidade de fato (limpar cache / resetar operações com confirmação dupla) continua sem
implementação — nenhum handler, nenhuma edge function ou RPC associada.

## idx 107 — /admin/configuracoes: abas "Avisos" e "Segurança" abrem vazias

**Veredito: parcial** (mudou: melhorou)

- `src/pages/admin/SettingsPage.tsx:220-232` (`TabsContent value="notificacoes"`) mostra um `Card`
  "Avisos e Notificações" com o texto "Configurações de notificação disponíveis em breve." (não mais
  vazio).
- `src/pages/admin/SettingsPage.tsx:234-246` (`TabsContent value="seguranca"`) mostra um `Card`
  "Segurança" com "Configurações de segurança disponíveis em breve."

Lacuna: as abas não ficam mais em branco (o bug de UI vazia foi corrigido), mas nenhuma configuração
de notificação ou de segurança está de fato implementada — são placeholders.

## idx 108 — /admin/usuarios: "Convidar Usuário" e menu Editar/Desativar sem ação; status fixo

**Veredito: parcial** (mudou: melhorou)

- `src/pages/admin/UsersPage.tsx:204-207` — `<Button>` "Convidar Usuário" continua sem `onClick`.
- `src/pages/admin/UsersPage.tsx:263-265` — `DropdownMenuItem` "Editar" continua sem `onSelect`.
- `src/pages/admin/UsersPage.tsx:273-275` — `DropdownMenuItem` "Desativar" continua sem `onSelect`.
- `src/pages/admin/UsersPage.tsx:80` — `fetchUsers()` ainda fixa `status: "ativo" as const` para todo
  usuário; `249-253` sempre renderiza "Ativo" com `CheckCircle2`.
- Novidade real: `src/pages/admin/UsersPage.tsx:266-271` — "Alterar Cargo" agora tem
  `onSelect={() => openRoleDialog(user)}` e abre um `Dialog` (`295-326`) cujo `handleAssignRole`
  (`110-151`) insere o novo papel em `user_roles` antes de remover os antigos (ordem seguindo
  comentário F001 no próprio código) — persistência real, não mock.
- `git log --oneline -- src/pages/admin/UsersPage.tsx` tem `10c0fd8` como o commit que introduziu essa
  parte.

Lacuna: "Convidar Usuário" continua sem edge function/handler ligado; "Editar" e "Desativar" continuam
sem handler; o status "Ativo" continua hardcoded e não reflete estado real do usuário.

## idx 109 — /admin/roles: cargos e contagem de usuários agora reais; botões implementados

**Veredito: implementado** (mudou: melhorou)

- `src/pages/admin/RolesPage.tsx:60-68` (`fetchUserCounts`) busca contagem real via
  `supabase.from("user_roles").select("role")`, usado pelo `useQuery` em `76-88`.
- `src/pages/admin/RolesPage.tsx:164` — `Badge` mostra `{userCounts[roleId] ?? 0} usuários` (dado
  real, substituindo o array fixo `ROLES` com `users: 2/5/15` do histórico).
- `src/pages/admin/RolesPage.tsx:199-207` — "Ver permissões detalhadas" é `DialogTrigger` que abre um
  modal (`208-274`) com permissões reais de `usePermissions()`; `src/hooks/usePermissions.ts:36-37`
  confirma `supabase.from("permissions").select(...)` e `supabase.from("role_permissions").select(...)`
  dentro de `fetchPermissions`.
- Não há botão "Criar Novo Cargo" no HEAD — foi substituído por um card explicativo
  (`RolesPage.tsx:282-299`) dizendo que os 3 níveis são fixos por design e apontando para
  Segurança → Acessos → Permissões.
- `git log --oneline -- src/pages/admin/RolesPage.tsx` mostra `cf35f8e` "feat(rbac): RolesPage com
  dados reais e atribuicao de cargo em Usuarios (#179)" como o commit da mudança.

Lacuna: nenhuma.

## idx 110 — /admin/integracoes, /clientes/:id, /pedidos/:id, /armazens/:id deixaram de ser placeholder

**Veredito: implementado** (mudou: melhorou)

- Rotas confirmadas em `src/routes/featureRoutes.tsx:67` (`clientes/:id`), `:87` (`pedidos/:id`),
  `:127` (`armazens/:id`) e `src/routes/adminRoutes.tsx:135` (`admin/integracoes`) — carregando,
  respectivamente, `CustomerDetailPage.tsx`, `OrderDetailPage.tsx`, `WarehouseDetailPage.tsx` e
  `IntegrationsPage.tsx`.
- `src/pages/customers/CustomerDetailPage.tsx:55-93` busca cliente real
  (`supabase.from("clientes")...maybeSingle()`) e pedidos vinculados por `cliente_id` e por
  `cliente_nome` (`74-93`); estados de inválido/loading/erro/vazio em `100-143`.
- `src/pages/orders/OrderDetailPage.tsx:62-82` busca pedido real via `orderService.getById` e armazém
  vinculado via `supabase.from("armazens")`.
- `src/pages/warehouses/WarehouseDetailPage.tsx:38-109` busca armazém real e indicadores (posições
  ocupadas, pedidos abertos, tarefas pendentes, lotes, últimos 5 pedidos) via `Promise.all` de
  múltiplas queries `supabase`.
- `src/pages/admin/IntegrationsPage.tsx:83-230` define 6 integrações reais (SAP, TOTVS, Amazon,
  Mercado Livre, iFood, Rappi) com formulário de credenciais por integração e `handleTest` (`92-129`)
  que chama `supabase.functions.invoke(def.fn, { body })` de verdade, com tratamento de
  sucesso/erro/exceção.
- Commits: `4115013` "feat: detalhes de cliente, armazem e pedido com dados reais (E-158) (#230)" e
  `3b8fbde` "fix: destrava integracoes ERP/marketplace (#161)".

Lacuna: nenhuma para o escopo deste item (integração ponta a ponta das 4 telas).

## idx 111 — /pedidos: "Novo Pedido" e Kanban com arraste funcionam de ponta a ponta

**Veredito: implementado** (mudou: melhorou)

- `src/pages/orders/OrdersPage.tsx:210-211` e `228-229` — botão "Novo Pedido" com
  `onClick={() => setDialogAberto(true)}`, abrindo um `Dialog` (`315` em diante) com validação Zod
  (`pedidoFormSchema`, linha 144) e mutation de criação que persiste em `orders`/itens.
- `src/components/ui/kanban/KanbanBoard.tsx:73-106` implementa `onDragOver` (73), `onDrop` (78) e
  `onDragStart` (99) de verdade, chamando `onMoveItem?.(itemId, colunaId)` (linha 45).
- `src/pages/orders/OrdersPage.tsx:253` passa `onMoveItem={aoMover}`; a mutation de mover
  (linha 134) chama `orderService.updateStatus(id, status)` — persistência real de transição de
  status.
- `src/pages/orders/OrdersPage.tsx:300-302` — "Gerenciar" é `aria-label` de link para `/pedidos/:id`
  (rota real, ver idx 110).
- Estados de loading/erro/vazio presentes (`PageLoader` linha 216, `ErrorState` linha 218,
  `EmptyState` linha 223).

Lacuna: nenhuma.

## idx 120 — /expedicao: menu do romaneio (Ver Detalhes, Imprimir, QR Codes, Cancelar) sem ação

**Veredito: parcial** (mudou: melhorou)

- `src/features/shipping/pages/ShippingPage.tsx:266-274` — "Ver Detalhes", "Imprimir Romaneio" e
  "Gerar QR Codes" continuam como `DropdownMenuItem` sem `onClick`/`onSelect`.
- `src/features/shipping/pages/ShippingPage.tsx:275-280` — "Cancelar" agora tem
  `onClick={() => setRomaneioCancelar(r)}` (linha 277), que abre o `ConfirmDialog` (`371-380`) e
  dispara `handleCancelarRomaneio` (`82-85`), que chama `cancelarRomaneio(romaneioCancelar.id)` do
  hook `useRomaneios` (linha 48) — persistência real do cancelamento.

Lacuna: "Ver Detalhes", "Imprimir Romaneio" e "Gerar QR Codes" continuam sem handler nenhum.

---

Metodologia: todos os arquivos acima foram reabertos neste checkout (HEAD local `37217c6`, branch
criada a partir de `origin/main` em `063b234`) com `Read`/`grep`/`git log`/`git show`; nenhuma
afirmação deste documento se baseia em memória do relatório anterior sem conferência direta no fonte.
