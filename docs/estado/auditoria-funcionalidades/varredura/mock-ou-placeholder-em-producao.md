# Mock ou placeholder em código de produção

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 46 vieram da varredura de 20/11 e foram reconferidos no HEAD; 1 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 31.

### V1. /estoque: 'Zonas de Pressão' e 'Alerta de Perda Logística' com dados fixos e 'Localizar' inerte

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** MapaCalorOcupacao mostra as zonas A-D com ocupação 92/45/78/30 literal. AlertaPerdaLogistica lista os alertas fixos VOL-0942 e SKU-BRIND-01, e o botão 'Localizar' não tem onClick.
- **O que falta:**
  - Nenhum dos dois componentes passou a consumir dados reais; Localizar continua sem ação
- **Evidência no HEAD:**
  - src/features/inventory/components/MapaCalorOcupacao.tsx:7-12 zonas A/B/C/D com ocupação 92/45/78/30 ainda literais, sem props nem fetch
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:8-25 alertas VOL-0942 e SKU-BRIND-01 ainda hardcoded
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:66-72 Button 'Localizar' ainda sem onClick

### V2. AuditoriaEnterpriseViewer (UI admin) lista como 'Implementado' 9 arquivos que são wrappers mortos

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** resolvido antes desta PR: a tabela de `src/components/admin/AuditoriaEnterpriseViewer.tsx` ja aponta para os arquivos vivos (`EstoquePage.tsx`, `TriagemPage.tsx`, `RecebimentoPage.tsx`, `PickingPage.tsx`, `KPIsPage.tsx`, `ABCAnalysisPage.tsx`, `DemandForecastPage.tsx`) e o texto avisa que `Implementado` significa so que existe rota carregando o arquivo.
- **Problema:** Tabela embutida no componente aponta para src/pages/Estoque.tsx, Triagem.tsx, Recebimento.tsx, ConferenciaRecebimento.tsx, picking/PickingPage.tsx, shipping/ShippingPage.tsx, KPIsOperacionais.tsx, CurvaABC.tsx, PrevisaoDemandaIA.tsx como implementação — todos re-exports de 2 linhas que nenhuma rota carrega. Relatório exibido ao dono induz manutenção no arquivo errado.
- **O que falta:**
  - Tabela estática em AuditoriaEnterpriseViewer.tsx e em REPORTE_AUDITORIA_ENTERPRISE.md precisa ser corrigida ou removida para não citar 9 arquivos deletados como 'Implementado'
- **Evidência no HEAD:**
  - src/components/admin/AuditoriaEnterpriseViewer.tsx:25,31,33,35 (e outras linhas da tabela) — ainda cita `src/pages/Estoque.tsx`, `src/pages/Triagem.tsx`, `src/pages/Recebimento.tsx`, `src/pages/ConferenciaRecebimento.tsx`, `src/pages/picking/PickingPage.tsx`, `src/pages/shipping/ShippingPage.tsx`, `src/pages/KPIsOperacionais.tsx`, `src/pages/CurvaABC.tsx`, `src/pages/PrevisaoDemandaIA.tsx` como "I
  - Verificado com `ls`/`test -f`: todos os 9 arquivos foram DELETADOS — `git log --diff-filter=D -- src/pages/Estoque.tsx ...` → commit 50bad1a `docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134)`
  - src/pages/admin/AuditLogPage.tsx ainda importa e renderiza AuditoriaEnterpriseViewer — painel visível ao admin mostra caminhos inexistentes

### V3. Comando de voz da conferência é fake (setTimeout com '50 unidades')

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** resolvido antes desta PR: `ConferenciaRecebimento` usa `useSpeechRecognition` (hook real, linha 50) e o botao de microfone so aparece quando `vozSuportada`; o numero ditado vai para `handleVolumeChange`.
- **Problema:** toggleVoice não usa reconhecimento de voz: dispara setTimeout de 2s com toast fixo 'Identificado: 50 unidades' e não altera nenhuma quantidade.
- **O que falta:**
  - toggleVoice continua 100% fake, sem reconhecimento de voz real e sem alterar quantidadeConferida/volumes
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:219-233 toggleVoice: comentário '// Simulando reconhecimento de voz'; setTimeout(() => toast({title:'Voz Detectada', description:'Identificado: 50 unidades'}), 2000); nenhuma quantidade é alterada, nenhuma SpeechRecognition API é usada
  - grep -n 'SpeechRecognition\|recognit' no arquivo: nenhum resultado

