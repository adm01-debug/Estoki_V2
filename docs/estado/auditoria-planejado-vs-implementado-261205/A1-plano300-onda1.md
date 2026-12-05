# A1 — Plano de 300 etapas, Onda 1 (Segurança e risco de perda de dado) — planejado × HEAD a486f10 (05/12/2026)

## Resumo

**Fontes lidas:** `docs/qa/08-PROGRESSO-300-ETAPAS.md:14-173` (marcação), `docs/qa/07-PLANO-300-ETAPAS.md:93-2976` (texto das etapas 001-131), `docs/qa/03-ACHADOS.md` (por F###), `inventario/estado/banco.json` (ledger de produção, medido em 2026-12-02T03:56Z, máximo 20261130140000), `docs/agentes/banco.md:55-100`, `scripts/edge-functions/decisao-edges.json`, `supabase/config.toml`, `.github/workflows/qa.yml`, `supabase/migrations/*` (≥20261126), `supabase/functions/**`, `src/**` e `git log` (`_git-recente.txt`).

**Regra de apply usada:** migration ≤20261130140000 que está no ledger de `banco.json` conta como aplicada. Migration ≥20261202 tem apply **não confirmado**: o ledger não chega lá e não consultei produção. Esses itens ficam como PARCIAL ("migration no repo, apply não confirmado"). O 08-PROGRESSO declara apply conferido em produção nas etapas 016/017/035/042/043/048/057; isso é tratado como hipótese.

**Total:** 131 etapas.

| Status | Qtde |
|---|---|
| IMPLEMENTADO | 65 |
| PARCIAL | 39 (18 deles = migration no repo, apply não confirmado) |
| NAO_IMPLEMENTADO | 15 |
| COM_FALHA | 7 (009, 018, 049, 076, 080, 111, 114) |
| NAO_VERIFICAVEL | 3 (027, 032, 077) |
| OBSOLETO | 2 (092, 119) |
| INICIADO | 0 |
| **Total** | **131** |

**As 10 lacunas mais graves:**

1. **032** — A senha `postgres` de produção continua legível no histórico de um repo **público**, e a rotação não foi confirmada. Dono.
2. **018/049/080** — A trilha de auditoria do navegador está quebrada no código. `log_audit_event` é SECURITY INVOKER (`20260619152232:44`), e F467 (`20261205140000`) revoga o INSERT de `authenticated` em `audit_log`. Aplicadas as duas, `auditService.ts:83`, `useTelemetry.ts:32` e `monitoring.ts:22` passam a falhar.
3. **111** — Qualquer cadastro entra em qualquer tenant. `20261202144000` aceita `tenant_slug` vindo do cliente, sem convite, e `20261205111000` (`handle_new_user`) põe todo usuário novo no tenant default como `operador`. Os dois triggers são contraditórios.
4. **069** — Dá para virar admin global pelo `WITH CHECK` de `user_roles`: `tenant_id IS NULL OR … OR user_id = auth.uid()` (`20261122150000:33-37`).
5. **009** — O script `scripts/apply_rls_helper.cjs` (e `create_cadastros_rls.sql`) voltou no commit `122e78f` (#604, 05/12), e o registro dele voltou em `scripts/automation.config.json:103-106`. Regressão.
6. **084** — `vercel.json` não tem nenhum header de segurança. Pior: o #602 removeu os rewrites de SPA e pôs `ignoreCommand: "exit 0"`. Enquanto isso, `index.html:35-40` afirma que "a declaração real fica em vercel.json".
7. **100/054** — O 2FA pode ser burlado: o `ProtectedRoute` não exige `aal2`, quem entra pela URL direta pula `/2fa`, e o cadastro de 2FA só existe na rota admin `/seguranca`.
8. **019** — O simulador ainda escreve em produção (`SimulationPage.tsx:46-64`: `gerar-desafios-diarios`, `nfe-import`, `export-data`), com teto 2000 e `max=5000` (`:97`, `:180`).
9. **076/114** — As fotos de triagem e a assinatura de conferência gravam no banco uma URL assinada de 7 dias (`useTriagemFotos.ts:64-74`, `AssinaturaConferenciaDialog.tsx:58-75`). A evidência some depois de uma semana.
10. **068/106** — A conferência de recebimento tem um "scan" falso (`ConferenciaRecebimento.tsx:144-162`) e não grava o evento em `rastreamento_historico`. Avaria e falta não deixam lastro.

Logo abaixo dessas: 031 (`alerta-divergencia-fornecedor` grava sem `tenant_id`), 090/127 (`integration_logs` legível por qualquer autenticado e sem expurgo), 062 (`aberto_por` sem DEFAULT quebra o SELECT da própria troca) e 016 (`definir_papel_usuario` apaga papéis de todos os tenants do usuário).

## Itens não concluídos

| ID | Fonte (arquivo:linha) | Item planejado (1 linha) | Camada | Status | Evidência no HEAD (arquivo:linha) | O que falta (concreto, com arquivos) | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| 001 | 07-PLANO:93 | Recriar as policies de audit_log/feature_flags que citam tabela inexistente | Banco-RLS | PARCIAL | `supabase/migrations/20261202031000_SEC_policies_legadas_tabela_roles.sql` dropa e recria as policies | Aplicar em produção; banco.md:66 lista como pendente. Prova: `select policyname,qual from pg_policies where tablename in ('audit_log','feature_flags')` | Alto | S |
| 002 | 07-PLANO:115 | Baseline do schema real e arquivar as migrations antigas | Banco-função/trigger/view | NAO_IMPLEMENTADO | Não há baseline nem `_arquivadas`. `qa.yml:219-224` diz "40 das 212 abortam" no replay | Gerar baseline com `pg_dump --schema-only` de produção e mover as antigas para `supabase/migrations/_arquivadas/` | Alto | S |
| 003 | 07-PLANO:137 | Restaurar GRANT EXECUTE das funções de papel para authenticated | Banco-função/trigger/view | PARCIAL | `20261202030000_SEC_restaura_execute_has_role.sql` (has_role, has_role_v2). `get_user_role` fica só com service_role de propósito (`20261125120000:24`, `20261126170000:37`) | Aplicar (banco.md:66 = pendente). Prova: `select has_function_privilege('authenticated','public.has_role(uuid,public.app_role)','EXECUTE')` | Crítico | S |
| 008 | 07-PLANO:247 | Guarda de tenant e filial dentro de move_stock | Banco-função/trigger/view | PARCIAL | `20261202130000_SEC_move_stock_guarda_tenant_filial.sql` | Apply não confirmado. Prova: `select pg_get_functiondef('public.move_stock'::regproc)` contendo a guarda de tenant | Crítico | S |
| 009 | 07-PLANO:269 | Apagar scripts/apply_rls_helper.cjs e o registro em automation.config.json | Segurança | COM_FALHA | Voltou no commit `122e78f` (#604, 05/12): `scripts/apply_rls_helper.cjs` (lê `DATABASE_URL`, roda `npx supabase db query --db-url`), `scripts/create_cadastros_rls.sql` e `scripts/automation.config.json:103-106` (legacy-aad88d6b49a98607) | Apagar de novo os 2 arquivos e o registro, e investigar quem reintroduziu (#604) | Alto | N |
| 016 | 07-PLANO:423 | RPC definir_papel_usuario que troca o papel | Banco-função/trigger/view | PARCIAL | `20261203090000_SEC_definir_papel_usuario_e_auditoria.sql`. O RPC faz `DELETE FROM user_roles WHERE user_id=_user_id` sem filtrar tenant | Confirmar apply (08-PROGRESSO declara) e filtrar o DELETE por tenant em migration nova, senão rebaixar em um tenant apaga os papéis nos outros | Alto | S |
| 017 | 07-PLANO:445 | Trigger de auditoria role_grant/role_revoke em user_roles | Banco-função/trigger/view | PARCIAL | Mesma migration `20261203090000` (trigger SECURITY DEFINER) | Confirmar apply. Prova: `select tgname from pg_trigger where tgrelid='public.user_roles'::regclass` | Médio | S |
| 018 | 07-PLANO:467 | Reconceder EXECUTE de log_audit_event a authenticated | Banco-função/trigger/view | COM_FALHA | `20261203102000` concede EXECUTE, mas a função é SECURITY INVOKER (`20260619152232:44`). Depois `20261205140000_F467_audit_log_insert_sem_public.sql` revoga INSERT de `authenticated` em `audit_log` ("não existe caminho legítimo") | Escolher um caminho: tornar `log_audit_event` SECURITY DEFINER com `search_path` e guarda, ou reverter o REVOKE do F467. Hoje `src/services/auditService.ts:83`, `src/hooks/useTelemetry.ts:32` e `src/lib/monitoring.ts:22` falham | Crítico | S |
| 019 | 07-PLANO:489 | Tirar do simulador os cenários que escrevem em produção e baixar o teto | UI | NAO_IMPLEMENTADO | `src/pages/SimulationPage.tsx:46-64` (gerar-desafios-diarios, nfe-import com XML, export-data), `:97` teto 2000, `:180` `max=5000` | Remover os 3 cenários de escrita e baixar o teto para ≤200 | Alto | N |
| 020 | 07-PLANO:511 | Reconceder EXECUTE em has_role/funções de papel | Banco-função/trigger/view | PARCIAL | Mesma `20261202030000` | Apply pendente (banco.md:66) | Crítico | S |
| 022 | 07-PLANO:555 | Domínio de produção no CORS e negar origem fora da allowlist | Edge | PARCIAL | `supabase/functions/_shared/cors.ts:11` tem `estoki-v2.vercel.app` e `Vary`; `:31` devolve `permitidas[0]` para origem desconhecida | Omitir `Access-Control-Allow-Origin` para origem fora da lista e incluir `http://localhost:8080` | Médio | N |
| 026 | 07-PLANO:643 | Fechar auth-register: admin autenticado + allowlist de domínio | Edge | PARCIAL | `supabase/functions/auth-register/index.ts:28-38` checa admin, mas lê `user_roles` sem filtrar tenant. Não há `SIGNUP_DOMAIN_ALLOWLIST` | Filtrar o papel por tenant (`exigirAdmin` de `_shared/auth.ts`) e aplicar a allowlist de domínio | Alto | N |
| 027 | 07-PLANO:667 | Medir em produção se o EXECUTE de has_role foi revogado | Banco-função/trigger/view | NAO_VERIFICAVEL | O ledger tem `20260619201507` (≈ arquivo `20260619201509`, que revoga). `banco.json` lista `has_role` em `funcoes_executaveis_anon` | Rodar `select r, has_function_privilege(r,'public.has_role(uuid,public.app_role)','EXECUTE') from unnest(array['anon','authenticated']) r` | Crítico | S |
| 031 | 07-PLANO:755 | Gravar tenant_id do chamador em alerta-divergencia-fornecedor | Edge | NAO_IMPLEMENTADO | `supabase/functions/alerta-divergencia-fornecedor/index.ts:120,151` inserem sem `tenant_id` | Resolver `tenantDaSessao` e incluir `tenant_id` nos 2 inserts | Alto | N |
| 032 | 07-PLANO:777 | Rotacionar a senha do papel postgres (ookjbflsnoefnsixrspc) | Segurança | NAO_VERIFICAVEL | A senha está no histórico do git (antes do PR #191 / `4df3f7b0`), e o repo é público (AGENTS.md) | Rotacionar no painel Supabase e atualizar os `DATABASE_URL` que dependem dela. Prova: login com a senha antiga recusado | Crítico | S |
| 034 | 07-PLANO:821 | Trocar o update cego de tarefas pelas RPCs de picking | Front-lógica | PARCIAL | `src/services/pickingService.ts:47,62` usam as RPCs; `:77` (cancelar) ainda faz update direto com `as any` | Criar RPC de cancelamento (ou usar a de status) e remover o `as any` da linha 77 | Médio | N |
| 036 | 07-PLANO:865 | Simulador com JWT do admin e confirmação do alvo | UI | PARCIAL | `src/pages/SimulationPage.tsx:30` cai para a chave publicável quando não há sessão; não há diálogo de confirmação do alvo | Abortar quando não houver sessão e pedir confirmação com o nome do projeto alvo | Médio | N |
| 043 | 07-PLANO:1019 | Policy de UPDATE em eventos_triagem para o operador | Banco-RLS | PARCIAL | `20261203100000` | Confirmar apply (08-PROGRESSO declara). Prova: `select policyname,cmd from pg_policies where tablename='eventos_triagem'` | Médio | S |
| 047 | 07-PLANO:1107 | Confirmação de armazenamento via RPC | Banco-função/trigger/view | PARCIAL | `src/pages/EnderecamentoAutomatico.tsx:184` chama `rpc('confirmar_armazenamento')`; a migration `20261202131000` tem apply não confirmado | Aplicar. Se não estiver aplicada, a tela **quebra** em produção. Prova: `select to_regproc('public.confirmar_armazenamento')` | Alto | S |
| 048 | 07-PLANO:1129 | Impedir a remoção do último admin do tenant | Banco-função/trigger/view | PARCIAL | `20261203101000` | Confirmar apply (08-PROGRESSO declara) | Alto | S |
| 049 | 07-PLANO:1151 | Restaurar EXECUTE de log_audit_event | Banco-função/trigger/view | COM_FALHA | Mesma causa da 018 (F467 `20261205140000` + função INVOKER) | Ver 018 | Crítico | S |
| 050 | 07-PLANO:1173 | Isolar profiles por tenant com policy RESTRICTIVE | Banco-RLS | PARCIAL | `20261202140000` | Apply não confirmado. Prova: `select policyname,permissive from pg_policies where tablename='profiles'` | Alto | S |
| 054 | 07-PLANO:1261 | Cadastro de 2FA acessível a qualquer papel | UI | NAO_IMPLEMENTADO | O 2FA só existe em `/seguranca`, sob `ProtectedRoute` admin (`src/routes/adminRoutes.tsx:198`) | Mover o card de MFA para `/perfil` ou para rota sem papel | Alto | N |
| 058 | 07-PLANO:1349 | Salvar a conferência com version e transição de status | Front-lógica | PARCIAL | `ConferenciaRecebimento.tsx:200` usa `.eq("version", …)`; trigger `increment_version` em `20260404152649` | Falta guarda de transição (só `recebido/em_conferencia` → `conferido/divergencia`), via `.in("status", […])` ou trigger | Médio | N |
| 062 | 07-PLANO:1437 | DEFAULT auth.uid() em trocas_devolucoes.aberto_por | Banco-tabela | NAO_IMPLEMENTADO | Nenhuma migration dá DEFAULT; o insert não preenche; o SELECT depende de `aberto_por` (`20260317224322:17`) | Migration `ALTER COLUMN aberto_por SET DEFAULT auth.uid()` | Alto | S |
| 064 | 07-PLANO:1481 | Precedência entre documentos canônicos e números corrigidos | Doc | PARCIAL | `_linha-de-base.md` sem marca SUPERADO e com thresholds 6/7/5/5; real em `vitest.config.ts:30-33` = 6/8/5/6; AGENTS.md diz 12/55/25/12 | Alinhar os 3 documentos ao `vitest.config.ts` | Baixo | N |
| 066 | 07-PLANO:1525 | Remover os 12 diretórios auth-* sem chamador e despublicar | Edge | NAO_IMPLEMENTADO | 12 diretórios `supabase/functions/auth-*` continuam; `decisao-edges.json` marca "publica-por-design" (e `auth-social-login` = "removido", mas o diretório existe) | Decisão do dono sobre cada auth-* público; apagar os "removido" | Alto | S |
| 067 | 07-PLANO:1547 | Limitar a 500 os selects de stock-alert e reorder-check | Edge | PARCIAL | `stock-alert` tem 3× `.limit(500)`; `supabase/functions/reorder-check/index.ts:30-32` faz `select("*")` em products sem limit e sem tenant | `.limit(500)` e filtro de tenant em reorder-check | Médio | N |
| 068 | 07-PLANO:1569 | Validar leitura real de código na conferência | Front-lógica | NAO_IMPLEMENTADO | `ConferenciaRecebimento.tsx:144-162` simula o scan; `handleScanLocation` pega qualquer posição "livre" | Comparar o código lido com `lote.codigo`/`posicao.codigo` e recusar divergência | Alto | N |
| 069 | 07-PLANO:1591 | Fechar escalada a admin global no WITH CHECK de user_roles | Banco-RLS | NAO_IMPLEMENTADO | `20261122150000:33-37`: `WITH CHECK (tenant_id IS NULL OR … OR user_id = auth.uid())` | Migration nova recriando a policy sem `IS NULL` e sem o atalho `user_id = auth.uid()` | Crítico | S |
| 070 | 07-PLANO:1613 | Contexto de filial com seletor na UI | UI | PARCIAL | `src/contexts/TenantContext.tsx` (filiais, `useFilialAtual`) montado em `AppProviders.tsx:56`; nenhum componente chama `setFilialAtual` | Criar o seletor no header que chama `setFilialAtual` | Médio | N |
| 071 | 07-PLANO:1635 | Isolamento por tenant em products | Banco-RLS | PARCIAL | `20261202141000` | Apply não confirmado; `.rls-audit-baseline`/`rls-audit.mjs:73` ainda cita exceção "products PENDENTE PR #517" | Alto | S |
| 072 | 07-PLANO:1657 | Auth Hook custom_access_token com tenant_id no JWT | Segurança | NAO_IMPLEMENTADO | `grep custom_access_token supabase/` = 0 | Criar a função hook e ativar no Auth do projeto | Médio | S |
| 074 | 07-PLANO:1701 | Rota-pai com ProtectedRoute nas cinco telas de escrita | UI | PARCIAL | `src/components/auth/RoleRoute.tsx` existe; `ajustes` (`src/routes/wmsRoutes.tsx:300`) segue sem papel, aguardando o dono | Definir o papel de `/ajustes` | Médio | S |
| 076 | 07-PLANO:1745 | Trocar URL pública por URL assinada nas fotos de triagem | Front-lógica | COM_FALHA | `src/hooks/useTriagemFotos.ts:64-74` grava em `eventos_triagem.fotos` uma signed URL de 7 dias (a armadilha que o plano avisava) | Gravar o *path* e assinar na leitura (`createSignedUrl` no render) | Alto | N |
| 077 | 07-PLANO:1767 | Dropar as 3 policies permissivas em português de trocas_devolucoes | Banco-RLS | NAO_VERIFICAVEL | Criadas em `20251220120926:74-86`; nenhuma migration do repo as dropa por nome; `20261127090000` pode ter removido | `select policyname,cmd,permissive,qual from pg_policies where tablename='trocas_devolucoes'`; se existirem, migration `DROP POLICY` | Alto | S |
| 079 | 07-PLANO:1811 | Negações de login_attempts como RESTRICTIVE | Banco-RLS | PARCIAL | `20261202032000` | Apply pendente (banco.md:66) | Médio | S |
| 080 | 07-PLANO:1833 | Restaurar gravação de auditoria do navegador (GRANT + policy INSERT) | Banco-RLS | COM_FALHA | F467 `20261205140000` revoga o INSERT que esta etapa restaurou | Ver 018 | Crítico | S |
| 081 | 07-PLANO:1855 | Arquivar as 10 migrations com carimbo 2024 | Banco-função/trigger/view | NAO_IMPLEMENTADO | Os arquivos `2024*` continuam no topo de `supabase/migrations/` | Mover para `_arquivadas/` junto da 002 | Baixo | S |
| 083 | 07-PLANO:1899 | stock_movements/lot_movements append-only | Banco-RLS | PARCIAL | `20261202132000` | Apply não confirmado | Alto | S |
| 084 | 07-PLANO:1921 | Headers de segurança reais no vercel.json | Infra/Deploy | NAO_IMPLEMENTADO | `vercel.json` (HEAD) = só `ignoreCommand: "exit 0"` + `git.deploymentEnabled`; nunca teve headers (`git show 4ec5749`); o #602 (`a70e321`) ainda removeu os rewrites de SPA; `index.html:35-40` diz que a declaração "fica em vercel.json" | Adicionar `headers` (CSP, frame-ancestors, nosniff, Referrer, Permissions) e restaurar os `rewrites`; decidir o `ignoreCommand` (desliga todo deploy) | Alto | S |
| 085 | 07-PLANO:1943 | ON DELETE RESTRICT nas FKs para produtos | Banco-tabela | PARCIAL | Só `lotes` passou a RESTRICT (`20261204090100:14-17`); `estoque_posicao` (`20251216155903:99`) e `regras_ponto_pedido` (`20251216161138:58`) seguem CASCADE | Migration trocando as 2 FKs restantes; apply | Alto | S |
| 086 | 07-PLANO:1965 | Remover credencial do Bitrix24 do front | Segurança | PARCIAL | `src/…/bitrix24-client.ts:78` exige `webhookUrl`; a URL saiu de `src`, mas segue no histórico público | Revogar o webhook no Bitrix24. Pela memória do usuário, o Bitrix24 vai sair do ecossistema: revogar, sem investir em hardening | Alto | S |
| 091 | 07-PLANO:2075 | Levantar o estado real de tenant_id/warehouse_id/policies em produção | Doc | PARCIAL | `ESTADO_ATUAL.md` (seção de 02/12) mede policies, mas não `tenant_id`/`warehouse_id` por tabela | Query `select table_name,column_name,is_nullable from information_schema.columns where column_name in ('tenant_id','warehouse_id') and table_schema='public'` e registrar | Médio | S |
| 093 | 07-PLANO:2119 | Leitura de clientes só para admin/supervisor | Banco-RLS | PARCIAL | `20261202142000` | Apply não confirmado | Alto | S |
| 097 | 07-PLANO:2207 | Apagar as pastas-molde de edge sem acesso a dado | Edge | PARCIAL | 124 `index.ts` sem acesso a dado; 118 marcadas "nao-publicada" em `decisao-edges.json` continuam no repo | Apagar as pastas "nao-publicada" e "removido" | Médio | N |
| 100 | 07-PLANO:2273 | Exigir 2FA no login | Front-lógica | PARCIAL | Só `src/pages/Login.tsx:47` e `src/pages/Auth.tsx:54` redirecionam para `/2fa`; `ProtectedRoute` não checa `aal2` | Checar `getAuthenticatorAssuranceLevel()` no `ProtectedRoute` e mandar para `/2fa` quando `nextLevel=aal2` e `currentLevel=aal1` | Crítico | N |
| 101 | 07-PLANO:2295 | Distinguir erro de leitura de papel de ausência de papel | Front-lógica | PARCIAL | `src/services/authService.ts:57-75` faz retry e fail-closed; `ProtectedRoute` tem "Tentar de novo"; a UI não diferencia erro de "sem papel" | Expor `roleError` no `AuthContext` e mensagem própria | Baixo | N |
| 106 | 07-PLANO:2405 | Gravar evento de conferência em rastreamento_historico com avarias/faltas | Front-lógica | PARCIAL | `ConferenciaRecebimento.tsx:203` usa `exigirLinhaAfetada`; não há insert em `rastreamento_historico` (grep = 0) | Inserir `tipo_evento='conferencia'` com `detalhes` (volumes avariados/não encontrados) após o UPDATE do lote | Alto | N |
| 110 | 07-PLANO:2493 | TenantProvider com seletor de tenant | UI | PARCIAL | `TenantContext.tsx` existe; nenhum seletor chama `setTenant` | Componente de seletor de tenant no header | Médio | N |
| 111 | 07-PLANO:2515 | Parametrizar o tenant do cadastro | Banco-função/trigger/view | COM_FALHA | `20261202144000` lê `tenant_slug` dos metadados do cliente sem convite (entra em qualquer tenant existente); `20261205111000` `handle_new_user` sempre insere o tenant default + `operador`; os dois triggers conflitam | Vínculo a tenant só via convite/admin; um único trigger; remover a confiança no `raw_user_meta_data` | Crítico | S |
| 112 | 07-PLANO:2537 | Papel nas demais rotas autenticadas | UI | PARCIAL | Sem papel: setor-conserto, configuracoes, gamificacao, assistente-ia, modo-offline e `App.tsx` index/dashboard/monitor/hub | Envolver em `RoleRoute` com os papéis definidos | Médio | S |
| 113 | 07-PLANO:2559 | SELECT em ajustes_estoque para o solicitante | Banco-RLS | NAO_IMPLEMENTADO | Nenhuma policy `solicitado_por = auth.uid()` em migrations | Migration com policy SELECT do solicitante | Médio | S |
| 114 | 07-PLANO:2581 | URL assinada na assinatura de conferência | Front-lógica | COM_FALHA | `src/…/AssinaturaConferenciaDialog.tsx:58-75` grava a signed URL de 7 dias em `lotes.observacoes_conferencia` | Gravar o path e assinar na leitura | Alto | N |
| 116 | 07-PLANO:2625 | Reescrever com TO authenticated as policies sem TO | Banco-RLS | PARCIAL | `entity_versions` e `feature_flags` ok; passivo congelado de 150 policies sem TO (`.rls-audit-baseline.json`) | Migrations por tabela; apply | Médio | S |
| 118 | 07-PLANO:2669 | Coluna ativo em produtos e DELETE só admin | Banco-tabela | PARCIAL | Policy de DELETE admin em `20261205170000_F471` (apply não confirmado); `produtos` sem coluna `ativo` (`src/integrations/supabase/types.ts`) | Migration da coluna `ativo`; apply | Médio | S |
| 124 | 07-PLANO:2801 | Imagem ≤4MB, base64 em blocos e timeout no scanner-ocr | Edge | PARCIAL | Limite de 8MB e timeout de 15s via `fetchExterno`; o `reduce` quadrático continua em `supabase/functions/scanner-ocr/index.ts:62` | Converter em blocos (`btoa` por chunk) e baixar para 4MB | Baixo | N |
| 125 | 07-PLANO:2823 | Fechar o schema de context do ai-assistant e tirá-lo do system prompt | Edge | PARCIAL | Schema fechado (`_shared/schemas.ts:398-446`), mas o `context` continua no system prompt (`ai-assistant/index.ts:43`), embrulhado em `<dados>` | Mover o context para mensagem `user` | Médio | N |
| 127 | 07-PLANO:2867 | Expurgo diário de integration_logs >90 dias | Banco-cron | NAO_IMPLEMENTADO | Nenhum `cron.schedule` de expurgo de `integration_logs` | Migration com pg_cron `delete … where created_at < now()-interval '90 days'` | Médio | S |
| 128 | 07-PLANO:2889 | Isolamento por filial nas 4 tabelas com warehouse_id | Banco-RLS | PARCIAL | `20261202148000` | Apply não confirmado | Alto | S |
| 129 | 07-PLANO:2911 | stock_movements/lot_movements append-only, sem DELETE | Banco-RLS | PARCIAL | `20261202132000` (mesma da 083) | Apply não confirmado. Prova: `select policyname,cmd from pg_policies where tablename in ('stock_movements','lot_movements')` | Alto | S |
| 130 | 07-PLANO:2933 | Paginar clientes no servidor com range e ilike | Front-lógica | NAO_IMPLEMENTADO | `src/pages/CustomersPage.tsx:80` faz `select("*")` sem `range` | `range()` + `ilike` + contagem | Médio | N |
| 131 | 07-PLANO:2955 | Limitar a 500 os selects administrativos | Front-lógica | PARCIAL | `src/pages/UsersPage.tsx:65,68` sem limit; `useProdutividade.ts:50` paginado | `.limit(500)` nos selects restantes de UsersPage | Baixo | N |
| 090 | 07-PLANO:2053 | Leitura de integration_logs só admin, sem GRANT amplo | Banco-RLS | NAO_IMPLEMENTADO | `integration_logs_read_authenticated USING (true)` (migration ERP01:28,32) | Migration recriando o SELECT com `has_role(auth.uid(),'admin')` | Alto | S |

## Concluídos/obsoletos

- 004 — IMPLEMENTADO — supabase/functions/_shared/auth.ts:16-249 (+ auth_test.ts)
- 005 — IMPLEMENTADO — supabase/functions/webauthn-auth-verify/index.ts:15-21 (sem SignJWT/access_token)
- 006 — IMPLEMENTADO — supabase/migrations/20261126120000_SEC_cron-header-x-cron-secret.sql:35,51,67 (no ledger); o vault `cron_secret` não foi verificável
- 007 — IMPLEMENTADO — supabase/functions/_shared/auth.ts:138 (`tenantDaSessao`; não existe tenant.ts, equivalente)
- 010 — IMPLEMENTADO — supabase/functions/webauthn-auth-verify/index.ts:15-21 (`verifyAuthenticationCredential` de _shared/webauthn.ts)
- 011 — IMPLEMENTADO — supabase/functions/webauthn-auth-options/index.ts:15-21 (anônimo recebe 401 em vez de 501; `listUsers` removido)
- 012 — IMPLEMENTADO — supabase/migrations/20261123100000_WMS_picking_rpc.sql:10,48 (no ledger)
- 013 — IMPLEMENTADO — supabase/functions/cleanup-old-data/index.ts:15; _shared/schemas.ts:529 (sem default 90)
- 014 — IMPLEMENTADO — supabase/functions/audit-log/index.ts:15,41
- 015 — IMPLEMENTADO — supabase/functions/reorder-check/index.ts:11 e stock-alert/index.ts:12 (`exigirSessaoOuCron`); `verify_jwt=false` mantido por decisão comentada em supabase/config.toml
- 021 — IMPLEMENTADO — supabase/migrations/20261127090000 (no ledger; ver regressão parcial F469 abaixo)
- 023 — IMPLEMENTADO — supabase/functions/_shared/auth.ts:16-249
- 024 — IMPLEMENTADO — supabase/functions/_shared/url-guard.ts:44; integration-sap/integration-totvs index.ts:44
- 025 — IMPLEMENTADO — `upstream_ok` nas 6 integration-*/index.ts
- 028 — IMPLEMENTADO — delete-file/index.ts:12; complete-job/index.ts:12; create-purchase-order/index.ts:17; external-db-bridge/index.ts:140
- 029 — IMPLEMENTADO — `authenticateWithPasskey` ausente em src; src/components/…/MFASettings.tsx:99-100
- 030 — IMPLEMENTADO — alert-expiration/index.ts:14; reorder-check:11; stock-alert:12
- 033 — IMPLEMENTADO — grep `authenticateWithPasskey` src = 0
- 035 — IMPLEMENTADO — src/pages/UsersPage.tsx:134 (rpc `definir_papel_usuario`)
- 037 — IMPLEMENTADO — supabase/functions/_shared/bulk.ts:9,60 (bulk-* removidas de produção por decisao-edges)
- 038 — IMPLEMENTADO — integration-sap/index.ts:44 (`assertExternalHttpsUrl` + `exigirAdmin`)
- 039 — IMPLEMENTADO — integration-totvs/index.ts:44
- 040 — IMPLEMENTADO — integration-sap/totvs (`upstream_ok`)
- 041 — IMPLEMENTADO — src/pages/IntegrationsPage.tsx:129
- 042 — IMPLEMENTADO — src/services/shippingService.ts:142
- 044 — IMPLEMENTADO — supabase/functions/_shared/auth.ts
- 045 — IMPLEMENTADO — idem 028 (exigirAdmin/exigirSupervisao nas 5)
- 046 — IMPLEMENTADO — diretório check-permission ausente; 0 ocorrências em src/contracts/openapi.json
- 051 — IMPLEMENTADO — src/contexts/AuthContext.tsx:42-88 (`roleLoading`); src/components/auth/ProtectedRoute.tsx:27
- 052 — IMPLEMENTADO — src/pages/admin/AdminTelemetriaPage.tsx:514 (ConfirmDialog + log)
- 053 — IMPLEMENTADO — src/…/AlertasInteligentes.tsx:173,188,194
- 055 — IMPLEMENTADO — AuthContext.tsx:42-88; ProtectedRoute.tsx:27
- 056 — IMPLEMENTADO — src/pages/Produtos.tsx:40
- 057 — IMPLEMENTADO — src/lib/erroPermissao.ts; src/hooks/useRecebimentos.ts:68
- 059 — IMPLEMENTADO — src/hooks/useTrocasDevolucoes.ts (select + exigirLinhaAfetada)
- 060 — IMPLEMENTADO — src/…/NovoRegistroDialog.tsx:65 (`if (!salvo) return`)
- 061 — IMPLEMENTADO — src/…/RecusaDialog.tsx
- 063 — IMPLEMENTADO — AGENTS.md (`## Serviços`, 247 funções e 14 `verify_jwt=false`)
- 065 — IMPLEMENTADO — supabase/functions/audit-log/index.ts:15,41
- 073 — IMPLEMENTADO — src/components/auth/ProtectedRoute.tsx:27
- 075 — IMPLEMENTADO — src/hooks/useAdjustments.ts (insert sem `.select().single()`)
- 078 — IMPLEMENTADO — sem caminho de delete em productService/useProdutos
- 082 — IMPLEMENTADO — scripts/rls-audit.mjs:1-14; .rls-audit-baseline.json
- 087 — IMPLEMENTADO — supabase/functions/_shared/auth.ts (nomes `exigirSessao`/`exigirPapel` em vez de requireUser/requireRole)
- 088 — IMPLEMENTADO — supabase/functions/external-db-bridge/index.ts:140 (admin nas ações de telemetria)
- 089 — IMPLEMENTADO — scanner-ocr e ai-assistant: `exigirSessao` + rateLimit por usuário
- 094 — IMPLEMENTADO — reorder-check:11; stock-alert:12
- 095 — IMPLEMENTADO — AGENTS.md `## Serviços` (ver divergência em edge-functions.md abaixo)
- 096 — IMPLEMENTADO — exigirAdmin nas 6 integration-*/index.ts
- 098 — IMPLEMENTADO — src/pages/UsersPage.tsx:86-90,122,270
- 099 — IMPLEMENTADO — trilha de auditoria sem promessa de IP/user-agent
- 102 — IMPLEMENTADO — src/pages/RecebimentoPage.tsx:97
- 103 — IMPLEMENTADO — src/hooks/useTrocasDevolucoes.ts (`analisado_por`)
- 104 — IMPLEMENTADO — supabase/functions/audit-log/index.ts:75-113
- 105 — IMPLEMENTADO — idem 015 (guarda de cron no código; `verify_jwt=false` por decisão registrada em config.toml)
- 107 — IMPLEMENTADO — AuditoriaEnterpriseViewer: todos os caminhos da tabela de módulos existem
- 108 — IMPLEMENTADO — consultas principais de `tarefas` filtram por `filialAtual`
- 109 — IMPLEMENTADO — scripts/rls-audit.mjs:1-14
- 115 — IMPLEMENTADO — .github/workflows/qa.yml:219-272 + scripts/ci/migrations-replay.mjs (job separado, fora dos 10 do gate `qa.yml:202-216`; sem branch protection, não barra merge)
- 117 — IMPLEMENTADO — index.html sem meta http-equiv de segurança
- 120 — IMPLEMENTADO — src/config/environment.ts sem slots VITE_* de segredo
- 121 — IMPLEMENTADO — create-subscription: `exigirSessao` + success/cancel URL no servidor
- 122 — IMPLEMENTADO — create-payment-intent: `exigirSessao` + rateLimit por usuário
- 123 — IMPLEMENTADO — external-db-bridge: `ExternalBridgeSchema`, 0 `as any`
- 126 — IMPLEMENTADO — supabase/functions/_shared/integration-log.ts (`resumir`) nas 6 integrações
- 092 — OBSOLETO — supabase/migrations/20260619152502:8-22 já trocou as policies por "Staff …" (achado refutado na etapa 083)
- 119 — OBSOLETO — não há caminho de exclusão de produto (078) e a coluna `ativo` é da 118, ainda aberta; nada a converter

## Contradições e regressões

1. **Regressão 009.** `scripts/apply_rls_helper.cjs`, `scripts/create_cadastros_rls.sql` e o registro `legacy-aad88d6b49a98607` (`scripts/automation.config.json:103-106`) voltaram no commit `122e78f` (#604, 05/12), mas o 08-PROGRESSO marca a 009 como feita. O script atual não embute senha (lê `DATABASE_URL`), porém executa SQL arbitrário contra o banco apontado.
2. **Regressão 018/049/080.** A etapa restaurou o GRANT (`20261203102000`). Depois, F467 (`20261205140000`) revogou o INSERT em `audit_log` dizendo que "não existe caminho legítimo de INSERT por authenticated". Só que `log_audit_event` é SECURITY INVOKER (`20260619152232:44`), e o caminho legítimo é exatamente esse. As três etapas aparecem como concluídas, e a auditoria do navegador morre quando F467 for aplicada. A PR aberta #607 marca F466–F469 como resolvidos sem notar o conflito.
3. **Regressão parcial 021.** F469 (`20261205110000:42-58`) faz `DROP NOT NULL` nas colunas `tenant_id` que a 021 tornou NOT NULL. O predicado da policy continua fechando para NULL, mas o banco volta a aceitar linha órfã.
4. **111 contraditória.** `20261202144000` (o tenant vem do `tenant_slug` do cliente) e `20261205111000` (`handle_new_user` → tenant default + operador) definem `handle_new_user` de jeitos opostos; vale a última aplicada. O 08-PROGRESSO trata a 111 como resolvida.
5. **076/114.** O plano avisava para não gravar a signed URL; o código grava exatamente isso (expira em 7 dias). Estão marcadas [x] no progresso.
6. **084/deploy.** O `index.html:35-40` afirma que os headers estão em `vercel.json`, mas o arquivo não tem headers. Além disso, o #602 (`a70e321`) trocou o `vercel.json` funcional (com rewrites SPA, `git show 4ec5749`) por `ignoreCommand: "exit 0"` + `deploymentEnabled.contexto=false`. Na Vercel, isso desliga build e rewrites de deep link.
7. **027 contra 20261202030000.** O comentário da `20261202030000` diz que o REVOKE "nunca foi aplicado lá", mas o ledger de `banco.json` contém `20260619201507` (≈ arquivo `20260619201509`, que revoga EXECUTE de has_role) e `20260712232046` (≈ `20260712232041`, que revoga `log_audit_event`). Ao mesmo tempo, `banco.json` lista `has_role` como executável por `anon`. Só uma query em produção (027) resolve.
8. **046.** O diretório `check-permission` foi removido, mas `scripts/edge-functions/decisao-edges.json` ainda o lista como "mantem".
9. **066.** `decisao-edges.json` marca `auth-social-login` como "removido", mas o diretório continua em `supabase/functions/`. Com os outros 28 "removido", são 29 diretórios mortos no repo.
10. **Números divergentes.** `docs/agentes/edge-functions.md:7-9` diz 248/246 funções; o real é 249 diretórios e 247 `index.ts`. Thresholds de cobertura: AGENTS.md diz 12/55/25/12, `_linha-de-base.md` diz 6/7/5/5 e `vitest.config.ts:30-33` tem 6/8/5/6. O comentário de `qa.yml:219` fala em "212 migrations", e AGENTS.md diz 215.
11. **016.** `definir_papel_usuario` faz `DELETE FROM user_roles WHERE user_id=_user_id` sem tenant: num cenário multi-tenant, trocar o papel em um tenant apaga os papéis do usuário nos outros. O 08-PROGRESSO dá a 016 como verificada em produção.
12. **047.** A tela já chama `rpc('confirmar_armazenamento')` (`EnderecamentoAutomatico.tsx:184`), mas a migration `20261202131000` tem apply não confirmado. Se o front estiver publicado antes do apply, o endereçamento quebra.
13. **106 (observação).** `ConferenciaRecebimento.tsx:207-218` faz `upsert` direto em `estoque_posicao` com `quantidade: quantidadeConferida`, sem passar por `move_stock`. Uma nova conferência do mesmo lote/posição sobrescreve o saldo e não gera movimento. NÃO VERIFICADO em runtime.
14. **015/105.** O plano pede para "voltar verify_jwt a true". O repo manteve `false` com justificativa em `supabase/config.toml` (cron sem JWT), e a guarda real está no código. É uma divergência de forma, não de segurança.

## Memória do usuário usada

- O Bitrix24 vai sair do ecossistema da Promo Brindes; não investir em hardening dele (fonte: memória do usuário, nota `project_bitrix24_saida*`). Isso foi aplicado na etapa 086 (recomendação: revogar o webhook e não endurecer a integração).
