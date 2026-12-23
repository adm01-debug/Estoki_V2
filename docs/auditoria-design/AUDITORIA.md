# AUDITORIA DE DESIGN — Estoki V2

Retrato do commit `1128b8a` (o mesmo que está em produção na Vercel). 98 telas, cada uma em 10 configurações (375, 1366 e 1920 px; conteúdo normal, extremo, vazio e com 1 item; tema claro e escuro): 980 capturas, das quais 977 válidas (3 falharam, ver seção 9), mais a leitura do código vivo (731 arquivos). Nada do sistema foi alterado.

**Como foi visto.** Não havia usuário de teste para entrar na produção, então as telas foram abertas em uma cópia local do mesmo commit, com dados fictícios e login de administrador. Três efeitos dessa montagem não contam como defeito: nome do armazém repetido no seletor do topo, gráficos fotografados no meio da animação e a fonte Inter instalada na máquina da auditoria (o usuário comum vê outra fonte, porque o sistema não a carrega).

---

## 1. Resumo para o dono

O sistema é bem montado por dentro: tem componentes prontos, tema claro e escuro, aviso de erro automático e nenhuma tela rola para o lado. O que incomoda é acabamento. Cada tela decidiu sozinha o tamanho do título, a cor do status e a altura da linha. No celular, que é onde o operador trabalha, botões importantes ficam cortados ou escondidos atrás da barra de navegação.

### Notas por dimensão

| Dimensão | Nota | O número que sustenta |
|---|---|---|
| Quebras de design | 5 | 53 de 98 telas passam limpas nas 3 larguras com conteúdo normal e extremo; em 375 px, 27 têm algo cortado, sobreposto ou fora da tela |
| Espaços vazios | 6 | em 1920 px, 31 telas têm mais de 150 px de área morta; sem dados, 43 em 1366 px |
| Tamanho e proporção | 4 | só 1 de 14 tabelas longas mostra 8 linhas em 1366 x 768; 43% dos títulos de card no tamanho certo |
| Texto e fonte | 5 | 19 tamanhos em uso; 18,6% dos textos abaixo de 12 px; a fonte declarada nunca é carregada |
| Cor e contraste | 5 | 809 cores soltas ao lado de 4.741 usos de token; 1.090 textos abaixo do contraste mínimo nas 98 telas |
| Espaço e forma | 6 | 94% dos espaçamentos na escala; 25 arredondamentos e 33 sombras diferentes |
| Componentes | 6 | 88% dos botões e 96% dos campos na altura certa; 31 desenhos diferentes para card de número |
| Estados e retorno | 6 | 74% das telas com dados têm carregando, erro e nova tentativa; 14 ações sem volta agem no primeiro clique |
| Navegação | 4 | 42 telas sem título visível; 58 de 82 itens de menu têm nome diferente no título, na trilha ou na aba do navegador |
| Acessibilidade | 5 | 39% dos campos sem rótulo visível; 23 botões só com ícone sem nome |
| Textos e formatos | 4 | 29% dos títulos no padrão de escrita; 75 números com ponto no lugar da vírgula; nenhuma máscara de CNPJ, CPF, CEP ou telefone |
| Movimento e ícones | 6 | 55% dos ícones ao lado de texto no tamanho certo; quem desliga animação no aparelho é respeitado |

**Média: 5,2.** Nenhuma dimensão exige refazer tela.

### Os 10 piores problemas