### V4. Dashboard inicial: 'Eficiência Operacional 98.4%' fixa com tooltip dizendo ser calculada

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** fechado nesta PR: `IndexQuickStats` calcula `(triagens - divergencias) / triagens` das contagens reais da tela, mostra `---` quando nao ha triagem no dia e o tooltip passou a dizer de onde vem o numero.
- **Problema:** IndexQuickStats exibe literal 98.4% e o tooltip afirma 'Baseado no tempo médio de triagem e recebimento hoje'.
- **O que falta:**
  - Calcular eficiência a partir de tempos reais de triagem/recebimento do dia ou remover o card e o tooltip enganoso
- **Evidência no HEAD:**
  - src/features/dashboard/components/IndexQuickStats.tsx:82-84 'Eficiência Operacional' com literal 98.4%
  - src/features/dashboard/components/IndexQuickStats.tsx:98 tooltip 'Baseado no tempo médio de triagem e recebimento hoje.'
  - src/features/dashboard/pages/DashboardPage.tsx:17,163-168 IndexQuickStats renderizado na rota /

### V5. Formulário de triagem: volumes fabricados (quantidade padrão 100, 50 por caixa)

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Ao carregar a triagem, os volumes a conferir são inventados: quantidade = lotes.quantidade_inicial \|\| quantidade_total \|\| 100 e caixas de 50 unidades fixas ('Example: 50 items per box'). O operador confere volumes e qtdEsperada que não vêm do recebimento.
- **O que falta:**
  - Volumes e qtdEsperada devem vir do recebimento (qtd_volumes/volumes_recebidos) e não de divisão fixa por 50
  - Remover fallback 100 quando o lote não tem quantidade (mostrar estado de erro)
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:86-87 quantidadeTotal = lotes.quantidade_inicial \|\| quantidade_total \|\| 100
  - src/features/quality/pages/FormularioTriagem.tsx:98-105 'Deriva volumes... (50 itens por volume)', Math.ceil(qty / 50) e qtdEsperada 50 fixo ('Example: 50 items per box')
  - Existem colunas de volume no banco que não são lidas: supabase/migrations/20251220114459_create_recebimentos_table.sql:33 qtd_volumes; supabase/migrations/20251220114813_create_triagens_table.sql:37 total_volumes

### V6. Header (todas as telas): badge de sincronização simula sync a cada 30s

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** WMSStatusBadge liga isSyncing e atualiza lastSync a cada 30s sem sincronizar nada ('Simulate occasional sync animations for "excellence" feeling'); o texto 'Ativo: HH:MM' passa a mostrar horário de sync falso. O sync manual (invalidateQueries) é real.
- **O que falta:**
  - Remover o setInterval simulado e atualizar lastSync só no sync real ou em refetch real das queries
- **Evidência no HEAD:**
  - src/components/common/WMSStatusBadge.tsx:39-46 comentário 'Simulate occasional sync animations for "excellence" feeling' e setInterval 30000 que liga isSyncing e atualiza lastSync sem sincronizar
  - src/components/common/WMSStatusBadge.tsx:98 exibe 'Ativo: HH:MM' com o lastSync falso
  - src/components/common/WMSStatusBadge.tsx:22 sync manual real via queryClient.invalidateQueries()

### V7. Hub: lista de 7 unidades/CDs e sincronização global fictícias

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** projects é array fixo de 7 unidades (São Paulo, Curitiba, RJ, Pernambuco...) com status e 'lastSync' literais; loading é setTimeout de 1.2s; handleSync espera 2s e mostra 'Sincronização global concluída entre todos os 7 projetos!' sem chamar nada.
- **O que falta:**
  - Nenhuma chamada a edge/RPC/tabela; página inteira continua simulada
  - Busquei por commits que tocassem src/pages/Hub.tsx após 1412962: nenhum resultado relevante (arquivo idêntico ao achado original)
