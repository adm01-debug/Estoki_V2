# Utilitários e bibliotecas

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 43            | 32       | 4                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge Function generate-sku (Gerar SKU)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:959` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Stub inalterado: nenhuma lógica real de geração de SKU
  - Nenhum chamador em src/, tests/, scripts/ ou outras edges — código morto
  - Sem withLogging
  - Client service_role criado e nunca usado
  - catch devolve 400 em vez de 500
- **Evidência no HEAD:**
  - supabase/functions/generate-sku/index.ts:1-27 (arquivo completo lido): ainda só valida com GenerateSkuSchema (linha 10) e ecoa {success, function, timestamp, ...v.data} (linhas 15-23) — nenhuma lógica de geração de SKU
  - index.ts:12-14 cria client service_role via createClient mas nunca o usa
  - index.ts:26 catch devolve status 400 (não 500) com error.message bruto

### M2. Formatadores de Data em src/utils/dateFormatters.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:936` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho documentado continua inexistente
  - Continuam 3 implementações paralelas de formatação de data, uma delas (utils/formatters.ts) ainda sem nenhum uso real
- **Evidência no HEAD:**
  - find src -iname "_dateFormatters_" continua sem resultado: o arquivo documentado não existe
  - src/utils/date.ts:8,16,30 ainda exporta formatDate/formatDateTime/formatRelativeTime; importado por src/features/receiving/components/RecebimentoCard.tsx:4 e src/features/quality/components/formulario/triagemHelpers.ts:42 (igual ao achado antigo)
  - src/lib/formatters.ts:23,43,54 continua com sua própria formatDate/formatDateTime/formatRelativeTime; formatRelativeTime é importado em src/components/ui/timeline.tsx:3

### M3. Formatadores de Moeda em src/utils/currencyFormatters.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:938` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho documentado continua inexistente
  - Continuam 5 implementações de formatação de moeda, as 3 compartilhadas sem uso real
- **Evidência no HEAD:**
  - find src -iname "_currencyFormatters_" continua sem resultado
  - src/lib/formatters.ts:2 formatCurrency, src/utils/number.ts:8 formatCurrency, src/utils/formatters.ts:95 formatarMoeda continuam sem nenhum importador em src/ (grep -rln "formatCurrency" fora desses 3 arquivos só encontra src/components/ui/timeline.tsx, que importa formatRelativeTime, não formatCurrency)
  - src/components/forms/CurrencyInput.tsx:22-24 continua definindo seu próprio `formatCurrency` local (não importa o compartilhado)

### M4. Validação Schema secundária Yup

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:102` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Dependência continua morta: nenhum arquivo importa yup; validação é só Zod
- **Evidência no HEAD:**
  - package.json:174 "yup": "^1.7.1" (declarada, versão ainda diverge de ^1.3.0 documentada)
  - grep -rn 'from ["\']yup["\']' src supabase tests: 0 resultados — nenhum import real de yup no código

### M5. Baseline: 245 Edge Functions totais

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:65` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Baseline de 245 em docs/PLANO_MELHORIAS_2026.md:65 continua desatualizado (hoje 247, não 245 nem 248); não é funcionalidade, é número de referência em doc histórico
- **Evidência no HEAD:**
  - `ls supabase/functions/*/index.ts \| wc -l` = 247 no HEAD atual (era 248 no commit 1412962 segundo lacuna antiga; baseline documentado continua 245)
  - base_fatos_head.md:164 confirma 'total 247' funções no índice regerado

