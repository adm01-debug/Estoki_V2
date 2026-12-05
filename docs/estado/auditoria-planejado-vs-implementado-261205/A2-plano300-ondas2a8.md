# A2 — Plano de 300 etapas, Ondas 2 a 8 (etapas 132–300) + "Achados novos" — auditoria no HEAD `a486f10`

## Resumo

**Fontes lidas:** `docs/qa/08-PROGRESSO-300-ETAPAS.md:174-370` (lista e marcação); `docs/qa/07-PLANO-300-ETAPAS.md:2981-6721` (cabeçalho, achados, "Arquivos e objetos a tocar" de cada etapa; texto integral de 132-135 e 295); `docs/qa/03-ACHADOS.md` (F102, F160, F013 por grep); `docs/qa/09-BACKLOG-ACHADOS-SEM-ETAPA.md` (grep); `ESTADO_ATUAL.md:30-60`; `docs/agentes/banco.md:39-110`; `docs/agentes/github-ci.md:46-66`; `docs/agentes/edge-functions.md:120-210`; `scripts/edge-functions/decisao-edges.json`; `scripts/db-audit/aplicar-pendentes.mjs` (lista PENDENCIAS); `.github/workflows/qa.yml`, `migrations-producao.yml`; código em `src/`, `supabase/functions/`, `supabase/migrations/` (citado por linha em cada item). `_git-recente.txt` (50 commits).

**Total de itens:** 169 etapas (132–300) + seção "Achados novos" (no doc: "(vazio)").

| Status | Qtde |
|---|---|
| IMPLEMENTADO | 97 |
| OBSOLETO | 7 |
| PARCIAL | 20 |
| NAO_IMPLEMENTADO | 42 |
| COM_FALHA | 1 |
| NAO_VERIFICAVEL | 2 |

Ressalva global: etapas de banco marcadas IMPLEMENTADO têm a migration no repo e (quando é o caso) a entrada em `scripts/db-audit/aplicar-pendentes.mjs`; **a aplicação em produção não foi medida** (nenhum DDL é aplicado automaticamente; o apply é `workflow_dispatch` manual em `.github/workflows/migrations-producao.yml:12-62`). Medir: `select version from supabase_migrations.schema_migrations order by version desc limit 60;` + as "provas" de cada entrada do aplicador (modo `ler`).

Commit `5be79ec` ("marca etapas 250-299 auditadas como concluidas"): **as 19 marcadas [x] nessa faixa (250, 251, 255-258, 267-269, 276, 279, 282, 289-291, 293, 295, 296, 299) conferem no código do HEAD** — nenhuma regressão. O problema é o inverso: 66 etapas feitas continuam `[ ]` (ver Contradições).

**10 lacunas mais graves**
1. **142 / achado novo N1** — inventário cíclico inoperante: nenhum código cria linhas em `inventario_contagens` para um ciclo; a tela de contagem sempre mostra "Nenhuma posição atribuída" e `registrarContagem` sempre recusa.
2. **179/180/186/187/292** — trocas/devoluções sem vínculo com estoque (sem produto_id/lote/posição/substituto; concluir devolução não dá entrada; duplicata livre).
3. **162 + N10** — despacho de romaneio não baixa estoque; itens do romaneio nascem sem `produto_id`/`lote_id`.
4. **191 + N2** — `transferir_estoque` inexecutável: EXECUTE só para `service_role`, mas o corpo exige `auth.uid()`; a edge chama com JWT de usuário.
5. **N3** — entrada sem lote em `movimentacaoService.registrar` faz upsert com quantidade absoluta: **sobrescreve o saldo** da posição.
6. **157** — criar tarefa envia coluna inexistente `descricao` → toda criação manual de tarefa falha.
7. **286** — papel do usuário calculado sem filtro de tenant: o maior papel em qualquer tenant vale em todos.
8. **192/207** — importação de NF-e não transacional, sem validar SKUs antes de gravar e sem idempotência por `access_key`.
9. **275/277/284/288** — `reorder-check` lê a tabela legada `products`, inventa quantidades (10/5), não checa erro e não grava `tenant_id`.
10. **193/208/283/217** — laudo de triagem não persiste quantidades, checklist, tempo nem amostragem.

## Itens não concluídos

Fonte: `P` = `docs/qa/07-PLANO-300-ETAPAS.md`, `G` = `docs/qa/08-PROGRESSO-300-ETAPAS.md`.