- **Evidência no HEAD:**
  - src/pages/Hub.tsx:24-29 — `loading` ainda é `setTimeout(1200)` fictício
  - src/pages/Hub.tsx:31-81 — `projects` ainda array fixo de 7 unidades (São Paulo, Curitiba, RJ, Pernambuco, Porto Alegre, Goiás, Belo Horizonte) com status/lastSync literais
  - src/pages/Hub.tsx:83-89 — `handleSync` ainda só `setTimeout(2000)` + toast 'Sincronização global concluída entre todos os 7 projetos!', sem chamar nada

### V8. Toast promete '+50 XP e Badge' mas trigger concede 15-30 XP

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Ao aprovar a triagem, a UI mostra '+50 XP e Badge de Acuracidade' fixo; o trigger concede 15 base + até 15 de bônus e não concede badge.
- **O que falta:**
  - Toast e card continuam anunciando +50 XP fixo e um Badge que nenhuma trigger concede
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:197 'Você ganhou +50 XP e Badge de Acuracidade!' continua hardcoded
  - src/features/quality/pages/FormularioTriagem.tsx:673 segunda ocorrência de '+50 XP' fixo na UI (card de recompensa)
  - supabase/migrations/20251220111527_981c4c2f-f461-411f-8dac-32098966b562.sql:9-30 v_xp_base 15 + até 15 de bônus continua sendo o valor real concedido, sem concessão de badge em nenhuma migration

### V9. Triagem: 'Guardiões da Acuracidade' com operadores e números fictícios

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Hall da fama 'Top 3 Operadores do Mês' é array literal com nomes inventados (Ana Silva 99.9% 1240 itens, Carlos Oliveira 99.5% 980, Juliana Mendes 99.2% 850). Mostrado como ranking real de pessoas.
- **O que falta:**
  - Ranking deve vir de dados reais (ex.: ranking de produtividade/eventos_triagem por operador) ou ser removido
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:493-496 título 'Guardiões da Acuracidade' / 'Top 3 Operadores do Mês'
  - src/features/quality/pages/TriagemPage.tsx:502-524 array literal Ana Silva 99.9% 1240, Carlos Oliveira 99.5% 980, Juliana Mendes 99.2% 850

### V10. Triagem: 'Recomendação Estratégica' com estatística inventada e botão inerte

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Texto fixo afirma 'Baseado no histórico dos últimos 7 dias, fornecedores Platinum apresentam conformidade de 99.2%... reduzir o Takt-Time médio em 15%'. Nenhum cálculo; botão 'Aplicar Otimização' sem onClick.
- **O que falta:**
  - Calcular conformidade real por classe de fornecedor a partir de eventos_triagem ou remover o card
  - Dar ação real ao botão 'Aplicar Otimização' ou removê-lo
- **Evidência no HEAD:**
  - src/components/charts/TriagemCharts.tsx:355-362 texto fixo 'Baseado no histórico dos últimos 7 dias... conformidade de 99.2%... reduzir o Takt-Time médio em 15%' sem cálculo
  - src/components/charts/TriagemCharts.tsx:365-367 <Button> 'Aplicar Otimização' sem onClick
  - src/features/quality/pages/TriagemPage.tsx:362 <TriagemCharts items={items} /> na rota /triagem (src/routes/wmsRoutes.tsx:10,62-66)

### V11. Triagem: KPI 'Score de Acuracidade 99.8%', 'Nível 14' e 'Lotes Platinum Ativo' fixos

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Cartões de KPI ao lado de valores reais (stats.emGravacao, stats.emManuseio) exibem literais: badge 'Nível 14', 'Score de Acuracidade' 99.8% com barra width 99.8%, e 'Lotes Platinum (30d): Ativo'.
- **O que falta:**
  - Score de acuracidade, nível e status Platinum precisam ser calculados (eventos_triagem.resultado) ou removidos