### M6. Baseline: Edge Functions com Zod 30/208

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:66` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Documento docs/PLANO_MELHORIAS_2026.md não foi atualizado com o número atual
  - audit:zod continua não bloqueante no CI
- **Evidência no HEAD:**
  - docs/PLANO_MELHORIAS_2026.md:66 ainda mostra o baseline vencido 'Edge Functions com Zod \| 30 / 208'
  - grep -lE "_shared/(validation\|schemas)\|zod" supabase/functions/*/index.ts \| wc -l = 214 de 248 hoje (mesma ordem de grandeza do número aproximado já citado na auditoria antiga)
  - .github/workflows/qa.yml:82-85 'Zod coverage (Edge Functions)' continua com continue-on-error: true — não barra PR

### M7. Circuit breaker em src/lib

- **Fonte:** `README.md:96 \| README_PT.md:96` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - As integrações nomeadas (Bitrix24, Correios, Lalamove, SEFAZ) continuam sem passar pelo circuit breaker
  - Página /admin/circuit-breakers continua sem link em menu, só acessível por URL direta
  - Linha do aiBreaker no painel continua sem botão de reset
- **Evidência no HEAD:**
  - src/lib/circuit-breaker.ts:165-170 ainda registra circuits.bitrix24/correios/lalamove/sefaz — grep 'circuits\.(bitrix24\|correios\|lalamove\|sefaz\|ai)' em src (fora do próprio arquivo): zero resultados, nenhum chamador real usa essas instâncias
  - Único breaker em uso real continua sendo aiBreaker (src/lib/ai-invoke.ts), exposto em CircuitBreakersPage.tsx:6-7,20-27; a linha dele continua sem 'reset' (linha 26 só tem '...getAiBreakerStats()', sem reset:), diferente das linhas de circuits (linha 23 tem reset:() => cb.reset())
  - grep 'circuit-breakers' em src/config/menu.ts e src: só aparece em src/routes/adminRoutes.tsx:39 (rota) — nenhuma entrada de menu/link

### M8. Consolidação bulk: 175 → 138 linhas, client Supabase reutilizado por isolate

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:39` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem chamador real (src/, migrations, outras edges, e2e) — código morto
  - _shared/bulk.ts continua sem withLogging
  - Continua sem checagem de Authorization/has_role no handler (service_role aberto a qualquer JWT válido)
  - catch ainda expõe error.message bruto com status 400
  - contract.test.ts de bulk-delete não roda no CI (só _shared/ é coberto por 'deno test')
- **Evidência no HEAD:**
  - supabase/functions/_shared/bulk.ts:1-73 (wc -l: 73) ainda sem withLogging — grep 'withLogging' no arquivo: zero ocorrências
  - supabase/functions/_shared/bulk.ts:12-23 getServiceClient() cria client service_role e createBulkHandler (linhas 49-71) não lê Authorization nem chama has_role antes de executar handler
  - supabase/functions/_shared/bulk.ts:66-70 catch ainda devolve status 400 com (error as Error).message bruto

### M9. Dependência axios ^1.6.0 (HTTP Client Completo)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:851` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem nenhum import real no código — peso morto no install
  - Versão real (^1.21.1) ainda diverge da documentada (^1.6.0)
- **Evidência no HEAD:**
  - package.json:121 e :240 "axios": "^1.21.1" (mesma versão da auditoria antiga, ainda divergente de ^1.6.0 do doc)
  - grep de import 'axios' em src/, supabase/, scripts/, tests/: zero ocorrências de import real (nenhuma mudança)

### M10. Dependência ky ^1.2.0 (HTTP Client Leve)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:850` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nunca importada no código
  - Versão real (^2.0.2, major 2) ainda diverge da documentada (^1.2.0)
- **Evidência no HEAD:**
  - package.json:142 "ky": "^2.0.2" (mesma versão de antes)
  - grep de import 'ky' em src/, supabase/, scripts/, tests/: zero ocorrências

### M11. Dependência lodash-es ^4.17.21 (Lodash Modular)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:952` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua declarada mas nunca importada
- **Evidência no HEAD:**
  - package.json:144 "lodash-es": "^4.17.21" (igual à auditoria antiga)
  - grep de import 'lodash-es' em src/, supabase/, scripts/, tests/: zero ocorrências

### M12. Dependência lz-string ^1.5.0 (Compressão de String)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:869` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua declarada mas nunca importada; não há compressão de string no código
- **Evidência no HEAD:**
  - package.json:146 "lz-string": "^1.5.0" (igual à auditoria antiga)
  - grep de import 'lz-string' em src/, supabase/, scripts/, tests/: zero ocorrências

### M13. Dependência nanoid ^5.0.4 (Geração de IDs)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:953` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem nenhum import, nem dinâmico
  - Versão real (^5.1.16) ainda diverge da documentada (^5.0.4)
- **Evidência no HEAD:**
  - package.json:147 "nanoid": "^5.1.16" (mesma versão da auditoria antiga)
  - grep de import 'nanoid' (inclui subpaths) em src/, supabase/, scripts/, tests/: zero ocorrências

### M14. Estado Atômico Jotai ^2.6.0

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:92` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua nunca importada — não há estado atômico no app
  - Divergência de major com o documentado aumentou (era ^2.20.2, agora ^3.0.2, vs doc ^2.6.0)
- **Evidência no HEAD:**
  - package.json:137 "jotai": "^3.0.2" — subiu de major (antes ^2.20.2, doc pede ^2.6.0; agora é major 3, ainda mais distante do documentado)
  - grep de import 'jotai' em src/, supabase/, scripts/, tests/: zero ocorrências

### M15. Estado Global Zustand ^4.5.0

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:90` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - zustand continua declarado e não importado
  - src/stores/index.ts continua sendo código morto (store próprio, não zustand)
  - Versão real (^5.0.15) ainda diverge da documentada (^4.5.0)
