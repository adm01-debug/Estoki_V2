# Integrações simuladas sem modo real

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 26 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 21.

### V1. /armazenamento: 'Scanear Bin' valida sem ler nada

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O clique mostra 'Scanner Ativado' e, após 800 ms, marca como lido o código sugerido e mostra 'Check-in Realizado'. Nenhum leitor é aberto e não há comparação com um código real.
- **O que falta:**
  - Não lê nenhum código real (câmera/scanner), só confirma o que já estava selecionado no mapa 3D após um delay fixo
- **Evidência no HEAD:**
  - src/pages/Armazenamento.tsx:516-533 — onClick faz toast({title:"Scanner Ativado"}), depois setTimeout(...,800) que chama setScannedPosicao(posicaoSelecionada.codigo) e toast "Check-in Realizado! ✅"
  - Nenhum leitor de câmera/QR é aberto; não há comparação com código real, só com o próprio posicaoSelecionada.codigo já escolhido no mapa

### V2. /conferencia: comando de voz simulado

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** toggleVoice exibe 'Voz Detectada: 50 unidades' após 2 s, sem reconhecimento real nem preenchimento da quantidade.
- **O que falta:**
  - Sem reconhecimento de voz real; o valor '50 unidades' é texto fixo e não preenche o campo de quantidade
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:219-233 — toggleVoice: comentário '// Simulando reconhecimento de voz', setTimeout(...,2000) dispara toast 'Voz Detectada' com texto fixo 'Identificado: 50 unidades'
  - Nenhuma Web Speech API ou SDK de voz é usado; o toast não altera quantidadeConferida nem nenhum estado do formulário

### V3. /hub: projetos e sincronização simulados; 'Configurar' inerte

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** projects é um array fixo de 7 projetos com lastSync literal. O loading inicial é um setTimeout de 1,2 s. 'Sincronizar Tudo' só espera 2 s e mostra o toast de sucesso. O botão 'Configurar' de cada projeto não tem onClick.
- **O que falta:**
  - Nenhuma integração real: projetos, status e sincronização continuam 100% fixos/simulados
  - Botão 'Configurar' continua sem ação
- **Evidência no HEAD:**
  - src/pages/Hub.tsx:24-27 setTimeout(1200ms) só para setLoading(false)
  - src/pages/Hub.tsx:31-78 const projects = [...] array fixo de 7 projetos com lastSync literal ("2 min atrás" etc.)
  - src/pages/Hub.tsx:83-87 handleSync = setTimeout(2000ms) + toast.success, sem chamada real

### V4. Boleto gerado sem banco/registro, código de barras inválido e tabela boletos inexistente

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Código de barras montado com banco '237' fixo + Date.now(), sem DV nem registro bancário; insere em boletos, que não existe. Publicado na OpenAPI.
- **O que falta:**
  - Tabela boletos não existe
  - Sem registro bancário real nem DV válido
  - Sem chamador em src
- **Evidência no HEAD:**
  - supabase/functions/boleto-generate/index.ts:16-17 const bank = '237'; dueFactor calculado localmente
  - supabase/functions/boleto-generate/index.ts:22 return `${bank}${currency}${dueFactor}${value}${Date.now()...}` (sem DV real, usa Date.now())
  - supabase/functions/boleto-generate/index.ts:63 .from('boletos')

### V5. Conferência de recebimento: 'Comando de Voz' falso sempre reconhece '50 unidades'

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** toggleVoice não usa Web Speech API nem nada; após 2s mostra toast 'Voz Detectada – Identificado: 50 unidades'. Não existe modo real no código.
- **O que falta:**
  - Implementar reconhecimento real (SpeechRecognition) preenchendo qtdContada, ou remover o botão
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:219-233 toggleVoice: comentário 'Simulando reconhecimento de voz', setTimeout 2000 com toast 'Voz Detectada – Identificado: 50 unidades'; sem Web Speech API
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:301-307 botão de microfone onClick={toggleVoice}
  - Rota /recebimento/:id e /recebimento/conferencia/:id carregam este arquivo (src/routes/wmsRoutes.tsx:14-15,116,126)

