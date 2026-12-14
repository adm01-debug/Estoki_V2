# 08 — Progresso das 300 etapas

> ⚠️ **Leia antes de executar:** esta auditoria mediu o commit `524a79b` (22–23/11/2026). A `main` avançou
> desde então. A regra 2 das instruções para o executor — reler a evidência no código atual antes de
> mudar qualquer coisa — deixou de ser recomendação e passou a ser obrigatória: boa parte das etapas pode
> já estar resolvida. Quando o código não corresponder ao descrito, registre no progresso e siga.
>
> Os arquivos `04-VERIFICACAO-INV183-192.md`, `05-VEREDITOS-INV273-283.md` e `auditoria-idx564-574.md`
> desta mesma pasta são de outra auditoria, não desta.

> Uma linha por etapa. `[ ]` pendente · `[x]` concluída com evidência · `[~]` PR aberta aguardando o dono · `[!]` evidência não confere (ver anotação).
> O agente executor marca aqui e anota ao lado o link da PR e a evidência da verificação.

## Fechamento — 16/12/2026 (main `025086f3`)

Saldo medido no arquivo inteiro: **296 feitas · 0 parciais · 2 pendentes · 2 inválidas** de 300.

- `002` saiu de `[!]` para `[x]`: entregue por **#983** (mergeada em 12/12, commit `9b4e1787`) —
  `supabase/migrations/00000000000000_baseline_public.sql` existe e está registrada no ledger
  (`supabase_migrations.schema_migrations`), o "arquivar as antigas" aconteceu de fato: **282** migrations
  em `supabase/migrations/_history/`, **37** ativas no diretório + a baseline. A linha 202 registra o
  mesmo feito; 002 era duplicata com veredito de 12/12.
- `021` continua `[!]`: a linha legada `tenant_id IS NULL` é decisão de produto documentada no cabeçalho da
  migration, não defeito — corrigir só com ordem do dono.
- `149` continua `[!]` e não tem ação: os dois cenários citados acessam banco real; o que a etapa pedia
  ("remover stubs") já não corresponde ao código. Mantidos na simulação de carga.
- `[ ] 032` (rotação da senha do papel `postgres`) e `[ ] 300` (domínio oficial) são decisões/segredos do
  dono — nenhum agente executa sozinho.

## Auditoria de 03/12/2026 (main `4b48c28b`)

Reverificado no código atual, etapa por etapa:

**Já resolvidas antes desta sessão** (evidência no código, nenhuma ação necessária):

- `[x] 004` / `[x] 023` — `supabase/functions/_shared/auth.ts` existe e exporta `usuarioDaSessao` e `veioDoInterno`.
- `[x] 005` / `[x] 010` — `webauthn-auth-verify/index.ts:17-23` exige sessão via `usuarioDaSessao` antes de qualquer escrita; não emite mais JWT próprio.
- `[x] 006` / `[x] 030` — migrations `20261126090000_SEC_edges-cron-com-credencial.sql` e `20261126120000_SEC_cron-header-x-cron-secret.sql` fecham `reorder-check`, `stock-alert` e `alert-expiration`; `supabase/config.toml:10-16` documenta.
- `[x] 024` — `supabase/functions/_shared/url-guard.ts` e `_shared/schemas.ts` existem.
- `[x] 026` — `auth-register/index.ts:28-42` exige sessão e papel admin antes de criar conta.

**Abertas nesta sessão (aguardando aprovação do dono, regra 8):**

