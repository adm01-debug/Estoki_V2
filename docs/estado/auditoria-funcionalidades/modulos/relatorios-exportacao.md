# Relatórios e exportação

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 6             | 19       | 9                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Biblioteca @react-pdf/renderer (PDF React)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:645` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dependência continua declarada e não usada (código morto de dependência)
- **Evidência no HEAD:**
  - package.json:106 ainda declara "@react-pdf/renderer": "^4.5.1"
  - grep -rln 'react-pdf' em src e supabase/functions: sem resultado — nenhum import

### M2. Biblioteca pdf-lib (manipulação de PDF)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:644` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dependência continua declarada e não usada
- **Evidência no HEAD:**
  - package.json:149 ainda declara "pdf-lib": "^1.17.1"
  - grep -rln 'pdf-lib\|PDFDocument' em src e supabase/functions: sem resultado — nenhum import

### M3. Biblioteca xlsx (geração de XLSX)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:642` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Geração de XLSX continua via exceljs, não via xlsx/SheetJS como o documento afirma
- **Evidência no HEAD:**
  - grep '"xlsx"' em package.json: sem resultado — pacote xlsx continua ausente
  - grep "from 'xlsx'"/esm.sh/npm:xlsx em src e supabase/functions: sem resultado
  - src/utils/exportExcel.ts:11,55 continua usando (await import('exceljs')).default para gerar XLSX; package.json:130 declara exceljs ^4.4.0

### M4. Edge Function export-pdf

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:652` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub sem geração de PDF real
  - Client service_role criado e não usado
  - Sem chamador (código morto)
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/export-pdf/index.ts:12-24 — client service_role criado em :12-15 e nunca usado; handler só devolve {success:true, function:'export-pdf', ...v.data} (sem gerar PDF)
  - grep 'export-pdf' em src/, supabase/migrations/, outras edges e .github/: nenhum chamador real (só report-export-pdf, função distinta, aparece por coincidência de substring)
  - src/pages/Relatorios.tsx:256-258 — PDF continua gerado no cliente via jspdf/jspdf-autotable, confirmando que a edge function é código morto

### M5. Edge Function export-products

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:654` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub sem exportação real
  - Client service_role criado e não usado
  - Sem chamador (código morto)
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/export-products/index.ts:12-24 — client service_role criado e não usado; handler só ecoa {success:true, function:'export-products', ...v.data}
  - grep 'export-products' em src/, migrations, outras edges, .github: sem chamador
  - git log --oneline -- supabase/functions/export-products/index.ts → único commit 52b02f6 (12/11/2026), antes do audit antigo (1412962, 19/11/2026)

### M6. Exportador de Dados (DataExporter)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:635` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - componente DataExporter continua não existindo em nenhum lugar do repo
- **Evidência no HEAD:**
  - grep 'DataExporter' em src/ (_.ts,_.tsx) — zero ocorrências no HEAD
  - ls src/components/relatorios/ — ainda só ReportFilters.tsx, RelatorioFilters.tsx, RelatorioTable.tsx; sem DataExporter.tsx
  - src/pages/Relatorios.tsx:13 ainda importa exportToExcel de @/utils/exportExcel e usa jsPDF (doc.save), restrito às movimentações filtradas — mesmo padrão não reutilizável de antes

### M7. Story RelatorioCard

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Componente RelatorioCard inexistente
  - Story inexistente
  - Storybook não configurado
- **Evidência no HEAD:**
  - grep -rn RelatorioCard src/: zero resultados — componente não existe
  - find . -name '_.stories._' fora de node_modules: zero arquivos no repo
  - package.json:26-27 ainda tem scripts storybook/build-storybook; 186-187 deps @storybook sem .storybook/

### M8. Teste reportWorker.test.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:62` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - src/workers/reportWorker.ts e o teste correspondente continuam não existindo
- **Evidência no HEAD:**
  - ls src/workers no HEAD 37217c6: diretório não existe
  - find . -iname 'reportWorker*' (fora node_modules): 0 arquivos