### V6. Edge carrier-quote-jadlog: cotação Jadlog calculada localmente com prazo aleatório

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Não há chamada à API Jadlog nem modo real: preço = base fixa + peso*fator + ad valorem; delivery_days = Math.random (1-2 EXPRESSO, 3-6 PACKAGE). Resposta não indica 'mode: simulated' (diferente de carrier-quote-correios).
- **O que falta:**
  - Sem integração real com API Jadlog, sem modo real/simulated, sem chamador em src/ ou outra edge/migration
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-jadlog/index.ts:24-41 — preço calculado localmente (basePrice + peso*fator + adValorem) e `delivery_days = Math.floor(Math.random() * 2) + 1` / `Math.floor(Math.random() * 4) + 3`
  - supabase/functions/carrier-quote-jadlog/index.ts:43-45 — resposta sem campo `mode`, ainda sem indicar simulação
  - grep -rn "carrier-quote" src/ supabase/ — nenhum chamador de `carrier-quote-jadlog` encontrado (só a própria função e um comentário em carrier-quote-correios)

### V7. Jadlog: cotação 100% simulada, sem cliente real nem credencial

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** carrier-quote-jadlog não faz fetch algum; preço por fórmula fixa e prazo com Math.random. Não existe _shared/jadlog.ts nem leitura de JADLOG_* em env.
- **O que falta:**
  - Cliente Jadlog real (sem fetch algum ainda)
  - Chamador na UI
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote-jadlog/index.ts:24-28 basePrice fixo 30/22 + weight*2.8/2.0 (igual ao achado antigo)
  - supabase/functions/carrier-quote-jadlog/index.ts:29-32 Math.floor(Math.random() * 2) + 1 / Math.random() * 4 + 3
  - ls supabase/functions/_shared: sem jadlog.ts

### V8. SW gerado pelo Workbox não trata push: notificações push não aparecem

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O SW em produção vem de generateSW sem importScripts nem handler de 'push'. subscribeToPush usa VITE_VAPID_PUBLIC_KEY \|\| '' e não é chamado por ninguém. usePushSubscription também não tem consumidor. O único handler de push está no SW morto src/lib/serviceWorker.ts:89.
- **O que falta:**
  - SW real (gerado pelo workbox) continua sem handler de push
  - subscribeToPush e usePushSubscription continuam sem nenhum chamador
- **Evidência no HEAD:**
  - vite.config.ts:74-124 VitePWA em modo generateSW (workbox.*), sem importScripts nem handler de 'push'
  - src/lib/register-sw.ts:116-134 subscribeToPush definida mas grep -rn 'subscribeToPush' src só retorna essa própria definição
  - src/hooks/usePushSubscription.ts: grep -rln 'usePushSubscription' src retorna só o próprio arquivo (sem consumidor)

### V9. /transportadoras: rastreio de entregas é simulado

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** rastrear e rastrearRomaneio esperam com setTimeout e geram eventos por simularRastreio, que usa Math.random. Para romaneio, inventam um código 'BR...BR'. Não há chamada a transportadora.
- **O que falta:**
  - UI de /transportadoras sempre envia carrier="auto", nunca aciona o caminho real do Correios
  - Não há cliente real para outras transportadoras; sempre cai no fallback fixo
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:91-113 — buscarRastreio agora chama supabase.functions.invoke("carrier-track") (edge function real); Math.random, simularRastreio e codigoFake não existem mais no arquivo (grep vazio)
  - src/pages/IntegracaoTransportadoras.tsx:99 — body sempre envia carrier: "auto"
  - supabase/functions/carrier-track/index.ts:30-40 — só tenta correiosTrack() real quando (carrier ?? "").toLowerCase() === "correios" E hasCredentials(); como o front manda sempre "auto", essa condição nunca é satisfeita a partir da UI atual

### V10. Edge carrier-label: código de rastreio e URL de etiqueta fabricados

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Gera tracking_code = 2 letras da transportadora + Date.now() + 'BR' e grava em shipping_labels com status 'generated'; devolve label_url '/api/labels/{id}/pdf' que não corresponde a rota existente. Nenhuma chamada à transportadora.
- **O que falta:**
  - Nenhuma chamada real à transportadora; rota /api/labels/{id}/pdf não existe no front; sem chamador.
