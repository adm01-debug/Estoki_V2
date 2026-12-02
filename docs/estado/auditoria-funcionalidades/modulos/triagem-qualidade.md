# Triagem e qualidade

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 5             | 10       | 5                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function quality-control (Controle de Qualidade)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:314` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Edge function quality-control continua inexistente; controle de qualidade é feito direto no cliente
- **Evidência no HEAD:**
  - ls supabase/functions \| grep quality -> só 'alert-quality' e 'quality-inspection'; 'quality-control' não existe
  - grep -rn 'quality-control' src/ supabase/ -> 0 ocorrências
  - src/hooks/useQualityControl.ts:20-30 continua consultando a tabela inspecoes_qualidade direto via supabase.from(), sem edge function

### M2. Edge function triage-complete (Completar Triagem)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:312` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Edge function triage-complete continua inexistente; conclusão roda no cliente via PostgREST
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -i triage/triagem -> vazio; supabase/functions/triage-complete não existe
  - grep -rn 'triage-complete' src/ supabase/ -> 0 ocorrências
  - src/services/qualityService.ts:46-52 update()/finalize() continuam fazendo update direto em eventos_triagem via PostgREST (sem edge function)

### M3. Edge function triage-start (Iniciar Triagem)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:311` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Edge function triage-start continua inexistente; início de triagem é insert direto do cliente
- **Evidência no HEAD:**
  - ls supabase/functions -> nenhum arquivo com 'triage' ou 'triagem' no nome
  - grep -rn 'triage-start' src/ supabase/ -> 0 ocorrências
  - src/services/qualityService.ts:27-37 create() continua inserindo direto em eventos_triagem (insert client-side), sem edge function

### M4. Story TriagemCard

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:144` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Story TriagemCard.stories.tsx não existe
  - Nenhuma config .storybook
  - Dependências do Storybook incompatíveis entre si continuam no package.json sem uso
- **Evidência no HEAD:**
  - find . -name '_.stories._' (fora node_modules): nenhum arquivo encontrado
  - find . -iname '.storybook': diretório de config não existe
  - package.json:26-27 ainda tem os scripts storybook/build-storybook e :186-187 ainda tem @storybook/addon-essentials ^8.6.14 e @storybook/react ^10.6.0, sem stories nem config

### M5. Tabela sem consumidor: quality_inspections

- **Fonte:** `docs/estado/EVIDENCIAS.md:66` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela continua sem consumidor em src/, edges, scripts ou testes
  - Sem GRANT explícito em nenhuma migration
  - Duplicidade com inspecoes_qualidade persiste
- **Evidência no HEAD:**
  - grep -rln 'quality_inspections' em src/ e supabase/functions/: só em src/integrations/supabase/types.ts (tipos gerados), nenhum consumidor real
  - grep 'GRANT.*quality_inspections' em todas as migrations: nenhum resultado — continua sem GRANT explícito
  - src/hooks/useQualityControl.ts:23,39 continua usando inspecoes_qualidade (tabela paralela real), confirmando a duplicidade

### M6. Amostragem ISO 2859-1 na triagem/qualidade

- **Fonte:** `README.md:19 \| README_PT.md:19 \| docs/agentes/regras-dominio.md:10` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela AQL simplificada continua cobrindo só 1 nível/1 AQL
  - Tamanho do lote continua hardcoded em 100, sem relação com o lote real
  - Amostra confirmada continua não persistida no banco
- **Evidência no HEAD:**
  - src/features/quality/components/amostragemUtils.ts:1-23 tabela AQL continua só nível II / AQL 2.5%, idêntica à evidência antiga
  - src/features/quality/pages/TriagemPage.tsx:347 'tamanhoLote={100}' continua hardcoded
  - src/features/quality/pages/TriagemPage.tsx:349-351 onConfirmarAmostra ainda só chama haptics.success(), sem persistir nada no banco

### M7. Componente Formulário de Triagem

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:305` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - arquivo citado no doc histórico (src/components/triagem/TriagemForm.tsx) não existe; só desatualização de nome em doc, sem efeito funcional
  - sem entrada de menu direta para o formulário isolado, só via fluxo lista->item
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:71-80 nova rota 'triagem/:id' carrega FormularioTriagem (antes só existia 'formulario-triagem' sem :id, linha 320-328, que permanece como rota extra/legada)
  - src/features/quality/pages/FormularioTriagem.tsx:44 useParams().id agora recebe o id real; :259-274 trata explicitamente o caso sem id (tela 'Nenhuma triagem selecionada')
  - Links para /triagem/:id agora resolvem: src/features/quality/pages/TriagemPage.tsx:185,661 e src/features/quality/components/triagem-page/QuickScanner.tsx e src/pages/Scanner.tsx:89 navigate(`/triagem/${id}`)

