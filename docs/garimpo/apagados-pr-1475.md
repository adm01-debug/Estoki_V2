# Arquivos apagados na PR #1475 — o que cada um fazia e o que voltou

Conferencia dos arquivos removidos pela PR #1475 (merge `f3189582d045101269d63316334c1cc5f2c6c520`),
comparando com a tag de retorno `arquivo/2026-12-26/antes-da-pr-1475` (`6c49fb13802dfb9be48b39b4a58ed38635b5fe03`).

A tarefa falava em 272 arquivos; o diff real entre a tag e o merge commit apagou **287** (medido com
`git diff --diff-filter=D --name-only arquivo/2026-12-26/antes-da-pr-1475 f3189582d`). A tabela cobre os 287.

Classificacao:

- **A** — outro arquivo vivo faz tudo o que ele fazia (coluna do substituto, com `arquivo:linha`);
- **B** — copia identica de outro arquivo da propria lista, ou arquivo sem conteudo util;
- **C** — fazia algo que hoje nao existe no sistema; foi devolvido ao caminho original.

Resultado: **73 A**, **19 B** e **195 C** devolvidos.

O ramo do Bitrix24 nao aparece em nenhum dos 287: nao ha arquivo de integracao Bitrix24 na lista (a
integracao foi aposentada em `src/config/environment.ts:25`), entao a regra "ramo do Bitrix24 e A" nao
teve caso a aplicar.

## Os C por valor para a operacao

Da maior para a menor falta no dia a dia. A coluna do meio diz o que ainda falta para ligar cada um.

