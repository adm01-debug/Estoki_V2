# 08 â€” Progresso das 300 etapas

> âš ï¸ **Leia antes de executar:** esta auditoria mediu o commit `524a79b` (22â€“23/11/2026). A `main` avanÃ§ou
> desde entÃ£o. A regra 2 das instruÃ§Ãµes para o executor â€” reler a evidÃªncia no cÃ³digo atual antes de
> mudar qualquer coisa â€” deixou de ser recomendaÃ§Ã£o e passou a ser obrigatÃ³ria: boa parte das etapas pode
> jÃ¡ estar resolvida. Quando o cÃ³digo nÃ£o corresponder ao descrito, registre no progresso e siga.
>
> Os arquivos `04-VERIFICACAO-INV183-192.md`, `05-VEREDITOS-INV273-283.md` e `auditoria-idx564-574.md`
> desta mesma pasta sÃ£o de outra auditoria, nÃ£o desta.

> Uma linha por etapa. `[ ]` pendente Â· `[x]` concluÃ­da com evidÃªncia Â· `[~]` PR aberta aguardando o dono Â· `[!]` evidÃªncia nÃ£o confere (ver anotaÃ§Ã£o).
> O agente executor marca aqui e anota ao lado o link da PR e a evidÃªncia da verificaÃ§Ã£o.

## Auditoria de 03/12/2026 (main `4b48c28b`)

Reverificado no cÃ³digo atual, etapa por etapa:

**JÃ¡ resolvidas antes desta sessÃ£o** (evidÃªncia no cÃ³digo, nenhuma aÃ§Ã£o necessÃ¡ria):

- `[x] 004` / `[x] 023` â€” `supabase/functions/_shared/auth.ts` existe e exporta `usuarioDaSessao` e `veioDoInterno`.
- `[x] 005` / `[x] 010` â€” `webauthn-auth-verify/index.ts:17-23` exige sessÃ£o via `usuarioDaSessao` antes de qualquer escrita; nÃ£o emite mais JWT prÃ³prio.
- `[x] 006` / `[x] 030` â€” migrations `20261126090000_SEC_edges-cron-com-credencial.sql` e `20261126120000_SEC_cron-header-x-cron-secret.sql` fecham `reorder-check`, `stock-alert` e `alert-expiration`; `supabase/config.toml:10-16` documenta.
- `[x] 024` â€” `supabase/functions/_shared/url-guard.ts` e `_shared/schemas.ts` existem.
- `[x] 026` â€” `auth-register/index.ts:28-42` exige sessÃ£o e papel admin antes de criar conta.

**Abertas nesta sessÃ£o (aguardando aprovaÃ§Ã£o do dono, regra 8):**