- **Evidência no HEAD:**
  - supabase/functions/carrier-label/index.ts:23 trackingCode = `${carrier.toUpperCase().substring(0,2)}${Date.now()}BR`
  - supabase/functions/carrier-label/index.ts:46 label_url: `/api/labels/${label.id}/pdf`
  - grep 'carrier-label' e 'api/labels' em src/ não acham nada

### V11. Edge carrier-quote: cotação multi-transportadora inventada sem integração

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Preços por multiplicadores fixos (correios 1, jadlog 0.9, azul 1.2, loggi 0.85) e prazos fixos; available sempre true; sem fetch e sem flag de simulação.
- **O que falta:**
  - Sem chamador em src/ ou outras edges — função simulada e órfã.
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote/index.ts:24-38 multiplicadores fixos (correios:1, jadlog:0.9, azul:1.2, loggi:0.85) e `available: true` fixo, sem fetch a transportadora real
  - grep 'carrier-quote' em src/ e supabase/functions/ (excluindo o próprio arquivo e carrier-quote-correios/jadlog) não retorna nenhum chamador

### V12. Edge nfe-process: chave de acesso NF-e fabricada sem SEFAZ

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Ação 'generate' monta chave_acesso com UUID e String(Math.random()) e grava em nfe com status 'pending'; não há emissão/autorização na SEFAZ nem cálculo de DV da chave.
- **O que falta:**
  - Bug não corrigido: ação 'generate' quebra em runtime; sem integração SEFAZ; sem chamador.
- **Evidência no HEAD:**
  - supabase/functions/nfe-process/index.ts:61 chaveAcesso usa `nfeData.emitente?.cnpj` — variável inexistente (destructuring na linha 18 é `nfe_data`), continua causando ReferenceError na ação 'generate'
  - supabase/functions/nfe-process/index.ts:60-73 ação 'generate' grava em 'nfe' com status 'pending', sem emissão/autorização SEFAZ nem DV real da chave
  - grep 'nfe-process' em src/ e outras edges não acha chamador

### V13. Edge payment-create: PIX e boleto com payload/código de barras falsos

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** pix_key é string '00020126580014br.gov.bcb.pix0136'+UUID (BR Code incompleto, sem CRC) e qr_code aponta para api.qrserver.com; boleto usa linha digitável fixa '23793.38128 60000.000003 ...'. Sem PSP/banco e sem modo real.
- **O que falta:**
  - Sem PSP/banco real, sem modo real, sem chamador em src/.
- **Evidência no HEAD:**
  - supabase/functions/payment-create/index.ts:63-65 pix_key = `00020126580014br.gov.bcb.pix0136${paymentId}` + qr_code via api.qrserver.com
  - supabase/functions/payment-create/index.ts:66-68 barcode boleto = linha fixa '23793.38128 60000.000003 ...'
  - grep 'payment-create' em src/ e outras edges não acha chamador

### V14. Edge queue-process: jobs marcados 'completed' com resultado inventado

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** send_email devolve {sent:true} sem enviar; sync_inventory devolve synced_items=Math.random*100; generate_report devolve UUID sem gerar relatório. Todos gravados como 'completed' em job_queue. É invocada pelo cron-daily.
- **O que falta:**
  - Resultado dos jobs continua inventado.
  - Lacuna da auditoria original agora resolvida no sentido negativo: cron-daily (o único chamador de queue-process) NÃO tem agendamento (cron.schedule ou workflow) em nenhum lugar do repo — a cadeia simulada não roda automaticamente em produção por falta de gatilho.
- **Evidência no HEAD:**
  - supabase/functions/queue-process/index.ts:48-58 send_email devolve {sent:true} sem enviar; sync_inventory devolve synced_items=Math.floor(Math.random()*100); generate_report devolve só um UUID
  - supabase/functions/cron-daily/index.ts:40 `await supabase.functions.invoke("queue-process", ...)` confirma o chamador
  - grep 'cron-daily' em supabase/migrations/_.sql e .github/workflows/_.yml: nenhum cron.schedule/net.http_post nem workflow com schedule invoca cron-daily (os cron.schedule reais do repo chamam reorder-check, stock-alert, alert-expiration e produtos-sync)