| ID | Fonte (arquivo:linha) | Item planejado (1 linha) | Camada | Status | Evidência no HEAD (arquivo:linha) | O que falta (concreto, com arquivos) | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| 138 | P:3113 · G:182 | Apagar as 81 edge functions stub sem produção | Edge | NAO_IMPLEMENTADO | `node scripts/edge-stub-audit.mjs` → "80 cascas em 247 funcoes"; só `batch-import` saiu (commits 5d8fff9/32006ee); 29 com decisão `removido` (ex. `alert-monitor`) ainda têm diretório em `supabase/functions/` | Remover os ~80 diretórios-casca listados em `.qa-report/edge-stub-audit.md` (ou arquivá-los como foi feito com batch-import) | Médio | S |
| 141 | P:3179 · G:185 | Exigir admin autenticado e rate limit em send-email-alert | Edge/Segurança | PARCIAL | `supabase/functions/send-email-alert/index.ts:4,25` (`exigirAdmin`) ✔; nenhum rate limit (grep `rate` vazio; `_shared/rate-limit.ts` existe e não é usado) | Aplicar `_shared/rate-limit.ts` na função; redeploy | Médio | N |
| 142 | P:3201 · G:186 | Criar rota inventario/:id e a tela de contagem do ciclo | UI/Regra-negócio | COM_FALHA | Rota `src/routes/wmsRoutes.tsx:200-208` e tela `src/pages/InventarioCicloDetalhe.tsx:79,152-156` existem, mas **nada cria linhas de `inventario_contagens`** para o ciclo: `useInventarioCiclico/index.ts:70-96` só insere em `inventario_ciclos`; sem INSERT em src/ nem trigger em migrations (grep); `registrarContagem` recusa sem linha (`:255-262`) | Gerar as linhas de contagem (posição/produto/lote/quantidade_sistema de `estoque_posicao` filtrado por `zona_alvo`/`porta_palete_alvo`) ao criar ou iniciar o ciclo — RPC/trigger em migration nova + chamada em `useInventarioCiclico/index.ts` (iniciarCiclo :113) | Crítico | S (DDL) |
| 146 | P:3289 · G:190 | Guard de CI que barra edge function stub | CI | PARCIAL | `scripts/edge-stub-audit.mjs` existe; `.github/workflows/qa.yml:87-90` com `continue-on-error: true` e **ausente** do passo de falha `qa.yml:205-215` → não barra | Incluir `steps.edge-stub.outcome` no passo "Falhar se qualquer verificação crítica quebrou"; rodar `--update` (5 edges saíram do baseline) | Médio | S (CI) |
| 147 | P:3311 · G:191 | Remover eventos de rastreio simulados de integration-correios | Edge | NAO_IMPLEMENTADO | `supabase/functions/integration-correios/index.ts:98` e `:122-133` (`mode: "simulated"` com eventos fixos "Objeto em trânsito"/"Objeto postado") | Trocar o fallback por `indisponivel` sem eventos, como `_shared/rastreio.ts` faz no carrier-track | Médio | N |
| 148 | P:3333 · G:192 | Restringir destinatário e remetente de send-email-alert ao servidor | Edge/Segurança | PARCIAL | `send-email-alert/index.ts:15` aceita `to` arbitrário do cliente; `:53` remetente fixo `onboarding@resend.dev` (sandbox do Resend); sem `RESEND_FROM`/`EMAIL_DOMAIN_ALLOWLIST` | Ler remetente de `RESEND_FROM`, validar `to` contra allowlist/`profiles`; ajustar `src/pages/RelatoriosAgendados.tsx`; `supabase secrets set` | Médio | S (segredo) |
| 149 | P:3355 · G:193 | Remover cenários stub abc-analysis e dashboard-stats da simulação | UI | NAO_IMPLEMENTADO | `src/pages/admin/SimulationPage.tsx:41,43` ainda listam os dois com `expectStatus: [200, 500]` | Remover os dois cenários (e rever `expectStatus` que aceita 500 como sucesso) | Baixo | N |
| 156 | P:3509 · G:200 | Registrar em integration_logs o resultado HTTP de cada cron | Banco-cron | PARCIAL | Só leitura passiva: `supabase/migrations/20261126220000_AUT_saude_crons.sql:11-41` (`get_automacoes_saude` lê `cron.job_run_details`, que não traz o status HTTP do `net.http_post`); grep `cron_http_post_logged`/`net._http_response` vazio | Migration com `cron_http_post_logged` + coletor de `net._http_response` → `integration_logs`, e reagendar os 3 jobs | Médio | S (DDL) |
| 157 | P:3531 · G:201 | Corrigir insert de tarefa que envia a coluna inexistente descricao | Front-lógica | NAO_IMPLEMENTADO | `src/hooks/useGestaoTarefasPage.ts:77,85` envia `descricao`; `tarefas` tem `observacoes`, não `descricao` (`src/integrations/supabase/types.ts:4997-5006`); `useTarefas.ts:35-41` aceita `Record<string, unknown>` e esconde o erro do typecheck | Mapear para `observacoes`, tipar o insert com `TablesInsert<"tarefas">` | Alto | N |
| 160 | P:3597 · G:204 | Teste que falha se cenário da simulação aponta para edge sem banco | Front-lógica (teste) | NAO_IMPLEMENTADO | `src/pages/admin/__tests__/` não tem `simulation-scenarios.test.ts` | Criar o teste cruzando cenários de `SimulationPage.tsx:37-50` com `scripts/edge-functions/decisao-edges.json` / baseline de cascas | Baixo | N |
| 162 | P:3641 · G:206 | Baixar estoque no despacho do romaneio (move_stock por item) | Regra-negócio | NAO_IMPLEMENTADO | `shippingService.atualizarStatus` (`src/features/shipping/services/shippingService.ts:223-245`) só muda status; itens nascem **sem `produto_id`/`lote_id`** (`:158-169`) | Gravar produto/lote nos itens (form em `src/pages/Romaneios.tsx` + `RomaneioItemInput`) e debitar via RPC transacional no `em_transito` | Crítico | N |
| 171 | P:3839 · G:215 | Vigia que alerta quando a última rodada de alertas passa de 26 h | Banco-cron | NAO_IMPLEMENTADO | grep `check_cron_freshness`/`cron-freshness` em `supabase/` vazio; só a tela passiva de 156 | Migration com `check_cron_freshness()` + job que grava em `alertas_historico` | Médio | S (DDL) |
| 174 | P:3909 · G:223 | Conferir em produção o corpo real de move_stock e transferir_estoque | Banco-função | NAO_VERIFICAVEL | Exige leitura de produção; repo já tem as correções (175/176/189/190) | Medir: `select pg_get_functiondef('public.move_stock'::regproc), pg_get_functiondef('public.transferir_estoque'::regproc);` e `select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.estoque_posicao'::regclass;` | Alto | S |
| 179 | P:4019 · G:228 | Ligar trocas_devolucoes ao estoque (produto, lote, posição de retorno) | Banco-tabela | NAO_IMPLEMENTADO | `types.ts:5193+` — colunas de `trocas_devolucoes` só texto (`produto`, `sku`), sem `produto_id`/`lote_id`/`posicao_*`; nenhuma migration `ADD COLUMN` (grep) | Migration `ALTER TABLE public.trocas_devolucoes ADD COLUMN produto_id/lote_id/posicao_retorno_id` + regerar types | Crítico | S (DDL) |
| 180 | P:4041 · G:229 | Adicionar produto substituto em trocas_devolucoes | Banco-tabela | NAO_IMPLEMENTADO | Idem 179 (sem coluna de substituto) | Migration `ADD COLUMN produto_substituto_id` | Alto | S (DDL) |
| 181 | P:4063 · G:230 | Regerar types.ts da produção e corrigir db:generate | Front-lógica | PARCIAL | `package.json:39` ainda `supabase gen types typescript --local`; `types.ts` editado à mão (último commit 881face) e sem RPCs recentes: `pular_item_picking`, `registrar_devolucao`, `aplicar_ajuste_estoque` = 0 ocorrências | Trocar para `--project-id ookjbflsnoefnsixrspc` e regerar | Médio | N |
| 182 | P:4085 · G:231 | Corrigir a allowlist de CORS das edges para a produção viva | Edge/Infra | PARCIAL | `supabase/functions/_shared/cors.ts:9-17` (env `APP_ORIGINS` ou lista fixa com `localhost:5173/3000`, sem `localhost:8080`, e `compra-vibe-connect.lovable.app`); produção viva indefinida (etapa 300) | Definir a origem oficial (300), setar `APP_ORIGINS`, limpar lista fixa | Médio | S |
| 186 | P:4173 · G:235 | Dar entrada no estoque ao concluir devolução (move_stock) | Regra-negócio | NAO_IMPLEMENTADO | `src/hooks/useTrocasDevolucoes.ts:139-190` só faz `update` de status; grep `move_stock` nos arquivos de trocas vazio | Depende de 179; RPC de conclusão que chama `move_stock` para a posição de retorno | Crítico | N |
| 187 | P:4195 · G:236 | Pedir o substituto da troca e barrar aprovação sem saldo | Regra-negócio | NAO_IMPLEMENTADO | `src/components/trocas-page/NovoRegistroDialog.tsx`/`DetalheRegistroDialog.tsx`: grep `substitut`/`estoque_posicao` vazio | Depende de 180; campo de substituto + checagem de saldo antes de `aprovado` | Alto | N |
| 188 | P:4217 · G:237 | Registrar em doc quais migrations estão aplicadas em produção | Doc | PARCIAL | `docs/agentes/banco.md:39-110` lista o estado de 02/12 com **215** arquivos; hoje são **250** (`ls supabase/migrations/*.sql | wc -l`); as 35 posteriores a `20261202032000` não têm status documentado | Rodar `migrations-producao.yml` em modo `ler` e atualizar `banco.md` com aplicadas/pendentes | Médio | N |
| 191 | P:4283 · G:240 | inventory-transfer chamar transferir_estoque com service_role | Edge | NAO_IMPLEMENTADO | `supabase/functions/inventory-transfer/index.ts:17-24,33` usa ANON_KEY + JWT do usuário; `20260715150859_...sql:2` revoga EXECUTE de authenticated e `20261202133000_...sql:119-121` dá EXECUTE só a `service_role`, enquanto o corpo exige `auth.uid()` (`:59-62`). Função não publicada (decisao-edges: `nao-publicada`) | Decidir o modelo: GRANT a authenticated com guarda de papel **ou** service_role passando o usuário como parâmetro; hoje nenhum caminho consegue executar | Alto | N |
| 192 | P:4305 · G:241 | Validar todos os SKUs da NF-e antes de gravar | Front-lógica | NAO_IMPLEMENTADO | `src/features/receiving/components/ImportarNFDialog.tsx:79-130` grava `nfe_documents` primeiro e itera itens; SKU não achado vira `produto_id: null` (`:125`); erro do insert em `nfe_items` ignorado (`:109`) | Pré-validar todos os SKUs, abortar com lista de faltantes; checar erro de cada insert | Alto | N |
| 193 | P:4327 · G:242 | Colunas de quantidade, checklist e tempo em eventos_triagem | Banco-tabela | NAO_IMPLEMENTADO | `types.ts:1407-1419` (eventos_triagem: data_fim, data_inicio, fotos, lote_id, observacoes, operador_id, produto_id, resultado) — sem quantidade/checklist | Migration `ADD COLUMN quantidade_aprovada, quantidade_reprovada, checklist jsonb, tempo_segundos` | Alto | S (DDL) |
| 202 | P:4525 · G:251 | Rebaselinar supabase/migrations para o schema ser replicável | Banco/Infra | NAO_IMPLEMENTADO | Sem `00000000000000_baseline.sql`; `qa.yml:217-224` ("40 das 212 abortam") só impede piorar | Dump do schema de produção + `git mv` para `_archive/` | Médio | S (arquitetura) |
| 204 | P:4569 · G:253 | Índices de status/updated_at em lotes | Banco-tabela | NAO_IMPLEMENTADO | grep `INDEX ... ON public.lotes` com status/updated_at nas migrations: vazio | Migration `idx_lotes_status_updated_at`, `idx_lotes_updated_at` | Baixo | S (DDL) |
| 207 | P:4635 · G:256 | Importação de NF-e em RPC transacional idempotente por access_key | Banco-função | NAO_IMPLEMENTADO | grep `import_nfe` em migrations vazio; `ImportarNFDialog.tsx:79-130` faz N round-trips sem transação | Migration `public.import_nfe(jsonb)` + troca do dialog para `rpc` | Alto | S (DDL) |
| 208 | P:4657 · G:257 | Gravar quantidades, checklist e tempo no submit da triagem | Front-lógica | NAO_IMPLEMENTADO | `src/features/quality/pages/FormularioTriagem.tsx:283-288` grava só `resultado`, `observacoes`, `data_fim`; `checklist` (:87) e timer ficam no estado local | Depende de 193; incluir os campos no `updateTriagem.mutateAsync` | Alto | N |
| 213 | P:4767 · G:262 | Decidir destino de reorder-check e de regras_ponto_pedido | Regra-negócio | NAO_IMPLEMENTADO | `supabase/functions/reorder-check/index.ts:30-36` segue lendo `products` (tabela inglesa); nenhuma decisão registrada em docs | Decisão do dono: unificar em `produtos`/`stock-alert` ou desligar | Médio | S |
| 214 | P:4789 · G:263 | Movimentar estoque na armazenagem via RPC move_stock | Front-lógica/Banco | PARCIAL | `src/hooks/usePutaway.ts:79-153` move saldo com select/update/insert/delete soltos em `estoque_posicao` (não atômico, sem lote); `tarefas.lote_id` não criado; RPC `confirmar_armazenamento` existe mas só é usada em `src/pages/EndereçamentoAutomatico.tsx:184` | Usar `confirmar_armazenamento`/`move_stock` no putaway; migration `tarefas.lote_id` | Alto | S (DDL) |
| 215 | P:4811 · G:264 | Índice em tarefas para o filtro de produtividade | Banco-tabela | NAO_IMPLEMENTADO | Só `idx_tarefas_operador_id`, `idx_tarefas_status`, `idx_tarefas_pendentes` (`20260519174247_...sql:2-4`, `20260713102242_...sql:1`); nenhum com `updated_at` | Migration `(operador_id, status, updated_at)` | Baixo | S (DDL) |
| 216 | P:4833 · G:265 | CHECK em order_items e quantidades de movimento | Banco-tabela | NAO_IMPLEMENTADO | grep `ck_order_items`/`ck_stock_movements` vazio | Migration `_integridade_qtd_movimento.sql` | Médio | S (DDL) |
| 217 | P:4855 · G:266 | CHECK em eventos_triagem.resultado | Banco-tabela | NAO_IMPLEMENTADO | grep `ck_eventos_triagem_resultado` vazio | Inventariar valores em produção + migration | Médio | S (DDL) |
| 220 | P:4921 · G:269 | Decidir se tracking_number/order_number continuam únicos globais | Regra-negócio/Doc | NAO_IMPLEMENTADO | `docs/agentes/banco.md`: grep `tracking_number|order_number` vazio | Registrar a decisão do dono em `banco.md` (e migration se reescopar) | Baixo | S |
| 221 | P:4943 · G:270 | Exigir Authorization e usar client do usuário no UPDATE de shipments | Edge/Segurança | PARCIAL | `carrier-track/index.ts:12-13` exige sessão ✔; UPDATE segue com `service_role` (`:21-24,65`), só restrito a match único por código (`:52-64`) — sem escopo de tenant | Criar client com o JWT do chamador para o UPDATE (ou helper `_shared/tenant.ts`) | Médio | N |
| 228 | P:5097 · G:277 | Remover em produção policies USING(true) de profiles/user_roles | Banco-RLS | NAO_VERIFICAVEL | Nenhuma migration específica; depende de produção | Medir: `select tablename, policyname, qual, with_check from pg_policies where tablename in ('profiles','user_roles') and (qual='true' or with_check='true');` | Alto | S |
| 230 | P:5141 · G:279 | Declarar a CLI supabase em devDependencies | Infra | NAO_IMPLEMENTADO | `package.json` devDependencies sem `"supabase"` (grep vazio) | `npm i -D supabase@<versão fixa>` | Baixo | N |
| 231 | P:5163 · G:280 | Zod no payload de criação de romaneio no shippingService | Front-lógica | PARCIAL | Zod só na tela: `src/pages/Romaneios.tsx:7,182-198` (`romaneioSchema`, `romaneioItemSchema`); `shippingService.criarRomaneio` (`:120-178`) não valida; `src/features/shipping/schemas.ts` não existe | Validar no service (schema compartilhado) | Baixo | N |
| 232 | P:5185 · G:281 | Zod em qualityService.update e receivingService.createRecebimento | Front-lógica | NAO_IMPLEMENTADO | `src/services/qualityService.ts:42-45` (`updates: any`); sem `src/features/quality/schemas.ts`/`receiving/schemas.ts` | Criar os schemas e validar nos services | Baixo | N |
| 233 | P:5207 · G:282 | Cadastro de itens do romaneio ponta a ponta | UI/Front-lógica | PARCIAL | Itens só na criação: `src/pages/Romaneios.tsx:145,233-247,655-659` + `shippingService.ts:158-175`; não há `adicionarItem`/remover em romaneio existente; item sem produto/lote | `shippingService.adicionarItem/removerItem` + form no `RomaneioDetalhesDialog.tsx` (rascunho) com produto/lote | Médio | N |
| 234 | P:5229 · G:283 | Impedir o mesmo lote em dois romaneios ativos (índice único parcial) | Banco-tabela | NAO_IMPLEMENTADO | Só índices não únicos em `romaneio_itens` (`20260712221844_...sql:42-44`); `lote_id` nem é gravado (ver 162) | Migration de índice único parcial/trigger + mensagem no form | Médio | S (DDL) |
| 236 | P:5273 · G:285 | Authorization no carrier-track e client do usuário no update | Edge/Segurança | PARCIAL | Idem 221; `supabase/config.toml:21-22` mantém `verify_jwt = false` (guarda no código) | Client do usuário no UPDATE | Médio | N |
| 238 | P:5317 · G:287 | Remover itens de menu sem ação (romaneio/expedição) | UI | NAO_IMPLEMENTADO | `src/pages/Romaneios.tsx:547-555` (Imprimir, Visualizar no Mapa, Compartilhar Rastreio sem onClick); `src/features/shipping/pages/ShippingPage.tsx:277-285` (3 itens sem onClick) | Remover ou ligar os 6 `DropdownMenuItem` | Baixo | N |
| 241 | P:5383 · G:290 | Cadastro de itens (paradas) no romaneio | UI | PARCIAL | Igual 233 (duplicata) | Igual 233 | Médio | N |
| 242 | P:5405 · G:291 | Índice único parcial de lote em romaneio_itens | Banco-tabela | NAO_IMPLEMENTADO | Igual 234 (duplicata) | Igual 234 | Médio | S (DDL) |
| 259 | P:5779 · G:308 | Restringir escrita em suppliers/reorder_suggestions/stock_alerts a admin/supervisor | Banco-RLS | NAO_IMPLEMENTADO | `20261121210700_SEC_rls_policies_suppliers_reorder_stock.sql:8-32` (`FOR ALL TO authenticated USING (true) WITH CHECK (true)`), sem migration posterior que troque; mitigado por GRANT só SELECT (`20261121090000_...sql:96-101`) exceto `UPDATE (status)` em reorder_suggestions (`20261126201000_...sql`) | Migration com policies por `has_role()` | Baixo | S (DDL) |
| 260 | P:5801 · G:309 | Declarar GRANT de escrita das 3 tabelas e fixar policy como camada | Banco-RLS/Doc | NAO_IMPLEMENTADO | Sem migration nem seção em `docs/agentes/banco.md` | Migration + doc | Baixo | S (DDL) |
| 262 | P:5845 · G:311 | Revogar privilégios do anon no schema public após ler ACL | Banco-RLS | PARCIAL | `20261126180000_SEC_revoke_anon_dml.sql:21` revoga DML por tabela; `20261124120000`/`20261129100000` revogam EXECUTE; SELECT de anon e `ALTER DEFAULT PRIVILEGES` de tabelas não tratados | Ler ACL efetivo (`select relname, relacl from pg_class where relnamespace='public'::regnamespace`) e revogar SELECT/default privileges | Médio | S (DDL) |
| 263 | P:5867 · G:312 | UPDATE de trocas_devolucoes só admin/supervisor com WITH CHECK | Banco-RLS | NAO_IMPLEMENTADO | Policies originais `20251220120926_create_trocas_devolucoes.sql` e `20260317222353_...sql:124`; nenhuma migration posterior | Migration recriando as 2 policies | Médio | S (DDL) |
| 264 | P:5889 · G:313 | Corrigir UPDATE irrestrito de recebimentos e triagens | Banco-RLS | NAO_IMPLEMENTADO | Só `20251220114459_create_recebimentos_table.sql` e `20251220114813_create_triagens_table.sql`; nada posterior | Migration com guarda de existência da tabela | Médio | S (DDL) |
| 266 | P:5933 · G:315 | Trocar EXISTS inline em user_roles por has_role() nas 12 policies de cadastros | Banco-RLS | NAO_IMPLEMENTADO | grep `has_role` em migrations 2026* para categorias/armazens/serial_numbers vazio | Migration recriando as 12 policies | Baixo | S (DDL) |
| 270 | P:6021 · G:319 | Policies/GRANT de shipments: DELETE admin e WITH CHECK por papel | Banco-RLS | NAO_IMPLEMENTADO | `20261121201000_QUAL01_carrier_track_shipments.sql:20-26` (`USING (true) WITH CHECK (true)`); grep `shipments_delete_admin` vazio | Migration | Médio | S (DDL) |
| 274 | P:6113 · G:326 | Remover tenant_id IS NULL do WITH CHECK da policy de user_roles | Banco-RLS | NAO_IMPLEMENTADO | `20261122150000_WMS9_fase3b_isola_user_roles.sql:24-36` (USING e WITH CHECK com `tenant_id IS NULL OR ... OR user_id = auth.uid()`); nenhuma redefinição posterior. Mitigado: `tenant_id` virou NOT NULL (`20261127090000_...sql:14-16`) | Recriar a policy sem `tenant_id IS NULL` e sem o atalho `user_id = auth.uid()` no WITH CHECK | Baixo | S (DDL) |
| 275 | P:6135 · G:327 | Gravar tenant_id explícito nas sugestões do reorder-check | Edge | NAO_IMPLEMENTADO | `supabase/functions/reorder-check/index.ts:45-66` monta a sugestão sem `tenant_id` e faz upsert `onConflict: "tenant_id,product_id"`; resultado do upsert não lido | Propagar `p.tenant_id` para a sugestão; checar `error` | Alto | N |
| 277 | P:6179 · G:329 | Exigir ponto de pedido > 0 no filtro do reorder-check | Edge | NAO_IMPLEMENTADO | `reorder-check/index.ts:34-36` (`current_stock <= (reorder_point ?? 0)` — produto sem ponto e sem estoque gera sugestão) | Filtrar `reorder_point > 0` | Médio | N |
| 280 | P:6245 · G:332 | Corrigir em AGENTS.md e github-ci.md a lista de gates do qa.yml | Doc | PARCIAL | `AGENTS.md` ("Qualidade e guardas") já diz 10 ✔; `docs/agentes/github-ci.md:53-59` ainda diz 6/7 bloqueantes e chama `i18n:hardcoded` e E2E smoke de informativos (errado frente a `qa.yml:205-215`) | Reescrever `github-ci.md:53-63` | Médio | N |
| 283 | P:6311 · G:335 | Persistir amostra, método e critério de aceite no laudo | Banco-tabela/Front | NAO_IMPLEMENTADO | `eventos_triagem` sem colunas de amostragem (`types.ts:1407-1419`); `FormularioTriagem.tsx:283-288` não envia `amostragem` (estado :93-96) | Migration + envio no submit | Médio | S (DDL) |
| 284 | P:6333 · G:336 | Trocar a fonte do reorder-check de products para produtos | Edge | NAO_IMPLEMENTADO | `reorder-check/index.ts:30-32` (`.from("products").select("*")`) | Ler `produtos` + `estoque_posicao` (como `stock-alert/index.ts:28`) | Alto | S (via 213) |
| 285 | P:6355 · G:337 | Aprovação de sugestão de reposição com GRANT UPDATE e ação na tela | Banco-RLS/UI | PARCIAL | `GRANT UPDATE (status)` em `20261126201000_AUT_reorder_status_grant.sql`; ação em `src/pages/admin/AutomacoesPage.tsx:179-189` ✔; **policy de UPDATE por papel não criada** (continua `FOR ALL USING (true)`, ver 259); update sem `.select`/`exigirLinhaAfetada` | Policy de UPDATE por `has_role` + confirmar linha afetada | Baixo | S (DDL) |
| 286 | P:6377 · G:338 | Filtrar user_roles pelo tenant efetivo antes de calcular o papel | Segurança/Front-lógica | NAO_IMPLEMENTADO | `src/services/authService.ts:61-67` (`select("role").eq("user_id", userId)` sem tenant) + `highestRole` (`src/utils/role.ts`); a policy permite ver os próprios papéis de todos os tenants (`20261122150000_...sql:28-31` `OR user_id = auth.uid()`) | Filtrar por `current_tenant_id()`/`effective_tenant_id()`; testes em `src/utils/tests/role.test.ts` | Alto | N |
| 287 | P:6399 · G:339 | Desagendar cron reorder-check-daily e fechar o endpoint | Banco-cron/Edge | PARCIAL | Endpoint fechado: `reorder-check/index.ts:5,11-12` (`exigirSessaoOuCron`) ✔; cron segue ativo (`ESTADO_ATUAL.md:34-35`, sem `cron.unschedule('reorder-check-daily')` em migrations) | Migration de unschedule (depende da decisão 213) | Médio | S (DDL) |
| 288 | P:6421 · G:340 | reorder-check: checar erros, filtrar ponto de pedido, tirar quantidades inventadas | Edge | NAO_IMPLEMENTADO | `reorder-check/index.ts:21-23,30-32` (erros ignorados), `:40-41` (`safety_stock || 10`, `avg_daily_sales || 5` inventados), `:60` (upsert sem ler erro) | Corrigir conforme o plano | Alto | N |
| 292 | P:6513 · G:347 | Impedir devolução duplicada do mesmo item (índice único parcial) | Banco-tabela | NAO_IMPLEMENTADO | Nenhum índice único em `trocas_devolucoes` (grep); `registrar_devolucao` (`20261205150000_F670_...sql:156-195`) não checa duplicata | Migration de índice parcial (depende de 179 para chave por item) | Alto | S (DDL) |
| 294 | P:6557 · G:349 | Checar erro das escritas nas 4 edges de maior risco | Edge | PARCIAL | cancel-order (`:41,62`), receiving-confirm (`:60-73,82-109`) ✔; queue-process delega/try; **reorder-check** continua sem checar (`:60-66`) | Corrigir reorder-check (288) | Médio | N |
| 298 | P:6653 · G:359 | Documentar funções com chamador e decidir destino das restantes | Doc | PARCIAL | `docs/agentes/edge-functions.md` (lista das 41 com chamador) + `scripts/edge-functions/decisao-edges.json` (247: mantem 90 · nao-publicada 118 · removido 29 · publica-por-design 10); destino no repo das 118+29 não decidido (80 cascas no repo) | Decisão do dono por grupo + remoção (138) | Médio | S |
| 300 | P:6701 · G:364 | Escolher endereço oficial de produção e desligar os outros | Infra/Deploy | PARCIAL | AGENTS.md "Serviços › Deploy": produção viva "NÃO VERIFICADO", escolha do dono; `cors.ts:9-14` mantém 5 origens | Decisão do dono; depois `cors.ts`, `docs/agentes/deploy.md`, `cd.yml` | Alto | S |