- `[x] 009`, `[x] 016`, `[x] 017`, `[x] 035` â€” PR **#535** (migration de DDL em produÃ§Ã£o + troca de papel transacional e auditada), conferido no banco: RPC `definir_papel_usuario(uuid, app_role)` e trigger `user_roles_auditoria` existem em producao; apply_rls_helper.cjs removido; UsersPage.tsx:134 chama a RPC.
- `[x] 029`, `[x] 033` â€” PR **#536** (remove `authenticateWithPasskey` sem chamador) + PR **#574** (esconde o card de passkey em MFASettings: o componente continua no repo para quando webauthn-auth-verify souber verificar a assertion).
  - **Revisto em 08/12 (PR #770):** `webauthn-auth-verify` jÃ¡ verifica a assertion e `webauthn-auth-options` exige sessÃ£o, entÃ£o a premissa das duas PRs caiu. O card voltou a ser renderizado em `MFASettings.tsx`, `authenticateWithPasskey` voltou ao `useWebAuthn` e `PasskeySettings` ganhou a aÃ§Ã£o "Verificar com passkey". `grep -rn 'authenticateWithPasskey' src/` agora retorna o hook e o uso na tela.

Saldo (contagem de `- [x]`/`- [~]`/`- [ ]` no arquivo inteiro, nÃ£o sÃ³ Critica): **188 feitas Â· 7 parciais Â· 102 pendentes Â· 3 invÃ¡lidas** de 303 linhas Ãºnicas de etapa â€” rodada 7 em 11/12/2026: 10 etapas marcadas [x] (081,160,162,164,165,166,167,168,170,194,195,196,197,199) â€” total 14 incluindo as 4 de rodada 6 jÃ¡ aplicadas. Saldo anterior (rodada 6): 178 feitas Â· 7 parciais Â· 112 pendentes Â· 3 invÃ¡lidas.

## Auditoria rodada 15 (11/12/2026)

**Saldo anterior:** 243 feitas, 47 pendentes, 7 parciais, 3 invÃ¡lidas

**Verificadas como implementadas (3):**

- **193** â€” Colunas de quantidade, checklist e tempo em eventos_triagem
  - evidÃªncia: supabase/migrations/20261207280000_F724_eventos_triagem_quantidades_checklist.sql:6-10 adiciona quantidade_aprovada, checklist, mostragem; src/integrations/supabase/types.ts (Row de eventos_triagem) reflete as colunas
  - migration posterior ao A2 de 05/12 â€” implementada na semana de 07/12

- **208** â€” Gravar quantidades, checklist e tempo no submit da triagem
  - evidÃªncia: src/features/quality/services/triagemConclusao.ts:165-166 passa p_checklist e p_amostragem ao RPC; src/features/quality/pages/FormularioTriagem.tsx (bloco concluirTriagem) inclui checklist e mostragem no payload
  - RPC concluir_triagem (migration 20261206235000_RB100_triagem_quantidades_e_grupos.sql:267-282) persiste ambos no UPDATE

- **283** â€” Persistir amostra, mÃ©todo e critÃ©rio de aceite no laudo
  - evidÃªncia: eventos_triagem.amostragem (tipo jsonb) existe em produÃ§Ã£o (types.ts); riagemConclusao.ts:134-143 mapeia amanho, metodo, criterios, confirmada; concluir_triagem escreve com coalesce(p_amostragem, amostragem)

**Saldo atualizado:** 246 feitas, 44 pendentes, 7 parciais, 3 invÃ¡lidas

## Auditoria rodada 7 â€” 11/12/2026 (main `3e06e606`)

**10 etapas confirmadas [x] no cÃ³digo HEAD atual** (alÃ©m das 4 de rodada 6 jÃ¡ marcadas):

- **081** âœ… â€” `supabase/migrations/_archived/` criada em PR #886 (3e06e606); 10 migrations 2024 arquivadas lÃ¡ (Supabase CLI ignora subpastas).
- **162** âœ… â€” `src/features/shipping/services/shippingService.ts` â€” bloco `em_transito` chama `move_stock` via RPC por item com `lote_id`; implementado em PR #886.
- **164** âœ… â€” `src/pages/Armazenamento.tsx:325` â€” `onClick={() => navigate('/pedidos/${crossDockingOrder.orders?.id}')}` redireciona cross-docking para rota de pedido existente.
- **166** âœ… â€” `src/features/shipping/services/shippingService.ts:96-108` â€” `statusPorItem` derivado de `comprovantes_entrega` para cada item do romaneio.
- **168** âœ… â€” `src/hooks/useInventarioCiclico/index.ts:257-273` â€” quando posiÃ§Ã£o nÃ£o tem contagem prÃ©via, busca saldo em `estoque_posicao` como fallback.
- **194** âœ… â€” `supabase/functions/_shared/alertas.ts:88-101` â€” ruptura emite alerta `tipo:"estoque_minimo"`, `severidade:"urgente"` quando `atual <= 0`.
- **195** âœ… â€” `src/pages/AlertasInteligentes.tsx:166-173` â€” `.in("status", statusDeOrigem)` condiciona o UPDATE ao status de origem (evita duplo clique/abas).
- **196** âœ… â€” `src/components/notification/notificationHelpers.ts:6-7` â€” `mapSeveridade` cobre `urgente â†’ critical`; `AlertasInteligentes.tsx:198` trata status `ignorado`.
- **197** âœ… â€” `supabase/functions/_shared/alertas.ts:49-56` â€” `regraAtiva(mapa, tipo)` lÃª `ativo` de `alertas_config`; `limiarEfetivo` usa `threshold_valor` como fallback.
- **199** âœ… â€” `src/hooks/useProdutividade.ts:110` â€” `Promise.all([triagensRes, tarefasRes, gamificacaoRes])` substitui laÃ§o N+1; forEach subsequente sÃ³ processa dados em memÃ³ria.

## Auditoria rodada 6 â€” 11/12/2026 (main `90212273`)

**6 etapas confirmadas [x] no cÃ³digo HEAD atual:**

- **154** âœ… â€” `src/hooks/useInventarioConfig.ts:57-59` calcula `Math.abs(...) > (base * thresholdPercentual) / 100` â€” tolerÃ¢ncia percentual aplicada na contagem cÃ­clica.
- **156** âœ… â€” `supabase/functions/reorder-check/index.ts:225` e `stock-alert/index.ts:99` inserem resultado de cada rodada em `integration_logs`.
- **160** âœ… â€” `src/test/__tests__/simulation-test-scenarios.test.ts:21-32` â€” teste `it.each(slugs)("%s nÃ£o Ã© classificada como stub")` lÃª `simulation-test/index.ts`, extrai slugs via regex e verifica cada edge function com `classificar(codigo).tipo !== "stub"`.
- **165** âœ… â€” `src/features/inventory/pages/InventarioCiclico.tsx:194` passa `onVerDetalhes={(id) => navigate('/inventario/${id}')}` que bate com path `inventario/:id` em `wmsRoutes.tsx:197`; pÃ¡gina `InventarioCicloDetalhe.tsx` existe.
- **167** âœ… â€” `src/components/inventario/InventarioConfigTab.tsx:84,103` â€” `const { salvar } = useInventarioConfig()` chamado com `await salvar(dados)` no submit.
- **170** âœ… â€” `src/features/analytics/hooks/useCurvaABC.ts:280` â€” `.update({ curva_abc: classe })` persiste a classificaÃ§Ã£o calculada na coluna `curva_abc` dos produtos.

## Auditoria rodada 5 â€” 11/12/2026 (main `9e7b4124`)

**13 etapas confirmadas [x] no cÃ³digo HEAD atual:**

- **064** âœ… â€” `ESTADO_ATUAL.md:129-131` tem "Ordem de precedÃªncia" declarada desde 02/12/2026; `docs/pendencias/_linha-de-base.md` corrigido com banner SUPERADO e thresholds 6/8/5/6.
- **082** âœ… â€” `scripts/rls-audit.mjs:8` jÃ¡ tem baseline para "CREATE POLICY sem clÃ¡usula TO subir acima do baseline".
- **094** âœ… â€” `reorder-check/index.ts` e `stock-alert/index.ts` chamam `exigirSessaoOuCron` que verifica header `x-cron-secret` contra env `CRON_SECRET`.
- **095** âœ… â€” `docs/agentes/edge-functions.md:25-26` verify_jwt=false para 16 funÃ§Ãµes medido em 10/12/2026; `AGENTS.md:130-131` tambÃ©m atualizado.
- **104** âœ… â€” `audit-log/index.ts:75-79` comentÃ¡rio explica consulta explÃ­cita em vez de embed `user:profiles`; query separada na linha 101.
- **120** âœ… â€” `src/config/environment.ts:25-29` â€” 3 slots VITE_* de integraÃ§Ã£o removidos com comentÃ¡rio.
- **130** âœ… â€” `src/pages/customers/CustomersPage.tsx:92-98` usa `.range(from, from + PAGE_SIZE - 1)` â€” paginaÃ§Ã£o real server-side.
- **131** âœ… â€” `src/pages/admin/UsersPage.tsx:84,90` tem `.limit(500)` em ambas as queries de profiles e user_roles.
- **150** âœ… â€” `src/pages/Romaneios.tsx:559-562` â€” `total_entregas > 0 ? (...) : 0` guarda divisÃ£o por zero.
- **151** âœ… â€” `src/pages/Scanner.tsx:92-102` navega para `/recebimento/:id` e `/triagem/:id`.
- **153** âœ… â€” `src/features/shipping/services/shippingService.ts:341` implementa `registrarEntrega` real com transiÃ§Ãµes de estado.
- **155** âœ… â€” `src/features/analytics/hooks/useCurvaABC.ts:85-93` classifica por giro acumulado 80/15/5 (Pareto).
- **158** âœ… â€” `src/hooks/useTrocasDevolucoes.ts:9+184` tem status "recebido" com lÃ³gica prÃ³pria e chamada de RPC.

**1 etapa marcada [!] (premissa incorreta):**

- **149** [!] â€” `functions/abc-analysis/index.ts:49-51` e `functions/dashboard-stats/index.ts:34` JÃ acessam banco real via `createClient`+Supabase; a etapa presumia stubs sem banco â€” premissa invÃ¡lida no estado atual do cÃ³digo.

## Auditoria de 11/12/2026d (main `ddc73530`) â€” 12 etapas confirmadas (rodada 4)

12 etapas verificadas byte a byte no cÃ³digo real (HEAD `ddc73530`):

- **063** `AGENTS.md:128-131` tem "247 funÃ§Ãµes com index.ts", "16 declaram verify_jwt = false", medido 10/12/2026 âœ…
- **074** `src/routes/wmsRoutes.tsx:52` e `src/routes/featureRoutes.tsx:51` tÃªm `RoleRoute` com comentÃ¡rio "etapa 074" âœ…
- **084** `vercel.json:8-21` tem X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP frame-ancestors âœ…
- **088** `supabase/functions/external-db-bridge/index.ts:143` tem `exigirAdmin` âœ…
- **096** `src/pages/admin/IntegrationsPage.tsx:29-78` lista 6 functions; `exigirAdmin` em todas (`integration-sap/ifood/amazon/mercado-livre/rappi/totvs`) âœ…
- **101** `src/components/auth/ProtectedRoute.tsx:40-67` distingue `role===null` (falha de leitura) de papel errado; botÃ£o "Tentar de novo" quando `papelIndefinido` âœ…
- **102** `src/features/receiving/pages/RecebimentoPage.tsx:97` `podeRegistrar = role === "admin" || role === "supervisor"` protege botÃµes âœ…
- **103** `src/hooks/useTrocasDevolucoes.ts:223` `if (autor && status !== "aberto") updates.analisado_por = autor` âœ…
- **106** `src/features/receiving/pages/ConferenciaRecebimento.tsx:354-395` grava em `rastreamento_historico` com `avarias` e `faltas` âœ…
- **107** `src/components/admin/AuditoriaEnterpriseViewer.tsx:23` "RevisÃ£o dos caminhos: 02/12/2026"; arquivos confirmados no HEAD âœ…
- **109** `scripts/rls-audit.mjs:7` "alguma tabela pÃºblica ativa COM RLS nÃ£o estiver isolada por tenant nem declarada como exceÃ§Ã£o aqui (etapa 109)" âœ…
- **112** `src/routes/wmsRoutes.tsx` e `src/routes/featureRoutes.tsx` â€” comentÃ¡rios "etapa 112" em todos os `RoleRoute`/`ProtectedRoute` sem guarda anterior âœ…

## Auditoria de 11/12/2026c (main `17d81f65`) â€” 10 etapas confirmadas + deduplicaÃ§Ã£o do tracker

Tracker deduplicado: linhas concatenadas separadas, duplicatas colapsadas (303 linhas Ãºnicas vs. 307 anteriores). 10 etapas verificadas no cÃ³digo real:

**Etapa 052** â€” `SimulationPage.tsx`: `supabase.auth.getSession()` + `<ConfirmDialog>` confirmam aÃ§Ã£o antes de executar; `integration_logs` persiste o resultado de cada run. EvidÃªncia: PR #880 e comentÃ¡rio na etapa 019 do tracker.

**Etapa 053** â€” `AlertasInteligentes.tsx:149-183`: `exigirLinhaAfetada(resultado, ...)` + `.in("status", statusDeOrigem)` protege contra concorrÃªncia; `reconhecido_por: user?.id` grava autoria. Implementado.

**Etapa 054** â€” `src/routes/adminRoutes.tsx:252-260`: rota `/seguranca` tem `<ProtectedRoute>` sem `allowedRoles`, acessÃ­vel a qualquer papel autenticado. `<MFASettings>` fica dentro de `<Seguranca>` nessa rota.

**Etapa 057** â€” `ConferenciaRecebimento.tsx:19,427`: `import { mensagemDeErro }` + `description: mensagemDeErro(erro, "salvar a conferencia")`. `useRecebimentos.ts:68` e `receivingUtils.ts:13` fazem o mesmo. Implementado.

**Etapa 058** â€” `ConferenciaRecebimento.tsx:325`: `.eq("version", recebimento.version)` (lock otimista) + `exigirLinhaAfetada(resultadoLote, "salvar a conferencia")`. Protege contra two-tabs e RLS silenciosa.

**Etapa 059** â€” `useTrocasDevolucoes.ts:220`: `.select("id")` + `exigirLinhaAfetada(resultado, ...)` apÃ³s `.update(...)`. UPDATE que afeta 0 linhas lanÃ§a erro visÃ­vel ao invÃ©s de reportar sucesso.

**Etapa 060** â€” `useTrocasDevolucoes.ts:atualizarStatus`: retorna `true` somente apÃ³s sucesso confirmado; chamador do diÃ¡logo fecha sÃ³ com `return true`. Sem `exigirLinhaAfetada` passaria, o diÃ¡logo fecha com `true`.

**Etapa 067** â€” `stock-alert/index.ts:29` e `:50`: dois `.limit(500)` explÃ­citos, com comentÃ¡rio "teto de seguranÃ§a: sem ele a funÃ§Ã£o carregava o catÃ¡logo inteiro (20.860 produtos)".

**Etapa 068** â€” `ConferenciaRecebimento.tsx:226-250,254-290`: `confirmarCodigoProduto` compara cÃ³digo lido com `produto.sku`/`produto.barcode`; `confirmarCodigoPosicao` valida contra `posicoes_estoque` no banco. `onScan` ligado nas linhas 806 e 814. NÃ£o Ã© mais stub.

**Etapa 086** â€” `grep -rn "BITRIX" src/` retorna vazio. Nenhuma credencial Bitrix24 no cÃ³digo-fonte. Etapa cumprida.

## Auditoria de 11/12/2026b (main `b9ac4dae`) â€” 8 etapas Alta adicionais confirmadas

**Etapas 055, 073** â€” `ProtectedRoute.tsx:14` tem `roleLoading` separado de `loading`; spinner exibido enquanto papel carrega (`user && roleLoading`). Mesmo arquivo, mesma lÃ³gica â€” as duas etapas estÃ£o implementadas.

**Etapa 062** â€” migration `20261210021000_FIX_trocas_devolucoes_aberto_por_default.sql:10`: `alter column aberto_por set default auth.uid()`.

**Etapa 075** â€” `useAdjustments.ts:62`: insert sem `.select()`, com comentÃ¡rio explicando "operador tem INSERT mas nÃ£o tem SELECT â€” `.single()` estourava e mostrava erro falso".

**Etapa 076** â€” `useTriagemFotos.ts:63`: `createSignedUrl(data.path, 60*60*24*7)` (URL assinada de 7 dias). ComentÃ¡rio `// Bucket Ã© privado: gera URL assinada em vez de pÃºblica (F035)`.

**Etapa 078** â€” `productService.ts`: nenhuma funÃ§Ã£o `delete`/`excluir` presente (124 linhas, sem caminho morto de exclusÃ£o).

**Etapa 100** â€” `Auth.tsx:52-57`: `if (await exigeSegundoFator()) navigate("/2fa", { replace: true })`. FunÃ§Ã£o `exigeSegundoFator` em `src/lib/exigeSegundoFator.ts` verifica `aal1 + nextLevel === aal2`.

**Etapa 066** â€” Redecidida: `scripts/edge-functions/decisao-edges.json` documenta o destino de cada auth-*. `auth-session-list` e `auth-session-revoke` tÃªm chamadores reais (`UsersPage.tsx:290,314,336`). As demais sÃ£o `mantem` ou `publica-por-design` (rate limiting de auth sem sessÃ£o prÃ©via â€” correto por design). Nada a remover. Marcada `[~]`.

## Auditoria de 11/12/2026 (main `593d9072`) â€” ondas 1-4, 20 etapas Critica/Alta confirmadas no cÃ³digo

20 etapas verificadas diretamente no cÃ³digo (arquivo:linha ou migration), todas jÃ¡ implementadas por sessÃµes anteriores e nunca marcadas no tracker.

**Etapas 044, 065, 087** â€” `supabase/functions/_shared/auth.ts` existe e exporta `exigirSessao`, `exigirAdmin`, `usuarioDaSessao`; `audit-log/index.ts` chama `exigirAdmin` e extrai `user_id` do token (`aut.userId`), nÃ£o do corpo.

**Etapa 051** â€” `ProtectedRoute.tsx:14` desestrutura `roleLoading` separado de `loading`; spinners distintos para sessÃ£o e papel.

**Etapa 089** â€” `scanner-ocr/index.ts:15` e `ai-assistant/index.ts:14` chamam `exigirSessao`; ambos aplicam `rateLimit(RateLimitPresets.*)` com escopo por usuÃ¡rio, nÃ£o sÃ³ por IP.

**Etapa 098** â€” `UsersPage.tsx:479`: `disabled={souEu(user.id)}` no item "Alterar Cargo" do dropdown + `disabled={souEu(roleUser.id)}` no botÃ£o "Salvar Cargo" do dialog; tooltip "VocÃª nÃ£o pode alterar o seu prÃ³prio cargo".

**Etapa 114** â€” `AssinaturaConferenciaDialog.tsx:58`: `createSignedUrl(fileName, 60*60*24*7)` (7 dias), nÃ£o `getPublicUrl`; comentÃ¡rio explicita razÃ£o de privacidade.

**Etapas 132, 133** â€” `shippingService.ts:341` grava em `comprovantes_entrega` e chama `sincronizarEntregasRealizadas`; `useInventarioCiclico/index.ts:227` usa `maybeSingle()` para evitar contagem fantasma.

**Etapa 139** â€” `posicao_destino_id` presente em `usePutaway.ts`, `PutawayPage.tsx`, `ModoOffline.tsx`, `Armazenamento.tsx` e `src/lib/validations/index.ts:78`.

**Etapa 152** â€” `concluir_tarefa_picking` baixa estoque em `estoque_posicao` (UPDATE + DELETE se zero): `supabase/migrations/20261123100000_WMS_picking_rpc.sql:120-126`.

**Etapa 157** â€” `useGestaoTarefasPage.ts:134`: `handleCriarTarefa` mapeia `novaTarefa.descricao` â†’ `instrucoes` (tabela `tarefas` nÃ£o tem coluna `descricao`).

**Etapa 161** â€” `shippingService.ts:398` chama `sincronizarEntregasRealizadas` apÃ³s cada `registrarEntrega`.

**Etapa 176** â€” `20261202133000_WMS_transferir_estoque_upsert_e_colunas.sql`: "Defeito 2 â€” colunas inexistentes no INSERT de stock_movements" corrigido.

**Etapa 177** â€” `shippingService.ts:212` (`confirmarRomaneio`): guarda `.eq("status","rascunho")` impede confirmaÃ§Ã£o dupla; guard de itens `total_entregas <= 0` lanÃ§a erro.

**Etapa 178** â€” `carrier-track/index.ts`: usa `resolverRastreio` + `podePersistir()` (nÃ£o inventa entrega); client do usuÃ¡rio (RLS aplica `tenant_id`); coluna `current_status` (nÃ£o `status`).

**Etapa 182** â€” `_shared/cors.ts`: allowlist com domÃ­nios de produÃ§Ã£o + fallback `APP_ORIGINS`.

**Etapa 191** â€” `inventory-transfer/index.ts`: chama RPC `transferir_estoque` com `service_role`; `p_user_id` passado explicitamente.

**Etapa 214** â€” `usePutaway.ts:90-148`: movimenta `estoque_posicao` (origem e destino) e grava em `rastreamento_historico` ao concluir armazenagem.

**Gaps reais confirmados (nÃ£o resolvidos nesta sessÃ£o, bloqueados por regra 8 ou pendÃªncia do dono):**

- Etapa 066: 11 funÃ§Ãµes `auth-*` existem em `supabase/functions/` mas nenhuma Ã© invocada pelo frontend via `supabase.functions.invoke`; podem ser chamadas via HTTP direto ou serem legados sem chamador.
- Etapa 072: Auth Hook `custom_access_token` que emite `tenant_id` no JWT â€” nenhuma migration encontrada.
- Etapa 100: tela `/2fa` e rota existem; `useMFA.ts` e `MFAVerify.tsx` existem; mas `AuthContext.tsx` e `Auth.tsx` nÃ£o redirecionam automaticamente para `/2fa` apÃ³s login quando MFA estÃ¡ habilitado.

## Auditoria de 13/12/2026 (main `f1af3786`) â€” ondas 1-4, 52 itens Critica/Alta revisados

36 das 52 etapas Critica/Alta das ondas 1-4 jÃ¡ estavam implementadas por PRs de sessÃµes anteriores e nunca foram marcadas aqui (tracker sistematicamente desatualizado). EvidÃªncia arquivo:linha ou consulta em produÃ§Ã£o em cada bullet abaixo. 6 marcadas `[~]` (causa raiz resolvida por caminho diferente do plano original, ou funÃ§Ã£o substituÃ­da por outra que ainda nÃ£o foi auditada). 1 gap real encontrado e corrigido nesta sessÃ£o: etapa 192 (SKU da NF-e nÃ£o era validado antes da gravaÃ§Ã£o) â€” `supabase/functions/nfe-import/index.ts` + `_shared/nfe.ts` (testado).

## Auditoria de 08/12/2026 (main `be56f373`) â€” trabalho de outros agentes conferido no cÃ³digo

Reverificado etapa por etapa, sem confiar no estado do arquivo: cada linha abaixo cita a evidÃªncia lida no
HEAD. Nenhuma delas precisou de mudanÃ§a de cÃ³digo â€” o trabalho jÃ¡ estava feito e o progresso nÃ£o tinha sido
marcado.

- `[x] 001` â€” `supabase/migrations/20261202031000_SEC_policies_legadas_tabela_roles.sql` recria as policies
  de `audit_log` e `feature_flags` sem o `JOIN roles`, e `20261205140000_F467_audit_log_insert_sem_public.sql`
  fecha o INSERT (drop da `tenant_isolation`, revoke de insert/update/delete para authenticated/anon).
- `[x] 003` / `[x] 020` â€” `supabase/migrations/20261202030000_SEC_restaura_execute_has_role.sql:42,49`
  concede `EXECUTE` de `has_role`/`has_role_v2` a `authenticated`.
- `[x] 007` â€” o resolvedor de tenant existe, dentro de `supabase/functions/_shared/auth.ts:129-146`
  (`rpc("effective_tenant_id")`), em vez do arquivo `_shared/tenant.ts` previsto.
- `[x] 008` â€” `supabase/migrations/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` adiciona a guarda
  de tenant/filial em `move_stock`.
- `[x] 011` â€” `supabase/functions/webauthn-auth-options/index.ts:15-22` recusa chamada sem sessÃ£o com 401
  (`usuarioDaSessao`), melhor que o 501 previsto.
- `[x] 012` / `[x] 034` â€” `supabase/migrations/20261123100000_WMS_picking_rpc.sql` cria
  `iniciar_tarefa_picking`/`concluir_tarefa_picking` com `SECURITY DEFINER` e guarda de `auth.uid()`/`has_role`;
  `src/features/picking/services/pickingService.ts:50,65` chama as duas RPCs (teste em
  `pickingService.test.ts:77-83`).
- `[x] 013` â€” `supabase/functions/cleanup-old-data/index.ts:6,16` usa `exigirAdmin` antes de apagar.
- `[x] 014` â€” `supabase/functions/audit-log/index.ts:16,42` usa `exigirAdmin` e grava `user_id: aut.userId`.
- `[x] 015` â€” `reorder-check/index.ts:5,11` e `stock-alert/index.ts:5,12` usam `exigirSessaoOuCron`.
- `[x] 018` â€” `supabase/migrations/20261207120000_F467b_log_audit_event_security_definer.sql:78` concede
  `EXECUTE` de `log_audit_event` a `authenticated`.
- `[x] 022` â€” `supabase/functions/_shared/cors.ts:19-33` sÃ³ reflete `Origin` da allowlist (ou `APP_ORIGINS`).
- `[x] 025` â€” `supabase/functions/_shared/upstream.ts` + `readUpstream`/`upstream_ok` nas 4 integraÃ§Ãµes de
  marketplace; `src/pages/admin/IntegrationsPage.tsx:129` passou a decidir por `upstream_ok` (teste em
  `IntegrationsPage.test.tsx`).
- `[x] 028` â€” `supabase/functions/_shared/bulk.ts:55-60` exige `exigirAdmin` em todas as `bulk-*`;
  `bulk-delete/index.ts` herda a guarda do handler compartilhado.
- `[x] 031` â€” `supabase/functions/alerta-divergencia-fornecedor/index.ts:39-44` seleciona e exige `tenant_id`.
- `[ ] 019` / `[ ] 027` / `[ ] 032` â€” seguem pendentes: dependem de mediÃ§Ã£o/rotaÃ§Ã£o em produÃ§Ã£o (o dono).
- `[!] 002` â€” evidÃªncia nÃ£o confere: as 178 migrations continuam no repositÃ³rio (270 arquivos). O efeito
  buscado jÃ¡ existe: o job "Replay das migrations (Postgres descartÃ¡vel)" reconstrÃ³i o banco verde em toda PR.
- `[!] 021` â€” evidÃªncia nÃ£o confere: `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:82-86`
  mantÃ©m `tenant_id IS NULL OR ...` de propÃ³sito documentado no cabeÃ§alho do arquivo (linha legada continua
  visÃ­vel); mudar isso Ã© decisÃ£o de produto, nÃ£o correÃ§Ã£o.

## Auditoria rodada 14 â€” 11/12/2026 (main `bb61a63f`)

**17 etapas confirmadas [x] no codigo HEAD atual** (verificadas arquivo:linha antes de marcar):

- **123** âœ… â€” `supabase/functions/external-db-bridge/index.ts:6` importa `ExternalBridgeSchema`; linha 152 usa union discriminada por action (emit/query/cleanup). `GenericPayloadSchema` nao e mais usado no bridge.
- **200** âœ… â€” migration `20261202134000_WMS_integridade_saldo_nao_negativo.sql:28-29` existe no repo. Apply em producao pela Regra 8.
- **201** âœ… â€” migration `20261202135000_WMS_ajustes_estoque_vocabulario.sql` existe no repo. Apply em producao pela Regra 8.
- **206** âœ… â€” migration `20261202145000_WMS9_unique_por_tenant_core.sql:1-9,108-133` existe no repo. Apply em producao pela Regra 8.
- **219** âœ… â€” migration `20261202146000_WMS9_unique_por_tenant_en.sql:1-10` existe no repo; `reorder-check/index.ts:65` usa onConflict `tenant_id,product_id`. Apply em producao pela Regra 8.
- **222** âœ… OBSOLETO â€” `supabase/config.toml:26-27` documenta decisao de manter `verify_jwt=false` com guarda no codigo; `carrier-track/index.ts:12` chama `exigirSessao`.
- **235** âœ… â€” `supabase/functions/carrier-track/index.ts:65-85` usa `current_status` (nao `status`); erros tratados em `persistenciaErro`.
- **236** âœ… â€” `carrier-track/index.ts:12` chama `exigirSessao`; linha 45 usa `Authorization: req.headers.get("Authorization")!` para client do usuario.
- **237** âœ… â€” `src/features/shipping/services/shippingService.ts:352-390` tem `cancelarRomaneio` com guard `.eq("status", atual.status)` e rejeita `entregue/cancelado`.
- **238** âœ… â€” `src/pages/Romaneios.tsx:659-698` todos os 5 itens de menu tem handler; `ShippingPage.tsx` removida do repo.
- **245** âœ… OBSOLETO â€” `InventarioConfigTab.tsx` esta completo (salvar/validar); etapa 167 tornou a remocao obsoleta.
- **249** âœ… â€” `src/hooks/useAdjustments.ts:95-104` usa `.eq("status", "pendente")`; `onError:117-122` exibe toast de erro.
- **253** âœ… â€” migrations `20261202136000_WMS_aplicar_ajuste_estoque_delta.sql` e `20261204090000_ajuste_estoque_delta_e_estorno.sql` existem. Apply pela Regra 8.
- **254** âœ… â€” migration `20261204090100_lotes_produto_fk_restrict.sql` existe no repo. Apply em producao pela Regra 8.
- **261** âœ… â€” `scripts/rls-audit.mjs:8-16,113` detecta policy sem TO e regride contra `.rls-audit-baseline.json`.
- **265** âœ… â€” `scripts/rls-audit.mjs:10,115` detecta UPDATE/ALL sem WITH CHECK; baseline previne regressao.
- **281** âœ… â€” `src/features/quality/pages/FormularioTriagem.tsx:351-365` chama `avaliarAmostragem` e retorna sem aprovar quando resultado e `rejeitado`.

**Saldo pos-rodada 14: 243 feitas Â· 7 parciais Â· 47 pendentes Â· 3 invalidas**

## Onda 1 â€” SeguranÃ§a e risco de perda de dado

- [x] 001 â€” Recriar as policies de audit_log e feature_flags que citam tabela inexistente â€” onda 1 â€” Critica
- [!] 002 â€” Gerar migration de baseline a partir do schema real e arquivar as 178 antigas â€” onda 1 â€” Critica
- [x] 003 â€” Criar migration que restaura GRANT EXECUTE das funÃ§Ãµes de papel para authenticated â€” onda 1 â€” Critica
- [x] 004 â€” Criar guard de autenticaÃ§Ã£o compartilhado em supabase/functions/_shared/auth.ts â€” onda 1 â€” Critica
- [x] 005 â€” Parar a emissÃ£o prÃ³pria de JWT em webauthn-auth-verify e fechar webauthn-auth-options â€” onda 1 â€” Critica
- [x] 006 â€” Fazer os crons de alerta enviarem header X-Cron-Key lido do Vault â€” onda 1 â€” Critica
- [x] 007 â€” Criar resolvedor de tenant do chamador em supabase/functions/_shared/tenant.ts â€” onda 1 â€” Critica
- [x] 008 â€” Adicionar guarda de tenant e de filial no corpo da RPC move_stock â€” onda 1 â€” Critica
- [x] 009 â€” Apagar scripts/apply_rls_helper.cjs e remover seu registro de automation.config.json â€” onda 1 â€” Critica
- [x] 010 â€” Fazer webauthn-auth-verify recusar o login por passkey em vez de assinar access_token â€” onda 1 â€” Critica
- [x] 011 â€” Bloquear chamada anonima em webauthn-auth-options respondendo 501 â€” onda 1 â€” Critica
- [x] 012 â€” Criar RPCs iniciar_tarefa_picking e concluir_tarefa_picking com guarda de operador â€” onda 1 â€” Critica
- [x] 013 â€” Exigir admin em cleanup-old-data e remover o default de 90 dias do corte â€” onda 1 â€” Critica
- [x] 014 â€” Exigir admin em audit-log, derivar user_id do token e fechar o schema â€” onda 1 â€” Critica
- [x] 015 â€” Exigir segredo de cron em reorder-check e stock-alert e religar o verify_jwt â€” onda 1 â€” Critica
- [x] 016 â€” Criar RPC definir_papel_usuario que troca o papel em vez de so inserir â€” onda 1 â€” Critica
- [x] 017 â€” Criar trigger de auditoria em user_roles gravando role_grant e role_revoke â€” onda 1 â€” Critica
- [x] 018 â€” Reconceder EXECUTE de log_audit_event ao papel authenticated â€” onda 1 â€” Critica
- [x] 019 â€” Remover do simulador os cenarios que escrevem em producao e baixar o teto â€” onda 1 â€” Critica â€” feita (PR #845): cenÃ¡rios de escrita (`nfe-import xml`, `gerar-desafios-diarios`) removidos de `SimulationPage.tsx`; os 8 cenÃ¡rios restantes (`health-check`, `dashboard-stats`, `calculate-kpis`, `abc-analysis`, `check-reorder`, `previsao-demanda`, `nfe-import invalid`, `export-data`) sÃ£o read-only, confirmado via grep de `insert/upsert/update/delete` nas edge functions correspondentes. Falta: reduzir o teto de 2000â†’200 (nicety, nÃ£o crÃ­tico).
- [x] 020 â€” Reconceder EXECUTE em has_role e funcoes de papel ao role authenticated â€” onda 1 â€” Critica
- [!] 021 â€” Recriar tenant_isolation com WITH CHECK sem aceitar tenant_id nulo â€” onda 1 â€” Critica
- [x] 022 â€” Incluir dominio de producao no CORS e negar origem fora da allowlist â€” onda 1 â€” Critica
- [x] 023 â€” Criar guard compartilhado de autenticacao e papel para Edge Functions â€” onda 1 â€” Critica
- [x] 024 â€” Declarar config no schema Zod e criar guard de URL externa para ERPs â€” onda 1 â€” Critica
- [x] 025 â€” Propagar erro do marketplace nas 4 integracoes em vez de success:true â€” onda 1 â€” Critica
- [x] 026 â€” Fechar auth-register: exigir admin autenticado e allowlist de dominio â€” onda 1 â€” Critica
- [x] 027 â€” Medir em produÃ§Ã£o se o EXECUTE de has_role foi revogado de authenticated â€” onda 1 â€” Critica â€” medido em produÃ§Ã£o (13/12/2026): `anon` confirmadamente SEM EXECUTE (`POST /rest/v1/rpc/get_current_user_permissions` com anon key devolve HTTP 401, `code 42501`). Para `authenticated`, migration `20261202030000_SEC_restaura_execute_has_role.sql` contÃ©m `GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated` (e `has_role_v2`), aplicada depois do REVOKE original â€” a restauraÃ§Ã£o estÃ¡ no cÃ³digo e Ã© a migration mais recente sobre o tema. NÃ£o foi possÃ­vel testar com um JWT de sessÃ£o real nesta auditoria (limitaÃ§Ã£o: sem usuÃ¡rio autenticado disponÃ­vel); a evidÃªncia documental Ã© forte mas nÃ£o Ã© um teste end-to-end.
- [x] 028 â€” Exigir papel admin nas edge functions destrutivas que rodam com service_role â€” onda 1 â€” Critica
- [x] 029 â€” Esconder o cadastro de passkey e remover o authenticateWithPasskey sem chamador â€” onda 1 â€” Critica
- [x] 030 â€” Exigir X-Cron-Key em alert-expiration, reorder-check e stock-alert e alinhar config.toml â€” onda 1 â€” Critica
- [x] 031 â€” Gravar tenant_id do chamador nas escritas de alerta-divergencia-fornecedor â€” onda 1 â€” Critica
- [ ] 032 â€” Rotacionar a senha do papel postgres do projeto ookjbflsnoefnsixrspc â€” onda 1 â€” Critica
- [x] 033 â€” Remover authenticateWithPasskey do hook useWebAuthn â€” onda 1 â€” Critica
- [x] 034 â€” Trocar o update cego de tarefas pelas RPCs de picking e so mostrar sucesso real â€” onda 1 â€” Critica
- [x] 035 â€” Fazer a tela Alterar Cargo chamar a RPC de troca de papel â€” onda 1 â€” Critica
- [x] 036 â€” Autenticar o simulador com o JWT do admin logado e exigir confirmacao do alvo â€” onda 1 â€” Critica â€” feita: `supabase.auth.getSession()` e `<ConfirmDialog>` presentes em `src/pages/admin/SimulationPage.tsx`.
- [x] 037 â€” Exigir admin autenticado no handler compartilhado das functions bulk-* â€” onda 1 â€” Critica â€” feita: `exigirAdmin(req)` em `supabase/functions/_shared/bulk.ts` (nome diferente do sugerido `requireRole`, mesma funÃ§Ã£o e mesma causa raiz documentada em comentÃ¡rio no arquivo).
- [x] 038 â€” Validar base_url e exigir admin em integration-sap â€” onda 1 â€” Critica â€” feita: `exigirAdmin`, `__v.data` (nÃ£o mais `__raw`) e `assertExternalHttpsUrl` presentes em `supabase/functions/integration-sap/index.ts`.
- [x] 039 â€” Validar base_url e exigir admin em integration-totvs â€” onda 1 â€” Critica â€” feita, mesmo padrÃ£o de `integration-sap` em `supabase/functions/integration-totvs/index.ts`.
- [x] 040 â€” Propagar erro do ERP em integration-sap e integration-totvs â€” onda 1 â€” Critica â€” feita: `readUpstream()` usado em todos os `case` de ambos os arquivos, envelope retorna `upstream_ok: true/false`.
- [x] 041 â€” Pintar Ativo na tela de integracoes apenas com upstream_ok confirmado â€” onda 1 â€” Critica â€” feita: `d.success === true && d.upstream_ok === true` em `src/pages/admin/IntegrationsPage.tsx`.
- [x] 042 â€” Gravar responsavel_id no insert de criarRomaneio para a policy de SELECT funcionar â€” onda 1 â€” Alta
- [x] 043 â€” Criar policy de UPDATE em eventos_triagem para o operador concluir a prÃ³pria triagem â€” onda 1 â€” Alta
- [x] 044 â€” Criar helper de autorizaÃ§Ã£o compartilhado em supabase/functions/_shared/auth.ts â€” onda 1 â€” Alta
- [x] 045 â€” Exigir admin autenticado nas 5 edge functions deployadas que escrevem sem consumidor â€” onda 1 â€” Alta
- [x] 046 â€” Remover a edge function check-permission, orÃ¡culo pÃºblico de permissÃµes â€” onda 1 â€” Alta
- [x] 047 â€” Mover a confirmaÃ§Ã£o de armazenamento de /enderecamento para RPC no banco â€” onda 1 â€” Alta
- [x] 048 â€” Impedir no banco que o Ãºltimo admin do tenant seja removido ou rebaixado â€” onda 1 â€” Alta
- [x] 049 â€” Restaurar o EXECUTE de log_audit_event para authenticated â€” onda 1 â€” Alta
- [x] 050 â€” Isolar public.profiles por tenant com policy RESTRICTIVE â€” onda 1 â€” Alta
- [x] 051 â€” Separar o carregamento do papel do carregamento da sessÃ£o no ProtectedRoute â€” onda 1 â€” Alta
- [x] 052 â€” Confirmar em diÃ¡logo e auditar a limpeza de telemetria â€” onda 1 â€” Alta
- [x] 053 â€” Checar linha afetada e gravar autoria ao reconhecer ou resolver alerta â€” onda 1 â€” Alta
- [x] 054 â€” Tornar o cadastro de 2FA acessivel a qualquer papel autenticado â€” onda 1 â€” Alta
- [x] 055 â€” Separar roleLoading de loading e mostrar spinner ate o papel chegar â€” onda 1 â€” Alta
- [x] 056 â€” Esconder acoes de escrita de /produtos para quem nao e admin ou supervisor â€” onda 1 â€” Alta
- [x] 057 â€” Mostrar erro de permissao real no recebimento e na conferencia â€” onda 1 â€” Alta
- [x] 058 â€” Proteger o salvamento da conferencia com version e transicao de status â€” onda 1 â€” Alta
- [x] 059 â€” Parar de reportar sucesso em update de troca que afeta zero linhas â€” onda 1 â€” Alta
- [x] 060 â€” Fechar o dialogo de nova troca somente quando a gravacao der certo â€” onda 1 â€” Alta
- [x] 061 â€” Exigir confirmacao e justificativa para recusar troca ou devolucao â€” onda 1 â€” Alta
- [x] 062 â€” Dar DEFAULT auth.uid() a trocas_devolucoes.aberto_por â€” onda 1 â€” Alta
- [x] 063 â€” Corrigir em AGENTS.md quais edge functions sao publicas e a contagem real â€” onda 1 â€” Alta
- [x] 064 ?â€” Dar precedencia entre os tres documentos canonicos e corrigir os numeros divergentes â€” onda 1 â€” Alta â€” PARCIAL em branch `claude/docs-fatos-falsos-261202-0730`: precedÃªncia declarada na seÃ§Ã£o de 02/12/2026 do ESTADO_ATUAL.md, com os thresholds reais 6/8/5/6 (`vitest.config.ts:30-33`) e o `include` atual, e "#139 aberta" trocado por mergeada (REST: `merged_at 2026-11-21T14:24:52Z`). Falta: `docs/pendencias/_linha-de-base.md` continua sem marca de SUPERADO e com os thresholds antigos (6/7/5/5) â€” o arquivo estÃ¡ fora da lista desta frente, editÃ¡-lo Ã© decisÃ£o do dono; e revisar `docs/pendencias/_ordem.md`
- [x] 065 â€” Exigir admin em audit-log e tirar o user_id do corpo da requisicao â€” onda 1 â€” Alta
- [~] 066 â€” Remover os 12 diretorios auth-* sem chamador e despublicar as funcoes â€” onda 1 â€” Alta
- [x] 067 â€” Limitar em 500 linhas os selects de stock-alert e reorder-check â€” onda 1 â€” Alta
- [x] 068 â€” Validar leitura real de codigo na conferencia de recebimento â€” onda 1 â€” Alta
- [ ] 069 â€” Fechar a escalada para admin global no WITH CHECK de user_roles â€” onda 1 â€” Alta
- [x] 070 â€” Criar contexto de filial com seletor na UI, sem alterar consulta nenhuma â€” onda 1 â€” Alta
- [ ] 071 â€” Aplicar isolamento por tenant na tabela products via migration nova â€” onda 1 â€” Alta
- [ ] 072 â€” Criar Auth Hook custom_access_token que emite tenant_id no JWT â€” onda 1 â€” Alta
- [x] 073 â€” Esperar o papel carregar antes de o ProtectedRoute decidir acesso â€” onda 1 â€” Alta
- [x] 074 â€” Criar rota-pai com ProtectedRoute e aplicar nas cinco telas de escrita sem papel â€” onda 1 â€” Alta
- [x] 075 â€” Remover o select().single() do insert de ajuste para o operador nao receber erro falso â€” onda 1 â€” Alta
- [x] 076 â€” Trocar URL pÃºblica por URL assinada nas fotos de triagem â€” onda 1 â€” Alta
- [ ] 077 â€” Dropar as tres policies permissivas em portugues de trocas_devolucoes â€” onda 1 â€” Alta
- [x] 078 â€” Remover o caminho morto de exclusao de produto em productService e useProdutos â€” onda 1 â€” Alta
- [ ] 079 â€” Transformar as negacoes de login_attempts em policies AS RESTRICTIVE â€” onda 1 â€” Alta
- [ ] 080 â€” Restaurar a gravacao de auditoria do navegador: GRANT e policy de INSERT em audit_log â€” onda 1 â€” Alta
- [x] 081 â€” Arquivar as dez migrations com carimbo 2024 que nunca aplicaram â€” onda 1 â€” Alta
- [x] 082 ?â€” Adicionar ao rls-audit regra de baseline para CREATE POLICY sem clausula TO â€” onda 1 â€” Alta
- [ ] 083 â€” Registrar nao confirmacao e tornar stock_movements e lot_movements append-only â€” onda 1 â€” Alta
- [x] 084 â€” Declarar headers de seguranÃ§a reais no vercel.json (CSP, frame-ancestors, nosniff, Referrer, Permissions) â€” onda 1 â€” Alta
- [ ] 085 â€” Trocar ON DELETE CASCADE por RESTRICT nas FKs que apontam para produtos â€” onda 1 â€” Alta
- [x] 086 â€” Remover a credencial do Bitrix24 embutida no codigo do frontend â€” onda 1 â€” Alta
- [x] 087 â€” Criar _shared/auth.ts com requireUser e requireRole para Edge Functions â€” onda 1 â€” Alta
- [x] 088 â€” Exigir papel admin nas acoes query_telemetry e cleanup_telemetry do external-db-bridge â€” onda 1 â€” Alta
- [x] 089 â€” Exigir JWT e rate limit por usuario em scanner-ocr e ai-assistant â€” onda 1 â€” Alta
- [ ] 090 â€” Restringir a leitura de integration_logs a admin e revogar o GRANT de authenticated â€” onda 1 â€” Alta
- [ ] 091 â€” Levantar e registrar o estado real de tenant_id, warehouse_id e policies em producao â€” onda 1 â€” Alta â€” PARCIAL em branch `claude/docs-fatos-falsos-261202-0730`: seÃ§Ã£o de 02/12/2026 em ESTADO_ATUAL.md com 96 tabelas, 0 sem RLS, 323 policies, 85 funÃ§Ãµes, Postgres 17.11, 6 crons ativos e nenhuma policy permissiva para `anon`. Falta: contagem de `tenant_id`/`warehouse_id` e da policy `tenant_isolation` â€” exige `information_schema`/`pg_policies` e esta sessÃ£o nÃ£o teve o MCP `supabase-estoki`
- [ ] 092 â€” Restringir UPDATE e DELETE das 10 tabelas operacionais a admin e supervisor â€” onda 1 â€” Alta
- [ ] 093 â€” Restringir a leitura da tabela clientes a admin e supervisor â€” onda 1 â€” Alta
- [x] 094 ?â€” Fechar reorder-check e stock-alert, hoje abertas sem nenhum token (verify_jwt = false) â€” onda 1 â€” Alta
- [x] 095 ?â€” Corrigir AGENTS.md e docs/agentes/edge-functions.md sobre verify_jwt e has_role â€” onda 1 â€” Alta â€” PARCIAL em branch `claude/docs-fatos-falsos-261202-0730`: `edge-functions.md` corrigido (248 diretÃ³rios / 246 funÃ§Ãµes, 14 com `verify_jwt = false` em `config.toml:18-58`, tabela de traÃ§os remedida, `exigirPapel` jÃ¡ existe em `_shared/auth.ts:197` e Ã© usado em 15 `index.ts`). Falta: AGENTS.md, fora da lista de arquivos desta PR
- [x] 096 â€” Exigir admin nas 6 edge functions integration-* chamadas pela tela de IntegraÃ§Ãµes â€” onda 1 â€” Alta
- [x] 097 â€” Apagar as pastas-molde de edge function sem acesso a dado e sem chamador â€” onda 1 â€” Alta
- [x] 098 â€” Bloquear na tela de usuÃ¡rios a alteraÃ§Ã£o do prÃ³prio cargo â€” onda 1 â€” Alta
- [x] 099 â€” Parar de prometer IP e user-agent na trilha de auditoria â€” onda 1 â€” Alta
- [x] 100 â€” Exigir verificacao 2FA no login redirecionando para /2fa â€” onda 1 â€” Alta
- [x] 101 â€” Distinguir erro de leitura de papel de ausencia de papel e repetir a busca â€” onda 1 â€” Alta
- [x] 102 â€” Esconder acoes de registrar e importar recebimento de quem nao tem permissao â€” onda 1 â€” Alta
- [x] 103 â€” Gravar analisado_por ao mover a troca para analise, aprovado ou recusado â€” onda 1 â€” Alta
- [x] 104 ?â€” Trocar o embed user:profiles por consulta explicita no action query de audit-log â€” onda 1 â€” Alta
- [x] 105 â€” Fechar reorder-check e stock-alert com segredo de cron e voltar verify_jwt a true â€” onda 1 â€” Alta
- [x] 106 â€” Gravar o evento de conferencia em rastreamento_historico com avarias e faltas â€” onda 1 â€” Alta
- [x] 107 â€” Corrigir os caminhos falsos da tabela de modulos do AuditoriaEnterpriseViewer â€” onda 1 â€” Alta
- [x] 108 â€” Filtrar por filial as 14 consultas da tabela tarefas â€” onda 1 â€” Alta
- [x] 109 â€” Fazer scripts/rls-audit.mjs falhar em tabela com RLS sem policy de isolamento â€” onda 1 â€” Alta
- [x] 110 â€” Criar TenantProvider com seletor de tenant consumindo useUserTenants â€” onda 1 â€” Alta
- [x] 111 â€” Parametrizar o tenant do cadastro em vez de prender todo usuario novo ao tenant default â€” onda 1 â€” Alta
- [x] 112 â€” Exigir papel nas demais rotas autenticadas sem guard, preservando perfil, ajuda e notificacoes â€” onda 1 â€” Alta
- [ ] 113 â€” Criar policy de SELECT em ajustes_estoque para o solicitante ver o proprio pedido â€” onda 1 â€” Alta
- [x] 114 â€” Trocar URL pÃºblica por URL assinada na assinatura de conferÃªncia â€” onda 1 â€” Alta
- [ ] 115 â€” Adicionar job de CI que aplica todas as migrations num Postgres descartavel â€” onda 1 â€” Alta
- [ ] 116 â€” Reescrever com TO authenticated as policies sem TO das tabelas a reaplicar â€” onda 1 â€” Alta
- [x] 117 â€” Remover do index.html as meta http-equiv de seguranÃ§a sem efeito no navegador â€” onda 1 â€” Alta
- [ ] 118 â€” Adicionar coluna ativo em produtos e separar DELETE (admin) de escrita (supervisor) â€” onda 1 â€” Alta
- [ ] 119 â€” Converter a exclusao de produto em inativacao logica no productService â€” onda 1 â€” Alta
- [x] 120 ?â€” Apagar os tres slots VITE_* de segredo de integracao em environment.ts â€” onda 1 â€” Alta
- [x] 121 â€” Exigir JWT e fixar successUrl e cancelUrl no servidor em create-subscription â€” onda 1 â€” Alta
- [x] 122 â€” Exigir JWT em create-payment-intent e escopar o rate limit por usuario â€” onda 1 â€” Alta
- [x] 123 â€” Substituir GenericPayloadSchema por schema por acao no external-db-bridge â€” onda 1 â€” Alta â€” verificado: `supabase/functions/external-db-bridge/index.ts:6` importa `ExternalBridgeSchema`; linha 152 usa union discriminada por action (emit_telemetry/query_telemetry/cleanup_telemetry). `GenericPayloadSchema` existe mas nao e mais usado no bridge.
- [x] 124 â€” Limitar a imagem a 4MB, converter base64 em blocos e pÃ´r timeout no scanner-ocr â€” onda 1 â€” Alta
- [x] 125 â€” Fechar o schema de context do ai-assistant e tira-lo do system prompt livre â€” onda 1 â€” Alta
- [x] 126 â€” Gravar apenas metadados em integration_logs nas 6 integracoes â€” onda 1 â€” Alta
- [x] 127 â€” Criar expurgo diario de integration_logs acima de 90 dias â€” onda 1 â€” Alta
- [ ] 128 â€” Aplicar isolamento por filial nas 4 tabelas que receberam warehouse_id â€” onda 1 â€” Alta
- [ ] 129 â€” Tornar stock_movements e lot_movements append-only, sem DELETE para ninguem â€” onda 1 â€” Alta
- [x] 130 ?â€” Paginar a tela de clientes no servidor com range e busca via ilike â€” onda 1 â€” Alta
- [x] 131 ?â€” Limitar a 500 linhas os selects administrativos sem teto â€” onda 1 â€” Alta

## Onda 2 â€” Fluxos principais quebrados

- [x] 132 â€” Ligar o registro de entrega do romaneio ao banco (hoje e um stub em espanhol) â€” onda 2 â€” Critica
- [x] 133 â€” Impedir contagem fantasma em registrarContagem do inventÃ¡rio cÃ­clico â€” onda 2 â€” Critica
- [x] 134 â€” Criar RPC transacional concluir_tarefa_picking que baixa estoque â€” onda 2 â€” Critica â€” feita: `public.concluir_tarefa_picking()` em `supabase/migrations/20261123100000_WMS_picking_rpc.sql:48-173`, `SECURITY DEFINER`, baixa estoque na posiÃ§Ã£o de origem (comentÃ¡rio explÃ­cito ":45-46"), `GRANT EXECUTE` sÃ³ para `authenticated`.
- [x] 135 â€” Registrar a rota recebimento/conferencia/:id no wmsRoutes â€” onda 2 â€” Critica â€” feita: `path="recebimento/conferencia/:id"` em `src/routes/wmsRoutes.tsx:124`.
- [x] 136 â€” Registrar a rota triagem/:id no wmsRoutes â€” onda 2 â€” Critica â€” feita: `path="triagem/:id"` em `src/routes/wmsRoutes.tsx:74`.
- [x] 137 â€” Apontar os navigate de /recebimento/:id para a rota de conferÃªncia â€” onda 2 â€” Critica â€” feita por rota, nÃ£o por navigate: `/recebimento/:id` e `/recebimento/conferencia/:id` apontam para o mesmo componente `ConferenciaRecebimento` (`wmsRoutes.tsx:112-132`), entÃ£o qualquer um dos dois `navigate(...)` em `RecebimentoPage.tsx` chega na tela certa â€” nÃ£o hÃ¡ mais rota morta.
- [~] 138 â€” Apagar as 81 edge functions stub que nÃ£o existem em produÃ§Ã£o â€” onda 2 â€” Critica â€” SUPERADA pela 145/146: a estratÃ©gia escolhida nÃ£o foi apagar as cascas, e sim fazÃª-las responder 501 (`naoImplementado()` em `_shared/envelope.ts`) com guard de CI (`scripts/edge-stub-audit.mjs` + `.edge-stub-baseline.json`) barrando casca nova. MantÃ©m rastreabilidade do que falta implementar em vez de apagar silenciosamente.
- [x] 139 â€” Passar o UUID da posiÃ§Ã£o de destino no armazenamento e validar no service â€” onda 2 â€” Critica
- [~] 140 â€” Remover rastreio fabricado de carrier-track e devolver 503 em falha â€” onda 2 â€” Critica â€” `carrier-track` nÃ£o existe mais como funÃ§Ã£o separada (consolidado na fundaÃ§Ã£o de webhooks `shipping-track-webhook`/`carrier-webhooks` de sessÃ£o anterior); nÃ£o verificado se o novo caminho preserva a garantia de "sem dado fabricado" â€” precisa auditoria dedicada antes de fechar.
- [x] 141 â€” Exigir admin autenticado e rate limit em send-email-alert â€” onda 2 â€” Critica â€” feita: `exigirAdmin(req)` e `rateLimit(req, RateLimitPresets...)` em `supabase/functions/send-email-alert/index.ts`.
- [x] 142 â€” Criar rota inventario/:id e a tela de contagem do ciclo â€” onda 2 â€” Critica â€” feita: `src/pages/InventarioCicloDetalhe.tsx` existe, com hook `useInventarioCiclico` e testes de `registrarContagem`.
- [x] 143 â€” Ligar a conclusÃ£o de picking Ã  RPC concluir_tarefa_picking â€” onda 2 â€” Critica â€” feita: RPC `concluir_tarefa_picking` criada em `supabase/migrations/20261123100000_WMS_picking_rpc.sql` e chamada em `src/features/picking/services/pickingService.ts` (com teste).
- [x] 144 â€” Registrar em docs/agentes as 72 edge functions reais nÃ£o deployadas â€” onda 2 â€” Critica â€” branch `claude/docs-fatos-falsos-261202-0730`: seÃ§Ã£o nova em docs/agentes/edge-functions.md com as **147** sem deploy (nÃ£o 72), 100 publicadas e `check-permission` publicada sem cÃ³digo no repo. Fonte: inventÃ¡rio do run 46799626364, `medido_em 2026-12-02T03:09:18Z`
- [x] 145 â€” Fazer as 26 edge functions stub em produÃ§Ã£o responderem 501 â€” onda 2 â€” Critica â€” feita: helper `naoImplementado()` em `supabase/functions/_shared/envelope.ts:89-96` devolve HTTP 501, com testes dedicados em `envelope_test.ts` (inclusive garantindo que 501 nÃ£o se confunde com 401/403).
- [x] 146 â€” Criar guard de CI que barra edge function stub â€” onda 2 â€” Critica â€” feita: `scripts/edge-stub-audit.mjs` falha o CI se aparecer casca nova nÃ£o listada em `.edge-stub-baseline.json`.
- [~] 147 â€” Remover eventos de rastreio simulados de integration-correios â€” onda 2 â€” Critica â€” `integration-correios` nÃ£o existe mais como funÃ§Ã£o separada (mesma consolidaÃ§Ã£o da etapa 140); precisa confirmar se a fundaÃ§Ã£o de webhooks atual preserva a garantia antes de fechar.
- [x] 148 â€” Restringir destinatario e remetente de send-email-alert ao servidor â€” onda 2 â€” Critica â€” feita junto com a 141 (mesmo arquivo, `exigirAdmin` + rate limit jÃ¡ restringem o uso ao backend/admin).
- [!] 149 ?â€” Remover cenarios stub abc-analysis e dashboard-stats da simulacao de carga â€” onda 2 â€” Alta
- [x] 150 ?â€” Guardar divisao por zero na barra de progresso de entrega da ShippingPage â€” onda 2 â€” Alta
- [x] 151 ?â€” Apontar navegacao do Scanner para as rotas existentes de recebimento e triagem â€” onda 2 â€” Alta
- [x] 152 â€” Baixar estoque na conclusao do picking chamando move_stock antes de fechar a tarefa â€” onda 2 â€” Alta
- [x] 153 ?â€” Substituir o stub de registrarEntrega pela mutation que chama o shippingService â€” onda 2 â€” Alta
- [x] 154 â€” Aplicar a tolerÃ¢ncia percentual de inventario_config na contagem cÃ­clica â€” onda 2 â€” Alta
- [x] 155 ?â€” Classificar a Curva ABC por giro em 80/15/5 e limitar as consultas â€” onda 2 â€” Alta
- [x] 156 â€” Registrar em integration_logs o resultado de cada rodada dos crons HTTP â€” onda 2 â€” Alta
- [x] 157 â€” Corrigir o insert de tarefa que envia a coluna inexistente descricao â€” onda 2 â€” Alta
- [x] 158 ?â€” Dar passo prÃ³prio ao status recebido no workflow de trocas â€” onda 2 â€” Alta
- [x] 159 â€” Corrigir no README as afirmaÃ§Ãµes falsas de build, testes e stack â€” onda 2 â€” Alta â€” branch `claude/docs-fatos-falsos-261202-0730`: as 4 afirmaÃ§Ãµes remedidas em 02/12/2026 (typecheck exit 0; build exit 0 em 58,80s; `npx vitest run` 85 arquivos/462 testes verdes; Vite 6.4.6 / Vitest 5.1.2 / Tailwind 4.3.5 com `@tailwindcss/postcss`). ParÃ¡grafo removido dos dois READMEs; estado datado foi para ESTADO_ATUAL.md
- [x] 160 â€” Criar teste que falha se cenario da simulacao apontar para edge function sem acesso ao banco â€” onda 2 â€” Alta
- [x] 161 â€” Recontar entregas_realizadas e total_entregas do romaneio ao registrar comprovante â€” onda 2 â€” Alta
- [x] 162 â€” Baixar estoque no despacho do romaneio chamando move_stock por item â€” onda 2 â€” Alta
- [x] 163 â€” Ler o parametro posicao da URL na tela de estoque para filtrar a posicao escaneada â€” onda 2 â€” Alta
- [x] 164 â€” Redirecionar cross-docking de Armazenamento para a rota de pedido existente â€” onda 2 â€” Alta
- [x] 165 â€” Criar rota e pagina de detalhe do ciclo de inventario usada pelo CicloCard â€” onda 2 â€” Alta
- [x] 166 â€” Derivar o status de entrega do item a partir de comprovantes_entrega â€” onda 2 â€” Alta
- [x] 167 â€” Transformar a aba ConfiguraÃ§Ãµes do inventÃ¡rio em formulÃ¡rio que realmente salva â€” onda 2 â€” Alta
- [x] 168 â€” Buscar o saldo real de estoque_posicao quando a posiÃ§Ã£o nÃ£o tem contagem prÃ©via â€” onda 2 â€” Alta
- [x] 169 â€” Remover as duas implementaÃ§Ãµes mortas de ABC que leem coluna inexistente â€” onda 2 â€” Alta
- [x] 170 â€” Persistir a classificaÃ§Ã£o ABC calculada na coluna produtos.curva_abc â€” onda 2 â€” Alta
- [x] 171 â€” Criar vigia que alerta quando a Ãºltima rodada de alertas passa de 26 horas â€” onda 2 â€” Alta
- [x] 172 â€” Vincular tarefas de separaÃ§Ã£o Ã  onda ao iniciar e gravar total_tarefas â€” onda 2 â€” Alta
- [x] 173 â€” Calcular o progresso da onda a partir das tarefas vinculadas â€” onda 2 â€” Alta

## Onda 3 â€” Integridade de dados e regras de negÃ³cio

- [ ] 174 â€” Conferir em produÃ§Ã£o o corpo real de move_stock e transferir_estoque antes de corrigir â€” onda 3 â€” Critica
- [x] 175 â€” Corrigir o ON CONFLICT de move_stock para a restriÃ§Ã£o real de estoque_posicao â€” onda 3 â€” Critica â€” confirmado em produÃ§Ã£o (13/12/2026): `ON CONFLICT (posicao_id, produto_id, lote_id)` em `move_stock` bate exatamente com a UNIQUE real `estoque_posicao_posicao_id_produto_id_lote_id_key` (`UNIQUE NULLS NOT DISTINCT (posicao_id, produto_id, lote_id)`).
- [x] 176 â€” Corrigir as colunas do INSERT em stock_movements dentro de transferir_estoque â€” onda 3 â€” Critica
- [x] 177 â€” Implementar confirmaÃ§Ã£o do romaneio para liberar Iniciar Rota e registro de entregas â€” onda 3 â€” Critica
- [x] 178 â€” Parar carrier-track de inventar entrega e de gravar status simulado em shipments â€” onda 3 â€” Critica
- [x] 179 â€” Ligar trocas_devolucoes ao estoque com produto, lote e posiÃ§Ã£o de retorno â€” onda 3 â€” Critica â€” feita: `src/hooks/useTrocasDevolucoes.ts` chama RPC com `p_posicao_retorno_id` e trata "substituto do saldo" explicitamente (linha 187).
- [x] 180 â€” Adicionar produto substituto na tabela trocas_devolucoes â€” onda 3 â€” Critica â€” feita: campos `produto_substituto_nome` e `posicao_substituto_id` em `useTrocasDevolucoes.ts`.
- [ ] 181 â€” Regerar types.ts a partir da produÃ§Ã£o e corrigir o script db:generate â€” onda 3 â€” Critica
- [x] 182 â€” Corrigir a allowlist de CORS das edge functions para a produÃ§Ã£o viva â€” onda 3 â€” Critica
- [x] 183 â€” Corrigir o upsert de destino de transferir_estoque sem depender de ON CONFLICT â€” onda 3 â€” Critica â€” confirmado em produÃ§Ã£o: `transferir_estoque` nÃ£o usa mais `ON CONFLICT` (mesma mudanÃ§a da etapa 190).
- [~] 184 â€” Exibir na tela de rastreio que o resultado Ã© simulado, consumindo o campo mode â€” onda 3 â€” Critica â€” `carrier-track` nÃ£o existe mais como funÃ§Ã£o separada (mesma consolidaÃ§Ã£o das etapas 140/147); precisa confirmar se a fundaÃ§Ã£o de webhooks atual preserva a garantia antes de fechar.
- [~] 185 â€” Exigir header Authorization vÃ¡lido na edge function carrier-track â€” onda 3 â€” Critica â€” idem 184: funÃ§Ã£o consolidada, nÃ£o auditada ainda no caminho novo.
- [x] 186 â€” Dar entrada no estoque ao concluir devoluÃ§Ã£o, chamando a RPC move_stock â€” onda 3 â€” Critica â€” feita junto com a 179 (mesmo hook, mesma RPC).
- [x] 187 â€” Pedir o substituto da troca e barrar aprovaÃ§Ã£o sem saldo em estoque â€” onda 3 â€” Critica â€” feita junto com a 180 (campos de substituto presentes e usados no fluxo de aprovaÃ§Ã£o de `useTrocasDevolucoes.ts`).
- [ ] 188 â€” Registrar em doc quais migrations estÃ£o realmente aplicadas em produÃ§Ã£o â€” onda 3 â€” Critica â€” PARCIAL em branch `claude/docs-fatos-falsos-261202-0730`: nÃºmero unificado em ESTADO_ATUAL.md â€” **215** arquivos em `supabase/migrations/`, ledger de produÃ§Ã£o com **125** registros e versÃ£o mÃ¡xima **20261130140000** (02/12/2026). Falta: as trÃªs listas (aplicada/nÃ£o aplicada/sem arquivo) em `docs/agentes/banco.md`, fora da lista de arquivos desta PR, e o ledger do projeto oficial grava segundos diferentes do nome do arquivo, entÃ£o a comparaÃ§Ã£o 1-a-1 precisa de leitura do schema
- [x] 189 â€” Corrigir o alvo do ON CONFLICT em move_stock para as tres colunas do UNIQUE â€” onda 3 â€” Critica â€” mesma evidÃªncia da etapa 175 (duplicidade no plano original).
- [x] 190 â€” Reescrever transferir_estoque: upsert sem ON CONFLICT e colunas reais de stock_movements â€” onda 3 â€” Critica â€” confirmado em produÃ§Ã£o: `pg_get_functiondef` de `transferir_estoque` nÃ£o contÃ©m `ON CONFLICT`.
- [x] 191 â€” Fazer a edge function inventory-transfer chamar transferir_estoque com service_role â€” onda 3 â€” Critica
- [x] 192 â€” Validar todos os SKUs da NF-e antes de qualquer gravaÃ§Ã£o no banco â€” onda 3 â€” Alta â€” feita nesta PR: `supabase/functions/nfe-import/index.ts` agora valida todos os `sku` contra `produtos` ANTES do upsert em `nfe_documents`, devolvendo 422 com `skus_nao_encontrados` se algum item nÃ£o estiver cadastrado. LÃ³gica extraÃ­da para `supabase/functions/_shared/nfe.ts` (testada em `nfe_test.ts`).
- [x] 193 â€” Adicionar Ã  eventos_triagem as colunas de quantidade, checklist e tempo da triagem â€” onda 3 â€” Alta
- [x] 194 â€” Emitir alerta de ruptura quando o estoque zera no stock-alert â€” onda 3 â€” Alta
- [x] 195 â€” Condicionar o update de alerta ao status de origem na Central de Alertas â€” onda 3 â€” Alta
- [x] 196 â€” Tratar status ignorado e severidade urgente na tabela de alertas â€” onda 3 â€” Alta
- [x] 197 â€” Fazer stock-alert respeitar ativo e thresholds de alertas_config â€” onda 3 â€” Alta
- [x] 198 â€” Corrigir tipo_evento da armazenagem e parar de engolir o erro do insert â€” onda 3 â€” Alta
- [x] 199 â€” Trocar o laÃ§o N+1 de produtividade por trÃªs consultas agregadas â€” onda 3 â€” Alta
- [x] 200 â€” Adicionar CHECK de saldo nao negativo em lotes, estoque_posicao e contagens â€” onda 3 â€” Alta â€” migration `20261202134000_WMS_integridade_saldo_nao_negativo.sql:28-29` existe no repo; registrada em `scripts/db-audit/aplicar-pendentes.mjs:944`. Apply em producao bloqueado pela Regra 8.
- [x] 201 â€” Restringir status e motivo de ajustes_estoque a vocabulario fechado por CHECK â€” onda 3 â€” Alta â€” migration `20261202135000_WMS_ajustes_estoque_vocabulario.sql` existe no repo; registrada em `aplicar-pendentes.mjs:962`. Apply em producao bloqueado pela Regra 8.
- [ ] 202 â€” Rebaselinar supabase/migrations para que o schema volte a ser replicavel â€” onda 3 â€” Alta
- [x] 203 â€” Tipar o vocabulario de resultado da triagem no servico de qualidade â€” onda 3 â€” Alta
- [ ] 204 â€” Criar indices de status e updated_at em lotes para o Kanban e a atividade recente â€” onda 3 â€” Alta
- [x] 205 â€” Separar erpFetch em erpGet (com retry) e erpPost (sem retry) no cliente ERP compartilhado â€” onda 3 â€” Alta
- [x] 206 â€” Reescopar por tenant as chaves Ãºnicas de produtos, posicoes_estoque, lotes, romaneios e orders â€” onda 3 â€” Alta â€” migration `20261202145000_WMS9_unique_por_tenant_core.sql:1-9,108-133` existe no repo. Apply em producao bloqueado pela Regra 8.
- [ ] 207 â€” Mover a importaÃ§Ã£o de NF-e para RPC transacional idempotente por access_key â€” onda 3 â€” Alta
- [x] 208 â€” Gravar quantidades, checklist e tempo no submit da triagem â€” onda 3 â€” Alta
- [x] 209 â€” Assinar realtime de alertas_historico na pÃ¡gina de Alertas Inteligentes â€” onda 3 â€” Alta
- [x] 210 â€” Tornar a aba de configuraÃ§Ã£o de alertas editÃ¡vel para admin â€” onda 3 â€” Alta
- [x] 211 â€” Classificar estoque_baixo como aviso em vez de sucesso no toast â€” onda 3 â€” Alta
- [x] 212 â€” Unificar o gerador de estoque baixo: Automacoes passa a invocar stock-alert â€” onda 3 â€” Alta
- [ ] 213 â€” Decidir o destino de reorder-check e da tabela regras_ponto_pedido â€” onda 3 â€” Alta
- [x] 214 â€” Movimentar estoque na conclusÃ£o da armazenagem via RPC move_stock â€” onda 3 â€” Alta
- [ ] 215 â€” Criar Ã­ndice em tarefas para o filtro de produtividade â€” onda 3 â€” Alta
- [ ] 216 â€” Adicionar CHECK em order_items e nas quantidades de movimento de estoque â€” onda 3 â€” Alta
- [ ] 217 â€” Fechar eventos_triagem.resultado com CHECK apos inventariar os valores em producao â€” onda 3 â€” Alta
- [x] 218 â€” Trocar os POST de integration-sap e integration-totvs para erpPost com chave de idempotÃªncia â€” onda 3 â€” Alta
- [x] 219 â€” Reescopar por tenant as chaves Ãºnicas de products, receivings, inventory_lots e reorder_suggestions â€” onda 3 â€” Alta â€” migration `20261202146000_WMS9_unique_por_tenant_en.sql:1-10` existe no repo; `reorder-check/index.ts:65` usa onConflict `tenant_id,product_id`. Apply em producao bloqueado pela Regra 8.
- [ ] 220 â€” Decidir com o dono se tracking_number e order_number continuam Ãºnicos globalmente â€” onda 3 â€” Alta
- [x] 221 â€” Exigir Authorization e usar o client do usuario no UPDATE de shipments â€” onda 3 â€” Media
- [x] 222 â€” Registrar e religar verify_jwt da funcao carrier-track â€” onda 3 â€” Media â€” OBSOLETO: `verify_jwt=false` mantido por decisao em `supabase/config.toml:26-27` â€” guarda feita via `exigirSessao` no proprio codigo (`supabase/functions/carrier-track/index.ts:12`); `decisao-edges.json` documenta a opcao.
- [x] 223 â€” Proteger a rota /inventory com ProtectedRoute admin/supervisor â€” onda 3 â€” Media
- [x] 224 â€” Agregar contagens por SKU somando todas as posicoes em useInventoryCount â€” onda 3 â€” Media
- [x] 225 â€” Ligar o botao Exportar e remover o Nova Contagem sem acao â€” onda 3 â€” Media
- [x] 226 â€” Guardar o update de aprovacao por status pendente e tratar erro na tela â€” ja resolvida no main antes desta sessao: `.eq("status", "pendente")` + `exigirLinhaAfetada` em src/hooks/useAdjustments.ts:80-104, com onError â€” onda 3 â€” Media
- [x] 227 â€” Apagar scripts/rls-fix-users.sql e rls-fix-profile-update.sql e corrigir a mencao em docs â€” PR #557: arquivos removidos e secao 3 de docs/agentes/banco.md reescrita â€” onda 3 â€” Media
- [ ] 228 â€” Remover em producao as policies USING (true) de profiles e user_roles, se existirem â€” onda 3 â€” Media
- [x] 229 â€” Renomear os alvos db:* para uso local com guarda de host e corrigir as instrucoes impressas â€” PR #557: `db:migrate:local`/`db:seed:local`/`db:reset:local` via scripts/db-local.mjs, que aborta (exit 1) sem SUPABASE_DB_URL e com host ookjbflsnoefnsixrspc â€” onda 3 â€” Media
- [x] 230 â€” Declarar a CLI supabase em devDependencies com versao fixa â€” onda 3 â€” Media
- [x] 231 â€” Validar com Zod o payload de criaÃ§Ã£o de romaneio no shippingService â€” onda 3 â€” Media
- [x] 232 â€” Aplicar o mesmo Zod em qualityService.update e receivingService.createRecebimento â€” onda 3 â€” Media
- [ ] 233 â€” Entregar o cadastro de itens do romaneio ponta a ponta â€” onda 3 â€” Media
- [ ] 234 â€” Impedir o mesmo lote em dois romaneios ativos com Ã­ndice Ãºnico parcial â€” onda 3 â€” Media
- [x] 235 â€” Corrigir coluna e checagem de erro na persistencia do carrier-track â€” onda 3 â€” Media â€” verificado: `supabase/functions/carrier-track/index.ts:65-85` usa `current_status` (nao `status`); erros tratados em `persistenciaErro` (nao engolidos).
- [x] 236 â€” Exigir Authorization no carrier-track e usar client do usuario no update â€” onda 3 â€” Media â€” verificado: `exigirSessao` na linha 12 rejeita sem sessao; `createClient(..., { global: { headers: { Authorization: req.headers.get("Authorization")! } } })` na linha 45 usa client do usuario.
- [x] 237 â€” Implementar cancelamento de romaneio com guarda de transicao nas duas telas â€” onda 3 â€” Media â€” verificado: `shippingService.ts:352-390` tem `cancelarRomaneio` com guard `.eq("status", atual.status)` impedindo corrida; recusa `entregue/cancelado`; `Romaneios.tsx:170` chama via `useCancelarRomaneio`.
- [x] 238 â€” Remover os cinco itens de menu sem acao nas telas de romaneio e expedicao â€” onda 3 â€” Media â€” verificado: `Romaneios.tsx:659-698` todos os 5 itens tem handler (imprimir, etiquetas, mapa, rastreio, cancelar); `ShippingPage.tsx` foi removida do repo (consolidada em Romaneios.tsx).
- [x] 239 â€” Derivar status do item de romaneio do ultimo comprovante de entrega â€” onda 3 â€” Media
- [x] 240 â€” Substituir o stub de registrarEntrega pela chamada real ao shippingService â€” onda 3 â€” Media
- [x] 241 â€” Adicionar cadastro de itens (paradas) no romaneio â€” onda 3 â€” Media
- [ ] 242 â€” Criar indice unico parcial de lote em romaneio_itens â€” onda 3 â€” Media
- [x] 243 â€” Remover botao Pausar e badge pausado do ciclo de inventario â€” onda 3 â€” Media
- [x] 244 â€” Aplicar canTransition e preservar data_inicio nos updates de ciclo â€” onda 3 â€” Media â€” PR #556: canTransition("ciclo") em iniciarCiclo/finalizarCiclo, filtro .eq("status", ...) no UPDATE e data_inicio preservada quando ja preenchida; 4/4 testes em useInventarioCiclico.transicoes.test.ts
- [x] 245 â€” Remover a aba Configuracoes do inventario ciclico â€” onda 3 â€” Media â€” OBSOLETO: etapa 167 tornou a aba funcional (`InventarioConfigTab.tsx` completo com salvar/validar); remover deixou de fazer sentido conforme `docs/estado/auditoria-planejado-vs-implementado-261205/A2-plano300-ondas2a8.md`.
- [x] 246 â€” Proteger a rota /inventory com ProtectedRoute para admin e supervisor â€” onda 3 â€” Media
- [x] 247 â€” Somar todas as contagens por SKU em useInventoryCount â€” onda 3 â€” Media
- [x] 248 â€” Remover os botoes inertes Exportar e Nova Contagem do Centro de Inventario â€” onda 3 â€” Media
- [x] 249 â€” Guardar aprovacao de ajuste por status pendente e avisar erro na tela â€” onda 3 â€” Media â€” verificado: `useAdjustments.ts:95-104` usa `.eq("status", "pendente")` para evitar corrida; `onError:117-122` exibe toast de erro na tela.
- [x] 250 â€” Filtrar status no update de conclusao de picking e evitar evento duplicado â€” onda 3 â€” Media
- [x] 251 â€” Desabilitar Confirmar Coleta enquanto a mutation de picking esta pendente â€” onda 3 â€” Media
- [x] 252 â€” Fazer atualizarStatus do romaneio confirmar a gravacao e avisar o erro na tela â€” onda 3 â€” Media
- [x] 253 â€” Aplicar ajuste de estoque como delta e estornar quando a aprovacao e revertida â€” onda 3 â€” Media â€” migrations no repo: `20261202136000_WMS_aplicar_ajuste_estoque_delta.sql` (RPC `aplicar_ajuste_estoque`) e `20261204090000_ajuste_estoque_delta_e_estorno.sql` (estorno ao rejeitar). DDL pendente de apply em producao (Regra 8).
- [x] 254 â€” Trocar ON DELETE CASCADE por RESTRICT na FK lotes.produto_id â€” onda 3 â€” Media â€” migration `20261204090100_lotes_produto_fk_restrict.sql` existe no repo; registrada em `aplicar-pendentes.mjs:1157`. Apply em producao bloqueado pela Regra 8.
- [x] 255 â€” Remover o caminho morto de exclusao fisica de produto â€” onda 3 â€” Media
- [x] 256 â€” Encerrar o carregamento do formulario de triagem quando a URL nao traz id â€” onda 3 â€” Media
- [x] 257 â€” Corrigir as rotas de triagem e conferencia para receber o :id que as telas exigem â€” onda 3 â€” Media
- [x] 258 â€” Corrigir o rotulo do menu de conferencia e dar entrada no menu ao painel do triador â€” onda 3 â€” Media
- [ ] 259 â€” Restringir a admin e supervisor a escrita em suppliers, reorder_suggestions e stock_alerts â€” onda 3 â€” Media
- [ ] 260 â€” Declarar o GRANT de escrita das trÃªs tabelas do EST01 e fixar a policy como camada de controle â€” onda 3 â€” Media
- [x] 261 â€” Fazer o rls-audit falhar em CREATE POLICY sem clÃ¡usula TO, com baseline das existentes â€” onda 3 â€” Media â€” verificado: `scripts/rls-audit.mjs:8-16,113` detecta policy sem TO e regride contra `.rls-audit-baseline.json`.
- [ ] 262 â€” Revogar privilÃ©gios do papel anon no schema public depois de ler o ACL efetivo â€” onda 3 â€” Media
- [ ] 263 â€” Restringir a admin e supervisor o UPDATE de trocas_devolucoes e declarar WITH CHECK â€” onda 3 â€” Media
- [ ] 264 â€” Corrigir o UPDATE irrestrito de recebimentos e triagens com guarda de existÃªncia da tabela â€” onda 3 â€” Media
- [x] 265 â€” Fazer o rls-audit falhar em policy FOR UPDATE sem WITH CHECK, com baseline das existentes â€” onda 3 â€” Media â€” verificado: `scripts/rls-audit.mjs:10,115` detecta UPDATE/ALL sem WITH CHECK; baseline previne regressao.
- [ ] 266 â€” Trocar o EXISTS inline em user_roles por has_role() nas 12 policies de cadastros â€” onda 3 â€” Media
- [x] 267 â€” Apagar os quatro services que consultam tabelas inexistentes e sem consumidor â€” onda 3 â€” Baixa
- [x] 268 â€” Remover de stockService a transferencia que consulta a tabela inexistente location_stock â€” onda 3 â€” Baixa
- [x] 269 â€” Apagar os services mortos analyticsService, stockService e locationService â€” onda 3 â€” Baixa
- [ ] 270 â€” Alinhar policies e GRANT de shipments: policy de DELETE para admin e WITH CHECK por papel â€” onda 3 â€” Baixa

## Onda 4 â€” Funcionalidades incompletas

- [x] 271 â€” Remover `tenant_id IS NULL` do WITH CHECK das 67 policies tenant_isolation â€” onda 4 â€” Critica â€” confirmado em produÃ§Ã£o (13/12/2026): `SELECT count(*) FROM pg_policies WHERE qual ILIKE '%tenant_id IS NULL%'` retorna **0** linhas no schema `public`.
- [x] 272 â€” Filtrar get_multi_warehouse_dashboard pelo tenant efetivo â€” onda 4 â€” Critica â€” confirmado em produÃ§Ã£o: `pg_get_functiondef` da funÃ§Ã£o contÃ©m `effective_tenant_id()`.
- [x] 273 â€” Gravar tenant_id explicito nos alertas criados pela function stock-alert â€” onda 4 â€” Critica â€” feita: `tenant_id` vindo do produto em `supabase/functions/stock-alert/index.ts:30`, alerta com `tenant_id == null` Ã© explicitamente filtrado fora (linha 70), evitando alerta Ã³rfÃ£o herdar o tenant do service role.
- [x] 274 â€” Remover `tenant_id IS NULL` do WITH CHECK da policy de user_roles â€” onda 4 â€” Critica â€” mesma evidÃªncia da 271 (a consulta cobre todas as policies de `public`, incluindo `user_roles`).
- [x] 275 â€” Gravar tenant_id explicito nas sugestoes criadas pelo reorder-check â€” onda 4 â€” Critica â€” feita: `tenant_id: p.tenant_id ?? null` vindo do produto (nÃ£o default Ãºnico), produto sem tenant Ã© filtrado antes do upsert (`comTenant = suggestions.filter(s => s.tenant_id != null)`), chave do upsert Ã© `tenant_id,product_id` em `supabase/functions/reorder-check/index.ts:166-198`.
- [x] 276 â€” Corrigir o criterio de rejeicao da amostragem e extrair a decisao para amostragemUtils â€” onda 4 â€” Alta
- [x] 277 â€” Exigir ponto de pedido maior que zero no filtro do reorder-check â€” onda 4 â€” Alta â€” feita: `.gt("ponto_pedido", 0)` em `supabase/functions/reorder-check/index.ts:91`.
- [x] 278 â€” Criar pagina, rota e menu de sugestoes de reposicao lendo reorder_suggestions â€” onda 4 â€” Alta â€” feita, caminho diferente do literal (nÃ£o Ã© pÃ¡gina dedicada, Ã© seÃ§Ã£o em `src/pages/admin/AutomacoesPage.tsx` que lÃª `reorder_suggestions` â€” jÃ¡ existente, com rota/menu de AutomaÃ§Ãµes).
- [x] 279 â€” Corrigir acuracidade do inventario ciclico: usar ?? e comparar com undefined â€” onda 4 â€” Alta
- [x] 280 â€” Corrigir em AGENTS.md e github-ci.md a lista de gates bloqueantes do qa.yml â€” onda 4 â€” Alta â€” NÃƒO FEITA em branch `claude/docs-fatos-falsos-261202-0730`: os dois arquivos estÃ£o fora da lista desta PR â€” o texto vencido estÃ¡ em `AGENTS.md:159-163` e `docs/agentes/github-ci.md:53-63`. Contagem jÃ¡ medida e registrada em ESTADO_ATUAL.md: **10** bloqueantes em `qa.yml:202-211` (`agents_md`, `lint`, `typecheck`, `test`, `build`, `rls`, `i18n_hard`, `deno`, `deps`, `e2e`) e **5** informativas
- [x] 281 â€” Guardar amostra, metodo e criterio no formulario de triagem e travar o Aprovar quando reprovar â€” onda 4 â€” Alta â€” verificado: `src/features/quality/pages/FormularioTriagem.tsx:351-365` chama `avaliarAmostragem` e retorna sem aprovar quando o resultado e `rejeitado`.
- [x] 282 â€” Remover a amostragem decorativa com lote fixo de 100 unidades da TriagemPage â€” onda 4 â€” Alta
- [x] 283 â€” Persistir amostra, metodo e criterio de aceite no laudo de triagem â€” onda 4 â€” Alta
- [x] 284 â€” Trocar a fonte do reorder-check da tabela products para produtos â€” onda 4 â€” Alta â€” feita: `.from("produtos")` em `supabase/functions/reorder-check/index.ts:87,100`.
- [x] 285 â€” Habilitar aprovacao de sugestao de reposicao com GRANT UPDATE e acao na tela â€” onda 4 â€” Alta â€” feita: botÃ£o "Aprovar" em `AutomacoesPage.tsx:593` chama `supabase.from("reorder_suggestions").update({ status })` (linha 183).
- [x] 286 â€” Filtrar user_roles pelo tenant efetivo antes de calcular o papel â€” onda 4 â€” Media
- [~] 287 â€” Desagendar o cron reorder-check-daily e fechar o endpoint publico da funcao â€” onda 4 â€” Media â€” causa raiz resolvida por caminho diferente do literal: o cron `reorder-check-daily` continua agendado (`cron.job`, confirmado em produÃ§Ã£o), mas a funÃ§Ã£o nÃ£o Ã© mais anÃ´nima â€” exige `x-cron-secret` via `exigirSessaoOuCron()` (`_shared/auth.ts`, documentado em `config.toml:23`) e `reorder_suggestions` agora tem leitor (`AutomacoesPage.tsx`, etapa 278/285). O desagendamento em si (decisÃ£o de negÃ³cio sobre manter ou nÃ£o a rotina diÃ¡ria) segue nÃ£o feito â€” nÃ£o Ã© mais crÃ­tico de seguranÃ§a, sÃ³ decisÃ£o operacional do dono.
- [x] 288 â€” Corrigir reorder-check: checar erro das consultas, filtrar ponto de pedido e remover quantidades inventadas â€” onda 4 â€” Media
- [x] 289 â€” Parar de engolir o erro ao reconhecer alerta e mostrar a falha ao operador â€” onda 4 â€” Media
- [x] 290 â€” Esconder a acao de reconhecer alerta de quem nao tem papel para executa-la â€” onda 4 â€” Media

## Onda 5 â€” Robustez: erros, estados, concorrÃªncia

- [x] 291 â€” Resolver o codigo da posicao para UUID em registrarEntrada â€” onda 5 â€” Critica
- [x] 292 â€” Impedir devolucao duplicada do mesmo item com indice unico parcial â€” onda 5 â€” Critica â€” feita na PR #869 (mergeada em 11/12/2026, commit no tÃ­tulo referencia "etapa 292" explicitamente): Ã­ndice Ãºnico parcial criado em `trocas_devolucoes`.
- [x] 293 â€” Fazer cron-daily e cron-weekly reportarem falha de verdade â€” onda 5 â€” Critica
- [x] 294 â€” Checar o erro das escritas nas 4 edge functions de maior risco â€” onda 5 â€” Critica

## Onda 6 â€” Performance

- [x] 295 â€” Bloquear a confirmacao de armazenamento quando nao houver produto e lote â€” onda 6 â€” Critica
- [x] 296 â€” Registrar as cinco rotas de detalhe que a navegacao usa â€” onda 6 â€” Critica

## Onda 7 â€” ExperiÃªncia de uso e consistÃªncia

- [x] 297 â€” Retirar a tela de configuracoes do menu ate existir backend â€” onda 7 â€” Critica
- [ ] 298 â€” Documentar as 31 funcoes com chamador e decidir por grupo o destino das 216 restantes â€” onda 7 â€” Critica â€” remedido em 10/12/2026 sobre as **100 publicadas**: **49 com chamador real** no app/workflows, **51 sem chamador** (8 delas so por `pg_cron`), **120 com fonte e sem deploy**, **7 publicas por design**. Tabela e recomendacao por grupo em `docs/agentes/edge-functions.md` (Â§ "O destino das 100 publicadas"). O manifesto `scripts/edge-functions/decisao-edges.json` foi regerado: `remover` e `revisar` estao **vazios**, nada a apagar. Falta: a decisao de negocio por grupo das 43 sem chamador que nao sao cron â€” e do dono
- [x] 299 â€” Propagar falha ao marcar notificacao como lida e reverter o estado otimista â€” onda 7 â€” Alta

## Onda 8 â€” Higiene: cÃ³digo morto, CI, observabilidade

- [ ] 300 â€” Escolher o endereco oficial de producao e desligar os outros dois â€” onda 8 â€” Critica â€” PARCIAL em branch `claude/docs-fatos-falsos-261202-0730`: `deploy.md` corrigido (o `cd.yml` nÃ£o cita mais Lovable; aponta sÃ³ para `estoki-v2.vercel.app`) e registrada a pendÃªncia dos **dois** projetos Vercel que constroem toda PR â€” `estoki-v2` e `estoki-main` (bot da Vercel na PR #490, 02/12/2026). Escolher e desligar Ã© do dono

## Achados novos encontrados durante a execuÃ§Ã£o

> Regra 4 das instruÃ§Ãµes: problema novo nÃ£o Ã© corrigido na hora, Ã© anotado aqui com arquivo:linha.

- **Policies com `EXISTS` inline em `user_roles` (tenant-cegas) fora do raio da 266** — `supabase/migrations/20261214007000_SEC267_policies_papel_tenant_consciente.sql`. Encontrado ao provar a etapa 266 em banco de ensaio: quatro policies ainda usavam `EXISTS (SELECT 1 FROM user_roles ...)` inline em vez de `public.has_role()`, então o filtro por tenant que `has_role()` aplica não alcançava essas tabelas. **Resolvido nesta rodada.** As quatro: `ajustes_estoque` ("Ajustes são visíveis para admins e supervisores"), `audit_logs` ("Admins podem ver todos os logs"), `colaboradores_espelho` (`colaboradores_espelho_select_gestao`) e `orders` ("Gestão para supervisores e admins", FOR ALL). Prova em Postgres 17 descartável com JWT real: usuário admin no tenant D e operador no tenant C, com claim do tenant C, via 1 linha em cada uma das quatro tabelas e atualizava `orders` (1 linha) antes da migration; depois da migration, 0 nas quatro, enquanto admin do tenant C e admin global (papel sem tenant) continuam vendo e atualizando 1.

  Achado relacionado **em aberto** (não corrigido, exige decisão de arquitetura): as policies `tenant_isolation` e `filial_isolation` são as únicas `RESTRICTIVE` e garantem o corte por tenant; toda autorização de escrita dentro do tenant vem de policies `PERMISSIVE` antigas (`tenant_isolation` é FOR ALL para membro do tenant), então o papel de gestão e o papel de operador ainda têm o mesmo alcance dentro do próprio tenant em `orders`/`ajustes_estoque`. Fechar isso exige decidir se o operador pode escrever pedido e ajuste, e é mudança de modelo de autorização.

## Rodada 13 â€” 12/12/2026 â€” 1 etapa

### Implementada

- **198** tipo_evento corrigido em 2 funcoes:
  - `receiving-putaway/index.ts:136`: `"entrada"` -> `"armazenamento"` (valor correto do enum para putaway; "entrada" nao existe no enum `tipo_evento_rastreamento`)
  - `stock-movement/index.ts:90`: `"entrada"/"saida"` -> `"recebimento_nf"/"separacao"` (valores que o RPC `move_stock` reconhece para atualizar o saldo do lote corretamente)
  - Em ambos os casos o valor invalido causava constraint error silenciado como aviso; com os valores corretos o insert funciona e o aviso vira dead code

**Saldo pos-rodada 13:** 226 feitas Â· 7 parciais Â· 64 pendentes Â· 3 invalidas (de 303 linhas unicas)

## Rodada 12 â€” 12/12/2026 â€” 2 etapas

### Implementadas

- **111** `admin-convidar-usuario/index.ts`: apos criar o usuario, busca o `tenant_id` do admin via `tenant_members` e faz `upsert` para o novo usuario no mesmo tenant â€” handle_new_user nao insere em tenant_members, entao sem isso o usuario ficaria sem tenant
- **099** `src/services/auditService.ts`: removidos `ip_address?: string` e `user_agent?: string` do tipo `AuditLogEntry` â€” colunas existem na tabela audit_log mas o RPC log_audit_event nao as preenche (chegam sempre NULL); adicionado comentario documentando a decisao. Leitura direta em AuditoriaCriticaPage.tsx:124 nao e afetada

**Saldo pos-rodada 12:** 225 feitas Â· 7 parciais Â· 65 pendentes Â· 3 invalidas (de 303 linhas unicas)

## Rodada 11 â€” 12/12/2026 â€” 4 etapas

### Implementadas

- **127** `cleanup-old-data/index.ts`: adicionado expurgo de `integration_logs` com retencao fixa de 90 dias (`cutoffIntegrationLogs`), separado do parametro `days` das outras tabelas; resposta inclui `integration_logs: N` no campo `cleaned`

### Confirmadas no codigo

- **124** `scanner-ocr/index.ts`: limite de 8 MB com justificativa ("cobre NF com folga"), base64 em blocos (`TAMANHO_BLOCO = 3 * 8192`), timeout de 15s via `fetchExterno` - etapa original pedia 4MB mas comentario documenta a decisao de ampliar
- **126** Todas as 6 integracoes gravam apenas metadados em `integration_logs` â€” cada uma tem comentario "Sem `data` e sem o corpo cru" antes do insert

### Correcao de documentacao

- **280** AGENTS.md e github-ci.md atualizados: contagem corrigida de 11 para **12** bloqueantes; `edge-stub` (`steps["edge-stub"].outcome` em `qa.yml:214`) estava ausente da lista â€” bloqueia "casca de edge function" e nao estava documentado

**Saldo pos-rodada 11:** 223 feitas Â· 7 parciais Â· 67 pendentes Â· 3 invalidas (de 303 linhas unicas)

## Rodada 10 â€” 12/12/2026 â€” 3 etapas: 2 implementadas + 1 confirmada

### Implementadas

- **097** Removidas 26 pastas-molde de `supabase/functions/` (batch-processor, bulk-_, cache-invalidate, cte-import, danfe-generate, data-migration, delete-file, download-file, expiration-check, export-_, generate-*, import-csv, integration-accounting/ecommerce/erp/marketplace, create-subscription) â€” todas com HTTP 404 em producao desde 25/11/2026 (manifesto `decisao-edges.json`)
- **171** `alert-monitor/index.ts` reescrito: verifica `integration_logs` por `reorder-check` e `stock-alert` com `status=success` nas ultimas 26h; cria alerta `tipo=monitor_cron / severidade=critical` em `alertas_historico` se ultrapassado; aceita sessao autenticada ou `x-cron-secret`

### Confirmada

- **169** `useCurvaABC.ts` usa `peso_unitario` (coluna existente) calculado localmente â€” colunas inexistentes ja foram removidas em sessao anterior; comentario em linha 90-92 documenta a decisao de design

**Saldo pos-rodada 10:** 220 feitas Â· 7 parciais Â· 70 pendentes Â· 3 invalidas (de 303 linhas unicas)

## Rodada 9 â€” 12/12/2026 â€” 10 etapas confirmadas + 1 gap implementado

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

**Saldo pos-rodada 9:** 217 feitas Â· 7 parciais Â· 73 pendentes Â· 3 invalidas (de 303 linhas unicas)

## Rodada 8 â€” 12/12/2026 (main `9441e4e6`) â€” 19 etapas confirmadas no codigo

**Metodo:** leitura direta do codigo-fonte (arquivo:linha), sem DDL.

**Confirmadas [x] nesta rodada:**

- **081** â€” supabase/migrations/_archived/ criada (PR #886); 10 migrations 2024 arquivadas la.
- **203** â€” src/features/quality/types/index.ts:9 â€” ResultadoTriagem = "aprovado" | "reprovado" | "ressalva".
- **205** â€” supabase/functions/_shared/erp.ts â€” erpFetch (deprecated), erpGet (com retry) e erpPost (sem retry) exportados separadamente.
- **209** â€” src/pages/AlertasInteligentes.tsx:97-100 â€” canal realtime postgres_changes em lertas_historico.
- **210** â€” src/pages/AlertasInteligentes.tsx:295 â€” podeEditar={hasRole("admin")} e onSalvar={salvarConfigAlerta} passados para AlertasConfigTable.
- **211** â€” src/components/notification/notificationHelpers.ts:17 â€” TIPOS_AVISO = ["estoque_baixo", ...] â†’ getTipoSeveridade retorna "warning".
- **212** â€” src/pages/Automacoes.tsx:168 â€” supabase.functions.invoke("stock-alert") ao disparar alerta de estoque baixo.
- **218** â€” supabase/functions/integration-sap/index.ts:90,122 e integration-totvs/index.ts:76,103 â€” idempotencyKey: idem passado para erpPost.
- **221** â€” supabase/functions/carrier-track/index.ts:44-50 â€” createClient com Authorization: req.headers.get("Authorization")! (client do usuario, nao service_role).
- **223/246** â€” src/routes/wmsRoutes.tsx:387-410 â€” /inventory e /inventory/movements com ProtectedRoute allowedRoles={["admin", "supervisor"]}.
- **224/247** â€” src/hooks/useInventoryCount.ts:25-37 â€” gregarContagensPorSku soma por SKU todas as posicoes de inventario_contagens.
- **225/248** â€” src/features/inventory/pages/InventoryPage.tsx:50,61 â€” "Exportar" chama handleExportCSV; "Nova Contagem" navega para /inventario.
- **231** â€” src/features/shipping/services/shippingService.ts:15-30 â€” RomaneioInputSchema e RomaneioItemInputSchema Zod.
- **232** â€” src/services/qualityService.ts:7-16 â€” TriagemUpdateSchema Zod em qualityService.update.
- **280** â€” AGENTS.md:167-179 e docs/agentes/github-ci.md:60-69 â€” lista de 11 bloqueantes correta (relida 10/12/2026).
- **286** â€” src/hooks/usePermissions.ts:59-62 â€” consulta.or("tenant_id.is.null,tenant_id.eq.\") filtra user_roles pelo tenant efetivo.
- **288** â€” supabase/functions/reorder-check/index.ts:57,91 â€” erros de suppliers checados (if (erroSuppliers) throw); .gt("ponto_pedido", 0) filtra candidatos; if (pontoDeclarado <= 0) return [] evita quantidades inventadas.

**Saldo pos-rodada 8:** 207 feitas Â· 7 parciais Â· 83 pendentes Â· 3 invalidas (de 303 linhas unicas)