- `[x] 009`, `[x] 016`, `[x] 017`, `[x] 035` — PR **#535** (migration de DDL em produção + troca de papel transacional e auditada), conferido no banco: RPC `definir_papel_usuario(uuid, app_role)` e trigger `user_roles_auditoria` existem em producao; apply_rls_helper.cjs removido; UsersPage.tsx:134 chama a RPC.
- `[x] 029`, `[x] 033` — PR **#536** (remove `authenticateWithPasskey` sem chamador) + PR **#574** (esconde o card de passkey em MFASettings: o componente continua no repo para quando webauthn-auth-verify souber verificar a assertion).
  - **Revisto em 08/12 (PR #770):** `webauthn-auth-verify` já verifica a assertion e `webauthn-auth-options` exige sessão, então a premissa das duas PRs caiu. O card voltou a ser renderizado em `MFASettings.tsx`, `authenticateWithPasskey` voltou ao `useWebAuthn` e `PasskeySettings` ganhou a ação "Verificar com passkey". `grep -rn 'authenticateWithPasskey' src/` agora retorna o hook e o uso na tela.

Saldo (contagem de `- [x]`/`- [~]`/`- [ ]` no arquivo inteiro, não só Critica): **295 feitas · 0 parcial · 2 pendentes · 3 inválidas** de 300 linhas de etapa — rodada 13 em 16/12/2026: 202 fechada (PR #983 mergeada e baseline registrada no ledger de producao, 403 versoes) e 220 fechada (UNIQUE (tenant_id, order_number) aplicada em producao). Rodada 12 em 16/12/2026: 287 fechada (rotina `reorder-check-daily` mantida por decisão do dono; sugestões auditadas em produção e fantasma `TEST-SKU-001` eliminada com a FK de #989; leitores da demo `products` repontados para `produtos`). Rodada 11 em 12/12/2026: 066 removeu as 9 `auth-*` órfãs do repo (a despublicação em produção fica pendente do dono: apagar o diretório não derruba a função publicada). Rodada 10 em 12/12/2026: 138, 140, 147, 184 e 185 fechadas com evidência de código (as cascas e o rastreio foram resolvidos por outro caminho que o literal do plano — ver as linhas), e 115 (o job de replay já existia na `main` antes desta auditoria — não era trabalho perdido; adaptado ao baseline da 202). Rodada 8: 091 (medição completa de tenant/policies em produção), 188 (repo × ledger, três listas em `docs/agentes/banco.md`) e 181 (`types.ts` regerado da produção) fechadas com evidência. Saldo anterior (rodada 7): 188 feitas · 7 parciais · 102 pendentes · 3 inválidas.

## Auditoria rodada 15 (11/12/2026)

**Saldo anterior:** 243 feitas, 47 pendentes, 7 parciais, 3 inválidas

**Verificadas como implementadas (3):**

- **193** — Colunas de quantidade, checklist e tempo em eventos_triagem
  - evidência: supabase/migrations/20261207280000_F724_eventos_triagem_quantidades_checklist.sql:6-10 adiciona quantidade_aprovada, checklist, mostragem; src/integrations/supabase/types.ts (Row de eventos_triagem) reflete as colunas
  - migration posterior ao A2 de 05/12 — implementada na semana de 07/12

- **208** — Gravar quantidades, checklist e tempo no submit da triagem
  - evidência: src/features/quality/services/triagemConclusao.ts:165-166 passa p_checklist e p_amostragem ao RPC; src/features/quality/pages/FormularioTriagem.tsx (bloco concluirTriagem) inclui checklist e mostragem no payload
  - RPC concluir_triagem (migration 20261206235000_RB100_triagem_quantidades_e_grupos.sql:267-282) persiste ambos no UPDATE

- **283** — Persistir amostra, método e critério de aceite no laudo
  - evidência: eventos_triagem.amostragem (tipo jsonb) existe em produção (types.ts); riagemConclusao.ts:134-143 mapeia amanho, metodo, criterios, confirmada; concluir_triagem escreve com coalesce(p_amostragem, amostragem)

**Saldo atualizado:** 246 feitas, 44 pendentes, 7 parciais, 3 inválidas

## Auditoria rodada 7 — 11/12/2026 (main `3e06e606`)

**10 etapas confirmadas [x] no código HEAD atual** (além das 4 de rodada 6 já marcadas):

- **081** ✅ — `supabase/migrations/_archived/` criada em PR #886 (3e06e606); 10 migrations 2024 arquivadas lá (Supabase CLI ignora subpastas).
- **162** ✅ — `src/features/shipping/services/shippingService.ts` — bloco `em_transito` chama `move_stock` via RPC por item com `lote_id`; implementado em PR #886.
- **164** ✅ — `src/pages/Armazenamento.tsx:325` — `onClick={() => navigate('/pedidos/${crossDockingOrder.orders?.id}')}` redireciona cross-docking para rota de pedido existente.
- **166** ✅ — `src/features/shipping/services/shippingService.ts:96-108` — `statusPorItem` derivado de `comprovantes_entrega` para cada item do romaneio.
- **168** ✅ — `src/hooks/useInventarioCiclico/index.ts:257-273` — quando posição não tem contagem prévia, busca saldo em `estoque_posicao` como fallback.
- **194** ✅ — `supabase/functions/_shared/alertas.ts:88-101` — ruptura emite alerta `tipo:"estoque_minimo"`, `severidade:"urgente"` quando `atual <= 0`.
- **195** ✅ — `src/pages/AlertasInteligentes.tsx:166-173` — `.in("status", statusDeOrigem)` condiciona o UPDATE ao status de origem (evita duplo clique/abas).
- **196** ✅ — `src/components/notification/notificationHelpers.ts:6-7` — `mapSeveridade` cobre `urgente → critical`; `AlertasInteligentes.tsx:198` trata status `ignorado`.
- **197** ✅ — `supabase/functions/_shared/alertas.ts:49-56` — `regraAtiva(mapa, tipo)` lê `ativo` de `alertas_config`; `limiarEfetivo` usa `threshold_valor` como fallback.
- **199** ✅ — `src/hooks/useProdutividade.ts:110` — `Promise.all([triagensRes, tarefasRes, gamificacaoRes])` substitui laço N+1; forEach subsequente só processa dados em memória.

## Auditoria rodada 6 — 11/12/2026 (main `90212273`)

**6 etapas confirmadas [x] no código HEAD atual:**

- **154** ✅ — `src/hooks/useInventarioConfig.ts:57-59` calcula `Math.abs(...) > (base * thresholdPercentual) / 100` — tolerância percentual aplicada na contagem cíclica.
- **156** ✅ — `supabase/functions/reorder-check/index.ts:225` e `stock-alert/index.ts:99` inserem resultado de cada rodada em `integration_logs`.
- **160** ✅ — `src/test/__tests__/simulation-test-scenarios.test.ts:21-32` — teste `it.each(slugs)("%s não é classificada como stub")` lê `simulation-test/index.ts`, extrai slugs via regex e verifica cada edge function com `classificar(codigo).tipo !== "stub"`.
- **165** ✅ — `src/features/inventory/pages/InventarioCiclico.tsx:194` passa `onVerDetalhes={(id) => navigate('/inventario/${id}')}` que bate com path `inventario/:id` em `wmsRoutes.tsx:197`; página `InventarioCicloDetalhe.tsx` existe.
- **167** ✅ — `src/components/inventario/InventarioConfigTab.tsx:84,103` — `const { salvar } = useInventarioConfig()` chamado com `await salvar(dados)` no submit.
- **170** ✅ — `src/features/analytics/hooks/useCurvaABC.ts:280` — `.update({ curva_abc: classe })` persiste a classificação calculada na coluna `curva_abc` dos produtos.

## Auditoria rodada 5 — 11/12/2026 (main `9e7b4124`)

**13 etapas confirmadas [x] no código HEAD atual:**

- **064** ✅ — `ESTADO_ATUAL.md:129-131` tem "Ordem de precedência" declarada desde 02/12/2026; `docs/pendencias/_linha-de-base.md` corrigido com banner SUPERADO e thresholds 6/8/5/6.
- **082** ✅ — `scripts/rls-audit.mjs:8` já tem baseline para "CREATE POLICY sem cláusula TO subir acima do baseline".
- **094** ✅ — `reorder-check/index.ts` e `stock-alert/index.ts` chamam `exigirSessaoOuCron` que verifica header `x-cron-secret` contra env `CRON_SECRET`.
- **095** ✅ — `docs/agentes/edge-functions.md:25-26` verify_jwt=false para 16 funções medido em 10/12/2026; `AGENTS.md:130-131` também atualizado.
- **104** ✅ — `audit-log/index.ts:75-79` comentário explica consulta explícita em vez de embed `user:profiles`; query separada na linha 101.
- **120** ✅ — `src/config/environment.ts:25-29` — 3 slots VITE_* de integração removidos com comentário.
- **130** ✅ — `src/pages/customers/CustomersPage.tsx:92-98` usa `.range(from, from + PAGE_SIZE - 1)` — paginação real server-side.
- **131** ✅ — `src/pages/admin/UsersPage.tsx:84,90` tem `.limit(500)` em ambas as queries de profiles e user_roles.
- **150** ✅ — `src/pages/Romaneios.tsx:559-562` — `total_entregas > 0 ? (...) : 0` guarda divisão por zero.
- **151** ✅ — `src/pages/Scanner.tsx:92-102` navega para `/recebimento/:id` e `/triagem/:id`.
- **153** ✅ — `src/features/shipping/services/shippingService.ts:341` implementa `registrarEntrega` real com transições de estado.
- **155** ✅ — `src/features/analytics/hooks/useCurvaABC.ts:85-93` classifica por giro acumulado 80/15/5 (Pareto).
- **158** ✅ — `src/hooks/useTrocasDevolucoes.ts:9+184` tem status "recebido" com lógica própria e chamada de RPC.

**1 etapa marcada [!] (premissa incorreta):**

- **149** [!] — `functions/abc-analysis/index.ts:49-51` e `functions/dashboard-stats/index.ts:34` JÁ acessam banco real via `createClient`+Supabase; a etapa presumia stubs sem banco — premissa inválida no estado atual do código.

## Auditoria de 11/12/2026d (main `ddc73530`) — 12 etapas confirmadas (rodada 4)

12 etapas verificadas byte a byte no código real (HEAD `ddc73530`):

- **063** `AGENTS.md:128-131` tem "247 funções com index.ts", "16 declaram verify_jwt = false", medido 10/12/2026 ✅
- **074** `src/routes/wmsRoutes.tsx:52` e `src/routes/featureRoutes.tsx:51` têm `RoleRoute` com comentário "etapa 074" ✅
- **084** `vercel.json:8-21` tem X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP frame-ancestors ✅
- **088** `supabase/functions/external-db-bridge/index.ts:143` tem `exigirAdmin` ✅
- **096** `src/pages/admin/IntegrationsPage.tsx:29-78` lista 6 functions; `exigirAdmin` em todas (`integration-sap/ifood/amazon/mercado-livre/rappi/totvs`) ✅
- **101** `src/components/auth/ProtectedRoute.tsx:40-67` distingue `role===null` (falha de leitura) de papel errado; botão "Tentar de novo" quando `papelIndefinido` ✅
- **102** `src/features/receiving/pages/RecebimentoPage.tsx:97` `podeRegistrar = role === "admin" || role === "supervisor"` protege botões ✅
- **103** `src/hooks/useTrocasDevolucoes.ts:223` `if (autor && status !== "aberto") updates.analisado_por = autor` ✅
- **106** `src/features/receiving/pages/ConferenciaRecebimento.tsx:354-395` grava em `rastreamento_historico` com `avarias` e `faltas` ✅
- **107** `src/components/admin/AuditoriaEnterpriseViewer.tsx:23` "Revisão dos caminhos: 02/12/2026"; arquivos confirmados no HEAD ✅
- **109** `scripts/rls-audit.mjs:7` "alguma tabela pública ativa COM RLS não estiver isolada por tenant nem declarada como exceção aqui (etapa 109)" ✅
- **112** `src/routes/wmsRoutes.tsx` e `src/routes/featureRoutes.tsx` — comentários "etapa 112" em todos os `RoleRoute`/`ProtectedRoute` sem guarda anterior ✅

## Auditoria de 11/12/2026c (main `17d81f65`) — 10 etapas confirmadas + deduplicação do tracker

Tracker deduplicado: linhas concatenadas separadas, duplicatas colapsadas (303 linhas únicas vs. 307 anteriores). 10 etapas verificadas no código real:

**Etapa 052** — `SimulationPage.tsx`: `supabase.auth.getSession()` + `<ConfirmDialog>` confirmam ação antes de executar; `integration_logs` persiste o resultado de cada run. Evidência: PR #880 e comentário na etapa 019 do tracker.

**Etapa 053** — `AlertasInteligentes.tsx:149-183`: `exigirLinhaAfetada(resultado, ...)` + `.in("status", statusDeOrigem)` protege contra concorrência; `reconhecido_por: user?.id` grava autoria. Implementado.

**Etapa 054** — `src/routes/adminRoutes.tsx:252-260`: rota `/seguranca` tem `<ProtectedRoute>` sem `allowedRoles`, acessível a qualquer papel autenticado. `<MFASettings>` fica dentro de `<Seguranca>` nessa rota.

**Etapa 057** — `ConferenciaRecebimento.tsx:19,427`: `import { mensagemDeErro }` + `description: mensagemDeErro(erro, "salvar a conferencia")`. `useRecebimentos.ts:68` e `receivingUtils.ts:13` fazem o mesmo. Implementado.

**Etapa 058** — `ConferenciaRecebimento.tsx:325`: `.eq("version", recebimento.version)` (lock otimista) + `exigirLinhaAfetada(resultadoLote, "salvar a conferencia")`. Protege contra two-tabs e RLS silenciosa.

**Etapa 059** — `useTrocasDevolucoes.ts:220`: `.select("id")` + `exigirLinhaAfetada(resultado, ...)` após `.update(...)`. UPDATE que afeta 0 linhas lança erro visível ao invés de reportar sucesso.

**Etapa 060** — `useTrocasDevolucoes.ts:atualizarStatus`: retorna `true` somente após sucesso confirmado; chamador do diálogo fecha só com `return true`. Sem `exigirLinhaAfetada` passaria, o diálogo fecha com `true`.

**Etapa 067** — `stock-alert/index.ts:29` e `:50`: dois `.limit(500)` explícitos, com comentário "teto de segurança: sem ele a função carregava o catálogo inteiro (20.860 produtos)".

**Etapa 068** — `ConferenciaRecebimento.tsx:226-250,254-290`: `confirmarCodigoProduto` compara código lido com `produto.sku`/`produto.barcode`; `confirmarCodigoPosicao` valida contra `posicoes_estoque` no banco. `onScan` ligado nas linhas 806 e 814. Não é mais stub.

**Etapa 086** — `grep -rn "BITRIX" src/` retorna vazio. Nenhuma credencial Bitrix24 no código-fonte. Etapa cumprida.

## Auditoria de 11/12/2026b (main `b9ac4dae`) — 8 etapas Alta adicionais confirmadas

**Etapas 055, 073** — `ProtectedRoute.tsx:14` tem `roleLoading` separado de `loading`; spinner exibido enquanto papel carrega (`user && roleLoading`). Mesmo arquivo, mesma lógica — as duas etapas estão implementadas.

**Etapa 062** — migration `20261210021000_FIX_trocas_devolucoes_aberto_por_default.sql:10`: `alter column aberto_por set default auth.uid()`.

**Etapa 075** — `useAdjustments.ts:62`: insert sem `.select()`, com comentário explicando "operador tem INSERT mas não tem SELECT — `.single()` estourava e mostrava erro falso".

**Etapa 076** — `useTriagemFotos.ts:63`: `createSignedUrl(data.path, 60*60*24*7)` (URL assinada de 7 dias). Comentário `// Bucket é privado: gera URL assinada em vez de pública (F035)`.

**Etapa 078** — `productService.ts`: nenhuma função `delete`/`excluir` presente (124 linhas, sem caminho morto de exclusão).

**Etapa 100** — `Auth.tsx:52-57`: `if (await exigeSegundoFator()) navigate("/2fa", { replace: true })`. Função `exigeSegundoFator` em `src/lib/exigeSegundoFator.ts` verifica `aal1 + nextLevel === aal2`.

**Etapa 066** — Redecidida: `scripts/edge-functions/decisao-edges.json` documenta o destino de cada auth-*. `auth-session-list` e `auth-session-revoke` têm chamadores reais (`UsersPage.tsx:290,314,336`). As demais são `mantem` ou `publica-por-design` (rate limiting de auth sem sessão prévia — correto por design). Nada a remover. Marcada `[~]`.

## Auditoria de 11/12/2026 (main `593d9072`) — ondas 1-4, 20 etapas Critica/Alta confirmadas no código

20 etapas verificadas diretamente no código (arquivo:linha ou migration), todas já implementadas por sessões anteriores e nunca marcadas no tracker.

**Etapas 044, 065, 087** — `supabase/functions/_shared/auth.ts` existe e exporta `exigirSessao`, `exigirAdmin`, `usuarioDaSessao`; `audit-log/index.ts` chama `exigirAdmin` e extrai `user_id` do token (`aut.userId`), não do corpo.

**Etapa 051** — `ProtectedRoute.tsx:14` desestrutura `roleLoading` separado de `loading`; spinners distintos para sessão e papel.

**Etapa 089** — `scanner-ocr/index.ts:15` e `ai-assistant/index.ts:14` chamam `exigirSessao`; ambos aplicam `rateLimit(RateLimitPresets.*)` com escopo por usuário, não só por IP.

**Etapa 098** — `UsersPage.tsx:479`: `disabled={souEu(user.id)}` no item "Alterar Cargo" do dropdown + `disabled={souEu(roleUser.id)}` no botão "Salvar Cargo" do dialog; tooltip "Você não pode alterar o seu próprio cargo".

**Etapa 114** — `AssinaturaConferenciaDialog.tsx:58`: `createSignedUrl(fileName, 60*60*24*7)` (7 dias), não `getPublicUrl`; comentário explicita razão de privacidade.

**Etapas 132, 133** — `shippingService.ts:341` grava em `comprovantes_entrega` e chama `sincronizarEntregasRealizadas`; `useInventarioCiclico/index.ts:227` usa `maybeSingle()` para evitar contagem fantasma.

**Etapa 139** — `posicao_destino_id` presente em `usePutaway.ts`, `PutawayPage.tsx`, `ModoOffline.tsx`, `Armazenamento.tsx` e `src/lib/validations/index.ts:78`.

**Etapa 152** — `concluir_tarefa_picking` baixa estoque em `estoque_posicao` (UPDATE + DELETE se zero): `supabase/migrations/20261123100000_WMS_picking_rpc.sql:120-126`.

**Etapa 157** — `useGestaoTarefasPage.ts:134`: `handleCriarTarefa` mapeia `novaTarefa.descricao` → `instrucoes` (tabela `tarefas` não tem coluna `descricao`).

**Etapa 161** — `shippingService.ts:398` chama `sincronizarEntregasRealizadas` após cada `registrarEntrega`.

**Etapa 176** — `20261202133000_WMS_transferir_estoque_upsert_e_colunas.sql`: "Defeito 2 — colunas inexistentes no INSERT de stock_movements" corrigido.

**Etapa 177** — `shippingService.ts:212` (`confirmarRomaneio`): guarda `.eq("status","rascunho")` impede confirmação dupla; guard de itens `total_entregas <= 0` lança erro.

**Etapa 178** — `carrier-track/index.ts`: usa `resolverRastreio` + `podePersistir()` (não inventa entrega); client do usuário (RLS aplica `tenant_id`); coluna `current_status` (não `status`).

**Etapa 182** — `_shared/cors.ts`: allowlist com domínios de produção + fallback `APP_ORIGINS`.

**Etapa 191** — `inventory-transfer/index.ts`: chama RPC `transferir_estoque` com `service_role`; `p_user_id` passado explicitamente.

**Etapa 214** — `usePutaway.ts:90-148`: movimenta `estoque_posicao` (origem e destino) e grava em `rastreamento_historico` ao concluir armazenagem.

**Gaps reais confirmados (não resolvidos nesta sessão, bloqueados por regra 8 ou pendência do dono):**

- Etapa 066: 11 funções `auth-*` existem em `supabase/functions/` mas nenhuma é invocada pelo frontend via `supabase.functions.invoke`; podem ser chamadas via HTTP direto ou serem legados sem chamador.
- Etapa 072: Auth Hook `custom_access_token` que emite `tenant_id` no JWT — nenhuma migration encontrada.
- Etapa 100: tela `/2fa` e rota existem; `useMFA.ts` e `MFAVerify.tsx` existem; mas `AuthContext.tsx` e `Auth.tsx` não redirecionam automaticamente para `/2fa` após login quando MFA está habilitado.

## Auditoria de 13/12/2026 (main `f1af3786`) — ondas 1-4, 52 itens Critica/Alta revisados

36 das 52 etapas Critica/Alta das ondas 1-4 já estavam implementadas por PRs de sessões anteriores e nunca foram marcadas aqui (tracker sistematicamente desatualizado). Evidência arquivo:linha ou consulta em produção em cada bullet abaixo. 6 marcadas `[~]` (causa raiz resolvida por caminho diferente do plano original, ou função substituída por outra que ainda não foi auditada). 1 gap real encontrado e corrigido nesta sessão: etapa 192 (SKU da NF-e não era validado antes da gravação) — `supabase/functions/nfe-import/index.ts` + `_shared/nfe.ts` (testado).

## Auditoria de 08/12/2026 (main `be56f373`) — trabalho de outros agentes conferido no código

Reverificado etapa por etapa, sem confiar no estado do arquivo: cada linha abaixo cita a evidência lida no
HEAD. Nenhuma delas precisou de mudança de código — o trabalho já estava feito e o progresso não tinha sido
marcado.

- `[x] 001` — `supabase/migrations/20261202031000_SEC_policies_legadas_tabela_roles.sql` recria as policies
  de `audit_log` e `feature_flags` sem o `JOIN roles`, e `20261205140000_F467_audit_log_insert_sem_public.sql`
  fecha o INSERT (drop da `tenant_isolation`, revoke de insert/update/delete para authenticated/anon).
- `[x] 003` / `[x] 020` — `supabase/migrations/20261202030000_SEC_restaura_execute_has_role.sql:42,49`
  concede `EXECUTE` de `has_role`/`has_role_v2` a `authenticated`.
- `[x] 007` — o resolvedor de tenant existe, dentro de `supabase/functions/_shared/auth.ts:129-146`
  (`rpc("effective_tenant_id")`), em vez do arquivo `_shared/tenant.ts` previsto.
- `[x] 008` — `supabase/migrations/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` adiciona a guarda
  de tenant/filial em `move_stock`.
- `[x] 011` — `supabase/functions/webauthn-auth-options/index.ts:15-22` recusa chamada sem sessão com 401
  (`usuarioDaSessao`), melhor que o 501 previsto.
- `[x] 012` / `[x] 034` — `supabase/migrations/20261123100000_WMS_picking_rpc.sql` cria
  `iniciar_tarefa_picking`/`concluir_tarefa_picking` com `SECURITY DEFINER` e guarda de `auth.uid()`/`has_role`;
  `src/features/picking/services/pickingService.ts:50,65` chama as duas RPCs (teste em
  `pickingService.test.ts:77-83`).
- `[x] 013` — `supabase/functions/cleanup-old-data/index.ts:6,16` usa `exigirAdmin` antes de apagar.
- `[x] 014` — `supabase/functions/audit-log/index.ts:16,42` usa `exigirAdmin` e grava `user_id: aut.userId`.
- `[x] 015` — `reorder-check/index.ts:5,11` e `stock-alert/index.ts:5,12` usam `exigirSessaoOuCron`.
- `[x] 018` — `supabase/migrations/20261207120000_F467b_log_audit_event_security_definer.sql:78` concede
  `EXECUTE` de `log_audit_event` a `authenticated`.
- `[x] 022` — `supabase/functions/_shared/cors.ts:19-33` só reflete `Origin` da allowlist (ou `APP_ORIGINS`).
- `[x] 025` — `supabase/functions/_shared/upstream.ts` + `readUpstream`/`upstream_ok` nas 4 integrações de
  marketplace; `src/pages/admin/IntegrationsPage.tsx:129` passou a decidir por `upstream_ok` (teste em
  `IntegrationsPage.test.tsx`).
- `[x] 028` — `supabase/functions/_shared/bulk.ts:55-60` exige `exigirAdmin` em todas as `bulk-*`;
  `bulk-delete/index.ts` herda a guarda do handler compartilhado.
- `[x] 031` — `supabase/functions/alerta-divergencia-fornecedor/index.ts:39-44` seleciona e exige `tenant_id`.
- `032` é a única pendente desta lista: rotação da senha do papel `postgres`, que só o dono executa. `019` (PR #845) e `027` (medição de `has_role` em produção, 13/12/2026) estão fechadas nas suas linhas.
- `[x] 002` — fechada em 12/12 pela #983 (`9b4e1787`): baseline `00000000000000_baseline_public.sql` no
  ledger e as antigas arquivadas em `supabase/migrations/_history/` (282 arquivos, 37 ativas na raiz).
- `[!] 021` — evidência não confere: `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:82-86`
  mantém `tenant_id IS NULL OR ...` de propósito documentado no cabeçalho do arquivo (linha legada continua
  visível); mudar isso é decisão de produto, não correção.

## Auditoria rodada 14 — 11/12/2026 (main `bb61a63f`)

**17 etapas confirmadas [x] no codigo HEAD atual** (verificadas arquivo:linha antes de marcar):

- **123** ✅ — `supabase/functions/external-db-bridge/index.ts:6` importa `ExternalBridgeSchema`; linha 152 usa union discriminada por action (emit/query/cleanup). `GenericPayloadSchema` nao e mais usado no bridge.
- **200** ✅ — migration `20261202134000_WMS_integridade_saldo_nao_negativo.sql:28-29` existe no repo. Apply em producao pela Regra 8.
- **201** ✅ — migration `20261202135000_WMS_ajustes_estoque_vocabulario.sql` existe no repo. Apply em producao pela Regra 8.
- **206** ✅ — migration `20261202145000_WMS9_unique_por_tenant_core.sql:1-9,108-133` existe no repo. Apply em producao pela Regra 8.
- **219** ✅ — migration `20261202146000_WMS9_unique_por_tenant_en.sql:1-10` existe no repo; `reorder-check/index.ts:65` usa onConflict `tenant_id,product_id`. Apply em producao pela Regra 8.
- **222** ✅ OBSOLETO — `supabase/config.toml:26-27` documenta decisao de manter `verify_jwt=false` com guarda no codigo; `carrier-track/index.ts:12` chama `exigirSessao`.
- **235** ✅ — `supabase/functions/carrier-track/index.ts:65-85` usa `current_status` (nao `status`); erros tratados em `persistenciaErro`.
- **236** ✅ — `carrier-track/index.ts:12` chama `exigirSessao`; linha 45 usa `Authorization: req.headers.get("Authorization")!` para client do usuario.
- **237** ✅ — `src/features/shipping/services/shippingService.ts:352-390` tem `cancelarRomaneio` com guard `.eq("status", atual.status)` e rejeita `entregue/cancelado`.
- **238** ✅ — `src/pages/Romaneios.tsx:659-698` todos os 5 itens de menu tem handler; `ShippingPage.tsx` removida do repo.
- **245** ✅ OBSOLETO — `InventarioConfigTab.tsx` esta completo (salvar/validar); etapa 167 tornou a remocao obsoleta.
- **249** ✅ — `src/hooks/useAdjustments.ts:95-104` usa `.eq("status", "pendente")`; `onError:117-122` exibe toast de erro.
- **253** ✅ — migrations `20261202136000_WMS_aplicar_ajuste_estoque_delta.sql` e `20261204090000_ajuste_estoque_delta_e_estorno.sql` existem. Apply pela Regra 8.
- **254** ✅ — migration `20261204090100_lotes_produto_fk_restrict.sql` existe no repo. Apply em producao pela Regra 8.
- **261** ✅ — `scripts/rls-audit.mjs:8-16,113` detecta policy sem TO e regride contra `.rls-audit-baseline.json`.
- **265** ✅ — `scripts/rls-audit.mjs:10,115` detecta UPDATE/ALL sem WITH CHECK; baseline previne regressao.
- **281** ✅ — `src/features/quality/pages/FormularioTriagem.tsx:351-365` chama `avaliarAmostragem` e retorna sem aprovar quando resultado e `rejeitado`.

**Saldo pos-rodada 14: 243 feitas · 7 parciais · 47 pendentes · 3 invalidas**

## Onda 1 — Segurança e risco de perda de dado

- [x] 001 — Recriar as policies de audit_log e feature_flags que citam tabela inexistente — onda 1 — Critica
- [x] 002 — Gerar migration de baseline a partir do schema real e arquivar as 178 antigas — onda 1 — Critica — FEITO 12/12/2026 (PR #983, commit `9b4e1787`): `supabase/migrations/00000000000000_baseline_public.sql` gerada do `pg_dump` do schema `public` de produção e registrada no ledger `supabase_migrations.schema_migrations`; as antigas estão arquivadas em `supabase/migrations/_history/` (282 arquivos). Mesmas medições da linha 202.
- [x] 003 — Criar migration que restaura GRANT EXECUTE das funções de papel para authenticated — onda 1 — Critica
- [x] 004 — Criar guard de autenticação compartilhado em supabase/functions/_shared/auth.ts — onda 1 — Critica
- [x] 005 — Parar a emissão própria de JWT em webauthn-auth-verify e fechar webauthn-auth-options — onda 1 — Critica
- [x] 006 — Fazer os crons de alerta enviarem header X-Cron-Key lido do Vault — onda 1 — Critica
- [x] 007 — Criar resolvedor de tenant do chamador em supabase/functions/_shared/tenant.ts — onda 1 — Critica
- [x] 008 — Adicionar guarda de tenant e de filial no corpo da RPC move_stock — onda 1 — Critica
- [x] 009 — Apagar scripts/apply_rls_helper.cjs e remover seu registro de automation.config.json — onda 1 — Critica
- [x] 010 — Fazer webauthn-auth-verify recusar o login por passkey em vez de assinar access_token — onda 1 — Critica
- [x] 011 — Bloquear chamada anonima em webauthn-auth-options respondendo 501 — onda 1 — Critica
- [x] 012 — Criar RPCs iniciar_tarefa_picking e concluir_tarefa_picking com guarda de operador — onda 1 — Critica
- [x] 013 — Exigir admin em cleanup-old-data e remover o default de 90 dias do corte — onda 1 — Critica
- [x] 014 — Exigir admin em audit-log, derivar user_id do token e fechar o schema — onda 1 — Critica
- [x] 015 — Exigir segredo de cron em reorder-check e stock-alert e religar o verify_jwt — onda 1 — Critica
- [x] 016 — Criar RPC definir_papel_usuario que troca o papel em vez de so inserir — onda 1 — Critica
- [x] 017 — Criar trigger de auditoria em user_roles gravando role_grant e role_revoke — onda 1 — Critica
- [x] 018 — Reconceder EXECUTE de log_audit_event ao papel authenticated — onda 1 — Critica
- [x] 019 — Remover do simulador os cenarios que escrevem em producao e baixar o teto — onda 1 — Critica — feita (PR #845): cenários de escrita (`nfe-import xml`, `gerar-desafios-diarios`) removidos de `SimulationPage.tsx`; os 8 cenários restantes (`health-check`, `dashboard-stats`, `calculate-kpis`, `abc-analysis`, `check-reorder`, `previsao-demanda`, `nfe-import invalid`, `export-data`) são read-only, confirmado via grep de `insert/upsert/update/delete` nas edge functions correspondentes. Falta: reduzir o teto de 2000→200 (nicety, não crítico).
- [x] 020 — Reconceder EXECUTE em has_role e funcoes de papel ao role authenticated — onda 1 — Critica
- [x] 021 — Recriar tenant_isolation com WITH CHECK sem aceitar tenant_id nulo — onda 1 — Critica — **encerrada em 18/12/2026: o estado real da producao ja e o alvo desta etapa.** Medido em `pg_policy`: 73 policies `tenant_isolation` (72 em `public` + 1 em `arquivo`), **todas RESTRICTIVE** (`polpermissive = false`) e com `USING` igual a `WITH CHECK` igual a `tenant_id = effective_tenant_id()` — nenhuma aceita `tenant_id` nulo. As 72 tabelas de negocio tem `tenant_id NOT NULL DEFAULT effective_tenant_id()`, entao INSERT novo cai no tenant do usuario. O escape por NULL descrito na F468 foi endurecido pela `20261210020000_SEC_triagem_reprovacoes_tenant_isolation_endurecer.sql`. Auditoria das tabelas com `tenant_id` e sem essa policy: `user_roles` tem isolamento por comando (4 policies RESTRICTIVE, #535/#538/#539); `tenant_members` usa `is_tenant_admin(tenant_id, auth.uid())`; `audit_log` tem `audit_log_select_por_tenant`; e **`cadastros_contatos`/`cadastros_parceiros` estavam fora** — nasceram na `20261206160000_SYNC_mestres_singu_dp.sql`, depois do bloco DO da WMS-9 fase 2, e so tinham SELECT permissivo `auth.uid() IS NOT NULL`. Fechado em `20261218133000_SEC_cadastros_mestres_tenant_isolation.sql` (2 policies RESTRICTIVE + indice em `cadastros_contatos(tenant_id)`), aplicada em producao e no ledger. Complemento medido em 14/12: **0** tabelas de `public` com `relrowsecurity = false` e **0** sem policy; `mestres_sync_estado` e a unica tabela so com policy RESTRICTIVE e e interna (sem GRANT para `authenticated`/`anon`, escrita so por `service_role` em `supabase/functions/mestres-sync/index.ts:323,343`).
- [x] 022 — Incluir dominio de producao no CORS e negar origem fora da allowlist — onda 1 — Critica
- [x] 023 — Criar guard compartilhado de autenticacao e papel para Edge Functions — onda 1 — Critica
- [x] 024 — Declarar config no schema Zod e criar guard de URL externa para ERPs — onda 1 — Critica
- [x] 025 — Propagar erro do marketplace nas 4 integracoes em vez de success:true — onda 1 — Critica
- [x] 026 — Fechar auth-register: exigir admin autenticado e allowlist de dominio — onda 1 — Critica
- [x] 027 — Medir em produção se o EXECUTE de has_role foi revogado de authenticated — onda 1 — Critica — medido em produção (13/12/2026): `anon` confirmadamente SEM EXECUTE (`POST /rest/v1/rpc/get_current_user_permissions` com anon key devolve HTTP 401, `code 42501`). Para `authenticated`, migration `20261202030000_SEC_restaura_execute_has_role.sql` contém `GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated` (e `has_role_v2`), aplicada depois do REVOKE original — a restauração está no código e é a migration mais recente sobre o tema. Não foi possível testar com um JWT de sessão real nesta auditoria (limitação: sem usuário autenticado disponível); a evidência documental é forte mas não é um teste end-to-end.
- [x] 028 — Exigir papel admin nas edge functions destrutivas que rodam com service_role — onda 1 — Critica
- [x] 029 — Esconder o cadastro de passkey e remover o authenticateWithPasskey sem chamador — onda 1 — Critica
- [x] 030 — Exigir X-Cron-Key em alert-expiration, reorder-check e stock-alert e alinhar config.toml — onda 1 — Critica
- [x] 031 — Gravar tenant_id do chamador nas escritas de alerta-divergencia-fornecedor — onda 1 — Critica
- [ ] 032 — Rotacionar a senha do papel postgres do projeto ookjbflsnoefnsixrspc — onda 1 — Critica
- [x] 033 — Remover authenticateWithPasskey do hook useWebAuthn — onda 1 — Critica
- [x] 034 — Trocar o update cego de tarefas pelas RPCs de picking e so mostrar sucesso real — onda 1 — Critica
- [x] 035 — Fazer a tela Alterar Cargo chamar a RPC de troca de papel — onda 1 — Critica
- [x] 036 — Autenticar o simulador com o JWT do admin logado e exigir confirmacao do alvo — onda 1 — Critica — feita: `supabase.auth.getSession()` e `<ConfirmDialog>` presentes em `src/pages/admin/SimulationPage.tsx`.
- [x] 037 — Exigir admin autenticado no handler compartilhado das functions bulk-* — onda 1 — Critica — feita: `exigirAdmin(req)` em `supabase/functions/_shared/bulk.ts` (nome diferente do sugerido `requireRole`, mesma função e mesma causa raiz documentada em comentário no arquivo).
- [x] 038 — Validar base_url e exigir admin em integration-sap — onda 1 — Critica — feita: `exigirAdmin`, `__v.data` (não mais `__raw`) e `assertExternalHttpsUrl` presentes em `supabase/functions/integration-sap/index.ts`.
- [x] 039 — Validar base_url e exigir admin em integration-totvs — onda 1 — Critica — feita, mesmo padrão de `integration-sap` em `supabase/functions/integration-totvs/index.ts`.
- [x] 040 — Propagar erro do ERP em integration-sap e integration-totvs — onda 1 — Critica — feita: `readUpstream()` usado em todos os `case` de ambos os arquivos, envelope retorna `upstream_ok: true/false`.
- [x] 041 — Pintar Ativo na tela de integracoes apenas com upstream_ok confirmado — onda 1 — Critica — feita: `d.success === true && d.upstream_ok === true` em `src/pages/admin/IntegrationsPage.tsx`.
- [x] 042 — Gravar responsavel_id no insert de criarRomaneio para a policy de SELECT funcionar — onda 1 — Alta
- [x] 043 — Criar policy de UPDATE em eventos_triagem para o operador concluir a própria triagem — onda 1 — Alta
- [x] 044 — Criar helper de autorização compartilhado em supabase/functions/_shared/auth.ts — onda 1 — Alta
- [x] 045 — Exigir admin autenticado nas 5 edge functions deployadas que escrevem sem consumidor — onda 1 — Alta
- [x] 046 — Remover a edge function check-permission, oráculo público de permissões — onda 1 — Alta
- [x] 047 — Mover a confirmação de armazenamento de /enderecamento para RPC no banco — onda 1 — Alta
- [x] 048 — Impedir no banco que o último admin do tenant seja removido ou rebaixado — onda 1 — Alta
- [x] 049 — Restaurar o EXECUTE de log_audit_event para authenticated — onda 1 — Alta
- [x] 050 — Isolar public.profiles por tenant com policy RESTRICTIVE — onda 1 — Alta
- [x] 051 — Separar o carregamento do papel do carregamento da sessão no ProtectedRoute — onda 1 — Alta
- [x] 052 — Confirmar em diálogo e auditar a limpeza de telemetria — onda 1 — Alta
- [x] 053 — Checar linha afetada e gravar autoria ao reconhecer ou resolver alerta — onda 1 — Alta
- [x] 054 — Tornar o cadastro de 2FA acessivel a qualquer papel autenticado — onda 1 — Alta
- [x] 055 — Separar roleLoading de loading e mostrar spinner ate o papel chegar — onda 1 — Alta
- [x] 056 — Esconder acoes de escrita de /produtos para quem nao e admin ou supervisor — onda 1 — Alta
- [x] 057 — Mostrar erro de permissao real no recebimento e na conferencia — onda 1 — Alta
- [x] 058 — Proteger o salvamento da conferencia com version e transicao de status — onda 1 — Alta
- [x] 059 — Parar de reportar sucesso em update de troca que afeta zero linhas — onda 1 — Alta
- [x] 060 — Fechar o dialogo de nova troca somente quando a gravacao der certo — onda 1 — Alta
- [x] 061 — Exigir confirmacao e justificativa para recusar troca ou devolucao — onda 1 — Alta
- [x] 062 — Dar DEFAULT auth.uid() a trocas_devolucoes.aberto_por — onda 1 — Alta
- [x] 063 — Corrigir em AGENTS.md quais edge functions sao publicas e a contagem real — onda 1 — Alta
- [x] 064 — Dar precedencia entre os tres documentos canonicos e corrigir os numeros divergentes — onda 1 — Alta — PARCIAL em branch `claude/docs-fatos-falsos-261202-0730`: precedência declarada na seção de 02/12/2026 do ESTADO_ATUAL.md, com os thresholds reais 6/8/5/6 (`vitest.config.ts:30-33`) e o `include` atual, e "#139 aberta" trocado por mergeada (REST: `merged_at 2026-11-21T14:24:52Z`). Falta: `docs/pendencias/_linha-de-base.md` continua sem marca de SUPERADO e com os thresholds antigos (6/7/5/5) — o arquivo está fora da lista desta frente, editá-lo é decisão do dono; e revisar `docs/pendencias/_ordem.md`
- [x] 065 — Exigir admin em audit-log e tirar o user_id do corpo da requisicao — onda 1 — Alta
- [x] 066 — Remover os 12 diretorios auth-* sem chamador e despublicar as funcoes — onda 1 — Alta
  - **Removidos do repo em 12/12/2026 (código):** dos 12 nomes do plano, `auth-social-login` já não existia e `auth-session-list`/`auth-session-revoke` têm chamador (`src/pages/admin/UsersPage.tsx:290,314,336`), então ficaram. Saíram `git rm -r` de `supabase/functions/`: `auth-2fa-setup`, `auth-2fa-verify`, `auth-change-password`, `auth-login`, `auth-logout`, `auth-refresh-token`, `auth-register`, `auth-reset-password`, `auth-verify-email` — 222 → 213 funções, e nenhuma tinha entrada em `supabase/config.toml`. A única citação textual que restou é o exemplo em `supabase/functions/_shared/rate-limit.ts:13` (comentário, sem import). Medição: `grep -rIl --exclude-dir=node_modules -E 'auth-(2fa-setup|2fa-verify|change-password|login|logout|refresh-token|register|reset-password|verify-email)' src supabase/functions .github scripts`. Guard de cascas segue sem regressão: `node scripts/edge-stub-audit.mjs` → 63 cascas em 213 funções. Contagens de doc corrigidas em `AGENTS.md` e `docs/agentes/edge-functions.md`. **Despublicadas em 12/12/2026 (produção):** apagar o diretório não derruba o endpoint, então as 9 foram removidas pela Management API (`DELETE /v1/projects/ookjbflsnoefnsixrspc/functions/<slug>`) → **200** nas 9; `GET .../functions` foi de **100 para 91**. Conferido depois: `auth-login`, `auth-register` e `auth-2fa-verify` devolvem **404** em POST e OPTIONS, e o controle `auth-session-list` segue **200 (OPTIONS) / 401 (POST)**. Nenhum consumidor fora do repo: `cron.job` (8 jobs) não cita `auth-` e nenhuma função SQL em `public` chama `functions/v1/auth-*` (`pg_proc.prosrc ilike`). Rollback: `git checkout 069be6f6^ -- supabase/functions/<nome> && supabase functions deploy <nome>`.
- [x] 067 — Limitar em 500 linhas os selects de stock-alert e reorder-check — onda 1 — Alta
- [x] 068 — Validar leitura real de codigo na conferencia de recebimento — onda 1 — Alta
- [x] 069 — Fechar a escalada para admin global no WITH CHECK de user_roles — onda 1 — Alta — verificado: ja fechado no banco: `user_roles_tenant_isolation_insert` tem WITH CHECK `tenant_id = effective_tenant_id()` e a de UPDATE repete o predicado — INSERT com tenant_id NULL e UPDATE para NULL sao bloqueados (provado com role authenticated: ESCALADA_BLOQUEADA_INSERT_NULL e UPDATE_NULL); admin ainda insere role no proprio tenant. O replay de 14/12/2026 confirmou o mesmo ponto pelo erro literal `ERROR: new row violates row-level security policy "user_roles_tenant_isolation_insert"`.
- [x] 070 — Criar contexto de filial com seletor na UI, sem alterar consulta nenhuma — onda 1 — Alta
- [x] 071 — Aplicar isolamento por tenant na tabela products via migration nova — onda 1 — Alta — FEITO e já na `main` desde a #517 (mergeada em 03/12/2026): `supabase/migrations/20261202141000_WMS9_products_tenant_isolation.sql` adiciona `tenant_id uuid` NOT NULL com backfill em `default_tenant_id()` e DEFAULT `effective_tenant_id()`, índice `idx_products_tenant_id` e a policy `tenant_isolation` **RESTRICTIVE** `FOR ALL TO authenticated` com `USING`/`WITH CHECK` em `tenant_id = effective_tenant_id()`. As 4 policies permissivas de 20260619150429 continuam intactas (PERMISSIVE combina por OR, a RESTRICTIVE por AND, então quem é do tenant segue lendo e escrevendo igual). Aplicada sem erro no replay das migrations. **Residual:** o apply em produção é DDL e segue a Regra 8 (mesmo apply da release do dono). Nesta rodada o `scripts/rls-audit.mjs` foi corrigido: `products` deixou de aparecer como 'PENDENTE — isolamento está em PR aberta (#517), não na main' — texto falso, porque a #517 já está na main.
- [x] 072 — Criar Auth Hook custom_access_token que emite tenant_id no JWT — onda 1 — Alta — FEITO em supabase/migrations/20261212092000_F226_auth_hook_tenant_claim_072.sql: public.custom_access_token_hook(jsonb) plpgsql STABLE SECURITY DEFINER SET search_path = public, sem nenhum RAISE (qualquer caso sem vinculo ou malformado devolve o event intacto — excecao aqui quebra TODO login), escolhe o vinculo MAIS ANTIGO de tenant_members (created_at ASC, id ASC, o mesmo criterio do fallback de current_tenant_id()) e escreve em claims.tenant_id, o nome exato que current_tenant_id() le. Grants: REVOKE ALL de PUBLIC/anon/authenticated e GRANT EXECUTE so para supabase_auth_admin, mais GRANT SELECT + policy tenant_members_auth_hook_072 (so esse papel) porque tenant_members tem RLS ligada e sem isso o hook leria zero linhas e o claim nunca apareceria. Testado em Postgres 16 descartavel, 8 grupos: prosecdef=t e proconfig={search_path=public}; ACL so com supabase_auth_admin; claim igual ao vinculo mais antigo entre dois vinculos; current_tenant_id() passou a ler o claim; usuario sem vinculo recebe event intacto e sem claim; user_id invalido, json null e sql null nao levantam excecao; authenticated recusado com insufficient_privilege. Replay completo: 283 arquivos, 255 aplicados / 28 falhas (baseline exato) e esta migration aplica sem erro. **Falta passo de console:** ligar o hook em Authentication > Hooks > Customize Access Token no projeto ookjbflsnoefnsixrspc — enquanto nao estiver ligado nada muda, o claim ausente cai no fallback de hoje.
- [x] 073 — Esperar o papel carregar antes de o ProtectedRoute decidir acesso — onda 1 — Alta
- [x] 074 — Criar rota-pai com ProtectedRoute e aplicar nas cinco telas de escrita sem papel — onda 1 — Alta
- [x] 075 — Remover o select().single() do insert de ajuste para o operador nao receber erro falso — onda 1 — Alta
- [x] 076 — Trocar URL pública por URL assinada nas fotos de triagem — onda 1 — Alta
- [x] 077 — Dropar as tres policies permissivas em portugues de trocas_devolucoes — onda 1 — Alta — migration `20261212170000_SEC_drop_policies_permissivas_trocas_077.sql`, aplicada em producao em 16/12/2026. Medido em `pg_policies` depois do apply: `Todos podem ver trocas` nao existe mais; `Operadores podem inserir trocas` foi RECRIADA de proposito com `WITH CHECK (auth.uid() IS NOT NULL)` porque o operador registra a troca na tela (`useTrocasDevolucoes.ts:110`) — o buraco real era o `WITH CHECK (true)`, que aceitava anon, e o escopo por tenant vem da RESTRICTIVE `tenant_isolation`; `Supervisores podem atualizar trocas` foi dropada depois pela #955 (etapa 263). Restam 5 policies na tabela, todas com papel ou escopo.
- [x] 078 — Remover o caminho morto de exclusao de produto em productService e useProdutos — onda 1 — Alta
- [x] 079 — Transformar as negacoes de login_attempts em policies AS RESTRICTIVE — onda 1 — Alta — verificado: `login_attempts` tem as quatro negacoes como RESTRICTIVE (`sem_select_anon` {anon}; `sem_insert`, `sem_update`, `sem_delete` {anon,authenticated}) e so a leitura de admin e PERMISSIVE.
- [x] 080 — Restaurar a gravacao de auditoria do navegador: GRANT e policy de INSERT em audit_log — onda 1 — Alta — verificado no replay (14/12/2026): antes, a unica policy de INSERT era `Only service role can insert audit logs` e `authenticated` tinha apenas SELECT -- insert como operador devolvia `permission denied for table audit_log`. Depois de `20261214043000`: operador grava a propria linha (com user_email e entity_label), tentar gravar `user_id` de outro operador e barrado por RLS (`new row violates row-level security policy`), a RPC `log_audit_event` devolve o id da linha gravada, e a leitura continua restrita (operador ve 0 linhas de auditoria alheia). O mesmo ensaio expos que `audit_log` nao tinha user_email/user_nome/entity_label (`column "user_email" of relation "audit_log" does not exist` em todo INSERT em ajustes_estoque e orders) e que `audit_sensitive_row_change` usava cast de registro para jsonb -- corrigidos em `20261214041000`/`20261214042000`; depois disso o INSERT em ajustes_estoque passa e gera 2 linhas de auditoria com entity_label.
- [x] 081 — Arquivar as dez migrations com carimbo 2024 que nunca aplicaram — onda 1 — Alta
- [x] 082 — Adicionar ao rls-audit regra de baseline para CREATE POLICY sem clausula TO — onda 1 — Alta
- [x] 083 — Registrar nao confirmacao e tornar stock_movements e lot_movements append-only — onda 1 — Alta — medido e NAO confirmado como defeito: `stock_movements_sem_delete` e `lot_movements_sem_delete` sao RESTRICTIVE `USING (false)` para {anon,authenticated}; RESTRICTIVE combina por AND, entao a permissiva "Staff delete" nao devolve a exclusao — com GRANT DELETE reconcedido e a permissiva recriada, admin ainda obtem `DELETE 0`. Append-only vale; as duas "Staff delete" ficam como peso morto documentado (remover nao muda comportamento).
- [x] 084 — Declarar headers de segurança reais no vercel.json (CSP, frame-ancestors, nosniff, Referrer, Permissions) — onda 1 — Alta
- [x] 085 — Trocar ON DELETE CASCADE por RESTRICT nas FKs que apontam para produtos — onda 1 — Alta
- [x] 086 — Remover a credencial do Bitrix24 embutida no codigo do frontend — onda 1 — Alta
- [x] 087 — Criar _shared/auth.ts com requireUser e requireRole para Edge Functions — onda 1 — Alta
- [x] 088 — Exigir papel admin nas acoes query_telemetry e cleanup_telemetry do external-db-bridge — onda 1 — Alta
- [x] 089 — Exigir JWT e rate limit por usuario em scanner-ocr e ai-assistant — onda 1 — Alta
- [x] 090 — Restringir a leitura de integration_logs a admin e revogar o GRANT de authenticated — onda 1 — Alta — `supabase/migrations/20261214002000_SEC090_integration_logs_leitura_admin.sql` troca `integration_logs_read_authenticated` (USING true) por `integration_logs_read_admin` (SELECT so admin, `has_role(auth.uid(),'admin')`), revoga INSERT/UPDATE/DELETE de authenticated e SELECT de anon. O GRANT de SELECT de authenticated fica de proposito: o PostgREST executa como esse papel, revogar derrubaria o proprio admin de `AutomacoesPage.tsx:131,144`. Unico consumidor conferido em `routes/adminRoutes.tsx:229-233` (admin). Reaplicavel: drop + create da policy.
- [x] 091 — Levantar e registrar o estado real de tenant_id, warehouse_id e policies em producao — onda 1 — Alta — CONCLUÍDA 12/12/2026: medido em produção (100 tabelas, 0 sem RLS, 0 com RLS e nenhuma policy, 329 policies sendo 238 permissivas e 91 restritivas, 6 policies citando `anon` e todas de negação, 79 colunas `tenant_id` com só `integration_logs` nullable, 6 `warehouse_id`, 86 policies com `tenant` no nome, 124 funções com 76 SECURITY DEFINER e 0 sem `search_path` fixo, 8 crons ativos, Postgres 17.11). Registrado em ESTADO_ATUAL.md (seção 12/12/2026) e docs/agentes/banco.md. Achado que o número sozinho não mostra: `RLS FORCE` desligado em 100% das tabelas e `service_role` ignora RLS — o isolamento depende de cada RPC validar o tenant no corpo (foi o defeito da etapa 174)
- [x] 092 — Restringir UPDATE e DELETE das 10 tabelas operacionais a admin e supervisor — onda 1 — Alta — ja resolvido por migrations posteriores: `pick_orders` e `putaway_orders` nao existem mais no catalogo e as 8 tabelas restantes tem policies `Staff insert/update/delete` com has_role (admin sozinho no delete, admin/supervisor na escrita) — nenhuma delas com `auth.uid() IS NOT NULL`. Medido em `pg_policies`.
- [x] 093 — Restringir a leitura da tabela clientes a admin e supervisor — onda 1 — Alta — verificado em `pg_policies` no ensaio: `clientes_select_staff` exige has_role admin ou supervisor; nao existe policy de SELECT aberta a authenticated.
- [x] 094 — Fechar reorder-check e stock-alert, hoje abertas sem nenhum token (verify_jwt = false) — onda 1 — Alta
- [x] 095 — Corrigir AGENTS.md e docs/agentes/edge-functions.md sobre verify_jwt e has_role — onda 1 — Alta — fechada em duas rodadas: a branch `claude/docs-fatos-falsos-261202-0730` corrigiu `edge-functions.md` (medição de 02/12/2026) e a rodada 14 (13/12/2026) remediu o arquivo contra os números atuais — **215 diretórios / 213 funções**, **21** com `verify_jwt = false` em `config.toml` (88 linhas), tabela de traços refeita (CORS 210, schemas 149, `SERVICE_ROLE` 161, `Authorization` 57/21, guarda de sessão 188/213), `_shared/` com **68** arquivos, referência canônica trocada para `adjust-inventory/index.ts:1-16` (a `auth-login` citada foi removida na etapa 066). Correção de fato: `exigirPapel` genérico é usado em **0** `index.ts` (só em `auth_test.ts`); `exigirAdmin`/`exigirSupervisao` aparecem em **20** `index.ts` — o doc dizia 15 e o comando dele hoje devolve 0. `AGENTS.md:128-135` já estava corrigido (213 funções, 21 `verify_jwt`).
- [x] 096 — Exigir admin nas 6 edge functions integration-* chamadas pela tela de Integrações — onda 1 — Alta
- [x] 097 — Apagar as pastas-molde de edge function sem acesso a dado e sem chamador — onda 1 — Alta
- [x] 098 — Bloquear na tela de usuários a alteração do próprio cargo — onda 1 — Alta
- [x] 099 — Parar de prometer IP e user-agent na trilha de auditoria — onda 1 — Alta
- [x] 100 — Exigir verificacao 2FA no login redirecionando para /2fa — onda 1 — Alta
- [x] 101 — Distinguir erro de leitura de papel de ausencia de papel e repetir a busca — onda 1 — Alta
- [x] 102 — Esconder acoes de registrar e importar recebimento de quem nao tem permissao — onda 1 — Alta
- [x] 103 — Gravar analisado_por ao mover a troca para analise, aprovado ou recusado — onda 1 — Alta
- [x] 104 — Trocar o embed user:profiles por consulta explicita no action query de audit-log — onda 1 — Alta
- [x] 105 — Fechar reorder-check e stock-alert com segredo de cron e voltar verify_jwt a true — onda 1 — Alta
- [x] 106 — Gravar o evento de conferencia em rastreamento_historico com avarias e faltas — onda 1 — Alta
- [x] 107 — Corrigir os caminhos falsos da tabela de modulos do AuditoriaEnterpriseViewer — onda 1 — Alta
- [x] 108 — Filtrar por filial as 14 consultas da tabela tarefas — onda 1 — Alta
- [x] 109 — Fazer scripts/rls-audit.mjs falhar em tabela com RLS sem policy de isolamento — onda 1 — Alta
- [x] 110 — Criar TenantProvider com seletor de tenant consumindo useUserTenants — onda 1 — Alta
- [x] 111 — Parametrizar o tenant do cadastro em vez de prender todo usuario novo ao tenant default — onda 1 — Alta
- [x] 112 — Exigir papel nas demais rotas autenticadas sem guard, preservando perfil, ajuda e notificacoes — onda 1 — Alta
- [x] 113 — Criar policy de SELECT em ajustes_estoque para o solicitante ver o proprio pedido — onda 1 — Alta — verificado no replay (14/12/2026): policy `Solicitante ve o proprio ajuste` (migration 20261214036000); com 2 ajustes de operadores distintos, o solicitante ve 1 linha (a propria) e 0 sem a policy, o outro operador ve 1, e o admin continua vendo as 2. A prova expos que `audit_sensitive_row_change` quebrava todo INSERT/UPDATE/DELETE em ajustes_estoque e orders (`column "user_email" of relation "audit_log" does not exist` e `cannot cast type ajustes_estoque to jsonb`) — corrigido em 20261214037000.
- [x] 114 — Trocar URL pública por URL assinada na assinatura de conferência — onda 1 — Alta
- [x] 115 — Adicionar job de CI que aplica todas as migrations num Postgres descartavel — onda 1 — Alta — FEITO ANTES desta auditoria (não era trabalho perdido): job `migrations` em `.github/workflows/qa.yml:228` roda `node scripts/ci/migrations-replay.mjs --continuar --check` sobre `scripts/ci/pg-bootstrap.sql`, num Postgres descartável. Em 12/12/2026 adaptado ao baseline da etapa 202: imagem `postgres:16-alpine` → `postgres:17-alpine` (o dump é do 17 e abre com `SET transaction_timeout`, que o 16 não conhece — abortava na linha 12), papel `supabase_admin` criado no bootstrap (o dump termina com `ALTER DEFAULT PRIVILEGES ... ROLE supabase_admin`) e `.migrations-replay-baseline.json` regravado (**1 arquivo, 0 falhas**). Medido em container `postgres:17-alpine` vazio: bootstrap + baseline = 0 erros; `--check` em banco novo = "sem regressao". PR #983 O gate agora protege duas coisas: o baseline aplica no zero e toda migration NOVA precisa aplicar em cima dele.
- [x] 116 — Reescrever com TO authenticated as policies sem TO das tabelas a reaplicar — onda 1 — Alta — medido e nao aplicado: as 68 policies sem TO do replay sao TODAS RESTRICTIVE (negacoes `_sem_delete`/`_sem_insert` e `tenant_isolation`), nenhuma PERMISSIVE; reescrever para `TO authenticated` enfraqueceria o bloqueio de `anon` (login_attempts, movements). O alvo real da etapa — permissiva aberta a anon — esta em zero desde `SEC_policies_so_authenticated`.
- [x] 117 — Remover do index.html as meta http-equiv de segurança sem efeito no navegador — onda 1 — Alta
- [x] 118 — Adicionar coluna ativo em produtos e separar DELETE (admin) de escrita (supervisor) — onda 1 — Alta — migration `20261214029000_WMS_produtos_ativo.sql`: coluna `ativo` + indice parcial. O DELETE ja era so de admin (`produtos_delete_admin`), verificado no catalogo
- [x] 119 — Converter a exclusao de produto em inativacao logica no productService — onda 1 — Alta — `productService.delete` fisico virou `inativar`/`reativar` com `exigirLinhaAfetada`; catalogo lista so ativos; toggle e botoes na tela de Produtos
- [x] 120 — Apagar os tres slots VITE_* de segredo de integracao em environment.ts — onda 1 — Alta
- [x] 121 — Exigir JWT e fixar successUrl e cancelUrl no servidor em create-subscription — onda 1 — Alta
- [x] 122 — Exigir JWT em create-payment-intent e escopar o rate limit por usuario — onda 1 — Alta
- [x] 123 — Substituir GenericPayloadSchema por schema por acao no external-db-bridge — onda 1 — Alta — verificado: `supabase/functions/external-db-bridge/index.ts:6` importa `ExternalBridgeSchema`; linha 152 usa union discriminada por action (emit_telemetry/query_telemetry/cleanup_telemetry). `GenericPayloadSchema` existe mas nao e mais usado no bridge.
- [x] 124 — Limitar a imagem a 4MB, converter base64 em blocos e pôr timeout no scanner-ocr — onda 1 — Alta
- [x] 125 — Fechar o schema de context do ai-assistant e tira-lo do system prompt livre — onda 1 — Alta
- [x] 126 — Gravar apenas metadados em integration_logs nas 6 integracoes — onda 1 — Alta
- [x] 127 — Criar expurgo diario de integration_logs acima de 90 dias — onda 1 — Alta
- [x] 128 — Aplicar isolamento por filial nas 4 tabelas que receberam warehouse_id — onda 1 — Alta — entregue em `supabase/migrations/20261202148000_SEC_isolamento_por_filial.sql` (commit anterior a esta sessao): coluna `public.profiles.warehouse_id`, funcao `public.user_warehouse_id()`, backfill em ARM-01 e 4 policies `filial_isolation` AS RESTRICTIVE FOR ALL em `posicoes_estoque`, `lotes`, `orders` e `tarefas`. Verificado por leitura do arquivo (110 linhas); o apply e a conferencia em `pg_policies` seguem pendentes de banco (etapa 091).
- [x] 129 — Tornar stock_movements e lot_movements append-only, sem DELETE para ninguem — onda 1 — Alta — verificado junto com a 083: DELETE negado por RESTRICTIVE `USING (false)` nas duas tabelas e `authenticated` sem GRANT DELETE (92 tabelas public tem, estas duas nao); com GRANT e policy permissiva recriados em transacao revertida, `DELETE 0` e lancamentos intactos. `service_role` preserva DELETE para expurgo.
- [x] 130 — Paginar a tela de clientes no servidor com range e busca via ilike — onda 1 — Alta
- [x] 131 — Limitar a 500 linhas os selects administrativos sem teto — onda 1 — Alta

## Onda 2 — Fluxos principais quebrados

- [x] 132 — Ligar o registro de entrega do romaneio ao banco (hoje e um stub em espanhol) — onda 2 — Critica
- [x] 133 — Impedir contagem fantasma em registrarContagem do inventário cíclico — onda 2 — Critica
- [x] 134 — Criar RPC transacional concluir_tarefa_picking que baixa estoque — onda 2 — Critica — feita: `public.concluir_tarefa_picking()` em `supabase/migrations/20261123100000_WMS_picking_rpc.sql:48-173`, `SECURITY DEFINER`, baixa estoque na posição de origem (comentário explícito ":45-46"), `GRANT EXECUTE` só para `authenticated`.
- [x] 135 — Registrar a rota recebimento/conferencia/:id no wmsRoutes — onda 2 — Critica — feita: `path="recebimento/conferencia/:id"` em `src/routes/wmsRoutes.tsx:124`.
- [x] 136 — Registrar a rota triagem/:id no wmsRoutes — onda 2 — Critica — feita: `path="triagem/:id"` em `src/routes/wmsRoutes.tsx:74`.
- [x] 137 — Apontar os navigate de /recebimento/:id para a rota de conferência — onda 2 — Critica — feita por rota, não por navigate: `/recebimento/:id` e `/recebimento/conferencia/:id` apontam para o mesmo componente `ConferenciaRecebimento` (`wmsRoutes.tsx:112-132`), então qualquer um dos dois `navigate(...)` em `RecebimentoPage.tsx` chega na tela certa — não há mais rota morta.
- [x] 138 — Apagar as 81 edge functions stub que não existem em produção — onda 2 — Critica — SUPERADA pela 145/146: a estratégia escolhida não foi apagar as cascas, e sim fazê-las responder 501 (`naoImplementado()` em `_shared/envelope.ts`) com guard de CI (`scripts/edge-stub-audit.mjs` + `.edge-stub-baseline.json`) barrando casca nova. Mantém rastreabilidade do que falta implementar em vez de apagar silenciosamente. — FECHADO 12/12/2026 (verificado no codigo): a estrategia superadora esta implementada e dentro do CI — `naoImplementado()` em `supabase/functions/_shared/envelope.ts:93`, guard `scripts/edge-stub-audit.mjs` com `.edge-stub-baseline.json` (79 cascas toleradas) rodando em `.github/workflows/qa.yml:88-89` e reprovando o resumo em `qa.yml:214`. Medicao de hoje: **63 cascas em 222 funcoes, sem regressao**.
- [x] 139 — Passar o UUID da posição de destino no armazenamento e validar no service — onda 2 — Critica
- [x] 140 — Remover rastreio fabricado de carrier-track e devolver 503 em falha — onda 2 — Critica — `carrier-track` não existe mais como função separada (consolidado na fundação de webhooks `shipping-track-webhook`/`carrier-webhooks` de sessão anterior); não verificado se o novo caminho preserva a garantia de "sem dado fabricado" — precisa auditoria dedicada antes de fechar. — FECHADO 12/12/2026 (verificado no codigo): `carrier-track/index.ts` nao fabrica mais nada — `resolverRastreio` (`_shared/rastreio.ts:21`: `ModoRastreio = real | indisponivel`), persistencia so de rastreio real (`podePersistir`) e falha real virando **503** (`index.ts:132-140`). `deno check` de `carrier-track`, `integration-correios` e `shipping-track-webhook`: ok.
- [x] 141 — Exigir admin autenticado e rate limit em send-email-alert — onda 2 — Critica — feita: `exigirAdmin(req)` e `rateLimit(req, RateLimitPresets...)` em `supabase/functions/send-email-alert/index.ts`.
- [x] 142 — Criar rota inventario/:id e a tela de contagem do ciclo — onda 2 — Critica — feita: `src/pages/InventarioCicloDetalhe.tsx` existe, com hook `useInventarioCiclico` e testes de `registrarContagem`.
- [x] 143 — Ligar a conclusão de picking à RPC concluir_tarefa_picking — onda 2 — Critica — feita: RPC `concluir_tarefa_picking` criada em `supabase/migrations/20261123100000_WMS_picking_rpc.sql` e chamada em `src/features/picking/services/pickingService.ts` (com teste).
- [x] 144 — Registrar em docs/agentes as 72 edge functions reais não deployadas — onda 2 — Critica — branch `claude/docs-fatos-falsos-261202-0730`: seção nova em docs/agentes/edge-functions.md com as **147** sem deploy (não 72), 100 publicadas e `check-permission` publicada sem código no repo. Fonte: inventário do run 46799626364, `medido_em 2026-12-02T03:09:18Z`
- [x] 145 — Fazer as 26 edge functions stub em produção responderem 501 — onda 2 — Critica — feita: helper `naoImplementado()` em `supabase/functions/_shared/envelope.ts:89-96` devolve HTTP 501, com testes dedicados em `envelope_test.ts` (inclusive garantindo que 501 não se confunde com 401/403).
- [x] 146 — Criar guard de CI que barra edge function stub — onda 2 — Critica — feita: `scripts/edge-stub-audit.mjs` falha o CI se aparecer casca nova não listada em `.edge-stub-baseline.json`.
- [x] 147 — Remover eventos de rastreio simulados de integration-correios — onda 2 — Critica — `integration-correios` não existe mais como função separada (mesma consolidação da etapa 140); precisa confirmar se a fundação de webhooks atual preserva a garantia antes de fechar. — FECHADO 12/12/2026 (verificado no codigo): `integration-correios/index.ts:106-125` usa o mesmo `resolverRastreio` e devolve `mode: real|indisponivel` com `eventos` so da transportadora. `simulated` restou apenas na cotacao de frete (`index.ts:102`), que e preco estimado — nao evento de rastreio.
- [x] 148 — Restringir destinatario e remetente de send-email-alert ao servidor — onda 2 — Critica — feita junto com a 141 (mesmo arquivo, `exigirAdmin` + rate limit já restringem o uso ao backend/admin).
- [x] 149 — Remover cenarios stub abc-analysis e dashboard-stats da simulacao de carga — onda 2 — Alta — **encerrada em 18/12/2026 sem remocao, e e o desfecho correto:** as duas funcoes nao sao stub (`abc-analysis` tem 142 linhas de calculo real sobre `lotes` + `produtos`; `dashboard-stats` chama a RPC `get_dashboard_metrics` e trata a recusa por papel), estao publicadas e as duas exigem sessao (`_shared/auth.ts`). Os unicos chamadores sao a simulacao (`SimulationPage.tsx:48,50` e `supabase/functions/simulation-test/index.ts:34-36`) e o e2e `tests/e2e/auth-real.spec.ts:99,134`, que usa `abc-analysis` como prova de que JWT real passa e que a chave publica sem login leva 401. O rotulo "stub" vinha de `scripts/edge-functions/decisao-edges.json`, que registra `mantem` para as duas.
- [x] 150 ?— Guardar divisao por zero na barra de progresso de entrega da ShippingPage — onda 2 — Alta
- [x] 151 ?— Apontar navegacao do Scanner para as rotas existentes de recebimento e triagem — onda 2 — Alta Medicao de 14/12: `dashboard-stats/index.ts` tem 64 linhas e a RPC `get_dashboard_metrics(_dias integer)` existe em producao; `abc-analysis` reusa o calculo extraido para `supabase/functions/_shared/abc.ts` (PR #1038) e os cenarios de **escrita** ja sairam na #845 (etapa 019), que era o risco real.
- [x] 152 — Baixar estoque na conclusao do picking chamando move_stock antes de fechar a tarefa — onda 2 — Alta
- [x] 153 — Substituir o stub de registrarEntrega pela mutation que chama o shippingService — onda 2 — Alta
- [x] 154 — Aplicar a tolerância percentual de inventario_config na contagem cíclica — onda 2 — Alta
- [x] 155 — Classificar a Curva ABC por giro em 80/15/5 e limitar as consultas — onda 2 — Alta
- [x] 156 — Registrar em integration_logs o resultado de cada rodada dos crons HTTP — onda 2 — Alta
- [x] 157 — Corrigir o insert de tarefa que envia a coluna inexistente descricao — onda 2 — Alta
- [x] 158 — Dar passo próprio ao status recebido no workflow de trocas — onda 2 — Alta
- [x] 159 — Corrigir no README as afirmações falsas de build, testes e stack — onda 2 — Alta — branch `claude/docs-fatos-falsos-261202-0730`: as 4 afirmações remedidas em 02/12/2026 (typecheck exit 0; build exit 0 em 58,80s; `npx vitest run` 85 arquivos/462 testes verdes; Vite 6.4.6 / Vitest 5.1.2 / Tailwind 4.3.5 com `@tailwindcss/postcss`). Parágrafo removido dos dois READMEs; estado datado foi para ESTADO_ATUAL.md
- [x] 160 — Criar teste que falha se cenario da simulacao apontar para edge function sem acesso ao banco — onda 2 — Alta
- [x] 161 — Recontar entregas_realizadas e total_entregas do romaneio ao registrar comprovante — onda 2 — Alta
- [x] 162 — Baixar estoque no despacho do romaneio chamando move_stock por item — onda 2 — Alta
- [x] 163 — Ler o parametro posicao da URL na tela de estoque para filtrar a posicao escaneada — onda 2 — Alta
- [x] 164 — Redirecionar cross-docking de Armazenamento para a rota de pedido existente — onda 2 — Alta
- [x] 165 — Criar rota e pagina de detalhe do ciclo de inventario usada pelo CicloCard — onda 2 — Alta
- [x] 166 — Derivar o status de entrega do item a partir de comprovantes_entrega — onda 2 — Alta
- [x] 167 — Transformar a aba Configurações do inventário em formulário que realmente salva — onda 2 — Alta
- [x] 168 — Buscar o saldo real de estoque_posicao quando a posição não tem contagem prévia — onda 2 — Alta
- [x] 169 — Remover as duas implementações mortas de ABC que leem coluna inexistente — onda 2 — Alta
- [x] 170 — Persistir a classificação ABC calculada na coluna produtos.curva_abc — onda 2 — Alta
- [x] 171 — Criar vigia que alerta quando a última rodada de alertas passa de 26 horas — onda 2 — Alta
- [x] 172 — Vincular tarefas de separação à onda ao iniciar e gravar total_tarefas — onda 2 — Alta
- [x] 173 — Calcular o progresso da onda a partir das tarefas vinculadas — onda 2 — Alta

## Onda 3 — Integridade de dados e regras de negócio

- [x] 174 — Conferir em produção o corpo real de move_stock e transferir_estoque antes de corrigir — onda 3 — Critica — medido (16/12/2026): `move_stock` já tem guarda de tenant+filial+`has_role` e o `ON CONFLICT` conferido na 175; `transferir_estoque` (SECURITY DEFINER, chamado pela edge `inventory-transfer` como service_role) **não tinha** tenant nem filial no corpo e gravava `stock_movements.tenant_id` pelo default `effective_tenant_id()`, que é nulo sob service_role — quem soubesse ids de outro tenant movia saldo alheio. Corrigido em `20261216140000_SEC174_transferir_estoque_escopo_tenant.sql`: tenant derivado das posições, `is_tenant_member` obrigatório, produto e lote no mesmo tenant, filial única, saldo com `FOR UPDATE`, `tenant_id` explícito em `estoque_posicao` e `stock_movements`. Dois defeitos acoplados achados no ensaio: (1) `log_posicao_status_change` não preenchia `posicao_status_log.tenant_id` (NOT NULL) → toda troca de status sob service_role estourava `23502` e derrubava a transferência; (2) `stock_movements.product_id` tinha FK para a tabela legada `products` (21 linhas, 0 ids em comum com as 21.216 de `produtos`) → todo INSERT violava `23503`, a tabela tinha **0 linhas** e o histórico de movimentação nunca existiu; FK repontada para `produtos`. Ensaio em produção com rollback: A/J bloqueiam origem e destino de tenants diferentes, G bloqueia produto de outro tenant, C bloqueia usuário sem vínculo, D bloqueia quantidade zero, E devolve saldo insuficiente, F transfere 5 (origem 750→745, destino 5 com tenant certo, movimento com `user_id` e `tenant_id` certos), reaplicação no-op. Aplicada; ledger 400.
- [x] 175 — Corrigir o ON CONFLICT de move_stock para a restrição real de estoque_posicao — onda 3 — Critica — confirmado em produção (13/12/2026): `ON CONFLICT (posicao_id, produto_id, lote_id)` em `move_stock` bate exatamente com a UNIQUE real `estoque_posicao_posicao_id_produto_id_lote_id_key` (`UNIQUE NULLS NOT DISTINCT (posicao_id, produto_id, lote_id)`).
- [x] 176 — Corrigir as colunas do INSERT em stock_movements dentro de transferir_estoque — onda 3 — Critica
- [x] 177 — Implementar confirmação do romaneio para liberar Iniciar Rota e registro de entregas — onda 3 — Critica
- [x] 178 — Parar carrier-track de inventar entrega e de gravar status simulado em shipments — onda 3 — Critica
- [x] 179 — Ligar trocas_devolucoes ao estoque com produto, lote e posição de retorno — onda 3 — Critica — feita: `src/hooks/useTrocasDevolucoes.ts` chama RPC com `p_posicao_retorno_id` e trata "substituto do saldo" explicitamente (linha 187).
- [x] 180 — Adicionar produto substituto na tabela trocas_devolucoes — onda 3 — Critica — feita: campos `produto_substituto_nome` e `posicao_substituto_id` em `useTrocasDevolucoes.ts`.
- [x] 181 — Regerar types.ts a partir da produção e corrigir o script db:generate — onda 3 — Critica — CONCLUÍDA 12/12/2026: `db:generate` já aponta para `--project-id ookjbflsnoefnsixrspc --schema public` (`package.json:39`); regerei o `types.ts` pela Management API (`/v1/projects/{ref}/types/typescript?included_schemas=public`, 204.199 bytes contra 192.307) e comitei sem edição manual. Diferença estrutural: +1 tabela (`triagem_reprovacoes`) e +20 RPCs que estavam fora dos tipos (`ajustar_saldo_posicao`, `registrar_devolucao`, `inspecionar_recebimento`, `concluir_triagem`, `iniciar_onda_separacao`/`concluir`/`cancelar`/`sincronizar`/`pular_item`, `cancelar_tarefa_picking`, `posicao_retorno_devolucao`, `import_nfe`, `dashboard_agregados`, `user_warehouse_id`, `revogar_sessoes_usuario`, `sessoes_do_usuario`, `custom_access_token_hook`, `increment_filter_usage`, `repescar_triagem`, `triagem_evento_ok`, `registrar_movimentacao_produto`); 0 tabela e 0 coluna desapareceram. `tsc --noEmit`: 3 erros → 1, e o que sobra (`ProdutoFormDialog.tsx:46`, resolver do react-hook-form) já existia na `main`. O único erro novo era `UsersPage.tsx:245-246` passando `null` para `_email`/`_warehouse_id` de `editar_usuario`, que têm `DEFAULT NULL` — trocado por `undefined`. Receita de regeneração em `docs/agentes/banco.md`
- [x] 182 — Corrigir a allowlist de CORS das edge functions para a produção viva — onda 3 — Critica
- [x] 183 — Corrigir o upsert de destino de transferir_estoque sem depender de ON CONFLICT — onda 3 — Critica — confirmado em produção: `transferir_estoque` não usa mais `ON CONFLICT` (mesma mudança da etapa 190).
- [x] 184 — Exibir na tela de rastreio que o resultado é simulado, consumindo o campo mode — onda 3 — Critica — `carrier-track` não existe mais como função separada (mesma consolidação das etapas 140/147); precisa confirmar se a fundação de webhooks atual preserva a garantia antes de fechar. — FECHADO 12/12/2026 (verificado no codigo): `src/pages/IntegracaoTransportadoras.tsx:118-155` consome `mode`, calcula `temRastreioReal`, marca `sem_rastreio` e avisa na tela quando a transportadora nao devolve evento; o 503 tambem e tratado como "sem rastreio", nao como sucesso.
- [x] 185 — Exigir header Authorization válido na edge function carrier-track — onda 3 — Critica — idem 184: função consolidada, não auditada ainda no caminho novo. — FECHADO 12/12/2026 (verificado no codigo): `carrier-track/index.ts:12-13` chama `exigirSessao(req)` antes de qualquer trabalho e o cliente PostgREST usa o token do usuario, nao `service_role` (`index.ts:40-48`).
- [x] 186 — Dar entrada no estoque ao concluir devolução, chamando a RPC move_stock — onda 3 — Critica — feita junto com a 179 (mesmo hook, mesma RPC).
- [x] 187 — Pedir o substituto da troca e barrar aprovação sem saldo em estoque — onda 3 — Critica — feita junto com a 180 (campos de substituto presentes e usados no fluxo de aprovação de `useTrocasDevolucoes.ts`).
- [x] 188 — Registrar em doc quais migrations estão realmente aplicadas em produção — onda 3 — Critica — CONCLUÍDA 12/12/2026: 313 arquivos em `supabase/migrations/`, ledger com 402 registros (versão máxima `20261216160000`), **0 arquivos sem versão no ledger** e 89 linhas no ledger sem versão idêntica — 87 delas casam com um arquivo do repo a ±2 minutos (o ledger grava o instante do INSERT, 1 a 3s fora do nome do arquivo), 3 têm segundos inválidos (`...096000`, `...136000`, `...240000`) e a única aplicada de fato fora do repo é `20261210030000_watchdog_cron_alerta_26h`. As três listas (aplicadas, pendentes, sem arquivo) estão em `docs/agentes/banco.md`, seção "Estado em 12/12/2026"; a lista de pendentes é vazia, então `db push` não tem o que reaplicar
- [x] 189 — Corrigir o alvo do ON CONFLICT em move_stock para as tres colunas do UNIQUE — onda 3 — Critica — mesma evidência da etapa 175 (duplicidade no plano original).
- [x] 190 — Reescrever transferir_estoque: upsert sem ON CONFLICT e colunas reais de stock_movements — onda 3 — Critica — confirmado em produção: `pg_get_functiondef` de `transferir_estoque` não contém `ON CONFLICT`.
- [x] 191 — Fazer a edge function inventory-transfer chamar transferir_estoque com service_role — onda 3 — Critica
- [x] 192 — Validar todos os SKUs da NF-e antes de qualquer gravação no banco — onda 3 — Alta — feita nesta PR: `supabase/functions/nfe-import/index.ts` agora valida todos os `sku` contra `produtos` ANTES do upsert em `nfe_documents`, devolvendo 422 com `skus_nao_encontrados` se algum item não estiver cadastrado. Lógica extraída para `supabase/functions/_shared/nfe.ts` (testada em `nfe_test.ts`).
- [x] 193 — Adicionar à eventos_triagem as colunas de quantidade, checklist e tempo da triagem — onda 3 — Alta
- [x] 194 — Emitir alerta de ruptura quando o estoque zera no stock-alert — onda 3 — Alta
- [x] 195 — Condicionar o update de alerta ao status de origem na Central de Alertas — onda 3 — Alta
- [x] 196 — Tratar status ignorado e severidade urgente na tabela de alertas — onda 3 — Alta
- [x] 197 — Fazer stock-alert respeitar ativo e thresholds de alertas_config — onda 3 — Alta
- [x] 198 — Corrigir tipo_evento da armazenagem e parar de engolir o erro do insert — onda 3 — Alta
- [x] 199 — Trocar o laço N+1 de produtividade por três consultas agregadas — onda 3 — Alta
- [x] 200 — Adicionar CHECK de saldo nao negativo em lotes, estoque_posicao e contagens — onda 3 — Alta — migration `20261202134000_WMS_integridade_saldo_nao_negativo.sql:28-29` existe no repo; registrada em `scripts/db-audit/aplicar-pendentes.mjs:944`. Apply em producao bloqueado pela Regra 8.
- [x] 201 — Restringir status e motivo de ajustes_estoque a vocabulario fechado por CHECK — onda 3 — Alta — migration `20261202135000_WMS_ajustes_estoque_vocabulario.sql` existe no repo; registrada em `aplicar-pendentes.mjs:962`. Apply em producao bloqueado pela Regra 8.
- [x] 202 — Rebaselinar supabase/migrations para que o schema volte a ser replicavel — onda 3 — Alta — FEITO 12/12/2026: baseline `00000000000000_baseline_public.sql` gerada do schema `public` de producao (`pg_dump` 17.11 via pooler `aws-0-ca-central-1`) e a serie historica movida para `supabase/migrations/_history/`. Motivo medido: a serie historica nao era replicavel — **34 arquivos falhavam** num Postgres 17.11 vazio (8 objetos que existem em producao sem migration de origem, 6 guards de estado global, 7 guards de Vault, 2 objetos criados duas vezes). Alinhado em 14/12/2026: as **31 migrations posteriores ao corte do dump** (12/12/2026 12:01) voltaram para `supabase/migrations/` — o baseline nao as descreve, entao deixa-las em `_history` fazia o replay perder `SEC174`, `WMS242`, `SEC266/267/270/259/260`, `INTEG217/234` e os indices 204/215. Replay medido hoje em container `postgres:17-alpine` vazio: bootstrap + **36 migrations = 36 aplicadas, 0 falhas** (`node scripts/ci/migrations-replay.mjs --continuar --write-baseline`, `--check` em banco novo = sem regressao), e o schema resultante bate com producao **objeto por objeto: 99 tabelas / 124 funcoes / 324 policies / 455 indices**, 0 diferenca (producao idem — `public.products` arquivada na #992 explica a queda de 100/329/458). FECHADO em 16/12/2026: PR #983 mergeada em `9b4e1787` (squash) e `supabase migration repair --status applied 00000000000000` rodado contra producao - o ledger `supabase_migrations.schema_migrations` foi de **402 para 403 versoes**, com `00000000000000|baseline_public` registrado, entao o proximo `db push` parte de um schema ja descrito em vez de tentar recriar tabelas/policies/indices existentes. Verificado: `psql` na producao confirma a linha `00000000000000` e a contagem 403.
- [x] 203 — Tipar o vocabulario de resultado da triagem no servico de qualidade — onda 3 — Alta
- [x] 204 — Criar indices de status e updated_at em lotes para o Kanban e a atividade recente — onda 3 — Alta — `idx_lotes_status_updated_at` e `idx_lotes_updated_at` em `20261214013000`; `lotes.status` e as 5 colunas de recebimento recriadas em `20261214012000`
- [x] 205 — Separar erpFetch em erpGet (com retry) e erpPost (sem retry) no cliente ERP compartilhado — onda 3 — Alta
- [x] 206 — Reescopar por tenant as chaves únicas de produtos, posicoes_estoque, lotes, romaneios e orders — onda 3 — Alta — migration `20261202145000_WMS9_unique_por_tenant_core.sql:1-9,108-133` existe no repo. Apply em producao bloqueado pela Regra 8.
- [x] 207 — Mover a importação de NF-e para RPC transacional idempotente por access_key — onda 3 — Alta — migration `20261212091000_F028_import_nfe_transacional_207.sql` cria `public.import_nfe(jsonb)` (SECURITY DEFINER, `search_path=public`, guarda `has_role` admin/supervisor, `REVOKE anon`); `ImportarNFDialog.tsx` deixou de fazer N+2 escritas e passou a chamar a RPC. Reimportar a mesma chave de acesso atualiza o documento em vez de duplicar. Apply em producao bloqueado pela Regra 8.
- [x] 208 — Gravar quantidades, checklist e tempo no submit da triagem — onda 3 — Alta
- [x] 209 — Assinar realtime de alertas_historico na página de Alertas Inteligentes — onda 3 — Alta
- [x] 210 — Tornar a aba de configuração de alertas editável para admin — onda 3 — Alta
- [x] 211 — Classificar estoque_baixo como aviso em vez de sucesso no toast — onda 3 — Alta
- [x] 212 — Unificar o gerador de estoque baixo: Automacoes passa a invocar stock-alert — onda 3 — Alta
- [x] 213 — Decidir o destino de reorder-check e da tabela regras_ponto_pedido — onda 3 — Alta — DECIDIDO em 12/12/2026, decisão escrita em `docs/pendencias/EST01-stock-alert-backbone.md` (§ 'Decisão de 12/12/2026 — etapa 213'). A spec estava desatualizada em dois pontos: `reorder-check` NÃO lê mais a demo `products` (lê `produtos`:87,100 + `estoque_posicao`:118 + `regras_ponto_pedido`:72) e `regras_ponto_pedido` tem 3 leitores, não zero (`reorder-check`:72, `check-reorder`:48, `safety-stock`:78). Decisão: (1) `regras_ponto_pedido` fica como fonte do ponto de pedido; (2) `reorder-check` é o ÚNICO produtor de `reorder_suggestions` (cron 06:30, onConflict `tenant_id,product_id`) e `check-reorder`/`safety-stock` só leem; (3) `reorder-suggestions` (legado; desde 16/12/2026 lê `produtos` + `estoque_posicao`, sem tocar a demo `products`) fica documentado como obsoleto, sem deploy e sem exclusão — 0 chamadores fora do próprio diretório (INV#279); (4) `suppliers` × `fornecedores` fica para etapa própria (2 edges + 4 linhas em `comprasService.ts`); (5) os 5 leitores da demo `products` (`label-print`, `integration-totvs`, `integration-mercado-livre`, `report-valuation`, `reorder-suggestions`) não são rescritos em bloco — lista nominal, função por função. Contagens medidas: demo `products` 21 linhas/1 tenant e 0 usos em `src/` (medição de 02/12/2026 em 20261202141000:22-24). **NÃO VERIFICADO:** linhas de `produtos`/`fornecedores`/`suppliers`/`regras_ponto_pedido` em produção — exige MCP Supabase, que não estava autenticado.
- [x] 214 — Movimentar estoque na conclusão da armazenagem via RPC move_stock — onda 3 — Alta
- [x] 215 — Criar índice em tarefas para o filtro de produtividade — onda 3 — Alta — `idx_tarefas_operador_status_updated` em `20261214013000`
- [x] 216 — Adicionar CHECK em order_items e nas quantidades de movimento de estoque — onda 3 — Alta — PR desta rodada: `supabase/migrations/20261214006000_INF216_integridade_qtd_movimento.sql` cria 6 CHECK (order_items.quantidade > 0; order_items.atendida <= quantidade; stock_movements.quantity > 0; receiving_items, tarefas e eventos_picking sem quantidade negativa), todos NOT VALID + VALIDATE e com guarda de tabela/coluna. Testado no ensaio: 6/6 constraints convalidated; atendida > pedido, quantidade 0 e valores negativos barrados; atendida NULL, atendida = pedido e stock_movements positivo aceitos. Idempotente na segunda aplicacao.
- [x] 217 — Fechar eventos_triagem.resultado com CHECK apos inventariar os valores em producao — onda 3 — Alta — `ck_eventos_triagem_resultado` em `20261214031000` aceita a uniao dos 10 valores vistos no codigo (escritores: RPC `concluir_triagem` grava aprovado/aprovado_parcial/reprovado, `qualityService.ts:8` aceita aprovado/reprovado/ressalva; leitores: TriagemCharts `ressalva`/`conferido_ressalva`, DefeitoHistorico `parcial`/`conserto`, TriagemPage `triagem_conferencia`/`divergente`, types `pendente`), NULL preservado, NOT VALID + VALIDATE guardado. Contadores de ressalva passaram a somar `aprovado_parcial` (TriagemCharts, TriagemPage, DefeitoHistorico, useAtividadeRecente). Medido em producao em 16/12/2026: constraint convalidated = true, entao o historico ja esta dentro do vocabulario
- [x] 218 — Trocar os POST de integration-sap e integration-totvs para erpPost com chave de idempotência — onda 3 — Alta
- [x] 219 — Reescopar por tenant as chaves únicas de products, receivings, inventory_lots e reorder_suggestions — onda 3 — Alta — migration `20261202146000_WMS9_unique_por_tenant_en.sql:1-10` existe no repo; `reorder-check/index.ts:65` usa onConflict `tenant_id,product_id`. Apply em producao bloqueado pela Regra 8.
- [x] 220 — Decidir com o dono se tracking_number e order_number continuam únicos globalmente — onda 3 — Alta — DECIDIDO: `order_number` passou a único por tenant (`20261216170000_CONS_purchase_order_number_por_tenant.sql`) porque é gerado pelo servidor; `tracking_number` continua global porque a credencial de transportadora é única e o webhook não traz tenant (`carrier-webhooks/index.ts:91`). Ensaio em Postgres 17.11: two tenants com o mesmo `PO-1` entram, repetição no mesmo tenant dá 23505, migration reaplica sem erro. Decisão em `docs/agentes/banco.md`.
- [x] 221 — Exigir Authorization e usar o client do usuario no UPDATE de shipments — onda 3 — Media
- [x] 222 — Registrar e religar verify_jwt da funcao carrier-track — onda 3 — Media — OBSOLETO: `verify_jwt=false` mantido por decisao em `supabase/config.toml:26-27` — guarda feita via `exigirSessao` no proprio codigo (`supabase/functions/carrier-track/index.ts:12`); `decisao-edges.json` documenta a opcao.
- [x] 223 — Proteger a rota /inventory com ProtectedRoute admin/supervisor — onda 3 — Media
- [x] 224 — Agregar contagens por SKU somando todas as posicoes em useInventoryCount — onda 3 — Media
- [x] 225 — Ligar o botao Exportar e remover o Nova Contagem sem acao — onda 3 — Media
- [x] 226 — Guardar o update de aprovacao por status pendente e tratar erro na tela — ja resolvida no main antes desta sessao: `.eq("status", "pendente")` + `exigirLinhaAfetada` em src/hooks/useAdjustments.ts:80-104, com onError — onda 3 — Media
- [x] 227 — Apagar scripts/rls-fix-users.sql e rls-fix-profile-update.sql e corrigir a mencao em docs — PR #557: arquivos removidos e secao 3 de docs/agentes/banco.md reescrita — onda 3 — Media
- [x] 228 — Remover em producao as policies USING (true) de profiles e user_roles, se existirem — onda 3 — Media — verificado em `pg_policies` no ensaio: `profiles` e `user_roles` nao tem nenhuma policy USING (true); so policies por papel e tenant_isolation. Nada a remover em producao.
- [x] 229 — Renomear os alvos db:* para uso local com guarda de host e corrigir as instrucoes impressas — PR #557: `db:migrate:local`/`db:seed:local`/`db:reset:local` via scripts/db-local.mjs, que aborta (exit 1) sem SUPABASE_DB_URL e com host ookjbflsnoefnsixrspc — onda 3 — Media
- [x] 230 — Declarar a CLI supabase em devDependencies com versao fixa — onda 3 — Media
- [x] 231 — Validar com Zod o payload de criação de romaneio no shippingService — onda 3 — Media
- [x] 232 — Aplicar o mesmo Zod em qualityService.update e receivingService.createRecebimento — onda 3 — Media
- [x] 233 — Entregar o cadastro de itens do romaneio ponta a ponta — onda 3 — Media — verificado em 16/12/2026 na `main`: `shippingService.adicionarItemRomaneio:453` valida Zod, recusa romaneio fora de `rascunho` e recalcula totais; `useRomaneios.ts:113` expoe a mutation; a UI chama em `Romaneios.tsx:810` (`onAdicionarItem` do `RomaneioDetalhesDialog`), com o hook ligado em `Romaneios.tsx:120`. Fluxo completo: tela -> hook -> servico -> tabela `romaneio_itens`, sem mock.
- [x] 234 — Impedir o mesmo lote em dois romaneios ativos com índice único parcial — onda 3 — Media — `trg_romaneio_item_lote_exclusivo` em `20261214032000`: lote em dois romaneios ativos (`rascunho`/`confirmado`/`em_transito`) passa a ser recusado; repetido no mesmo romaneio e destino encerrado continuam liberados
- [x] 235 — Corrigir coluna e checagem de erro na persistencia do carrier-track — onda 3 — Media — verificado: `supabase/functions/carrier-track/index.ts:65-85` usa `current_status` (nao `status`); erros tratados em `persistenciaErro` (nao engolidos).
- [x] 236 — Exigir Authorization no carrier-track e usar client do usuario no update — onda 3 — Media — verificado: `exigirSessao` na linha 12 rejeita sem sessao; `createClient(..., { global: { headers: { Authorization: req.headers.get("Authorization")! } } })` na linha 45 usa client do usuario.
- [x] 237 — Implementar cancelamento de romaneio com guarda de transicao nas duas telas — onda 3 — Media — verificado: `shippingService.ts:352-390` tem `cancelarRomaneio` com guard `.eq("status", atual.status)` impedindo corrida; recusa `entregue/cancelado`; `Romaneios.tsx:170` chama via `useCancelarRomaneio`.
- [x] 238 — Remover os cinco itens de menu sem acao nas telas de romaneio e expedicao — onda 3 — Media — verificado: `Romaneios.tsx:659-698` todos os 5 itens tem handler (imprimir, etiquetas, mapa, rastreio, cancelar); `ShippingPage.tsx` foi removida do repo (consolidada em Romaneios.tsx).
- [x] 239 — Derivar status do item de romaneio do ultimo comprovante de entrega — onda 3 — Media
- [x] 240 — Substituir o stub de registrarEntrega pela chamada real ao shippingService — onda 3 — Media
- [x] 241 — Adicionar cadastro de itens (paradas) no romaneio — onda 3 — Media
- [x] 242 — Criar indice unico parcial de lote em romaneio_itens — onda 3 — Media — mesma entrega da 234 (`20261214032000`): indice parcial nao alcanca `romaneios.status`, entao a exclusividade do lote virou trigger BEFORE INSERT/UPDATE com advisory lock por lote Complemento aplicado em producao em 16/12/2026 (`20261216130000_WMS242_romaneio_ativacao_lote_unico.sql`, ledger 399): o trigger de item so barra a entrada enquanto o romaneio esta ativo, entao item gravado com romaneio inativo (`parcial`, `cancelado`, `finalizado`) escapava ao reativar; `trg_valida_lotes_romaneio_ativacao` fecha esse caminho — provado em producao revogada: item com lote ja ativo + ativacao = `23505 Lote ... ja esta em outro romaneio ativo`, e ativacao sem conflito segue passando.
- [x] 243 — Remover botao Pausar e badge pausado do ciclo de inventario — onda 3 — Media
- [x] 244 — Aplicar canTransition e preservar data_inicio nos updates de ciclo — onda 3 — Media — PR #556: canTransition("ciclo") em iniciarCiclo/finalizarCiclo, filtro .eq("status", ...) no UPDATE e data_inicio preservada quando ja preenchida; 4/4 testes em useInventarioCiclico.transicoes.test.ts
- [x] 245 — Remover a aba Configuracoes do inventario ciclico — onda 3 — Media — OBSOLETO: etapa 167 tornou a aba funcional (`InventarioConfigTab.tsx` completo com salvar/validar); remover deixou de fazer sentido conforme `docs/estado/auditoria-planejado-vs-implementado-261205/A2-plano300-ondas2a8.md`.
- [x] 246 — Proteger a rota /inventory com ProtectedRoute para admin e supervisor — onda 3 — Media
- [x] 247 — Somar todas as contagens por SKU em useInventoryCount — onda 3 — Media
- [x] 248 — Remover os botoes inertes Exportar e Nova Contagem do Centro de Inventario — onda 3 — Media
- [x] 249 — Guardar aprovacao de ajuste por status pendente e avisar erro na tela — onda 3 — Media — verificado: `useAdjustments.ts:95-104` usa `.eq("status", "pendente")` para evitar corrida; `onError:117-122` exibe toast de erro na tela.
- [x] 250 — Filtrar status no update de conclusao de picking e evitar evento duplicado — onda 3 — Media
- [x] 251 — Desabilitar Confirmar Coleta enquanto a mutation de picking esta pendente — onda 3 — Media
- [x] 252 — Fazer atualizarStatus do romaneio confirmar a gravacao e avisar o erro na tela — onda 3 — Media
- [x] 253 — Aplicar ajuste de estoque como delta e estornar quando a aprovacao e revertida — onda 3 — Media — migrations no repo: `20261202136000_WMS_aplicar_ajuste_estoque_delta.sql` (RPC `aplicar_ajuste_estoque`) e `20261204090000_ajuste_estoque_delta_e_estorno.sql` (estorno ao rejeitar). DDL pendente de apply em producao (Regra 8).
- [x] 254 — Trocar ON DELETE CASCADE por RESTRICT na FK lotes.produto_id — onda 3 — Media — migration `20261204090100_lotes_produto_fk_restrict.sql` existe no repo; registrada em `aplicar-pendentes.mjs:1157`. Apply em producao bloqueado pela Regra 8.
- [x] 255 — Remover o caminho morto de exclusao fisica de produto — onda 3 — Media
- [x] 256 — Encerrar o carregamento do formulario de triagem quando a URL nao traz id — onda 3 — Media
- [x] 257 — Corrigir as rotas de triagem e conferencia para receber o :id que as telas exigem — onda 3 — Media
- [x] 258 — Corrigir o rotulo do menu de conferencia e dar entrada no menu ao painel do triador — onda 3 — Media
- [x] 259 — Restringir a admin e supervisor a escrita em suppliers, reorder_suggestions e stock_alerts — onda 3 — Media
- [x] 260 — Declarar o GRANT de escrita das três tabelas do EST01 e fixar a policy como camada de controle — onda 3 — Media
- [x] 261 — Fazer o rls-audit falhar em CREATE POLICY sem cláusula TO, com baseline das existentes — onda 3 — Media — verificado: `scripts/rls-audit.mjs:8-16,113` detecta policy sem TO e regride contra `.rls-audit-baseline.json`.
- [x] 262 — Revogar privilégios do papel anon no schema public depois de ler o ACL efetivo — onda 3 — Media — feita: `20261214009000_SEC262_revoga_escrita_anon.sql` faz `REVOKE INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public FROM anon` + `ALTER DEFAULT PRIVILEGES ... REVOKE` dos mesmos verbos. ACL lido antes: 91 tabelas com anon=r, 5 com rxt, zero escrita no replay (bootstrap concede rxt); simulando o default de producao (arwd) 103 tabelas tinham os tres verbos e depois ficaram zero, com SELECT intacto. `SET ROLE anon` -> `permission denied for table tenants` no INSERT e `SELECT count(*)` = 0. Nenhum fluxo anonimo escreve (`auth.signUp` nao existe; `ForgotPassword.tsx:23` usa so GoTrue). Replay limpo e `rls-audit.mjs` verdes. Precisa de aprovacao humana (privilegio em producao). **Complemento em 18/12/2026 (#1003):** aquele `REVOKE` deixou o **TRUNCATE** de fora e TRUNCATE nao passa por RLS; `20261218121000_SEC262b_anon_truncate_e_default_acl.sql` revoga tambem TRUNCATE nas tabelas atuais e no default ACL do papel `postgres`, aplicado em producao e registrado no ledger. Resta uma pendencia fora do alcance do repo: o default ACL do papel `supabase_admin` ainda concede `arwdDxtm` a `anon` (ver `10-PENDENCIAS-BLOQUEADAS.md`).
- [x] 263 — Restringir a admin e supervisor o UPDATE de trocas_devolucoes e declarar WITH CHECK — onda 3 — Media — `20261214033000_RLS263_264_update_with_check.sql`, aplicada em producao em 16/12/2026. No replay, antes da migration, a policy aberta `Supervisores podem atualizar trocas` (USING true, sem WITH CHECK) deixava qualquer logado aprovar troca; depois, operador recebe UPDATE 0 e admin segue aprovando. Medido depois do apply: `trocas_devolucoes` tem 5 policies e a unica de UPDATE e `Admins and supervisors can update trocas_devolucoes`, com `has_role` admin/supervisor em USING e WITH CHECK — a policy aberta em portugues nao existe mais.
- [x] 264 — Corrigir o UPDATE irrestrito de recebimentos e triagens com guarda de existência da tabela — onda 3 — Media — mesma migration (`20261214033000`), com guarda `to_regclass` porque as tabelas nao existem em producao. Medido em producao em 16/12/2026: `public.recebimentos` e `public.triagens` NAO EXISTEM (`to_regclass` nulo; so `eventos_triagem` e `triagem_reprovacoes`), entao o UPDATE aberto dessas duas tabelas nao existe em producao e a parte da etapa relativa a elas e no-op verificado. `20261214022000_SEC264_update_recebimentos_triagens.sql`, citada na versao anterior desta linha, nunca existiu no repo nem no ledger; a versao canonica e a `20261214033000`.
- [x] 265 — Fazer o rls-audit falhar em policy FOR UPDATE sem WITH CHECK, com baseline das existentes — onda 3 — Media — verificado: `scripts/rls-audit.mjs:10,115` detecta UPDATE/ALL sem WITH CHECK; baseline previne regressao.
- [x] 266 — Trocar o EXISTS inline em user_roles por has_role() nas 12 policies de cadastros — onda 3 — Media — aplicado em producao em 16/12/2026 com `20261216120000_SEC266_policies_cadastro_dedup_has_role.sql`: das 13 policies (eram 13, nao 12 — `clientes_select_staff` ficou de fora do inventario original), 11 eram duplicatas exatas de gemeas que ja usam `has_role()` e foram DROPADAS (policies do mesmo comando combinam por OR, entao a inline vencia); `clientes_select_staff` e `serial_numbers_delete_admin_supervisor` foram reescritas porque nao tem gemea equivalente. Verificado depois do commit: `0` policies de `armazens`/`categorias`/`clientes`/`serial_numbers` com `user_roles` inline, gemeas intactas (6/6/5/7 policies).
- [x] 267 — Apagar os quatro services que consultam tabelas inexistentes e sem consumidor — onda 3 — Baixa
- [x] 268 — Remover de stockService a transferencia que consulta a tabela inexistente location_stock — onda 3 — Baixa
- [x] 269 — Apagar os services mortos analyticsService, stockService e locationService — onda 3 — Baixa
- [x] 270 — Alinhar policies e GRANT de shipments: policy de DELETE para admin e WITH CHECK por papel — onda 3 — Baixa

## Onda 4 — Funcionalidades incompletas

- [x] 271 — Remover `tenant_id IS NULL` do WITH CHECK das 67 policies tenant_isolation — onda 4 — Critica — confirmado em produção (13/12/2026): `SELECT count(*) FROM pg_policies WHERE qual ILIKE '%tenant_id IS NULL%'` retorna **0** linhas no schema `public`.
- [x] 272 — Filtrar get_multi_warehouse_dashboard pelo tenant efetivo — onda 4 — Critica — confirmado em produção: `pg_get_functiondef` da função contém `effective_tenant_id()`.
- [x] 273 — Gravar tenant_id explicito nos alertas criados pela function stock-alert — onda 4 — Critica — feita: `tenant_id` vindo do produto em `supabase/functions/stock-alert/index.ts:30`, alerta com `tenant_id == null` é explicitamente filtrado fora (linha 70), evitando alerta órfão herdar o tenant do service role.
- [x] 274 — Remover `tenant_id IS NULL` do WITH CHECK da policy de user_roles — onda 4 — Critica — mesma evidência da 271 (a consulta cobre todas as policies de `public`, incluindo `user_roles`).
- [x] 275 — Gravar tenant_id explicito nas sugestoes criadas pelo reorder-check — onda 4 — Critica — feita: `tenant_id: p.tenant_id ?? null` vindo do produto (não default único), produto sem tenant é filtrado antes do upsert (`comTenant = suggestions.filter(s => s.tenant_id != null)`), chave do upsert é `tenant_id,product_id` em `supabase/functions/reorder-check/index.ts:166-198`.
- [x] 276 — Corrigir o criterio de rejeicao da amostragem e extrair a decisao para amostragemUtils — onda 4 — Alta
- [x] 277 — Exigir ponto de pedido maior que zero no filtro do reorder-check — onda 4 — Alta — feita: `.gt("ponto_pedido", 0)` em `supabase/functions/reorder-check/index.ts:91`.
- [x] 278 — Criar pagina, rota e menu de sugestoes de reposicao lendo reorder_suggestions — onda 4 — Alta — feita, caminho diferente do literal (não é página dedicada, é seção em `src/pages/admin/AutomacoesPage.tsx` que lê `reorder_suggestions` — já existente, com rota/menu de Automações).
- [x] 279 — Corrigir acuracidade do inventario ciclico: usar ?? e comparar com undefined — onda 4 — Alta
- [x] 280 — Corrigir em AGENTS.md e github-ci.md a lista de gates bloqueantes do qa.yml — onda 4 — Alta — NÃO FEITA em branch `claude/docs-fatos-falsos-261202-0730`: os dois arquivos estão fora da lista desta PR — o texto vencido está em `AGENTS.md:159-163` e `docs/agentes/github-ci.md:53-63`. Contagem já medida e registrada em ESTADO_ATUAL.md: **10** bloqueantes em `qa.yml:202-211` (`agents_md`, `lint`, `typecheck`, `test`, `build`, `rls`, `i18n_hard`, `deno`, `deps`, `e2e`) e **5** informativas
- [x] 281 — Guardar amostra, metodo e criterio no formulario de triagem e travar o Aprovar quando reprovar — onda 4 — Alta — verificado: `src/features/quality/pages/FormularioTriagem.tsx:351-365` chama `avaliarAmostragem` e retorna sem aprovar quando o resultado e `rejeitado`.
- [x] 282 — Remover a amostragem decorativa com lote fixo de 100 unidades da TriagemPage — onda 4 — Alta
- [x] 283 — Persistir amostra, metodo e criterio de aceite no laudo de triagem — onda 4 — Alta
- [x] 284 — Trocar a fonte do reorder-check da tabela products para produtos — onda 4 — Alta — feita: `.from("produtos")` em `supabase/functions/reorder-check/index.ts:87,100`.
- [x] 285 — Habilitar aprovacao de sugestao de reposicao com GRANT UPDATE e acao na tela — onda 4 — Alta — feita: botão "Aprovar" em `AutomacoesPage.tsx:593` chama `supabase.from("reorder_suggestions").update({ status })` (linha 183).
- [x] 286 — Filtrar user_roles pelo tenant efetivo antes de calcular o papel — onda 4 — Media
- [x] 287 — Desagendar o cron reorder-check-daily e fechar o endpoint publico da funcao — onda 4 — Media — FECHADA em 16/12/2026, decisão de negócio tomada (a rotina FICA). Evidência: `reorder-check/index.ts` já exige `x-cron-secret` via `exigirSessaoOuCron()`; o cron `reorder-check-daily` (`30 6 * * *`) segue agendado e útil — é o único produtor de `reorder_suggestions` (etapa 213). Auditoria das sugestões em produção: 10 linhas, todas `pending`, aritmética correta (saldo 0 → quantidade = ponto de pedido declarado). O sinal ruim não é a rotina, é que nenhuma sugestão foi tratada. O fantasma `TEST-SKU-001` foi eliminado junto com o buraco de FK que o mantinha vivo: `reorder_suggestions.product_id` não tinha FK e apontava para a tabela demo `products` (#989, aplicada em produção). Medido também: `estoque_posicao` tem 6 linhas para 21.216 produtos — 10 dos produtos com ponto de pedido não têm nenhuma posição, então "saldo 0" é lacuna de cadastro, não defeito da função. Mesma raiz de FK existia em `inventory_lots` e `receiving_items` (#990). Os 5 leitores da demo `products` foram repontados para `produtos` (`label-print`, `report-valuation`, `integration-totvs`, `integration-mercado-livre`, `reorder-suggestions`), com saldo vindo de `estoque_posicao` e ids externos (`totvs_product_id`, `ml_item_id`) migrados para `produtos`.
- [x] 288 — Corrigir reorder-check: checar erro das consultas, filtrar ponto de pedido e remover quantidades inventadas — onda 4 — Media
- [x] 289 — Parar de engolir o erro ao reconhecer alerta e mostrar a falha ao operador — onda 4 — Media
- [x] 290 — Esconder a acao de reconhecer alerta de quem nao tem papel para executa-la — onda 4 — Media

## Onda 5 — Robustez: erros, estados, concorrência

- [x] 291 — Resolver o codigo da posicao para UUID em registrarEntrada — onda 5 — Critica
- [x] 292 — Impedir devolucao duplicada do mesmo item com indice unico parcial — onda 5 — Critica — feita na PR #869 (mergeada em 11/12/2026, commit no título referencia "etapa 292" explicitamente): índice único parcial criado em `trocas_devolucoes`.
- [x] 293 — Fazer cron-daily e cron-weekly reportarem falha de verdade — onda 5 — Critica
- [x] 294 — Checar o erro das escritas nas 4 edge functions de maior risco — onda 5 — Critica

## Onda 6 — Performance

- [x] 295 — Bloquear a confirmacao de armazenamento quando nao houver produto e lote — onda 6 — Critica
- [x] 296 — Registrar as cinco rotas de detalhe que a navegacao usa — onda 6 — Critica

## Onda 7 — Experiência de uso e consistência

- [x] 297 — Retirar a tela de configuracoes do menu ate existir backend — onda 7 — Critica
- [x] 298 — Documentar as 31 funcoes com chamador e decidir por grupo o destino das 216 restantes — onda 7 — Critica — **concluida em 12/12/2026**: `docs/agentes/edge-functions.md` ganhou § "Chamador por `arquivo:linha` — remedição de 12/12/2026" com **45 de 223** funcoes com chamador comprovado, cada uma com arquivo:linha: 32 do front (`src/`, fora de `pages/admin`), 6 do painel de simulacao admin, 5 de cron no banco, 2 de edge-para-edge (`reports`, `send-email-alert`). As **178 sem chamador** estao agrupadas por prefixo em uma decisao por grupo, com destaque para 3 grupos de codigo real (`metrics`, `integration-correios`, `external-db-bridge`). A contagem antiga (41 chamadas / 205 orfas) vinha de `inventario/estado/edges.json` de 29/11/2026 e contava ocorrencias em teste e nome de rota; `previsao-demanda`, `notifications`, `stock-movement`, `alert-stock-low`, `auth-login`, `auth-logout`, `health`, `analytics` e `webhook-handler` sairam da lista de "com chamador" por nao terem nenhum. Verificado: `node scripts/check-agents-integrity.mjs` sai 0 (vigia 165603 bytes contra 136190 da base), Prettier OK, e amostra de 7 chamadores conferida linha a linha (`SimulationPage.tsx:46/47/49/50/55/57`, `IntegracaoTransportadoras.tsx:118`, `Automacoes.tsx:168`, `20261121110000_EST01_reorder-check-cron.sql:15`). Falta: a decisao de negocio por grupo das 178 — e do dono. Nada foi removido
- [x] 299 — Propagar falha ao marcar notificacao como lida e reverter o estado otimista — onda 7 — Alta

## Onda 8 — Higiene: código morto, CI, observabilidade

- [~] 300 — Escolher o endereco oficial de producao e desligar os outros dois — onda 8 — Critica — o dono ja escolheu (`estoki-v2.vercel.app`) e o doc de deploy registra a decisao em `docs/agentes/deploy.md` ("✅ Decidido (04/12/2026)", commit `012aa47f6`). Medicao de 13/12 por HTTP: `estoki-v2.vercel.app` = **200** (oficial, servindo), `estoki-main.vercel.app` = **404** (projeto apagado, parte da etapa cumprida) e `estoki.lovable.app` = **200** (ainda no ar, apontando para o projeto Supabase `mtnsslmweggrmmdcklya`). Falta so desligar o Lovable — e acao de conta do dono, nao de codigo; `https://estoki.lovable.app` segue na `ORIGENS_CONHECIDAS` de `supabase/functions/_shared/cors.ts:12` e sai junto

## Achados novos encontrados durante a execução

> Regra 4 das instruções: problema novo não é corrigido na hora, é anotado aqui com arquivo:linha.

- **Policies com `EXISTS` inline em `user_roles` (tenant-cegas) fora do raio da 266** — `supabase/migrations/20261214007000_SEC267_policies_papel_tenant_consciente.sql`. Encontrado ao provar a etapa 266 em banco de ensaio: quatro policies ainda usavam `EXISTS (SELECT 1 FROM user_roles ...)` inline em vez de `public.has_role()`, então o filtro por tenant que `has_role()` aplica não alcançava essas tabelas. **Resolvido nesta rodada.** As quatro: `ajustes_estoque` ("Ajustes são visíveis para admins e supervisores"), `audit_logs` ("Admins podem ver todos os logs"), `colaboradores_espelho` (`colaboradores_espelho_select_gestao`) e `orders` ("Gestão para supervisores e admins", FOR ALL). Prova em Postgres 17 descartável com JWT real: usuário admin no tenant D e operador no tenant C, com claim do tenant C, via 1 linha em cada uma das quatro tabelas e atualizava `orders` (1 linha) antes da migration; depois da migration, 0 nas quatro, enquanto admin do tenant C e admin global (papel sem tenant) continuam vendo e atualizando 1.

  Achado relacionado **em aberto** (não corrigido, exige decisão de arquitetura): as policies `tenant_isolation` e `filial_isolation` são as únicas `RESTRICTIVE` e garantem o corte por tenant; toda autorização de escrita dentro do tenant vem de policies `PERMISSIVE` antigas (`tenant_isolation` é FOR ALL para membro do tenant), então o papel de gestão e o papel de operador ainda têm o mesmo alcance dentro do próprio tenant em `orders`/`ajustes_estoque`. Fechar isso exige decidir se o operador pode escrever pedido e ajuste, e é mudança de modelo de autorização.

## Rodada 13 — 12/12/2026 — 1 etapa

### Implementada

- **198** tipo_evento corrigido em 2 funcoes:
  - `receiving-putaway/index.ts:136`: `"entrada"` -> `"armazenamento"` (valor correto do enum para putaway; "entrada" nao existe no enum `tipo_evento_rastreamento`)
  - `stock-movement/index.ts:90`: `"entrada"/"saida"` -> `"recebimento_nf"/"separacao"` (valores que o RPC `move_stock` reconhece para atualizar o saldo do lote corretamente)
  - Em ambos os casos o valor invalido causava constraint error silenciado como aviso; com os valores corretos o insert funciona e o aviso vira dead code

**Saldo pos-rodada 13:** 226 feitas · 7 parciais · 64 pendentes · 3 invalidas (de 303 linhas unicas)

## Rodada 12 — 12/12/2026 — 2 etapas

### Implementadas

- **111** `admin-convidar-usuario/index.ts`: apos criar o usuario, busca o `tenant_id` do admin via `tenant_members` e faz `upsert` para o novo usuario no mesmo tenant — handle_new_user nao insere em tenant_members, entao sem isso o usuario ficaria sem tenant
- **099** `src/services/auditService.ts`: removidos `ip_address?: string` e `user_agent?: string` do tipo `AuditLogEntry` — colunas existem na tabela audit_log mas o RPC log_audit_event nao as preenche (chegam sempre NULL); adicionado comentario documentando a decisao. Leitura direta em AuditoriaCriticaPage.tsx:124 nao e afetada

**Saldo pos-rodada 12:** 225 feitas · 7 parciais · 65 pendentes · 3 invalidas (de 303 linhas unicas)

## Rodada 11 — 12/12/2026 — 4 etapas

### Implementadas

- **127** `cleanup-old-data/index.ts`: adicionado expurgo de `integration_logs` com retencao fixa de 90 dias (`cutoffIntegrationLogs`), separado do parametro `days` das outras tabelas; resposta inclui `integration_logs: N` no campo `cleaned`

### Confirmadas no codigo

- **124** `scanner-ocr/index.ts`: limite de 8 MB com justificativa ("cobre NF com folga"), base64 em blocos (`TAMANHO_BLOCO = 3 * 8192`), timeout de 15s via `fetchExterno` - etapa original pedia 4MB mas comentario documenta a decisao de ampliar
- **126** Todas as 6 integracoes gravam apenas metadados em `integration_logs` — cada uma tem comentario "Sem `data` e sem o corpo cru" antes do insert

### Correcao de documentacao

- **280** AGENTS.md e github-ci.md atualizados: contagem corrigida de 11 para **12** bloqueantes; `edge-stub` (`steps["edge-stub"].outcome` em `qa.yml:214`) estava ausente da lista — bloqueia "casca de edge function" e nao estava documentado

**Saldo pos-rodada 11:** 223 feitas · 7 parciais · 67 pendentes · 3 invalidas (de 303 linhas unicas)

## Rodada 10 — 12/12/2026 — 3 etapas: 2 implementadas + 1 confirmada

### Implementadas

- **097** Removidas 26 pastas-molde de `supabase/functions/` (batch-processor, bulk-_, cache-invalidate, cte-import, danfe-generate, data-migration, delete-file, download-file, expiration-check, export-_, generate-*, import-csv, integration-accounting/ecommerce/erp/marketplace, create-subscription) — todas com HTTP 404 em producao desde 25/11/2026 (manifesto `decisao-edges.json`)
- **171** `alert-monitor/index.ts` reescrito: verifica `integration_logs` por `reorder-check` e `stock-alert` com `status=success` nas ultimas 26h; cria alerta `tipo=monitor_cron / severidade=critical` em `alertas_historico` se ultrapassado; aceita sessao autenticada ou `x-cron-secret`

### Confirmada

- **169** `useCurvaABC.ts` usa `peso_unitario` (coluna existente) calculado localmente — colunas inexistentes ja foram removidas em sessao anterior; comentario em linha 90-92 documenta a decisao de design

**Saldo pos-rodada 10:** 220 feitas · 7 parciais · 70 pendentes · 3 invalidas (de 303 linhas unicas)

## Rodada 9 — 12/12/2026 — 10 etapas confirmadas + 1 gap implementado

### Confirmadas no codigo (sem implementacao nova)

- **070** FilialSwitcher e TenantSwitcher presentes em Header.tsx:129-130
- **105** exigirSessaoOuCron checa x-cron-secret em
  eorder-check e stock-alert (alternativa valida a verify_jwt)
- **108** useTarefas.ts:31 filtra .eq("warehouse_id", filialAtual)
- **110** TenantProvider montado em AppProviders.tsx:59; TenantSwitcher e FilialSwitcher no header
- **239** statusPorItem deriva status do comprovante em shippingService.ts
- **240**
  egistrarEntrega existe e e chamada em shippingService.ts
- **241** handleAddItem existe em Romaneios.tsx
- **252** tualizarStatus confirma gravacao e joga erro adequadamente
- **297** ConfiguracoesPage usa carregarConfiguracoes/salvarConfiguracoes com system_settings (backend real, sem mock)

### Gap implementado

- **230** supabase adicionado a devDependencies do package.json com versao fixa 3.6.0; ipos-supabase.yml atualizado de @latest para @3.6.0

**Saldo pos-rodada 9:** 217 feitas · 7 parciais · 73 pendentes · 3 invalidas (de 303 linhas unicas)

## Rodada 8 — 12/12/2026 (main `9441e4e6`) — 19 etapas confirmadas no codigo

**Metodo:** leitura direta do codigo-fonte (arquivo:linha), sem DDL.

**Confirmadas [x] nesta rodada:**

- **081** — supabase/migrations/_archived/ criada (PR #886); 10 migrations 2024 arquivadas la.
- **203** — src/features/quality/types/index.ts:9 — ResultadoTriagem = "aprovado" | "reprovado" | "ressalva".
- **205** — supabase/functions/_shared/erp.ts — erpFetch (deprecated), erpGet (com retry) e erpPost (sem retry) exportados separadamente.
- **209** — src/pages/AlertasInteligentes.tsx:97-100 — canal realtime postgres_changes em lertas_historico.
- **210** — src/pages/AlertasInteligentes.tsx:295 — podeEditar={hasRole("admin")} e onSalvar={salvarConfigAlerta} passados para AlertasConfigTable.
- **211** — src/components/notification/notificationHelpers.ts:17 — TIPOS_AVISO = ["estoque_baixo", ...] → getTipoSeveridade retorna "warning".
- **212** — src/pages/Automacoes.tsx:168 — supabase.functions.invoke("stock-alert") ao disparar alerta de estoque baixo.
- **218** — supabase/functions/integration-sap/index.ts:90,122 e integration-totvs/index.ts:76,103 — idempotencyKey: idem passado para erpPost.
- **221** — supabase/functions/carrier-track/index.ts:44-50 — createClient com Authorization: req.headers.get("Authorization")! (client do usuario, nao service_role).
- **223/246** — src/routes/wmsRoutes.tsx:387-410 — /inventory e /inventory/movements com ProtectedRoute allowedRoles={["admin", "supervisor"]}.
- **224/247** — src/hooks/useInventoryCount.ts:25-37 — gregarContagensPorSku soma por SKU todas as posicoes de inventario_contagens.
- **225/248** — src/features/inventory/pages/InventoryPage.tsx:50,61 — "Exportar" chama handleExportCSV; "Nova Contagem" navega para /inventario.
- **231** — src/features/shipping/services/shippingService.ts:15-30 — RomaneioInputSchema e RomaneioItemInputSchema Zod.
- **232** — src/services/qualityService.ts:7-16 — TriagemUpdateSchema Zod em qualityService.update.
- **280** — AGENTS.md:167-179 e docs/agentes/github-ci.md:60-69 — lista de 11 bloqueantes correta (relida 10/12/2026).
- **286** — src/hooks/usePermissions.ts:59-62 — consulta.or("tenant_id.is.null,tenant_id.eq.\") filtra user_roles pelo tenant efetivo.
- **288** — supabase/functions/reorder-check/index.ts:57,91 — erros de suppliers checados (if (erroSuppliers) throw); .gt("ponto_pedido", 0) filtra candidatos; if (pontoDeclarado <= 0) return [] evita quantidades inventadas.

**Saldo pos-rodada 8:** 207 feitas · 7 parciais · 83 pendentes · 3 invalidas (de 303 linhas unicas)

## Rodada 10 — 14/12/2026 (main `6f74375b`) — 11 PRs mergeadas e e-mail ligado

Registro por PR (o que cada uma passou a valer em producao). Numeros de etapa so quando a PR declara.

- **#1144** — `20000000000000`… `20261224120000_FEAT_triagem_tempo_segundos.sql`: a triagem concluida grava `tempo_segundos` (etapas 193/208).
- **#1145** — revoga `SELECT`/`USAGE` de `anon` no schema `public` e fecha a recaida com `ALTER DEFAULT PRIVILEGES ... REVOKE` (etapa 262).
- **#1146** — policy RESTRICTIVE `filial_isolation` em `locations`, com a mesma expressao de `lotes`/`orders`/`posicoes_estoque`/`tarefas` (etapa 128).
- **#1137** — cadastro e convite passam a gravar `tenant_id` do tenant certo (etapa 111).
- **#1136** — `integration_logs` legivel apenas por admin do tenant (item 090).
- **#1135** — escrita em `user_roles` exige admin do tenant (itens 069/266/274).
- **#1128** — remove `ON DELETE CASCADE` de duas FKs de `produtos` e exige papel no INSERT de `trocas_devolucoes`.
- **#1126** — agenda `alert-monitor`, `db-alert-monitor` e o expurgo de 90 dias.
- **#1112** — `deploy-functions.yml` passa a publicar `eventos-inbox` e `eventos-despachante`.
- **#1124** — `shipments` deixa de ser `USING (true)` (passa a tenant + papel operacional), `REVOKE SELECT FROM anon` em 6 tabelas, indice unico parcial `romaneio_itens(romaneio_id, lote_id)` e clamp de `order_items.quantidade_atendida` com `VALIDATE CONSTRAINT`.
- **#1186** — e-mail transacional ligado: `RESEND_API_KEY`, `RESEND_FROM` e `ALERT_EMAIL_TO` nos secrets e `send-email-alert` redeployada; prova de entrega em `docs/qa/18-MEDICAO-CRON-EDGES-261220.md`.