| # | Arquivo devolvido | O que fazia / o que falta para ligar |
|---|-------------------|--------------------------------------|
| 1 | `src/components/data/DataTable.tsx` | Base de toda lista: ordenar, filtrar, paginar e selecionar. Hoje cada tela remonta `<table>` a mao e varias nao ordenam nem paginam. |
| 2 | `src/components/data/EditableTable.tsx` | Contagem e ajuste sem abrir ficha, uma linha por vez. |
| 3 | `src/components/data/DataGrid.tsx` | Mesma lacuna em formato de grade, com selecao. |
| 4 | `src/hooks/use-data-table.ts` | Estado da tabela generica; sem ele o `DataTable` nao funciona. |
| 5 | `src/types/data-table.ts` | Contrato de colunas do `DataTable`. |
| 6 | `src/components/BulkActionsBar.tsx` | Acao em lote (separar, etiquetar, cancelar) na selecao; hoje e um registro por vez. |
| 7 | `src/hooks/useBulkActions.ts` | Executa a acao em lote que a barra dispara. |
| 8 | `src/components/data/BulkActionsBar.tsx` | Variante da barra em lote usada pelas telas de dados. |
| 9 | `src/components/data/TreeTable.tsx` | Zona > posicao > item numa tabela so. |
| 10 | `src/components/data/TreeView.tsx` | Navegacao da arvore de zonas por teclado. |
| 11 | `src/components/display/QRCode.tsx` | QR de posicao para colar na prateleira, gerado no cliente (o pacote `qrcode` ja esta instalado). |
| 12 | `src/hooks/useQRCode.ts` | Gera o QR acima. |
| 13 | `src/components/camera/PhotoCapture.tsx` | Foto da avaria na triagem, pela camera do coletor. |
| 14 | `src/components/camera/index.ts` | Barrel do modulo de camera. |
| 15 | `src/components/data/Gallery.tsx` | Ver as fotos da ocorrencia em sequencia. |
| 16 | `src/components/data/Lightbox.tsx` | Abrir a foto em tela cheia. |
| 17 | `src/components/data/ImageZoom.tsx` | Ampliar a foto da avaria para decidir o laudo. |
| 18 | `src/hooks/useImage.ts` | Carrega a imagem com estado de erro. |
| 19 | `src/hooks/useImagePreload.ts` | Pre-carrega as fotos da proxima ocorrencia. |
| 20 | `src/hooks/useFileReader.ts` | Le a planilha escolhida para importar. |
| 21 | `src/hooks/useFileDrop.ts` | Arrastar a planilha para importar. |
| 22 | `src/hooks/useFileDownload.ts` | Baixa a etiqueta ou o relatorio gerado. |
| 23 | `src/hooks/useBlobUrl.ts` | URL temporaria do arquivo baixado. |
| 24 | `src/hooks/useObjectUrl.ts` | Alias do mesmo caso. |
| 25 | `src/hooks/useExportData.ts` | Exporta o que esta na tela (o vivo so exporta Excel). |
| 26 | `src/components/ExportDropdown.tsx` | Menu para escolher o formato da exportacao. |
| 27 | `src/components/data/ExportDropdown.tsx` | Variante do menu usada pelas telas de dados. |
| 28 | `src/hooks/useFulltextSearch.ts` | Busca com o termo destacado no resultado. |
| 29 | `src/components/display/Highlight.tsx` | Marcar o termo buscado. |
| 30 | `src/components/InfiniteScrollList.tsx` | Lista longa carregando em pedacos, em vez de tudo de uma vez. |
| 31 | `src/components/data/InfiniteScroll.tsx` | Wrapper de scroll infinito. |
| 32 | `src/hooks/useIntersectionObserver.ts` | Observa o fim da lista para carregar mais. |
| 33 | `src/hooks/useLazyLoad.ts` | Carrega o bloco quando ele aparece. |
| 34 | `src/hooks/useIndexedDB.ts` | Guarda a coleta no aparelho quando a rede cai. |
| 35 | `src/hooks/__tests__/useIndexedDB.test.tsx` | Teste do hook acima. |
| 36 | `src/hooks/useOffline.ts` | Diz que esta offline e quantos itens faltam subir. |
| 37 | `src/hooks/useOptimisticUpdate.ts` | Tela responde na hora e sincroniza depois. |
| 38 | `src/hooks/useConflictResolution.ts` | Resolve edicao simultanea da mesma posicao. |
| 39 | `src/hooks/useRetry.ts` | Reenvia o que falhou na fila. |
| 40 | `src/hooks/useAbortController.ts` | Cancela requisicao ao sair da tela. |
| 41 | `src/hooks/useWakeLock.ts` | Impede a tela do coletor dormir na conferencia. |
| 42 | `src/hooks/useBattery.ts` | Mostra carga do coletor antes de comecar a coleta. |
| 43 | `src/hooks/useVibration.ts` | Vibracao de erro ou sucesso. |
| 44 | `src/hooks/useAudio.ts` | Bip do scanner. |
| 45 | `src/components/feedback/Banner.tsx` | Aviso que fica na tela ate ser lido (o `toast` some). |
| 46 | `src/components/feedback/LoadingOverlay.tsx` | Bloqueia a area enquanto grava. |
| 47 | `src/components/feedback/Message.tsx` | Erro na propria linha do formulario. |
| 48 | `src/components/display/Stat.tsx` | Bloco compacto de KPI na faixa de resumo. |
| 49 | `src/components/display/Counter.tsx` | Numero animado nos cartoes. |
| 50 | `src/components/data/Timeline.tsx` | Variante do mesmo historico na familia `data`. |
| 51 | `src/hooks/useTimeAgo.ts` | Tempo relativo nas listas de tarefa. |
| 52 | `src/components/display/Clock.tsx` | Relogio do painel. |
| 53 | `src/hooks/useClock.ts` | Hora ao vivo do relogio. |
| 54 | `src/components/charts/Funnel.tsx` | Funil do fluxo recebido > triado > armazenado. |
| 55 | `src/components/charts/Heatmap.tsx` | Quando a operacao se concentra. |
| 56 | `src/components/charts/Gauge.tsx` | Indicador contra meta. |
| 57 | `src/components/charts/Treemap.tsx` | Ocupacao por zona. |
| 58 | `src/components/charts/Sankey.tsx` | Fluxo entre etapas. |
| 59 | `src/components/charts/Radar.tsx` | Varios indicadores no mesmo grafico. |
| 60 | `src/components/charts/RadialBar.tsx` | Barras radiais agrupadas. |
| 61 | `src/components/charts/SimpleBarChart.tsx` | Barra simples para os paineis. |
| 62 | `src/components/charts/SimpleLineChart.tsx` | Linha simples para os paineis. |
| 63 | `src/components/charts/SimplePieChart.tsx` | Pizza simples para os paineis. |
| 64 | `src/components/charts/index.ts` | Barrel dos tres graficos simples. |
| 65 | `src/components/ui/chart.tsx` | Base dos graficos (cores por tema, tooltip e legenda padrao). |
| 66 | `src/components/ui/slider.tsx` | Slider do Radix para limiares de configuracao. |
| 67 | `src/hooks/useSliderState.ts` | Estado do slider acima. |
| 68 | `src/components/wms/CarrierLogo.tsx` | Logo da transportadora na expedicao. |
| 69 | `src/components/display/CompanyCard.tsx` | Cartao do fornecedor. |
| 70 | `src/components/display/UserCard.tsx` | Cartao do usuario. |
| 71 | `src/components/data/InfoItem.tsx` | Par rotulo/valor das fichas de detalhe. |
| 72 | `src/components/data/PivotTable.tsx` | Cruzamento de relatorio. |
| 73 | `src/components/data/CalendarFull.tsx` | Calendario com dias marcados. |
| 74 | `src/components/display/AvatarGroup.tsx` | Quem esta na tarefa, com `+N`. |
| 75 | `src/components/kanban/KanbanCard.tsx` | Cartao de tarefa usado fora do quadro. |
| 76 | `src/components/display/Kbd.tsx` | Tecla estilizada na ajuda de atalhos. |
| 77 | `src/components/display/CodeBlock.tsx` | Payload da integracao no log. |
| 78 | `src/components/display/OptimizedImage.tsx` | Imagem leve nas listas. |
| 79 | `src/components/display/Blockquote.tsx` | Nota de ocorrencia citada. |
| 80 | `src/components/display/Timeline.tsx` | Historico do registro. |
| 81 | `src/components/feedback/Celebration.tsx` | Fim de meta na gamificacao. |
| 82 | `src/components/feedback/Confetti.tsx` | Confete da conquista. |
| 83 | `src/components/feedback/Fireworks.tsx` | Fogos da conquista. |
| 84 | `src/hooks/usePresence.ts` | Quem mais esta editando. |
| 85 | `src/hooks/useChannel.ts` | Canal do aviso em tempo real. |
| 86 | `src/hooks/useSubscription.ts` | Assinatura de dados empurrados. |
| 87 | `src/hooks/useBroadcast.ts` | Sincroniza as abas abertas. |
| 88 | `src/hooks/useWebSocket.ts` | Conexao persistente para avisos. |
| 89 | `src/hooks/useSSE.ts` | Stream de eventos do servidor. |
| 90 | `src/hooks/useEventSource.ts` | Base do stream acima. |
| 91 | `src/hooks/useRefreshOnFocus.ts` | Atualiza a tela quando o operador volta. |
| 92 | `src/hooks/useDocumentVisibility.ts` | Pausa o polling quando a aba esta oculta. |
| 93 | `src/hooks/usePageVisibility.ts` | Alias do mesmo estado. |
| 94 | `src/hooks/useFavicon.ts` | Favicon muda quando chega aviso. |
| 95 | `src/hooks/useNotificationChannel.ts` | Canal de aviso com nivel. |
| 96 | `src/components/DuplicateButton.tsx` | Botao de duplicar registro em cadastro novo. Nao existe em tela alguma. Tela: /produtos. |
| 97 | `src/components/a11y/FocusScope.tsx` | Prende o foco num container sem Radix, para blocos que nao sao modal. O vivo `FocusTrap` e o mesmo caso modal; nada equivalente para foco controlado. Tela: conferencia dentro do recebimento. |
| 98 | `src/components/a11y/LiveRegion.tsx` | Regiao viva com `aria-atomic` que limpa a mensagem depois de anunciada. O vivo `Announce` nao limpa. Tela: qualquer confirmacao em lote. |
| 99 | `src/components/common/SearchInput.tsx` | Campo de busca com debounce e botao limpar embutidos. O vivo `src/components/SearchInput.tsx` nao tem debounce proprio. |
| 100 | `src/components/data/__tests__/Lightbox.a11y.test.tsx` | Teste de acessibilidade do Lightbox; acompanha o componente. |
| 101 | `src/components/layout/AspectRatio.tsx` | Wrapper de proporcao fixa (`@radix-ui/react-aspect-ratio` instalado, sem componente). Hoje cada tela usa `aspect-video` solto. |
| 102 | `src/components/layout/Divider.tsx` | Separador com rotulo no meio. O vivo `src/components/ui/separator.tsx` nao tem rotulo. |
| 103 | `src/components/layout/Flex.tsx` | Primitivo de layout flex com props tipadas. Hoje e class Tailwind solta em cada arquivo. |
| 104 | `src/components/layout/Footer.tsx` | Rodape com nome e versao do app; hoje nenhuma tela mostra versao. Tela: rodape do AppLayout. |
| 105 | `src/components/layout/Masonry.tsx` | Colunas masonry para galeria. Nao existe. |
| 106 | `src/components/layout/PageContainer.tsx` | Container de pagina com largura e respiro padronizados; cada tela repete as classes. O vivo `src/components/ui/page-header.tsx` so cobre titulo e acoes. |
| 107 | `src/components/layout/ResizablePanel.tsx` | Painel redimensionavel; `react-resizable-panels` nao esta instalado. |
| 108 | `src/components/layout/Space.tsx` | Espacamento entre filhos por prop. Hoje e `gap-*` solto. |
| 109 | `src/components/layout/SplitPane.tsx` | Duas areas com divisor arrastavel. Nao existe. |
| 110 | `src/components/layout/Stack.tsx` | Primitivo de layout vertical com props tipadas. Hoje e class Tailwind solta. |
| 111 | `src/components/ui/toggle.tsx` | Wrapper shadcn do Radix Toggle e base do editor restaurado `src/components/ui/editor/RichTextEditor.tsx`. |
| 112 | `src/hooks/useAnimation.ts` | ('Dispara animacao com duracao e easing proprios', 'confirmacoes e gamificacao') |
| 113 | `src/hooks/useAnimationFrame.ts` | ('Loop de `requestAnimationFrame` com pausa', 'contadores do /dashboard') |
| 114 | `src/hooks/useAriaDescribedBy.ts` | ('Monta id de `aria-describedby` para campo com erro', 'formularios') |
| 115 | `src/hooks/useAriaHidden.ts` | ('Marca subarvore como oculta para leitor de tela', 'modais e gavetas') |
| 116 | `src/hooks/useAriaLabel.ts` | ('Nome acessivel obrigatorio para controle sem rotulo', 'formularios') |
| 117 | `src/hooks/useAriaLive.tsx` | ('Regiao viva com limpeza automatica', 'confirmacoes em lote') |
| 118 | `src/hooks/useArray.ts` | ('Operacoes de lista (push/remove/clear) com estado', 'selecao multipla') |
| 119 | `src/hooks/useCache.ts` | ('Cache em memoria com TTL', 'consultas repetidas de cadastro') |
| 120 | `src/hooks/useCheckboxState.ts` | ('Estado de selecao multipla com parcial', 'listas com checkbox') |
| 121 | `src/hooks/useClickAway.ts` | ('Fecha popover ao clicar fora', 'menus e popovers') |
| 122 | `src/hooks/useCompass.ts` | ('Bussola do dispositivo', 'app movel') |
| 123 | `src/hooks/useContextMenu.ts` | ('Abre menu de contexto pela posicao do clique', 'listas e kanban') |
| 124 | `src/hooks/useCookie.ts` | ('Le e grava cookie especifico', 'preferencias do operador') |
| 125 | `src/hooks/useCookies.ts` | ('Le e grava conjunto de cookies', 'preferencias do operador') |
| 126 | `src/hooks/useDebugLog.ts` | ('Log de render em desenvolvimento', 'diagnostico local') |
| 127 | `src/hooks/useDebugState.ts` | ('Snapshot de estado para depuracao', 'diagnostico local') |
| 128 | `src/hooks/useDeviceMotion.ts` | ('Acelerometro do dispositivo', 'app movel') |
| 129 | `src/hooks/useDeviceOrientationHook.ts` | ('Orientacao fisica do aparelho', 'app movel') |
| 130 | `src/hooks/useDevtools.ts` | ('Ponte com as devtools', 'diagnostico local') |
| 131 | `src/hooks/useDoubleClick.ts` | ('Diferencia clique simples de duplo', 'listas') |
| 132 | `src/hooks/useDuplicate.ts` | ('Duplica registro existente', '/produtos') |
| 133 | `src/hooks/useErrorBoundaryState.ts` | ('Estado de erro para error boundary', 'global') |
| 134 | `src/hooks/useEventListener.ts` | ('Assina evento do DOM com limpeza', 'global') |
| 135 | `src/hooks/useFetch.ts` | ('GET com estado de carregamento e erro', 'consultas pontuais') |
| 136 | `src/hooks/useGeoDistance.ts` | ('Distancia entre duas coordenadas', 'rotas e entregas') |
| 137 | `src/hooks/useGeofencing.ts` | ('Avisa quando sai do perimetro do galpao', 'app movel') |
| 138 | `src/hooks/useHistory.ts` | ('Historico de valores com desfazer', 'edicao de ficha') |
| 139 | `src/hooks/useImmerState.ts` | ('Estado imutavel com producao direta (dep `immer` nao instalada)', 'edicao de fichas') |
| 140 | `src/hooks/useInfiniteScroll.tsx` | ('Carrega mais ao rolar ao fim', '/movimentacoes') |
| 141 | `src/hooks/useInput.ts` | ('Estado de campo com validacao no blur', 'formularios') |
| 142 | `src/hooks/useLifecycles.ts` | ('Callbacks de montagem e desmontagem', 'global') |
| 143 | `src/hooks/useList.ts` | ('Lista com append/prepend/remover', 'selecao multipla') |
| 144 | `src/hooks/useLogger.ts` | ('Logger com nivel por ambiente', 'diagnostico local') |
| 145 | `src/hooks/useMap.ts` | ('Estado de mapa com operacoes', 'selecao por id') |
| 146 | `src/hooks/useMediaRecorder.ts` | ('Grava audio/video', 'registro de avaria em video') |
| 147 | `src/hooks/useMeta.ts` | ('Escreve meta tags da pagina', 'SEO por tela') |
| 148 | `src/hooks/useMicrophone.ts` | ('Captura audio do microfone', 'voz para busca') |
| 149 | `src/hooks/useMotionTemplate.ts` | ('Interpola estilo a partir de valor animado (framer-motion)', 'animacoes') |
| 150 | `src/hooks/useMotionValue.ts` | ('Valor animado do framer-motion', 'animacoes') |
| 151 | `src/hooks/useNavigationGuard.ts` | ('Impede sair da tela com alteracao pendente', 'formularios longos') |
| 152 | `src/hooks/useObject.ts` | ('Estado de objeto com merge', 'formularios') |
| 153 | `src/hooks/useOrientation.ts` | ('Retrato ou paisagem', 'app movel') |
| 154 | `src/hooks/usePreferredLanguage.ts` | ('Idioma preferido do navegador', 'global') |
| 155 | `src/hooks/usePresenceAnimation.ts` | ('Animacao de entrada e saida de item de lista', 'listas') |
| 156 | `src/hooks/usePromise.ts` | ('Executa promise com estado', 'consultas pontuais') |
| 157 | `src/hooks/useQueue.ts` | ('Fila FIFO com estado', 'fila de tarefas do operador') |
| 158 | `src/hooks/useRadioState.ts` | ('Estado de grupo de radios', 'formularios') |
| 159 | `src/hooks/useRaf.ts` | ('Loop de animacao com delta de tempo', 'contadores do /dashboard') |
| 160 | `src/hooks/useReducerWithMiddleware.ts` | ('Reducer com middleware', 'formularios grandes') |
| 161 | `src/hooks/useRequest.ts` | ('POST com estado', 'formularios') |
| 162 | `src/hooks/useResizeObserver.ts` | ('Mede mudanca de tamanho do elemento', 'listas responsivas') |
| 163 | `src/hooks/useSWR.ts` | ('Cache e revalidacao de consulta', 'consultas de cadastro') |
| 164 | `src/hooks/useSafeState.ts` | ('Atualiza estado so com componente montado', 'global') |
| 165 | `src/hooks/useScreenCapture.ts` | ('Captura de tela', 'registro de ocorrencia') |
| 166 | `src/hooks/useScript.ts` | ('Carrega script externo sob demanda', 'integracao de terceiros') |
| 167 | `src/hooks/useScroll.ts` | ('Posicao de rolagem reativa', 'cabecalho que esconde') |
| 168 | `src/hooks/useScrollProgress.ts` | ('Percentual de leitura/rolagem', 'tela de leitura longa') |
| 169 | `src/hooks/useScrollTo.ts` | ('Rola ate elemento por referencia', 'navegacao por atalhos') |
| 170 | `src/hooks/useSelectState.ts` | ('Estado de `select` controlado', 'formularios') |
| 171 | `src/hooks/useSet.ts` | ('Estado de conjunto', 'selecao multipla') |
| 172 | `src/hooks/useSpeechSynthesis.ts` | ('Le texto em voz alta', 'instrucoes de manuseio') |
| 173 | `src/hooks/useSpring.ts` | ('Animacao com mola do framer-motion', 'animacoes') |
| 174 | `src/hooks/useStack.ts` | ('Pilha LIFO', 'historico de navegacao') |
| 175 | `src/hooks/useStopwatch.ts` | ('Cronometro com voltas', 'conferencia cronometrada') |
| 176 | `src/hooks/useStyleSheet.ts` | ('Injeta folha de estilo em tempo de execucao', 'temas') |
| 177 | `src/hooks/useTelemetry.ts` | ('Envia evento de uso', 'metricas de operacao') |
| 178 | `src/hooks/useTextareaState.ts` | ('Estado de textarea com auto-resize', 'ocorrencias') |
| 179 | `src/hooks/useThrottle.ts` | ('Limita taxa de chamada', 'busca e scroll') |
| 180 | `src/hooks/useTimeoutFn.ts` | ('Executa depois de um tempo com cancelamento', 'avisos com prazo') |
| 181 | `src/hooks/useTimer.ts` | ('Contagem progressiva', 'conferencia cronometrada') |
| 182 | `src/hooks/useTracking.ts` | ('Registra trilha de uso da tela', 'metricas de operacao') |
| 183 | `src/hooks/useUndo.ts` | ('Desfazer a ultima alteracao', 'edicao de ficha') |
| 184 | `src/hooks/useVelocity.ts` | ('Velocidade de um gesto do framer-motion', 'gestos') |
| 185 | `src/hooks/useVideo.ts` | ('Reproducao de video', 'treinamento da operacao') |
| 186 | `src/hooks/useWatch.ts` | ('Observa valor e dispara callback', 'formularios') |
| 187 | `src/hooks/useWatchPosition.ts` | ('Posicao atual que atualiza sozinha', 'rotas e entregas') |
| 188 | `src/lib/sanitize.ts` | Higienizacao de HTML/URL/arquivo (`sanitizeHTML`, `escapeHTML`, `sanitizeSQL`, `sanitizeFilename`, `escapeRegex`, `sanitizePath`, `sanitizeJSON`, `sanitizeURL`). Nada vivo limpa HTML (o projeto nao tem `dompurify`); `MarkdownEditor` usa `sanitizeHTML`. |
| 189 | `src/types/carrier.ts` | Tipos da transportadora (`Carrier`, `CarrierFilter`, `CarrierStats`) para a tela de transportadoras, que hoje so existe dentro do Singu; nada no repo os declara. Tela: /transportadoras. |
| 190 | `src/types/dashboard.ts` | `DashboardKPIs` do dashboard (recebimentos, triagens, pendencias). O vivo `src/features/dashboard/hooks/useDashboard.ts:8` declara outro conjunto (ocupacao, giro, peso parado) e nao cobre esses contadores. Tela: /dashboard. |
| 191 | `src/types/index.ts` | Barrel que reexportava os tipos acima; nao tem substituto porque os tipos nao voltaram. |
| 192 | `src/types/integrations.ts` | Tipos de integracao fiscal (`NFe` com `access_key`) e webhook; o vivo so tem a linha da tabela em `src/integrations/supabase/types.ts:3259`, nao o tipo do dominio. Tela: /recebimentos (importacao de NF-e). |
| 193 | `src/types/posicao.ts` | `Posicao`/`PosicaoFilter` do dominio de posicao. O vivo `src/types/armazenamento.ts:7` declara outra forma (zona/capacidade/ocupado); nenhum dos dois e o mesmo dado. Tela: /armazenagem (mapa de posicoes). |
| 194 | `src/types/relatorios.ts` | Tipos de relatorio em PT-BR; o vivo `src/components/relatorios/RelatorioFilters.tsx` usa `TipoMovimentacao` e nao declara filtro de relatorio. Tela: /relatorios. |
| 195 | `src/types/reports.ts` | Tipos de relatorio em ingles (`ReportFilter`), duplicando o papel do de cima com outra forma; nenhum dos dois vivo. Tela: /relatorios. |