### V15. Edges de envio/notificação retornam success sem enviar

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** send-email só faz console.log e responde 'Email queued' (nada é enfileirado). send-sms, send-whatsapp, send-push, notify-slack e nfe-cancel apenas ecoam o payload com success:true, sem provedor.
- **O que falta:**
  - send-email, send-sms, send-push e nfe-cancel continuam stubs sem provedor real (confirmado por leitura integral dos 4 arquivos)
  - notify-slack foi corrigida (envia de fato) mas segue órfã — sem chamador em src/ nem em outras edges deste checkout; depende de SLACK_WEBHOOK_URL em produção, não verificável estaticamente
- **Evidência no HEAD:**
  - supabase/functions/send-email/index.ts:33-37 ainda só console.log + 'Email queued', nada é enfileirado
  - supabase/functions/send-sms/index.ts:1-27, send-push/index.ts:1-27, nfe-cancel/index.ts:1-27 ainda ecoam o payload com success:true sem provedor
  - supabase/functions/notify-slack/index.ts:33-65 AGORA faz `await fetch(webhook, {...})` real para SLACK_WEBHOOK_URL (ou webhook do body só com service_role), trata erro do Slack (502) e exige sessão (exigirSessao); deixou de ser stub

### V16. Hub: 'Sincronização global' é setTimeout com toast de sucesso falso e 'Configurar' é inerte

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O handleSync espera 2 s e afirma 'Sincronização global concluída entre todos os 7 projetos!' sem chamar backend. Os 7 projetos são literais com lastSync fixo. O botão 'Configurar' de cada projeto não tem onClick.
- **O que falta:**
  - handleSync continua sendo setTimeout local, sem chamada a backend/edge function
  - Lista de 7 projetos continua hardcoded no componente, sem fonte de dados real
  - Botão 'Configurar' de cada projeto continua sem onClick
- **Evidência no HEAD:**
  - src/pages/Hub.tsx:83-89 const handleSync = () => { setSyncing(true); setTimeout(() => { setSyncing(false); toast.success("Sincronização global concluída entre todos os 7 projetos!"); }, 2000); }
  - src/pages/Hub.tsx:29-79 const projects = [ ... { id: 7, name: "Unidade Belo Horizonte - Filial 04", lastSync: "10 min atrás" } ] (array literal, lastSync fixo)
  - src/pages/Hub.tsx:224-226 <Button variant="ghost" size="sm" className="h-8 px-2">Configurar</Button> (sem onClick)

### V17. README promete cotação/rastreio Correios v1/v2 e POD, mas UI é simulada e shipping-pod é eco

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** README declara 'carrier quotes/tracking (Correios v1/v2), POD'. O cliente _shared/correios.ts é real, mas nenhuma tela o chama; a única tela de transportadoras é simulada; shipping-pod é template de eco de 29 linhas.
- **O que falta:**
  - Cotação (carrier-quote) continua sem chamador em src/
  - shipping-pod continua stub de eco de 29 linhas sem chamador
  - README/README_PT prometem 3 recursos, só rastreio está integrado ponta a ponta
- **Evidência no HEAD:**
  - README.md:22 e README_PT.md:22 continuam prometendo 'carrier quotes/tracking (Correios v1/v2), POD'
  - A parte de RASTREIO já não é mais simulada: src/pages/IntegracaoTransportadoras.tsx:92-105 chama carrier-track real (ver idx 250) — melhoria desde a auditoria original
  - `grep -rln "carrier-quote-correios\\|carrier-quote" src/` → vazio: nenhuma tela chama carrier-quote-correios/carrier-quote-jadlog — cotação continua não integrada