- **Evidência no HEAD:**
  - src/features/quality/pages/TriagemPage.tsx:391 badge literal 'Nível 14'
  - src/features/quality/pages/TriagemPage.tsx:396-400 'Score de Acuracidade' 99.8% e barra width '99.8%'
  - src/features/quality/pages/TriagemPage.tsx:425,448 cards vizinhos usam stats.emGravacao/stats.emManuseio reais

### V12. capacitor.config.ts aponta para o sandbox Lovable, com nome e appId de outro projeto

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** server.url carrega o preview lovableproject.com (hot reload), e o register-sw.ts proíbe service worker em *.lovableproject.com: no app nativo não há offline. appName é 'cart-bloom-connect' e o appId é genérico do Lovable. cleartext e allowMixedContent estão ligados.
- **O que falta:**
  - server.url continua o preview Lovable; appName/appId continuam de outro projeto; cleartext e allowMixedContent continuam ligados
- **Evidência no HEAD:**
  - capacitor.config.ts:4-10 appId 'app.lovable.d9a2e2d9b9d442789f8735b47b961e34', appName 'cart-bloom-connect', server.url 'https://...lovableproject.com?forceHideBadge=true', cleartext:true, android.allowMixedContent:true
  - src/lib/register-sw.ts:14-29 isForbiddenContext bloqueia registro de SW para hosts '*.lovableproject.com' (dentre outros) — app nativo apontando pra esse host continua sem SW/offline

### V13. danfe-generate não gera PDF e usa colunas inexistentes

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Comentário admite que só monta estrutura JSON ('em produção geraria PDF real'); file_name é apenas string. Lê emitter_ie, recipient_*, icms_base, carrier_name etc. e atualiza danfe_generated/danfe_file, nenhuma delas presente em nfe_documents.
- **O que falta:**
  - Geração de PDF real (nenhuma lib de PDF é usada)
  - Colunas/armazenamento do arquivo gerado
  - Chamador na UI (sem grep hit em src/)
- **Evidência no HEAD:**
  - supabase/functions/danfe-generate/index.ts:34 comentário '// Gerar estrutura DANFE (em produção geraria PDF real)' — ainda só monta JSON
  - supabase/functions/danfe-generate/index.ts:82-85 update({danfe_generated: true, danfe_file: fileName}) em nfe_documents
  - supabase/functions/danfe-generate/index.ts:43-77 lê emitter_ie, recipient_cnpj/name/address, icms_base/value, carrier_name, vehicle_plate, volumes, total_weight — nenhuma dessas colunas existe em nfe_documents (confirmado em types.ts e nas migrations que criam a tabela)

### V14. /perfil: Alterar senha, Desativar 2FA e Encerrar sessão sem ação; sessões e estatísticas fixas

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** activeSessions é um array fixo (MacBook/iPhone com IP mascarado). O badge de 2FA mostra 'Ativo' fixo. 'Alterar', 'Desativar', 'Encerrar' e 'Encerrar todas as outras sessões' não têm onClick. 'Triagens Hoje 12', 'Acuracidade 98.5%' e 'Tempo de Sessão 2h 45m' são literais.
- **O que falta:**
  - Sessões ativas continuam mockadas em vez de usar login_logs real (que já existe e é usado em /seguranca, ver idx 116)
  - Troca de senha, desativação de 2FA e encerramento de sessão continuam sem persistência
  - Estatísticas operacionais continuam hardcoded
- **Evidência no HEAD:**
  - src/pages/profile/ProfilePage.tsx:39-54 const activeSessions ainda é array fixo (MacBook Pro/iPhone 15 com IP mascarado)
  - src/pages/profile/ProfilePage.tsx:216-222 Button 'Alterar' (senha) ainda sem onClick
  - src/pages/profile/ProfilePage.tsx:234-239 Badge '2FA Ativo' ainda fixo (não lê MFA real)

### V15. /rastreabilidade: '12 Peças Retidas' fixo e 'Ver Itens Retidos' inerte

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O contador de peças retidas é o literal 12, e o botão não tem onClick.
- **O que falta:**
  - Contador de peças retidas continua hardcoded (12)
  - Botão 'Ver Itens Retidos' continua sem ação