### M9. Testes Print: PrintFooter, PrintHeader, PrintLayout, PrintPreview

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:100` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum dos 4 testes (PrintFooter, PrintHeader, PrintLayout, PrintPreview) existe
  - vitest.config.ts:20 continua sem medir src/components/, então o gate não cobra isso
- **Evidência no HEAD:**
  - src/components/print/: PrintButton.tsx, PrintFooter.tsx, PrintHeader.tsx, PrintLayout.tsx, PrintPreview.tsx, index.ts — componentes continuam existindo
  - find . -iname '_Print_.test.*' (fora node_modules) no HEAD 37217c6: 0 arquivos — nenhum teste criado

### M10. Builder de relatórios personalizáveis (drag-and-drop)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:54` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma UI de drag-and-drop para relatórios personalizados
  - report-custom tem lógica real mas sem chamador em src/, migration ou outra edge, e sem withLogging
- **Evidência no HEAD:**
  - grep -rln 'ReportBuilder\|report-builder\|CustomReport\|RelatorioPersonalizado' em src: sem resultado — nenhuma UI de drag-and-drop ainda
  - src/pages/Relatorios.tsx:344-345 continua só com abas fixas 'Movimentações' e 'Estoque & FEFO' (TabsTrigger), sem builder
  - supabase/functions/report-custom/index.ts:1-54 deixou de ser stub: agora valida com Zod (RelatorioExportSchema), exige sessão (exigirSessao, linha 20) e chama a função 'reports' (action inventory_summary) com lógica real — commit 602f804 'feat(edges): envelope de erro 422 unico + 20 stubs executando regra de negocio real (#366)'

### M11. Curva ABC: A 80% / B 15% / C 5%

- **Fonte:** `docs/agentes/regras-dominio.md:47` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Classificação por valor de estoque, não por 'movimento' como diz a regra de domínio
  - Hook duplicado e morto em src/hooks/useABCAnalysis.ts continua
- **Evidência no HEAD:**
  - src/features/analytics/hooks/useCurvaABC.ts:128,130,132 percentual_acumulado <= 80 → A; <= 95 → B; senão C
  - Hook usado por src/features/analytics/pages/ABCAnalysisPage.tsx
  - src/hooks/useABCAnalysis.ts ainda existe com a mesma regra, mas sem importador fora de si mesmo (continua código morto)

