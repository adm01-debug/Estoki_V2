# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — Expedicao

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 7                  | 5        | 8          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F009. F009 — RLS de romaneios exige responsavel_id que o código não gravava

- **Fonte:** `docs/qa/03-ACHADOS.md:100` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Romaneio criado com status='rascunho' (shippingService.ts:131) nasce com responsavel_id nulo; só recebe valor ao ser confirmado (linha 198), e é quem confirma, não o motorista
  - Campo 'Motorista' em NovoRomaneioDialog.tsx:80-87 continua texto livre, nunca mapeado para profiles.id
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:198 — confirmarRomaneio agora grava responsavel_id: user.id, mas só no momento da confirmação (quem confirma, normalmente admin/supervisor), não na criação.
  - src/components/romaneios/NovoRomaneioDialog.tsx:79-89 — campo 'Motorista' continua um Input de texto livre (value=novoRomaneio.motorista, onChange texto), sem Select ligado a profiles; criarRomaneio ainda não grava responsavel_id no INSERT inicial.
  - supabase/migrations/20260713105350_d9d31578-c39f-4e12-94dc-dfd638e13e55.sql:4-11 — policy de SELECT continua exigindo has_role(admin) OR has_role(supervisor) OR responsavel_id=auth.uid().

### F012. F012 — Correios fora do ar devolve entrega fabricada como rastreio real

- **Fonte:** `docs/qa/03-ACHADOS.md:127` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Persistir em shipments (carrier-track/index.ts:78-89) só quando mode==='real', ou bloquear/avisar quando simulado
  - Consumir o campo mode na UI (IntegracaoTransportadoras.tsx:94) para exibir badge 'Simulado'
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/index.ts:31-71 — fallback de simulação continua idêntico: exceção é engolida (linha 38-42) e cai nos 4 eventos fixos com 'Entregue ao destinatário' na data de hoje
  - supabase/functions/carrier-track/index.ts:78-89 — persiste status/tracking_events em public.shipments sempre, sem checar mode (não há `if (mode === 'real')` nem bloqueio para 'simulated')
  - src/pages/IntegracaoTransportadoras.tsx — grep -n "mode" só retorna a linha 94 (declaração de tipo `mode: "real" \| "simulated"`); nenhum uso para exibir badge/alertar simulação

### F099. F099 — Erro de carregamento aparece como lista vazia (expedição/picking/inventário)

- **Fonte:** `docs/qa/03-ACHADOS.md:1007` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - tela de Inventário Cíclico ainda não consome `error` do hook; falha de rede/RLS aparece como 'nenhum ciclo encontrado'
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:48,239 — agora destrutura `error` e renderiza bloco de erro
  - src/pages/Romaneios.tsx:109,254 — agora destrutura `error` e tem `if (error)`
  - src/features/picking/pages/PickingPage.tsx:32,270 — agora destrutura `error` de usePicking e renderiza `{error ? (...) }`

### F100. F100 — carrier-track público (sem verify_jwt) escrevendo em shipments com service_role

- **Fonte:** `docs/qa/03-ACHADOS.md:1016` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - UPDATE em shipments (index.ts:78-89) continua via client com SUPABASE_SERVICE_ROLE_KEY, não com o client do usuário; qualquer usuário autenticado grava com privilégio de service_role, não apenas quem deveria poder atualizar remessas
- **Evidência no HEAD:**
  - supabase/functions/carrier-track/index.ts:6,9-10 — agora importa e chama `exigirSessao(req)` antes de validar/processar o body, devolvendo 401 para chamada anônima
  - supabase/config.toml:1-13,21-22 — cabeçalho documenta explicitamente o padrão 'verify_jwt=false NAO libera a funcao: quem decide e a guarda no codigo' e `[functions.carrier-track] verify_jwt = false` está declarado, alinhando repo e produção
  - supabase/functions/carrier-track/index.ts:28 e 80-81 — a função ainda cria o client com SUPABASE_SERVICE_ROLE_KEY e faz `.from("shipments").update(...)` com esse client, ou seja, a troca para client do usuário sugerida na correção não foi feita
- **Contestação adversarial mudou o status:** A guarda exigirSessao foi confirmada (supabase/functions/carrier-track/index.ts:6,10-11 — chama exigirSessao(req) antes de processar o body, retornando a recusa se não houver sessão) e o cabeçalho de supabase/config.toml:3-16,21-22 documenta o padrão e declara verify_jwt=false para carrier-track. Porém a própria lacuna listada é verdadeira e grave: index.ts:26-29 cria client com SUPABASE_SERVICE_R

### F103. F103 — Duplo clique em 'Criar Romaneio' quebra com violação de unicidade (Date.now)

- **Fonte:** `docs/qa/03-ACHADOS.md:1043` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - código ainda deriva de Date.now() no cliente, sem sequence/trigger/DEFAULT no banco — colisão entre usuários diferentes no mesmo milissegundo continua teoricamente possível
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:117 — código ainda é `ROM-${Date.now().toString(36).toUpperCase()}`, gerado no cliente a cada chamada; raiz do bug permanece
  - src/features/shipping/hooks/useRomaneios.ts:55-66,117 — createRomaneioMutation expõe `criandoRomaneio: createRomaneioMutation.isPending`
  - src/pages/Romaneios.tsx:111,647 — `isSubmitting={criandoRomaneio}` passado ao NovoRomaneioDialog

### F106. F106 — Nada impede o mesmo item/lote em dois romaneios, e entrega não baixa estoque

- **Fonte:** `docs/qa/03-ACHADOS.md:1070` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - falta índice único parcial em romaneio_itens para impedir mesmo lote em dois romaneios ativos
  - falta chamada à RPC de baixa de estoque ao confirmar/entregar romaneio