## Concluídos/obsoletos

- 132 — IMPLEMENTADO — src/features/shipping/hooks/useRomaneios.ts:128-142 chama shippingService.registrarEntrega (services/shippingService.ts:287-335, insert/update em comprovantes_entrega)
- 133 — IMPLEMENTADO — src/hooks/useInventarioCiclico/index.ts:234-262 (maybeSingle + recusa "Posição não faz parte deste ciclo"); teste __tests__/registrarContagem.test.ts:55-64
- 134 — IMPLEMENTADO — supabase/migrations/20261123100000_WMS_picking_rpc.sql:48-174 (FOR UPDATE, debita estoque_posicao, REVOKE/GRANT); aplicação em produção não verificada
- 135 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:131-141 (recebimento/conferencia/:id → ConferenciaRecebimento, admin/supervisor)
- 136 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:75-82 (triagem/:id → FormularioTriagem)
- 137 — IMPLEMENTADO — src/features/receiving/pages/RecebimentoPage.tsx:403 e :532; rota /recebimento/:id existe em wmsRoutes.tsx:119-129; Scanner.tsx:90
- 139 — IMPLEMENTADO — src/pages/Armazenamento.tsx:257-263 passa posicaoSelecionada.id; services/movimentacaoService.ts:56-66 resolve código→UUID
- 140 — IMPLEMENTADO — supabase/functions/_shared/rastreio.ts:21,53-66,98-100 (modo `indisponivel`, nada fabricado); carrier-track/index.ts:31-33 (responde 200 com modo, não 503 — variante aceita)
- 143 — IMPLEMENTADO — src/features/picking/services/pickingService.ts:58-73 (rpc concluir_tarefa_picking); pickingService.test.ts
- 144 — IMPLEMENTADO — docs/agentes/edge-functions.md:197-203 (147 sem deploy, lista)
- 145 — OBSOLETO — .qa-report/edge-stub-audit.md:7-8 ("cascas publicadas: 0"); scripts/edge-functions/decisao-edges.json (29 "removido" de produção, ex. alert-monitor) — stubs saíram de produção em vez de responder 501
- 150 — IMPLEMENTADO — src/features/shipping/pages/ShippingPage.tsx:111 e :313-314 (guarda total>0)
- 151 — IMPLEMENTADO — src/pages/Scanner.tsx:90-97 (/recebimento/:id, /triagem/:id, /estoque?posicao=)
- 152 — OBSOLETO — substituída pela RPC concluir_tarefa_picking que debita estoque_posicao (20261123100000_WMS_picking_rpc.sql:120-126) e é chamada em pickingService.ts:62
- 153 — IMPLEMENTADO — src/features/shipping/hooks/useRomaneios.ts:128-142 (try/catch, toast pt-BR, invalida ['romaneios'])
- 154 — IMPLEMENTADO — src/hooks/useInventarioCiclico/index.ts:16-31 (lê inventario_config.threshold_divergencia) e :265-270 (divergenciaExcedeTolerancia)
- 155 — IMPLEMENTADO — src/features/analytics/hooks/useCurvaABC.ts:85-118 (cortes 80/95 por giro) e :151-157 (paginado)
- 158 — IMPLEMENTADO — src/components/trocas/StatusBadge.tsx:14,40; WorkflowProgress.tsx:10; RegistroCard.tsx:26,38
- 159 — IMPLEMENTADO — README.md:31,35 batem com package.json:188-192 (Vite 6.4.6, Vitest 5.1.2, Tailwind 4.3.5)
- 161 — IMPLEMENTADO — src/features/shipping/services/shippingService.ts:31-52 (sincronizarEntregasRealizadas) chamada em :334; total_entregas gravado em :143
- 163 — IMPLEMENTADO — src/features/inventory/pages/EstoquePage.tsx:191-196 (searchParams.get("posicao"))
- 164 — IMPLEMENTADO — src/pages/Armazenamento.tsx:383 navega /pedidos/:id; rota em src/routes/featureRoutes.tsx:90
- 165 — IMPLEMENTADO — src/pages/InventarioCicloDetalhe.tsx (273 linhas) + src/routes/wmsRoutes.tsx:200-208; CicloCard via InventarioCiclico.tsx:183-184 (ver ressalva em 142)
- 166 — IMPLEMENTADO — src/features/shipping/services/shippingService.ts:58-62,74-80,114 (status do item vem do último comprovante)
- 167 — IMPLEMENTADO — src/components/inventario/InventarioConfigTab.tsx:84,180 + src/hooks/useInventarioConfig.ts; migration 20261130110000_UI_inventario_config_edicao.sql
- 168 — OBSOLETO — caminho de insert sem contagem prévia foi removido pela 133 (useInventarioCiclico/index.ts:255-262 recusa)
- 169 — IMPLEMENTADO — src/hooks/useABCAnalysis.ts e src/services/abcService.ts não existem mais
- 170 — IMPLEMENTADO — src/features/analytics/hooks/useCurvaABC.ts:278-282 (update produtos.curva_abc com erro tratado)
- 172 — IMPLEMENTADO — src/pages/Ondas.tsx:166-181 (vincula onda_id com .is("onda_id", null) e grava total_tarefas)
- 173 — IMPLEMENTADO — src/pages/Ondas.tsx:64-87 (progresso derivado de tarefas.onda_id/status)
- 175 — IMPLEMENTADO — supabase/migrations/20261202130000_SEC_move_stock_guarda_tenant_filial.sql:128 (ON CONFLICT (posicao_id, produto_id, lote_id)); também 20261128230000
- 176 — IMPLEMENTADO — supabase/migrations/20261202133000_WMS_transferir_estoque_upsert_e_colunas.sql:97-104 (product_id/from_location/to_location/user_id)
- 177 — IMPLEMENTADO — src/features/shipping/services/shippingService.ts:180-221 (confirmarRomaneio com guarda rascunho e total_entregas>0); botões Romaneios.tsx:515,617 e ShippingPage.tsx:337
- 178 — IMPLEMENTADO — supabase/functions/carrier-track/index.ts:35-85 (só rastreio real persiste; _shared/rastreio.ts:98-100)
- 183 — IMPLEMENTADO — supabase/migrations/20261202133000_WMS_transferir_estoque_upsert_e_colunas.sql:5-14 (UPDATE + IF NOT FOUND INSERT) — mas a função ficou inexecutável, ver 191
- 184 — IMPLEMENTADO — src/pages/IntegracaoTransportadoras.tsx:100,112 (consome data.mode)
- 185 — IMPLEMENTADO — supabase/functions/carrier-track/index.ts:12-13 (exigirSessao)
- 189 — IMPLEMENTADO — supabase/migrations/20261202130000_SEC_move_stock_guarda_tenant_filial.sql:128
- 190 — IMPLEMENTADO — supabase/migrations/20261202133000_WMS_transferir_estoque_upsert_e_colunas.sql:11-14,97-104
- 194 — IMPLEMENTADO — supabase/functions/_shared/alertas.ts:88-99 (ruptura atual<=0); stock-alert/index.ts:45
- 195 — IMPLEMENTADO — src/pages/AlertasInteligentes.tsx:167-173 (.in("status", statusDeOrigem) + exigirLinhaAfetada)
- 196 — IMPLEMENTADO — src/components/alertas/AlertasHistoricoTable.tsx:21,36 (ignorado) e :115-117 (fallback de severidade desconhecida)
- 197 — IMPLEMENTADO — supabase/functions/stock-alert/index.ts:41-42,81; _shared/alertas.ts:47-70 (ativo e threshold_valor)
- 198 — IMPLEMENTADO — src/hooks/usePutaway.ts:142-153 (tipo_evento "armazenamento", erro lançado)
- 199 — IMPLEMENTADO — src/hooks/useProdutividade.ts:110-137 (Promise.all com 3 consultas .in)
- 200 — IMPLEMENTADO — supabase/migrations/20261202134000_WMS_integridade_saldo_nao_negativo.sql:28-29 (+ registrado em scripts/db-audit/aplicar-pendentes.mjs:944)
- 201 — IMPLEMENTADO — supabase/migrations/20261202135000_WMS_ajustes_estoque_vocabulario.sql (aplicar-pendentes.mjs:962)
- 203 — IMPLEMENTADO — src/features/quality/types/index.ts:10; src/services/qualityService.ts:3,57
- 205 — IMPLEMENTADO — supabase/functions/_shared/erp.ts:101-102 (erpGet) e erpPost sem retry (:13)
- 206 — IMPLEMENTADO — supabase/migrations/20261202145000_WMS9_unique_por_tenant_core.sql:1-9,108-133
- 209 — IMPLEMENTADO — src/pages/AlertasInteligentes.tsx:97-99 (channel postgres_changes)
- 210 — IMPLEMENTADO — src/components/alertas/AlertasConfigTable.tsx:90-235 (podeEditar) + AlertasInteligentes.tsx:127,292; migration 20261130120000_UI_alertas_config_edicao.sql
- 211 — IMPLEMENTADO — src/components/notification/notificationHelpers.ts:17 (estoque_baixo em TIPOS_AVISO)
- 212 — IMPLEMENTADO — src/pages/Automacoes.tsx:131-140 (functions.invoke("stock-alert"))
- 218 — IMPLEMENTADO — supabase/functions/integration-sap/index.ts:82-84,112-114 (erpPost + idempotencyKey); integration-totvs/index.ts (4 usos de erpPost)
- 219 — IMPLEMENTADO — supabase/migrations/20261202146000_WMS9_unique_por_tenant_en.sql:1-10; reorder-check/index.ts:65 (onConflict tenant_id,product_id) — ver ressalva em 275
- 222 — OBSOLETO — decisão registrada: verify_jwt=false mantido com guarda no código (supabase/config.toml:13-22; decisao-edges.json carrier-track "exige sessao no proprio codigo"; AGENTS.md "Serviços")
- 223 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:389-407 (inventory e inventory/movements com ProtectedRoute admin/supervisor)
- 224 — IMPLEMENTADO — src/hooks/useInventoryCount.ts:23-37 (agregarContagensPorSku soma por SKU)
- 225 — IMPLEMENTADO — src/pages/inventory/InventoryPage.tsx:46-60 (Exportar → handleExportCSV; Nova Contagem → /inventario)
- 226 — IMPLEMENTADO — src/hooks/useAdjustments.ts:102-104,115-117
- 227 — IMPLEMENTADO — scripts/rls-fix-*.sql não existem mais
- 229 — IMPLEMENTADO — package.json:40-42 (db:*:local) + scripts/db-local.mjs
- 235 — IMPLEMENTADO — supabase/functions/carrier-track/index.ts:65-85 (current_status + checagem de erro)
- 237 — IMPLEMENTADO — src/features/shipping/services/shippingService.ts:247-285 (guarda de transição + .eq status); Romaneios.tsx:170,557-565; ShippingPage.tsx:95,286-291
- 239 — IMPLEMENTADO — src/features/shipping/services/shippingService.ts:74-80,114
- 240 — IMPLEMENTADO — src/features/shipping/hooks/useRomaneios.ts:128-142
- 243 — IMPLEMENTADO — grep "pausado
- 244 — IMPLEMENTADO — src/hooks/useInventarioCiclico/index.ts:127,136-139,185 (canTransition + data_inicio preservada)
- 245 — OBSOLETO — etapa 167 tornou a aba funcional (InventarioConfigTab.tsx:84,180); remover deixou de fazer sentido
- 246 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:389-407
- 247 — IMPLEMENTADO — src/hooks/useInventoryCount.ts:23-37
- 248 — OBSOLETO — etapa 225 ligou os botões (InventoryPage.tsx:46-60)
- 249 — IMPLEMENTADO — src/hooks/useAdjustments.ts:102-104,115-117
- 250 — IMPLEMENTADO — RPC concluir_tarefa_picking só fecha tarefa em andamento com FOR UPDATE (20261123100000_WMS_picking_rpc.sql:70-80); pickingService.ts:58-73
- 251 — IMPLEMENTADO — src/features/picking/pages/PickingPage.tsx:355 (disabled isUpdating); usePicking.ts:81
- 252 — IMPLEMENTADO — src/features/shipping/services/shippingService.ts:223-245 (.select("id") + erro); useRomaneios.ts:76-78 (onError)
- 253 — IMPLEMENTADO — supabase/migrations/20261202136000_WMS_aplicar_ajuste_estoque_delta.sql e 20261204090000_ajuste_estoque_delta_e_estorno.sql (aplicar-pendentes.mjs:975,1144)
- 254 — IMPLEMENTADO — supabase/migrations/20261204090100_lotes_produto_fk_restrict.sql (aplicar-pendentes.mjs:1157)
- 255 — IMPLEMENTADO — grep "delete" em src/services/productService.ts e "deleteProduto" em src/hooks/useProdutos.ts vazios
- 256 — IMPLEMENTADO — src/features/quality/pages/FormularioTriagem.tsx:138-141
- 257 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:75,131
- 258 — IMPLEMENTADO — src/components/layout/sidebar/sidebarNavData.ts:179 ("Recebimento e Conferência") e :197 (Painel do Triador)
- 261 — IMPLEMENTADO — scripts/rls-audit.mjs:8-16,113 (regressão de policy sem TO contra .rls-audit-baseline.json)
- 265 — IMPLEMENTADO — scripts/rls-audit.mjs:10,115 (UPDATE/ALL sem WITH CHECK)
- 267 — IMPLEMENTADO — src/services/ sem warehouseService/lotService/categoryService/customerService
- 268 — IMPLEMENTADO — src/services/stockService.ts removido
- 269 — IMPLEMENTADO — src/services/ sem analyticsService/stockService/locationService
- 271 — IMPLEMENTADO — supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:14-19 (predicado sem tenant_id is null + NOT NULL)
- 272 — IMPLEMENTADO — supabase/migrations/20261202147000_SEC_multi_warehouse_dashboard_por_tenant.sql (aplicar-pendentes.mjs:1071)
- 273 — IMPLEMENTADO — supabase/functions/stock-alert/index.ts:28,61-65; _shared/alertas.ts:94
- 276 — IMPLEMENTADO — src/features/quality/components/amostragemUtils.ts:25-28 + __tests__/amostragemUtils.test.ts
- 278 — IMPLEMENTADO — src/pages/admin/AutomacoesPage.tsx:154-167 lê reorder_suggestions; rota src/routes/adminRoutes.tsx:179; menu sidebarNavData.ts:270 (em /admin/automacoes, não em src/features/reposicao como o plano previa)
- 279 — IMPLEMENTADO — src/hooks/useInventarioCiclico/utils.ts (acuracidade) + commit 4ec5749
- 281 — IMPLEMENTADO — src/features/quality/pages/FormularioTriagem.tsx:25,253-266 (avaliarAmostragem barra Aprovar)
- 282 — IMPLEMENTADO — grep "Amostragem
- 289 — IMPLEMENTADO — src/hooks/useNotificacoes.ts:171,181,210,222 (if (error) throw)
- 290 — IMPLEMENTADO — src/pages/notifications/NotificationsPage.tsx:95-98,418; NotificacoesGlobais.tsx:17-20,69
- 291 — IMPLEMENTADO — src/services/movimentacaoService.ts:56-66; src/pages/Armazenamento.tsx:257-263
- 293 — IMPLEMENTADO — supabase/functions/cron-daily/index.ts:65-96 (status 500 com falhas); cron-weekly/index.ts:104
- 295 — IMPLEMENTADO — src/pages/Armazenamento.tsx:255-256 (sem produto lança), :262-266 toast só após sucesso, :319 caminho para /putaway
- 296 — IMPLEMENTADO — src/routes/wmsRoutes.tsx:75,119,131,200,252
- 297 — OBSOLETO — backend existe: src/pages/admin/SettingsPage.tsx:48-74 lê/grava system_settings (migration 20261123080000_WMS_system_settings.sql)
- 299 — IMPLEMENTADO — src/hooks/useNotificationOperations.ts:126,174-180