### M8. Edge function alert-quality existe

- **Fonte:** `docs/agentes/regras-dominio.md:34` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua não lendo inspeções nem gerando alerta de verdade (taxa_minima ignorada)
  - Sem withLogging
  - Sem chamador (código morto)
- **Evidência no HEAD:**
  - supabase/functions/alert-quality/index.ts:1-54 continua stub: :38-42 só devolve {success, function:'alert-quality', data: body}, sem consultar inspeção nem gerar alerta real, igual à evidência antiga
  - supabase/functions/alert-quality/index.ts:17-27 mantém auth.getUser()+401 (já existia antes, sem mudança)
  - grep 'withLogging' em alert-quality/index.ts: 0 ocorrências

### M9. Edge function quality-inspection (Inspeção de Qualidade)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:313` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Lógica de inspeção continua inexistente: função só ecoa o payload
  - Client service_role criado e não usado
  - Sem withLogging
  - Sem chamador real (a tela /qualidade usa inspecoes_qualidade direto via useQualityControl, não a edge)
- **Evidência no HEAD:**
  - supabase/functions/quality-inspection/index.ts:1-29 ainda existe com 29 linhas
  - index.ts:17-23 continua apenas ecoando o payload validado ({success, function, timestamp, ...v.data}), sem ler/gravar nenhuma tabela
  - index.ts:11-16 cria client service_role mas não usa para nenhuma query

### M10. Edge function quality-inspection existe

- **Fonte:** `docs/agentes/regras-dominio.md:33-34` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edge continua sem gravar/ler inspeção real, client service_role sem uso
  - Sem withLogging
  - Sem chamador real (a queryKey tem o mesmo nome por coincidência, mas não invoca a função)
  - Zod genérico sem contrato da inspeção
  - catch devolve 400 em vez de 500 para erro interno
- **Evidência no HEAD:**
  - supabase/functions/quality-inspection/index.ts:1-29 continua stub idêntico: GenericPayloadSchema genérico (_shared/schemas.ts:733), client service_role criado em :13-16 e nunca usado, :17-24 só ecoa o payload
  - catch em :26-27 continua devolvendo 400 para erro interno
  - grep -rn 'quality-inspection' em src/hooks/useQualityControl.ts: só a string da queryKey ['quality-inspections'] (linhas 25 e 54), não é chamada à edge — confirma 0 chamadores reais

### M11. Enum resultado de triagem: Aprovado / Reprovado / Parcial

- **Fonte:** `docs/agentes/regras-dominio.md:20` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 'Parcial' continua ausente do enum e da UI
  - eventos_triagem.resultado continua TEXT sem CHECK
  - UI continua usando valores diferentes dos documentados
- **Evidência no HEAD:**
  - supabase/migrations/20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:69 eventos_triagem.resultado continua TEXT com comentário "-- 'aprovado', 'reprovado', 'parcial'", sem CHECK/enum
  - supabase/migrations/20251220114813_create_triagens_table.sql:13-20 enum status_triagem continua aguardando/em_triagem/aprovado/ressalva/reprovado/conserto/descarte, sem 'parcial'
  - src/features/quality/pages/FormularioTriagem.tsx:145 handleSubmit continua só aceitando (resultado: "aprovado" \| "reprovado")