## Tabela completa (287 arquivos)

| Caminho | Classe | Substituto vivo / igual a | O que fazia e onde deveria estar |
|---------|--------|---------------------------|----------------------------------|
| `src/components/BulkActionsBar.tsx` | C | — | Barra flutuante de acoes sobre a selecao (separar, etiqueta, cancelar). Nenhuma tela hoje age em lote. Tela: /tarefas e /recebimentos. |
| `src/components/DuplicateButton.tsx` | C | — | Botao de duplicar registro em cadastro novo. Nao existe em tela alguma. Tela: /produtos. |
| `src/components/ExportDropdown.tsx` | C | — | Menu de exportacao com escolha de formato (CSV/Excel/JSON). O vivo `src/components/ImportExport/ExportButton.tsx` so exporta Excel. |
| `src/components/InfiniteScrollList.tsx` | C | — | Lista com carregamento incremental por rolagem. Nada vivo carrega em pedacos. Tela: /movimentacoes. |
| `src/components/a11y/FocusScope.tsx` | C | — | Prende o foco num container sem Radix, para blocos que nao sao modal. O vivo `FocusTrap` e o mesmo caso modal; nada equivalente para foco controlado. Tela: conferencia dentro do recebimento. |
| `src/components/a11y/LiveRegion.tsx` | C | — | Regiao viva com `aria-atomic` que limpa a mensagem depois de anunciada. O vivo `Announce` nao limpa. Tela: qualquer confirmacao em lote. |
| `src/components/camera/PhotoCapture.tsx` | C | — | Captura de foto pela camera (`getUserMedia`). O sistema nao tira foto em lugar algum. Tela: /triagem (avaria). |
| `src/components/camera/index.ts` | C | — | Barrel do modulo de camera (`PhotoCapture`). |
| `src/components/charts/Funnel.tsx` | C | — | Funil recebido > triado > armazenado > expedido, em Recharts. Nao existe. Tela: /dashboard. |
| `src/components/charts/Gauge.tsx` | C | — | Medidor radial de indicador contra meta. Nao existe. Tela: /dashboard. |
| `src/components/charts/Heatmap.tsx` | C | — | Mapa de calor de movimentacao por dia e hora. Nao existe. Tela: /produtividade. |
| `src/components/charts/Radar.tsx` | C | — | Radar de varios indicadores no mesmo eixo. Nao existe. Tela: /dashboard. |
| `src/components/charts/RadialBar.tsx` | C | — | Barras radiais agrupadas. Nao existe. Tela: /dashboard. |
| `src/components/charts/Sankey.tsx` | C | — | Fluxo entre etapas e zonas. Nao existe. Tela: /dashboard de armazenagem. |
| `src/components/charts/SimpleBarChart.tsx` | C | — | Barra com API minima, pensada para os paineis. Nao existe. |
| `src/components/charts/SimpleLineChart.tsx` | C | — | Linha com API minima. Nao existe. |
| `src/components/charts/SimplePieChart.tsx` | C | — | Pizza com API minima. Nao existe. |
| `src/components/charts/Treemap.tsx` | C | — | Treemap de ocupacao por zona. Nao existe. Tela: /armazenagem. |
| `src/components/charts/index.ts` | C | — | Barrel dos tres graficos simples (`Simple*Chart`). |
| `src/components/common/SearchInput.tsx` | C | — | Campo de busca com debounce e botao limpar embutidos. O vivo `src/components/SearchInput.tsx` nao tem debounce proprio. |
| `src/components/data/BulkActionsBar.tsx` | C | — | Variante da barra de acoes em lote com API propria (sem generico). Sem par vivo nem copia. |
| `src/components/data/CalendarFull.tsx` | C | — | Calendario mensal com dias marcados e legenda. O vivo `src/components/ui/calendar.tsx` nao aceita marcacao. Tela: /relatorios (periodo). |
| `src/components/data/DataGrid.tsx` | C | — | Grade com selecao e edicao inline. As telas montam `<table>` a mao. Tela: /inventario. |
| `src/components/data/DataTable.tsx` | C | — | Tabela completa: colunas, ordenacao, filtro, paginacao, selecao, exportacao. O vivo `src/components/ui/table.tsx` so tem os primitivos. Tela: praticamente todas as listas. |
| `src/components/data/EditableTable.tsx` | C | — | Tabela com celulas editaveis. Nao existe. Tela: /inventario (contagem). |
| `src/components/data/ExportDropdown.tsx` | C | — | Variante do menu de exportacao em `components/data`, com props diferentes. Sem par vivo. |
| `src/components/data/Gallery.tsx` | C | — | Galeria de miniaturas com navegacao. Nao existe. Tela: /triagem (fotos). |
| `src/components/data/ImageZoom.tsx` | C | — | Zoom e arrasto em imagem. Nao existe. Tela: /triagem (foto da avaria). |
| `src/components/data/InfiniteScroll.tsx` | C | — | Scroll infinito com elemento sentinela. Nao existe. |
| `src/components/data/InfoItem.tsx` | C | — | Par rotulo/valor das fichas de detalhe; cada tela repete o markup. Tela: /recebimentos (detalhe). |
| `src/components/data/Lightbox.tsx` | C | — | Visualizador de imagem em tela cheia, com teclado. Nao existe. |
| `src/components/data/PivotTable.tsx` | C | — | Tabela dinamica linha x coluna x valor. Nao existe. Tela: /relatorios. |
| `src/components/data/Timeline.tsx` | C | — | Linha do tempo vertical de eventos. Nao existe. |
| `src/components/data/TreeTable.tsx` | C | — | Tabela com linhas arvore expansiveis. Nao existe. Tela: /inventario (zona > posicao). |
| `src/components/data/TreeView.tsx` | C | — | Arvore navegavel por teclado. Nao existe. |
| `src/components/data/__tests__/Lightbox.a11y.test.tsx` | C | — | Teste de acessibilidade do Lightbox; acompanha o componente. |
| `src/components/display/AvatarGroup.tsx` | C | — | Pilha de avatares com contador `+N`. O vivo `src/components/ui/avatar.tsx` mostra um avatar so. |
| `src/components/display/Blockquote.tsx` | C | — | Citacao estilizada para nota de ocorrencia. Nao existe. |
| `src/components/display/Clock.tsx` | C | — | Relogio ao vivo. Nao existe. |
| `src/components/display/CodeBlock.tsx` | C | — | Bloco de codigo com numero de linha, para payload de integracao. Nao existe. Tela: /admin (log de webhook). |
| `src/components/display/CompanyCard.tsx` | C | — | Cartao de fornecedor/empresa com dados e acoes. Nao existe. Tela: /fornecedores. |
| `src/components/display/Counter.tsx` | C | — | Contador animado. Nao existe. Tela: /dashboard. |
| `src/components/display/Highlight.tsx` | C | — | Destaque do termo buscado no resultado; as buscas vivas nao marcam o termo. |
| `src/components/display/Kbd.tsx` | C | — | Tecla estilizada em `<kbd>`. A ajuda de atalhos viva usa texto puro. |
| `src/components/display/OptimizedImage.tsx` | C | — | Imagem com lazy load e placeholder. Nao existe. |
| `src/components/display/QRCode.tsx` | C | — | QR de posicao/etiqueta gerado no cliente (`qrcode` esta instalado, sem componente). Hoje a etiqueta sai em PDF. Tela: /armazenagem. |
| `src/components/display/Stat.tsx` | C | — | KPI compacto (valor, rotulo, variacao). O vivo `src/components/ui/stat-card.tsx` e o cartao completo, sem a variante compacta usada em faixa de resumo. |
| `src/components/display/Timeline.tsx` | C | — | Linha do tempo dos eventos do registro. Nao existe. |
| `src/components/display/UserCard.tsx` | C | — | Cartao de usuario com papel e acoes. Nao existe. Tela: /admin/usuarios. |
| `src/components/export/index.ts` | B | Nao tem igual vivo: e arquivo vazio (0 byte), gerado em lote | Arquivo vazio, sem um unico export: nao ha o que recuperar. Tela: nenhuma. |
| `src/components/feedback/Banner.tsx` | C | — | Faixa de aviso persistente; hoje so ha `toast`, que some. |
| `src/components/feedback/Celebration.tsx` | C | — | Animacao de conquista; a gamificacao viva so usa `toast`. |
| `src/components/feedback/Confetti.tsx` | C | — | Confete de comemoracao. Nao existe. |
| `src/components/feedback/Fireworks.tsx` | C | — | Fogos de comemoracao. Nao existe. |
| `src/components/feedback/LoadingOverlay.tsx` | C | — | Camada de carregamento sobre a area. O vivo `src/components/common/LoadingSpinner.tsx` e spinner centralizado, sem camada. |
| `src/components/feedback/Message.tsx` | C | — | Mensagem inline de erro/sucesso com icone e acao. O vivo `src/components/ui/alert.tsx` e estatico. |
| `src/components/feedback/index.ts` | B | Barrel de uma linha que reexporta `Toast`; `src/components/ui/sonner.tsx` cobre o mesmo papel e e o que as telas usam. | Sem logica propria: nada a recuperar. |
| `src/components/forms/MarkdownEditor.tsx` | C | — | Editor markdown com pre-visualizacao. Nao existe componente vivo equivalente; foi devolvido ao caminho original. Tela: /tarefas (descricao longa). |
| `src/components/forms/RichTextEditor.tsx` | C | — | Editor de texto rico. Nao existe componente vivo equivalente; foi devolvido ao caminho original. Tela: /tarefas (descricao longa). |
| `src/components/forms/__tests__/MarkdownEditor.test.tsx` | C | — | Teste do editor markdown devolvido; acompanha o componente. |
| `src/components/forms/__tests__/RichTextEditor.test.tsx` | C | — | Teste do editor rico devolvido; acompanha o componente. |
| `src/components/kanban/KanbanCard.tsx` | C | — | Cartao de tarefa com dado de prazo e etiqueta. O vivo `src/components/ui/kanban/KanbanBoard.tsx` desenha o cartao por dentro e nao expoe o componente. Tela: /tarefas. |
| `src/components/kpi/index.ts` | B | Arquivo com so comentario, nenhum export (mesmo caso de `src/components/feedback/index.ts`, tambem vazio) | Sem logica propria: nada a recuperar. Tela: nenhuma. |
| `src/components/layout/AspectRatio.tsx` | C | — | Wrapper de proporcao fixa (`@radix-ui/react-aspect-ratio` instalado, sem componente). Hoje cada tela usa `aspect-video` solto. |
| `src/components/layout/Divider.tsx` | C | — | Separador com rotulo no meio. O vivo `src/components/ui/separator.tsx` nao tem rotulo. |
| `src/components/layout/Flex.tsx` | C | — | Primitivo de layout flex com props tipadas. Hoje e class Tailwind solta em cada arquivo. |
| `src/components/layout/Footer.tsx` | C | — | Rodape com nome e versao do app; hoje nenhuma tela mostra versao. Tela: rodape do AppLayout. |
| `src/components/layout/Masonry.tsx` | C | — | Colunas masonry para galeria. Nao existe. |
| `src/components/layout/PageContainer.tsx` | C | — | Container de pagina com largura e respiro padronizados; cada tela repete as classes. O vivo `src/components/ui/page-header.tsx` so cobre titulo e acoes. |
| `src/components/layout/ResizablePanel.tsx` | C | — | Painel redimensionavel; `react-resizable-panels` nao esta instalado. |
| `src/components/layout/Space.tsx` | C | — | Espacamento entre filhos por prop. Hoje e `gap-*` solto. |
| `src/components/layout/SplitPane.tsx` | C | — | Duas areas com divisor arrastavel. Nao existe. |
| `src/components/layout/Stack.tsx` | C | — | Primitivo de layout vertical com props tipadas. Hoje e class Tailwind solta. |
| `src/components/layout/index.ts` | B | Reexporta `SimpleSidebar` e `Footer`, que continuam vivos e sao importados direto por caminho; o barrel e so a copia desse mapeamento e nao tem consumidor. | Sem logica propria: nada a recuperar. |
| `src/components/navigation/ContextMenu.tsx` | C | — | Menu de contexto por `role=menu` com Shift+F10. Nao existe componente vivo; foi devolvido ao caminho original. Tela: /tarefas. |
| `src/components/ui/chart.tsx` | C | — | Wrapper shadcn do Recharts (`ChartContainer`, `ChartTooltip`, `ChartLegend`, cores por tema); recharts esta instalado e cada tela monta o grafico solto. Tela: /dashboard. |
| `src/components/ui/editor/RichTextEditor.tsx` | C | — | Editor rico no padrao shadcn (toolbar nomeada, `label` obrigatorio). Nao existe componente vivo; foi devolvido ao caminho original. Tela: /tarefas. |
| `src/components/ui/slider.tsx` | C | — | Wrapper shadcn do Radix Slider; nunca houve outro e o pacote `@radix-ui/react-slider` esta instalado sem componente. Tela: /admin/configuracoes (limiares). |
| `src/components/ui/toggle.tsx` | C | — | Wrapper shadcn do Radix Toggle e base do editor restaurado `src/components/ui/editor/RichTextEditor.tsx`. |
| `src/components/user/index.ts` | B | Arquivo vazio (0 byte), igual em conteudo a `src/components/export/index.ts` (tambem vazio) | Arquivo vazio, sem um unico export: nao ha o que recuperar. Tela: nenhuma. |
| `src/components/wms/CarrierLogo.tsx` | C | — | Logo da transportadora com iniciais de reserva. Nao existe. Tela: /expedicao. |
| `src/components/wms/LocationPicker.tsx` | C | — | Seletor de posicao do galpao com status traduzido. Nao existe componente vivo; foi devolvido ao caminho original. Tela: /inventario e /transferencias. |
| `src/hooks/__tests__/useIndexedDB.test.tsx` | C | — | Teste do `useIndexedDB`; acompanha o hook. |
| `src/hooks/use-data-table.ts` | C | — | ('Estado da tabela generica (pagina, ordenacao, filtro, selecao) para o `DataTable`', 'listas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useAbortController.ts` | C | — | ('Cancela requisicao em voo ao desmontar', 'todas as listas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useAnimation.ts` | C | — | ('Dispara animacao com duracao e easing proprios', 'confirmacoes e gamificacao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useAnimationFrame.ts` | C | — | ('Loop de `requestAnimationFrame` com pausa', 'contadores do /dashboard'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useAriaDescribedBy.ts` | C | — | ('Monta id de `aria-describedby` para campo com erro', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useAriaHidden.ts` | C | — | ('Marca subarvore como oculta para leitor de tela', 'modais e gavetas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useAriaLabel.ts` | C | — | ('Nome acessivel obrigatorio para controle sem rotulo', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useAriaLive.tsx` | C | — | ('Regiao viva com limpeza automatica', 'confirmacoes em lote'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useArray.ts` | C | — | ('Operacoes de lista (push/remove/clear) com estado', 'selecao multipla'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useAsync.ts` | A | src/hooks/useCRUD.ts:1 | Carrega uma promise com `data/loading/error`; o vivo `useCRUD` e o `useQuery` do TanStack Query cobrem o mesmo caso nas telas. Tela: consultas pontuais. |
| `src/hooks/useAsyncCallback.ts` | A | src/hooks/usePromise.ts:1 (devolvido) e useMutation | Envolve callback assincrono com `loading`/`error`; o `usePromise` devolvido faz o mesmo. Tela: formularios. |
| `src/hooks/useAudio.ts` | C | — | ('Toca som de feedback do scanner', 'coleta e triagem'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useBattery.ts` | C | — | ('Nivel de bateria do coletor', 'app movel (Capacitor)'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useBlobUrl.ts` | C | — | ('Cria e revoga `URL.createObjectURL`', 'download de etiqueta'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useBroadcast.ts` | C | — | ('Canal `BroadcastChannel` entre abas', 'sincronizacao de abas abertas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useBulkActions.ts` | C | — | ('Executa acao em varios registros selecionados', '/tarefas e /recebimentos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useCache.ts` | C | — | ('Cache em memoria com TTL', 'consultas repetidas de cadastro'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useChannel.ts` | C | — | ('Assina canal de realtime', 'avisos em tempo real'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useCheckboxState.ts` | C | — | ('Estado de selecao multipla com parcial', 'listas com checkbox'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useClickAway.ts` | C | — | ('Fecha popover ao clicar fora', 'menus e popovers'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useClickOutside.ts` | A | src/hooks/useClickAway.ts:1 | `useClickAway` vivo cobre o mesmo caso (fechar ao clicar fora). |
| `src/hooks/useClock.ts` | C | — | ('Hora atual reativa', 'cabecalho do painel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useColorScheme.ts` | A | src/contexts/ThemeContext.tsx:1 | Esquema claro/escuro vive no `useTheme`. |
| `src/hooks/useCompass.ts` | C | — | ('Bussola do dispositivo', 'app movel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useConflictResolution.ts` | C | — | ('Resolve conflito de edicao simultanea (ultima versao vence)', 'inventario offline'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useContextMenu.ts` | C | — | ('Abre menu de contexto pela posicao do clique', 'listas e kanban'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useController.ts` | A | react-hook-form | Uso direto da lib. |
| `src/hooks/useCookie.ts` | C | — | ('Le e grava cookie especifico', 'preferencias do operador'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useCookies.ts` | C | — | ('Le e grava conjunto de cookies', 'preferencias do operador'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useCountdown.ts` | C | — | Contagem regressiva com iniciar/pausar/resetar. O devolvido `useTimeoutFn` so agenda uma chamada; nenhum hook vivo faz contagem. Tela: /recebimentos (prazo de conferencia). |
| `src/hooks/useCounter.ts` | A | src/hooks/useHistory.ts:1 (devolvido) e `useReducer` | Contador com min/max/passo; nenhuma tela viva usa contador com limite — o caso e o proprio `useState` numerico. Tela: /tarefas. |
| `src/hooks/useDarkMode.ts` | A | src/contexts/ThemeContext.tsx:1 | Tema vive no contexto `useTheme`. |
| `src/hooks/useDebouncedValue.ts` | B | `src/hooks/useDebounce.ts:1` | Uma linha que so reexporta o vivo como `useDebouncedValue`; nenhum consumidor usa esse nome. Nada proprio a recuperar. |
| `src/hooks/useDebugLog.ts` | C | — | ('Log de render em desenvolvimento', 'diagnostico local'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useDebugState.ts` | C | — | ('Snapshot de estado para depuracao', 'diagnostico local'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useDeviceMotion.ts` | C | — | ('Acelerometro do dispositivo', 'app movel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useDeviceOrientationHook.ts` | C | — | ('Orientacao fisica do aparelho', 'app movel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useDevtools.ts` | C | — | ('Ponte com as devtools', 'diagnostico local'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useDocumentVisibility.ts` | C | — | ('Visibilidade da aba para pausar polling', 'painel de KPIs'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useDoubleClick.ts` | C | — | ('Diferencia clique simples de duplo', 'listas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useDuplicate.ts` | C | — | ('Duplica registro existente', '/produtos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useEffectOnce.ts` | A | src/hooks/useMounted.ts:1 | Efeito de montagem coberto pelo devolvido `useMounted` (controle de montagem); nenhum arquivo vivo fazia isso. |
| `src/hooks/useElementSize.ts` | A | src/hooks/useResizeObserver.ts:7 | Devolve `{width,height}` do elemento; o vivo devolve o mesmo `Size` via `ResizeObserver`. Tela: listas responsivas. |
| `src/hooks/useErrorBoundaryState.ts` | C | — | ('Estado de erro para error boundary', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useEventListener.ts` | C | — | ('Assina evento do DOM com limpeza', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useEventSource.ts` | C | — | ('Consome Server-Sent Events', 'avisos em tempo real'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useExportData.ts` | C | — | ('Exporta conjunto de dados', 'todas as listas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useFavicon.ts` | C | — | ('Troca o favicon conforme o status (offline/avisos)', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useFetch.ts` | C | — | ('GET com estado de carregamento e erro', 'consultas pontuais'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useFieldArray.ts` | A | react-hook-form | Uso direto da lib. |
| `src/hooks/useFileDownload.ts` | C | — | ('Baixa arquivo gerado no cliente', 'etiquetas e relatorios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useFileDrop.ts` | C | — | ('Zona de arrastar e soltar arquivo', 'importacao de planilha'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useFileReader.ts` | C | — | ('Le arquivo escolhido pelo operador', 'importacao de planilha'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useFirstRender.ts` | A | src/hooks/useMounted.ts:1 | Mesmo que o devolvido `useMounted` (controle de montagem); nenhum arquivo vivo fazia isso. |
| `src/hooks/useFocus.ts` | A | src/hooks/useRouteFocus.ts:6 | Foco controlado coberto pelo vivo de rota. |
| `src/hooks/useFocusReturn.ts` | A | src/components/a11y/FocusTrap.tsx:9 | Devolve o foco ao elemento anterior ao fechar; o vivo `FocusTrap` ja guarda e devolve o foco no unmount. Tela: modais. |
| `src/hooks/useFocusWithin.ts` | A | src/components/a11y/FocusTrap.tsx:9 | Foco contido coberto pelo componente vivo. |
| `src/hooks/useForceUpdate.ts` | B | `src/hooks/useRaf.ts:1` (devolvido) | Rede-senha de re-render: nao muda nada visivel, e o `useState` vazio do React 18 faz o mesmo. Nada proprio a recuperar. |
| `src/hooks/useForm.ts` | A | react-hook-form | Uso direto da lib, como em `src/components/produtos/ProdutoFormDialog.tsx`. |
| `src/hooks/useFormState.ts` | A | react-hook-form | Uso direto da lib (`formState`). |
| `src/hooks/useFullscreen.ts` | A | src/components/data/Lightbox.tsx:1 | Tela cheia do elemento; o devolvido `Lightbox` chama a API `requestFullscreen` direto. Nenhuma outra tela viva usa tela cheia. |
| `src/hooks/useFulltextSearch.ts` | C | — | ('Busca textual com destaque do termo', 'buscas de produto e posicao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useGeoDistance.ts` | C | — | ('Distancia entre duas coordenadas', 'rotas e entregas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useGeofencing.ts` | C | — | ('Avisa quando sai do perimetro do galpao', 'app movel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useGeolocation.ts` | A | src/hooks/useGeoDistance.ts:1 (devolvido) | Posicao do aparelho; o devolvido `useGeoDistance` so calcula distancia. Nenhum hook vivo le GPS — o leitor de codigo de barras e a balanca sao o que a operacao usa. Tela: app movel. |
| `src/hooks/useHistory.ts` | C | — | ('Historico de valores com desfazer', 'edicao de ficha'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useHover.ts` | A | src/hooks/useDoubleClick.ts:1 | Hover em componente ja e o `:hover` do CSS e o Radix Tooltip vivos; o hook devolveria so um booleano que nenhuma tela usa. Tela: menus com dica. |
| `src/hooks/useIdle.ts` | A | src/hooks/use-export.ts:1 | Detecta inatividade do operador; nenhuma tela viva bloqueia por inatividade (a sessao do Supabase expira sozinha). Tela: /dashboard. |
| `src/hooks/useIdleCallback.ts` | A | src/hooks/useIdle.ts (devolvido, sem numero de linha) | Agenda trabalho para o tempo ocioso do navegador; o devolvido `useIdle` trata inatividade do operador, nao do navegador. Nao ha consumidor vivo. Tela: diagnostico local. |
| `src/hooks/useImage.ts` | C | — | ('Carrega imagem com estado de erro', 'triagem com foto'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useImagePreload.ts` | C | — | ('Pre-carrega imagens da proxima tela', 'triagem com foto'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useImmerState.ts` | C | — | ('Estado imutavel com producao direta (dep `immer` nao instalada)', 'edicao de fichas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useInView.ts` | A | src/hooks/useIntersectionObserver.ts:8 | Visibilidade por `IntersectionObserver`; o vivo devolve `[ref, isIntersecting, entry]`, com o mesmo booleano no segundo item. Tela: /movimentacoes. |
| `src/hooks/useIndexedDB.ts` | C | — | ('Persistencia local em IndexedDB', 'modo offline'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useInfiniteScroll.tsx` | C | — | ('Carrega mais ao rolar ao fim', '/movimentacoes'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useInput.ts` | C | — | ('Estado de campo com validacao no blur', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useIntersectionObserver.ts` | C | — | ('Observe se elemento entrou na tela', 'listas longas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useInterval.ts` | C | — | `setInterval` reativo com `delay` nulo para pausar. Nenhum hook vivo cobre isso (o `useTimeoutFn` devolvido dispara uma vez). Tela: /dashboard (atualizacao dos contadores). |
| `src/hooks/useIsFirstRender.ts` | A | src/hooks/useMounted.ts:1 | Primeiro render coberto pelo devolvido `useMounted` (controle de montagem). |
| `src/hooks/useIsMounted.ts` | B | `src/hooks/useMounted.ts:1` | Quatro linhas de controle de montagem, identicas ao devolvido `src/hooks/useMounted.ts` (mesmo `useRef` + `useEffect` + `useCallback`); so o nome muda. Nada proprio a recuperar. |
| `src/hooks/useKeyPress.ts` | A | src/hooks/use-keyboard-shortcuts.ts:161 | Mesmo papel do `useKeyboardShortcut` vivo. |
| `src/hooks/useLatest.ts` | A | src/hooks/useInterval.ts:1 (devolvido) | Guarda o valor mais recente num `ref`; nenhum arquivo vivo expoe isso e o unico uso e interno dos devolvidos `useInterval`/`useTimeout`. Sem consumidor de tela. |
| `src/hooks/useLazyLoad.ts` | C | — | ('Carrega componente ou dado ao ficar visivel', 'listas longas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useLifecycles.ts` | C | — | ('Callbacks de montagem e desmontagem', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useList.ts` | C | — | ('Lista com append/prepend/remover', 'selecao multipla'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useLockBodyScroll.ts` | A | src/components/ui/dialog.tsx:1 | `overflow: hidden` no `body`, ja coberto pelo Radix nos modais vivos. Tela: modais. |
| `src/hooks/useLogger.ts` | C | — | ('Logger com nivel por ambiente', 'diagnostico local'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useLongPress.ts` | A | src/hooks/useTouchGestures.ts:190 | `useLongPress` vivo no arquivo de gestos, com o mesmo papel (`onLongPress` + `delay`). |
| `src/hooks/useMap.ts` | C | — | ('Estado de mapa com operacoes', 'selecao por id'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useMeasure.ts` | A | src/hooks/useResizeObserver.ts:7 | Mede o retangulo do elemento; o vivo devolve `width`/`height` do `contentRect`, que e o uso real nas telas. Tela: listas responsivas. |
| `src/hooks/useMediaDevices.ts` | A | src/components/camera/PhotoCapture.tsx:1 (devolvido) | Lista cameras e microfones; o devolvido `PhotoCapture` escolhe a camera que precisa direto. Nenhuma tela viva lista dispositivos. Tela: /triagem (avaria). |
| `src/hooks/useMediaRecorder.ts` | C | — | ('Grava audio/video', 'registro de avaria em video'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useMeta.ts` | C | — | ('Escreve meta tags da pagina', 'SEO por tela'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useMicrophone.ts` | C | — | ('Captura audio do microfone', 'voz para busca'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useMotionTemplate.ts` | C | — | ('Interpola estilo a partir de valor animado (framer-motion)', 'animacoes'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useMotionValue.ts` | C | — | ('Valor animado do framer-motion', 'animacoes'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useMounted.ts` | C | — | ('Atualiza estado so com componente montado', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useNavigationGuard.ts` | C | — | ('Impede sair da tela com alteracao pendente', 'formularios longos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useNotificationChannel.ts` | C | — | ('Canal de notificacao com nivel', 'avisos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useNotificationPermission.ts` | A | src/hooks/usePushNotifications.ts:1 | Permissao de notificacao coberta pelo hook vivo. |
| `src/hooks/useNow.ts` | C | — | Data/hora reativa a cada intervalo; o devolvido `useClock` devolve `Date` com outra API. Nenhum dos dois esta vivo. Tela: /dashboard (cabecalho). |
| `src/hooks/useObject.ts` | C | — | ('Estado de objeto com merge', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useObjectUrl.ts` | C | — | ('Alias de `createObjectURL` com revogacao', 'download'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useOffline.ts` | C | — | ('Estado online/offline com fila pendente', 'modo offline'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useOptimisticUpdate.ts` | C | — | ('Atualiza a tela antes da resposta do servidor', 'inventario e triagem'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useOrientation.ts` | C | — | ('Retrato ou paisagem', 'app movel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/usePageVisibility.ts` | C | — | ('Visibilidade da pagina', 'painel de KPIs'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/usePortal.ts` | A | src/components/ui/dialog.tsx:1 | Cria container e renderiza por `createPortal`; o Radix `Portal` vivo faz o mesmo em dialog, popover e sheet. Tela: modais e menus. |
| `src/hooks/usePreferredLanguage.ts` | C | — | ('Idioma preferido do navegador', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/usePresence.ts` | C | — | ('Quem esta online no mesmo canal', 'edicao compartilhada'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/usePresenceAnimation.ts` | C | — | ('Animacao de entrada e saida de item de lista', 'listas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/usePreventScroll.ts` | A | src/components/ui/dialog.tsx:1 | Trava a rolagem guardando a posicao, ja coberto pelo `RemoveScroll` do Radix nos modais vivos. Tela: modais. |
| `src/hooks/usePrevious.ts` | C | — | Valor do render anterior por `ref`. Nenhum arquivo vivo expoe isso. Tela: /recebimentos (comparar antes/depois no detalhe). |
| `src/hooks/useProfiler.ts` | A | src/hooks/useDebugLog.ts:1 (devolvido) | Mede tempo e contagem de render; o devolvido `useDebugLog` registra o mesmo no logger. Ferramenta de diagnostico, sem efeito na operacao. |
| `src/hooks/useProfiler.tsx` | B | `src/hooks/useProfiler.ts` (devolvido) | Copia `.tsx` do mesmo hook de medicao de render; difere so a extensao. Nada proprio a recuperar. |
| `src/hooks/usePromise.ts` | C | — | ('Executa promise com estado', 'consultas pontuais'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/usePushSubscription.ts` | A | src/hooks/usePushNotifications.ts:1 | Hook vivo. |
| `src/hooks/useQRCode.ts` | C | — | ('Gera QR no cliente', 'etiqueta de posicao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useQueue.ts` | C | — | ('Fila FIFO com estado', 'fila de tarefas do operador'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useRadioState.ts` | C | — | ('Estado de grupo de radios', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useRaf.ts` | C | — | ('Loop de animacao com delta de tempo', 'contadores do /dashboard'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useRealtime.ts` | C | — | Assina `postgres_changes` de uma tabela e invalida a query key correspondente, com filtro de tenant (F241). O vivo `useRealtimeKPIs` (`src/features/analytics/hooks/useRealtimeKPIs.ts:24`) e so do painel de KPI. Tela: qualquer lista que precisa atualizar sozinha. |
| `src/hooks/useReducerWithMiddleware.ts` | C | — | ('Reducer com middleware', 'formularios grandes'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useRefreshOnFocus.ts` | C | — | ('Recarrega dado quando a aba volta', 'painel de KPIs'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useRenderCount.ts` | A | src/hooks/useProfiler.ts (devolvido) | Contador de render: ferramenta de diagnostico, nao de tela. O devolvido `useProfiler` mede o mesmo por render. Sem efeito na operacao. |
| `src/hooks/useRequest.ts` | C | — | ('POST com estado', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useResizeObserver.ts` | C | — | ('Mede mudanca de tamanho do elemento', 'listas responsivas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useRetry.ts` | C | — | ('Reexecuta acao que falhou', 'fila offline'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useRoving.ts` | A | src/hooks/use-keyboard-shortcuts.ts:171 | Navegacao por setas entre itens (roving tabindex); o vivo `useArrowNavigation` (`use-keyboard-shortcuts.ts:171`) cobre o teclado das listas. Tela: listas e kanban. |
| `src/hooks/useSSE.ts` | C | — | ('Alias de event source', 'avisos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useSWR.ts` | C | — | ('Cache e revalidacao de consulta', 'consultas de cadastro'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useSafeState.ts` | C | — | ('Atualiza estado so com componente montado', 'global'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useScreenCapture.ts` | C | — | ('Captura de tela', 'registro de ocorrencia'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useScript.ts` | C | — | ('Carrega script externo sob demanda', 'integracao de terceiros'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useScroll.ts` | C | — | ('Posicao de rolagem reativa', 'cabecalho que esconde'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useScrollLock.ts` | A | src/components/ui/dialog.tsx:1 | Travar a rolagem do fundo; o Radix `RemoveScroll` ja faz isso no dialog, popover e sheet, que sao os unicos casos vivos. Tela: modais. |
| `src/hooks/useScrollPosition.ts` | A | src/hooks/useScroll.ts:1 | Posicao de rolagem `x`/`y`; o vivo expoe a posicao da rolagem com o mesmo papel. Tela: cabecalho que esconde. |
| `src/hooks/useScrollProgress.ts` | C | — | ('Percentual de leitura/rolagem', 'tela de leitura longa'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useScrollTo.ts` | C | — | ('Rola ate elemento por referencia', 'navegacao por atalhos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useSelectState.ts` | C | — | ('Estado de `select` controlado', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useSet.ts` | C | — | ('Estado de conjunto', 'selecao multipla'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useShare.ts` | A | src/hooks/useFileDownload.ts:1 (devolvido) | Compartilhar pelo `navigator.share`; nenhuma tela viva compartilha conteudo para fora (a regra do dono proibe exportar dado novo). Tela: nenhuma. |
| `src/hooks/useSliderState.ts` | C | — | ('Estado de slider', '/admin/configuracoes'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useSpeechSynthesis.ts` | C | — | ('Le texto em voz alta', 'instrucoes de manuseio'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useSpring.ts` | C | — | ('Animacao com mola do framer-motion', 'animacoes'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useStack.ts` | C | — | ('Pilha LIFO', 'historico de navegacao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useStopwatch.ts` | C | — | ('Cronometro com voltas', 'conferencia cronometrada'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useStyleSheet.ts` | C | — | ('Injeta folha de estilo em tempo de execucao', 'temas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useSubscription.ts` | C | — | ('Assina dados empurrados pelo servidor', 'avisos em tempo real'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useTable.ts` | C | — | Estado de tabela (ordenacao, pagina, filtro) para quem monta a tabela a mao; o vivo `src/components/ui/table.tsx:1` e so markup estilizado, sem estado nenhum. Tela: /armazenagem. |
| `src/hooks/useTelemetry.ts` | C | — | ('Envia evento de uso', 'metricas de operacao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useTextareaState.ts` | C | — | ('Estado de textarea com auto-resize', 'ocorrencias'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useThrottle.ts` | C | — | ('Limita taxa de chamada', 'busca e scroll'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useTimeAgo.ts` | C | — | ('Tempo relativo (ha 3 min)', 'listas de tarefas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useTimeout.ts` | C | — | `setTimeout` controlado que devolve funcao de cancelar. O devolvido `useTimeoutFn` tem outra assinatura e nenhum dos dois esta vivo. Tela: /tarefas (aviso com prazo). |
| `src/hooks/useTimeoutFn.ts` | C | — | ('Executa depois de um tempo com cancelamento', 'avisos com prazo'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useTimer.ts` | C | — | ('Contagem progressiva', 'conferencia cronometrada'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useToggle.ts` | A | src/hooks/useCRUD.ts:1 | Alterna booleano simples; nenhuma tela viva usa `useToggle` e o caso e um `useState` booleano dentro do hook de dados. Tela: formularios. |
| `src/hooks/useTracking.ts` | C | — | ('Registra trilha de uso da tela', 'metricas de operacao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useTrapFocus.ts` | A | src/components/a11y/FocusTrap.tsx:9 | Componente vivo de foco preso. |
| `src/hooks/useUndo.ts` | C | — | ('Desfazer a ultima alteracao', 'edicao de ficha'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: formularios. |
| `src/hooks/useUnmount.ts` | A | src/hooks/useMounted.ts:1 | Desmontagem coberta pelo devolvido `useMounted` (controle de montagem). |
| `src/hooks/useUpdateEffect.ts` | C | — | Efeito que pula a primeira execucao. O substituto citado (`useDebouncedCallback`) nao existe como arquivo: hoje vive em `src/hooks/useDebounce.ts:19` e nao cobre efeito. Tela: /recebimentos (nao recarregar na montagem). |
| `src/hooks/useVelocity.ts` | C | — | ('Velocidade de um gesto do framer-motion', 'gestos'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useVersioning.ts` | A | src/hooks/useVersions.ts:1 | Alias de `useVersions`; nenhum dos dois estava vivo e so o `useVersions` tem corpo proprio. |
| `src/hooks/useVersions.ts` | C | — | ('Historico de versoes do registro, via Supabase', 'ficha de qualquer cadastro'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /recebimentos (detalhe). |
| `src/hooks/useVibration.ts` | C | — | ('Vibra do aparelho', 'app movel'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /dashboard. |
| `src/hooks/useVideo.ts` | C | — | ('Reproducao de video', 'treinamento da operacao'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useWakeLock.ts` | C | — | ('Impede a tela dormir durante a conferencia', 'coleta e inventario'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /tarefas. |
| `src/hooks/useWatch.ts` | C | — | ('Observa valor e dispara callback', 'formularios'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useWatchPosition.ts` | C | — | ('Posicao atual que atualiza sozinha', 'rotas e entregas'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useWebSocket.ts` | C | — | ('Conexao WebSocket', 'avisos em tempo real'). Nenhum hook vivo cobre esse caso (regra: na duvida, C). Tela: /armazenagem. |
| `src/hooks/useWhyDidYouUpdate.ts` | A | src/hooks/useProfiler.ts (devolvido, sem numero de linha) | Diagnostico de render por props; o devolvido `useProfiler` mede o mesmo por render. Sem efeito na operacao. |
| `src/hooks/useWindowSize.ts` | A | src/hooks/use-mobile.ts:5 | Tamanho da janela; o vivo `use-mobile.ts` le o breakpoint com `matchMedia`, que e o unico uso nas telas. Tela: layout. |
| `src/lib/__tests__/validators-documentos.test.ts` | C | — | Teste dos validadores de CPF/CNPJ/CNH/documentos devolvidos; o teste foi devolvido e reapontado para os modulos vivos. |
| `src/lib/a11y.ts` | A | src/components/a11y/Announce.tsx:6; src/components/a11y/FocusTrap.tsx:9; src/hooks/use-keyboard-shortcuts.ts:171 | `announceToScreenReader`/`trapFocus` viraram componente; `handleListKeyboard` = `useArrowNavigation`. |
| `src/lib/arrays.ts` | B | Stub de 5 linhas: `export const arraysLib` com comentario, no mesmo padrao dos demais stubs de lib apagados (ex.: `src/lib/calculators.ts`) | Sem logica propria: nada a recuperar. Tela: nenhuma. |
| `src/lib/calculators.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/color.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/converters.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/events.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/file.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/helpers.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/image.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/numbers.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/objects.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/parsers.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/retry.ts` | A | src/lib/circuit-breaker.ts:32; src/lib/queryClient.ts:18 | `withRetry` cobre o mesmo caso que o `CircuitBreaker` e o `retry` do TanStack Query ja fazem na fila de query. |
| `src/lib/sanitize.ts` | C | — | Higienizacao de HTML/URL/arquivo (`sanitizeHTML`, `escapeHTML`, `sanitizeSQL`, `sanitizeFilename`, `escapeRegex`, `sanitizePath`, `sanitizeJSON`, `sanitizeURL`). Nada vivo limpa HTML (o projeto nao tem `dompurify`); `MarkdownEditor` usa `sanitizeHTML`. |
| `src/lib/schemas/index.ts` | B | Arquivo de 3 linhas so com comentario (`// Add schemas here`), igual aos stubs de `src/lib/<area>.ts`; nenhum export. | Sem logica propria: nada a recuperar. |
| `src/lib/storage.ts` | A | src/hooks/useTriagemFotos.ts:93 | `uploadFile`/`getPublicUrl`/`deleteFile` = `supabase.storage.from(...).upload/remove/...`, usados direto no hook vivo. |
| `src/lib/strings.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/uuid.ts` | B | Stub de 5 linhas, igual aos demais `src/lib/<area>.ts`. | Sem logica propria: nada a recuperar. |
| `src/lib/validation.ts` | A | src/lib/validations.ts:109 | `validate()` = `validateForm()`; as regras de campo viraram o objeto `msg` de `src/lib/validations.ts:4` e os schemas Zod. |
| `src/lib/validators.ts` | A | src/lib/formatters.ts:76,83; src/lib/validations/cadastros.ts:63,72 | formatCPF/formatCNPJ e isValidCPF/isValidCNPJ (mesmo algoritmo de DV). O reexport `src/lib/validators.ts` foi restaurado para os chamadores antigos. |
| `src/types/carrier.ts` | C | — | Tipos da transportadora (`Carrier`, `CarrierFilter`, `CarrierStats`) para a tela de transportadoras, que hoje so existe dentro do Singu; nada no repo os declara. Tela: /transportadoras. |
| `src/types/dashboard.ts` | C | — | `DashboardKPIs` do dashboard (recebimentos, triagens, pendencias). O vivo `src/features/dashboard/hooks/useDashboard.ts:8` declara outro conjunto (ocupacao, giro, peso parado) e nao cobre esses contadores. Tela: /dashboard. |
| `src/types/data-table.ts` | C | — | Contrato de colunas e paginacao da tabela generica (`Column`, `DataTableProps`, `SortConfig`); so faz sentido junto com o `DataTable` apagado. Tela: listas. |
| `src/types/index.ts` | C | — | Barrel que reexportava os tipos acima; nao tem substituto porque os tipos nao voltaram. |
| `src/types/integrations.ts` | C | — | Tipos de integracao fiscal (`NFe` com `access_key`) e webhook; o vivo so tem a linha da tabela em `src/integrations/supabase/types.ts:3259`, nao o tipo do dominio. Tela: /recebimentos (importacao de NF-e). |
| `src/types/posicao.ts` | C | — | `Posicao`/`PosicaoFilter` do dominio de posicao. O vivo `src/types/armazenamento.ts:7` declara outra forma (zona/capacidade/ocupado); nenhum dos dois e o mesmo dado. Tela: /armazenagem (mapa de posicoes). |
| `src/types/relatorios.ts` | C | — | Tipos de relatorio em PT-BR; o vivo `src/components/relatorios/RelatorioFilters.tsx` usa `TipoMovimentacao` e nao declara filtro de relatorio. Tela: /relatorios. |
| `src/types/reports.ts` | C | — | Tipos de relatorio em ingles (`ReportFilter`), duplicando o papel do de cima com outra forma; nenhum dos dois vivo. Tela: /relatorios. |
| `src/utils/accessibility.ts` | A | src/components/a11y/Announce.tsx:6; src/components/a11y/FocusTrap.tsx:9; src/components/a11y/VisuallyHidden.tsx:6 | Mesmas utilitarias em componente; `srOnlyStyle` = classe `sr-only` do Tailwind. |

## Como conferir

```bash
git diff --diff-filter=D --name-only arquivo/2026-12-26/antes-da-pr-1475 f3189582d
git show arquivo/2026-12-26/antes-da-pr-1475:<caminho>   # conteudo original
```