## Contradições e regressões

**No arquivo de progresso (`docs/qa/08-PROGRESSO-300-ETAPAS.md`)**
- IDs duplicados com marcação conflitante: 163 (`:207` [x] e `:208` [ ]), 172 (`:216` [x] e `:218` [ ]), 173 (`:217` [x] e `:219` [ ]), 244 (`:293` [ ] e `:294` [x]).
- Linhas coladas (falta quebra de linha): `:208` junta 163 e **164**; `:294` junta 244 e **245** — 164 e 245 não têm linha própria.
- **66 etapas feitas no código continuam `[ ]`**: 132-137, 139-140, 143, 150-151, 153-155, 158, 161, 165-167, 169-170, 175-178, 183-185, 189-190, 194-201, 203, 205-206, 209-212, 218-219, 223-225, 235, 237, 239-240, 246-247, 249, 252-254, 261, 265, 271-273, 278. Destaque: 253 e 254 entraram pelo PR #561 (`a00e77f`, "etapas 253 e 254") e seguem `[ ]`.
- Etapas fechadas como OBSOLETO (145, 152, 168, 222, 245, 248, 297) não têm registro de decisão no progresso.
- Seção "Achados novos encontrados durante a execução" (`:366-370`) está "(vazio)", embora a execução tenha produzido achados (ex.: F466-F471, F665-F670 viraram PRs em 04-05/12). Os achados abaixo (N1-N12) são desta auditoria.
- Commit `5be79ec`: as 19 etapas marcadas na faixa 250-299 **conferem** no HEAD; sem regressão.