### M12. Foto(s) obrigatória(s) na triagem

- **Fonte:** `docs/agentes/regras-dominio.md:9-10 \| README.md:19 \| README_PT.md:19` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Dois critérios de foto ainda divergentes (quantidade >=2 no passo 3 vs geral+etiqueta no submit)
  - Backend ainda não valida foto obrigatória (só front)
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:71-78 agora existe a rota 'triagem/:id' carregando FormularioTriagem (commit fa53520, PR #196 'fix(triagem): rota com id, tratamento sem id e fotos assinadas') — resolve a tela antes inalcançável
  - src/hooks/useTriagemFotos.ts:66 agora usa createSignedUrl (7 dias) em vez de getPublicUrl — resolve a divergência bucket privado vs URL pública
  - src/features/quality/pages/FormularioTriagem.tsx:148-149 e :241 continuam com critérios divergentes: passo 3 exige fotos.length >= 2 (:241) e o submit exige temFotoGeral && temFotoEtiqueta (useTriagemFotos.ts:127-129, requisitosAtendidos)

### M13. Resultado de triagem Parcial

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:322` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - handleSubmit não aceita resultado 'parcial'
  - Quantidades aprovada/reprovada calculadas na tela não são persistidas
  - Enum status_triagem sem valor 'parcial'
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:70-71 estados quantidadeAprovada/quantidadeReprovada continuam existindo e sendo exibidos (:324, :494, :496), mas handleSubmit (:145) só aceita 'aprovado'\|'reprovado'; o update (:163-168) não envia as quantidades nem nenhum valor 'parcial'
  - supabase/migrations/20251220114813_create_triagens_table.sql:13-21 enum status_triagem continua sem o valor 'parcial' (tem 'ressalva', não 'parcial')
  - grep -rn 'parcial' em src/features/quality e src/services/qualityService.ts -> nenhuma ocorrência de gravação desse resultado

### M14. Resultados de triagem Aprovado e Reprovado

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:320-321` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - coluna eventos_triagem.resultado ainda sem CHECK/enum
  - resultado 'aprovado' ainda não libera estoque automaticamente; só celebração e navegação
- **Evidência no HEAD:**
  - Rota /triagem/:id agora existe (src/routes/wmsRoutes.tsx:71-80) e os links TriagemPage.tsx:185/661, QuickScanner.tsx e Scanner.tsx:89 resolvem corretamente — o formulário que grava aprovado/reprovado deixou de ser inalcançável
  - src/features/quality/pages/FormularioTriagem.tsx:145 handleSubmit(resultado: 'aprovado'\|'reprovado'); :597,610 botões reprovar/aprovar; :163-168 update real via updateTriagem.mutateAsync
  - supabase/migrations/20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:69 eventos_triagem.resultado ainda é TEXT comentado, sem CHECK/enum (gap antigo persiste)

### M15. Triagem cronometrada

- **Fonte:** `README.md:19 \| README_PT.md:19 \| docs/agentes/regras-dominio.md:9` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Duração real (elapsedSeconds) ainda não é persistida; só data_inicio/data_fim calculados no banco
  - taktTime e tempoEstimado continuam hardcoded, não calculados
  - Cronômetro ainda só existe no formulário de detalhe (/triagem/:id, /formulario-triagem), não na lista /triagem
- **Evidência no HEAD:**
  - src/hooks/useTriagemTimer.ts:22-40 hook de cronômetro (elapsedSeconds/formattedTime/start/pause/stop) só é importado por src/features/quality/pages/FormularioTriagem.tsx:21,45-53 (grep -rn 'useTriagemTimer' src confirma só esse consumidor; TriagemPage.tsx não aparece)
  - src/features/quality/pages/FormularioTriagem.tsx:163-167 updateTriagem.mutateAsync envia só {id, resultado, observacoes, data_fim}; elapsedSeconds/formattedTime não vão para o banco
  - src/services/qualityService.ts:30 insert grava data_inicio; :41-54 update genérico; :56-61 finalize grava só resultado/observacoes/data_fim — nenhuma coluna de duração
