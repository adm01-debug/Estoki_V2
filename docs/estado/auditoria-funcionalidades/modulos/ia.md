# Inteligência artificial

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 4             | 18       | 5                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge Function divergence-alert

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:765` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Função 'divergence-alert' (baseada em IA, como a doc declara) continua não existindo; o equivalente real é regra fixa sem IA
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -i diverg: continua existindo apenas 'alerta-divergencia-fornecedor', não 'divergence-alert'
  - grep -n 'gemini\|openai\|lovable' supabase/functions/alerta-divergencia-fornecedor/index.ts: nenhum resultado — função continua sendo regra fixa, sem IA
  - src/hooks/useDivergencias.ts:174: invoca 'alerta-divergencia-fornecedor' (confirmado)

### M2. Modelo IA google/gemini-2.5-flash-lite (Lovable AI)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:750` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma edge function usa gemini-2.5-flash-lite; o único modelo Gemini em uso continua sendo google/gemini-2.5-flash
- **Evidência no HEAD:**
  - grep -rni 'flash-lite' supabase/ src/: nenhum resultado no HEAD atual
  - grep -rno 'google/gemini-[a-z0-9.-]*' supabase/functions: só 'google/gemini-2.5-flash' em ai-assistant/index.ts:54, previsao-demanda/index.ts:130 e scanner-ocr/index.ts:41 — nenhuma função usa flash-lite

### M3. Modelo IA google/gemini-2.5-pro (Lovable AI)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:748` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma edge usa google/gemini-2.5-pro; doc afirma suporte inexistente
- **Evidência no HEAD:**
  - grep -rn 'gemini-2.5-pro\|gemini-*-pro' em supabase/functions e src: zero
  - Único modelo Lovable usado é google/gemini-2.5-flash: supabase/functions/previsao-demanda/index.ts:130 (gateway em :123), supabase/functions/ai-assistant/index.ts:54, supabase/functions/scanner-ocr/index.ts:41
  - docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:748 ainda lista google/gemini-2.5-pro como suportado

### M4. Modelos IA openai/gpt-5, gpt-5-mini e gpt-5-nano (Lovable AI)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:751-753` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum uso de openai/gpt-5* via gateway Lovable; funções OpenAI usam gpt-3.5-turbo na API direta
  - Doc afirma suporte inexistente
- **Evidência no HEAD:**
  - grep -rn 'openai/gpt-5\|gpt-5-mini\|gpt-5-nano\|gpt-5' em supabase/functions e src: zero
  - supabase/functions/ai-classify/index.ts:24, ai-summarize/index.ts:24, ai-translate/index.ts:24 usam 'gpt-3.5-turbo'
  - supabase/functions/ai-completion/index.ts:15 default 'gpt-3.5-turbo' e :16 chama api.openai.com direto (não o gateway Lovable)

### M5. ai-classification usa ai_logs inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:135` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela ai_logs ainda não existe em nenhuma migration
  - Função ainda sem chamador (código morto) e sem withLogging
  - .catch(() => {}) encadeado ainda sem try/catch — mesmo risco de TypeError não verificado em runtime
