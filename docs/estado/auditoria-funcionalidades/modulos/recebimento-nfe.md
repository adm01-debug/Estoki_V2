# Recebimento e NF-e

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 9             | 16       | 5                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function parse-cte (Parse de CT-e)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:282` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - parse-cte continua inexistente; cte-import continua sem qualquer parse de XML de CT-e
  - Zod genérico (GenericPayloadSchema) continua
  - sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/cte-import/index.ts:1-29 (lido no HEAD) — ainda stub: cria client service_role e só devolve {success:true, function:'cte-import', ...payload}; GenericPayloadSchema (linha 4)
  - ls supabase/functions \| grep -i cte,parse → só existem cte-import e parse-excel/parse-pdf; parse-cte continua inexistente
  - grep 'cte-import' em src/ — nenhum chamador

### M2. Edge functions receiving-cancel / receiving-inspect(ion) / receiving-reject

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:271-274` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - as 3 funções continuam sem nenhuma lógica de negócio (cancelar/inspecionar/rejeitar)
  - sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/receiving-cancel/index.ts:1-29, receiving-inspect/index.ts:1-29, receiving-reject/index.ts:1-29 (lidos no HEAD) — código idêntico ao da auditoria antiga: GenericPayloadSchema + cria client e só devolve {success:true, function:'<nome>', ...payload}, não toca nenhuma tabela
  - grep 'receiving-cancel\|receiving-inspect\|receiving-reject' em src/ — nenhum chamador
  - git log --oneline -1 para os 3 arquivos → 52b02f6, anterior ao commit-base; sem alteração

### M3. Schema Zod específico para receiving

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - nenhum schema Zod dedicado (supplier_id/warehouse_id/items[]) foi criado para as 6 funções receiving-*
- **Evidência no HEAD:**
  - grep -i 'receiv' em supabase/functions/_shared/schemas.ts — ainda sem ReceivingSchema dedicado (só confirmações pontuais já existentes antes)
  - receiving-cancel\|inspect\|reject/index.ts:4 — ainda usam GenericPayloadSchema
  - receiving-create\|confirm\|putaway/index.ts:5 — ainda importam GenericPayloadSchema sem chamar validateInput

### M4. Story FornecedorCard

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Componente FornecedorCard inexistente
  - Story inexistente
  - Nenhum .storybook/ no repo
- **Evidência no HEAD:**
  - find . -name '_.stories._' fora de node_modules: zero resultados em todo o repo
  - ls .storybook: 'No such file or directory' (confirmado agora)
  - grep -rn FornecedorCard src/: zero resultados — componente não existe

### M5. Story RecebimentoCard

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - RecebimentoCard.stories.* inexistente
  - Storybook não configurado
- **Evidência no HEAD:**
  - src/features/receiving/components/RecebimentoCard.tsx existe (grep confirma)
  - find . -name '_.stories._' fora de node_modules: zero arquivos no repo inteiro
  - .storybook/ não existe (ls falha)

### M6. Alerta(s) de divergência no recebimento

- **Fonte:** `docs/agentes/regras-dominio.md:9 \| README.md:18 \| README_PT.md:18` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador de UI (enviarAlertaDivergencia/enviarAlertasCriticos não usados em nenhum .tsx)
  - Edge continua sem Zod/withLogging e não lê body do request
  - Sem cron.schedule — alerta não dispara automaticamente