### V18. Transportadoras: rastreio é simulação local com código fake

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** rastrear() tem o comentário 'Simulação - em produção integraria com API dos Correios/Jadlog' e gera eventos via simularRastreio(). rastrearRomaneio cria codigoFake. Não chama as edges carrier-track/integration-correios, que já têm modo real ou simulado.
- **O que falta:**
  - O cliente sempre envia carrier:"auto"; como o edge function só tenta o rastreio real quando carrier==="correios", a simulação cliente→edge não foi eliminada, apenas movida para dentro do carrier-track (fallback de eventos fixos em supabase/functions/carrier-track/index.ts:41-57). Para fechar, falta o cliente enviar a transportadora real (ou a edge function inferir pelo formato do código) para acionar correiosTrack de fato.
- **Evidência no HEAD:**
  - src/pages/IntegracaoTransportadoras.tsx:91-111 const buscarRastreio = async (codigo) => { const { data, error } = await supabase.functions.invoke("carrier-track", { body: { tracking_number: codigo, carrier: "auto" } }); ... } — removida a simulação local (simularRastreio/codigoFake não existem mais no arquivo; grep confirma ausência)
  - src/pages/IntegracaoTransportadoras.tsx:115-148 rastrear() e rastrearRomaneio() agora chamam buscarRastreio() (edge real) em vez de gerar eventos locais
  - supabase/functions/carrier-track/index.ts:29-40 let mode: "real"\|"simulated" = "simulated"; if ((carrier ?? "").toLowerCase() === "correios" && hasCredentials()) { ... mode = "real" }

### V19. ai-sentiment e ai-classification são heurísticas por palavra-chave, não IA

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** ai-sentiment conta palavras de listas fixas; ai-classification pontua por keywords e grava em ai_logs, tabela inexistente.
- **O que falta:**
  - Ambas seguem sendo heurística por palavra-chave, não usam provedor de IA
  - Tabela ai_logs não existe
- **Evidência no HEAD:**
  - supabase/functions/ai-sentiment/index.ts:13-37 positiveWords/negativeWords fixos (listas hardcoded)
  - supabase/functions/ai-classification/index.ts:40 // Classificação simples baseada em keywords
  - supabase/functions/ai-classification/index.ts:107 (grep) .from('ai_logs')

### V20. carrier-quote e calculate-shipping: tabelas de preço hardcoded para correios/jadlog/azul/loggi/fedex/dhl

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Ambas retornam cotação calculada com multiplicadores e prazos fixos, sem chamada externa. calculate-shipping está publicada na OpenAPI (public/openapi.json:158) como API de frete. calculate-shipping também quebra com 500 se carrier fora do mapa (config undefined).
- **O que falta:**
  - Preço e prazo continuam fórmula fixa, sem chamada real às transportadoras
- **Evidência no HEAD:**
  - supabase/functions/carrier-quote/index.ts:24-31 multipliers/days hardcoded (sem chamada externa)
  - supabase/functions/calculate-shipping/index.ts:21-27 carriers = {correios,jadlog,azul,fedex,dhl} hardcoded; linha 29 config = carriers[carrier]
  - supabase/functions/_shared/schemas.ts:120-121 ShippingQuoteSchema: carrier: z.enum(['correios','jadlog','azul','fedex','dhl']) — mesmo conjunto do mapa, então config nunca é undefined (o 500 do achado antigo não ocorre mais)

### V21. carrier-track grava rastreio fictício 'delivered' em shipments quando sem credencial

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Sem credencial Correios (ou carrier != 'correios'), a função monta 4 eventos fake terminando em 'Entregue ao destinatário' e faz UPDATE em shipments.status='delivered'. Além disso a tabela shipments não existe em nenhuma migration nem em types.ts, e o erro do update não é verificado.
- **O que falta:**
  - Update grava coluna 'status' inexistente; persistência de rastreio nunca funciona (tabela current_status nunca é atualizada)
  - Fallback simulado ainda devolve evento fixo 'delivered' quando não há credencial Correios
- **Evidência no HEAD:**
  - supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3-28 CREATE TABLE public.shipments + ENABLE ROW LEVEL SECURITY + 3 POLICY + GRANT (commit 5cdd8ec, PR #167)
  - src/integrations/supabase/types.ts:4714-4724 shipments.Row tem 'current_status', não tem 'status'
  - supabase/functions/carrier-track/index.ts:73-80 .from('shipments').update({ status: currentStatus, ... }) — coluna errada, update falha sempre (coluna não existe)