- **Evidência no HEAD:**
  - src/pages/Rastreabilidade.tsx:182 <p ...>12</p> literal
  - src/pages/Rastreabilidade.tsx:192-198 <Button variant="outline" size="sm">Ver Itens Retidos</Button> sem onClick

### V16. DANFE não é gerado: danfe-generate devolve JSON e marca danfe_generated=true; nenhuma UI chama

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O comentário admite 'em produção geraria PDF real'. A função monta um objeto JSON, grava danfe_generated=true e um danfe_file que não existe. Não há botão de DANFE no src.
- **O que falta:**
  - Não gera PDF; grava uma flag falsa em colunas que não existem nas migrations
  - Sem botão nem chamador na UI
  - O fonte segue no repo apesar da remoção de produção, que não foi conferida
- **Evidência no HEAD:**
  - supabase/functions/danfe-generate/index.ts:34 - o comentário '(em produção geraria PDF real)' continua lá
  - supabase/functions/danfe-generate/index.ts:83-84 - update nfe_documents set danfe_generated=true e danfe_file=fileName
  - grep de 'danfe_generated\|danfe_file' em supabase/migrations e src/integrations/supabase/types.ts: zero, ou seja, as colunas não existem e o update tende a falhar

### V17. Dashboard (/): ações de atividade inertes, tendências e saúde do sistema fixas

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Em IndexAtividade, os botões ExternalLink e MoreVertical de cada atividade não têm onClick. As tendências dos KPIs (+12, +5, 0) são literais. SystemHealthMonitor varia a latência aleatoriamente e mostra 'Operacional', 'Integridade 100%' e 'Sync Ativo' fixos.
- **O que falta:**
  - Botões de ação de cada atividade (abrir/mais ações) continuam sem onClick, inertes
- **Evidência no HEAD:**
  - src/features/dashboard/components/IndexAtividade.tsx:158-173 — os botões ExternalLink e MoreVertical continuam sem onClick (igual ao achado original)
  - src/features/dashboard/components/IndexQuickStats.tsx:9-56 — o campo 'trend' foi removido da interface Stat e do array stats; não há mais +12/+5/0 literais (corrigido)
  - src/features/dashboard/components/IndexQuickStats.tsx:84 — ainda existe um literal fixo '98.4%' para 'Eficiência Operacional' (mock não coberto pelo achado original, mas também não é dado real)

### V18. Estoque: 'Alertas de Perda Logística' fixos marcados como CRÍTICOS

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** AlertaPerdaLogistica renderiza 2 alertas inventados (VOL-0942 'Volume não localizado', SKU-BRIND-01 'Divergência de inventário', atrasos 4h/2h) com badge pulsante '{n} CRÍTICOS'.
- **O que falta:**
  - Nenhuma fonte de dado real; badge '{alertas.length} CRÍTICOS' sempre mostra 2
- **Evidência no HEAD:**
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:8-25 — array `alertas` com 2 itens fixos (VOL-0942, SKU-BRIND-01), sem query/props
  - src/features/inventory/pages/EstoquePage.tsx:370 — `<AlertaPerdaLogistica />` sem props

### V19. Estoque: 'Zonas de Pressão (Calor)' com ocupação fixa por zona

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** MapaCalorOcupacao usa array fixo (ZONA A 92% crítico, B 45%, C 78%, D 30%) sem props nem consulta.
- **O que falta:**
  - Componente não recebe props nem consulta tabela; ocupação por zona continua inventada
- **Evidência no HEAD:**
  - src/features/inventory/components/MapaCalorOcupacao.tsx:6-12 — array `zonas` ainda fixo (ZONA A 92%, B 45%, C 78%, D 30%), sem props nem query
  - src/features/inventory/pages/EstoquePage.tsx:380 — `<MapaCalorOcupacao />` sem props