- **Evidência no HEAD:**
  - supabase/functions/alerta-divergencia-fornecedor/index.ts:20-21 agora chama exigirSessao(req) (gap antigo 'usa service_role sem checar Authorization' resolvido pelo commit 8874e2a, #296)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:175,181 ainda só grava status 'conferido'/'divergencia' em lotes, sem criar alerta nem chamar a edge
  - grep 'enviarAlertaDivergencia\|alertaLoading\|enviarAlertasCriticos' em src/pages/RelatorioDivergencias.tsx: zero matches — hook ainda sem chamador de UI

### M7. Componente Conferência de NF

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:262` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Erro de carregamento (falha da query) não é distinguido de 'não encontrado' — useRecebimentos não expõe/usa 'error' nesta tela
  - Ainda sem teste automatizado para ConferenciaRecebimento
  - src/config/menu.ts continua sem item de menu dedicado a conferência
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:14-15,111-120,121-130 — rotas 'recebimento/:id' e 'recebimento/conferencia/:id' (ambas com :id) carregam src/features/receiving/pages/ConferenciaRecebimento.tsx
  - src/features/receiving/pages/RecebimentoPage.tsx:434 — navigate(`/recebimento/conferencia/${item.id}`) agora casa exatamente com a rota 'recebimento/conferencia/:id' (antes dava 404)
  - git log: commit 5088aff 'fix(rotas): conferencia recebimento e detalhe inventario ciclico (F013/F025/F026) (#195)' adicionou a rota com :id

### M8. Conferência cega no recebimento

- **Fonte:** `README.md:18 \| README_PT.md:18 \| docs/agentes/regras-dominio.md:9` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Quantidade esperada exposta ao conferente — conferência não é 'cega' (ConferenciaRecebimento.tsx:370)
  - Reconhecimento de voz e scan de item/local continuam simulados (linhas 131-144, 226-228)
  - Sem entrada própria no menu de navegação
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:111-120 e :121-130 agora registram as rotas 'recebimento/:id' e 'recebimento/conferencia/:id' apontando para ConferenciaRecebimento (commit 9262315, #199) — resolve o gap antigo de rota 404
  - src/features/receiving/pages/RecebimentoPage.tsx:323 navega para /recebimento/${item.id} e :434 para /recebimento/conferencia/${item.id}, ambas agora com rota correspondente
  - Não é cega ainda: quantidade esperada visível em ConferenciaRecebimento.tsx:370 ('{quantidadeEsperada} unidades')

### M9. Edge function process-nfe (Processar NF-e)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:280` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ação 'generate' continua quebrada (ReferenceError em nfeData) e grava em tabela 'nfe' inexistente
  - chave de acesso ainda via Math.random; PIS/COFINS/ICMS ainda fixos
  - sem chamador
- **Evidência no HEAD:**
  - supabase/functions/nfe-process/index.ts:61 (lido no HEAD) — ainda referencia 'nfeData' (variável inexistente; a desestruturada é 'nfe_data', linha 18), erro mantido
  - supabase/functions/nfe-process/index.ts:64 — ainda insere na tabela 'nfe'
  - grep 'CREATE TABLE' em supabase/migrations/*.sql por 'nfe' isolado: só existem nfe_documents (20260315142013_80980d25...sql:3 e 20260512162853_259744d5...sql:2) e nfe_items; tabela 'nfe' continua sem CREATE TABLE

### M10. Edge functions receiving-confirm / receiving-create / receiving-putaway

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:269-272` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - ainda sem chamador na UI (código morto)
  - ainda sem Zod efetivo (import não usado)
  - location_stock continua sem CREATE TABLE — putaway falharia nesse passo
- **Evidência no HEAD:**
  - supabase/functions/receiving-create/index.ts:5, receiving-confirm/index.ts:5, receiving-putaway/index.ts:5 (lidos no HEAD) — ainda importam GenericPayloadSchema/validateInput mas nunca chamam validateInput no corpo (grep 'validateInput(' nos 3 arquivos = 0 ocorrências)
  - receiving-putaway/index.ts:82,90,94 — ainda lê/grava 'location_stock'; grep 'location_stock' em supabase/migrations/*.sql = nenhum CREATE TABLE
  - grep 'receiving-create\|receiving-confirm\|receiving-putaway' em src/ — nenhum chamador

### M11. Enum Recebimento: aguardando → em_transito → recebido → em_conferencia → conferido, desvios divergencia/cancelado

- **Fonte:** `docs/agentes/regras-dominio.md:19` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - state machine sem chamador (código morto)
  - fluxos reais pulam estados intermediários (em_transito, em_conferencia)
  - 'quarentena' ainda não documentado em regras-dominio.md
- **Evidência no HEAD:**
  - supabase/migrations/20251220131737_...sql:2 cria o ENUM com os 7 valores originais; 20260513191848_...sql:2 adiciona 'quarentena' (não citado em docs/agentes/regras-dominio.md:19)
  - src/lib/state-machines.ts:17-26 define loteTransitions (já incluindo 'quarentena'), mas grep por 'state-machines\|loteTransitions\|assertTransition' em src/ fora do próprio arquivo: zero chamadores
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:175,181 grava 'conferido'/'divergencia' direto, sem passar por 'em_conferencia'

### M12. Importação de NF-e XML

- **Fonte:** `README.md:18 \| README_PT.md:18` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - erro do insert em nfe_items ainda ignorado
  - xml_content ainda salvo vazio
  - sem GRANT explícito; estado efetivo de RLS em produção NÃO VERIFICADO
- **Evidência no HEAD:**
  - src/features/receiving/components/ImportarNFDialog.tsx:64 parseia no navegador (parseNFeXML) e grava nfe_documents (81-97), nfe_items (109-118, sem checar erro do insert) e cria lote via createRecebimento (121-129)
  - xml_content: "" continua vazio no insert de nfe_documents (linha 92)
  - supabase/migrations: a tabela nfe_documents/nfe_items passou por 7+ migrations de política (20260315142013→20260619152502) tightening RLS para has_role admin/supervisor nas escritas; a policy original 'Service role full access ... USING(true) sem TO service_role' citada na lacuna antiga já havia sido substituída por versões TO service_role/TO authenticated com has_role antes mesmo do commit-base —

### M13. Parser XML real de NF-e (sem mocks)

- **Fonte:** `.lovable/analysis_report.md:17` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nfe-import sem chamador de produção e sem withLogging
  - consulta só por access_key ainda não implementada
  - nfe-process ainda com chave fictícia e tabela inexistente
- **Evidência no HEAD:**
  - src/utils/parseNFXML.ts:225 continua usando DOMParser real (grep 'Math.random' no arquivo: 0 matches)
  - src/features/receiving/components/ImportarNFDialog.tsx:64 continua usando parseNFeXML no cliente
  - supabase/functions/nfe-import/index.ts:3,40 continua com fast-xml-parser real sobre nfeProc/NFe/infNFe; grava nfe_documents (linha ~74) e nfe_items

### M14. Recebimento por NF-e XML

- **Fonte:** `docs/agentes/regras-dominio.md:9` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - dois modelos de dados paralelos (lotes vs receivings/nfe_documents) continuam coexistindo
  - edges de recebimento 'formal' (receiving-create/confirm) continuam sem chamador
  - persistência real em produção NÃO VERIFICADA
- **Evidência no HEAD:**
  - Rota /recebimento → src/features/receiving/pages/RecebimentoPage.tsx (confirmado em base_fatos_head.md e src/routes/wmsRoutes.tsx:82-90); RecebimentoPage.tsx renderiza <ImportarNFDialog />
  - ImportarNFDialog.tsx:81-129 continua gravando em nfe_documents/nfe_items e criando lote via createRecebimento — nunca grava em receivings/receiving_items
  - grep 'nfe-import\|receiving-create\|receiving-confirm' em src/: só nfe-import aparece (em SimulationPage, não no fluxo real); receiving-create/receiving-confirm sem nenhum chamador

### M15. Recebimento sem dados: receivings, receiving_items, purchase_orders

- **Fonte:** `docs/estado/EVIDENCIAS.md:34-48` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - front nunca escreve nessas tabelas (fluxo real usa lotes/nfe_documents)
  - sem GRANT explícito
  - contagem de linhas em produção NÃO VERIFICÁVEL estaticamente
- **Evidência no HEAD:**
  - supabase/migrations/20260522135907_d6535911...sql:29,40,54 CREATE TABLE purchase_orders/receivings/receiving_items; :120-141 ENABLE RLS + policies 'Acesso autenticado total ... USING(true)'
  - supabase/migrations/20260619150429_...sql divide essas policies USING(true) em SELECT/INSERT/UPDATE/DELETE, ainda exigindo só auth.uid() IS NOT NULL
  - supabase/migrations/20260619152502_...sql:8-23 restringe INSERT/UPDATE a has_role(admin/supervisor) e DELETE a admin — leitura (SELECT) continua aberta a qualquer authenticated

### M16. Schema Zod específico para NF-e

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - nfe-process continua lendo action/nfe_data do payload bruto (__raw) após validar com NfeActionSchema, então a validação não protege de fato o uso dos campos — mesma lacuna de antes
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:63-76 — NfeImportSchema (xml_content ou access_key 44 dígitos, com refine)
  - supabase/functions/nfe-import/index.ts:5,23 — importa e aplica validateInput(NfeImportSchema, body)
  - supabase/functions/_shared/schemas.ts:754 — NfeActionSchema, usado em danfe-generate, nfe-cancel, nfe-correct, nfe-distribution, nfe-manifest, nfe-process, nfe-validate (grep -rl confirma os 7 arquivos)

### M17. Status de recebimento `cancelado`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:294` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - não há ação de UI para cancelar um recebimento
  - 'cancelado' continua só como efeito colateral em lotes, não cancelamento de recebimento
  - enum duplicado com definições divergentes continua no repo; enum real em produção continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:422-425 (lido no HEAD) — o botão 'Cancelar' só faz navigate('/recebimento'), não chama receiving-cancel nem altera status
  - src/services/batchService.ts:90 — único ponto que grava 'cancelado', ainda só quando a quantidade do lote chega a 0 (efeito colateral, não ação de cancelamento de recebimento)
  - supabase/migrations/20251220114459_create_recebimentos_table.sql:5-12 ainda cria o enum SEM 'cancelado' e 20251220131737_519dad07...sql:2 ainda cria outro CREATE TYPE COM 'cancelado' — duas definições conflitantes continuam coexistindo; só foi adicionado 'quarentena' em 20260513191848_cf991444...sql:2 (ALTER TYPE), o que não resolve a duplicidade

### M18. Status de recebimento `em_conferencia`

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:291` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum fluxo de UI grava 'em_conferencia'
  - state-machines.ts continua sem consumidor
  - Migration duplicada do enum continua sem correção (falharia em banco limpo)
- **Evidência no HEAD:**
  - src/features/receiving/components/novo-recebimento/FormFields.tsx:217-219 formulário ainda só oferece aguardando/em_transito/recebido
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:175 conferência ainda salta direto para 'conferido'/'divergencia' (novoStatus), sem passar por em_conferencia
  - grep -rln 'state-machines' em src/: vazio — nenhum arquivo importa src/lib/state-machines.ts, transição formal continua não aplicada

### M19. fast-xml-parser nas Edge Functions de NF-e

- **Fonte:** `.lovable/analysis_report.md:34` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - só 1 das 8 edges NF-e usa o parser
  - sem withLogging
  - sem chamador de produção
- **Evidência no HEAD:**
  - supabase/functions/nfe-import/index.ts:3,40 continua sendo a única edge com 'import { XMLParser } from "...fast-xml-parser@4.3.2"' (grep em supabase/functions: só esse arquivo)
  - grep 'withLogging' em nfe-import/index.ts: 0 matches
  - Chamadores de nfe-import continuam só src/pages/admin/SimulationPage.tsx:52,55, supabase/functions/simulation-test/index.ts:34-35 e supabase/functions/health-check/index.test.ts:64-87 — UI real (ImportarNFDialog) parseia no navegador, não chama a edge

### M20. nfe-process usa nfe inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:165` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - bug ReferenceError nunca corrigido
  - tabela inexistente
  - chave fictícia
  - sem chamador
- **Evidência no HEAD:**
  - supabase/functions/nfe-process/index.ts:64 ainda faz .from("nfe").insert(...) na ação 'generate'; grep 'TABLE ... nfe' nas migrations só acha nfe_documents/nfe_items, nunca 'nfe' pura
  - supabase/functions/nfe-process/index.ts:61 ainda usa a variável não declarada 'nfeData' (só existe 'nfe_data', linha 18) → ReferenceError certo na ação generate
  - Linha 61 continua montando a chave de acesso com Math.random()

### M21. receiving-putaway usa location_stock inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:173` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - tabela location_stock inexistente — função quebra em produção
  - sem withLogging
  - código morto sem chamador no front
- **Evidência no HEAD:**
  - supabase/functions/receiving-putaway/index.ts:82,90,94 continua com select/update/insert em 'location_stock'
  - grep 'location_stock' em supabase/migrations/*.sql: zero — nenhum CREATE TABLE location_stock existe
  - grep 'withLogging' no arquivo: 0; try/catch presente (linha 134)