- **Evidência no HEAD:**
  - package.json:176 "zustand": "^5.0.15" (mesma versão major da auditoria antiga)
  - grep de import 'zustand' em src/: zero ocorrências
  - src/stores/index.ts ainda existe como store caseiro; grep '@/stores' em src/: sem resultado (continua sem importadores)

### M16. Estado Imutável Immer ^10.0.3

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:91` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua nunca importada
  - Versão real (^11.1.16, major 11) ainda diverge da documentada (^10.0.3)
- **Evidência no HEAD:**
  - package.json:135 "immer": "^11.1.16" (mesma versão da auditoria antiga)
  - grep de import 'immer' em src/: zero ocorrências

### M17. Formatadores de Número em src/utils/numberFormatters.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:937` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho documentado nunca existiu
  - 3 implementações duplicadas continuam, nenhuma com importador fora do próprio módulo
- **Evidência no HEAD:**
  - find src -iname '_numberFormatters_': nenhum resultado — caminho documentado continua inexistente
  - src/lib/formatters.ts:7 formatNumber(value, decimals) — só importado por src/components/ui/timeline.tsx:3 (formatRelativeTime; formatNumber não é usado)
  - src/utils/number.ts:18 formatNumber — zero importadores em src/ (grep por 'utils/number"' sem resultado)

### M18. Handler compartilhado `_shared/bulk.ts`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:39` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem withLogging
  - Erro interno ainda retorna 400
  - Ainda código morto (zero chamadores reais)
  - Ainda sem guarda de Authorization/papel — grava em tabela escolhida pelo payload com service_role
- **Evidência no HEAD:**
  - supabase/functions/_shared/bulk.ts:49-70 createBulkHandler ainda sem withLogging (grep 'withLogging' no arquivo: nenhum resultado)
  - supabase/functions/_shared/bulk.ts:66-70 catch ainda devolve status 400 para erro interno
  - supabase/functions/bulk-insert/index.ts:1-9 ainda insere em tabela arbitrária do payload com getServiceClient() (service_role), sem checagem de Authorization

### M19. Manipulação de Datas secundária dayjs ^1.11.10

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:131` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - dayjs ainda sem uso em todo o repo
  - versão ainda diverge da documentação
- **Evidência no HEAD:**
  - package.json:126 "dayjs": "^1.11.21" — versão ainda diverge da documentada ^1.11.10
  - grep -rln dayjs em src, supabase/functions e vite.config.ts: zero ocorrências — continua dependência morta

### M20. Retries / Retry em src/lib

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:52,88 \| README.md:96 \| README_PT.md:96` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - retry.ts, api-client.ts e useRetry.ts continuam sem uso em src/ ou supabase/functions
  - offlineQueue.ts continua sem importador
  - Retry com backoff no backend continua restrito a 2 edge functions (totvs/sap)
- **Evidência no HEAD:**
  - src/lib/queryClient.ts FOI REMOVIDO (um dos 4 'retries mortos' citados): ls confirma 'No such file or directory'; commit 6fe1756 'chore: remove QueryClient duplicado, webVitals morto e useHead redundante (E-189 lote A) (#263)'; teste src/lib/**tests**/cache-unico.test.ts:26 agora afirma existsSync(...queryClient.ts) === false
  - src/lib/retry.ts (withRetry), src/config/api-client.ts (fetchWithRetry/apiClient) e src/hooks/useRetry.ts continuam sem nenhum importador em src/ ou supabase/functions (grep confirma)
  - src/lib/offlineQueue.ts continua sem importador

### M21. Schemas de formulário compartilhados (Zod)

- **Fonte:** `README.md:33 \| README_PT.md:33` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 32 dos 33 arquivos de src/lib/schemas/ continuam sem chamador em produção
  - ProdutoFormDialog.tsx, BoxForm.tsx e PortaPaleteForm.tsx continuam com zodResolver usando schema local, não lib/schemas
