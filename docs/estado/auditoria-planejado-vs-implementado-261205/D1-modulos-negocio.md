# D1 — Funcionalidades de negócio planejadas × HEAD (a486f10, 05/12/2026)

## Resumo

**Fontes lidas:** ROADMAP.md (vencido, só como hipótese), docs/PLANO_MELHORIAS_2026.md, docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md, docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md, README.md, README_PT.md, CHANGELOG.md, docs/pendencias/_regras-de-negocio.md, docs/agentes/regras-dominio.md, docs/contexto/regras/manual/* (só README + template, sem regra), .lovable/analysis_report.md, docs/estado/EVIDENCIAS.md e as 24 auditorias de 29/11 em docs/estado/auditoria-funcionalidades/modulos/*.md. Verificação no código do HEAD: rotas (src/routes/*, App.tsx) → página → hook/service → edge/RPC → tabela/migration, mais um varredor das 247 edges (linhas, stub, decisão em scripts/edge-functions/decisao-edges.json, tabelas, RPCs, chamadores em src/, cron em migrations).

**Método:** reconferidos os 478 itens que estavam NÃO IMPLEMENTADO/PARCIAL em 29/11, mais 8 regras de negócio transversais (D1-RN-*). Os 173 itens IMPLEMENTADO de 29/11 foram reconferidos por amostragem de rota/página/serviço. Nenhuma regressão de item IMPLEMENTADO apareceu; as falhas novas estão em código novo (F670) e estão abaixo. Clone raso (50 commits): o diff contra 37217c6 (29/11) não está disponível, então tudo foi medido direto no HEAD. Nenhuma consulta à produção foi feita, então deploy, GRANT e dados ficam NAO_VERIFICAVEL quando citados.

**Total de itens avaliados:** 486 (478 herdados + 8 RN). Somados aos 173 já implementados em 29/11, o universo é 659.

| Status | Itens |
|---|---|
| NAO_IMPLEMENTADO | 69 |
| INICIADO | 29 |
| PARCIAL | 215 |
| COM_FALHA | 23 |
| IMPLEMENTADO | 115 |
| OBSOLETO | 20 |
| NAO_VERIFICAVEL | 15 |

**% concluído por módulo** = (IMPLEMENTADO em 29/11 + IMPLEMENTADO agora) / (total − OBSOLETO):

| Módulo | Impl. 29/11 | Reavaliados | IMPL agora | PARCIAL | INICIADO | NAO_IMPL | COM_FALHA | NV | OBSOLETO | % concluído |
|---|---|---|---|---|---|---|---|---|---|---|
| recebimento-nfe | 9 | 21 | 4 | 12 | 0 | 3 | 1 | 1 | 0 | 43% |
| triagem-qualidade | 5 | 15 | 2 | 6 | 2 | 3 | 0 | 0 | 2 | 39% |
| estoque-armazenamento | 23 | 37 | 16 | 12 | 4 | 4 | 0 | 1 | 0 | 65% |
| picking | 9 | 31 | 9 | 14 | 0 | 4 | 3 | 1 | 0 | 45% |
| ondas | 2 | 16 | 3 | 6 | 2 | 2 | 2 | 0 | 1 | 29% |
| expedicao-romaneio | 10 | 31 | 8 | 12 | 1 | 6 | 4 | 0 | 0 | 44% |
| trocas-devolucoes | 5 | 9 | 5 | 1 | 0 | 2 | 1 | 0 | 0 | 71% |
| inventario-ciclico | 5 | 11 | 2 | 4 | 0 | 3 | 1 | 0 | 1 | 47% |
| transportadoras-frete | 1 | 30 | 7 | 18 | 4 | 1 | 0 | 0 | 0 | 26% |
| scanner-etiquetas | 3 | 16 | 6 | 3 | 2 | 3 | 1 | 0 | 1 | 50% |
| relatorios-exportacao | 6 | 28 | 4 | 14 | 4 | 4 | 0 | 0 | 2 | 31% |
| dashboard-kpis | 8 | 28 | 8 | 5 | 0 | 5 | 9 | 0 | 1 | 46% |
| alertas-notificacoes | 18 | 31 | 10 | 14 | 3 | 0 | 1 | 1 | 2 | 60% |
| ia | 4 | 23 | 1 | 19 | 0 | 0 | 0 | 0 | 3 | 21% |
| integracoes-externas-erp-marketplace | 2 | 34 | 3 | 22 | 6 | 1 | 0 | 1 | 1 | 14% |
| api-publica | 12 | 28 | 2 | 14 | 0 | 2 | 0 | 8 | 2 | 37% |
| pagamentos-financeiro | 0 | 6 | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 67% |
| gamificacao | 11 | 16 | 9 | 5 | 0 | 1 | 0 | 1 | 0 | 74% |
| mapas-geo | 0 | 7 | 0 | 0 | 0 | 7 | 0 | 0 | 0 | 0% |
| multi-tenant | 21 | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 96% |
| plugins-sdk | 2 | 19 | 0 | 12 | 0 | 7 | 0 | 0 | 0 | 10% |
| pwa-mobile-offline | 17 | 19 | 1 | 7 | 0 | 9 | 0 | 1 | 1 | 51% |
| realtime | 0 | 9 | 0 | 4 | 0 | 2 | 0 | 0 | 3 | 0% |
| armazenamento-arquivos | 0 | 8 | 3 | 4 | 1 | 0 | 0 | 0 | 0 | 38% |

**Top 10 lacunas (impacto no negócio):**
1. **D1-INV-M3: inventário cíclico não conta nada.** Criar ciclo grava só `inventario_ciclos` (useInventarioCiclico/index.ts:80). Nenhum código, trigger ou migration cria `inventario_contagens`, e `registrarContagem` recusa com "Posição não faz parte deste ciclo" (:255-261). O único gerador de linhas é a edge `cycle-count`, que não tem chamador.
2. **F670 (a8d71f2): as 5 edges novas sempre falham.** São picking-skip, picking-cancel, wave-cancel, return-order e receiving-inspect. Elas criam o cliente com SERVICE_ROLE e chamam RPCs que abortam em `auth.uid() IS NULL` (20261205150000_F670_…sql:24,66,110,175,222). Também não têm chamador nem Zod e não estão publicadas.
3. **D1-DAS-M11: os KPIs operacionais mostram zero.** `metricas_operacionais` não tem escritor válido: calculate-kpis insere `tipo/valor`, colunas que não existem (index.ts:41-43), e filtra `ocupada` (:30). A KPIsPage lê essa tabela vazia.
4. **D1-EST-M31: aprovar uma movimentação não muda o estoque.** AprovacaoMovimentacoes.tsx:57-66 só troca o status, e nenhum fluxo cria a solicitação.
5. **D1-EXP-M7/M20/M21/M22: a entrega não tem comprovante.** Não há captura de assinatura, foto ou recebedor nem motivo de recusa, e não existem as ações "em rota" e "parcial" (RomaneioDetalhesDialog.tsx:142,150). Além disso, ShippingPage finaliza como entregue sem checar os itens (:75).
6. **D1-OND-M10/M13: ondas não fecham.** `tarefas.onda_id` nunca é gravado, então o progresso é sempre vazio. Não há ação de concluir ou cancelar a onda (Ondas.tsx:179), e wave-optimize usa a coluna `pedidos_ids` e o status `otimizada`, que não existem.
7. **D1-REC-M8/M6/M17: recebimento incompleto.** A conferência não é cega (o esperado aparece em ConferenciaRecebimento.tsx:508-514). O alerta de divergência ao fornecedor é só manual. Não há como cancelar um recebimento nem fluxo que grave `em_conferencia`.
8. **D1-API-M1/M2: LGPD sem exportação nem anonimização por titular.** Nenhuma edge ou RPC faz isso. Decisão do dono.
9. **D1-RN-01: o banco não impõe nenhuma transição de estado.** A máquina de estados só é usada no inventário (state-machines.ts × useInventarioCiclico/index.ts:8).
10. **D1-EXP-M10/M12 + D1-PIC-M22: botões e edges quebrados.** create-shipment e shipping-label inserem colunas que `shipments` não tem. O "Iniciar" de /tarefas só mostra um toast (useGestaoTarefasPage.ts:99-101). Há 144 edges que não são stub e não têm chamador em src/ nem cron. Parte delas é webhook ou integração externa legítima. Exemplos: picking-assign/confirm/optimize, generate-pick-list, wave-planning/release, demand-forecast e carrier-quote-correios.

## Itens não concluídos

| ID | Fonte (arquivo:linha) | Item planejado | Camada | Status | Evidência no HEAD | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| **recebimento-nfe** | | | | | | | | |
| D1-REC-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:282 | Edge function parse-cte (Parse de CT-e) (29/11: NÃO IMPLEMENTADO) | Edge | NAO_IMPLEMENTADO | cte-import/index.ts:1-35 é eco (GenericPayloadSchema); decisao-edges.json: cte-import=removido; parse-cte inexistente | Decidir: parse de CT-e (fast-xml-parser) gravando frete/transportadora ou registrar OBSOLETO; apagar fonte de cte-import | Baixo | S |
| D1-REC-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:271-274 | Edge functions receiving-cancel / receiving-inspect(ion) / receiving-reject (29/11: NÃO IMPLEMENTADO) | Edge | COM_FALHA | receiving-cancel/index.ts e receiving-reject/index.ts: stub eco (35 l.); receiving-inspect/index.ts chama rpc inspecionar_recebimento com cliente SERVICE_ROLE (sem Authorization) e a RPC aborta em `auth.uid() IS NULL` (20261205150000_F670_rpcs_picking_onda_devolucao.sql:222) | receiving-inspect: criar cliente com Authorization do chamador; cancel/reject: lógica real (status cancelado/divergencia em lotes) + chamador em ConferenciaRecebimento.tsx | Alto | N |
| D1-REC-M3 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para receiving (29/11: NÃO IMPLEMENTADO) | Edge | PARCIAL | _shared/schemas.ts tem ReceivingPutawaySchema (usado em receiving-putaway/index.ts:30); receiving-create/confirm ainda GenericPayloadSchema | Schema dedicado para receiving-create/confirm/cancel/reject | Baixo | N |
| D1-REC-M4 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145 | Story FornecedorCard (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0); FornecedorCard inexistente | Configurar Storybook ou registrar OBSOLETO | Baixo | S |
| D1-REC-M5 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145 | Story RecebimentoCard (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0); RecebimentoCard.tsx existe sem story | Idem | Baixo | S |
| D1-REC-M6 | docs/agentes/regras-dominio.md:9 ; README.md:18 ; README_PT.md:18 | Alerta(s) de divergência no recebimento (29/11: PARCIAL) | Front-lógica | PARCIAL | Conferência grava `divergencia` (ConferenciaRecebimento.tsx:188) mas não dispara alerta; alerta só manual em /divergencias (useDivergencias.ts:165-177 → alerta-divergencia-fornecedor, que agora envia e-mail via send-email-alert :159-190, F668) | Disparo automático na conclusão da conferência com divergência; RESEND_API_KEY em produção | Médio | N |
| D1-REC-M8 | README.md:18 ; README_PT.md:18 ; docs/agentes/regras-dominio.md:9 | Conferência cega no recebimento (29/11: PARCIAL) | Regra-negócio | PARCIAL | Conferente vê a quantidade esperada e o delta antes do submit (ConferenciaRecebimento.tsx:508-514): não é cega; modo cego só existe no putaway (Armazenamento.tsx:148) | Ocultar esperado até o submit em ConferenciaRecebimento.tsx; flag de conferência cega | Médio | N |
| D1-REC-M9 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:280 | Edge function process-nfe (Processar NF-e) (29/11: PARCIAL) | Edge | PARCIAL | nfe-process (nao-publicada, sem chamador) grava NF-e em `pagamentos` (index.ts:71-73) e gera chave com Math.random (:69) | Decidir se emissão de NF-e é escopo; senão OBSOLETO | Baixo | S |
| D1-REC-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:269-272 | Edge functions receiving-confirm / receiving-create / receiving-putaway (29/11: PARCIAL) | Edge | PARCIAL | receiving-create/confirm (nao-publicada, GenericPayloadSchema) e receiving-putaway (mantem, Zod, estoque_posicao) sem chamador em src/; fluxo real usa lotes direto | Ligar ou remover; hoje código morto | Baixo | N |
| D1-REC-M11 | docs/agentes/regras-dominio.md:19 | Enum Recebimento: aguardando → em_transito → recebido → em_conferencia → conferido, desvios divergencia/cancelado (29/11: PARCIAL) | Regra-negócio | PARCIAL | ENUM status_recebimento (20251220131737_…sql:2) + quarentena; transições só em src/lib/state-machines.ts:18-25, não usadas no recebimento nem impostas no banco | Validar transição (trigger ou canTransition no recebimento) | Médio | N |
| D1-REC-M12 | README.md:18 ; README_PT.md:18 | Importação de NF-e XML (29/11: PARCIAL) | Front-lógica | PARCIAL | ImportarNFDialog.tsx:64 parseia; grava nfe_documents com xml_content "" (:92) e nfe_items sem checar erro (:109-118) | Persistir XML; tratar erro de nfe_items; transação | Médio | N |
| D1-REC-M14 | docs/agentes/regras-dominio.md:9 | Recebimento por NF-e XML (29/11: PARCIAL) | Front-lógica | PARCIAL | /recebimento → RecebimentoPage.tsx com ImportarNFDialog; dois modelos convivem (lotes × receivings/nfe_documents), receivings sem escrita em src/ | Unificar modelo; edges receiving-* sem chamador | Médio | S |
| D1-REC-M15 | docs/estado/EVIDENCIAS.md:34-48 | Recebimento sem dados: receivings, receiving_items, purchase_orders (29/11: PARCIAL) | Banco-tabela | NAO_VERIFICAVEL | receivings/receiving_items/purchase_orders existem (20260522135907_…sql); src/ não escreve nelas (grep 0) | Medir: select count(*) from receivings, receiving_items, purchase_orders | Baixo | N |
| D1-REC-M16 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para NF-e (29/11: PARCIAL) | Edge | PARCIAL | NfeImportSchema/NfeProcessSchema/NfeActionSchema em _shared/schemas.ts:65; nfe-cancel/correct/distribution/manifest (35 l.) sem schema dedicado | Schema para as demais nfe-* | Baixo | N |
| D1-REC-M17 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:294 | Status de recebimento `cancelado` (29/11: PARCIAL) | UI | PARCIAL | Formulário oferece só aguardando/em_transito/recebido (FormFields.tsx:217-219); nenhuma ação de cancelar recebimento; receiving-cancel é stub | Ação cancelar recebimento (UI + RPC) | Médio | N |
| D1-REC-M18 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:291 | Status de recebimento `em_conferencia` (29/11: PARCIAL) | UI | PARCIAL | Nenhum fluxo grava em_conferencia (grep em src/features/receiving: só tipos/filtros) | Gravar em_conferencia ao abrir a conferência | Baixo | N |
| D1-REC-M19 | .lovable/analysis_report.md:34 | fast-xml-parser nas Edge Functions de NF-e (29/11: PARCIAL) | Edge | PARCIAL | fast-xml-parser só em nfe-import/index.ts (grep) | Usar parser nas demais nfe-* ou removê-las | Baixo | N |
| **triagem-qualidade** | | | | | | | | |
| D1-TRI-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:314 | Edge function quality-control (Controle de Qualidade) (29/11: NÃO IMPLEMENTADO) | Edge | NAO_IMPLEMENTADO | dir quality-control inexistente (regras-dominio.md:36 confirma); controle feito no cliente | Registrar OBSOLETO (capacidade no front) ou criar edge | Baixo | S |
| D1-TRI-M4 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:144 | Story TriagemCard (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0); TriagemCard.tsx existe | Storybook ou OBSOLETO | Baixo | S |
| D1-TRI-M5 | docs/estado/EVIDENCIAS.md:66 | Tabela sem consumidor: quality_inspections (29/11: NÃO IMPLEMENTADO) | Banco-tabela | NAO_IMPLEMENTADO | quality_inspections: 0 consumidores em src/ e edges (grep) | Usar ou dropar (decisão) | Baixo | S |
| D1-TRI-M6 | README.md:19 ; README_PT.md:19 ; docs/agentes/regras-dominio.md:10 | Amostragem ISO 2859-1 na triagem/qualidade (29/11: PARCIAL) | Regra-negócio | PARCIAL | amostragemUtils.ts:1-30 tabela AQL nível II/AQL 2,5 (ISO 2859-1 simplificada); AmostragemAutomatica usada em FormularioTriagem.tsx:622 | Outros níveis/AQL; tamanho do lote real | Médio | N |
| D1-TRI-M8 | docs/agentes/regras-dominio.md:34 | Edge function alert-quality existe (29/11: PARCIAL) | Edge | PARCIAL | alert-quality (51 l., mantem) sem chamador nem cron (crons só p/ alert-expiration, reorder-check, stock-alert, produtos-sync, relatorios-agendados-enviar) | Ler eventos_triagem e gravar alertas_historico; agendar | Baixo | N |
| D1-TRI-M9 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:313 | Edge function quality-inspection (Inspeção de Qualidade) (29/11: PARCIAL) | Edge | INICIADO | quality-inspection/index.ts: stub eco 35 l., nao-publicada | Implementar ou remover | Baixo | N |
| D1-TRI-M10 | docs/agentes/regras-dominio.md:33-34 | Edge function quality-inspection existe (29/11: PARCIAL) | Edge | INICIADO | idem item 9 (regras-dominio.md:35 afirma que "existe") | Idem | Baixo | N |
| D1-TRI-M11 | docs/agentes/regras-dominio.md:20 | Enum resultado de triagem: Aprovado / Reprovado / Parcial (29/11: PARCIAL) | Regra-negócio | PARCIAL | DB triagens.status aprovado\|ressalva\|reprovado (20251220114813_create_triagens_table.sql:17); tipos divergentes: types/triagem.ts:9 (aprovado_parcial) × features/quality/types/index.ts:10 (ressalva) | Unificar tipo; expor Parcial | Médio | N |
| D1-TRI-M12 | docs/agentes/regras-dominio.md:9-10 ; README.md:19 ; README_PT.md:19 | Foto(s) obrigatória(s) na triagem (29/11: PARCIAL) | Regra-negócio | PARCIAL | FotosLoteObrigatorias + bloqueio no submit (FormularioTriagem.tsx:268); sem validação no banco | Validar foto no servidor (trigger/RPC) | Médio | N |
| D1-TRI-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:322 | Resultado de triagem Parcial (29/11: PARCIAL) | UI | PARCIAL | handleSubmit só aceita "aprovado"\|"reprovado" (FormularioTriagem.tsx:247) | Resultado parcial/ressalva com quantidades | Médio | N |
| D1-TRI-M15 | README.md:19 ; README_PT.md:19 ; docs/agentes/regras-dominio.md:9 | Triagem cronometrada (29/11: PARCIAL) | Front-lógica | PARCIAL | TriagemTimer/useTriagemTimer (FormularioTriagem.tsx:66,72) e takt (:435-439); só data_fim persistido (:287) | Persistir duração real | Baixo | N |
| **estoque-armazenamento** | | | | | | | | |
| D1-EST-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:229 | Edge function stock-snapshot (Snapshot de Estoque) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | stock-snapshot inexistente; inventory-snapshot/index.ts 35 l. eco, nao-publicada | Snapshot real + cron ou OBSOLETO | Baixo | S |
| D1-EST-M2 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:140,144 | Stories Storybook (PosicaoCard, PosicaoGrid, NovaPosicaoDialog, PosicaoDetalhesDialog, WarehouseMap, LocationPicker) (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0) | Storybook ou OBSOLETO | Baixo | S |
| D1-EST-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:233 | Edge function abc-analysis (Análise ABC) (29/11: PARCIAL) | Edge | PARCIAL | abc-analysis (mantem, Zod, lotes) só chamada por SimulationPage (TSV); /curva-abc calcula no cliente | Ligar ou remover edge | Baixo | N |
| D1-EST-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:235 | Edge function safety-stock-calc (Estoque de Segurança) (29/11: PARCIAL) | Edge | PARCIAL | safety-stock (mantem, Zod, produtos/estoque_posicao) sem chamador/cron | Ligar à reposição ou UI | Baixo | N |
| D1-EST-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:232 | Edge function stock-movement (Movimentação Geral) (29/11: PARCIAL) | Edge | PARCIAL | stock-movement (308 l., mantem) sem chamador; front usa rpc move_stock (movimentacaoService.ts:70) | Ligar ou remover edge | Baixo | N |
| D1-EST-M11 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:230 | Edge function stock-reconcile (Reconciliação) (29/11: PARCIAL) | Edge | INICIADO | inventory-reconcile/index.ts 35 l. eco, nao-publicada; stock-reconcile inexistente | Implementar reconciliação ou OBSOLETO | Baixo | S |
| D1-EST-M12 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:226 | Edge function stock-release (Liberação de Estoque) (29/11: PARCIAL) | Edge | INICIADO | inventory-release e release-stock: stubs 35 l. nao-publicada | Implementar liberação de reserva | Médio | N |
| D1-EST-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:225 | Edge function stock-reserve (Reserva de Estoque) (29/11: PARCIAL) | Edge | PARCIAL | inventory-reserve real (item 3) sem chamador; reserve-stock stub | Chamar na criação de pedido | Médio | N |
| D1-EST-M15 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:231 | Edge function stock-valuation (Valoração de Estoque) (29/11: PARCIAL) | Edge | INICIADO | inventory-valuation stub 35 l.; report-valuation lê products sem custo | Valoração (custo) — falta coluna de custo | Médio | S |
| D1-EST-M16 | docs/ARCHITECTURE.md:75-79 | Leitura autenticada via useQuery(['estoque', filtros]) (29/11: PARCIAL) | Front-lógica | PARCIAL | useEstoque.ts:54 queryKey ["estoque-posicoes"] sem filtros | Filtros server-side na key | Baixo | N |
| D1-EST-M17 | docs/agentes/regras-dominio.md:10-11 ; README.md:20 ; README_PT.md:20 | Mapa de rack de 120 posições (29/11: PARCIAL) | UI | NAO_VERIFICAVEL | /ocupacao → OcupacaoVisual + RackView.tsx:20 (seções×níveis dinâmicos); "120 posições" sem respaldo | Medir: select count(*) from posicoes_estoque | Baixo | N |
| D1-EST-M18 | docs/estado/EVIDENCIAS.md:39-46 | Movimentação de estoque sem dados: stock_movements, lot_movements (29/11: PARCIAL) | Banco-tabela | PARCIAL | stock_movements tem 2 leitores em src/, lot_movements 0 (só lot-tracking edge); movimentação real vai para rastreamento_historico | Decidir tabela canônica | Baixo | S |
| D1-EST-M19 | docs/estado/EVIDENCIAS.md:39-45 | Putaway sem dados: putaway_orders (29/11: PARCIAL) | Banco-tabela | PARCIAL | putaway_orders: 0 uso em src/ (usePutaway.ts usa tarefas/estoque_posicao) | Decidir: usar ou dropar | Baixo | S |
| D1-EST-M22 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:115 | Schema Zod inventoryFormSchema.ts (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | src/lib/schemas/inventoryFormSchema.ts sem importador | Usar ou apagar | Baixo | N |
| D1-EST-M23 | docs/agentes/regras-dominio.md:12 ; README.md:20 ; README_PT.md:20 | Sugestão de endereçamento (putaway/slotting) (29/11: PARCIAL) | UI | PARCIAL | EndereçamentoAutomatico.tsx com ErrorState; confirmar não atômico | RPC atômica de confirmação | Baixo | N |
| D1-EST-M28 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:994 | Tabela regras_ponto_pedido (Regras de reposição) (29/11: PARCIAL) | Banco-tabela | NAO_IMPLEMENTADO | regras_ponto_pedido: 0 consumidor em src/ e edges (grep) | Usar na reposição ou dropar | Baixo | S |
| D1-EST-M29 | docs/estado/EVIDENCIAS.md:66 | Tabela sem consumidor: regras_ponto_pedido (29/11: PARCIAL) | Banco-tabela | NAO_IMPLEMENTADO | idem item 28 | idem | Baixo | S |
| D1-EST-M30 | docs/agentes/regras-dominio.md:42-43 ; docs/SOC2_GAP_ANALYSIS.md:117 | Tela/módulo de rastreabilidade (29/11: PARCIAL) | UI | PARCIAL | /rastreabilidade → pages/Rastreabilidade.tsx com ErrorState; limitado, sem paginação | Paginação; i18n | Baixo | N |
| D1-EST-M31 | docs/SOC2_GAP_ANALYSIS.md:118 | Workflow de aprovações (aprovacoes_movimentacao) (29/11: PARCIAL) | Front-lógica | PARCIAL | AprovacaoMovimentacoes.tsx:57-66 só atualiza status; nada cria solicitação nem aplica a decisão ao estoque | Criar solicitação no ajuste acima de limite + aplicar na aprovação | Alto | S |
| D1-EST-M33 | docs/ARCHITECTURE.md:81-82 | from('estoque').select().limit(500) (29/11: PARCIAL) | Doc | PARCIAL | docs/ARCHITECTURE.md:81-82 ainda "from(estoque).limit(500)" | Corrigir diagrama | Baixo | N |
| D1-EST-M34 | docs/ARCHITECTURE.md:120-121 | invalidateQueries(['estoque']) após mutação (29/11: PARCIAL) | Doc | PARCIAL | useEstoque.ts:31,35 invalida ["estoque-posicoes"]; doc diz ["estoque"] | Corrigir doc | Baixo | N |
| **picking** | | | | | | | | |
| D1-PIC-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:340 | Edge function picking-assign (Atribuir Picking) (29/11: NÃO IMPLEMENTADO) | Edge | PARCIAL | picking-assign usa tarefas/user_roles/profiles/audit_log (TSV, mantem); sem chamador; nenhuma tela atribui | UI de atribuição chamando a edge/RPC | Médio | N |
| D1-PIC-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:341,343,344,345 | Edge functions picking-batch / picking-cancel / picking-skip / picking-split (29/11: NÃO IMPLEMENTADO) | Edge | COM_FALHA | picking-batch/split: stubs 35 l.; picking-cancel/skip chamam RPCs com cliente SERVICE_ROLE e a RPC aborta em auth.uid() IS NULL (F670 sql:24,66) | Repassar Authorization; implementar batch/split; chamador na PickingPage | Alto | N |
| D1-PIC-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:243 | Estratégia de picking LIFO (29/11: NÃO IMPLEMENTADO) | Regra-negócio | NAO_IMPLEMENTADO | LIFO ausente da RPC e da edge (generate-pick-list ESTRATEGIAS=FIFO\|FEFO\|LOCATION :22); useLIFO sem consumidor | Decidir se LIFO é necessário | Baixo | S |
| D1-PIC-M7 | docs/ROADMAP.md:30 | Otimização automática de rotas de picking (29/11: NÃO IMPLEMENTADO) | Banco-cron | NAO_IMPLEMENTADO | nenhum cron/trigger chama picking-optimize/wave-optimize (grep functions/v1 nas migrations) | Disparo automático | Médio | N |
| D1-PIC-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:354 | Status de tarefa 'atribuida' (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | nenhum código grava status atribuida (grep); state-machines.ts:29-30 não usado pelo picking | Atribuição real | Médio | N |
| D1-PIC-M9 | docs/PLANO_MELHORIAS_2026.md:24 | 2-opt multi-start em `_shared/tsp.ts` (29/11: PARCIAL) | Edge | PARCIAL | _shared/tsp.ts twoOpt/optimizeRoute; consumidores picking-optimize/wave-optimize sem chamador | Ligar à UI | Médio | N |
| D1-PIC-M12 | docs/agentes/regras-dominio.md:49 | Consumo de lote FIFO, FEFO e LIFO (29/11: PARCIAL) | Regra-negócio | PARCIAL | FEFO/FIFO na RPC; LIFO ausente; useFIFO/useFEFO/useLIFO sem consumidor | LIFO ou apagar hooks | Baixo | N |
| D1-PIC-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:342 | Edge function picking-confirm (Confirmar Picking) (29/11: PARCIAL) | Edge | PARCIAL | picking-confirm usa tabelas reais (order_items, tarefas, eventos_picking, rastreamento_historico) mas sem chamador; UI usa RPC | Remover ou ligar | Baixo | N |
| D1-PIC-M14 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:347 | Edge function picking-list-generate (Gerar Lista de Picking) (29/11: PARCIAL) | Edge | PARCIAL | generate-pick-list (FIFO/FEFO, estoque_posicao, pick_orders) sem chamador | UI de geração de lista | Médio | N |
| D1-PIC-M15 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:346 | Edge function picking-route-optimize (Otimização de Rota) (29/11: PARCIAL) | Edge | PARCIAL | picking-optimize sem tabela de rotas (comentário :20) e sem chamador | Persistir rota em tarefas.rota; chamador | Médio | N |
| D1-PIC-M16 | docs/PLANO_MELHORIAS_2026.md:24 | Heurística Nearest Neighbor em _shared/tsp.ts (29/11: PARCIAL) | Edge | PARCIAL | nearestNeighbor em _shared/tsp.ts; só via edges sem chamador | idem | Baixo | N |
| D1-PIC-M17 | docs/PLANO_MELHORIAS_2026.md:24 | Métricas baseline vs. otimizado e ganho percentual na resposta (29/11: PARCIAL) | Edge | PARCIAL | wave-optimize ainda lê ondas_separacao.pedidos_ids (:39, coluna sem migration) e grava status "otimizada" (:88, fora do enum status_onda) | Corrigir colunas/enum | Médio | N |
| D1-PIC-M18 | README.md:21 ; README_PT.md:21 ; docs/agentes/regras-dominio.md:12 | Otimização de rota de picking TSP (Nearest Neighbor + 2-opt) (29/11: PARCIAL) | Edge | PARCIAL | TSP implementado e testado (deno test no CI) mas sem chamador | Ligar à UI | Médio | N |
| D1-PIC-M19 | docs/PLANO_MELHORIAS_2026.md:53; docs/ROADMAP.md:18 | Picking por voz (Web Speech API) (29/11: PARCIAL) | UI | PARCIAL | useSpeechRecognition usado na PickingPage; useSpeechSynthesis sem consumidor | Feedback por voz | Baixo | N |
| D1-PIC-M20 | docs/estado/EVIDENCIAS.md:37-45 | Picking sem dados: pick_orders, eventos_picking (29/11: PARCIAL) | Banco-tabela | NAO_VERIFICAVEL | pick_orders só escrita por generate-pick-list (sem chamador); eventos_picking por picking-confirm (sem chamador) | Medir count(*) em produção | Baixo | N |
| D1-PIC-M21 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:366 | Prioridade de tarefa 'urgente' (29/11: PARCIAL) | UI | PARCIAL | PickingPage.tsx:458 compara prioridade com "critica" (inexistente no enum; enum tem urgente) | Trocar por "urgente" | Baixo | N |
| D1-PIC-M22 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:332 | Página Lista de Tarefas (picking) (29/11: PARCIAL) | UI | COM_FALHA | /tarefas → GestaoTarefas; "Iniciar" só faz toast (useGestaoTarefasPage.ts:99-101) | Persistir início (RPC iniciar_tarefa) | Médio | N |
| D1-PIC-M23 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para picking (29/11: PARCIAL) | Edge | PARCIAL | PickingConfirmSchema/PickingAssignSchema/PickingOptimizeSchema existem; batch/split/cancel/skip sem schema | Schema e validação | Baixo | N |
| D1-PIC-M24 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:113 | Schema Zod pickingFormSchema.ts (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | src/lib/schemas/pickingFormSchema.ts sem importador | Usar ou apagar | Baixo | N |
| D1-PIC-M25 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:357 | Status de tarefa 'bloqueada' (29/11: PARCIAL) | UI | COM_FALHA | src/types/tarefas.ts:18,28 usa chave "bloqueado"; enum é bloqueada → label/cor quebram; sem ação de bloquear | Corrigir chave + ação | Baixo | N |
| D1-PIC-M26 | docs/PLANO_MELHORIAS_2026.md:24 | TSP integrado em `picking-optimize` (29/11: PARCIAL) | Edge | PARCIAL | picking-optimize com TSP, sem chamador | idem 15 | Baixo | N |
| D1-PIC-M27 | docs/agentes/edge-functions.md:78 | _shared/tsp.ts otimização de rota (29/11: PARCIAL) | Edge | PARCIAL | _shared/tsp.ts sem chamador de UI | idem | Baixo | N |
| **ondas** | | | | | | | | |
| D1-OND-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:377 | Componente Planejamento de Ondas (src/components/ondas/WavePlanning.tsx) (29/11: NÃO IMPLEMENTADO) | UI | PARCIAL | /ondas → pages/Ondas.tsx + components/ondas/NovoOndaDialog.tsx; WavePlanning inexistente | Planejamento (seleção de pedidos/otimização) | Médio | N |
| D1-OND-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:386 | Edge function wave-cancel (Cancelar Onda) (29/11: NÃO IMPLEMENTADO) | Edge | COM_FALHA | wave-cancel chama rpc cancelar_onda_separacao com cliente SERVICE_ROLE; RPC aborta em auth.uid() IS NULL (F670 sql:110); Ondas.tsx não oferece cancelar | Authorization do chamador + botão | Alto | N |
| D1-OND-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:387 | Edge function wave-merge (Mesclar Ondas) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | wave-merge stub 35 l. nao-publicada | Implementar ou remover | Baixo | N |
| D1-OND-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:388 | Edge function wave-split (Dividir Onda) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | wave-split stub 35 l. | Implementar ou remover | Baixo | N |
| D1-OND-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:389; docs/PLANO_MELHORIAS_2026.md:24 | Edge function wave-optimize (Otimizar Onda) com TSP de _shared/tsp.ts (29/11: PARCIAL) | Edge | COM_FALHA | wave-optimize lê pedidos_ids (:39) inexistente e grava status otimizada (:88) fora do enum | Corrigir esquema | Médio | N |
| D1-OND-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:384 | Edge function wave-plan (Planejar Onda) (29/11: PARCIAL) | Edge | PARCIAL | wave-planning usa tarefas/ondas_separacao (TSV, mantem) sem chamador | Ligar à UI | Médio | N |
| D1-OND-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:385 | Edge function wave-release (Liberar Onda) (29/11: PARCIAL) | Edge | PARCIAL | wave-release usa ondas_separacao/tarefas (TSV) sem chamador | Ligar | Médio | N |
| D1-OND-M9 | docs/agentes/regras-dominio.md:23 | Enum onda de picking: pendente/em_andamento/concluida/cancelada (29/11: PARCIAL) | Regra-negócio | PARCIAL | enum status_onda (20251216160741_…sql:2); UI só grava em_andamento (Ondas.tsx:179) | Concluir/cancelar onda | Médio | N |
| D1-OND-M10 | README.md:21 ; README_PT.md:21; docs/agentes/regras-dominio.md:12 | Gestão / picking por ondas (29/11: PARCIAL) | Front-lógica | PARCIAL | progresso por tarefas.onda_id, que nenhum código grava (grep) | Vincular tarefas à onda | Alto | N |
| D1-OND-M11 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para waves (29/11: PARCIAL) | Edge | NAO_IMPLEMENTADO | _shared/schemas.ts: WavePlanningSchema/WaveReleaseSchema existem; cancel/merge/split/optimize sem schema | Schemas restantes | Baixo | N |
| D1-OND-M12 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:117 | Schema Zod waveFormSchema.ts (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | waveFormSchema sem importador | Usar no NovoOndaDialog | Baixo | N |
| D1-OND-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:397-398 | Status de onda `concluida` e `cancelada` (29/11: PARCIAL) | UI | PARCIAL | nenhuma ação leva a concluida/cancelada; contador concluidas só lê (Ondas.tsx:78,153) | Ações + RPC com auth correta | Médio | N |
| **expedicao-romaneio** | | | | | | | | |
| D1-EXP-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:419 | Edge function proof-of-delivery (Comprovante de Entrega) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | proof-of-delivery inexistente; shipping-pod stub 35 l. | POD via comprovantes_entrega (já existe no front) — remover stub | Baixo | N |
| D1-EXP-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:422 | Edge function shipment-cancel (Cancelar Embarque) (29/11: NÃO IMPLEMENTADO) | Edge | PARCIAL | shipping-cancel stub; carrier-cancel só ecoa (index.ts:30-45); cancelamento de romaneio existe no front (Romaneios.tsx:170) | Cancelar na transportadora | Baixo | N |
| D1-EXP-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:409 | Página Detalhe de Romaneio (29/11: NÃO IMPLEMENTADO) | UI | PARCIAL | detalhe é dialog (RomaneioDetalhesDialog.tsx), sem rota | Opcional: rota /romaneios/:id | Baixo | N |
| D1-EXP-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:444 | Status de entrega `reagendado` (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | RomaneioDetalhesDialog.tsx:142,150 só Entregue/Recusado | Ação reagendar | Médio | N |
| D1-EXP-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:410 | Componente Comprovante de Entrega (29/11: PARCIAL) | UI | PARCIAL | registrarEntrega grava comprovantes_entrega (shippingService.ts:33) mas dialog não coleta recebedor/assinatura/foto (finalizarEntrega :64 sem dados) | Captura de assinatura/foto/recebedor | Alto | N |
| D1-EXP-M8 | README.md:22 ; README_PT.md:22 ; docs/agentes/regras-dominio.md:13 | Comprovante de entrega (POD) na expedição (29/11: PARCIAL) | UI | PARCIAL | idem item 7 | idem | Alto | N |
| D1-EXP-M9 | docs/PLANO_MELHORIAS_2026.md:43 | Correção de tipo: romaneios/trocas_devolucoes sem Record<string, any> (29/11: PARCIAL) | Front-lógica | PARCIAL | useTrocasDevolucoes.ts:143 Record<string, any>; shippingService.ts 2 any | Tipar | Baixo | N |
| D1-EXP-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:416 | Edge function shipment-create (Criar Embarque) (29/11: PARCIAL) | Edge | COM_FALHA | create-shipment insere order_id/shipped_at (:27-32) que shipments não tem (20261121201000_QUAL01_…sql:3-12) | Alinhar schema | Baixo | N |
| D1-EXP-M12 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:417 | Edge function shipping-label (Gerar Etiqueta de Envio) (29/11: PARCIAL) | Edge | COM_FALHA | shipping-label insere order_id (:66-67) inexistente em shipments; nao-publicada | Alinhar ou remover | Baixo | N |
| D1-EXP-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:418 | Edge function shipping-manifest (Gerar Manifesto) (29/11: PARCIAL) | Edge | PARCIAL | shipping-manifest deixou de usar shipping_manifests (comentário :12-13), mantem, sem chamador | Chamador/tela de manifesto | Baixo | N |
| D1-EXP-M15 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para packing (29/11: PARCIAL) | Edge | PARCIAL | PackingActionSchema/PackingStartSchema; packing-repack/split stubs | Schemas+lógica | Baixo | N |
| D1-EXP-M16 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para shipping (29/11: PARCIAL) | Edge | PARCIAL | ShippingManifestSchema/CreateShipmentSchema; shipping-pod/rate/cancel stubs | idem | Baixo | N |
| D1-EXP-M17 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:114 | Schema Zod packingFormSchema.ts (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | packingFormSchema sem importador | Usar ou apagar | Baixo | N |
| D1-EXP-M18 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:116 | Schema Zod shipmentFormSchema.ts (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | shipmentFormSchema sem importador | Usar ou apagar | Baixo | N |
| D1-EXP-M20 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:442 | Status de entrega `recusado` (29/11: PARCIAL) | UI | PARCIAL | botão Recusado sem motivo (RomaneioDetalhesDialog.tsx:150) | Capturar motivo_recusa | Médio | N |
| D1-EXP-M21 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:440 | Status de entrega em_rota (29/11: PARCIAL) | UI | NAO_IMPLEMENTADO | nenhuma ação grava em_rota (só label :36) | Ação saída em rota | Médio | N |
| D1-EXP-M22 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:443 | Status de entrega parcial (29/11: PARCIAL) | UI | NAO_IMPLEMENTADO | nenhuma ação grava parcial no item (label :39) | Ação entrega parcial | Médio | N |
| D1-EXP-M24 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:431 | Status de romaneio `entregue` (29/11: PARCIAL) | Regra-negócio | PARCIAL | ShippingPage finaliza como entregue sem checar itens (ShippingPage.tsx:75) | Só entregar com todos os itens entregues | Médio | N |
| D1-EXP-M25 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:432 | Status de romaneio `parcial` (29/11: PARCIAL) | Regra-negócio | NAO_IMPLEMENTADO | nenhum caminho grava romaneio parcial | Derivar parcial dos itens | Médio | N |
| D1-EXP-M26 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:980 | Tabela comprovantes_entrega (Comprovantes de entrega) (29/11: PARCIAL) | Banco-tabela | PARCIAL | comprovantes_entrega gravada; assinatura/foto nunca preenchidas/exibidas | Captura + exibição | Médio | N |
| D1-EXP-M28 | docs/estado/EVIDENCIAS.md:149 | create-shipment usa shipments inexistente (29/11: PARCIAL) | Edge | COM_FALHA | shipments existe mas sem as colunas usadas por create-shipment | ver item 10 | Baixo | N |
| D1-EXP-M29 | .qa-report/execucao-final.md:29 | romaneio_itens legível por operador (intencional) (29/11: PARCIAL) | Banco-RLS | PARCIAL | policy SELECT romaneio_itens sem papel operador (20260404161033_…sql:20-33) | Decidir se operador lê | Baixo | S |
| D1-EXP-M30 | docs/estado/EVIDENCIAS.md:176 | shipping-label usa shipments inexistente (29/11: PARCIAL) | Edge | COM_FALHA | shipping-label colunas incompatíveis | ver item 12 | Baixo | N |
| **trocas-devolucoes** | | | | | | | | |
| D1-TRO-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:680 | Edge Function credit-management (29/11: NÃO IMPLEMENTADO) | Edge | NAO_IMPLEMENTADO | credit-management inexistente; nenhuma gestão de crédito | Decidir escopo de crédito | Médio | S |
| D1-TRO-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:678-679 | Edge Functions return-order-create e return-process (29/11: NÃO IMPLEMENTADO) | Edge | COM_FALHA | return-order chama rpc registrar_devolucao com cliente SERVICE_ROLE; RPC aborta em auth.uid() IS NULL (F670 sql:175); sem chamador (UI grava direto) | Authorization ou remover edge | Médio | N |
| D1-TRO-M4 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145 | Story TrocaCard (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0); TrocaCard inexistente | Storybook ou OBSOLETO | Baixo | S |
| D1-TRO-M9 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:984 | Tabela trocas_devolucoes (Registros de TD) (29/11: PARCIAL) | Banco-RLS | PARCIAL | trocas_devolucoes com RLS; sem policy DELETE; justificativa de recusa só no front | CHECK/RPC exigindo motivo ao recusar | Baixo | N |
| **inventario-ciclico** | | | | | | | | |
| D1-INV-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:479 | Edge function cycle-count (Contagem Cíclica) (29/11: NÃO IMPLEMENTADO) | Edge | PARCIAL | cycle-count reescrita (202 l., grava inventario_contagens :175) mas sem chamador em src/ | Ligar ao fluxo (é o único gerador de linhas de contagem) | Alto | N |
| D1-INV-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:473 | Componente de Execução de Contagem (ContagemExecution.tsx) (29/11: PARCIAL) | Front-lógica | COM_FALHA | InventarioCicloDetalhe.tsx:48 lista inventario_contagens, mas nenhum código cria as linhas (criarCiclo insere só inventario_ciclos :80; sem trigger/INSERT em migrations); registrarContagem recusa "Posição não faz parte deste ciclo" (index.ts:255-261) | Gerar contagens pendentes ao iniciar ciclo (RPC ou chamar cycle-count) | Crítico | N |
| D1-INV-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:472 | Página de Gestão de Inventário (Inventario.tsx) (29/11: PARCIAL) | UI | PARCIAL | /inventario → pages/InventarioCiclico.tsx; erro do hook não exibido | Estado de erro e refetch | Baixo | N |
| D1-INV-M5 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:118 | Schema Zod cycleCountFormSchema.ts (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | cycleCountFormSchema sem importador | Usar ou apagar | Baixo | N |
| D1-INV-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:489 | Status de ciclo de inventário: cancelado (29/11: PARCIAL) | UI | NAO_IMPLEMENTADO | sem cancelarCiclo no hook (funções: criar/iniciar/finalizar/registrar/delete) | Cancelar ciclo | Baixo | N |
| D1-INV-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:497-498 | Status de contagem: concluido e divergencia (29/11: PARCIAL) | Regra-negócio | PARCIAL | divergência com tolerância (index.ts:264-270), mas só se a linha existir (ver item 3) | idem 3 | Alto | N |
| D1-INV-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:495-496 | Status de contagem: pendente e em_andamento (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | nada grava contagem pendente/em_andamento | idem 3 | Alto | N |
| D1-INV-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:982 | Tabela inventario_contagens (Contagens de inventário) (29/11: PARCIAL) | Banco-RLS | PARCIAL | inventario_contagens com RLS; sem INSERT por nenhum fluxo | idem 3 | Médio | N |
| **transportadoras-frete** | | | | | | | | |
| D1-TRA-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:458 | Edge function carrier-booking (Booking de Transporte) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | carrier-book valida CarrierBookSchema e só ecoa (index.ts:30-39) | Booking real ou OBSOLETO | Baixo | S |
| D1-TRA-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:459 | Edge function carrier-cancel (Cancelar Transporte) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | carrier-cancel só ecoa (:33-45) | idem | Baixo | S |
| D1-TRA-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:454 | Edge function carrier-integration (Integração Transportadora) (29/11: NÃO IMPLEMENTADO) | Edge | NAO_IMPLEMENTADO | carrier-integration inexistente | OBSOLETO (integration-correios cobre) | Baixo | S |
| D1-TRA-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:462 | Edge function carrier-rates-cache (Cache de Tarifas) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | carrier-rates-cache só ecoa | Cache real | Baixo | N |
| D1-TRA-M6 | docs/PLANO_MELHORIAS_2026.md:18 | Cliente compartilhado Correios _shared/correios.ts (29/11: PARCIAL) | Edge | PARCIAL | _shared/correios.ts usado por carrier-track (chamado) e carrier-quote-correios/integration-correios (sem chamador) | Cotação na UI | Médio | N |
| D1-TRA-M7 | docs/PLANO_MELHORIAS_2026.md:18 | Correios Prazo v1 (29/11: PARCIAL) | Edge | PARCIAL | Prazo só via carrier-quote-correios sem chamador | idem | Médio | N |
| D1-TRA-M8 | docs/PLANO_MELHORIAS_2026.md:18 | Correios Prepostagem v2 (29/11: PARCIAL) | Edge | PARCIAL | prepostagem em integration-correios (nao-publicada, sem chamador) | Publicar + UI | Médio | S |
| D1-TRA-M9 | docs/PLANO_MELHORIAS_2026.md:18 | Correios Preço v1 (29/11: PARCIAL) | Edge | PARCIAL | Preço v1 sem chamador | Cotação na expedição | Médio | N |
| D1-TRA-M11 | docs/PLANO_MELHORIAS_2026.md:18 | Correios: autenticação v1 com cache de token (29/11: PARCIAL) | Edge | PARCIAL | token cache em _shared/correios.ts sem teste | Teste | Baixo | N |
| D1-TRA-M12 | docs/PLANO_MELHORIAS_2026.md:18 | Correios: fallback para simulação sem CORREIOS_USER/CORREIOS_TOKEN com mode real/simulated (29/11: PARCIAL) | Edge | PARCIAL | fallback simulado; prazo com Math.random | Remover aleatoriedade | Baixo | N |
| D1-TRA-M13 | docs/PLANO_MELHORIAS_2026.md:18 | Correios: retry automático em 401 (29/11: PARCIAL) | Edge | PARCIAL | retry 401 sem teste | Teste | Baixo | N |
| D1-TRA-M14 | README.md:22 ; README_PT.md:22 ; docs/PLUGIN_SDK.md:19 ; docs/agentes/regras-dominio.md:13 | Cotação/rastreio Correios na expedição (carrier-quote-correios, integration-correios, exemplo do SDK) (29/11: PARCIAL) | UI | PARCIAL | rastreio plugado; cotação não chamada por nenhuma tela | Cotação na expedição | Médio | N |
| D1-TRA-M15 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:455 | Edge function carrier-quote (Cotação de Frete) (29/11: PARCIAL) | Edge | PARCIAL | carrier-quote preço por multiplicadores fixos (index.ts:25-37) | Usar Correios/Jadlog reais | Médio | N |
| D1-TRA-M17 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:461 | Edge function carrier-webhook (Webhook de Transportadora) (29/11: PARCIAL) | Edge | INICIADO | carrier-webhooks só ecoa; shipping-track-webhook nao-publicada | Persistir eventos | Médio | N |
| D1-TRA-M18 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:456 | Edge function correios-quote (Cotação Correios) (29/11: PARCIAL) | Edge | PARCIAL | carrier-quote-correios sem chamador | idem 14 | Médio | N |
| D1-TRA-M19 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:420 | Edge function freight-calculate (Cálculo de Frete) (29/11: PARCIAL) | Edge | PARCIAL | calculate-shipping (mantem) sem chamador; freight-calculate inexistente | Ligar | Baixo | N |
| D1-TRA-M20 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:457 | Edge function jadlog-quote (Cotação Jadlog) (29/11: PARCIAL) | Edge | PARCIAL | carrier-quote-jadlog (56 l.) sem chamador | Ligar | Baixo | N |
| D1-TRA-M21 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:1040-1049 | Enum tipo_evento_rastreamento: valores sem gravador (carregamento, conferencia, conferencia_expedicao, entrega, reserva, triagem_fim, triagem_inicio) (29/11: PARCIAL) | Regra-negócio | PARCIAL | só separacao (WMS_picking_rpc.sql:156) e alguns tipos gravam rastreamento_historico; carregamento/conferencia_expedicao/entrega/reserva/triagem_* sem gravador | Gravar elos da cadeia de custódia | Médio | N |
| D1-TRA-M22 | .qa-report/simulacao-preventiva.md:23 | Integração Correios (P1) (29/11: PARCIAL) | Edge | PARCIAL | ver itens 6-14 | — | Médio | N |
| D1-TRA-M23 | docs/ROADMAP.md:11 | Integração completa com Correios API (29/11: PARCIAL) | Edge | PARCIAL | integração Correios parcial (só rastreio) | — | Médio | N |
| D1-TRA-M26 | docs/agentes/edge-functions.md:75 | _shared/correios.ts integração Correios (29/11: PARCIAL) | Edge | PARCIAL | quote() de correios.ts não exercitado | idem 14 | Médio | N |
| D1-TRA-M27 | docs/PLANO_MELHORIAS_2026.md:18 | carrier-quote-correios refatorada para usar _shared/correios.ts (29/11: PARCIAL) | Edge | PARCIAL | carrier-quote-correios refatorada, sem chamador | idem | Médio | N |
| D1-TRA-M30 | docs/PLANO_MELHORIAS_2026.md:18 | integration-correios com nova ação prepostagem (29/11: PARCIAL) | Edge | PARCIAL | integration-correios nao-publicada, sem chamador | Publicar+UI | Médio | S |
| **scanner-etiquetas** | | | | | | | | |
| D1-SCA-M1 | docs/estado/EVIDENCIAS.md:390-392 | @zxing/library@0.23.0 exige node >=24 vs CI node 22 (29/11: NÃO IMPLEMENTADO) | CI | COM_FALHA | package-lock.json: @zxing/library engines node ">= 24.0.0"; ci.yml:21,64 e cd.yml:31 usam node 22 | Fixar versão compatível ou subir CI p/ 24 | Médio | N |
| D1-SCA-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:511 | Componente Geração de QR Code (QRCodeGenerator.tsx) (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | QRCodeGenerator inexistente; display/QRCode.tsx (qrcode.react) sem consumidor | Componente único ou apagar | Baixo | N |
| D1-SCA-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:528 | Edge function validate-ean (Validar EAN) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | validate-ean stub 35 l. | Validar dígito EAN no front/edge | Baixo | N |
| D1-SCA-M7 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:144 | Story ScannerButton (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0) | Storybook ou OBSOLETO | Baixo | S |
| D1-SCA-M8 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:79 | Teste Display QRCode (29/11: NÃO IMPLEMENTADO) | CI | NAO_IMPLEMENTADO | QRCode.test.tsx inexistente | Teste | Baixo | N |
| D1-SCA-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:520 | Dependência jsbarcode ^3.11.6 (Geração de Barcode) (29/11: PARCIAL) | UI | PARCIAL | jsbarcode só em components/wms/BarcodeDisplay.tsx, sem consumidor | Usar nas etiquetas ou remover dep | Baixo | N |
| D1-SCA-M11 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:522 | Dependência qrcode.react (QR Code React) (29/11: PARCIAL) | UI | PARCIAL | qrcode.react só em display/QRCode.tsx sem consumidor; etiquetas usam qrcode | Remover dep | Baixo | N |
| D1-SCA-M12 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:529 | Edge function generate-barcode (Gerar Código de Barras) (29/11: PARCIAL) | Edge | INICIADO | generate-barcode 34 l., removido de produção | Apagar fonte | Baixo | N |
| D1-SCA-M16 | docs/estado/EVIDENCIAS.md:163 | label-print usa shipments inexistente (29/11: PARCIAL) | Edge | PARCIAL | label-print (nao-publicada) lê shipments com colunas inexistentes | Alinhar ou remover | Baixo | N |
| **relatorios-exportacao** | | | | | | | | |
| D1-REL-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:644 | Biblioteca pdf-lib (manipulação de PDF) (29/11: NÃO IMPLEMENTADO) | Doc | PARCIAL | pdf-lib declarado (^1.17.1) e 0 imports em src/ | Remover dep | Baixo | N |
| D1-REL-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:652 | Edge Function export-pdf (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | export-pdf 34 l., removido de produção | Apagar fonte | Baixo | N |
| D1-REL-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:654 | Edge Function export-products (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | export-products 34 l., removido | Apagar fonte | Baixo | N |
| D1-REL-M7 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145 | Story RelatorioCard (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0) | Storybook ou OBSOLETO | Baixo | S |
| D1-REL-M8 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:62 | Teste reportWorker.test.ts (29/11: NÃO IMPLEMENTADO) | CI | NAO_IMPLEMENTADO | src/workers inexistente | — | Baixo | N |
| D1-REL-M9 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:100 | Testes Print: PrintFooter, PrintHeader, PrintLayout, PrintPreview (29/11: NÃO IMPLEMENTADO) | CI | NAO_IMPLEMENTADO | testes Print* inexistentes | — | Baixo | N |
| D1-REL-M10 | docs/PLANO_MELHORIAS_2026.md:54 | Builder de relatórios personalizáveis (drag-and-drop) (29/11: PARCIAL) | UI | NAO_IMPLEMENTADO | sem builder drag-and-drop | Construtor de relatórios | Médio | S |
| D1-REL-M12 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:658 | Edge Function accuracy-report (29/11: PARCIAL) | Edge | PARCIAL | report-inventory-accuracy nao-publicada, sem chamador | Ligar ou remover | Baixo | N |
| D1-REL-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:655 | Edge Function daily-report (29/11: PARCIAL) | Edge | PARCIAL | report-daily nao-publicada, sem cron | idem | Baixo | N |
| D1-REL-M14 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:653 | Edge Function generate-danfe (29/11: PARCIAL) | Edge | PARCIAL | danfe-generate (removido de produção, usa nfe_documents) | Decidir DANFE | Baixo | S |
| D1-REL-M15 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:651 | Edge Function generate-excel (29/11: PARCIAL) | Edge | INICIADO | generate-excel removido de produção (33 l.) | Apagar fonte | Baixo | N |
| D1-REL-M16 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:960 | Edge Function import-csv (Importar CSV) (29/11: PARCIAL) | Edge | INICIADO | import-csv removido (35 l.); importação real no front (F128, f90074b) | Apagar fonte | Baixo | N |
| D1-REL-M17 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:657 | Edge Function monthly-report (29/11: PARCIAL) | Edge | PARCIAL | report-monthly nao-publicada | idem 13 | Baixo | N |
| D1-REL-M18 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:659 | Edge Function performance-report (29/11: PARCIAL) | Edge | PARCIAL | report-picking-performance nao-publicada | idem | Baixo | N |
| D1-REL-M19 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:660 | Edge Function supplier-report (Relatório de Fornecedores) (29/11: PARCIAL) | Edge | PARCIAL | report-supplier-performance nao-publicada; /fornecedores usa RelatorioFornecedores.tsx | idem | Baixo | N |
| D1-REL-M20 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:661 | Edge Function turnover-report (Relatório de Giro) (29/11: PARCIAL) | Edge | PARCIAL | report-turnover nao-publicada | idem | Baixo | N |
| D1-REL-M21 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:656 | Edge Function weekly-report (Relatório Semanal) (29/11: PARCIAL) | Edge | PARCIAL | report-weekly nao-publicada | idem | Baixo | N |
| D1-REL-M22 | docs/agentes/regras-dominio.md:47 | Edge function abc-analysis (29/11: PARCIAL) | Edge | PARCIAL | abc-analysis só SimulationPage | idem | Baixo | N |
| D1-REL-M25 | docs/ROADMAP.md:19 | Relatórios personalizáveis (29/11: PARCIAL) | UI | PARCIAL | /relatorios sem construtor de colunas/métricas | idem 10 | Médio | S |
| D1-REL-M26 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para imports (29/11: PARCIAL) | Edge | PARCIAL | ImportCsvSchema/ImportProductsSchema; edges sem import real | — | Baixo | N |
| D1-REL-M27 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para reports (29/11: PARCIAL) | Edge | PARCIAL | ReportRangeSchema; scheduler-reports stub | — | Baixo | N |
| D1-REL-M28 | docs/estado/EVIDENCIAS.md:153 | generate-pdf-report usa recebimentos inexistente (29/11: PARCIAL) | Edge | PARCIAL | generate-pdf-report usa receivings (existe) mas devolve JSON base64; nao-publicada | PDF real ou remover | Baixo | N |
| **dashboard-kpis** | | | | | | | | |
| D1-DAS-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:181 | Componente PerformanceChart (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | PerformanceChart inexistente | Gráfico de performance | Baixo | N |
| D1-DAS-M4 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:128 | Stories Storybook KPICard, MenuButton, ProgressRing, QuickActionButton (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0) | Storybook ou OBSOLETO | Baixo | S |
| D1-DAS-M5 | .lovable/plan.md:15 | Arquitetura feature-first do módulo Dashboard (29/11: PARCIAL) | UI | PARCIAL | 3 dashboards: / (features/dashboard), /dashboard (pages/Dashboard), /monitor (DashboardOperacional) — App.tsx:16-18 | Consolidar | Baixo | N |
| D1-DAS-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:180 | Componente KPICard (29/11: PARCIAL) | UI | NAO_IMPLEMENTADO | components/dashboard/KPICard.tsx sem importador | Apagar ou usar | Baixo | N |
| D1-DAS-M9 | docs/SOC2_GAP_ANALYSIS.md:27,73 ; docs/estado/EVIDENCIAS.md:302 | Dashboard /monitor (OperationalMonitorPage) (29/11: PARCIAL) | Segurança | PARCIAL | /monitor sem ProtectedRoute por papel (App.tsx:51-59) | Proteger rota | Médio | N |
| D1-DAS-M11 | docs/ROADMAP.md:13 | Dashboard gerencial avançado (29/11: PARCIAL) | Banco-tabela | COM_FALHA | metricas_operacionais sem escritor válido: calculate-kpis insere tipo/valor (index.ts:41-43), colunas inexistentes (tabela: itens_triados, taxa_aprovacao, acuracidade_picking…) | Job/trigger que agregue métricas diárias | Alto | N |
| D1-DAS-M12 | .qa-report/execucao-final.md:22 | Edge function calculate-kpis (29/11: PARCIAL) | Edge | COM_FALHA | calculate-kpis: insert com colunas inexistentes e filtro status "ocupada" (:30) vs "ocupado" | Corrigir colunas e status | Alto | N |
| D1-DAS-M15 | docs/estado/EVIDENCIAS.md:302 | Feature page src/features/dashboard/pages/DashboardPage.tsx (29/11: PARCIAL) | UI | PARCIAL | features/dashboard/pages/DashboardPage.tsx sem estado de erro unificado | ErrorState | Baixo | N |
| D1-DAS-M16 | README.md:24 ; README_PT.md:24 | KPIs operacionais (29/11: PARCIAL) | UI | COM_FALHA | KPIsPage lê metricas_operacionais (useKPIsOperacionais/index.ts:28) que nunca é populada | idem 11 | Alto | N |
| D1-DAS-M17 | docs/adr/0001-architecture-overview.md:17 | Lazy loading de componentes pesados (Recharts) (29/11: PARCIAL) | Front-lógica | PARCIAL | gráficos só divididos por rota/vendor chunk | — | Baixo | N |
| D1-DAS-M18 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:202 | Métrica Acuracidade de Picking (29/11: PARCIAL) | Banco-tabela | COM_FALHA | acuracidade_picking sem escritor | idem 11 | Alto | N |
| D1-DAS-M19 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:205 | Métrica Itens Triados (29/11: PARCIAL) | Banco-tabela | COM_FALHA | itens_triados sem escritor | idem 11 | Alto | N |
| D1-DAS-M20 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:206 | Métrica Taxa de Aprovação (triagem) (29/11: PARCIAL) | Banco-tabela | COM_FALHA | taxa_aprovacao sem escritor | idem 11 | Alto | N |
| D1-DAS-M21 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:201 | Métrica Taxa de Ocupação (29/11: PARCIAL) | Edge | COM_FALHA | calculate-kpis filtra "ocupada" (index.ts:30) | Trocar por "ocupado" | Médio | N |
| D1-DAS-M22 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:203 | Métrica Tempo Médio de Separação (29/11: PARCIAL) | Edge | PARCIAL | report-picking-performance nao-publicada; nenhuma tela mostra tempo médio de separação | Métrica na KPIsPage | Médio | N |
| D1-DAS-M23 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:204 | Métrica Volumes Recebidos (29/11: PARCIAL) | Banco-tabela | COM_FALHA | volumes_recebidos sem escritor | idem 11 | Alto | N |
| D1-DAS-M26 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:988 | Tabela metricas_operacionais (Métricas diárias) (29/11: PARCIAL) | Banco-tabela | COM_FALHA | ver item 11 | idem | Alto | N |
| D1-DAS-M27 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:990 | Tabela produtividade_operador (Produtividade por operador) (29/11: PARCIAL) | Banco-tabela | NAO_IMPLEMENTADO | produtividade_operador: 0 consumidor/escritor (grep) | Popular e exibir ou dropar | Baixo | S |
| D1-DAS-M28 | docs/estado/EVIDENCIAS.md:66 | Tabela sem consumidor: produtividade_operador (29/11: PARCIAL) | Banco-tabela | NAO_IMPLEMENTADO | idem 27 | idem | Baixo | S |
| **alertas-notificacoes** | | | | | | | | |
| D1-ALE-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:597 | Edge function send-sms (Enviar SMS) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | send-sms stub 35 l. | Provedor SMS (custo) | Baixo | S |
| D1-ALE-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:598 | Edge function send-whatsapp (Enviar WhatsApp) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | send-whatsapp stub 35 l. | Provedor (custo) | Baixo | S |
| D1-ALE-M4 | docs/PLANO_MELHORIAS_2026.md:41 | Alertas de saúde do banco gravados em alertas_historico com anti-flapping de 6h (29/11: PARCIAL) | Banco-cron | PARCIAL | cron db-health-check @hourly (20261120185000_…sql:13-15); dedupe só status ativo | Anti-flapping por janela independente do status | Baixo | N |
| D1-ALE-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:580 | Componente Centro de Notificações (NotificationCenter.tsx) (29/11: PARCIAL) | UI | PARCIAL | NotificationCenter.tsx 204 l. (>150) com texto fora de t() | Quebrar/i18n | Baixo | N |
| D1-ALE-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:596 | Edge function send-email (Enviar Email) (29/11: PARCIAL) | Edge | PARCIAL | send-email (nao-publicada) só console.log (:42); envio real é send-email-alert (Resend) | Remover send-email | Baixo | N |
| D1-ALE-M9 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:595 | Edge function send-push (Enviar Push) (29/11: PARCIAL) | Edge | INICIADO | send-push/push-notification stubs | Push real | Baixo | S |
| D1-ALE-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:602 | Edge function sla-alert (Alerta de SLA) (29/11: PARCIAL) | Edge | PARCIAL | alert-sla-breach 51 l. sem cron/chamador | Agendar | Baixo | N |
| D1-ALE-M11 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:599 | Edge function slack-notification (Notificação Slack) (29/11: PARCIAL) | Edge | PARCIAL | notify-slack nao-publicada | Publicar ou remover | Baixo | S |
| D1-ALE-M12 | docs/estado/EVIDENCIAS.md:228-234 | Funções de alerta sem agendamento: alert-monitor, db-alert-monitor, alert-expiration, alert-pending-orders, alert-productivity, alert-quality, alert-sla-breach, alert-stock-low (29/11: PARCIAL) | Banco-cron | PARCIAL | crons só p/ alert-expiration, stock-alert, reorder-check (+db-health-check SQL); alert-pending-orders/productivity/quality/sla-breach/stock-low sem agendamento | Agendar ou remover | Médio | N |
| D1-ALE-M13 | docs/SOC2_GAP_ANALYSIS.md:73 | KPI alerting (29/11: PARCIAL) | Front-lógica | PARCIAL | checkKPIs só no hook useKPIAlerts.ts:94; métricas-base vazias (dashboard item 11) | Depende de metricas_operacionais | Médio | N |
| D1-ALE-M14 | docs/PLANO_MELHORIAS_2026.md:41 | Regra `wal_size` (crítico) em `check_db_alert_thresholds` (29/11: PARCIAL) | Banco-função/trigger/view | NAO_VERIFICAVEL | check_db_alert_thresholds(500,0.05) chamado pelo cron | Medir: select * from alertas_historico where origem db | Baixo | N |
| D1-ALE-M15 | docs/PLANO_MELHORIAS_2026.md:41 | Regra deadlocks (aviso) (29/11: PARCIAL) | Regra-negócio | PARCIAL | delta entre snapshots; 1ª execução não alerta | — | Baixo | N |
| D1-ALE-M16 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para notifications (29/11: PARCIAL) | Edge | PARCIAL | NotificationsSchema/NotifyUserSchema; push/sms/whatsapp sem Zod | — | Baixo | N |
| D1-ALE-M18 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:621-623 | Severidades de alerta aviso, critico e info (29/11: PARCIAL) | UI | COM_FALHA | avisosCount={0} hardcoded (AlertasInteligentes.tsx:242) | Contar avisos reais | Baixo | N |
| D1-ALE-M19 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:985 | Tabela alertas_config (Configuração de alertas) (29/11: PARCIAL) | UI | PARCIAL | alertas_config editável (20261130120000_UI_alertas_config_edicao.sql) mas alert-expiration não lê alertas_config (grep 0) | Ler thresholds configurados | Médio | N |
| D1-ALE-M22 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:614 | Tipo de alerta divergencia_inventario (29/11: PARCIAL) | Front-lógica | PARCIAL | divergencia_inventario só manual (alerta-divergencia-fornecedor via /divergencias) | Disparo automático no inventário | Médio | N |
| D1-ALE-M23 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:612 | Tipo de alerta vencimento_proximo (29/11: PARCIAL) | Regra-negócio | PARCIAL | alert-expiration com dias fixos; ignora alertas_config | idem 19 | Médio | N |
| D1-ALE-M24 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:608-615 | Tipos de alerta estoque_maximo, estoque_minimo, gargalo_triagem, item_sem_movimentacao, ponto_pedido, posicao_ociosa (29/11: PARCIAL) | Regra-negócio | PARCIAL | estoque_minimo/maximo/ponto_pedido produzidos (stock-alert, _shared/alertas.ts); gargalo_triagem/item_sem_movimentacao/posicao_ociosa só como config (20261130120000_…sql), sem produtor | Produtores para os 3 | Médio | N |
| D1-ALE-M29 | docs/OBSERVABILIDADE.md:182-183 | db-alert-monitor idempotente (sem alertas duplicados) (29/11: PARCIAL) | Banco-função/trigger/view | PARCIAL | dedupe 6h só status ativo | idem 4 | Baixo | N |
| **ia** | | | | | | | | |
| D1-IA-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:765 | Edge Function divergence-alert (29/11: NÃO IMPLEMENTADO) | Edge | PARCIAL | divergence-alert inexistente; equivalente alerta-divergencia-fornecedor (regra fixa, sem IA) | Decidir se IA é requisito | Baixo | S |
| D1-IA-M6 | docs/PLANO_MELHORIAS_2026.md:23 | Backtest walk-forward em forecast.ts (29/11: PARCIAL) | Edge | PARCIAL | walkForwardBacktest holdout único; demand-forecast sem chamador | — | Baixo | N |
| D1-IA-M7 | docs/PLANO_MELHORIAS_2026.md:23 | Biblioteca de forecast _shared/forecast.ts (29/11: PARCIAL) | Edge | PARCIAL | _shared/forecast.ts só via demand-forecast (nao-publicada, sem chamador) | Ligar /previsao-demanda ao demand-forecast | Médio | N |
| D1-IA-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:759 | Edge Function ai-classify (29/11: PARCIAL) | Edge | PARCIAL | ai-classify nao-publicada, sem chamador | Ligar ou remover | Baixo | N |
| D1-IA-M9 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:760 | Edge Function ai-complete (29/11: PARCIAL) | Edge | PARCIAL | ai-completion nao-publicada | idem | Baixo | N |
| D1-IA-M10 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:761 | Edge Function ai-embeddings (29/11: PARCIAL) | Edge | PARCIAL | ai-embedding sem persistência/pgvector, sem chamador | idem | Baixo | N |
| D1-IA-M11 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:762 | Edge Function ai-summarize (29/11: PARCIAL) | Edge | PARCIAL | ai-summarize sem chamador | idem | Baixo | N |
| D1-IA-M12 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:763 | Edge Function ai-translate (29/11: PARCIAL) | Edge | PARCIAL | ai-translate sem chamador | idem | Baixo | N |
| D1-IA-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:764 | Edge Function demand-forecast (29/11: PARCIAL) | Edge | PARCIAL | demand-forecast nao-publicada; UI chama previsao-demanda (useDemandForecast.ts) | Trocar chamada ou fundir | Médio | N |
| D1-IA-M14 | docs/PLANO_MELHORIAS_2026.md:23 | Edge Function demand-forecast lê rastreamento_historico (últimos 90d) (29/11: PARCIAL) | Edge | PARCIAL | lê rastreamento_historico 90d; sem chamador | idem | Médio | N |
| D1-IA-M15 | docs/ROADMAP.md:29 | Machine Learning para previsão de demanda (29/11: PARCIAL) | Front-lógica | PARCIAL | previsao-demanda (LLM) em uso; modelos estatísticos não usados | idem | Médio | N |
| D1-IA-M16 | docs/PLANO_MELHORIAS_2026.md:23 | Modelo Holt (tendência) em forecast.ts (29/11: PARCIAL) | Edge | PARCIAL | Holt em forecast.ts sem uso | idem | Baixo | N |
| D1-IA-M17 | docs/PLANO_MELHORIAS_2026.md:23 | Modelo Holt-Winters aditivo com sazonalidade semanal em forecast.ts (29/11: PARCIAL) | Edge | PARCIAL | Holt-Winters sem uso | idem | Baixo | N |
| D1-IA-M18 | docs/PLANO_MELHORIAS_2026.md:23 | Modelos Naïve, SMA e SES em _shared/forecast.ts (29/11: PARCIAL) | Edge | PARCIAL | Naive/SMA/SES sem uso | idem | Baixo | N |
| D1-IA-M19 | docs/PLANO_MELHORIAS_2026.md:23 | Métricas MAE/RMSE/MAPE/sMAPE em forecast.ts (29/11: PARCIAL) | Edge | PARCIAL | métricas sem uso | idem | Baixo | N |
| D1-IA-M20 | README.md:24 ; README_PT.md:24 ; docs/agentes/regras-dominio.md:58 | Previsão de demanda com 5 modelos / demand-forecast (rastreamento_historico, 90 dias, holdout 14) (29/11: PARCIAL) | Regra-negócio | PARCIAL | regra (90d/holdout 14) só no código morto | idem | Médio | N |
| D1-IA-M21 | docs/agentes/edge-functions.md:77 | _shared/forecast.ts algoritmos de previsão (29/11: PARCIAL) | Edge | PARCIAL | idem | idem | Baixo | N |
| D1-IA-M22 | docs/PLANO_MELHORIAS_2026.md:23 | autoForecast escolhe modelo de menor MAPE (29/11: PARCIAL) | Edge | PARCIAL | autoForecast sem uso | idem | Baixo | N |
| D1-IA-M23 | docs/PLANO_MELHORIAS_2026.md:23 | demand-forecast: série diária com zero-fill + backtest holdout 14d com previsão e métricas (29/11: PARCIAL) | Edge | PARCIAL | idem | idem | Baixo | N |
| **integracoes-externas-erp-marketplace** | | | | | | | | |
| D1-INT-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:836 | Edge Function ecommerce-integration (Integração E-commerce) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | integration-ecommerce 23 l. retorna {ok:true}; removido de produção | Apagar fonte | Baixo | N |
| D1-INT-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:835 | Edge Function erp-integration (Integração ERP) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | integration-erp/index.ts: só {ok:true, fn} (cria cliente e não usa); removido | Apagar fonte | Baixo | N |
| D1-INT-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:841 | Edge Function external-sync (Sync Externo) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | external-sync inexistente; sync-external-api stub | OBSOLETO ou implementar | Baixo | S |
| D1-INT-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:838 | Edge Function integration-accounting (Integração Contabilidade) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | integration-accounting 23 l. stub, removido | Apagar fonte | Baixo | N |
| D1-INT-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:837 | Edge Function marketplace-integration (Integração Marketplace) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | integration-marketplace stub, removido | Apagar fonte | Baixo | N |
| D1-INT-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:844 | Edge Function sync-inventory (Sync de Estoque) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | sync-inventory stub 35 l. | idem | Baixo | N |
| D1-INT-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:842 | Edge Function sync-orders (Sync de Pedidos) (29/11: NÃO IMPLEMENTADO) | Edge | NAO_IMPLEMENTADO | sync-orders inexistente | Escopo do dono | Médio | S |
| D1-INT-M8 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:843 | Edge Function sync-products (Sync de Produtos) (29/11: NÃO IMPLEMENTADO) | Banco-cron | PARCIAL | equivalente produtos-sync (351 l.) com cron (20261126130000_CAT_produtos-sync.sql:46) | — | Baixo | N |
| D1-INT-M10 | docs/PLANO_MELHORIAS_2026.md:25 | Cliente _shared/agv.ts — subset VDA 5050 v2.0.0 (nodes/edges/actions) (29/11: PARCIAL) | Edge | PARCIAL | _shared/agv.ts subset VDA 5050; mqtt só no tipo | — | Baixo | N |
| D1-INT-M11 | docs/PLANO_MELHORIAS_2026.md:25 | Edge Function agv-dispatch com validação Zod / Integração AGV sem chamador na UI (29/11: PARCIAL) | Edge | PARCIAL | agv-dispatch nao-publicada, sem UI | Tela de AGV ou OBSOLETO | Baixo | S |
| D1-INT-M12 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:839 | Edge Function webhook-handler (Webhook Genérico) (29/11: PARCIAL) | Edge | PARCIAL | webhook-handler com HMAC (index.ts:49-59, F665); nao-publicada | Publicar se houver integrador | Baixo | S |
| D1-INT-M13 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:840 | Edge Function webhook-inbound (Webhook de Entrada) (29/11: PARCIAL) | Edge | PARCIAL | equivalente webhook-receiver nao-publicada | idem | Baixo | S |
| D1-INT-M14 | .qa-report/simulacao-preventiva.md:23 | Integração AGV (P1) (29/11: PARCIAL) | Edge | PARCIAL | AGV sem chamador | idem 11 | Baixo | S |
| D1-INT-M15 | docs/PLANO_MELHORIAS_2026.md:22 | Integração ERP SAP (29/11: PARCIAL) | Edge | PARCIAL | integration-sap chamado por IntegrationsPage (/admin/integracoes); credenciais/modo real NV | Medir com credencial | Médio | S |
| D1-INT-M16 | docs/PLANO_MELHORIAS_2026.md:22 | Integração ERP TOTVS (29/11: PARCIAL) | Edge | PARCIAL | integration-totvs chamado por IntegrationsPage | idem | Médio | S |
| D1-INT-M17 | .qa-report/simulacao-preventiva.md:23 | Integração SAP (P1) (29/11: PARCIAL) | Edge | PARCIAL | SAP sessão manual | — | Médio | S |
| D1-INT-M18 | .qa-report/simulacao-preventiva.md:23 | Integração TOTVS (P1) (29/11: PARCIAL) | Edge | PARCIAL | TOTVS idem | — | Médio | S |
| D1-INT-M19 | docs/ROADMAP.md:31 | Integração com AGVs e automação (29/11: PARCIAL) | Edge | PARCIAL | AGV sem chamador | idem 11 | Baixo | S |
| D1-INT-M21 | docs/ROADMAP.md:25 | Integração com ERP TOTVS (29/11: PARCIAL) | Edge | PARCIAL | config fora do schema | — | Baixo | N |
| D1-INT-M22 | docs/ROADMAP.md:17 | Integração com marketplace Amazon (29/11: PARCIAL) | Edge | PARCIAL | integration-amazon com feed real (update_inventory :79-129, F666); sem refresh LWA | Refresh de token; credencial em produção NV | Médio | S |
| D1-INT-M23 | docs/ROADMAP.md:17 | Integração com marketplace Mercado Livre (29/11: PARCIAL) | Edge | PARCIAL | integration-mercado-livre: refresh_token declarado (:16) e não usado | OAuth/refresh | Médio | S |
| D1-INT-M24 | .qa-report/simulacao-preventiva.md:23 | Itens P1 #7, #11, #12, #14, #15, #17 pendentes (29/11: PARCIAL) | Edge | PARCIAL | Correios/AGV/ERP ainda sem chamador de UI em parte | — | Médio | S |
| D1-INT-M25 | docs/PLANO_MELHORIAS_2026.md:25 | Modo de simulação automático do AGV sem endpoint (29/11: PARCIAL) | Edge | PARCIAL | modo simulado do AGV; sem chamador | — | Baixo | N |
| D1-INT-M26 | docs/PLANO_MELHORIAS_2026.md:10 | Schema Zod específico para integrations (29/11: PARCIAL) | Edge | PARCIAL | IntegrationActionSchema sem config | — | Baixo | N |
| D1-INT-M27 | docs/agentes/edge-functions.md:79 | _shared/agv.ts VDA 5050 (29/11: PARCIAL) | Edge | PARCIAL | agv.ts sem chamador | — | Baixo | N |
| D1-INT-M28 | docs/agentes/edge-functions.md:76 | _shared/erp.ts com circuit breaker SAP/TOTVS (29/11: PARCIAL) | Edge | PARCIAL | circuit breaker em Map local | Estado compartilhado (opcional) | Baixo | N |
| D1-INT-M29 | docs/PLANO_MELHORIAS_2026.md:25 | `agv-dispatch` aloca AGV idle (maior bateria) ou enfileira (29/11: PARCIAL) | Edge | PARCIAL | sem chamador | — | Baixo | N |
| D1-INT-M30 | docs/PLANO_MELHORIAS_2026.md:25 | `agv-dispatch` monta a ordem, despacha com timeout e atualiza status dispositivo/missão (29/11: PARCIAL) | Edge | PARCIAL | missão nunca concluída | — | Baixo | N |
| D1-INT-M33 | docs/estado/EVIDENCIAS.md:428-430 | integration-mercado-livre chama API real em 7 ações com validação de schema (29/11: PARCIAL) | Segurança | PARCIAL | access token vem no corpo; sem cofre de credencial | Guardar credencial no servidor | Médio | S |
| D1-INT-M34 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:114 | Backend as a Service Lovable Cloud (Supabase) (29/11: NÃO VERIFICÁVEL estaticamente) | Infra/Deploy | NAO_VERIFICAVEL | backend é Supabase ookjbflsnoefnsixrspc (supabase/config.toml:1); provisionamento Lovable Cloud não verificável | Perguntar ao dono | Baixo | S |
| **api-publica** | | | | | | | | |
| D1-API-M1 | docs/SOC2_GAP_ANALYSIS.md:152 | Endpoint data-erase por titular (29/11: NÃO IMPLEMENTADO) | Segurança | NAO_IMPLEMENTADO | nenhuma edge/RPC data-erase (ls supabase/functions) | LGPD: anonimização por titular | Alto | S |
| D1-API-M2 | docs/SOC2_GAP_ANALYSIS.md:128,152 | Endpoint data-export por titular (29/11: NÃO IMPLEMENTADO) | Segurança | NAO_IMPLEMENTADO | export-data é exportação de tabelas, não por titular | LGPD: export por titular | Alto | S |
| D1-API-M3 | docs/ROADMAP.md:24 | API pública documentada (29/11: PARCIAL) | Doc | PARCIAL | portal /admin/api no menu (sidebarNavData.ts:277) com spec src/contracts/openapi.json; spec lista 247 paths, inclusive removidos (migrate-helper, batch-import, check-expiration) | Regerar spec só com edges existentes/publicadas | Médio | N |
| D1-API-M4 | docs/agentes/edge-functions.md:51 | Cliente Supabase criado por request (29/11: PARCIAL) | Edge | PARCIAL | padrão por request não universal (inalterado) | — | Baixo | N |
| D1-API-M6 | docs/agentes/edge-functions.md:45-46 | Imports por URL (deno std 0.168.0, supabase-js@2) sem import_map/deno.json (29/11: PARCIAL) | Edge | PARCIAL | imports por URL sem import_map | — | Baixo | N |
| D1-API-M7 | docs/agentes/edge-functions.md:48 | Method guard manual → 405 (29/11: PARCIAL) | Edge | PARCIAL | 61 index.ts com 405/metodoNaoPermitido (grep) | Universalizar | Baixo | N |
| D1-API-M8 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Auth (auth-login, auth-register) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | spec regerado; contrato por edge não reconferido | Validar spec × Zod | Baixo | N |
| D1-API-M9 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Estoque (adjust-inventory, stock-movement, inventory-reserve) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M10 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre IA (ai-assistant) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M11 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Observabilidade (backend-health) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M12 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Pagamentos (pix-generate, boleto-generate) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M13 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Picking (picking-confirm) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M14 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Recebimento (nfe-import) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M15 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI cobre Shipping (calculate-shipping, carrier-track) (29/11: PARCIAL) | Doc | NAO_VERIFICAVEL | idem | idem | Baixo | N |
| D1-API-M16 | docs/PLANO_MELHORIAS_2026.md:21 | OpenAPI schemas de input tipados + responses 400/401/429 padronizados (29/11: PARCIAL) | Doc | PARCIAL | spec 3.1.0 gerado para 247 paths; respostas padronizadas não reconferidas | idem | Baixo | N |
| D1-API-M17 | docs/agentes/edge-functions.md:12-13 | Pares redundantes PT/EN de edge functions (29/11: PARCIAL) | Edge | PARCIAL | demand-forecast×previsao-demanda, rate-limit×rate-limiter seguem duplicados | Fundir/remover | Baixo | N |
| D1-API-M19 | docs/PLANO_MELHORIAS_2026.md:21 | Portal API: botões download do spec e abrir no editor.swagger.io (29/11: PARCIAL) | UI | PARCIAL | download ok (ApiPortalPage.tsx:71); "Abrir no editor" é link fixo editor.swagger.io (:104) | URL absoluta do spec | Baixo | N |
| D1-API-M21 | docs/agentes/edge-functions.md:47 | Preflight OPTIONS com getCorsHeaders(req) (29/11: PARCIAL) | Edge | PARCIAL | não reconferido por função | — | Baixo | N |
| D1-API-M22 | docs/agentes/edge-functions.md:89 | Regra: CORS + Zod 400 + try/catch + log estruturado (29/11: PARCIAL) | Edge | PARCIAL | withLogging( em 4 index.ts (grep) | Adotar ou remover da regra | Baixo | N |
| D1-API-M24 | docs/PLANO_MELHORIAS_2026.md:21 | Spec OpenAPI 3.1 em public/openapi.json (29/11: PARCIAL) | Doc | PARCIAL | spec em src/contracts/openapi.json, não public/openapi.json; inclui funções inexistentes | Regerar | Médio | N |
| D1-API-M25 | docs/agentes/edge-functions.md:15-17 | Só 18 funções com chamador e 52 quebradas (medição 16/08/2026) (29/11: PARCIAL) | Doc | PARCIAL | números antigos 18/52 em ESTADO_ATUAL.md | Atualizar | Baixo | N |
| D1-API-M26 | docs/SOC2_GAP_ANALYSIS.md:51,114 | Zod 212/212 Edge Functions (29/11: PARCIAL) | Doc | PARCIAL | SOC2 "212/212 Zod" não corrigido | Atualizar | Baixo | N |
| D1-API-M27 | docs/agentes/edge-functions.md:52 | try/catch devolvendo {error: error.message} (29/11: PARCIAL) | Edge | PARCIAL | envelope _shared/envelope.ts (erroInterno) adotado em parte | — | Baixo | N |
| D1-API-M28 | docs/agentes/edge-functions.md:50 | validateInput(XSchema, body) → 400 com {error, details} (29/11: PARCIAL) | Edge | PARCIAL | 3 padrões convivem (validateInput, corpoValidado, semValidacao) | Unificar | Baixo | N |
| **pagamentos-financeiro** | | | | | | | | |
| D1-PAG-M1 | docs/PLANO_MELHORIAS_2026.md:11 | Rate limiter compartilhado aplicado em boleto-generate, create-payment-intent e pix-generate (29/11: PARCIAL) | Edge | PARCIAL | rate limiter em boleto-generate/pix-generate/create-payment-intent (grep); sem chamador em src/ | — | Baixo | N |
| D1-PAG-M2 | README.md:74 ; README_PT.md:74 | Rate limiting em pagamentos (29/11: PARCIAL) | Edge | PARCIAL | payment-create sem rate limit | Aplicar | Baixo | N |
| **gamificacao** | | | | | | | | |
| D1-GAM-M4 | README.md:26 ; README_PT.md:26 | Desafios diários (29/11: PARCIAL) | Banco-cron | PARCIAL | gerar-desafios-diarios chamado por useDesafiosDiarios.ts; sem cron (grep migrations) | Cron diário | Baixo | N |
| D1-GAM-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:550 | Edge function generate-daily-challenges (Gerar Desafios Diários) (29/11: PARCIAL) | Edge | PARCIAL | gerar-desafios-diarios (nome diverge), sem cron | idem | Baixo | N |
| D1-GAM-M6 | docs/estado/EVIDENCIAS.md:461-471 | Feature flag gamification (VITE_ENABLE_GAMIFICATION) default false (29/11: PARCIAL) | Front-lógica | PARCIAL | flag gamification não controla rota/menu | Ligar flag | Baixo | N |
| D1-GAM-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:541 | Página Dashboard de Gamificação (Gamificacao.tsx) (29/11: PARCIAL) | UI | PARCIAL | erros dos hooks não chegam à UI | ErrorState | Baixo | N |
| D1-GAM-M8 | .qa-report/execucao-final*.md | RPC adicionar_xp SECURITY DEFINER valida auth.uid() (29/11: PARCIAL) | Segurança | PARCIAL | adicionar_xp só service_role (20261125120000_SEC_guarda_xp_pontos.sql:17-18); sem guarda no corpo (regra AGENTS) | Guarda na 1ª linha | Baixo | N |
| D1-GAM-M15 | docs/agentes/regras-dominio.md:32-33 | triagem_concluida é evento de gamificação em src/types/gamificacao.ts:19 (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | triagem_concluida só em src/types/gamificacao.ts:19, sem produtor | Emitir XP ao concluir triagem | Baixo | N |
| D1-GAM-M16 | docs/estado/EVIDENCIAS.md:37-42 | Gamificação sem dados: desafios_usuarios, gamificacao_transacoes, streaks_historico (29/11: NÃO VERIFICÁVEL estaticamente) | Banco-tabela | NAO_VERIFICAVEL | volume de dados | Medir count(*) desafios_usuarios, gamificacao_transacoes, streaks_historico | Baixo | N |
| **mapas-geo** | | | | | | | | |
| D1-MAP-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:722 | Mapa de Entregas (DeliveryMap) (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | DeliveryMap inexistente | Escopo do dono | Baixo | S |
| D1-MAP-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:723 | Mapa de Rotas (RouteMap) (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | RouteMap inexistente | idem | Baixo | S |
| D1-MAP-M3 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:92 | Testes Maps (MapCluster, MapContainer, MapMarker, MapPopup, MapRoute) (29/11: NÃO IMPLEMENTADO) | CI | NAO_IMPLEMENTADO | testes Map* inexistentes | — | Baixo | N |
| D1-MAP-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:729-730 | Bibliotecas leaflet e react-leaflet (29/11: PARCIAL) | Infra/Deploy | NAO_IMPLEMENTADO | leaflet/react-leaflet não estão mais no package.json (0 imports) | idem 1 | Baixo | S |
| D1-MAP-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:737 | Hook useDistance (cálculo de distância) (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | useDistance sem chamador | Apagar ou usar | Baixo | N |
| D1-MAP-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:738 | Hook useGeofencing (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | useGeofencing sem chamador | idem | Baixo | N |
| D1-MAP-M7 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:736 | Hook useGeolocation (posição atual) (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | useGeolocation sem chamador | idem | Baixo | N |
| **multi-tenant** | | | | | | | | |
| D1-MT-M5 | docs/ROADMAP.md:23; docs/PLANO_MELHORIAS_2026.md:20 | Multi-tenant (geral) — Fase 1 feita, Fase 2 ausente (29/11: PARCIAL) | Segurança | PARCIAL | troca de tenant é só de tela sem Auth Hook de JWT (TenantContext.tsx:23); tabelas de identidade fora da Fase 2 | Auth Hook (etapa 072) | Médio | S |
| **plugins-sdk** | | | | | | | | |
| D1-PLG-M1 | docs/PLUGIN_SDK.md:47 | Evento de plugin estoque.ajustado (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | nenhum dispatch de estoque.ajustado (grep pluginRegistry fora de src/plugins: 0) | Escopo do dono | Baixo | S |
| D1-PLG-M2 | docs/PLUGIN_SDK.md:45-48 | Eventos de plugin lote.recebido, picking.confirmado, xp.ganho (e estoque.ajustado) (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | idem | idem | Baixo | S |
| D1-PLG-M3 | docs/ROADMAP.md:37; docs/PLANO_MELHORIAS_2026.md:28 | Marketplace de plugins (catálogo/loja, integração do registry no app, plugins instalados) (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem catálogo/rota | idem | Baixo | S |
| D1-PLG-M4 | docs/PLANO_MELHORIAS_2026.md:28 | Plugin de exemplo src/plugins/example-plugin.ts (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | example-plugin.ts sem importador | — | Baixo | S |
| D1-PLG-M5 | docs/PLUGIN_SDK.md:19,20,38 | PluginContext: ctx.invoke(), ctx.query() e ctx.toast() (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | ctx.invoke/query/toast sem implementação no host | — | Baixo | S |
| D1-PLG-M6 | docs/PLUGIN_SDK.md:39 | Segurança: permissões permissions[] revisadas ao ativar (29/11: NÃO IMPLEMENTADO) | Segurança | NAO_IMPLEMENTADO | permissions[] não validado | — | Baixo | S |
| D1-PLG-M7 | docs/PLUGIN_SDK.md:38 | Segurança: plugin nunca importa o cliente Supabase (29/11: NÃO IMPLEMENTADO) | Segurança | NAO_IMPLEMENTADO | sem lint/loader | — | Baixo | S |
| D1-PLG-M8 | docs/PLUGIN_SDK.md:34 | Ciclo de vida onActivate / onDeactivate (29/11: PARCIAL) | Front-lógica | PARCIAL | registry.ts existe; host nunca chama | — | Baixo | S |
| D1-PLG-M9 | docs/PLANO_MELHORIAS_2026.md:28 | Contrato de segurança: sem import direto do Supabase, só ctx.invoke()/ctx.query(); permissions[] (29/11: PARCIAL) | Front-lógica | PARCIAL | idem | — | Baixo | S |
| D1-PLG-M10 | docs/PLUGIN_SDK.md:7-23 | Função definePlugin exportada de @/plugins/sdk (29/11: PARCIAL) | Front-lógica | PARCIAL | definePlugin identidade | — | Baixo | S |
| D1-PLG-M11 | docs/PLUGIN_SDK.md:11-15 | Manifesto do plugin (id, name, version, minHostVersion, permissions) e permissões 'read:estoque'/'invoke:ai' (29/11: PARCIAL) | Front-lógica | PARCIAL | manifesto só tipo | — | Baixo | S |
| D1-PLG-M12 | docs/PLUGIN_SDK.md:1-3 ; docs/agentes/regras-dominio.md:97-102 ; docs/agentes/mapa-repo.md:31 ; README.md:27 ; READM | Plugin SDK v0.1 (MVP): src/plugins com registry.ts e sdk.ts, superfícies nav/routes/widgets/on/onActivate/onDeactivate (29/11: PARCIAL) | Front-lógica | PARCIAL | src/plugins/{registry,sdk,example-plugin}.ts sem uso pelo app | — | Baixo | S |
| D1-PLG-M13 | docs/PLUGIN_SDK.md:16-33 | Plugin SDK: superfícies nav, routes, widgets e on (eventos de domínio) (29/11: PARCIAL) | Front-lógica | PARCIAL | superfícies só tipo | — | Baixo | S |
| D1-PLG-M14 | docs/PLANO_MELHORIAS_2026.md:28 | Registry expõe register/activate/deactivate/dispatch (29/11: PARCIAL) | Front-lógica | PARCIAL | registry só nos testes | — | Baixo | S |
| D1-PLG-M15 | docs/PLANO_MELHORIAS_2026.md:28 | Registry valida minHostVersion via satisfiesMinVersion (29/11: PARCIAL) | Front-lógica | PARCIAL | idem | — | Baixo | S |
| D1-PLG-M16 | docs/PLANO_MELHORIAS_2026.md:28 | SDK de plugins v0.1 src/plugins/sdk.ts (EstokiPlugin, PluginContext, EstokiEvent, definePlugin) (29/11: PARCIAL) | Front-lógica | PARCIAL | idem | — | Baixo | S |
| D1-PLG-M17 | docs/PLUGIN_SDK.md:41 | Segurança: handlers com exceção isolados por try/catch e logados (29/11: PARCIAL) | Front-lógica | PARCIAL | onActivate sem try/catch | — | Baixo | S |
| D1-PLG-M18 | docs/PLUGIN_SDK.md:40 | Segurança: minHostVersion validado por satisfiesMinVersion() antes do registro (29/11: PARCIAL) | Front-lógica | PARCIAL | register só em teste | — | Baixo | S |
| D1-PLG-M19 | docs/PLANO_MELHORIAS_2026.md:28 | Superfícies de plugin: nav, routes, widgets, on(evt), onActivate/onDeactivate (29/11: PARCIAL) | Front-lógica | PARCIAL | idem 13 | — | Baixo | S |
| **pwa-mobile-offline** | | | | | | | | |
| D1-PWA-M2 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:785 | Hook useBattery (status de bateria) (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | useBattery sem consumidor | — | Baixo | N |
| D1-PWA-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:787 | Hook useCamera (acesso à câmera) (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | useCamera sem consumidor | — | Baixo | N |
| D1-PWA-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:788 | Hook useCompass (bússola) (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | useCompass sem consumidor | — | Baixo | N |
| D1-PWA-M5 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:789 | Hook useDeviceOrientation (29/11: NÃO IMPLEMENTADO) | Front-lógica | NAO_IMPLEMENTADO | useDeviceOrientation sem consumidor | — | Baixo | N |
| D1-PWA-M6 | .qa-report/simulacao-preventiva.md:23 | Publicação App Store (P1) (29/11: NÃO IMPLEMENTADO) | Infra/Deploy | NAO_IMPLEMENTADO | sem ios/ (ls) | Conta Apple, bundle id, pipeline | Médio | S |
| D1-PWA-M7 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:146 | Story BottomNavigation (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0) | — | Baixo | S |
| D1-PWA-M8 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:124 | Story OnlineIndicator (29/11: NÃO IMPLEMENTADO) | UI | NAO_IMPLEMENTADO | sem .storybook/ nem nenhum *.stories.* no repo (find fora de node_modules: 0) | — | Baixo | S |
| D1-PWA-M9 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:61 | Teste offlineWorker.test.ts (29/11: NÃO IMPLEMENTADO) | CI | NAO_IMPLEMENTADO | src/workers inexistente | — | Baixo | N |
| D1-PWA-M10 | docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:60 | Teste syncWorker.test.ts (29/11: NÃO IMPLEMENTADO) | CI | NAO_IMPLEMENTADO | idem | — | Baixo | N |
| D1-PWA-M11 | docs/ROADMAP.md:12 | App mobile PWA (instalável, service worker, modo offline) (29/11: PARCIAL) | Infra/Deploy | PARCIAL | vite-plugin-pwa; offline.html não usado como fallback | navigateFallback | Baixo | N |
| D1-PWA-M12 | docs/ROADMAP.md:32; docs/PLANO_MELHORIAS_2026.md:26 | App nativo iOS/Android via Capacitor + fluxo local de build nativo (cap add/sync/run) (29/11: PARCIAL) | Infra/Deploy | PARCIAL | @capacitor/core ^8.6.0 com 0 imports; ios/ e android/ ausentes | Decisão de app nativo | Médio | S |
| D1-PWA-M13 | README.md:37 ; docs/agentes/deploy.md:98-100 | Capacitor 8 com shells iOS/Android; capacitor.config.ts é PoC (29/11: PARCIAL) | Doc | PARCIAL | README.md:37 diz shells iOS/Android; diretórios não existem | Corrigir README | Baixo | N |
| D1-PWA-M14 | docs/estado/EVIDENCIAS.md:461-471 | Feature flag offlineMode (VITE_ENABLE_OFFLINE_MODE) default false (29/11: PARCIAL) | Front-lógica | PARCIAL | flag offlineMode não lida | — | Baixo | N |
| D1-PWA-M15 | docs/estado/EVIDENCIAS.md:461-471 | Feature flag pwa (VITE_ENABLE_PWA) default false (29/11: PARCIAL) | Front-lógica | PARCIAL | flag pwa não lida | — | Baixo | N |
| D1-PWA-M16 | README.md:27 ; README_PT.md:27 | Fila offline (29/11: PARCIAL) | Front-lógica | PARCIAL | 3 filas offline paralelas, 2 mortas | Unificar | Médio | N |
| D1-PWA-M18 | docs/PLANO_MELHORIAS_2026.md:19 | Ícones PWA 192/512 maskable + apple-touch 180 (29/11: PARCIAL) | Infra/Deploy | PARCIAL | apple-touch-icon aponta favicon | Corrigir index.html | Baixo | N |
| D1-PWA-M19 | .qa-report/simulacao-preventiva.md:12 | Build Vite + PWA com 231 assets precached (29/11: NÃO VERIFICÁVEL estaticamente) | Infra/Deploy | NAO_VERIFICAVEL | contagem de precache depende de build | npm run build | Baixo | N |
| **realtime** | | | | | | | | |
| D1-RT-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:905 | Edge Function sse-stream (SSE Stream) (29/11: NÃO IMPLEMENTADO) | Edge | NAO_IMPLEMENTADO | sem text/event-stream | — | Baixo | N |
| D1-RT-M5 | docs/ARCHITECTURE.md:111-113,122-124 | Broadcast postgres_changes para outras abas/usuários (29/11: PARCIAL) | Banco-tabela | PARCIAL | publicação nas migrations: checkpoints_zona, custodia_transferencias, eventos_picking, eventos_triagem, metricas_operacionais, notificacoes, ocorrencias_perda, posicoes_estoque, tarefas, trocas_devolucoes; front escuta também lotes, estoque_posicao, alertas_historico, audit_log, produtos, rastreamento_historico, romaneios, romaneio_itens, gamificacao_usuarios, conquistas_definicoes | Adicionar à publicação ou remover listeners; medir pg_publication_tables | Médio | N |
| D1-RT-M6 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:904 | Edge Function event-broadcast (Broadcast de Eventos) (29/11: PARCIAL) | Edge | PARCIAL | broadcast-event com exigirSessao (:17), sem chamador | — | Baixo | N |
| D1-RT-M7 | docs/ARCHITECTURE.md:20,58-59 | Hook useRealtime que invalida queries (29/11: PARCIAL) | Front-lógica | NAO_IMPLEMENTADO | src/hooks/useRealtime.ts sem consumidor | — | Baixo | N |
| D1-RT-M8 | README.md:32 ; README_PT.md:32 | Supabase Realtime (29/11: PARCIAL) | Banco-tabela | PARCIAL | ver item 5 | idem | Médio | N |
| D1-RT-M9 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:895 | Supabase Realtime via @supabase/supabase-js ^2.87.3 (29/11: PARCIAL) | Banco-tabela | PARCIAL | ver item 5 | idem | Médio | N |
| **armazenamento-arquivos** | | | | | | | | |
| D1-ARM-M1 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:862 | Edge Function download-file (Download de Arquivo) (29/11: NÃO IMPLEMENTADO) | Edge | INICIADO | download-file stub 35 l., removido | Apagar fonte | Baixo | N |
| D1-ARM-M3 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:863 | Edge Function delete-file (Deletar Arquivo) (29/11: PARCIAL) | Edge | PARCIAL | delete-file removido de produção (34 l.) | Apagar fonte | Baixo | N |
| D1-ARM-M4 | docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:861 | Edge Function upload-file (Upload de Arquivo) (29/11: PARCIAL) | Edge | PARCIAL | upload-file nao-publicada, sem Zod | — | Baixo | N |
| D1-ARM-M5 | README.md:32 ; README_PT.md:32 | Supabase Storage (29/11: PARCIAL) | Segurança | PARCIAL | getPublicUrl sobre bucket privado (AssinaturaConferenciaDialog) | Signed URL | Médio | N |
| D1-ARM-M8 | docs/estado/EVIDENCIAS.md:182 | upload-image usa images inexistente (29/11: PARCIAL) | Edge | PARCIAL | upload-image usa triagem-fotos (index.ts:9-10), sem chamador | — | Baixo | N |
| **regras-de-negocio (transversais)** | | | | | | | | |
| D1-RN-01 | docs/agentes/regras-dominio.md:19-28 | Transições de estado (recebimento, tarefa, onda, romaneio, ciclo) respeitadas | PARCIAL | Banco-função/trigger/view | src/lib/state-machines.ts:18-72 define as máquinas, mas só useInventarioCiclico/index.ts:8 a usa; nenhuma trigger de transição nas migrations; UI grava status direto (Ondas.tsx:179, ConferenciaRecebimento.tsx:188) | Validar transição no banco (trigger/RPC) ou ao menos canTransition em todos os fluxos | Alto | N |
| D1-RN-02 | docs/agentes/regras-dominio.md:39 | Elo "reserva" da cadeia de custódia: reservar estoque antes da separação | PARCIAL | Regra-negócio | inventory-reserve (estoque_posicao/orders/tarefas) sem chamador (edges_all.tsv); nenhum código grava tipo reserva em rastreamento_historico; reserve-stock/inventory-release são stubs | Reservar na criação do pedido/onda e liberar no cancelamento | Médio | N |
| D1-RN-03 | docs/agentes/regras-dominio.md:39 | Baixa de estoque no ponto certo da cadeia (separação × carregamento/despacho) | PARCIAL | Regra-negócio | baixa ocorre na conclusão do picking (concluir_tarefa_picking, 20261123100000_WMS_picking_rpc.sql:96-156); despacho/carregamento não mexe em estoque | Dono decidir o momento da baixa; documentar | Médio | S |
| D1-RN-04 | commit e07df45 (F185) | Pedido de compra idempotente (Idempotency-Key) | PARCIAL | Edge | _shared/idempotencia.ts + create-purchase-order/index.ts; edge sem chamador em src/ (edges_all.tsv) | Tela de pedido de compra chamando a edge com a chave | Baixo | N |

## Concluídos/obsoletos

Os 173 itens IMPLEMENTADO de 29/11 continuam IMPLEMENTADO depois da reconferência amostral e não estão listados um a um. Abaixo estão os que mudaram de status desde 29/11 e as RN concluídas.


**recebimento-nfe**

- D1-REC-M7 — IMPLEMENTADO — rotas recebimento/:id e recebimento/conferencia/:id → features/receiving/pages/ConferenciaRecebimento.tsx (wmsRoutes.tsx:15-17,119-140); grava lotes/estoque_posicao (:192-216)
- D1-REC-M13 — IMPLEMENTADO — src/utils/parseNFXML.ts (347 l.) usa DOMParser real, sem mock
- D1-REC-M20 — IMPLEMENTADO — nfe-process não usa mais `nfe`; grava em pagamentos (index.ts:71-73) — defeito de tabela corrigido (semântica ver item 9)
- D1-REC-M21 — IMPLEMENTADO — receiving-putaway usa estoque_posicao; location_stock só em comentário (index.ts:14)

**triagem-qualidade**

- D1-TRI-M2 — OBSOLETO — triage-complete inexistente; conclusão via qualityService/useTriagens (updateTriagem em FormularioTriagem.tsx:283-288) + RLS operador (20261203100000_QUAL_operador_update_triagem.sql)
- D1-TRI-M3 — OBSOLETO — triage-start inexistente; início é insert do cliente (useTriagens.ts)
- D1-TRI-M7 — IMPLEMENTADO — rota triagem/:id → features/quality/pages/FormularioTriagem.tsx (wmsRoutes.tsx:74-82)
- D1-TRI-M14 — IMPLEMENTADO — aprovado/reprovado gravados (FormularioTriagem.tsx:283-288); amostragem bloqueia aprovar fora do critério (:250-253); reprovado gera conserto (:293)

**estoque-armazenamento**

- D1-EST-M3 — IMPLEMENTADO — inventory-reserve agora usa estoque_posicao/orders/tarefas (index.ts:12,45,67,74); sem chamador em src/
- D1-EST-M4 — IMPLEMENTADO — transfer-stock usa estoque_posicao (:51,79) + rpc move_stock (:67); sem chamador
- D1-EST-M5 — IMPLEMENTADO — useCurvaABC.ts:85-114 classifica por giro acumulado, cortes 80/95
- D1-EST-M7 — IMPLEMENTADO — reorder-check agendado (20261121110000_EST01_reorder-check-cron.sql) grava reorder_suggestions, exibidas/decididas em /admin/automacoes (AutomacoesPage.tsx:158,181)
- D1-EST-M9 — IMPLEMENTADO — ajuste via aplicar_ajuste delta+estorno (20261204090000_ajuste_estoque_delta_e_estorno.sql; 20261202136000_…); adjust-inventory usa ajustes_estoque
- D1-EST-M14 — IMPLEMENTADO — transferência real via rpc move_stock (movimentacaoService.ts:70); edges inventory-transfer/transfer-stock sem chamador
- D1-EST-M20 — IMPLEMENTADO — RPC get_reorder_point criada (20261121090000_EST01_stock-alert-backbone.sql:57-72)
- D1-EST-M21 — IMPLEMENTADO — move_stock usado (movimentacaoService.ts:70); transfer-stock usa move_stock
- D1-EST-M24 — IMPLEMENTADO — estoque_posicao com RLS + RESTRICTIVE tenant (20261122134000_WMS9_fase2_tenant_isolation.sql)
- D1-EST-M25 — IMPLEMENTADO — lotes com RLS + tenant RESTRICTIVE
- D1-EST-M26 — IMPLEMENTADO — posicoes_estoque com RLS + tenant
- D1-EST-M27 — IMPLEMENTADO — produtos com RLS; DELETE policy (a486f10, F471)
- D1-EST-M32 — IMPLEMENTADO — create-lot usa lotes/produtos (TSV); sem chamador
- D1-EST-M35 — IMPLEMENTADO — reorder_suggestions existe (20261121090000_…sql:28) e é consumida (AutomacoesPage.tsx:158)
- D1-EST-M36 — IMPLEMENTADO — stock-movement usa tabelas reais (TSV: estoque_posicao, rastreamento_historico, produtos, stock_alerts)
- D1-EST-M37 — IMPLEMENTADO — RPC atômica move_stock/transferir_estoque com chamador (movimentacaoService.ts:70)

**picking**

- D1-PIC-M3 — IMPLEMENTADO — concluir_tarefa_picking ordena por data_validade NULLS LAST (20261123100000_WMS_picking_rpc.sql:96-108), chamado por pickingService.ts:62
- D1-PIC-M4 — IMPLEMENTADO — fallback ep.created_at ASC (mesma RPC :108)
- D1-PIC-M6 — IMPLEMENTADO — FEFO é a 1ª chave da RPC de conclusão (sql:106-107)
- D1-PIC-M10 — IMPLEMENTADO — /picking → features/picking/pages/PickingPage.tsx com iniciar/concluir via RPC (pickingService.ts:47,62)
- D1-PIC-M11 — IMPLEMENTADO — PickingPage.tsx:42,384 usa BarcodeScanner (câmera, BarcodeDetector + polyfill @zxing/library dinâmico, BarcodeScanner.tsx:57)
- D1-PIC-M28 — IMPLEMENTADO — generate-pick-list usa estoque_posicao (:65-69)
- D1-PIC-M29 — IMPLEMENTADO — picking-assign usa tarefas/user_roles/profiles
- D1-PIC-M30 — IMPLEMENTADO — picking-confirm sem pick_lists/decrease_location_stock (TSV: tabelas reais, MISSRPC vazio)
- D1-PIC-M31 — IMPLEMENTADO — picking-optimize não usa mais picking_routes (comentário :20)

**ondas**

- D1-OND-M3 — OBSOLETO — wave-create inexistente; criação é insert do NovoOndaDialog
- D1-OND-M14 — IMPLEMENTADO — ondas_separacao com RLS + tenant; consumida (src=2, edges=3)
- D1-OND-M15 — IMPLEMENTADO — wave-planning não usa mais picking_waves (TSV)
- D1-OND-M16 — IMPLEMENTADO — wave-release usa ondas_separacao/tarefas (TSV)

**expedicao-romaneio**

- D1-EXP-M5 — IMPLEMENTADO — create-sales-order usa produtos/orders/order_items (TSV); sem chamador
- D1-EXP-M6 — IMPLEMENTADO — packing-start usa orders/order_items/audit_log (TSV)
- D1-EXP-M11 — IMPLEMENTADO — carrier-track grava current_status (:67-68,96) e é chamado por IntegracaoTransportadoras.tsx:106
- D1-EXP-M14 — IMPLEMENTADO — /romaneios → pages/Romaneios.tsx (682 l., acima de 150)
- D1-EXP-M19 — IMPLEMENTADO — status do item vem de comprovantes_entrega (shippingService.ts:14,33,62)
- D1-EXP-M23 — IMPLEMENTADO — cancelarRomaneio na UI (Romaneios.tsx:110,170)
- D1-EXP-M27 — IMPLEMENTADO — cancel-order usa orders (TSV)
- D1-EXP-M31 — IMPLEMENTADO — shipping-manifest não usa shipping_manifests (:12-13)

**trocas-devolucoes**

- D1-TRO-M3 — IMPLEMENTADO — RegistroCard.tsx:26,38 mapeia recebido↔recebido; WorkflowProgress.tsx:10 inclui recebido
- D1-TRO-M5 — IMPLEMENTADO — enum de 7 estados (20251220131534_…sql:5) mapeado 1:1 (RegistroCard.tsx:5-38)
- D1-TRO-M6 — IMPLEMENTADO — /trocas e /trocas-dashboard (analyticsRoutes.tsx:107,119); workflow com recebido; guarda de concorrência (useTrocasDevolucoes.ts:167-177, F141); recusa com justificativa (RecusaDialog.tsx, 9613bd1)
- D1-TRO-M7 — IMPLEMENTADO — TDForm inexistente; equivalente NovoRegistroDialog
- D1-TRO-M8 — IMPLEMENTADO — 6 rótulos UI + recebido mapeados (RegistroCard.tsx)

**inventario-ciclico**

- D1-INV-M1 — OBSOLETO — counting-service inexistente; contagem feita no hook (useInventarioCiclico/index.ts:227-299)
- D1-INV-M9 — IMPLEMENTADO — inventario_ciclos com RLS + tenant; consumida
- D1-INV-M11 — IMPLEMENTADO — adjust-inventory usa ajustes_estoque (TSV)

**transportadoras-frete**

- D1-TRA-M5 — IMPLEMENTADO — carrier-label usa shipments (:45,57), não shipping_labels
- D1-TRA-M10 — IMPLEMENTADO — carrier-track chamado por IntegracaoTransportadoras.tsx:106
- D1-TRA-M16 — IMPLEMENTADO — carrier-track equivalente, com chamador
- D1-TRA-M24 — IMPLEMENTADO — /transportadoras → IntegracaoTransportadoras.tsx com rastreio real (:96-106) persistindo current_status
- D1-TRA-M25 — IMPLEMENTADO — rastreamento_historico com RLS e escrita pela RPC de picking
- D1-TRA-M28 — IMPLEMENTADO — carrier-track usa correios.ts e tem chamador
- D1-TRA-M29 — IMPLEMENTADO — persistência em current_status corrigida (carrier-track/index.ts:38,67-68)

**scanner-etiquetas**

- D1-SCA-M3 — IMPLEMENTADO — components/scanner/BarcodeScanner.tsx consumido em PickingPage.tsx:42,384
- D1-SCA-M4 — IMPLEMENTADO — BarcodeScanner usa câmera (BarcodeDetector + @zxing dinâmico, :6,57); QRScanner.tsx
- D1-SCA-M5 — OBSOLETO — jsqr não está mais no package.json (removido)
- D1-SCA-M9 — IMPLEMENTADO — @zxing/library importado dinamicamente (BarcodeScanner.tsx:57) em tela real
- D1-SCA-M13 — IMPLEMENTADO — equivalente scanner-ocr (mantem) chamado por ScannerOCR.tsx/useScanner.ts
- D1-SCA-M14 — IMPLEMENTADO — equivalente print-label (mantem); /etiquetas gera PDF no cliente (pdfGenerators.ts:174)
- D1-SCA-M15 — IMPLEMENTADO — polyfill roda na PickingPage (BarcodeScanner.tsx:57)

**relatorios-exportacao**

- D1-REL-M1 — OBSOLETO — @react-pdf/renderer removido do package.json; PDF via jspdf (pdfGenerators.ts:174)
- D1-REL-M3 — OBSOLETO — xlsx não declarado; XLSX via exceljs dinâmico (ExportButton.tsx:39)
- D1-REL-M6 — IMPLEMENTADO — equivalente components/ImportExport/ExportButton.tsx + /import-export (F129, 6bbfd23)
- D1-REL-M11 — IMPLEMENTADO — useCurvaABC.ts:85-114 por giro 80/95
- D1-REL-M23 — IMPLEMENTADO — ABCAnalysisPage.tsx:17,33 trata error
- D1-REL-M24 — IMPLEMENTADO — agendados enviados de verdade: cron horário 20261205120000_F667_…sql:28 → relatorios-agendados-enviar (:60,89,109). Deploy da edge: NV (fora do decisao-edges.json)

**dashboard-kpis**

- D1-DAS-M2 — IMPLEMENTADO — /dashboard-gerencial → MultiWarehouseDashboardPage, rpc get_multi_warehouse_dashboard (useMultiWarehouseDashboard.ts:29), menu sidebarNavData.ts:155
- D1-DAS-M3 — OBSOLETO — Victory nunca adotado; gráficos via recharts (31 imports)
- D1-DAS-M6 — IMPLEMENTADO — equivalente DashboardActivityFeed
- D1-DAS-M8 — IMPLEMENTADO — /curva-abc trata erro (ABCAnalysisPage.tsx:33)
- D1-DAS-M10 — IMPLEMENTADO — pages/Dashboard.tsx sem o .limit(1) do giro (grep 0)
- D1-DAS-M13 — IMPLEMENTADO — dashboard-stats chamado por useDashboard/useRealtimeKPIs
- D1-DAS-M14 — IMPLEMENTADO — idem 13
- D1-DAS-M24 — IMPLEMENTADO — /admin/saude-backend no menu (sidebarNavData.ts:274) → backend-health
- D1-DAS-M25 — IMPLEMENTADO — metas_kpi seedada (20251216161833_…sql:131) e lida

**alertas-notificacoes**

- D1-ALE-M1 — OBSOLETO — send-notification inexistente; equivalente notifications/notify-user (mantem) com chamador (NotificationCenter.tsx, NotificationContext)
- D1-ALE-M6 — OBSOLETO — react-hot-toast não declarado; toasts via sonner/use-toast
- D1-ALE-M7 — IMPLEMENTADO — equivalente alert-expiration agendado (20261121130000_AUTO01_alert-expiration-cron.sql), lê lotes
- D1-ALE-M17 — IMPLEMENTADO — urgente tratado (AlertasInteligentes.tsx:69,78)
- D1-ALE-M20 — IMPLEMENTADO — alertas_historico com RLS, escrita por crons/edges e lida na UI
- D1-ALE-M21 — IMPLEMENTADO — notificacoes com RLS, escrita por notifications/notify-user, lida na UI
- D1-ALE-M25 — IMPLEMENTADO — alert-expiration usa lotes/produtos/alertas_historico (TSV)
- D1-ALE-M26 — IMPLEMENTADO — alert-pending-orders usa orders/stock_alerts
- D1-ALE-M27 — IMPLEMENTADO — alert-stock-low usa estoque_posicao/produtos/stock_alerts
- D1-ALE-M28 — IMPLEMENTADO — enviarAlertaDivergencia chamado em RelatorioDivergencias (useDivergencias usado em RelatorioDivergencias.tsx:28); e-mail real F668
- D1-ALE-M30 — IMPLEMENTADO — notifications usa notificacoes
- D1-ALE-M31 — IMPLEMENTADO — stock-alert usa produtos/alertas_config/alertas_historico, cron 20261121120000

**ia**

- D1-IA-M2 — OBSOLETO — modelo não usado; decisão de provedor é do dono
- D1-IA-M3 — OBSOLETO — idem
- D1-IA-M4 — OBSOLETO — idem
- D1-IA-M5 — IMPLEMENTADO — ai-classification grava audit_log (TSV), não ai_logs

**integracoes-externas-erp-marketplace**

- D1-INT-M9 — IMPLEMENTADO — edi-process usa audit_log (TSV), não edi_documents; nao-publicada
- D1-INT-M20 — IMPLEMENTADO — bug update_stock corrigido (integration-sap/index.ts:77 usa !data?.warehouse)
- D1-INT-M31 — OBSOLETO — batch-import removido e arquivado (5d8fff9, 32006ee)
- D1-INT-M32 — IMPLEMENTADO — integration_logs criada (20261121161500_ERP01_integration_backbone.sql)

**api-publica**

- D1-API-M5 — OBSOLETO — external-db-bridge removido de produção (decisao-edges.json)
- D1-API-M18 — IMPLEMENTADO — /admin/api → ApiPortalPage com menu (sidebarNavData.ts:277)
- D1-API-M20 — IMPLEMENTADO — idem 18
- D1-API-M23 — OBSOLETO — external-db-bridge removido

**pagamentos-financeiro**

- D1-PAG-M3 — IMPLEMENTADO — boleto-generate usa pagamentos (20261130140000_UI_pagamentos_registro.sql)
- D1-PAG-M4 — IMPLEMENTADO — invoice-generate usa pagamentos
- D1-PAG-M5 — IMPLEMENTADO — payment-create usa pagamentos
- D1-PAG-M6 — IMPLEMENTADO — pix-generate usa pagamentos

**gamificacao**

- D1-GAM-M1 — IMPLEMENTADO — equivalente XPBar.tsx em /gamificacao
- D1-GAM-M2 — IMPLEMENTADO — equivalente ConquistasSystem.tsx
- D1-GAM-M3 — IMPLEMENTADO — equivalente PlacarLideres.tsx
- D1-GAM-M9 — IMPLEMENTADO — conquistas_definicoes com RLS e 3 consumidores
- D1-GAM-M10 — IMPLEMENTADO — conquistas_usuarios idem
- D1-GAM-M11 — IMPLEMENTADO — desafios_diarios idem
- D1-GAM-M12 — IMPLEMENTADO — desafios_usuarios idem
- D1-GAM-M13 — IMPLEMENTADO — gamificacao_usuarios idem (5 consumidores)
- D1-GAM-M14 — IMPLEMENTADO — xp_historico idem

**multi-tenant**

- D1-MT-M1 — IMPLEMENTADO — tenants/tenant_members sem GRANT a anon; isolamento RESTRICTIVE (20261127090000_SEC_tenant_isolation_endurecer.sql)
- D1-MT-M2 — IMPLEMENTADO — Fases 2 e 3 em migration (20261122134000_WMS9_fase2…, 20261122141000_WMS9_fase3…) + sem fallback default (20261205110000_…F469)
- D1-MT-M3 — IMPLEMENTADO — useUserTenants consumido por contexts/TenantContext.tsx:78 (provider em AppProviders.tsx:8)
- D1-MT-M4 — IMPLEMENTADO — idem 3

**pwa-mobile-offline**

- D1-PWA-M1 — OBSOLETO — workbox-* não declarados; PWA via vite-plugin-pwa 2.0.0 (que embute workbox)
- D1-PWA-M17 — IMPLEMENTADO — equivalente useOnlineStatus

**realtime**

- D1-RT-M1 — OBSOLETO — socket.io-client nunca adotado; realtime via supabase-js
- D1-RT-M2 — OBSOLETO — realtime-kpis inexistente; /dashboard-realtime usa postgres_changes
- D1-RT-M3 — OBSOLETO — realtime-updates inexistente; idem

**armazenamento-arquivos**

- D1-ARM-M2 — IMPLEMENTADO — merge-pdfs não usa mais merged_documents (index.ts:10), grava no bucket backups (:132-140)
- D1-ARM-M6 — IMPLEMENTADO — bucket backups criado (20261205130000_V11_bucket_backups.sql, #588)
- D1-ARM-M7 — IMPLEMENTADO — upload-file usa bucket existente (index.ts:7,27)

**regras de negócio**

- D1-RN-05 — IMPLEMENTADO — supabase/migrations/20261205110000_SEC_effective_tenant_sem_fallback_F469.sql + 20261122134000_WMS9_fase2_tenant_isolation.sql — isolamento por tenant sem fallback "default" (aplicação em produção NAO_VERIFICAVEL: medir pg_policies RESTRICTIVE)
- D1-RN-06 — IMPLEMENTADO — src/features/receiving/pages/ConferenciaRecebimento.tsx:188 — qualquer diferença conferido×esperado grava divergencia (sem tolerância)
- D1-RN-07 — IMPLEMENTADO — supabase/migrations/20261203100000_QUAL_operador_update_triagem.sql — operador conclui a própria triagem
- D1-RN-08 — IMPLEMENTADO — src/hooks/useInventarioCiclico/index.ts:264-270 — divergência de contagem com tolerância (bloqueada na prática por D1-INV-M3)

## Contradições e regressões

**Regressões / defeitos introduzidos depois de 29/11**
- **F670 (commit a8d71f2, 05/12)** declara que as edges funcionam e estão aplicadas em produção. No código isso não acontece: as 5 edges (picking-skip, picking-cancel, wave-cancel, return-order, receiving-inspect) usam `createClient(URL, SERVICE_ROLE_KEY)` sem repassar `Authorization`. Todas as RPCs começam com `IF auth.uid() IS NULL THEN RAISE EXCEPTION` (20261205150000_F670_rpcs_picking_onda_devolucao.sql:24,66,110,175,222), então cada chamada termina em erro. `inspecionar_recebimento` ainda exige admin/supervisor.
- `@zxing/library` (scanner de câmera reativado) declara engines `node >= 24` no package-lock.json, enquanto CI e CD rodam node 22 (ci.yml:21,64; cd.yml:31). Hoje é só aviso, mas fica um risco de incompatibilidade.

**Doc × código**
- O doc diz que o multi-tenant está na Fase 1 e que a Fase 2 está pendente (`docs/agentes/regras-dominio.md:63-67`, `ESTADO_ATUAL.md:150-152`). Mas a Fase 2 e a Fase 3 já existem em migration (20261122134000_WMS9_fase2_tenant_isolation.sql, 20261122141000_WMS9_fase3…), e o fallback default foi removido em 20261205110000_SEC_effective_tenant_sem_fallback_F469.sql. O doc ficou para trás; a aplicação em produção não foi verificada.
- `docs/agentes/regras-dominio.md:33-36` diz que `quality-inspection` "existe". No HEAD é um stub de eco com 35 linhas e não está publicado.
- Os enums divergem de `regras-dominio.md`. O recebimento tem `quarentena` além dos estados da linha :19. O romaneio tem `cancelado` (cancelarRomaneio em Romaneios.tsx:110), que não está na linha :24. O picking usa a prioridade `critica` (PickingPage.tsx:458), que não existe no enum (o enum tem `urgente`). Os tipos de tarefa usam `bloqueado` (types/tarefas.ts:18), mas o enum tem `bloqueada`.
- `ResultadoTriagem` está definido duas vezes com valores diferentes: `aprovado_parcial` em src/types/triagem.ts:9 e `ressalva` em src/features/quality/types/index.ts:10. O banco aceita `ressalva`, mas a UI só envia aprovado/reprovado (FormularioTriagem.tsx:247).
- README.md:37 diz que há shells Capacitor iOS e Android. Não existem `ios/` nem `android/`, e `@capacitor/core` não tem nenhum import.
- A doc técnica (DOCUMENTACAO_TECNICA_ESTOKI_WMS.md) lista Victory, leaflet/react-leaflet, socket.io-client, workbox-*, @react-pdf/renderer, jsqr e xlsx. Nenhum deles está declarado no package.json. Por outro lado, `pdf-lib` está declarado e não tem nenhum import.
- O PLANO_MELHORIAS_2026 fala em `public/openapi.json`, mas o spec está em `src/contracts/openapi.json` (247 paths) e inclui funções que não existem (migrate-helper, batch-import, check-expiration).
- `docs/ARCHITECTURE.md:81-82` ainda descreve `from(estoque).limit(500)` e a queryKey `["estoque"]`. O código usa `["estoque-posicoes"]` (useEstoque.ts:31,35,54).
- A regra exige `withLogging()` em toda edge (AGENTS.md), mas só 4 `index.ts` usam.

**Funcionalidade aparente × efeito real**
- A tela /kpis e o `checkKPIs` (useKPIAlerts.ts:94) leem `metricas_operacionais`, que nada popula: os indicadores ficam sempre zerados.
- A tela /inventario permite criar e iniciar um ciclo, mas é impossível registrar contagem (D1-INV-M3).
- O contador de avisos em AlertasInteligentes.tsx:242 está fixo em `avisosCount={0}`.
- A configuração de alertas é editável (`alertas_config`, 20261130120000), mas `alert-expiration` não lê essa tabela. Os tipos gargalo_triagem, item_sem_movimentacao e posicao_ociosa não têm produtor.
- Realtime: o front escuta lotes, estoque_posicao, alertas_historico, audit_log, produtos, rastreamento_historico, romaneios, romaneio_itens, gamificacao_usuarios e conquistas_definicoes. Nenhuma delas está em `supabase_realtime` nas migrations, então esses listeners não recebem evento, a menos que produção difira (NAO_VERIFICAVEL; medir `pg_publication_tables`).
- `/monitor` (DashboardOperacional) não tem guarda de papel (App.tsx:51-59).
