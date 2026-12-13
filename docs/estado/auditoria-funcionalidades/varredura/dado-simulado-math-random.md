# Dados simulados apresentados como reais

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 17 vieram da varredura de 20/11 e foram reconferidos no HEAD; 1 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, os 9 grupos, com o estado de fechamento em 261214 (`e51249cbc`): 8 resolvidos, 1 aceito parcial.

> **Fechamento 261214:** V1 (#1056), V5 (#1057), V6/V7 (#1058), V8 (#1059), V3/V4 (#1060) e V2 fechados no código. V9 é parcial aceito: a edge deixou de inventar resultado e responde `501`, faltando só a decisão de agendar o `cron-daily`. Restam como NÃO VERIFICADO as secrets `CORREIOS_*` em produção.

### V1. /triagem: painel BI com 'Filtros Estratégicos', 'Exportar BI' e 'Aplicar Otimização' inertes e dados inventados

- **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1056 — os 3 botões do painel ganharam onClick
- **Problema:** Os 3 botões não têm onClick. A tendência de 7 dias usa Math.random, os fornecedores (Global Tech, LogisPrime...) são fixos, e 'OEE 96.8%', '2.4k inspeções/mês' e 'conformidade 99.2%' são literais.
- **O que falta:**
  - Os 3 botões do painel (Filtros Estratégicos, Exportar BI, Aplicar Otimização) continuam sem onClick
  - O texto de recomendação com 'Platinum/99.2%/15%' é um literal fixo, não calculado — dado inventado novo substituindo o antigo
- **Evidência no HEAD:**
  - src/components/charts/TriagemCharts.tsx — Math.random(), defectData fixo e fornecedores 'Global Tech/LogisPrime' foram removidos; defectData (linha 116) e trendData (linha 63) agora derivam de `items` reais recebidos por props
  - git log --oneline -S"Math.random" -- src/components/charts/TriagemCharts.tsx → 5ca4583 'fix(qualidade): charts e historico de triagem com dados reais em vez de mock (#164)' removeu o Math.random
  - src/components/charts/TriagemCharts.tsx:168-176 'Filtros Estratégicos' e 'Exportar BI' continuam sem onClick

### V2. Correios: fallback silencioso para simulação com prazo aleatório quando credencial falta ou API falha

- **Hoje (e51249cbc):** **RESOLVIDO no codigo** · confiança alta · alerta destrutivo quando a cotação volta em `mode: simulated` (secrets CORREIOS_* seguem NÃO VERIFICADAS)
- **Problema:** carrier-quote-correios usa API real só se CORREIOS_USER/CORREIOS_TOKEN existirem; qualquer erro ou ausência cai em preço fixo calculado e prazo com Math.random, devolvendo 200 success:true (apenas campo mode='simulated'). Se as secrets estão setadas em produção é NÃO VERIFICADO.
- **O que falta:**
  - Sem chamador em src (confirmado ainda vazio)
  - Secrets CORREIOS_* em produção continuam NÃO VERIFICADAS (fora do escopo estático)
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-correios/index.ts:32 let mode: 'real' \| 'simulated' = 'simulated'
  - supabase/functions/carrier-quote-correios/index.ts:46-49 catch -> console.error fallback simulação
  - supabase/functions/carrier-quote-correios/index.ts:59-60 days = Math.floor(Math.random() * 3) + 1 / Math.random() * 5 + 5

### V3. Previsão de demanda na tela usa Math.random enquanto a edge demand-forecast (backtest real) não é chamada

- **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1060 — backtest walk-forward decide a projeção
- **Problema:** A rota /previsao-demanda (DemandForecastPage) calcula previsão local: giro_mensal ausente vira número sorteado e a curva projetada aplica ruído aleatório. A IA usa a edge previsao-demanda. A edge demand-forecast, que lê rastreamento_historico e faz backtest walk-forward com 5 modelos, não tem chamador.
- **O que falta:**
  - Edge demand-forecast (backtest sobre histórico real) permanece sem qualquer chamador
  - Estimativa da tela usa padrão fixo de 30 un/mês quando giro_mensal é nulo e sazonalidade por array hardcoded, não histórico real de vendas
- **Evidência no HEAD:**
  - src/routes/featureRoutes.tsx:40: PrevisaoDemandaIA = lazy(features/analytics/pages/DemandForecastPage)
  - src/features/analytics/pages/DemandForecastPage.tsx:100: giro = produto.giro_mensal ?? 30 (Math.random removido)
  - src/features/analytics/pages/DemandForecastPage.tsx:105: fatorSazonal fixo por mês (array hardcoded)

### V4. Previsão de demanda usa giro aleatório e não chama a edge demand-forecast

- **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1060 — idem V3; a série diária real substitui o fator sazonal fixo
- **Problema:** Sem giro_mensal (default 0 e nunca atualizado por código), a tela usa Math.random()*50+10 e aplica ruído aleatório na projeção. A IA chama 'previsao-demanda'; a edge 'demand-forecast' descrita em regras-dominio (90 dias, holdout 14) não tem chamador.
- **O que falta:**
  - Edge 'demand-forecast' continua sem chamador em src/** ou supabase/functions/**
  - giro_mensal depende de atualização externa (seed) para não cair no fallback 30
- **Evidência no HEAD:**
  - src/features/analytics/pages/DemandForecastPage.tsx: grep 'Math.random' sem resultados — fallback agora é `produto.giro_mensal ?? 30` (linha 100) e a projeção de 60 dias é determinística (linhas 108-130), sem ruído aleatório
  - git log -S"Math.random" -- DemandForecastPage.tsx → commit 5ca4583 (#164, 21/11/2026) removeu o Math.random, mensagem do commit confirma: 'DemandForecastPage: giro sem fallback random e projecao 60d deterministica'
  - src/features/analytics/hooks/useDemandForecast.ts:68 continua chamando a edge 'previsao-demanda' (via aiInvoke), que já existia antes da varredura

### V5. Produtividade: gráfico de evolução com média dividida + ruído aleatório

- **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1057 — evolução por dia real (30 dias, sem rótulo genérico)
- **Problema:** dadosEvolucao divide o total do período igualmente entre rótulos genéricos ('Dia 1'..'Dia 7' ou 'Manhã/Tarde') e soma Math.random (±5 triagens, ±2 tarefas). Muda a cada recálculo; não reflete distribuição real por dia.
- **O que falta:**
  - Agrupar triagens/tarefas por data real (data_fim/created_at) em vez de média dividida igualmente
  - Rótulos com datas reais cobrindo os 30 dias do período mensal, em vez de 7 pontos fixos
- **Evidência no HEAD:**
  - src/pages/Produtividade.tsx:43-56 Math.random removido ('Distribui a média real do período por dia (sem inventar variação)')
  - src/pages/Produtividade.tsx:52-54 cada rótulo recebe Math.round(total / labels.length): série plana, não distribuição real por dia
  - src/pages/Produtividade.tsx:46-48 rótulos genéricos 'Manhã/Tarde' ou 'Dia 1'..'Dia 7' com Math.min(dias, 7) (30 dias truncado a 7)

### V6. Rastreio de transportadora é simulado com Math.random

- **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1058 — a tela chama `carrier-track`; modo simulado é declarado
- **Problema:** /transportadoras gera eventos de rastreio com simularRastreio (entrega aleatória com Math.random() > 0.3, cidade aleatória) após setTimeout, e inventa o código 'BR...BR'. A edge carrier-track não é chamada.
- **O que falta:**
  - Sem credenciais Correios ou carrier != 'correios', a edge ainda responde com eventos fixos (mode:'simulated')
- **Evidência no HEAD:**
  - grep -n "Math.random\|simularRastreio" src/pages/IntegracaoTransportadoras.tsx → sem resultado
  - src/pages/IntegracaoTransportadoras.tsx:90-109 buscarRastreio chama supabase.functions.invoke('carrier-track', ...)
  - supabase/functions/carrier-track/index.ts:29-66 só usa dados reais (Correios) se carrier=='correios' E hasCredentials(); senão cai num array de eventos fixos (mode:'simulated')

### V7. Rastreio de transportadoras na UI é 100% simulado com Math.random enquanto carrier-track (com modo real Correios) não é chamado

- **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1058 — motivo do rastreio indisponível aparece na tela
- **Problema:** A rota /transportadoras gera eventos de rastreio fictícios (cidades e status sorteados, código 'BR...BR' fabricado a partir do romaneio). Existe carrier-track com integração real via _shared/correios.ts quando há credenciais, mas a tela não o invoca. Além disso carrier-track grava em `shipments`, tabela não criada em migration nem presente em types.ts (a tabela real de expedição é romaneios).
- **O que falta:**
  - Tela envia carrier 'auto'; edge só tem modo real para 'correios' — todo rastreio exibido hoje é fictício
  - UI não mostra ao usuário que o rastreio é simulado (campo mode não renderizado)
  - Policies de shipments usam USING (true) para authenticated
  - Credenciais Correios em produção: NÃO VERIFICADO (sem acesso a produção)
- **Evidência no HEAD:**
  - src/routes/featureRoutes.tsx:287 (path transportadoras -> IntegracaoTransportadoras)
  - src/pages/IntegracaoTransportadoras.tsx:92-100: invoke('carrier-track') com carrier: 'auto'; Math.random removido da tela
  - supabase/functions/carrier-track/index.ts:34: modo real só se carrier === 'correios' && hasCredentials(); com 'auto' cai sempre no fallback

### V8. lot-tracking grava em inventory_lots/lot_movements, tabelas que a UI de lotes não lê

- **Origem:** código novo (após 20/11) · **Hoje (e51249cbc):** **RESOLVIDO** · confiança alta · #1059 — trilha do lote na UI lê `lot_movements` + `stock_movements`
- **Problema:** lot-tracking usa GenericPayloadSchema (schema genérico, não tipado por campo) e grava em inventory_lots/lot_movements (tabelas em inglês, existentes no schema). Mas a feature de lotes do app (src/services/batchService.ts, abcService.ts, fornecedorScoreService.ts, receivingService.ts) opera inteiramente sobre a tabela lotes (PT), e inventory_lots/lot_movements não aparecem em nenhum serviço/página de src/ (só no types.ts gerado). A edge e a UI de lotes vivem em esquemas de dados paralelos que nun
- **O que falta:**
  - Migrar lot-tracking para a tabela lotes (como abc-analysis/create-lot/print-label já fazem) ou apontar a UI de rastreamento para inventory_lots/lot_movements — hoje nenhuma tela mostra o que essa edge grava
- **Evidência no HEAD:**
  - supabase/functions/lot-tracking/index.ts:6,21-22 (GenericPayloadSchema + .from("inventory_lots"))
  - grep -rln "inventory_lots\\|lot_movements" src/ → só src/integrations/supabase/types.ts
  - grep -rln "\"lotes\"" src/services/*.ts → abcService.ts, batchService.ts, fornecedorScoreService.ts, receivingService.ts

### V9. queue-process: fila sem worker agendado e com resultado simulado

- **Hoje (e51249cbc):** **ACEITO PARCIAL** · confiança alta · `queue-process` responde 501 honesto; agendamento do `cron-daily` é decisão de negócio pendente
- **Problema:** job_queue existe, mas o único disparo do worker é cron-daily (não agendado). Mesmo rodando, não executa nada: send_email devolve {sent:true} sem enviar, sync_inventory devolve Math.random(). process-queue (nome alternativo) é stub de eco.
- **O que falta:**
  - Fila ainda não tem worker agendado de produção (cron-daily não tem cron.schedule)
  - sync_inventory e send_email continuam simulados/sem efeito real
- **Evidência no HEAD:**
  - supabase/functions/queue-process/index.ts:53-54 ainda tem `case "sync_inventory": result = { synced_items: Math.floor(Math.random() * 100) }`
  - supabase/functions/queue-process/index.ts:47-48 `send_email` ainda devolve `{ sent: true, to: job.payload?.to }` sem enviar nada
  - cron-daily/index.ts:40 continua sendo o único chamador de queue-process; `grep -rln cron-daily supabase/migrations/*.sql \| xargs grep -l cron.schedule` → vazio: cron-daily em si não tem agendamento