**Doc × código**
- `docs/agentes/github-ci.md:53-59` diz 6 (ou 7) gates bloqueantes e chama `i18n:hardcoded` e E2E smoke de informativos; `qa.yml:205-215` tem 10 e os dois barram (o próprio AGENTS.md já corrigiu).
- `docs/agentes/banco.md:39` e `ESTADO_ATUAL.md:39` dizem **215** migrations; o repo tem **250**. As 35 posteriores não têm status de aplicação documentado.
- `.qa-report/edge-stub-audit.md` (versionado) diz 85 cascas/baseline 85 em 02/12; a execução de hoje dá 80, com 5 fora do baseline sem `--update`.
- `AGENTS.md` ("Serviços") diz que `migrate-helper` não existe e 247 funções — confere (`decisao-edges.json` tem 247); `edge-functions.md:197` 147 sem deploy = 118 nao-publicada + 29 removido — confere.
- Plano 183/190 dão `transferir_estoque` como corrigida, mas a soma das migrations `20260715150859:2` (REVOKE de authenticated) + `20261202133000:119-121` (GRANT só service_role) + guarda `auth.uid()` no corpo deixa a função sem chamador possível (ver N2).
- Plano 191 pedia service_role na edge; mesmo feito, `auth.uid()` seria nulo e a função abortaria — o plano precisa ser revisto, não só executado.