- **Evidência no HEAD:**
  - supabase/functions/ai-classification/index.ts:107 .from("ai_logs").insert({...}):114 .catch(() => {}) — ainda engolindo erro sem try/catch explícito
  - grep -rln 'ai_logs' supabase/migrations/*.sql não retorna nenhum arquivo — tabela continua inexistente
  - grep -rln 'ai-classification' src/ vazio — continua sem chamador

### M6. Backtest walk-forward em forecast.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - walkForwardBacktest continua com holdout único, não é rolling-origin real
  - demand-forecast (único consumidor da lib) continua sem chamador em produção
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts:153-164 walkForwardBacktest continua com um único corte treino/teste (cut = series.length - holdout; linha 158), não é rolling-origin — holdout único permanece
  - supabase/functions/_shared/forecast_test.ts (86 linhas) agora É executado em CI: .github/workflows/qa.yml:110-113 step 'Testes das Edge Functions (deno)' roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/', e qa.yml:201 inclui esse step (id: deno) no bloco final que barra a PR
  - grep 'demand-forecast' em src/, supabase/functions e supabase/migrations: nenhum chamador além do próprio arquivo — segue código morto

### M7. Biblioteca de forecast _shared/forecast.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Lib não é usada em produção porque seu único consumidor (demand-forecast) não tem chamador
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts (232 linhas) continua exportando os modelos usados por demand-forecast/index.ts:6 (autoForecast, bucketDaily, runModel)
  - forecast_test.ts agora roda em CI: qa.yml:110-113 (step id 'deno') e está no gate final qa.yml:201 — lacuna antiga resolvida
  - grep 'demand-forecast' em src/, supabase/functions, supabase/migrations: 0 chamadores além do próprio arquivo — único consumidor da lib continua sendo código morto

### M8. Edge Function ai-classify

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:759` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua código morto: nenhum chamador em src/, outras edges ou migrations
  - Continua sem withLogging()
  - Continua usando OpenAI (OPENAI_API_KEY), não o gateway Lovable/Gemini usado no resto do app
  - ai-classification ainda convive como possível duplicata (não investigado neste escopo)
- **Evidência no HEAD:**
  - supabase/functions/ai-classify/index.ts:1-41 (41 linhas, arquivo íntegro): Zod via AiClassifySchema/validateInput (linha 3,8), try/catch (linha 6), chama api.openai.com/v1/chat/completions com gpt-3.5-turbo e OPENAI_API_KEY (linhas 17-20)
  - grep -rln 'ai-classify' src/ supabase/functions (excluindo a própria pasta): nenhum resultado — ainda sem chamador
  - grep 'withLogging' supabase/functions/ai-classify/index.ts: nenhum resultado

### M9. Edge Function ai-complete

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:760` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nome continua divergente da doc (ai-completion, não ai-complete)
  - Continua sem chamador (código morto)
  - Continua sem withLogging()
  - Model ainda vem do cliente (Zod não restringe valores permitidos de model nesse schema, a confirmar em _shared/schemas.ts se necessário em auditoria futura)
- **Evidência no HEAD:**
  - ls supabase/functions ainda não tem 'ai-complete'; existe 'ai-completion' (confirmado no HEAD)
  - supabase/functions/ai-completion/index.ts:1-39: Zod (linha 3,8) + fetch OpenAI chat/completions, 'model' default gpt-3.5-turbo (linhas 15-19)
  - grep -rln 'ai-completion' src/ supabase/functions (excluindo a própria pasta): nenhum resultado — sem chamador

### M10. Edge Function ai-embeddings

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:761` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem pgvector e sem tabela de embeddings: vetor só é devolvido, nunca salvo
  - Continua sem chamador (código morto)
  - Continua sem withLogging()
  - Nome ainda difere da doc (ai-embeddings vs ai-embedding)
- **Evidência no HEAD:**
  - Não existe 'ai-embeddings' em supabase/functions; existe 'ai-embedding' (confirmado)
  - supabase/functions/ai-embedding/index.ts:1-39: Zod (linha 3,8) + fetch api.openai.com/v1/embeddings com text-embedding-ada-002 default (linhas 15-22); resultado só é devolvido na resposta HTTP, nunca persistido
  - grep -rni 'pgvector\|create extension._vector\|vector(' supabase/migrations/_.sql: nenhum resultado — ainda sem extensão/coluna vector

### M11. Edge Function ai-summarize

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:762` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador (código morto)
  - Continua sem withLogging()
  - Continua dependente de OPENAI_API_KEY (existência em produção não verificável estaticamente)
- **Evidência no HEAD:**
  - supabase/functions/ai-summarize/index.ts:1-39: try (linha 6) + Zod (linha 3,8) + OpenAI gpt-3.5-turbo (linhas 17-20)
  - grep -rln 'ai-summarize' src/ supabase/functions (excluindo a própria pasta): nenhum resultado — sem chamador
  - grep 'withLogging' no arquivo: nenhum resultado

### M12. Edge Function ai-translate

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:763` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador (código morto)
  - Continua sem withLogging()
  - Continua dependente de OPENAI_API_KEY (existência em produção não verificável estaticamente)
- **Evidência no HEAD:**
  - supabase/functions/ai-translate/index.ts:1-40: try (linha 6) + Zod (linha 3,8) + OpenAI gpt-3.5-turbo (linhas 17-20)
  - grep -rln 'ai-translate' src/ supabase/functions (excluindo a própria pasta): nenhum resultado — sem chamador
  - grep 'withLogging' no arquivo: nenhum resultado

### M13. Edge Function demand-forecast

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:764` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem chamador: a UI (useDemandForecast.ts:64-69) ainda chama 'previsao-demanda' (LLM), não 'demand-forecast'
  - Continua sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/demand-forecast/index.ts:1-109 (arquivo íntegro): CORS (linha 29) + Zod RequestSchema (linhas 18-26) + try/catch (linhas 30,100); lê rastreamento_historico (linhas 42-50) e usa autoForecast/runModel de _shared/forecast.ts (linha 6)
  - src/features/analytics/hooks/useDemandForecast.ts:3,64-69: a tela usa aiInvoke('previsao-demanda', ...) — continua sendo outra edge, não demand-forecast
  - grep -rln 'demand-forecast' src/ supabase/functions (excluindo a própria pasta): nenhum resultado — ainda sem chamador

### M14. Edge Function demand-forecast lê rastreamento_historico (últimos 90d)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador (código morto) — nenhuma tela, hook, outra edge ou migration com cron/pg_net invoca demand-forecast
  - Sem withLogging() na função
  - Policies de rastreamento_historico seguem genéricas para 'Authenticated users', sem has_role; efetividade em produção não verificável estaticamente
- **Evidência no HEAD:**
  - supabase/functions/demand-forecast/index.ts:19-26 RequestSchema (Zod) com history_days default 90; :42-50 query rastreamento_historico filtrando created_at e tipo_evento in ['saida_transporte','entrega','separacao'], .limit(50_000) — igual à auditoria antiga
  - grep -c 'withLogging' supabase/functions/demand-forecast/index.ts = 0 — função ainda não usa withLogging(), contra a regra de edge do AGENTS.md
  - grep 'demand-forecast' em src/, supabase/functions, supabase/migrations: nenhum chamador — continua código morto

### M15. Machine Learning para previsão de demanda

- **Fonte:** `docs/ROADMAP.md:29` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Não há ML treinado: cálculo local é heurística determinística (giro mensal × fator sazonal fixo), não modelo estatístico/ML
  - demand-forecast (Holt/Holt-Winters) continua sem chamador na aplicação
  - previsao-demanda/index.ts não tem withLogging (grep não encontrou ocorrência no arquivo)
- **Evidência no HEAD:**
  - grep 'Math.random' src/features/analytics/pages/DemandForecastPage.tsx: nenhum resultado — Math.random foi removido
  - src/features/analytics/pages/DemandForecastPage.tsx:94-139 (calcularPrevisao): cálculo local agora é determinístico, baseado em giro_mensal do produto + fator sazonal fixo por mês (linha 101), sem aleatoriedade
  - src/routes/featureRoutes.tsx:297,302 carrega PrevisaoDemandaIA (= src/features/analytics/pages/DemandForecastPage.tsx); src/components/layout/sidebar/sidebarNavData.ts:140 tem item '/previsao-demanda'

### M16. Modelo Holt (tendência) em forecast.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast (único consumidor de forecast.ts) continua sem chamador na aplicação
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts:71-85 holtForecast com alpha=0.4, beta=0.1, level+trend (mesma implementação)
  - supabase/functions/_shared/forecast_test.ts: existe e é referenciado pelo runner de CI
  - .github/workflows/qa.yml:112 agora roda 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' (passo id: deno) cobrindo forecast_test.ts; qa.yml:201 'Falhar se qualquer verificação crítica quebrou' inclui '[ steps.deno.outcome = success ] \|\| fail "deno test (edge functions)"' — barra o merge se os testes Deno falharem

### M17. Modelo Holt-Winters aditivo com sazonalidade semanal em forecast.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast (único consumidor) continua sem chamador; a tela de previsão chama 'previsao-demanda', não 'demand-forecast'
  - Fallback para Holt mantém model='holt_winters_additive' (forecast.ts:98), escondendo da saída que não houve sazonalidade real
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts:89-123 holtWintersAdditive season=7, alpha/beta/gamma, índices sazonais (mesma implementação)
  - supabase/functions/_shared/forecast.ts:96-98: fallback para Holt quando série < 2 temporadas, mantendo model:'holt_winters_additive' (mesmo comportamento de antes — rótulo ainda esconde a ausência de sazonalidade real)
  - .github/workflows/qa.yml:112,201 — deno test agora roda e barra o CI (mesma evidência do idx 360)

### M18. Modelos Naïve, SMA e SES em _shared/forecast.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast (único consumidor) continua sem chamador em src/, migrations, outras edges ou workflows
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts:43-51 naiveForecast, :53-59 smaForecast (janela 7), :61 sesForecast (alpha 0.4) — código intacto
  - supabase/functions/_shared/forecast_test.ts:25 e :30 testes de SMA e SES
  - .github/workflows/qa.yml:110-112 step 'Testes das Edge Functions (deno)' roda deno test em supabase/functions/_shared/ (PR #333, ad723f5) e qa.yml:201 falha o gate se o step não passar; qa.yml:3-5 dispara em pull_request

### M19. Métricas MAE/RMSE/MAPE/sMAPE em forecast.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem uso em produção: demand-forecast (único consumidor) não tem chamador
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts:33 interface AccuracyMetrics e :129 função accuracy (inalteradas)
  - supabase/functions/_shared/forecast_test.ts:77 teste 'accuracy calcula MAE/RMSE/MAPE corretamente'
  - Teste agora roda e barra a PR: .github/workflows/qa.yml:110-112 e :201

### M20. Previsão de demanda com 5 modelos / demand-forecast (rastreamento_historico, 90 dias, holdout 14)

- **Fonte:** `README.md:24 \| README_PT.md:24 \| docs/agentes/regras-dominio.md:58` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast (5 modelos) continua código morto — a tela usa previsao-demanda, uma função de IA mais simples
  - falta withLogging() em demand-forecast/index.ts
  - deploy da função NÃO VERIFICADO (estático)
- **Evidência no HEAD:**
  - src/features/analytics/pages/DemandForecastPage.tsx:100 'const giro = produto.giro_mensal ?? 30;' — Math.random removido (era :92,130 na auditoria antiga); grep 'Math.random' no arquivo atual não retorna nada
  - commit 5ca4583 (#164) 'fix(qualidade): ... DemandForecastPage: giro sem fallback random e projecao 60d deterministica'
  - src/features/analytics/hooks/useDemandForecast.ts:64-68 chama aiInvoke("previsao-demanda", ...) — mas previsao-demanda (supabase/functions/previsao-demanda/index.ts:1-6) importa GenericPayloadSchema/exigirSessao, NÃO importa _shared/forecast.ts — não é a função dos 5 modelos

### M21. _shared/forecast.ts algoritmos de previsão

- **Fonte:** `docs/agentes/edge-functions.md:77` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast (único consumidor de forecast.ts) continua sem chamador em src/ — código morto
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast_test.ts agora roda via .github/workflows/qa.yml:106-112 'Testes das Edge Functions (deno)' (deno test --allow-all supabase/functions/_shared/)
  - qa.yml:201 '[ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno test (edge functions)"' — é gate real (outcome reflete o resultado real mesmo com continue-on-error:true)
  - commit ad723f5 'ci: roda os 49 testes Deno das edge functions no Quality Gate (#333)' introduziu o step

### M22. autoForecast escolhe modelo de menor MAPE

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - demand-forecast continua sem chamador (tela, edge, cron, workflow) — autoForecast não é exercido por fluxo real do produto
- **Evidência no HEAD:**
  - supabase/functions/_shared/forecast.ts:180-200 autoForecast: candidatos (5 modelos se série>=14, senão naive/sma/ses), ordena por MAPE com desempate RMSE e devolve vencedor + candidates
  - supabase/functions/demand-forecast/index.ts:73-74 chama autoForecast quando model === 'auto'
  - supabase/functions/_shared/forecast_test.ts:50 teste do menor MAPE, agora executado por .github/workflows/qa.yml:110-112 e barrando em :201

### M23. demand-forecast: série diária com zero-fill + backtest holdout 14d com previsão e métricas

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:23` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador em src/, migrations, outras edges, workflows
  - Sem withLogging()
  - service_role sem checar sessão/role: qualquer chamador lê o histórico de saídas de todos os produtos
  - Filtra por created_at em vez de data_evento
  - Par redundante com previsao-demanda (docs/agentes/edge-functions.md:12) — decidir qual fica
  - Deploy NÃO VERIFICADO
- **Evidência no HEAD:**
  - git log 1412962..HEAD -- supabase/functions/demand-forecast supabase/functions/_shared/forecast.ts: nenhum commit — arquivo idêntico
  - supabase/functions/demand-forecast/index.ts:69 bucketDaily (forecast.ts:210-233 zero-fill), :22 holdout_days default 14, :74 autoForecast, :77-88 resposta com forecast/expected_total/accuracy
  - supabase/functions/demand-forecast/index.ts:37-40 client SUPABASE_SERVICE_ROLE_KEY sem ler Authorization