- **Evidência no HEAD:**
  - src/lib/schemas/ agora tem 33 arquivos (antes 32): novo pedidoFormSchema.ts (+ teste src/lib/schemas/**tests**/pedidoFormSchema.test.ts)
  - NOVO: src/pages/orders/OrdersPage.tsx:13-15 importa '{ pedidoFormSchema, ... } from "@/lib/schemas/pedidoFormSchema"' e usa pedidoFormSchema.safeParse(...) na linha 144 — primeiro consumidor real de src/lib/schemas/ encontrado
  - Varri os outros 32 arquivos de src/lib/schemas/ (script por arquivo buscando import de cada um): nenhum outro tem importador fora do próprio diretório/testes — continuam código morto

### M22. Sem retry em 401/403

- **Fonte:** `docs/ARCHITECTURE.md:95` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - QueryClient global ainda não exclui 401/403 do retry
  - A reescrita de usePermission (com retry/status) para usePermissions (sem nenhuma lógica de retry) removeu um dos 2 pontos que existiam antes — regressão real confirmada por diff entre 1412962 e HEAD
- **Evidência no HEAD:**
  - src/components/common/AppProviders.tsx:35 'retry: 1' no QueryClient global continua sem checar status — qualquer query sem override reage igual a 401/403
  - grep '401.*403\|403.*401' em todo src/ hoje só encontra 1 ocorrência: src/guards/PermissionGuard.tsx:54 'if (status === 401 \|\| status === 403) return false;' — ANTES havia 2 (usePermission.ts:36-40 e PermissionGuard.tsx:50-54)
  - O antigo src/hooks/usePermission.ts não existe mais; o hook atual src/hooks/usePermissions.ts (renomeado/reescrito) é baseado em useState/useEffect simples, sem useQuery e sem nenhuma lógica de retry/status (grep 'retry\|status' no arquivo: vazio) — a proteção contra retry em 401/403 que existia nesse hook foi perdida

### M23. Timeouts em Edge Functions

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:88` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Nenhum helper genérico de timeout em supabase/functions/_shared/
  - A maioria das edge functions com fetch() direto ainda não tem AbortController/timeout
  - Circuit breaker de ai-invoke citado no doc continua sem timeout de requisição
- **Evidência no HEAD:**
  - supabase/functions/_shared/erp.ts:76-77 'const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), timeoutMs)' — inalterado
  - supabase/functions/_shared/agv.ts:93-94 AbortController com timeout 8000ms — inalterado
  - grep -rl '_shared/erp\|_shared/agv' supabase/functions/*/index.ts -> só agv-dispatch, integration-sap, integration-totvs (mesmas 3 de antes)

### M24. Validadores de CPF/CNPJ em src/utils/documentValidators.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:944` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho documentado inexistente
  - 4 implementações duplicadas, todas código morto
  - CPFInput/CNPJInput ainda sem tela que os use
  - Sem teste unitário
- **Evidência no HEAD:**
  - find src -iname '_documentValidators_': nenhum resultado
  - src/lib/validators.ts:2 isValidCPF, :17 isValidCNPJ — grep 'lib/validators\|utils/validators\|lib/security' em src/ (fora dos próprios arquivos): nenhum importador
  - src/utils/validators.ts:12 validarCPF, :46 validarCNPJ — sem importador

### M25. Validadores de Email em src/utils/emailValidators.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:945` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho documentado inexistente
  - 3 implementações duplicadas, continuam sem importador
  - Sem teste unitário
- **Evidência no HEAD:**
  - find src -iname '_emailValidators_': nenhum resultado
  - src/lib/validators.ts:32 isValidEmail, src/utils/validators.ts:86 validarEmail, src/lib/security.ts:9 validateEmail — grep de importadores fora dos próprios arquivos: nenhum resultado
  - find src -path '_**tests**_' -iname '_validat_': nenhum teste