**Achados novos (N) encontrados nesta auditoria — candidatos à seção "Achados novos"**
- **N1 (Crítico)** — Ciclo de inventário nunca recebe linhas de contagem: `src/hooks/useInventarioCiclico/index.ts:70-96` só cria `inventario_ciclos`; nenhum INSERT em `inventario_contagens` em `src/` nem trigger em migrations (só a edge não publicada `supabase/functions/cycle-count/index.ts:174-177`). `InventarioCicloDetalhe.tsx:152-156` mostra "Nenhuma posição atribuída" e `registrarContagem` recusa (`index.ts:255-262`).
- **N2 (Alto)** — `transferir_estoque` inexecutável (ver Contradições). Sem chamador hoje (edge `inventory-transfer` não publicada), mas qualquer ligação futura falha.
- **N3 (Alto)** — `src/services/movimentacaoService.ts:84-95`: entrada sem lote faz `upsert` com `quantidade: input.quantidade` (valor absoluto) → **sobrescreve** o saldo existente em vez de somar; insert em `rastreamento_historico` (`:100-109`) sem checar erro. Alcançável por `Armazenamento.tsx:257-263` quando o item vem sem `loteId`.
- **N4 (Médio)** — `src/hooks/useGestaoTarefasPage.ts:99-101`: "Iniciar tarefa" só mostra toast, não grava nada.
- **N5 (Alto)** — `reorder-check/index.ts:45-66`: sugestão sem `tenant_id` com `onConflict: "tenant_id,product_id"`; com `tenant_id NOT NULL DEFAULT effective_tenant_id()` (`20261127090000`) e o fim do fallback de tenant (`20261205110000_SEC_effective_tenant_sem_fallback_F469.sql`), a chamada por cron/service_role pode falhar — e o erro do upsert é descartado. Medir: `select status, count(*) from reorder_suggestions group by 1;` + log da última execução.
- **N6 (Médio)** — `send-email-alert/index.ts:53`: remetente `onboarding@resend.dev` (domínio de teste do Resend) — em geral só entrega ao dono da conta Resend.
- **N7 (Médio)** — guard de cascas (`qa.yml:87-90`) não barra; relatório versionado desatualizado (ver acima).
- **N8 (Baixo)** — `_shared/cors.ts:9-17`: lista fixa com `localhost:5173/3000` em produção, sem `localhost:8080` (porta real do dev, `vite.config.ts:40`), e `compra-vibe-connect.lovable.app` (origem de outro app?).
- **N9 (Médio)** — `src/integrations/supabase/types.ts` mantido à mão: RPCs `pular_item_picking`, `registrar_devolucao`, `cancelar_tarefa_picking` ausentes; chamadas com `as any` escapam do typecheck.
- **N10 (Alto)** — `shippingService.criarRomaneio` (`:158-169`) grava itens sem `produto_id`/`lote_id`: inviabiliza 162, 234 e 242.
- **N11 (Baixo)** — `.qa-report/edge-stub-audit.md` é arquivo versionado que o script reescreve a cada execução local (rodar a auditoria suja a árvore).
- **N12 (Baixo)** — `ImportarNFDialog.tsx:105`: `.or(\`sku.eq.${produto.codigo},sku.eq.${produto.ean}\`)` interpola texto do XML no filtro PostgREST (vírgula/parêntese no código quebra ou altera o filtro).

**Memória do usuário:** não usada (as notas indexadas tratam só de Bitrix24, fora deste recorte).