### V20. Formulário de triagem: histórico de defeitos mockado decide método de amostragem

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** mockHistoricoDefeitos (SKUs fictícios como MOCHILA-EXEC-PRETA, CANETA-METAL-PRATA com ocorrências e datas fixas de 2025) é usado como fonte de histórico: AmostragemAutomatica escolhe aql_reduzido/aql_rigoroso e dispara toast 'Fast-Track Platinum Ativado' com base nele; FormularioTriagem exibe DefeitoHistorico com esses dados quando o SKU coincide. Para qualquer SKU real, nada aparece (não há consulta ao banco).
- **O que falta:**
  - FormularioTriagem lê triagem.produto_sku (campo inexistente no schema); precisaria usar triagem.lotes?.produtos?.sku — enquanto isso, DefeitoHistorico nunca renderiza nessa tela
  - Em /triagem, AmostragemAutomatica não recebe sku (decisão de amostragem não usa histórico real) e usa tamanhoLote={100} fixo
  - Classificação de defeito é heurística por palavra-chave em observacoes, sem tabela estruturada de categorias de defeito
- **Evidência no HEAD:**
  - Mock removido: grep 'mockHistoricoDefeitos\|MOCHILA-EXEC' em src/ vazio; git log -S mockHistoricoDefeitos aponta 5ca4583 (#164)
  - src/features/quality/components/DefeitoHistorico.tsx:45-95 derivaHistoricoDefeitos agora deriva de triagens reais filtrando t.lotes?.produtos?.sku
  - src/features/quality/components/AmostragemAutomatica.tsx:50-80 decisão aql_reduzido/aql_rigoroso usa derivaHistoricoDefeitos(triagens, sku)

### V21. Hook useCarrierIntegration retorna tarifas mock e não é usado

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** useCarrierIntegration devolve mockRates fixos e track() retorna status fixo 'in_transit'; nenhum arquivo importa o hook. ShipmentTracker e useShippingLabel também não têm importadores.
- **O que falta:**
  - useShippingLabel.ts e ShipmentTracker.tsx continuam sem nenhum chamador (código morto não removido)
- **Evidência no HEAD:**
  - src/hooks/useCarrierIntegration.ts: arquivo não existe mais no HEAD (git log mostra remoção em beb469c, PR #235: 'apaga hooks simulados')
  - src/hooks/useShippingLabel.ts:1-27 gera HTML de etiqueta via window.open/print, sem chamador
  - src/components/wms/ShipmentTracker.tsx (103 linhas) componente completo de UI, sem chamador

### V22. Perfil: estatísticas operacionais e sessões ativas inventadas

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** 'Estatísticas Operacionais' mostra Triagens Hoje 12, Acuracidade Média 98.5%, Tempo de Sessão 2h 45m fixos. 'Sessões ativas' é array literal (MacBook Pro – Chrome, iPhone 15 – Safari, IPs mascarados) renderizado como sessões reais do usuário.
- **O que falta:**
  - Nenhuma consulta a `login_logs`/`user_devices` (que existem no schema, ver base_fatos_head.md rota /seguranca) para alimentar essas seções
- **Evidência no HEAD:**
  - src/pages/profile/ProfilePage.tsx:337 — 'Triagens Hoje' = `12` literal
  - src/pages/profile/ProfilePage.tsx:343 — 'Acuracidade Média' = `98.5%` literal
  - src/pages/profile/ProfilePage.tsx:349 — 'Tempo de Sessão' = `2h 45m` literal

### V23. Página /admin/integracoes é placeholder vazio

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** A rota /admin/integracoes renderiza apenas título e texto 'Conteúdo da página IntegrationsPage'. Não há UI para configurar credenciais de SAP/TOTVS/ML/Amazon/iFood/Rappi/Correios.
- **O que falta:**
  - Sem persistência real de credenciais (perdidas ao recarregar a página)
  - Botão só testa conexão pontual, sem fluxo de uso contínuo
- **Evidência no HEAD:**
  - src/pages/admin/IntegrationsPage.tsx:1-170 lista 6 integrações (SAP/TOTVS/Amazon/ML/iFood/Rappi), formulário de URL/credencial e botão 'Testar conexão' que chama supabase.functions.invoke(def.fn, {body}) de verdade — não é mais apenas '<h1>IntegrationsPage</h1>'
  - src/pages/admin/IntegrationsPage.tsx:95-134 estados loading (testing), erro (res.ok===false + mensagem) e vazio ('Não testado') implementados
  - src/routes/adminRoutes.tsx:11,135,140 rota /admin/integracoes ainda carrega este mesmo arquivo

### V24. Rastreabilidade: card 'Peças Retidas' com valor 12 hardcoded e 'Ver Itens Retidos' inerte

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** O número de peças retidas é literal e o botão de detalhe não tem onClick.
- **O que falta:**
  - Valor '12' ainda é literal no JSX, não vem de query/estado
  - Botão 'Ver Itens Retidos' sem onClick, sem navegação nem modal
- **Evidência no HEAD:**
  - src/pages/Rastreabilidade.tsx:182 <p className="text-2xl font-black ...">12</p>
  - src/pages/Rastreabilidade.tsx:192-198 <Button variant="outline" size="sm" className="...">Ver Itens Retidos</Button> — sem onClick

### V25. Rastreabilidade: timeline operacional, ocupação do setor e peças retidas fixas

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** 'Timeline Operacional: Ciclo de Personalização' usa etapas com horários fixos (Entrada 10:00, Triagem 11:30, Pallet 14:00, Gravação 'Agora'); 'Ocupação do Setor: Gravação 75%' e 'Setor de Conserto: 12 Peças Retidas' são literais. A página carrega movimentações reais (useMovimentacoes) mas não as usa nesses blocos.
- **O que falta:**
  - Timeline, ocupação do setor e peças retidas continuam sem ligação com `movimentacoes` reais
- **Evidência no HEAD:**
  - src/pages/Rastreabilidade.tsx:125-128 — etapas com horários fixos (Entrada 10:00, Triagem 11:30, Pallet 14:00, Gravação 'Agora')
  - src/pages/Rastreabilidade.tsx:162-164 — 'Ocupação do Setor: Gravação' com '75% Capacidade' literal
  - src/pages/Rastreabilidade.tsx:184 — 'Peças Retidas' continua fixo

### V26. Relatórios: aba Estoque com rupturas, vencimentos e giro fixos

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Cards 'Rupturas de Estoque' = 12, 'Lotes com vencimento em 30 dias' = 8 e 'Média de rotatividade mensal' = 4.2x são literais no JSX.
- **O que falta:**
  - Os três cards continuam sem query; apenas os números de linha mudaram (antes 465-490, agora 592-621) por crescimento do arquivo
- **Evidência no HEAD:**
  - src/pages/Relatorios.tsx:592-596 — 'Rupturas de Estoque' = `12` literal
  - src/pages/Relatorios.tsx:608-609 — 'Lotes com vencimento em 30 dias' = `8` literal
  - src/pages/Relatorios.tsx:620-621 — 'Média de rotatividade mensal' = `4.2x` literal

### V27. Romaneios: KPI 'Ocupação Frota 88%' e tendência '+12%' fixos; 'Entregues Hoje' é total histórico

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Card 'Em Trânsito' mostra trend '+12%' literal; 'Ocupação Frota' é '88%' literal; 'Entregues' tem sub 'Hoje' mas o valor soma entregas_realizadas de todos os romaneios carregados.
- **O que falta:**
  - trend +12% e Ocupação Frota 88% continuam hardcoded, sem fonte de dado
  - 'Entregues'/'Hoje' continua sendo total histórico, não filtrado por dia
- **Evidência no HEAD:**
  - src/pages/Romaneios.tsx:321 — `trend: "+12%"` literal no card 'Em Trânsito'
  - src/pages/Romaneios.tsx:332-333 — `label: "Ocupação Frota", value: "88%"` literal
  - src/pages/Romaneios.tsx:155-163 — `stats.entregas` soma `entregas_realizadas` de todos os romaneios carregados; renderizado com `sub: "Hoje"` em :329, sem filtro por data

### V28. Validação de item e posição na conferência é simulada (não compara código)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** handleScanItem/handleScanLocation apenas setam true e mostram toast 'Item Validado'/'Local Validado' sem ler nem comparar código; o bloqueio 'É necessário escanear o produto' é satisfeito sem scan real.
- **O que falta:**
  - handleScanItem continua sem leitura/comparação de código de produto
  - handleScanLocation ganhou efeito real no banco, mas segue sem validar contra um código escaneado pelo usuário
- **Evidência no HEAD:**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:131-134 handleScanItem = () => { setItemScanned(true); toast(...) } — continua sem ler/comparar código do produto
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:136-150 handleScanLocation agora faz uma query real (supabase.from('posicoes_estoque')...) e grava posicaoDestinoId usado depois no upsert de estoque_posicao (linhas 189-204), mas ainda não lê nem compara nenhum código escaneado pelo usuário — só pega a primeira posição livre
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:155-171 bloqueio 'Item não validado'/'Local não validado' continua satisfeito sem scan real

### V29. check-reorder continua com filtro quebrado e tabela legada, só ganhou a guarda de sessão

- **Origem:** código novo (após 20/11) · **Hoje (37217c6):** **PARCIAL**
- **Problema:** No commit 8874e2a (dentro do escopo), check-reorder só recebeu exigirSessao; a query em si não foi tocada e segue quebrada: .lte("stock_quantity", supabase.rpc("get_reorder_point")) passa o builder do rpc (não aguardado/resolvido) como valor de comparação — nunca retorna o esperado e cai sempre no catch de erro, que refaz o filtro em memória sobre a MESMA tabela errada. A tabela consultada é products (legada, citada em outros commits do mesmo PR como tendo só 21 linhas) e não produtos (20.814 li
- **O que falta:**
  - Trocar .from("products") por produtos e resolver get_reorder_point com await antes de comparar (ou mover o filtro para SQL/RPC), como já foi feito em reorder-check
- **Evidência no HEAD:**
  - supabase/functions/check-reorder/index.ts:17-20 (.from("products")...lte("stock_quantity", supabase.rpc("get_reorder_point")))
  - supabase/functions/check-reorder/index.ts:21-27 (fallback em memória sobre a mesma tabela products)
  - commit 8874e2a (git log) — único toque no arquivo dentro do escopo, adiciona apenas exigirSessao

### V30. generate-pdf-report devolve 'PDF' que é JSON em base64; generate-excel devolve TSV com MIME de Excel

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** generate-pdf-report faz btoa(JSON.stringify(...)) e devolve o resultado no campo pdf. generate-excel gera texto separado por tab com Content-Type application/vnd.ms-excel e nome .xlsx. generate-csv e generate-report também não têm chamador (duplicam o cliente).
- **O que falta:**
  - generate-pdf-report não gera PDF (JSON em base64)
  - generate-excel entrega TSV rotulado como .xlsx
  - Nenhuma das quatro tem chamador (o front exporta via jsPDF/ExcelJS)
- **Evidência no HEAD:**
  - supabase/functions/generate-pdf-report/index.ts:39 `btoa(JSON.stringify({ titulo, tipo, registros, dados }))` usado como PDF
  - supabase/functions/generate-excel/index.ts:14-17 monta TSV com \t e :21 Content-Type application/vnd.ms-excel, filename default export.xlsx
  - supabase/functions/generate-csv/index.ts:15-24 gera CSV real; supabase/functions/generate-report/index.ts:26,38 consulta eventos_triagem e posicoes_estoque de verdade

### V31. payment-create devolve PIX/boleto falsos e grava em payments inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** pix_key é string fixa concatenada com UUID (não é BR Code válido), QR via api.qrserver.com externo, e barcode de boleto é texto fixo '23793.38128 60000.000003 ...'. Tabela payments não existe.
- **O que falta:**
  - Tabela payments não existe (insert falha antes de gerar o PIX/boleto falso)
  - Sem Zod (GenericPayloadSchema importado, não usado)
  - Sem chamador em src
- **Evidência no HEAD:**
  - supabase/functions/payment-create/index.ts:64-65 pix_key = `00020126580014br.gov.bcb.pix0136${paymentId}` + qr via api.qrserver.com
  - supabase/functions/payment-create/index.ts:67 barcode = string fixa com paymentId
  - supabase/functions/payment-create/index.ts:39 .from('payments')