### M26. Validadores de Telefone em src/utils/phoneValidators.ts

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:946` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Caminho documentado inexistente
  - 2 implementações duplicadas, código morto
  - Sem teste unitário
- **Evidência no HEAD:**
  - find src -iname '_phoneValidators_': nenhum resultado
  - src/lib/validators.ts:36 isValidPhone, src/utils/validators.ts:95 validarTelefone — sem importador (mesmo grep de 302/303)
  - find src -path '_**tests**_' -iname '_validat_': nenhum teste

### M27. _shared/bulk.ts com concorrência 10

- **Fonte:** `docs/agentes/edge-functions.md:72` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Concorrência 10 só existe em bulk-update, não é padrão do helper compartilhado como a doc afirma
  - Erro interno ainda mapeado para 400 em vez de 500
  - Nenhuma das 4 funções bulk-* usa withLogging(), contrariando a regra do AGENTS.md
- **Evidência no HEAD:**
  - supabase/functions/_shared/bulk.ts:25-40 mapWithConcurrency ainda sem valor padrão de limite; createBulkHandler (bulk.ts:49-73) continua sem aplicar concorrência nenhuma — só trata CORS/Zod/try-catch
  - Só bulk-update/index.ts:5 ('const CONCURRENCY = 10;') e :9 chama mapWithConcurrency; bulk-insert/index.ts, bulk-delete/index.ts e bulk-upsert/index.ts (lidos integralmente) não importam mapWithConcurrency nem definem CONCURRENCY — fazem supabase.from().insert/delete/upsert direto, sem paralelismo controlado
  - bulk.ts:66-70 catch ainda devolve status 400 para erro interno (deveria ser 500)

### M28. `batch-processor` usa `_shared/bulk.ts`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:39` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Handler continua stub (eco do body)
  - Sem withLogging
  - Erro interno ainda responde 400 em vez de 500
  - Continua sem nenhum chamador (código morto publicado)
- **Evidência no HEAD:**
  - supabase/functions/batch-processor/index.ts:1-10 (lido agora) ainda só devolve {success:true, function, timestamp, ...body} — eco do payload, não processa nada
  - supabase/functions/_shared/bulk.ts:49-72 (lido agora) createBulkHandler faz CORS + validateInput (Zod, 400) + try/catch, mas não chama withLogging (definido em _shared/logger.ts:71)
  - catch genérico em bulk.ts:66-70 ainda devolve status 400 para qualquer erro, inclusive interno

### M29. `bulk-delete`, `bulk-insert` e `bulk-upsert` usam `_shared/bulk.ts`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:39` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem chamador: código morto publicado
  - Ainda sem checagem de JWT/role (anon basta, bypassa RLS via service_role)
  - bulk-insert e bulk-upsert continuam sem teste próprio
- **Evidência no HEAD:**
  - supabase/functions/bulk-delete/index.ts, bulk-insert/index.ts, bulk-upsert/index.ts (lidos agora) seguem usando createBulkHandler com delete/insert/upsert via service_role, sem checar Authorization nem role
  - _shared/bulk.ts:13-21 getServiceClient usa SUPABASE_SERVICE_ROLE_KEY sem nenhuma guarda de JWT/role antes do handler
  - base_fatos_head.md:164 lista as três no grupo 'sem chamador' (206) — grep confirma 0 chamadores em src/.github/migrations