1. **Botão de confirmar escondido no celular.** Em Picking, Putaway, Armazenamento e Configurações, a barra com a ação final fica atrás da navegação de baixo (`src/components/layout/AppLayout.tsx:196`, `src/features/picking/pages/PickingPage.tsx:366`). No computador, começa por baixo do menu lateral.
2. **Botões principais que não aparecem em lugar nenhum.** "Novo Produto", "Nova Posição", "Nova Onda" e "Novo Registro" de trocas são descartados antes de chegar à tela (`src/components/layout/AppLayout.tsx:113`).
3. **Botão cortado na borda em 375 px.** Rejeitar uma movimentação, criar pedido, iniciar embalagem e confirmar conferência ficam em parte fora da tela; na conferência só sobra o ícone (`src/pages/AprovacaoMovimentacoes.tsx:182`, `src/pages/orders/OrdersPage.tsx:197`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:867`).
4. **Páginas com quilômetros de rolagem falsa.** Recebimento chega a 98 mil pixels de altura porque cada card reserva 5.000 px (`src/index.css:174`).
5. **Texto invisível no tema claro.** O e-mail e a senha digitados na recuperação de acesso saem na cor do fundo; o número de "Trocas" é branco no branco (`src/pages/auth/ForgotPassword.tsx:72`, `src/pages/auth/ResetPassword.tsx:76`, `src/pages/TrocasDevolucoes.tsx:210`).
6. **O trabalho começa fora da primeira tela.** Na Triagem, a lista de lotes só aparece depois de 2 telas no computador e 4 e meia no celular; em Estoque e Alertas o padrão se repete (`src/features/quality/pages/TriagemPage.tsx:838`).
7. **Falha disfarçada de zero.** Quando a busca falha, a tela inicial mostra 0 em tudo e o Putaway diz "nenhuma tarefa pendente" (`src/features/dashboard/pages/DashboardPage.tsx:41`, `src/pages/putaway/PutawayPage.tsx:262`).
8. **"Deu certo" antes de dar certo.** Putaway avisa sucesso sem esperar a resposta do servidor; Inventário espera, mas avisa sucesso ao finalizar o ciclo mesmo quando o servidor recusa (`src/pages/putaway/PutawayPage.tsx:63`, `src/pages/InventarioCicloDetalhe.tsx:152`).
9. **Texto miúdo.** 439 usos abaixo de 12 px, inclusive a quantidade e a data das tarefas de Putaway (10 px), lidas em pé no galpão (`src/pages/putaway/PutawayPage.tsx:229`, `src/pages/putaway/PutawayPage.tsx:232`).
10. **O mesmo status muda de cor conforme a tela.** Cerca de 25 tabelas de cor independentes; "recebido" chega a ter 7 cores (`src/lib/statusColors.ts:3` é a central, e quase ninguém usa).

### O que o usuário vai perceber depois

- No celular, o botão da tarefa sempre à vista, inteiro, no mesmo lugar.
- A lista de trabalho perto do topo e mais linhas por tela.
- Um título por tela, com o mesmo nome do menu.
- Letra legível: nada menor que 12 px, posição e quantidade em destaque.
- A mesma cor para o mesmo status em qualquer tela.
- O sistema avisa quando falhou, em vez de mostrar zero, e só diz "pronto" quando ficou pronto.
- Nenhum menu, fluxo ou botão muda de lugar. Não há o que reaprender.

O plano está em `PLANO-150.md` e o padrão decidido, em `PADRAO-ALVO.md`.

---

## 2. O que importa neste sistema (Fase 0)

Marcas: **VISTO** = conferido em captura; **CÓDIGO** = conferido na linha, NÃO VERIFICADO VISUALMENTE. Frequência de uso é inferida do código (menu, navegação do celular, atalhos), não de telemetria. Caminho sem pasta é o último arquivo citado ou o arquivo da própria tela.

### 1. Para que serve e quem usa

WMS (gestão de armazém) da operação de brindes, em pt-BR. Cadeia: recebimento (NF-e, conferência) -> triagem/qualidade (cronometrada, com foto) -> armazenagem -> separação por ondas -> expedição por romaneio -> trocas/devoluções em 5 etapas (`docs/agentes/regras-dominio.md`, seção "Fluxo macro").

| Perfil | O que faz | Rotas de trabalho que alcança | Regra |
| --- | --- | --- | --- |
| Operador (O) | tria, separa, armazena, lê código, expede | operacionais + comuns | `src/routes/wmsRoutes.tsx`, `src/routes/featureRoutes.tsx` |
| Supervisor (S) | recebe e confere, libera ondas, distribui tarefas, aprova, trata alerta e divergência | tudo do operador + gestão e análise | idem + `src/routes/analyticsRoutes.tsx` |
| Administrador (A) | tudo do supervisor + usuários, papéis, auditoria, integrações, saúde técnica | todas; 19 telas `/admin/*` são só dele | `src/routes/adminRoutes.tsx:33-252` |

Acesso à rota é inclusão exata (`canAccess`, `src/contexts/AuthContext.tsx:164-167`); sem papel, cai em `/unauthorized`.

**Números:** 102 rotas = 98 telas + 4 redirecionamentos. Das 98 telas, 90 são de trabalho e 8 são de vitrine ou aviso.

### 2. Tarefas frequentes por perfil

#### 2.1 Operador (7)

| # | Tarefa | Passo a passo (tela -> ação -> tela) | Evidência |
| --- | --- | --- | --- |
| O1 | Triar um lote | `/triagem` -> "Nova Triagem" -> diálogo escolhe lote e fila -> "Iniciar triagem" -> `/triagem/:id` -> 5 etapas com "Próxima Fase" -> concluir -> próximo da fila | `src/features/quality/pages/TriagemPage.tsx:441`, `:349`; `src/features/quality/components/IniciarTriagemDialog.tsx:91`, `:162`; `src/features/quality/pages/FormularioTriagem.tsx:490`, `:963`, `:975`, `:222` |
| O2 | Retomar triagem | `/triagem` -> buscar -> abrir linha -> `/triagem/:id` | `src/features/quality/pages/TriagemPage.tsx:838-845` |
| O3 | Separar (picking) | ação rápida "Picking" -> `/picking` -> "Iniciar" -> `/picking/:taskId` -> escanear -> quantidade -> "Confirmar Coleta" -> próximo item | `src/components/layout/sidebar/sidebarNavData.ts:122`; `src/features/picking/pages/PickingPage.tsx:557`, `:163`, `:288`, `:345`, `:400`, `:369` |
| O4 | Armazenar (putaway) | menu Movimentação -> `/putaway` -> "Iniciar" -> escanear destino -> quantidade -> finalizar | `src/pages/putaway/PutawayPage.tsx:253`, `:131`, `:153`, `:184` |
| O5 | Ler um código | `/scanner` -> câmera ou leitor USB -> "Ver Detalhes" -> tela do item | `src/pages/Scanner.tsx:180`, `:119`, `:351`, `:90` |
| O6 | Consultar estoque | `/estoque` -> buscar posição/SKU -> aba Mapa/Boxes/Lista -> detalhe da posição | `src/features/inventory/pages/EstoquePage.tsx:531`, `:594-613`, `:687` |
| O7 | Executar tarefa atribuída | `/tarefas` -> kanban ou lista -> iniciar -> concluir | `src/pages/GestaoTarefas.tsx:187`; `src/components/tarefas/TarefaCard.tsx:110`, `:115` |

Complementares: romaneios (`src/pages/Romaneios.tsx:405`, `:625`, `:633`) e setor de conserto (`src/pages/SetorConserto.tsx:279`).
O recebimento está no nav do operador, mas ele **só consulta**: `podeRegistrar` é admin/supervisor (`src/features/receiving/pages/RecebimentoPage.tsx:107`) e a conferência é rota fechada (`src/routes/wmsRoutes.tsx:111`, `:123`).

#### 2.2 Supervisor (8)

| # | Tarefa | Passo a passo | Evidência |
| --- | --- | --- | --- |
| S1 | Dar entrada em mercadoria | `/recebimento` -> "Importar NF-e" ou novo recebimento -> confirmar -> lista | `src/features/receiving/pages/RecebimentoPage.tsx:249-250`; `src/features/receiving/components/ImportarNFDialog.tsx:361`; `src/features/receiving/components/NovoRecebimentoDialog.tsx:173` |
| S2 | Conferir recebimento | `/recebimento` -> "Continuar" -> `/recebimento/conferencia/:id` -> 4 passos -> assinatura -> salvar | `src/features/receiving/pages/RecebimentoPage.tsx:557-569`; `src/features/receiving/pages/ConferenciaRecebimento.tsx:571`, `:713`, `:784`, `:860-883` |
| S3 | Liberar separação | `/pedidos` -> `/pedidos/:id` -> gerar lista de separação -> `/ondas` -> planejar -> "Iniciar" -> "Concluir" | `src/pages/orders/OrderDetailPage.tsx:173`; `src/pages/Ondas.tsx:465`, `:562`, `:581` |
| S4 | Distribuir tarefas | `/tarefas` -> "Distribuir" ou escolher operador no card -> confirmar | `src/pages/GestaoTarefas.tsx:159`, `:109`; `src/components/tarefas/DistribuirAutomaticoDialog.tsx:94` |
| S5 | Aprovar movimentação/ajuste | `/aprovacoes` -> ler pedido -> observação -> "Aprovar"/"Rejeitar"; ajustes em `/ajustes` | `src/pages/AprovacaoMovimentacoes.tsx:230`, `:239`; `src/pages/AjustesEstoque.tsx:477-497` |
| S6 | Tratar alerta/divergência | `/alertas` -> reconhecer/resolver; `/divergencias` -> aba Detalhes | `src/components/alertas/AlertasHistoricoTable.tsx:156`, `:163`; `src/pages/RelatorioDivergencias.tsx:115-117` |
| S7 | Inventário cíclico | `/inventario` -> novo ciclo -> iniciar -> `/inventario/:id` -> contar -> salvar -> finalizar | `src/features/inventory/pages/InventarioCiclico.tsx:124`, `:192-193`; `src/pages/InventarioCicloDetalhe.tsx:300`, `:371` |
| S8 | Lançar/consultar movimentação | `/inventory/movements` -> buscar ou nova movimentação -> detalhe | `src/pages/inventory/StockMovementsPage.tsx:158`, `:222`, `:426` |

Troca/devolução: `/trocas` -> card -> avançar etapa (`src/pages/TrocasDevolucoes.tsx:184`, `:312`; `src/components/trocas-page/DetalheRegistroDialog.tsx:299`).

#### 2.3 Administrador (6)

| # | Tarefa | Passo a passo | Evidência |
| --- | --- | --- | --- |
| A1 | Convidar e ajustar usuário | `/admin/usuarios` -> "Convidar" -> enviar; ou menu da linha -> cargo/status | `src/pages/admin/UsersPage.tsx:405`, `:606`, `:495`, `:512` |
| A2 | Ver o que cada papel pode | `/admin/roles` -> abrir categoria (tela só de leitura: nenhum Switch/gravação no arquivo) | `src/pages/admin/RolesPage.tsx:239-262` |
| A3 | Investigar ação | `/dashboard` -> "Ver Log Completo" -> `/admin/auditoria` -> buscar -> detalhe | `src/pages/Dashboard.tsx:209-219`; `src/pages/admin/AuditLogPage.tsx:185`, `:278` |
| A4 | Checar integração | `/admin/integracoes` -> preencher -> testar | `src/pages/admin/IntegrationsPage.tsx:198`, `:233` |
| A5 | Checar saúde e jobs | `/admin/saude-backend` -> atualizar; `/admin/automacoes` -> aprovar/dispensar reposição | `src/pages/admin/BackendHealthPage.tsx:190`; `src/pages/admin/AutomacoesPage.tsx:597-608` |
| A6 | Ajustar parâmetros | `/admin/configuracoes` -> aba -> salvar | `src/pages/admin/SettingsPage.tsx:172-184`, `:416` |

### 3. Informação procurada primeiro e ação principal

"Procurada primeiro" é inferência a partir da tarefa; a posição na tela é fato.

| Tela | Procurada primeiro | Onde está | Ação principal | Situação |
| --- | --- | --- | --- | --- |
| `/` | o que está pendente agora | 4 KPIs (`src/features/dashboard/pages/DashboardPage.tsx:86-123`) | abrir a fila | CÓDIGO |
| `/triagem` | qual lote triar (código, produto) | lista na linha 838, **depois** de gráficos (537), cards (556), HUD (570-657) e ranking (660-740) | Nova Triagem :441 | VISTO: em 375 a busca começa a ~3.660 px do topo (4,5 telas); em 1366, ~1.530 px (2 telas) |
| `/triagem/:id` | produto, lote, quantidade, tempo | cabeçalho `src/features/quality/pages/FormularioTriagem.tsx:634` | Próxima Fase :963 | CÓDIGO |
| `/recebimento` | lote/NF e status | lista na 392, depois dos gráficos (285) e filtros (290) | Importar NF-e / Continuar | VISTO: em 375 o 1º card fica a ~1.115 px (1,4 tela) |
| `/recebimento/conferencia/:id` | esperado x contado | formulário :784 | Salvar :872 | CÓDIGO |
| `/picking/:taskId` | posição, produto, quantidade | topo :261-278 | Confirmar Coleta :400 | VISTO: boa ordem, **botão coberto em 375** |
| `/putaway` | destino e quantidade | card :240 e execução :110 | Iniciar :253 / Finalizar :184 | lista VISTA; execução CÓDIGO |
| `/scanner` | o que é este código | resultado :351 | ler / Ver Detalhes | CÓDIGO |
| `/estoque` | onde está o SKU | busca na 531, depois de cards (510), alertas (514), gráficos (520) e mapa de calor (524) | buscar/abrir posição | VISTO: em 375 a busca fica a ~2.160 px (2,7 telas) |
| `/tarefas` | minha próxima tarefa e prioridade | card `src/components/tarefas/TarefaCard.tsx:46-63` | iniciar/concluir | CÓDIGO |
| `/ondas` | ondas pendentes e progresso | lista após cards e gráficos (`src/pages/Ondas.tsx:427`) | Iniciar :562 | CÓDIGO; todas as ações da linha têm o mesmo peso visual (`outline`) |
| `/pedidos/:id` | status, itens | cabeçalho :160-183 | gerar separação :173 | CÓDIGO |
| `/aprovacoes` | o que, quanto, quem pediu, por quê | card :182-206 mostra tipo, quantidade, data, motivo; **não mostra produto nem solicitante** | Aprovar :230 | CÓDIGO |
| `/alertas` | alerta crítico aberto | tabela :278, após cards e gráficos (242-250) | Reconhecer/Resolver | CÓDIGO |
| `/divergencias` | qual lote divergiu | 3ª aba, "Detalhes" :117 | abrir detalhe | CÓDIGO |
| `/inventario/:id` | produto e onde contar | :268-272 mostra produto e saldo do sistema; **não mostra a posição** | Salvar :300 | CÓDIGO |
| `/inventory/movements` | movimento por SKU/lote | busca :158 | Nova :222 | CÓDIGO |
| `/trocas` | pendentes e etapa | abas :225 | Novo registro :184 | CÓDIGO |
| `/admin/usuarios` | usuário, cargo, status | tabela :424 | Convidar :405 | CÓDIGO |
| `/admin/auditoria` | quem fez o quê | tabela :209 após 3 cards | detalhe :278 | CÓDIGO |

### 4. Onde é usado

| Contexto | Uso | Evidência | Limite observado |
| --- | --- | --- | --- |
| Celular/coletor no galpão | contínuo, operador | nav inferior por papel (`src/components/layout/sidebar/sidebarNavData.ts:99-108`), ação rápida (:119-124); câmera traseira (`src/components/scanner/BarcodeScanner.tsx:74`, `src/features/quality/components/FotosLoteObrigatorias.tsx:131`); detecção de toque (`src/components/layout/AppLayout.tsx:73`); vibração (`src/utils/haptics.ts:23`); voz (`src/features/picking/pages/PickingPage.tsx:109`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:471`); testes Pixel 5 e iPhone 12 (`playwright.config.ts:55`, `:59`) | leitor USB/teclado global (`useBarcodeScanner`) só é importado por `src/pages/Scanner.tsx:25`; nas outras telas o leitor depende do foco no campo |
| PWA | instalável | `vite.config.ts:131`; `public/manifest.json` (`standalone`); `src/components/pwa/InstallPrompt.tsx:20` | - |
| Sem rede | parcial | tela `/modo-offline`; fila em `src/lib/offlineQueue.ts` | no código do app só `src/services/movimentacaoService.ts:107` enfileira; triagem e coleta não importam a fila |
| App nativo | **não há app em uso comprovado** | `capacitor.config.ts` existe, mas não há pastas `android/` nem `ios/`, nem import de `@capacitor` em `src` | o config aponta para um domínio Lovable e nome "cart-bloom-connect": prova de conceito |
| Bancada de recebimento (notebook) | contínuo, supervisor | balança por porta serial (`src/hooks/useBalanca.ts:116`, usada em `src/features/receiving/pages/ConferenciaRecebimento.tsx:25`) | - |
| Notebook/desktop de escritório | contínuo, supervisor/admin | sidebar fixa em telas grandes, conteúdo até 1600 px (`src/components/layout/AppLayout.tsx:201`), tabelas, exportações | - |
| Monitor grande | eventual | `/monitor` "Monitor Live", `/dashboard-realtime`; tela cheia só em `/ocupacao` (`src/pages/OcupacaoVisual.tsx:105`) | `/monitor` não tem modo de parede: menu e cabeçalho visíveis, largura presa em 1280 px, números a 24 px |

**Prioridade de tela:** operador = 375 px primeiro; supervisor = 1366 primeiro, 375 depois; administrador = 1366; `/monitor` = 1920.

### 5. Referências de proporção (web)

**Hierarquia**

| Produto | Regra lida | Fonte |
|---|---|---|
| SAP | Compact mantém o **mesmo tamanho de fonte** do cozy; diminui só controle e espaço. Cozy é para toque, compact para mouse. Não misturar as duas na mesma hierarquia; condensed só dentro de compact e só em tabelas `sap.ui.table`. | [S3] |
| Oracle | Modo compacto existe para mostrar mais dados "above the fold" **sem reduzir fonte nem ícone**. A escala Small "não é amigável ao toque", só para desktop. | [O2] |
| Carbon | Tela de produto usa corpo de 14 px e títulos **fixos** (não fluidos), porque a densidade é maior. Cabeçalho de coluna 14 px semibold, linha 14 px regular, título da tabela 20 px. Linha de 64 px só quando há duas linhas de conteúdo; cabeçalho com a mesma altura das linhas. | [C1][C3][C7] |
| Polaris | "Software, not website": tamanho proporcional à função; não contradizer a importância da tarefa com o tamanho. Hierarquia por peso + tamanho + cor + posição. Tabela larga usa página full-width; tarefa única usa página estreita. | [P10][P11][P12] |
| Microsoft | Alvos tocados com frequência devem ser maiores que o mínimo; alvo de erro grave leva mais respiro e fica longe da borda. Semibold no lugar de bold para ênfase. | [M5][M2] |

Relação título de página ÷ corpo: SAP 24/14 = **1,71** (1,43 ao rolar); Polaris 20/13 = **1,54** *(calculado)*.

**Coletor e uso em pé**

| Produto | O que foi lido | Fonte |
|---|---|---|
| Dynamics 365 Warehouse Management (app) | Operador ajusta **escala de texto 50–250 %** e **escala de botão 50–200 %**, separadas. Posição do botão: 4 cantos, padrão inferior direito. Tema claro, escuro e alto contraste. Layout de telefone até SM; de tablet a partir de SMD. | [D1] |
| idem, página de acessibilidade | Informa texto 50–**400 %** (diverge de D1) e botão 50–200 %; diz que esses ajustes independem do sistema operacional. | [D2] |
| idem, plano 2023 onda 1 | Destacar mais campos-chave para levar o olho ao dado principal; foto do item como miniatura ampliável. | [D3] |
| Zebra (blog de desenvolvedores, 2015) | Alvo confiável: **6 mm parado, 8 mm em movimento**; centros separados por 8–10 mm; não passar de 15 mm em condição normal. | [Z1] |
| Google Android | 48×48 dp, separados por 8 dp; equivale a cerca de 9 mm. | [G1] |
| WCAG 2.2 | Nível AA: 24×24 px CSS, com exceção por espaçamento. Nível AAA: 44×44 px CSS. | [W1][W2] |

O app do Dynamics **não publica tamanho em px** de fonte, botão ou linha nas três páginas lidas; só percentuais.

**Este sistema frente às referências**

| Item | Aqui | Referência | Leitura |
|---|---|---|---|
| Corpo de tabela | `text-sm` = 14 px — `src/components/ui/table.tsx:8` | 13 a 16 px | sem achado |
| Cabeçalho de tabela | `h-12` = 48 px — `src/components/ui/table.tsx:64` | 48 (Carbon grande, SAP cozy) | faixa de toque |
| Linha de tabela | `p-4` = 52 px com uma linha de texto *(calculado: 16+20+16)* — `src/components/ui/table.tsx:78` | 32 a 48 px no desktop | **mais alta que todas as opções de uma linha lidas**; só perde para a de 64 px do Carbon, feita para duas linhas. Não há variante compacta em `src/components/ui/table.tsx` |
| Botão | 40 / 36 / 44 px — `src/components/ui/button.tsx:21-23` | 28 a 48 px | sem achado no desktop; o padrão de 40 fica abaixo de 44 (SAP cozy) e 48 dp (Android) no coletor |
| Campo | `h-10` = 40 px; 16 px no celular e 14 px de `md` para cima — `src/components/ui/input.tsx:11` | 32 a 44 px | sem achado; Polaris faz a mesma troca (16 → 13 px) [P7] |
| Texto abaixo de 12 px | 439 de 2357 usos de tamanho (18,6 %): 10 px=328, 9 px=54, 11 px=41, 8 px=9, 7 px=4, 6 px=3 (`inv_vivo.txt`; inclui prévia de etiqueta) | menor tamanho de uso geral: 12 px em SAP, Polaris, Carbon e Windows | **fora da referência** |
| Título de página | `text-3xl` = 30 px, `font-black` — `src/components/templates/BasePageTemplate.tsx:53` (10 arquivos importam) | 20 a 24 px | razão 30/14 = **2,14** contra 1,54–1,71 |
| Largura máxima | 1600 px — `src/components/layout/AppLayout.tsx:201` | Carbon 1584 px | sem achado para lista; formulário precisa de limite próprio (Oracle: coluna de até 448 px) |
| Escala de fonte pelo usuário | 16/18/20 px (100/112,5/125 %) — `src/index.css:652-660` | Dynamics 50–250 % | existe, mas os tamanhos em `px` fixo (`text-[10px]` etc.) **não acompanham**, por serem px e a escala agir em rem |

**Fontes consultadas**

| Ref. | Link |
|---|---|
| S1 | https://raw.githubusercontent.com/SAP/theming-base-content/master/content/Base/baseLib/sap_horizon/css_variables.css (linhas 578, 619-626, 748, 1286-1287) |
| S2 | https://raw.githubusercontent.com/SAP/openui5/master/src/sap.ui.table/src/sap/ui/table/utils/TableUtils.js (linhas 96-99, 118, 131-134) |
| S3 | https://ui5.github.io/docs/04_Essentials/content-densities-e54f729.html |
| P1 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-tokens/src/size.ts |
| P2 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-tokens/src/themes/base/text.ts |
| P3 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-tokens/src/themes/base/font.ts |
| P4 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/Page/components/Header/components/Title/Title.tsx (linha 41) |
| P5 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/IndexTable/IndexTable.module.css (linhas 1008-1016) |
| P6 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/AppProvider/global.css |
| P7 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/TextField/TextField.module.css |
| P8 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/Button/Button.module.css (linhas 227-237) |
| P9 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/postcss-mixins/page-layout.css |
| P10 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx |
| P11 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/design/layout/index.mdx |
| P12 | https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/design/typography/index.mdx |
| C1 | https://carbondesignsystem.com/elements/typography/type-sets/ |
| C2 | https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/type/src/scale.ts e https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/type/src/styles.ts |
| C3 | https://carbondesignsystem.com/components/data-table/style/ |
| C4 | https://raw.githubusercontent.com/carbon-design-system/carbon-website/main/src/pages/components/text-input/style.mdx |
| C5 | https://carbondesignsystem.com/components/button/style/ |
| C6 | https://raw.githubusercontent.com/carbon-design-system/carbon-website/main/src/pages/elements/2x-grid/overview.mdx |
| C7 | https://raw.githubusercontent.com/carbon-design-system/carbon-website/main/src/pages/components/data-table/usage.mdx |
| O1 | https://www.oracle.com/webfolder/technetwork/jet/jsdocs/CssVariablesOverview.html |
| O2 | https://docs.oracle.com/en/middleware/developer-tools/jet/19/reference-api/ScaleAndDensity.html |
| M1 | https://raw.githubusercontent.com/microsoft/fluentui/master/packages/tokens/src/global/fonts.ts |
| M2 | https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography |
| M3 | https://raw.githubusercontent.com/microsoft/fluentui/master/packages/react-components/react-table/library/src/components/TableCell/useTableCellStyles.styles.ts |
| M4 | https://raw.githubusercontent.com/microsoft/fluentui/master/packages/react-components/react-input/library/src/components/Input/useInputStyles.styles.ts |
| M5 | https://learn.microsoft.com/en-us/windows/apps/design/input/guidelines-for-targeting |
| D1 | https://learn.microsoft.com/en-us/dynamics365/supply-chain/warehousing/warehouse-app-user-settings-themes |
| D2 | https://learn.microsoft.com/en-us/dynamics365/supply-chain/warehousing/warehouse-app-accessibility |
| D3 | https://learn.microsoft.com/en-us/dynamics365/release-plan/2023wave1/finance-operations/dynamics365-supply-chain-management/improve-worker-efficiency-optimized-mobile-device-screen-layout |
| Z1 | https://developer.zebra.com/community/home/blog/2015/08/05/mobile-ui-mistakes-to-avoid-the-touch-target |
| G1 | https://support.google.com/accessibility/android/answer/7101858?hl=en |
| W1 | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html |
| W2 | https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html |

## 3. Inventário e linha de base

Contagens em código vivo (alcançável a partir de `src/main.tsx`). Há 391 arquivos mortos em `src/`, fora destas contas.

**Reconhecimento técnico.** React 18, Vite, Tailwind CSS v4 (tokens em `src/index.css`, sem arquivo de configuração), shadcn/ui sobre Radix em `src/components/ui`, ícones lucide-react (biblioteca única), gráficos recharts, avisos sonner, textos i18next. Fonte: `Inter` declarada em `src/index.css:89`, sem `@font-face` e sem arquivo: zero pesos carregados para seis pesos usados.

### 3.1 Linha de base: quanto já está no padrão

É o número que mede o progresso do plano.

| Dimensão | Dentro | Total | % |
|---|---|---|---|
| Telas limpas em 375, 1366 e 1920 px, conteúdo normal | 66 | 98 | 67% |
| Telas limpas nas 3 larguras, conteúdo normal e extremo | 53 | 98 | 54% |
| Telas sem rolagem horizontal | 98 | 98 | 100% |
| Telas sem área morta acima de 150 px em 1366 | 82 | 98 | 84% |
| Tabelas longas com 8 linhas visíveis em 1366 x 768 | 1 | 14 | 7% |
| Textos com 12 px ou mais | 1.918 | 2.357 | 81% |
| Tamanhos de texto em uso (alvo: 6) | 19 | — | — |
| Pesos dentro dos quatro (400, 500, 600, 700) | 1.140 | 1.348 | 85% |
| Telas de trabalho com título (h1) | 48 | 90 | 53% |
| Títulos de página entre 20 e 24 px | 30 | 48 | 63% |
| Títulos de card em 16 a 18 px | 108 | 254 | 43% |
| Números de destaque até 32 px | 219 | 220 | 99,5% |
| Cor por token semântico | 4.741 | 5.685 | 83% |
| Pares de texto e fundo com contraste suficiente (98 telas, claro, 1366) | 14.266 | 15.356 | 93% |
| Padding na escala | — | 1.778 | 90% |
| Margem na escala | — | 1.198 | 95% |
| Vão entre elementos na escala | — | 2.533 | 96% |
| Arredondamentos dentro dos quatro | 607 | 1.010 | 60% |
| Sombras dentro das três | 126 | 218 | 58% |
| Botões em 32, 36 ou 40 px | 547 | 622 | 88% |
| Campos em 32, 36 ou 40 px | 216 | 225 | 96% |
| Linhas com campo e botão na mesma altura | 85 | 96 | 89% |
| Ícone ao lado de texto entre 16 e 20 px | 293 | 531 | 55% |
| Telas com dados que têm carregando, erro e nova tentativa | 56 | 76 | 74% |
| Estados vazios com próximo passo | 8 | 26 | 31% |
| Campos com rótulo visível | 214 | 348 | 61% |
| Telas com abas que guardam a aba no endereço | 0 | 25 | 0% |
| Itens de menu com o mesmo nome em todos os lugares | 24 | 82 | 29% |
| Títulos em caixa de sentença | 138 | 478 | 29% |
| Botões em caixa de sentença | 125 | 254 | 49% |
| Textos que passam pelo arquivo de idiomas | 762 | 6.230 | 12% |
| Campos com máscara brasileira | 0 | — | 0% |

### 3.2 Valores distintos por dimensão

| Dimensão | Distintos | Usos | Distribuição |
|---|---|---|---|
| Tamanho de texto | 19 | 2.357 | 14 px 744 · 12 px 689 · 10 px 328 · 24 px 191 · 18 px 101 · 16 px 95 · 9 px 54 · 20 px 47 · 30 px 42 · 11 px 41 · 8 px 9 · 7 px 4 · 36 px 3 · 6 px 3 · 48 px 2 · outros 4 |
| Peso | 6 | 1.348 | 700 551 · 500 420 · 900 202 · 600 159 · 400 10 · 800 6 |
| Espaçamento de letra | 10 | 281 | widest 98 · tight 82 · wider 56 · tighter 29 |
| Caixa alta | — | 331 | rótulos, selos, botões e títulos |
| Números tabulares | — | 17 | deveriam estar em toda coluna numérica |
| Paleta crua | 232 | 809 | 102 arquivos e só 42 usos que preveem o tema escuro, na contagem ampla de 834 usos (inclui contorno e sombra) |
| Cor literal (hex, rgb, hsl) | 40 | 135 | gráficos, impressão e PDF |
| Padding | 83 | 1.778 | em card, 216 usos ficam nos 24 px do padrão e 146 trocam para 16 px |
| Margem | 51 | 1.198 | 198 usos são espaço duplicado em ícone de botão |
| Vão | 28 | 2.533 | 8, 12 e 16 px concentram 77% |
| Arredondamento | 25 | 1.010 | 12 px 273 · total 213 · 16 px 206 · 20 px 105 · `rounded` 68 · 10 px 66 · 32 px 25 |
| Sombra | 33 | 218 | xs 54 · lg 48 · md 24 · 2xl 17 · brilho 17 |
| Camada (z-index) | 12 | 70 | 50 24 · 10 22 · 40 6 |
| Duração de animação (CSS) | 6 | 74 | 300 ms 32 · 500 ms 18 · 200 ms 17 |
| Largura máxima | 35 | 143 | conteúdo limitado em 1600 px pelo layout |

### 3.3 Os maiores textos do sistema (46 textos chegam a 30 px)

Tela de trabalho pede no máximo 24 px, e 32 px só em número de destaque.

| # | 375 | 1366 | arquivo:linha | elemento | classes | origem | contexto |
|---|---|---|---|---|---|---|---|
| 1 | 48 | 48 | `src/components/security/SecurityOverview.tsx:194` | span | `text-5xl font-bold` | próprio | trabalho |
| 2 | 36 | 48 | `src/components/auth/BrandingContent.tsx:54` | h1 | `text-4xl leading-tight font-bold text-sidebar-foreground xl:text-5xl` | próprio | vitrine/acesso/erro |
| 3 | 36 | 36 | `src/pages/Unauthorized.tsx:24` | h1 | `text-4xl font-bold` | próprio | vitrine/acesso/erro |
| 4 | 36 | 36 | `src/pages/profile/ProfilePage.tsx:287` | AvatarFallback | `bg-white/20 text-4xl font-black text-white` | próprio | trabalho |
| 5 | 30 | 30 | `src/components/alertas/AlertasResumoCards.tsx:26` | p | `text-3xl font-bold text-red-500` | próprio | trabalho |
| 6 | 30 | 30 | `src/components/alertas/AlertasResumoCards.tsx:37` | p | `text-3xl font-bold text-amber-500` | próprio | trabalho |
| 7 | 30 | 30 | `src/components/alertas/AlertasResumoCards.tsx:48` | p | `text-3xl font-bold text-muted-foreground` | próprio | trabalho |
| 8 | 30 | 30 | `src/components/alertas/AlertasResumoCards.tsx:59` | p | `text-3xl font-bold text-green-500` | próprio | trabalho |
| 9 | 30 | 30 | `src/components/auth/BrandingContent.tsx:34` | h2 | `mb-1 text-3xl leading-none font-black tracking-tighter text-sidebar-foreground` | próprio | vitrine/acesso/erro |
| 10 | 30 | 30 | `src/components/dashboard/DashboardKPIs.tsx:100` | p | `mt-1 text-3xl leading-none font-black text-blue-700` | próprio | trabalho |
| 11 | 30 | 30 | `src/components/dashboard/DashboardKPIs.tsx:230` | p | `text-3xl font-black tracking-tight text-foreground` | próprio | trabalho |
| 12 | 30 | 30 | `src/components/fornecedores/DashboardFornecedores.tsx:94` | p | `text-3xl font-bold` | próprio | trabalho |
| 13 | 30 | 30 | `src/components/fornecedores/DashboardFornecedores.tsx:106` | p | `text-3xl font-bold` | próprio | trabalho |
| 14 | 30 | 30 | `src/components/fornecedores/DashboardFornecedores.tsx:121` | p | `text-3xl font-bold` | próprio | trabalho |
| 15 | 30 | 30 | `src/components/fornecedores/DashboardFornecedores.tsx:136` | p | `text-3xl font-bold text-destructive` | próprio | trabalho |
| 16 | 30 | 30 | `src/components/kpis/KPICardWithAlert.tsx:68` | p | `text-3xl font-bold` | próprio | trabalho |
| 17 | 30 | 30 | `src/components/templates/BasePageTemplate.tsx:53` | h1 | `gradient-text text-3xl font-black tracking-tight text-foreground` | próprio | trabalho |
| 18 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:224` | h1 | `flex items-center gap-2 text-3xl font-bold` | próprio | trabalho |
| 19 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:390` | p | `text-3xl font-bold text-success` | próprio | trabalho |
| 20 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:400` | p | `text-3xl font-bold text-destructive` | próprio | trabalho |
| 21 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:410` | p | `text-3xl font-bold` | próprio | trabalho |
| 22 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:426` | p | `text-3xl font-bold text-primary` | próprio | trabalho |
| 23 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:436` | p | `text-3xl font-bold` | próprio | trabalho |
| 24 | 30 | 30 | `src/features/analytics/pages/KPIsPage.tsx:444` | p | `text-3xl font-bold text-destructive` | próprio | trabalho |
| 25 | 30 | 30 | `src/features/dashboard/components/IndexKPIs.tsx:90` | p | `text-3xl font-black tracking-tight text-foreground` | próprio | trabalho |
| 26 | 30 | 30 | `src/features/inventory/components/inventory-page/InventoryStats.tsx:33` | p | `text-3xl font-black tracking-tight text-primary` | próprio | trabalho |
| 27 | 30 | 30 | `src/features/inventory/components/inventory-page/InventoryStats.tsx:56` | p | `text-3xl font-black tracking-tight text-foreground` | próprio | trabalho |
| 28 | 30 | 30 | `src/features/inventory/components/inventory-page/InventoryStats.tsx:94` | p | `text-3xl font-black tracking-tight text-destructive text-foreground` | próprio | trabalho |
| 29 | 30 | 30 | `src/features/quality/components/AmostragemSelecao.tsx:136` | span | `text-3xl font-bold text-primary` | próprio | trabalho |
| 30 | 30 | 30 | `src/features/quality/components/formulario/TriagemHeaderCard.tsx:96` | span | `font-mono text-3xl font-black tracking-tighter text-primary text-muted-foreground` | próprio | trabalho |
| 31 | 30 | 30 | `src/features/quality/pages/FormularioTriagem.tsx:1042` | h2 | `text-3xl font-bold text-primary` | próprio | trabalho |
| 32 | 30 | 30 | `src/pages/Auth.tsx:168` | h1 | `gradient-text text-3xl leading-none font-black tracking-tighter` | próprio | vitrine/acesso/erro |
| 33 | 30 | 30 | `src/pages/NotFound.tsx:44` | p | `text-3xl font-black tracking-tight` | próprio | vitrine/acesso/erro |
| 34 | 30 | 30 | `src/pages/Romaneios.tsx:378` | h1 | `flex items-center gap-3 text-3xl font-black tracking-tight` | próprio | trabalho |
| 35 | 30 | 30 | `src/pages/Seguranca.tsx:27` | h1 | `text-3xl font-bold text-foreground` | próprio | trabalho |
| 36 | 30 | 30 | `src/pages/admin/ApiPortalPage.tsx:91` | h1 | `flex items-center gap-2 text-3xl font-bold` | próprio | trabalho |
| 37 | 30 | 30 | `src/pages/admin/CircuitBreakersPage.tsx:51` | h1 | `flex items-center gap-2 text-3xl font-bold` | próprio | trabalho |
| 38 | 30 | 30 | `src/pages/admin/FeatureFlagsPage.tsx:148` | h1 | `flex items-center gap-2 text-3xl font-bold` | próprio | trabalho |
| 39 | 30 | 30 | `src/pages/admin/ObservabilidadePage.tsx:230` | h1 | `flex items-center gap-2 text-3xl font-bold` | próprio | trabalho |
| 40 | 30 | 30 | `src/pages/profile/ProfilePage.tsx:293` | h1 | `text-3xl font-black tracking-tight text-white` | próprio | trabalho |
| 41 | 24 | 30 | `src/features/dashboard/components/IndexHero.tsx:40` | h1 | `text-2xl font-extrabold tracking-tight text-foreground md:text-3xl` | próprio | trabalho |
| 42 | 24 | 30 | `src/pages/Auth.tsx:182` | h2 | `text-2xl font-bold text-sidebar-foreground xl:text-3xl` | próprio | vitrine/acesso/erro |
| 43 | 24 | 30 | `src/pages/auth/ForgotPassword.tsx:54` | h2 | `text-2xl font-bold text-sidebar-foreground xl:text-3xl` | próprio | vitrine/acesso/erro |
| 44 | 24 | 30 | `src/pages/auth/Login.tsx:114` | h2 | `text-2xl font-bold text-sidebar-foreground xl:text-3xl` | próprio | vitrine/acesso/erro |
| 45 | 24 | 30 | `src/pages/auth/ResetPassword.tsx:61` | h2 | `text-2xl font-bold text-sidebar-foreground xl:text-3xl` | próprio | vitrine/acesso/erro |
| 46 | 24 | 30 | `src/pages/auth/VerifyEmail.tsx:15` | h2 | `text-2xl font-bold text-sidebar-foreground xl:text-3xl` | próprio | vitrine/acesso/erro |

### 3.4 Contraste dos tokens

| texto ou elemento | fundo | mínimo | claro | razão claro | escuro | razão escuro |
|---|---|---|---|---|---|---|
| foreground | background | 4.5 | #131720 / #f6f7f9 | **16.73** aprovado | #f1f2f4 / #0a0c10 | **17.47** aprovado |
| foreground | card | 4.5 | #131720 / #ffffff | **17.93** aprovado | #f1f2f4 / #0f131a | **16.61** aprovado |
| card-foreground | card | 4.5 | #131720 / #ffffff | **17.93** aprovado | #f1f2f4 / #0f131a | **16.61** aprovado |
| popover-foreground | popover | 4.5 | #131720 / #ffffff | **17.93** aprovado | #f1f2f4 / #0f131a | **16.61** aprovado |
| muted-foreground | background | 4.5 | #656c7b / #f6f7f9 | **4.92** aprovado | #848b9a / #0a0c10 | **5.72** aprovado |
| muted-foreground | card | 4.5 | #656c7b / #ffffff | **5.27** aprovado | #848b9a / #0f131a | **5.44** aprovado |
| muted-foreground | muted | 4.5 | #656c7b / #f3f4f6 | **4.79** aprovado | #848b9a / #171c26 | **4.99** aprovado |
| muted-foreground | muted/50>card | 4.5 | #656c7b / #f9fafb | **5.04** aprovado | #848b9a / #131720 | **5.24** aprovado |
| muted-foreground | primary/5>card | 4.5 | #656c7b / #fbf6f3 | **4.91** aprovado | #848b9a / #1b1719 | **5.19** aprovado |
| muted-foreground | primary/10>card | 4.5 | #656c7b / #f7ede6 | **4.57** aprovado | #848b9a / #271c19 | **4.85** aprovado |
| muted-foreground | destructive/10>card | 4.5 | #656c7b / #fceaea | **4.54** aprovado | #848b9a / #24151b | **5.13** aprovado |
| muted-foreground | success/10>card | 4.5 | #656c7b / #e6f1ed | **4.56** aprovado | #848b9a / #0f2324 | **4.77** aprovado |
| muted-foreground | warning/10>card | 4.5 | #656c7b / #f5eee6 | **4.58** aprovado | #848b9a / #262118 | **4.68** aprovado |
| secondary-foreground | secondary | 4.5 | #333c4d / #f3f4f6 | **10.07** aprovado | #d5d7dd / #171c26 | **11.86** aprovado |
| primary-foreground | primary | 4.5 | #ffffff / #b34d09 | **5.27** aprovado | #0a0c10 / #f97015 | **6.86** aprovado |
| primary-foreground | primary/90>background | 4.5 | #ffffff / #ba5e21 | **4.46** reprovado | #0a0c10 / #e16615 | **5.70** aprovado |
| accent-foreground | accent | 4.5 | #ffffff / #b34d09 | **5.27** aprovado | #0a0c10 / #f97015 | **6.86** aprovado |
| primary | background | 4.5 | #b34d09 / #f6f7f9 | **4.92** aprovado | #f97015 / #0a0c10 | **6.86** aprovado |
| primary | card | 4.5 | #b34d09 / #ffffff | **5.27** aprovado | #f97015 / #0f131a | **6.52** aprovado |
| primary | muted | 4.5 | #b34d09 / #f3f4f6 | **4.79** aprovado | #f97015 / #171c26 | **5.98** aprovado |
| primary | primary/5>card | 4.5 | #b34d09 / #fbf6f3 | **4.92** aprovado | #f97015 / #1b1719 | **6.22** aprovado |
| primary | primary/10>card | 4.5 | #b34d09 / #f7ede6 | **4.57** aprovado | #f97015 / #271c19 | **5.81** aprovado |
| primary | primary/10>background | 4.5 | #b34d09 / #efe6e1 | **4.29** reprovado | #f97015 / #221610 | **6.18** aprovado |
| primary | primary/20>card | 4.5 | #b34d09 / #f0dbce | **3.95** reprovado | #f97015 / #3e2519 | **4.96** aprovado |
| success | card | 4.5 | #09714b / #ffffff | **6.04** aprovado | #10b77f / #0f131a | **7.18** aprovado |
| success | background | 4.5 | #09714b / #f6f7f9 | **5.64** aprovado | #10b77f / #0a0c10 | **7.55** aprovado |
| success | success/10>card | 4.5 | #09714b / #e6f1ed | **5.23** aprovado | #10b77f / #0f2324 | **6.30** aprovado |
| success | success/10>background | 4.5 | #09714b / #dee9e7 | **4.87** aprovado | #10b77f / #0a1d1b | **6.73** aprovado |
| success | success/20>card | 4.5 | #09714b / #cee3db | **4.50** reprovado | #10b77f / #0f342e | **5.22** aprovado |
| success-foreground | success | 4.5 | #ffffff / #09714b | **6.04** aprovado | #ffffff / #10b77f | **2.59** reprovado |
| warning | card | 4.5 | #9f5704 / #ffffff | **5.47** aprovado | #f59f0a / #0f131a | **8.73** aprovado |
| warning | background | 4.5 | #9f5704 / #f6f7f9 | **5.10** aprovado | #f59f0a / #0a0c10 | **9.18** aprovado |
| warning | warning/10>card | 4.5 | #9f5704 / #f5eee6 | **4.75** aprovado | #f59f0a / #262118 | **7.50** aprovado |
| warning | warning/10>background | 4.5 | #9f5704 / #ede7e0 | **4.46** reprovado | #f59f0a / #211a0f | **8.08** aprovado |
| warning | warning/20>card | 4.5 | #9f5704 / #ecddcd | **4.11** reprovado | #f59f0a / #3d2f16 | **6.09** aprovado |
| warning-foreground | warning | 4.5 | #ffffff / #9f5704 | **5.47** aprovado | #ffffff / #f59f0a | **2.13** reprovado |
| info | card | 4.5 | #3c83f6 / #ffffff | **3.64** reprovado | #3c83f6 / #0f131a | **5.11** aprovado |
| info | background | 4.5 | #3c83f6 / #f6f7f9 | **3.40** reprovado | #3c83f6 / #0a0c10 | **5.38** aprovado |
| info | info/10>card | 4.5 | #3c83f6 / #ecf3fe | **3.26** reprovado | #3c83f6 / #141e30 | **4.59** aprovado |
| info | info/10>background | 4.5 | #3c83f6 / #e3ebf9 | **3.04** reprovado | #3c83f6 / #0f1827 | **4.89** aprovado |
| info-foreground | info | 4.5 | #ffffff / #3c83f6 | **3.64** reprovado | #ffffff / #3c83f6 | **3.64** reprovado |
| destructive | card | 4.5 | #dc2828 / #ffffff | **4.80** aprovado | #dc2828 / #0f131a | **3.88** reprovado |
| destructive | background | 4.5 | #dc2828 / #f6f7f9 | **4.48** reprovado | #dc2828 / #0a0c10 | **4.08** reprovado |
| destructive | destructive/5>card | 4.5 | #dc2828 / #fdf4f4 | **4.44** reprovado | #dc2828 / #1a141a | **3.78** reprovado |
| destructive | destructive/10>card | 4.5 | #dc2828 / #fceaea | **4.13** reprovado | #dc2828 / #24151b | **3.65** reprovado |
| destructive | destructive/10>background | 4.5 | #dc2828 / #f3e2e4 | **3.84** reprovado | #dc2828 / #1f0f12 | **3.86** reprovado |
| destructive | destructive/20>card | 4.5 | #dc2828 / #f8d4d4 | **3.51** reprovado | #dc2828 / #38171c | **3.35** reprovado |
| destructive-foreground | destructive | 4.5 | #ffffff / #dc2828 | **4.80** aprovado | #ffffff / #dc2828 | **4.80** aprovado |
| primary-bright | sidebar-background | 4.5 | #f97015 / #0d1016 | **6.67** aprovado | #f97015 / #07090d | **6.98** aprovado |
| primary-bright | card | 4.5 | #f97015 / #ffffff | **2.85** reprovado | #f97015 / #0f131a | **6.52** aprovado |
| primary-bright | background | 4.5 | #f97015 / #f6f7f9 | **2.66** reprovado | #f97015 / #0a0c10 | **6.86** aprovado |
| sidebar-foreground | sidebar-background | 4.5 | #d5d7dd / #0d1016 | **13.23** aprovado | #d5d7dd / #07090d | **13.85** aprovado |
| sidebar-foreground | sidebar-accent | 4.5 | #d5d7dd / #171c26 | **11.86** aprovado | #d5d7dd / #131720 | **12.46** aprovado |
| sidebar-foreground/80 | sidebar-background | 4.5 | #adb0b5 / #0d1016 | **8.75** aprovado | #acaeb3 / #07090d | **8.98** aprovado |
| sidebar-foreground/70 | sidebar-background | 4.5 | #999ca1 / #0d1016 | **6.91** aprovado | #979a9e / #07090d | **7.05** aprovado |
| sidebar-foreground/60 | sidebar-background | 4.5 | #85888d / #0d1016 | **5.35** aprovado | #83858a / #07090d | **5.40** aprovado |
| sidebar-foreground/50 | sidebar-background | 4.5 | #717479 / #0d1016 | **4.06** reprovado | #6e7075 / #07090d | **4.02** reprovado |
| sidebar-foreground/40 | sidebar-background | 4.5 | #5d6066 / #0d1016 | **3.02** reprovado | #595c60 / #07090d | **2.96** reprovado |
| sidebar-foreground/30 | sidebar-background | 4.5 | #494c52 / #0d1016 | **2.21** reprovado | #45474b / #07090d | **2.14** reprovado |
| primary | sidebar-background | 4.5 | #b34d09 / #0d1016 | **3.61** reprovado | #f97015 / #07090d | **6.98** aprovado |
| primary | primary/10>sidebar-background | 4.5 | #b34d09 / #1e1615 | **3.37** reprovado | #f97015 / #1f130e | **6.35** aprovado |
| white | primary | 4.5 | #ffffff / #b34d09 | **5.27** aprovado | #ffffff / #f97015 | **2.85** reprovado |
| white | success | 4.5 | #ffffff / #09714b | **6.04** aprovado | #ffffff / #10b77f | **2.59** reprovado |
| white | warning | 4.5 | #ffffff / #9f5704 | **5.47** aprovado | #ffffff / #f59f0a | **2.13** reprovado |
| white | destructive | 4.5 | #ffffff / #dc2828 | **4.80** aprovado | #ffffff / #dc2828 | **4.80** aprovado |
| border | background | 3 | #e5e7eb / #f6f7f9 | **1.16** reprovado | #1d212b / #0a0c10 | **1.22** reprovado |
| border | card | 3 | #e5e7eb / #ffffff | **1.24** reprovado | #1d212b / #0f131a | **1.16** reprovado |
| input | background | 3 | #e5e7eb / #f6f7f9 | **1.16** reprovado | #1d212b / #0a0c10 | **1.22** reprovado |
| input | card | 3 | #e5e7eb / #ffffff | **1.24** reprovado | #1d212b / #0f131a | **1.16** reprovado |
| border/50 | card | 3 | #f2f3f5 / #ffffff | **1.11** reprovado | #161a22 / #0f131a | **1.07** reprovado |
| border/40 | card | 3 | #f5f5f7 / #ffffff | **1.09** reprovado | #151920 / #0f131a | **1.06** reprovado |
| sidebar-border | sidebar-background | 3 | #1d212b / #0d1016 | **1.18** reprovado | #14181f / #07090d | **1.12** reprovado |
| ring | background | 3 | #f97015 / #f6f7f9 | **2.66** reprovado | #f97015 / #0a0c10 | **6.86** aprovado |
| ring | card | 3 | #f97015 / #ffffff | **2.85** reprovado | #f97015 / #0f131a | **6.52** aprovado |
| primary | background | 3 | #b34d09 / #f6f7f9 | **4.92** aprovado | #f97015 / #0a0c10 | **6.86** aprovado |
| muted | card | 3 | #f3f4f6 / #ffffff | **1.10** reprovado | #171c26 / #0f131a | **1.09** reprovado |
| card | background | 3 | #ffffff / #f6f7f9 | **1.07** reprovado | #0f131a / #0a0c10 | **1.05** reprovado |

Leitura: `border` como divisória decorativa não é exigida pela WCAG; `input` é (contorno que identifica o campo). `white` sobre `primary` no escuro só aparece onde o código força `text-white`.

Foco: a regra global `:focus-visible` (src/index.css:636-640) fica fora de `@layer`, então vence os utilitários, e usa contorno `--primary`: 4,92 no claro, 6,86 no escuro. **Sem achado** para foco por teclado. O `--ring` reprovado no claro só aparece em `focus:ring-ring` (ex.: src/components/ui/badge.tsx:7).

### 3.5 Componentes: quantas versões existem

| família | implementações vivas | predomina (candidata a canônica) | a unificar |
|---|---|---|---|
| Botão | `ui/button` (622 usos, 225 importadores) + 37 `<button>` crus + 9 `motion.button` | `ui/button` | raio interno 16 vs 10px; 10+ alturas efetivas; espaço ícone/texto 8 vs 16px |
| Input | `ui/input` (225 usos, 99 importadores) + 8 `<input>` crus | `ui/input` | raio 10px ao lado de botão de 16px |
| Busca | nenhum componente em uso; 36 montagens à mão | `Input` h-10 + `pl-9` + lupa centralizada | 3 alturas, 3 recuos, 3 posições de ícone |
| Select | `ui/select` (95 gatilhos) + 7 `<select>` nativos | `ui/select` | 5 arquivos |
| Modal | `ui/dialog` (69 usos) + 7 overlays à mão | `ui/dialog` | 15 larguras declaradas, 5 fundos de overlay |
| Confirmação | `ConfirmDialog` (9), `ConfirmationDialog` (2), `AlertDialog` à mão (14) | nenhuma por contagem de componente; `ui/confirm-dialog` é o compartilhado mais usado | ação destrutiva sai na cor primária em 12 dos 14 |
| Tabela | `ui/table` (37 usos, 32 importadores) + 8 `<table>` cruas | `ui/table` | 7 fora a de impressão |
| Card | `ui/card` (503 usos, 207 importadores) + 185 blocos `div` com cara de card | `ui/card` | título e respiro sobrescritos na maioria |
| KPI | `ui/stat-card` (15 usos) + 5 componentes paralelos + grupos avulsos; 175 blocos | `text-2xl font-bold`, `p-4`, `rounded-2xl` (73 blocos, 42%) | 31 assinaturas visuais |
| Badge de status | `ui/badge` + cerca de 25 mapas locais de status | `ui/badge` sem variante de status | mesmo status com cor diferente conforme a tela |
| Estado vazio | 3 componentes + dezenas de textos soltos | `common/AsyncStates` EmptyState (20 usos, 15 arquivos) | 2 homônimos |
| Erro | `common/AsyncStates` ErrorState (57 usos, 53 arquivos) | o próprio | sem achado de duplicata viva |
| Skeleton | `ui/skeleton` (113) + SkeletonPulse (70) + 3 DashboardSkeleton | `ui/skeleton` | ver 2.12 |
| Carregando | PageLoader (6) + 41 spinners de bloco à mão em 39 arquivos | o spinner à mão `Loader2 h-8` | ver 2.12 |
| Header de página | `BasePageTemplate` (12), `PageHeader` (3), cerca de 37 h1 à mão | `text-2xl font-bold` (visual do `PageHeader`) | 3xl black em gradiente no template |
| Breadcrumb | 1 componente, montado 2x em 8 telas | `AppLayout` | duplicação visível |
| Voltar | `BackButton` (6 usos) + 10 à mão | `BackButton` | até 3 botões voltar na mesma tela |
| Paginação | nenhum componente; 6 montagens à mão | `Button outline sm` com "Anterior"/"Próxima" (5 de 6) | posição e contador variam |
| Stepper | `PersistentStepper` (2 usos), `WorkflowProgress` (1) | `PersistentStepper` | baixo impacto |

### 3.6 Estados por componente

| Componente | hover | focus-visible | active | disabled | loading | erro | Evidência |
|---|---|---|---|---|---|---|---|
| Button | sim | sim | sim | sim | sim (sem aria-busy) | n/a | components/ui/button.tsx:9,13-18,37-38,66-70 |
| Input | **falta** | sim | n/a | sim | n/a | **falta** | components/ui/input.tsx:11 |
| Textarea | **falta** | sim | n/a | sim | n/a | **falta** | components/ui/textarea.tsx:12 |
| SelectTrigger | **falta** | usa `focus:` (anel também no clique) | **falta** | sim | **falta** | **falta** | components/ui/select.tsx:20 |
| Checkbox | **falta** | sim | **falta** | sim | n/a | **falta** | components/ui/checkbox.tsx:14 |
| Radio | **falta** | sim | **falta** | sim | n/a | **falta** | components/ui/radio-group.tsx:23 |
| Switch | **falta** | sim | **falta** | sim | **falta** | n/a | components/ui/switch.tsx:12 |
| TabsTrigger | **falta** | sim | **falta** (só "selecionada") | sim | n/a | n/a | components/ui/tabs.tsx:30 |
| Itens de menu / Select / Command | sim (Radix aplica `focus:`/`data-selected`) | sim | n/a | sim | n/a | n/a | dropdown-menu.tsx:82,98,121; select.tsx:112; command.tsx:115 |
| TableRow | em **toda** linha, clicável ou não | n/a | **falta** | n/a | n/a | n/a | components/ui/table.tsx:47 |
| Card | em **todo** card, clicável ou não (borda + sombra) | **falta** nos clicáveis | **falta** | n/a | n/a | n/a | components/ui/card.tsx:10 |
| Badge | em todas as variantes menos outline, mesmo sem clique | n/a (div) | n/a | n/a | n/a | n/a | components/ui/badge.tsx:7,11-15 |
| Chips de filtro (Recebimento) | sim | sim | **falta** | n/a | n/a | n/a | features/receiving/pages/RecebimentoPage.tsx:89-90,295-376 |
| KPI clicável (início) | só movimento | **falta** (não recebe foco) | **falta** | n/a | sim | **falta** | features/dashboard/components/IndexKPIs.tsx:63-70 |
| StatCard | n/a | n/a | n/a | n/a | sim | **falta** | components/ui/stat-card.tsx:5-24 |

Atenuante: há um `:focus-visible` global (index.css:636-645), portanto `<button>` nativo tem foco visível mesmo sem classe própria.

Consequências medidas:
- Card e TableRow reagem ao mouse sem serem clicáveis: pista falsa. Os clicáveis de verdade ficam iguais aos demais.
- Nenhum campo base tem aparência de erro; cada tela aplica `border-destructive` à mão. `aria-invalid` aparece só em 5 pontos: ui/form.tsx:110, components/tarefas/DistribuirAutomaticoDialog.tsx:80, ParametrosSegurancaForm.tsx:48 e :63, pages/admin/acessoIp/IpNovoForm.tsx:40.
- Botões nativos sem hover: features/quality/components/VolumeContagem.tsx:199 e o "limpar busca" de pages/Lotes.tsx:335, Ondas.tsx:441, Posicoes.tsx:382, Produtos.tsx:283.

### 3.7 Acessibilidade: achados por gravidade

| # | Grav. | Achado | Evidência | Correção |
|---|---|---|---|---|
| 1 | Crítica | **Ações de topo de 4 telas não aparecem em lugar nenhum.** O `AppLayout` aninhado devolve só os filhos e descarta `rightAction`. Medido: 0 botões "Novo Produto"/"Exportar" em /produtos, "Nova Posição"/"Exportar" em /posicoes, "Nova Onda"/"Exportar" em /ondas, "Novo Registro" em /trocas | descarte em `src/components/layout/AppLayout.tsx:113`; ações em `src/pages/Produtos.tsx:237`, `src/pages/Posicoes.tsx:226`, `src/pages/Ondas.tsx:329`, `src/pages/TrocasDevolucoes.tsx:178` | publicar `rightAction` no contexto, como já é feito com `title`, ou mover para o cabeçalho da página |
| 2 | Alta | **Trilha duplicada e 3 botões Voltar em 8 telas** (4 Voltar no celular) | ver seção 2 | remover a trilha do `BasePageTemplate` |
| 3 | Alta | **Menu recolhido sem nome: 86 de 87 controles visíveis** não têm texto nem `aria-label` (medido) | `src/components/layout/sidebar/SidebarNavButton.tsx:115`; o tooltip só descreve, não nomeia | `aria-label={item.label}` |
| 4 | Alta | **Cartões que abrem o registro só com mouse** (20 de 20 em /produtos e 8 de 8 em /trocas sem nenhum elemento focável, medido) | seção 4 | botão ou link real no título |
| 5 | Alta | **Voltar da triagem não sai da tela no 1º clique.** O botão "Continuar/Detalhes" fica dentro de cartão clicável e não chama `stopPropagation`: navega 2 vezes (histórico idx 0 -> 2). Medido com o Voltar do navegador e com o do header | `src/features/quality/components/triagem-page/TriagemListItem.tsx:41` e `src/features/quality/components/triagem-page/TriagemListItem.tsx:161` | `e.stopPropagation()` no botão |
| 6 | Alta | **Rolagem não volta à posição** em /clientes e /recebimento (medido; /triagem não pôde ser isolada por causa do achado 5). Em /clientes foi gravado `0` com a lista rolada: a gravação ocorre depois que o conteúdo já saiu (altura do documento 768 = altura da janela) | `src/hooks/useScrollRestoration.ts:67` grava na limpeza do efeito; `src/hooks/useScrollRestoration.ts:75` restaura uma vez, sem esperar os dados | gravar durante a rolagem; restaurar quando houver altura |
| 7 | Alta | **Modal de posição feito à mão**: sem `role="dialog"`; Esc não fecha; o foco fica fora e o Tab percorre a página atrás (medido em /posicoes) | `src/features/inventory/components/PosicaoDetalhesDialog.tsx:42`; usado em `src/features/inventory/pages/EstoquePage.tsx:687` e `src/pages/Posicoes.tsx:537` | trocar por `Dialog` do shadcn |
| 8 | Alta | **23 botões só com ícone sem nenhum nome** | seção 3 | `aria-label` |
| 9 | Alta | **Seleção em lote impossível por teclado**: checkbox sem rótulo cuja ação está na `div` em volta | `src/pages/Posicoes.tsx:446` e `src/pages/Posicoes.tsx:453`; `src/features/inventory/pages/InventarioCiclico.tsx:172` e `src/features/inventory/pages/InventarioCiclico.tsx:182`; `src/features/quality/components/triagem-page/TriagemListItem.tsx:48` | `Checkbox` com `aria-label` e `onCheckedChange` |
| 10 | Média | **Item ativo fora da área visível do menu** ao abrir a tela direto ou recarregar (medido: /produtos, item em y=772 numa janela de 768; /picking y=1002) | `src/components/organisms/layout/Sidebar.tsx:80`: rola só ao mudar `pathname`; hipótese: roda antes de o grupo expandir | rolar após o grupo abrir |
| 11 | Média | **Nenhum item ativo nas rotas de detalhe** (medido em 8 rotas `:id`): comparação exata de caminho | `src/components/layout/sidebar/SidebarNavButton.tsx:121` recebe `isActive` por igualdade; o grupo já usa `startsWith` em `src/components/layout/sidebar/SidebarAccordionGroup.tsx:52` | mesma regra de prefixo, escolhendo o mais longo |
| 12 | Média | **43 telas internas sem h1 no conteúdo**; "PROMO" do menu é h1 em todas no desktop | `src/components/layout/sidebar/SidebarHeader.tsx:46`; `title` do `AppLayout` aninhado não vira título na tela | cabeçalho de página único com h1; "PROMO" vira `<p>` |
| 13 | Média | **Nenhuma das 25 telas com abas guarda a aba na URL** (medido clicando) | seção 6 | `useSearchParams` |
| 14 | Média | **Busca perdida ao voltar do detalhe** (medido em /clientes e /armazens) | `src/pages/customers/CustomersPage.tsx:69`, `src/pages/warehouses/WarehousesPage.tsx:101` | busca na URL |
| 15 | Média | **Dois formatos de título de aba, e a mesma tela muda conforme o caminho**: /trocas e /hub abrem direto como "· ESTOKI" e, em navegação interna (simulada por histórico), ficam "\| ESTOKI WMS" | `src/components/layout/AppLayout.tsx:100` concorre com `src/components/common/SEO.tsx` | uma fonte só |
| 16 | Média | **`id="main-nav"` duplicado** em 91 telas; no celular o atalho "Pular para navegação" não move o foco (medido) | `src/components/organisms/layout/Sidebar.tsx:97` e `src/components/organisms/layout/MobileNavigation.tsx:126` | id próprio por menu |
| 17 | Média | **Parada de Tab extra e sem nome em cada Voltar**: a `motion.div` que envolve o botão recebe `tabindex="0"` (medido) | `src/components/molecules/navigation/BackButton.tsx:69` | tirar a `motion.div` do `TooltipTrigger` |
| 18 | Média | **Header espremido a 1366**: "Rotas recentes" com 18x40 px e idioma com 17x36 px em 90 telas | `src/components/common/RecentRoutes.tsx`, `src/components/common/LanguageSwitcher.tsx:20` | `shrink-0` |
| 19 | Baixa | Clicar em "Administração" na trilha leva a Usuários; "conferencia" leva a rota que não existe | `src/routes/adminRoutes.tsx:32`; só há `:id` em `src/routes/wmsRoutes.tsx:124` | crumb sem link |
| 20 | Baixa | Vibração dupla no Voltar do celular (código): chama `haptics.back()` e depois `onBack`, que já vibra | `src/components/organisms/layout/MobileNavigation.tsx:152`; ver comentário em `src/hooks/useAppLayoutState.ts:36` | remover a 1ª chamada |

## 4. Espaços vazios e quebras, por tela e largura

Medido no navegador, elemento por elemento. "Fora da tela" = passa da borda e não dá para alcançar rolando (o layout corta o excesso). "Vazando" = sai do próprio quadro. "Cortado" = texto cortado sem dica. "Fileira desigual" = cards vizinhos com alturas diferentes. "Área morta" = altura sem nada abaixo do conteúdo. "Preenchimento" = parte da área útil da primeira tela ocupada por conteúdo; abaixo de 30% pede atenção. As telas de Integrações e de Gamificação abriram em estado de erro com dados normais, por efeito dos dados fictícios; a medida delas é a da tela de erro.

**Leitura rápida**

- Telas com alguma quebra medida, conteúdo normal: 27 em 375 px, 14 em 1366 px, 11 em 1920 px.
- 44 telas ocupam menos de 30% da primeira tela em 1920 px.
- 13 telas mostram mais de um botão primário ao mesmo tempo em 1366 px.
- Rolagem horizontal: zero nas 977 capturas válidas.

| Rota | 375 normal | 375 extremo | 1366 normal | 1366 extremo | 1920 normal | 1920 extremo | Área morta abaixo (1366 / 1920 / vazia em 1366) | Preenchimento 1366 / 1920 | 1º dado útil em 1366, linhas visíveis |
|---|---|---|---|---|---|---|---|---|---|
| `/` | 2 fora da tela, 5 cortados | ok | 1 fora da tela, 1 cortado | 1 fora da tela, 5 cortados | ok | ok | 0 / 0 / 0 px | 40% / 29% | — |
| `/2fa` | 1 fora da tela | 1 fora da tela | 1 fora da tela | 1 fora da tela | 1 fora da tela | 1 fora da tela | 57 / 64 / 57 px | 52% / 27% | — |
| `/admin/acesso-ip` | ok | ok | ok | ok | ok | ok | 0 / 0 / 96 px | 67% / 71% | y=479, 3 de 24 |
| `/admin/api` | ok | ok | ok | ok | ok | ok | 290 / 658 / 290 px | 30% / 16% | — |
| `/admin/auditoria` | 1 fora da tela, 38 vazando, 36 cortados, 1 sobreposto | 1 fora da tela, 36 vazando, 50 cortados, 1 sobreposto | 1 sobreposto | 14 cortados, 1 sobreposto | 1 sobreposto | 14 cortados, 1 sobreposto | 0 / 0 / 0 px | 77% / 81% | — |
| `/admin/auditoria-critica` | ok | ok | ok | ok | ok | ok | 150 / 462 / 150 px | 59% / 39% | y=541, 1 de 1 |
| `/admin/automacoes` | 1 fora da tela | 1 fora da tela | ok | ok | ok | ok | 0 / 0 / 0 px | 54% / 59% | y=678, 1 de 48 |
| `/admin/backups` | ok | ok | ok | ok | ok | ok | 0 / 0 / 145 px | 70% / 59% | y=454, 4 de 24 |
| `/admin/circuit-breakers` | ok | ok | ok | ok | ok | ok | 46 / 358 / 46 px | 47% / 26% | — |
| `/admin/cobrancas` | ok | ok | ok | ok | ok | ok | 0 / 0 / 80 px | 69% / 73% | y=475, 2 de 24 |
| `/admin/configuracoes` | ok | ok | ok | ok | ok | ok | 218 / 530 / 218 px | 38% / 24% | — |
| `/admin/eventos` | ok | ok | ok | ok | ok | ok | 102 / 414 / 244 px | 40% / 25% | — |
| `/admin/funcionalidades` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 53% / 37% | — |
| `/admin/integracoes` | ok | ok | ok | ok | ok | ok | 290 / 509 / 0 px | 13% / 6% | — |
| `/admin/observabilidade` | ok | 16 fora da tela | ok | ok | ok | ok | 0 / 0 / 40 px | 69% / 54% | y=1337, 0 de 1 |
| `/admin/roles` | ok | ok | ok | ok | ok | ok | 0 / 227 / 0 px | 42% / 26% | — |
| `/admin/saude-backend` | 5 sobrepostos | 5 sobrepostos | 5 sobrepostos | 5 sobrepostos | 3 sobrepostos | 3 sobrepostos | 0 / 0 / 0 px | 56% / 46% | — |
| `/admin/simulacao` | ok | ok | ok | ok | ok | ok | 153 / 465 / 153 px | 31% / 16% | — |
| `/admin/telemetria` | ok | 2 fora da tela | ok | ok | ok | ok | 0 / 0 / 126 px | 51% / 44% | y=1259, 0 de 24 |
| `/admin/usuarios` | ok | ok | ok | ok | ok | ok | 0 / 0 / 294 px | 47% / 33% | y=345, 5 de 24 |
| `/admin/webhook-events` | ok | ok | ok | ok | ok | ok | 0 / 0 / 312 px | 73% / 67% | y=251, 8 de 24 |
| `/ajuda` | ok | ok | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | ok | 0 / 284 / 0 px | 41% / 23% | — |
| `/ajustes` | ok | ok | ok | ok | ok | ok | 0 / 0 / 302 px | 62% / 56% | y=337, 5 de 24 |
| `/alertas` | ok | ok | ok | ok | ok | ok | 0 / 0 / 65 px | 47% / 49% | y=884, 0 de 24 |
| `/aprovacoes` | 10 fora da tela | 102 fora da tela | ok | ok | ok | ok | 0 / 0 / 296 px | 57% / 52% | — |
| `/armazenamento` | ok | ok | ok | ok | ok | ok | 370 / 682 / 370 px | 6% / 3% | — |
| `/armazens` | ok | ok | ok | ok | ok | ok | 0 / 0 / 398 px | 65% / 60% | — |
| `/armazens/:id` | ok | ok | ok | ok | ok | ok | 0 / 125 / 366 px | 41% / 30% | — |
| `/assistente-ia` | ok | ok | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | 0 / 242 / 0 px | 28% / 17% | — |
| `/auth` | 1 fora da tela | 1 fora da tela | 1 fora da tela | 1 fora da tela | 1 fora da tela | 1 fora da tela | 57 / 64 / 57 px | 52% / 27% | — |
| `/auth/forgot-password` | ok | ok | ok | ok | ok | ok | 57 / 64 / 57 px | 42% / 20% | — |
| `/auth/login` | ok | ok | ok | ok | ok | ok | 57 / 64 / 57 px | 54% / 25% | — |
| `/auth/reset-password` | ok | ok | ok | ok | ok | ok | 57 / 64 / 57 px | 39% / 19% | — |
| `/auth/verify-email` | ok | ok | ok | ok | ok | ok | 57 / 64 / 57 px | 34% / 16% | — |
| `/automacoes` | 4 vazando, 1 sobreposto | 4 vazando, 1 sobreposto | ok | ok | ok | ok | 0 / 166 / 0 px | 37% / 23% | — |
| `/categorias` | ok | ok | ok | ok | ok | ok | 0 / 12 / 398 px | 59% / 52% | — |
| `/clientes` | ok | 24 vazando | ok | 24 vazando, 5 sobrepostos | ok | 24 vazando | 0 / 0 / 398 px | 62% / 61% | — |
| `/clientes/:id` | ok | 9 fora da tela | ok | 1 vazando | ok | ok | 0 / 0 / 366 px | 46% / 36% | — |
| `/configuracoes` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 60% / 62% | — |
| `/curva-abc` | 1 vazando, 1 sobreposto | ok | ok | ok | ok | ok | 0 / 178 / 0 px | 61% / 51% | — |
| `/dashboard` | 4 cortados | ok | 5 cortados, 1 fileira desigual | 5 cortados, 1 fileira desigual | 4 cortados, 1 fileira desigual | 1 fileira desigual | 0 / 0 / 0 px | 52% / 43% | — |
| `/dashboard-gerencial` | ok | ok | ok | ok | ok | ok | 0 / 82 / 348 px | 47% / 44% | y=855, 0 de 3 |
| `/dashboard-realtime` | ok | 16 cortados | ok | ok | ok | 16 cortados | 0 / 0 / 0 px | 57% / 45% | — |
| `/divergencias` | ok | ok | ok | ok | ok | ok | 0 / 262 / 0 px | 61% / 45% | — |
| `/enderecamento` | ok | ok | ok | ok | ok | ok | 310 / 622 / 310 px | 37% / 25% | — |
| `/estoque` | ok | ok | ok | ok | ok | ok | 0 / 0 / 66 px | 40% / 29% | — |
| `/estoque/seguranca` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 51% / 56% | y=659, 1 de 20 |
| `/etiquetas` | ok | 15 fora da tela, 2 cortados | 1 fileira desigual | ok | 1 fileira desigual | 2 cortados, 1 fileira desigual | 0 / 0 / 22 px | 60% / 59% | — |
| `/fornecedores` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 68% / 62% | y=853, 0 de 7 |
| `/fornecedores-avancado` | ok | 5 cortados | ok | 5 cortados | ok | 5 cortados | 0 / 0 / 234 px | 50% / 59% | y=840, 0 de 24 |
| `/gamificacao` | ok | ok | ok | ok | ok | ok | 392 / 642 / 0 px | 6% / 3% | — |
| `/governanca` | 24 fora da tela | 200 fora da tela | ok | ok | ok | ok | 0 / 0 / 350 px | 48% / 34% | — |
| `/hub` | 6 fora da tela | 6 fora da tela | ok | ok | ok | ok | 0 / 0 / 0 px | 48% / 38% | — |
| `/import-export` | ok | ok | ok | ok | ok | ok | 356 / 668 / 356 px | 28% / 14% | — |
| `/inventario` | 11 fora da tela | 227 fora da tela | ok | ok | ok | ok | 0 / 0 / 192 px | 45% / 37% | — |
| `/inventario/:id` | ok | ok | ok | ok | ok | ok | 482 / 794 / 490 px | 7% / 3% | — |
| `/inventory` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 39% / 29% | — |
| `/inventory/movements` | 5 sobrepostos | 5 sobrepostos | ok | 100 cortados | ok | 88 cortados | 0 / 0 / 23 px | 36% / 22% | — |
| `/kanban` | ok | 526 cortados | ok | 526 cortados | ok | 526 cortados | 0 / 0 / 320 px | 50% / 40% | — |
| `/kpis-operacionais` | ok | ok | 1 fileira desigual | 2 fora da tela | ok | ok | 0 / 0 / 0 px | 47% / 46% | — |
| `/lotes` | 1 fora da tela, 20 cortados | 1 fora da tela, 300 cortados | ok | ok | ok | ok | 0 / 0 / 314 px | 59% / 43% | — |
| `/modo-offline` | ok | 1 fora da tela | ok | ok | ok | ok | 0 / 226 / 0 px | 36% / 18% | — |
| `/monitor` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 40% / 43% | — |
| `/notificacoes` | 1 vazando | 1 vazando, 5 sobrepostos | ok | ok | ok | ok | 0 / 0 / 68 px | 45% / 39% | — |
| `/ocupacao` | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | 1 fileira desigual | 0 / 0 / 139 px | 36% / 35% | — |
| `/ondas` | ok | 249 fora da tela | ok | ok | ok | ok | 0 / 0 / 314 px | 58% / 42% | — |
| `/pedidos` | 1 fora da tela | 1 fora da tela | ok | ok | ok | ok | 0 / 157 / 302 px | 47% / 35% | — |
| `/pedidos-compra` | ok | ok | ok | ok | ok | ok | 0 / 0 / 145 px | 66% / 61% | y=330, 6 de 24 |
| `/pedidos/:id` | 1 fora da tela | 1 fora da tela | ok | ok | ok | ok | 32 / 364 / 32 px | 41% / 24% | — |
| `/perfil` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 47% / 29% | — |
| `/picking` | ok | ok | ok | ok | ok | ok | 215 / 527 / 346 px | 23% / 12% | — |
| `/picking/:id` | ok | ok | ok | ok | ok | ok | 266 / 578 / 346 px | 25% / 15% | — |
| `/posicoes` | ok | ok | ok | ok | ok | ok | 0 / 0 / 302 px | 25% / 17% | — |
| `/previsao-demanda` | ok | ok | ok | ok | ok | ok | 396 / 744 / 396 px | 31% / 15% | — |
| `/produtividade` | ok | ok | ok | ok | ok | ok | 60 / 372 / 60 px | 58% / 37% | — |
| `/produtos` | 1 fora da tela, 12 cortados | 1 fora da tela, 50 cortados | ok | ok | ok | ok | 0 / 0 / 262 px | 30% / 20% | — |
| `/putaway` | ok | ok | ok | ok | ok | ok | 242 / 554 / 370 px | 22% / 12% | — |
| `/qualidade` | ok | 100 fora da tela | ok | ok | ok | ok | 0 / 0 / 210 px | 38% / 26% | — |
| `/rastreabilidade` | ok | 21 fora da tela | ok | ok | ok | ok | 0 / 0 / 0 px | 52% / 47% | — |
| `/recebimento` | 51 fora da tela, 4 cortados | 1013 fora da tela, 300 cortados | ok | ok | ok | ok | 0 / 0 / 0 px | 64% / 46% | — |
| `/recebimento/:id` | 1 fora da tela, 1 vazando | 1 fora da tela, 3 vazando | ok | ok | ok | ok | 0 / 0 / 470 px | 41% / 26% | y=1931, 0 de 4 |
| `/recebimento/conferencia/:id` | 1 fora da tela, 1 vazando | 1 fora da tela, 3 vazando | ok | ok | ok | ok | 0 / 0 / 470 px | 41% / 27% | y=1931, 0 de 4 |
| `/relatorios` | ok | 2 vazando | ok | ok | ok | ok | 0 / 0 / 0 px | 66% / 70% | y=1395, 0 de 24 |
| `/relatorios-agendados` | ok | ok | ok | ok | ok | ok | 0 / 0 / 336 px | 43% / 41% | — |
| `/romaneios` | ok | ok | 1 fileira desigual | ok | 1 fileira desigual | 2 fileira desigual | 0 / 0 / 0 px | 42% / 41% | — |
| `/rota-inexistente` | ok | ok | ok | ok | ok | ok | 375 / 687 / 367 px | 11% / 5% | — |
| `/scanner` | ok | ok | ok | ok | ok | ok | 0 / 190 / 0 px | 15% / 10% | — |
| `/seguranca` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 33% / 20% | — |
| `/seriais` | ok | ok | ok | ok | ok | ok | 0 / 227 / 398 px | 80% / 60% | — |
| `/setor-conserto` | ok | 4 fora da tela, 150 cortados | ok | 150 cortados | ok | 150 cortados | 0 / 0 / 166 px | 66% / 64% | y=437, 4 de 24 |
| `/tarefas` | ok | ok | ok | ok | ok | ok | 0 / 0 / 363 px | 57% / 43% | — |
| `/transportadoras` | 1 fora da tela | 1 fora da tela | ok | ok | ok | ok | 404 / 716 / 404 px | 25% / 16% | — |
| `/triador` | ok | ok | ok | ok | ok | ok | 0 / 79 / 0 px | 39% / 24% | — |
| `/triagem` | 1 fora da tela, 10 cortados | 1 fora da tela, 10 cortados | 1 fora da tela, 1 cortado | ok | 1 cortado | 1 cortado | 0 / 0 / 0 px | 44% / 34% | — |
| `/triagem/:id` | 3 vazando, 1 cortado, 1 sobreposto | sem dado | ok | sem dado | ok | sem dado | 0 / 0 / 470 px | 41% / 23% | — |
| `/trocas` | 49 fora da tela | 603 fora da tela | 2 fora da tela | 28 fora da tela | ok | ok | 0 / 59 / 318 px | 67% / 53% | — |
| `/trocas-dashboard` | ok | ok | ok | ok | ok | ok | 0 / 0 / 0 px | 50% / 57% | — |
| `/unauthorized` | ok | ok | ok | ok | ok | ok | 246 / 402 / 246 px | 9% / 4% | — |

## 5. Percurso das tarefas e achados por tela

### 5.1 Onde o percurso falha

Cada tarefa da seção 2 foi percorrida com as quatro perguntas: sabe o que fazer, enxerga onde clicar, entende o controle, vê que deu certo.

| Tarefa | Onde a resposta é "não" | Causa visual |
|---|---|---|
| Triar um lote | enxergar o lote; entender os 3 botões de integridade | lista 2 a 4,5 telas abaixo (`src/features/quality/pages/TriagemPage.tsx:838`); botões só com ícone (`src/features/quality/components/VolumeContagem.tsx:256`) |
| Separar pedido (picking) | onde clicar no celular; para onde ir | barra de ação coberta (`src/features/picking/pages/PickingPage.tsx:366`); posição menor que o nome do produto (`src/features/picking/pages/PickingPage.tsx:265`) |
| Guardar (putaway) | onde clicar; se deu certo | mesma barra (`src/pages/putaway/PutawayPage.tsx:183`); aviso de sucesso antes da resposta (`src/pages/putaway/PutawayPage.tsx:63`) |
| Ler um código | sem falha de percurso; orientação abaixo da dobra | quadro preto de 448 px (`src/components/scanner/QRScanner.tsx:145`) |
| Consultar estoque | onde buscar | busca a 1,8 tela no computador e 2,7 no celular (`src/features/inventory/pages/EstoquePage.tsx:531`); dois botões "Filtros" (`src/features/inventory/pages/EstoquePage.tsx:551`) |
| Executar tarefa | onde clicar | botão sai do cartão (`src/components/tarefas/TarefaCard.tsx:45`) e não tem nome |
| Conferir recebimento | o que está conferindo; confirmar no celular | produto aparece como código interno (`src/features/receiving/pages/ConferenciaRecebimento.tsx:747`); botão 183 px fora da tela (`src/features/receiving/pages/ConferenciaRecebimento.tsx:867`) |
| Liberar separação | onde criar a onda | botão descartado pelo layout (`src/pages/Ondas.tsx:329`) |
| Aprovar movimentação | o que está aprovando; rejeitar no celular | sem produto nem solicitante (`src/pages/AprovacaoMovimentacoes.tsx:182`); botão cortado |
| Tratar alerta | sabe o que fazer | contador "Avisos" mostra 0 com 6 avisos por resolver na lista (`src/pages/AlertasInteligentes.tsx:244`) |
| Contar inventário | qual item; se salvou | item como código interno (`src/pages/InventarioCicloDetalhe.tsx:269`); lista some e volta sozinha (`src/pages/InventarioCicloDetalhe.tsx:76`) |
| Lançar movimentação | ler o que foi movido no celular | quantidade escrita por cima da posição (`src/pages/inventory/StockMovementsPage.tsx:327`) |
| Ajustar usuário | onde clicar no celular | menu da linha fora da vista (`src/pages/admin/UsersPage.tsx:467`) |
| Investigar ação | onde está a lista | relatório técnico ocupa a primeira tela (`src/pages/admin/AuditLogPage.tsx:139`) |
| Salvar configurações | se há algo por salvar; aba "Avançado" no celular | sem aviso de pendência (`src/pages/admin/SettingsPage.tsx:412`); aba escondida (`src/pages/admin/SettingsPage.tsx:171`) |

### 5.2 Achados por tela

808 achados com evidência: 149 de gravidade A (atrapalha a tarefa ou quebra visível), 452 M (atrito claro) e 207 B (acabamento). "Código" ou "NVV" na coluna "Onde" = NÃO VERIFICADO VISUALMENTE. "[M]" medido no navegador, "[C]" só no código, "[E]" estimado na imagem. O que se repete em todas as telas está nas seções 3 e 4 e não se repete aqui. Defeito de dado ou de regra aparece para registro; o destino dele é a seção 8.

### Operação (90 achados: 18 A, 45 M, 27 B)

**Causa comum a três rotas**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.OP-01 | todas, normal e extremo | Páginas com altura absurda: `/recebimento` 98.253 px (375), 82.925 (1366), 73.113 (1920), 1.507.145 (1366 extremo); `/triagem` 54.572 (375), 42.459 (1366). Com 1 registro: 923 e 1.686 px. Cada card fora da tela reserva ~5.000 px em branco: barra de rolagem minúscula, posição que salta e blocos brancos na captura | `src/index.css:174`, `src/features/receiving/pages/RecebimentoPage.tsx:436`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:36`, `src/features/dashboard/pages/DashboardPage.tsx:149` | A |

**`/`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.INI-01 | todas, inclusive vazio | Situação fixa apresentada como real: "Fluxo Estabilizado / Otimizado", dica "detectada pela IA", selo "10/10" nos 4 KPIs (até em Divergências com 3) e "Seu ecossistema 10/10 de alta performance". Aparece igual com zero dados | `src/features/dashboard/components/IndexOcupacaoCard.tsx:111`, `src/features/dashboard/components/IndexKPIs.tsx:83`, `src/features/dashboard/pages/DashboardPage.tsx:94`, `src/features/dashboard/components/IndexHero.tsx:62` | A |
| OPE.INI-02 | todas | Linha de "Atividade recente" parece clicável (cursor de mão, realce ao passar), mas clicar não faz nada; a ação real só aparece no hover, logo não existe no toque | `src/features/dashboard/components/IndexAtividade.tsx:118`, `src/features/dashboard/components/IndexAtividade.tsx:173` | M |
| OPE.INI-03 | 375 e 1366 | ~72 px vazios à direita do chip em cada linha (dois botões invisíveis de 32 px + gap); em 375 o título vira "Caixa a…", "Conferid…", 5 truncados sem dica | `src/features/dashboard/components/IndexAtividade.tsx:173`, `src/features/dashboard/components/IndexAtividade.tsx:145` | M |
| OPE.INI-04 | 375 | Faixa "Status do sistema": 4ª métrica (Integridade) cortada na borda direita; "3 commits" em 2 linhas | `src/features/dashboard/components/SystemHealthMonitor.tsx:90` | M |
| OPE.INI-05 | todas | "Operações: N commits" é termo de banco de dados; o operador lê como volume de trabalho | `src/features/dashboard/components/SystemHealthMonitor.tsx:45` | B |
| OPE.INI-06 | 1366 | Em "Operações rápidas" a seta de "Recebimento" some e a de "Movimentação" encolhe; descrições quebram e as linhas ficam 90 x 92 px | `src/components/dashboard/MenuButton.tsx:58`, `src/components/dashboard/MenuButton.tsx:46`, `src/components/dashboard/MenuButton.tsx:37` | M |
| OPE.INI-07 | 1366/1920 | 9 itens em 2 colunas: "Relatórios" sozinho com meia linha vazia | `src/features/dashboard/components/IndexOperations.tsx:78` | B |
| OPE.INI-08 | 1366/1920 | Títulos das duas colunas desalinhados (y≈997 x 1007) e cards começam em 1018 x 1038 | `src/features/dashboard/components/IndexOperations.tsx:74`, `src/features/dashboard/components/IndexAtividade.tsx:78` | B |
| OPE.INI-09 | 1366 | "Eficiência operacional": 3 círculos cinza vazios à direita (avatares sem conteúdo) e "87.5%" com ponto | `src/features/dashboard/components/IndexQuickStats.tsx:95`, `src/features/dashboard/components/IndexQuickStats.tsx:91` | B |
| OPE.INI-10 | 1366 extremo | "5308641927" sem separador de milhar | `src/features/dashboard/components/IndexQuickStats.tsx:143`, `src/features/dashboard/components/IndexKPIs.tsx:91` | B |
| OPE.INI-11 | todas | O único botão primário da tela inicial leva a outro "Dashboard": quem está num painel não entende a diferença; "Estoque" fica destacado para sempre como se estivesse selecionado | `src/features/dashboard/components/IndexHero.tsx:104`, `src/features/dashboard/components/IndexOperations.tsx:51` | B |
| OPE.INI-12 | 375 | "Operações rápidas" (o atalho do operador) só em y≈1.700, 2 telas abaixo | `src/features/dashboard/pages/DashboardPage.tsx:149` | M |

**`/triagem`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.TRI-01 | todas, inclusive vazio | Números e pessoas inventados na tela de trabalho: "99.8%", "Nível 14", "Lotes Platinum: Ativo", ranking Ana Silva 99.9%, Carlos Oliveira 99.5%, Juliana Mendes 99.2%. Aparecem com 0 triagens (também em fase0) | `src/features/quality/pages/TriagemPage.tsx:575` | A |
| OPE.TRI-02 | 1366/375 | Lista de trabalho 2 telas abaixo (1366) e mais de 4 no celular; 0 linhas na 1ª dobra | `src/features/quality/pages/TriagemPage.tsx:537`, `src/features/quality/pages/TriagemPage.tsx:556`, `src/features/quality/pages/TriagemPage.tsx:559`, `src/features/quality/pages/TriagemPage.tsx:661` | A |
| OPE.TRI-03 | 375 | Botão flutuante "Iniciar triagem" (56 px, só ícone de play) em cima da navegação e do "Fazer Tour", repetindo "Nova Triagem" do topo, que também vira só um play | `src/features/quality/pages/TriagemPage.tsx:809`, `src/features/quality/pages/TriagemPage.tsx:446` | M |
| OPE.TRI-04 | 1366/1920 | Dois primários competindo: "Nova Triagem" e "Aplicar Otimização" (48 px, maior que a ação da tela e com texto cortado) | `src/components/charts/TriagemCharts.tsx:408` | M |
| OPE.TRI-05 | todas | "Distribuição por status" mostra valores internos: "aprovado_parcial", "conferido_ressalva", "ressalva"; cada linha repete o mesmo nome no selo ao lado e, em 1366, os dois se encostam | `src/components/charts/TriagemCharts.tsx:125`, `src/components/charts/TriagemCharts.tsx:133`, `src/components/charts/TriagemCharts.tsx:323` | M |
| OPE.TRI-06 | todas | Pareto: rótulo do eixo cortado ("rovado" no lugar de "Reprovado") | `src/components/charts/TriagemCharts.tsx:350`, `src/components/charts/TriagemCharts.tsx:358` | M |
| OPE.TRI-07 | 1366 | "Conserto (Retidos)" e "Divergências Vol." quebram em 2 linhas e desnivelam os 5 cards; rótulos com contraste 2,40 a 2,53 | `src/features/quality/components/formulario/TriagemStatsCards.tsx:63`, `src/features/quality/components/formulario/TriagemStatsCards.tsx:35` | M |
| OPE.TRI-08 | todas | Lote e operador aparecem como código interno (UUID); no celular o UUID é cortado sem dica: não dá para achar a caixa física | `src/features/quality/components/triagem-page/TriagemListItem.tsx:101`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:141` | M |
| OPE.TRI-09 | 375 | Coluna do botão não encolhe e espreme o texto do card | `src/features/quality/components/triagem-page/TriagemListItem.tsx:47`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:153` | M |
| OPE.TRI-10 | todas | Seleção é um quadrado de 20 px que não é checkbox; etapas de custódia são 4 bolinhas de 8 px explicadas só ao passar o mouse | `src/features/quality/components/triagem-page/TriagemListItem.tsx:48`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:112` | M |
| OPE.TRI-11 | todas | Botão de ordenação muda entre data/resultado/fila sem dizer qual está valendo | `src/features/quality/pages/TriagemPage.tsx:786` | B |
| OPE.TRI-12 | todas | Dois botões de exportar com nomes parecidos ("Exportar" e "Exportar BI") e selo "Crítico" fixo com 0 lotes | `src/features/quality/pages/TriagemPage.tsx:410`, `src/components/charts/TriagemCharts.tsx:204`, `src/features/quality/pages/TriagemPage.tsx:597` | B |
| OPE.TRI-13 | vazio | Diz "inicie um novo processo" sem botão | `src/features/quality/pages/TriagemPage.tsx:829` | B |

**`/triagem/:id`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.TRF-01 | 1366, 1920, escuro | "Validar Parcial" sai do card e aparece como "VAL"; "TAKT TIME ---" quebra em 3 linhas de traços | `src/features/quality/components/formulario/TriagemHeaderCard.tsx:89`, `src/features/quality/pages/FormularioTriagem.tsx:626`, `src/features/quality/pages/FormularioTriagem.tsx:47` | A |
| OPE.TRF-02 | 375 | "Validar Parcial" cortado no próprio botão; ícone do lote esmagado para 32x56; título do lote em 24 px e 3 linhas | `src/features/quality/components/formulario/TriagemHeaderCard.tsx:178`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:59`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:63` | A |
| OPE.TRF-03 | 375 | "Liberar Triagem" e "Confirmar Volume" se sobrepõem; o 3º botão de integridade fica sob o campo Quantidade; "Divergência" estoura 22 px, "Esperado" 6, "Contado" 3 | `src/features/quality/components/VolumeContagem.tsx:91`, `src/features/quality/components/VolumeContagem.tsx:248`, `src/features/quality/components/VolumeContagem.tsx:249`, `src/features/quality/pages/FormularioTriagem.tsx:707` | A |
| OPE.TRF-04 | todas | Os três botões de integridade são só ícone (escudo, triângulo, círculo), sem nome: o operador precisa adivinhar "avariado" x "crítico" | `src/features/quality/components/VolumeContagem.tsx:256` | A |
| OPE.TRF-05 | 1366 | Painel "Sessão ativa" (192x141 px) cobre a 5ª etapa e o canto do card; em 1920 não cobre | `src/features/quality/pages/FormularioTriagem.tsx:658` | M |
| OPE.TRF-06 | 1366/1920 | "Precisão" é uma barra sem número que na verdade mede o percentual conferido | `src/features/quality/pages/FormularioTriagem.tsx:675` | M |
| OPE.TRF-07 | todas | 4 primários na mesma tela: Validar Parcial, integridade ativa, Confirmar Volume, Próxima Fase | `src/features/quality/components/formulario/TriagemHeaderCard.tsx:188`, `src/features/quality/components/VolumeContagem.tsx:257`, `src/features/quality/components/VolumeContagem.tsx:332` | M |
| OPE.TRF-08 | todas | "Próxima Fase" parece liberada com pendência e só avisa depois do clique; o motivo ("Falta 1 item") fica abaixo da barra, após ~130 px vazios | `src/features/quality/pages/FormularioTriagem.tsx:963`, `src/features/quality/pages/FormularioTriagem.tsx:994` | M |
| OPE.TRF-09 | todas | Volume mostra alerta amarelo e "OK" juntos antes de qualquer contagem | `src/features/quality/components/VolumeContagem.tsx:74` | M |
| OPE.TRF-10 | todas | "Produto não identificado" embora a própria tela saiba buscar o nome pelo lote; título é o UUID do lote | `src/features/quality/pages/FormularioTriagem.tsx:637`, `src/features/quality/pages/FormularioTriagem.tsx:798`, `src/features/quality/pages/FormularioTriagem.tsx:636` | M |
| OPE.TRF-11 | todas | Barra laranja no topo do card fica 100% cheia só porque o cronômetro corre: lida como "concluído" | `src/features/quality/components/formulario/TriagemHeaderCard.tsx:48` | B |
| OPE.TRF-12 | todas | "ORIGEM: LOGÍSTICA" é texto fixo; barra de ações com 24 px em cima e 8 embaixo | `src/features/quality/components/formulario/TriagemHeaderCard.tsx:79`, `src/features/quality/pages/FormularioTriagem.tsx:951` | B |
| OPE.TRF-13 | vazio | "Triagem não encontrada" sem explicar o motivo, colado no topo; ~470 px vazios | `src/features/quality/pages/FormularioTriagem.tsx:607` | B |

**`/recebimento`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.REC-01 | 375 | Todos os cards passam da largura da tela: data cortada ("22/12, 23:0") e seta fora da tela | `src/features/receiving/pages/RecebimentoPage.tsx:392`, `src/features/receiving/pages/RecebimentoPage.tsx:481` | A |
| OPE.REC-02 | 1366/375 | Nenhum lote na 1ª tela: os gráficos vêm antes da lista (área de desenho de 200 px cada, empilhada em 375) | `src/features/receiving/pages/RecebimentoPage.tsx:285`, `src/components/charts/RecebimentoCharts.tsx:77` | M |
| OPE.REC-03 | todas | "Continuar" (a ação que inicia a conferência) é texto de 9 px, 28 px de altura, sem aparência de botão; "Progresso" em 8 px | `src/features/receiving/pages/RecebimentoPage.tsx:554`, `src/features/receiving/pages/RecebimentoPage.tsx:508` | M |
| OPE.REC-04 | todas | Selos "Recebido" e "Conferido" usam o mesmo laranja sólido da ação primária: parecem botões e não se distinguem | `src/features/receiving/pages/RecebimentoPage.tsx:60`, `src/features/receiving/pages/RecebimentoPage.tsx:66` | M |
| OPE.REC-05 | todas | Legenda da pizza com "cancelado" e "quarentena" em minúsculas e na mesma cor | `src/components/charts/RecebimentoCharts.tsx:35`, `src/components/charts/RecebimentoCharts.tsx:43`, `src/components/charts/RecebimentoCharts.tsx:52`, `src/components/charts/RecebimentoCharts.tsx:54` | M |
| OPE.REC-06 | 1366/1920 extremo | Com um só fornecedor, "Top Fornecedores" some e metade da linha fica vazia | `src/components/charts/RecebimentoCharts.tsx:71`, `src/components/charts/RecebimentoCharts.tsx:99` | M |
| OPE.REC-07 | 375 e quando rola | Setas da barra de filtros caem sobre as palavras ("T" de Todos, contador de Trânsito) | `src/components/common/FiltroRolavel.tsx:61`, `src/components/common/FiltroRolavel.tsx:76` | M |
| OPE.REC-08 | 375 e 1366 | "Importar NF-e" 40 px x "Novo" 36 px; no celular "Novo" vira só "+" | `src/features/receiving/components/NovoRecebimentoDialog.tsx:143`, `src/features/receiving/components/NovoRecebimentoDialog.tsx:145` | M |
| OPE.REC-09 | todas | Ícone de carregamento girando para sempre no filtro "Em Conferência" sugere página carregando; "Divergência 0" em vermelho | `src/features/receiving/pages/RecebimentoPage.tsx:357`, `src/features/receiving/pages/RecebimentoPage.tsx:372` | B |
| OPE.REC-10 | vazio | Texto manda clicar em "Novo Recebimento"; o botão chama "Novo" | `src/features/receiving/pages/RecebimentoPage.tsx:399` | B |
| OPE.REC-11 | todas | Dois caminhos iguais no mesmo card: card abre `/recebimento/:id` e "Continuar" abre `/recebimento/conferencia/:id`, mesma tela | `src/features/receiving/pages/RecebimentoPage.tsx:431`, `src/features/receiving/pages/RecebimentoPage.tsx:560` | B |

**`/recebimento/:id` e 6. `/recebimento/conferencia/:id`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.CON-01 | 375 | "Confirmar Conferência" fica 183 px fora da tela: só o ícone aparece | `src/features/receiving/pages/ConferenciaRecebimento.tsx:867` | A |
| OPE.CON-02 | todas, claro e escuro | Selo de status ilegível: contraste 1,10 (claro) e 1,15 (escuro) | `src/components/conferencia/conferenciaHelpers.ts:4`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:690` | A |
| OPE.CON-03 | todas | Tela abre com "ATENÇÃO: INCONSISTÊNCIA DETECTADA — 1 volume(s) não localizados" piscando, antes de o operador fazer algo; contraste medido 2,29 e 1,93 | `src/features/receiving/pages/ConferenciaRecebimento.tsx:766`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:567` | A |
| OPE.CON-04 | todas | "Data Prevista" em formato de sistema "2026-12-23T10:32:19.520Z"; em 375, 2 a 3 linhas | `src/features/receiving/pages/ConferenciaRecebimento.tsx:761` | M |
| OPE.CON-05 | todas | "Produto" mostra o UUID: o operador não sabe o que está conferindo | `src/features/receiving/pages/ConferenciaRecebimento.tsx:747`, `src/components/conferencia/types.ts:37`, `src/features/receiving/pages/RecebimentoPage.tsx:482` | A |
| OPE.CON-06 | todas | Rótulo "Quantidade Conferida" sobre o bloco de volumes e o campo de verdade solto embaixo, sem rótulo; ali Contado 0 / Divergência -3 e a revisão diz 3/3 | `src/components/conferencia/ConferenciaForm.tsx:74`, `src/components/conferencia/ConferenciaForm.tsx:75`, `src/components/conferencia/ConferenciaForm.tsx:84` | M |
| OPE.CON-07 | 1366/1920 | Card "Balança Digital" esticado, ~110 a 125 px vazios; "Conectar" é primário e compete com Confirmar | `src/features/receiving/pages/ConferenciaRecebimento.tsx:696`, `src/components/conferencia/BalancaCard.tsx:80` | M |
| OPE.CON-08 | 1366 | "Assinar Conferência" 36 px entre dois de 40, e largura diferente | `src/components/conferencia/AssinaturaConferenciaDialog.tsx:117` | B |
| OPE.CON-09 | 375 extremo | 123456789 estoura "Esperado" (47 px) e "Divergência" (56 px) | `src/features/quality/components/VolumeContagem.tsx:361` | B |
| OPE.CON-10 | todas | Revisão mostra "original" cru; coluna Diferença em fonte mono diferente das demais | `src/features/receiving/components/ResumoRevisaoConferencia.tsx:57`, `src/features/receiving/components/ResumoRevisaoConferencia.tsx:103` | B |
| OPE.CON-11 | todas | Etapa "Handoff" em inglês, "Liberar para Triagem" escondido na descrição | `src/features/receiving/pages/ConferenciaRecebimento.tsx:574` | B |
| OPE.CON-12 | vazio | "Recebimento não encontrado" sem motivo, no topo; ~470 px vazios | `src/features/receiving/pages/ConferenciaRecebimento.tsx:644` | B |

**`/picking`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.PIC-01 | 375 normal e extremo | Endereço de coleta quebra: "A-01-1-/01"; no extremo em 3 linhas. É o dado que manda o operador andar | `src/features/picking/pages/PickingPage.tsx:532`, `src/features/picking/pages/PickingPage.tsx:534` | A |
| OPE.PIC-02 | todas | Prioridade "BAIXA" com o laranja cheio da ação: chama mais que o endereço | `src/features/picking/pages/PickingPage.tsx:513` | M |
| OPE.PIC-03 | todas | Tarefa "Em andamento" oferece "Iniciar"; botão de 36 px num fluxo de toque | `src/features/picking/pages/PickingPage.tsx:557` | M |
| OPE.PIC-04 | 375 extremo | Zona longa espremida em 11 linhas | `src/features/picking/pages/PickingPage.tsx:541` | M |
| OPE.PIC-05 | 1366/1920 | Card de ~180 px: 3 tarefas por tela | `src/features/picking/pages/PickingPage.tsx:509`, `src/features/picking/pages/PickingPage.tsx:540`, `src/features/picking/pages/PickingPage.tsx:563`, `src/features/picking/pages/PickingPage.tsx:505` | B |
| OPE.PIC-06 | vazio | "Tudo limpo por aqui!" sem próximo passo | `src/features/picking/pages/PickingPage.tsx:575` | B |

**`/picking/:id` — mesmo arquivo, execução**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.PIE-01 | 1366/1920 | A barra de ações começa sob o menu lateral: 280 px de "Pular item" e "Confirmar Coleta" ficam escondidos e o texto sai do centro | `src/features/picking/pages/PickingPage.tsx:366`, `src/index.css:433` | A |
| OPE.PIE-02 | todas | Hierarquia invertida: posição em 18 px no canto direito, menor que a quantidade (24) e o produto (20); em 1920 fica a ~640 px do nome; em 375 quebra em 2 a 3 linhas | `src/features/picking/pages/PickingPage.tsx:263` | A |
| OPE.PIE-03 | todas | "Confirmar Coleta" apagado sem dizer o que falta | `src/features/picking/pages/PickingPage.tsx:400` | M |
| OPE.PIE-04 | 375 | Botões de câmera e microfone esmagados para ~30 px de largura; dica cortada "Escaneie o código do pro" | `src/features/picking/pages/PickingPage.tsx:297`, `src/features/picking/pages/PickingPage.tsx:290` | M |
| OPE.PIE-05 | 1366/1920 | Campos de quantidade e leitura com ~1.000 a 1.520 px de largura | `src/features/picking/pages/PickingPage.tsx:252` | M |
| OPE.PIE-06 | vazio | Tarefa inexistente mostra a lista com "Tudo limpo por aqui!" e trilha "Detalhes" | `src/features/picking/pages/PickingPage.tsx:141`, `src/features/picking/pages/PickingPage.tsx:471` | M |

**`/putaway`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.PUT-01 | execução, 1366/1920 | Mesma construção de PIE-01 em "Finalizar Armazenamento" (só código) | `src/pages/putaway/PutawayPage.tsx:183` | A |
| OPE.PUT-02 | 375 | Destino quebra em 2 linhas ("A-01-1-/01") em 14 px; rótulo em 8 px; nome do produto encosta na caixa do destino (0 a 1 px) | `src/pages/putaway/PutawayPage.tsx:237`, `src/pages/putaway/PutawayPage.tsx:225` | A |
| OPE.PUT-03 | todas | "Criada 23/12/2026": sempre a data de hoje, em toda tarefa | `src/pages/putaway/PutawayPage.tsx:233` | M |
| OPE.PUT-04 | todas | Quantidade a guardar em selo de 10 px ("QTD: 40"); no picking a mesma informação tem 20 px | `src/pages/putaway/PutawayPage.tsx:229` | M |
| OPE.PUT-05 | todas | "Iniciar" verde aqui e laranja no picking: a mesma ação em duas cores; faixa verde em todos os cards sem significado | `src/pages/putaway/PutawayPage.tsx:252`, `src/pages/putaway/PutawayPage.tsx:223`, `src/pages/putaway/PutawayPage.tsx:186` | M |
| OPE.PUT-06 | 375 extremo | Ícone de zona encolhe a um ponto e o texto encosta no botão | `src/pages/putaway/PutawayPage.tsx:245` | B |
| OPE.PUT-07 | vazio | Só uma frase com 50% de opacidade; não há contador de tarefas como no picking | `src/pages/putaway/PutawayPage.tsx:262`, `src/pages/putaway/PutawayPage.tsx:203` | B |
| OPE.PUT-08 | todas | Zona vazia vira "A": dado inventado | `src/pages/putaway/PutawayPage.tsx:248` | M |

**`/armazenamento`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.ARM-01 | todas | Aberta pelo menu, a tela é sempre um beco: "Nenhum produto selecionado", ícone de alerta e botão secundário; 370 px (1366) e 682 px (1920) vazios. Não explica que se chega por uma tarefa | `src/pages/Armazenamento.tsx:257` | M |
| OPE.ARM-02 | todas | Três nomes para a mesma coisa: "Armazenamento", "Putaway", "Inbound Putaway Excellence" | `src/pages/Armazenamento.tsx:256`, `src/pages/Armazenamento.tsx:263`, `src/pages/Armazenamento.tsx:271`, `src/pages/Armazenamento.tsx:234` | B |
| OPE.ARM-03 | escuro, com produto (código) | Barra final branca fixa também no tema escuro e recuo de 256 px para menu de 280 px | `src/pages/Armazenamento.tsx:456` | M |

**`/scanner`**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| OPE.SCA-01 | 1366 | Quadro preto de 448x448 antes de ligar a câmera: página de 946 px e a orientação (e o aviso do leitor USB) fica abaixo da dobra | `src/components/scanner/QRScanner.tsx:145` | M |
| OPE.SCA-02 | 375 | Aviso "Leitor USB também funciona" fica atrás da navegação e do "Fazer Tour" | `src/pages/Scanner.tsx:191` | B |
| OPE.SCA-03 | 1366/1920 | Card de ~1.022 px para um bloco de 448: ~290 px vazios de cada lado | `src/pages/Scanner.tsx:131` | M |
| OPE.SCA-04 | todas | Aba ativa "QR Code" e "Iniciar Scanner" são dois primários iguais | `src/pages/Scanner.tsx:135`, `src/pages/Scanner.tsx:141` | M |
| OPE.SCA-05 | todas | Três instruções para a mesma coisa ("Clique para iniciar", "Toque para ativar", "Aponte a câmera") | `src/components/scanner/QRScanner.tsx:164`, `src/components/scanner/QRScanner.tsx:210`, `src/pages/Scanner.tsx:191` | B |

### Estoque (111 achados: 20 A, 60 M, 31 B)

**Causas comuns a várias rotas do grupo**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.G1 | posicoes, produtos, lotes | A 375 a busca encolhe para ~50-56 px e fica sem texto legível | `src/pages/Posicoes.tsx:372`, `src/pages/Produtos.tsx:269`, `src/pages/Lotes.tsx:324` | A |
| EST.G2 | categorias, armazens, armazens/:id, estoque | Ícone esmagado por texto longo (32 -> ~16 px; MapPin vira ponto) | `src/pages/categories/CategoriesPage.tsx:331`, `src/pages/warehouses/WarehousesPage.tsx:374`, `src/pages/warehouses/WarehousesPage.tsx:422`, `src/pages/warehouses/WarehouseDetailPage.tsx:183` | M |
| EST.G3 | estoque, produtos, armazens/:id | Selo quebra em 2 linhas dentro da pílula ("HÁ 1D", "CURVA A", "AGUARDANDO TRANSPORTE") | `src/components/ui/badge.tsx:7` | M |
| EST.G4 | categorias, armazens, enderecamento, previsao | Vão duplo entre ícone e texto do botão (8 + 8 px) | `src/components/ui/button.tsx:9`, `src/pages/categories/CategoriesPage.tsx:217`, `src/pages/warehouses/WarehousesPage.tsx:243`, `src/pages/EndereçamentoAutomatico.tsx:254` | B |
| EST.G5 | estoque, posicoes, ocupacao | Mesmo status, cor diferente: Ocupado verde / ponto verde + selo laranja / azul; Livre cinza tracejado / cinza / verde | `src/features/inventory/components/EstoqueMapaTab.tsx:27`, `src/pages/Posicoes.tsx:64`, `src/pages/Posicoes.tsx:464`, `src/components/ocupacao/types.ts:41` | M |
| EST.G6 | seriais, categorias, armazens | Vazio só com frase solta, sem ícone nem próximo passo | `src/pages/serials/SerialsPage.tsx:101`, `src/pages/categories/CategoriesPage.tsx:377`, `src/pages/warehouses/WarehousesPage.tsx:432` | M |

**/estoque**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.EST1 | todas | Botão mostra a chave crua "estoque.label" | `src/features/inventory/pages/EstoquePage.tsx:434`, `src/i18n/locales/pt-BR.json:34` | A |
| EST.EST2 | todas | O mesmo botão nasce desligado e o motivo nunca aparece: `title` também usa chave crua e botão desligado não recebe o ponteiro | `src/features/inventory/pages/EstoquePage.tsx:430`, `src/components/ui/button.tsx:9` | M |
| EST.EST3 | todas | Dois botões "Filtros" lado a lado, alturas 44 e 40, ícones diferentes | `src/features/inventory/pages/EstoquePage.tsx:551`, `src/features/inventory/components/EstoqueFilterSheet.tsx:70` | A |
| EST.EST4 | 1366/375 | A tarefa principal (achar SKU/posição) fica ~1,8 tela abaixo; 5 alertas de 118 px empurram tudo | `src/features/inventory/pages/EstoquePage.tsx:512`, `src/features/inventory/pages/EstoquePage.tsx:528`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:81` | A |
| EST.EST5 | 1366/1920 | Área morta de ~716 x 346 px sob "Zonas de Pressão" | `src/features/inventory/pages/EstoquePage.tsx:512` | M |
| EST.EST6 | todas | 5 botões "Localizar" vermelhos sólidos competem com "Nova Posição"; vermelho é o que salta primeiro | `src/features/inventory/components/AlertaPerdaLogistica.tsx:102`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:106` | M |
| EST.EST7 | vazio | Dois botões primários para a mesma ação ("Nova Posição" + "Cadastrar Posições") | `src/features/inventory/components/NovaPosicaoDialog.tsx:45`, `src/features/inventory/pages/EstoquePage.tsx:363` | M |
| EST.EST8 | todas | "PP PP-01": prefixo repetido. O cadastro já pede "PP1" (`INV/components/PortaPaleteForm.tsx:138`) | `src/features/inventory/components/EstoqueMapaTab.tsx:144` | M |
| EST.EST9 | todas | Número da posição a 7 px com opacidade 40 % na célula do mapa | `src/features/inventory/components/EstoqueMapaTab.tsx:239` | B |
| EST.EST10 | 375 | Barra do mapa cortada; "Heatmap" fora da tela | `src/features/inventory/components/EstoqueMapaTab.tsx:52` | M |
| EST.EST11 | 375 | Racks passam da largura mesmo em 1 coluna (mínimo 600 px) | `src/features/inventory/components/EstoqueMapaTab.tsx:123` | M |
| EST.EST12 | 375 | Aba "Lista Ocupada" cortada com o ícone | `src/features/inventory/pages/EstoquePage.tsx:596`, `src/features/inventory/pages/EstoquePage.tsx:604`, `src/features/inventory/pages/EstoquePage.tsx:611` | M |
| EST.EST13 | 375 | 5 ações só com ícone, inclusive a principal | `src/features/inventory/pages/EstoquePage.tsx:419` | M |
| EST.EST14 | 375 | KPI "Reservadas" sozinho na linha | `src/features/inventory/components/EstoqueStatsCards.tsx:104` | B |
| EST.EST15 | todas | 25 % aparece dentro do anel e ao lado; no anel o texto de 24 px encosta no traço | `src/components/dashboard/ProgressRing.tsx:74`, `src/features/inventory/components/EstoqueStatsCards.tsx:46` | B |
| EST.EST16 | 1366 | 3 KPIs com conteúdo colado no topo (cartão de 104 px) | `src/features/inventory/components/EstoqueStatsCards.tsx:71`, `src/features/inventory/components/EstoqueStatsCards.tsx:88`, `src/features/inventory/components/EstoqueStatsCards.tsx:105` | B |
| EST.EST17 | todas | "nao registrada", "sem codigo", "Erro de separacao" sem acento: vem do código | `src/features/inventory/components/AlertaPerdaLogistica.tsx:52`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:49`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:23` | B |
| EST.EST18 | todas | "Zonas de Pressão" com sombra muito mais pesada que os vizinhos | `src/features/inventory/components/MapaCalorOcupacao.tsx:52` | B |

**/estoque/seguranca**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.SEG1 | 1366 | Só 1 linha visível (mínimo 8). Parâmetros + 3 KPIs altos antes da tabela; linha de 71 px | `src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx:33`, `src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx:79`, `src/components/ui/stat-card.tsx:30`, `src/components/ui/table.tsx:78` | A |
| EST.SEG2 | 375 | 3 KPIs empilhados levam a tabela a y=1144 | `src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx:79` | M |
| EST.SEG3 | 375 | Segurança, Ponto, Qtd. sugerida e Regra (única ação) fora da vista, sem pista de rolagem | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx:47`, `src/components/ui/table.tsx:7` | A |
| EST.SEG4 | todas | SKU quebra em "PB-/1000" | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx:62` | M |
| EST.SEG5 | todas | Selo "Abaixo da segurança" cai para a 2ª linha com recuo | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx:63` | B |
| EST.SEG6 | 375 extremo | Linhas de 211 px | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx:64` | M |
| EST.SEG7 | todas | O maior texto é "Parâmetros do cálculo", não o conteúdo | `src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx:36` | B |

**/posicoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.POS1 | todas | Códigos não alinham: início varia ~45 px entre linhas | `src/pages/Posicoes.tsx:445`, `src/pages/Posicoes.tsx:460` | A |
| EST.POS2 | 375 | Busca com ~56 px | `src/pages/Posicoes.tsx:372` | A |
| EST.POS3 | todas | Dois seletores mostram só "Todos" | `src/pages/Posicoes.tsx:395`, `src/pages/Posicoes.tsx:408`, `src/pages/Posicoes.tsx:163` | M |
| EST.POS4 | todas | Ponto contradiz o selo: Ocupado verde x laranja; Reservado marrom x cinza | `src/pages/Posicoes.tsx:60`, `src/pages/Posicoes.tsx:464` | M |
| EST.POS5 | todas/vazio | Nenhum "Nova Posição"/"Exportar" na tela; vazio sem próximo passo | `src/pages/Posicoes.tsx:226`, `src/components/layout/AppLayout.tsx:113` | A |
| EST.POS6 | escuro | Caixa de seleção nativa branca estourada | `src/pages/Posicoes.tsx:453` | M |
| EST.POS7 | todas | "25%" encosta no anel de 60 px e repete ao lado | `src/components/dashboard/ProgressRing.tsx:74`, `src/pages/Posicoes.tsx:324` | B |

**/ocupacao**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.OCU1 | todas | Rótulo do nível ~30 px acima do centro da linha: parece apontar para a linha errada | `src/components/ocupacao/RackView.tsx:96`, `src/components/ocupacao/RackView.tsx:106` | A |
| EST.OCU2 | todas | KPIs desiguais na mesma linha (diferença de 17 px) | `src/components/ocupacao/KPICard.tsx:16`, `src/components/ocupacao/KPICard.tsx:21` | M |
| EST.OCU3 | 375 | "Bloqueadas" sozinho na linha | `src/pages/OcupacaoVisual.tsx:174` | B |
| EST.OCU4 | todas | "Liv/Res/Ocu/Blo" a 8 px com opacidade 70 % (105 de 200 textos < 12 px) | `src/components/ocupacao/RackView.tsx:158` | M |
| EST.OCU5 | todas, até 1920 | Zona cortada em "Todas…" | `src/components/ocupacao/OcupacaoToolbar.tsx:74` | M |
| EST.OCU6 | todas | Não se vê qual modo está ativo; 6 botões só com ícone | `src/components/ocupacao/OcupacaoToolbar.tsx:101`, `src/components/ocupacao/OcupacaoToolbar.tsx:130` | M |
| EST.OCU7 | claro | Ponto da legenda marrom, célula âmbar (Reservada) | `src/components/ocupacao/types.ts:59`, `src/index.css:415`, `src/index.css:60`, `src/components/ocupacao/OcupacaoToolbar.tsx:167` | M |
| EST.OCU8 | todas | Botões da legenda com 21 px (< 24) | `src/components/ocupacao/OcupacaoToolbar.tsx:160` | B |
| EST.OCU9 | 1366/1920 | 3 células esticam a linha toda (~335 / ~500 px cada) | `src/components/ocupacao/RackView.tsx:105` | B |
| EST.OCU10 | todas | "25.0%" com ponto | `src/pages/OcupacaoVisual.tsx:183`, `src/pages/OcupacaoVisual.tsx:268` | B |
| EST.OCU11 | vazio | Manda cadastrar posições e não dá o caminho | `src/pages/OcupacaoVisual.tsx:235` | M |

**/produtos**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.PRO1 | 375, todos os modos | "Filtros Salvos" passa 107 px da tela; busca ~50 px | `src/pages/Produtos.tsx:269` | A |
| EST.PRO2 | todas | Sem "Novo Produto", "Exportar" e importação na tela | `src/pages/Produtos.tsx:237`, `src/components/layout/AppLayout.tsx:113` | A |
| EST.PRO3 | 375 extremo | "123456789kg" passa por cima do ícone de olho; SKU em 4 linhas | `src/components/produtos/ProductGrid.tsx:78` | M |
| EST.PRO4 | 375 | "CURVA A" em 2 linhas | `src/components/ui/badge.tsx:7` | M |
| EST.PRO5 | 1366 | Só 5 linhas visíveis | `src/components/produtos/ProductGrid.tsx:57`, `src/components/produtos/ProductGrid.tsx:70` | M |
| EST.PRO6 | vazio | "Nenhum produto encontrado" duas vezes + paginação morta + sem próximo passo | `src/pages/Produtos.tsx:353`, `src/components/produtos/ProductGrid.tsx:45` | M |
| EST.PRO7 | todas | Curva C com triângulo de alerta: parece problema | `src/components/produtos/ProdutosStats.tsx:30` | B |
| EST.PRO8 | todas | Curva A laranja aqui e verde em /curva-abc | `src/pages/Produtos.tsx:202`, `src/components/produtos/ProdutosStats.tsx:19`, `src/components/analytics/abc/ABCStatsCards.tsx:11` | B |
| EST.PRO9 | todas | "3kg" sem espaço e sem formato pt-BR | `src/components/produtos/ProductGrid.tsx:81` | B |
| EST.PRO10 | 1366 | Busca e seletor 40 px, botões 36 px na mesma linha | `src/pages/Produtos.tsx:314`, `src/components/filters/SavedFiltersDropdown.tsx:77` | B |

**/lotes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.LOT1 | 375, inclusive vazio | "Novo Lote" (principal) fora da tela; "Filtros Salvos" passa 72 px; busca ~50 px | `src/pages/Lotes.tsx:324` | A |
| EST.LOT2 | 1366/375 | Gráficos ocupam ~275 px antes da lista | `src/pages/Lotes.tsx:321`, `src/components/charts/LotesCharts.tsx:56`, `src/components/charts/LotesCharts.tsx:84` | A |
| EST.LOT3 | todas | Legenda com código cru ("em_transito", "divergencia") | `src/components/charts/LotesCharts.tsx:31` | M |
| EST.LOT4 | todas | "cancelado" e "quarentena" com a mesma cor | `src/components/charts/LotesCharts.tsx:22`, `src/components/charts/LotesCharts.tsx:33` | M |
| EST.LOT5 | todas | "VENCE EM 0D" | `src/components/wms/ExpirationWarning.tsx:49` | M |
| EST.LOT6 | todas | Selo de validade (12 px) maior que o de status (10 px); Cancelado, Quarentena e validade com o mesmo vermelho | `src/pages/Lotes.tsx:419`, `src/pages/Lotes.tsx:83` | M |
| EST.LOT7 | todas | Data sem dizer que é de recebimento | `src/pages/Lotes.tsx:445` | B |
| EST.LOT8 | 375 | SKU quebra em "PB-/1002" | `src/pages/Lotes.tsx:430` | B |
| EST.LOT9 | todas | "Consumo vs Estoque" vira rosca de fatia única quando nada foi consumido | `src/components/charts/LotesCharts.tsx:46`, `src/components/charts/LotesCharts.tsx:78` | B |

**/seriais**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.SER1 | todas | Status só por cor + ícone; Reservado e Devolvido têm o mesmo âmbar. O nome só existe na dica do mouse | `src/components/wms/SerialNumber.tsx:51`, `src/components/wms/SerialNumber.tsx:67`, `src/components/wms/SerialNumber.tsx:25`, `src/components/wms/SerialNumber.tsx:27` | A |
| EST.SER2 | extremo | Selo do serial em 2 linhas | `src/components/wms/SerialNumber.tsx:53`, `src/components/wms/SerialNumber.tsx:57` | M |
| EST.SER3 | todas | Nome do produto a 12 px cinza, sem peso | `src/pages/serials/SerialsPage.tsx:94` | M |
| EST.SER4 | vazio | Só texto | G6 | M |
| EST.SER5 | todas | Cursor de clique sem ação | `src/components/wms/SerialNumber.tsx:53` | B |

**/categorias**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.CAT1 | extremo | Ícone esmagado e nome em 6 linhas sem limite | `src/pages/categories/CategoriesPage.tsx:329` | M |
| EST.CAT2 | 375 | Título encosta no botão "Nova Categoria" (vão 0) | `src/pages/categories/CategoriesPage.tsx:201` | M |
| EST.CAT3 | vazio | Só texto | G6 | M |
| EST.CAT4 | todas | Nome a 20 px (outras listas 16) | `src/pages/categories/CategoriesPage.tsx:337`, `src/index.css:547` | B |

**/armazens**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.ARM1 | todas | ", São Paulo/SP": vírgula órfã sem endereço | `src/pages/warehouses/WarehousesPage.tsx:423` | M |
| EST.ARM2 | extremo | Ícones esmagados | `src/pages/warehouses/WarehousesPage.tsx:374`, `src/pages/warehouses/WarehousesPage.tsx:422` | M |
| EST.ARM3 | 1920 | 2 cartões de ~770 px com ~200 px de conteúdo | `src/pages/warehouses/WarehousesPage.tsx:368` | M |
| EST.ARM4 | 375 | Subtítulo em 3 linhas espremido ao lado do botão | `src/pages/warehouses/WarehousesPage.tsx:225` | M |
| EST.ARM5 | vazio | Só texto | G6 | M |

**/armazens/:id**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.ARD1 | 1366/1920 | 5 KPIs em 4 colunas: "Lotes" sozinho, 3/4 da linha vazios | `src/pages/warehouses/WarehouseDetailPage.tsx:236` | M |
| EST.ARD2 | todas | "ATIVO" na altura do link de volta, longe do nome e na cor de botão | `src/pages/warehouses/WarehouseDetailPage.tsx:171`, `src/pages/warehouses/WarehouseDetailPage.tsx:188` | M |
| EST.ARD3 | 375 extremo | Ícone esmagado; 2ª linha do endereço desalinhada | `src/pages/warehouses/WarehouseDetailPage.tsx:183`, `src/pages/warehouses/WarehouseDetailPage.tsx:200`, `src/pages/warehouses/WarehouseDetailPage.tsx:203` | M |
| EST.ARD4 | 375 extremo | "AGUARDANDO TRANSPORTE" quebra e empurra o número do pedido | `src/pages/warehouses/WarehouseDetailPage.tsx:300` | M |
| EST.ARD5 | todas | A linha do pedido é link, mas nada indica | `src/pages/warehouses/WarehouseDetailPage.tsx:297` | B |

**/etiquetas**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.ETI1 | escuro | Prévia ilegível: texto claro do tema sobre papel branco | `src/components/etiquetas/EtiquetaPreview.tsx:116`, `src/components/etiquetas/EtiquetaPreview.tsx:174`, `src/components/etiquetas/EtiquetaPreview.tsx:38` | A |
| EST.ETI2 | 375 extremo | Grade estoura até 312 px além da tela; "Imprimir" fora da vista | `src/pages/Etiquetas.tsx:312` | A |
| EST.ETI3 | 1366 | "Baixar PDF" e "Imprimir" abaixo da dobra | `src/pages/Etiquetas.tsx:498` | M |
| EST.ETI4 | todas | Linha destacada (prévia) com caixa vazia; sem seleção, imprime a destacada sem avisar | `src/pages/Etiquetas.tsx:368`, `src/pages/Etiquetas.tsx:373`, `src/pages/Etiquetas.tsx:211` | M |
| EST.ETI5 | vazio | "Imprimir" parece ativo com 0 registros; o clique só devolve erro | `src/pages/Etiquetas.tsx:503`, `src/pages/Etiquetas.tsx:515`, `src/pages/Etiquetas.tsx:213` | M |
| EST.ETI6 | 1366/1920 | Lista acaba 194 px antes da coluna direita e corta o último item | `src/pages/Etiquetas.tsx:350` | M |
| EST.ETI7 | vazio | "Nenhum registro encontrado" sem orientação | `src/pages/Etiquetas.tsx:361` | B |
| EST.ETI8 | todas | "Selecionar todos" 36 px ao lado da busca de 40 | `src/pages/Etiquetas.tsx:333` | B |

**/enderecamento**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.END1 | todas | Vazio abaixo: 310 px (1366), 622 (1920), 162 (375); nada diz o que vai aparecer | `src/pages/EndereçamentoAutomatico.tsx:280` | M |
| EST.END2 | sem posição livre (por código) | O cálculo termina e a tela não muda nem avisa | `src/pages/EndereçamentoAutomatico.tsx:93`, `src/pages/EndereçamentoAutomatico.tsx:177`, `src/pages/EndereçamentoAutomatico.tsx:280` | A |
| EST.END3 | todas | Botão parece ativo sem produto; o erro só vem depois do clique | `src/pages/EndereçamentoAutomatico.tsx:253`, `src/pages/EndereçamentoAutomatico.tsx:86` | M |
| EST.END4 | 1366/1920 | Botão tão largo quanto os campos (~325 / ~495 px) | `src/pages/EndereçamentoAutomatico.tsx:253` | B |

**/curva-abc**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.ABC1 | 375 | Abas se sobrepõem ("Análise Detalhada" sobre "Lista de Produtos") | `src/features/analytics/pages/ABCAnalysisPage.tsx:112`, `src/components/ui/tabs.tsx:30` | A |
| EST.ABC2 | escuro | Eixos do Pareto quase ilegíveis e grade clara demais | `src/components/analytics/abc/ABCCharts.tsx:122` | A |
| EST.ABC3 | todas | Texto mostra nome de tabela: "produtos.curva_abc" | `src/features/analytics/pages/ABCAnalysisPage.tsx:75` | M |
| EST.ABC4 | 1366 | "Atualizar" cai para uma linha só dele | `src/features/analytics/pages/ABCAnalysisPage.tsx:70` | M |
| EST.ABC5 | extremo | Eixo Y cortado ("000000"); eixo X repete "SKU-EXTR" | `src/components/analytics/abc/ABCCharts.tsx:124`, `src/components/analytics/abc/ABCCharts.tsx:75` | M |
| EST.ABC6 | vazio | Distribuição em branco e Pareto só com a grade | `src/components/analytics/abc/ABCCharts.tsx:89`, `src/components/analytics/abc/ABCCharts.tsx:118` | M |
| EST.ABC7 | todas | "58.3%" com ponto; barras das curvas todas laranja | `src/components/analytics/abc/ABCCharts.tsx:164`, `src/components/analytics/abc/ABCCharts.tsx:162` | B |
| EST.ABC8 | todas | Legenda/rótulos a 16 px (outros gráficos 11) | `src/components/analytics/abc/ABCCharts.tsx:100`, `src/components/analytics/abc/ABCCharts.tsx:107` | B |

**/previsao-demanda**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| EST.PRE1 | 375 | Subtítulo em 7 linhas colado no botão "Análise Global IA" (vão 0) | `src/features/analytics/pages/DemandForecastPage.tsx:303` | M |
| EST.PRE2 | todas | Vazio abaixo: 396 px (1366), 744 (1920), 268 (375); nada diz o que vai aparecer | `src/features/analytics/pages/DemandForecastPage.tsx:355` | M |
| EST.PRE3 | todas | Mesma explicação duas vezes | `src/features/analytics/pages/DemandForecastPage.tsx:308`, `src/features/analytics/pages/DemandForecastPage.tsx:346` | B |
| EST.PRE4 | todas | Seletor sem rótulo visível | `src/features/analytics/pages/DemandForecastPage.tsx:329` | B |

### Fluxo e aprovação (124 achados: 21 A, 76 M, 27 B)

**/ondas**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.ON1 | todas | "Nova onda" e "Exportar" não aparecem (ref. a11y.md item 1). Extra da rota: só o ramo de carregamento passa a ação; a tela carregada nem passa | `src/pages/Ondas.tsx:329`, `src/pages/Ondas.tsx:363` | A |
| FLU.ON2 | 375 normal/extremo | código quebra em 3 linhas ("OND-/2026-/0001"), selo em 2, zona/rota em 3; botões passam da borda | `src/pages/Ondas.tsx:510`, `src/pages/Ondas.tsx:511` | A |
| FLU.ON3 | 1366/375 | 1ª onda em y≈598 (1 card inteiro na dobra) e y≈1000 em 375: 4 cards + 2 gráficos de 200 px na frente | `src/pages/Ondas.tsx:427`, `src/components/charts/OndasCharts.tsx:77`, `src/components/charts/OndasCharts.tsx:104` | M |
| FLU.ON4 | todas | legenda mostra chave crua "em_andamento", 11 px, na cor da fatia | `src/components/charts/OndasCharts.tsx:40`, `src/components/charts/OndasCharts.tsx:94` | M |
| FLU.ON5 | todas | nenhuma primária: Otimizar, Iniciar, Atualizar e Concluir têm o mesmo peso | `src/pages/Ondas.tsx:560`, `src/pages/Ondas.tsx:579` | M |
| FLU.ON6 | 1366 extremo | botões empilham em até 3 linhas à direita | `src/pages/Ondas.tsx:540` | M |
| FLU.ON7 | todas | Cancelar onda age sem confirmar (ref. estados.md:277) | `src/pages/Ondas.tsx:593` | M |
| FLU.ON8 | 375 | busca cortada ("Buscar or"); "Planejar" sem rótulo visível | `src/pages/Ondas.tsx:430`, `src/pages/Ondas.tsx:450`, `src/pages/Ondas.tsx:474` | M |
| FLU.ON9 | vazio | "Nenhuma onda encontrada" sem próximo passo | `src/pages/Ondas.tsx:483` | B |
| FLU.ON10 | normal | "Cancelada" e "Urgente" têm o mesmo vermelho lado a lado | `src/pages/Ondas.tsx:514`, `src/pages/Ondas.tsx:519` | B |

**/tarefas**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.TA1 | todas | Iniciar/Concluir sai do cartão e fica sob a coluna vizinha (em 375, na borda) | `src/components/tarefas/TarefaCard.tsx:45`, `src/components/tarefas/TarefaCard.tsx:46`, `src/components/tarefas/TarefaCard.tsx:108`, `src/components/ui/kanban/KanbanBoard.tsx:56` | A |
| FLU.TA2 | todas | botões só com ícone, sem nome (ref. a11y, fase0) | `src/components/tarefas/TarefaCard.tsx:110` | M |
| FLU.TA3 | todas | mesmo erro de operadores repetido em cada cartão, 4 linhas + botão | `src/components/tarefas/AtribuirOperadorSelect.tsx:49` | M |
| FLU.TA4 | 1366/1920 | 1366 mostra 3 colunas e "CO" da 4ª; 1920 sobra ≈280 px à direita | `src/components/ui/kanban/KanbanBoard.tsx:56` | M |
| FLU.TA5 | vazio | 4 colunas em branco de 500 px, sem mensagem | `src/components/ui/kanban/KanbanBoard.tsx:50`, `src/components/ui/kanban/KanbanBoard.tsx:70` | M |
| FLU.TA6 | normal | total 24, colunas somam 15: bloqueada, cancelada e atrasada não aparecem no quadro | `src/pages/GestaoTarefas.tsx:188` | M |
| FLU.TA7 | escuro | selos cinza e azul quase ilegíveis | `src/types/tarefas.ts:24` | M |
| FLU.TA8 | todas | título em 16 px; selo de status repete o nome da coluna | `src/components/tarefas/TarefaCard.tsx:63`, `src/components/tarefas/TarefaCard.tsx:47` | B |
| FLU.TA9 | 375 | 1º cartão em y≈643; ícone da aba Dashboard espremido a ≈4 px | `src/pages/GestaoTarefas.tsx:182` | B |

**/romaneios**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.RO1 | 1366/375 | lista com as ações começa em y≈1414 (375: ≈2650), depois de conferência, 4 cards e gráficos | `src/pages/Romaneios.tsx:413`, `src/pages/Romaneios.tsx:422`, `src/pages/Romaneios.tsx:475`, `src/features/shipping/components/VolumeChecklist.tsx:76` | A |
| FLU.RO2 | todas | selo "RASCUNHO" ilegível, branco sobre cinza claro, 1,10 (ref. cor.md:175) | `src/pages/Romaneios.tsx:82`, `src/pages/Romaneios.tsx:577` | A |
| FLU.RO3 | escuro | textos `text-slate-900/700` e fundo `bg-white` fixos (ref. cor.md). NÃO VERIFICADO VISUALMENTE abaixo da dobra | `src/pages/Romaneios.tsx:427`, `src/pages/Romaneios.tsx:477`, `src/pages/Romaneios.tsx:588`, `src/pages/Romaneios.tsx:612` | A |
| FLU.RO4 | todas | halo laranja do evento atual cobre a linha inteira, por cima do texto, e pulsa | `src/features/shipping/components/ExpedicaoTimeline.tsx:120`, `src/features/shipping/components/ExpedicaoTimeline.tsx:106` | M |
| FLU.RO5 | 1366/375 | selo de data em 2 linhas vaza da pílula de 20 px; botão invisível toma 24 px e não faz nada | `src/features/shipping/components/ExpedicaoTimeline.tsx:133`, `src/features/shipping/components/ExpedicaoTimeline.tsx:139` | M |
| FLU.RO6 | extremo | evento com 9 linhas; coluna direita bem maior que a esquerda (112 px já no normal) | `src/features/shipping/components/ExpedicaoTimeline.tsx:153` | M |
| FLU.RO7 | todas | duas buscas com o mesmo "Filtrar romaneios..."; uma só filtra a conferência | `src/features/shipping/components/VolumeChecklist.tsx:61`, `src/pages/Romaneios.tsx:483` | M |
| FLU.RO8 | todas | linha da conferência reage ao mouse e não abre nada | `src/features/shipping/components/VolumeChecklist.tsx:93` | B |
| FLU.RO9 | vazio | "Nenhum romaneio atende aos filtros" sem filtro aplicado | `src/pages/Romaneios.tsx:538` | M |
| FLU.RO10 | 375 | busca vira só ícone, Select "Todos..", "Filtros Salvos" encosta na borda | `src/pages/Romaneios.tsx:478`, `src/pages/Romaneios.tsx:490` | M |
| FLU.RO11 | todas | filtro diz "Finalizado", selo diz "Entregue"; faltam Parcial e Cancelado; legenda "em_transito" crua | `src/pages/Romaneios.tsx:499`, `src/pages/Romaneios.tsx:90`, `src/components/charts/RomaneiosCharts.tsx:25` | M |
| FLU.RO12 | todas | duas cores de primária: verde em Confirmar, laranja em Iniciar Rota | `src/pages/Romaneios.tsx:623` | M |
| FLU.RO13 | 375 extremo | código em 2 linhas colado ao selo, selo vaza de 16 px | `src/features/shipping/components/VolumeChecklist.tsx:102`, `src/features/shipping/components/VolumeChecklist.tsx:106` | M |
| FLU.RO14 | 375 | 4 cards empilhados, ≈100 px cada | `src/pages/Romaneios.tsx:422` | B |

**/kanban**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.KA1 | 1366/1920 | 7 etapas, visíveis 3 e parte da 4ª (1920: 5 e parte); "Divergência" (6 lotes) fica fora, sem barra visível | `src/components/kanban/KanbanColumn.tsx:21`, `src/pages/KanbanPipeline.tsx:83` | M |
| FLU.KA2 | 1366/375 | resumo repete a contagem das colunas e gasta 2 linhas (375: 4 linhas, ≈130 px) | `src/pages/KanbanPipeline.tsx:60` | M |
| FLU.KA3 | 1366 | coluna termina em y≈788, passa dos 768: rolagem dupla | `src/components/kanban/KanbanColumn.tsx:22` | M |
| FLU.KA4 | extremo | selo do fornecedor em 3 linhas; código e produto cortados sem dica | `src/components/kanban/LoteCard.tsx:63`, `src/components/kanban/LoteCard.tsx:41` | M |
| FLU.KA5 | todas | descrição da coluna e selos em 10 px | `src/components/kanban/KanbanColumn.tsx:33`, `src/components/kanban/LoteCard.tsx:63` | B |
| FLU.KA6 | todas | três nomes: "Pipeline de Materiais", "Logística Kanban", "Kanban Pipeline" | `src/pages/KanbanPipeline.tsx:29`, `src/pages/KanbanPipeline.tsx:37` | B |
| FLU.KA7 | vazio | só "Nenhum lote" em 7 colunas, sem orientação | `src/components/kanban/KanbanColumn.tsx:38` | B |

**/pedidos**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.PE1 | 375 todos | "Novo Pedido" cortado em 28 px; título em 3 linhas, subtítulo em 4 | `src/pages/orders/OrdersPage.tsx:197` | A |
| FLU.PE2 | todas | prioridade 2 ("Alta") aparece como "URGENTE" vermelho | `src/pages/orders/OrdersPage.tsx:263`, `src/pages/orders/OrdersPage.tsx:360` | M |
| FLU.PE3 | todas | "Gerenciar" com 10 px e 24 px de altura; cartão não é clicável | `src/pages/orders/OrdersPage.tsx:293` | M |
| FLU.PE4 | todas | 9 e 10 px em selo, data e itens; "3ITENS" colado | `src/pages/orders/OrdersPage.tsx:264`, `src/pages/orders/OrdersPage.tsx:275`, `src/pages/orders/OrdersPage.tsx:288` | M |
| FLU.PE5 | 1366/1920 | 6 etapas, 3 e parte visíveis (1920: 4 e parte) | `src/components/ui/kanban/KanbanBoard.tsx:56` | M |
| FLU.PE6 | extremo | ícone do cliente encolhe a ≈4 px | `src/pages/orders/OrdersPage.tsx:272` | B |
| FLU.PE7 | todas | data sem rótulo é a de criação; coluna "Picking" em inglês, detalhe diz "Em separação" | `src/pages/orders/OrdersPage.tsx:278`, `src/pages/orders/OrdersPage.tsx:67` | B |

**/pedidos/:id**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.PD1 | 375 | "Iniciar embalagem" cortado em 59 px; status e prioridade totalmente fora da tela | `src/pages/orders/OrderDetailPage.tsx:169` | A |
| FLU.PD2 | todas | status, o dado principal, é selo de 10 px depois dos botões | `src/pages/orders/OrderDetailPage.tsx:180` | M |
| FLU.PD3 | todas | "Prioridade 3" cru; na lista é "Urgente" | `src/pages/orders/OrderDetailPage.tsx:182` | M |
| FLU.PD4 | todas | "3 / 3 un." sem rótulo, em cinza; em 375 cai para a linha de baixo | `src/pages/orders/OrderDetailPage.tsx:262`, `src/pages/orders/OrderDetailPage.tsx:264`, `src/pages/orders/OrderDetailPage.tsx:268` | M |
| FLU.PD5 | extremo | ícones encolhem a ≈4 px | `src/pages/orders/OrderDetailPage.tsx:161`, `src/pages/orders/OrderDetailPage.tsx:194`, `src/pages/orders/OrderDetailPage.tsx:215`, `src/pages/orders/OrderDetailPage.tsx:219` | B |
| FLU.PD6 | sem prazo | "Prometido para —" | `src/pages/orders/OrderDetailPage.tsx:216` | B |
| FLU.PD7 | todas | conteúdo 8 px deslocado da lista | `src/pages/orders/OrderDetailPage.tsx:148` | B |

**/pedidos-compra**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.PC1 | 375 | só Número, Fornecedor e Status cabem; Total e todos os botões ficam à direita, sem indício de rolagem | `src/components/compras/PedidosCompraTabela.tsx:53`, `src/components/compras/PedidosCompraTabela.tsx:77`, `src/components/ui/table.tsx:7` | A |
| FLU.PC2 | todas | "Cancelar pedido" age no clique, sem confirmar; cancelado é final | `src/components/compras/PedidosCompraTabela.tsx:84`, `src/services/comprasService.ts:51` | A |
| FLU.PC3 | 1366 extremo | botões empilham com borda direita desalinhada em 8 px e sem espaço entre si | `src/components/compras/PedidosCompraTabela.tsx:77` | M |
| FLU.PC4 | 375 | código em 3 linhas, linha de 125 px | `src/pages/PedidosCompra.tsx:59` | M |
| FLU.PC5 | 1366 | 6 linhas na dobra (meta 8); 1ª em y=330, linha de 69 px | `src/components/ui/table.tsx:78` | M |
| FLU.PC6 | todas | até 15 primárias visíveis (181 no extremo) disputam com "Novo pedido" | `src/pages/PedidosCompra.tsx:82` | M |
| FLU.PC7 | todas | "RECEBIDO" usa o laranja dos botões e parece ação | `src/pages/PedidosCompra.tsx:23` | M |
| FLU.PC8 | todas | total sem dígitos alinhados; "0 item(ns)" | `src/pages/PedidosCompra.tsx:74`, `src/i18n/locales/pt-BR.json:1002` | B |
| FLU.PC9 | todas | "Novo pedido" com 48 px e espaço duplo no ícone | `src/pages/PedidosCompra.tsx:62` | B |

**/ajustes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.AJ1 | 375 | Status e Aprovar/Rejeitar ficam fora da área visível, sem indício de rolagem | `src/pages/AjustesEstoque.tsx:445`, `src/pages/AjustesEstoque.tsx:475` | A |
| FLU.AJ2 | todas | quem aprova não consegue abrir o detalhe: o olho só existe quando NÃO está pendente. Observação e quantidade anterior/nova só estão no detalhe | `src/pages/AjustesEstoque.tsx:477`, `src/pages/AjustesEstoque.tsx:504` | A |
| FLU.AJ3 | todas | Aprovar e Rejeitar: ícones de 16 px, vizinhos, 4 px entre si | `src/pages/AjustesEstoque.tsx:478` | M |
| FLU.AJ4 | 1366 | 5 linhas na dobra (meta 8); 1ª em y=337, linha de 73 px | `src/pages/AjustesEstoque.tsx:418`, `src/components/ui/table.tsx:78` | M |
| FLU.AJ5 | 375 extremo | produto em 11 linhas, linha de 310 px | `src/pages/AjustesEstoque.tsx:457` | M |
| FLU.AJ6 | todas | diferença à esquerda, sem dígitos alinhados | `src/pages/AjustesEstoque.tsx:443`, `src/pages/AjustesEstoque.tsx:467` | M |
| FLU.AJ7 | todas | motivo cru: "Correcao", "Inventario" | `src/pages/AjustesEstoque.tsx:474` | M |
| FLU.AJ8 | todas | lote em 10 px; data sem ano, em 2 linhas no extremo | `src/pages/AjustesEstoque.tsx:460`, `src/pages/AjustesEstoque.tsx:452` | B |
| FLU.AJ9 | 375 vazio | mensagem centrada na tabela larga, encosta na borda direita | `src/pages/AjustesEstoque.tsx:519` | B |
| FLU.AJ10 | todas | título do cartão 8 px à direita da 1ª coluna | `src/pages/AjustesEstoque.tsx:419`, `src/components/ui/table.tsx:64` | B |

**/aprovacoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.AP1 | 375 todos | "Rejeitar" cortado em 60 px em todos os cartões | `src/pages/AprovacaoMovimentacoes.tsx:182`, `src/pages/AprovacaoMovimentacoes.tsx:216` | A |
| FLU.AP2 | 375 todos | abas "Rejeitadas" e "Canceladas" fora da tela, sem como chegar | `src/pages/AprovacaoMovimentacoes.tsx:140`, `src/components/ui/tabs.tsx:15` | A |
| FLU.AP3 | todas | decide-se sem ver produto nem solicitante (ref. fase0.md:83) | `src/pages/AprovacaoMovimentacoes.tsx:182`, `src/pages/AprovacaoMovimentacoes.tsx:34` | A |
| FLU.AP4 | 375 | título em 3 linhas colado ao contador, que quebra e sai da tela | `src/pages/AprovacaoMovimentacoes.tsx:116` | M |
| FLU.AP5 | todas | contadores "0" verde e "0" vermelho sem rótulo, repetem as abas | `src/pages/AprovacaoMovimentacoes.tsx:128` | M |
| FLU.AP6 | todas | Rejeitar sem confirmação (ref. estados.md:279) | `src/pages/AprovacaoMovimentacoes.tsx:239` | M |
| FLU.AP7 | 1366 | 2 cartões inteiros na dobra; campo de 64 px sempre aberto dita a altura | `src/pages/AprovacaoMovimentacoes.tsx:217` | M |
| FLU.AP8 | todas | motivo, o que explica a decisão, em 12 px cinza | `src/pages/AprovacaoMovimentacoes.tsx:203` | M |
| FLU.AP9 | 375 | campo com letra de 12 px: iPhone aproxima a tela ao tocar | `src/pages/AprovacaoMovimentacoes.tsx:220` | M |
| FLU.AP10 | abas vazias | "Nenhuma movimentação em_analise" (código, NÃO VERIFICADO VISUALMENTE) | `src/pages/AprovacaoMovimentacoes.tsx:165` | B |

**/inventario**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.IN1 | 375 | "Ver Detalhes", "Continuar" e "Iniciar" saem do cartão; até 26 px além da tela (42 no extremo) | `src/components/inventario/CicloCard.tsx:63`, `src/components/inventario/CicloCard.tsx:64`, `src/components/inventario/CicloCard.tsx:124` | A |
| FLU.IN2 | 375/1366 extremo | nome em 3 ou 4 linhas com selo boiando no meio; "EM ANDAMENTO" em 2 linhas | `src/components/inventario/CicloCard.tsx:65`, `src/components/inventario/CicloCard.tsx:67` | M |
| FLU.IN3 | todas | caixa de seleção surge sobre o texto ao passar o mouse e a única ação responde "Ação não permitida" (hover NÃO VERIFICADO VISUALMENTE) | `src/features/inventory/pages/InventarioCiclico.tsx:172`, `src/features/inventory/pages/InventarioCiclico.tsx:130` | M |
| FLU.IN4 | 1366 | 1º ciclo em y≈439; 1 inteiro e o 2º parcial | `src/components/inventario/CicloCard.tsx:62` | M |
| FLU.IN5 | 375 | valor de 6 caracteres ("208.5%", igual a "100.0%") invade o respiro e fica a ≈5 px da borda; no extremo sai do cartão | `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx:53`, `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx:57`, `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx:59` | M |
| FLU.IN6 | todas | ciclo cancelado existe e não está no filtro | `src/features/inventory/components/cyclic/InventoryFilters.tsx:41` | B |
| FLU.IN7 | todas | "Iniciar" é primário e "Continuar" (trabalho em curso) é outline | `src/components/inventario/CicloCard.tsx:133` | M |
| FLU.IN8 | vazio | "Nenhum ciclo encontrado" sem próximo passo | `src/features/inventory/pages/InventarioCiclico.tsx:164` | B |
| FLU.IN9 | todas | mesmo título "Controle de Inventário" de /inventory; a trilha diz "Inventário Cíclico" | `src/features/inventory/pages/InventarioCiclico.tsx:116`, `src/features/inventory/pages/InventoryPage.tsx:42` | M |

**/inventario/:id**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.IC1 | todas | **a tela recarrega sem parar**, alternando lista e spinner. 1366 escuro: medição com 174 textos e 2594 px, foto seguinte só com spinner; 1366 normal: foto com 12 itens, página inteira só com spinner. O campo é desmontado enquanto se digita | `src/hooks/useInventarioCiclico/index.ts:363`, `src/hooks/useInventarioCiclico/index.ts:89`, `src/hooks/useInventarioCiclico/index.ts:91`, `src/hooks/useInventarioCiclico/index.ts:76` | A |
| FLU.IC2 | todas | o item aparece como código interno (UUID), nunca pelo nome | `src/pages/InventarioCicloDetalhe.tsx:269`, `src/hooks/useInventarioCiclico/utils.ts:27` | A |
| FLU.IC3 | todas | não mostra a posição a contar (ref. fase0.md:86) | `src/pages/InventarioCicloDetalhe.tsx:268` | A |
| FLU.IC4 | todas | coluna de 768 px centrada, sobram 175 px por lado a 1366 e 452 a 1920 | `src/pages/InventarioCicloDetalhe.tsx:202` | B |
| FLU.IC5 | 1366 | 4 itens na dobra, 107 px cada; campo de 32 px, botão de 36 px | `src/pages/InventarioCicloDetalhe.tsx:266`, `src/pages/InventarioCicloDetalhe.tsx:287`, `src/pages/InventarioCicloDetalhe.tsx:299` | M |
| FLU.IC6 | 375 (código) | campo de 32 px, abaixo dos 44 de toque, sem teclado numérico forçado | `src/pages/InventarioCicloDetalhe.tsx:285` | M |
| FLU.IC7 | todas | "Sistema: 3 un." ao lado do campo induz a repetir o saldo | `src/pages/InventarioCicloDetalhe.tsx:271` | M |
| FLU.IC8 | todas | Cancelar Ciclo sem confirmação (ref. estados.md:278), com a largura e a posição de Finalizar | `src/pages/InventarioCicloDetalhe.tsx:385` | M |
| FLU.IC9 | todas | seta Voltar leva a /inventory, não a /inventario, de onde se veio | `src/pages/InventarioCicloDetalhe.tsx:208` | M |
| FLU.IC10 | todas | textos sem acento: "Posicoes Pendentes", "posicao atribuida" (ref. textos.md:140) | `src/pages/InventarioCicloDetalhe.tsx:216`, `src/pages/InventarioCicloDetalhe.tsx:234`, `src/pages/InventarioCicloDetalhe.tsx:258` | B |

**/inventory**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.IV1 | 1366 | nenhum item da lista na dobra: cabeçalho em y≈671, 1ª linha em y≈787 | `src/features/inventory/components/inventory-page/InventoryStats.tsx:17`, `src/features/inventory/components/inventory-page/InventoryStats.tsx:18`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx:17`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx:19` | M |
| FLU.IV2 | 375 | título da lista em 4 linhas e subtítulo em 5, coluna de ≈64 px; filtro encosta na borda | `src/features/inventory/components/inventory-page/InventorySessionList.tsx:52`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx:65` | M |
| FLU.IV3 | 375 | atalhos com ≈285 px de altura cada, texto em 8 linhas; lista só em y≈1540 | `src/features/inventory/components/inventory-page/InventoryActionCards.tsx:17` | M |
| FLU.IV4 | todas | "Nova Contagem" só abre outra tela, igual ao card abaixo | `src/features/inventory/pages/InventoryPage.tsx:69`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx:12` | M |
| FLU.IV5 | todas | esperado e contado, o dado da linha, em 10 px caixa alta | `src/features/inventory/components/inventory-page/InventorySessionList.tsx:121`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx:125` | M |
| FLU.IV6 | 375/toque | seta "Ver detalhes" só aparece com mouse; no celular não há caminho visível, e ela reserva 48 px | `src/features/inventory/components/inventory-page/InventorySessionList.tsx:147` | M |
| FLU.IV7 | todas | filtro alterna no clique e não mostra as opções | `src/features/inventory/pages/InventoryPage.tsx:70` | M |
| FLU.IV8 | vazio | acuracidade "0.0%" em destaque quando não há contagem | `src/features/inventory/components/inventory-page/InventoryStats.tsx:34` | M |
| FLU.IV9 | vazio | "Nenhum item encontrado" sem próximo passo | `src/features/inventory/components/inventory-page/InventorySessionList.tsx:91` | B |
| FLU.IV10 | 375 | ícone da linha espremido; raio para "certo" não comunica | `src/features/inventory/components/inventory-page/InventorySessionList.tsx:106`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx:113` | B |

**/inventory/movements**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| FLU.MV1 | 375 normal/extremo | descrição e produto somem (largura zero) e a quantidade fica escrita por cima da posição: não se lê o que se moveu | `src/pages/inventory/StockMovementsPage.tsx:327`, `src/pages/inventory/StockMovementsPage.tsx:343`, `src/pages/inventory/StockMovementsPage.tsx:361` | A |
| FLU.MV2 | todas | "SEPARACAO" tem seta de saída vermelha e quantidade "+225"; recebimento tem seta verde e número laranja | `src/pages/inventory/StockMovementsPage.tsx:406`, `src/pages/inventory/StockMovementsPage.tsx:133` | A |
| FLU.MV3 | detalhe | textos corrompidos no arquivo: "Movimenta??o", "Sem posi??o", "Sem descri??o" (código, NÃO VERIFICADO VISUALMENTE) | `src/pages/inventory/StockMovementsPage.tsx:452`, `src/pages/inventory/StockMovementsPage.tsx:481`, `src/pages/inventory/StockMovementsPage.tsx:493` | M |
| FLU.MV4 | 1366 | título em 2 linhas, controles em 2 linhas, primária na 2ª; 1ª linha em y≈432 e só 2 inteiras | `src/pages/inventory/StockMovementsPage.tsx:144`, `src/pages/inventory/StockMovementsPage.tsx:155` | M |
| FLU.MV5 | 1366/1920 | linhas de ≈110 px mais 16 de intervalo; a 1920 cabem 5 | `src/pages/inventory/StockMovementsPage.tsx:278`, `src/pages/inventory/StockMovementsPage.tsx:315`, `src/pages/inventory/StockMovementsPage.tsx:327` | M |
| FLU.MV6 | todas | filtro de período mostra "Todo...", mesmo a 1920 | `src/pages/inventory/StockMovementsPage.tsx:186` | M |
| FLU.MV7 | todas | data e operador, essenciais em auditoria, em 10 px a 60%; selo em 9 px | `src/pages/inventory/StockMovementsPage.tsx:389`, `src/pages/inventory/StockMovementsPage.tsx:395`, `src/pages/inventory/StockMovementsPage.tsx:350` | M |
| FLU.MV8 | todas | título da linha é o motivo; o produto vem menor e apagado | `src/pages/inventory/StockMovementsPage.tsx:344`, `src/pages/inventory/StockMovementsPage.tsx:362` | M |
| FLU.MV9 | toque | "Ver detalhes" só aparece com mouse | `src/pages/inventory/StockMovementsPage.tsx:427` | M |
| FLU.MV10 | vazio | "Tente ajustar seus filtros" sem filtro aplicado | `src/pages/inventory/StockMovementsPage.tsx:305` | M |
| FLU.MV11 | 375 | 1ª linha em y≈655; cabeçalho da linha do tempo quebra em 6 linhas | `src/pages/inventory/StockMovementsPage.tsx:232` | M |
| FLU.MV12 | todas | quatro nomes: "Fluxo de Movimentações", "Histórico Operacional", "Histórico de Fluxo", "Movimentação" | `src/pages/inventory/StockMovementsPage.tsx:141`, `src/pages/inventory/StockMovementsPage.tsx:147`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx:52` | B |

### Painéis (114 achados: 19 A, 69 M, 26 B)

**/dashboard — src/pages/Dashboard.tsx**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.DSH-01 | todas; evidente no vazio | Com todos os KPIs em 0 o cartão afirma "Lead Time médio está 12% melhor que no mês passado"; em rodízio afirma "A IA prevê um aumento de 15% nas entradas". São textos fixos, não cálculo | `src/components/dashboard/DynamicAIInsights.tsx:73`, `src/components/dashboard/DynamicAIInsights.tsx:83` | A |
| PAI.DSH-02 | extremo 1366/375/1920 | "Fluxo Operacional" (5308641927 / 518518…) estoura o card, some o sparkline e em 1366 invade a coluna do feed | `src/components/dashboard/DashboardKPIs.tsx:117`, `src/components/dashboard/DashboardKPIs.tsx:126`, `src/components/dashboard/DashboardKPIs.tsx:132`, `src/components/dashboard/DashboardKPIs.tsx:141` | A |
| PAI.DSH-03 | extremo 1366/375/1920 | Rótulos do eixo Y de "Ocupação por porta-palete" sobrepostos e ilegíveis | `src/components/dashboard/DashboardCharts.tsx:96`, `src/components/dashboard/DashboardCharts.tsx:91` | A |
| PAI.DSH-04 | todas, conexão caída | Bolinha verde pulsando em "Tempo Real" enquanto o selo do topo diz "Desconectado" | `src/pages/Dashboard.tsx:204`, `src/pages/Dashboard.tsx:160` | M |
| PAI.DSH-05 | 1366/1920 | Os 2 atalhos (Busca Global ⌘K, Auditoria ⌘L) têm hover e cara de botão, mas não clicam | `src/pages/Dashboard.tsx:242`, `src/pages/Dashboard.tsx:251` | M |
| PAI.DSH-06 | 1366 e 375 | Pontinhos do carrossel encostam/sobrepõem o topo dos KPIs | `src/components/dashboard/DynamicAIInsights.tsx:162`, `src/pages/Dashboard.tsx:171` | M |
| PAI.DSH-07 | 375 | Selo "Fluxo/Performance" sobre "SMART INTELLIGENCE"; título em 2 linhas | `src/components/dashboard/DynamicAIInsights.tsx:125`, `src/components/dashboard/DynamicAIInsights.tsx:137` | M |
| PAI.DSH-08 | extremo 1366/375 | "Parados +30D": "987.654… kg" cortado na borda do card | `src/components/dashboard/DashboardKPIs.tsx:229`, `src/components/dashboard/DashboardKPIs.tsx:187` | M |
| PAI.DSH-09 | 375 | "Alerta de baixo giro" empilha cards de ~125 px, um por item, e empurra o feed para muito abaixo | `src/components/dashboard/DashboardCharts.tsx:256`, `src/components/dashboard/DashboardCharts.tsx:262` | M |
| PAI.DSH-10 | todas | Números sem formato pt-BR: "0.13 dias", contagens sem milhar | `src/components/dashboard/DashboardKPIs.tsx:67`, `src/components/dashboard/DashboardCharts.tsx:115` | M |
| PAI.DSH-11 | extremo | Feed repete rótulo longo em 4 linhas por item | `src/components/dashboard/DashboardActivityFeed.tsx:71`, `src/components/dashboard/DashboardActivityFeed.tsx:84` | B |
| PAI.DSH-12 | todas | Inglês/jargão: "Live Connect", "Update:", "Atalhos de Elite", ação crua "CREATE/UPDATE" | `src/pages/Dashboard.tsx:160`, `src/pages/Dashboard.tsx:164`, `src/pages/Dashboard.tsx:233`, `src/components/dashboard/DashboardActivityFeed.tsx:82` | B |
| PAI.DSH-13 | todas | Ajuda do KPI só aparece no hover e o ícone tem 12 px (alvo < 24); no toque não existe | `src/components/dashboard/DashboardKPIs.tsx:191`, `src/components/dashboard/DashboardKPIs.tsx:199` | B |

**/monitor — OM**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.MON-01 | 1366, 1920x, 375x com lotes parados | O card em alerta inteiro esmaece no pulso: o dado que pede atenção é o menos legível (contraste medido 2,25) | `src/features/analytics/pages/OperationalMonitorPage.tsx:79` | M |
| PAI.MON-02 | vazio | Sem nenhum picking ou triagem no dia, mostra Acuracidade 100% / 100% | `src/features/analytics/hooks/useOperationalLive.ts:190`, `src/features/analytics/hooks/useOperationalLive.ts:194` | A |
| PAI.MON-03 | desconectado | "Atualizado em tempo real" ao lado de "Offline"; a hora é a da renderização, não a do dado | `src/features/analytics/pages/OperationalMonitorPage.tsx:215`, `src/features/analytics/pages/OperationalMonitorPage.tsx:218` | M |
| PAI.MON-04 | extremo | Pendentes, Em execução e Concluídas ficam todas em 100% de barra | `src/features/analytics/pages/OperationalMonitorPage.tsx:378` | M |
| PAI.MON-05 | todas | Cor do feed é por tipo: "picking com erro" fica verde, "triagem reprovada" fica azul | `src/features/analytics/pages/OperationalMonitorPage.tsx:159` | M |
| PAI.MON-06 | 1366/375 | Horas de dias diferentes sem data no feed | `src/features/analytics/pages/OperationalMonitorPage.tsx:175` | M |
| PAI.MON-07 | 375 | Selo Offline cola na data, e a data quebra | `src/features/analytics/pages/OperationalMonitorPage.tsx:208` | M |
| PAI.MON-08 | todas | Subtítulo dos KPIs com contraste 2,9 | `src/features/analytics/pages/OperationalMonitorPage.tsx:98` | M |
| PAI.MON-09 | 1366/1920 | Acuracidade e Pipeline com 50-70 px vazios embaixo em relação a Armazém | `src/features/analytics/pages/OperationalMonitorPage.tsx:258`, `src/features/analytics/pages/OperationalMonitorPage.tsx:277` | B |
| PAI.MON-10 | todas | "Ocupação" dentro do bloco "Acuracidade" | `src/features/analytics/pages/OperationalMonitorPage.tsx:259`, `src/features/analytics/pages/OperationalMonitorPage.tsx:269` | B |

**/hub — src/pages/Hub.tsx**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.HUB-01 | 375 | "Configurar" sai do card e é cortado pela tela em 7/7 linhas; ícone vira pílula; selo sobre o nome | `src/pages/Hub.tsx:157`, `src/pages/Hub.tsx:158`, `src/pages/Hub.tsx:160`, `src/pages/Hub.tsx:167` | A |
| PAI.HUB-02 | todas | O único botão primário não tem função: só avisa "ainda não está disponível" | `src/pages/Hub.tsx:93`, `src/pages/Hub.tsx:74` | M |
| PAI.HUB-03 | escuro | Discos claros (green/blue/red-100) destoam no fundo escuro | `src/pages/Hub.tsx:160`, `src/pages/Hub.tsx:163` | M |
| PAI.HUB-04 | todas | "Online" em laranja primário, igual ao botão de ação; estado cru em inglês ("SYNCING") | `src/pages/Hub.tsx:178`, `src/pages/Hub.tsx:187` | M |
| PAI.HUB-05 | 375 | Título em 2 linhas espremido pelo botão | `src/pages/Hub.tsx:86` | M |
| PAI.HUB-06 | todas | 3 cards com "—" e nenhum número ocupam a dobra | `src/pages/Hub.tsx:109`, `src/pages/Hub.tsx:122`, `src/pages/Hub.tsx:135` | B |
| PAI.HUB-07 | todas | Dois nomes para a mesma tela: "Hub de Integração" e "Estoki Hub Central" (menu: "Hub de Operações") | `src/pages/Hub.tsx:79`, `src/pages/Hub.tsx:88` | B |

**/dashboard-realtime — RT**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.RTM-01 | todas, claro e escuro | Card "Picking Hoje": número e ícone invisíveis (branco no claro, quase preto no escuro) | `src/features/analytics/pages/RealtimeDashboardPage.tsx:241`, `src/index.css:398`, `src/index.css:479` | A |
| PAI.RTM-02 | carregando | Mostra 0 em tudo enquanto carrega, e segue com 0 abaixo do aviso em caso de erro: parece operação parada | `src/features/analytics/pages/RealtimeDashboardPage.tsx:118` | M |
| PAI.RTM-03 | 1366/1920/375 | "Atividade do Dia" plota 12 registros diários; duas áreas sem legenda; recebimento é buscado e não aparece | `src/features/analytics/pages/RealtimeDashboardPage.tsx:332`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:145`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:369` | M |
| PAI.RTM-04 | 375 | Título em 4 linhas, KPIs empurrados para y≈367; no vazio a bolinha encosta em "Real" | `src/features/analytics/pages/RealtimeDashboardPage.tsx:265` | M |
| PAI.RTM-05 | extremo 375/1366 | Eixo Y cortado: "140000000" vira "\|40000000" | `src/features/analytics/pages/RealtimeDashboardPage.tsx:361` | M |
| PAI.RTM-06 | 1920 | ~286 px sem conteúdo no fim da tela enquanto o feed corta no 4º item | `src/features/analytics/pages/RealtimeDashboardPage.tsx:399`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:343` | M |
| PAI.RTM-07 | todas | Feed só com hora, sem dia, em 9 px e opacidade 60% | `src/features/analytics/pages/RealtimeDashboardPage.tsx:417` | M |
| PAI.RTM-08 | todas | Ícone de pessoas em "Posições Livres"; "via WebSocket" | `src/features/analytics/pages/RealtimeDashboardPage.tsx:257`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:268` | B |

**/dashboard-gerencial — MW**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.GER-01 | todas | Textos sem acento na tela inteira: "Ocupacao", "posicoes", "Pendencias", "operacao", "Armazens" | `src/i18n/locales/pt-BR.json:135` | M |
| PAI.GER-02 | 1366/1920, 3 filiais | 4ª coluna da grade vazia | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:231` | M |
| PAI.GER-03 | 1366, extremo | "CD Belo Horizonte" quebra e desalinha as linhas entre cards; no extremo o nome ocupa 7 linhas | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:236` | M |
| PAI.GER-04 | 1366/375 | Tabela comparativa repete os números dos cards e fica fora da dobra (y=855 / y=1953) | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:303`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:231` | M |
| PAI.GER-05 | 375, extremo | Nome da filial em 5 linhas (linha de 133 px; extremo 253) e rolagem lateral sem pista | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:342` | M |
| PAI.GER-06 | 375 | 4 KPIs em 1 coluna de ~125 px: filiais só depois de ~500 px | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:191` | M |
| PAI.GER-07 | vazio | Some o título da página; bloco solto com 348 px mortos | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:145`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:172` | M |
| PAI.GER-08 | todas | "3720 lotes" sem milhar | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:217` | B |
| PAI.GER-09 | todas | Selo "Ativa" em laranja primário em todos os cards | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:244` | B |
| PAI.GER-10 | todas | Carrinho no título do comparativo; "Ver filial" com recuo diferente do card | `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:306`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:292` | B |

**/kpis-operacionais — KP, KC, KG**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.KPI-01 | todas | Contagens exibidas como percentual: "Itens Triados 5004.0%", "Pedidos Separados …%", "Meta: 0%"; barra sempre cheia | `src/components/kpis/KPICardWithAlert.tsx:27`, `src/components/kpis/KPICardWithAlert.tsx:69`, `src/components/kpis/KPICardWithAlert.tsx:105`, `src/features/analytics/pages/KPIsPage.tsx:265` | A |
| PAI.KPI-02 | todas, em queda | Qualquer queda aparece como alta: seta para cima verde com "+". Na captura, Itens Triados e Pedidos Separados mostram "+92.5%"; o código não tem como mostrar queda nesses 2 cards ("Volumes Recebidos", que trata o sinal, mostra ↓ 92.5%) | `src/features/analytics/hooks/useKPIsOperacionais/index.ts:162`, `src/features/analytics/pages/KPIsPage.tsx:272`, `src/features/analytics/pages/KPIsPage.tsx:289`, `src/components/kpis/KPICardWithAlert.tsx:88` | A |
| PAI.KPI-03 | sem meta cadastrada | "Meta: 0" com selo verde de meta batida | `src/features/analytics/pages/KPIsPage.tsx:141`, `src/components/kpis/KPICardWithAlert.tsx:38` | M |
| PAI.KPI-04 | extremo 1366/1920/375 | Valor estoura e o ícone sai do card | `src/components/kpis/KPICardWithAlert.tsx:55`, `src/components/kpis/KPICardWithAlert.tsx:68`, `src/components/kpis/KPICardWithAlert.tsx:96` | A |
| PAI.KPI-05 | 375 | Barra de ações estoura: Atualizar cortado, período vira "30..", "Atualizado" em 2 linhas | `src/features/analytics/pages/KPIsPage.tsx:232` | A |
| PAI.KPI-06 | vazio | 3 gráficos em branco, sem mensagem | `src/components/kpis-page/KPICharts.tsx:42`, `src/components/kpis-page/KPICharts.tsx:65`, `src/components/kpis-page/KPICharts.tsx:89` | M |
| PAI.KPI-07 | 375 | 8 KPIs em 1 coluna; abas em y≈1500 | `src/features/analytics/pages/KPIsPage.tsx:264`, `src/features/analytics/pages/KPIsPage.tsx:302` | M |
| PAI.KPI-08 | 1366 | 1ª fileira com cards de ~164 e ~149 px | `src/components/kpis/KPICardWithAlert.tsx:44`, `src/components/kpis/KPICardWithAlert.tsx:72` | M |
| PAI.KPI-09 | extremo, escuro | Eixo Y cortado, números de 16 px, grade clara forte no escuro | `src/components/kpis-page/KPICharts.tsx:44`, `src/components/kpis-page/KPICharts.tsx:67`, `src/components/kpis-page/KPICharts.tsx:91` | M |
| PAI.KPI-10 | aba Triagem | Título "Aprovados vs Reprovados por Dia", mas só há a barra "Triados" | `src/components/kpis-page/KPICharts.tsx:108`, `src/components/kpis-page/KPICharts.tsx:118` | M |
| PAI.KPI-11 | todas | Ponto decimal em vez de vírgula; contagens sem milhar | `src/features/analytics/pages/KPIsPage.tsx:309`, `src/features/analytics/pages/KPIsPage.tsx:322`, `src/features/analytics/pages/KPIsPage.tsx:335`, `src/features/analytics/pages/KPIsPage.tsx:348` | M |
| PAI.KPI-12 | carregando/erro | Tela inteira some (sem menu nem título) e o erro não tem "Tentar novamente" | `src/features/analytics/pages/KPIsPage.tsx:198` | M |
| PAI.KPI-13 | 1366 | Ícones de 32 px na 2ª fileira | `src/features/analytics/pages/KPIsPage.tsx:312`, `src/features/analytics/pages/KPIsPage.tsx:325`, `src/features/analytics/pages/KPIsPage.tsx:337`, `src/features/analytics/pages/KPIsPage.tsx:362` | B |

**/produtividade — src/pages/Produtividade.tsx + src/components/produtividade**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.PRO-01 | todas, ao abrir | Filtro diz "Últimos 7 dias" e a tela mostra 30 (gráfico de 25/11 a Hoje, e os KPIs também) | `src/pages/Produtividade.tsx:17`, `src/hooks/useProdutividade.ts:257` | A |
| PAI.PRO-02 | extremo; possível no normal | Operadores com o mesmo primeiro nome ficam idênticos no gráfico ("Maria", "Maria", …) | `src/pages/Produtividade.tsx:36` | A |
| PAI.PRO-03 | 1366/1920/375 | "Fernanda" cortado ("rnanda") no eixo | `src/components/produtividade/ProdutividadeCharts.tsx:97` | M |
| PAI.PRO-04 | vazio | Dois gráficos em branco, sem mensagem | `src/components/produtividade/ProdutividadeCharts.tsx:51`, `src/components/produtividade/ProdutividadeCharts.tsx:92` | M |
| PAI.PRO-05 | todas | "Todos os operadores" truncado e com vão após o ícone | `src/components/produtividade/ProdutividadeFilters.tsx:49` | M |
| PAI.PRO-06 | 375 | "Aprovação Média" quebra e desalinha os números do par | `src/components/produtividade/ProdutividadeKPIs.tsx:37` | B |
| PAI.PRO-07 | todas | "0.0min" colado e com ponto; contagens sem milhar | `src/components/produtividade/ProdutividadeKPIs.tsx:24`, `src/components/produtividade/ProdutividadeKPIs.tsx:38`, `src/components/produtividade/ProdutividadeKPIs.tsx:52`, `src/components/produtividade/ProdutividadeKPIs.tsx:67` | B |
| PAI.PRO-08 | 1920 | 372 px mortos com gráficos de 250 px | `src/components/produtividade/ProdutividadeCharts.tsx:51`, `src/components/produtividade/ProdutividadeCharts.tsx:92` | B |
| PAI.PRO-09 | erro | Mensagem crua sem "Tentar novamente" | `src/pages/Produtividade.tsx:71` | M |

**/relatorios — REL**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.REL-01 | toque (375 e tablet) | Rolar com o dedo sobre qualquer widget não rola a página: arrasta o widget. Quase toda a tela abaixo dos filtros é widget | `src/components/dnd/Sortable.tsx:25`, `src/pages/Relatorios.tsx:114` | A |
| PAI.REL-02 | 375 normal e extremo | Pizza "Por Tipo" cortada no topo e coberta pela legenda de 14 itens | `src/pages/Relatorios.tsx:611`, `src/pages/Relatorios.tsx:620`, `src/pages/Relatorios.tsx:628` | A |
| PAI.REL-03 | todas | 9+ fatias no mesmo cinza: não dá para ligar fatia e legenda | `src/pages/Relatorios.tsx:253`, `src/pages/Relatorios.tsx:68` | A |
| PAI.REL-04 | 375 | PDF/Excel estouram o card "Movimentações" | `src/components/relatorios/RelatorioTable.tsx:45` | A |
| PAI.REL-05 | 1366/1920/375 | Tabela e exportação só em y=1395 / 1395 / 2029; 0 linhas na dobra | `src/pages/Relatorios.tsx:478` | M |
| PAI.REL-06 | todas | 4 botões de mostrar/ocultar em laranja sólido = 4 primários | `src/pages/Relatorios.tsx:448`, `src/pages/Relatorios.tsx:437` | M |
| PAI.REL-07 | 375 | 6 filtros empilhados tomam a 1ª dobra | `src/components/relatorios/RelatorioFilters.tsx:61` | M |
| PAI.REL-08 | 375 extremo | Entradas/Saídas estouram o card | `src/pages/Relatorios.tsx:524` | M |
| PAI.REL-09 | 375 vazio | "Nenhuma movimentação encontrada" cortada | `src/components/relatorios/RelatorioTable.tsx:76` | M |
| PAI.REL-10 | mais de 50 registros | Título anuncia o total e a tabela mostra só 50, sem avisar | `src/components/relatorios/RelatorioTable.tsx:81`, `src/components/relatorios/RelatorioTable.tsx:48` | M |
| PAI.REL-11 | vazio | Pizza "Por Tipo" em branco | `src/pages/Relatorios.tsx:611` | M |
| PAI.REL-12 | todas | Meta e Entradas/Saídas: contagens sem milhar e "0.8" com ponto | `src/pages/Relatorios.tsx:505`, `src/pages/Relatorios.tsx:524`, `src/components/relatorios/RelatorioTable.tsx:94` | B |
| PAI.REL-13 | 1920 | Rótulos do eixo X colidem no fim ("22/12 23/12"); eixo Y cortado no extremo | `src/pages/Relatorios.tsx:562` | B |
| PAI.REL-14 | aba Estoque & FEFO | "Top SKUs" abre um card dentro de card, com o cabeçalho "Movimentações (10)", e lista movimentações, não SKUs | `src/pages/Relatorios.tsx:694`, `src/pages/Relatorios.tsx:701` | M |

**/relatorios-agendados — RA**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.AGE-01 | todas | Interruptor sem texto de estado; card pausado ainda anuncia "Próximo: …"; ligar/desligar não confirma | `src/pages/RelatoriosAgendados.tsx:293`, `src/pages/RelatoriosAgendados.tsx:316`, `src/pages/RelatoriosAgendados.tsx:118` | M |
| PAI.AGE-02 | extremo | 300 cards e 600 botões sem busca nem paginação; o último entra 15 s depois | `src/pages/RelatoriosAgendados.tsx:282`, `src/pages/RelatoriosAgendados.tsx:287` | M |
| PAI.AGE-03 | vazio | Sem botão no bloco; 2ª linha não centraliza em 375; texto a 60% | `src/pages/RelatoriosAgendados.tsx:271` | M |
| PAI.AGE-04 | 375 | Emoji sozinho numa linha, título em 2, espremido pelo botão | `src/pages/RelatoriosAgendados.tsx:177` | M |
| PAI.AGE-05 | 375/1366 com vários e-mails | Lista de destinatários sem corte nem limite | `src/pages/RelatoriosAgendados.tsx:309` | M |
| PAI.AGE-06 | todas | Datas com segundos | `src/pages/RelatoriosAgendados.tsx:314`, `src/pages/RelatoriosAgendados.tsx:317` | B |
| PAI.AGE-07 | 1920 | 2 colunas de ~780 px com conteúdo só à esquerda | `src/pages/RelatoriosAgendados.tsx:281` | B |
| PAI.AGE-08 | todas | Avisos sem acento: "Nao foi possivel enviar", "Relatorio" | `src/pages/RelatoriosAgendados.tsx:150`, `src/pages/RelatoriosAgendados.tsx:153`, `src/pages/RelatoriosAgendados.tsx:156` | B |

**/alertas — src/pages/AlertasInteligentes.tsx**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.ALE-01 | todas | Os contadores do topo ficam sempre em 0: "Avisos 0" com 6 avisos ainda por resolver na lista. "Críticos" também não lê a lista (na captura os 12 críticos já estavam resolvidos/ignorados, então o 0 coincide; com um crítico ativo continuaria 0) | `src/pages/AlertasInteligentes.tsx:244`, `src/pages/AlertasInteligentes.tsx:243`, `src/pages/AlertasInteligentes.tsx:48` | A |
| PAI.ALE-02 | 1366/1920/375 | Tarefa central fora da dobra: 1ª linha em y=884, 0 linhas | `src/pages/AlertasInteligentes.tsx:250`, `src/components/charts/AlertasCharts.tsx:58`, `src/components/charts/AlertasCharts.tsx:85` | A |
| PAI.ALE-03 | 375 | Data, Status e Ações fora da tela: precisa rolar na horizontal para agir | `src/components/alertas/AlertasHistoricoTable.tsx:106` | A |
| PAI.ALE-04 | todas | "Resolvidos (24h)" conta todos os resolvidos dos últimos 50 registros, sem olhar 24 h | `src/pages/AlertasInteligentes.tsx:246`, `src/components/alertas/AlertasResumoCards.tsx:58` | M |
| PAI.ALE-05 | todas | "Resolver" laranja sólido em toda linha: 12 primários | `src/components/alertas/AlertasHistoricoTable.tsx:162`, `src/components/alertas/AlertasHistoricoTable.tsx:180` | M |
| PAI.ALE-06 | 1366 | "há cerca de 16 horas" em 4 linhas e título em 3-4: linhas de 89 px | `src/components/alertas/AlertasHistoricoTable.tsx:140`, `src/components/alertas/AlertasHistoricoTable.tsx:138` | M |
| PAI.ALE-07 | 375 | Select passa da margem; "Filtros Salvos" ocupa uma linha só e cola nos selects de 33 px | `src/components/alertas/AlertasHistoricoTable.tsx:69`, `src/components/alertas/AlertasHistoricoTable.tsx:73`, `src/components/alertas/AlertasHistoricoTable.tsx:84`, `src/pages/AlertasInteligentes.tsx:271` | M |
| PAI.ALE-08 | todas | Filtro de status não tem "Ignorado", que existe na lista e no anel | `src/components/alertas/AlertasHistoricoTable.tsx:88` | M |
| PAI.ALE-09 | todas | "Reconhecido" cinza no card e amarelo no anel; "ignorado" minúsculo e na cor da marca | `src/components/charts/AlertasCharts.tsx:34`, `src/components/alertas/AlertasResumoCards.tsx:48` | B |
| PAI.ALE-10 | 375 | 4 resumos em 1 coluna | `src/components/alertas/AlertasResumoCards.tsx:20` | M |
| PAI.ALE-11 | vazio | "Nenhum alerta encontrado" sem orientar | `src/components/alertas/AlertasHistoricoTable.tsx:100` | B |

**/notificacoes — NP**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| PAI.NOT-01 | todas, 2+ não lidas | "Você tem 25 notificaçãos não lidas" | `src/pages/notifications/NotificationsPage.tsx:215` | M |
| PAI.NOT-02 | todas | Lixeira que fica vermelha para uma ação que resolve/arquiva e dá para desfazer; o botão geral usa ícone de arquivo para a mesma ação | `src/pages/notifications/NotificationsPage.tsx:516`, `src/pages/notifications/NotificationsPage.tsx:509`, `src/pages/notifications/NotificationsPage.tsx:514`, `src/pages/notifications/NotificationsPage.tsx:250` | M |
| PAI.NOT-03 | 375 e 1366 | 1ª notificação em y≈815 / y≈490 | `src/pages/notifications/NotificationsPage.tsx:257`, `src/pages/notifications/NotificationsPage.tsx:291` | M |
| PAI.NOT-04 | claro | Selo amarelo sobre amarelo ilegível, em 9-10 px; "PENDENTES" repete o que o número diz | `src/pages/notifications/NotificationsPage.tsx:64`, `src/pages/notifications/NotificationsPage.tsx:281`, `src/pages/notifications/NotificationsPage.tsx:470` | M |
| PAI.NOT-05 | todas | Lidas com opacidade 70% sobre texto já apagado | `src/pages/notifications/NotificationsPage.tsx:443` | M |
| PAI.NOT-06 | 375 | Abas com contadores colados | `src/pages/notifications/NotificationsPage.tsx:304` | M |
| PAI.NOT-07 | 375 | Ponto de não lida órfão na 2ª linha | `src/pages/notifications/NotificationsPage.tsx:460` | B |
| PAI.NOT-08 | vazio | Diz "Ajuste os filtros" sem filtro ativo | `src/pages/notifications/NotificationsPage.tsx:366` | B |
| PAI.NOT-09 | todas | Tipo cru em fonte mono 10 px: "triagem pendente", "alerta" | `src/pages/notifications/NotificationsPage.tsx:483`, `src/pages/notifications/NotificationsPage.tsx:334` | B |
| PAI.NOT-10 | todas | Borda esquerda grossa em canto arredondado vira "(" | `src/pages/notifications/NotificationsPage.tsx:442` | B |
| PAI.NOT-11 | item expandido | "Detalhes" mostra o JSON cru ao operador | `src/pages/notifications/NotificationsPage.tsx:531` | M |

### Qualidade, trocas e clientes (108 achados: 18 A, 70 M, 20 B)

**/qualidade**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.QUA-01 | 375 normal | "Lote: LOT-2026-0001" quebra em 4 linhas, item com ~190 px; "Ver Detalhes" encosta na borda; no extremo estoura 100 px | `src/pages/quality/QualityPage.tsx:243` | A |
| QUA.QUA-02 | 1366 | 1º item em y≈452, passo ≈115 px: ~3 itens visíveis (5 em 1920); piso é 8 | `src/pages/quality/QualityPage.tsx:239`, `src/pages/quality/QualityPage.tsx:243` | M |
| QUA.QUA-03 | 375 | 3 KPIs empilhados empurram a lista para fora da 1ª dobra | `src/pages/quality/QualityPage.tsx:170` | M |
| QUA.QUA-04 | todas | "Últimos 30 dias" no KPI, mas a consulta não filtra data | `src/pages/quality/QualityPage.tsx:180`, `src/hooks/useQualityControl.ts:28` | M |
| QUA.QUA-05 | vazio | Mesma frase para busca sem resultado e para base vazia, sem próximo passo | `src/pages/quality/QualityPage.tsx:234` | M |
| QUA.QUA-06 | todas | "Rejeições Críticas / Necessitam atenção" conta toda rejeição | `src/pages/quality/QualityPage.tsx:206` | B |
| QUA.QUA-07 | todas | "Ver Detalhes" sem contorno, parece texto | `src/pages/quality/QualityPage.tsx:263` | B |

**/triador**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.TRI-01 | todas | Triagem reprovada aparece com ícone azul de "certo". O código testa `rejeitado`, valor que o banco não aceita nesta tabela (o válido é `reprovado`) | `src/features/quality/pages/DashboardTriador.tsx:451`, `supabase/migrations/00000000000000_baseline_public.sql:5860` | A |
| QUA.TRI-02 | todas | Valor cru na tela: "Aprovado_parcial", "Conferido_ressalva" | `src/features/quality/pages/DashboardTriador.tsx:461` | M |
| QUA.TRI-03 | todas | Aviso "Atualizacao automatica desconectada" nasce ligado: pisca a cada abertura e empurra o conteúdo | `src/features/quality/pages/DashboardTriador.tsx:85`, `src/features/quality/pages/DashboardTriador.tsx:192` | M |
| QUA.TRI-04 | todas | Textos sem acento: "Atualizacao automatica", "Nao foi possivel" | `src/features/quality/pages/DashboardTriador.tsx:92` | M |
| QUA.TRI-05 | 375 | Círculo do troféu vira oval (~52x80) | `src/features/quality/pages/DashboardTriador.tsx:222` | M |
| QUA.TRI-06 | todas | "24 Triagens Hoje" no topo e "Triagens 4" no KPI, sem período | `src/features/quality/pages/DashboardTriador.tsx:246`, `src/hooks/useProdutividade.ts:85` | M |
| QUA.TRI-07 | todas | Atividade recente mostra só a hora, com itens de dias diferentes | `src/features/quality/pages/DashboardTriador.tsx:466` | M |
| QUA.TRI-08 | 1366 | KPIs só em y≈457; faixa do perfil pesa mais que a tarefa | `src/features/quality/pages/DashboardTriador.tsx:222` | M |
| QUA.TRI-09 | todas | "100.0%" e "0.0" com ponto | `src/features/quality/pages/DashboardTriador.tsx:345` | B |
| QUA.TRI-10 | todas | Eixos sem estilo; "Streak Ativo!", "Platinum" em inglês | `src/features/quality/pages/DashboardTriador.tsx:411` | B |

**/setor-conserto**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.SET-01 | 375 normal | Só Lote/Produto/Entrou aparecem; Status e "Encerrar" ficam na rolagem lateral, sem pista | `src/pages/SetorConserto.tsx:236` | A |
| QUA.SET-02 | 1366 extremo | Produto com ~85 px: nome em 8–9 linhas, linha de 276 px, "Encerrar" cortado | `src/pages/SetorConserto.tsx:257` | A |
| QUA.SET-03 | 375 | Lote em 3 linhas | `src/pages/SetorConserto.tsx:254` | M |
| QUA.SET-04 | 375 normal/extremo | Ícones dos KPIs com tamanhos diferentes; no extremo somem e o número estoura | `src/pages/SetorConserto.tsx:157` | M |
| QUA.SET-05 | todas | "Perdas / taxa de recuperação 5004 (100%)": perda e recuperação no mesmo número | `src/pages/SetorConserto.tsx:186` | M |
| QUA.SET-06 | todas | Milhar sem separador | `src/pages/SetorConserto.tsx:160` | M |
| QUA.SET-07 | 1366 | 1ª linha em y=437, linha de 69 px: 4 visíveis | `src/pages/SetorConserto.tsx:254` | M |
| QUA.SET-08 | erro | Erro sem "Tentar novamente" | `src/pages/SetorConserto.tsx:223` | M |
| QUA.SET-09 | diálogo NVV | Abre com recuperada 0, perda = total e status "recuperado": confirmar sem ler lança perda total | `src/pages/SetorConserto.tsx:110` | M |
| QUA.SET-10 | todas | "Encerrar" apagado repetido nas linhas já fechadas; frase vazia "Nenhuma recuperação " incompleta | `src/pages/SetorConserto.tsx:275`, `src/pages/SetorConserto.tsx:228` | B |

**/divergencias**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.DIV-01 | todas | Buscar/Fornecedor/Tipo não mudam KPIs nem gráficos, só a 3ª aba | `src/pages/RelatorioDivergencias.tsx:30`, `src/pages/RelatorioDivergencias.tsx:129`, `src/pages/RelatorioDivergencias.tsx:106`, `src/pages/RelatorioDivergencias.tsx:47` | A |
| QUA.DIV-02 | vazio | Dois cartões de 250 px em branco (262 px mortos em 1920) | `src/components/divergencias/DivergenciasVisaoGeral.tsx:31` | M |
| QUA.DIV-03 | 1366/375 | Filtros ocupam ~150 px em 1366 e ~390 px em 375; KPIs só em y≈570 | `src/components/divergencias/DivergenciasFiltros.tsx:37` | M |
| QUA.DIV-04 | todas | Valor centralizado em Período/Fornecedor e à esquerda em Tipo | `src/components/ui/select.tsx:20`, `src/components/divergencias/DivergenciasFiltros.tsx:50` | M |
| QUA.DIV-05 | Detalhes NVV | Lista cortada em 50, sem paginação | `src/components/divergencias/DivergenciasDetalhes.tsx:95` | M |
| QUA.DIV-06 | Detalhes NVV | Data dd/MM/yy; produto cortado sem dica; eixos 10 px | `src/components/divergencias/DivergenciasDetalhes.tsx:131`, `src/components/divergencias/DivergenciasVisaoGeral.tsx:37` | B |

**/fornecedores**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.FOR-01 | todas | Cor por posição: Classe D (crítica) sai azul, e verde no extremo; na tabela é vermelha | `src/pages/RelatorioFornecedores.tsx:12` | A |
| QUA.FOR-02 | 1366 | 1ª linha da tabela em y=853: 0 linhas visíveis | `src/components/fornecedores/FornecedoresVisaoGeral.tsx:85` | M |
| QUA.FOR-03 | 375 | Pontualidade e Tendência cortadas; selo "C - / REGULAR" em 2 linhas | `src/components/fornecedores/FornecedoresVisaoGeral.tsx:200` | M |
| QUA.FOR-04 | 375 | Texto da busca cortado ao lado do filtro | `src/components/fornecedores/FornecedoresVisaoGeral.tsx:148` | M |
| QUA.FOR-05 | todas | Nome cortado sem reticências ("Promo Brinde", "Indústria e") em 2 linhas | `src/pages/RelatorioFornecedores.tsx:56`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:118` | M |
| QUA.FOR-06 | vazio | Pizza e barras em branco | `src/components/fornecedores/FornecedoresVisaoGeral.tsx:85` | M |
| QUA.FOR-07 | escuro | Grade branca forte e eixos cinza-escuros | `src/components/fornecedores/FornecedoresVisaoGeral.tsx:116` | M |
| QUA.FOR-08 | Painel NVV | Repete os KPIs da outra aba em 30 px | `src/components/fornecedores/DashboardFornecedores.tsx:88`, `src/components/fornecedores/DashboardFornecedores.tsx:94` | M |
| QUA.FOR-09 | todas | "16.7%" com ponto | `src/lib/fornecedorScore.ts:69` | B |

**/fornecedores-avancado**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.FAV-01 | 1366/1920/375 | "Top Fornecedores" corta o 4º item ao meio; são só 5 | `src/pages/FornecedoresAvancado.tsx:233` | M |
| QUA.FAV-02 | 375 | "Recalcular Scores" encosta no título e passa do respiro direito | `src/pages/FornecedoresAvancado.tsx:127` | M |
| QUA.FAV-03 | 1366 | 1ª linha em y=840: 0 linhas visíveis | `src/pages/FornecedoresAvancado.tsx:190` | M |
| QUA.FAV-04 | todas | Números centralizados: não dá para comparar grandezas | `src/pages/FornecedoresAvancado.tsx:279` | M |
| QUA.FAV-05 | código | Ranking ordena score decrescente sem tratar vazio; no Postgres os sem score vêm primeiro. Efeito na tela NVV | `src/services/fornecedorScoreService.ts:166`, `src/pages/FornecedoresAvancado.tsx:100` | M |
| QUA.FAV-06 | 375 extremo | Ícone do KPI encolhe e o número estoura | `src/pages/FornecedoresAvancado.tsx:171` | M |
| QUA.FAV-07 | todas | 4 números coloridos; Divergências vermelho mesmo em 0 | `src/pages/FornecedoresAvancado.tsx:173` | B |
| QUA.FAV-08 | extremo/vazio | Nome longo cola nas estrelas; Top em branco sem dados | `src/pages/FornecedoresAvancado.tsx:242` | B |

**/trocas**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.TRO-01 | todas | "Novo Registro" e "Dashboard" não aparecem em nenhuma largura (0 ação primária medida) | `src/pages/TrocasDevolucoes.tsx:178`, `src/components/layout/AppLayout.tsx:113` | A |
| QUA.TRO-02 | claro e escuro | Número do KPI "Trocas" invisível: branco no branco, e escuro no escuro | `src/pages/TrocasDevolucoes.tsx:210`, `src/index.css:398` | A |
| QUA.TRO-03 | 375 normal | Página 49 px mais larga (603 no extremo); abas cortadas dos dois lados, exportar e quantidade do cartão cortados | `src/pages/TrocasDevolucoes.tsx:224`, `src/pages/TrocasDevolucoes.tsx:230`, `src/pages/TrocasDevolucoes.tsx:307` | A |
| QUA.TRO-04 | 1366 normal | Passo 6 passa 10 px da área do cartão (28 no extremo) | `src/components/trocas/WorkflowProgress.tsx:56` | A |
| QUA.TRO-05 | todas | Mesmo registro tem outro nome no dashboard: Pendente/Aberto, Autorizado/Aprovado, Enviado/Em Trânsito, Concluído/Finalizado | `src/components/trocas/StatusBadge.tsx:21`, `src/components/trocas/TrocaRegistroItem.tsx:10` | M |
| QUA.TRO-06 | 375 | 5 KPIs em 2 colunas: buraco no fim | `src/pages/TrocasDevolucoes.tsx:189` | M |
| QUA.TRO-07 | 1366 | Título do produto em 20 px, cortado sem dica | `src/components/trocas/RegistroCard.tsx:65` | M |
| QUA.TRO-08 | vazio | "Nenhum registro cadastrado" mesmo quando o vazio é da aba ou do tipo; sem próximo passo | `src/pages/TrocasDevolucoes.tsx:302` | M |
| QUA.TRO-09 | todas | Cliente e fornecedor só com ícone; fornecedor usa ícone de documento | `src/components/trocas/RegistroCard.tsx:76` | B |
| QUA.TRO-10 | todas | Exportar: ícones parecidos, sem `aria-label` nem aviso de sucesso; "Em análise" conta em Pendentes; SEO fala em 5 etapas e a tela mostra 6 | `src/pages/TrocasDevolucoes.tsx:255`, `src/pages/TrocasDevolucoes.tsx:62`, `src/pages/TrocasDevolucoes.tsx:174` | B |

**/trocas-dashboard**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.TDA-01 | 375 normal | "R$ 8.395,00" passa da borda do cartão (no extremo, também em 1366) | `src/components/trocas/TrocasKPIs.tsx:82` | A |
| QUA.TDA-02 | todas | Filtros não mudam KPIs nem "Distribuição por Tipo", mas mudam o resto | `src/pages/DashboardTrocas.tsx:51`, `src/pages/DashboardTrocas.tsx:43` | A |
| QUA.TDA-03 | 1366/1920 | 5º KPI sozinho na 2ª fileira, 75% vazia (~97 px) | `src/components/trocas/TrocasKPIs.tsx:17` | M |
| QUA.TDA-04 | todas | Cor repetida em "Por Status": 7 status para 5 cores (Aberto = Recebido) | `src/pages/DashboardTrocas.tsx:82` | M |
| QUA.TDA-05 | 375; 1366/1920 extremo | Números da pizza sobre a legenda; rótulo de cima cortado | `src/components/trocas/TrocasCharts.tsx:49` | M |
| QUA.TDA-06 | todas | Dois selects com "Todos", sem rótulo | `src/pages/DashboardTrocas.tsx:116` | M |
| QUA.TDA-07 | vazio | 3 cartões de gráfico em branco | `src/components/trocas/TrocasCharts.tsx:40` | M |
| QUA.TDA-08 | todas | "Últimos Registros" não abre o registro | `src/components/trocas/TrocaRegistroItem.tsx:54` | M |
| QUA.TDA-09 | todas | Eixo de contagem com 0,5; nome cortado sem reticências; "Ver Todas" vago; "Fora do SLA" com o mesmo peso dos demais | `src/components/trocas/TrocasCharts.tsx:105`, `src/pages/DashboardTrocas.tsx:69`, `src/components/trocas/TrocasKPIs.tsx:41` | B |

**/rastreabilidade**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.RAS-01 | 375 normal | Rótulos do fluxo colados ("ENTRADATRIAGEMARMAZENAGEM...") e última etapa fora do cartão | `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:47` | A |
| QUA.RAS-02 | Buscar NVV | Campo pede o ID interno do produto, que o operador não tem. Digitar nome ou SKU gera erro na consulta (compara com `produto_id`) e, sem tratamento, o botão fica girando e travado | `src/components/rastreabilidade/BuscaProdutoTab.tsx:42`, `src/services/movimentacaoService.ts:166` | A |
| QUA.RAS-03 | 1366 | 1º evento em y≈732: 0 inteiros visíveis | `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:45` | M |
| QUA.RAS-04 | todas | Evento com descrição não mostra o produto | `src/components/rastreabilidade/MovimentacaoCard.tsx:35` | M |
| QUA.RAS-05 | 375 | Cartão espreme 2 colunas; selo e "3 un" quebram; no extremo estoura 21 px | `src/components/rastreabilidade/MovimentacaoCard.tsx:25` | M |
| QUA.RAS-06 | 375 normal | "Armazenamentos" passa da borda do KPI | `src/components/rastreabilidade/RastreabilidadeKPIs.tsx:64` | M |
| QUA.RAS-07 | todas | Cartão Conserto vermelho mesmo com 0 retidas; no extremo o rótulo encosta no número | `src/components/rastreabilidade/ConsertoRetidosCard.tsx:32` | M |
| QUA.RAS-08 | 375 | Busca mostra "Buscar movin" | `src/pages/Rastreabilidade.tsx:112` | B |
| QUA.RAS-09 | vazio 375 | Linha vertical cruza a mensagem | `src/pages/Rastreabilidade.tsx:141` | B |
| QUA.RAS-10 | extremo | "Timeline" em inglês; tempo relativo à esquerda e data à direita | `src/pages/Rastreabilidade.tsx:104`, `src/components/rastreabilidade/MovimentacaoCard.tsx:48` | B |

**/governanca**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.GOV-01 | 375 normal | "Destino" cortado (28 px) e "Confirmar" inteiro fora da tela; página +24 px (+200 no extremo) | `src/components/governanca/CustodiaTab.tsx:154` | A |
| QUA.GOV-02 | diálogo NVV | "Nova Transferência" exige digitar o ID do operador destino | `src/components/governanca/CustodiaTab.tsx:85` | A |
| QUA.GOV-03 | escuro | Selos com texto escuro em fundo escuro: 2,9:1 (Pendente), 3,0:1 (Confirmado), 3,3:1 (Origem/Destino), em 10 px; calculado com a paleta padrão do Tailwind | `src/components/governanca/GovernancaHelpers.ts:18`, `src/components/governanca/CustodiaTab.tsx:181` | M |
| QUA.GOV-04 | todas | Linha não diz qual material foi transferido | `src/components/governanca/CustodiaTab.tsx:158` | M |
| QUA.GOV-05 | diálogo NVV | Campo faltando: o botão não faz nada nem avisa. Fecha e limpa antes da resposta: em erro, perde o digitado | `src/components/governanca/CustodiaTab.tsx:39` | M |
| QUA.GOV-06 | 375 | Descrição espremida em 4 linhas pelo botão; ícones das abas com ~8 px | `src/components/governanca/CustodiaTab.tsx:59`, `src/pages/Governanca.tsx:31` | M |
| QUA.GOV-07 | 1366/1920 extremo | "ORIGEM/DESTINO" em 2 linhas, coladas no status | `src/components/governanca/CustodiaTab.tsx:176` | M |
| QUA.GOV-08 | vazio | Texto solto, sem próximo passo; 350 px mortos | `src/components/governanca/CustodiaTab.tsx:213` | M |
| QUA.GOV-09 | todas | "Cadeia de Custódia" repete a aba ativa | `src/components/governanca/CustodiaTab.tsx:61` | B |

**/clientes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.CLI-01 | código, NVV | "Editar" abre o formulário no topo da página, sem rolar nem focar. No fim da lista (24 cartões) o toque parece não fazer nada | `src/pages/customers/CustomersPage.tsx:165` | A |
| QUA.CLI-02 | 1366/1920/375 extremo | E-mail longo atravessa a borda e entra no cartão vizinho (24 textos estourados em 1366 e em 375) | `src/pages/customers/CustomersPage.tsx:395` | M |
| QUA.CLI-03 | 375 e 1366 normal; extremo | Ícone do cliente encolhe com nome em 2 linhas e quase some no extremo; nome em até 7 linhas em 375 | `src/pages/customers/CustomersPage.tsx:346` | M |
| QUA.CLI-04 | 1366 | 6 clientes inteiros visíveis (cartão ~173 px, 1º em y≈289); 15 em 1920 | `src/pages/customers/CustomersPage.tsx:341` | M |
| QUA.CLI-05 | vazio | "Nenhum cliente encontrado" igual para busca e base vazia; 398 px mortos | `src/pages/customers/CustomersPage.tsx:416` | M |
| QUA.CLI-06 | formulário NVV | Campos só com placeholder: preenchido, não se sabe o que é; 2 colunas também em 375 | `src/pages/customers/CustomersPage.tsx:227` | M |
| QUA.CLI-07 | código | Cidade/UF só aparece se houver endereço; telefone sem máscara, diferente do detalhe | `src/pages/customers/CustomersPage.tsx:406` | B |

**/clientes/:id**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.CLD-01 | 375 extremo | E-mail longo alarga os cartões, que saem da tela; "WhatsApp" cortado (em 1366 o e-mail passa da borda) | `src/pages/customers/CustomerDetailPage.tsx:197`, `src/pages/customers/CustomerDetailPage.tsx:203` | M |
| QUA.CLD-02 | 375 extremo | Ícone do título encolhe a ~8 px e fica no meio de 4 linhas | `src/pages/customers/CustomerDetailPage.tsx:184` | M |
| QUA.CLD-03 | 375 normal | Pedidos com 3 desenhos de linha conforme o tamanho do selo; "Aguardando transporte" cai para outra linha | `src/pages/customers/CustomerDetailPage.tsx:284` | M |
| QUA.CLD-04 | todas | Todos os status em selo cinza: cancelado, pendente e enviado iguais | `src/pages/customers/CustomerDetailPage.tsx:287` | M |
| QUA.CLD-05 | 375 | "Ligar" e "WhatsApp" com 28 px de altura | `src/pages/customers/CustomerDetailPage.tsx:213` | M |
| QUA.CLD-06 | todas | Selo "Ativo" é o único elemento laranja cheio e parece botão; selo solto no canto, longe do nome | `src/pages/customers/CustomerDetailPage.tsx:192` | B |
| QUA.CLD-07 | todas | Identificador interno à vista; pedidos sem seta de "abrir"; código e data distantes ~1.300 px em 1920 | `src/pages/customers/CustomerDetailPage.tsx:253` | B |

**/transportadoras**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| QUA.TRA-01 | 375 normal | Aba "Cotar frete" cortada (sobra "C"), sem rolagem | `src/pages/IntegracaoTransportadoras.tsx:255` | A |
| QUA.TRA-02 | 1366/1920 | 404 px mortos em 1366 e 716 em 1920 (tela 25% e 16% preenchida); há 8 romaneios em trânsito escondidos na 2ª aba | `src/pages/IntegracaoTransportadoras.tsx:73` | M |
| QUA.TRA-03 | Romaneios NVV | "Rastrear" numa linha põe o resultado abaixo de até 20 cartões, sem rolar; sempre diz "atualizado", mesmo sem rastreio | `src/pages/IntegracaoTransportadoras.tsx:183` | M |
| QUA.TRA-04 | 375 | Texto do campo cortado: "Digite o código de r" | `src/pages/IntegracaoTransportadoras.tsx:264` | M |
| QUA.TRA-05 | Resultados NVV | Sem rastreio, o selo mostra o valor cru "sem_rastreio" | `src/pages/IntegracaoTransportadoras.tsx:132` | M |
| QUA.TRA-06 | todas | "Integração Transportadoras" é nome técnico | `src/pages/IntegracaoTransportadoras.tsx:241` | B |

### Entrada, conta e apoio (84 achados: 17 A, 41 M, 26 B)

**Painel de marca (vale para /auth, /auth/login, /auth/forgot-password, /auth/reset-password, /auth/verify-email)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-01 | 1366x768, todos | Zero respiro: bloco da marca termina em y=147 e o h1 de 48px começa em y=147; último card termina em y=695 e o rodapé "Criptografia..." começa em y=695. A página estoura para 776px [M] | `src/components/auth/BrandingContent.tsx:18`, `src/components/auth/BrandingContent.tsx:54` | M |
| CTA.CON-02 | 1920 | 640px vazios entre o painel (termina x=576) e o formulário (x=1216, 448px de largura) [M] | `src/components/auth/BrandingContent.tsx:53`, `src/pages/Auth.tsx:160` | B |
| CTA.CON-03 | todos | Versão contraditória: "WMS v10.0" no painel, "WMS 10/10" no celular, "v1.0.0" em /perfil e /configuracoes | `src/components/auth/BrandingContent.tsx:43`, `src/pages/Auth.tsx:175`, `src/pages/profile/ProfilePage.tsx:584`, `src/pages/Configuracoes.tsx:173` | B |

**/auth**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-04 | todas | Mesma ação duas vezes, com textos diferentes: "Esqueceu a senha?" (alvo 112x16px) e "Esqueceu sua senha?" [M] | `src/components/auth/LoginForm.tsx:61`, `src/pages/Auth.tsx:248` | M |
| CTA.CON-05 | claro, erro | Mensagem de erro de 12px com 3,96:1 sobre o painel escuro (mínimo 4,5) [C sobre cor medida] | `src/components/auth/LoginForm.tsx:48`, `src/components/auth/LoginForm.tsx:91` | M |
| CTA.CON-06 | todas | Senha vazia parece preenchida: placeholder "••••••••" | `src/components/auth/LoginForm.tsx:73` | B |

**/auth/login**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-07 | todas | Segunda tela de login divergente: "Entrar com Google" leva raio (o mesmo ícone de "Entrar") em vez da marca do Google; marca no celular 24px branca contra 30px em degradê em /auth | `src/pages/auth/Login.tsx:145`, `src/pages/auth/Login.tsx:111`, `src/pages/Auth.tsx:223`, `src/pages/Auth.tsx:168` | M |
| CTA.CON-04 | todas | duplicação de "Esqueceu" também aqui | `src/pages/auth/Login.tsx:150` | M |

**/auth/forgot-password**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-08 | claro, todas | **Texto digitado INVISÍVEL**: letra rgb(19,23,32) sobre fundo praticamente igual, 1,0:1. No escuro aparece [M, foto `tmp-viscon/forgot_light.png`] | `src/pages/auth/ForgotPassword.tsx:72`, `src/components/ui/input.tsx:11` | A |
| CTA.CON-09 | todas | Campo de 40px sobre botão de 44px; em /auth ambos têm 44 [M] | mesma linha `:72` | B |
| CTA.CON-10 | todas | Depois de enviar, o formulário fica idêntico; a confirmação é só aviso temporário | `src/pages/auth/ForgotPassword.tsx:32` | M |
| CTA.CON-11 | 375 | A marca vira "ESTOKI"; nas outras é "PROMO BRINDES" | `src/pages/auth/ForgotPassword.tsx:51`, `src/pages/auth/ResetPassword.tsx:58` | B |

**/auth/reset-password**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-12 | claro, todas | **Os pontos da senha são invisíveis (1,0:1)** nos dois campos, e não há olho para conferir [M, `tmp-viscon/reset_light.png`] | `src/pages/auth/ResetPassword.tsx:76`, `src/pages/auth/ResetPassword.tsx:92` | A |
| CTA.CON-13 | claro, digitando | Regras cumpridas em verde 11px a 2,43:1; "Razoável" 3,47:1; "Muito fraca" 3,96:1. O que o usuário acertou é o que menos se lê | `src/components/auth/PasswordStrengthMeter.tsx:35`, `src/components/auth/PasswordStrengthMeter.tsx:53`, `src/components/auth/PasswordStrengthMeter.tsx:59` | M |
| CTA.CON-14 | todas, campo vazio | "Redefinir senha" desabilitado sem explicar; requisitos só aparecem após digitar; senhas diferentes não geram mensagem, só botão apagado | `src/pages/auth/ResetPassword.tsx:98`, `src/components/auth/PasswordStrengthMeter.tsx:25` | M |
| CTA.CON-15 | todas | Sem "Voltar para o login"; as irmãs têm | `src/pages/auth/ResetPassword.tsx:112` | B |

**/auth/verify-email**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-16 | todas | Única ação da tela é um link de texto; zero botão | `src/pages/auth/VerifyEmail.tsx:23` | M |
| CTA.CON-17 | 375 | Sem marca (as irmãs têm); cerca de 270px vazios acima e abaixo [E] | `src/pages/auth/VerifyEmail.tsx:11` | B |
| CTA.CON-18 | todas | E-mail não chegou: não há reenviar | `src/pages/auth/VerifyEmail.tsx:22` | B |

**/2fa**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-19 | todas | O envio automático após 6 dígitos **não acontece**: zero requisição até clicar em "Verificar" [M]. O código promete o contrário | `src/components/MFAVerify.tsx:54`, `src/components/MFAVerify.tsx:40` | M |
| CTA.CON-20 | 375 | As 6 caixas ocupam 328px num espaço de 293px: invadem o respiro do card (x=23, contra x=41 do resto), a 7px da borda [M] | `src/components/forms/OTPInput.tsx:44`, `src/components/forms/OTPInput.tsx:58` | M |
| CTA.CON-21 | 1366 | Dígito cai de 20px (375) para 14px no computador [M] | `src/components/forms/OTPInput.tsx:58`, `src/components/ui/input.tsx:11` | B |
| CTA.CON-22 | todas | "Perdi o celular" com 12px e alvo de 16px de altura [M] | `src/components/MFAVerify.tsx:105` | B |

**/unauthorized**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-23 | todas | O destaque é "Fazer login", mas quem cai aqui em geral já está logado e sem permissão: `/auth` o devolve ao sistema sem resolver. Não diz a quem pedir acesso [C] | `src/pages/Unauthorized.tsx:35`, `src/pages/Auth.tsx:26` | A |
| CTA.CON-24 | todas | Seta de 44px ao lado de botões de 40px, topo igual e base 4px abaixo [M] | `src/pages/Unauthorized.tsx:33`, `src/components/molecules/navigation/BackButton.tsx:21` | B |
| CTA.CON-25 | todas | Título de 36px e ícone de 96px para uma tela de trabalho | `src/pages/Unauthorized.tsx:23` | B |

**/rota-inexistente (404)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-26 | 1920 (e 1366, menor) | Título em x=300 e card em x=652: 352px de desalinhamento [M] | `src/components/templates/BasePageTemplate.tsx:50`, `src/components/templates/BasePageTemplate.tsx:68`, `src/pages/NotFound.tsx:37` | M |
| CTA.CON-27 | todas | "Código do erro" com 30px, igual ao título da página, e só rotula o caminho | `src/pages/NotFound.tsx:44` | M |
| CTA.CON-28 | 375 | Seta 44px com botões de 36px; "Buscar" sozinho na 2a linha | `src/pages/NotFound.tsx:62` | B |

**/perfil**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-29 | todas, todos | **Número inventado**: "Triagens hoje 12 / 98.5% / 2h 45m" fixos no código, iguais em normal, extremo e vazio | `src/pages/profile/ProfilePage.tsx:552`, `src/pages/profile/ProfilePage.tsx:558`, `src/pages/profile/ProfilePage.tsx:564` | A |
| CTA.CON-30 | todas, claro | Cabeçalho em degradê: e-mail (branco 70%) cai de 2,64:1 para 2,04:1 rumo à ponta clara; botão "Editar perfil" 12px entre 3,2 e 2,4:1 [C] | `src/pages/profile/ProfilePage.tsx:280`, `src/pages/profile/ProfilePage.tsx:304`, `src/pages/profile/ProfilePage.tsx:311` | M |
| CTA.CON-31 | 375 | Cabeçalho de 401px (y=150 a 551); 1o campo só em y=755, fora da 1a tela se descontada a barra inferior [M] | `src/pages/profile/ProfilePage.tsx:280`, `src/pages/profile/ProfilePage.tsx:284`, `src/pages/profile/ProfilePage.tsx:285` | M |
| CTA.CON-32 | 375 | Caixas de ícone espremidas: 25x40 e 26x40 em vez de 40x40 [M] | `src/pages/profile/ProfilePage.tsx:398`, `src/pages/profile/ProfilePage.tsx:420` | M |
| CTA.CON-33 | 375 | E-mail cortado ("ana.souza@exemplo.com.b"): sobram cerca de 225px por respiro em dobro | `src/pages/profile/ProfilePage.tsx:333`, `src/pages/profile/ProfilePage.tsx:278` | M |
| CTA.CON-34 | todas | 2FA "Inativo" com escudo verde: cor de sucesso para estado sem proteção | `src/pages/profile/ProfilePage.tsx:420` | M |
| CTA.CON-35 | todas | "Desativar" 2FA e "Encerrar todas as outras sessões" agem no 1o clique, sem confirmação | `src/pages/profile/ProfilePage.tsx:445`, `src/pages/profile/ProfilePage.tsx:528` | M |
| CTA.CON-36 | 1366 | "Sair da conta": card inteiro (cerca de 96px) para um botão, coberto por "Fazer Tour" | `src/pages/profile/ProfilePage.tsx:570` | B |

**/configuracoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-37 | 1366/1920 | Desproporção: número de 2 dígitos em campo de 1004px (1366) e cerca de 1515px (1920); interruptor a mais de 900px do rótulo [M; 1920 E] | `src/pages/Configuracoes.tsx:159`, `src/components/configuracoes/AlertasConfigCard.tsx:65`, `src/components/configuracoes/EstoqueConfigCard.tsx:57` | M |
| CTA.CON-38 | 1366/1920 | Barra Resetar/Salvar centrada na janela (x=427 a 939), cards em x=304 a 1342 [M] | `src/pages/Configuracoes.tsx:191` | B |
| CTA.CON-39 | 375 | Campos do par desalinhados: "Porta-Palete" y=1019, "Box" y=995 (24px); "Tema" y=1319, "Formato de Data" y=1315 (4px) [M] | `src/components/configuracoes/EstoqueConfigCard.tsx:71`, `src/components/configuracoes/PreferenciasCard.tsx:72` | M |
| CTA.CON-40 | escuro | Interruptor desligado quase some: trilho 1,16:1 contra o card (no claro, 1,24:1) [C] | `src/components/ui/switch.tsx:12` | M |
| CTA.CON-41 | todas | "DD/MM/YYYY" em inglês; o mesmo sino para "Vibrar ao Escanear" e "Notificações Push" | `src/components/configuracoes/PreferenciasCard.tsx:104`, `src/components/configuracoes/AlertasConfigCard.tsx:96`, `src/components/configuracoes/AlertasConfigCard.tsx:107` | B |
| CTA.CON-42 | todas | "Notificações" colado ao 1o interruptor | `src/components/configuracoes/AlertasConfigCard.tsx:82` | B |

**/gamificacao**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-43 | 375 vazio | **Botão "Avisar no navegador" cortado**: vai de x=186 a 386 numa tela de 375; "Nível 1" quebra em 2 linhas (57px de coluna) [M] | `src/pages/Gamificacao.tsx:144`, `src/pages/Gamificacao.tsx:156`, `src/pages/Gamificacao.tsx:142` | A |
| CTA.CON-44 | 375 | 5 abas em 67px cada: "Conquistas" passa 5px da própria aba e os nomes se encostam [M] | `src/pages/Gamificacao.tsx:253` | M |
| CTA.CON-45 | todas | "Evolução de XP" não é evolução: é a exigência por nível calculada por fórmula. Quem tem 0 XP vê curva subindo | `src/components/charts/GamificacaoCharts.tsx:47`, `src/components/charts/GamificacaoCharts.tsx:93` | M |
| CTA.CON-46 | vazio | "Progresso de Conquistas": eixo 0 a 1 com decimais e barra cinza "Restante 1" onde não há nada | `src/components/charts/GamificacaoCharts.tsx:38`, `src/components/charts/GamificacaoCharts.tsx:43`, `src/components/charts/GamificacaoCharts.tsx:69` | M |
| CTA.CON-47 | todas | Nível e XP repetidos 3 vezes (cabeçalho, barra, cartão); "Streak" em inglês | `src/pages/Gamificacao.tsx:149`, `src/pages/Gamificacao.tsx:168`, `src/pages/Gamificacao.tsx:191`, `src/pages/Gamificacao.tsx:205` | B |

**/ajuda**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-49 | todas | **Os 4 cartões do topo são botões mortos**: cursor de mão e realce, mas clicar não faz nada [M em "Documentação"; os demais C] | `src/pages/help/HelpPage.tsx:69` | A |
| CTA.CON-50 | 375 | Os 4 cartões mortos ocupam y=331 a 955; a busca só aparece em y=1054, na 2a tela [M] | `src/pages/help/HelpPage.tsx:52` | M |
| CTA.CON-51 | escuro | Caixas de ícone quase brancas, manchas claras no fundo escuro [M] | `src/pages/help/HelpPage.tsx:54` | M |
| CTA.CON-52 | 1920 | Título em x=300 e cartões em x=460 (160px) [M] | `src/components/templates/BasePageTemplate.tsx:50`, `src/components/templates/BasePageTemplate.tsx:68` | M |
| CTA.CON-53 | todas | "Falar com consultor" abre o programa de e-mail sem avisar; nada acontece se não houver um | `src/pages/help/HelpPage.tsx:136` | M |

**/assistente-ia**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-54 | 1366x768 | **Campo de pergunta cortado pela dobra** (y=752 a 798 em 768) com "Fazer Tour" sobre o Enviar. **O card cresce com a conversa**: 600, 689, 855px após 3 e 4 perguntas; o campo desce para y=902 [M] | `src/pages/AssistenteIA.tsx:211`, `src/pages/AssistenteIA.tsx:240`, `src/pages/AssistenteIA.tsx:242`, `src/pages/AssistenteIA.tsx:76` | A |
| CTA.CON-55 | 375 | As 5 ações vêm antes e o campo fica em y=1095, na 2a tela [M] | `src/pages/AssistenteIA.tsx:188` | M |
| CTA.CON-56 | todas, claro | Rodapé 10px a 2,04:1, em inglês; "Ações rápidas" a 2,48:1; placeholder a 50% [C] | `src/pages/AssistenteIA.tsx:346`, `src/pages/AssistenteIA.tsx:189`, `src/pages/AssistenteIA.tsx:329` | M |
| CTA.CON-57 | todas | Selo "Online" é fixo: segue verde mesmo com a IA fora | `src/pages/AssistenteIA.tsx:219` | M |
| CTA.CON-58 | 375 | Campo com letra de 14px [M]: abaixo do piso de 16px no celular | `src/pages/AssistenteIA.tsx:329` | M |

**/import-export**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-59 | todas | **A importação está escondida**: a área de envio só surge depois de clicar num cartão, e nada diz isso. Zero primário; 356px (1366) e 668px (1920) vazios abaixo [M] | `src/components/ImportExport/ImportSection.tsx:200`, `src/components/ImportExport/ImportSection.tsx:188`, `src/components/ImportExport/TemplateCard.tsx:25` | A |
| CTA.CON-60 | 375 | Depois de escolher, a área de envio nasce fora da tela ("Selecionar arquivo" em y=838 de 812): parece que nada aconteceu [M] | `src/components/ImportExport/ImportSection.tsx:200` | M |
| CTA.CON-61 | todas | Botão dentro de botão (HTML inválido; leitor de tela e teclado confundem) [C] | `src/components/ImportExport/TemplateCard.tsx:25`, `src/components/ImportExport/TemplateCard.tsx:48` | M |
| CTA.CON-62 | todas | "Baixar template" recuado 12px do texto; "template" em inglês; menu "Import/Export" e título "Importar / Exportar" | `src/components/ImportExport/TemplateCard.tsx:48`, `src/components/layout/sidebar/sidebarNavData.ts:304` | B |

**/automacoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-63 | 375, todos | **Tela quebrada**: coluna de texto com 65px, uma palavra por linha; "Executar" por cima de "Aprovação de Movimentações Críticas"; texto vaza até 50px; cartões de 282 a 322px ou mais; página de 2112px [M] | `src/pages/Automacoes.tsx:287`, `src/pages/Automacoes.tsx:331` | A |
| CTA.CON-64 | todas | **Interruptor não grava**: avisa "ativado", mas ao recarregar volta ao padrão [M] | `src/pages/Automacoes.tsx:102`, `src/pages/Automacoes.tsx:110` | A |
| CTA.CON-65 | todas | "Executar" em "Auto-Bloqueio de Lotes Vencidos" põe em quarentena todos os lotes vencidos no 1o clique, sem confirmação [C] | `src/pages/Automacoes.tsx:332`, `src/pages/Automacoes.tsx:124` | A |
| CTA.CON-66 | todas | "Executar" ativo em automação INATIVA; responde "Será executado conforme programado", e nada foi programado [M] | `src/pages/Automacoes.tsx:336`, `src/pages/Automacoes.tsx:230` | M |
| CTA.CON-67 | 1366 | Estado mostrado 3 vezes (ícone, selo, interruptor); título 20px sem classe de tamanho, maior que o de seção [M] | `src/pages/Automacoes.tsx:300`, `src/pages/Automacoes.tsx:346` | B |
| CTA.CON-68 | todas | "Automações & Workflows" contra "Automações" no menu | `src/pages/Automacoes.tsx:270` | B |

**/modo-offline**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-69 | todas | **Selo "SINCRONIZADO" falso**: só reflete a internet. Aparece com 0 registros baixados e com 3 operações pendentes [M] | `src/pages/ModoOffline.tsx:188`, `src/pages/ModoOffline.tsx:192` | A |
| CTA.CON-70 | claro, com pendências | **Aviso "3 operações pendentes" invisível**: letra branca sobre fundo quase branco, 1,07:1 [M] | `src/pages/ModoOffline.tsx:292`, `src/pages/ModoOffline.tsx:295`, `src/pages/ModoOffline.tsx:285`, `src/index.css:416` | A |
| CTA.CON-71 | 375, com pendências | Botão "Sincronizar" passa da tela: x=201 a 388 em 375 [M] | `src/pages/ModoOffline.tsx:286`, `src/pages/ModoOffline.tsx:307` | A |
| CTA.CON-72 | 375 (toque) e teclado | **"Baixar" por tabela nunca aparece no celular**: opacidade 0, só surge com mouse. Continua tocável, invisível [M] | `src/pages/ModoOffline.tsx:356` | A |
| CTA.CON-73 | todas | Ícones dos indicadores a 20% de opacidade: 1,3:1, somem [C sobre classe] | `src/pages/ModoOffline.tsx:257` | M |
| CTA.CON-74 | vazio | Check em cartão com 0 registros parece "concluído"; barra só vale 0 ou 100% | `src/pages/ModoOffline.tsx:380`, `src/pages/ModoOffline.tsx:383` | M |
| CTA.CON-75 | 1920 | Título em x=300, cartões x=460 a 1740, botão até x=1899: três margens [M] | `src/components/templates/BasePageTemplate.tsx:50`, `src/components/templates/BasePageTemplate.tsx:68` | M |
| CTA.CON-76 | todas | "0.0 KB" com ponto | `src/pages/ModoOffline.tsx:172`, `src/pages/ModoOffline.tsx:236` | B |

**/seguranca**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| CTA.CON-77 | todas | **2FA sempre 0/30 "incompleto"**, mesmo ativado em /perfil ou na aba MFA; ninguém passa de 70 pontos [C] | `src/components/security/SecurityOverview.tsx:106` | A |
| CTA.CON-78 | todas | Lista manda completar etapas, mas nenhuma linha leva a lugar algum | `src/components/security/SecurityOverview.tsx:214` | M |
| CTA.CON-79 | 375 | Selo "CRÍTICO" (116x38, 18px) encosta no título (ambos em x=238), que quebra em 3 linhas de 96px [M]; o selo vai até x=354 e passa por cima da borda direita do card (cerca de x=351) | `src/components/security/SecurityOverview.tsx:170`, `src/components/security/SecurityOverview.tsx:186` | M |
| CTA.CON-80 | 375 | 6 abas só com ícone, sem nome, de 53x28px [M]: triângulo para "Acessos" e cadeado para "Dispositivos" não se adivinham | `src/pages/Seguranca.tsx:35`, `src/pages/Seguranca.tsx:38` | A |
| CTA.CON-81 | 375 | Ícone do título espremido: 20x32 em vez de 32x32 [M] | `src/pages/Seguranca.tsx:25` | B |
| CTA.CON-82 | todas | Nota de 48px (teto 32); número e selo vermelhos com barra laranja; selo de 18px | `src/components/security/SecurityOverview.tsx:194`, `src/components/security/SecurityOverview.tsx:199` | B |
| CTA.CON-83 | todas | Três nomes para a mesma coisa: "MFA", "Autenticação MFA", "Autenticação em Duas Etapas" | `src/pages/Seguranca.tsx:50`, `src/components/security/SecurityOverview.tsx:107`, `src/pages/profile/ProfilePage.tsx:425` | B |
| CTA.CON-84 | 375 | Pontos quebram em 2 linhas ("0/30" / "PTS") [E] | `src/components/security/SecurityOverview.tsx:235` | B |

### Administração (114 achados: 22 A, 53 M, 39 B)

**Causas comuns a várias rotas deste grupo**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-G1 | 375 normal | Em usuários, cobranças, acesso-ip, webhook-events e backups a última coluna (a ação) fica fora da vista ou cortada; a tabela rola para o lado sem nenhum sinal | `src/components/ui/table.tsx:7`, `src/pages/admin/UsersPage.tsx:430`, `src/pages/admin/cobrancas/CobrancasTabela.tsx:48`, `src/pages/admin/acessoIp/IpTabela.tsx:46` | A |
| ADM.ADM-G2 | 1366 normal | Linhas de 69 a 73px só por causa do botão de 36–40px somado a 32px de respiro; cabem 3 a 5 linhas (piso 8) | `src/components/ui/table.tsx:78`, `src/components/ui/button.tsx:24` | M |
| ADM.ADM-G3 | todas | Ícone afastado do texto nos botões (16px em vez de 8) | `src/components/ui/button.tsx:9`, `src/pages/admin/ApiPortalPage.tsx:102`, `src/pages/admin/CircuitBreakersPage.tsx:60`, `src/pages/admin/AutomacoesPage.tsx:302` | B |
| ADM.ADM-G4 | 1366 escuro | Ícone de calendário do campo de data some (preto no preto), visto em acesso-ip | `src/pages/admin/acessoIp/IpNovoForm.tsx:53` | M |

**/admin/usuarios**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-US1 | 375 normal | Nível de Acesso cortado; Status e o menu "⋮" fora da vista. Quem precisa mudar um cargo não vê onde clicar | `src/pages/admin/UsersPage.tsx:430` | A |
| ADM.ADM-US2 | 375 extremo | Avatar vira oval; nome e e-mail cortados sem reticências | `src/pages/admin/UsersPage.tsx:438`, `src/pages/admin/UsersPage.tsx:441` | M |
| ADM.ADM-US3 | 1366 normal | 5 linhas (73px) em vez de 8 | `src/pages/admin/UsersPage.tsx:436` | M |
| ADM.ADM-US4 | todas | Título do card começa em x=24 e a tabela em x=16 | `src/pages/admin/UsersPage.tsx:412`, `src/pages/admin/UsersPage.tsx:416` | B |
| ADM.ADM-US5 | todas | "Administrador" em vermelho = cor de erro | `src/pages/admin/UsersPage.tsx:379` | B |
| ADM.ADM-US6 | código | "Reativar" aparece vermelho e com lixeira; "Desativar" também usa lixeira, que sugere excluir | `src/pages/admin/UsersPage.tsx:507` | M |
| ADM.ADM-US7 | código | Na própria linha, "Alterar Cargo" e "Desativar" ficam apagados e o motivo está em `title`, mas o item desabilitado não recebe o ponteiro, então a explicação nunca aparece | `src/pages/admin/UsersPage.tsx:490`, `src/components/ui/dropdown-menu.tsx:82` | M |
| ADM.ADM-US8 | código | Confirmação mostra o código do cargo: "Papel atualizado para operador" (e não diz de quem) | `src/pages/admin/UsersPage.tsx:182` | B |
| ADM.ADM-US9 | código | "Encerrar todas as sessões" derruba o usuário sem pedir confirmação (já em estados.md, repetido por ser desta tarefa) | `src/pages/admin/UsersPage.tsx:748` | A |
| ADM.ADM-US10 | vazio | Só "Nenhum usuário encontrado.", igual para busca sem resultado e base vazia | `src/pages/admin/UsersPage.tsx:524` | B |

**/admin/roles**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-RO1 | todas, tema claro | Painel inferior cinza-escuro chapado, quadradinho do escudo cinza com ícone laranja quase ilegível, bordas e divisórias escuras. No escuro está correto | `src/index.css:426`, `src/pages/admin/RolesPage.tsx:154` | A |
| ADM.ADM-RO2 | todas | "Configure os níveis de acesso", mas a tela só mostra; o caminho certo vem em texto, sem link | `src/pages/admin/RolesPage.tsx:133` | M |
| ADM.ADM-RO3 | todas | Administrador: "Acesso total ao sistema" e logo abaixo "Nenhuma permissão concedida". Os dados são fictícios; a contradição real depende do banco (NÃO VERIFICADO) | `src/pages/admin/RolesPage.tsx:41`, `src/pages/admin/RolesPage.tsx:187` | B |
| ADM.ADM-RO4 | todas | "1 USUÁRIOS" | `src/pages/admin/RolesPage.tsx:164` | B |
| ADM.ADM-RO5 | todas | "Ver permissões detalhadas" recuado 12px em relação ao texto acima e sem sinal de que abre algo (o `justify-between` está sem o 2º elemento) | `src/pages/admin/RolesPage.tsx:200` | B |
| ADM.ADM-RO6 | 375 | Descrição encosta no botão Atualizar | `src/pages/admin/RolesPage.tsx:131` | B |

**/admin/auditoria**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-AU1 | 375 normal/extremo | Tabela ilegível: 38 textos sobrepostos entre linhas, 36 a 50 cortados, cabeçalho não corresponde à coluna abaixo | `src/components/data/VirtualizedTable.tsx:45`, `src/components/data/VirtualizedTable.tsx:71`, `src/components/data/VirtualizedTable.tsx:80` | A |
| ADM.ADM-AU2 | 1366 normal | Mesmo defeito no computador: "Usuário" em x=510 e os nomes em x=453; "Detalhes" em x=1063 e o texto em x=946 | `src/components/data/VirtualizedTable.tsx:85`, `src/pages/admin/AuditLogPage.tsx:232` | A |
| ADM.ADM-AU3 | código | Buscar por entidade, ID ou nome tende a voltar vazio: após 400ms o servidor filtra só por **começo do e-mail**. O campo promete "usuário, entidade, ID" | `src/pages/admin/AuditLogPage.tsx:70`, `src/services/auditService.ts:66`, `src/pages/admin/AuditLogPage.tsx:187` | A |
| ADM.ADM-AU4 | todas | Relatório técnico em markdown cru (`##`, `**`), 10px, ocupa y=150–733 em 1366 e empurra indicadores, busca e tabela para fora da dobra | `src/pages/admin/AuditLogPage.tsx:139`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:116` | A |
| ADM.ADM-AU5 | todas | Selos fixos no código passam por medição: "Integridade — Verificada v3.0", "Documentação — Atualizada em tempo real" | `src/components/admin/AuditoriaEnterpriseViewer.tsx:128` | M |
| ADM.ADM-AU6 | 375 | Relatório corta 25px à direita sem rolagem; ícone do título encolhe; título em 3 linhas ao lado do botão | `src/components/admin/AuditoriaEnterpriseViewer.tsx:100` | M |
| ADM.ADM-AU7 | vazio | Caixa vazia de 500px e a mensagem solta **abaixo** dela, falando em "filtros atuais" mesmo sem filtro | `src/pages/admin/AuditLogPage.tsx:226`, `src/pages/admin/AuditLogPage.tsx:349` | M |
| ADM.ADM-AU8 | código | "Eventos Hoje" e "Logins registrados" contam só os 100 da página aberta; "Total" conta tudo | `src/hooks/useAuditLog.ts:81`, `src/pages/admin/AuditLogPage.tsx:58` | M |
| ADM.ADM-AU9 | 375 | Atualizar sozinho numa linha | `src/pages/admin/AuditLogPage.tsx:182` | B |
| ADM.ADM-AU10 | código (carregando) | Falta um espaço: a classe vira `w-4animate-spin`; o ícone perde a largura e não gira | `src/pages/admin/AuditLogPage.tsx:200` | B |

**/admin/auditoria-critica**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-AC1 | 1366/375 | 1ª linha em y=541: card só para título e busca, faixa de abas e outro título | `src/pages/admin/AuditoriaCriticaPage.tsx:476` | M |
| ADM.ADM-AC2 | todas | Texto para o administrador fala em "RPCs SECURITY DEFINER" | `src/pages/admin/AuditoriaCriticaPage.tsx:483` | B |
| ADM.ADM-AC3 | vazio, 375 | Vazio em uma linha dentro da tabela; em 375 centraliza na largura da tabela e aparece cortado | `src/pages/admin/AuditoriaCriticaPage.tsx:172`, `src/pages/admin/AuditoriaCriticaPage.tsx:290`, `src/pages/admin/AuditoriaCriticaPage.tsx:352`, `src/pages/admin/AuditoriaCriticaPage.tsx:429` | M |
| ADM.ADM-AC4 | 375 | Aba "Ações críticas" perde o ícone por falta de largura | `src/pages/admin/AuditoriaCriticaPage.tsx:508` | B |
| ADM.ADM-AC5 | código | Falha nas movimentações e na aba XP aparece como "nenhuma" | `src/pages/admin/AuditoriaCriticaPage.tsx:349`, `src/pages/admin/AuditoriaCriticaPage.tsx:278`, `src/pages/admin/AuditoriaCriticaPage.tsx:426` | M |

**/admin/automacoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-AT1 | 375 normal/vazio | No card "Execuções das integrações" o filtro e o CSV saem 40px para fora do card e ficam cortados | `src/pages/admin/AutomacoesPage.tsx:435`, `src/pages/admin/AutomacoesPage.tsx:446` | A |
| ADM.ADM-AT2 | 1366/375 | A única tarefa da tela (Aprovar/Ignorar reposição) fica depois da tabela de execuções inteira, sem paginação; no extremo a página de 375 tem 99.748px | `src/pages/admin/AutomacoesPage.tsx:434`, `src/pages/admin/AutomacoesPage.tsx:531` | A |
| ADM.ADM-AT3 | todas | Card "Saúde da sincronização" só com título e ~85px em branco. A simulação não devolve esse dado; o código não prevê carregando nem sem dados | `src/pages/admin/AutomacoesPage.tsx:346` | M |
| ADM.ADM-AT4 | 1366 | "há cerca de 1 hora" em 24px quebra em 2 linhas e estica os 4 cards | `src/pages/admin/AutomacoesPage.tsx:314`, `src/components/ui/stat-card.tsx:34` | M |
| ADM.ADM-AT5 | todas | "Execuções com erro 12" igual aos demais: nada chama atenção | `src/pages/admin/AutomacoesPage.tsx:312` | M |
| ADM.ADM-AT6 | todas | A tela diz que a tabela "não tem nenhuma tela que a exiba", e ela é essa tela | `src/pages/admin/AutomacoesPage.tsx:439` | M |
| ADM.ADM-AT7 | código | Aprovar e Ignorar dão o mesmo aviso, sem dizer o quê nem de qual produto; Ignorar não tem volta (o botão só existe em pendente, :591) | `src/pages/admin/AutomacoesPage.tsx:196` | M |
| ADM.ADM-AT8 | código | Estoque, Ponto e Sugerido alinhados à esquerda, sem milhar | `src/pages/admin/AutomacoesPage.tsx:561` | B |
| ADM.ADM-AT9 | todas | "ver payload" | `src/pages/admin/AutomacoesPage.tsx:508` | B |

**/admin/backups**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-BK1 | todas | Aviso colado na tabela (0px); vale também para o aviso de sucesso ou falha | `src/pages/admin/BackupsPage.tsx:45`, `src/components/templates/BasePageTemplate.tsx:68` | M |
| ADM.ADM-BK2 | 375 | Nome do arquivo quebra em 6 linhas (linha de 153px) e "Baixar" sai cortado | `src/pages/admin/backups/BackupsTabela.tsx:42` | A |
| ADM.ADM-BK3 | todas | "46.0 MB" (ponto) | `src/pages/admin/backups/BackupsTabela.tsx:23` | B |
| ADM.ADM-BK4 | 1920 | Título e botão na largura total, tabela em 1280px centralizada: bordas desencontradas (x=292 e x≈458) | `src/components/templates/BasePageTemplate.tsx:27` | M |

**/admin/cobrancas**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-CO1 | 1366 normal/extremo | Só 2 linhas na 1ª dobra; no extremo Pagador quebra em 11 linhas (253px) e o botão de detalhes sai da tela | `src/pages/admin/cobrancas/CobrancasTabela.tsx:57`, `src/pages/admin/cobrancas/CobrancasTabela.tsx:56`, `src/pages/admin/cobrancas/CobrancasTabela.tsx:64` | A |
| ADM.ADM-CO2 | 1366 | Aviso + filtros ocupam até y=475 | `src/pages/admin/CobrancasPage.tsx:46` | M |
| ADM.ADM-CO3 | 375 | Só "Criada em" e "Pagador" aparecem; valor e status exigem rolar para o lado | `src/pages/admin/cobrancas/CobrancasTabela.tsx:42` | A |
| ADM.ADM-CO4 | todas | "Pago" na cor da marca; "Expirado", "Cancelado" e "Falhou" no mesmo vermelho | `src/pages/admin/cobrancas/CobrancasTabela.tsx:23` | M |

**/admin/acesso-ip**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-IP1 | 1366 | 3 linhas na 1ª dobra | `src/pages/admin/acessoIp/IpTabela.tsx:55`, `src/pages/admin/AcessoIpPage.tsx:34` | M |
| ADM.ADM-IP2 | 375 | Nenhuma linha na 1ª dobra; Expira em, Ativo e excluir fora da vista | `src/pages/admin/acessoIp/IpTabela.tsx:43` | A |
| ADM.ADM-IP3 | todas | "Adicionar" apagado sem dizer o motivo; Descrição sem exemplo | `src/pages/admin/acessoIp/IpNovoForm.tsx:47` | B |
| ADM.ADM-IP4 | 1366 escuro | Calendário invisível | ver ADM-G4 | M |

**/admin/webhook-events**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-WH1 | 375 | Status e "Reprocessar" fora da vista; ID quebra em 4 linhas (rh 97) | `src/pages/admin/WebhookEventsPage.tsx:101` | A |
| ADM.ADM-WH2 | 375 extremo | Selo de Origem em 11 linhas (rh 197) | `src/pages/admin/WebhookEventsPage.tsx:98` | B |
| ADM.ADM-WH3 | todas | Coluna "Processado" mostra "Recebido", "Ignorado", "Falhou" | `src/i18n/locales/pt-BR.json:465`, `src/pages/admin/WebhookEventsPage.tsx:85` | M |
| ADM.ADM-WH4 | 1366 | Linhas alternam 52 e 69px conforme há botão | `src/pages/admin/WebhookEventsPage.tsx:118` | B |

**/admin/eventos**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-EV1 | todas | "Reenviar janela" desabilitado sem explicação | `src/components/admin/eventos/ReenviarJanelaDialog.tsx:56` | M |
| ADM.ADM-EV2 | vazio | Orienta "Cadastre um destino na tabela evento_destinos": o usuário não tem como | `src/i18n/locales/pt-BR.json:1329` | M |
| ADM.ADM-EV3 | todas | Alerta só pela cor (número vermelho, sem ícone); no escuro o vermelho é o mesmo do claro sobre fundo escuro | `src/components/admin/eventos/SaudeFila.tsx:95`, `src/index.css:400` | M |
| ADM.ADM-EV4 | todas | Cards dentro de card; milhar sem ponto ("3000") | `src/pages/admin/MalhaEventosPage.tsx:77`, `src/components/admin/eventos/SaudeFila.tsx:95` | B |
| ADM.ADM-EV5 | 375 | 4 indicadores empilhados, ~126px cada | `src/components/admin/eventos/SaudeFila.tsx:27` | B |

**/admin/funcionalidades**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-FF1 | código | A lixeira apaga a funcionalidade na hora, sem confirmar, a 4px do "Ocultar" (já em estados.md; aqui pela proximidade) | `src/pages/admin/FeatureFlagsPage.tsx:262` | A |
| ADM.ADM-FF2 | 1366/375 | Ligar/desligar fica abaixo da dobra: indicadores e formulário de criação vêm antes | `src/pages/admin/FeatureFlagsPage.tsx:163`, `src/pages/admin/FeatureFlagsPage.tsx:215` | M |
| ADM.ADM-FF3 | código | O interruptor muda o sistema para todos sem confirmar; o texto do topo avisa, o controle não | `src/pages/admin/FeatureFlagsPage.tsx:263` | M |
| ADM.ADM-FF4 | todas | "Desligadas" e "Ocultas" com o mesmo ícone | `src/pages/admin/FeatureFlagsPage.tsx:166` | B |
| ADM.ADM-FF5 | 375 | 4 indicadores empilhados | `src/pages/admin/FeatureFlagsPage.tsx:163` | B |

**/admin/integracoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-IN1 | normal/extremo | "Ops! Algo deu errado". **Artefato**: a simulação põe texto em `ultima_execucao` (`mock.cjs:31` não reconhece "ultima_" como data). Resta a fragilidade: uma data inválida derruba a tela inteira. Que esta seja a linha do erro é inferência, a mensagem não foi capturada | `src/components/integracoes/CatalogoMestreCard.tsx:36` | B |
| ADM.ADM-IN2 | tela de erro | O botão principal é "Página Inicial"; o que resolve ("Recarregar") é secundário | `src/components/common/RouteErrorBoundary.tsx:55` | M |
| ADM.ADM-IN3 | vazio 1366 | 6 botões principais iguais (piso: 1) | `src/pages/admin/IntegrationsPage.tsx:233` | M |
| ADM.ADM-IN4 | vazio 375 | Ícone encolhe a ~8px, título em 3 linhas, selo em 2 | `src/components/integracoes/CatalogoMestreCard.tsx:30` | M |
| ADM.ADM-IN5 | todas | Texto técnico: "secrets das edge functions (painel do Supabase)", "por updated_at", "Cursor" | `src/pages/admin/IntegrationsPage.tsx:163`, `src/components/integracoes/CatalogoMestreCard.tsx:58` | B |
| ADM.ADM-IN6 | código | "Conectando…" sai em verde, como se já tivesse dado certo | `src/pages/admin/IntegrationsPage.tsx:97` | B |

**/admin/observabilidade**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-OB1 | código | Dias fora de ordem sempre que o período cruza o mês, o que o padrão de 30 dias quase sempre faz: "01/12" vem antes de "30/11". Não aparece na captura porque os dados são só de dezembro | `src/pages/admin/ObservabilidadePage.tsx:137`, `src/pages/admin/ObservabilidadePage.tsx:85` | A |
| ADM.ADM-OB2 | 1366 | "Alta" antes de "Crítica" e com vermelhos quase iguais; "Baixa" na cor da marca | `src/pages/admin/ObservabilidadePage.tsx:72` | M |
| ADM.ADM-OB3 | código | Com a ordem fixa de OB2, a barra precisa do maior valor (hoje usa o 1º item) | `src/pages/admin/ObservabilidadePage.tsx:331` | M |
| ADM.ADM-OB4 | todas | "Critica" e "Media" sem acento, selo de 10px centralizado | `src/pages/admin/ObservabilidadePage.tsx:323` | B |
| ADM.ADM-OB5 | todas | Legenda 16px, maior que os eixos (12px) | `src/pages/admin/ObservabilidadePage.tsx:292` | B |
| ADM.ADM-OB6 | 1366/1920 | Período e Recalcular caem para baixo do título apesar de sobrar largura | `src/pages/admin/ObservabilidadePage.tsx:228` | M |

**/admin/telemetria**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-TE1 | 1366 | Filtros no meio da página (y≈1180), abaixo dos indicadores e gráficos que eles mudam | `src/pages/admin/AdminTelemetriaPage.tsx:421`, `src/pages/admin/AdminTelemetriaPage.tsx:410` | A |
| ADM.ADM-TE2 | 375 extremo | "123456.8s" sai 9px do card | `src/components/telemetry/TelemetryStatsCards.tsx:46`, `src/pages/admin/AdminTelemetriaPage.tsx:316` | M |
| ADM.ADM-TE3 | 1366 | "Sem dados" colado no topo de ~290px vazios | `src/components/admin/telemetry/TelemetryCharts.tsx:181` | M |
| ADM.ADM-TE4 | extremo | Eixo corta "3000000ms" para "0000000ms" | `src/components/admin/telemetry/TelemetryCharts.tsx:217` | M |
| ADM.ADM-TE5 | todas | Os filtros não dizem o que filtram: "Todas" | `src/pages/admin/AdminTelemetriaPage.tsx:431` | B |
| ADM.ADM-TE6 | todas | "Limpar +7d", que apaga dados, é igual a CSV e PDF ao lado | `src/pages/admin/AdminTelemetriaPage.tsx:399` | B |
| ADM.ADM-TE7 | código | Cores trocadas na pizza quando falta uma severidade: a cor segue a posição, não o tipo | `src/components/admin/telemetry/TelemetryCharts.tsx:113` | M |

**/admin/saude-backend**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-SB1 | todas | Conteúdo em 10–11px | `src/pages/admin/BackendHealthPage.tsx:97` | A |
| ADM.ADM-SB2 | código | Cache abaixo de 80% nunca fica vermelho: o teste `< 90` vem antes | `src/pages/admin/BackendHealthPage.tsx:175` | M |
| ADM.ADM-SB3 | vazio | Dois cards de ~390px com uma frase cada; "Maiores tabelas" vazio sem mensagem | `src/pages/admin/BackendHealthPage.tsx:260` | M |
| ADM.ADM-SB4 | 1366/375 normal | Altura fixa corta a última linha das listas (5 sobreposições de borda) | `src/pages/admin/BackendHealthPage.tsx:260` | B |
| ADM.ADM-SB5 | todas | Todos os indicadores verdes iguais; estado só pela cor | `src/pages/admin/BackendHealthPage.tsx:86` | M |
| ADM.ADM-SB6 | todas | "calls · avg · max · total · rows", "99.2%", "310ms" | `src/pages/admin/BackendHealthPage.tsx:221` | B |
| ADM.ADM-SB7 | 375 | "1840 MB" em 2 linhas | `src/pages/admin/BackendHealthPage.tsx:94` | M |

**/admin/circuit-breakers**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-CB1 | todas | Selo "CLOSED" em verde: para leigo "fechado" parece parado, e aqui é o estado bom | `src/pages/admin/CircuitBreakersPage.tsx:86` | A |
| ADM.ADM-CB2 | todas | Tudo zero e "Todos os circuitos operacionais": os números são só deste navegador, desde que a página carregou, mas o texto promete "monitoramento em tempo real das integrações" | `src/pages/admin/CircuitBreakersPage.tsx:20` | M |
| ADM.ADM-CB3 | todas | "—%" | `src/pages/admin/CircuitBreakersPage.tsx:80` | B |
| ADM.ADM-CB4 | 1366 | Título do card (24px) compete com o da tela | `src/pages/admin/CircuitBreakersPage.tsx:71` | B |
| ADM.ADM-CB5 | 375 | "Atualizar" espremido contra o texto; ícone encolhido | `src/pages/admin/CircuitBreakersPage.tsx:49` | M |

**/admin/simulacao**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-SI1 | código | Campo de quantidade apagado: vira "não é número", a confirmação fala em "NaN requisições" e o resultado é "0/0 sucessos" com selo "Sistema Resiliente (10/10)" | `src/pages/admin/SimulationPage.tsx:27` | M |
| ADM.ADM-SI2 | código | "Sistema Resiliente (10/10)" para qualquer rodada sem falha, até com 1 evento | `src/pages/admin/SimulationPage.tsx:335` | M |
| ADM.ADM-SI3 | todas | "Execute milhares de cenários" x "Teto de 200 eventos por rodada", este em 10px | `src/pages/admin/SimulationPage.tsx:167` | M |

**/admin/configuracoes**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-CF1 | 375, todos | 5 abas em 2 colunas numa faixa de altura fixa (40px): Avisos e Segurança vazam sem fundo e **"Avançado" fica escondida atrás do card** | `src/pages/admin/SettingsPage.tsx:171`, `src/components/ui/tabs.tsx:15` | A |
| ADM.ADM-CF2 | código | Zona de perigo invertida: "limpar cache", recuperável, é o botão vermelho cheio; "resetar operações", que não tem volta, é contorno discreto. O texto chama ambos de irreversíveis | `src/pages/admin/SettingsPage.tsx:386` | M |
| ADM.ADM-CF3 | código | Se a leitura falhar, a tela mostra os valores padrão como se fossem os salvos; Salvar grava por cima (já em estados.md) | `src/pages/admin/SettingsPage.tsx:81` | A |
| ADM.ADM-CF4 | todas | Nada indica alteração não salva; Salvar fica sempre ativo e trocar de aba não avisa | `src/pages/admin/SettingsPage.tsx:412` | M |
| ADM.ADM-CF5 | todas | "Restaurar Padrao", "Salvar Alteracoes" (já em textos.md) | `src/pages/admin/SettingsPage.tsx:414` | B |
| ADM.ADM-CF6 | 1920 | Campos de ~750px para "CDC-01" | `src/pages/admin/SettingsPage.tsx:169` | B |
| ADM.ADM-CF7 | todas | "America/Sao_Paulo (UTC-03:00)" | `src/pages/admin/SettingsPage.tsx:220` | B |

**/admin/api**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| ADM.ADM-AP1 | estado de falha | Sem "Tentar de novo"; "Swagger UI (CDN indisponível)" | `src/pages/admin/ApiPortalPage.tsx:63` | M |
| ADM.ADM-AP2 | 1366 | Botões caem para baixo do título com largura sobrando | `src/pages/admin/ApiPortalPage.tsx:89` | B |
| ADM.ADM-AP3 | todas | "Abrir no editor" leva a um site externo sem o arquivo; a explicação só aparece ao passar o mouse | `src/pages/admin/ApiPortalPage.tsx:105` | B |

### Janelas (modais) e painéis laterais (63 achados: 14 A, 38 M, 11 B)

**Sistêmicos (uma correção vale para todos)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.S1 | 375 e 1366 | Modal mais alto que a tela é cortado em cima e embaixo e **não rola**. Detalhe de produto: 839 em 812 (375 normal), 1029 em 812 (375 extremo, X em y=-91), 853 em 768 (1366 extremo, X em y=-26). Novo produto: 820 em 812 | `src/components/ui/dialog.tsx:39` | A |
| MOD.S2 | 375 | Conteúdo empurra o modal para a direita e os botões saem da tela: pedido 411 em 373, romaneio 536 (extremo 665), troca 431, assinatura 443 | `src/components/ui/dialog.tsx:39` | A |
| MOD.S3 | 1366 e 375 | Ao fechar com Esc o foco cai em BODY nos diálogos abertos por estado (tarefa, distribuir, romaneio, movimentação, pedido, compra, detalhe/rejeitar ajuste, inspeção, kanban, convidar/editar usuário, inventário, meta, triagem, regra de reposição, produto, troca, busca global, salvar filtro). Devolve certo onde existe `DialogTrigger` (recebimento, importar NF, lote, posição, novo ajuste, custódia, checkpoint, ocorrência, agendamento, assinatura) | `src/components/ui/dialog.tsx:36` | M |
| MOD.S4 | 375 | Botões do rodapé empilhados com **0px** entre si (Criar/Cancelar colados) | `src/components/ui/dialog.tsx:61`, `src/components/ui/sheet.tsx:79` | M |
| MOD.S5 | 375 | Modal encosta nas duas bordas (x=0, w=375), cantos retos | `src/components/ui/dialog.tsx:39` | M |
| MOD.S6 | todas | X de fechar mede 16x16 (piso do briefing: 24 mínimo, 44 no celular) | `src/components/ui/dialog.tsx:45`, `src/components/ui/sheet.tsx:63` | M |
| MOD.S7 | todas | Contorno de foco (4px) invade o rótulo do campo: distância rótulo-campo de 3px. Aparece em todo formulário que já abre com foco | `src/index.css:636` | M |
| MOD.S8 | todas | Menu inteiro ganha moldura laranja grossa ao abrir (usuário, filtros salvos, ações do lote, ações do usuário), como se houvesse erro | `src/index.css:636` | M |
| MOD.S9 | 1366 e 375, produto de nome longo | Lista aberta estoura: Select 620 de largura (em 375, 255 fora da tela); busca de produto 923 (em 375, 549 fora) | `src/components/ui/select.tsx:69`, `src/components/common/ProdutoSearchSelect.tsx:105` | A |
| MOD.S10 | 375 | Título centralizado disputa espaço com o X (Importar NF, Regra de reposição, Custódia) | `src/components/ui/dialog.tsx:55` | B |
| MOD.S11 | 1366 | Clicar fora fecha o formulário e o que foi digitado se perde sem aviso (testado em Novo recebimento: digitei o lote, cliquei fora, reabri: vazio) | `src/components/ui/dialog.tsx:36` | M |

**Novo recebimento**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.NR1 | 1366, envio vazio | Com os erros o modal passa da altura e os botões Cancelar/Criar ficam cortados embaixo; o foco permanece em "Criar", não vai ao 1º campo com erro | `src/features/receiving/components/NovoRecebimentoDialog.tsx:149` | M |
| MOD.NR2 | Select de produto aberto | SKU some no item destacado (cinza sobre laranja) | `src/features/receiving/components/novo-recebimento/FormFields.tsx:67` | M |

**Lotes: novo lote, trilha**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.NL1 | 375 | Botão "Novo Lote" em x=455, fora da tela de 375, sem rolagem lateral: impossível cadastrar lote pelo celular | `src/pages/Lotes.tsx:324` | A |

**Assinatura da conferência**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.AS1 | 375 | Botão "Confirmar" vai de x=293 a 419 (44px fora); área de desenho também cortada. S2 sozinha não basta (medido) | `src/components/conferencia/AssinaturaDigital.tsx:146`, `src/components/conferencia/AssinaturaDigital.tsx:118` | A |

**Detalhe de posição (/posicoes)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.DP1 | 375, rolado ao fim | "Ver Rastreio", "Mover" e "Separar" ficam em y=756, **cobertos pela barra inferior**: não dá para tocar | `src/features/inventory/components/PosicaoDetalhesDialog.tsx:43` | A |
| MOD.DP2 | 1366 | Cabeçalho do sistema cobre o título do painel (painel em y=38, cabeçalho de 64) | `src/features/inventory/components/PosicaoDetalhesDialog.tsx:43` | A |
| MOD.DP3 | 375 | Fileira de botões tem 386 de largura: "Separar" passa da borda | `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:43` | M |

**Detalhe da ocupação, filtros do estoque**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.FE1 | 1366 e 375 | Opções de status a cada ~24px com caixa de 16: difícil no toque | `src/features/inventory/components/EstoqueFilterSheet.tsx:94` | M |
| MOD.FE2 | 1366 e 375 | "Limpar" colado ao X de fechar | `src/features/inventory/components/EstoqueFilterSheet.tsx:83` | B |

**Novo ajuste, detalhe e rejeição**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.AJ1 | detalhe | Motivo e status saem como gravados no banco: "quebra", "aprovado" | `src/pages/AjustesEstoque.tsx:607` | B |
| MOD.AJ2 | rejeitar | Botão "Rejeitar" laranja, igual ao de aprovar (catalogado em componentes.md; confirmado na tela) | `src/pages/AjustesEstoque.tsx:562` | M |

**Regra de reposição**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.RR1 | 375 | Cancelar/Salvar ficam abaixo da dobra (720 em 688; extremo 756 em 688) e alinhados à esquerda | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:206` | M |

**Nova tarefa e avisos (toast)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.TO1 | erro e sucesso | Os dois são idênticos: fundo branco, ícone preto (rgb 23,23,23). Só o desenho do ícone muda | `src/components/ui/sonner.tsx:10` | M |
| MOD.TO2 | erro | Segundo aviso mostra **"[object Object]"** ao usuário | `src/lib/mutationCache.ts:10`, `src/hooks/useTarefas.ts:53` | A |
| MOD.TO3 | erro e sucesso | Cada ação gera **dois** avisos ("Tarefa criada com sucesso" + "Sucesso / Tarefa criada!"; "Erro ao criar tarefa" + "Não foi possível concluir a ação") | `src/hooks/useTarefas.ts:58`, `src/hooks/useGestaoTarefasPage.ts:140`, `src/lib/mutationCache.ts:9`, `src/hooks/useGestaoTarefasPage.ts:142` | M |
| MOD.TO4 | 1366 | Aviso cobre as ações do último cartão, no canto inferior direito | `src/components/ui/sonner.tsx:16` | B |

**Nova movimentação**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.MV1 | 1366 e 375 | Conteúdo 1114 em 689 (1366) e 1174 em 729 (375): seis tipos empilhados ocupam a primeira tela, produto e botões ficam escondidos | `src/components/movimentacao/MovimentacaoTipoSelector.tsx:22` | M |
| MOD.MV2 | idem | Cancelar/Registrar só depois de rolar | `src/components/movimentacao/NovaMovimentacaoDialog.tsx:133` | M |
| MOD.MV3 | todas | Rótulo "DETALHES" com emoji e em caixa alta | `src/components/movimentacao/MovimentacaoDetalhesForm.tsx:28` | B |

**Detalhe de movimentação e de inspeção (painel lateral)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.DM1 | 1366 | Lista recuada 16px em relação ao título, e a data encosta no primeiro rótulo; cerca de 70% do painel vazio | `src/pages/inventory/StockMovementsPage.tsx:458`, `src/pages/quality/QualityPage.tsx:399` | M |

**Novo romaneio**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.RO1 | com 1 item | Criar/Cancelar escondidos (776 em 651 em 1366; 888 em 688 em 375) | `src/components/romaneios/NovoRomaneioDialog.tsx:243` | M |

**Detalhe do romaneio**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.RD1 | 375 | Colunas Status e Ações fora da tela. S2 devolve o resto; a lixeira continua exigindo rolar a tabela (medido) | `src/components/romaneios/RomaneioDetalhesDialog.tsx:119` | A |
| MOD.RD2 | 1366 e 375, claro e escuro | Status "Rascunho" ilegível (catalogado em cor.md; confirmado nos dois modos) | `src/components/romaneios/RomaneioDetalhesDialog.tsx:141` | A |
| MOD.RD3 | adicionar item | Formulário abre abaixo da tabela, botões fora da vista (867 em 651; 964 em 688) e o foco não vai ao 1º campo | `src/components/romaneios/RomaneioDetalhesDialog.tsx:235` | M |

**Novo pedido**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.PD1 | 375 | Todos os campos e os dois botões cortados à direita (411 em 373). Com S2 resta só a lixeira cortada (medido) | `src/pages/orders/OrdersPage.tsx:423` | A |
| MOD.PD2 | 1366 e 375 | Rodapé colado na linha do item (0px) | `src/pages/orders/OrdersPage.tsx:452` | M |

**Novo pedido de compra e novo fornecedor**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.CP1 | todas | Linha do item mostra só "1" e "0", sem dizer qual é quantidade e qual é preço | `src/components/compras/PedidoCompraDialog.tsx:97` | M |
| MOD.CP2 | todas | Um só botão, 48 de altura e largura total, sem Cancelar; os demais modais usam 40 com Cancelar | `src/components/compras/PedidoCompraDialog.tsx:156`, `src/components/compras/FornecedorDialog.tsx:63` | B |

**Detalhe da troca**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.TD1 | 375 | Etapas cortadas ("Con...") e "Fechar" fora da tela (431 em 373). S2 sozinha não basta (medido: 407 em 341) | `src/components/trocas-page/DetalheRegistroDialog.tsx:172` | A |
| MOD.TD2 | 1366 e 375 | Avançar/Recusar só no fim da rolagem (1163 em 689; 1265 em 729) | `src/components/trocas-page/DetalheRegistroDialog.tsx:295` | M |
| MOD.TD3 | todas | Valores com ponto: "R$ 91.25" | `src/components/trocas-page/DetalheRegistroDialog.tsx:239` | M |
| MOD.TD4 | claro | "Crédito Gerado" verde-claro sobre verde-claro, pouco legível | `src/components/trocas-page/DetalheRegistroDialog.tsx:287` | M |

**Registrar troca (montagem)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.RT1 | 1366 | "Registrar" cortado ao meio na borda (738 em 689) | `src/components/trocas-page/NovoRegistroDialog.tsx:111` | M |

**Governança: custódia, checkpoint, ocorrência**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.GV1 | todas | Custódia pede digitar o "ID do operador destino" (código interno que o operador não conhece) | `src/components/governanca/CustodiaTab.tsx:85` | A |
| MOD.GV2 | todas | Campos sem rótulo; quantidade aparece só como "1" e prejuízo como "0" | `src/components/governanca/CustodiaTab.tsx:127`, `src/components/governanca/CheckpointsTab.tsx:95`, `src/components/governanca/OcorrenciasTab.tsx:138` | M |
| MOD.GV3 | ocorrência | "Registrar Ocorrência" em vermelho de exclusão, mas só registra | `src/components/governanca/OcorrenciasTab.tsx:158` | M |
| MOD.GV4 | checkpoint | Emoji nas opções Entrada/Saída | `src/components/governanca/CheckpointsTab.tsx:91` | B |

**Novo cliente, categoria, armazém**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.CD1 | todas | Campos só com placeholder; ao digitar, o nome do campo some | `src/pages/customers/CustomersPage.tsx:229`, `src/pages/categories/CategoriesPage.tsx:235`, `src/pages/warehouses/WarehousesPage.tsx:262` | M |
| MOD.CD2 | armazém | Capacidade aparece como "0" sem identificação | `src/pages/warehouses/WarehousesPage.tsx:305` | M |
| MOD.CD3 | categoria | Cor é uma faixa fina sem explicação | `src/pages/categories/CategoriesPage.tsx:241` | M |
| MOD.CD4 | 375 | Texto de ajuda cortado: "CEP (00000-0", "Código (ex.: A" | `src/pages/customers/CustomersPage.tsx:227`, `src/pages/categories/CategoriesPage.tsx:233` | M |
| MOD.CD5 | todas | Foco fica no botão, não vai ao formulário; Esc não fecha | `src/pages/customers/CustomersPage.tsx:216` | B |
| MOD.CD6 | desativar cliente | Botão laranja (catalogado; confirmado) | `src/pages/customers/CustomersPage.tsx:468` | M |

**Convidar e editar colaborador**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.US1 | 1366 e 375 | Campos sem rótulo e sem Cancelar; ao editar, nome e e-mail aparecem preenchidos sem dizer o que são | `src/pages/admin/UsersPage.tsx:578` | M |

**Editar metas (KPI)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.KP1 | 1366 e 375 | Botões colados na última linha de campos (~0px) | `src/components/kpis-page/KPIMetaDialog.tsx:134` | M |

**Busca global (Ctrl+K)**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.BG1 | buscar "PB-1000" ou "LOT-2026-0001" | Aparece **"Nenhum resultado encontrado."** logo acima de "Resultados do Banco (9)". O usuário lê que não achou (a quantidade 9 é da simulação; a contradição é do código) | `src/components/common/GlobalSearchDialog.tsx:190`, `src/components/common/GlobalSearchDialog.tsx:226` | A |
| MOD.BG2 | ao abrir | Ícone do primeiro item some sobre o destaque laranja | `src/components/ui/command.tsx:115` | B |
| MOD.BG3 | todas | Contorno do campo encosta na lupa e corta em cima | `src/index.css:636` | B |

**Central de notificações**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.NO1 | 375 | 384 de largura em tela de 375: 9px cortados | `src/components/notifications/NotificationCenter.tsx:125` | M |
| MOD.NO2 | claro e escuro | Não lidas e faixa de push em laranja forte, texto cinza com pouco contraste | `src/components/notifications/NotificationCenter.tsx:54` | M |

**Filtros salvos**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.FS1 | salvar filtro | Mostra código JSON ao usuário | `src/components/filters/SavedFiltersDropdown.tsx:205` | M |

**Menu do usuário, gaveta mobile, botão central (FAB), select aberto**

| Id | Onde | Defeito | Evidência | Gravidade |
|---|---|---|---|---|
| MOD.FB1 | 375 | Quatro ações em três colunas: uma fica sozinha na segunda linha | `src/components/organisms/layout/MobileNavigation.tsx:90` | B |

## 6. Cobertura

### 6.1 Rotas

O sistema tem 102 rotas: 98 telas, todas capturadas, e 4 redirecionamentos sem tela própria (`/movimentacao`, `/formulario-triagem`, `/inspecoes-qualidade`, `/admin`).

| Rota | Capturas | Estados e larguras | Achados próprios (A/M/B) | Auditada |
|---|---|---|---|---|
| `/` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/5/6 | sim |
| `/2fa` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/2/2 | sim |
| `/admin/acesso-ip` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/1 | sim |
| `/admin/api` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/1/2 | sim |
| `/admin/auditoria` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/4/2 | sim |
| `/admin/auditoria-critica` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/2 | sim |
| `/admin/automacoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/5/2 | sim |
| `/admin/backups` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/1 | sim |
| `/admin/circuit-breakers` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/2 | sim |
| `/admin/cobrancas` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/2/0 | sim |
| `/admin/configuracoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/2/3 | sim |
| `/admin/eventos` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/2 | sim |
| `/admin/funcionalidades` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/2 | sim |
| `/admin/integracoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/3 | sim |
| `/admin/observabilidade` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/3/2 | sim |
| `/admin/roles` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/1/4 | sim |
| `/admin/saude-backend` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/2 | sim |
| `/admin/simulacao` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/0 | sim |
| `/admin/telemetria` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/2 | sim |
| `/admin/usuarios` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/4 | sim |
| `/admin/webhook-events` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/1/2 | sim |
| `/ajuda` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/0 | sim |
| `/ajustes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/5/3 | sim |
| `/alertas` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/6/2 | sim |
| `/aprovacoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/6/1 | sim |
| `/armazenamento` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/2/1 | sim |
| `/armazens` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/5/0 | sim |
| `/armazens/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/4/1 | sim |
| `/assistente-ia` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/0 | sim |
| `/auth` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/3 | sim |
| `/auth/forgot-password` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/4 | sim |
| `/auth/login` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/2 | sim |
| `/auth/reset-password` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/3/3 | sim |
| `/auth/verify-email` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/2/4 | sim |
| `/automacoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/1/2 | sim |
| `/categorias` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/1 | sim |
| `/clientes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/5/1 | sim |
| `/clientes/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/5/2 | sim |
| `/configuracoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/3 | sim |
| `/curva-abc` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/2 | sim |
| `/dashboard` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/7/3 | sim |
| `/dashboard-gerencial` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/7/3 | sim |
| `/dashboard-realtime` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/6/1 | sim |
| `/divergencias` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/1 | sim |
| `/enderecamento` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/1 | sim |
| `/estoque` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/9/6 | sim |
| `/estoque/seguranca` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/3/2 | sim |
| `/etiquetas` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/2 | sim |
| `/fornecedores` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/7/1 | sim |
| `/fornecedores-avancado` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/6/2 | sim |
| `/gamificacao` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/3/1 | sim |
| `/governanca` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/6/1 | sim |
| `/hub` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/2 | sim |
| `/import-export` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/2/1 | sim |
| `/inventario` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/6/2 | sim |
| `/inventario/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/5/2 | sim |
| `/inventory` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/8/2 | sim |
| `/inventory/movements` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/9/1 | sim |
| `/kanban` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/4/3 | sim |
| `/kpis-operacionais` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/8/1 | sim |
| `/lotes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/3 | sim |
| `/modo-offline` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/3/1 | sim |
| `/monitor` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/7/2 | sim |
| `/notificacoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/7/4 | sim |
| `/ocupacao` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/6/4 | sim |
| `/ondas` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/6/2 | sim |
| `/pedidos` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/2 | sim |
| `/pedidos-compra` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/5/2 | sim |
| `/pedidos/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/3/3 | sim |
| `/perfil` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/6/1 | sim |
| `/picking` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/3/2 | sim |
| `/picking/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/0 | sim |
| `/posicoes` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 5/4/1 | sim |
| `/previsao-demanda` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/2/2 | sim |
| `/produtividade` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/3 | sim |
| `/produtos` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/4 | sim |
| `/putaway` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/4/2 | sim |
| `/qualidade` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/2 | sim |
| `/rastreabilidade` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/5/3 | sim |
| `/recebimento` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/7/3 | sim |
| `/recebimento/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/3/5 | sim |
| `/recebimento/conferencia/:id` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/3/5 | sim |
| `/relatorios` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/8/2 | sim |
| `/relatorios-agendados` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/5/3 | sim |
| `/romaneios` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 3/9/2 | sim |
| `/rota-inexistente` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/2/1 | sim |
| `/scanner` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 0/3/2 | sim |
| `/seguranca` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/2/4 | sim |
| `/seriais` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/3/1 | sim |
| `/setor-conserto` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/7/1 | sim |
| `/tarefas` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/6/2 | sim |
| `/transportadoras` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/4/1 | sim |
| `/triador` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/7/2 | sim |
| `/triagem` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/8/3 | sim |
| `/triagem/:id` | 7 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/6/3 | sim |
| `/trocas` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 4/4/2 | sim |
| `/trocas-dashboard` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 2/6/1 | sim |
| `/unauthorized` | 10 de 10 | 375, 1366 e 1920; normal, extremo, vazio, 1 item e escuro | 1/0/2 | sim |

### 6.2 Componentes compartilhados

Número entre parênteses: quantos arquivos vivos importam o componente. Todos foram auditados no código; os que aparecem em tela, também em captura.

| Pasta | Componentes auditados |
|---|---|
| ui (39) | `button` (225), `card` (207), `badge` (164), `input` (99), `label` (63), `select` (62), `dialog` (59), `skeleton` (42), `progress` (32), `table` (32), `tabs` (32), `tooltip` (28), `switch` (19), `textarea` (19), `alert-dialog` (16), `scroll-area` (15), `alert` (13), `dropdown-menu` (13), `avatar` (9), `confirm-dialog` (9), `separator` (8), `popover` (6), `checkbox` (5), `sheet` (4), `stat-card` (4), `accordion` (3), `calendar` (3), `form` (3), `loading-skeleton` (3), `page-header` (3), `command` (2), `confirmation-dialog` (2), `empty-state` (2), `KanbanBoard` (2), `collapsible` (1), `copy-button` (1), `progress-bar` (1), `radio-group` (1), `sonner` (1) |
| common (30) | `AsyncStates` (54), `SEO` (35), `RouteLoadingFallback` (9), `RouteErrorBoundary` (6), `LeaveGuard` (5), `LoadingFallback` (4), `ErrorBoundary` (3), `PageSkeleton` (3), `ProdutoSearchSelect` (3), `ProximoItemFila` (3), `Breadcrumbs` (2), `EmptyState` (2), `RetomarRascunhoBanner` (2), `AppProviders` (1), `BreadcrumbTitleContext` (1), `FiltroRolavel` (1), `GlobalLoadingBar` (1), `GlobalSearch` (1), `GlobalSearchDialog` (1), `LanguageSwitcher` (1), `ModuleErrorBoundary` (1), `OnboardingTour` (1), `PageViewTracker` (1), `PendenciasEtapa` (1), `PresenceAvatars` (1), `RecentRoutes` (1), `RestauradorDeScroll` (1), `ShortcutsHUD` (1), `ShortcutsHUDList` (1), `WMSStatusBadge` (1) |
| layout (13) | `AppLayout` (59), `PageTransition` (30), `SidebarNavButton` (3), `AuthLoading` (1), `MobileMenuDrawer` (1), `FilialSwitcher` (1), `TenantSwitcher` (1), `UserMenu` (1), `SidebarAccordionGroup` (1), `SidebarFooter` (1), `SidebarHeader` (1), `SidebarSectionLabel` (1), `SidebarUserInfo` (1) |
| organisms (4) | `Header` (1), `MobileNavItem` (1), `MobileNavigation` (1), `Sidebar` (1) |
| molecules (2) | `BackButton` (7), `PersistentStepper` (2) |
| templates (1) | `BasePageTemplate` (10) |
| forms (1) | `OTPInput` (2) |
| data (1) | `VirtualizedTable` (1) |
| a11y (3) | `FocusTrap` (2), `Announce` (1), `SkipLinks` (1) |
| search (1) | `AdvancedSearch` (1) |
| filters (1) | `SavedFiltersDropdown` (6) |
| mobile (1) | `SwipeableListItem` (1) |
| theme (1) | `ThemeToggle` (1) |
| (raiz) (3) | `DataImporter` (1), `MFAEnroll` (1), `MFAVerify` (1) |
| ImportExport (5) | `ExportButton` (1), `ExportSection` (1), `ImportResultsCard` (1), `ImportSection` (1), `TemplateCard` (1) |
| admin (7) | `AuditoriaEnterpriseViewer` (1), `CronHttpBadge` (1), `EntradasTabela` (1), `ReenviarJanelaDialog` (1), `SaidasTabela` (1), `SaudeFila` (1), `TelemetryCharts` (1) |
| alertas (4) | `AlertasConfigTable` (1), `AlertasHistoricoTable` (1), `AlertasResumoCards` (1), `LinkPedidoAlerta` (1) |
| analytics (4) | `ABCActionsList` (1), `ABCCharts` (1), `ABCProductList` (1), `ABCStatsCards` (1) |
| armazenamento (3) | `ArmazenamentoItemCard` (1), `SugestaoCard` (1), `WarehouseVisualMap` (1) |
| auth (5) | `ProtectedRoute` (6), `BrandingContent` (5), `LoginForm` (2), `RoleRoute` (2), `PasswordStrengthMeter` (1) |
| automacoes (1) | `HorasLimiteInput` (1) |
| charts (10) | `WMSModuleCharts` (8), `AlertasCharts` (1), `EstoqueCharts` (1), `GamificacaoCharts` (1), `LotesCharts` (1), `MovimentacaoCharts` (1), `OndasCharts` (1), `RecebimentoCharts` (1), `RomaneiosCharts` (1), `TriagemCharts` (1) |
| compras (4) | `FornecedorDialog` (1), `FornecedoresPainel` (1), `PedidoCompraDialog` (1), `PedidosCompraTabela` (1) |
| conferencia (4) | `AssinaturaConferenciaDialog` (1), `AssinaturaDigital` (1), `BalancaCard` (1), `ConferenciaForm` (1) |
| configuracoes (3) | `AlertasConfigCard` (1), `EstoqueConfigCard` (1), `PreferenciasCard` (1) |
| dashboard (9) | `ProgressRing` (3), `DashboardActivityFeed` (1), `DashboardCharts` (1), `DashboardKPIs` (1), `DashboardSkeleton` (1), `DynamicAIInsights` (1), `MenuButton` (1), `Sparkline` (1), `SystemHealthHUD` (1) |
| divergencias (5) | `DivergenciasDetalhes` (1), `DivergenciasFiltros` (1), `DivergenciasFornecedores` (1), `DivergenciasKPIs` (1), `DivergenciasVisaoGeral` (1) |
| dnd (1) | `Sortable` (1) |
| etiquetas (2) | `EtiquetaPreview` (2), `GeradorEtiquetas` (1) |
| fornecedores (5) | `DashboardFornecedores` (1), `FornecedoresCriticos` (1), `FornecedoresKPICards` (1), `FornecedoresRanking` (1), `FornecedoresVisaoGeral` (1) |
| gamificacao (9) | `ConquistaNotificacoes` (1), `ConquistasSystem` (1), `DesafiosDiarios` (1), `GamificacaoLoja` (1), `PlacarLideres` (1), `StreakSystem` (1), `XPBar` (1), `Podium` (1), `RankingItem` (1) |
| governanca (3) | `CheckpointsTab` (1), `CustodiaTab` (1), `OcorrenciasTab` (1) |
| integracoes (1) | `CatalogoMestreCard` (1) |
| inventario (5) | `AceitarContagemDialog` (1), `CicloCard` (1), `InventarioConfigTab` (1), `InventarioDashboardTab` (1), `NovoCicloDialog` (1) |
| kanban (3) | `KanbanColumn` (1), `LoteCard` (1), `LoteDetailDialog` (1) |
| kpis (3) | `AlertIndicator` (1), `KPICardWithAlert` (1), `KPITrendIndicator` (1) |
| kpis-page (3) | `KPICharts` (1), `KPIMetaDialog` (1), `KPIMetasTable` (1) |
| movimentacao (3) | `MovimentacaoDetalhesForm` (1), `MovimentacaoTipoSelector` (1), `NovaMovimentacaoDialog` (1) |
| notifications (1) | `NotificationCenter` (1) |
| ocupacao (4) | `KPICard` (1), `OcupacaoToolbar` (1), `PosicaoDetalhePanel` (1), `RackView` (1) |
| ondas (1) | `NovoOndaDialog` (1) |
| produtividade (5) | `ProdutividadeCharts` (1), `ProdutividadeDetalhes` (1), `ProdutividadeFilters` (1), `ProdutividadeKPIs` (1), `ProdutividadeRanking` (1) |
| produtos (5) | `BulkImportDialog` (1), `ProductGrid` (1), `ProdutoDetailDialog` (1), `ProdutoFormDialog` (1), `ProdutosStats` (1) |
| pwa (2) | `InstallPrompt` (1), `UpdatePrompt` (1) |
| rastreabilidade (5) | `BuscaProdutoTab` (1), `ConsertoRetidosCard` (1), `FluxoOperacionalPainel` (1), `MovimentacaoCard` (1), `RastreabilidadeKPIs` (1) |
| relatorios (2) | `RelatorioFilters` (2), `RelatorioTable` (1) |
| romaneios (2) | `NovoRomaneioDialog` (1), `RomaneioDetalhesDialog` (1) |
| scanner (3) | `QRScanner` (4), `BarcodeScanner` (2), `ScannerOCR` (1) |
| security (11) | `CodigosDeRecuperacao` (2), `AccessControl` (1), `ActiveSessions` (1), `DeviceManagement` (1), `GeoBlockingManager` (1), `MFASettings` (1), `PasskeySettings` (1), `PasswordResetApproval` (1), `PermissionsManager` (1), `SecurityAlerts` (1), `SecurityOverview` (1) |
| tarefas (6) | `AtribuirOperadorSelect` (1), `DistribuirAutomaticoDialog` (1), `NovaTarefaDialog` (1), `TarefaCard` (1), `TarefaCharts` (1), `TarefaStats` (1) |
| telemetry (4) | `PerformanceHUD` (1), `TelemetryOffenders` (1), `TelemetryStatsCards` (1), `TelemetryTable` (1) |
| trocas (7) | `StatusBadge` (2), `RegistroCard` (1), `TipoBadge` (1), `TrocaRegistroItem` (1), `TrocasCharts` (1), `TrocasKPIs` (1), `WorkflowProgress` (1) |
| trocas-page (3) | `DetalheRegistroDialog` (1), `NovoRegistroDialog` (1), `RecusaDialog` (1) |
| versioning (1) | `VersionHistory` (1) |
| wms (5) | `BarcodeDisplay` (1), `ExpirationWarning` (1), `PackingSlip` (1), `SerialNumber` (1), `StockLevelIndicator` (1) |
| Componentes de feature vivos (63) | `PerformanceMonitor` (1), `IndexAtividade` (1), `IndexHero` (1), `IndexKPIs` (1), `IndexOcupacaoCard` (1), `IndexOperations` (1), `IndexQuickStats` (1), `SystemHealthMonitor` (1), `AlertaPerdaLogistica` (1), `BoxForm` (1), `EstoqueFilterSheet` (1), `EstoqueMapaTab` (1), `EstoqueStatsCards` (1), `MapaCalorOcupacao` (1), `NovaPosicaoDialog` (2), `NovoLoteDialog` (1), `PortaPaleteForm` (1), `PosicaoDetalhesDialog` (2), `TrilhaLoteDialog` (1), `CyclicInventoryStats` (1), `InventoryFilters` (1), `SelectionToolbar` (1), `EstoqueVirtualList` (1), `InventoryActionCards` (1), `InventorySessionList` (1), `InventoryStats` (1), `LoteInfoCard` (1), `PosicaoActions` (1), `PosicaoInfoCard` (1), `ProdutoInfoCard` (1), `EstoqueSegurancaPanel` (1), `ParametrosSegurancaForm` (1), `RegraPontoPedidoDialog` (1), `TabelaSeguranca` (1), `ExcecaoPickingDialog` (1), `RotaColetaDialog` (1), `RotaColetaResultado` (1), `AmostragemAutomatica` (1), `AmostragemProgresso` (1), `AmostragemSelecao` (1), `DefeitoHistorico` (2), `FotosLoteObrigatorias` (1), `IniciarTriagemDialog` (1), `VolumeContagem` (3), `ChecklistCard` (1), `GruposReprovacaoCard` (1), `RelatorioTriagemCard` (1), `RepairControlWorkflow` (1), `ResultadoInspecaoCard` (1), `TriagemHeaderCard` (1), `TriagemStatsCards` (1), `VisualDefectTagging` (1), `QuickScanner` (1), `RepescarTriagemButton` (1), `TriagemListItem` (1), `ImportarNFDialog` (1), `NovoRecebimentoDialog` (1), `ResumoRevisaoConferencia` (1), `FormFields` (1), `CotacaoResultado` (1), `CotarFreteForm` (1), `ExpedicaoTimeline` (1), `VolumeChecklist` (1) |

## 7. Conferência com as 10 heurísticas de Nielsen

| # | Heurística | Situação | Evidência principal | Onda que trata |
|---|---|---|---|---|
| 1 | Visibilidade do estado do sistema | Falha | zero no lugar de erro (`src/features/dashboard/pages/DashboardPage.tsx:41`); sucesso antes da resposta (`src/pages/putaway/PutawayPage.tsx:63`) | 7 |
| 2 | Linguagem do usuário | Falha parcial | "CLOSED", "commits", "payload", códigos internos no lugar do nome (`src/pages/admin/CircuitBreakersPage.tsx:86`) | 9 |
| 3 | Controle e liberdade | Falha parcial | detalhe de posição não fecha com Esc (`src/features/inventory/components/PosicaoDetalhesDialog.tsx:42`); voltar perde busca e rolagem (`src/hooks/useScrollRestoration.ts:67`) | 8 |
| 4 | Consistência e padrões | Falha | 58 de 82 itens de menu com nome diferente no título, na trilha ou na aba do navegador; cerca de 25 mapas de cor de status | 4, 8 |
| 5 | Prevenção de erro | Falha parcial | 14 ações sem volta sem confirmação (`src/pages/admin/FeatureFlagsPage.tsx:287`) | 7 |
| 6 | Reconhecer em vez de lembrar | Falha parcial | 134 campos sem rótulo visível; botões só com ícone | 8 |
| 7 | Flexibilidade e eficiência | Atende em parte | há busca global, atalhos e filtros salvos; a aba aberta não vai para o endereço (0 de 25) | 8 |
| 8 | Estético e minimalista | Falha parcial | cards e gráficos antes da lista de trabalho; caixa alta em 331 textos | 3, 5 |
| 9 | Ajudar a reconhecer e corrigir erros | Falha parcial | 113 mensagens técnicas repassadas ao usuário; 16 telas sem "Tentar novamente" | 7, 9 |
| 10 | Ajuda e documentação | Falha parcial | os 4 cartões do topo da Ajuda não fazem nada (`src/pages/help/HelpPage.tsx:69`) | 4 |

## 8. Fora de escopo

Defeitos vistos no caminho que são de regra, dado ou permissão, não de aparência. Em parte deles o plano corrige o que a tela mostra: a etapa está entre parênteses. Os que não têm etapa ficam só registrados aqui.

| O que acontece | Evidência |
|---|---|
| Números e nomes inventados na Triagem ("99.8%", "Nível 14", ranking com três pessoas) aparecem mesmo sem dados (E068) | `src/features/quality/pages/TriagemPage.tsx:575`, `src/features/quality/pages/TriagemPage.tsx:582`, `src/features/quality/pages/TriagemPage.tsx:686` |
| Perfil mostra "12 triagens hoje, 98.5%, 2h 45m" fixos no código | `src/pages/profile/ProfilePage.tsx:552` |
| Dashboard afirma "12% melhor que no mês passado" e "aumento de 15% previsto pela IA" sem cálculo (E096) | `src/components/dashboard/DynamicAIInsights.tsx:73`, `src/components/dashboard/DynamicAIInsights.tsx:83` |
| Tela inicial mostra selo "10/10" e "Fluxo estabilizado" com qualquer dado, até zero (E067) | `src/features/dashboard/components/IndexOcupacaoCard.tsx:111`, `src/features/dashboard/components/IndexKPIs.tsx:83` |
| Alertas: "Críticos" e "Avisos" ficam em 0 com alertas abertos (E084 retira o cartão Avisos; a conta de Críticos fica) | `src/pages/AlertasInteligentes.tsx:243`, `src/pages/AlertasInteligentes.tsx:244` |
| KPIs: queda aparece como alta, porque a variação chega sem sinal (E098) | `src/features/analytics/pages/KPIsPage.tsx:272` |
| Monitor: 100% de acuracidade em dia sem nenhuma operação (E097 corrige só a exibição) | `src/features/analytics/hooks/useOperationalLive.ts:190` |
| Produtividade: o filtro diz 7 dias e a tela carrega 30 | `src/pages/Produtividade.tsx:17` |
| Divergências e painel de Trocas: os filtros de fornecedor e de tipo mudam a lista, mas não os indicadores do topo | `src/pages/RelatorioDivergencias.tsx:106`, `src/pages/DashboardTrocas.tsx:138` |
| Painel do triador testa "rejeitado", valor que não existe; o reprovado sai com ícone de certo (E104) | `src/features/quality/pages/DashboardTriador.tsx:453` |
| Movimentações: a separação aparece com seta de saída e sinal de mais (E088) | `src/pages/inventory/StockMovementsPage.tsx:413` |
| Pedido de prioridade 2 ("Alta") aparece como "Urgente" (E080) | `src/pages/orders/OrdersPage.tsx:263` |
| Putaway mostra a data de hoje como data de criação e "A" quando não há zona (E074) | `src/pages/putaway/PutawayPage.tsx:233`, `src/pages/putaway/PutawayPage.tsx:248` |
| Conferência abre com alerta de volume não localizado antes de o operador começar (E071) | `src/features/receiving/pages/ConferenciaRecebimento.tsx:766` |
| Auditoria: a busca promete usuário, entidade e ID, mas procura só o começo do e-mail (E093, só o texto do campo) | `src/services/auditService.ts:66` |
| Automações: o interruptor diz "ativado" e não grava | `src/pages/Automacoes.tsx:110` |
| Segurança: a verificação em duas etapas aparece sempre como incompleta | `src/components/security/SecurityOverview.tsx:108` |
| Verificação em duas etapas: o envio automático após 6 dígitos não acontece | `src/components/MFAVerify.tsx:54` |
| Modo offline: selo "Sincronizado" só reflete a internet, não a fila (E113) | `src/pages/ModoOffline.tsx:188` |
| Setor de conserto: confirmar sem preencher lança perda total | `src/pages/SetorConserto.tsx:111` |
| Endereçamento: clique repetido pode somar o saldo duas vezes (a confirmar; E116 trava o botão) | `src/pages/EndereçamentoAutomatico.tsx:339` |
| Observabilidade: os dias saem fora de ordem quando o período cruza o mês | `src/pages/admin/ObservabilidadePage.tsx:137` |
| Saúde do backend: cache abaixo de 80% nunca fica vermelho | `src/pages/admin/BackendHealthPage.tsx:175` |
| O menu e a ação rápida do operador trazem 20 itens que levam a "acesso negado" | `src/components/layout/sidebar/sidebarNavData.ts:123`, `src/components/layout/sidebar/sidebarNavData.ts:142` |

## 9. Não verificado

- **Produção com usuário real.** Não havia credencial de teste; a auditoria usou cópia local do mesmo commit com dados fictícios. A Vercel foi conferida só quanto ao commit publicado.
- **Frequência de uso.** Inferida do código. Não há medição de uso consultada.
- **Aparelhos reais.** Coletor, iPhone, Android, leitor USB, câmera, voz e vibração: NÃO VERIFICADO. O navegador da auditoria foi o Chromium.
- **Leitor de tela.** Nomes e papéis foram conferidos por script, não com NVDA, VoiceOver ou TalkBack.
- **NÃO VERIFICADO VISUALMENTE:** abas internas que não abrem por padrão, etapas 2 a 5 do formulário de triagem, Armazenamento com produto selecionado, relatório da simulação preenchido, Portal da API carregado (depende de rede externa), Integrações e Gamificação com dados.
- **Capturas que falharam:** 3 de 980, todas da triagem aberta com conteúdo extremo (375, 1366 e 1920 px).
- **Tema escuro** foi fotografado em 1366 px; em 375 e 1920 px, só pelo código.
- **Correções propostas** não foram aplicadas nem fotografadas. O aceite de cada etapa é a conferência.
- **Textos vindos do banco** ou das funções do servidor não entraram na contagem.