- **Evidência no HEAD:**
  - Busquei UNIQUE em todas as migrations que citam romaneio_itens (20251216162229, 20260315152726, 20260317222315, 20260404161033, 20260712221844) — só a UNIQUE de romaneios.codigo existe; nenhum índice único parcial sobre (produto_id/lote_id) em romaneio_itens
  - Busquei 'move_stock', 'decrease_location_stock', 'transferir_estoque', 'stock_movements' em src/features/shipping/ — nenhuma ocorrência; registrarEntrega (shippingService.ts:276-323) só grava comprovante e resincroniza entregas_realizadas, sem tocar estoque
  - Nenhum commit no log menciona F106

### F275. F275 — Progresso de entrega mostra NaN% em romaneio sem paradas (divisão por zero na ShippingPage)

- **Fonte:** `docs/qa/03-ACHADOS.md:2846` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta aplicar a mesma guarda de total_entregas > 0 em ShippingPage.tsx:301
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:301: `value={(r.entregas_realizadas / r.total_entregas) * 100}` sem nenhuma guarda para total_entregas === 0

### F276. F276 — Duas abas/dois usuários não se enxergam: realtime desligado e update ignora a coluna version

- **Fonte:** `docs/qa/03-ACHADOS.md:2855` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma das duas telas passa enableRealtime:true
  - Não existe coluna version em romaneios nem uso de optimistic lock por versão em atualizarStatus
- **Evidência no HEAD:**
  - src/features/shipping/hooks/useRomaneios.ts:14-18: subscription de realtime só roda com `options?.enableRealtime`
  - src/features/shipping/pages/ShippingPage.tsx:48: `useRomaneios()` chamado sem opções (sem enableRealtime)
  - src/pages/Romaneios.tsx:112: `useRomaneios()` também chamado sem opções

### F277. F277 — Abas 'Concluídos' e 'Agendados' da tela de Expedição são vazias

- **Fonte:** `docs/qa/03-ACHADOS.md:2864` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Faltam os TabsContent para 'concluidos' e 'agendados'; clicar nessas abas renderiza conteúdo vazio
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:226-229: quatro TabsTrigger (todos, em-rota, concluidos, agendados)
  - src/features/shipping/pages/ShippingPage.tsx:232 e :342: só existem TabsContent para value='todos' e value='em-rota'; nenhum grep por TabsContent value='concluidos' ou 'agendados' no arquivo

### F278. F278 — Validação do novo romaneio aceita data de entrega no passado e string que não é data

- **Fonte:** `docs/qa/03-ACHADOS.md:2873` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta validar data real e >= hoje
  - Falta regex de placa brasileira (Mercosul/antiga)
  - Dois romaneioSchema duplicados continuam coexistindo em arquivos diferentes
- **Evidência no HEAD:**
  - src/lib/validations.ts:54-66: romaneioSchema ainda valida `data_prevista_entrega: z.string().min(1, ...)` (só presença, sem checar formato/data futura) e `placa_veiculo` com regex genérico `/^[A-Za-z0-9-]+$/` (aceita '0000000')
  - src/lib/validations/index.ts:85: segundo romaneioSchema duplicado continua existindo (exige campo `codigo`, não é o usado pela tela)

### F279. F279 — Chamada ao Correios sem timeout: terceiro lento trava a edge function

- **Fonte:** `docs/qa/03-ACHADOS.md:2882` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Fetches em correios.ts (linhas 45/74/81) continuam sem AbortSignal.timeout
  - carrier-track/index.ts continua sem withLogging()
- **Evidência no HEAD:**
  - grep por 'AbortSignal\|timeout\|withLogging' em supabase/functions/_shared/correios.ts e supabase/functions/carrier-track/index.ts não retorna nenhuma ocorrência

### F408. F408 - código morto na jornada de expedição: três artefatos sem consumidor

- **Fonte:** `docs/qa/03-ACHADOS.md:4263` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - src/components/charts/RomaneiosCharts.tsx continua órfão/duplicado (dois componentes com o mesmo nome RomaneiosCharts, um morto) — apagar
- **Evidência no HEAD:**
  - src/hooks/useCarrierIntegration.ts foi REMOVIDO — find/ls confirmam que o arquivo não existe mais no HEAD
  - src/features/shipping/services/shippingService.ts:276 (registrarEntrega) AGORA TEM chamador: src/features/shipping/hooks/useRomaneios.ts:125-132 expõe registrarEntrega chamando shippingService.registrarEntrega, e src/pages/Romaneios.tsx:108,663 usa esse hook (onFinalizarEntrega chamando registrarEntrega)
  - src/components/charts/RomaneiosCharts.tsx:10 CONTINUA exportando RomaneiosCharts sem ser importado por ninguém — src/pages/Romaneios.tsx:3 continua importando RomaneiosCharts de '@/components/charts/WMSModuleCharts' (arquivo diferente, mesmo nome de export)

### F409. F409 - query de romaneios sem .limit(): tela carrega tabela inteira com itens aninhados

- **Fonte:** `docs/qa/03-ACHADOS.md:4272` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar .limit(500) e um filtro de período padrão (últimos 30 dias) na listagem de romaneios
- **Evidência no HEAD:**
  - src/features/shipping/services/shippingService.ts:54-62 ainda faz .select('_, romaneio_itens (_)').order('created_at', { ascending: false }) sem nenhum .limit() na cadeia
  - grep '.limit(' no arquivo não aparece associado a essa query (as únicas ocorrências de .limit( no arquivo são em outra função, linha 287, para buscar 1 registro)