### M30. `bulk-update` usa `_shared/bulk.ts` com concorrência 10

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:39` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador
  - Erros por registro continuam sem detalhe/razão
  - Sem checagem de Authorization/role
  - Sem teste
- **Evidência no HEAD:**
  - supabase/functions/bulk-update/index.ts:5 const CONCURRENCY = 10; :9-15 mapWithConcurrency(records, CONCURRENCY, ...) com update().match() (lido agora, igual ao antes)
  - Retorno ainda é só {updated: outcomes.filter(Boolean).length} — erros por registro continuam engolidos, sem detalhe
  - base_fatos_head.md:164 lista bulk-update entre os 206 'sem chamador'

### M31. limit(500) em queries genéricas

- **Fonte:** `docs/ARCHITECTURE.md:237` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda não há wrapper nem lint que force limit(500) nas queries genéricas
  - useCRUD, o helper genérico citado, continua usando .range em vez de .limit(500)
- **Evidência no HEAD:**
  - Mesmas 6 ocorrências de '.limit(500)': src/components/kanban/useKanbanData.ts:25, src/hooks/useGovernanca.ts:134 e :149, src/services/customerService.ts:7, src/services/categoryService.ts:7, src/pages/admin/AdminTelemetriaPage.tsx:120
  - Contagem atual: 421 '.from("' vs 72 '.limit(' vs 7 '.range(' em src (fora de **tests**) — proporção segue mostrando que a maioria das queries não tem limite explícito
  - src/hooks/useCRUD.ts:63-76 (CRUD genérico) continua paginando com '.range(from, from+pageSize-1)', não com limit(500)

### M32. src/hooks com 288 arquivos

- **Fonte:** `docs/agentes/mapa-repo.md:26` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Contagem real da doc (288→274) e o barrel index.ts citado foram removidos — claim factual da doc está hoje incorreta.
- **Evidência no HEAD:**
  - find src/hooks -maxdepth 1 -type f = 268 arquivos (todos começam com 'use', nenhum 'index.ts')
  - find src/hooks -mindepth 2 -type f = 6: 3 em useInventarioCiclico/ (index.ts, types.ts, utils.ts) + 3 em **tests**/ (useApplyDefaultSavedFilter.test.tsx, useDocumentTitle.test.tsx, useKeyboardShortcuts.test.tsx) — total real 274, não 288
  - de 268 na raiz: 263 useXxx + 5 kebab (use-mobile.ts, use-toast.ts, use-keyboard-shortcuts.ts, use-data-table.ts, use-export.ts); barrel index.ts citado na doc não existe mais em src/hooks/

### M33. src/hooks/ com useRealtime.ts e useCRUD.ts

- **Fonte:** `docs/ARCHITECTURE.md:182` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - useRealtime.ts continua sem nenhum chamador
  - Toda a cadeia useCRUD -> useStock/useOrders -> (ninguém) continua fora de uso real no app
- **Evidência no HEAD:**
  - src/hooks/useRealtime.ts existe (31 linhas); busquei import exato ('@/hooks/useRealtime' ou './useRealtime') em todo src: zero resultados — os hits de 'useRealtime' em outros arquivos são de useRealtimeToast.ts/useRealtimeKPIs.ts (nomes parecidos, arquivos distintos), não importadores do arquivo em questão
  - src/hooks/useCRUD.ts (233 linhas) continua só com os importadores src/hooks/useStock.ts:1 e src/hooks/useOrders.ts:1, mais o reexport src/lib/crud/index.ts:4
  - Busquei importadores de useStock/useOrders/lib/crud em todo src: zero resultados — nenhum arquivo de produção usa esses dois hooks nem o reexport

### M34. src/lib com 106 arquivos

- **Fonte:** `docs/agentes/mapa-repo.md:28` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - docs/agentes/mapa-repo.md:28 continua desatualizado (106 vs 110 real)
  - 3 das 4 duplicatas de nome continuam no repo
- **Evidência no HEAD:**
  - Contagem atual fora de **tests**: raiz 69 (doc diz 67) + schemas/ 33 (doc diz 32) + transitions/ 5 (bate) + crud/ 1 (bate) + validations/ 2 (doc diz 1, agora tem cadastros.ts e index.ts) = 110 arquivos, contra os 106 declarados em docs/agentes/mapa-repo.md:28 — divergência aumentou de 1 para 4 arquivos desde a auditoria antiga
  - UMA das duplicatas citadas foi resolvida: src/lib/webVitals.ts foi removido (commit 6fe1756, PR #263 'remove QueryClient duplicado, webVitals morto...'); só resta src/lib/web-vitals.ts
  - As outras 3 duplicatas citadas continuam: schemas.ts + schemas/ (+ wmsSchemas.ts) ainda coexistem; validations.ts + validations/ ainda coexistem; rateLimit.ts + rateLimiter.ts ainda coexistem; featureFlags.ts (src/lib) + feature-flags.tsx (src/config) ainda coexistem

### M35. src/lib/ com logger.ts e cn.ts

- **Fonte:** `docs/ARCHITECTURE.md:186` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - cn.ts segue inexistente em src/lib/
  - src/lib/logger.ts segue com 0 importadores
  - doc arquitetura segue sem correção
- **Evidência no HEAD:**
  - docs/ARCHITECTURE.md:186 ainda cita 'logger.ts, cn.ts' como exemplo de src/lib/ (arquivo não tocado desde 52b02f6, antes do commit 1412962)
  - ls src/lib/ (HEAD 37217c6): cn.ts não existe
  - src/lib/utils.ts:4 'export function cn(...inputs: ClassValue[])' — cn continua em utils.ts, não em lib/cn.ts

### M36. validateForm no front

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:114` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Helper validateForm continua usado só em Romaneios.tsx
  - Validação Zod no front continua heterogênea (zodResolver em 3 forms, validateForm local em NovoRecebimentoDialog, sem padrão único)
- **Evidência no HEAD:**
  - src/lib/validations.ts:92 'export function validateForm<T>(' (linha mudou de 82 para 92, função idêntica)
  - src/pages/Romaneios.tsx:6 importa validateForm; :173 e :186 chamam validateForm(romaneioSchema,...) e validateForm(romaneioItemSchema,...) — único consumidor real do helper
  - src/features/receiving/components/NovoRecebimentoDialog.tsx:76 'const validateForm = (): boolean => {' — continua sendo uma função local própria, não o helper de lib/validations.ts