### M12. Edge Function accuracy-report

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:658` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem chamador em src/, migrations ou outra edge
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/accuracy-report ainda não existe (ls falhou); equivalente continua supabase/functions/report-inventory-accuracy/index.ts
  - report-inventory-accuracy/index.ts:17-46 deixou de ser stub: exige sessão (exigirSessao), valida com Zod e chama 'reports' com report='inventory_accuracy'
  - supabase/functions/reports/index.ts:720-748 implementa inventoryAccuracy() com cálculo real: lê inventario_contagens, calcula divergentes/acertos/acuracidade_percent — não é mais placeholder — commit 602f804 (#366)

### M13. Edge Function daily-report

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:655` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum cron.schedule ou pg_net aciona report-daily
  - Sem chamador real em src/ ou outra edge, e sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/daily-report ainda não existe; equivalente continua supabase/functions/report-daily/index.ts
  - report-daily/index.ts:19-55 deixou de ser stub: exige sessão, valida com Zod (janela padrão de 1 dia) e chama 'reports' com report='inventory_summary' — commit 602f804 (#366)
  - grep -rln 'report-daily' em src/supabase/.github/scripts: só o próprio arquivo e scripts/edge-functions/medir-stubs.mjs (script de medição, não chamador de produção)

### M14. Edge Function generate-danfe

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:653` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome documentado (generate-danfe) continua inexistente
  - Não gera PDF/arquivo real, só JSON
  - Sem chamador no front (código morto)
  - Sem withLogging; `any` em :54 continua
- **Evidência no HEAD:**
  - supabase/functions/generate-danfe ainda não existe; equivalente continua supabase/functions/danfe-generate/index.ts (96 linhas, inalterado)
  - danfe-generate/index.ts:34 — comentário 'Gerar estrutura DANFE (em produção geraria PDF real)'; :35-79 monta apenas um objeto JSON com os dados do DANFE
  - danfe-generate/index.ts:81-85 — marca danfe_generated/danfe_file em nfe_documents sem gerar nenhum arquivo

### M15. Edge Function generate-excel

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:651` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Gera TSV disfarçado de Excel, não XLSX
  - Sem chamador (código morto)
  - Sem withLogging; `any` em :16
- **Evidência no HEAD:**
  - supabase/functions/generate-excel/index.ts:14-23 — gera TSV (join com '\t') servido com Content-Type application/vnd.ms-excel; não é XLSX real
  - grep 'generate-excel' em src/, migrations, outras edges, .github: sem chamador
  - src/utils/exportExcel.ts:11 — Excel real continua gerado no cliente via ExcelJS

### M16. Edge Function import-csv (Importar CSV)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:960` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Stub sem importação real
  - Sem chamador em código (código morto)
  - Sem withLogging
  - Client service_role criado sem uso
- **Evidência no HEAD:**
  - supabase/functions/import-csv/index.ts:13-25 — client service_role criado e não usado; handler só ecoa {success:true, function:'import-csv', ...v.data}, não importa nada
  - grep 'import-csv' em src/, migrations, outras edges, .github: sem chamador
  - src/lib/csvImporter.ts e src/components/ImportExport/ImportSection.tsx continuam existindo — importação real é client-side via papaparse

### M17. Edge Function monthly-report

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:657` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome documentado (monthly-report) ainda não existe, só o equivalente report-monthly
  - Sem chamador nem agendamento (cron) — código morto
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/monthly-report continua inexistente; equivalente report-monthly/index.ts agora tem 55 linhas (era stub de 29)
  - report-monthly/index.ts:20-22 — agora exige sessão (exigirSessao) e só aceita POST (metodoNaoPermitido)
  - report-monthly/index.ts:28-50 — valida corpo com RelatorioPeriodoSchema e repassa para a função `reports` real com report:'inventory_summary', devolvendo dados de verdade (não mais só {success:true})

### M18. Edge Function performance-report

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:659` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome documentado performance-report ainda não existe
  - Função real (report-picking-performance) sem chamador — código morto
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/performance-report continua inexistente; equivalente report-picking-performance/index.ts agora tem 51 linhas (era stub de 29)
  - report-picking-performance/index.ts:17-19 — exige sessão e só aceita POST
  - report-picking-performance/index.ts:24-46 — valida corpo e repassa para `reports` com report:'picking_performance', devolvendo métricas reais

### M19. Edge Function supplier-report (Relatório de Fornecedores)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:660` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - ainda sem chamador em src/, outra edge ou cron — código morto do ponto de vista de quem invoca
  - nome documentado 'supplier-report' continua não existindo
  - sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/report-supplier-performance/index.ts:1-51 (lido no HEAD) — não é mais eco: valida com RelatorioPeriodoSchema próprio (linhas 9-13), exige sessão (exigirSessao, linha 17) e delega para a função 'reports' com action 'supplier_performance'
  - supabase/functions/reports/index.ts:683-717 — supplierPerformance() lê de fato a tabela fornecedor_scores e calcula score_medio/críticos — não é mais stub
  - git log -- supabase/functions/report-supplier-performance/index.ts → 602f804 e 52fe7d7, ambos de 2026-11-28 (dentro dos 224 commits após o baseline 1412962)

### M20. Edge Function turnover-report (Relatório de Giro)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:661` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - continua sem chamador (código morto)
  - nome documentado 'turnover-report' continua não existindo
  - a ação delegada é histórico de movimentações, não um cálculo de giro de estoque propriamente dito
  - sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/report-turnover/index.ts:1-51 (lido no HEAD) — valida com RelatorioPeriodoSchema próprio, exige sessão, e delega para 'reports' com action 'stock_movement_history'
  - supabase/functions/reports/index.ts:216-246 — stockMovementHistory() consulta de fato a tabela stock_movements (criada e com RLS em supabase/migrations/20260522135907_d6535911...sql:83,126,138) e agrega por tipo — não é mais stub que só ecoa o payload
  - git log -- supabase/functions/report-turnover/index.ts → 602f804 (2026-11-28), após o baseline

### M21. Edge Function weekly-report (Relatório Semanal)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:656` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - report-weekly ainda sem chamador (código morto)
  - cron-weekly continua com o bug de 'supabase.raw' e o efeito colateral destrutivo de apagar activity_logs, sem nenhuma correção
  - nenhum cron.schedule foi criado para o relatório semanal
- **Evidência no HEAD:**
  - supabase/functions/report-weekly/index.ts:1-56 (lido no HEAD) — valida com RelatorioPeriodoSchema (janela padrão de 7 dias, linha 14), exige sessão, delega para 'reports' com action 'inventory_summary' — deixou de ser eco puro
  - git log -- supabase/functions/report-weekly/index.ts → 602f804 e 52fe7d7 (2026-11-28)
  - supabase/functions/cron-weekly/index.ts:1-77 (lido no HEAD) — INALTERADO: ainda usa 'supabase.raw("min_stock")' (linha 24, inexistente no supabase-js v2), ainda apaga activity_logs com mais de 30 dias (linhas 30-36), ainda só conta destinatários do weekly_digest sem enviar nada (linhas 43-48); git log -1 → 52b02f6, anterior ao baseline, sem alteração

### M22. Edge function abc-analysis

- **Fonte:** `docs/agentes/regras-dominio.md:47` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging em abc-analysis/index.ts
  - Sem chamador de produção — só chamado pelo simulation-test (SimulationPage.tsx:43)
- **Evidência no HEAD:**
  - supabase/functions/abc-analysis/index.ts:36-99 agora consulta de fato 'lotes'/'produtos', agrega valor por produto e classifica A/B/C por percentual acumulado (não é mais stub que ecoa o input) — commit 602f804
  - abc-analysis/index.ts:6-7 CORS e 25-26 exigirSessao; 32-34 Zod CortesSchema; try/catch 31-124
  - grep withLogging supabase/functions/abc-analysis/index.ts: 0 ocorrências — ainda sem withLogging

### M23. Página ABCAnalysisPage

- **Fonte:** `docs/agentes/regras-dominio.md:47-48` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Página não trata estado de erro da query
  - Estado vazio não tratado em ABCStatsCards/ABCCharts
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:25,200 — rota 'curva-abc' carrega src/features/analytics/pages/ABCAnalysisPage.tsx
  - ABCAnalysisPage.tsx:16 desestrutura só { produtos, loading, recalcular, getEstatisticas } de useCurvaABC — não consome 'error'
  - src/features/analytics/hooks/useCurvaABC.ts:189,252 expõe 'error', mas a página nunca o lê/exibe

### M24. Relatórios agendados sem cron: report-daily, report-weekly, report-monthly

- **Fonte:** `docs/estado/EVIDENCIAS.md:231-234` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem cron.schedule/workflow agendando report-daily/weekly/monthly
  - Sem chamador externo em src/ ou .github/
  - Sem withLogging nos três arquivos
- **Evidência no HEAD:**
  - supabase/functions/report-daily/index.ts:32-48 agora faz fetch real para functions/v1/reports com action inventory_summary e devolve o resultado — não é mais stub que ecoa input (commit 52fe7d7); report-weekly/report-monthly idênticos trocando só a janela de dias (7/30)
  - grep -rl cron.schedule supabase/migrations/ \| xargs grep -n 'report-daily\|report-weekly\|report-monthly': nenhuma ocorrência — continuam sem agendamento (os cron.schedule existentes são para reorder-check, stock-alert, alert-expiration, produtos-sync)
  - grep -rln report-daily\|report-weekly\|report-monthly src/ .github/: vazio — nenhum chamador externo (só se chamam entre si via 'reports')

### M25. Relatórios personalizáveis

- **Fonte:** `docs/ROADMAP.md:19` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ainda não há construtor de relatório (seleção de colunas/métricas/fontes) em /relatorios
  - SavedFiltersManager/SavedFiltersDropdown continuam fora da tela de relatórios
  - relatorios_agendados continua sem executor/cron; envio permanece manual
  - report-custom, apesar de agora ter lógica real, continua sem chamador
- **Evidência no HEAD:**
  - supabase/functions/report-custom/index.ts:1-51 (lido no HEAD) — deixou de ser eco puro: valida com RelatorioExportSchema próprio, exige sessão e delega para 'reports' (action inventory_summary)
  - src/pages/Relatorios.tsx — grep 'SavedFiltersDropdown\|SavedFiltersManager\|useSavedFilters' = nenhuma ocorrência: a tela de relatórios continua sem seleção de colunas/métricas e sem filtros salvos
  - SavedFiltersDropdown (src/components/filters/SavedFiltersDropdown.tsx) passou a ser usado em várias telas (src/pages/Produtos.tsx:16,254; Lotes.tsx:1,284; Movimentacao.tsx:3,203; Romaneios.tsx:1,389; GestaoTarefas.tsx:40,208; AlertasInteligentes.tsx:22,194) mas não em /relatorios — a lacuna específica citada ('não em /relatorios') permanece

### M26. Schema Zod específico para imports

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - import-csv e import-products continuam sem nenhum import real, apesar do schema dedicado
  - cte-import continua com schema genérico
  - ImportSchema de import-data continua local, não compartilhado
- **Evidência no HEAD:**
  - supabase/functions/import-csv/index.ts:1-29 e import-products/index.ts:1-29 (lidos no HEAD) — continuam stubs de 29 linhas que só ecoam {success, function, ...payload}, mesmo usando ImportCsvSchema/ImportProductsSchema específicos; nenhum import de fato acontece
  - supabase/functions/cte-import/index.ts:4 — ainda usa GenericPayloadSchema
  - supabase/functions/import-data/index.ts:22-27 — ImportSchema ainda definido localmente no arquivo (não em _shared/schemas.ts)

### M27. Schema Zod específico para reports

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - scheduler-reports continua com GenericPayloadSchema
  - report-valuation continua totalmente sem Zod (fora da lista dos 15, mas é o caso mais grave remanescente)
- **Evidência no HEAD:**
  - grep 'GenericPayloadSchema' nos 15 arquivos citados pela auditoria antiga (reports, report-daily, report-export-excel, report-export-pdf, report-inventory, report-inventory-accuracy, report-monthly, report-picking-performance, report-receiving, report-shipping, report-supplier-performance, report-turnover, report-weekly, report-custom, scheduler-reports): 14 dos 15 agora têm schema Zod próprio (Re
  - supabase/functions/scheduler-reports/index.ts:4,11 (lido no HEAD) — único que permanece com GenericPayloadSchema/validateInput
  - supabase/functions/report-valuation/index.ts:1-45 (lido no HEAD) — continua sem Zod, sem withLogging, sem exigirSessao, com service_role e consulta a 'products' sem .limit() (linhas 11-14) — inalterado

### M28. generate-pdf-report usa recebimentos inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:153` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Não gera PDF real, devolve JSON em base64
  - Sem withLogging
  - Sem chamador no front
- **Evidência no HEAD:**
  - supabase/functions/generate-pdf-report/index.ts:38-39 — comentário 'Aqui integraria com biblioteca de PDF'; pdfBase64 = btoa(JSON.stringify(...)), ainda não é PDF real
  - index.ts:33 .from('recebimentos') — tabela existe (supabase/migrations/20251220114459_create_recebimentos_table.sql:22 CREATE TABLE, :67 ENABLE RLS)
  - grep withLogging: 0 ocorrências
