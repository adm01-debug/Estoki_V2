# PLANO-150 — refinamento visual do Estoki V2

150 etapas. Refinar, não refazer: estrutura das telas, fluxos, menu, marca e biblioteca ficam como estão. O padrão citado em cada mudança é o `PADRAO-ALVO.md`; os achados estão em `AUDITORIA.md`.

A auditoria reuniu 808 achados. Entraram as 150 etapas de maior impacto; o que sobrou está em "Backlog além das 150".

**Como executar**

1. Uma etapa = uma branch = uma PR, na ordem dos números. A dependência, quando existe, está escrita.
2. As linhas citadas valem para o commit `1128b8a` e andam conforme as etapas entram. Localize sempre pelo texto descrito, não pelo número. Se o trecho já saiu em etapa anterior, pule só aquele trecho. Barra invertida antes de `<` ou de `*` é só do Markdown: não faz parte do código.
3. Aceite com comando: rodar na raiz do repositório. O número de hoje está ao lado do número esperado.
4. Aceite por comportamento: conferir em 375, 1366 e 1920 px, com texto longo e lista vazia.
5. Arquivo morto (não alcançado por `src/main.tsx`) não precisa mudar, a não ser quando o comando do aceite o conta.
6. "NÃO VERIFICADO VISUALMENTE" = o defeito foi achado no código e não apareceu em captura. Confirmar na tela antes de mudar.
7. Texto novo na tela entra por `t()`, com a chave em pt-BR, en e es. Onde a etapa manda escrever o texto direto, rode `node scripts/i18n-hardcoded-check.mjs`; se a contagem subir, passe o texto para `t()` ou regrave a lista com `--update` na mesma PR, conferindo que só mudaram os arquivos da etapa.
8. Teste que procura o texto ou a classe antiga muda na mesma PR. Nunca desligue o teste.
9. Antes da PR: `npx prettier --check` nos arquivos tocados (o CI reprova sem isso), `npm run lint`, `npm run typecheck` e os testes dos arquivos tocados. Marque o Status como [x] na mesma PR.
10. O nome e o logo da marca não mudam de tamanho, peso, caixa nem cor. Nenhuma etapa muda cálculo, consulta, permissão ou gravação.

## Índice por onda

| Onda                            | Etapas      | Quantidade |
| ------------------------------- | ----------- | ---------- |
| 1 Quebras de design             | E001 a E027 | 27         |
| 2 Fundação                      | E028 a E037 | 10         |
| 3 Fontes e proporções globais   | E038 a E048 | 11         |
| 4 Componentes base              | E049 a E066 | 18         |
| 5 Telas das tarefas frequentes  | E067 a E095 | 29         |
| 6 Demais telas                  | E096 a E114 | 19         |
| 7 Estados e retorno             | E115 a E125 | 11         |
| 8 Navegação e acessibilidade    | E126 a E138 | 13         |
| 9 Responsivo, textos e formatos | E139 a E147 | 9          |
| 10 Blindagem                    | E148 a E150 | 3          |
| **Total**                       |             | **150**    |

Por tipo: 52 Ajuste, 72 Correção, 26 Padronização. Por impacto: 82 A, 67 M, 1 B. Por esforço: 65 P, 74 M, 11 G.

## As 15 primeiras, se só der para fazer 15

Pela ordem de execução. Todas podem ser feitas só com o que está nesta lista.

| #   | Etapa                                                                                        | Por que                                                                                        |
| --- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | E001 — Acabar com a rolagem vazia de até 98 mil px em Recebimento e Triagem                  | Recebimento e Triagem têm até 98 mil px de altura vazia: é o maior espaço em branco do sistema |
| 2   | E002 — Tirar o cabeçalho de cima do logo do menu lateral                                     | O cabeçalho cobre o logo do menu em todas as telas                                             |
| 3   | E004 — Criar uma barra de ação única que não fique atrás da navegação nem sob o menu lateral | Botões de salvar e confirmar ficam atrás da navegação do celular                               |
| 4   | E007 — Devolver à tela os botões principais que somem em 4 telas                             | Em 4 telas o botão principal não aparece                                                       |
| 5   | E013 — Rolar as abas em vez de cortá-las ou empilhá-las no celular                           | Abas cortadas escondem parte da tela no celular                                                |
| 6   | E014 — Prender a coluna de ação das tabelas à direita no celular                             | Em tabela no celular, a coluna de ação fica fora da tela                                       |
| 7   | E020 — Tornar visíveis os números e selos escritos em branco sobre branco                    | Há número e selo escritos em branco sobre fundo claro                                          |
| 8   | E022 — Parar o recarregamento contínuo da contagem do ciclo de inventário                    | A contagem do ciclo de inventário recarrega sem parar                                          |
| 9   | E023 — Corrigir textos com letras quebradas e chaves técnicas à mostra                       | Letras quebradas e chaves técnicas aparecem para o usuário                                     |
| 10  | E025 — Fazer toda janela caber na tela e rolar por dentro                                    | Janela maior que a tela esconde os botões do fim                                               |
| 11  | E027 — Impedir que as listas de opções passem da largura da tela                             | Lista de opções passa da borda da tela                                                         |
| 12  | E029 — Ajustar o vermelho e o azul de estado até passarem no contraste                       | Vermelho e azul de estado não passam no contraste, em todas as telas                           |
| 13  | E031 — Dar contorno visível aos campos de formulário                                         | O contorno dos campos de formulário quase não se vê                                            |
| 14  | E040 — Reduzir o título padrão dos cards de 24 para 16 px                                    | Título de cartão com 24 px gasta espaço em quase todas as telas                                |
| 15  | E048 — Tirar a transparência dos textos cinza e coloridos que quase não se leem              | Data, operador e legenda em cinza transparente quase não se leem                               |

## Etapas

### Onda 1 — Quebras de design

#### E001 — Acabar com a rolagem vazia de até 98 mil px em Recebimento e Triagem

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Cada card ainda fora da tela reserva 5.000 px de altura em branco.
- Usuário percebe: A lista de Recebimento e a de Triagem parecem não ter fim. A barra de rolagem fica minúscula e a posição pula enquanto a pessoa rola.
- Evidência: `src/index.css:174`, `src/features/receiving/pages/RecebimentoPage.tsx:436`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:36`, `src/features/dashboard/pages/DashboardPage.tsx:149`, `src/features/dashboard/pages/DashboardPage.tsx:154`, `src/features/dashboard/pages/DashboardPage.tsx:173` (1 definição de 5.000 px, 5 usos em código vivo (2 em card de lista, 3 em seção da tela Início). Medido no navegador: 98.253 px em /recebimento e 54.572 px em /triagem, em 375 px)
- Mudança:
  - src/index.css:174: "contain-intrinsic-size: 1px 5000px;" -> "contain-intrinsic-size: auto 180px;" (PADRAO-ALVO A4)
  - DashboardPage.tsx:149, 154 e 173: classe "content-visibility-auto" -> "content-auto" (já existe em src/index.css:359, reserva de 500 px por seção)
  - RecebimentoPage.tsx:436 e TriagemListItem.tsx:36: mantêm a classe "content-visibility-auto", que passa a reservar 180 px por card
- Arquivos: `src/index.css`, `src/features/dashboard/pages/DashboardPage.tsx`
- Aceite:
  - Nenhuma reserva de 5.000 px no CSS: `grep -o '1px 5000px' src/index.css | wc -l` → 0 (hoje 1)
  - A tela Início usa a reserva de seção, não a de card: `grep -o 'content-visibility-auto' src/features/dashboard/pages/DashboardPage.tsx | wc -l` → 0 (hoje 3)
  - Em 375 px, com 20 lotes, /recebimento mede menos de 12.000 px de altura logo ao abrir, e rolar até o fim e voltar não deixa bloco branco maior que um card.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E002 — Tirar o cabeçalho de cima do logo do menu lateral

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O cabeçalho ocupa a largura toda em z-50 e cobre os primeiros 64 px do menu lateral, que está em z-40.
- Usuário percebe: No computador, o logo e o nome PROMO BRINDES aparecem cortados no topo do menu, em todas as telas.
- Evidência: `src/components/organisms/layout/Header.tsx:53`, `src/components/layout/AppLayout.tsx:175`, `src/components/layout/sidebar/SidebarHeader.tsx:21` (1 cabeçalho em z-50 sobre 1 menu em z-40; dos 100 px do bloco da marca sobram 36)
- Mudança:
  - Header.tsx:53: "sticky top-0 z-50 border-b border-border/10" -> "sticky top-0 z-30 border-b border-border/10" (PADRAO-ALVO A7, cabeçalho 30)
  - AppLayout.tsx:175: o menu lateral fica em "z-40", sem mudança (PADRAO-ALVO A7, navegação 40)
  - SidebarHeader.tsx: sem mudança. O bloco da marca já tem a altura certa; só estava coberto
- Arquivos: `src/components/organisms/layout/Header.tsx`
- Aceite:
  - O cabeçalho sai da camada 50: `grep -n 'sticky top-0 z-50' src/components/organisms/layout/Header.tsx | wc -l` → 0 (hoje 1)
  - Em 1366 px, com o menu aberto (280 px) e com o menu recolhido (70 px), o quadro do logo aparece inteiro desde o topo da janela.
  - Em 375 px, ao abrir o menu do celular ou as ações rápidas, o fundo escuro cobre também o cabeçalho.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E003 — Alinhar o conteúdo do cabeçalho com o conteúdo da página em telas largas

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: No cabeçalho o recuo do menu lateral está dentro da caixa de 1600 px; na página está fora. Os dois começam em pontos diferentes.
- Usuário percebe: Em monitor grande, o botão Voltar do cabeçalho fica 140 px à direita do título da página. A tela parece torta.
- Evidência: `src/components/organisms/layout/Header.tsx:56`, `src/components/organisms/layout/Header.tsx:58`, `src/components/organisms/layout/Header.tsx:59`, `src/components/layout/AppLayout.tsx:197`, `src/components/layout/AppLayout.tsx:201`, `src/components/layout/AppLayout.tsx:202`, `src/components/common/Breadcrumbs.tsx:64` (Em 1920 px o cabeçalho começa em x = 440 e a página em x = 300. A trilha tem um terceiro recuo (32 px))
- Mudança:
  - Header.tsx:56-61: trocar a caixa única por duas. De: \<div className={cn("relative mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 transition-all duration-500 ease-in-out lg:px-6", mainPadding)}> -> para: \<div className={cn("relative transition-all duration-300 ease-in-out", mainPadding)}>\<div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 md:px-6">, com o \</div> a mais no fim (PADRAO-ALVO A5)
  - AppLayout.tsx:202: className "pt-4 pb-2 lg:px-8" -> "pt-4 pb-2 md:px-6" (PADRAO-ALVO A4: 16 no celular, 24 a partir de md)
  - Breadcrumbs.tsx:64: "px-4 py-2 ... lg:px-6" -> "px-4 py-2 ... md:px-6", sem mexer no resto da linha
- Arquivos: `src/components/organisms/layout/Header.tsx`, `src/components/layout/AppLayout.tsx`, `src/components/common/Breadcrumbs.tsx`
- Aceite:
  - O recuo do menu não está mais na mesma caixa da largura máxima: `grep -A2 'mx-auto flex h-16 max-w-\[1600px\]' src/components/organisms/layout/Header.tsx | grep -w mainPadding | wc -l` → 0 (hoje 1)
  - A trilha usa o recuo da página: `grep -n 'pb-2 lg:px-8' src/components/layout/AppLayout.tsx | wc -l` → 0 (hoje 1)
  - Em 1920 px, em /kanban, o primeiro elemento do cabeçalho, a trilha e o conteúdo da página começam no mesmo x (324 px), com diferença máxima de 1 px.
  - Em 1366 px e em 375 px nada do cabeçalho sai da tela.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E004 — Criar uma barra de ação única que não fique atrás da navegação nem sob o menu lateral

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Quatro telas montam a própria barra fixa no rodapé dentro de um bloco preso na camada 10, atrás da navegação do celular e sob o menu do computador.
- Usuário percebe: No celular, Confirmar Coleta, Finalizar Armazenamento e Salvar ficam escondidos atrás da barra de navegação. No computador, os mesmos botões aparecem cortados à esquerda.
- Evidência: `src/features/picking/pages/PickingPage.tsx:366`, `src/features/picking/pages/PickingPage.tsx:400`, `src/pages/putaway/PutawayPage.tsx:183`, `src/pages/Armazenamento.tsx:456`, `src/pages/Configuracoes.tsx:191`, `src/components/layout/AppLayout.tsx:196`, `src/components/organisms/layout/MobileNavigation.tsx:128`, `src/features/quality/pages/FormularioTriagem.tsx:951`, `src/features/quality/pages/TriagemPage.tsx:748`, `src/components/molecules/navigation/PersistentStepper.tsx:43`, `src/features/quality/pages/FormularioTriagem.tsx:658`, `src/components/dnd/Sortable.tsx:25` (4 barras "fixed right-0 bottom-0 left-0" em telas vivas e 1 barra presa em bottom-4 (triagem); a navegação do celular ocupa 84 px)
- Mudança:
  - AppLayout.tsx:196: "relative z-10 flex-1 scroll-mt-28 ..." -> "relative flex-1 scroll-mt-28 ..." (o \<main> deixa de criar camada própria; PADRAO-ALVO A7)
  - AppLayout.tsx:147, na div raiz: acrescentar style={{ "--largura-menu": colapsada ? "var(--sidebar-w-collapsed)" : "var(--sidebar-w)" } as CSSProperties} e importar o tipo CSSProperties de "react"
  - AppLayout.tsx:201: "pb-28 md:pb-6" -> "pb-28 lg:pb-6" (a navegação do celular aparece até 1023 px)
  - Criar src/components/layout/ActionBar.tsx, exportando ActionBar({ children, className }) (PADRAO-ALVO A9). Ele devolve um fragmento com dois elementos: 1) \<div aria-hidden="true" className="h-36 lg:h-32" />, que reserva o espaço; 2) \<div data-barra-acao className="fixed right-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-0 z-40 border-t border-border bg-background lg:bottom-0 lg:left-[var(--largura-menu)]">\<div className={cn("mx-auto w-full max-w-[1600px] p-4 md:px-6", className)}>{children}\</div>\</div>. A margem fica dentro da caixa de 1600 px, para o conteúdo da barra começar na mesma linha do conteúdo da página (PADRAO-ALVO A5)
  - PickingPage.tsx:366: \<div className="fixed right-0 bottom-0 left-0 border-t bg-background p-4"> -> \<ActionBar>; linha 252: "space-y-6 p-4 pb-24" -> "space-y-6 p-4 md:p-6"
  - PutawayPage.tsx:183: a mesma div -> \<ActionBar>, ainda dentro do \<form>; linha 74: "space-y-6 p-4 pb-24" -> "space-y-6 p-4 md:p-6"
  - Configuracoes.tsx:191: a mesma div -> \<ActionBar>, mantendo a div interna "mx-auto flex max-w-lg gap-3"; linha 159: "space-y-4 p-4 pb-24" -> "space-y-4 p-4 md:p-6"
  - Armazenamento.tsx:456: \<div className="fixed right-0 bottom-0 left-0 z-50 border-t-2 border-primary/10 bg-white/95 p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] backdrop-blur-md lg:pl-64"> -> \<ActionBar>; linha 277: "p-4 pb-32" -> "p-4 md:p-6"
  - FormularioTriagem.tsx:951: "sticky bottom-4 z-30 flex" -> "sticky bottom-[calc(6.25rem+env(safe-area-inset-bottom))] z-40 flex", e acrescentar "lg:bottom-4" no fim da lista
  - Camadas internas que passariam por cima do cabeçalho: PersistentStepper.tsx:43 "z-30" -> "z-20"; TriagemPage.tsx:748 "sticky top-4 z-30" -> "sticky top-4 z-20"; FormularioTriagem.tsx:658 "z-40" -> "z-20"; Sortable.tsx:25 "z-50" -> "z-20" (PADRAO-ALVO A7, fixo 20)
- Arquivos: `src/components/layout/ActionBar.tsx` (novo), `src/components/layout/AppLayout.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/pages/putaway/PutawayPage.tsx`, `src/pages/Armazenamento.tsx`, `src/pages/Configuracoes.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/components/molecules/navigation/PersistentStepper.tsx`, `src/components/dnd/Sortable.tsx`
- Aceite:
  - Nenhuma tela monta barra fixa à mão: `grep -rnE 'fixed right-0 bottom-0 left-0' src/pages src/features --include=*.tsx | grep -v __tests__ | wc -l` → 0 (hoje 4)
  - O \<main> não prende mais as barras: `grep -n 'relative z-10 flex-1' src/components/layout/AppLayout.tsx | wc -l` → 0 (hoje 1)
  - As 4 telas usam a barra única: `grep -rn '<ActionBar' src/pages src/features --include=*.tsx | grep -v __tests__ | wc -l` → 4 (hoje 0)
  - Em 375 x 812, com uma coleta aberta em /picking/:id, os botões Pular item, Cancelar tarefa e Confirmar Coleta aparecem inteiros acima da navegação e recebem o toque.
  - Em 1366 px, com o menu aberto e com o menu recolhido, a barra começa onde o menu termina e nenhum botão fica cortado, em /picking/:id, /putaway, /armazenamento e /configuracoes.
  - Em 375, 800 e 1366 px, ao rolar até o fim, o último campo da página fica inteiro acima da barra.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E002
- Status: [ ]

#### E005 — Tirar os botões flutuantes de cima dos botões de ação no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Três elementos flutuam no canto inferior, na mesma faixa da navegação e das barras de ação.
- Usuário percebe: Fazer Tour pisca sem parar em cima de Cancelar tarefa. O botão redondo da Triagem fica meio escondido atrás da navegação e repete o botão do topo.
- Evidência: `src/components/common/OnboardingTour.tsx:86`, `src/components/common/OnboardingTour.tsx:88`, `src/components/common/OnboardingTour.tsx:89`, `src/features/quality/pages/TriagemPage.tsx:809`, `src/features/quality/pages/TriagemPage.tsx:447`, `src/components/pwa/InstallPrompt.tsx:35` (3 flutuantes no rodapé, todos abaixo dos 84 px que a navegação do celular ocupa)
- Mudança:
  - OnboardingTour.tsx:86: "if (!isOpen && !tourCompleted) {" -> "if (!isOpen && !tourCompleted) {" seguido de "if (location.pathname !== \"/\") return null;" como primeira linha do bloco (o convite aparece só na tela Início; o passeio aberto continua em todas)
  - OnboardingTour.tsx:88: "fixed right-4 bottom-20 z-50 md:bottom-4" -> "fixed right-4 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-45 lg:bottom-4" (PADRAO-ALVO A7, flutuante 45)
  - OnboardingTour.tsx:89: "animate-pulse gap-2 shadow-lg" -> "gap-2 shadow-lg" (PADRAO-ALVO A13: animação contínua só em carregamento)
  - TriagemPage.tsx:808-821: remover o comentário e o bloco inteiro do botão flutuante (repete Nova Triagem, que abre o mesmo diálogo; PADRAO-ALVO A8, uma ação primária por tela)
  - TriagemPage.tsx:447: \<span className="sr-only md:not-sr-only md:inline">Nova Triagem\</span> -> \<span>Nova Triagem\</span>
  - InstallPrompt.tsx:35: "fixed right-4 bottom-4 left-4 z-50 ... md:right-4 md:left-auto md:w-80" -> "fixed right-4 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-4 z-45 ... md:right-4 md:left-auto md:w-80 lg:bottom-4 [body:has([data-barra-acao])_&]:hidden" (o aviso some enquanto houver barra de ação na tela e volta na próxima)
- Arquivos: `src/components/common/OnboardingTour.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/components/pwa/InstallPrompt.tsx`
- Aceite:
  - Nenhum flutuante na faixa da navegação do celular: `grep -nE 'fixed [^"]* bottom-(4|6|20) ' src/components/common/OnboardingTour.tsx src/components/pwa/InstallPrompt.tsx src/features/quality/pages/TriagemPage.tsx | wc -l` → 0 (hoje 3)
  - O convite do passeio não pisca: `grep -n 'animate-pulse' src/components/common/OnboardingTour.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, em /triagem, não há botão redondo no canto e o botão do topo mostra o texto Nova Triagem.
  - Em 375 e 1366 px, com o passeio ainda não feito, /picking/:id não mostra Fazer Tour; a tela Início mostra, inteiro, acima da navegação.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E004
- Status: [ ]

#### E006 — Mostrar o medidor de latência só para administrador

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O medidor técnico de latência e taxa de erro é montado para todo usuário, no canto inferior esquerdo.
- Usuário percebe: Todo operador vê algo como "320ms / 0% ER". No celular esse selo cobre os botões Hub e Início; no computador cobre o rodapé do menu.
- Evidência: `src/components/layout/AppLayout.tsx:227`, `src/components/telemetry/PerformanceHUD.tsx:17`, `src/components/telemetry/PerformanceHUD.tsx:33` (1 montagem, sem checar o papel do usuário)
- Mudança:
  - AppLayout.tsx:227: \<PerformanceHUD /> -> {role === "admin" && \<PerformanceHUD />} (a variável role já vem de useAuth, na linha 70)
  - PerformanceHUD.tsx:17: "fixed bottom-4 left-4 z-50" -> "fixed bottom-4 left-[calc(var(--largura-menu)+1rem)] z-45 hidden lg:block [body:has([data-barra-acao])_&]:hidden" (PADRAO-ALVO A7, flutuante 45; a variável --largura-menu é criada na E004)
- Arquivos: `src/components/layout/AppLayout.tsx`, `src/components/telemetry/PerformanceHUD.tsx`
- Aceite:
  - O medidor não é montado sem checar o papel: `grep -nE '^ +<PerformanceHUD />' src/components/layout/AppLayout.tsx | wc -l` → 0 (hoje 1)
  - O medidor não fica mais no canto do menu e da navegação: `grep -n 'fixed bottom-4 left-4' src/components/telemetry/PerformanceHUD.tsx | wc -l` → 0 (hoje 1)
  - Com papel operador ou supervisor, em 375 e 1366 px, o medidor não aparece em nenhuma tela.
  - Com papel administrador, em 1366 px, o medidor aparece à direita do menu lateral, sem cobrir nenhum item dele. Em 375 px não aparece.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E004
- Status: [ ]

#### E007 — Devolver à tela os botões principais que somem em 4 telas

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O layout interno descarta os botões que a tela manda para o cabeçalho; em Ondas, a tela carregada nem chega a mandá-los.
- Usuário percebe: Novo Produto, Nova Posição, Nova Onda e Novo Registro não aparecem em lugar nenhum. A pessoa não consegue cadastrar nem exportar por essas telas.
- Evidência: `src/components/layout/AppLayout.tsx:113`, `src/pages/Produtos.tsx:237`, `src/pages/Posicoes.tsx:226`, `src/pages/Ondas.tsx:329`, `src/pages/Ondas.tsx:363`, `src/pages/TrocasDevolucoes.tsx:178`, `src/components/ondas/NovoOndaDialog.tsx:166`, `src/components/produtos/BulkImportDialog.tsx:79` (4 telas enviam rightAction e as 4 perdem; medido no navegador: 0 botões Novo e 0 Exportar nas quatro)
- Mudança:
  - AppLayout.tsx:113: "if (isNested) return <>{children}\</>;" -> if (isNested) { return ( <> {rightAction && ( \<div className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4 md:px-6 md:pt-6">{rightAction}\</div> )} {children} \</> ); } (PADRAO-ALVO A4)
  - Ondas.tsx: guardar o JSX das linhas 330-336 em "const acoesTopo = (...)" imediatamente antes de "if (loading) {"; linha 329: rightAction={\<div>...\</div>} -> rightAction={acoesTopo}; linha 363: \<AppLayout title="Ondas de Separação" showBack> -> \<AppLayout title="Ondas de Separação" showBack rightAction={acoesTopo}>
  - Produtos.tsx:238, Posicoes.tsx:227 e Ondas.tsx:330: "flex gap-2" -> "flex flex-wrap justify-end gap-2"; TrocasDevolucoes.tsx:179: "flex items-center gap-2" -> "flex flex-wrap items-center justify-end gap-2"
  - Rótulo sempre visível: Produtos.tsx:249 e 254, Posicoes.tsx:236 e 241, Ondas.tsx:333, NovoOndaDialog.tsx:166 e BulkImportDialog.tsx:79: className "sr-only sm:not-sr-only sm:inline" -> sem className
- Arquivos: `src/components/layout/AppLayout.tsx`, `src/pages/Produtos.tsx`, `src/pages/Posicoes.tsx`, `src/pages/Ondas.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/components/ondas/NovoOndaDialog.tsx`, `src/components/produtos/BulkImportDialog.tsx`
- Aceite:
  - O layout interno não descarta mais os botões: `grep -nF 'if (isNested) return <>{children}</>' src/components/layout/AppLayout.tsx | wc -l` → 0 (hoje 1)
  - Ondas manda os botões carregando e carregada: `grep -o 'rightAction={acoesTopo}' src/pages/Ondas.tsx | wc -l` → 2 (hoje 0)
  - Nenhum botão do topo sem rótulo no celular: `grep -n 'sr-only sm:not-sr-only' src/pages/Produtos.tsx src/pages/Posicoes.tsx src/components/ondas/NovoOndaDialog.tsx src/components/produtos/BulkImportDialog.tsx | wc -l` → 0 (hoje 6)
  - Em 375 e 1366 px, com papel supervisor, /produtos mostra Novo Produto, /posicoes mostra Nova Posição, /ondas mostra Nova Onda e /trocas mostra Novo Registro, todos inteiros e com texto, e cada um abre o próprio diálogo.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E008 — Fazer o último item da navegação do celular caber na tela

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Cinco itens com largura mínima de 64 px mais o botão central de 64 px somam 384 px, e em 375 px só há 335 px livres.
- Usuário percebe: No celular, o último item da barra de baixo, Estoque, aparece cortado como "ESTO...".
- Evidência: `src/components/organisms/layout/MobileNavItem.tsx:13`, `src/components/organisms/layout/MobileNavItem.tsx:20`, `src/components/molecules/navigation/BackButton.tsx:23`, `src/components/organisms/layout/MobileNavigation.tsx:128`, `src/components/organisms/layout/MobileNavigation.tsx:132`, `src/components/organisms/layout/MobileNavItem.tsx:62` (2 classes com min-w-[64px], usadas pelos 5 itens da barra; faltam 49 px em 375 px)
- Mudança:
  - MobileNavItem.tsx:13: "min-w-[64px]" -> "min-w-[44px]" e "px-2" -> "px-1" (PADRAO-ALVO A8: toque de 44 px ou mais)
  - BackButton.tsx:23, variante nav: "min-w-[64px]" -> "min-w-[44px]" e "px-2" -> "px-1"
  - MobileNavigation.tsx:128: "px-4 pt-2" -> "px-2 pt-2"
  - MobileNavItem.tsx:20: "line-clamp-2 text-center text-[11px] leading-tight uppercase" -> "line-clamp-2 text-center text-xs" (PADRAO-ALVO A2, regras 2 e 6)
  - MobileNavItem.tsx:62: isActive ? "font-black" : "font-bold" -> isActive ? "font-semibold" : "font-medium"; MobileNavigation.tsx:146 e 160: "font-extrabold" -> "font-medium" (PADRAO-ALVO A2, regra 5)
- Arquivos: `src/components/organisms/layout/MobileNavItem.tsx`, `src/components/molecules/navigation/BackButton.tsx`, `src/components/organisms/layout/MobileNavigation.tsx`
- Aceite:
  - Nenhum item da barra exige 64 px: `grep -n 'min-w-\[64px\]' src/components/organisms/layout/MobileNavItem.tsx src/components/molecules/navigation/BackButton.tsx | wc -l` → 0 (hoje 2)
  - Em 375 e 360 px, com papel operador (Início, Triagem, Receber, Estoque) e com papel supervisor (Início, Dashboard, Receber, Estoque), os cinco itens e o botão central aparecem inteiros, sem reticências e sem rolagem lateral.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E009 — Mostrar uma só trilha e um só botão Voltar por tela

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O modelo de página desenha uma segunda trilha, e cada trilha traz o próprio Voltar além do Voltar do cabeçalho.
- Usuário percebe: Em Estoque, Recebimento, Triagem e mais cinco telas, o caminho da página aparece duas vezes e há três botões Voltar, quatro no celular.
- Evidência: `src/components/templates/BasePageTemplate.tsx:47`, `src/components/templates/BasePageTemplate.tsx:26`, `src/components/layout/AppLayout.tsx:202`, `src/components/common/Breadcrumbs.tsx:68`, `src/components/common/Breadcrumbs.tsx:70`, `src/components/organisms/layout/Header.tsx:80`, `src/components/organisms/layout/Header.tsx:82`, `src/components/organisms/layout/MobileNavigation.tsx:134` (8 telas com 2 trilhas e 3 botões Voltar (4 em 375 px), medido no navegador; nas demais telas internas, 1 trilha e 2 Voltar)
- Mudança:
  - BasePageTemplate.tsx:47: remover a linha {showBreadcrumbs && \<Breadcrumbs className="mb-2" />}; remover também a propriedade showBreadcrumbs (linhas 12 e 26) e a importação de Breadcrumbs (linha 4) (PADRAO-ALVO A9: trilha uma vez, no AppLayout)
  - NotFound.tsx:36: remover showBreadcrumbs={false}
  - Breadcrumbs.tsx:68 e 70: remover o \<BackButton size="sm" .../> e o traço \<div className="mx-1 h-4 w-px shrink-0 bg-border/20" />, e a importação de BackButton (linha 8). O Voltar que fica é o do cabeçalho, que existe também em /dashboard, onde não há trilha
  - Header.tsx:80, em volta do Voltar: className="flex items-center" -> className={cn("items-center lg:flex", pathname === "/dashboard" ? "flex" : "hidden")}, com const { pathname } = useLocation(); no início do componente e a importação de useLocation de "react-router-dom". Abaixo de 1024 px o Voltar que fica é o da barra de baixo; em /dashboard, onde essa barra mostra o Hub, fica o do cabeçalho
  - MobileNavigation.tsx não muda: em / e em /dashboard o primeiro botão da barra de baixo continua sendo o Hub
- Arquivos: `src/components/templates/BasePageTemplate.tsx`, `src/pages/NotFound.tsx`, `src/components/common/Breadcrumbs.tsx`, `src/components/organisms/layout/Header.tsx`
- Aceite:
  - O modelo de página não desenha trilha: `grep -n '<Breadcrumbs' src/components/templates/BasePageTemplate.tsx | wc -l` → 0 (hoje 1)
  - A trilha não traz Voltar: `grep -n '<BackButton' src/components/common/Breadcrumbs.tsx | wc -l` → 0 (hoje 1)
  - Em 1366 px, /estoque, /recebimento, /triagem, /modo-offline, /ajuda, /admin/saude-backend, /admin/backups e /admin/simulacao mostram 1 trilha e 1 botão Voltar.
  - Em 375 px, as mesmas 8 telas mostram 1 botão Voltar, na barra de baixo. Em /dashboard há 1 botão Voltar, no cabeçalho, e o Hub continua na barra de baixo. O Voltar leva para a tela anterior.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E010 — Dar a mesma margem lateral a todas as telas, inclusive às 13 que encostam na borda

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Treze telas não têm margem lateral e as outras usam quatro margens diferentes (16, 24, 32 e container).
- Usuário percebe: Em Estoque, Triagem e Recebimento o texto encosta na borda. Ao trocar de tela, o conteúdo pula de lado.
- Evidência: `src/components/templates/BasePageTemplate.tsx:45`, `src/components/templates/BasePageTemplate.tsx:27`, `src/pages/TrocasDevolucoes.tsx:188`, `src/pages/Governanca.tsx:16`, `src/pages/admin/AutomacoesPage.tsx:269`, `src/pages/Produtos.tsx:261`, `src/pages/categories/CategoriesPage.tsx:200`, `src/pages/admin/CircuitBreakersPage.tsx:48`, `src/pages/admin/ApiPortalPage.tsx:80`, `src/pages/Scanner.tsx:131`, `src/pages/Relatorios.tsx:406`, `src/features/analytics/pages/KPIsPage.tsx:219` (13 rotas com 0 px (10 pelo modelo de página, 3 à mão); mais 66 caixas de página fora de "p-4 md:p-6" e 4 com md:p-8, em código vivo)
- Mudança:
  - BasePageTemplate.tsx:45: cn("flex flex-col gap-6", className) -> cn("flex flex-col gap-6 p-4 md:p-6", className) (PADRAO-ALVO A4)
  - BasePageTemplate.tsx:27: maxWidth = "xl" -> maxWidth = "full" (PADRAO-ALVO A5: a largura é a do AppLayout; só o 404 continua em "sm")
  - TrocasDevolucoes.tsx:188, Governanca.tsx:16 e AutomacoesPage.tsx:269: "space-y-6" -> "space-y-6 p-4 md:p-6"; AutomacoesPage.tsx:265: return \<DashboardSkeleton />; -> return \<div className="p-4 md:p-6">\<DashboardSkeleton />\</div>;
  - Nas caixas de página que o comando do primeiro aceite lista, mantendo o space-y de cada uma: "p-4" -> "p-4 md:p-6"; "p-6" -> "p-4 md:p-6"; "p-4 pb-24" -> "p-4 md:p-6"; "container mx-auto space-y-6 p-6" -> "space-y-6 p-4 md:p-6"; "container mx-auto space-y-6 py-6" -> "space-y-6 p-4 md:p-6" (PADRAO-ALVO C4)
  - InventoryPage.tsx:38, StockMovementsPage.tsx:143, Scanner.tsx:131 e ProfilePage.tsx:278: "p-4 md:p-8" -> "p-4 md:p-6"
  - KPIsPage.tsx:219: "p-6" -> "p-4 md:p-6"; OcupacaoVisual.tsx:173: "space-y-5 p-4" -> "space-y-6 p-4 md:p-6"
  - Formulários de etapa (PADRAO-ALVO A5, 896 px centralizado): FormularioTriagem.tsx:626 e ConferenciaRecebimento.tsx:662: "p-4" -> "p-4 md:p-6"; InventarioCicloDetalhe.tsx:202: "container mx-auto max-w-3xl space-y-4 p-4" -> "mx-auto max-w-4xl space-y-4 p-4 md:p-6"
- Arquivos: `src/components/templates/BasePageTemplate.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/pages/Governanca.tsx`, `src/pages/admin/AutomacoesPage.tsx`, `src/features/inventory/pages/InventoryPage.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/pages/Scanner.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/pages/OcupacaoVisual.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, busca `grep -rnE '^ {4,10}<div className="(container mx-auto |mx-auto max-w-7xl )?space-y-[4-8] (p-4|p-6|p-4 pb-24|py-6)">' src/pages src/features/*/pages src/features/inventory/components/seguranca --exclude=Movimentacao.tsx`
- Aceite:
  - Nenhuma caixa de página fora de 16 e 24 px: `grep -rhE '^ {4,10}<div className="(container mx-auto |mx-auto max-w-7xl )?space-y-[4-8] (p-4|p-6|p-4 pb-24|py-6)">' src/pages src/features/*/pages src/features/inventory/components/seguranca --exclude=Movimentacao.tsx | wc -l` → 0 (hoje 66)
  - O modelo de página tem margem: `grep -n 'gap-6 p-4 md:p-6' src/components/templates/BasePageTemplate.tsx | wc -l` → 1 (hoje 0)
  - Nenhuma tela com margem de 32 px: `grep -rh 'space-y-8 p-4 md:p-8' src/pages src/features/*/pages | wc -l` → 0 (hoje 4)
  - Em 1366 px, o conteúdo de /estoque, /triagem, /recebimento, /trocas, /governanca, /produtos, /clientes e /scanner começa a 24 px do menu lateral; em 375 px, a 16 px da borda.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E003, E004
- Status: [ ]

#### E011 — Quebrar linha nos cabeçalhos de tela que cortam o botão principal em 375 px

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O título e os botões do cabeçalho ficam numa linha só, que não quebra no celular.
- Usuário percebe: No celular, Novo Pedido e Iniciar embalagem saem cortados pela borda. Em outras telas o título vira uma coluna de 3 a 7 linhas ao lado do botão.
- Evidência: `src/pages/orders/OrdersPage.tsx:197`, `src/pages/orders/OrderDetailPage.tsx:169`, `src/features/analytics/pages/KPIsPage.tsx:232`, `src/pages/AprovacaoMovimentacoes.tsx:116`, `src/features/analytics/pages/DemandForecastPage.tsx:303`, `src/pages/Hub.tsx:86`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:265`, `src/pages/RelatoriosAgendados.tsx:177`, `src/pages/categories/CategoriesPage.tsx:201`, `src/pages/warehouses/WarehousesPage.tsx:225`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:670`, `src/components/templates/BasePageTemplate.tsx:64` (14 cabeçalhos de tela em linha única e 10 grupos de botões de cabeçalho sem quebra, em 22 arquivos vivos)
- Mudança:
  - 13 cabeçalhos: "flex items-center justify-between" -> "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" (PADRAO-ALVO A4 e A11). Linhas: DemandForecastPage.tsx:303, OperationalMonitorPage.tsx:208, RealtimeDashboardPage.tsx:265, AprovacaoMovimentacoes.tsx:116, FornecedoresAvancado.tsx:127, Hub.tsx:86, RelatoriosAgendados.tsx:177, CircuitBreakersPage.tsx:49, RolesPage.tsx:131, CategoriesPage.tsx:201, CustomersPage.tsx:195, OrdersPage.tsx:197, WarehousesPage.tsx:225
  - ConferenciaRecebimento.tsx:670: "flex items-start justify-between" -> "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
  - Nesses 14 cabeçalhos, a \<div> do título, sem classe, -> \<div className="min-w-0">; em RolesPage.tsx:132 a classe vai no CardDescription
  - Grupos de botões "flex gap-2" -> "flex flex-wrap gap-2": TriagemPage.tsx:400, RecebimentoPage.tsx:248, EstoquePage.tsx:386, OrdersPage.tsx:204, Romaneios.tsx:388, AprovacaoMovimentacoes.tsx:123
  - BasePageTemplate.tsx:64, Dashboard.tsx:114 e OrderDetailPage.tsx:169: "flex items-center gap-2" -> "flex flex-wrap items-center gap-2"
  - KPIsPage.tsx:232: "flex items-center gap-4" -> "flex flex-wrap items-center gap-2 md:gap-4"
- Arquivos: `src/components/templates/BasePageTemplate.tsx`, `src/pages/Dashboard.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/features/receiving/pages/RecebimentoPage.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/features/analytics/pages/DemandForecastPage.tsx`, `src/features/analytics/pages/OperationalMonitorPage.tsx`, `src/features/analytics/pages/RealtimeDashboardPage.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/pages/FornecedoresAvancado.tsx`, `src/pages/Hub.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/Romaneios.tsx`, `src/pages/admin/CircuitBreakersPage.tsx`, `src/pages/admin/RolesPage.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/pages/orders/OrderDetailPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`
- Aceite:
  - Nenhum cabeçalho de tela em linha única: `grep -rhE '^ {6,10}<div className="flex items-center justify-between">$' src/pages src/features/*/pages | wc -l` → 0 (hoje 13)
  - O cabeçalho da conferência quebra: `grep -nE '^ {8}<div className="flex items-start justify-between">$' src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 1)
  - Grupos de botões do cabeçalho quebram: `grep -hE '^ {8,14}<div className="flex gap-2">$' src/features/quality/pages/TriagemPage.tsx src/features/receiving/pages/RecebimentoPage.tsx src/features/inventory/pages/EstoquePage.tsx src/pages/orders/OrdersPage.tsx src/pages/Romaneios.tsx src/pages/AprovacaoMovimentacoes.tsx | wc -l` → 0 (hoje 6)
  - O modelo de página e o detalhe do pedido quebram: `grep -hE 'headerActions && <div className="flex items-center gap-2">|^ {8}<div className="flex items-center gap-2">$' src/components/templates/BasePageTemplate.tsx src/pages/orders/OrderDetailPage.tsx | wc -l` → 0 (hoje 2)
  - Em 375 px, em /pedidos, Novo Pedido aparece inteiro; em /pedidos/:id, Iniciar embalagem, o status e a prioridade aparecem inteiros; em /kpis-operacionais, Atualizar aparece inteiro.
  - Em 1366 px, os mesmos cabeçalhos continuam com título à esquerda e botões à direita, na mesma linha.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E012 — Quebrar linha nas barras de busca e filtro que espremem o campo em 375 px

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O campo de busca divide a linha com seletores e botões de largura fixa; no celular sobra de 50 a 56 px para digitar.
- Usuário percebe: No celular, em Produtos, Lotes e Posições, não dá para ler o que se digita na busca. Em Lotes, o botão Novo Lote fica fora da tela.
- Evidência: `src/pages/Produtos.tsx:269`, `src/pages/Lotes.tsx:324`, `src/pages/Ondas.tsx:430`, `src/pages/Romaneios.tsx:478`, `src/pages/Posicoes.tsx:372`, `src/pages/Rastreabilidade.tsx:112`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:148`, `src/pages/GestaoTarefas.tsx:220`, `src/pages/Etiquetas.tsx:315`, `src/components/analytics/abc/ABCProductList.tsx:56`, `src/components/alertas/AlertasHistoricoTable.tsx:69`, `src/pages/TrocasDevolucoes.tsx:230` (6 barras sem quebra de linha e 8 campos cuja base zero nunca força a quebra, em 14 arquivos vivos)
- Mudança:
  - Contêiner sem quebra: Produtos.tsx:269, Lotes.tsx:324 e Ondas.tsx:430: "flex gap-2" -> "flex flex-wrap gap-2"; Romaneios.tsx:478: "flex w-full flex-1 gap-4" -> "flex w-full flex-1 flex-wrap gap-2"; AlertasHistoricoTable.tsx:69: "flex gap-4" -> "flex flex-wrap gap-2"; TrocasDevolucoes.tsx:230: "flex items-center gap-2" -> "flex flex-wrap items-center gap-2" (PADRAO-ALVO A4)
  - Campo: Produtos.tsx:270, Lotes.tsx:325, Ondas.tsx:431 e Romaneios.tsx:479: "relative flex-1" -> "relative w-full sm:w-auto sm:min-w-[200px] sm:flex-1"
  - Campo: Posicoes.tsx:372, Rastreabilidade.tsx:112, FornecedoresVisaoGeral.tsx:148, GestaoTarefas.tsx:220, Etiquetas.tsx:315, ABCProductList.tsx:56, OcupacaoToolbar.tsx:62 e InventoryFilters.tsx:26: "relative min-w-0 flex-1 sm:min-w-[200px]" -> "relative w-full sm:w-auto sm:min-w-[200px] sm:flex-1"
  - TrocasDevolucoes.tsx:231: "relative" -> "relative w-full sm:w-auto"; linha 238: "w-[200px] pl-9" -> "w-full pl-9 sm:w-[200px]"
  - Romaneios.tsx:490: "w-48 border-none bg-muted/30" -> "flex-1 border-none bg-muted/30 sm:w-48 sm:flex-none"
  - Ondas.tsx:474: \<span className="sr-only sm:not-sr-only sm:inline"> -> \<span> (o botão Planejar mostra o texto no celular)
- Arquivos: `src/pages/Produtos.tsx`, `src/pages/Lotes.tsx`, `src/pages/Ondas.tsx`, `src/pages/Romaneios.tsx`, `src/pages/Posicoes.tsx`, `src/pages/Rastreabilidade.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx`, `src/components/analytics/abc/ABCProductList.tsx`, `src/components/ocupacao/OcupacaoToolbar.tsx`, `src/features/inventory/components/cyclic/InventoryFilters.tsx`, `src/components/alertas/AlertasHistoricoTable.tsx`
- Aceite:
  - Nenhum campo de busca com base zero: `grep -rn 'relative min-w-0 flex-1 sm:min-w-\[200px\]' src --include=*.tsx | wc -l` → 0 (hoje 8)
  - Nenhum campo dividindo a linha no celular nas quatro barras: `grep -nE '^ +<div className="relative flex-1">$' src/pages/Produtos.tsx src/pages/Lotes.tsx src/pages/Ondas.tsx src/pages/Romaneios.tsx | wc -l` → 0 (hoje 4)
  - As barras de Lotes, Romaneios e Alertas quebram: `grep -nE '^ {6,12}<div className="flex (gap-2|w-full flex-1 gap-4|gap-4)">$' src/pages/Lotes.tsx src/pages/Romaneios.tsx src/components/alertas/AlertasHistoricoTable.tsx | grep -v ':388:' | wc -l` → 0 (hoje 3)
  - Em 375 px, o campo de busca ocupa a linha inteira (311 px ou mais) em /produtos, /lotes, /ondas, /posicoes, /romaneios, /rastreabilidade e /trocas, e os seletores ficam na linha de baixo.
  - Em 375 px, em /lotes, Filtros Salvos e Novo Lote aparecem inteiros. Em 1366 px, busca e filtros continuam numa linha só.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E013 — Rolar as abas em vez de cortá-las ou empilhá-las no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A lista de abas tem altura fixa e largura do conteúdo. Com 3 ou mais abas em 375 px, os nomes se sobrepõem, saem da tela ou caem para uma segunda linha que fica atrás do cartão de baixo.
- Usuário percebe: No celular, as abas ficam em uma linha só, legíveis, e a pessoa desliza o dedo para ver as que não couberam.
- Evidência: `src/components/ui/tabs.tsx:15`, `src/pages/admin/SettingsPage.tsx:171`, `src/pages/AprovacaoMovimentacoes.tsx:140`, `src/pages/TrocasDevolucoes.tsx:224`, `src/pages/IntegracaoTransportadoras.tsx:255`, `src/features/analytics/pages/ABCAnalysisPage.tsx:112`, `src/features/inventory/pages/EstoquePage.tsx:593`, `src/pages/notifications/NotificationsPage.tsx:304`, `src/pages/Gamificacao.tsx:253`, `src/pages/Seguranca.tsx:35` (19 listas de abas em grade fixa em telas vivas (17 com 3 a 5 colunas, Segurança com 6 e Configurações com 2 colunas para 5 abas), mais 4 listas simples com 3 ou mais abas que a mudança da base resolve)
- Mudança:
  - src/components/ui/tabs.tsx:15: `inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground` -> `inline-flex h-10 max-w-full items-center justify-start overflow-x-auto overscroll-x-contain rounded-md bg-muted p-1 text-muted-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden` (A5, A8).
  - src/components/ui/tabs.tsx:30: no gatilho, acrescentar `shrink-0 grow` logo depois de `inline-flex` (A5).
  - src/components/dashboard/DashboardCharts.tsx:55: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/components/gamificacao/PlacarLideres.tsx:109: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/components/security/AccessControl.tsx:90: trocar `grid` por `flex` e `grid-cols-4` por `sm:grid sm:grid-cols-4` na lista de abas, mantendo as outras classes da linha (A5).
  - src/components/security/PermissionsManager.tsx:175: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/features/analytics/pages/ABCAnalysisPage.tsx:112: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/features/analytics/pages/KPIsPage.tsx:370: trocar `grid` por `flex` e `grid-cols-4` por `sm:grid sm:grid-cols-4` na lista de abas, mantendo as outras classes da linha (A5).
  - src/features/inventory/pages/EstoquePage.tsx:593: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/features/inventory/pages/InventarioCiclico.tsx:149: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/features/quality/pages/DashboardTriador.tsx:385: trocar `grid` por `flex` e `grid-cols-4` por `sm:grid sm:grid-cols-4` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/Gamificacao.tsx:253: trocar `grid` por `flex` e `grid-cols-5` por `sm:grid sm:grid-cols-5` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/GestaoTarefas.tsx:174: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/Governanca.tsx:29: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/Produtividade.tsx:96: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/RelatorioDivergencias.tsx:114: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/RelatorioFornecedores.tsx:94: trocar `grid` por `flex` e `grid-cols-4` por `sm:grid sm:grid-cols-4` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/admin/AuditoriaCriticaPage.tsx:507: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/notifications/NotificationsPage.tsx:304: trocar `grid` por `flex` e `grid-cols-3` por `sm:grid sm:grid-cols-3` na lista de abas, mantendo as outras classes da linha (A5).
  - src/pages/Seguranca.tsx:35: `grid w-full grid-cols-6 lg:inline-grid lg:w-auto` -> `flex w-full lg:inline-flex lg:w-auto` (A5).
  - src/pages/Seguranca.tsx:38, 42, 46, 50, 54 e 58: no `<span>` do nome da aba, remover `className="sr-only sm:not-sr-only sm:inline"`. O nome passa a aparecer no celular (A8).
  - src/pages/admin/SettingsPage.tsx:171: `mb-8 grid grid-cols-2 lg:grid-cols-5` -> `mb-8 flex w-full lg:grid lg:grid-cols-5` (A5).
  - Não mexer nas listas de 2 abas (`grid-cols-2`) de ProdutoDetailDialog, NovaPosicaoDialog, ImportExport, Rastreabilidade e Relatorios.
- Arquivos: `src/components/ui/tabs.tsx`, `src/components/dashboard/DashboardCharts.tsx`, `src/components/gamificacao/PlacarLideres.tsx`, `src/components/security/AccessControl.tsx`, `src/components/security/PermissionsManager.tsx`, `src/features/analytics/pages/ABCAnalysisPage.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/Gamificacao.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/Governanca.tsx`, `src/pages/Produtividade.tsx`, `src/pages/RelatorioDivergencias.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/admin/AuditoriaCriticaPage.tsx`, `src/pages/notifications/NotificationsPage.tsx`, `src/pages/Seguranca.tsx`, `src/pages/admin/SettingsPage.tsx`
- Aceite:
  - Nenhuma lista de abas viva mantém grade fixa de 2 a 6 colunas no celular.: `grep -hE '<TabsList className="([^"]* )?grid-cols-[2-6]' src/components/dashboard/DashboardCharts.tsx src/components/gamificacao/PlacarLideres.tsx src/components/security/AccessControl.tsx src/components/security/PermissionsManager.tsx src/features/analytics/pages/ABCAnalysisPage.tsx src/features/analytics/pages/KPIsPage.tsx src/features/inventory/pages/EstoquePage.tsx src/features/inventory/pages/InventarioCiclico.tsx src/features/quality/pages/DashboardTriador.tsx src/pages/Gamificacao.tsx src/pages/GestaoTarefas.tsx src/pages/Governanca.tsx src/pages/Produtividade.tsx src/pages/RelatorioDivergencias.tsx src/pages/RelatorioFornecedores.tsx src/pages/admin/AuditoriaCriticaPage.tsx src/pages/notifications/NotificationsPage.tsx src/pages/Seguranca.tsx src/pages/admin/SettingsPage.tsx | wc -l` → 0 (hoje 19)
  - A base das abas rola na horizontal.: `grep -hE 'inline-flex h-10 .*overflow-x-auto' src/components/ui/tabs.tsx | wc -l` → 1 (hoje 0)
  - Em 375 px, em /aprovacoes, /admin/configuracoes e /curva-abc: todas as abas em uma linha de 40 px, nenhum nome sobre outro, e a última aba aparece ao deslizar. Em 1366 px a lista ocupa a mesma largura de antes.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E014 — Prender a coluna de ação das tabelas à direita no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A tabela rola para o lado e a coluna com os botões é a última. Em 375 px o botão fica fora da tela e nada indica que ele existe.
- Usuário percebe: No celular, os botões da linha ficam sempre à vista, presos no lado direito, enquanto o resto da tabela desliza por baixo.
- Evidência: `src/components/compras/PedidosCompraTabela.tsx:77`, `src/pages/AjustesEstoque.tsx:476`, `src/pages/admin/UsersPage.tsx:467`, `src/pages/admin/cobrancas/CobrancasTabela.tsx:68`, `src/pages/admin/acessoIp/IpTabela.tsx:74`, `src/pages/admin/WebhookEventsPage.tsx:118`, `src/pages/admin/backups/BackupsTabela.tsx:47`, `src/pages/SetorConserto.tsx:274`, `src/components/alertas/AlertasHistoricoTable.tsx:149`, `src/features/inventory/components/seguranca/TabelaSeguranca.tsx:88`, `src/components/ui/table.tsx:7` (19 tabelas vivas com coluna de ação, 38 células a marcar (19 cabeçalhos e 19 linhas). Hoje nenhuma é fixa)
- Mudança:
  - src/components/compras/PedidosCompraTabela.tsx:53 (`TableHead`) e :77 (`TableCell`): acrescentar `sticky right-0 bg-background before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/compras/FornecedoresPainel.tsx:70 (`TableHead`) e :81 (`TableCell`): acrescentar `sticky right-0 bg-background before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/AjustesEstoque.tsx:446 (`TableHead`) e :476 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/SetorConserto.tsx:246 (`TableHead`) e :274 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/admin/UsersPage.tsx:430 (`TableHead`) e :467 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/admin/cobrancas/CobrancasTabela.tsx:48 (`TableHead`) e :68 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/admin/acessoIp/IpTabela.tsx:46 (`TableHead`) e :74 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/admin/WebhookEventsPage.tsx:86 (`TableHead`) e :118 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/admin/backups/BackupsTabela.tsx:36 (`TableHead`) e :47 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/pages/admin/AutomacoesPage.tsx:566 (`TableHead`) e :590 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/admin/eventos/EntradasTabela.tsx:64 (`TableHead`) e :83 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/admin/eventos/SaidasTabela.tsx:73 (`TableHead`) e :93 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/alertas/AlertasHistoricoTable.tsx:115 (`TableHead`) e :149 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/alertas/AlertasConfigTable.tsx:264 (`TableHead`) e :220 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/security/GeoBlockingManager.tsx:131 (`TableHead`) e :153 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/security/PasswordResetApproval.tsx:243 (`TableHead`) e :260 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/kpis-page/KPIMetasTable.tsx:54 (`TableHead`) e :69 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/features/inventory/components/seguranca/TabelaSeguranca.tsx:56 (`TableHead`) e :88 (`TableCell`): acrescentar `sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:162 (`TableHead`) e :179 (`TableCell`): acrescentar `sticky right-0 bg-background before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border` às classes; sem `className` na linha, criar o atributo (A5, A9).
  - src/components/compras/PedidosCompraTabela.tsx:77: tirar `space-x-2` da célula e envolver o bloco `{proximosStatus(...).map(...)}` em `<div className="flex flex-col items-end gap-2 sm:flex-row sm:justify-end">` (A4).
  - src/pages/admin/AutomacoesPage.tsx:592: `flex justify-end gap-1` -> `flex flex-col items-end gap-1 sm:flex-row sm:justify-end` (A4).
  - A linha que separa a coluna é um pseudo-elemento, e não `border-l`: a tabela usa bordas unidas (`border-collapse: collapse`), e nela a borda da célula presa fica para trás quando a tabela rola.
  - src/components/alertas/AlertasHistoricoTable.tsx:152 e :177: `flex gap-1` -> `flex flex-col items-start gap-1 sm:flex-row`. Lado a lado, os três botões somam perto de 290 px e a coluna presa taparia a tabela inteira no celular (A4).
- Arquivos: `src/components/compras/PedidosCompraTabela.tsx`, `src/components/compras/FornecedoresPainel.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/SetorConserto.tsx`, `src/pages/admin/UsersPage.tsx`, `src/pages/admin/cobrancas/CobrancasTabela.tsx`, `src/pages/admin/acessoIp/IpTabela.tsx`, `src/pages/admin/WebhookEventsPage.tsx`, `src/pages/admin/backups/BackupsTabela.tsx`, `src/pages/admin/AutomacoesPage.tsx`, `src/components/admin/eventos/EntradasTabela.tsx`, `src/components/admin/eventos/SaidasTabela.tsx`, `src/components/alertas/AlertasHistoricoTable.tsx`, `src/components/alertas/AlertasConfigTable.tsx`, `src/components/security/GeoBlockingManager.tsx`, `src/components/security/PasswordResetApproval.tsx`, `src/components/kpis-page/KPIMetasTable.tsx`, `src/features/inventory/components/seguranca/TabelaSeguranca.tsx`, `src/components/romaneios/RomaneioDetalhesDialog.tsx`
- Aceite:
  - As 19 tabelas têm cabeçalho e célula de ação presos à direita.: `grep -hE '<Table(Head|Cell) className="[^"]*sticky right-0' src/components/compras/PedidosCompraTabela.tsx src/components/compras/FornecedoresPainel.tsx src/pages/AjustesEstoque.tsx src/pages/SetorConserto.tsx src/pages/admin/UsersPage.tsx src/pages/admin/cobrancas/CobrancasTabela.tsx src/pages/admin/acessoIp/IpTabela.tsx src/pages/admin/WebhookEventsPage.tsx src/pages/admin/backups/BackupsTabela.tsx src/pages/admin/AutomacoesPage.tsx src/components/admin/eventos/EntradasTabela.tsx src/components/admin/eventos/SaidasTabela.tsx src/components/alertas/AlertasHistoricoTable.tsx src/components/alertas/AlertasConfigTable.tsx src/components/security/GeoBlockingManager.tsx src/components/security/PasswordResetApproval.tsx src/components/kpis-page/KPIMetasTable.tsx src/features/inventory/components/seguranca/TabelaSeguranca.tsx src/components/romaneios/RomaneioDetalhesDialog.tsx | wc -l` → 38 (hoje 0)
  - Em 375 px, sem rolar para o lado, o botão da primeira linha aparece inteiro em /pedidos-compra, /ajustes, /admin/usuarios e /setor-conserto. Ao rolar a tabela, o texto passa por baixo da coluna e não aparece através dela, no claro e no escuro. Em /alertas, na aba do histórico, a coluna presa ocupa menos da metade da largura da tabela.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E015 — Empilhar conteúdo e ações nos cards de lista que cortam os botões em 375 px

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O texto e os botões do card dividem a mesma linha em qualquer largura. Em 375 px o texto vira uma coluna de poucas letras ou empurra o botão para fora do card.
- Usuário percebe: No celular, cada card mostra o texto na largura toda e os botões logo abaixo, inteiros.
- Evidência: `src/pages/Hub.tsx:157`, `src/pages/Automacoes.tsx:287`, `src/components/tarefas/TarefaCard.tsx:45`, `src/pages/Ondas.tsx:510`, `src/pages/AprovacaoMovimentacoes.tsx:182`, `src/components/inventario/CicloCard.tsx:63`, `src/pages/inventory/StockMovementsPage.tsx:327`, `src/components/governanca/CustodiaTab.tsx:154`, `src/pages/quality/QualityPage.tsx:243`, `src/components/rastreabilidade/MovimentacaoCard.tsx:25` (10 modelos de card de lista em telas vivas, um por arquivo)
- Mudança:
  - src/components/inventario/CicloCard.tsx:63: `flex items-start justify-between gap-4` -> `flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`; :64: `flex-1` -> `w-full min-w-0 flex-1`; :65: acrescentar `flex-wrap`; :124: `flex flex-col gap-2` -> `flex shrink-0 flex-col gap-2` (A4, A5).
  - src/components/tarefas/TarefaCard.tsx:44: `flex items-start justify-between gap-4` -> `flex flex-wrap items-start justify-between gap-3`; :45: `flex-1` -> `min-w-0 flex-1 basis-40`; :46: `mb-1 flex items-center gap-2` -> `mb-1 flex flex-wrap items-center gap-1.5`; :108: `flex gap-2` -> `flex shrink-0 gap-2` (A4).
  - src/pages/AprovacaoMovimentacoes.tsx:182: `flex items-start justify-between gap-4` -> `flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`; :183: `flex-1 space-y-2` -> `min-w-0 flex-1 space-y-2`; :184: acrescentar `flex-wrap`; :216: `flex min-w-0 flex-col gap-2 sm:min-w-[200px]` -> `flex w-full flex-col gap-2 sm:w-52 sm:shrink-0` (A4, A5).
  - src/components/governanca/CustodiaTab.tsx:154: `flex items-center justify-between` -> `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`; :157: `<div>` -> `<div className="min-w-0">`; :158 e :175: acrescentar `flex-wrap`; :176: `flex gap-1` -> `flex shrink-0 gap-1` (A4).
  - src/pages/Hub.tsx:157: `flex items-center justify-between p-4` -> `flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`; :158: `flex items-center gap-4` -> `flex min-w-0 items-center gap-4`; :160: acrescentar `shrink-0` ao círculo; :166: `<div>` -> `<div className="min-w-0">`; :167: acrescentar `flex-wrap` (A4).
  - src/pages/Ondas.tsx:510: `mb-3 flex items-start justify-between gap-3` -> `mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`; :511: `<div>` -> `<div className="min-w-0 flex-1">`; :512 e :530: acrescentar `flex-wrap`; :513: `font-semibold` -> `font-semibold whitespace-nowrap`; :540: `flex flex-wrap gap-2` -> `flex flex-wrap gap-2 sm:shrink-0 sm:justify-end` (A4).
  - src/pages/inventory/StockMovementsPage.tsx:327: `flex items-center justify-between gap-6` -> `flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:gap-6` e `p-5 pl-14` -> `p-4 pl-14 sm:p-5 sm:pl-14`; :342: `min-w-0 flex-1 space-y-1.5` -> `min-w-0 flex-1 basis-full space-y-1.5 sm:basis-0`; :343, :361 e :388: acrescentar `flex-wrap` (A4).
  - src/pages/quality/QualityPage.tsx:243: `flex items-center justify-between rounded-lg border p-4` -> `flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between`; :245: `space-y-1` -> `min-w-0 flex-1 space-y-1`; :246: acrescentar `flex-wrap`; :247: acrescentar `whitespace-nowrap` (A4).
  - src/components/rastreabilidade/MovimentacaoCard.tsx:25: `flex items-start justify-between gap-4` -> `flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`; :26: `flex-1` -> `w-full min-w-0 flex-1`; :27: acrescentar `flex-wrap`; :47: `text-right text-sm text-muted-foreground` -> `text-sm text-muted-foreground sm:shrink-0 sm:text-right` (A4).
  - src/pages/Automacoes.tsx:287: `flex items-start gap-4` -> `flex flex-wrap items-start gap-4`; :298: `min-w-0 flex-1` -> `min-w-0 flex-1 basis-40`; :299: acrescentar `flex-wrap`; :331: `flex shrink-0 items-center gap-3` -> `flex w-full shrink-0 items-center justify-end gap-3 sm:w-auto` (A4).
- Arquivos: `src/components/inventario/CicloCard.tsx`, `src/components/tarefas/TarefaCard.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/components/governanca/CustodiaTab.tsx`, `src/pages/Hub.tsx`, `src/pages/Ondas.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/pages/quality/QualityPage.tsx`, `src/components/rastreabilidade/MovimentacaoCard.tsx`, `src/pages/Automacoes.tsx`
- Aceite:
  - Nenhum dos 10 cards mantém a linha única sem quebra.: `grep -hE '"(flex items-start justify-between gap-4|flex items-start gap-4|flex items-center justify-between p-4|mb-3 flex items-start justify-between gap-3|flex items-center justify-between rounded-lg border p-4 [^"]*|group/item relative flex items-center justify-between gap-6 [^"]*|min-w-0 flex-1 space-y-1.5)"' src/components/inventario/CicloCard.tsx src/components/tarefas/TarefaCard.tsx src/pages/AprovacaoMovimentacoes.tsx src/components/governanca/CustodiaTab.tsx src/pages/Hub.tsx src/pages/Ondas.tsx src/pages/inventory/StockMovementsPage.tsx src/pages/quality/QualityPage.tsx src/components/rastreabilidade/MovimentacaoCard.tsx src/pages/Automacoes.tsx | wc -l` → 0 (hoje 10)
  - O item de Custódia empilha no celular.: `sed -n '150,160p' src/components/governanca/CustodiaTab.tsx | grep -E 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between' | wc -l` → 1 (hoje 0)
  - Em 375 px, com dados, em /hub, /automacoes, /tarefas, /ondas, /aprovacoes e /inventario: todo botão do card aparece inteiro dentro da borda. Em 1366 px o card fica como hoje, texto à esquerda e botões à direita.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E016 — Definir coluna base nas grades que crescem além da tela no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A grade só declara colunas a partir de telas médias. No celular a coluna única cresce até o tamanho do maior texto e o cartão passa da borda direita.
- Usuário percebe: No celular, cartões e formulários param na borda da tela. Nada fica cortado à direita.
- Evidência: `src/features/receiving/pages/RecebimentoPage.tsx:392`, `src/pages/Etiquetas.tsx:312`, `src/pages/TrocasDevolucoes.tsx:307`, `src/pages/customers/CustomerDetailPage.tsx:197`, `src/pages/TrocasDevolucoes.tsx:275`, `src/features/shipping/components/VolumeChecklist.tsx:76`, `src/pages/putaway/PutawayPage.tsx:221`, `src/pages/orders/OrderDetailPage.tsx:187`, `src/pages/orders/OrdersPage.tsx:330`, `src/pages/warehouses/WarehouseDetailPage.tsx:193`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:73` (48 linhas em 35 arquivos vivos. Ficam fora as 2 de EstoqueMapaTab.tsx (160 e 300), que recebem as colunas por estilo calculado)
- Mudança:
  - Em cada linha abaixo, trocar `grid ` por `grid grid-cols-1 `, sem mudar as outras classes (A5).
  - src/components/admin/eventos/ReenviarJanelaDialog.tsx: linha 81.
  - src/components/admin/eventos/SaudeFila.tsx: linhas 27, 46.
  - src/components/analytics/abc/ABCCharts.tsx: linhas 84, 142.
  - src/components/common/PageSkeleton.tsx: linhas 40, 100, 220.
  - src/components/divergencias/DivergenciasVisaoGeral.tsx: linha 25.
  - src/components/fornecedores/DashboardFornecedores.tsx: linhas 73, 88, 144.
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx: linha 79.
  - src/components/integracoes/CatalogoMestreCard.tsx: linha 70.
  - src/components/inventario/InventarioConfigTab.tsx: linhas 145, 163.
  - src/components/inventario/InventarioDashboardTab.tsx: linha 62.
  - src/components/produtividade/ProdutividadeCharts.tsx: linha 42.
  - src/components/produtividade/ProdutividadeDetalhes.tsx: linha 42.
  - src/components/tarefas/TarefaCharts.tsx: linha 23.
  - src/components/trocas/TrocasCharts.tsx: linha 33.
  - src/features/analytics/pages/OperationalMonitorPage.tsx: linha 256.
  - src/features/inventory/components/AlertaPerdaLogistica.tsx: linha 73.
  - src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx: linha 79.
  - src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx: linha 122.
  - src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx: linhas 104, 191, 231.
  - src/features/quality/components/IniciarTriagemDialog.tsx: linha 123.
  - src/features/receiving/pages/RecebimentoPage.tsx: linha 392.
  - src/features/shipping/components/CotarFreteForm.tsx: linha 60.
  - src/features/shipping/components/VolumeChecklist.tsx: linha 76.
  - src/pages/Etiquetas.tsx: linha 312.
  - src/pages/TrocasDevolucoes.tsx: linhas 275, 307.
  - src/pages/admin/AutomacoesPage.tsx: linhas 310, 355.
  - src/pages/admin/CircuitBreakersPage.tsx: linha 78.
  - src/pages/admin/FeatureFlagsPage.tsx: linhas 163, 236.
  - src/pages/admin/IntegrationsPage.tsx: linha 170.
  - src/pages/admin/ObservabilidadePage.tsx: linhas 257, 309.
  - src/pages/customers/CustomerDetailPage.tsx: linha 197.
  - src/pages/orders/OrderDetailPage.tsx: linha 187.
  - src/pages/orders/OrdersPage.tsx: linha 330.
  - src/pages/putaway/PutawayPage.tsx: linha 221.
  - src/pages/warehouses/WarehouseDetailPage.tsx: linha 193.
- Arquivos: `src/components/admin/eventos/ReenviarJanelaDialog.tsx`, `src/components/admin/eventos/SaudeFila.tsx`, `src/components/analytics/abc/ABCCharts.tsx`, `src/components/common/PageSkeleton.tsx`, `src/components/divergencias/DivergenciasVisaoGeral.tsx`, `src/components/fornecedores/DashboardFornecedores.tsx`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx`, `src/components/integracoes/CatalogoMestreCard.tsx`, `src/components/inventario/InventarioConfigTab.tsx`, `src/components/inventario/InventarioDashboardTab.tsx`, `src/components/produtividade/ProdutividadeCharts.tsx`, `src/components/produtividade/ProdutividadeDetalhes.tsx`, `src/components/tarefas/TarefaCharts.tsx`, `src/components/trocas/TrocasCharts.tsx`, `src/features/analytics/pages/OperationalMonitorPage.tsx`, `src/features/inventory/components/AlertaPerdaLogistica.tsx`, `src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx`, `src/features/quality/components/IniciarTriagemDialog.tsx`, `src/features/receiving/pages/RecebimentoPage.tsx`, `src/features/shipping/components/CotarFreteForm.tsx`, `src/features/shipping/components/VolumeChecklist.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/pages/admin/AutomacoesPage.tsx`, `src/pages/admin/CircuitBreakersPage.tsx`, `src/pages/admin/FeatureFlagsPage.tsx`, `src/pages/admin/IntegrationsPage.tsx`, `src/pages/admin/ObservabilidadePage.tsx`, `src/pages/customers/CustomerDetailPage.tsx`, `src/pages/orders/OrderDetailPage.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/pages/putaway/PutawayPage.tsx`, `src/pages/warehouses/WarehouseDetailPage.tsx`
- Aceite:
  - Toda grade desses arquivos declara a coluna base.: `grep -hE '[" ]grid ' src/components/admin/eventos/ReenviarJanelaDialog.tsx src/components/admin/eventos/SaudeFila.tsx src/components/analytics/abc/ABCCharts.tsx src/components/common/PageSkeleton.tsx src/components/divergencias/DivergenciasVisaoGeral.tsx src/components/fornecedores/DashboardFornecedores.tsx src/components/fornecedores/FornecedoresVisaoGeral.tsx src/components/integracoes/CatalogoMestreCard.tsx src/components/inventario/InventarioConfigTab.tsx src/components/inventario/InventarioDashboardTab.tsx src/components/produtividade/ProdutividadeCharts.tsx src/components/produtividade/ProdutividadeDetalhes.tsx src/components/tarefas/TarefaCharts.tsx src/components/trocas/TrocasCharts.tsx src/features/analytics/pages/OperationalMonitorPage.tsx src/features/inventory/components/AlertaPerdaLogistica.tsx src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx src/features/quality/components/IniciarTriagemDialog.tsx src/features/receiving/pages/RecebimentoPage.tsx src/features/shipping/components/CotarFreteForm.tsx src/features/shipping/components/VolumeChecklist.tsx src/pages/Etiquetas.tsx src/pages/TrocasDevolucoes.tsx src/pages/admin/AutomacoesPage.tsx src/pages/admin/CircuitBreakersPage.tsx src/pages/admin/FeatureFlagsPage.tsx src/pages/admin/IntegrationsPage.tsx src/pages/admin/ObservabilidadePage.tsx src/pages/customers/CustomerDetailPage.tsx src/pages/orders/OrderDetailPage.tsx src/pages/orders/OrdersPage.tsx src/pages/putaway/PutawayPage.tsx src/pages/warehouses/WarehouseDetailPage.tsx | grep -E 'gap-|(sm|md|lg|xl):grid-cols' | grep -vE '[" ]grid-cols-' | wc -l` → 0 (hoje 48)
  - Em 375 px, com nome de produto e de cliente longos, em /recebimento, /etiquetas, /trocas e no detalhe do cliente: a página não rola para o lado e a borda direita do cartão aparece.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E017 — Impedir que ícones encolham quando o texto ao lado é longo

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O ícone divide a linha com o texto e aceita encolher. Com nome longo ele vira um risco de poucos pixels, e o quadro ou círculo em volta vira uma pílula.
- Usuário percebe: Ícones e fotos redondas mantêm o tamanho e a forma, mesmo ao lado de um nome comprido.
- Evidência: `src/pages/warehouses/WarehousesPage.tsx:374`, `src/pages/warehouses/WarehouseDetailPage.tsx:183`, `src/pages/customers/CustomerDetailPage.tsx:185`, `src/components/integracoes/CatalogoMestreCard.tsx:32`, `src/pages/orders/OrderDetailPage.tsx:161`, `src/pages/admin/UsersPage.tsx:438`, `src/pages/profile/ProfilePage.tsx:398`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:59`, `src/pages/categories/CategoriesPage.tsx:331`, `src/pages/Romaneios.tsx:588`, `src/pages/notifications/NotificationsPage.tsx:268` (1 regra global cobre todo ícone da biblioteca. 14 quadros fixos sem trava em 8 arquivos vistos com defeito. No código vivo há 107 quadros sem a trava, e os demais ficam no backlog)
- Mudança:
  - src/index.css: dentro do bloco `@layer base` que começa na linha 148, logo antes da chave que fecha o bloco, acrescentar `.lucide { flex-shrink: 0; }`. A biblioteca põe a classe `lucide` em todo ícone (A8).
  - src/pages/profile/ProfilePage.tsx: linhas 398, 420, 483: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/pages/admin/UsersPage.tsx: linha 438: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx: linha 59: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/features/quality/pages/DashboardTriador.tsx: linhas 222, 487, 537, 598: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/pages/categories/CategoriesPage.tsx: linha 331: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/pages/Romaneios.tsx: linha 588: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx: linha 106: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - src/pages/notifications/NotificationsPage.tsx: linhas 268, 359: acrescentar `shrink-0` logo depois de `flex` no quadro do ícone (A8).
  - O círculo de src/pages/Hub.tsx:160 já é tratado na E015.
- Arquivos: `src/index.css`, `src/pages/profile/ProfilePage.tsx`, `src/pages/admin/UsersPage.tsx`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/Romaneios.tsx`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx`, `src/pages/notifications/NotificationsPage.tsx`
- Aceite:
  - A regra global existe uma vez.: `grep -E '^ *\.lucide \{' src/index.css | wc -l` → 1 (hoje 0)
  - Nenhum quadro fixo desses 8 arquivos pode encolher.: `grep -hE 'flex h-[0-9]+ w-[0-9]+ items-center justify-center' src/pages/profile/ProfilePage.tsx src/pages/admin/UsersPage.tsx src/features/quality/components/formulario/TriagemHeaderCard.tsx src/features/quality/pages/DashboardTriador.tsx src/pages/categories/CategoriesPage.tsx src/pages/Romaneios.tsx src/features/inventory/components/inventory-page/InventorySessionList.tsx src/pages/notifications/NotificationsPage.tsx | grep -vE 'mx-auto|shrink-0' | wc -l` → 0 (hoje 14)
  - Em 375 px, com nome de 60 letras, em /armazens, no detalhe do armazém e em /admin/usuarios: o ícone mede o mesmo que com nome curto e o círculo continua redondo.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E018 — Manter selos em uma linha só

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A base do selo deixa o texto quebrar e deixa o selo encolher. Em espaço curto ele vira uma pílula de 2 a 11 linhas.
- Usuário percebe: Selos como "Aguardando transporte" e "Em andamento" ficam sempre em uma linha. Textos longos, como número de série e fornecedor, terminam em reticências.
- Evidência: `src/components/ui/badge.tsx:7`, `src/components/wms/SerialNumber.tsx:53`, `src/components/wms/SerialNumber.tsx:57`, `src/components/kanban/LoteCard.tsx:63`, `src/pages/admin/WebhookEventsPage.tsx:98`, `src/components/inventario/CicloCard.tsx:67`, `src/pages/customers/CustomerDetailPage.tsx:192` (1 base usada por 325 linhas com `<Badge` no código vivo. 4 exceções com texto livre, que precisam cortar)
- Mudança:
  - src/components/ui/badge.tsx:7: `inline-flex items-center rounded-lg` -> `inline-flex shrink-0 items-center whitespace-nowrap rounded-lg` (A9).
  - src/components/wms/SerialNumber.tsx:53: `cursor-pointer gap-1 hover:bg-muted` -> `max-w-full min-w-0 shrink cursor-pointer gap-1 hover:bg-muted`; :56: `h-3 w-3` -> `h-3 w-3 shrink-0`; :57: `{serial}` -> `<span className="truncate" title={serial}>{serial}</span>`; :58: `ml-1 h-3 w-3` -> `ml-1 h-3 w-3 shrink-0` (A9).
  - src/components/kanban/LoteCard.tsx:63: `px-1.5 py-0 text-[10px]` -> `max-w-full min-w-0 shrink px-1.5 py-0 text-[10px]`; :64: `{lote.fornecedor}` -> `<span className="truncate" title={lote.fornecedor}>{lote.fornecedor}</span>` (A9).
  - src/pages/admin/WebhookEventsPage.tsx:98: `<Badge variant="outline">{evento.source}</Badge>` -> `<Badge variant="outline" className="max-w-[140px]" title={evento.source}><span className="truncate">{evento.source}</span></Badge>` (A9).
  - src/components/scanner/ScannerOCR.tsx:244: `font-mono` -> `max-w-full min-w-0 shrink font-mono`; :245: `{codigo}` -> `<span className="truncate" title={codigo}>{codigo}</span>` (A9).
  - Não mudar peso, tamanho nem caixa da letra do selo: isso é da E057.
- Arquivos: `src/components/ui/badge.tsx`, `src/components/wms/SerialNumber.tsx`, `src/components/kanban/LoteCard.tsx`, `src/pages/admin/WebhookEventsPage.tsx`, `src/components/scanner/ScannerOCR.tsx`
- Aceite:
  - A base do selo não quebra linha nem encolhe.: `grep -E 'inline-flex shrink-0 items-center whitespace-nowrap' src/components/ui/badge.tsx | wc -l` → 1 (hoje 0)
  - Os 4 selos de texto livre cortam com reticências.: `grep -hE '<span className="truncate"( title=|>\{evento.source)' src/components/wms/SerialNumber.tsx src/components/kanban/LoteCard.tsx src/pages/admin/WebhookEventsPage.tsx src/components/scanner/ScannerOCR.tsx | wc -l` → 4 (hoje 0)
  - Em 375 px, em /estoque, /produtos, /inventario e no detalhe do cliente: todo selo tem uma linha. Em /seriais, um número longo termina em reticências dentro do cartão.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E015
- Status: [ ]

#### E019 — Conter números longos dentro dos cards de indicador

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O número do card não tem limite de largura. Valores com milhares ou em reais passam da borda ou espremem o ícone em 375 px.
- Usuário percebe: Os números dos cartões de resumo ficam dentro da borda. No celular, o cartão de créditos em reais mostra o valor na largura toda.
- Evidência: `src/components/trocas/TrocasKPIs.tsx:84`, `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx:59`, `src/components/telemetry/TelemetryStatsCards.tsx:51`, `src/pages/SetorConserto.tsx:160`, `src/pages/FornecedoresAvancado.tsx:173`, `src/components/dashboard/DashboardKPIs.tsx:131`, `src/components/dashboard/DashboardKPIs.tsx:230`, `src/components/kpis/KPICardWithAlert.tsx:68`, `src/components/ui/stat-card.tsx:34`, `src/components/rastreabilidade/RastreabilidadeKPIs.tsx:66` (22 números de destaque sem corte nem quebra, em 9 componentes vivos)
- Mudança:
  - src/components/trocas/TrocasKPIs.tsx:21, 36, 51, 65 e 79: no quadro do ícone, acrescentar `hidden shrink-0 sm:block`; :24, 39, 54, 68 e 82: `<div>` -> `<div className="min-w-0">`; :26, 41, 56 e 70: `text-2xl font-bold` -> `truncate text-2xl font-bold tabular-nums`; :84: `text-2xl font-bold` -> `text-xl leading-tight font-bold break-words tabular-nums sm:text-2xl`, para o valor em reais quebrar depois do "R$" e não perder algarismo (A2, A9).
  - src/features/inventory/components/cyclic/CyclicInventoryStats.tsx:54: acrescentar `shrink-0` ao quadro do ícone; :57: `<div>` -> `<div className="min-w-0">`; :59: `<p className="text-2xl font-bold">` -> `<p className="truncate text-2xl font-bold tabular-nums" title={String(value)}>` (A2).
  - src/components/telemetry/TelemetryStatsCards.tsx:47: acrescentar `shrink-0` ao quadro do ícone; :50: `<div>` -> `<div className="min-w-0">`; :51: `<p className="text-2xl font-bold">` -> `<p className="truncate text-2xl font-bold tabular-nums" title={String(value)}>` (A2).
  - src/pages/FornecedoresAvancado.tsx:171: `h-8 w-8` -> `h-5 w-5 shrink-0`; :172: `<div>` -> `<div className="min-w-0">`; :173: `text-xl font-bold` -> `truncate text-xl font-bold tabular-nums` e acrescentar `title={String(kpi.value)}` (A2, A8).
  - src/pages/SetorConserto.tsx:157, 166, 175 e 184: `h-8 w-8` -> `h-5 w-5 shrink-0`; :158, 167, 176 e 185: `<div>` -> `<div className="min-w-0">`; :160, 169 e 178: `text-2xl font-bold` -> `truncate text-2xl font-bold tabular-nums`; :187: `text-2xl font-bold` -> `text-2xl font-bold break-words tabular-nums`, para a taxa entre parênteses continuar visível (A2, A8).
  - src/components/dashboard/DashboardKPIs.tsx:92 e 118: `flex items-center gap-4` -> `flex min-w-0 items-center gap-4`; :93 e 119: acrescentar `shrink-0` ao quadro do ícone; :96 e 122: `<div>` -> `<div className="min-w-0">`; :126: `mt-1 flex gap-6` -> `mt-1 flex flex-wrap gap-x-6 gap-y-2`; :148: `flex flex-col items-end gap-1` -> `flex shrink-0 flex-col items-end gap-1` (A4).
  - src/components/dashboard/DashboardKPIs.tsx:100, 131 e 140: acrescentar `truncate tabular-nums`; :229: `flex items-baseline gap-1` -> `flex min-w-0 flex-wrap items-baseline gap-x-1`; :230: `text-3xl font-black tracking-tight` -> `max-w-full truncate text-3xl font-black tracking-tight tabular-nums` (A2).
  - src/components/ui/stat-card.tsx:31: `flex items-center justify-between` -> `flex items-center justify-between gap-3`; :32: `<div>` -> `<div className="min-w-0">`; :34: `<p className="text-2xl font-bold">` -> `<p className="text-2xl font-bold break-words tabular-nums">`, porque o valor às vezes é uma frase, como "há aproximadamente 3 horas"; :37: acrescentar `shrink-0` (A2, A9).
  - src/components/rastreabilidade/RastreabilidadeKPIs.tsx:22, 36, 50 e 64: `<div>` -> `<div className="min-w-0">`; :65: `text-xs text-muted-foreground` -> `truncate text-xs text-muted-foreground` com `title="Armazenamentos"`; :24, 38, 52 e 66: `text-2xl font-bold` -> `truncate text-2xl font-bold tabular-nums` (A2).
  - src/components/kpis/KPICardWithAlert.tsx:55: `flex items-start justify-between` -> `flex items-start justify-between gap-3`; :56: `<div>` -> `<div className="min-w-0">`; :68: `text-3xl font-bold` -> `truncate text-3xl font-bold tabular-nums`; :96: `rounded-full p-3` -> `shrink-0 rounded-full p-3` (A2, A4).
  - Não reduzir os `text-3xl` aqui: isso é da E045.
- Arquivos: `src/components/trocas/TrocasKPIs.tsx`, `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx`, `src/components/telemetry/TelemetryStatsCards.tsx`, `src/pages/FornecedoresAvancado.tsx`, `src/pages/SetorConserto.tsx`, `src/components/dashboard/DashboardKPIs.tsx`, `src/components/ui/stat-card.tsx`, `src/components/rastreabilidade/RastreabilidadeKPIs.tsx`, `src/components/kpis/KPICardWithAlert.tsx`
- Aceite:
  - Todo número de destaque desses 9 componentes tem corte ou quebra de linha.: `grep -hE '<p className=.*text-(xl|2xl|3xl).*font-(bold|black)' src/components/trocas/TrocasKPIs.tsx src/features/inventory/components/cyclic/CyclicInventoryStats.tsx src/components/telemetry/TelemetryStatsCards.tsx src/pages/FornecedoresAvancado.tsx src/pages/SetorConserto.tsx src/components/dashboard/DashboardKPIs.tsx src/components/ui/stat-card.tsx src/components/rastreabilidade/RastreabilidadeKPIs.tsx src/components/kpis/KPICardWithAlert.tsx | grep -vE 'truncate|break-words' | wc -l` → 0 (hoje 22)
  - Em 375 px, com valor de R$ 1.234.567,00 em créditos e contagens de 7 dígitos, em /trocas-dashboard, /setor-conserto e no painel: nenhum número passa da borda do cartão e nenhum ícone fica por cima dele.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E020 — Tornar visíveis os números e selos escritos em branco sobre branco

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Dois números usam a cor de texto feita para fundo laranja, que é branca no tema claro. Três mapas de status, a cor reserva da conferência e um ícone de alerta põem letra ou ícone branco sobre fundo cinza claro.
- Usuário percebe: O total de trocas, o número de coletas do dia e os selos "Rascunho" e "Aguardando" passam a ser lidos no tema claro.
- Evidência: `src/pages/TrocasDevolucoes.tsx:210`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:241`, `src/pages/Romaneios.tsx:82`, `src/pages/Romaneios.tsx:577`, `src/pages/Romaneios.tsx:713`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:26`, `src/components/conferencia/conferenciaHelpers.ts:4`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:690`, `src/components/alertas/AlertasHistoricoTable.tsx:41`, `src/index.css:398` (7 pontos sem contraste em 7 arquivos: 2 números, 3 mapas de status, 1 cor reserva na conferência e 1 ícone de alerta. O uso em Gamificacao.tsx:227 fica, porque está sobre fundo laranja)
- Mudança:
  - src/pages/TrocasDevolucoes.tsx:210: `text-accent-foreground` -> `text-foreground` (B1).
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:241: `text-accent-foreground` -> `text-foreground` (B1).
  - src/pages/Romaneios.tsx, campo `color` do mapa: :82 `bg-muted` -> `bg-muted text-muted-foreground hover:bg-muted`; :85 `bg-blue-500` -> `bg-info text-info-foreground`; :88 `bg-amber-500` -> `bg-info text-info-foreground`; :91 `bg-green-500` -> `bg-success text-success-foreground`; :96 `bg-orange-500` -> `bg-warning text-warning-foreground`; :99 `bg-red-500` -> `bg-muted text-muted-foreground hover:bg-muted` (B2).
  - src/pages/Romaneios.tsx:577: remover `text-white` (B1).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx, campo `color`: :26 `bg-muted` -> `bg-muted text-muted-foreground hover:bg-muted`; :27 `bg-blue-500` -> `bg-info text-info-foreground`; :28 `bg-amber-500` -> `bg-info text-info-foreground`; :29 `bg-green-500` -> `bg-success text-success-foreground`; :30 `bg-orange-500` -> `bg-warning text-warning-foreground`; :31 `bg-red-500` -> `bg-muted text-muted-foreground hover:bg-muted` (B2).
  - src/components/conferencia/conferenciaHelpers.ts, campo `color`: :4 `bg-muted` -> `bg-muted text-muted-foreground hover:bg-muted`; :5 `bg-blue-500`, :6 `bg-yellow-500` e :7 `bg-orange-500` -> `bg-info text-info-foreground`; :8 `bg-green-500` -> `bg-success text-success-foreground`; :9 `bg-red-500` -> `bg-destructive text-destructive-foreground`; :10 `bg-destructive` -> `bg-muted text-muted-foreground hover:bg-muted`; :11 `bg-purple-500` -> `bg-warning text-warning-foreground` (B2).
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:690: `"bg-muted"` -> `"bg-muted text-muted-foreground hover:bg-muted"` (B2).
  - src/components/alertas/AlertasHistoricoTable.tsx:41: `color: "bg-muted"` -> `color: "bg-muted-foreground"`. O ícone por cima é branco (B1).
  - O `hover:bg-muted` é preciso porque o selo padrão fica laranja ao passar o mouse, e o cinza por cima dele não se lê (B1).
- Arquivos: `src/pages/TrocasDevolucoes.tsx`, `src/features/analytics/pages/RealtimeDashboardPage.tsx`, `src/pages/Romaneios.tsx`, `src/components/romaneios/RomaneioDetalhesDialog.tsx`, `src/components/conferencia/conferenciaHelpers.ts`, `src/components/alertas/AlertasHistoricoTable.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`
- Aceite:
  - Nenhum desses arquivos põe texto claro sobre fundo claro.: `grep -hE '(color: "bg-muted"|\|\| "bg-muted"|text-accent-foreground)' src/pages/TrocasDevolucoes.tsx src/features/analytics/pages/RealtimeDashboardPage.tsx src/pages/Romaneios.tsx src/components/romaneios/RomaneioDetalhesDialog.tsx src/components/conferencia/conferenciaHelpers.ts src/components/alertas/AlertasHistoricoTable.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 7)
  - Os 3 mapas de status não usam cor solta da paleta.: `grep -hE 'color: "bg-(blue|amber|yellow|orange|green|red|purple)-500"' src/pages/Romaneios.tsx src/components/romaneios/RomaneioDetalhesDialog.tsx src/components/conferencia/conferenciaHelpers.ts | wc -l` → 0 (hoje 16)
  - Em 1366 px, tema claro: o total de trocas em /trocas, "Picking Hoje" em /dashboard-realtime e o selo "Rascunho" em /romaneios são legíveis. No escuro continuam legíveis.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E021 — Alinhar cabeçalho e linhas da tabela de auditoria

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O cabeçalho é uma tabela separada das linhas e cada parte calcula a própria largura. As colunas não batem, e em 375 px seis colunas dividem a tela sem rolagem.
- Usuário percebe: Cada título de coluna fica em cima do seu conteúdo. No celular a tabela desliza para o lado, com título e linhas juntos.
- Evidência: `src/components/data/VirtualizedTable.tsx:45`, `src/components/data/VirtualizedTable.tsx:57`, `src/components/data/VirtualizedTable.tsx:71`, `src/components/data/VirtualizedTable.tsx:80`, `src/components/data/VirtualizedTable.tsx:85`, `src/pages/admin/AuditLogPage.tsx:232`, `src/pages/admin/AuditLogPage.tsx:250`, `src/pages/admin/AuditLogPage.tsx:274`, `src/pages/admin/AuditLogPage.tsx:227` (1 componente com 1 única tela que o usa (AuditLogPage.tsx:227), com 6 colunas)
- Mudança:
  - src/components/data/VirtualizedTable.tsx:3 a 10: apagar a importação de `@/components/ui/table`.
  - src/components/data/VirtualizedTable.tsx:44: `overflow-hidden rounded-md border` -> `overflow-x-auto rounded-md border`, e abrir dentro dele `<div role="table" className="min-w-[760px]">`, fechado antes da linha 100 (A5).
  - src/components/data/VirtualizedTable.tsx:45 a 55: trocar o bloco `<Table>...</Table>` por `<div role="row" className="flex h-12 items-center gap-4 overflow-hidden border-b bg-muted/50 px-4 text-xs font-medium text-muted-foreground [scrollbar-gutter:stable]">` com `columns.map` gerando `<div key={i} role="columnheader" className={cn("flex-1 overflow-hidden", col.className, i === columns.length - 1 && "text-right")}>{col.header}</div>` (A2, A9).
  - src/components/data/VirtualizedTable.tsx:57: `overflow-auto` -> `overflow-x-hidden overflow-y-auto [scrollbar-gutter:stable]` (A5).
  - src/components/data/VirtualizedTable.tsx:68: acrescentar `role="row"`; :80: `flex h-full w-full items-center px-4` -> `flex h-full w-full items-center gap-4 px-4`; :82: acrescentar `role="cell"` (A4).
  - src/pages/admin/AuditLogPage.tsx:232: `w-[180px] font-mono text-xs` -> `w-[150px] flex-none font-mono text-xs`; :250: `w-[120px]` -> `w-[120px] flex-none`; :274: `w-[60px] text-right` -> `w-[60px] flex-none text-right` (A5).
  - src/pages/admin/AuditLogPage.tsx:241: `text-sm font-medium` -> `truncate text-sm font-medium` com `title={log.user_nome || "Sistema"}`; :242: acrescentar `title={log.user_email ?? undefined}` (A2).
- Arquivos: `src/components/data/VirtualizedTable.tsx`, `src/pages/admin/AuditLogPage.tsx`
- Aceite:
  - O cabeçalho não usa mais uma tabela separada.: `grep -hE 'components/ui/table|<TableHead' src/components/data/VirtualizedTable.tsx | wc -l` → 0 (hoje 3)
  - As 3 colunas de largura fixa não crescem nem encolhem.: `grep -E 'className: "[^"]*flex-none' src/pages/admin/AuditLogPage.tsx | wc -l` → 3 (hoje 0)
  - Em 1366 px, em /admin/auditoria com registros: o início de cada título coincide com o início do conteúdo da coluna, com diferença de até 1 px. Em 375 px título e linhas deslizam juntos e a coluna "Ver" é alcançada ao rolar.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E022 — Parar o recarregamento contínuo da contagem do ciclo de inventário

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A função que busca as contagens é recriada a cada desenho da tela. A tela entende que algo mudou, busca de novo, redesenha e recomeça. O indicador de carregando volta a cada volta.
- Usuário percebe: A lista de itens do ciclo abre uma vez e fica parada. Dá para digitar a contagem sem a tela piscar.
- Evidência: `src/hooks/useInventarioCiclico/index.ts:363`, `src/pages/InventarioCicloDetalhe.tsx:89`, `src/pages/InventarioCicloDetalhe.tsx:91`, `src/pages/InventarioCicloDetalhe.tsx:76`, `src/pages/InventarioCicloDetalhe.tsx:78` (1 função sem memória e 1 efeito que depende dela)
- Mudança:
  - src/hooks/useInventarioCiclico/index.ts:363: `const getContagensCiclo = async (cicloId: string): Promise<Contagem[]> => {` -> `const getContagensCiclo = useCallback(async (cicloId: string): Promise<Contagem[]> => {`; :378: `};` -> `}, []);`. O `useCallback` já é importado na linha 1 (A12).
  - src/pages/InventarioCicloDetalhe.tsx:76: apagar `setLoadingContagens(true);`. O valor inicial `true` da linha 65 já cobre a primeira carga (A12).
  - Não mudar a consulta, a ordem nem o tratamento de erro.
- Arquivos: `src/hooks/useInventarioCiclico/index.ts`, `src/pages/InventarioCicloDetalhe.tsx`
- Aceite:
  - A função deixou de ser recriada a cada desenho.: `grep -E 'const getContagensCiclo = async' src/hooks/useInventarioCiclico/index.ts | wc -l` → 0 (hoje 1)
  - A função usa memória fixa.: `grep -E 'const getContagensCiclo = useCallback\(' src/hooks/useInventarioCiclico/index.ts | wc -l` → 1 (hoje 0)
  - A recarga não apaga a lista.: `grep -E 'setLoadingContagens\(true\)' src/pages/InventarioCicloDetalhe.tsx | wc -l` → 0 (hoje 1)
  - Em 1366 px, com um ciclo aberto por 30 segundos sem tocar em nada: no painel de rede do navegador há no máximo 2 leituras de `inventario_contagens`, e o indicador de carregando aparece uma vez.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E023 — Corrigir textos com letras quebradas e chaves técnicas à mostra

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Quatro arquivos foram salvos com acentos corrompidos. Três textos usam uma chave de tradução que não existe, e a tela mostra o nome técnico da chave. Em Aprovação de Movimentações, a aba vazia mostra o nome interno do status.
- Usuário percebe: A importação de nota, o detalhe da posição e as movimentações aparecem com acento certo. O botão do estoque diz "Etiqueta", não um código.
- Evidência: `src/features/receiving/components/ImportarNFDialog.tsx:179`, `src/features/receiving/components/ImportarNFDialog.tsx:202`, `src/features/receiving/components/ImportarNFDialog.tsx:271`, `src/features/receiving/components/ImportarNFDialog.tsx:299`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:112`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:132`, `src/pages/inventory/StockMovementsPage.tsx:452`, `src/pages/inventory/StockMovementsPage.tsx:481`, `src/pages/inventory/StockMovementsPage.tsx:493`, `src/features/inventory/pages/EstoquePage.tsx:434`, `src/pages/Ondas.tsx:307`, `src/services/inventoryService.ts:188`, `src/pages/AprovacaoMovimentacoes.tsx:165` (14 linhas em ImportarNFDialog, 4 em PosicaoDetalhesDialog, 7 em inventoryService, 4 em StockMovementsPage 3 chaves técnicas (2 em EstoquePage, 1 em Ondas) e 1 aba vazia com o nome interno do status)
- Mudança:
  - src/features/receiving/components/ImportarNFDialog.tsx: escrever os textos assim: :60 "XML inválido"; :131 "itens da NF-e nº"; :179 "Importar Nota Fiscal Eletrônica (XML)"; :202 "Importação Inteligente de NF-e"; :205 "extrairá"; :237 "Cabeçalho da NF" (comentário); :242 "NF-e Nº"; :244 "Série" e "•"; :250 "XML Válido"; :271 "Não informado"; :275 "•"; :298 "Código"; :299 "Descrição"; :343 "Informações Complementares" (B4).
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx: :112 "Posição disponível para armazenamento"; :118 "Posição reservada para recebimento"; :124 "Posição bloqueada para uso"; :132 "Últimas Alterações" (B4).
  - src/services/inventoryService.ts: :32 "Erro ao buscar posições de estoque"; :60 "Erro ao buscar posições ocupadas"; :87 "Erro ao buscar posição por ID"; :124 "Erro ao ler status anterior das posições"; :188 "Alteração manual via painel"; :192 "Erro ao gravar log de status da posição"; :228 "Erro ao criar posição de estoque" (B4).
  - src/pages/inventory/StockMovementsPage.tsx: :452 "Movimenta??o" -> "Movimentação"; :454 `'as'` -> `'às'`; :481 "Sem posi??o" -> "Sem posição"; :493 "Sem descri??o" -> "Sem descrição" (B4, B5).
  - src/features/inventory/pages/EstoquePage.tsx: :431 `t("estoque.selectPositionForLabel")` -> `t("common.selectPositionForLabel")`; :434 `t("estoque.label")` -> `t("common.label")`. As duas chaves já existem nos 3 idiomas (B4).
  - src/i18n/locales/pt-BR.json:63, en.json:63 e es.json:63: dentro de `ondas.otimizar`, depois de `semEndereco`, criar `"erro"` com "Não foi possível otimizar a rota", "Could not optimize the route" e "No fue posible optimizar la ruta" (B4).
  - src/pages/AprovacaoMovimentacoes.tsx:165: trocar `: tab}` por `: (statusConfig[tab]?.label ?? tab).toLowerCase()}`. Hoje a aba vazia mostra "em_analise" (B4).
  - Salvar os arquivos em UTF-8. Só trocar texto, sem mudar lógica. Se `npm run i18n:hardcoded` acusar aumento só nesses arquivos, rodar `node scripts/i18n-hardcoded-check.mjs --update` no mesmo PR.
- Arquivos: `src/features/receiving/components/ImportarNFDialog.tsx`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx`, `src/services/inventoryService.ts`, `src/pages/inventory/StockMovementsPage.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`
- Aceite:
  - Nenhuma letra quebrada nos 3 arquivos.: `grep -hE '(Ã[^O]|Â|â€)' src/features/receiving/components/ImportarNFDialog.tsx src/features/inventory/components/PosicaoDetalhesDialog.tsx src/services/inventoryService.ts | wc -l` → 0 (hoje 25)
  - Nenhum "??" no lugar de acento em Movimentações.: `grep -hE '[a-z]\?\?o' src/pages/inventory/StockMovementsPage.tsx | wc -l` → 0 (hoje 3)
  - Nenhuma chave inexistente no botão de etiqueta.: `grep -hE 't\("estoque\.(label|selectPositionForLabel)' src/features/inventory/pages/EstoquePage.tsx | wc -l` → 0 (hoje 2)
  - A mensagem de erro de rota existe nos 3 idiomas.: `node -e "console.log(['pt-BR','en','es'].filter(l=>require('./src/i18n/locales/'+l+'.json').ondas.otimizar.erro).length)"` → 3 (hoje 0)
  - A aba vazia de Aprovação de Movimentações não mostra mais o nome interno do status.: `grep -F '"pendente de aprovação" : tab}' src/pages/AprovacaoMovimentacoes.tsx | wc -l` → 0 (hoje 1)
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E024 — Dar largura e formato aos eixos dos gráficos cujos rótulos saem cortados

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O eixo dos gráficos tem largura curta ou padrão e escreve o número inteiro. "140000000" aparece como "40000000", e nomes perdem o começo.
- Usuário percebe: Os gráficos mostram "140 mi" em vez de um número cortado, e o nome do operador, do fornecedor e do porta-palete fica legível.
- Evidência: `src/components/dashboard/DashboardCharts.tsx:96`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:361`, `src/components/produtividade/ProdutividadeCharts.tsx:100`, `src/components/charts/TriagemCharts.tsx:350`, `src/components/analytics/abc/ABCCharts.tsx:124`, `src/components/analytics/abc/ABCCharts.tsx:75`, `src/components/admin/telemetry/TelemetryCharts.tsx:217`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:118`, `src/pages/RelatorioFornecedores.tsx:56`, `src/components/kpis-page/KPICharts.tsx:46`, `src/pages/Relatorios.tsx:566` (13 eixos em 9 arquivos vivos, mais 2 cortes de nome feitos no dado (ABCCharts:75 e RelatorioFornecedores:56))
- Mudança:
  - src/components/charts/chartStyles.ts: acrescentar no fim `export const formatarEixo = (v: number) => new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(v);` e `export const encurtarRotulo = (n: string) => (n.length > 16 ? `${n.slice(0, 15)}…` : n);` (B3, B5). Importar nos arquivos abaixo com `import { ... } from "@/components/charts/chartStyles"`.
  - src/components/dashboard/DashboardCharts.tsx:91: `<div className="h-64">` -> `<div style={{ height: Math.max(256, ocupacaoPP.length * 28) }}>`; :96: `width={50}` -> `width={120} interval={0} tick={{ fontSize: 12 }} tickFormatter={encurtarRotulo}`; :143: `<YAxis />` -> `<YAxis width={48} tick={{ fontSize: 12 }} tickFormatter={formatarEixo} />` (A2, B5).
  - src/components/kpis-page/KPICharts.tsx:46, 93 e 115: `<YAxis />` -> `<YAxis width={48} tick={{ fontSize: 12 }} tickFormatter={formatarEixo} />` (A2, B5).
  - src/features/analytics/pages/RealtimeDashboardPage.tsx:361: acrescentar `width={48} tickFormatter={formatarEixo}` ao `<YAxis` (B5).
  - src/components/produtividade/ProdutividadeCharts.tsx:60: acrescentar `width={48} tickFormatter={formatarEixo}`; :100: `width={60}` -> `width={96}`; :101: `tick={{ fill: "hsl(var(--muted-foreground))" }}` -> `tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}` (A2).
  - src/components/analytics/abc/ABCCharts.tsx:75: `p.sku.substring(0, 8)` -> `p.sku`; :123: acrescentar `minTickGap={8} tickFormatter={encurtarRotulo}` ao `<XAxis`; :124: `<YAxis yAxisId="left" />` -> `<YAxis yAxisId="left" width={56} tick={{ fontSize: 12 }} tickFormatter={formatarEixo} />` (A2, B5).
  - src/components/admin/telemetry/TelemetryCharts.tsx:217: `unit="ms"` -> `width={56} tickFormatter={(v: number) => (v >= 1000 ? `${formatarEixo(v / 1000)} s`:`${v} ms`)}` (B5).
  - src/components/charts/TriagemCharts.tsx:350: `margin={{ left: -20, right: 20 }}` -> `margin={{ left: 0, right: 20 }}`; :358: acrescentar `width={80}` ao `<YAxis` (A2).
  - src/pages/RelatorioFornecedores.tsx:56: `f.nome.substring(0, 12)` -> `f.nome` (B5).
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx:118: `width={80}` -> `width={120} tick={{ fontSize: 12 }} tickFormatter={encurtarRotulo}` (A2).
  - src/pages/Relatorios.tsx:566: acrescentar `width={48} tickFormatter={formatarEixo}` ao `<YAxis`; :562: acrescentar `minTickGap={16}` ao `<XAxis` (B5).
  - Não mudar cor de eixo, legenda ou dica: isso é da E065.
- Arquivos: `src/components/charts/chartStyles.ts`, `src/components/dashboard/DashboardCharts.tsx`, `src/components/kpis-page/KPICharts.tsx`, `src/features/analytics/pages/RealtimeDashboardPage.tsx`, `src/components/produtividade/ProdutividadeCharts.tsx`, `src/components/analytics/abc/ABCCharts.tsx`, `src/components/admin/telemetry/TelemetryCharts.tsx`, `src/components/charts/TriagemCharts.tsx`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/Relatorios.tsx`
- Aceite:
  - Nenhum eixo citado mantém a largura curta ou o número sem formato.: `grep -hE '(<YAxis />|type="category" width=\{(50|80)\}|width=\{60\}|left: -20|unit="ms"|<YAxis yAxisId="left" />)' src/components/dashboard/DashboardCharts.tsx src/components/kpis-page/KPICharts.tsx src/components/produtividade/ProdutividadeCharts.tsx src/components/analytics/abc/ABCCharts.tsx src/components/admin/telemetry/TelemetryCharts.tsx src/components/charts/TriagemCharts.tsx src/components/fornecedores/FornecedoresVisaoGeral.tsx | wc -l` → 0 (hoje 10)
  - O nome não é mais cortado sem reticências no dado.: `grep -hE '(sku|nome)\.substring\(0, (8|12)\)' src/components/analytics/abc/ABCCharts.tsx src/pages/RelatorioFornecedores.tsx | wc -l` → 0 (hoje 2)
  - O formato compacto existe em um lugar só.: `grep -hE 'export const (formatarEixo|encurtarRotulo)' src/components/charts/chartStyles.ts | wc -l` → 2 (hoje 0)
  - Os 8 eixos de quantidade usam o formato compacto.: `grep -hoF 'tickFormatter={formatarEixo}' src/components/dashboard/DashboardCharts.tsx src/components/kpis-page/KPICharts.tsx src/features/analytics/pages/RealtimeDashboardPage.tsx src/components/produtividade/ProdutividadeCharts.tsx src/components/analytics/abc/ABCCharts.tsx src/pages/Relatorios.tsx | wc -l` → 8 (hoje 0)
  - Em 375 e 1366 px, com valores acima de 1 milhão e nomes de 30 letras, no painel, em /dashboard-realtime, /produtividade, /curva-abc e /fornecedores: nenhum rótulo de eixo aparece sem o começo ou por cima de outro.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E025 — Fazer toda janela caber na tela e rolar por dentro

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A caixa base das janelas não tem altura máxima nem rolagem e ocupa 100% da largura no celular. Janela comprida passa do topo e do pé da tela, sem como chegar aos botões. Conteúdo largo empurra a caixa para fora. O painel lateral tem o mesmo defeito, e os botões do rodapé ficam colados quando empilham.
- Usuário percebe: Toda janela aparece inteira, com uma folga nas bordas do celular. O que não couber rola por dentro da janela, e os botões do pé ficam separados.
- Evidência: `src/components/ui/dialog.tsx:39`, `src/components/ui/dialog.tsx:55`, `src/components/ui/dialog.tsx:61`, `src/components/ui/sheet.tsx:32`, `src/components/ui/sheet.tsx:39`, `src/components/ui/sheet.tsx:41`, `src/components/ui/sheet.tsx:79`, `src/components/ui/alert-dialog.tsx:37`, `src/components/ui/alert-dialog.tsx:53`, `src/components/ui/alert-dialog.tsx:97` (69 janelas \<DialogContent> em telas vivas, 53 delas sem altura máxima própria; mais 16 confirmações e 4 painéis laterais. A correção fica em 3 componentes base)
- Mudança:
  - src/components/ui/dialog.tsx:39: `grid w-full max-w-lg` -> `grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto` (PADRAO-ALVO A10).
  - src/components/ui/dialog.tsx:39: `sm:rounded-lg` -> `rounded-lg` (PADRAO-ALVO A6 e A10). O canto definitivo vem na E062.
  - src/components/ui/dialog.tsx:55: `space-y-1.5 text-center sm:text-left` -> `space-y-1.5 pr-8 text-left`, para o título não passar por baixo do X (PADRAO-ALVO A10).
  - src/components/ui/dialog.tsx:61: `flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2` -> `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` (PADRAO-ALVO A4).
  - src/components/ui/alert-dialog.tsx:37: `grid w-full max-w-lg` -> `grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto`; `sm:rounded-lg` -> `rounded-lg` (PADRAO-ALVO A6 e A10).
  - src/components/ui/alert-dialog.tsx:53: `flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2` -> `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` (PADRAO-ALVO A4).
  - src/components/ui/alert-dialog.tsx:97: `cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className)` -> `cn(buttonVariants({ variant: "outline" }), className)` (PADRAO-ALVO A4).
  - src/components/ui/sheet.tsx:32: `fixed z-50 gap-4 bg-background p-6` -> `fixed z-50 gap-4 overflow-y-auto bg-background p-6` (PADRAO-ALVO A10).
  - src/components/ui/sheet.tsx:39: `h-full w-3/4 border-r` -> `h-full w-3/4 max-w-full border-r` (PADRAO-ALVO A5).
  - src/components/ui/sheet.tsx:41: `h-full w-3/4  border-l` -> `h-full w-3/4 max-w-full border-l` (PADRAO-ALVO A5).
  - src/components/ui/sheet.tsx:79: `flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2` -> `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end` (PADRAO-ALVO A4).
  - Não mexer em nenhum \<DialogContent> das telas: as larguras e o rodapé fixo são da E062.
- Arquivos: `src/components/ui/dialog.tsx`, `src/components/ui/alert-dialog.tsx`, `src/components/ui/sheet.tsx`
- Aceite:
  - As duas caixas centrais têm altura máxima, margem lateral e rolagem.: `grep -hF 'grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto' src/components/ui/dialog.tsx src/components/ui/alert-dialog.tsx | wc -l` → 2 (hoje 0)
  - Nenhum rodapé base usa o espaçamento que some ao empilhar.: `grep -hF 'sm:justify-end sm:space-x-2' src/components/ui/dialog.tsx src/components/ui/alert-dialog.tsx src/components/ui/sheet.tsx | wc -l` → 0 (hoje 3)
  - O painel lateral rola por dentro.: `grep -F 'overflow-y-auto' src/components/ui/sheet.tsx | wc -l` → 1 (hoje 0)
  - Em 375 x 667, abrir Nova Movimentação, Novo Pedido e o filtro do Estoque: há 16 px livres de cada lado das janelas centrais, nada passa da tela, e rolando dentro da janela chega-se ao último botão.
  - Em 1366 x 768, a busca por comando (Ctrl+K) e Importar NF continuam com o tamanho e a rolagem de hoje.
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E026 — Trazer de volta à tela os botões de assinatura, romaneio, pedido e troca no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 375 px, linhas de botões e campos que não quebram passam da borda da janela. O Confirmar da assinatura, o Entregue e o Recusado do romaneio, a lixeira do item do pedido e as ações da troca ficam cortados.
- Usuário percebe: No celular, os botões de confirmar, entregar, recusar, remover e avançar aparecem inteiros, sem arrastar a janela para o lado.
- Evidência: `src/components/conferencia/AssinaturaDigital.tsx:146`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:159`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:160`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:171`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:172`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:175`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:198`, `src/pages/orders/OrdersPage.tsx:423`, `src/pages/orders/OrdersPage.tsx:431`, `src/pages/orders/OrdersPage.tsx:440`, `src/components/trocas-page/DetalheRegistroDialog.tsx:172`, `src/components/trocas-page/DetalheRegistroDialog.tsx:295`, `src/components/trocas-page/DetalheRegistroDialog.tsx:297`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:43` (5 janelas com botão ou campo cortado em 375 px: Assinatura, Romaneio, Novo Pedido, Detalhe da troca e Detalhe da posição. São 13 trechos a trocar e 1 a acrescentar)
- Mudança:
  - src/components/conferencia/AssinaturaDigital.tsx:146: `flex gap-2` -> `flex flex-wrap gap-2` (PADRAO-ALVO A5).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:159 e :160: `<TableHead>` -> `<TableHead className="hidden sm:table-cell">` em Endereço e Volumes (PADRAO-ALVO A5).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:172: `max-w-[200px] truncate text-sm text-muted-foreground` -> `hidden max-w-[200px] truncate text-sm text-muted-foreground sm:table-cell` (PADRAO-ALVO A5).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:175: `<TableCell>{item.quantidade}</TableCell>` -> `<TableCell className="hidden sm:table-cell">{item.quantidade}</TableCell>` (PADRAO-ALVO A5).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:171: `{item.cliente}` -> `{item.cliente}<span className="block text-xs font-normal break-words text-muted-foreground sm:hidden">{item.endereco_entrega} · {item.quantidade} vol.</span>`, para o endereço e os volumes não sumirem no celular (PADRAO-ALVO A5).
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:198: `flex gap-1` -> `flex flex-col gap-2 sm:flex-row` (PADRAO-ALVO A4 e A5).
  - src/pages/orders/OrdersPage.tsx:423: `flex-1` -> `min-w-0 flex-1` (PADRAO-ALVO A5).
  - src/pages/orders/OrdersPage.tsx:431: `w-24` -> `w-20 shrink-0` (PADRAO-ALVO A5).
  - src/pages/orders/OrdersPage.tsx:440: acrescentar `className="shrink-0"` ao botão da lixeira (PADRAO-ALVO A8).
  - src/components/trocas-page/DetalheRegistroDialog.tsx:172: `flex items-center gap-2` -> `flex items-center gap-2 overflow-x-auto py-1` (PADRAO-ALVO A5).
  - src/components/trocas-page/DetalheRegistroDialog.tsx:295: `flex items-center justify-between border-t pt-4` -> `flex flex-wrap items-center justify-between gap-2 border-t pt-4`; :297: `flex gap-2` -> `flex flex-wrap gap-2` (PADRAO-ALVO A5).
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:43: `flex gap-2 pt-2` -> `flex flex-wrap gap-2 pt-2` (PADRAO-ALVO A5).
- Arquivos: `src/components/conferencia/AssinaturaDigital.tsx`, `src/components/romaneios/RomaneioDetalhesDialog.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/components/trocas-page/DetalheRegistroDialog.tsx`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`
- Aceite:
  - No romaneio, endereço e volumes saem das colunas no celular (2 cabeçalhos e 2 células).: `grep -F 'sm:table-cell' src/components/romaneios/RomaneioDetalhesDialog.tsx | wc -l` → 4 (hoje 0)
  - As linhas de botão da assinatura, da troca e da posição quebram.: `grep -hF 'flex flex-wrap' src/components/conferencia/AssinaturaDigital.tsx src/components/trocas-page/DetalheRegistroDialog.tsx src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx | wc -l` → 4 (hoje 0)
  - O campo de produto do pedido pode encolher.: `grep -F 'className="min-w-0 flex-1"' src/pages/orders/OrdersPage.tsx | wc -l` → 1 (hoje 0)
  - Em 375 x 667: assinar uma conferência e ver Confirmar inteiro; abrir um romaneio em trânsito e ver Entregue e Recusado inteiros, com o endereço abaixo do cliente.
  - Em 375 x 667: adicionar um item no Novo Pedido e ver a lixeira inteira; abrir uma troca aprovada e ver Avançar, Recusar, Gerar crédito e Fechar inteiros.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E014, E025
- Status: [ ]

#### E027 — Impedir que as listas de opções passem da largura da tela

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A lista dos seletores não tem largura máxima. Um nome de produto comprido alarga a lista até sair da tela. A busca de produto usa uma forma de largura que o Tailwind 4 não aceita, então ignora a largura do campo. As Notificações abrem com 384 px em tela de 375.
- Usuário percebe: As listas abrem dentro da tela. Nomes compridos quebram em duas linhas, em vez de sumirem na borda.
- Evidência: `src/components/ui/select.tsx:69`, `src/components/common/ProdutoSearchSelect.tsx:105`, `src/components/common/ProdutoSearchSelect.tsx:129`, `src/components/notifications/NotificationCenter.tsx:125` (3 componentes: o seletor base, a busca de produto e o sino de notificações. É o único uso da forma antiga `w-[--` no projeto)
- Mudança:
  - src/components/ui/select.tsx:69: `max-h-96 min-w-32 overflow-hidden` -> `max-h-96 max-w-(--radix-select-content-available-width) min-w-32 overflow-hidden` (PADRAO-ALVO A5).
  - src/components/common/ProdutoSearchSelect.tsx:105: `w-[--radix-popover-trigger-width] min-w-[18rem] p-0` -> `w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] min-w-[18rem] p-0` (PADRAO-ALVO A5).
  - src/components/common/ProdutoSearchSelect.tsx:129: `truncate` -> `line-clamp-2` (PADRAO-ALVO A5).
  - src/components/notifications/NotificationCenter.tsx:125: `w-96 overflow-hidden` -> `w-96 max-w-[calc(100vw-2rem)] overflow-hidden` (PADRAO-ALVO A5).
- Arquivos: `src/components/ui/select.tsx`, `src/components/common/ProdutoSearchSelect.tsx`, `src/components/notifications/NotificationCenter.tsx`
- Aceite:
  - A lista do seletor respeita o espaço disponível.: `grep -F 'max-w-(--radix-select-content-available-width)' src/components/ui/select.tsx | wc -l` → 1 (hoje 0)
  - A forma de largura inválida some do projeto.: `grep -rnF 'w-[--' src --include=*.tsx | wc -l` → 0 (hoje 1)
  - Busca de produto e notificações têm largura máxima pela tela.: `grep -hF 'max-w-[calc(100vw-2rem)]' src/components/common/ProdutoSearchSelect.tsx src/components/notifications/NotificationCenter.tsx | wc -l` → 2 (hoje 0)
  - Em 375 px, abrir o seletor de produto do Novo Recebimento com um nome de 60 letras: a lista fica dentro da tela e o nome quebra. O mesmo na busca de produto do Novo Pedido e no sino.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

### Onda 2 — Fundação

#### E028 — Criar os oito papéis de texto no CSS

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: Não existe papel de texto no sistema: cada tela escolhe tamanho, peso e espaçamento por conta própria. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Sozinha, esta etapa não muda nenhuma tela. Ela cria os tamanhos de texto que as etapas seguintes aplicam, para título, número e rótulo terem sempre a mesma cara.
- Evidência: `src/index.css:535`, `src/index.css:541`, `src/index.css:547`, `src/index.css:553`, `src/index.css:557`, `src/components/ui/card.tsx:30`, `src/components/templates/BasePageTemplate.tsx:53` (0 papéis de texto definidos hoje; 4 estilos de título na base do CSS (h1 a h4) e 3 classes de texto sem uso)
- Mudança:
  - src/index.css, logo depois do bloco `@utility gradient-text` (linhas 231 a 237): acrescentar os oito blocos abaixo, com estes valores exatos (PADRAO-ALVO A2)
  - `@utility texto-apoio { font-size: 0.75rem; line-height: 1rem; font-weight: 500; }` (12/16)
  - `@utility texto-corpo { font-size: 0.875rem; line-height: 1.25rem; font-weight: 400; }` (14/20)
  - `@utility texto-rotulo { font-size: 0.875rem; line-height: 1.25rem; font-weight: 500; }` (14/20)
  - `@utility titulo-card { font-size: 1rem; line-height: 1.5rem; font-weight: 600; }` (16/24)
  - `@utility titulo-secao { font-size: 1.125rem; line-height: 1.5rem; font-weight: 600; letter-spacing: -0.01em; }` (18/24)
  - `@utility titulo-pagina { font-size: 1.5rem; line-height: 2rem; font-weight: 700; letter-spacing: -0.01em; }` (24/32)
  - `@utility numero-destaque { font-size: 1.5rem; line-height: 2rem; font-weight: 700; font-variant-numeric: tabular-nums; }` (24/32)
  - `@utility titulo-vitrine { font-size: 2.25rem; line-height: 2.75rem; font-weight: 700; letter-spacing: -0.02em; }` (36/44)
  - Nenhum arquivo .tsx muda nesta etapa. Papel não define cor: a cor continua em classe própria, como `text-muted-foreground` (PADRAO-ALVO A2)
- Arquivos: `src/index.css`
- Aceite:
  - Os oito papéis existem no CSS: `grep -oE -e '@utility (texto-apoio|texto-corpo|texto-rotulo|titulo-card|titulo-secao|titulo-pagina|numero-destaque|titulo-vitrine) ' src/index.css | wc -l` → 8 (hoje 0)
  - `npm run build` termina sem erro e as telas /dashboard e /recebimento em 1366 px ficam iguais às de antes
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E029 — Ajustar o vermelho e o azul de estado até passarem no contraste

- Onda: 2 Fundação
- Tipo: Correção
- Problema: O vermelho de erro no tema escuro (contraste 3,88) e o azul de informação no tema claro (3,64) ficam abaixo do mínimo de 4,5 para texto.
- Usuário percebe: Mensagens de erro no tema escuro e avisos azuis no tema claro ficam mais fáceis de ler, sem mudar de cor.
- Evidência: `src/index.css:481`, `src/index.css:418`, `src/index.css:400`, `src/index.css:482`, `src/index.css:74`, `src/components/ui/badge.tsx:15`, `src/components/ui/button.tsx:14`, `src/components/layout/sidebar/SidebarNavButton.tsx:104` (3 valores a trocar e 2 a criar no CSS; `text-destructive` aparece 247 vezes em 136 arquivos vivos, todos corrigidos pelo token)
- Mudança:
  - src/index.css:400 (tema claro) `--destructive: 0 72% 51%;` -> `--destructive: 0 72% 42%;` (PADRAO-ALVO B1, contraste 6,47)
  - src/index.css:418 (tema claro) `--info: 217 91% 60%;` -> `--info: 217 85% 45%;` (PADRAO-ALVO B1, contraste 5,99)
  - src/index.css:481 (tema escuro) `--destructive: 0 72% 51%;` -> `--destructive: 0 80% 68%;` (PADRAO-ALVO B1)
  - src/index.css:482 (tema escuro) `--destructive-foreground: 0 0% 100%;` -> `--destructive-foreground: 220 25% 5%;` (PADRAO-ALVO B1, contraste 6,56 sobre o novo vermelho)
  - src/index.css, bloco `.dark`, logo depois de `--warning: 38 92% 50%;` (linha 476): acrescentar `--info: 217 91% 65%;` (PADRAO-ALVO B1; hoje o escuro herda o valor do claro)
  - Nenhum arquivo .tsx muda: botão, selo e contador já usam `text-destructive-foreground`
- Arquivos: `src/index.css`
- Aceite:
  - Nenhum dos três valores antigos no CSS: `grep -oE -e '--destructive: 0 72% 51%;|--info: 217 91% 60%;' src/index.css | wc -l` → 0 (hoje 3)
  - O tema escuro tem azul próprio: `grep -oE -e '--info: 217 91% 65%;' src/index.css | wc -l` → 1 (hoje 0)
  - No tema escuro, em 375 px, o botão Excluir da janela de confirmação aparece em vermelho claro com letra escura legível
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E030 — Tornar legível o texto sobre verde, amarelo e azul no tema escuro

- Onda: 2 Fundação
- Tipo: Correção
- Problema: No tema escuro, o texto sobre verde, amarelo e azul continua branco, com contraste de 2,59, 2,13 e 3,05. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: No tema escuro, selos e botões verdes, amarelos e azuis passam a ter letra escura, que se lê de longe.
- Evidência: `src/index.css:475`, `src/index.css:476`, `src/index.css:413`, `src/index.css:416`, `src/index.css:419`, `src/features/quality/pages/DashboardTriador.tsx:600`, `src/components/gamificacao/DesafiosDiarios.tsx:82`, `src/components/trocas/WorkflowProgress.tsx:46`, `src/pages/ModoOffline.tsx:307`, `src/pages/ModoOffline.tsx:292`, `src/pages/quality/QualityPage.tsx:140` (3 tokens sem valor no tema escuro; 5 classes com branco fixo sobre cor de estado (3 em tela viva, 2 em componente sem uso) e 2 linhas de ModoOffline com a cor errada para o fundo)
- Mudança:
  - src/index.css, bloco `.dark`, depois das linhas de `--success`, `--warning` e `--info`: acrescentar `--success-foreground: 220 25% 5%;`, `--warning-foreground: 220 25% 5%;` e `--info-foreground: 220 25% 5%;` (PADRAO-ALVO B1; contrastes 7,55, 9,18 e 6,43)
  - src/components/trocas/WorkflowProgress.tsx:46 `bg-success text-white` -> `bg-success text-success-foreground` (PADRAO-ALVO B1)
  - src/components/trocas/WorkflowProgress.tsx:47 `bg-primary text-white` -> `bg-primary text-primary-foreground` (PADRAO-ALVO B1)
  - src/components/navigation/Stepper.tsx:25 e src/components/navigation/Steps.tsx:40 `bg-primary text-white` -> `bg-primary text-primary-foreground` (PADRAO-ALVO B1)
  - src/pages/ModoOffline.tsx:307 `hover:bg-warning hover:text-white` -> `hover:bg-warning hover:text-warning-foreground` (PADRAO-ALVO B1)
  - src/pages/ModoOffline.tsx:292 `text-warning-foreground` -> `text-foreground`, porque o texto está sobre um cartão quase transparente e não sobre amarelo cheio (PADRAO-ALVO B1)
  - src/pages/ModoOffline.tsx:295 `text-warning-foreground/70` -> `text-muted-foreground` (PADRAO-ALVO B1)
- Arquivos: `src/index.css`, `src/components/trocas/WorkflowProgress.tsx`, `src/components/navigation/Stepper.tsx`, `src/components/navigation/Steps.tsx`, `src/pages/ModoOffline.tsx`
- Aceite:
  - O tema escuro define a cor do texto sobre verde, amarelo e azul: `grep -oE -e '--(success|warning|info)-foreground: 220 25% 5%;' src/index.css | wc -l` → 3 (hoje 0)
  - Nenhum branco fixo sobre cor de estado: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts -e 'bg-(success|primary|warning) (text-white|hover:text-white)' src | wc -l` → 0 (hoje 5)
  - Em /modo-offline com operação pendente, 375 px, o texto Operações Pendentes se lê nos dois temas
- Impacto: A · Esforço: P · Risco: B
- Depende de: E029
- Status: [ ]

#### E031 — Dar contorno visível aos campos de formulário

- Onda: 2 Fundação
- Tipo: Correção
- Problema: O contorno dos campos tem contraste de cerca de 1,2 sobre o fundo, quando o mínimo para um controle é 3, e 15 campos ainda o enfraquecem por conta própria. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Dá para ver onde começa e termina cada campo, em tela clara e escura, sem precisar passar o mouse. O interruptor desligado também fica visível. Os botões secundários com contorno ganham a mesma linha mais visível.
- Evidência: `src/index.css:404`, `src/index.css:485`, `src/components/ui/input.tsx:11`, `src/components/ui/select.tsx:20`, `src/components/ui/textarea.tsx:12`, `src/components/ui/switch.tsx:12`, `src/features/inventory/pages/EstoquePage.tsx:535`, `src/features/receiving/pages/RecebimentoPage.tsx:273`, `src/features/quality/pages/TriagemPage.tsx:760`, `src/pages/inventory/StockMovementsPage.tsx:161`, `src/pages/profile/ProfilePage.tsx:349`, `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx:61` (2 valores no CSS; 15 campos com contorno enfraquecido na própria tela, em 8 arquivos)
- Mudança:
  - src/index.css:404 (tema claro) `--input: 220 13% 91%;` -> `--input: 220 13% 55%;` (PADRAO-ALVO B1, contraste 3,60 sobre o card)
  - src/index.css:485 (tema escuro) `--input: 220 20% 14%;` -> `--input: 220 10% 42%;` (PADRAO-ALVO B1, contraste 3,31 sobre o card)
  - Retirar só a classe `border-border/20` destes campos: src/features/inventory/pages/EstoquePage.tsx:535; src/features/quality/pages/TriagemPage.tsx:760 e :774; src/features/receiving/pages/RecebimentoPage.tsx:273; src/pages/profile/ProfilePage.tsx:366; src/components/layout/header/FilialSwitcher.tsx:37; src/components/layout/header/TenantSwitcher.tsx:31 (PADRAO-ALVO B1)
  - Retirar só a classe `border-border/40` destes campos: src/pages/inventory/StockMovementsPage.tsx:161, :169 e :186; src/pages/profile/ProfilePage.tsx:349; src/features/quality/components/formulario/ResultadoInspecaoCard.tsx:143 (PADRAO-ALVO B1)
  - src/features/quality/components/formulario/ResultadoInspecaoCard.tsx:61 `border-success/20` -> `border-success`; :81 `border-primary/20` -> `border-primary`; :102 `border-destructive/20` -> `border-destructive` (PADRAO-ALVO B1)
  - `--border` não muda: divisória e borda de card continuam claras. O botão `outline` sem cor de borda própria usa o mesmo `--input` (src/components/ui/button.tsx) e escurece junto; os que têm `border-border/40` ficam como estão
- Arquivos: `src/index.css`, `src/features/inventory/pages/EstoquePage.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/features/receiving/pages/RecebimentoPage.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx`, `src/components/layout/header/FilialSwitcher.tsx`, `src/components/layout/header/TenantSwitcher.tsx`
- Aceite:
  - Os dois valores antigos saíram do CSS: `grep -oE -e '--input: 220 (13% 91%|20% 14%);' src/index.css | wc -l` → 0 (hoje 2)
  - Nenhum campo enfraquece o próprio contorno: `grep -rPzoh --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts '<(Input|SelectTrigger|Textarea)\b[^<]*?border-(border|success|primary|destructive)/[0-9]+' src | tr '\0\n' '\n ' | wc -l` → 0 (hoje 15)
  - Em /inventory/movements, 1366 px, tema claro, sem foco: a busca e os dois seletores mostram contorno cinza contínuo
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E032 — Trocar o realce laranja dos menus e botões secundários por cinza neutro

- Onda: 2 Fundação
- Tipo: Ajuste
- Problema: O realce ao passar o mouse (`--accent`) tem o mesmo valor da cor principal, então item de menu e botão secundário ficam laranja cheio como se fossem a ação principal.
- Usuário percebe: Ao passar o mouse em um menu ou botão secundário, ele fica cinza claro. Laranja cheio volta a significar só a ação principal da tela.
- Evidência: `src/index.css:397`, `src/index.css:478`, `src/components/ui/button.tsx:15`, `src/components/ui/button.tsx:17`, `src/components/ui/button.tsx:13`, `src/components/ui/dropdown-menu.tsx:82`, `src/components/ui/select.tsx:112`, `src/components/ui/command.tsx:115`, `src/components/notifications/NotificationCenter.tsx:54`, `src/pages/Etiquetas.tsx:368`, `src/features/dashboard/components/IndexHero.tsx:105`, `src/features/quality/pages/DashboardTriador.tsx:675` (`--accent` igual à primária nos 2 temas; `bg-accent` 28 vezes em código vivo; 5 realces de botão principal feitos com transparência, fora o do selo)
- Mudança:
  - src/index.css:397 `--accent: 24 90% 37%;` -> `--accent: 220 14% 96%;` e :398 `--accent-foreground: 0 0% 100%;` -> `--accent-foreground: 220 25% 10%;` (PADRAO-ALVO B1; o texto precisa mudar junto, senão fica branco sobre cinza claro)
  - src/index.css:478 `--accent: 24 95% 53%;` -> `--accent: 220 25% 12%;` e :479 `--accent-foreground: 220 25% 5%;` -> `--accent-foreground: 220 10% 95%;` (PADRAO-ALVO B1)
  - src/index.css, `:root`: acrescentar `--primary-hover: 24 90% 32%;` depois de `--accent-foreground`. Bloco `.dark`: acrescentar `--primary-hover: 24 95% 58%;` no mesmo lugar (PADRAO-ALVO A8 e B1; contrastes 6,56 e 7,62)
  - src/index.css, `@theme`, depois de `--color-primary` (linha 37): acrescentar `--color-primary-hover: hsl(var(--primary-hover));` (PADRAO-ALVO A8)
  - src/components/ui/button.tsx:13, src/features/dashboard/components/IndexHero.tsx:105, src/features/quality/components/formulario/TriagemHeaderCard.tsx:189 e src/features/quality/pages/DashboardTriador.tsx:675: `hover:bg-primary/90` -> `hover:bg-primary-hover` (PADRAO-ALVO A8)
  - src/components/DataImporter.tsx:103 `hover:file:bg-primary/90` -> `hover:file:bg-primary-hover` (PADRAO-ALVO A8)
  - src/components/notifications/NotificationCenter.tsx:54 (não lida) `bg-accent/30` -> `bg-primary/5` (PADRAO-ALVO A8: o cinza a 30% não se distingue do card)
  - src/pages/Etiquetas.tsx:368 e :394 (linha escolhida) `bg-accent/30` -> `bg-primary/5` (PADRAO-ALVO A8)
  - src/components/gamificacao/StreakSystem.tsx:240 e src/components/gamificacao/placar/RankingItem.tsx:20 (marco atingido e pódio) `bg-accent/50` -> `bg-primary/5` (PADRAO-ALVO A8)
  - Os demais usos de `bg-accent` não mudam de classe: ficam cinza pelo token. O selo (src/components/ui/badge.tsx:11) é da etapa E057
- Arquivos: `src/index.css`, `src/components/ui/button.tsx`, `src/features/dashboard/components/IndexHero.tsx`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/components/DataImporter.tsx`, `src/components/notifications/NotificationCenter.tsx`, `src/pages/Etiquetas.tsx`, `src/components/gamificacao/StreakSystem.tsx`, `src/components/gamificacao/placar/RankingItem.tsx`
- Aceite:
  - O realce não usa mais o laranja: `grep -oE -e '--accent: 24 [0-9]+% [0-9]+%;' src/index.css | wc -l` → 0 (hoje 2)
  - Nenhum botão principal usa transparência no realce: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=badge.tsx -e 'hover:(file:)?bg-primary/(80|90)' src | wc -l` → 0 (hoje 5)
  - Em 1366 px, com o menu do usuário aberto, o item sob o mouse fica cinza claro com letra escura no tema claro e cinza escuro com letra clara no tema escuro
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

#### E033 — Criar as cores de gráfico nos dois temas

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: As cores de gráfico existem só no tema escuro e ninguém as usa: os gráficos repetem cores escritas à mão que não mudam com o tema. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Os gráficos passam a usar as mesmas cores do resto do sistema, e a mesma situação tem a mesma cor em todos eles. No tema escuro as cores clareiam junto com a tela.
- Evidência: `src/index.css:501`, `src/components/charts/EstoqueCharts.tsx:29`, `src/components/charts/LotesCharts.tsx:24`, `src/components/charts/RecebimentoCharts.tsx:45`, `src/components/charts/RomaneiosCharts.tsx:18`, `src/components/charts/AlertasCharts.tsx:18`, `src/features/dashboard/hooks/useDashboard.ts:212`, `src/pages/Relatorios.tsx:69`, `src/components/kpis-page/KPICharts.tsx:142`, `src/components/kanban/constants.ts:45`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:45`, `src/hooks/useGestaoTarefasPage.ts:100` (6 variáveis de gráfico só no escuro com 0 usos; 98 linhas com cor escrita à mão em 23 arquivos vivos de gráfico, mais 1 em rgba no mapa de calor da tela Estoque)
- Mudança:
  - src/index.css:500 a 506: remover o comentário e os seis tokens `--chart-success`, `--chart-danger`, `--chart-warning`, `--chart-info`, `--chart-accent` e `--chart-neutral` (PADRAO-ALVO B3)
  - src/index.css, `:root`: acrescentar `--chart-1: 24 90% 37%;` `--chart-2: 217 85% 45%;` `--chart-3: 158 85% 24%;` `--chart-4: 42 95% 37%;` `--chart-5: 0 72% 42%;` `--chart-6: 220 10% 44%;` (PADRAO-ALVO B3, na ordem primária, info, sucesso, alerta, destrutiva, neutro)
  - src/index.css, bloco `.dark`: acrescentar `--chart-1: 24 95% 53%;` `--chart-2: 217 91% 65%;` `--chart-3: 160 84% 39%;` `--chart-4: 38 92% 50%;` `--chart-5: 0 80% 68%;` `--chart-6: 220 10% 56%;` (PADRAO-ALVO B3)
  - src/index.css, `@theme`, depois de `--color-info-foreground` (linha 75): acrescentar `--color-chart-1: hsl(var(--chart-1));` e o mesmo para 2, 3, 4, 5 e 6 (PADRAO-ALVO B3)
  - Trocar o texto da cor nos arquivos listados em "arquivos" (PADRAO-ALVO B3 e C2): `hsl(142, 76%, 36%)`, `#22c55e` e `#10B981` -> `hsl(var(--chart-3))`
  - `hsl(38, 92%, 50%)`, `hsl(45, 93%, 47%)` e `#f59e0b` -> `hsl(var(--chart-4))`; `hsl(0, 84%, 60%)` e `#ef4444` -> `hsl(var(--chart-5))` (PADRAO-ALVO B3)
  - `hsl(221, 83%, 53%)` e `#3b82f6` -> `hsl(var(--chart-2))`; `#6b7280` e `#94a3b8` -> `hsl(var(--chart-6))` (PADRAO-ALVO B3)
  - `hsl(262, 83%, 58%)`, `#8b5cf6` e `#8B5CF6` -> `hsl(var(--chart-1))`, porque o roxo sai e a primária não está em nenhum desses gráficos (PADRAO-ALVO B3)
  - Exceção em src/components/kanban/constants.ts, onde a cor principal já é da coluna Recebido: :45 `hsl(262, 83%, 58%)` -> `hsl(var(--chart-2))` e :46 `border-t-[hsl(262,83%,58%)]` -> `border-t-info` (PADRAO-ALVO B3)
  - src/features/inventory/components/MapaCalorOcupacao.tsx:88 `rgba(239, 68, 68, 0.2)` -> `hsl(var(--destructive) / 0.2)` (PADRAO-ALVO B1)
  - Ficam como estão: src/pages/Relatorios.tsx:289 (cabeçalho de PDF), logo do Google em Auth.tsx, assinatura, etiquetas, impressão, SEO, cor de categoria escolhida pelo usuário e as duas escalas de calor em src/components/ocupacao/types.ts:84-88 e src/features/inventory/components/EstoqueMapaTab.tsx:178-201 (PADRAO-ALVO B1, exceções)
- Arquivos: `src/index.css`, `src/components/admin/telemetry/TelemetryCharts.tsx`, `src/components/analytics/abc/ABCCharts.tsx`, `src/components/charts/AlertasCharts.tsx`, `src/components/charts/EstoqueCharts.tsx`, `src/components/charts/GamificacaoCharts.tsx`, `src/components/charts/LotesCharts.tsx`, `src/components/charts/MovimentacaoCharts.tsx`, `src/components/charts/OndasCharts.tsx`, `src/components/charts/RecebimentoCharts.tsx`, `src/components/charts/RomaneiosCharts.tsx`, `src/components/dashboard/DashboardCharts.tsx`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx`, `src/components/inventario/InventarioDashboardTab.tsx`, `src/components/kanban/constants.ts`, `src/components/kpis-page/KPICharts.tsx`, `src/components/produtividade/ProdutividadeCharts.tsx`, `src/components/trocas/TrocasCharts.tsx`, `src/features/dashboard/hooks/useDashboard.ts`, `src/features/inventory/components/MapaCalorOcupacao.tsx`, `src/hooks/useGestaoTarefasPage.ts`, `src/pages/DashboardTrocas.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/Relatorios.tsx`, `src/pages/admin/ObservabilidadePage.tsx`
- Aceite:
  - As seis cores existem nos dois temas: `grep -oE -e '--chart-[1-6]: [0-9]' src/index.css | wc -l` → 12 (hoje 0)
  - Nenhuma cor escrita à mão nos gráficos: `grep -rhE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=SEO.tsx --exclude=Assinatura*.tsx --exclude=GeradorEtiquetas.tsx --exclude=comprimirImagem.ts --exclude=print.ts --exclude=Auth.tsx --exclude=CategoriesPage.tsx --exclude=BrandingContent.tsx --exclude=types.ts --exclude=EstoqueMapaTab.tsx --exclude=use-export.ts --exclude=CalendarFull.tsx --exclude=Confetti.tsx --exclude=Gauge.tsx --exclude=Heatmap.tsx --exclude=Radar.tsx --exclude=RadialBar.tsx --exclude=Sankey.tsx --exclude=SimplePieChart.tsx --exclude=Sparkline.tsx 'hsl\([0-9]|#[0-9a-fA-F]{6}' src | grep -v fillStyle | wc -l` → 0 (hoje 98)
  - Em /kpis-operacionais e /relatorios, 1366 px, trocar o tema muda as cores das séries sem recarregar a página
- Impacto: M · Esforço: G · Risco: M
- Depende de: E029
- Status: [ ]

#### E034 — Fechar a escala de cantos em quatro valores

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: O CSS define cinco cantos com 2 a 4 px de diferença entre si (8, 10, 12, 16 e 20) e mais dois herdados do Tailwind (24 e 32). (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Botão, campo, aba e caixa interna passam a ter o mesmo arredondamento. A diferença é pequena em cada peça, e a tela fica mais arrumada no conjunto.
- Evidência: `src/index.css:78`, `src/index.css:80`, `src/index.css:77`, `src/index.css:79`, `src/index.css:81`, `src/index.css:179`, `src/components/ui/button.tsx:9`, `src/components/ui/input.tsx:11` (5 cantos no tema mais 2 herdados; em código vivo, rounded-xl 207 usos, rounded-md 66, rounded-3xl 15 e rounded-4xl 1)
- Mudança:
  - src/index.css:78 `--radius-md: calc(var(--radius) - 2px);` -> `--radius-md: var(--radius);` (12 px, igual a rounded-lg; PADRAO-ALVO A6)
  - src/index.css:80 `--radius-xl: calc(var(--radius) + 4px);` -> `--radius-xl: var(--radius);` (12 px; PADRAO-ALVO A6)
  - src/index.css, depois da linha 81: acrescentar `--radius-3xl: calc(var(--radius) + 8px);` e `--radius-4xl: calc(var(--radius) + 8px);` (20 px, igual a rounded-2xl; PADRAO-ALVO A6)
  - Não mudam: `--radius-sm` (8), `--radius-lg` (12), `--radius-2xl` (20) e `--radius: 0.75rem`
  - src/index.css:179, dentro de `glass-card`: `rounded-xl` -> `rounded-2xl`, porque é card (PADRAO-ALVO A6)
  - Não usar `--radius-*: initial`: isso apagaria a classe `rounded` sozinha, que ainda está em uso até a etapa E066
  - Nenhum arquivo .tsx muda. A etapa E066 troca os nomes md, xl, 3xl e 4xl e só então esses apelidos saem do CSS
- Arquivos: `src/index.css`
- Aceite:
  - Os dois cantos intermediários saíram: `grep -oE -e '--radius-(md|xl): calc' src/index.css | wc -l` → 0 (hoje 2)
  - Os dois cantos herdados foram fixados em 20 px: `grep -oE -e '--radius-(3|4)xl: calc\(var\(--radius\) \+ 8px\)' src/index.css | wc -l` → 2 (hoje 0)
  - Em /estoque, 1366 px, botão, campo de busca e seletor têm o mesmo arredondamento de 12 px
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E035 — Fechar a escala de sombras em três e retirar o brilho

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: O sistema mistura sete intensidades de sombra, brilho laranja em volta de botões e ícones e sombras coloridas, muitas delas em telas de trabalho.
- Usuário percebe: Some o halo laranja e colorido em volta de botões, ícones e barras. Sombra forte fica só em janelas e elementos que flutuam sobre a tela.
- Evidência: `src/index.css:91`, `src/index.css:242`, `src/index.css:277`, `src/index.css:185`, `src/pages/Armazenamento.tsx:307`, `src/features/quality/pages/FormularioTriagem.tsx:964`, `src/features/quality/pages/TriagemPage.tsx:813`, `src/features/quality/components/VolumeContagem.tsx:147`, `src/pages/Dashboard.tsx:148`, `src/components/notifications/NotificationCenter.tsx:125`, `src/components/organisms/layout/MobileNavItem.tsx:55`, `src/pages/auth/Login.tsx:88` (93 classes fora da escala em .tsx (27 xl e 2xl, 9 inner, 18 de brilho, 15 escritas à mão, 24 coloridas) e 14 linhas no CSS)
- Mudança:
  - src/index.css: remover as linhas 91 a 93 (`--shadow-glow-sm`, `--shadow-glow`, `--shadow-glow-lg`), a linha 87 (`--animate-glow-pulse`), o `@keyframes glow-pulse` (linha 129), o `@utility shadow-glow-sm` (342 a 344) e o `@utility sidebar-active-glow` (302 a 307), que ninguém usa (PADRAO-ALVO A6)
  - src/index.css:185, :216 e :276 `shadow-xl` -> `shadow-lg`; apagar o `box-shadow` colorido de `kpi-card` (217 a 219) e de `menu-button` (277) (PADRAO-ALVO A6)
  - src/index.css, `glow-button` (239 a 247): fica só `@apply relative overflow-hidden;`, sem `box-shadow` e sem o bloco `&:hover` (PADRAO-ALVO A6). A etapa E049 retira a classe dos botões
  - Menus e popovers: `shadow-2xl` -> `shadow-md` em LanguageSwitcher.tsx:26, UserMenu.tsx:66, NotificationCenter.tsx:125, ThemeToggle.tsx:25 e IndexHero.tsx:78; `shadow-xl` -> `shadow-md` em ui/chart.tsx:168 (PADRAO-ALVO A6)
  - Card dentro da página, `shadow-xl` ou `shadow-2xl` -> `shadow-xs`: ErrorBoundary.tsx:107, MapaCalorOcupacao.tsx:52, VolumeContagem.tsx:91, TriagemHeaderCard.tsx:47, TriagemPage.tsx:665, Romaneios.tsx:572 (`hover:shadow-xl` -> `hover:shadow-md`), ProfilePage.tsx:280 e :285 (PADRAO-ALVO A6)
  - Botão dentro da página, `shadow-xl` -> nenhuma classe: FormularioTriagem.tsx:964 e :977, Armazenamento.tsx:498 (PADRAO-ALVO A6)
  - Demais `shadow-xl` e `shadow-2xl`, que são janela ou elemento flutuante -> `shadow-lg`: OnboardingTour:107, ShortcutsHUD:55, ConquistaNotificacoes:220, MobileMenuDrawer:85, MobileNavigation:90, PerformanceHUD:49, FormularioTriagem:660, :951 e :1021; TriagemPage:813 só se a etapa E005 ainda não tiver retirado o botão (PADRAO-ALVO A6)
  - Todas as `shadow-inner` -> nenhuma classe (9 usos); todas as `shadow-glow`, `shadow-glow-sm`, `shadow-glow-lg` e `group-hover:` ou `hover:` delas -> nenhuma classe (18 usos) (PADRAO-ALVO A6 e C3)
  - Todas as sombras escritas à mão `shadow-[...]` e `drop-shadow-[...]` -> nenhuma classe, exceto src/components/organisms/layout/MobileNavigation.tsx:131, que vira `shadow-lg` por ser barra flutuante. A barra de src/pages/Armazenamento.tsx:456 é trocada na etapa E004; se ainda existir, vira `shadow-lg` (PADRAO-ALVO A6)
  - Todas as sombras coloridas (`shadow-primary/20`, `shadow-success/20`, `shadow-destructive/20`, `shadow-warning/5`, `shadow-orange-100`, `shadow-green-200` e variações com `hover:`) -> nenhuma classe; a `shadow-lg` ou `shadow-md` que acompanha a colorida sai junto, exceto em DesafiosDiarios:34, TriagemListItem:38, OperationalMonitorPage:79 e Armazenamento:307, que são card e ficam com `shadow-xs` (PADRAO-ALVO A6)
  - `drop-shadow-md` em GamificacaoLoja.tsx:255 não muda. A troca vale para todos os arquivos que o comando de busca lista, inclusive os que nenhuma tela usa hoje; testes ficam de fora
- Arquivos: `src/index.css`, busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts 'shadow-(xl|2xl|inner|glow(-sm|-lg)?|\[[^ "]*)|shadow-(primary|success|destructive|warning|orange|green)(/|-)[0-9]+' src`
- Aceite:
  - Nenhuma sombra fora da escala nas telas: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts -e 'shadow-(xl|2xl|inner|glow(-sm|-lg)?|\[[^ "]*)|shadow-(primary|success|destructive|warning|orange|green)(/|-)[0-9]+' src | wc -l` → 0 (hoje 93)
  - Nenhum brilho nem sombra extra no CSS, fora o anel de foco: `grep -E 'shadow-glow|shadow-xl|0 0 [0-9]+px hsl|0 8px' src/index.css | grep -v focus-ring | wc -l` → 0 (hoje 14)
  - Em /triagem/:id, 1366 px, o botão "Próxima Fase" não tem sombra nem halo laranja, parado e com o mouse em cima
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E036 — Criar a escala nomeada de camadas

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: A ordem de sobreposição é decidida por 10 números soltos, de 0 a 9999, e o cabeçalho usa o mesmo 50 das janelas. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Menus, avisos e barras fixas passam a se sobrepor sempre na mesma ordem: aviso por cima, depois janela, botão flutuante, navegação e cabeçalho.
- Evidência: `src/components/organisms/layout/Header.tsx:53`, `src/components/common/GlobalLoadingBar.tsx:60`, `src/components/common/ShortcutsHUD.tsx:44`, `src/components/common/OnboardingTour.tsx:100`, `src/components/layout/AppLayout.tsx:196`, `src/components/layout/AppLayout.tsx:175`, `src/components/organisms/layout/MobileNavigation.tsx:128`, `src/features/quality/pages/TriagemPage.tsx:809`, `src/features/quality/pages/FormularioTriagem.tsx:951`, `src/components/molecules/navigation/PersistentStepper.tsx:43`, `src/components/pwa/InstallPrompt.tsx:35`, `src/components/a11y/SkipLinks.tsx:58` (70 usos numéricos em código vivo, contando os componentes base; fora deles, 44 usos com número fora da escala nova e 13 com `z-50` mudam de nome)
- Mudança:
  - src/index.css, `@theme`, depois das linhas de `--radius-*`: acrescentar `--z-index-conteudo: 10;` `--z-index-fixo: 20;` `--z-index-cabecalho: 30;` `--z-index-navegacao: 40;` `--z-index-flutuante: 45;` `--z-index-aviso: 60;`. O Tailwind gera daí as classes `z-conteudo` a `z-aviso` (PADRAO-ALVO A7)
  - -> `z-aviso`: SkipLinks.tsx:58 (`z-100`), GlobalLoadingBar.tsx:60 (`z-9999`), UpdatePrompt.tsx:33 (`z-50`) (PADRAO-ALVO A7)
  - -> `z-50`, a camada das janelas: ShortcutsHUD.tsx:44 (`z-100`) e :53 (`z-101`), OnboardingTour.tsx:100 (`z-60`) e :101 (`z-61`), MobileMenuDrawer.tsx:67 (`z-40`). O fundo vem antes do painel no código, então a ordem se mantém (PADRAO-ALVO A7)
  - -> `z-flutuante`: OnboardingTour.tsx:88, InstallPrompt.tsx:35 e PerformanceHUD.tsx:17 (`z-45` depois das etapas E005 e E006); MobileNavigation.tsx:81, src/components/BulkActionsBar.tsx:45 e src/components/data/BulkActionsBar.tsx:68 (`z-50`); SystemHealthHUD.tsx:38 e ContextMenu.tsx:34 (`z-40`) (PADRAO-ALVO A7)
  - -> `z-navegacao`: AppLayout.tsx:175, MobileNavigation.tsx:67 e :128 (`z-40`), SimpleSidebar.tsx:15 (`z-50`), FormularioTriagem.tsx:951 e src/components/layout/ActionBar.tsx, criado na etapa E004 (`z-40` depois dela) (PADRAO-ALVO A7)
  - -> `z-cabecalho`: Header.tsx:53 (`z-30` depois da etapa E002) e Breadcrumbs.tsx:64 (`z-30`) (PADRAO-ALVO A7)
  - -> `z-fixo`: PersistentStepper.tsx:43, TriagemPage.tsx:748, FormularioTriagem.tsx:658 e Sortable.tsx:25 (`z-20` depois da etapa E004); Draggable.tsx:26 (`z-50` ao arrastar); SelectionToolbar.tsx:18, TriagemPage.tsx:465, Sidebar.tsx:103 e SidebarContent.tsx:79 (`z-20`); Posicoes.tsx:253 (`z-10`) (PADRAO-ALVO A7)
  - -> `z-conteudo`, todos os outros `z-10`, inclusive com `hover:` (RackView.tsx:147, EstoqueMapaTab.tsx:210) (PADRAO-ALVO A7)
  - src/components/auth/BrandingContent.tsx:20 `z-[-1]` -> `-z-1` (mesmo valor, sem colchete)
  - Ficam: `z-0`, `-z-10`, o `z-50` das janelas (PosicaoDetalhesDialog:43, MobileMenuDrawer:74, FormularioTriagem:1016, ConquistaNotificacoes:216, PhotoCapture, PrintPreview, LoadingOverlay, LoadingSpinner, Confetti, Fireworks, ContextMenu:18) e tudo em src/components/ui
  - As linhas AppLayout.tsx:196, Armazenamento.tsx:456 e TriagemPage.tsx:809 já saíram nas etapas E004 e E005 e não recebem mudança. Nunca pôr classe nomeada e número no mesmo elemento: `cn()` não desempata os dois
- Arquivos: `src/index.css`, busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude-dir=ui '[ ":`]z-(10|20|30|40|45|60|61|100|101|9999)' src`, `src/components/organisms/layout/Header.tsx`, `src/components/pwa/UpdatePrompt.tsx`, `src/components/pwa/InstallPrompt.tsx`, `src/components/telemetry/PerformanceHUD.tsx`, `src/components/BulkActionsBar.tsx`, `src/components/data/BulkActionsBar.tsx`, `src/components/layout/SimpleSidebar.tsx`, `src/components/dnd/Sortable.tsx`, `src/components/dnd/Draggable.tsx`, `src/components/auth/BrandingContent.tsx`
- Aceite:
  - As seis camadas existem no CSS: `grep -oE -e '--z-index-(conteudo|fixo|cabecalho|navegacao|flutuante|aviso): [0-9]+;' src/index.css | wc -l` → 6 (hoje 0)
  - Nenhum número solto fora dos componentes base: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude-dir=ui -e '[ ":`]z-(10|20|30|40|45|60|61|100|101|9999)' src | wc -l` → 0 (hoje 44)
  - Na tela Início, 375 px, com o convite "Fazer Tour" visível, abrir o menu lateral: o fundo escurecido cobre o convite, o cabeçalho e a barra inferior
- Impacto: M · Esforço: M · Risco: M
- Depende de: E002, E004, E005, E006
- Status: [ ]

#### E037 — Remover classes que não existem e tokens sem uso

- Onda: 2 Fundação
- Tipo: Correção
- Problema: Três classes escritas em quatro telas não existem no Tailwind, então a cor ou o tamanho pretendido não aparece. As cores do resumo de Relatórios são montadas na hora e só funcionam porque outra tela usa a mesma classe. O CSS ainda guarda 13 utilitários e 5 tokens que ninguém usa. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Os ícones do resumo de Relatórios passam a usar o mesmo verde, vermelho e azul das outras telas. O selo de aprovadas em Triagem ganha borda verde.
- Evidência: `src/pages/Relatorios.tsx:519`, `src/pages/Relatorios.tsx:520`, `src/features/quality/pages/TriagemPage.tsx:645`, `src/components/telemetry/PerformanceHUD.tsx:27`, `src/components/gamificacao/GamificacaoLoja.tsx:267`, `src/features/picking/pages/PickingPage.tsx:534`, `src/index.css:249`, `src/index.css:285`, `src/index.css:309`, `src/index.css:437`, `src/index.css:444`, `src/index.css:557` (4 usos de classe inexistente em 4 arquivos e 2 classes montadas na hora em 1; 13 blocos `@utility`, 3 classes de texto e 5 tokens (7 linhas) sem nenhum uso)
- Mudança:
  - src/pages/Relatorios.tsx:487, :494, :501 e :510: `color: "primary"` -> `color: "bg-primary/10 text-primary"`; `"green-500"` -> `"bg-success/10 text-success"`; `"red-500"` -> `"bg-destructive/10 text-destructive"`; `"blue-500"` -> `"bg-info/10 text-info"` (PADRAO-ALVO B1)
  - src/pages/Relatorios.tsx:519 ``className={`rounded-lg p-2 bg-${kpi.color}/10`}`` -> `className={cn("rounded-lg p-2", kpi.color)}`; :520 ``className={`h-5 w-5 text-${kpi.color}`}`` -> `className="h-5 w-5"` (PADRAO-ALVO B1; `cn` já está importado)
  - src/features/quality/pages/TriagemPage.tsx:645 `border-success-200` -> `border-success/40`, igual às linhas 599 e 622 (PADRAO-ALVO B1)
  - src/components/telemetry/PerformanceHUD.tsx:27 `bg-sidebar-background/90` -> `bg-sidebar/90` (PADRAO-ALVO B1)
  - src/components/gamificacao/GamificacaoLoja.tsx:267 `text-md` -> `text-base` (o título já aparece com 16 px, porque `text-md` apaga o tamanho padrão); src/features/picking/pages/PickingPage.tsx:534 `text-md` -> `text-base` (PADRAO-ALVO A2)
  - src/index.css: apagar os blocos `@utility` status-aguardando, status-ok, status-divergencia, status-triagem, list-item-card, position-livre, position-ocupado, position-reservado, position-bloqueado, ambient-bg, animate-bounce-subtle, gpu-accelerated e kpi-card, e o `@keyframes bounce-subtle` (linha 601)
  - src/index.css: apagar `--animate-slide-in-bottom` (86), o `@keyframes slide-in-bottom` (121) e as classes `.text-display`, `.text-caption` e `.text-overline` (557 a 570), substituídas pelos papéis de texto (PADRAO-ALVO A2)
  - src/index.css: apagar `--kpi-card`, `--kpi-icon-bg`, `--glow-primary` e `--glow-secondary` nos dois temas (linhas 437, 438, 444, 445, 497 e 498)
  - src/components/dashboard/KPICard.tsx:80 (componente que nenhuma tela usa): `group kpi-card relative` -> `group relative rounded-2xl`: borda, fundo e sombra já estão nas linhas 81 e 82 (PADRAO-ALVO A6)
  - components.json:7 `"config": "tailwind.config.ts"` -> `"config": ""`: o arquivo não existe e o Tailwind 4 não usa
  - Ficam: `content-auto` (usada pela etapa E001), `safe-area-top` e `safe-area-bottom` (barras fixas do celular), `shimmer`, `touch-friendly`, `animate-fade-in`, `menu-button` e `glass-card`
- Arquivos: `src/index.css`, `src/pages/Relatorios.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/components/telemetry/PerformanceHUD.tsx`, `src/components/gamificacao/GamificacaoLoja.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/components/dashboard/KPICard.tsx`, `components.json`
- Aceite:
  - Nenhuma classe inexistente ou montada na hora nas telas: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts -e 'bg-sidebar-background|border-success-200|\btext-md\b|(bg|text)-\$\{kpi\.color\}' src | wc -l` → 0 (hoje 6)
  - Nenhum utilitário sem uso no CSS: `grep -oE -e '@utility (status-|position-|list-item-card|ambient-bg|animate-bounce-subtle|gpu-accelerated|kpi-card)' src/index.css | wc -l` → 0 (hoje 13)
  - Nenhum token sem uso no CSS: `grep -oE -e '--(kpi-card|kpi-icon-bg|glow-primary|glow-secondary):' src/index.css | wc -l` → 0 (hoje 6)
  - Em /relatorios, 1366 px, tema claro, a cor dos ícones Entradas, Saídas e Média/Dia é igual à dos tokens `--success`, `--destructive` e `--info`
- Impacto: M · Esforço: P · Risco: B
- Depende de: E028, E035
- Status: [ ]

### Onda 3 — Fontes e proporções globais

#### E038 — Servir a fonte Inter pelo próprio site

- Onda: 3 Fontes e proporções globais
- Tipo: Correção
- Problema: O CSS pede a fonte Inter, mas nenhum arquivo dela é carregado: quem não tem a Inter instalada no aparelho vê a fonte padrão do sistema. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: O sistema passa a ter a mesma letra em todo computador, coletor e celular, inclusive sem internet. Hoje cada aparelho mostra uma letra diferente.
- Evidência: `src/index.css:89`, `src/index.css:522`, `src/index.css:529` (2 declarações da Inter no CSS e 0 arquivos de fonte em `public/`; 3 menções aos servidores de fonte do Google em `index.html` (linhas 37 e 67), nenhuma carrega fonte)
- Mudança:
  - Criar `public/fonts/inter-latin-wght-normal.woff2`, `public/fonts/inter-latin-ext-wght-normal.woff2` e `public/fonts/LICENSE-Inter.txt`, copiados dos arquivos `files/` e `LICENSE` do pacote npm `@fontsource-variable/inter` versão 5, baixado com `npm pack` em pasta temporária. O pacote não entra no `package.json` (PADRAO-ALVO A3)
  - src/index.css, antes do bloco `@theme`: acrescentar `@font-face { font-family: "Inter"; font-style: normal; font-weight: 100 900; font-display: swap; src: url("/fonts/inter-latin-wght-normal.woff2") format("woff2"); }` e um segundo igual com `inter-latin-ext-wght-normal.woff2`; em cada um, copiar o `unicode-range` do bloco correspondente do `index.css` do pacote (PADRAO-ALVO A3)
  - src/index.css:89 `--font-sans: Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif;` -> `--font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;` (PADRAO-ALVO A3)
  - src/index.css:522 a 527, `font-family` do `body` com cinco nomes -> `font-family: var(--font-sans);` (PADRAO-ALVO A3)
  - index.html:67, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />` -> `<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />` (PADRAO-ALVO A3)
  - index.html:37: retirar ` https://fonts.googleapis.com` de `style-src` e ` https://fonts.gstatic.com` de `font-src`; o resto da linha fica igual (PADRAO-ALVO A3)
  - `vite.config.ts:142` já guarda `woff2` para uso sem internet: não muda. A linha 529 (`font-feature-settings`) também não muda
- Arquivos: `src/index.css`, `index.html`, `public/fonts/inter-latin-wght-normal.woff2` (novo), `public/fonts/inter-latin-ext-wght-normal.woff2` (novo), `public/fonts/LICENSE-Inter.txt` (novo)
- Aceite:
  - Os dois arquivos da fonte estão no site: `find public -name 'inter-*.woff2' | wc -l` → 2 (hoje 0)
  - Nenhuma menção aos servidores de fonte do Google: `grep -oE -e 'fonts\.(googleapis|gstatic)\.com' index.html | wc -l` → 0 (hoje 3)
  - O CSS declara a fonte: `grep -oE -e '@font-face' src/index.css | wc -l` → 2 (hoje 0)
  - Em aparelho sem a Inter instalada, /auth/login em 375 px baixa `inter-latin-wght-normal.woff2` com status 200 e sem erro de política de segurança no console
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E039 — Fixar os títulos que hoje crescem com a largura da tela

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: O tamanho base de h1 e h2 sobe em telas acima de 768 px (30 para 36 e 24 para 30), então o mesmo título muda de tamanho só por alargar a janela. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: O título fica do mesmo tamanho no celular, no notebook e no monitor. Sobra espaço para o conteúdo nas telas largas.
- Evidência: `src/index.css:535`, `src/index.css:541`, `src/index.css:547`, `src/index.css:553`, `src/features/dashboard/components/IndexHero.tsx:40`, `src/features/dashboard/components/IndexHero.tsx:61`, `src/components/auth/BrandingContent.tsx:54`, `src/pages/Auth.tsx:182`, `src/pages/auth/Login.tsx:114`, `src/pages/auth/ForgotPassword.tsx:54`, `src/pages/auth/ResetPassword.tsx:61`, `src/pages/auth/VerifyEmail.tsx:15` (2 títulos base que crescem no CSS e 8 linhas em telas; 21 títulos h3 e h4 sem tamanho próprio herdam a base)
- Mudança:
  - src/index.css:535, regra `h1, .h1`: trocar o `@apply` por `@apply titulo-pagina;` e apagar o `letter-spacing` da regra (PADRAO-ALVO A2)
  - src/index.css:541, regra `h2, .h2`: `@apply titulo-secao;`, sem `letter-spacing` (PADRAO-ALVO A2)
  - src/index.css:547 e :553, regras `h3, .h3` e `h4, .h4`: `@apply titulo-card;`, sem `letter-spacing` (PADRAO-ALVO A2)
  - src/components/wms/PackingSlip.tsx:55, :70 e :79: acrescentar `text-xl` ao `h3`, para o romaneio impresso manter os 20 px que hoje herda da base (PADRAO-ALVO A2, exceção de arte impressa)
  - src/features/dashboard/components/IndexHero.tsx:40 `text-2xl font-extrabold tracking-tight text-foreground md:text-3xl` -> `titulo-pagina text-foreground` (PADRAO-ALVO A2)
  - src/features/dashboard/components/IndexHero.tsx:61 `mt-1 text-sm font-medium text-muted-foreground md:text-base` -> `texto-rotulo mt-1 text-muted-foreground` (PADRAO-ALVO A2)
  - src/components/auth/BrandingContent.tsx:54 `text-4xl leading-tight font-bold text-sidebar-foreground xl:text-5xl` -> `titulo-vitrine text-sidebar-foreground` (PADRAO-ALVO A2 e B6)
  - src/pages/Auth.tsx:182, src/pages/auth/Login.tsx:114, ForgotPassword.tsx:54, ResetPassword.tsx:61 e VerifyEmail.tsx:15 `text-2xl font-bold text-sidebar-foreground xl:text-3xl` -> `titulo-pagina text-sidebar-foreground` (PADRAO-ALVO A2)
  - src/components/ui/input.tsx:11 `text-base md:text-sm` não muda: é a exceção que evita o zoom do iPhone (PADRAO-ALVO A2)
- Arquivos: `src/index.css`, `src/features/dashboard/components/IndexHero.tsx`, `src/components/auth/BrandingContent.tsx`, `src/pages/Auth.tsx`, `src/pages/auth/Login.tsx`, `src/pages/auth/ForgotPassword.tsx`, `src/pages/auth/ResetPassword.tsx`, `src/pages/auth/VerifyEmail.tsx`, `src/components/wms/PackingSlip.tsx`
- Aceite:
  - Nenhum texto muda de tamanho com a largura, fora do campo de texto: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --include=*.css --exclude=input.tsx --exclude=textarea.tsx '(sm|md|lg|xl|2xl):text-(xs|sm|base|lg|xl|[2-9]xl)' src | wc -l` → 0 (hoje 11)
  - Na tela Início, o título da saudação tem 24 px em 375, 1366 e 1920 px
- Impacto: M · Esforço: P · Risco: M
- Depende de: E028, E037
- Status: [ ]

#### E040 — Reduzir o título padrão dos cards de 24 para 16 px

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: O título do card nasce com 24 px, o mesmo tamanho do título da página, e 33 cards trocam esse valor por 18, 20 ou 24 px.
- Usuário percebe: O título de cada cartão deixa de competir com o título da tela. O nome da tela é o maior texto, e o nome do cartão vem em segundo lugar.
- Evidência: `src/components/ui/card.tsx:30`, `src/pages/admin/SettingsPage.tsx:192`, `src/components/fornecedores/DashboardFornecedores.tsx:148`, `src/pages/admin/UsersPage.tsx:413`, `src/pages/Scanner.tsx:172`, `src/components/security/SecurityOverview.tsx:182`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:63`, `src/features/picking/pages/PickingPage.tsx:261`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:102`, `src/components/kpis-page/KPICharts.tsx:39`, `src/pages/profile/ProfilePage.tsx:326`, `src/features/quality/pages/FormularioTriagem.tsx:699` (254 títulos de card em código vivo: 58 herdam os 24 px, 84 já usam 16 px, 72 usam 14 px; 33 usam 18, 20 ou 24 px (1 deles em componente sem uso))
- Mudança:
  - src/components/ui/card.tsx:30 `text-2xl leading-none font-semibold tracking-tight` -> `text-base leading-6 font-semibold`, os valores do papel titulo-card (PADRAO-ALVO A2)
  - Retirar só a classe `text-lg` do `CardTitle`: ShortcutsHUD.tsx:63, StreakSystem.tsx:179, CatalogoMestreCard.tsx:33, ShipmentTracker.tsx:49, KPICharts.tsx:39, :62, :86, :108 e :130, InventorySessionList.tsx:54, ChecklistCard.tsx:19, GruposReprovacaoCard.tsx:42, RelatorioTriagemCard.tsx:38, ResultadoInspecaoCard.tsx:39 (PADRAO-ALVO A2)
  - Retirar só a classe `text-lg` do `CardTitle`: FormularioTriagem.tsx:699, :757 e :816, Scanner.tsx:231 e :382, IntegrationsPage.tsx:179, HelpPage.tsx:86, StockMovementsPage.tsx:234, ProfilePage.tsx:326, :388 e :466 (PADRAO-ALVO A2)
  - Retirar só a classe `text-xl` do `CardTitle`: AuditoriaEnterpriseViewer.tsx:102, ErrorBoundary.tsx:111, InventoryActionCards.tsx:23 e :51, PickingPage.tsx:261, PutawayPage.tsx:90 (PADRAO-ALVO A2)
  - Retirar só a classe `text-2xl` do `CardTitle`: SecurityOverview.tsx:182 e TriagemHeaderCard.tsx:63 (PADRAO-ALVO A2)
  - Os títulos com `text-base` ou `text-sm` não mudam. Peso preto e caixa alta desses títulos saem nas etapas E046 e E047
- Arquivos: `src/components/ui/card.tsx`, busca `grep -rlPzo --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts '<CardTitle\b[^>]*text-(lg|xl|2xl)\b' src`
- Aceite:
  - O título padrão não tem mais 24 px: `grep -oE -e 'text-2xl' src/components/ui/card.tsx | wc -l` → 0 (hoje 1)
  - Nenhum título de card usa 18, 20 ou 24 px: `grep -rPzoh --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts '<CardTitle\b[^>]*text-(lg|xl|2xl)\b' src | tr '\0\n' '\n ' | wc -l` → 0 (hoje 33)
  - Em /admin/configuracoes, 1366 px, os títulos dos cards medem 16 px e o da página continua maior
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E041 — Levar os títulos do modelo de página de 30 px em gradiente para 24 px

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: O modelo de página mostra o título com 30 px, peso preto e gradiente laranja cuja ponta clara tem contraste de 1,99 no tema claro.
- Usuário percebe: O nome da tela fica em letra escura e firme, de 24 px, e se lê inteiro. Hoje o fim do título some no fundo claro.
- Evidência: `src/components/templates/BasePageTemplate.tsx:53`, `src/features/dashboard/components/IndexHero.tsx:41`, `src/index.css:233` (2 usos do gradiente em telas de trabalho, fora a marca; o modelo de página é usado por 10 arquivos (Triagem, Recebimento, Estoque, Dashboard, Ajuda, Modo offline, Backups, Saúde do backend, Simulação e página não encontrada))
- Mudança:
  - src/components/templates/BasePageTemplate.tsx:53 `gradient-text text-3xl font-black tracking-tight text-foreground` -> `titulo-pagina text-foreground` (PADRAO-ALVO A2 e B6)
  - src/features/dashboard/components/IndexHero.tsx:41 `<span className="gradient-text">` -> `<span className="text-primary">` (PADRAO-ALVO B6)
  - Ficam com gradiente só os três lugares da marca: SidebarHeader.tsx:46, Auth.tsx:168 e Header.tsx:92 ("Promo Brindes")
- Arquivos: `src/components/templates/BasePageTemplate.tsx`, `src/features/dashboard/components/IndexHero.tsx`
- Aceite:
  - Nenhum gradiente em texto de tela de trabalho, fora a marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=SidebarHeader.tsx --exclude=Auth.tsx --exclude=Header.tsx -e 'gradient-text' src | wc -l` → 0 (hoje 2)
  - Em /recebimento, 375 e 1366 px, tema claro, o título mede 24 px e tem a mesma cor em todas as letras
- Impacto: A · Esforço: P · Risco: B
- Depende de: E028
- Status: [ ]

#### E042 — Subir para 12 px os 324 textos de 10 px

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: O tamanho de 10 px é usado como texto comum em listas, selos, botões e rótulos, abaixo do piso de leitura de 12 px.
- Usuário percebe: Etiquetas, datas e rótulos pequenos ficam legíveis no coletor e no celular, sem precisar aproximar a tela do rosto.
- Evidência: `src/features/receiving/pages/RecebimentoPage.tsx:450`, `src/features/quality/pages/TriagemPage.tsx:404`, `src/features/quality/pages/TriagemPage.tsx:415`, `src/features/inventory/components/EstoqueMapaTab.tsx:210`, `src/components/organisms/layout/MobileNavigation.tsx:113`, `src/components/ocupacao/RackView.tsx:147`, `src/features/quality/pages/DashboardTriador.tsx:615`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:89`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:189`, `src/components/dashboard/DashboardActivityFeed.tsx:66`, `src/features/shipping/components/ExpedicaoTimeline.tsx:133` (331 usos em .tsx, 329 deles em código vivo. Saem desta etapa 5 da etiqueta impressa, 1 do selo base, que é da etapa E057, e 1 da marca. Mais usados: RecebimentoPage 14, TriagemPage 13, VolumeContagem 12, EstoqueMapaTab 10)
- Mudança:
  - `text-[10px]` -> `text-xs` em todos os arquivos que o comando de busca lista (PADRAO-ALVO A2 e C1). A troca vale para todos os arquivos que o comando de busca lista, inclusive os que nenhuma tela usa hoje; testes ficam de fora
  - Selos baixos demais para 12 px: src/features/inventory/components/AlertaPerdaLogistica.tsx:89 e src/features/quality/pages/DashboardTriador.tsx:615, `h-4` -> `h-5` (PADRAO-ALVO A2)
  - Não mudam: src/components/etiquetas/EtiquetaPreview.tsx (arte impressa em milímetros, PADRAO-ALVO A2), src/components/ui/badge.tsx (etapa E057) e src/components/auth/BrandingContent.tsx:42 (marca)
  - Nenhuma outra classe da linha muda. Peso, caixa alta e espaçamento saem nas etapas E046 e E047
- Arquivos: busca `grep -rl --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=EtiquetaPreview.tsx --exclude=badge.tsx --exclude=BrandingContent.tsx 'text-\[10px\]' src`
- Aceite:
  - Nenhum texto de 10 px fora da etiqueta impressa, do selo base e da marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=EtiquetaPreview.tsx --exclude=badge.tsx --exclude=BrandingContent.tsx -e 'text-\[10px\]' src | wc -l` → 0 (hoje 324)
  - Em /recebimento e /triagem, 375 px, os selos e rótulos de botão medem 12 px ou mais, nenhum é cortado e a página não rola para o lado
- Impacto: A · Esforço: M · Risco: M
- Depende de: E037
- Status: [ ]

#### E043 — Subir para 12 px os textos de 6 a 9 px

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: Há textos de 6, 7, 8 e 9 px em selos, legendas e células de mapa, pela metade do piso de leitura.
- Usuário percebe: Avisos e selos que pareciam risco na tela viram texto que se lê. No mapa de posições, a letra da seção fica visível.
- Evidência: `src/features/quality/components/FotosLoteObrigatorias.tsx:167`, `src/features/inventory/components/EstoqueMapaTab.tsx:239`, `src/components/ocupacao/RackView.tsx:227`, `src/components/ocupacao/RackView.tsx:158`, `src/pages/putaway/PutawayPage.tsx:238`, `src/features/receiving/pages/RecebimentoPage.tsx:508`, `src/components/charts/TriagemCharts.tsx:326`, `src/components/dashboard/SystemHealthHUD.tsx:100`, `src/components/telemetry/PerformanceHUD.tsx:37`, `src/features/dashboard/components/IndexKPIs.tsx:84`, `src/features/quality/pages/TriagemPage.tsx:724`, `src/pages/orders/OrdersPage.tsx:264` (70 usos em código vivo (54 de 9 px, 9 de 8, 4 de 7 e 3 de 6); 7 são da etiqueta impressa e 2 da marca, que ficam; 61 mudam)
- Mudança:
  - `text-[6px]`, `text-[7px]`, `text-[8px]` e `text-[9px]` -> `text-xs` nos arquivos que o comando de busca lista (PADRAO-ALVO A2 e C1)
  - src/features/inventory/components/EstoqueMapaTab.tsx:239 `text-[7px]` -> `text-xs leading-none`, para a letra caber no canto da célula de 32 px; a etapa E077 retira esse texto depois (PADRAO-ALVO A2)
  - Selos baixos demais para 12 px, `h-4` -> `h-5`: PerformanceHUD.tsx:37, MapaCalorOcupacao.tsx:78, TriagemPage.tsx:724, VolumeChecklist.tsx:106 e OrdersPage.tsx:264 (PADRAO-ALVO A2)
  - src/components/etiquetas/EtiquetaPreview.tsx não muda: é arte impressa. SidebarHeader.tsx:56 e src/pages/Auth.tsx:174 também não mudam: são a marca (PADRAO-ALVO A2, regras 2 e 5). O tamanho 9 dentro dos eixos de gráfico é da etapa E065
- Arquivos: busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=EtiquetaPreview.tsx --exclude=SidebarHeader.tsx --exclude=Auth.tsx 'text-\[[6-9]px\]' src`
- Aceite:
  - Nenhum texto de 6 a 9 px, fora a etiqueta impressa e a marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=EtiquetaPreview.tsx --exclude=SidebarHeader.tsx --exclude=Auth.tsx -e 'text-\[[6-9]px\]' src | wc -l` → 0 (hoje 61)
  - Em /ocupacao, 1366 px, os textos dentro das células do mapa medem 12 px e não passam da borda da célula
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E044 — Levar os tamanhos avulsos de 11, 12, 13 e 20 px para a escala

- Onda: 3 Fontes e proporções globais
- Tipo: Padronização
- Problema: Quatro tamanhos fora da escala (11, 12, 13 e 20 px) convivem com os vizinhos de 12, 18 e 24, com diferença que parece erro.
- Usuário percebe: Textos que deveriam ser iguais passam a ser iguais. Título de bloco e número de resumo ficam com um tamanho só em cada caso.
- Evidência: `src/pages/admin/BackendHealthPage.tsx:269`, `src/components/organisms/layout/MobileNavItem.tsx:20`, `src/pages/profile/ProfilePage.tsx:549`, `src/components/ui/calendar.tsx:31`, `src/components/ui/empty-state.tsx:42`, `src/components/common/EmptyState.tsx:92`, `src/pages/orders/OrdersPage.tsx:199`, `src/pages/InventarioCicloDetalhe.tsx:213`, `src/features/analytics/pages/DemandForecastPage.tsx:419`, `src/features/quality/components/VolumeContagem.tsx:361`, `src/components/dashboard/DashboardCharts.tsx:168`, `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx:61` (43 usos de 11, 12 e 13 px, 3 deles da marca, que ficam, mais 1 de 12,8 px no calendário: 41 mudam; 48 usos de 20 px em código vivo, 6 deles em título de card (etapa E040))
- Mudança:
  - `text-[11px]`, `text-[12px]`, `text-[13px]` e `text-[0.8rem]` (calendar.tsx:31) -> `text-xs` nos arquivos que o comando de busca lista (PADRAO-ALVO A2 e C1)
  - Título de página, `text-xl font-bold` ou `text-xl font-semibold` -> `titulo-pagina`: InventarioCicloDetalhe.tsx:213, OrdersPage.tsx:199, PluginHostPage.tsx:55 (PADRAO-ALVO A2)
  - Título de bloco, `text-xl` -> `text-lg`: ui/empty-state.tsx:42, EmptyState.tsx:92, LoadingFallback.tsx:24, Header.tsx:99, EstoquePage.tsx:334, FormularioTriagem.tsx:595 e :612, TriagemPage.tsx:378, ConferenciaRecebimento.tsx:649 e :672, Dashboard.tsx:92 (PADRAO-ALVO C1)
  - Número, `text-xl font-bold` ou `text-xl font-black` -> `numero-destaque`: DashboardCharts.tsx:168 e :174, DemandForecastPage.tsx:419, :425 e :431, PickingPage.tsx:546, VolumeContagem.tsx:361, :367 e :384, RelatorioTriagemCard.tsx:50, DashboardTriador.tsx:264, FormularioTriagem.tsx:669 (PADRAO-ALVO A2)
  - Número, mesma troca: ImportarNFDialog.tsx:332, EndereçamentoAutomatico.tsx:358, :367 e :374, FornecedoresAvancado.tsx:173, ModoOffline.tsx:370, ProductCardAvancado.tsx:107; em TriagemHeaderCard.tsx:156 e :170, `text-xl font-black tracking-tight` -> `numero-destaque` (PADRAO-ALVO A2)
  - Campo e emoji, `text-xl` -> `text-lg`: ResultadoInspecaoCard.tsx:61, :81 e :102, OTPInput.tsx:58, Podium.tsx:48, DefeitoHistorico.tsx:177, Movimentacao.tsx:243 (PADRAO-ALVO C1)
  - Ficam: src/components/wms/PackingSlip.tsx:36 e src/components/print/PrintHeader.tsx:30, que são papel impresso, e a marca em SidebarHeader.tsx:46 e :49 e em BrandingContent.tsx:38 e :46 (PADRAO-ALVO A2, regras 2 e 5)
- Arquivos: busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=PackingSlip.tsx --exclude=PrintHeader.tsx --exclude=SidebarHeader.tsx --exclude=BrandingContent.tsx 'text-\[(11|12|13)px\]|text-\[0\.8rem\]|\btext-xl\b' src`
- Aceite:
  - Nenhum texto de 11, 12 ou 13 px escrito à mão, fora a marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=SidebarHeader.tsx --exclude=BrandingContent.tsx -e 'text-\[((11|12|13)px|0\.8rem)\]' src | wc -l` → 0 (hoje 41)
  - Nenhum texto de 20 px nas telas: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=PackingSlip.tsx --exclude=PrintHeader.tsx -e '\btext-xl\b' src | wc -l` → 0 (hoje 48)
  - Em /triagem/:id, 375 px, os números de volumes esperados e contados medem 24 px e ficam alinhados na mesma linha
- Impacto: M · Esforço: M · Risco: B
- Depende de: E028, E040
- Status: [ ]

#### E045 — Reduzir para 24 px os textos de 30 px ou mais das telas de trabalho

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: Números de resumo e títulos de tela usam 30, 36 e até 48 px, acima do teto de 24 px das telas de trabalho.
- Usuário percebe: Os cartões de resumo ficam mais baixos e a lista aparece antes na tela. Os números continuam em destaque, agora todos do mesmo tamanho.
- Evidência: `src/components/security/SecurityOverview.tsx:194`, `src/features/analytics/pages/KPIsPage.tsx:224`, `src/features/analytics/pages/KPIsPage.tsx:390`, `src/features/dashboard/components/IndexKPIs.tsx:90`, `src/components/dashboard/DashboardKPIs.tsx:230`, `src/components/alertas/AlertasResumoCards.tsx:26`, `src/components/fornecedores/DashboardFornecedores.tsx:94`, `src/features/inventory/components/inventory-page/InventoryStats.tsx:33`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:98`, `src/pages/Romaneios.tsx:378`, `src/pages/admin/FeatureFlagsPage.tsx:148`, `src/pages/profile/ProfilePage.tsx:293` (50 usos em .tsx. Mudam aqui os 37 de telas de trabalho (34 em código vivo e 3 em componentes sem uso); 6 saem antes, nas etapas E039 e E041, e 7 são de telas de entrada, acesso negado e página não encontrada)
- Mudança:
  - Número -> `numero-destaque`, no lugar de `text-3xl` e do peso (`font-bold` ou `font-black`) e de `leading-none` ou `tracking-*` da mesma linha: AlertasResumoCards.tsx:26, :37, :48 e :59; DashboardKPIs.tsx:100 e :230; DashboardFornecedores.tsx:94, :106, :121 e :136; KPICardWithAlert.tsx:68 (PADRAO-ALVO A2)
  - Mesma troca: KPIsPage.tsx:390, :400, :410, :426, :436 e :444; IndexKPIs.tsx:90; InventoryStats.tsx:33, :56 e :96; AmostragemSelecao.tsx:136; TriagemHeaderCard.tsx:98 (retira também `font-mono`, porque não é código) (PADRAO-ALVO A2)
  - src/components/security/SecurityOverview.tsx:194 `text-5xl font-bold` -> `numero-destaque` (PADRAO-ALVO A2, teto de 24 px)
  - Título de tela, `text-3xl` com peso e `tracking-*` -> `titulo-pagina`: KPIsPage.tsx:224, Romaneios.tsx:378, Seguranca.tsx:27, ApiPortalPage.tsx:91, CircuitBreakersPage.tsx:51, FeatureFlagsPage.tsx:148, ObservabilidadePage.tsx:230 e ProfilePage.tsx:293 (PADRAO-ALVO A2)
  - src/features/quality/pages/FormularioTriagem.tsx:1042 `text-3xl font-bold` -> `titulo-pagina`; src/pages/profile/ProfilePage.tsx:287 (iniciais) `text-4xl font-black` -> `text-2xl font-bold` (PADRAO-ALVO A2 e C1)
  - Componentes sem uso: src/components/display/Clock.tsx:38 `font-mono text-3xl tabular-nums` -> `numero-destaque`; src/components/dashboard/KPICard.tsx:71 `text-3xl` e :72 `text-4xl` -> `text-2xl` (PADRAO-ALVO C1)
  - As cores da linha e o resto das classes não mudam. Ficam as telas de vitrine (PADRAO-ALVO B6): BrandingContent.tsx, Auth.tsx, Unauthorized.tsx e NotFound.tsx. O tamanho de 32 px do Monitor entra na etapa E097
- Arquivos: busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=BrandingContent.tsx --exclude=Unauthorized.tsx --exclude=NotFound.tsx --exclude=Auth.tsx 'text-(3xl|4xl|5xl|6xl)' src`
- Aceite:
  - Nenhum texto de 30 px ou mais nas telas de trabalho: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=BrandingContent.tsx --exclude=Unauthorized.tsx --exclude=NotFound.tsx --exclude=Auth.tsx -e 'text-(3xl|4xl|5xl|6xl)' src | wc -l` → 0 (hoje 43)
  - Em /kpis-operacionais e /alertas, 375 px, os números de resumo medem 24 px e nenhum passa da borda do card
- Impacto: A · Esforço: M · Risco: B
- Depende de: E028, E039, E041
- Status: [ ]

#### E046 — Trocar o peso preto por negrito

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: O peso preto (900) aparece 202 vezes, até em rótulo e botão, e quando tudo está no peso máximo nada se destaca. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: As telas ficam menos carregadas. O negrito volta a apontar o que importa: o título e o número.
- Evidência: `src/pages/profile/ProfilePage.tsx:287`, `src/features/quality/components/VolumeContagem.tsx:361`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:63`, `src/components/charts/TriagemCharts.tsx:172`, `src/pages/ModoOffline.tsx:370`, `src/pages/Scanner.tsx:231`, `src/pages/Romaneios.tsx:378`, `src/features/dashboard/components/IndexKPIs.tsx:90`, `src/components/dashboard/DashboardActivityFeed.tsx:74`, `src/pages/Dashboard.tsx:247` (202 usos do peso 900 e 6 do 800 em .tsx. Mais usados: ProfilePage 21, VolumeContagem 17, TriagemHeaderCard 11, TriagemCharts 11 e ModoOffline 10. Ficam 11: 10 da marca e 1 do selo base; 197 mudam)
- Mudança:
  - `font-black` -> `font-bold` e `font-extrabold` -> `font-bold` em todos os arquivos que o comando de busca lista (PADRAO-ALVO A2 e C1). A troca vale para todos os arquivos que o comando de busca lista, inclusive os que nenhuma tela usa hoje; testes ficam de fora
  - Se a linha já tiver `font-bold` ou um papel de texto com peso (`titulo-pagina`, `titulo-secao`, `titulo-card`, `numero-destaque`), a classe antiga é apagada em vez de trocada (PADRAO-ALVO A2)
  - src/components/ui/badge.tsx:7 não muda aqui: a etapa E057 refaz o selo inteiro. A marca também não muda: SidebarHeader.tsx:46, :49 e :56, BrandingContent.tsx:34, :42 e :46, src/pages/Auth.tsx:168, :171 e :174 e src/components/organisms/layout/Header.tsx:92 (PADRAO-ALVO A2, regra 5)
  - Nenhuma outra classe da linha muda
- Arquivos: busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=badge.tsx --exclude=SidebarHeader.tsx --exclude=BrandingContent.tsx --exclude=Auth.tsx --exclude=Header.tsx 'font-(black|extrabold)' src`
- Aceite:
  - Nenhum peso acima de negrito nas telas, fora a marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=badge.tsx --exclude=SidebarHeader.tsx --exclude=BrandingContent.tsx --exclude=Auth.tsx --exclude=Header.tsx -e 'font-(black|extrabold)' src | wc -l` → 0 (hoje 197)
  - Em /perfil, 1366 px, nome, rótulos e botões aparecem em peso 700 ou menor
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E047 — Tirar a caixa alta e o espaçamento largo de rótulos, botões e títulos

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: Rótulos, botões e títulos são forçados a caixa alta 336 vezes e têm o espaço entre letras alterado mais de 200 vezes, o que alonga o texto e atrapalha a leitura.
- Usuário percebe: Botões e rótulos passam a ser lidos como texto normal, mais rápido e ocupando menos largura. No celular, menos texto é cortado.
- Evidência: `src/features/quality/pages/TriagemPage.tsx:404`, `src/pages/ModoOffline.tsx:264`, `src/pages/profile/ProfilePage.tsx:296`, `src/features/quality/components/VolumeContagem.tsx:101`, `src/pages/inventory/StockMovementsPage.tsx:350`, `src/pages/Scanner.tsx:238`, `src/features/quality/pages/FormularioTriagem.tsx:912`, `src/components/organisms/layout/MobileNavItem.tsx:20`, `src/components/layout/sidebar/SidebarSectionLabel.tsx:4`, `src/components/common/EmptyState.tsx:91`, `src/features/picking/pages/PickingPage.tsx:521`, `src/components/dashboard/DashboardActivityFeed.tsx:82` (336 usos de caixa alta em .tsx (332 em código vivo) e 201 de espaçamento alterado (98 widest, 57 wider, 30 tighter, 4 wide, 12 à mão). Mais usados: TriagemPage 17, ModoOffline 16, ProfilePage 14, VolumeContagem 14)
- Mudança:
  - `uppercase` -> nenhuma classe em todos os arquivos que o comando de busca lista, exceto nas linhas do próximo item (PADRAO-ALVO A2 e C1). A troca vale para todos os arquivos que o comando de busca lista, inclusive os que nenhuma tela usa hoje; testes ficam de fora
  - Onde o texto vem do banco ou do código em minúscula, `uppercase` -> `capitalize`: GamificacaoLoja.tsx:260, IndexAtividade.tsx:161, EstoqueVirtualList.tsx:123, VolumeContagem.tsx:222, Hub.tsx:185, AuditLogPage.tsx:258, AuditoriaCriticaPage.tsx:186, :192, :365 e :442, SimulationPage.tsx:273, StockMovementsPage.tsx:350, ModoOffline.tsx:487 e RepairControlWorkflow.tsx:140 (PADRAO-ALVO A2)
  - `tracking-widest`, `tracking-wider`, `tracking-wide`, `tracking-tighter` e `tracking-[...]` -> nenhuma classe nos mesmos arquivos; `tracking-tight` fica (PADRAO-ALVO C1)
  - Caixa alta feita no código: DashboardActivityFeed.tsx:82 `{log.action.toUpperCase()}` -> `<span className="capitalize">{log.action}</span>`; DemandForecastPage.tsx:554 `{p.tendencia.toUpperCase()}` -> `<span className="capitalize">{p.tendencia}</span>`; PickingPage.tsx:521 `{task.prioridade.toUpperCase()}` -> `{task.prioridade}`, com a classe `capitalize` no `Badge` (PADRAO-ALVO A2)
  - PickingPage.tsx:512 a 518: cada um dos três ramos do `className` recebe `capitalize`: `"bg-destructive capitalize"`, `"bg-warning capitalize"` e `"bg-primary capitalize"` (PADRAO-ALVO A2)
  - `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx:259` `getByText("URGENTE")` -> `getByText("urgente")`; :261 `getAllByText("MEDIA")` -> `getAllByText("media")`
  - Ficam em caixa alta: iniciais em PresenceAvatars.tsx, teclas em ShortcutsHUDList.tsx, a marca em BrandingContent.tsx, SidebarHeader.tsx, Header.tsx:92 e Auth.tsx:171 e :174, e o selo base (etapa E057). O espaço entre letras da marca também fica, inclusive em Auth.tsx:168. Em Auth.tsx:207 o `uppercase` do "ou" sai (PADRAO-ALVO A2)
  - Placa, código de posição e código de rastreio continuam sendo gravados em maiúscula: nenhum `toUpperCase()` de campo muda. Texto digitado em maiúscula é da etapa E144
- Arquivos: busca `grep -rlE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=badge.tsx --exclude=PresenceAvatars.tsx --exclude=ShortcutsHUDList.tsx --exclude=BrandingContent.tsx --exclude=SidebarHeader.tsx --exclude=Auth.tsx --exclude=Header.tsx '\buppercase\b|tracking-(widest|wider|wide|tighter|\[)' src`, `src/pages/Auth.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx`, `src/features/analytics/pages/DemandForecastPage.tsx`, `src/components/dashboard/DashboardActivityFeed.tsx`
- Aceite:
  - Nenhuma caixa alta forçada fora de sigla, tecla e marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=badge.tsx --exclude=PresenceAvatars.tsx --exclude=ShortcutsHUDList.tsx --exclude=BrandingContent.tsx --exclude=SidebarHeader.tsx --exclude=Auth.tsx --exclude=Header.tsx -e '\buppercase\b' src | wc -l` → 0 (hoje 322)
  - Nenhum espaçamento largo ou apertado fora da marca: `grep -rhoE --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude=*.test.tsx --exclude=*.test.ts --exclude=badge.tsx --exclude=PresenceAvatars.tsx --exclude=ShortcutsHUDList.tsx --exclude=BrandingContent.tsx --exclude=SidebarHeader.tsx --exclude=Auth.tsx --exclude=Header.tsx -e 'tracking-(widest|wider|wide|tighter|\[[^]]+\])' src | wc -l` → 0 (hoje 189)
  - Em /triagem, 375 px, os botões da barra superior aparecem em caixa normal e nenhum tem o texto cortado
- Impacto: A · Esforço: M · Risco: B
- Depende de: E046
- Status: [ ]

#### E048 — Tirar a transparência dos textos cinza e coloridos que quase não se leem

- Onda: 3 Fontes e proporções globais
- Tipo: Correção
- Problema: Texto e ícone usam a cor com transparência de 20% a 80%, e quase todas as combinações ficam abaixo do contraste mínimo de 4,5.
- Usuário percebe: Data, operador, legenda e texto de ajuda ficam legíveis mesmo em tela clara ou com reflexo no galpão.
- Evidência: `src/pages/inventory/StockMovementsPage.tsx:389`, `src/pages/inventory/StockMovementsPage.tsx:395`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:175`, `src/features/inventory/components/inventory-page/InventoryStats.tsx:58`, `src/features/analytics/pages/OperationalMonitorPage.tsx:98`, `src/features/analytics/pages/RealtimeDashboardPage.tsx:417`, `src/pages/AssistenteIA.tsx:346`, `src/features/quality/components/formulario/TriagemStatsCards.tsx:49`, `src/components/molecules/navigation/PersistentStepper.tsx:122` (53 usos de cinza com transparência em .tsx, com contraste de 1,30 a 3,47 em card claro; 24 usos de cor de estado ou primária com transparência)
- Mudança:
  - text-muted-foreground/20, /30, /40, /50, /60, /70 e /80 -> text-muted-foreground, em texto e em ícone (PADRAO-ALVO B1, regra 2)
  - placeholder:text-muted-foreground/50 em src/pages/AssistenteIA.tsx:329 -> placeholder:text-muted-foreground (PADRAO-ALVO B1, regra 2)
  - Rótulo colorido com transparência em src/features/quality/components/formulario/TriagemStatsCards.tsx (linhas 35, 49, 63, 79 e 95) -> text-muted-foreground (PADRAO-ALVO B1, regra 2)
  - Demais text-primary/NN, text-success/NN, text-warning/NN, text-info/NN e text-destructive/NN -> a mesma classe sem /NN; em src/components/common/EmptyState.tsx:71, tirar também o group-hover:text-primary/60, que fica repetido (PADRAO-ALVO B1, regra 2)
  - Fundos (bg-\*/NN) e bordas (border-\*/NN) ficam como estão
- Arquivos: busca `grep -rlE "text-(muted-foreground|primary|success|warning|info|destructive)/[0-9]+" src --include=*.tsx`
- Aceite:
  - Nenhum texto cinza com transparência: `grep -rnoE "text-muted-foreground/[0-9]+" src --include=*.tsx | wc -l` → 0 (hoje 53)
  - Nenhum texto com cor de estado ou primária com transparência: `grep -rnoE "text-(primary|success|warning|info|destructive)/[0-9]+" src --include=*.tsx | wc -l` → 0 (hoje 24)
  - Em /inventory/movements, a 1366 px nos dois temas, data e operador de cada linha têm contraste de 4,5 ou mais
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

### Onda 4 — Componentes base

#### E049 — Dar a todos os botões o mesmo canto e a mesma altura dos campos

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O botão nasce com canto de 16 px e o campo com 10 px, e 65 classes de altura avulsas fazem botões de 24, 28, 36, 44 e 56 px conviverem na mesma tela.
- Usuário percebe: Hoje botões vizinhos têm alturas e cantos diferentes entre si e diferentes dos campos ao lado. Depois, botão e campo têm o mesmo desenho em todas as telas.
- Evidência: `src/components/ui/button.tsx:9`, `src/components/ui/input.tsx:11`, `src/components/ui/select.tsx:20`, `src/components/ui/textarea.tsx:12`, `src/features/inventory/pages/EstoquePage.tsx:554`, `src/features/inventory/pages/EstoquePage.tsx:395`, `src/features/quality/pages/TriagemPage.tsx:380`, `src/pages/Dashboard.tsx:94`, `src/pages/Armazenamento.tsx:491`, `src/components/filters/SavedFiltersDropdown.tsx:131`, `src/pages/Romaneios.tsx:623` (622 botões no código vivo: 65 com altura fora da escala, 81 com canto próprio, 18 com size="sm" e h-10 juntos, 17 com glow-button)
- Mudança:
  - src/components/ui/button.tsx:9: rounded-xl -> rounded-lg (PADRAO-ALVO A6)
  - src/components/ui/button.tsx, tamanho sm: h-9 rounded-md px-3 -> h-9 px-3 (PADRAO-ALVO A8)
  - src/components/ui/button.tsx, tamanho lg: h-11 rounded-md px-8 -> h-12 px-8 (PADRAO-ALVO A8, ação do coletor 48)
  - src/components/ui/input.tsx:11, src/components/ui/select.tsx:20 e src/components/ui/textarea.tsx:12: rounded-md -> rounded-lg (PADRAO-ALVO A6)
  - src/components/ui/tabs.tsx:15 e src/components/ui/toggle.tsx:8: rounded-md -> rounded-lg (PADRAO-ALVO A6)
  - Em toda tag \<Button>: classes rounded-sm, rounded-md, rounded-lg, rounded-xl, rounded-2xl e rounded-3xl -> removidas; rounded-full fica (PADRAO-ALVO A6)
  - Em toda tag \<Button>: h-6 e h-7 -> h-8; w-6 e w-7 -> w-8 (PADRAO-ALVO A8, mínimo 32)
  - Em toda tag \<Button> com size="sm": h-9 -> removido, porque o tamanho já é 36 (PADRAO-ALVO A8)
  - Em toda tag \<Button> com size="icon": h-9 w-9 e h-11 w-11 -> removidos, fica 40 x 40 (PADRAO-ALVO A8)
  - src/pages/Romaneios.tsx:622, :631 e :638: h-9 -> removido; :647: h-9 w-9 -> removido; os quatro ficam com 40 na mesma linha (PADRAO-ALVO A8)
  - Em toda tag \<Button> sem size: h-11 -> removido, fica 40 (PADRAO-ALVO A8)
  - Em toda tag \<Button> com size="sm" e h-10: size="sm" e h-10 -> os dois removidos, fica 40 (PADRAO-ALVO A8)
  - src/pages/Armazenamento.tsx:488 e :497: h-14 -> h-12; w-14 -> w-12 (PADRAO-ALVO A8, ação repetida no coletor)
  - src/components/common/EmptyState.tsx:128 e :138: isCompact ? "sm" : "lg" -> isCompact ? "sm" : "default" (PADRAO-ALVO A8)
  - Em toda tag \<Button>: glow-button -> removido, também dentro de cn() e de condição: src/pages/Scanner.tsx:141 e :155 e src/features/quality/components/triagem-page/TriagemListItem.tsx:159, "glow-button" -> "" (PADRAO-ALVO A6, sem brilho em tela de trabalho)
  - src/pages/profile/ProfilePage.tsx:344 e :362, src/features/quality/pages/TriagemPage.tsx:772: classes h-11 e rounded-xl -> removidas do campo (PADRAO-ALVO A8)
  - src/pages/inventory/StockMovementsPage.tsx:167 e :184: classes h-10 e rounded-xl -> removidas do seletor (PADRAO-ALVO A8)
  - src/features/quality/components/formulario/ResultadoInspecaoCard.tsx:138: rounded-xl -> removido (PADRAO-ALVO A6)
  - Ficam como estão: os 17 botões com h-12 e os dois quadros h-24 de src/components/scanner/ScannerOCR.tsx:118 e :136 (PADRAO-ALVO A8)
- Arquivos: `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/select.tsx`, `src/components/ui/textarea.tsx`, `src/components/ui/tabs.tsx`, `src/components/ui/toggle.tsx`, busca `grep -rlE "<Button" src --include=*.tsx`
- Aceite:
  - Nenhum botão com altura fora de 32, 36, 40 e 48: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Button\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/\bh-(?:5|6|7|9|11|14|16)\b/g)||[]).length;console.log(n)'` → 0 (hoje 65)
  - Nenhum botão com canto próprio: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Button\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/\brounded-(?:sm|md|lg|xl|2xl|3xl)\b/g)||[]).length;console.log(n)'` → 0 (hoje 81)
  - Nenhum botão pequeno forçado a 40 px: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Button\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/^(?=[\s\S]*size="sm")(?=[\s\S]*\bh-10\b)/g)||[]).length;console.log(n)'` → 0 (hoje 18)
  - Base de botão, campo, seletor e área de texto sem rounded-md nem rounded-xl: `{ sed -n '1,45p' src/components/ui/button.tsx; sed -n '12,30p' src/components/ui/select.tsx; cat src/components/ui/input.tsx src/components/ui/textarea.tsx; } | grep -oE 'rounded-(md|xl)' | wc -l` → 0 (hoje 6)
  - Nenhum uso de glow-button em tela: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/\bglow-button\b/g)||[]).length;console.log(n)'` → 0 (hoje 17)
  - Em /estoque, 1366 x 768, tema claro: os botões do topo e o botão Filtros medem 40 px de altura e têm canto de 12 px
- Impacto: A · Esforço: G · Risco: M
- Depende de: E034
- Status: [ ]

#### E050 — Retirar o espaço duplo entre ícone e texto nos botões

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: O botão já separa ícone e texto com 8 px, e 199 ícones somam mais uma margem própria, o que dá 12 a 16 px. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje o vão entre o ícone e a palavra muda de botão para botão. Depois ele é sempre o mesmo.
- Evidência: `src/components/ui/button.tsx:9`, `src/components/relatorios/RelatorioTable.tsx:52`, `src/pages/admin/AutomacoesPage.tsx:302`, `src/pages/admin/AutomacoesPage.tsx:459`, `src/pages/customers/CustomersPage.tsx:447`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:135` (199 ícones com mr-\* ou ml-\* dentro de Button, em 107 arquivos (mr-2 154, mr-1 22, mr-1.5 10, ml-2 10, ml-1 3))
- Mudança:
  - Em todo ícone (componente que fecha em />) dentro de \<Button>: mr-1, mr-1.5, mr-2, ml-1 e ml-2 -> removidos; o resto da classe fica (PADRAO-ALVO A4 e C4)
  - Ícone dentro de \<Link> ou \<a> filho de \<Button asChild>: mr-\* e ml-\* -> removidos (PADRAO-ALVO A4)
  - src/components/ui/button.tsx:9: gap-2 -> fica, é a única origem do vão de 8 px (PADRAO-ALVO A4)
  - Classe gap-1, gap-1.5 ou gap-3 escrita em \<Button> com ícone e texto -> removida (PADRAO-ALVO A4)
- Arquivos: busca `grep -rlE "<Button" src --include=*.tsx`
- Aceite:
  - Nenhum ícone com margem própria dentro de botão: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Button\b[\s\S]*?<\/Button>/g)||[])n+=(b.match(/<[A-Z]\w*\s[^<>]*?\bm[rl]-[\d.]+[^<>]*?\/>/g)||[]).length;console.log(n)'` → 0 (hoje 199)
  - Nenhum botão com vão próprio diferente de 8 px: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Button\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/\bgap-(?:1|1\.5|2\.5|3|4)(?=[\s"])/g)||[]).length;console.log(n)'` → 0 (hoje 21)
- Impacto: M · Esforço: M · Risco: B
- Depende de: E049
- Status: [ ]

#### E051 — Fazer valer um só tamanho de ícone nos botões

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: O botão força todo ícone a 16 px, então 102 ícones têm no código um tamanho que não aparece na tela, e o botão só de ícone fica com desenho pequeno demais para o quadro de 40 px. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje o desenho dentro dos botões quadrados parece pequeno. Depois, botão só de ícone usa desenho de 20 px e botão com texto usa 16 px, sempre igual.
- Evidência: `src/components/ui/button.tsx:9`, `src/components/ui/button.tsx:24`, `src/features/dashboard/components/IndexAtividade.tsx:184` (102 ícones com altura diferente de 16 px sem efeito dentro de Button, em 48 arquivos (h-3 53, h-5 28, h-3.5 15, h-6 4, h-8 2))
- Mudança:
  - src/components/ui/button.tsx, tamanho icon: h-10 w-10 -> h-10 w-10 [&_svg]:size-5 (PADRAO-ALVO A8, 20 px em botão só de ícone)
  - src/components/ui/button.tsx:9: [&_svg]:size-4 fica como tamanho único ao lado de texto (PADRAO-ALVO A8)
  - Em todo ícone dentro de \<Button>: h-3 w-3, h-3.5 w-3.5, h-5 w-5, h-6 w-6 e h-8 w-8 -> removidos (PADRAO-ALVO A8)
  - src/components/kpis-page/KPIMetasTable.tsx:71 e :79, ação de linha: size="sm" -> size="icon" com h-8 w-8; o aria-label de hoje fica (PADRAO-ALVO A8)
  - src/components/security/PasswordResetApproval.tsx:263 e :271, ação de linha: size="sm" -> size="icon" com h-8 w-8, aria-label e title "Aprovar solicitação" e "Rejeitar solicitação" (PADRAO-ALVO A8)
  - Só ícone ao lado de botão pequeno com texto: size="sm" -> size="icon" className="size-9", 36 como o vizinho: src/components/common/OnboardingTour.tsx:141 com aria-label "Passo anterior", src/components/pwa/InstallPrompt.tsx:45 com aria-label "Fechar aviso de instalação", src/pages/RelatoriosAgendados.tsx:330 e src/components/integracoes/CatalogoMestreCard.tsx:46 (PADRAO-ALVO A8)
  - Todo size="icon" novo tem aria-label, porque `src/components/ui/__tests__/icon-button-a11y.test.ts` reprova botão de ícone sem nome; o teste não muda. A barra da ocupação é da E052 e as setas de página são da E061 (PADRAO-ALVO A8)
- Arquivos: `src/components/ui/button.tsx`, busca `grep -rlE "<Button" src --include=*.tsx`
- Aceite:
  - Nenhum ícone com tamanho sem efeito dentro de botão: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Button\b[\s\S]*?<\/Button>/g)||[])n+=(b.match(/<[A-Z]\w*\s[^<>]*?\bh-(?:3|3\.5|5|6|8)[ "][^<>]*?\/>/g)||[]).length;console.log(n)'` → 0 (hoje 102)
  - Tamanho icon do botão declara ícone de 20 px: `grep -E 'icon: "' src/components/ui/button.tsx | grep 'size-5' | wc -l` → 1 (hoje 0)
- Impacto: M · Esforço: M · Risco: B
- Depende de: E049
- Status: [ ]

#### E052 — Alinhar Filtros Salvos e botões de barra à altura dos campos

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: O botão Filtros Salvos tem 36 px e fica ao lado de campos de 40 px em seis telas, e outras barras misturam 32, 36, 40 e 44 px.
- Usuário percebe: Hoje a barra de busca e filtros tem degraus: um item mais alto, outro mais baixo. Depois, tudo na mesma linha fica alinhado.
- Evidência: `src/components/filters/SavedFiltersDropdown.tsx:77`, `src/pages/Produtos.tsx:314`, `src/pages/Etiquetas.tsx:333`, `src/components/produtos/ProdutoFormDialog.tsx:292`, `src/pages/admin/AutomacoesPage.tsx:301`, `src/pages/admin/AutomacoesPage.tsx:458`, `src/components/ocupacao/OcupacaoToolbar.tsx:74`, `src/components/ocupacao/OcupacaoToolbar.tsx:105`, `src/pages/InventarioCicloDetalhe.tsx:287`, `src/components/armazenamento/ArmazenamentoItemCard.tsx:74`, `src/components/alertas/AlertasHistoricoTable.tsx:72` (16 controles fora de 40 px em 8 barras; Filtros Salvos aparece em 6 telas)
- Mudança:
  - src/components/filters/SavedFiltersDropdown.tsx:77: \<Button variant="outline" size="sm" className="gap-2"> -> \<Button variant="outline"> (PADRAO-ALVO A8)
  - src/pages/Produtos.tsx:314: size="sm" -> removido (PADRAO-ALVO A8)
  - src/pages/Etiquetas.tsx:333: size="sm" -> removido (PADRAO-ALVO A8)
  - src/pages/admin/AutomacoesPage.tsx:301 e :458: size="sm" -> removido (PADRAO-ALVO A8)
  - src/components/produtos/ProdutoFormDialog.tsx:292: size="sm" -> removido (PADRAO-ALVO A8)
  - src/components/ocupacao/OcupacaoToolbar.tsx:68, campo de busca: h-9 pl-9 -> pl-9 (PADRAO-ALVO A8)
  - src/components/ocupacao/OcupacaoToolbar.tsx:74 e :87: h-9 w-36 -> w-36 (PADRAO-ALVO A8)
  - src/components/ocupacao/OcupacaoToolbar.tsx:101: rounded-md bg-muted p-0.5 -> rounded-lg bg-muted p-1, que com botões de 32 fecha em 40 (PADRAO-ALVO A8)
  - src/components/ocupacao/OcupacaoToolbar.tsx:102, :111 e :120: size="sm" className="h-8 px-2.5" -> size="icon" className="h-8 w-8" (PADRAO-ALVO A8)
  - src/components/ocupacao/OcupacaoToolbar.tsx:130, :133 e :136: size="sm" className="h-8 px-2.5" -> size="icon", com aria-label e title "Atualizar mapa", "Exportar planilha" e isFullscreen ? "Sair da tela cheia" : "Ver em tela cheia"; sem nome, `src/components/ui/__tests__/icon-button-a11y.test.ts` reprova (PADRAO-ALVO A8)
  - src/pages/InventarioCicloDetalhe.tsx:287: h-8 w-24 -> h-9 w-24, igual ao botão Salvar ao lado (PADRAO-ALVO A8, compacto)
  - src/components/armazenamento/ArmazenamentoItemCard.tsx:69 e :87: h-9 -> removido (PADRAO-ALVO A8)
  - src/components/alertas/AlertasHistoricoTable.tsx:72 e :83: \<select className="rounded border px-3 py-1.5 text-sm"> -> Select, SelectTrigger e SelectItem de src/components/ui/select.tsx com as mesmas opções e o mesmo valor; SelectTrigger com aria-label "Filtrar por severidade" e "Filtrar por status" (PADRAO-ALVO A8)
- Arquivos: `src/components/filters/SavedFiltersDropdown.tsx`, `src/pages/Produtos.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/admin/AutomacoesPage.tsx`, `src/components/produtos/ProdutoFormDialog.tsx`, `src/components/ocupacao/OcupacaoToolbar.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/components/armazenamento/ArmazenamentoItemCard.tsx`, `src/components/alertas/AlertasHistoricoTable.tsx`
- Aceite:
  - Barra da ocupação sem controle de 36 px nem botão estreito: `grep -oE 'h-9|h-8 px-2.5' src/components/ocupacao/OcupacaoToolbar.tsx | wc -l` → 0 (hoje 9)
  - Filtros Salvos sem tamanho pequeno no gatilho: `grep -E 'variant="outline" size="sm" className="gap-2"' src/components/filters/SavedFiltersDropdown.tsx | wc -l` → 0 (hoje 1)
  - Histórico de alertas sem seletor nativo: `grep -E '<select' src/components/alertas/AlertasHistoricoTable.tsx | wc -l` → 0 (hoje 2)
  - Em /produtos, 1366 x 768: busca, seletor de curva, Filtros Salvos e o botão ao lado medem 40 px e têm o mesmo topo
- Impacto: M · Esforço: P · Risco: B
- Depende de: E049
- Status: [ ]

#### E053 — Alinhar à esquerda o valor escolhido nos seletores

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: O gatilho do seletor distribui os filhos com justify-between, e quando há ícone o valor vai parar no meio do campo.
- Usuário percebe: Hoje o valor escolhido aparece no centro em alguns seletores e à esquerda em outros. Depois ele começa sempre à esquerda, junto do ícone.
- Evidência: `src/components/ui/select.tsx:20`, `src/components/divergencias/DivergenciasFiltros.tsx:83`, `src/pages/Produtos.tsx:301`, `src/pages/Lotes.tsx:354`, `src/pages/Romaneios.tsx:490`, `src/pages/inventory/StockMovementsPage.tsx:171`, `src/components/ocupacao/OcupacaoToolbar.tsx:74` (1 linha de base sem alinhamento, usada por todos os seletores)
- Mudança:
  - src/components/ui/select.tsx:20: [&>span]:line-clamp-1 -> gap-2 [&>span]:line-clamp-1 [&>span]:min-w-0 [&>span]:flex-1 [&>span]:text-left (PADRAO-ALVO A8)
  - src/components/ui/select.tsx, seta do gatilho: h-4 w-4 opacity-50 -> h-4 w-4 shrink-0 text-muted-foreground (PADRAO-ALVO A8 e B1)
  - Em todo ícone filho direto de \<SelectTrigger>: mr-1.5 e mr-2 -> removidos; acrescentar shrink-0 (PADRAO-ALVO A4)
- Arquivos: `src/components/ui/select.tsx`, busca `grep -rl "<SelectTrigger" src --include=*.tsx`
- Aceite:
  - A base do gatilho alinha o valor à esquerda: `grep 'justify-between' src/components/ui/select.tsx | grep -v 'text-left' | wc -l` → 0 (hoje 1)
  - Nenhum ícone com margem própria dentro do gatilho: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<SelectTrigger\b[\s\S]*?<\/SelectTrigger>/g)||[])n+=(b.match(/<[A-Z]\w*\s[^<>]*?\bmr-[\d.]+[^<>]*?\/>/g)||[]).length;console.log(n)'` → 0 (hoje 21)
  - Em /produtividade, 1366 x 768: Todos os operadores começa 8 px depois do ícone e não fica no meio do campo
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E054 — Usar um só campo de busca

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Existe um campo de busca pronto e sem uso, e 37 buscas foram montadas à mão, com quatro alturas, três cantos e só cinco com botão de limpar. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje cada tela tem uma busca de um jeito, e em poucas dá para limpar com um toque. Depois a busca é igual em todas e sempre tem o X de limpar.
- Evidência: `src/components/common/SearchInput.tsx:20`, `src/features/inventory/pages/EstoquePage.tsx:535`, `src/features/quality/pages/TriagemPage.tsx:760`, `src/features/receiving/pages/RecebimentoPage.tsx:273`, `src/features/shipping/components/VolumeChecklist.tsx:62`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx:65`, `src/pages/help/HelpPage.tsx:94`, `src/pages/admin/UsersPage.tsx:400`, `src/pages/Lotes.tsx:330`, `src/pages/Romaneios.tsx:486`, `src/pages/inventory/StockMovementsPage.tsx:161`, `src/components/search/AdvancedSearch.tsx:60` (37 montagens à mão de lupa com campo, em 37 arquivos; 5 com botão de limpar; 0 usos do componente pronto)
- Mudança:
  - src/components/common/SearchInput.tsx: componente -> React.forwardRef\<HTMLInputElement> com props value: string, onChange: (valor: string) => void, placeholder: string, id?: string, "aria-label"?: string, className?: string (na div), inputClassName?: string (no campo), onFocus?, onBlur?, disabled? (PADRAO-ALVO A9)
  - src/components/common/SearchInput.tsx, campo: className="pl-9" -> cn("pl-9 pr-9", inputClassName), type="text", altura 40 herdada do campo (PADRAO-ALVO A8 e A9)
  - src/components/common/SearchInput.tsx, lupa: acrescentar pointer-events-none e aria-hidden (PADRAO-ALVO A9)
  - src/components/common/SearchInput.tsx, limpar: quando value não está vazio, \<button type="button" aria-label={t("common.limparBusca")} className="absolute top-1/2 right-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"> com \<X className="h-4 w-4" />; o clique chama onChange("") e devolve o foco ao campo (PADRAO-ALVO A8 e A9)
  - src/i18n/locales/pt-BR.json, en.json e es.json: chave common.limparBusca -> Limpar busca, Clear search, Limpiar búsqueda (PADRAO-ALVO A9)
  - Nas 37 montagens: \<div className="relative LARGURA"> com \<Search /> e \<Input className="pl-9" ou "pl-10" /> -> \<SearchInput className="LARGURA" />, passando o mesmo value, placeholder, id e aria-label; LARGURA é a classe de largura que a div já tem (PADRAO-ALVO A9)
  - Classes h-8, h-9, h-10, h-11, rounded-xl, bg-\*, border-\*, shadow-\* e transition-all do campo antigo -> não passam para o novo (PADRAO-ALVO A6 e A8)
  - Exceção de altura: src/features/inventory/components/inventory-page/InventorySessionList.tsx:62 usa inputClassName="h-9", porque o botão ao lado, na :70, tem 36 (PADRAO-ALVO A8)
  - src/features/inventory/pages/EstoquePage.tsx:540, src/pages/Lotes.tsx:335, src/pages/Ondas.tsx:441, src/pages/Posicoes.tsx:382 e src/pages/Produtos.tsx:283: botão de limpar à mão -> removido (PADRAO-ALVO A9)
  - src/pages/Produtos.tsx:272: onChange -> (valor) => { setSearch(valor); setPage(1); } (PADRAO-ALVO A9)
  - src/features/quality/pages/TriagemPage.tsx:754: ref={searchRef} -> passa para SearchInput; o QuickScanner ao lado sai de dentro da div da busca e fica como irmão dela na mesma linha (PADRAO-ALVO A9)
  - src/features/quality/components/triagem-page/QuickScanner.tsx:57, botão que abre o leitor: absolute top-1/2 right-2 h-8 w-8 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary -> shrink-0 text-muted-foreground hover:text-primary, com 40 x 40 ao lado do campo (PADRAO-ALVO A8)
  - src/components/organisms/layout/Sidebar.tsx:110: usa SearchInput com inputClassName="border-sidebar-border/20 bg-sidebar-accent/30" (PADRAO-ALVO A9)
  - src/components/search/AdvancedSearch.tsx:52: usa SearchInput com inputClassName={showResultBadge ? "pr-32" : "pr-16"}; o botão de limpar que o arquivo já tem -> removido; o grupo da direita vai de right-2 para right-10, para não cobrir o X, e guarda o selo de resultados e o Loader2 de isSearching (PADRAO-ALVO A9)
  - Ficam de fora: src/pages/profile/ProfilePage.tsx:344 e :362, que não são busca (PADRAO-ALVO A9)
- Arquivos: `src/components/common/SearchInput.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`, busca `grep -rlE "pl-(8|9|10)" src --include=*.tsx`, `src/features/quality/components/triagem-page/QuickScanner.tsx`, `src/components/search/AdvancedSearch.tsx`
- Aceite:
  - Nenhuma busca montada à mão com lupa e campo: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/ProfilePage|SearchInput/.test(a))n+=(f.readFileSync(a,"utf8").match(/<Input\b(?:=>|[^>])*?\bpl-(?:8|9|10)\b/g)||[]).length;console.log(n)'` → 0 (hoje 37)
  - O componente único é usado nas 37 telas: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/<SearchInput\b/g)||[]).length;console.log(n)'` → 37 (hoje 0)
  - Em /lotes, 375 e 1366 px: digitar mostra o X; tocar nele esvazia o campo e o cursor continua nele
- Impacto: M · Esforço: M · Risco: M
- Depende de: E048, E049
- Status: [ ]

#### E055 — Reservar o efeito de clique aos cards que clicam

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: Todo card do sistema acende a borda e ganha sombra ao passar o mouse, mas só 7 dos 503 têm clique, e quatro itens mostram a mão de clique sem fazer nada.
- Usuário percebe: Hoje quase todo quadro reage ao mouse como se abrisse algo, e não abre. Depois só reage o que realmente abre.
- Evidência: `src/components/ui/card.tsx:10`, `src/pages/help/HelpPage.tsx:69`, `src/features/dashboard/components/IndexAtividade.tsx:120`, `src/components/wms/SerialNumber.tsx:53`, `src/features/shipping/components/VolumeChecklist.tsx:93`, `src/pages/Lotes.tsx:403`, `src/pages/Ondas.tsx:508`, `src/pages/Romaneios.tsx:572`, `src/features/picking/pages/PickingPage.tsx:507`, `src/features/quality/components/formulario/TriagemStatsCards.tsx:29`, `src/components/dashboard/DashboardKPIs.tsx:90` (503 usos de Card, 7 com clique; 31 classes de realce em cards sem clique; 71 cards com glass-card, que também sobe 2 px)
- Mudança:
  - src/components/ui/card.tsx:10: transition-all duration-300 hover:border-primary/20 hover:shadow-lg -> removidas (PADRAO-ALVO A13)
  - src/index.css, utilitário glass-card: bloco transition e bloco &:hover inteiros -> removidos (PADRAO-ALVO A13)
  - Nos 7 cards com onClick: classes hover:\* e transition-\* atuais -> cursor-pointer transition-colors duration-200 hover:border-primary/50. São src/components/kanban/LoteCard.tsx:34, src/components/produtos/ProductGrid.tsx:65, src/components/trocas/RegistroCard.tsx:56, src/features/inventory/components/inventory-page/InventoryActionCards.tsx:10 e :38, src/pages/Posicoes.tsx:435 e src/pages/notifications/NotificationsPage.tsx:439 (PADRAO-ALVO A13)
  - Em todo \<Card> sem onClick: hover:border-\*, hover:shadow-\*, hover:scale-\*, hover:-translate-\* e a classe transition-\* que os acompanha -> removidas (PADRAO-ALVO A13)
  - src/pages/help/HelpPage.tsx:69: group cursor-pointer transition-all hover:shadow-md -> removidas; em :72 transition-transform group-hover:scale-110 -> removidas (PADRAO-ALVO A13)
  - src/features/dashboard/components/IndexAtividade.tsx:120: cursor-pointer, transition-all e hover:pl-5 -> removidas; ficam transition-colors duration-200 hover:bg-muted/30 (PADRAO-ALVO A13)
  - src/components/wms/SerialNumber.tsx:53, texto deixado pela E018: "max-w-full min-w-0 shrink cursor-pointer gap-1 hover:bg-muted" -> "max-w-full min-w-0 shrink gap-1" e, só com onClick, "cursor-pointer hover:bg-muted" (PADRAO-ALVO A13)
  - src/features/shipping/components/VolumeChecklist.tsx:93: transition-all e hover:border-primary/50 -> removidas (PADRAO-ALVO A13)
- Arquivos: `src/components/ui/card.tsx`, `src/index.css`, `src/pages/help/HelpPage.tsx`, `src/features/dashboard/components/IndexAtividade.tsx`, `src/components/wms/SerialNumber.tsx`, `src/features/shipping/components/VolumeChecklist.tsx`, busca `grep -rlE "<Card" src --include=*.tsx`
- Aceite:
  - Base do card sem efeito de mouse: `grep -oE 'hover:[a-z]+' src/components/ui/card.tsx | wc -l` → 0 (hoje 2)
  - Nenhum card sem clique com classe de realce: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Card\b(?![^<]*?onClick)(?:=>|[^>])*?>/g)||[])n+=(b.match(/\bhover:(?:border|shadow|scale|-translate)\S*/g)||[]).length;console.log(n)'` → 0 (hoje 31)
  - Nenhuma mão de clique em card de ajuda ou linha de atividade: `grep -oE 'cursor-pointer' src/pages/help/HelpPage.tsx src/features/dashboard/components/IndexAtividade.tsx | wc -l` → 0 (hoje 2)
  - Em /lotes, 1366 px com mouse: passar sobre um card não muda borda, sombra nem posição
- Impacto: M · Esforço: M · Risco: B
- Depende de: E018
- Status: [ ]

#### E056 — Usar um só card de indicador

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Há um card de indicador oficial com 15 usos, cinco versões paralelas com 21 usos e 16 grupos montados à mão, com número de 24 ou 30 px e ícone em quatro formatos.
- Usuário percebe: Hoje os quadros de números do topo mudam de tamanho, ícone e posição a cada tela. Depois todos têm o mesmo desenho.
- Evidência: `src/components/ui/stat-card.tsx:14`, `src/components/ocupacao/KPICard.tsx:14`, `src/components/kpis/KPICardWithAlert.tsx:68`, `src/pages/admin/BackendHealthPage.tsx:69`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:53`, `src/features/analytics/pages/OperationalMonitorPage.tsx:66`, `src/components/alertas/AlertasResumoCards.tsx:37`, `src/components/produtividade/ProdutividadeKPIs.tsx:24`, `src/components/analytics/abc/ABCStatsCards.tsx:48`, `src/components/trocas/TrocasKPIs.tsx:26`, `src/pages/SetorConserto.tsx:157` (15 usos do canônico; 21 usos de 5 paralelos (KPICard 5, KPICardWithAlert 4, StatCard local 4, KpiCard 4, MetricCard 4); 16 grupos à mão)
- Mudança:
  - src/components/ui/stat-card.tsx, props: title, value, icon, trend, className, loading -> as mesmas mais unit?: string, description?: React.ReactNode, tone?: "primary" | "success" | "warning" | "destructive" | "info" | "neutral" (padrão primary), progress?: number, dica?: string, trend.inverted?: boolean e children?: React.ReactNode (PADRAO-ALVO A9)
  - src/components/ui/stat-card.tsx, card: \<Card className={className}> -> \<Card className={cn("h-full", className)}> (PADRAO-ALVO A5)
  - src/components/ui/stat-card.tsx, miolo: pt-6 -> p-4 (PADRAO-ALVO A4)
  - src/components/ui/stat-card.tsx, rótulo: text-sm text-muted-foreground -> texto-apoio text-muted-foreground (PADRAO-ALVO A2)
  - src/components/ui/stat-card.tsx, número: text-2xl font-bold -> numero-destaque; break-words, tabular-nums, min-w-0 e gap-3 da E019 ficam; unit entra depois do número em texto-apoio text-muted-foreground (PADRAO-ALVO A2)
  - src/components/ui/stat-card.tsx, ícone: rounded-full bg-primary/10 p-2 com h-5 -> flex h-10 w-10 shrink-0 items-center justify-center rounded-lg com ícone h-5 w-5, à direita (PADRAO-ALVO A8)
  - src/components/ui/stat-card.tsx, cor do quadro: primary bg-primary/10 text-primary; success bg-success/10 text-success; warning bg-warning/10 text-warning; destructive bg-destructive/10 text-destructive; info bg-info/10 text-info; neutral bg-muted text-muted-foreground (PADRAO-ALVO B1)
  - src/components/ui/stat-card.tsx, tendência: text-green-600 e text-red-600 -> text-success e text-destructive; com trend.inverted as duas cores trocam; valor 0 usa ícone Minus e text-muted-foreground (PADRAO-ALVO C2)
  - src/components/ui/stat-card.tsx, abaixo do número: description em texto-apoio text-muted-foreground; progress como \<Progress className="mt-3 h-2" /> com a barra na cor do tone; children no fim (PADRAO-ALVO A9)
  - src/components/ui/stat-card.tsx, dica: quando vem preenchida, botão com ícone Info de 16 px ao lado do rótulo, aria-label "Sobre " mais o título, dentro de Tooltip com o texto; guarda as explicações que DashboardKPIs e EstoqueStatsCards já mostram (PADRAO-ALVO A9)
  - src/components/ocupacao/KPICard.tsx -> arquivo apagado; os 5 usos de src/pages/OcupacaoVisual.tsx:175 a :201 viram StatCard: label -> title, subtitle -> description, tons primary, info, success, warning, destructive nessa ordem (PADRAO-ALVO A9 e B2)
  - src/components/kpis/KPICardWithAlert.tsx: visual próprio -> StatCard com unit, progress, description "Meta: N" e tone destructive quando crítico; KPITrendIndicator e o ícone de situação da meta vão em children; o anel do estado crítico fica; as animações infinitas de :46, :62 e :98 -> removidas (PADRAO-ALVO A9 e A13)
  - src/pages/admin/BackendHealthPage.tsx:69, StatCard local -> apagado; os 4 usos importam o canônico: label -> title, hint -> description, tone danger -> destructive e default -> neutral, minigráfico -> children (PADRAO-ALVO A9)
  - src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx:53, KpiCard local -> apagado; titulo -> title, valor -> value, detalhe -> description (PADRAO-ALVO A9)
  - src/features/analytics/pages/OperationalMonitorPage.tsx:66, MetricCard local -> apagado; label -> title, subtitle -> description, tons primary, info, warning, destructive nessa ordem; a seta sem número vai em children; animate-pulse -> removido (PADRAO-ALVO A9 e A13)
  - Os 16 grupos à mão -> StatCard com o mesmo rótulo, valor e ícone; o tom vem da cor atual do ícone: verde success, amarelo e laranja warning, vermelho destructive, azul info, cinza neutral, laranja da marca primary. São ABCStatsCards, AlertasResumoCards, CyclicInventoryStats, DashboardKPIs, DivergenciasKPIs, EstoqueStatsCards, FornecedoresKPICards, IndexKPIs, InventoryStats, ProdutividadeKPIs, ProdutosStats, RastreabilidadeKPIs, TarefaStats, TelemetryStatsCards, TriagemStatsCards e TrocasKPIs (PADRAO-ALVO A9 e B2)
  - IndexQuickStats fica como está: são três linhas dentro de um card, e trocar por StatCard criaria card dentro de card (PADRAO-ALVO A6)
  - src/components/dashboard/DashboardKPIs.tsx: só os 4 KPIItem viram StatCard, com subValue -> unit e tooltip -> dica; ocupação usa os limites de hoje: 90 ou mais destructive, 70 ou mais warning, abaixo success. Os dois cards largos, Triagens Hoje e Fluxo Operacional, com data-testid sparkline-7dias, ficam, e o teste DashboardKPIs.test.tsx não muda (PADRAO-ALVO A9)
  - src/features/dashboard/components/IndexKPIs.tsx: o clique e o TooltipTrigger ficam no motion.div de fora; sublabel -> description, danger -> destructive, default -> primary; o selo 10/10 vai em children; carregando usa loading do StatCard (PADRAO-ALVO A9)
  - EstoqueStatsCards: o primeiro card, com anel de progresso em duas colunas, vira StatCard com progress, dica e tom pelos limites de hoje, acima de 90 destructive e acima de 70 warning; sem col-span (PADRAO-ALVO A5 e A9)
  - src/pages/SetorConserto.tsx:155 a :192, 4 cards à mão -> StatCard com tons warning, neutral, success, destructive (PADRAO-ALVO A9)
  - Grade desses grupos: grid-cols-2 md:grid-cols-4 e grid-cols-1 md:grid-cols-4 -> grid grid-cols-2 gap-4 lg:grid-cols-4; ocupação, TriagemStatsCards e, quando mostra vencidos, TrocasKPIs ficam com lg:grid-cols-5; InventoryStats, com 3 itens, fica com grid-cols-1 gap-4 md:grid-cols-3, e o texto de rodapé dele vai em description (PADRAO-ALVO A5)
- Arquivos: `src/components/ui/stat-card.tsx`, `src/components/ocupacao/KPICard.tsx`, `src/pages/OcupacaoVisual.tsx`, `src/components/kpis/KPICardWithAlert.tsx`, `src/pages/admin/BackendHealthPage.tsx`, `src/features/multiWarehouse/pages/MultiWarehouseDashboardPage.tsx`, `src/features/analytics/pages/OperationalMonitorPage.tsx`, `src/pages/SetorConserto.tsx`, `src/components/analytics/abc/ABCStatsCards.tsx`, `src/components/alertas/AlertasResumoCards.tsx`, `src/components/divergencias/DivergenciasKPIs.tsx`, `src/components/fornecedores/FornecedoresKPICards.tsx`, `src/components/produtividade/ProdutividadeKPIs.tsx`, `src/components/produtos/ProdutosStats.tsx`, `src/components/rastreabilidade/RastreabilidadeKPIs.tsx`, `src/components/tarefas/TarefaStats.tsx`, `src/components/telemetry/TelemetryStatsCards.tsx`, `src/components/trocas/TrocasKPIs.tsx`, `src/components/dashboard/DashboardKPIs.tsx`, `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx`, `src/features/inventory/components/inventory-page/InventoryStats.tsx`, `src/features/quality/components/formulario/TriagemStatsCards.tsx`, busca `grep -rlE "EstoqueStatsCards|IndexKPIs" src --include=*.tsx`
- Aceite:
  - Nenhum card de indicador paralelo em uso: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/<(?:KPICard|KpiCard|MetricCard)\b/g)||[]).length;console.log(n)'` → 0 (hoje 13)
  - Nenhum card de indicador definido dentro de página: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/ui\/stat-card/.test(a))n+=(f.readFileSync(a,"utf8").match(/(?:function|const) (?:StatCard|KpiCard|MetricCard|KPICard)\b/g)||[]).length;console.log(n)'` → 0 (hoje 5)
  - Os grupos à mão usam o canônico: arquivos de grupo sem StatCard: `for f in ABCStatsCards AlertasResumoCards CyclicInventoryStats DashboardKPIs DivergenciasKPIs EstoqueStatsCards FornecedoresKPICards IndexKPIs InventoryStats ProdutividadeKPIs ProdutosStats RastreabilidadeKPIs TarefaStats TelemetryStatsCards TriagemStatsCards TrocasKPIs; do find src -name "$f.tsx" | xargs grep -L '<StatCard'; done | wc -l` → 0 (hoje 16)
  - Em /ocupacao, 1366 px: os 5 indicadores têm a mesma altura, com e sem linha de apoio
- Impacto: A · Esforço: G · Risco: M
- Depende de: E019, E028, E029, E030
- Status: [ ]

#### E057 — Criar as variantes de estado do selo

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O selo só tem quatro variantes, sem sucesso, alerta e informação, e nasce com texto de 10 px em preto e caixa alta; por isso dezenas de selos são pintados à mão.
- Usuário percebe: Hoje os selos de situação são pequenos, em letras maiúsculas, e cada tela pinta de um jeito. Depois ficam legíveis e com as mesmas cores em todo o sistema.
- Evidência: `src/components/ui/badge.tsx:7`, `src/components/ui/badge.tsx:11`, `src/pages/admin/AuditLogPage.tsx:109`, `src/pages/quality/QualityPage.tsx:126`, `src/pages/AjustesEstoque.tsx:162`, `src/pages/Ondas.tsx:522`, `src/components/security/PasswordResetApproval.tsx:79`, `src/features/shipping/components/VolumeChecklist.tsx:106`, `src/features/dashboard/components/IndexAtividade.tsx:161`, `src/components/gamificacao/DesafiosDiarios.tsx:276`, `src/pages/IntegracaoTransportadoras.tsx:204` (321 usos de Badge; 0 das 3 variantes de estado; 95 classes de fundo pintadas à mão; 114 tamanhos de texto escritos em selo)
- Mudança:
  - src/components/ui/badge.tsx:7: rounded-lg border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider transition-all duration-200 -> gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium transition-colors duration-200 [&>svg]:size-3 [&>svg]:shrink-0; whitespace-nowrap e shrink-0 da E018 ficam (PADRAO-ALVO A2 e A6)
  - src/components/ui/badge.tsx, variante nova success: border-success/30 bg-success/10 text-success (PADRAO-ALVO A9 e B1)
  - src/components/ui/badge.tsx, variante nova warning: border-warning/30 bg-warning/10 text-warning (PADRAO-ALVO A9 e B1)
  - src/components/ui/badge.tsx, variante nova info: border-info/30 bg-info/10 text-info (PADRAO-ALVO A9 e B1)
  - src/components/ui/badge.tsx, destructive: border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80 -> border-destructive/30 bg-destructive/10 text-destructive (PADRAO-ALVO B1)
  - src/components/ui/badge.tsx, default e secondary: hover:bg-primary/80 e hover:bg-secondary/80 -> removidas, selo não clica (PADRAO-ALVO A13)
  - Selo pintado com bg-success, bg-green-\* ou bg-emerald-\* -> variant="success" sem classe de cor (PADRAO-ALVO B1 e C2)
  - Selo pintado com bg-warning, bg-yellow-\*, bg-amber-\* ou bg-orange-\* -> variant="warning" sem classe de cor (PADRAO-ALVO B1 e C2)
  - Selo pintado com bg-destructive ou bg-red-\* -> variant="destructive" sem classe de cor (PADRAO-ALVO B1 e C2)
  - Selo pintado com bg-info ou bg-blue-\* -> variant="info" sem classe de cor (PADRAO-ALVO B1 e C2)
  - Selo pintado com bg-primary sólido -> variant="default"; com bg-primary/5, /10 ou /20 -> variant="outline" className="border-primary/30 text-primary" (PADRAO-ALVO B1)
  - Selo pintado com bg-muted -> variant="secondary"; com bg-background, bg-card, bg-white ou degradê -> variant="outline" sem fundo (PADRAO-ALVO B1)
  - src/pages/profile/ProfilePage.tsx:296: bg-white/20 -> variant="secondary" sem classe de cor (PADRAO-ALVO B1)
  - Em toda tag \<Badge>: h-4 e h-5 -> removidos, porque a letra de 12 px não cabe em 16 px; ficam os contadores redondos de src/components/notifications/NotificationCenter.tsx:114, src/components/security/PasswordResetApproval.tsx:130, src/features/inventory/components/EstoqueFilterSheet.tsx:75 e src/features/inventory/pages/EstoquePage.tsx:565 (PADRAO-ALVO A2)
  - Em toda tag \<Badge>: text-xs, text-sm, text-[8px] a text-[11px], font-bold, font-black, uppercase e tracking-\* -> removidas (PADRAO-ALVO A2)
  - Em todo ícone dentro de \<Badge>: mr-1 e ml-1 -> removidos, o vão vem do gap-1 (PADRAO-ALVO A4)
  - Texto de selo escrito em maiúsculas no código -> caixa de sentença, exceto sigla (PADRAO-ALVO A2)
  - src/features/picking/pages/PickingPage.tsx:259: TAREFA EM ANDAMENTO -> Tarefa em andamento; `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx:160`: getByText("TAREFA EM ANDAMENTO") -> getByText("Tarefa em andamento") (PADRAO-ALVO A2)
- Arquivos: `src/components/ui/badge.tsx`, busca `grep -rl "<Badge" src --include=*.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx`
- Aceite:
  - As três variantes de estado existem: `grep -E '^ +(success|warning|info):' src/components/ui/badge.tsx | wc -l` → 3 (hoje 0)
  - Base do selo sem 10 px, preto, caixa alta e espaçamento largo: `grep -oE 'text-\[10px\]|font-black|uppercase|tracking-wider' src/components/ui/badge.tsx | wc -l` → 0 (hoje 4)
  - Nenhum selo com fundo pintado à mão: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Badge\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/\bbg-(?!transparent)[a-z]+/g)||[]).length;console.log(n)'` → 0 (hoje 95)
  - Nenhum selo com tamanho de texto próprio: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Badge\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/\btext-(?:xs|sm|\[\d+px\])/g)||[]).length;console.log(n)'` → 0 (hoje 114)
- Impacto: A · Esforço: M · Risco: M
- Depende de: E018, E029, E030
- Status: [ ]

#### E058 — Usar uma só fonte de cor e rótulo para cada status

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O arquivo central de status tem um único uso e contradiz o padrão, e 38 mapas locais mais 6 funções dão cor e nome diferentes para o mesmo status.
- Usuário percebe: Hoje Ocupado aparece verde numa tela, azul em outra e laranja em outra. Depois cada situação tem uma só cor e um só nome no sistema todo.
- Evidência: `src/lib/statusColors.ts:9`, `src/components/conferencia/conferenciaHelpers.ts:3`, `src/components/ocupacao/types.ts:30`, `src/features/inventory/components/EstoqueMapaTab.tsx:26`, `src/pages/Posicoes.tsx:60`, `src/pages/Lotes.tsx:73`, `src/features/receiving/pages/RecebimentoPage.tsx:50`, `src/pages/Romaneios.tsx:78`, `src/components/trocas/StatusBadge.tsx:16`, `src/types/tarefas.ts:23`, `src/components/governanca/GovernancaHelpers.ts:17`, `src/components/rastreabilidade/constants.ts:49` (38 mapas locais de status, prioridade ou tipo e 6 funções getStatusBadge ou getSeverityBadge; 1 importador de statusColors.ts)
- Mudança:
  - src/lib/statusColors.ts, tipo: StatusVariant = success | danger | warning | info | default -> StatusTom = "secondary" | "info" | "success" | "warning" | "destructive", os mesmos nomes das variantes do selo; getStatusTom continua aceitando as chaves success, danger, warning e info usadas em src/features/dashboard/components/IndexAtividade.tsx:139 e :162, e critical e warning da severidade em src/components/charts/AlertasCharts.tsx:17: danger e critical dão destructive (PADRAO-ALVO A9)
  - src/lib/statusColors.ts, neutro (secondary): aguardando, pendente, pending, rascunho, agendado, reagendado, cancelado, cancelada, manutencao, inativo, aberto, aguardando_transporte, ignorado, dismissed, descartada, desconhecido, expirado, postado, posted (PADRAO-ALVO B2)
  - src/lib/statusColors.ts, info: em_transito, transito, in_transit, em_rota, entrega, out_for_delivery, enviado, recebido, em_conferencia, em_andamento, atribuida, em_separacao, embalagem, ocupado, confirmado, em_triagem, triagem, parecer, reconhecido, expedido (PADRAO-ALVO B2)
  - src/lib/statusColors.ts, sucesso (success): conferido, aprovado, aprovada, approved, autorizado, concluido, concluida, finalizado, encerrado, encerrada, entregue, delivered, resolvido, recuperado, ativo, livre, disponivel, armazenado, processado, pago, ok (PADRAO-ALVO B2)
  - src/lib/statusColors.ts, alerta (warning): quarentena, parcial, ressalva, condicional, em_analise, investigacao, investigando, reservado, em_recuperacao, a_vencer, devolvido, slow (PADRAO-ALVO B2)
  - src/lib/statusColors.ts, erro (destructive): divergencia, reprovado, recusado, rejeitado, rejeitada, bloqueado, vencido, atrasada, sucata, descartado, falhou, erro, error, very_slow, alerta_ativo (PADRAO-ALVO B2)
  - src/lib/statusColors.ts, prioridade: baixa secondary, media info, alta warning, urgente destructive; curva: A success, B warning, C info (PADRAO-ALVO B2)
  - src/lib/statusColors.ts, funções: getStatusTom(status), getPrioridadeTom(prioridade), getCurvaTom(curva), getStatusLabel(status, genero?: "f") que, em rótulo de uma palavra terminado em o, troca o o final por a, getStatusClasses(status) com bg-TOM/10 text-TOM border-TOM/30, getStatusCor(status) com hsl(var(--TOM)) para gráfico; status fora da lista -> secondary e o texto recebido (PADRAO-ALVO A9)
  - src/lib/statusColors.ts, neutro nas classes: bg-muted text-muted-foreground border-border; em getStatusCor: hsl(var(--muted-foreground)) (PADRAO-ALVO B1)
  - src/lib/statusColors.ts, rótulos: Aguardando, Pendente, Rascunho, Agendado, Reagendado, Cancelado, Em manutenção, Inativo, Em trânsito, Em rota, Enviado, Recebido, Em conferência, Em andamento, Atribuído, Em separação, Embalagem, Ocupado, Confirmado, Em triagem, Conferido, Aprovado, Autorizado, Concluído, Finalizado, Encerrado, Entregue, Resolvido, Recuperado, Ativo, Livre, Disponível, Armazenado, Quarentena, Parcial, Com ressalva, Condicional, Em análise, Em investigação, Reservado, Em recuperação, A vencer, Devolvido, Divergência, Reprovado, Recusado, Rejeitado, Bloqueado, Vencido, Atrasado, Sucata, Descartado, Falhou, Lenta, Muito lenta, Erro, Aguardando transporte, Ignorado, Reconhecido, Expirado, Parecer emitido, Expedido, Triagem, Processado, Pago, Desconhecido, Aberto; transportadora: entrega e out_for_delivery Saiu para entrega, transito e in_transit Em trânsito, postado e posted Postado, delivered Entregue; severidade: info Info, warning Aviso, critical Crítico, como hoje (PADRAO-ALVO A2 e B2)
  - Posição, tarefa, onda e contagem chamam getStatusLabel(status, "f"): Ocupada, Reservada, Bloqueada, Concluída, Cancelada, Atrasada (PADRAO-ALVO B2)
  - Alerta com status ativo: getStatusTom("ativo") -> getStatusTom("alerta_ativo"), com rótulo Ativo, porque alerta ativo é problema aberto (PADRAO-ALVO B2)
  - Os 38 mapas locais e as 6 funções -> apagados; o selo vira \<Badge variant={getStatusTom(status)}>{getStatusLabel(status)}\</Badge> (PADRAO-ALVO A9)
  - Onde o mapa também guarda ícone: fica só um mapa iconeStatus com o ícone, sem cor nem rótulo (PADRAO-ALVO B1, regra 4)
  - src/components/ocupacao/types.ts: heatValue fica num mapa próprio, calorPorStatus, com os valores de hoje, usado em src/components/ocupacao/RackView.tsx:138 e :202 (PADRAO-ALVO B2)
  - Tela que percorre o mapa para montar filtro, legenda ou gráfico (OcupacaoToolbar.tsx:92 e :155, useGestaoTarefasPage.ts:107, EstoqueMapaTab.tsx:327, GestaoTarefas.tsx:237, Ondas.tsx:456, Lotes.tsx:360 e Posicoes.tsx:396): fica uma lista listaStatus só com as chaves, na mesma ordem, e o texto vem de getStatusLabel (PADRAO-ALVO B2)
  - Texto que hoje vem de t() continua vindo de t(): webhookEvents.status.\* em src/pages/admin/WebhookEventsPage.tsx e lotes.quarentena em src/pages/Lotes.tsx; ali só o tom muda (PADRAO-ALVO B2)
  - `src/components/trocas/__tests__/statusTrocas.test.ts:7`, :27 e :28: importar statusConfig de ../StatusBadge -> importar getStatusLabel de @/lib/statusColors e iconeStatus de ../StatusBadge; statusConfig[passo]?.label -> getStatusLabel(passo); statusConfig[passo]?.icon -> iconeStatus[passo] (PADRAO-ALVO B2)
  - Quadros de posição (EstoqueMapaTab, EstoquePage, EstoqueFilterSheet, posicao-detalhes/types, ocupacao/types): bg e border locais -> getStatusClasses(status); livre passa de cinza a sucesso e ocupado passa de sucesso a info (PADRAO-ALVO B2)
  - Emoji de status em posicao-detalhes/types.ts, TelemetryTable.tsx:41, :47 e :53 e AdminTelemetriaPage.tsx:336, :342 e :348 -> removidos (PADRAO-ALVO B1)
  - src/components/rastreabilidade/constants.ts, tipoColors -> tipoTom: info em recebimento_nf, recebimento_entrada, conferencia, triagem_inicio, triagem_conferencia, transferencia, separacao, conferencia_expedicao, carregamento, saida_transporte, saida_para_gravacao, saida_para_manuseio e expedicao_saida_conferencia; success em triagem_fim, armazenamento, armazenamento_pallet, entrega, retorno_da_gravacao, retorno_do_manuseio, setor_conserto_saida e expedicao_saida_liberado; warning em reserva, devolucao, ajuste_estoque e setor_conserto_entrada; destructive em perda_confirmada (PADRAO-ALVO B2)
  - src/components/relatorios/RelatorioTable.tsx:14: cores por tipo -> tipoTom de src/components/rastreabilidade/constants.ts (PADRAO-ALVO B2)
  - src/components/charts/LotesCharts.tsx:22, RecebimentoCharts.tsx:43, OndasCharts.tsx:33, RomaneiosCharts.tsx:16, AlertasCharts.tsx:17 e :39 e src/features/dashboard/hooks/useDashboard.ts:211: mapa colors -> getStatusCor(status); name: k -> getStatusLabel(k) (PADRAO-ALVO B2 e B3)
  - Nesses gráficos, fatias do mesmo tom usam fillOpacity 1, 0.7 e 0.45 na ordem em que aparecem, para continuarem distintas; o nome fica na legenda (PADRAO-ALVO B1, regra 4, e B3)
- Arquivos: `src/lib/statusColors.ts`, busca `grep -rlE "statusConfig|statusColors?|statusLabels?|STATUS_PEDIDO|STATUS_CONTAGEM|STATUS_LABEL|COR_STATUS|VARIANTE_STATUS|prioridadeColors|tipoColors|getStatusBadge|getSeverityBadge" src`, `src/components/trocas/__tests__/statusTrocas.test.ts`
- Aceite:
  - Nenhum mapa local de cor ou rótulo de status: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/lib\/statusColors/.test(a))n+=(f.readFileSync(a,"utf8").match(/const (?:statusConfig|statusEntregaConfig|statusColors?|statusLabels?|COR_STATUS|ROTULO_STATUS|ROTULO_STATUS_PEDIDO|STATUS_CONTAGEM|STATUS_PEDIDO|STATUS_LABEL|STATUS_REPOSICAO|VARIANTE_STATUS|prioridadeColors|tipoColors)\b/g)||[]).length;console.log(n)'` → 0 (hoje 38)
  - Nenhuma função local de selo de status: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/const (?:getStatusBadge|getSeverityBadge) =/g)||[]).length;console.log(n)'` → 0 (hoje 6)
  - Em /estoque, /posicoes e /ocupacao, 1366 px, nos dois temas: Livre é verde, Ocupada é azul, Reservada é amarela e Bloqueada é vermelha nas três telas
- Impacto: A · Esforço: G · Risco: A
- Depende de: E029, E030, E057
- Status: [ ]

#### E059 — Compactar as linhas de tabela para caberem 8 em 1366 x 768

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: Cada célula tem 16 px de folga em cima e embaixo e o cabeçalho tem 48 px, então a linha passa de 52 px e chega a 68 px quando há botão. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje cabem poucas linhas na tela e é preciso rolar para comparar. Depois cabem pelo menos 8 linhas sem rolar a tabela.
- Evidência: `src/components/ui/table.tsx:78`, `src/components/ui/table.tsx:64`, `src/pages/admin/WebhookEventsPage.tsx:122`, `src/components/alertas/AlertasHistoricoTable.tsx:154`, `src/components/kpis-page/KPIMetasTable.tsx:73`, `src/pages/AjustesEstoque.tsx:482`, `src/pages/admin/UsersPage.tsx:470`, `src/components/compras/PedidosCompraTabela.tsx:81` (32 arquivos vivos usam a tabela; 30 botões acima de 32 px dentro de célula)
- Mudança:
  - src/components/ui/table.tsx, TableCell: p-4 -> px-4 py-2 has-[button]:py-1 (PADRAO-ALVO A9, linha de 36 a 40)
  - src/components/ui/table.tsx, TableHead: h-12 px-4 -> h-10 px-4 (PADRAO-ALVO A8)
  - Em todo \<Button size="sm"> dentro de \<TableCell>: acrescentar className h-8 (PADRAO-ALVO A8, mínimo 32 na linha)
  - Em todo \<Button size="icon"> dentro de \<TableCell>: acrescentar className h-8 w-8 (PADRAO-ALVO A8, mínimo 32 na linha)
  - Células de mensagem com colSpan (py-8, h-32 e p-2) -> ficam como estão, não são linha de dado (PADRAO-ALVO A9)
- Arquivos: `src/components/ui/table.tsx`, busca `grep -rl "<TableCell" src --include=*.tsx`
- Aceite:
  - Base da tabela sem p-4 na célula nem 48 px no cabeçalho: `grep -oE '"p-4 align|"h-12 px-4' src/components/ui/table.tsx | wc -l` → 0 (hoje 2)
  - Nenhum botão acima de 32 px dentro de célula: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<TableCell\b[\s\S]*?<\/TableCell>/g)||[])n+=(b.match(/<Button\b(?!(?:=>|[^>])*?\bh-8\b)/g)||[]).length;console.log(n)'` → 0 (hoje 30)
  - Em /admin/usuarios, 1366 x 768, com 20 registros: linha de uma linha de texto mede de 36 a 40 px e a tabela mostra 8 linhas inteiras dentro da própria área
- Impacto: M · Esforço: P · Risco: B
- Depende de: E049
- Status: [ ]

#### E060 — Fixar o cabeçalho das tabelas longas

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O nome das colunas some ao rolar, porque a caixa da tabela não tem altura máxima e o cabeçalho não é fixo. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje, ao descer a lista, você perde o nome das colunas. Depois ele fica parado no topo da tabela.
- Evidência: `src/components/ui/table.tsx:7`, `src/components/ui/table.tsx:64`, `src/pages/AjustesEstoque.tsx:438`, `src/pages/admin/WebhookEventsPage.tsx:78` (0 de 1 componente de tabela com cabeçalho fixo; 32 arquivos vivos dependem dele)
- Mudança:
  - src/components/ui/table.tsx, Table: acrescentar a prop containerClassName?: string (PADRAO-ALVO A9)
  - src/components/ui/table.tsx:7: relative w-full overflow-auto -> cn("relative max-h-[70dvh] w-full overflow-auto", containerClassName) (PADRAO-ALVO A9)
  - src/components/ui/table.tsx, TableHead: acrescentar sticky top-0 z-fixo bg-card after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border (PADRAO-ALVO A7 e A9)
  - Coluna de ação presa à direita pela E014: no cabeçalho dela fica z-fixo com right-0; na célula fica z-conteudo; as classes before: da E014, que desenham a linha separadora, ficam (PADRAO-ALVO A7)
  - Tabela dentro de caixa que já rola (src/components/DataImporter.tsx:150 e src/features/receiving/components/ImportarNFDialog.tsx): containerClassName="max-h-none overflow-visible" (PADRAO-ALVO A9)
- Arquivos: `src/components/ui/table.tsx`, `src/components/DataImporter.tsx`, `src/features/receiving/components/ImportarNFDialog.tsx`
- Aceite:
  - O cabeçalho da tabela é fixo: `grep -E 'sticky top-0' src/components/ui/table.tsx | wc -l` → 1 (hoje 0)
  - Caixa da tabela sem limite de altura: `grep -E '"relative w-full overflow-auto"' src/components/ui/table.tsx | wc -l` → 0 (hoje 1)
  - Em /ajustes, 1366 x 768 e 375 px, com 50 registros: ao rolar a tabela até o fim, a linha com os nomes das colunas continua visível, opaca e acima das linhas, nos dois temas
- Impacto: M · Esforço: P · Risco: M
- Depende de: E014, E021, E036, E059
- Status: [ ]

#### E061 — Criar uma só paginação

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Seis telas montam a paginação à mão, com textos, posições e botões diferentes, e uma delas usa só setas sem nome. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje cada lista diz a página de um jeito. Depois todas mostram o mesmo texto e os mesmos botões Anterior e Próximo.
- Evidência: `src/pages/admin/AuditLogPage.tsx:354`, `src/pages/Produtos.tsx:353`, `src/features/quality/pages/TriagemPage.tsx:853`, `src/pages/customers/CustomersPage.tsx:425`, `src/features/inventory/components/seguranca/TabelaSeguranca.tsx:111`, `src/pages/admin/WebhookEventsPage.tsx:138` (6 montagens em 6 arquivos, 12 botões; 0 componente de paginação)
- Mudança:
  - src/components/ui/pagination.tsx (novo): export function Pagination com props pagina: number (começa em 1), totalPaginas: number, onMudar: (pagina: number) => void, total?: number, porPagina?: number, carregando?: boolean (PADRAO-ALVO A9)
  - src/components/ui/pagination.tsx, caixa: \<nav aria-label={t("common.paginacao")} className="flex flex-col items-center justify-between gap-2 border-t pt-3 sm:flex-row">, igual ao modelo de AuditLogPage.tsx:354 (PADRAO-ALVO A9)
  - src/components/ui/pagination.tsx, à esquerda, com total e porPagina: t("common.paginacaoFaixa") -> Mostrando 1 a 20 de 300, em text-sm text-muted-foreground tabular-nums (PADRAO-ALVO A2 e B5)
  - src/components/ui/pagination.tsx, à direita: Button variant="outline" size="sm" className="h-8" com ChevronLeft e t("common.previous"), texto t("common.paginacaoPagina") -> Página 1 de 15, e Button igual com t("common.next") e ChevronRight (PADRAO-ALVO A8, 32 na paginação)
  - src/components/ui/pagination.tsx, limites: Anterior desabilitado em pagina <= 1 ou carregando; Próximo desabilitado em pagina >= totalPaginas ou carregando; total igual a 0 devolve null; com totalPaginas menor que 2 não há botões: mostra só a faixa quando total e porPagina vieram, senão devolve null (PADRAO-ALVO A9)
  - src/i18n/locales/pt-BR.json, en.json e es.json: chaves common.paginacao (Paginação, Pagination, Paginación), common.paginacaoFaixa (Mostrando {{de}} a {{ate}} de {{total}}, Showing {{de}} to {{ate}} of {{total}}, Mostrando {{de}} a {{ate}} de {{total}}) e common.paginacaoPagina (Página {{pagina}} de {{total}}, Page {{pagina}} of {{total}}, Página {{pagina}} de {{total}}) (PADRAO-ALVO A9)
  - src/pages/admin/AuditLogPage.tsx:354 a :382 -> \<Pagination pagina={page} totalPaginas={totalPaginas} onMudar={setPage} total={count} porPagina={pageSize} /> (PADRAO-ALVO A9)
  - src/pages/admin/WebhookEventsPage.tsx:137 a :165 -> o texto t("webhookEvents.contagem", { total }) fica logo acima e entra \<Pagination pagina totalPaginas onMudar /> com os valores da tela, sem total, porque WebhookEventsPage.test.tsx procura "2 eventos" (PADRAO-ALVO A9)
  - src/pages/Produtos.tsx:353 a :377 -> \<Pagination pagina={page} totalPaginas={Math.ceil(total / PAGE_SIZE)} onMudar={setPage} carregando={isFetching} />; o span data-testid="produtos-contagem" fica logo acima, com o texto de hoje (PADRAO-ALVO A9)
  - src/features/quality/pages/TriagemPage.tsx:852 a :881 -> \<Pagination pagina={currentPage} totalPaginas={totalPages} onMudar={setCurrentPage} total={filteredAndSortedItems.length} porPagina={ITEMS_PER_PAGE} /> (PADRAO-ALVO A9)
  - src/pages/customers/CustomersPage.tsx:424 a :451 -> \<Pagination pagina={page} totalPaginas={totalPages} onMudar={setPage} carregando={isFetching} /> (PADRAO-ALVO A9)
  - src/features/inventory/components/seguranca/TabelaSeguranca.tsx:110 a :131 -> \<Pagination pagina={pagina + 1} totalPaginas={totalPaginas} onMudar={(p) => setPagina(p - 1)} /> (PADRAO-ALVO A9)
  - `src/pages/__tests__/ProdutosPage.test.tsx:147`: name "Próxima" -> "Próximo"; :157 e :158, com total 10 e uma só página: getByRole(...).toBeDisabled() -> queryByRole("button", { name: "Próximo" }) e queryByRole("button", { name: "Anterior" }) nulos; as contagens não mudam (PADRAO-ALVO A9)
- Arquivos: `src/components/ui/pagination.tsx` (novo), `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`, `src/pages/admin/AuditLogPage.tsx`, `src/pages/admin/WebhookEventsPage.tsx`, `src/pages/Produtos.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/features/inventory/components/seguranca/TabelaSeguranca.tsx`, `src/pages/__tests__/ProdutosPage.test.tsx`
- Aceite:
  - Nenhum botão de página montado à mão nas 6 telas: `cat src/pages/admin/AuditLogPage.tsx src/pages/admin/WebhookEventsPage.tsx src/pages/Produtos.tsx src/features/quality/pages/TriagemPage.tsx src/pages/customers/CustomersPage.tsx src/features/inventory/components/seguranca/TabelaSeguranca.tsx | grep -E 'onClick=.*(setPage|setPagina|setCurrentPage)\(\(' | wc -l` → 0 (hoje 12)
  - As 6 telas usam o componente: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/<Pagination\b/g)||[]).length;console.log(n)'` → 6 (hoje 0)
  - Em /clientes, 375 e 1366 px, com mais de uma página: aparece Página 1 de N, com Anterior desabilitado na primeira e Próximo desabilitado na última
- Impacto: M · Esforço: M · Risco: B
- Depende de: E049
- Status: [ ]

#### E062 — Reduzir os modais a três larguras com rolagem no corpo

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Os 69 modais usam 15 larguras e, quando o conteúdo passa da tela, o título e os botões rolam junto e saem da vista. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje, em tela baixa, o botão de salvar de alguns modais fica fora da vista. Depois o título e os botões ficam sempre visíveis e só o meio rola.
- Evidência: `src/components/ui/dialog.tsx:39`, `src/components/ui/alert-dialog.tsx:37`, `src/components/compras/PedidoCompraDialog.tsx:172`, `src/components/produtos/BulkImportDialog.tsx:82`, `src/components/produtos/ProdutoDetailDialog.tsx:80`, `src/features/inventory/components/NovoLoteDialog.tsx:120`, `src/pages/AjustesEstoque.tsx:577`, `src/pages/orders/components/EmbalagemPedido.tsx:85`, `src/components/trocas-page/DetalheRegistroDialog.tsx:133`, `src/components/common/ShortcutsHUD.tsx:44`, `src/features/quality/pages/FormularioTriagem.tsx:1016`, `src/components/gamificacao/ConquistaNotificacoes.tsx:216` (69 DialogContent, 15 larguras; 54 classes de largura, altura ou rolagem fora do padrão; 3 janelas sobrepostas à mão que são modal)
- Mudança:
  - src/components/ui/dialog.tsx:39, caixa já deixada pela E025: grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto gap-4 p-6 rounded-lg -> flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg flex-col overflow-hidden rounded-2xl, sem p-6 e sem gap-4; a sombra fica (PADRAO-ALVO A6 e A10)
  - src/components/ui/dialog.tsx, corpo: {children} -> \<div className={cn("grid min-h-0 grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto p-6", bodyClassName)}>{children}\</div>, com a prop nova bodyClassName?: string (PADRAO-ALVO A10)
  - src/components/ui/dialog.tsx, DialogHeader: pr-8 da E025 -> removido; acrescentar sticky top-0 z-conteudo -mx-6 -mt-6 bg-background px-6 pt-6 pb-4 pr-12 (PADRAO-ALVO A10)
  - src/components/ui/dialog.tsx, DialogFooter, texto da E025: flex flex-col-reverse gap-2 sm:flex-row sm:justify-end -> sticky bottom-0 z-conteudo -mx-6 -mb-6 flex flex-col-reverse gap-2 border-t bg-background px-6 py-4 sm:flex-row sm:justify-end (PADRAO-ALVO A10)
  - src/components/ui/dialog.tsx, botão de fechar: absolute top-4 right-4 -> absolute top-4 right-4 z-fixo (PADRAO-ALVO A7)
  - src/components/ui/alert-dialog.tsx:37: rounded-lg da E025 -> rounded-2xl; largura, altura e rolagem já vêm da E025 (PADRAO-ALVO A6)
  - Em todo \<DialogContent>: max-h-\*, overflow-auto e overflow-y-auto -> removidos (PADRAO-ALVO A10)
  - Para 512 (sem classe de largura): max-w-md, max-w-sm, max-w-lg, sm:max-w-lg, sm:max-w-md, sm:max-w-[425px], sm:max-w-[480px], sm:max-w-[500px] e sm:max-w-[520px] -> removidos (PADRAO-ALVO A10)
  - Para 672 (max-w-2xl): sm:max-w-xl em src/components/compras/PedidoCompraDialog.tsx:172 e sm:max-w-2xl em src/pages/admin/RolesPage.tsx:208 e src/pages/orders/OrdersPage.tsx:315 -> max-w-2xl (PADRAO-ALVO A10)
  - Para 896 (max-w-4xl): max-w-3xl em src/components/romaneios/RomaneioDetalhesDialog.tsx:119 e src/pages/orders/components/EmbalagemPedido.tsx:85 -> max-w-4xl (PADRAO-ALVO A10)
  - src/components/ui/command.tsx:29: overflow-hidden p-0 -> bodyClassName="overflow-hidden p-0" (PADRAO-ALVO A10)
  - src/components/security/MFASettings.tsx:228: p-0 -> bodyClassName="p-0" (PADRAO-ALVO A10)
  - src/features/quality/components/triagem-page/QuickScanner.tsx:62: rounded-3xl p-6 sm:max-w-md -> removidos (PADRAO-ALVO A6 e A10)
  - src/features/receiving/components/ImportarNFDialog.tsx:172: flex max-h-[90vh] max-w-4xl flex-col overflow-hidden -> max-w-4xl (PADRAO-ALVO A10)
  - src/components/common/ShortcutsHUD.tsx:40 a :54: fundo e caixa à mão com z-50 (deixado pela E036) -> \<Dialog open={isOpen} onOpenChange={setIsOpen}>\<DialogContent> com o mesmo conteúdo, aria-describedby={undefined} e DialogTitle t("acessibilidade.atalhos.titulo"); o Card e o X próprios -> removidos (PADRAO-ALVO A7 e A10)
  - src/features/quality/pages/FormularioTriagem.tsx:1012: fundo fixed inset-0 à mão -> \<Dialog open={showCelebration} onOpenChange={setShowCelebration}>\<DialogContent aria-describedby={undefined}> com o mesmo texto e botões; h2 -> DialogTitle; as duas animações infinitas -> removidas (PADRAO-ALVO A10 e A13)
  - src/components/gamificacao/ConquistaNotificacoes.tsx:215: fundo fixed inset-0 à mão -> \<Dialog open onOpenChange={onClose}>\<DialogContent aria-describedby={undefined}> com o mesmo conteúdo; h2 -> DialogTitle; as 20 partículas com animate-ping -> removidas (PADRAO-ALVO A10 e A13)
  - A E025 entra antes desta etapa. Os três DialogContent novos têm título e aria-describedby porque `src/components/ui/__tests__/dialog-a11y.test.ts` exige; o teste não muda (PADRAO-ALVO A10)
- Arquivos: `src/components/ui/dialog.tsx`, `src/components/ui/alert-dialog.tsx`, `src/components/ui/command.tsx`, `src/components/common/ShortcutsHUD.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/components/gamificacao/ConquistaNotificacoes.tsx`, busca `grep -rl "<DialogContent" src --include=*.tsx`
- Aceite:
  - Nenhum modal com largura, altura ou rolagem fora do padrão: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<DialogContent\b(?:=>|[^>])*?>/g)||[])n+=(b.match(/\bmax-w-(?!lg\b|2xl\b|4xl\b)\S+|\bmax-h-|\boverflow-(?:y-)?auto|\bsm:max-w/g)||[]).length;console.log(n)'` → 0 (hoje 54)
  - Nenhuma janela modal montada à mão nesses três arquivos: `grep -hE 'className=.fixed (inset-0|top-1/2)' src/components/common/ShortcutsHUD.tsx src/features/quality/pages/FormularioTriagem.tsx src/components/gamificacao/ConquistaNotificacoes.tsx | wc -l` → 0 (hoje 4)
  - Em /recebimento, Novo recebimento aberto, 1366 x 600 e 375 x 667: título, X e botões ficam visíveis com o corpo rolado até o meio; em 375 sobram 16 px de cada lado; Esc fecha
- Impacto: A · Esforço: M · Risco: M
- Depende de: E025, E034, E036
- Status: [ ]

#### E063 — Trocar a paleta solta de verde, amarelo e vermelho pelos tokens de estado

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Há 586 usos de verde, amarelo, laranja e vermelho soltos, que não acompanham o tema escuro, e botões de avançar pintados de verde e laranja.
- Usuário percebe: Hoje o mesmo verde ou amarelo muda de tom entre telas e some no tema escuro, e há botão de avançar verde. Depois as cores são as mesmas nos dois temas e o botão principal é sempre laranja da marca.
- Evidência: `src/pages/Romaneios.tsx:623`, `src/pages/Armazenamento.tsx:298`, `src/pages/Armazenamento.tsx:325`, `src/pages/Armazenamento.tsx:491`, `src/pages/putaway/PutawayPage.tsx:186`, `src/pages/putaway/PutawayPage.tsx:252`, `src/components/ui/confirm-dialog.tsx:32`, `src/components/alertas/AlertasResumoCards.tsx:37`, `src/components/security/MFASettings.tsx:111`, `src/components/gamificacao/StreakSystem.tsx:49`, `src/components/analytics/abc/ABCActionsList.tsx:69`, `src/components/fornecedores/FornecedoresKPICards.tsx:36` (verde 189 em 72 arquivos, amarelo e laranja 244 em 74, vermelho 153 em 49)
- Mudança:
  - Botão de avançar: bg-green-600 hover:bg-green-700 em src/pages/Romaneios.tsx:623, bg-orange-500 hover:bg-orange-600 em src/pages/Armazenamento.tsx:298, e bg-orange-600 text-white hover:bg-orange-700 em :325 -> classes de cor removidas, variante default (PADRAO-ALVO B1, regra 3)
  - src/pages/Armazenamento.tsx:491, botão de leitura já validada: border-green-600 bg-green-500 text-white -> border-success bg-success/10 text-success; continua outline (PADRAO-ALVO B1)
  - Botão de avançar com token de estado: bg-success hover:bg-success/90 em src/pages/putaway/PutawayPage.tsx:186 e :252 e src/components/gamificacao/DesafiosDiarios.tsx:80 -> removido, variante default (PADRAO-ALVO B1, regra 3)
  - src/components/analytics/abc/ABCActionsList.tsx:69: bg-amber-\* e dark:bg-amber-\* do botão -> removidas, variante outline (PADRAO-ALVO A8)
  - src/components/ui/confirm-dialog.tsx:32 a :37: text-red-500 -> text-destructive; bg-red-600 hover:bg-red-700 -> bg-destructive text-destructive-foreground hover:bg-destructive/90; text-yellow-500 -> text-warning; bg-yellow-600 hover:bg-yellow-700 -> "", botão padrão (PADRAO-ALVO B1)
  - {green,emerald,teal,lime} segue as 5 regras abaixo com success; {yellow,amber,orange} com warning; {red,rose,pink} com destructive (PADRAO-ALVO C2)
  - Fundo claro bg-{cor}-50, -100 e qualquer bg-{cor}-NNN/NN -> bg-TOM/10 (PADRAO-ALVO C2 e B1, tinta até 10 %)
  - Fundo cheio bg-{cor}-400 a -900 sem opacidade -> bg-TOM; text-white junto dele -> text-TOM-foreground (PADRAO-ALVO C2)
  - text-{cor}-NNN -> text-TOM; fill e stroke -> fill-TOM e stroke-TOM (PADRAO-ALVO C2)
  - border-{cor}-NNN, com ou sem lado e opacidade -> border-TOM/30, mantendo o lado (PADRAO-ALVO C2)
  - from, via e to-{cor}-NNN -> degradê removido e bg-TOM/10 no lugar; ring -> ring-TOM (PADRAO-ALVO C2)
  - Classe dark:\* da mesma família de cor -> removida, o token já muda com o tema (PADRAO-ALVO B1)
  - hover:bg-{cor}-NNN em botão ou linha -> hover:bg-muted (PADRAO-ALVO A8)
  - src/components/gamificacao/placar/placarHelpers.ts e Podium.tsx: ouro -> warning, prata -> muted-foreground, bronze -> primary (PADRAO-ALVO C2)
  - Ficam de fora: src/components/etiquetas/EtiquetaPreview.tsx, src/components/wms/PackingSlip.tsx, PDF, canvas, logo do Google e cor de categoria escolhida pelo usuário (PADRAO-ALVO B1, regra 5)
- Arquivos: busca `grep -rlE "(green|emerald|teal|lime|yellow|amber|orange|red|rose|pink)-[0-9]+" src`
- Aceite:
  - Nenhum verde solto: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide)(?:-[trblxy])?-(?:green|emerald|teal|lime)-\d+/g)||[]).length;console.log(n)'` → 0 (hoje 189)
  - Nenhum amarelo ou laranja solto: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide)(?:-[trblxy])?-(?:yellow|amber|orange)-\d+/g)||[]).length;console.log(n)'` → 0 (hoje 244)
  - Nenhum vermelho solto: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide)(?:-[trblxy])?-(?:red|rose|pink)-\d+/g)||[]).length;console.log(n)'` → 0 (hoje 153)
  - Nenhum botão de avançar com cor de estado: `grep -hE 'bg-success.*hover:bg-success/90' src/pages/putaway/PutawayPage.tsx src/components/gamificacao/DesafiosDiarios.tsx | wc -l` → 0 (hoje 3)
  - Em /romaneios, 1366 px, nos dois temas: Confirmar e Iniciar rota têm o mesmo laranja
- Impacto: A · Esforço: G · Risco: M
- Depende de: E029, E030, E035, E057, E058
- Status: [ ]

#### E064 — Trocar a paleta solta de azul, roxo e cinza pelos tokens

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Há 240 usos de azul, roxo e cinza soltos em telas, que não seguem o tema e ficam quase ilegíveis no escuro.
- Usuário percebe: Hoje textos azuis e cinzas somem no tema escuro e o roxo aparece sem significado. Depois azul quer dizer informação e cinza é apoio, nos dois temas.
- Evidência: `src/components/dashboard/DashboardKPIs.tsx:90`, `src/components/dashboard/DynamicAIInsights.tsx:66`, `src/components/rastreabilidade/RastreabilidadeKPIs.tsx:33`, `src/pages/admin/AuditLogPage.tsx:111`, `src/components/relatorios/RelatorioTable.tsx:20`, `src/components/relatorios/RelatorioTable.tsx:24`, `src/features/inventory/pages/InventarioCiclico.tsx:186`, `src/types/tarefas.ts:24`, `src/components/trocas/StatusBadge.tsx:37`, `src/pages/Hub.tsx:160` (azul 156 em 52 arquivos, roxo 37 em 16, cinza 47 em 17, já sem a arte impressa)
- Mudança:
  - Fundo claro bg-{blue,indigo,cyan,sky}-50, -100 e qualquer bg-{blue,indigo,cyan,sky}-NNN/NN -> bg-info/10 (PADRAO-ALVO C2 e B1, tinta até 10 %)
  - Fundo cheio bg-{blue,indigo,cyan,sky}-400 a -900 sem opacidade -> bg-info; text-white junto dele -> text-info-foreground (PADRAO-ALVO C2)
  - text-{blue,indigo,cyan,sky}-NNN -> text-info; fill e stroke -> fill-info e stroke-info (PADRAO-ALVO C2)
  - border-{blue,indigo,cyan,sky}-NNN, com ou sem lado e opacidade -> border-info/30, mantendo o lado (PADRAO-ALVO C2)
  - from, via e to-{blue,indigo,cyan,sky}-NNN -> degradê removido e bg-info/10 no lugar; ring -> ring-info (PADRAO-ALVO C2)
  - {purple,violet,fuchsia} -> as mesmas 5 regras com info; onde B2 pede alerta, como quarentena, com warning (PADRAO-ALVO C2 e B2)
  - bg-{gray,slate,zinc,neutral,stone}-NNN, com ou sem opacidade -> bg-muted (PADRAO-ALVO C2)
  - text-{gray,slate,zinc,neutral,stone}-NNN -> text-muted-foreground; de 800 em diante -> text-foreground (PADRAO-ALVO C2)
  - border-{gray,slate,zinc,neutral,stone}-NNN -> border-border (PADRAO-ALVO C2)
  - Classe dark:\* da mesma família de cor -> removida (PADRAO-ALVO B1)
  - Ficam de fora: src/components/etiquetas/EtiquetaPreview.tsx, src/components/wms/PackingSlip.tsx, PDF, canvas, logo do Google e cor de categoria escolhida pelo usuário (PADRAO-ALVO B1, regra 5)
- Arquivos: busca `grep -rlE "(blue|indigo|cyan|sky|purple|violet|fuchsia|gray|slate|zinc|neutral|stone)-[0-9]+" src`
- Aceite:
  - Nenhum azul solto: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide)(?:-[trblxy])?-(?:blue|indigo|cyan|sky)-\d+/g)||[]).length;console.log(n)'` → 0 (hoje 156)
  - Nenhum roxo solto: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide)(?:-[trblxy])?-(?:purple|violet|fuchsia)-\d+/g)||[]).length;console.log(n)'` → 0 (hoje 37)
  - Nenhum cinza solto: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|divide)(?:-[trblxy])?-(?:gray|slate|zinc|neutral|stone)-\d+/g)||[]).length;console.log(n)'` → 0 (hoje 47)
  - Em /tarefas, 1366 px, tema escuro: os selos cinza e azul são lidos sem esforço, com contraste de 4,5 ou mais
- Impacto: M · Esforço: G · Risco: M
- Depende de: E029, E030, E033, E057, E058
- Status: [ ]

#### E065 — Usar um só estilo de eixo, legenda e dica nos gráficos

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Dos 55 balões de dica dos gráficos, 36 não usam o estilo comum, 37 de 68 eixos não têm cor definida e há legendas de 16 px ao lado de eixos de 10 px.
- Usuário percebe: Hoje, em vários gráficos, o balão abre branco no tema escuro e as letras mudam de tamanho. Depois todos os gráficos têm a mesma letra, a mesma cor e o mesmo balão.
- Evidência: `src/components/charts/chartStyles.ts:1`, `src/components/kpis-page/KPICharts.tsx:47`, `src/components/admin/telemetry/TelemetryCharts.tsx:143`, `src/components/trocas/TrocasCharts.tsx:56`, `src/components/dashboard/DashboardCharts.tsx:99`, `src/components/dashboard/DashboardCharts.tsx:95`, `src/components/tarefas/TarefaCharts.tsx:61`, `src/components/analytics/abc/ABCCharts.tsx:107`, `src/pages/admin/ObservabilidadePage.tsx:292`, `src/components/produtividade/ProdutividadeCharts.tsx:21`, `src/components/ocupacao/types.ts:84`, `src/features/inventory/components/EstoqueMapaTab.tsx:178` (55 dicas (28 sem estilo, 8 com estilo próprio), 37 de 68 eixos sem cor, 29 legendas, 31 grades, 17 cores fixas nas duas escalas de calor)
- Mudança:
  - src/components/charts/chartStyles.ts, tooltipStyle: borderRadius "8px" -> "12px"; acrescentar labelStyle e itemStyle com color "hsl(var(--foreground))" (PADRAO-ALVO A6 e B3)
  - src/components/charts/chartStyles.ts, novo eixoGrafico = { stroke: "hsl(var(--muted-foreground))", tick: { fontSize: 12, fill: "hsl(var(--muted-foreground))" }, tickLine: false } (PADRAO-ALVO A2 e B3)
  - src/components/charts/chartStyles.ts, novo legendaGrafico = { wrapperStyle: { fontSize: 12, color: "hsl(var(--muted-foreground))" } } (PADRAO-ALVO A2 e B3)
  - src/components/charts/chartStyles.ts, novo gradeGrafico = { strokeDasharray: "3 3", stroke: "hsl(var(--border))" } (PADRAO-ALVO B3)
  - Nas 36 dicas de recharts fora do estilo comum: contentStyle próprio -> {...tooltipStyle}; formatter e labelFormatter ficam (PADRAO-ALVO B3)
  - Em todo XAxis e YAxis visível: stroke, className, fontSize e tick próprios -> {...eixoGrafico}; width, tickFormatter, angle, interval, domain e hide ficam (PADRAO-ALVO B3)
  - Em toda Legend: wrapperStyle e formatter de cor próprios -> {...legendaGrafico} (PADRAO-ALVO B3)
  - Em toda CartesianGrid: strokeDasharray, stroke e className próprios -> {...gradeGrafico}; vertical e horizontal ficam (PADRAO-ALVO B3)
  - src/components/produtividade/ProdutividadeCharts.tsx:21, chartTooltipStyle -> apagado (PADRAO-ALVO B3)
  - src/components/ocupacao/types.ts:84 a :88, mapa de calor: 0 -> hsl(var(--chart-3)); até 30 -> hsl(var(--chart-3) / 0.6); até 60 -> hsl(var(--chart-4)); até 80 -> hsl(var(--chart-1)); acima -> hsl(var(--chart-5)); os limites não mudam (PADRAO-ALVO B3 e C2)
  - src/features/inventory/components/EstoqueMapaTab.tsx:178 a :201: #22c55e -> hsl(var(--chart-3)), #eab308 -> hsl(var(--chart-4)), #f97316 -> hsl(var(--chart-1)), #ef4444 -> hsl(var(--chart-5)); borderColor -> a mesma cor do fundo; color "white" -> "hsl(var(--background))" (PADRAO-ALVO B3 e C2)
  - src/features/inventory/components/EstoqueMapaTab.tsx:343 a :355, legenda: bg-[#22c55e], bg-[#eab308], bg-[#f97316] e bg-[#ef4444] -> bg-chart-3, bg-chart-4, bg-chart-1 e bg-chart-5 (PADRAO-ALVO B3 e C2)
  - As cores das séries não mudam aqui: já são da E033 (PADRAO-ALVO B3)
- Arquivos: `src/components/charts/chartStyles.ts`, `src/components/ocupacao/types.ts`, `src/features/inventory/components/EstoqueMapaTab.tsx`, busca `grep -rl 'from "recharts"' src --include=*.tsx`
- Aceite:
  - Nenhuma dica de gráfico fora do estilo comum: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Tooltip\b(?!Provider|Trigger|Content)[^<]*?\/>/g)||[])n+=(b.match(/^(?![\s\S]*tooltipStyle)/g)||[]).length;console.log(n)'` → 0 (hoje 36)
  - Nenhum eixo visível sem cor definida: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<[XY]Axis\b[\s\S]*?\/>/g)||[])n+=(b.match(/^(?![\s\S]*(?:hide|muted-foreground|eixoGrafico))/g)||[]).length;console.log(n)'` → 0 (hoje 37)
  - Nenhuma legenda fora do estilo comum: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<Legend\b[\s\S]*?\/>/g)||[])n+=(b.match(/^(?![\s\S]*legendaGrafico)/g)||[]).length;console.log(n)'` → 0 (hoje 29)
  - Nenhuma grade fora do estilo comum: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx$/.test(a))for(const b of f.readFileSync(a,"utf8").match(/<CartesianGrid\b[\s\S]*?\/>/g)||[])n+=(b.match(/^(?![\s\S]*gradeGrafico)/g)||[]).length;console.log(n)'` → 0 (hoje 31)
  - Nenhuma cor fixa nas duas escalas de calor: `grep -ohE 'hsl\( *[0-9]|#[0-9a-fA-F]{6}' src/components/ocupacao/types.ts src/features/inventory/components/EstoqueMapaTab.tsx | wc -l` → 0 (hoje 17)
  - Em /kpis-operacionais, 1366 px, tema escuro: o balão tem fundo escuro e texto claro, e eixo e legenda têm 12 px
- Impacto: M · Esforço: G · Risco: B
- Depende de: E024, E029, E030, E033, E058
- Status: [ ]

#### E066 — Levar os cantos soltos para os quatro da escala

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: O código vivo usa pelo menos sete cantos diferentes, e 381 usos estão fora dos quatro valores da escala. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Hoje há quadros quase redondos ao lado de quadros quase retos. Depois só existem quatro cantos, cada um com seu uso.
- Evidência: `src/components/dashboard/DashboardKPIs.tsx:90`, `src/components/dashboard/DashboardSkeleton.tsx:10`, `src/components/common/PageSkeleton.tsx:28`, `src/components/common/EmptyState.tsx:64`, `src/components/common/EmptyState.tsx:82`, `src/features/inventory/pages/EstoquePage.tsx:638`, `src/features/quality/pages/TriagemPage.tsx:665`, `src/features/quality/components/VolumeContagem.tsx:91`, `src/pages/Dashboard.tsx:192`, `src/components/organisms/layout/MobileNavigation.tsx:187`, `src/components/common/GlobalSearchDialog.tsx:205`, `src/index.css:78` (rounded-xl 206 em 69 arquivos, rounded-md 72 em 49, rounded puro 60 já sem a arte impressa, 3xl, 4xl, [32px] e [40px] 43)
- Mudança:
  - rounded-3xl, rounded-4xl, rounded-[32px] e rounded-[40px] -> rounded-2xl (PADRAO-ALVO C3)
  - src/components/organisms/layout/MobileNavigation.tsx:187: rounded-4xl -> rounded-full, é botão flutuante quadrado de 64 (PADRAO-ALVO A6)
  - rounded-xl em \<Card>, em esqueleto de card e em caixa com p-4 ou mais que tem borda e fundo próprios fora de um card -> rounded-2xl (PADRAO-ALVO C3)
  - rounded-xl em todos os outros lugares: item de menu, quadro de ícone, caixa dentro de card, campo -> rounded-lg (PADRAO-ALVO C3)
  - rounded-md -> rounded-lg (PADRAO-ALVO C3)
  - rounded puro -> rounded-sm (PADRAO-ALVO C3)
  - Variantes de lado, como rounded-t-xl e rounded-r-md -> o mesmo lado com o valor novo (PADRAO-ALVO C3)
  - src/index.css:78 e :80, @theme, e as linhas de --radius-3xl e --radius-4xl criadas pela E034: --radius-md, --radius-xl, --radius-3xl e --radius-4xl -> removidas, porque nenhuma tela as usa mais (PADRAO-ALVO A6)
  - src/components/ui: rounded-md de command.tsx:16, dropdown-menu.tsx:47, popover.tsx:20, tooltip.tsx:20, skeleton.tsx:7, calendar.tsx:31 e select.tsx:69 -> rounded-lg; item de lista rounded-sm fica (PADRAO-ALVO A6)
  - rounded-[inherit] de src/components/ui/scroll-area.tsx:15 e rounded-[2px] de src/components/ui/chart.tsx:196 e :282 -> ficam (PADRAO-ALVO A6)
  - Fica de fora: src/components/etiquetas/EtiquetaPreview.tsx e src/components/wms/PackingSlip.tsx, arte impressa (PADRAO-ALVO A2, exceção)
- Arquivos: `src/index.css`, busca `grep -rlE "rounded(-[trbl]{1,2})?-(md|xl|3xl|4xl|\[)|[\" ]rounded[\" ]" src --include=*.tsx`
- Aceite:
  - Nenhum rounded-xl: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/\brounded(?:-[trbl]{1,2})?-xl\b/g)||[]).length;console.log(n)'` → 0 (hoje 206)
  - Nenhum rounded-md: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/\brounded(?:-[trbl]{1,2})?-md\b/g)||[]).length;console.log(n)'` → 0 (hoje 72)
  - Nenhum rounded sem valor: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a)&&!/EtiquetaPreview|PackingSlip/.test(a))n+=(f.readFileSync(a,"utf8").match(/(?<=["\x27`\s:])rounded(?=["\x27`\s])/g)||[]).length;console.log(n)'` → 0 (hoje 60)
  - Nenhum canto acima de 20 px: `node -e 'const f=require("fs"),p=require("path"),S=new Set(),q=["src/main.tsx"],r=b=>["",".ts",".tsx","/index.ts","/index.tsx"].map(e=>b+e).find(x=>f.existsSync(x)&&f.statSync(x).isFile());while(q.length){const a=q.pop();if(S.has(a))continue;S.add(a);if(!/\.tsx?$/.test(a))continue;for(const m of f.readFileSync(a,"utf8").matchAll(/(?:from|import)\s*\(?\s*["\x27]([^"\x27]+)["\x27]/g)){const s=m[1],b=s.startsWith("@/")?"src/"+s.slice(2):s[0]=="."?p.join(p.dirname(a),s):0,x=b&&r(b);x&&q.push(x)}}let n=0;for(const a of S)if(/\.tsx?$/.test(a))n+=(f.readFileSync(a,"utf8").match(/\brounded(?:-[trbl]{1,2})?-(?:[34]xl|\[(?:32|40)px\])/g)||[]).length;console.log(n)'` → 0 (hoje 43)
  - Os cantos provisórios saem do tema: `grep -cE '^ *--radius-(md|xl|3xl|4xl):' src/index.css` → 0 (hoje 2)
- Impacto: M · Esforço: M · Risco: B
- Depende de: E034, E049, E056, E057, E062
- Status: [ ]

### Onda 5 — Telas das tarefas frequentes

#### E067 — Tirar os elogios fixos da tela Início e fazer a atividade recente abrir

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A tela Início mostra elogios fixos que não vêm de dado nenhum, e a lista de atividade parece clicável mas não abre nada; o link de movimentação aponta para uma rota que não existe.
- Usuário percebe: O Início para de dizer "10/10" e "Fluxo Estabilizado" o tempo todo. Tocar em uma atividade passa a abrir a tela certa.
- Evidência: `src/features/dashboard/components/IndexOcupacaoCard.tsx:111`, `src/features/dashboard/components/IndexAtividade.tsx:120`, `src/features/dashboard/components/IndexAtividade.tsx:64`, `src/features/dashboard/components/IndexAtividade.tsx:173`, `src/features/dashboard/components/IndexAtividade.tsx:145`, `src/features/dashboard/components/IndexKPIs.tsx:83`, `src/features/dashboard/pages/DashboardPage.tsx:94`, `src/features/dashboard/components/IndexHero.tsx:62`, `src/features/dashboard/components/SystemHealthMonitor.tsx:90`, `src/components/dashboard/MenuButton.tsx:46` (4 indicadores com selo 10/10 fixo, 1 bloco de status fixo, 3 links para a rota inexistente /movimentacoes)
- Mudança:
  - src/features/dashboard/components/IndexOcupacaoCard.tsx, linhas 102 a 129: bloco "Status da Operação / Fluxo Estabilizado / Otimizado / detectada pela IA" -> removido, junto com os imports e o TooltipProvider (linhas 89 e 131) que ficarem sem uso (PADRAO-ALVO B6)
  - src/features/dashboard/components/IndexKPIs.tsx, linhas 83 a 87: selo "10/10" de item.excellence -> removido; linha 21, campo excellence?: boolean -> removido (PADRAO-ALVO A13)
  - src/features/dashboard/pages/DashboardPage.tsx, linhas 94, 103, 112 e 121: excellence: true -> linha removida (PADRAO-ALVO B6)
  - src/features/dashboard/components/IndexHero.tsx, linha 62: "Seu ecossistema 10/10 de alta performance está pronto." -> "Resumo da operação de hoje." (PADRAO-ALVO B4)
  - src/features/dashboard/components/IndexAtividade.tsx, linhas 64, 180 e 200: "/movimentacoes" -> "/inventory/movements" (PADRAO-ALVO A12)
  - src/features/dashboard/components/IndexAtividade.tsx, linha 118: div da linha sem ação -> a mesma div com role="link", tabIndex={0}, onClick e tecla Enter chamando navigate(ROTA_POR_TIPO[activity.type] ?? "/inventory/movements"), e a classe cursor-pointer presente (PADRAO-ALVO A8)
  - src/features/dashboard/components/IndexAtividade.tsx, linha 173: "flex items-center opacity-0 transition-opacity group-hover/item:opacity-100" -> "hidden items-center transition-opacity lg:flex lg:opacity-0 lg:group-hover/item:opacity-100 lg:focus-within:opacity-100", com onClick={(e) => e.stopPropagation()} e onKeyDown={(e) => e.stopPropagation()} nessa mesma div (PADRAO-ALVO A8)
  - src/features/dashboard/components/IndexAtividade.tsx, linha 145: texto truncado sem dica -> o mesmo \<p> com title={activity.desc} (PADRAO-ALVO A2)
  - src/features/dashboard/components/SystemHealthMonitor.tsx, linha 90: "flex items-center gap-8" -> "grid w-full grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:w-auto sm:gap-8" (PADRAO-ALVO A5)
  - src/components/dashboard/MenuButton.tsx, linha 46: "flex-1 text-left" -> "min-w-0 flex-1 text-left"; linha 58: ChevronRight ganha shrink-0; linha 37: "h-14 w-14" -> "h-11 w-11"; linha 43: "h-7 w-7" -> "h-5 w-5" (PADRAO-ALVO A8)
- Arquivos: `src/features/dashboard/components/IndexOcupacaoCard.tsx`, `src/features/dashboard/components/IndexKPIs.tsx`, `src/features/dashboard/components/IndexHero.tsx`, `src/features/dashboard/components/IndexAtividade.tsx`, `src/features/dashboard/components/SystemHealthMonitor.tsx`, `src/features/dashboard/pages/DashboardPage.tsx`, `src/components/dashboard/MenuButton.tsx`
- Aceite:
  - Nenhum selo de excelência fixo nos indicadores: `grep -ohF 'excellence: true' src/features/dashboard/pages/DashboardPage.tsx | wc -l` → 0 (hoje 4)
  - Nenhum link para a rota que não existe: `grep -ohF '"/movimentacoes"' src/features/dashboard/components/IndexAtividade.tsx | wc -l` → 0 (hoje 3)
  - Bloco de status fixo removido: `grep -ohF 'Fluxo Estabilizado' src/features/dashboard/components/IndexOcupacaoCard.tsx | wc -l` → 0 (hoje 1)
  - Frase de elogio removida do topo: `grep -ohF 'ecossistema 10/10' src/features/dashboard/components/IndexHero.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, com atividades na lista: o texto ocupa a largura até o selo, os dois botões não aparecem e tocar na linha abre a tela do tipo da atividade
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E068 — Tirar os números inventados da fila de Triagem e mostrar o lote pelo número

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A Triagem mostra nível, acuracidade e ranking de operadores escritos no código, e identifica cada lote por um código interno em vez do número do lote.
- Usuário percebe: Somem o "99.8%", o "Nível 14" e o ranking que não vinham de dado real. Cada item da fila passa a mostrar o número do lote que a equipe conhece.
- Evidência: `src/features/quality/pages/TriagemPage.tsx:582`, `src/features/quality/pages/TriagemPage.tsx:575`, `src/features/quality/pages/TriagemPage.tsx:677`, `src/features/quality/pages/TriagemPage.tsx:652`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:101`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:141`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:153`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:55`, `src/components/charts/TriagemCharts.tsx:125`, `src/components/charts/TriagemCharts.tsx:333`, `src/features/quality/pages/TriagemPage.tsx:446`, `src/features/quality/components/formulario/TriagemStatsCards.tsx:64` (2 cartões e 1 ranking com dados fixos, 3 resultados sem nome no gráfico, 2 rótulos de indicador pouco claros)
- Mudança:
  - src/features/quality/pages/TriagemPage.tsx, linhas 560 a 587 (cartão "Score de Acuracidade", Nível 14, 99.8%) -> removido (PADRAO-ALVO B6)
  - src/features/quality/pages/TriagemPage.tsx, linhas 635 a 656 (cartão "Lotes Platinum" com o valor fixo "Ativo") -> removido (PADRAO-ALVO B6)
  - src/features/quality/pages/TriagemPage.tsx, linhas 660 a 740 (ranking "Guardiões da Acuracidade", com três nomes de pessoas escritos no código) -> removido, com os imports que ficarem sem uso (PADRAO-ALVO B6)
  - src/features/quality/pages/TriagemPage.tsx, linhas 597 a 602: selo fixo "Crítico" da Fila de Gravação -> removido, porque aparece mesmo com a fila zerada (PADRAO-ALVO B2)
  - src/features/quality/pages/TriagemPage.tsx, linha 559: "md:grid-cols-4" -> "md:grid-cols-2" (PADRAO-ALVO A5)
  - src/features/quality/pages/TriagemPage.tsx, linha 446: ícone Play -> Plus, porque o botão cria uma triagem nova (PADRAO-ALVO A8)
  - src/features/quality/components/triagem-page/TriagemListItem.tsx, linha 101: item.lote_id ? item.lote_id : "Não Vinculado" -> item.lotes?.numero_lote ?? item.lote_id ?? "Não vinculado", e o mesmo valor em title no \<p> da linha 100 (PADRAO-ALVO B4)
  - src/features/quality/components/triagem-page/TriagemListItem.tsx, linhas 139 a 143 (pedaço de 8 letras do código do operador e o ponto separador) -> removidas, com os imports User e CheckSquare, que ficam sem uso (PADRAO-ALVO B4)
  - src/features/quality/components/triagem-page/TriagemListItem.tsx, linhas 48 a 65: quadrado de 20 px feito com div -> \<Checkbox checked={isSelected} onCheckedChange={() => onToggleSelection(item.id)} aria-label={`Selecionar lote ${item.lotes?.numero_lote ?? ""}`} /> dentro de \<div className="-m-3 shrink-0 p-3" onClick={(e) => e.stopPropagation()}> (PADRAO-ALVO A8)
  - src/features/quality/components/triagem-page/TriagemListItem.tsx, linha 47: "flex items-start gap-4" -> "flex flex-wrap items-start gap-4 sm:flex-nowrap"; linha 153: "flex shrink-0 flex-col items-end justify-between self-stretch" -> "flex w-full shrink-0 flex-row items-end justify-between self-stretch sm:w-auto sm:flex-col" (PADRAO-ALVO A4)
  - src/features/quality/components/triagem-page/TriagemListItem.tsx, linha 155: variant={!item.data_fim ? "default" : "outline"} -> variant="outline" (PADRAO-ALVO A8)
  - src/features/quality/components/triagem-page/TriagemListItem.tsx, linhas 105 a 132: bolinhas sem texto -> as mesmas bolinhas mais \<span className="ml-2 text-xs text-muted-foreground"> com o nome da última etapa concluída; na linha 110, "Stock" -> "Estoque" (PADRAO-ALVO B1)
  - src/components/charts/TriagemCharts.tsx, linhas 125 a 131: mapa ganha aprovado_parcial "Aprovado parcial", ressalva "Ressalva" e conferido_ressalva "Conferido com ressalva", com threshold 90 (PADRAO-ALVO B4)
  - src/components/charts/TriagemCharts.tsx, linhas 323 a 334: selo que repete o nome da linha -> removido, com o import ShieldCheck, que fica sem uso (PADRAO-ALVO B6)
  - src/components/charts/TriagemCharts.tsx, linha 410: texto deixado pelas E046, E047 e E049: "mt-4 ml-auto h-12 px-8 text-xs font-bold md:mt-0" -> "mt-4 ml-auto h-10 shrink-0 px-4 md:mt-0" com variant="outline" (PADRAO-ALVO A8)
  - src/features/quality/components/formulario/TriagemStatsCards.tsx, linha 64: "Conserto (Retidos)" -> "Em conserto"; linha 80: "Divergências Vol." -> "Dif. de volume" (PADRAO-ALVO B4)
- Arquivos: `src/features/quality/pages/TriagemPage.tsx`, `src/features/quality/components/triagem-page/TriagemListItem.tsx`, `src/components/charts/TriagemCharts.tsx`, `src/features/quality/components/formulario/TriagemStatsCards.tsx`
- Aceite:
  - Nenhuma acuracidade escrita no código: `grep -ohF '99.8%' src/features/quality/pages/TriagemPage.tsx | wc -l` → 0 (hoje 2)
  - Ranking fixo removido: `grep -ohF 'Guardiões da Acuracidade' src/features/quality/pages/TriagemPage.tsx | wc -l` → 0 (hoje 1)
  - O código do operador não aparece mais cortado em 8 letras: `grep -ohF 'operador_id?.slice(0, 8)' src/features/quality/components/triagem-page/TriagemListItem.tsx | wc -l` → 0 (hoje 1)
  - Rótulos dos indicadores com o nome novo: `grep -oE 'Conserto \(Retidos\)|Divergências Vol\.' src/features/quality/components/formulario/TriagemStatsCards.tsx | wc -l` → 0 (hoje 2)
  - Em 375 px, com itens na fila: o botão Continuar fica abaixo do conteúdo do cartão, sem cortar, e o número do lote aparece no lugar do código
- Impacto: A · Esforço: G · Risco: M
- Depende de: E001, E005, E024, E049, E050
- Status: [ ]

#### E069 — Encaixar cabeçalho e contagem do formulário de triagem no celular

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No formulário de triagem o cabeçalho e a contagem de volumes estouram a largura no celular, os botões de integridade são só ícones e "Próxima Fase" fica em destaque mesmo quando ainda falta preencher algo.
- Usuário percebe: No celular, os campos e botões cabem na tela. Cada botão de integridade diz o que é, e "Próxima Fase" só fica em destaque quando dá para avançar.
- Evidência: `src/features/quality/components/formulario/TriagemHeaderCard.tsx:89`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:90`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:178`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:189`, `src/features/quality/components/VolumeContagem.tsx:91`, `src/features/quality/components/VolumeContagem.tsx:250`, `src/features/quality/components/VolumeContagem.tsx:262`, `src/features/quality/components/VolumeContagem.tsx:230`, `src/features/quality/components/VolumeContagem.tsx:74`, `src/features/quality/pages/FormularioTriagem.tsx:637`, `src/features/quality/pages/FormularioTriagem.tsx:658`, `src/features/quality/pages/FormularioTriagem.tsx:964` (2 grades de 2 colunas fixas, 3 botões de integridade sem texto, 1 painel lateral sobre o conteúdo entre 1024 e 1535 px)
- Mudança:
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx, linha 89: tirar "md:flex-row" do fim da classe (PADRAO-ALVO A4)
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx, linha 90: "flex w-full items-center gap-8 md:w-auto" -> "flex w-full flex-wrap items-center gap-x-8 gap-y-4" (PADRAO-ALVO A4)
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx, linha 178: "flex w-full gap-2 md:w-auto" -> "grid w-full grid-cols-1 gap-2 sm:flex sm:justify-end" (PADRAO-ALVO A11)
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx, linha 62: \<div> -> \<div className="min-w-0"> (PADRAO-ALVO A4)
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx, linha 63: "font-bold text-primary" (o que sobra depois da E040, da E046 e da E047) -> "font-semibold text-primary", com o tamanho de 16 px que vem do CardTitle (PADRAO-ALVO A2)
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx, linha 188: variant="default" -> variant="outline"; linha 189: tirar "bg-primary" e "hover:bg-primary-hover" (texto que a E032 deixa); o "glow-button" já saiu na E049 (PADRAO-ALVO A8)
  - src/features/quality/components/VolumeContagem.tsx, linha 91: "p-6" -> "p-3 sm:p-6"; linha 92: "mb-4 flex items-center justify-between" -> "mb-4 flex flex-wrap items-center justify-between gap-2"; linha 97: "flex gap-2" -> "flex flex-wrap gap-2"; linha 248: "px-4" -> "px-2 sm:px-4"; linha 249: "p-4" -> "p-3" (PADRAO-ALVO A4)
  - src/features/quality/components/VolumeContagem.tsx, linhas 250 e 301: "grid grid-cols-2" -> "grid grid-cols-1 sm:grid-cols-2" (PADRAO-ALVO A11)
  - src/features/quality/components/VolumeContagem.tsx, linha 255: "flex gap-2" -> "flex flex-wrap gap-2"; linhas 256 a 279: botões só com ícone -> ícone mais texto "OK", "Avariado" e "Crítico", com aria-pressed={volume.integridade === valor}, "gap-2 px-2" na classe (PADRAO-ALVO B1)
  - src/features/quality/components/VolumeContagem.tsx, linha 257: variant ok "default" -> "secondary" (PADRAO-ALVO A8)
  - src/features/quality/components/VolumeContagem.tsx, linha 230: {volume.integridade} -> rótulo: ok "OK", avaiado "Avariado", critico "Crítico" (PADRAO-ALVO B4)
  - src/features/quality/components/VolumeContagem.tsx, linha 74: volume.qtdEsperada === null ? null -> volume.qtdEsperada === null || volume.qtdContada === null ? null, para volume ainda não contado não aparecer como diferença (PADRAO-ALVO B2)
  - src/features/quality/components/VolumeContagem.tsx, linhas 357, 363 e 371: "p-3" -> "px-1 py-3 sm:p-3"; linhas 361, 367 e 384: acrescentar "break-all" ao número (os algarismos alinhados já vêm do numero-destaque da E044), sem mexer no tamanho nem no peso (PADRAO-ALVO A4)
  - src/features/quality/pages/FormularioTriagem.tsx, linha 636: triagem.lote_id -> triagem.lotes?.numero_lote ?? triagem.lote_id; linha 637: triagem.produto_nome -> triagem.lotes?.produtos?.nome || triagem.produto_nome (PADRAO-ALVO B4)
  - src/features/quality/pages/FormularioTriagem.tsx, linha 658: "hidden lg:block" -> "hidden 2xl:block" (PADRAO-ALVO A7)
  - src/features/quality/pages/FormularioTriagem.tsx, linha 675: "Precisão" -> "Conferido: {percentualConferido}%" (PADRAO-ALVO B4)
  - src/features/quality/pages/FormularioTriagem.tsx, linha 951: "p-2 pt-6" -> "p-2"; linha 963: botão "Próxima Fase" ganha variant={canGoNext ? "default" : "outline"} (PADRAO-ALVO A8)
- Arquivos: `src/features/quality/components/formulario/TriagemHeaderCard.tsx`, `src/features/quality/components/VolumeContagem.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`
- Aceite:
  - Nenhuma grade de duas colunas fixas na contagem de volumes: `grep -ohF '"grid grid-cols-2' src/features/quality/components/VolumeContagem.tsx | wc -l` → 0 (hoje 2)
  - O painel lateral só aparece a partir de 1536 px: `grep -ohF 'hidden lg:block' src/features/quality/pages/FormularioTriagem.tsx | wc -l` → 0 (hoje 1)
  - A integridade não aparece mais como chave técnica: `grep -oE '^ +[{]volume[.]integridade[}]$' src/features/quality/components/VolumeContagem.tsx | wc -l` → 0 (hoje 1)
  - O nome do produto vem do lote: `grep -ohF 'produtoNome={triagem.produto_nome}' src/features/quality/pages/FormularioTriagem.tsx | wc -l` → 0 (hoje 1)
  - O selo Precisão sai do painel: `grep -ohF '>Precisão<' src/features/quality/pages/FormularioTriagem.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, na fase de contagem com um volume aberto: nada passa da borda direita e os três botões de integridade mostram o texto
  - Com pendência na fase atual: "Próxima Fase" fica só com contorno; sem pendência, volta a ficar em destaque
- Impacto: A · Esforço: G · Risco: M
- Depende de: E032, E040, E047, E050
- Status: [ ]

#### E070 — Mostrar a lista de Recebimento mais cedo e deixar o botão de conferir fácil de tocar

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No celular dois gráficos ocupam a tela antes da lista de recebimentos, e o botão de conferir tem 28 px de altura e letra de 9 px.
- Usuário percebe: No celular a lista aparece logo depois da busca e do filtro. O botão de conferir fica fácil de tocar e o ícone de "Em Conferência" para de girar à toa.
- Evidência: `src/features/receiving/pages/RecebimentoPage.tsx:280`, `src/features/receiving/pages/RecebimentoPage.tsx:556`, `src/features/receiving/pages/RecebimentoPage.tsx:357`, `src/features/receiving/pages/RecebimentoPage.tsx:372`, `src/features/receiving/pages/RecebimentoPage.tsx:451`, `src/features/receiving/pages/RecebimentoPage.tsx:508`, `src/components/charts/RecebimentoCharts.tsx:77`, `src/components/charts/RecebimentoCharts.tsx:71`, `src/components/common/FiltroRolavel.tsx:61`, `src/features/receiving/components/NovoRecebimentoDialog.tsx:145` (2 gráficos de 200 px antes da lista, 1 botão de 28 px por linha)
- Mudança:
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 280: \<motion.div sem classe -> com className="hidden md:block" (PADRAO-ALVO B6)
  - src/components/charts/RecebimentoCharts.tsx, linhas 77 e 105: height={200} -> height={140}; linha 83: innerRadius={40} -> {30}; linha 84: outerRadius={70} -> {50} (PADRAO-ALVO B3)
  - src/components/charts/RecebimentoCharts.tsx, linha 71: "grid grid-cols-1 gap-4 md:grid-cols-2" -> cn("grid grid-cols-1 gap-4", fornecedorData.length > 1 && "md:grid-cols-2"), importando cn de @/lib/utils (PADRAO-ALVO A5)
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 357: \<Loader2 className="mr-1 h-3 w-3 animate-spin" /> -> \<ClipboardCheck className="mr-1 h-3 w-3" />, trocando o import Loader2 da linha 15 por ClipboardCheck (PADRAO-ALVO A13)
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 372: variant="destructive" -> variant={contagens.divergencia > 0 ? "destructive" : "secondary"} (PADRAO-ALVO B1)
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 451: item.status === "divergencia" && "animate-pulse" -> removida (PADRAO-ALVO A13)
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 508: "text-xs font-bold text-muted-foreground" -> "text-xs text-muted-foreground" (PADRAO-ALVO A2)
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 554: variant="ghost" -> variant="outline"; linha 556: "h-8 p-1 px-2 text-xs font-bold transition-all hover:bg-primary/10 hover:text-primary" -> "h-9 px-3 text-xs font-semibold max-sm:h-11" (PADRAO-ALVO A8)
  - src/features/receiving/pages/RecebimentoPage.tsx, linha 399: "Novo Recebimento" entre aspas no texto do vazio -> "Novo", que é o nome do botão (PADRAO-ALVO B4)
  - src/components/common/FiltroRolavel.tsx, linha 61: "pointer-events-none absolute top-1/2 left-0 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" -> "pointer-events-none absolute top-0 left-0 z-10 h-full w-6 bg-linear-to-r from-muted to-transparent pr-2 text-muted-foreground"; linha 76: o mesmo com right-0, bg-linear-to-l e pl-2 (PADRAO-ALVO A12)
  - src/features/receiving/components/NovoRecebimentoDialog.tsx, linha 143: size="sm" -> removido, altura padrão de 40 px; linha 145: classe "sr-only sm:not-sr-only sm:inline" -> removida, rótulo "Novo" sempre visível (PADRAO-ALVO A8)
- Arquivos: `src/features/receiving/pages/RecebimentoPage.tsx`, `src/components/charts/RecebimentoCharts.tsx`, `src/components/common/FiltroRolavel.tsx`, `src/features/receiving/components/NovoRecebimentoDialog.tsx`
- Aceite:
  - Gráficos com a altura menor: `grep -ohF 'height={200}' src/components/charts/RecebimentoCharts.tsx | wc -l` → 0 (hoje 2)
  - Nenhum ícone girando no filtro: `grep -ohF 'mr-1 h-3 w-3 animate-spin' src/features/receiving/pages/RecebimentoPage.tsx | wc -l` → 0 (hoje 1)
  - Nenhum botão de 28 px na linha: `grep -ohF 'p-1 px-2' src/features/receiving/pages/RecebimentoPage.tsx | wc -l` → 0 (hoje 1)
  - Rótulo Novo visível no celular: `grep -ohF 'sr-only sm:not-sr-only' src/features/receiving/components/NovoRecebimentoDialog.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, com recebimentos na lista: os gráficos não aparecem e o filtro vem logo depois da busca
- Impacto: A · Esforço: M · Risco: B
- Depende de: E001, E016, E050
- Status: [ ]

#### E071 — Deixar os três botões da Conferência na tela e o alerta só quando há problema

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No celular o botão "Confirmar Conferência" sai da tela, e a conferência já abre com um alerta vermelho piscando, só porque nada foi conferido ainda.
- Usuário percebe: O botão de confirmar passa a caber no celular. O vermelho só aparece quando há avaria de verdade; antes disso, um aviso neutro diz quantos volumes faltam.
- Evidência: `src/features/receiving/pages/ConferenciaRecebimento.tsx:867`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:872`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:767`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:771`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:747`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:761`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:574`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:696`, `src/components/conferencia/ConferenciaForm.tsx:74`, `src/components/conferencia/BalancaCard.tsx:80`, `src/components/conferencia/AssinaturaConferenciaDialog.tsx:117`, `src/features/receiving/components/ResumoRevisaoConferencia.tsx:57` (1 barra com 3 botões que passa da tela em 375 px, 1 alerta vermelho em toda conferência nova, 1 código interno no lugar do produto)
- Mudança:
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, linha 867: "flex gap-3 pt-4" -> "flex flex-col-reverse gap-3 pt-4 sm:flex-row"; linhas 868 e 875: "flex-1" -> "w-full sm:flex-1" (PADRAO-ALVO A11)
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx, linha 117: size="sm" -> removido, com className="w-full gap-2 sm:flex-1" (PADRAO-ALVO A8)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, linhas 766 a 781: condição (volumesNaoEncontrados > 0 || volumesFaltantes > 0) -> volumesFaltantes > 0; classe da linha 767 sem "animate-pulse"; título "Atenção: Inconsistência Detectada" -> "Volume com avaria crítica"; linhas 774 e 775 saem do texto (PADRAO-ALVO B1 e A13)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, antes da linha 766: novo aviso, só quando volumesNaoEncontrados > 0: \<p className="rounded-2xl border border-border bg-muted/40 p-4 text-sm">, com "Falta conferir 1 volume." no singular e "Falta conferir N volumes." no plural (PADRAO-ALVO B2)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, linha 747: recebimento.produto_nome || recebimento.produto_id -> recebimento.produto?.nome ?? recebimento.produto_nome ?? recebimento.produto_id (PADRAO-ALVO B4); em src/components/conferencia/types.ts, acrescentar ao tipo do recebimento produto?: { nome: string; sku: string } | null. A consulta já devolve esse nome
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, linha 761: recebimento.previsao_chegada || "Não informada" -> recebimento.previsao_chegada ? formatDate(recebimento.previsao_chegada) : "Não informada", com formatDate de @/lib/formatters. Se o valor tiver só 10 letras (aaaa-mm-dd), passar `${valor}T12:00:00` para o dia não recuar (PADRAO-ALVO B5)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, linha 574: label "Handoff" -> "Liberação" (PADRAO-ALVO B4)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx, linha 696: "grid grid-cols-1 gap-4 md:grid-cols-2" -> "grid grid-cols-1 items-start gap-4 md:grid-cols-2" (PADRAO-ALVO A5)
  - src/components/conferencia/ConferenciaForm.tsx, linha 74: Label "Quantidade Conferida" antes do VolumeContagem -> logo antes do Input da linha 84 (PADRAO-ALVO A11)
  - src/components/conferencia/BalancaCard.tsx, linha 80: variant="default" -> variant="outline" (PADRAO-ALVO A8)
  - src/features/receiving/components/ResumoRevisaoConferencia.tsx, linha 57: valor cru de tipoEmbalagem -> o mesmo rótulo do seletor: "Original do Fabricante", "Caixa Plástica" ou "Embalagem Genérica"; linha 103: "font-mono" -> "tabular-nums" (PADRAO-ALVO A2 e B4)
- Arquivos: `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/components/conferencia/types.ts`, `src/components/conferencia/ConferenciaForm.tsx`, `src/components/conferencia/BalancaCard.tsx`, `src/components/conferencia/AssinaturaConferenciaDialog.tsx`, `src/features/receiving/components/ResumoRevisaoConferencia.tsx`
- Aceite:
  - A barra de botões empilha no celular: `grep -ohF 'className="flex gap-3 pt-4"' src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 1)
  - O alerta não depende mais de volume ainda não conferido: `grep -ohF '(volumesNaoEncontrados > 0 || volumesFaltantes > 0)' src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 1)
  - Nenhum alerta piscando: `grep -ohF 'flex animate-pulse items-start' src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 1)
  - A palavra Handoff sai das etapas: `grep -ohF 'label: "Handoff"' src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 1)
  - A data prevista não aparece crua: `grep -ohF '{recebimento.previsao_chegada || "Não informada"}' src/features/receiving/pages/ConferenciaRecebimento.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, na conferência recém-aberta: os três botões aparecem inteiros, um por linha, com Confirmar em cima, e nenhum aviso vermelho
  - Com um volume marcado como crítico: o aviso vermelho aparece, parado
- Impacto: A · Esforço: M · Risco: M
- Depende de: E020, E069
- Status: [ ]

#### E072 — Destacar a posição na fila de Picking e dizer Continuar em tarefa já iniciada

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Na fila de Picking a posição, que é para onde a pessoa vai andar, tem 16 px e quebra no meio do código; toda tarefa diz "Iniciar", mesmo a que já começou.
- Usuário percebe: A posição fica grande e em uma linha só. O botão diz "Continuar" quando a tarefa já foi começada e fica maior para o dedo.
- Evidência: `src/features/picking/pages/PickingPage.tsx:534`, `src/features/picking/pages/PickingPage.tsx:532`, `src/features/picking/pages/PickingPage.tsx:509`, `src/features/picking/pages/PickingPage.tsx:557`, `src/features/picking/pages/PickingPage.tsx:558`, `src/features/picking/pages/PickingPage.tsx:518`, `src/features/picking/pages/PickingPage.tsx:553`, `src/features/picking/pages/PickingPage.tsx:510` (1 posição em texto comum por cartão, 1 rótulo de botão fixo, 1 cor de ação usada em prioridade baixa e média)
- Mudança:
  - src/features/picking/pages/PickingPage.tsx, linha 509: "mb-3 flex items-start justify-between" -> "mb-2 flex items-start justify-between gap-4" (PADRAO-ALVO A4)
  - src/features/picking/pages/PickingPage.tsx, linha 510: "space-y-1" -> "min-w-0 space-y-1"; linha 532: "text-right" -> "shrink-0 text-right" (PADRAO-ALVO A4)
  - src/features/picking/pages/PickingPage.tsx, linha 534: "text-base font-mono font-bold text-primary" -> "font-mono text-2xl font-bold whitespace-nowrap text-primary", partindo do que a E037 deixa (PADRAO-ALVO A2)
  - src/features/picking/pages/PickingPage.tsx, linhas 512 a 519: cor do selo escolhida ali mesmo, com a de ação para baixa e média -> variant={task.prioridade === "critica" ? "destructive" : getPrioridadeTom(task.prioridade)}, com getPrioridadeTom de @/lib/statusColors, criado na E058: baixa neutra, média info, alta alerta, urgente erro (PADRAO-ALVO B2)
  - src/features/picking/pages/PickingPage.tsx, linhas 541 e 549: acrescentar "min-w-0"; linha 553: "text-sm font-medium" -> "line-clamp-2 text-sm font-medium" com title={task.zona || "Geral"} (PADRAO-ALVO A2)
  - src/features/picking/pages/PickingPage.tsx, linha 557: \<Button size="sm" -> \<Button variant="outline" className="h-12 shrink-0 gap-2" (PADRAO-ALVO A8)
  - src/features/picking/pages/PickingPage.tsx, linha 558: "Iniciar" fixo -> {task.status === "em_andamento" ? "Continuar" : "Iniciar"} (PADRAO-ALVO B4)
- Arquivos: `src/features/picking/pages/PickingPage.tsx`
- Aceite:
  - A coluna da posição não encolhe mais na fila: `sed -n '500,600p' src/features/picking/pages/PickingPage.tsx | grep -oF 'className="text-right"' | wc -l` → 0 (hoje 1)
  - O botão deixa de dizer sempre Iniciar: `grep -oE '^ +Iniciar <Play' src/features/picking/pages/PickingPage.tsx | wc -l` → 0 (hoje 1)
  - Prioridade baixa e média não usam a cor de ação: `grep -ohF 'getPrioridadeTom(task.prioridade)' src/features/picking/pages/PickingPage.tsx | wc -l` → 1 (hoje 0)
  - Em 375 px, com produto de nome longo: a posição aparece inteira em uma linha, à direita, em 24 px
  - Com uma tarefa em andamento na fila: o botão dela diz Continuar
- Impacto: A · Esforço: P · Risco: B
- Depende de: E037, E050, E057, E058
- Status: [ ]

#### E073 — Pôr a posição em primeiro plano na execução do Picking

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Na execução do Picking a posição é menor que o nome do produto, e o botão de confirmar fica desligado sem dizer o que falta.
- Usuário percebe: A posição vira o maior texto do cartão. Embaixo aparece o que falta para confirmar. Um link antigo avisa que a tarefa não existe mais, em vez de mostrar a lista.
- Evidência: `src/features/picking/pages/PickingPage.tsx:265`, `src/features/picking/pages/PickingPage.tsx:263`, `src/features/picking/pages/PickingPage.tsx:256`, `src/features/picking/pages/PickingPage.tsx:252`, `src/features/picking/pages/PickingPage.tsx:403`, `src/features/picking/pages/PickingPage.tsx:143`, `src/features/picking/pages/PickingPage.tsx:290`, `src/features/picking/pages/PickingPage.tsx:297`, `src/features/picking/pages/PickingPage.tsx:306` (1 posição em 18 px, 1 botão desligado sem motivo, 2 botões de ícone que podem encolher)
- Mudança:
  - src/features/picking/pages/PickingPage.tsx, linha 265: "font-mono text-lg font-bold" -> "font-mono text-2xl font-bold whitespace-nowrap text-primary" (PADRAO-ALVO A2)
  - src/features/picking/pages/PickingPage.tsx, linha 256: "flex items-start justify-between" -> "flex items-start justify-between gap-4"; linha 257: \<div> -> \<div className="min-w-0">; linha 263: "text-right" -> "shrink-0 text-right" (PADRAO-ALVO A4)
  - src/features/picking/pages/PickingPage.tsx, linha 252: acrescentar "mx-auto max-w-4xl" no começo da classe que a E004 deixou, "space-y-6 p-4 md:p-6" -> "mx-auto max-w-4xl space-y-6 p-4 md:p-6" (PADRAO-ALVO A5)
  - src/features/picking/pages/PickingPage.tsx, linhas 297 e 306: os dois botões de ícone ganham className="shrink-0". A E049 já tirou "h-11 w-11", e campo e botões ficam com os 40 px do padrão (PADRAO-ALVO A8)
  - src/features/picking/pages/PickingPage.tsx, linha 290: "Escaneie o código do produto" -> "Código do produto", para caber no campo (PADRAO-ALVO A11)
  - src/features/picking/pages/PickingPage.tsx, antes da linha 400: novo \<p id="motivo-confirmar" className="text-xs text-muted-foreground"> com "Escaneie o produto para confirmar" quando !isScannedCodeFromTask, senão "Informe a quantidade para confirmar" quando !confirmQty, e nada nos outros casos; o botão da linha 400 ganha aria-describedby="motivo-confirmar" (PADRAO-ALVO A11)
  - src/features/picking/pages/PickingPage.tsx, antes da linha 471: quando taskId existe, a lista já carregou sem erro, activeTask é null e !concluida e !excecao, para não aparecer logo depois de confirmar ou pular uma tarefa -> EmptyState de src/components/common/AsyncStates.tsx, com título t("fluxo.picking.tarefaNaoEncontrada") e botão t("fluxo.fila.voltarLista"), que já existe, indo para /picking (PADRAO-ALVO A12)
  - src/i18n/locales/pt-BR.json, en.json e es.json, em fluxo.picking: chave nova tarefaNaoEncontrada = "Tarefa não encontrada ou já concluída", "Task not found or already completed" e "Tarea no encontrada o ya completada" (PADRAO-ALVO B4)
- Arquivos: `src/features/picking/pages/PickingPage.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`
- Aceite:
  - A posição deixa de ter 18 px na execução: `grep -ohF '"font-mono text-lg font-bold"' src/features/picking/pages/PickingPage.tsx | wc -l` → 0 (hoje 1)
  - A coluna da posição não encolhe: `sed -n '245,275p' src/features/picking/pages/PickingPage.tsx | grep -oF 'className="text-right"' | wc -l` → 0 (hoje 1)
  - Os dois botões de ícone não encolhem: `sed -n '285,325p' src/features/picking/pages/PickingPage.tsx | grep -oF 'shrink-0' | wc -l` → 2 (hoje 0)
  - O motivo do bloqueio existe na tela: `grep -ohF 'id="motivo-confirmar"' src/features/picking/pages/PickingPage.tsx | wc -l` → 1 (hoje 0)
  - Em 375 px, sem nada lido: acima do botão desligado aparece "Escaneie o produto para confirmar"
  - Abrir /picking/ com um código que não existe: aparece "Tarefa não encontrada ou já concluída" e o botão de voltar
  - Confirmar uma tarefa até o fim: o aviso de tarefa não encontrada não aparece
- Impacto: A · Esforço: M · Risco: M
- Depende de: E004, E049, E072
- Status: [ ]

#### E074 — Mostrar destino grande, quantidade e data certa na tela de Putaway

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No Putaway o destino tem 14 px, a data "Criada" mostra sempre o dia de hoje e a zona vazia aparece como "A".
- Usuário percebe: O destino fica fácil de ler de longe e a quantidade ganha destaque. A data passa a ser a de criação da tarefa, e a zona sem cadastro diz "não informada".
- Evidência: `src/pages/putaway/PutawayPage.tsx:233`, `src/pages/putaway/PutawayPage.tsx:248`, `src/pages/putaway/PutawayPage.tsx:239`, `src/pages/putaway/PutawayPage.tsx:238`, `src/pages/putaway/PutawayPage.tsx:229`, `src/pages/putaway/PutawayPage.tsx:252`, `src/pages/putaway/PutawayPage.tsx:223`, `src/pages/putaway/PutawayPage.tsx:109`, `src/pages/putaway/PutawayPage.tsx:225`, `src/hooks/usePutaway.ts:21` (1 data inventada por cartão, 1 zona inventada, 1 destino em 14 px por cartão)
- Mudança:
  - src/pages/putaway/PutawayPage.tsx, linha 233: Criada {new Date().toLocaleDateString()} -> {task.created_at && <>Criada {formatDate(task.created_at)}\</>}, com formatDate de @/lib/formatters; o \<span> das linhas 232 a 234 só aparece quando há data (PADRAO-ALVO B5)
  - src/hooks/usePutaway.ts, depois da linha 21: acrescentar created_at?: string ao tipo PutawayTask. A consulta já traz o campo no \* (PADRAO-ALVO B5)
  - src/pages/putaway/PutawayPage.tsx, linha 248: task.zona || "A" -> task.zona || "não informada" (PADRAO-ALVO B4)
  - src/pages/putaway/PutawayPage.tsx, linha 239: "font-mono text-sm font-bold text-success" -> "font-mono text-2xl font-bold whitespace-nowrap"; linha 238: "text-xs font-bold text-success" -> "text-xs text-muted-foreground"; linha 237: "min-w-[80px] rounded-lg bg-success/10 p-2 text-center" -> "shrink-0 rounded-lg bg-muted p-2 text-right" (PADRAO-ALVO A2 e B1)
  - src/pages/putaway/PutawayPage.tsx, linhas 229 a 231: selo "QTD: {task.quantidade}" -> \<span className="text-base font-bold tabular-nums">{task.quantidade} un.\</span> (PADRAO-ALVO A2)
  - src/pages/putaway/PutawayPage.tsx, linha 225: "mb-4 flex items-start justify-between" -> "mb-4 flex items-start justify-between gap-4"; linha 226: "space-y-1" -> "min-w-0 space-y-1" (PADRAO-ALVO A4)
  - src/pages/putaway/PutawayPage.tsx, linha 223: "overflow-hidden border-l-4 border-l-success" -> "overflow-hidden" (PADRAO-ALVO B1)
  - src/pages/putaway/PutawayPage.tsx, linhas 251 e 252: size="sm" -> variant="outline" com className="h-12 shrink-0 gap-2". A cor verde já saiu na E063 (PADRAO-ALVO A8)
  - src/pages/putaway/PutawayPage.tsx, linha 109: "font-mono text-lg font-bold text-success" -> "font-mono text-2xl font-bold"; linhas 98 e 106: "text-xs font-bold text-muted-foreground" (98) e "text-xs font-bold text-success" (106) -> "text-xs text-muted-foreground"; linha 105: "border border-success/20 bg-success/10" -> "border border-primary/20 bg-primary/5" (PADRAO-ALVO A2 e B1)
- Arquivos: `src/pages/putaway/PutawayPage.tsx`, `src/hooks/usePutaway.ts`
- Aceite:
  - A data não é mais a de hoje: `grep -ohF 'new Date().toLocaleDateString()' src/pages/putaway/PutawayPage.tsx | wc -l` → 0 (hoje 1)
  - Nenhuma zona inventada: `grep -ohF 'task.zona || "A"' src/pages/putaway/PutawayPage.tsx | wc -l` → 0 (hoje 1)
  - Botão da tarefa com 48 px de altura: `grep -ohF 'h-12 shrink-0 gap-2' src/pages/putaway/PutawayPage.tsx | wc -l` → 1 (hoje 0)
  - Nenhuma faixa verde na lateral do cartão: `grep -ohF 'border-l-success' src/pages/putaway/PutawayPage.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, com tarefa criada em outro dia: o cartão mostra a data de criação, e o destino em 24 px sem quebrar
- Impacto: A · Esforço: M · Risco: B
- Depende de: E004, E050, E063
- Status: [ ]

#### E075 — Explicar o que fazer na tela de Armazenamento aberta sem produto

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Quem abre Armazenamento pelo menu cai em uma tela com ícone de erro e sem explicação, e a mesma tela tem três nomes, dois deles em inglês.
- Usuário percebe: A tela passa a dizer que é preciso escolher uma tarefa e leva para a lista com um botão em destaque. O nome fica sempre "Armazenamento".
- Evidência: `src/pages/Armazenamento.tsx:258`, `src/pages/Armazenamento.tsx:260`, `src/pages/Armazenamento.tsx:262`, `src/pages/Armazenamento.tsx:257`, `src/pages/Armazenamento.tsx:271`, `src/pages/Armazenamento.tsx:234`, `src/pages/Armazenamento.tsx:244`, `src/pages/Armazenamento.tsx:248`, `src/pages/Armazenamento.tsx:315`, `src/pages/Armazenamento.tsx:328`, `src/pages/Armazenamento.tsx:219`, `src/pages/Armazenamento.tsx:479` (3 títulos em inglês, 1 estado vazio com ícone de alerta, 4 textos exagerados ou errados)
- Mudança:
  - src/pages/Armazenamento.tsx, linhas 234 e 244: title="WMS Putaway AI" -> title="Armazenamento"; linha 271: title="Inbound Putaway Excellence" -> title="Armazenamento" (PADRAO-ALVO B4)
  - src/pages/Armazenamento.tsx, linha 257: "flex h-96 flex-col" -> "flex min-h-[60vh] flex-col"; linha 258: AlertCircle -> PackageOpen (PADRAO-ALVO A12)
  - src/pages/Armazenamento.tsx, linhas 259 a 261: "Nenhum produto selecionado para armazenar." -> \<h2 className="text-lg font-semibold">Escolha uma tarefa de armazenamento\</h2> e \<p className="text-sm text-muted-foreground">O armazenamento começa a partir da lista.\</p> (PADRAO-ALVO A12)
  - src/pages/Armazenamento.tsx, linha 262: variant="outline" -> removido, botão primário; linha 263: "Ir para o Putaway" -> "Ver tarefas" (PADRAO-ALVO A8)
  - src/pages/Armazenamento.tsx, linhas 247 a 249: "animate-pulse" -> removido; "Otimizando roteiro de armazenamento..." -> "Carregando posições..." (PADRAO-ALVO A13)
  - src/pages/Armazenamento.tsx, linha 219: "Perfeito! 10/10 ✅" -> "Armazenamento concluído"; linha 220: `Armazenamento concluído em ${timeInSeconds}s. Acuracidade garantida.` -> `Tempo: ${timeInSeconds} s.` (PADRAO-ALVO B4)
  - src/pages/Armazenamento.tsx, linha 315: "OPORTUNIDADE CRÍTICA DE CROSS-DOCKING" -> "Há um pedido com este produto"; linha 328: "ATENDER AGORA" -> "Ver pedido" (PADRAO-ALVO B4)
  - src/pages/Armazenamento.tsx, linha 479: "Selecione o endereço de destino no mapa 3D" -> "Selecione a posição de destino no mapa" (PADRAO-ALVO B4)
  - .i18n-hardcoded-baseline.json: regravar com `node scripts/i18n-hardcoded-check.mjs --update` no mesmo PR, porque o título e a frase novos do estado vazio aumentam a contagem de src/pages/Armazenamento.tsx; conferir que só os arquivos desta etapa mudaram na lista (PADRAO-ALVO B4)
- Arquivos: `src/pages/Armazenamento.tsx`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - Nenhum título em inglês: `grep -oE 'WMS Putaway AI|Inbound Putaway Excellence' src/pages/Armazenamento.tsx | wc -l` → 0 (hoje 3)
  - O botão do vazio diz para onde vai: `grep -ohF 'Ir para o Putaway' src/pages/Armazenamento.tsx | wc -l` → 0 (hoje 1)
  - Nenhum texto de elogio ao concluir: `grep -ohF 'Perfeito! 10/10' src/pages/Armazenamento.tsx | wc -l` → 0 (hoje 1)
  - Nenhum aviso todo em maiúsculas: `grep -oE 'OPORTUNIDADE CRÍTICA|ATENDER AGORA' src/pages/Armazenamento.tsx | wc -l` → 0 (hoje 2)
  - Em 375 e 1366 px, abrindo /armazenamento pelo menu: título "Escolha uma tarefa de armazenamento" e botão primário "Ver tarefas" que leva para /putaway
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E076 — Reduzir a caixa preta do Scanner e deixar só um botão principal

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Com a câmera parada, o Scanner mostra um quadrado preto grande, dois botões em destaque e três instruções para a mesma ação.
- Usuário percebe: A área da câmera fica baixa até a pessoa iniciar a leitura. Só "Iniciar Scanner" fica em destaque, com uma instrução.
- Evidência: `src/components/scanner/QRScanner.tsx:145`, `src/components/scanner/QRScanner.tsx:164`, `src/components/scanner/QRScanner.tsx:213`, `src/pages/Scanner.tsx:135`, `src/pages/Scanner.tsx:149`, `src/pages/Scanner.tsx:141`, `src/pages/Scanner.tsx:155`, `src/pages/Scanner.tsx:160`, `src/pages/Scanner.tsx:131` (2 instruções repetidas, 2 seletores com cor de botão primário, 1 quadrado preto com a câmera parada)
- Mudança:
  - src/components/scanner/QRScanner.tsx, linha 145: "relative aspect-square overflow-hidden rounded-2xl bg-black" -> cn("relative overflow-hidden rounded-2xl bg-black", isScanning ? "aspect-square" : "h-64") (PADRAO-ALVO A12)
  - src/components/scanner/QRScanner.tsx, linha 163: "mx-auto mb-4 h-16 w-16 text-white/50" -> "mx-auto mb-4 h-12 w-12 text-white"; linha 164: "Clique para iniciar a câmera" -> linha removida (PADRAO-ALVO A12)
  - src/components/scanner/QRScanner.tsx, linhas 210 a 214: texto nos dois estados -> só quando isScanning, com "Aponte a câmera para o QR Code da etiqueta" (PADRAO-ALVO A12)
  - src/pages/Scanner.tsx, linha 131: "mx-auto max-w-[1200px] space-y-8 p-4 md:p-6" -> "space-y-6 p-4 md:p-6". A margem md:p-6 já vem da E010; seletor e leitor continuam centralizados pelas próprias caixas (PADRAO-ALVO A4 e A5)
  - src/pages/Scanner.tsx, linhas 135 e 149: ? "default" : "ghost" -> ? "secondary" : "ghost", com aria-pressed={mode === "qr"} e aria-pressed={mode === "ocr"} (PADRAO-ALVO A8)
  - src/pages/Scanner.tsx, linhas 141 e 155: "" (era "glow-button", que a E049 esvaziou) -> "bg-background text-foreground shadow-xs" no modo escolhido (PADRAO-ALVO A6)
  - src/pages/Scanner.tsx, linha 160: "OCR" -> "Ler documento" (PADRAO-ALVO B4)
  - src/pages/Scanner.tsx, linhas 191 a 193: "Aponte a câmera para o QR Code do produto, lote ou posição" -> "Leia o QR Code do produto, lote ou posição." (PADRAO-ALVO B4)
- Arquivos: `src/components/scanner/QRScanner.tsx`, `src/pages/Scanner.tsx`
- Aceite:
  - A área da câmera não é mais sempre quadrada: `grep -ohF '"relative aspect-square overflow-hidden' src/components/scanner/QRScanner.tsx | wc -l` → 0 (hoje 1)
  - Nenhuma instrução repetida com a câmera parada: `grep -oE 'Clique para iniciar a câmera|Toque para ativar a câmera' src/components/scanner/QRScanner.tsx | wc -l` → 0 (hoje 2)
  - O seletor de modo não usa a cor de ação: `grep -oE 'variant=[{]mode === "(qr|ocr)" [?] "default"' src/pages/Scanner.tsx | wc -l` → 0 (hoje 2)
  - Em 375 px, câmera parada: a área preta tem 256 px de altura e o botão Iniciar Scanner aparece sem rolar
  - Em 375 px, câmera ligada: a imagem volta a ser quadrada e a mira aparece inteira
- Impacto: M · Esforço: P · Risco: M
- Depende de: E049
- Status: [ ]

#### E077 — Tirar os botões repetidos do Estoque e fazer o mapa caber no celular

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O Estoque mostra dois botões "Filtros" lado a lado, repete o botão "Nova Posição" no estado vazio e usa vermelho forte em "Localizar".
- Usuário percebe: Fica um só botão de filtro. O alerta de perda ocupa menos espaço e o mapa das ruas cabe na largura do celular.
- Evidência: `src/features/inventory/components/EstoqueFilterSheet.tsx:70`, `src/features/inventory/pages/EstoquePage.tsx:551`, `src/features/inventory/components/NovaPosicaoDialog.tsx:45`, `src/features/inventory/pages/EstoquePage.tsx:431`, `src/features/inventory/pages/EstoquePage.tsx:419`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:102`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:67`, `src/features/inventory/components/EstoqueMapaTab.tsx:123`, `src/features/inventory/components/EstoqueMapaTab.tsx:52`, `src/features/inventory/components/EstoqueMapaTab.tsx:239`, `src/components/dashboard/ProgressRing.tsx:74` (2 botões Filtros, 1 botão vermelho por alerta (até 5), 1 mapa com largura mínima de 600 px)
- Mudança:
  - src/features/inventory/components/EstoqueFilterSheet.tsx, linhas 70 a 80: bloco \<SheetTrigger> com o segundo botão "Filtros" -> removido, com os imports SheetTrigger, Filter e Badge que ficarem sem uso e a prop activeFiltersCount (linhas 53 e 64, e o uso em EstoquePage.tsx:579). O painel já abre pelo botão da página (PADRAO-ALVO A8)
  - src/features/inventory/components/NovaPosicaoDialog.tsx, linhas 45 a 52: \<DialogTrigger> sempre desenhado -> só quando children existe ou openExterno === undefined (PADRAO-ALVO A8)
  - src/features/inventory/pages/EstoquePage.tsx, linha 419: classe "sr-only sm:not-sr-only sm:inline" -> removida, rótulo "Nova Posição" sempre visível (PADRAO-ALVO A8)
  - src/features/inventory/pages/EstoquePage.tsx, linhas 422 a 435: title no botão desligado, que não aparece -> title no \<span className="inline-flex"> novo em volta do botão, com a mesma chave que a E023 deixa (common.selectPositionForLabel), e o title do botão sai (PADRAO-ALVO A12)
  - src/features/inventory/components/AlertaPerdaLogistica.tsx, linha 102: variant="destructive" -> variant="outline"; linha 106: "h-8" -> "h-9 shrink-0 max-sm:h-11"; a sombra colorida já saiu na E035 e o rounded-lg na E049 (PADRAO-ALVO A6 e A8)
  - src/features/inventory/components/AlertaPerdaLogistica.tsx, linha 82: "p-4" -> "px-4 py-2"; linha 67: "animate-pulse font-mono" -> "tabular-nums"; linha 68: {alertas.length} CRÍTICOS -> {alertas.length} {alertas.length === 1 ? "crítico" : "críticos"} (PADRAO-ALVO A13 e A2)
  - src/features/inventory/components/EstoqueMapaTab.tsx, linha 52: "flex items-center justify-between" -> "flex flex-wrap items-center justify-between gap-2"; linha 123: "min-w-[600px]" -> "sm:min-w-[600px]" (PADRAO-ALVO A5)
  - src/features/inventory/components/EstoqueMapaTab.tsx, linhas 239 a 241: número da seção dentro da célula (7 px hoje, 12 px depois da E043) -> removido, porque já aparece no rodapé da grade; linha 144: PP {rua} -> Rua {rua} (PADRAO-ALVO A2)
  - src/components/dashboard/ProgressRing.tsx, linha 74: cn("text-2xl font-bold", ...) -> cn(size < 80 ? "text-sm font-bold" : "text-2xl font-bold", ...) (PADRAO-ALVO A2)
- Arquivos: `src/features/inventory/pages/EstoquePage.tsx`, `src/features/inventory/components/EstoqueFilterSheet.tsx`, `src/features/inventory/components/NovaPosicaoDialog.tsx`, `src/features/inventory/components/AlertaPerdaLogistica.tsx`, `src/features/inventory/components/EstoqueMapaTab.tsx`, `src/components/dashboard/ProgressRing.tsx`
- Aceite:
  - Só um botão Filtros na tela: `grep -ohF '<SheetTrigger' src/features/inventory/components/EstoqueFilterSheet.tsx | wc -l` → 0 (hoje 1)
  - Localizar não é mais vermelho: `grep -ohF 'variant="destructive"' src/features/inventory/components/AlertaPerdaLogistica.tsx | wc -l` → 1 (hoje 2)
  - Mapa sem largura mínima no celular: `grep -oE '[ "]min-w-[[]600px' src/features/inventory/components/EstoqueMapaTab.tsx | wc -l` → 0 (hoje 1)
  - Nenhum número repetido dentro da célula do mapa: `grep -ohF 'absolute right-0.5 bottom-0' src/features/inventory/components/EstoqueMapaTab.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, aba do mapa: os botões de zoom quebram linha e cada rua cabe na largura
  - Sem posição escolhida, passar o mouse no botão Etiqueta desligado: aparece a explicação
- Impacto: A · Esforço: M · Risco: M
- Depende de: E013, E023, E035, E049
- Status: [ ]

#### E078 — Fazer as colunas de Tarefas caberem na tela e dar nome aos botões

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No quadro de Tarefas os botões de iniciar e concluir são só ícones, as colunas passam da tela mesmo no computador e tarefas bloqueadas, atrasadas ou canceladas somem sem aviso.
- Usuário percebe: As quatro colunas cabem em tela de computador. Os botões dizem "Iniciar" e "Concluir", e um aviso conta quantas tarefas estão fora do quadro.
- Evidência: `src/components/ui/kanban/KanbanBoard.tsx:56`, `src/components/ui/kanban/KanbanBoard.tsx:70`, `src/components/ui/kanban/KanbanBoard.tsx:50`, `src/components/tarefas/TarefaCard.tsx:111`, `src/components/tarefas/TarefaCard.tsx:116`, `src/components/tarefas/TarefaCard.tsx:63`, `src/pages/GestaoTarefas.tsx:188`, `src/components/tarefas/AtribuirOperadorSelect.tsx:52`, `src/components/tarefas/AtribuirOperadorSelect.tsx:79` (2 botões sem texto por cartão, colunas fixas de 320 px, 3 status fora do quadro, 1 aviso de erro repetido em cada cartão)
- Mudança:
  - src/components/ui/kanban/KanbanBoard.tsx, linha 56: "flex w-80 shrink-0 flex-col gap-3" -> "flex w-72 shrink-0 flex-col gap-3 lg:w-auto lg:min-w-60 lg:flex-1 lg:shrink" (PADRAO-ALVO A5)
  - src/components/ui/kanban/KanbanBoard.tsx, linha 50: "min-h-[600px]" -> removido; linha 70: "min-h-[500px]" -> "min-h-[200px]" (PADRAO-ALVO A5)
  - src/components/ui/kanban/KanbanBoard.tsx, linha 24: nova prop textoVazio?: string; dentro da coluna, antes da linha 85, quando não há item: \<p className="py-6 text-center text-xs text-muted-foreground">{textoVazio}\</p>. GestaoTarefas passa "Nenhuma tarefa" (PADRAO-ALVO A12)
  - src/components/tarefas/TarefaCard.tsx, linha 110: \<Button size="sm" -> \<Button size="sm" variant="outline" className="gap-2 max-sm:h-11"; linha 111: Play sozinho -> Play mais "Iniciar"; linha 115 recebe a mesma className; linha 116: CheckCircle2 sozinho -> CheckCircle2 mais "Concluir" (PADRAO-ALVO A8)
  - src/components/tarefas/TarefaCard.tsx, linha 63: "font-medium" -> "text-sm font-medium" (PADRAO-ALVO A2)
  - src/components/tarefas/AtribuirOperadorSelect.tsx, linhas 51 a 56: texto do erro e botão em cada cartão -> só \<span className="text-xs text-muted-foreground">{t("distribuicaoTarefas.operadoresIndisponiveis")}\</span>; o import Button sai se ficar sem uso, e a prop onRecarregar sai das linhas 23 e 36 e do uso em GestaoTarefas.tsx, linha 118; linha 79: "h-8 w-[200px]" -> "h-9 w-full max-w-[200px]" (PADRAO-ALVO A12)
  - `src/components/tarefas/__tests__/DistribuicaoTarefasUI.test.tsx`: o caso de erro do seletor passa a esperar "Operadores indisponíveis", sem botão de tentar de novo no cartão, e onRecarregar sai do objeto base do teste (PADRAO-ALVO A12)
  - src/pages/GestaoTarefas.tsx, antes da linha 187: quando distribuicao.podeDistribuir e distribuicao.operadoresErro, um único aviso com t("distribuicaoTarefas.operadoresErro") e botão outline t("distribuicaoTarefas.tentarNovamente") chamando distribuicao.recarregarOperadores() (PADRAO-ALVO A12)
  - src/pages/GestaoTarefas.tsx, antes da linha 187: quando houver tarefa filtrada com status fora de pendente, atribuida, em_andamento e concluida, \<p className="text-sm text-muted-foreground"> com "N fora do quadro (bloqueadas, atrasadas ou canceladas)." e botão variant="link" "Ver na Lista" chamando setTab("tarefas") (PADRAO-ALVO A12)
  - src/i18n/locales/pt-BR.json, en.json e es.json, em distribuicaoTarefas: chave nova operadoresIndisponiveis = "Operadores indisponíveis", "Operators unavailable" e "Operadores no disponibles" (PADRAO-ALVO B4)
  - .i18n-hardcoded-baseline.json: regravar com `node scripts/i18n-hardcoded-check.mjs --update` no mesmo PR, porque o botão "Ver na Lista" pode aumentar a contagem de src/pages/GestaoTarefas.tsx; conferir que só os arquivos desta etapa mudaram na lista (PADRAO-ALVO B4)
- Arquivos: `src/components/ui/kanban/KanbanBoard.tsx`, `src/components/tarefas/TarefaCard.tsx`, `src/components/tarefas/AtribuirOperadorSelect.tsx`, `src/pages/GestaoTarefas.tsx`, `src/components/tarefas/__tests__/DistribuicaoTarefasUI.test.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - Nenhuma coluna com largura fixa de 320 px: `grep -ohF 'w-80 shrink-0' src/components/ui/kanban/KanbanBoard.tsx | wc -l` → 0 (hoje 1)
  - Nenhuma altura mínima de 500 ou 600 px: `grep -oE 'min-h-[[](500|600)px' src/components/ui/kanban/KanbanBoard.tsx | wc -l` → 0 (hoje 2)
  - Os dois botões do cartão têm texto: `grep -oE '(^ +|> )(Iniciar|Concluir)$' src/components/tarefas/TarefaCard.tsx | wc -l` → 2 (hoje 0)
  - Em 1366 px, com o menu lateral aberto: as quatro colunas aparecem inteiras, sem rolagem lateral
  - Com uma tarefa bloqueada na lista: aparece "1 fora do quadro" e o botão abre a aba Lista
- Impacto: A · Esforço: M · Risco: M
- Depende de: E015, E057
- Status: [ ]

#### E079 — Dar ordem de importância aos botões e baixar os gráficos de Ondas

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Em Ondas todos os botões da linha têm o mesmo peso e são baixos para o dedo no celular, e dois gráficos de 200 px empurram a lista para baixo.
- Usuário percebe: Iniciar e Concluir ficam mais visíveis que Otimizar e Atualizar, e todos ficam fáceis de tocar no celular. Os gráficos ocupam menos altura.
- Evidência: `src/components/charts/OndasCharts.tsx:77`, `src/components/charts/OndasCharts.tsx:104`, `src/pages/Ondas.tsx:544`, `src/pages/Ondas.tsx:571`, `src/pages/Ondas.tsx:560` (5 botões de linha, 4 com o mesmo contorno; 2 gráficos de 200 px)
- Mudança:
  - src/components/charts/OndasCharts.tsx, linhas 77 e 104: height={200} -> height={140}; linha 83: innerRadius={40} -> {30}; linha 84: outerRadius={70} -> {50} (PADRAO-ALVO B3)
  - src/pages/Ondas.tsx, linha 544 (Otimizar rota) e linha 571 (Atualizar): variant="outline" -> variant="ghost"; linhas 560 (Iniciar) e 579 (Concluir) continuam outline (PADRAO-ALVO A8)
  - src/pages/Ondas.tsx, linhas 545, 561, 572, 580 e 592: acrescentar "max-sm:h-11" (PADRAO-ALVO A8)
- Arquivos: `src/pages/Ondas.tsx`, `src/components/charts/OndasCharts.tsx`
- Aceite:
  - Gráficos com a altura menor: `grep -ohF 'height={200}' src/components/charts/OndasCharts.tsx | wc -l` → 0 (hoje 2)
  - Só Iniciar e Concluir com contorno na linha: `grep -A1 -E '^ +size="sm"$' src/pages/Ondas.tsx | grep -c 'variant="outline"'` → 2 (hoje 4)
  - Em 375 px, com uma onda em andamento: os botões da onda têm 44 px de altura, e Concluir tem contorno enquanto Otimizar e Atualizar não têm
- Impacto: M · Esforço: P · Risco: B
- Depende de: E007, E015
- Status: [ ]

#### E080 — Mostrar a prioridade certa e um botão tocável no quadro de Pedidos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No quadro de Pedidos a prioridade 2, que no cadastro é "Alta", aparece como "URGENTE" em vermelho, e o botão Gerenciar tem 24 px de altura.
- Usuário percebe: O selo passa a dizer "Alta" ou "Urgente" de acordo com o cadastro. O botão Gerenciar fica visível e fácil de tocar.
- Evidência: `src/pages/orders/OrdersPage.tsx:263`, `src/pages/orders/OrdersPage.tsx:265`, `src/pages/orders/OrdersPage.tsx:295`, `src/pages/orders/OrdersPage.tsx:293`, `src/pages/orders/OrdersPage.tsx:288`, `src/pages/orders/OrdersPage.tsx:289`, `src/pages/orders/OrdersPage.tsx:278`, `src/pages/orders/OrdersPage.tsx:275`, `src/pages/orders/OrdersPage.tsx:67`, `src/pages/orders/OrdersPage.tsx:69` (1 regra que chama Alta de Urgente, 1 botão de 24 px por cartão, 2 colunas com nome diferente do detalhe)
- Mudança:
  - src/pages/orders/OrdersPage.tsx, linhas 263 a 267: selo único, que a E057 deixou como \<Badge variant="destructive">Urgente\</Badge>, para prioridade >= 2 -> dois selos: === 2 \<Badge variant="warning">Alta\</Badge>; >= 3 \<Badge variant="destructive">Urgente\</Badge>; sem classe de tamanho (PADRAO-ALVO A9 e B2)
  - src/pages/orders/OrdersPage.tsx, linha 293: variant="ghost" -> variant="outline"; linha 295: "h-8 px-2 text-xs" (como a E042 e a E049 deixam) -> "text-xs max-sm:h-11"; a altura de 36 e o recuo vêm do size="sm" (PADRAO-ALVO A8)
  - src/pages/orders/OrdersPage.tsx, linha 288: "text-xs font-bold text-muted-foreground" (como a E042 e a E047 deixam) -> "text-xs text-muted-foreground tabular-nums"; linha 289: Itens -> {(pedido.itens?.length ?? 0) === 1 ? "item" : "itens"} (PADRAO-ALVO A2)
  - src/pages/orders/OrdersPage.tsx, linhas 278 a 282: data solta -> "Criado em " antes da mesma data; o formato dela muda na E141 (PADRAO-ALVO B4)
  - src/pages/orders/OrdersPage.tsx, linha 67: title: "Picking" -> title: "Em separação"; linha 69: title: "Expedição" -> title: "Aguardando transporte", iguais ao detalhe do pedido (PADRAO-ALVO B4)
  - src/pages/orders/OrdersPage.tsx, uso do KanbanBoard: acrescentar textoVazio="Nenhum pedido" (PADRAO-ALVO A12)
  - .i18n-hardcoded-baseline.json: regravar com `node scripts/i18n-hardcoded-check.mjs --update` no mesmo PR, porque o selo "Urgente" em uma linha só aumenta a contagem de src/pages/orders/OrdersPage.tsx; conferir que só os arquivos desta etapa mudaram na lista (PADRAO-ALVO B4)
- Arquivos: `src/pages/orders/OrdersPage.tsx`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - Prioridade 2 não vira mais urgente: `grep -ohF '(pedido.prioridade ?? 1) >= 2 && (' src/pages/orders/OrdersPage.tsx | wc -l` → 0 (hoje 1)
  - Nenhum botão de 24 px no cartão: `grep -oE '"h-[0-9] px-2 text-' src/pages/orders/OrdersPage.tsx | wc -l` → 0 (hoje 1)
  - Colunas com o mesmo nome do detalhe: `grep -oE 'title: "(Picking|Expedição)"' src/pages/orders/OrdersPage.tsx | wc -l` → 0 (hoje 2)
  - Com um pedido de prioridade 2 e outro 3: o primeiro mostra "Alta" em amarelo e o segundo "Urgente" em vermelho
  - Em 375 px: o botão Gerenciar tem contorno e 44 px de altura
- Impacto: A · Esforço: P · Risco: B
- Depende de: E011, E042, E047, E049, E057, E078
- Status: [ ]

#### E081 — Pôr o status junto do código e alinhar as quantidades no detalhe do pedido

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: No detalhe do pedido o status fica depois dos botões, a prioridade aparece como número e a quantidade cai para a linha de baixo quando o nome do produto é longo.
- Usuário percebe: O status e a prioridade aparecem ao lado do código, com nome. As quantidades ficam alinhadas à direita e dizem quanto já foi atendido.
- Evidência: `src/pages/orders/OrderDetailPage.tsx:180`, `src/pages/orders/OrderDetailPage.tsx:182`, `src/pages/orders/OrderDetailPage.tsx:262`, `src/pages/orders/OrderDetailPage.tsx:268`, `src/pages/orders/OrderDetailPage.tsx:269`, `src/pages/orders/OrderDetailPage.tsx:264`, `src/pages/orders/OrderDetailPage.tsx:216`, `src/pages/orders/OrderDetailPage.tsx:148` (1 prioridade em número, 1 status longe do título, 1 quantidade sem alinhamento por item)
- Mudança:
  - src/pages/orders/OrderDetailPage.tsx, linha 180: Badge de status dentro do grupo de botões -> logo depois de \</h1>, na linha 163, dentro de \<div className="mt-1 flex flex-wrap items-center gap-2"> (PADRAO-ALVO A8)
  - src/pages/orders/OrderDetailPage.tsx, linhas 181 a 183: "Prioridade {pedido.prioridade}" -> no mesmo grupo do status: 1 \<Badge variant="outline">Prioridade normal\</Badge>, 2 \<Badge variant="warning">Prioridade alta\</Badge>, 3 ou mais \<Badge variant="destructive">Prioridade urgente\</Badge>; sem prioridade cadastrada, nenhum selo, como hoje (PADRAO-ALVO A9 e B2)
  - src/pages/orders/OrderDetailPage.tsx, linha 262: "flex flex-wrap items-center justify-between gap-2 py-2 text-sm" -> "flex items-start justify-between gap-4 py-2 text-sm"; linha 264: \<div> -> \<div className="min-w-0"> (PADRAO-ALVO A4)
  - src/pages/orders/OrderDetailPage.tsx, linha 268: "text-muted-foreground" -> "shrink-0 text-right tabular-nums"; linha 269: {item.quantidade_atendida ?? 0} / {item.quantidade} un. -> {item.quantidade_atendida ?? 0} de {item.quantidade} un. atendidas (PADRAO-ALVO A2 e B5)
  - src/pages/orders/OrderDetailPage.tsx, linha 216: Prometido para {formatarDataPrometida(pedido.data_prometida)} -> {pedido.data_prometida ? <>Prometido para {formatarDataPrometida(pedido.data_prometida)}\</> : "Sem data prometida"} (PADRAO-ALVO B4)
  - src/pages/orders/OrderDetailPage.tsx, linhas 97, 127 e 148: "space-y-4 p-6" -> "space-y-4 p-4 md:p-6" (PADRAO-ALVO A4)
  - `src/pages/orders/__tests__/OrderDetailPage.test.tsx`, linha 104: "5 / 15 un." -> "5 de 15 un. atendidas", para o teste acompanhar o texto novo (PADRAO-ALVO B5)
  - .i18n-hardcoded-baseline.json: regravar com `node scripts/i18n-hardcoded-check.mjs --update` no mesmo PR, porque os três selos de prioridade aumentam a contagem de src/pages/orders/OrderDetailPage.tsx; conferir que só os arquivos desta etapa mudaram na lista (PADRAO-ALVO B4)
- Arquivos: `src/pages/orders/OrderDetailPage.tsx`, `src/pages/orders/__tests__/OrderDetailPage.test.tsx`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - Nenhuma prioridade em número: `grep -ohF 'Prioridade {pedido.prioridade}' src/pages/orders/OrderDetailPage.tsx | wc -l` → 0 (hoje 1)
  - A quantidade não cai mais de linha: `grep -ohF 'flex flex-wrap items-center justify-between gap-2 py-2 text-sm' src/pages/orders/OrderDetailPage.tsx | wc -l` → 0 (hoje 1)
  - A margem no celular é de 16 px: `grep -ohF '"space-y-4 p-6"' src/pages/orders/OrderDetailPage.tsx | wc -l` → 0 (hoje 3)
  - Em 375 px, com produto de nome longo: o nome quebra linha à esquerda e a quantidade fica à direita, no topo do item
  - Em 375 e 1366 px: status e prioridade aparecem logo abaixo do código do pedido, antes dos botões
- Impacto: M · Esforço: P · Risco: B
- Depende de: E011, E057
- Status: [ ]

#### E082 — Mostrar mais pedidos por tela e dar destaque ao motivo em Aprovações

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A caixa de observação de 64 px alonga todo card, o motivo do pedido é o texto mais apagado e o topo repete contagens que já estão nas abas.
- Usuário percebe: Cabem poucos pedidos por tela e a justificativa, que decide a aprovação, é o que menos aparece. No topo há dois números soltos sem dizer o que contam.
- Evidência: `src/pages/AprovacaoMovimentacoes.tsx:220`, `src/pages/AprovacaoMovimentacoes.tsx:203`, `src/pages/AprovacaoMovimentacoes.tsx:130`, `src/pages/AprovacaoMovimentacoes.tsx:134`, `src/pages/AprovacaoMovimentacoes.tsx:227`, `src/pages/AprovacaoMovimentacoes.tsx:237`, `src/pages/AprovacaoMovimentacoes.tsx:208` (1 caixa de observação de 64 px por card; 2 selos só com número; 2 botões cheios por card)
- Mudança:
  - Linha 220, observação: className "h-16 text-xs" -> "min-h-10 max-h-32 field-sizing-content text-base leading-5 md:text-sm", com rows={1}: uma linha parada e cresce com o texto digitado; a altura não muda ao perder o foco, para o clique em Aprovar não errar o botão (PADRAO-ALVO A2 e A8)
  - Linha 203, motivo: texto deixado pela E066: "rounded-sm bg-muted/30 p-2 text-xs text-muted-foreground" -> "rounded-lg bg-muted/30 p-2 text-sm text-foreground" (PADRAO-ALVO A2 e A6)
  - Linha 208, observação do aprovador: texto deixado pela E066: "rounded-sm border-l-2 border-primary bg-muted/50 p-2 text-xs text-muted-foreground" -> "rounded-lg bg-muted/50 p-2 text-sm text-muted-foreground" (PADRAO-ALVO A2 e A6)
  - Linhas 128 a 135: apagar os dois Badge que mostram só {aprovadas} e {rejeitadas}; o Badge "N pendentes" das linhas 124 a 127 fica como está (PADRAO-ALVO B1, regra 4)
  - Linhas 227 a 229, Aprovar: acrescentar variant="outline" ao Button size="sm" (PADRAO-ALVO A8: ação que se repete por linha é outline ou ghost)
  - Linhas 235 a 238, Rejeitar: variant="destructive" className="flex-1" -> variant="ghost" className="flex-1 text-destructive hover:text-destructive" (PADRAO-ALVO A8)
- Arquivos: `src/pages/AprovacaoMovimentacoes.tsx`
- Aceite:
  - Nenhuma caixa de observação de 64 px: `grep -nE 'h-16 text-xs' src/pages/AprovacaoMovimentacoes.tsx | wc -l` → 0 (hoje 1)
  - Nenhum selo só com número no cabeçalho: `grep -nE '^ +\{(aprovadas|rejeitadas)\}$' src/pages/AprovacaoMovimentacoes.tsx | wc -l` → 0 (hoje 2)
  - Nenhum botão vermelho cheio repetido por card: `grep -nE 'variant="destructive"' src/pages/AprovacaoMovimentacoes.tsx | wc -l` → 0 (hoje 1)
  - Em 1366 x 768, aba Pendentes: a caixa de observação vazia mede 40 px e cresce com o texto até 128 px, sem encolher ao clicar em Aprovar; o motivo aparece em 14 px na cor de texto principal
- Impacto: M · Esforço: P · Risco: B
- Depende de: E011, E013, E015, E066
- Status: [ ]

#### E083 — Deixar o administrador ver o ajuste completo antes de aprovar em Ajustes de estoque

- Onda: 5 Telas das tarefas frequentes
- Tipo: Correção
- Problema: Na linha pendente o administrador só tem dois ícones, aprovar e rejeitar, sem acesso ao detalhe; no celular as colunas Data, Diferença, Motivo e Status empurram as ações para fora.
- Usuário percebe: Quem aprova não consegue abrir o detalhe do ajuste que está aprovando. O motivo aparece como código, como "Correcao".
- Evidência: `src/pages/AjustesEstoque.tsx:477`, `src/pages/AjustesEstoque.tsx:478`, `src/pages/AjustesEstoque.tsx:482`, `src/pages/AjustesEstoque.tsx:494`, `src/pages/AjustesEstoque.tsx:505`, `src/pages/AjustesEstoque.tsx:474`, `src/pages/AjustesEstoque.tsx:607`, `src/pages/AjustesEstoque.tsx:443`, `src/pages/AjustesEstoque.tsx:467`, `src/pages/AjustesEstoque.tsx:457`, `src/pages/AjustesEstoque.tsx:444`, `src/pages/AjustesEstoque.tsx:453` (Botão de detalhe em 1 dos 2 ramos da linha; 2 botões de decisão só com ícone; motivo cru em 2 lugares; 1 coluna numérica alinhada à esquerda)
- Mudança:
  - Linha 478, antes do botão Aprovar: inserir o mesmo Button do olho das linhas 505 a 512 (aria-label={t("stock.verDetalhes")}, variant="ghost", size="icon", onClick={() => setDetalhe(adj)}), com className="h-8 w-8" (PADRAO-ALVO A8 e A12)
  - Linha 478: "flex justify-end gap-1" -> "flex justify-end gap-2" (PADRAO-ALVO A4)
  - Linhas 482 e 494: size="icon" -> size="sm"; classes "h-8 w-8" (deixadas pela E059) -> "h-8 px-2 md:px-3", mantendo as classes de cor de cada um; acrescentar \<span className="hidden md:inline">Aprovar\</span> e \<span className="hidden md:inline">Rejeitar\</span> depois do ícone; os aria-label "Aprovar ajuste" e "Rejeitar ajuste" ficam (PADRAO-ALVO A8 e B1, regra 4)
  - Criar no topo do arquivo a constante MOTIVO_LABEL = { correcao: "Correção de Contagem", quebra: "Quebra/Avaria", perda: "Perda/Extravio", inventario: "Ajuste de Inventário" } e usar MOTIVO_LABEL[valor] ?? valor nas linhas 474 e 607 e nos quatro SelectItem das linhas 377 a 380 (PADRAO-ALVO B4)
  - Linha 474: className "text-xs capitalize" -> "hidden text-sm sm:table-cell"; linha 444: \<TableHead> -> \<TableHead className="hidden sm:table-cell"> (PADRAO-ALVO A2 e A5)
  - Linhas 445 e 475, Status: acrescentar className="hidden sm:table-cell"; dentro da célula do produto, depois da linha do lote, inserir \<span className="mt-1 flex items-center gap-2 sm:hidden"> com o mesmo selo de status da coluna e o mesmo \<span> da diferença das linhas 468 a 472 (PADRAO-ALVO A5)
  - Linha 443: \<TableHead>Diferença\</TableHead> -> \<TableHead className="hidden text-right sm:table-cell">Diferença\</TableHead>; linha 467: \<TableCell> -> \<TableCell className="hidden text-right tabular-nums sm:table-cell"> (PADRAO-ALVO A2 e A5)
  - Linha 455: \<TableCell> -> \<TableCell className="min-w-40">; linha 457: "font-medium" -> "line-clamp-2 font-medium" com title={adj.produto?.nome} (PADRAO-ALVO A2)
  - Linha 441: \<TableHead>Data\</TableHead> -> \<TableHead className="hidden sm:table-cell">Data\</TableHead>; linha 452: "text-xs" -> "hidden text-xs whitespace-nowrap sm:table-cell"; no celular a data continua no detalhe aberto pelo olho (PADRAO-ALVO A2 e A5)
- Arquivos: `src/pages/AjustesEstoque.tsx`
- Aceite:
  - Nenhum motivo mostrado como código: `grep -nE '\{(adj|detalhe)\.motivo\}' src/pages/AjustesEstoque.tsx | wc -l` → 0 (hoje 2)
  - O botão de ver detalhe existe nos dois ramos da linha: `grep -nF 'setDetalhe(adj)' src/pages/AjustesEstoque.tsx | wc -l` → 2 (hoje 1)
  - Coluna Diferença com título alinhado à direita: `grep -nE '<TableHead>Diferença</TableHead>' src/pages/AjustesEstoque.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, linha pendente como administrador: aparecem produto, status, diferença e as três ações, sem rolagem lateral; o olho abre o detalhe com a data e o motivo por extenso
- Impacto: A · Esforço: P · Risco: B
- Depende de: E014, E059
- Status: [ ]

#### E084 — Tirar a contagem inventada de Alertas e trazer a lista para mais perto do topo

- Onda: 5 Telas das tarefas frequentes
- Tipo: Correção
- Problema: O cartão Avisos é zero fixo no código, "Resolvidos (24h)" não filtra 24 horas, e gráficos altos ocupam o espaço da lista.
- Usuário percebe: O cartão diz 0 avisos com avisos na lista logo abaixo. No celular a mensagem some cortada e os botões ficam fora da tela.
- Evidência: `src/pages/AlertasInteligentes.tsx:244`, `src/components/alertas/AlertasResumoCards.tsx:37`, `src/components/alertas/AlertasResumoCards.tsx:58`, `src/components/alertas/AlertasResumoCards.tsx:20`, `src/components/charts/AlertasCharts.tsx:58`, `src/components/charts/AlertasCharts.tsx:85`, `src/components/alertas/AlertasHistoricoTable.tsx:91`, `src/components/alertas/AlertasHistoricoTable.tsx:139`, `src/components/alertas/AlertasHistoricoTable.tsx:162`, `src/components/alertas/AlertasHistoricoTable.tsx:180` (1 contagem fixa em zero; 1 rótulo com prazo que a conta não usa; 2 gráficos de 200 px; 1 dos 4 status fora do filtro (Ignorado); 2 botões Resolver cheios por linha)
- Mudança:
  - AlertasInteligentes 244: apagar avisosCount={0}; AlertasResumoCards: apagar o cartão Avisos (linhas 32 a 42), a prop avisosCount (linhas 6 e 14) e o import AlertTriangle; os outros três cartões mantêm valor e conta (PADRAO-ALVO A12)
  - AlertasResumoCards 58: "Resolvidos (24h)" -> "Resolvidos", porque a conta não filtra 24 horas (PADRAO-ALVO B4)
  - AlertasResumoCards 20, grade deixada pela E056: "lg:grid-cols-4" -> "lg:grid-cols-3"; no terceiro StatCard, Resolvidos, className="col-span-2 lg:col-span-1" (PADRAO-ALVO A5: grade sem buraco)
  - AlertasCharts 58 e 85: height={200} -> height={140}; linhas 64 e 91: innerRadius={40} -> innerRadius={30}; linhas 65 e 92: outerRadius={70} -> outerRadius={50} (PADRAO-ALVO A4)
  - AlertasHistoricoTable 91, no Select criado pela E052: acrescentar abaixo \<SelectItem value="ignorado">Ignorado\</SelectItem>, status que a lista já mostra (PADRAO-ALVO B2)
  - AlertasHistoricoTable 112 e 139, Mensagem: acrescentar "hidden md:table-cell"; na 139, title={alerta.mensagem}. Linhas 113 e 140, Data: acrescentar "hidden whitespace-nowrap md:table-cell" (PADRAO-ALVO A5)
  - AlertasHistoricoTable 138: "font-medium" -> "min-w-[200px] font-medium", com \<p className="mt-1 line-clamp-2 text-xs font-normal text-muted-foreground md:hidden">{alerta.mensagem}\</p> depois do título (PADRAO-ALVO A2)
  - AlertasHistoricoTable 152 e 177, texto deixado pela E014: "flex flex-col items-start gap-1 sm:flex-row" -> "flex flex-col items-start gap-2 sm:flex-row"; linhas 162 e 180: variant="default" -> variant="outline"; linha 155: variant="outline" -> variant="ghost" (PADRAO-ALVO A8)
- Arquivos: `src/pages/AlertasInteligentes.tsx`, `src/components/alertas/AlertasResumoCards.tsx`, `src/components/alertas/AlertasHistoricoTable.tsx`, `src/components/charts/AlertasCharts.tsx`
- Aceite:
  - Nenhuma contagem fixa em zero: `grep -nE 'avisosCount=\{0\}' src/pages/AlertasInteligentes.tsx | wc -l` → 0 (hoje 1)
  - Nenhum rótulo com prazo que a conta não usa: `grep -nF 'Resolvidos (24h)' src/components/alertas/AlertasResumoCards.tsx | wc -l` → 0 (hoje 1)
  - Nenhum gráfico de 200 px de altura nesta tela: `grep -nE 'height=\{200\}' src/components/charts/AlertasCharts.tsx | wc -l` → 0 (hoje 2)
  - Nenhum botão cheio repetido por linha: `grep -nE 'variant="default"' src/components/alertas/AlertasHistoricoTable.tsx | wc -l` → 0 (hoje 2)
  - O teste existente da tela continua verde: npx vitest run `src/pages/__tests__/AlertasInteligentesPapel.test.tsx`
  - Os três cartões ficam sem buraco na grade em 375 e em 1366 px; em 375 px a mensagem do alerta aparece abaixo do título; o filtro de status lista Ignorado
- Impacto: A · Esforço: M · Risco: B
- Depende de: E012, E014, E052, E056
- Status: [ ]

#### E085 — Mostrar os registros depois do 50 e deixar os filtros mais baixos em Divergências

- Onda: 5 Telas das tarefas frequentes
- Tipo: Correção
- Problema: A lista da aba Detalhes para no registro 50 sem ter próxima página, e um título "Filtros" gasta altura acima dos campos. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Depois de 50 registros não há como ver o resto na tela. Nome de produto longo aparece cortado sem jeito de ler inteiro.
- Evidência: `src/components/divergencias/DivergenciasDetalhes.tsx:95`, `src/components/divergencias/DivergenciasDetalhes.tsx:139`, `src/components/divergencias/DivergenciasDetalhes.tsx:141`, `src/components/divergencias/DivergenciasDetalhes.tsx:98`, `src/components/divergencias/DivergenciasDetalhes.tsx:100`, `src/components/divergencias/DivergenciasFiltros.tsx:37`, `src/components/divergencias/DivergenciasFiltros.tsx:44` (1 corte fixo em 50 registros; 1 título de card sem função; 3 colunas de número sem alinhamento de dígitos)
- Mudança:
  - DivergenciasFiltros 37 a 42: apagar o CardHeader com o título "Filtros" e tirar CardHeader e CardTitle do import; linha 43: \<CardContent> -> \<CardContent className="p-4">; o ícone Search continua em uso no campo Buscar (PADRAO-ALVO A4)
  - DivergenciasFiltros 44: "grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4" -> "grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"; no celular fica uma coluna, porque em duas "Últimos 30 dias" sairia cortado (PADRAO-ALVO A11)
  - DivergenciasDetalhes 95: slice(0, 50) -> slice((pagina - 1) \* 50, pagina \* 50), com const [pagina, setPagina] = useState(1) e um useEffect que volta à página 1 quando divergenciasFiltradas muda; linhas 139 a 143: texto "Exibindo 50 de N" -> \<Pagination pagina={pagina} totalPaginas={Math.ceil(divergenciasFiltradas.length / 50)} onMudar={setPagina} total={divergenciasFiltradas.length} porPagina={50} />, de @/components/ui/pagination criada na E061 (PADRAO-ALVO A9)
  - DivergenciasDetalhes 98: acrescentar title={d.produto_nome}; linhas 100, 101 e 102: "text-right" -> "text-right tabular-nums" (PADRAO-ALVO A2)
- Arquivos: `src/components/divergencias/DivergenciasFiltros.tsx`, `src/components/divergencias/DivergenciasDetalhes.tsx`
- Aceite:
  - Nenhum corte fixo em 50 registros: `grep -nE 'slice\(0, 50\)|Exibindo 50 de' src/components/divergencias/DivergenciasDetalhes.tsx | wc -l` → 0 (hoje 2)
  - Nenhum título Filtros ocupando altura: `grep -nE '<CardHeader' src/components/divergencias/DivergenciasFiltros.tsx | wc -l` → 0 (hoje 1)
  - Com mais de 50 divergências no período, a aba Detalhes mostra os 50 primeiros, Próxima leva aos seguintes e mudar um filtro volta à página 1; os indicadores do topo mostram os mesmos números de antes
- Impacto: M · Esforço: P · Risco: B
- Depende de: E053, E061
- Status: [ ]

#### E086 — Tirar a seleção que não faz nada e igualar Iniciar e Continuar no Inventário cíclico

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Uma caixa de seleção aparece ao passar o mouse, cobre o card e leva a uma exclusão que sempre responde "Ação não permitida"; Continuar pesa menos que Iniciar.
- Usuário percebe: Dá para marcar ciclos, mas a única ação oferecida é recusada. O botão do ciclo que ainda não começou chama mais atenção que o do ciclo em contagem.
- Evidência: `src/features/inventory/pages/InventarioCiclico.tsx:135`, `src/features/inventory/pages/InventarioCiclico.tsx:172`, `src/features/inventory/pages/InventarioCiclico.tsx:183`, `src/features/inventory/pages/InventarioCiclico.tsx:130`, `src/features/inventory/pages/InventarioCiclico.tsx:25`, `src/features/inventory/pages/InventarioCiclico.tsx:189`, `src/components/inventario/CicloCard.tsx:133`, `src/components/inventario/CicloCard.tsx:126`, `src/features/inventory/pages/InventarioCiclico.tsx:113`, `src/features/inventory/components/cyclic/InventoryFilters.tsx:45` (7 linhas usam a seleção; 1 ação de barra, sempre recusada; 1 dos 5 filtros ausente (Cancelados))
- Mudança:
  - InventarioCiclico 130 a 139: apagar \<SelectionToolbar>; linhas 172 a 188: apagar a caixa de seleção; linhas 171, 189, 196 e 197: apagar os dois \<div> e pôr key={ciclo.id} no CicloCard; apagar as linhas 25 e 31 a 35 e os imports das linhas 17 e 19 (PADRAO-ALVO A8 e A12)
  - Apagar o arquivo src/features/inventory/components/cyclic/SelectionToolbar.tsx, que só esta tela importa (PADRAO-ALVO A9)
  - InventarioCiclico 113: "space-y-6" -> "space-y-4"; a margem p-4 md:p-6 já vem da E010 (PADRAO-ALVO A4)
  - CicloCard 126, Iniciar: acrescentar variant="outline"; linha 133, Continuar, já é outline e fica, porque ação que se repete por linha é outline e o botão cheio da tela é Novo Ciclo (PADRAO-ALVO A8)
  - InventoryFilters 45: acrescentar abaixo \<SelectItem value="cancelado">Cancelados\</SelectItem> (PADRAO-ALVO B2)
- Arquivos: `src/features/inventory/pages/InventarioCiclico.tsx`, `src/components/inventario/CicloCard.tsx`, `src/features/inventory/components/cyclic/InventoryFilters.tsx`, `src/features/inventory/components/cyclic/SelectionToolbar.tsx`
- Aceite:
  - Nenhum resto da seleção na tela: `grep -nE 'selectedIds|SelectionToolbar|toggleSelection|clearSelection' src/features/inventory/pages/InventarioCiclico.tsx | wc -l` → 0 (hoje 11)
  - O arquivo da barra de seleção saiu: `find src/features/inventory/components/cyclic -name 'SelectionToolbar.tsx' | wc -l` → 0 (hoje 1)
  - Iniciar não é mais botão cheio repetido por card: `grep -nE '<Button size="sm" onClick=\{\(\) => onIniciar' src/components/inventario/CicloCard.tsx | wc -l` → 0 (hoje 1)
  - Ao passar o mouse no card em 1366 px, nada aparece por cima do nome; Iniciar e Continuar têm o mesmo contorno; o filtro lista Cancelados
- Impacto: M · Esforço: P · Risco: B
- Depende de: E010, E015
- Status: [ ]

#### E087 — Dar campo e botão de tamanho de dedo à contagem do ciclo de inventário

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O campo Contado tem 32 px e o botão Salvar 36 px, abaixo dos 44 px de um toque seguro, e Cancelar Ciclo ocupa a mesma largura de Finalizar.
- Usuário percebe: No celular ou coletor é fácil errar o toque ao digitar a contagem. Cancelar o ciclo tem o mesmo peso de concluir.
- Evidência: `src/pages/InventarioCicloDetalhe.tsx:287`, `src/pages/InventarioCicloDetalhe.tsx:299`, `src/pages/InventarioCicloDetalhe.tsx:285`, `src/pages/InventarioCicloDetalhe.tsx:387`, `src/pages/InventarioCicloDetalhe.tsx:371`, `src/pages/InventarioCicloDetalhe.tsx:216`, `src/pages/InventarioCicloDetalhe.tsx:335`, `src/pages/InventarioCicloDetalhe.tsx:274`, `src/pages/InventarioCicloDetalhe.tsx:261` (1 campo de 32 px por posição; 1 nome de tipo mostrado como código; 1 termo em jargão (Delta))
- Mudança:
  - Linha 285: acrescentar inputMode="numeric"; linha 287: "h-8 w-24", que a E052 deixa em "h-9 w-24", -> "h-11 w-24 text-base md:h-10 md:text-sm" (PADRAO-ALVO A2 e A8)
  - Linha 299: size="sm" -> className="h-11 md:h-10" (PADRAO-ALVO A8: campo e botão da mesma linha têm a mesma altura)
  - Linhas 271 a 276: pôr o Badge de status na mesma linha do saldo, com \<div className="flex flex-wrap items-center gap-2"> em volta dos dois; linha 261: "space-y-3" -> "space-y-2" (PADRAO-ALVO A4)
  - Linha 387: "w-full text-destructive hover:text-destructive" -> "w-full text-destructive hover:text-destructive sm:w-auto", e variant="outline" da linha 386 -> variant="ghost" (PADRAO-ALVO A8)
  - Linha 216: {ciclo.tipo} -> {tipoLabels[ciclo.tipo as TipoCiclo] ?? ciclo.tipo}, exportando tipoLabels de src/components/inventario/CicloCard.tsx linha 35 (PADRAO-ALVO B4)
  - Linha 335: "Delta" -> "Diferença:" (PADRAO-ALVO B4)
- Arquivos: `src/pages/InventarioCicloDetalhe.tsx`, `src/components/inventario/CicloCard.tsx`
- Aceite:
  - O campo de contagem tem altura de toque: `grep -nE 'h-11 w-24' src/pages/InventarioCicloDetalhe.tsx | wc -l` → 1 (hoje 0)
  - Nenhum tipo de ciclo como código e nenhum Delta: `grep -nE '\{ciclo\.tipo\}|Delta' src/pages/InventarioCicloDetalhe.tsx | wc -l` → 0 (hoje 2)
  - Em 375 px o campo Contado e o botão Salvar medem 44 px de altura e estão alinhados; em 1366 px medem 40 px
- Impacto: A · Esforço: P · Risco: B
- Depende de: E022, E052
- Status: [ ]

#### E088 — Mostrar o sinal certo e mais registros por tela em Movimentações

- Onda: 5 Telas das tarefas frequentes
- Tipo: Correção
- Problema: O sinal só olha se o tipo contém "saida", então uma separação aparece com "+", e folgas de 32 px deixam poucos registros por tela.
- Usuário percebe: Uma separação de pedido parece entrada de estoque. O nome do produto fica em letra menor e mais apagada que o motivo e cabem poucos registros por tela.
- Evidência: `src/pages/inventory/StockMovementsPage.tsx:413`, `src/pages/inventory/StockMovementsPage.tsx:135`, `src/pages/inventory/StockMovementsPage.tsx:332`, `src/pages/inventory/StockMovementsPage.tsx:351`, `src/pages/inventory/StockMovementsPage.tsx:406`, `src/pages/inventory/StockMovementsPage.tsx:358`, `src/pages/inventory/StockMovementsPage.tsx:178`, `src/pages/inventory/StockMovementsPage.tsx:344`, `src/pages/inventory/StockMovementsPage.tsx:361`, `src/pages/inventory/StockMovementsPage.tsx:278`, `src/pages/inventory/StockMovementsPage.tsx:327`, `src/pages/inventory/StockMovementsPage.tsx:155` (3 regras de sentido diferentes na mesma tela; 3 lugares mostram o código do tipo; 12 tipos sem nome em português no mapa)
- Mudança:
  - movimentacaoHelpers, no fim do arquivo: exportar sentidoMovimento(tipo: string): "entrada" | "saida" | "neutro", com a mesma regra que o ícone da tela já usa nas linhas 133 e 135: contém "entrada" ou "recebimento" -> entrada; contém "saida" ou "separacao" -> saida; outro -> neutro. É só apresentação, nenhum número muda (PADRAO-ALVO B1, regra 4)
  - movimentacaoHelpers 30 a 45: acrescentar em tipoLabels recebimento_entrada "Recebimento", triagem_conferencia "Conferência da triagem", armazenamento_pallet "Armazenamento de palete", saida_para_gravacao "Saída para gravação", retorno_da_gravacao "Retorno da gravação", saida_para_manuseio "Saída para manuseio", retorno_do_manuseio "Retorno do manuseio", setor_conserto_entrada "Entrada no conserto", setor_conserto_saida "Saída do conserto", expedicao_saida_conferencia "Conferência da expedição", expedicao_saida_liberado "Expedição liberada", perda_confirmada "Perda confirmada" (PADRAO-ALVO B4)
  - StockMovementsPage 133, 135, 332, 334, 351, 353, 406 e 408: tipo.includes(...) -> sentidoMovimento(tipo) === "entrada" ou === "saida"; linha 410: "text-primary" -> "text-foreground" (PADRAO-ALVO B1)
  - Linha 413: {mov.tipo.includes("saida") ? "-" : "+"} -> {{ entrada: "+", saida: "-", neutro: "" }[sentidoMovimento(mov.tipo)]} (PADRAO-ALVO B1, regra 4)
  - Linhas 178, 358 e 463: X.replace(/_/g, " ") -> tipoLabels[X] ?? X.replace(/_/g, " "), onde X é tipo, mov.tipo e detalhe.tipo; tirar "capitalize" da 463 e do selo da 350, onde a E047 o terá posto (PADRAO-ALVO B4)
  - Mesma ordem de linhas, com o peso no produto. Linha 344, descrição: "truncate text-sm font-bold tracking-tight text-foreground" (texto que a E046 deixa) -> "truncate text-sm text-muted-foreground"; linha 362, produto: "truncate" -> "truncate text-sm font-semibold text-foreground", com title={mov.produto_nome} (PADRAO-ALVO A2)
  - Linha 144: "flex flex-col justify-between gap-6 md:flex-row md:items-center" -> "flex flex-col gap-4", com os filtros sempre abaixo do título, na mesma ordem de hoje; linha 156, no `<SearchInput>` que a E054 pôs: "w-full md:w-80" -> "w-full md:w-auto md:min-w-48 md:flex-1", para a busca ocupar só o que sobra da linha (PADRAO-ALVO A4)
  - Linha 143: "space-y-8" -> "space-y-6" (a margem md:p-6 já vem da E010); linha 232: "px-8 py-6" -> "px-4 py-3"; linha 278: "p-8" -> "p-3 sm:p-4"; linha 315: "space-y-4" -> "space-y-2"; linha 327, depois da E015: "p-4 pl-14 sm:p-5 sm:pl-14" -> "py-3 pr-4 pl-14"; linha 235: acrescentar "hidden sm:block" (PADRAO-ALVO A4)
  - Linha 186: "w-36" -> "w-44", para caber "Últimos 30 dias" (PADRAO-ALVO A8)
- Arquivos: `src/pages/inventory/StockMovementsPage.tsx`, `src/components/movimentacao/movimentacaoHelpers.ts`
- Aceite:
  - Nenhuma regra de sentido solta na tela: `grep -nE 'tipo\.includes\(' src/pages/inventory/StockMovementsPage.tsx | wc -l` → 0 (hoje 9)
  - Nenhuma folga de 32 px no cartão da lista: `grep -nE '"p-8"|px-8 py-6' src/pages/inventory/StockMovementsPage.tsx | wc -l` → 0 (hoje 2)
  - Uma separação aparece com sinal de menos, uma transferência sem sinal e um recebimento com sinal de mais
  - Em 1366 x 768 e 1920 x 1080, busca, seletores, exportar e Nova movimentação ficam em uma só linha abaixo do título
- Impacto: A · Esforço: M · Risco: M
- Depende de: E010, E015, E023, E046, E047, E054
- Status: [ ]

#### E089 — Aproximar a lista do topo e acertar os filtros de Romaneios

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Um painel de até 350 px, uma linha do tempo sem limite de altura e dois gráficos de 200 px vêm antes da lista, há dois campos "Filtrar romaneios" iguais e o filtro esconde dois status.
- Usuário percebe: É preciso rolar bastante até os romaneios. Há dois campos de busca com o mesmo nome e não dá para filtrar parciais nem cancelados.
- Evidência: `src/features/shipping/components/VolumeChecklist.tsx:76`, `src/components/charts/RomaneiosCharts.tsx:47`, `src/components/charts/RomaneiosCharts.tsx:77`, `src/features/shipping/components/VolumeChecklist.tsx:61`, `src/pages/Romaneios.tsx:483`, `src/pages/Romaneios.tsx:499`, `src/features/shipping/components/ExpedicaoTimeline.tsx:122`, `src/features/shipping/components/ExpedicaoTimeline.tsx:140`, `src/pages/Romaneios.tsx:422`, `src/features/shipping/components/ExpedicaoTimeline.tsx:89` (1 painel de 350 px e 2 gráficos de 200 px antes da lista; 2 buscas com o mesmo nome; 4 de 6 status no filtro; 1 animação sem fim; 1 botão sem ação por evento)
- Mudança:
  - VolumeChecklist 76: "max-h-[350px]" -> "max-h-[220px]" (PADRAO-ALVO A4)
  - VolumeChecklist 60 e 61, no SearchInput que a E054 deixou: aria-label "Filtrar romaneios" -> "Buscar na conferência"; placeholder "Filtrar romaneios..." -> "Buscar na conferência..."; a altura e a letra do campo já vêm da E054 (PADRAO-ALVO B4)
  - VolumeChecklist 102 a 105: "flex items-center gap-2" -> "flex min-w-0 items-center gap-2", com {item.codigo} dentro de \<span className="truncate" title={item.codigo}>; o selo da linha 106 já é tratado em E018 e E043 (PADRAO-ALVO A2)
  - ExpedicaoTimeline 118 a 124: apagar o motion.div que pulsa sem parar; a cor da borda já marca a etapa atual (PADRAO-ALVO A13)
  - ExpedicaoTimeline 137 a 151: apagar o botão "Mais ações", que não tem ação; apagar TooltipProvider das linhas 96 e 159, deixando o map direto na div, e os imports MoreHorizontal, os quatro de tooltip e Button (PADRAO-ALVO A8)
  - ExpedicaoTimeline 89: "pt-4" -> "max-h-[340px] overflow-y-auto pt-4", porque em tela larga é ela que define a altura da fileira; linha 153: acrescentar "line-clamp-2" e title={event.description} (PADRAO-ALVO A2 e A4)
  - RomaneiosCharts 47 e 77: height={200} -> height={140}; linhas 53 e 83: innerRadius={40} -> innerRadius={30}; linhas 54 e 84: outerRadius={70} -> outerRadius={50} (PADRAO-ALVO A4)
  - Romaneios 496 a 499: os quatro SelectItem à mão -> {["rascunho", "confirmado", "em_transito", "entregue", "parcial", "cancelado"].map((s) => \<SelectItem key={s} value={s}>{getStatusLabel(s)}\</SelectItem>)}, com getStatusLabel de @/lib/statusColors (E058), o que troca "Finalizado" por "Entregue" e inclui Parcial e Cancelado; só muda a lista, os indicadores do topo não usam este filtro (PADRAO-ALVO B4)
  - Romaneios 422: "grid-cols-1 gap-4 md:grid-cols-4" -> "grid-cols-2 gap-4 lg:grid-cols-4"; linha 456: "gap-4 p-5" -> "gap-3 p-4", para o rótulo caber em meia largura de 375 px (PADRAO-ALVO A4 e A5)
- Arquivos: `src/pages/Romaneios.tsx`, `src/features/shipping/components/VolumeChecklist.tsx`, `src/features/shipping/components/ExpedicaoTimeline.tsx`, `src/components/charts/RomaneiosCharts.tsx`
- Aceite:
  - Só um campo chamado Filtrar romaneios: `grep -hF 'placeholder="Filtrar romaneios..."' src/pages/Romaneios.tsx src/features/shipping/components/VolumeChecklist.tsx | wc -l` → 1 (hoje 2)
  - Nenhuma animação sem fim na linha do tempo: `grep -nE 'repeat: Infinity' src/features/shipping/components/ExpedicaoTimeline.tsx | wc -l` → 0 (hoje 1)
  - Nenhum gráfico de 200 px nesta tela: `grep -nE 'height=\{200\}' src/components/charts/RomaneiosCharts.tsx | wc -l` → 0 (hoje 2)
  - Nenhum painel de 350 px antes da lista: `grep -nE 'max-h-\[350px\]' src/features/shipping/components/VolumeChecklist.tsx | wc -l` → 0 (hoje 1)
  - A linha do tempo não passa da altura da conferência: `grep -nE 'max-h-\[340px\] overflow-y-auto' src/features/shipping/components/ExpedicaoTimeline.tsx | wc -l` → 1 (hoje 0)
  - Nenhum status chamado Finalizado: `grep -nE 'Finalizado' src/pages/Romaneios.tsx | wc -l` → 0 (hoje 1)
  - O filtro de status mostra os seis status com o mesmo nome que aparece no card
- Impacto: M · Esforço: M · Risco: B
- Depende de: E012, E020, E054, E058
- Status: [ ]

#### E090 — Fazer Produto, Status e Encerrar caberem no celular no Setor de conserto

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A tabela mostra oito colunas em 375 px, o cartão de Perdas mistura duas medidas e linhas já encerradas exibem um botão desligado.
- Usuário percebe: No celular o nome do produto fica espremido e o botão Encerrar some para o lado. Não fica claro se o percentual é de perda ou de recuperação.
- Evidência: `src/pages/SetorConserto.tsx:242`, `src/pages/SetorConserto.tsx:243`, `src/pages/SetorConserto.tsx:244`, `src/pages/SetorConserto.tsx:266`, `src/pages/SetorConserto.tsx:258`, `src/pages/SetorConserto.tsx:186`, `src/pages/SetorConserto.tsx:189`, `src/pages/SetorConserto.tsx:178`, `src/pages/SetorConserto.tsx:278`, `src/pages/SetorConserto.tsx:228`, `src/pages/SetorConserto.tsx:223` (8 colunas em 375 px; 1 cartão com duas medidas; 1 botão desligado por linha encerrada; 1 frase de vazio incompleta)
- Mudança:
  - Colunas só a partir de md: linhas 239, 244 e 245: \<TableHead> -> \<TableHead className="hidden md:table-cell">; linha 241, 242 e 243: "text-right" -> "hidden text-right md:table-cell"; linha 254: "font-mono text-xs" -> "hidden font-mono text-xs whitespace-nowrap md:table-cell"; linhas 263, 264 e 265: "text-right" -> "hidden text-right tabular-nums md:table-cell"; linha 266: acrescentar "hidden md:table-cell" e title={r.defeito_identificado ?? undefined}; linha 269: \<TableCell> -> \<TableCell className="hidden md:table-cell"> (PADRAO-ALVO A2 e A5)
  - Dentro da célula do produto, depois da linha 261, inserir \<div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums md:hidden"> com o mesmo Badge de status das linhas 270 a 272, o número do lote e "Entrou {r.quantidade_original}" (PADRAO-ALVO A5)
  - Linha 257: \<TableCell> -> \<TableCell className="min-w-[160px] md:min-w-[220px]">; linha 258: "text-sm font-medium" -> "line-clamp-2 text-sm font-medium", com title={r.lotes?.produtos?.nome} (PADRAO-ALVO A2)
  - No quarto StatCard deixado pela E056: título "Perdas / taxa de recuperação" -> "Unidades perdidas" e valor só {kpis.perdas}; no terceiro, Unidades recuperadas, description={`${kpis.taxa}% do que entrou`}; os números são os mesmos do objeto kpis, sem conta nova (PADRAO-ALVO B4)
  - Linhas 275 a 282: mostrar o Button Encerrar só quando st === "em_recuperacao"; nos demais a célula fica vazia, porque o status já diz Recuperado ou Sucata (PADRAO-ALVO A8)
  - Linha 228: "Nenhuma recuperação {filtro === "todas" ? "" : ...}" -> "Nenhuma recuperação {filtro === "todas" ? "registrada" : ...}" (PADRAO-ALVO A12)
  - Linha 223: \<p className="p-4 text-sm text-destructive">Erro ao carregar: {error}\</p> -> \<ErrorState message={`Erro ao carregar: ${error}`} onRetry={() => void refetch()} />, de @/components/common/AsyncStates (PADRAO-ALVO A9 e A12)
- Arquivos: `src/pages/SetorConserto.tsx`
- Aceite:
  - Nenhum cartão com duas medidas: `grep -nE 'Perdas / taxa' src/pages/SetorConserto.tsx | wc -l` → 0 (hoje 1)
  - Nenhum botão Encerrar desligado na lista: `grep -nE 'disabled=\{st !== "em_recuperacao"\}' src/pages/SetorConserto.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px cada linha mostra produto com status, lote e quantidade que entrou, e Encerrar aparece sem rolar para o lado; em 1366 px as oito colunas continuam
- Impacto: M · Esforço: P · Risco: B
- Depende de: E014, E056
- Status: [ ]

#### E091 — Fazer a linha de etapas caber no card de Trocas e devoluções em qualquer largura

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Os conectores entre etapas têm 32 px fixos, então a linha passa da borda do card em tela estreita, e o quinto indicador sobra sozinho no celular.
- Usuário percebe: No celular as últimas etapas ficam cortadas e você não vê se o registro foi concluído. Os indicadores deixam um buraco ao lado de Devoluções.
- Evidência: `src/components/trocas/WorkflowProgress.tsx:56`, `src/components/trocas/WorkflowProgress.tsx:35`, `src/components/trocas/WorkflowProgress.tsx:42`, `src/components/trocas/WorkflowProgress.tsx:45`, `src/pages/TrocasDevolucoes.tsx:189`, `src/pages/TrocasDevolucoes.tsx:214`, `src/components/trocas/RegistroCard.tsx:65`, `src/components/trocas/RegistroCard.tsx:81`, `src/components/trocas/RegistroCard.tsx:76` (1 conector de largura fixa repetido 5 vezes por card (6 etapas); 5 indicadores em 2 colunas; 1 ícone de documento usado para fornecedor)
- Mudança:
  - WorkflowProgress 35: "flex items-center gap-1" -> "flex w-full items-center"; linha 42: "flex items-center" -> "flex flex-1 items-center last:flex-none" (PADRAO-ALVO A4)
  - WorkflowProgress 45: "flex h-6 w-6 items-center" -> "flex h-6 w-6 shrink-0 items-center"; linha 56: "mx-0.5 h-0.5 w-8" -> "mx-1 h-0.5 min-w-1 flex-1" (PADRAO-ALVO A4)
  - TrocasDevolucoes 214: \<Card> -> \<Card className="col-span-2 md:col-span-1"> (PADRAO-ALVO A5: grade sem buraco)
  - RegistroCard 65: acrescentar title={registro.produto}, para ler o nome cortado (PADRAO-ALVO A2)
  - RegistroCard 81: FileText -> Truck, de lucide-react, trocando também no import da linha 2; linha 80: acrescentar title={`Fornecedor: ${registro.fornecedor}`}; linha 75: acrescentar title={`Cliente: ${registro.cliente}`} (PADRAO-ALVO A8)
- Arquivos: `src/pages/TrocasDevolucoes.tsx`, `src/components/trocas/WorkflowProgress.tsx`, `src/components/trocas/RegistroCard.tsx`
- Aceite:
  - Nenhum conector de largura fixa: `grep -nE 'h-0\.5 w-8' src/components/trocas/WorkflowProgress.tsx | wc -l` → 0 (hoje 1)
  - Nenhum ícone de documento no lugar do fornecedor: `grep -nE 'FileText' src/components/trocas/RegistroCard.tsx | wc -l` → 0 (hoje 2)
  - Em 375 px, as seis etapas cabem dentro do card e Devoluções ocupa a linha inteira; em 1366 px a linha de etapas preenche o card
- Impacto: M · Esforço: P · Risco: B
- Depende de: E007, E013, E016
- Status: [ ]

#### E092 — Fazer nome, papel e ações caberem no celular em Usuários

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Nome e e-mail sem limite de largura deixam papel e status fora da tela em 375 px; a tela diz Nível de Acesso, Cargo e Papel para a mesma coisa.
- Usuário percebe: No celular é preciso rolar para o lado para ver o papel da pessoa. Reativar uma pessoa aparece em vermelho com uma lixeira, e o motivo de uma ação bloqueada não aparece.
- Evidência: `src/pages/admin/UsersPage.tsx:441`, `src/pages/admin/UsersPage.tsx:443`, `src/pages/admin/UsersPage.tsx:450`, `src/pages/admin/UsersPage.tsx:429`, `src/pages/admin/UsersPage.tsx:507`, `src/pages/admin/UsersPage.tsx:514`, `src/pages/admin/UsersPage.tsx:490`, `src/pages/admin/UsersPage.tsx:509`, `src/pages/admin/UsersPage.tsx:182`, `src/pages/admin/UsersPage.tsx:428`, `src/pages/admin/UsersPage.tsx:379` (4 colunas em 375 px; 3 nomes para o mesmo conceito; 2 ações bloqueadas sem explicação visível; 1 aviso com código do papel)
- Mudança:
  - Linha 441: "flex flex-col" -> "flex min-w-0 max-w-[180px] flex-col sm:max-w-xs" (PADRAO-ALVO A4)
  - Linha 442: "font-medium" -> "truncate font-medium", com title={user.nome ?? undefined}; linhas 443 e 444: pôr {user.email} em \<span className="truncate" title={user.email ?? undefined}> e shrink-0 no ícone Mail (PADRAO-ALVO A2)
  - Linhas 428, 429, 449 e 450, Papel e Status: acrescentar className="hidden sm:table-cell"; depois da linha 445, inserir \<span className="mt-1 flex flex-wrap items-center gap-2 sm:hidden"> com {getRoleBadge(user.role)} e, só quando o status não é ativo, o texto t("usuarios.statusDesativado") em text-xs text-muted-foreground (PADRAO-ALVO A5)
  - Linha 379, Administrador: variant="destructive", que a E057 já terá posto no lugar das classes vermelhas, -> variant="outline" className="border-primary/30 text-primary", porque administrador não é erro (PADRAO-ALVO B1 e B2)
  - Linha 507: "gap-2 text-destructive" -> {user.status === "ativo" ? "gap-2 text-destructive" : "gap-2"}; linha 514: \<Trash2 .../> -> {user.status === "ativo" ? \<UserX className="h-4 w-4" /> : \<CheckCircle2 className="h-4 w-4" />}; tirar Trash2 do import da linha 26 (PADRAO-ALVO B1)
  - Linhas 487 a 498 e 506 a 518: tirar o title e, quando souEu(user.id), mostrar o mesmo texto em segunda linha: \<span className="flex flex-col"> com o nome da ação e \<span className="text-xs text-muted-foreground"> com o motivo; nesses dois itens somar "data-disabled:opacity-100" e pôr o nome da ação em text-muted-foreground, para o motivo não sair apagado (PADRAO-ALVO A12)
  - Vocabulário: linha 428 "Nível de Acesso" -> "Papel"; linhas 497 e 541 "Alterar Cargo" -> "Alterar papel"; linhas 163, 186 e 492 "cargo" -> "papel"; linhas 551 e 552 "Selecione o cargo" -> "Selecione o papel"; linha 565 "Salvar Cargo" -> "Salvar papel"; linha 543 "nível de acesso" -> "papel" (PADRAO-ALVO B4)
  - src/i18n/locales/pt-BR.json 1079: "com o cargo escolhido" -> "com o papel escolhido"; linha 1084: "Selecione o cargo" -> "Selecione o papel"; linha 1085: "Cargo do convidado" -> "Papel do convidado"; linha 1089: "com o cargo {{role}}" -> "com o papel {{role}}" (PADRAO-ALVO B4)
  - Linha 182: title "Cargo alterado" -> "Papel alterado"; `Papel atualizado para ${selectedRole}.` -> `Papel atualizado para ${{ admin: "Administrador", supervisor: "Supervisor", operador: "Operador" }[selectedRole] ?? selectedRole}.` (PADRAO-ALVO B4)
  - UsersPagePapelProprio.test.tsx 55 e 56: getByText("Alterar Cargo") -> getByText("Alterar papel"), e na 56 manter closest("[role='menuitem']") (PADRAO-ALVO B4)
  - Linha 412: "pb-2" -> "px-4 pb-2" (PADRAO-ALVO A4)
- Arquivos: `src/pages/admin/UsersPage.tsx`, `src/pages/admin/__tests__/UsersPagePapelProprio.test.tsx`, `src/i18n/locales/pt-BR.json`
- Aceite:
  - Nenhum Cargo ou Nível de Acesso em texto da tela: `grep -vE '^ *//' src/pages/admin/UsersPage.tsx | grep -E 'Cargo|o cargo|alterar cargo|[Nn]ível de [Aa]cesso' | wc -l` → 0 (hoje 11)
  - Nenhum cargo nos textos do convite: `sed -n '1070,1120p' src/i18n/locales/pt-BR.json | grep -E ': ".*[Cc]argo' | wc -l` → 0 (hoje 4)
  - Nenhuma lixeira em Desativar ou Reativar: `grep -nE 'Trash2' src/pages/admin/UsersPage.tsx | wc -l` → 0 (hoje 2)
  - O teste da tela continua verde: npx vitest run `src/pages/admin/__tests__/UsersPagePapelProprio.test.tsx`
  - Em 375 px a linha mostra pessoa, papel abaixo do e-mail e o menu de ações sem rolagem lateral; na linha de quem está usando a tela, os itens bloqueados explicam o motivo por escrito
- Impacto: M · Esforço: M · Risco: B
- Depende de: E014, E057, E059, E063
- Status: [ ]

#### E093 — Recolher o relatório técnico que empurra a trilha de auditoria para baixo

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Um relatório técnico em texto cru, com 400 px de altura e três selos fixos, ocupa a primeira tela da Auditoria; dois cartões contam só os registros da página sem avisar.
- Usuário percebe: Ao abrir a Auditoria você vê um documento técnico, não os registros. "Atualizada em tempo real" é um texto fixo.
- Evidência: `src/components/admin/AuditoriaEnterpriseViewer.tsx:116`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:118`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:143`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:129`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:136`, `src/components/admin/AuditoriaEnterpriseViewer.tsx:100`, `src/pages/admin/AuditLogPage.tsx:139`, `src/pages/admin/AuditLogPage.tsx:187`, `src/pages/admin/AuditLogPage.tsx:227`, `src/pages/admin/AuditLogPage.tsx:349`, `src/pages/admin/AuditLogPage.tsx:163`, `src/pages/admin/AuditLogPage.tsx:200` (1 caixa de 400 px e 3 selos com texto fixo antes dos registros; 2 cartões contam só os 100 da página; 1 classe grudada que impede o ícone de girar)
- Mudança:
  - AuditoriaEnterpriseViewer 115 a 147: pôr a caixa de texto dentro de \<Accordion type="single" collapsible> com um AccordionItem value="relatorio" className="border-b-0" e AccordionTrigger className="py-2" "Ver relatório técnico", fechado ao abrir a tela; o card continua no mesmo lugar e o texto do relatório não muda (PADRAO-ALVO A4)
  - AuditoriaEnterpriseViewer 124 a 146: apagar os três selos fixos (Integridade, Gaps de Teste, Documentação) e os imports FileText, AlertTriangle e CheckCircle2 (PADRAO-ALVO A12: a tela não afirma o que não mediu)
  - AuditoriaEnterpriseViewer 100: "flex flex-row items-center justify-between space-y-0 pb-2" -> "flex flex-col gap-3 space-y-0 pb-2 sm:flex-row sm:items-center sm:justify-between"; linha 103: "h-6 w-6" -> "h-5 w-5 shrink-0" (PADRAO-ALVO A4 e A8)
  - AuditoriaEnterpriseViewer 118: acrescentar "[overflow-wrap:anywhere]", para os caminhos longos não saírem da caixa; o tamanho da letra já é da E042 (PADRAO-ALVO A2)
  - AuditLogPage 186 e 187: "Buscar por usuário, entidade, ID..." -> "Buscar pelo início do e-mail...", que é o que a busca faz (PADRAO-ALVO A11)
  - AuditLogPage 226 a 353: importar EmptyState de @/components/common/AsyncStates e mostrar VirtualizedTable só quando filteredLogs.length > 0; senão \<EmptyState title="Nenhum registro encontrado" description="Confira o e-mail digitado ou limpe a busca." />; apagar o bloco das linhas 349 a 353 (PADRAO-ALVO A9 e A12)
  - AuditLogPage 163: "Ações registradas hoje" -> "Entre os registros desta página"; linha 175: "Logins registrados" -> "Logins nesta página"; linha 151: "Últimos registros" -> {termoBusca ? "Com o e-mail buscado" : "Em toda a trilha"}, porque o total segue a busca; os números não mudam (PADRAO-ALVO A12)
  - AuditLogPage 200: `h-4 w-4${isLoading ? "animate-spin" : ""}` -> `h-4 w-4 ${isLoading ? "animate-spin" : ""}` (PADRAO-ALVO A13)
  - AuditLogPage 138: "space-y-8" -> "space-y-6" (a margem p-4 md:p-6 já vem da E010); linha 182: "flex flex-col gap-4 md:flex-row" -> "flex flex-wrap items-center gap-2"; linha 183, no SearchInput posto pela E054: className "flex-1" -> "min-w-0 flex-1 basis-48" (PADRAO-ALVO A4)
- Arquivos: `src/pages/admin/AuditLogPage.tsx`, `src/components/admin/AuditoriaEnterpriseViewer.tsx`
- Aceite:
  - Nenhum selo de situação com texto fixo: `grep -nE 'Verificada v3|Em mitigação|Atualizada em tempo real' src/components/admin/AuditoriaEnterpriseViewer.tsx | wc -l` → 0 (hoje 3)
  - A caixa do relatório não fica mais solta e aberta no card: `grep -A1 '<CardContent>' src/components/admin/AuditoriaEnterpriseViewer.tsx | grep '<ScrollArea' | wc -l` → 0 (hoje 1)
  - Nenhuma promessa de busca que não existe: `grep -nE 'Buscar por usuário, entidade, ID' src/pages/admin/AuditLogPage.tsx | wc -l` → 0 (hoje 2)
  - O ícone de atualizar volta a girar: `grep -nE 'w-4\$\{isLoading' src/pages/admin/AuditLogPage.tsx | wc -l` → 0 (hoje 1)
  - Em 1366 x 768, ao abrir a tela, o card do relatório mede no máximo 160 px e os três cartões de contagem aparecem sem rolar
- Impacto: A · Esforço: M · Risco: B
- Depende de: E010, E021, E054, E061
- Status: [ ]

#### E094 — Dizer o estado real e caber no celular em Automações

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O cabeçalho das execuções não quebra linha em 375 px, a saúde fica em branco enquanto carrega e o texto da tela afirma algo que ela mesma desmente.
- Usuário percebe: No celular o seletor e o botão CSV saem da tela. O cartão de saúde aparece vazio sem explicação e o texto diz que nenhuma tela mostra os registros que estão ali.
- Evidência: `src/pages/admin/AutomacoesPage.tsx:435`, `src/pages/admin/AutomacoesPage.tsx:446`, `src/pages/admin/AutomacoesPage.tsx:346`, `src/pages/admin/AutomacoesPage.tsx:353`, `src/pages/admin/AutomacoesPage.tsx:439`, `src/pages/admin/AutomacoesPage.tsx:441`, `src/pages/admin/AutomacoesPage.tsx:318`, `src/pages/admin/AutomacoesPage.tsx:312`, `src/pages/admin/AutomacoesPage.tsx:196`, `src/pages/admin/AutomacoesPage.tsx:561`, `src/pages/admin/AutomacoesPage.tsx:581`, `src/pages/admin/AutomacoesPage.tsx:508` (2 cabeçalhos de card sem quebra com botão ao lado; 1 cartão sem estado de carregando; 1 frase falsa; 3 colunas numéricas à esquerda)
- Mudança:
  - Linhas 326, 435 e 532: "flex flex-row items-start justify-between gap-4" -> "flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between" (PADRAO-ALVO A4)
  - Linha 446: "w-[190px]" -> "min-w-0 flex-1 sm:w-[190px] sm:flex-none" (PADRAO-ALVO A8)
  - Linha 346, antes do erro: importar Skeleton de @/components/ui/skeleton e inserir {saudeQuery.isLoading && \<Skeleton className="h-40 w-full" />} e, quando não há erro, carregamento nem dados, \<EmptyState {...SEM_SAUDE} />, com const SEM_SAUDE = { title: "Sem dados de saúde", description: "Toque em Atualizar para buscar de novo." } no topo do arquivo (PADRAO-ALVO A12)
  - Linhas 439 a 441: texto atual com integration_logs -> "Cada chamada aos ERPs e marketplaces fica registrada aqui." (PADRAO-ALVO B4)
  - Linha 318: formatDistanceToNow(new Date(ultimaExecucao), {...}) -> format(new Date(ultimaExecucao), "dd/MM/yyyy HH:mm", { locale: ptBR }) (PADRAO-ALVO B5)
  - Linha 312, Execuções com erro: acrescentar className={falhas.length > 0 ? "border-destructive/40" : undefined} (PADRAO-ALVO B1)
  - Linhas 182, 183 e 194 a 197: a mutação recebe também nome e a mensagem "Sugestão de reposição atualizada" -> status "approved": `Reposição de ${nome} aprovada`; status "dismissed": `Reposição de ${nome} ignorada`; nas linhas 598 e 608 enviar nome: sugestao.product_name ?? sugestao.sku ?? "produto"; o que é gravado no banco não muda (PADRAO-ALVO A12)
  - Linhas 561 a 563: \<TableHead> -> \<TableHead className="text-right">; linhas 581 e 582: \<TableCell> -> \<TableCell className="text-right tabular-nums">; linha 583: "font-semibold" -> "text-right font-semibold tabular-nums" (PADRAO-ALVO A2)
  - Linha 508: "ver payload" -> "Ver detalhes técnicos" (PADRAO-ALVO B4)
- Arquivos: `src/pages/admin/AutomacoesPage.tsx`
- Aceite:
  - Nenhum cabeçalho de card que não quebra no celular: `grep -nE 'flex flex-row items-start justify-between' src/pages/admin/AutomacoesPage.tsx | wc -l` → 0 (hoje 3)
  - Nenhuma frase que nega a própria tela: `grep -nE 'não tem nenhuma tela' src/pages/admin/AutomacoesPage.tsx | wc -l` → 0 (hoje 1)
  - Nenhum texto ver payload: `grep -nE 'ver payload' src/pages/admin/AutomacoesPage.tsx | wc -l` → 0 (hoje 1)
  - Estoque, Ponto e Sugerido com título à direita: `grep -nE '<TableHead>(Estoque|Ponto|Sugerido)</TableHead>' src/pages/admin/AutomacoesPage.tsx | wc -l` → 0 (hoje 3)
  - O teste da tela continua verde: npx vitest run `src/pages/admin/__tests__/AutomacoesPage.test.tsx`
  - Em 375 px o seletor de integração e o botão CSV dividem uma linha e aparecem por completo; enquanto a saúde carrega há um bloco cinza no lugar do cartão vazio
- Impacto: M · Esforço: M · Risco: B
- Depende de: E010
- Status: [ ]

#### E095 — Dar o vermelho ao botão que apaga de verdade nas Configurações do sistema

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Limpar cache, que só apaga a cópia guardada no navegador, está em vermelho cheio, enquanto resetar operações, que não tem volta, está em contorno; Salvar fica ativo sem haver mudança.
- Usuário percebe: O botão mais perigoso da tela parece o menos importante. Você também não sabe se há alteração esperando para ser salva.
- Evidência: `src/pages/admin/SettingsPage.tsx:390`, `src/pages/admin/SettingsPage.tsx:397`, `src/pages/admin/SettingsPage.tsx:399`, `src/pages/admin/SettingsPage.tsx:386`, `src/pages/admin/SettingsPage.tsx:416`, `src/pages/admin/SettingsPage.tsx:413`, `src/pages/admin/SettingsPage.tsx:220`, `src/pages/admin/SettingsPage.tsx:388` (2 botões com peso invertido; 1 aviso que chama as duas ações de irreversíveis; 1 botão Salvar sempre ativo; 1 fuso em formato técnico)
- Mudança:
  - Linha 390, limpar cache: variant="destructive" -> variant="outline"; linha 397, resetar operações: variant="outline" -> variant="destructive", apagando o className da linha 399; as ações e a confirmação não mudam (PADRAO-ALVO A8 e B1)
  - Linha 386: "Estas ações são irreversíveis. Requerem confirmação adicional." -> "Limpar o cache apaga só a cópia dos dados guardada neste navegador e busca tudo de novo. Resetar operações encerra o que está em andamento e não pode ser desfeito." (PADRAO-ALVO A12)
  - Linha 388: "flex gap-2" -> "flex flex-wrap gap-2" (PADRAO-ALVO A4)
  - Linha 64: criar abaixo const [salvo, setSalvo] = useState\<SystemSettings>(DEFAULTS); na linha 82 guardar o mesmo objeto também com setSalvo; na linha 135, depois do sucesso, setSalvo(settings); antes do return da linha 166, const alterado = JSON.stringify(settings) !== JSON.stringify(salvo) (PADRAO-ALVO A12)
  - Linha 416: disabled={saving} -> disabled={saving || !alterado}; linha 412: "flex justify-end gap-3 pt-4" -> "flex flex-wrap items-center justify-end gap-3 pt-4", com \<span role="status" className="text-sm text-muted-foreground">{alterado ? "Alterações não salvas" : ""}\</span> antes dos botões (PADRAO-ALVO A12)
  - Linha 220: "America/Sao_Paulo (UTC-03:00)" -> {FUSO}, com const FUSO = "Horário de Brasília (UTC-3)" abaixo de DEFAULTS (PADRAO-ALVO B4)
- Arquivos: `src/pages/admin/SettingsPage.tsx`
- Aceite:
  - O fuso aparece em linguagem comum: `grep -nE 'America/Sao_Paulo' src/pages/admin/SettingsPage.tsx | wc -l` → 0 (hoje 1)
  - O aviso não chama limpar cache de irreversível: `grep -nE 'Estas ações são irreversíveis' src/pages/admin/SettingsPage.tsx | wc -l` → 0 (hoje 1)
  - Salvar só fica ativo quando há mudança: `grep -nE 'disabled=\{saving\}' src/pages/admin/SettingsPage.tsx | wc -l` → 0 (hoje 1)
  - Resetar operações é o botão vermelho: `grep -B4 'setConfirmacao("operacoes")' src/pages/admin/SettingsPage.tsx | grep 'variant="destructive"' | wc -l` → 1 (hoje 0)
  - Limpar cache não é mais vermelho: `grep -B3 'setConfirmacao("cache")' src/pages/admin/SettingsPage.tsx | grep 'variant="destructive"' | wc -l` → 0 (hoje 1)
  - Ao abrir a tela, Salvar está desligado; ao mudar um campo aparece "Alterações não salvas" e Salvar liga; depois de salvar, desliga de novo
- Impacto: M · Esforço: P · Risco: B
- Depende de: E013
- Status: [ ]

### Onda 6 — Demais telas

#### E096 — Tirar avisos inventados e sinais falsos do Dashboard

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: O Dashboard mostra dois avisos com números fixos no código, um ponto verde que não depende da conexão e linhas que parecem clicáveis sem ser.
- Usuário percebe: O painel sempre diz que o prazo melhorou 12% e que as entradas vão subir 15%, mesmo sem dado nenhum. O ponto verde pisca até quando a conexão caiu.
- Evidência: `src/components/dashboard/DynamicAIInsights.tsx:73`, `src/components/dashboard/DynamicAIInsights.tsx:83`, `src/pages/Dashboard.tsx:204`, `src/pages/Dashboard.tsx:201`, `src/pages/Dashboard.tsx:242`, `src/pages/Dashboard.tsx:257`, `src/components/dashboard/DynamicAIInsights.tsx:162`, `src/components/dashboard/DynamicAIInsights.tsx:125`, `src/components/dashboard/DynamicAIInsights.tsx:142`, `src/components/dashboard/DashboardCharts.tsx:262` (2 avisos com texto fixo, 1 ponto de conexão fixo, 2 linhas com aparência de clique, 1 atalho com a tecla errada, 1 lista sem limite)
- Mudança:
  - DynamicAIInsights.tsx:73-81 e :83-91: os dois `list.push` sem condição ("Fluxo Otimizado" e o seguinte) -> removidos; ficam só os avisos calculados a partir de `kpis`; `Zap` e `ShieldCheck` saem do import (PADRAO-ALVO A12)
  - DynamicAIInsights.tsx: depois de todos os hooks -> `if (insights.length === 0) return null;`; o `setInterval` do efeito só é criado quando `insights.length > 1` (PADRAO-ALVO A12)
  - DynamicAIInsights.tsx:103 `insights[currentIndex]` -> `insights[currentIndex % insights.length]` e :168 `i === currentIndex` -> `i === currentIndex % insights.length` (PADRAO-ALVO A12)
  - DynamicAIInsights.tsx:162 `absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1.5` -> `mt-2 flex items-center justify-center gap-1.5` (PADRAO-ALVO A4)
  - DynamicAIInsights.tsx:125 selo em `absolute top-0 right-0 p-3` -> selo dentro da linha do título, linha com `flex flex-wrap items-center gap-2` (PADRAO-ALVO A4)
  - DynamicAIInsights.tsx:137 `flex-1 pr-12` -> `min-w-0 flex-1` (PADRAO-ALVO A4)
  - DynamicAIInsights.tsx:140-143 ponto e texto "Smart Intelligence" -> removidos (PADRAO-ALVO B4)
  - Dashboard.tsx:204 `h-2 w-2 animate-pulse rounded-full bg-success` -> `cn("h-2 w-2 rounded-full", realtimeStatus.isConnected ? "bg-success" : "bg-muted-foreground")` (PADRAO-ALVO A13 e B1)
  - Dashboard.tsx:201 texto fixo "Tempo Real" -> `{realtimeStatus.isConnected ? "Tempo real" : "Desconectado"}` (PADRAO-ALVO B1)
  - Dashboard.tsx:242 e :251 `group flex cursor-help items-center justify-between rounded-2xl border border-border/20 bg-background/50 p-3 transition-all hover:border-primary/30` -> `flex items-center justify-between py-2` (PADRAO-ALVO A8)
  - Dashboard.tsx:257 "⌘ L" -> "Alt L", a tecla que `useNavigationShortcuts.ts:83-84` atende (PADRAO-ALVO B4)
  - Dashboard.tsx:248 "⌘ K" -> "Ctrl K" (PADRAO-ALVO B4)
  - DashboardCharts.tsx:262 `itensParados.map` -> estado `verTodos` (inicial false) e `(verTodos ? itensParados : itensParados.slice(0, 5)).map` ; importar `useState` de `react` (PADRAO-ALVO A4)
  - DashboardCharts.tsx: abaixo da grade de :256, só quando `itensParados.length > 5` -> `<Button variant="outline" size="sm">` com texto `Ver todos (N)` fechado e `Ver menos` aberto ; importar `Button` de `@/components/ui/button` (PADRAO-ALVO A8)
- Arquivos: `src/components/dashboard/DynamicAIInsights.tsx`, `src/pages/Dashboard.tsx`, `src/components/dashboard/DashboardCharts.tsx`
- Aceite:
  - Nenhum aviso com texto fixo no painel: `grep -hoE 'Fluxo Otimizado|A IA prevê|12% melhor' src/components/dashboard/DynamicAIInsights.tsx | wc -l` → 0 (hoje 3)
  - Selo e bolinhas não flutuam mais sobre o conteúdo: `grep -hoE 'absolute (top-0 right-0|-bottom-6)' src/components/dashboard/DynamicAIInsights.tsx | wc -l` → 0 (hoje 2)
  - Linhas que não abrem nada perdem a aparência de clique: `grep -hoF 'cursor-help' src/pages/Dashboard.tsx | wc -l` → 0 (hoje 2)
  - O atalho da Auditoria mostra a tecla certa: `grep -hoF '⌘ L' src/pages/Dashboard.tsx | wc -l` → 0 (hoje 1)
  - Ponto de conexão deixa de ter cor fixa e de piscar sempre: `grep -hoF 'animate-pulse rounded-full bg-success' src/pages/Dashboard.tsx | wc -l` → 0 (hoje 1)
  - A lista de itens parados não é desenhada inteira de uma vez: `grep -hoF 'itensParados.map(' src/components/dashboard/DashboardCharts.tsx | wc -l` → 0 (hoje 1)
  - Em 375 e 1366 px, com a conexão caída, o ponto fica cinza e o texto diz Desconectado. Sem nenhum aviso calculado, o cartão de avisos não aparece.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E035
- Status: [ ]

#### E097 — Dar leitura à distância e dado honesto ao Monitor operacional

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: O monitor de parede usa número de 24 px em 1280 px de largura e afirma 100% de acerto quando não houve nenhum item no dia.
- Usuário percebe: De longe não dá para ler os números na TV. No começo do dia a tela mostra 100% de acerto e aprovação sem nada ter sido feito.
- Evidência: `src/features/analytics/pages/OperationalMonitorPage.tsx:206`, `src/features/analytics/pages/OperationalMonitorPage.tsx:215`, `src/features/analytics/pages/OperationalMonitorPage.tsx:378`, `src/features/analytics/pages/OperationalMonitorPage.tsx:159`, `src/features/analytics/pages/OperationalMonitorPage.tsx:175`, `src/features/analytics/pages/OperationalMonitorPage.tsx:303`, `src/features/analytics/pages/OperationalMonitorPage.tsx:222`, `src/features/analytics/pages/OperationalMonitorPage.tsx:262`, `src/features/analytics/pages/OperationalMonitorPage.tsx:266` (8 números em 24 px, 2 anéis que mostram 100 sem dado, 1 barra que não é proporção, 1 largura própria)
- Mudança:
  - OperationalMonitorPage.tsx:222 `grid grid-cols-2 gap-4 lg:grid-cols-4` (como a E056 deixa) -> a mesma grade com `[&_.numero-destaque]:text-[2rem]/10` somado. Os 4 cartões do topo já são o cartão comum desde a E056; só o número deles passa a 32/40, exceção do monitor (PADRAO-ALVO A2)
  - OperationalMonitorPage.tsx:303, :307, :311 e :324 `text-2xl font-bold` -> `text-[2rem]/10 font-bold tabular-nums` (PADRAO-ALVO A2)
  - OperationalMonitorPage.tsx:206 `mx-auto max-w-7xl space-y-6 p-4 lg:p-6` -> `space-y-6 p-4 md:p-6` (PADRAO-ALVO A5)
  - OperationalMonitorPage.tsx:262 `value={data.pickingAcuracidade}` -> `value={data.pickingConcluidos > 0 ? data.pickingAcuracidade : null}`; :266 `value={data.taxaAprovacao}` -> `value={data.triagensHoje > 0 ? data.taxaAprovacao : null}`. A conta em useOperationalLive.ts não muda (PADRAO-ALVO A12)
  - OperationalMonitorPage.tsx: `ProgressRing` local, prop `value: number` -> `value: number | null`; com `null` o anel fica vazio, o centro mostra "-" e abaixo aparece "sem dados hoje" em `text-xs text-muted-foreground` (PADRAO-ALVO A12)
  - OperationalMonitorPage.tsx:215 "Atualizado em tempo real" com `new Date()` -> conectado: "Atualizado em tempo real"; desconectado: "Sem conexão. Última atualização HH:mm" com `realtimeStatus.lastUpdate` (PADRAO-ALVO A12 e B1)
  - OperationalMonitorPage.tsx:175 `"HH:mm"` -> `isToday(data) ? "HH:mm" : "dd/MM HH:mm"`, com `isToday` do date-fns (PADRAO-ALVO B5)
  - OperationalMonitorPage.tsx:159 cor só por tipo -> `descricao` que contém "reprovada" ou "com erro" usa `bg-destructive/10 text-destructive`; as demais seguem o `colorMap` (PADRAO-ALVO B2)
  - OperationalMonitorPage.tsx:378 `Math.min(value * 5, 100)` -> `total > 0 ? (value / total) * 100 : 0`; `TaskBar` ganha a prop `total` e os três usos de :280-282 passam `tarefasPendentes + tarefasEmExecucao + tarefasConcluidas` (PADRAO-ALVO A12)
- Arquivos: `src/features/analytics/pages/OperationalMonitorPage.tsx`
- Aceite:
  - Os 4 cartões do topo e os 4 números do Armazém têm 32 px: `grep -oF 'text-[2rem]/10' src/features/analytics/pages/OperationalMonitorPage.tsx | wc -l` → 5 (hoje 0)
  - Sem item no dia, o anel não recebe o valor 100: `grep -hoE 'value=\{data\.(pickingAcuracidade|taxaAprovacao)\}' src/features/analytics/pages/OperationalMonitorPage.tsx | wc -l` → 0 (hoje 2)
  - A tela usa a largura do sistema: `grep -hoF 'max-w-7xl' src/features/analytics/pages/OperationalMonitorPage.tsx | wc -l` → 0 (hoje 1)
  - A barra de tarefas mostra a proporção real: `grep -hoF 'value * 5' src/features/analytics/pages/OperationalMonitorPage.tsx | wc -l` → 0 (hoje 1)
  - Em 1920 px, os números têm 32 px. Em 375 px, nenhum número é cortado. Sem triagem no dia, o anel mostra "-" e "sem dados hoje".
- Impacto: A · Esforço: M · Risco: M
- Depende de: E056
- Status: [ ]

#### E098 — Mostrar unidade, meta e tendência certas nos KPIs operacionais

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: O cartão põe % em quantidade, trata meta não cadastrada como meta zero atingida e mostra queda como alta.
- Usuário percebe: Aparece "320,0%" de itens triados quando são 320 itens. Uma queda aparece com seta para cima, e sem meta o cartão mostra visto verde.
- Evidência: `src/components/kpis/KPICardWithAlert.tsx:27`, `src/features/analytics/pages/KPIsPage.tsx:272`, `src/features/analytics/pages/KPIsPage.tsx:289`, `src/features/analytics/pages/KPIsPage.tsx:142`, `src/components/kpis/KPICardWithAlert.tsx:74`, `src/components/kpis/KPICardWithAlert.tsx:105`, `src/features/analytics/pages/KPIsPage.tsx:264`, `src/features/analytics/pages/KPIsPage.tsx:302`, `src/components/kpis-page/KPICharts.tsx:108`, `src/features/analytics/pages/KPIsPage.tsx:219`, `src/features/analytics/pages/KPIsPage.tsx:204` (2 cartões de quantidade com %, 2 tendências sem sinal, 1 meta ausente lida como zero, 1 título de gráfico errado)
- Mudança:
  - KPIsPage.tsx:265-273 e :282-290 (Itens Triados e Pedidos Separados), sem `unit` -> `unit=""` (PADRAO-ALVO B5)
  - KPICardWithAlert.tsx: o número entregue ao StatCard (cartão comum desde a E056) -> `formatNumber(value, unit === "%" ? 1 : 0)` de `src/lib/formatters.ts` (PADRAO-ALVO B5)
  - KPICardWithAlert.tsx: `progress` do StatCard, hoje `Math.min(value, 100)` na linha 105 -> `unit === "%" ? Math.min(value, 100) : meta > 0 ? Math.min((value / meta) * 100, 100) : undefined`. Sem meta, cartão de quantidade fica sem barra (PADRAO-ALVO A12)
  - KPIsPage.tsx:272 `variacaoTriagem.valor` e :289 `variacaoPicking.valor` -> `v.tipo === "down" ? -v.valor : v.tipo === "up" ? v.valor : 0`, em uma função local `comSinal(v)` (PADRAO-ALVO A12)
  - KPICardWithAlert.tsx: `description` do StatCard, "Meta: N" -> quando `meta <= 0`, só o texto "Sem meta", sem ícone de estado (PADRAO-ALVO A12)
  - KPIsPage.tsx:264 e :302 `grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4` -> `grid grid-cols-2 gap-4 lg:grid-cols-4` (PADRAO-ALVO A5)
  - KPIsPage.tsx:219 `min-h-dvh bg-linear-to-br from-background via-background to-muted/20` -> removidas; fica só a margem `p-4 md:p-6` posta pela E010; :220 `mx-auto max-w-7xl space-y-6` -> `space-y-6` (PADRAO-ALVO A4 e A5)
  - KPIsPage.tsx:198-209 espera e erro fora do layout -> dentro de `<AppLayout>`, com `<PageLoader />` e `<ErrorState onRetry={refetch} />` de `common/AsyncStates` (PADRAO-ALVO A9 e A12)
  - KPICharts.tsx:108 "Aprovados vs Reprovados por Dia" -> "Triados por dia" (PADRAO-ALVO B4)
  - KPIsPage.tsx:312, :325, :337 e :362 `h-8 w-8` -> `h-5 w-5 shrink-0` (PADRAO-ALVO A8)
- Arquivos: `src/components/kpis/KPICardWithAlert.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/components/kpis-page/KPICharts.tsx`
- Aceite:
  - A tendência carrega o sinal de queda: `grep -hoE 'tendencia=\{variacao(Triagem|Picking)\.valor\}' src/features/analytics/pages/KPIsPage.tsx | wc -l` → 0 (hoje 2)
  - Número no formato do sistema: `grep -hoF 'formatNumber(value' src/components/kpis/KPICardWithAlert.tsx | wc -l` → 1 (hoje 0)
  - Meta não cadastrada aparece como Sem meta: `grep -hoF 'Sem meta' src/components/kpis/KPICardWithAlert.tsx | wc -l` → 1 (hoje 0)
  - Grade de indicadores no padrão: `grep -hoF 'grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4' src/features/analytics/pages/KPIsPage.tsx | wc -l` → 0 (hoje 2)
  - O título do gráfico diz o que ele mostra: `grep -hoF 'Aprovados vs Reprovados' src/components/kpis-page/KPICharts.tsx | wc -l` → 0 (hoje 1)
  - A tela não define largura própria: `grep -hoF 'max-w-7xl' src/features/analytics/pages/KPIsPage.tsx | wc -l` → 0 (hoje 1)
  - Em 375 e 1366 px, Itens Triados aparece sem %, e um indicador sem meta mostra "Sem meta" sem visto verde.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E010, E056
- Status: [ ]

#### E099 — Destravar a rolagem e a leitura dos Relatórios no celular

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: O bloco inteiro do relatório captura o toque para arrastar, e o gráfico de pizza corta rótulos e pinta de cinza todo tipo fora do mapa de cores.
- Usuário percebe: No celular, deslizar o dedo sobre o relatório move o bloco em vez de rolar a tela. A pizza fica espremida e os textos se atropelam.
- Evidência: `src/components/dnd/Sortable.tsx:25`, `src/components/dnd/Sortable.tsx:27`, `src/pages/Relatorios.tsx:620`, `src/pages/Relatorios.tsx:253`, `src/components/relatorios/RelatorioTable.tsx:81`, `src/components/relatorios/RelatorioTable.tsx:45`, `src/components/relatorios/RelatorioFilters.tsx:61`, `src/pages/Relatorios.tsx:448`, `src/pages/Relatorios.tsx:694`, `src/pages/Relatorios.tsx:524`, `src/pages/Relatorios.tsx:576` (4 blocos que prendem o toque, 1 pizza com rótulos cortados, 1 corte em 50 linhas sem aviso, 1 nome de bloco errado)
- Mudança:
  - Sortable.tsx:25-27 `touch-none`, `{...attributes}` e `{...listeners}` no bloco inteiro -> só em um `<button type="button" aria-label="Arrastar bloco" {...attributes} {...listeners}>` com `GripVertical` de 16 px e classes `absolute -top-4 right-4 z-conteudo flex h-8 w-8 touch-none items-center justify-center rounded-lg border bg-card max-sm:-top-6 max-sm:h-11 max-sm:w-11`; o bloco soma `relative`. A alça fica na borda de cima para não cobrir o botão Excel da tabela (PADRAO-ALVO A7 e A8)
  - Relatorios.tsx:611 `h-[250px]` -> `h-[360px] sm:h-[280px]`; :620 `outerRadius={80}` -> `outerRadius="70%"`; :621 `label` -> removido (PADRAO-ALVO B3)
  - Relatorios.tsx:245-255: só quando há mais de 6 tipos, a pizza mostra os 5 maiores e uma sexta fatia "Outros" com a soma do resto; até 6 tipos, todos aparecem (PADRAO-ALVO B3)
  - Relatorios.tsx:253 `CHART_COLORS[tipo]` e a cor de reserva -> `hsl(var(--chart-N))`, N de 1 a 6 na ordem das fatias; :576 e :577 `CHART_COLORS.entradas` -> `"hsl(var(--chart-3))"`; :585 e :586 `CHART_COLORS.saidas` -> `"hsl(var(--chart-5))"`, os mesmos tokens que a E033 pôs no mapa; o mapa `CHART_COLORS` de :68-77 sai (PADRAO-ALVO B3)
  - Relatorios.tsx:524 número do indicador -> soma `truncate tabular-nums` às classes e `title={String(kpi.value)}` (PADRAO-ALVO A2)
  - Relatorios.tsx:437 e :448 variante ativa `"default"` -> `"secondary"`, com `aria-pressed` e ícone `Check` de 16 px quando ativa (PADRAO-ALVO A8 e B1)
  - Relatorios.tsx:694 "Top SKUs (Movimentação)" -> "Últimas movimentações" (PADRAO-ALVO B4)
  - RelatorioTable.tsx:45 `flex items-center justify-between` -> `flex flex-wrap items-center justify-between gap-2` (PADRAO-ALVO A4)
  - RelatorioTable.tsx:75-79 linha de vazio dentro da tabela -> `<EmptyState>` de `common/AsyncStates` no lugar da `<Table>` (PADRAO-ALVO A9 e A12)
  - RelatorioTable.tsx:81 corte em 50 sem aviso -> rodapé `text-xs text-muted-foreground` "Mostrando 50 de N. Exporte para ver todos.", só com mais de 50 linhas (PADRAO-ALVO A12)
  - RelatorioFilters.tsx:61 `grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6` -> `grid grid-cols-2 gap-3 lg:grid-cols-6`; o campo de busca -> `col-span-2 lg:col-span-1` (PADRAO-ALVO A4)
- Arquivos: `src/pages/Relatorios.tsx`, `src/components/dnd/Sortable.tsx`, `src/components/relatorios/RelatorioTable.tsx`, `src/components/relatorios/RelatorioFilters.tsx`
- Aceite:
  - A cor da fatia não depende mais do mapa antigo: `grep -hoF 'CHART_COLORS' src/pages/Relatorios.tsx | wc -l` → 0 (hoje 6)
  - O toque só é preso na alça: `grep -hE 'cn\("touch-none"' src/components/dnd/Sortable.tsx | wc -l` → 0 (hoje 1)
  - O nome do bloco diz o que ele mostra: `grep -hoF 'Top SKUs' src/pages/Relatorios.tsx | wc -l` → 0 (hoje 1)
  - Filtros em duas colunas no celular: `grep -hoF 'grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6' src/components/relatorios/RelatorioFilters.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, deslizar o dedo sobre qualquer bloco rola a página. Arrastar pela alça muda a ordem. A pizza cabe inteira, com a legenda abaixo.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E033, E036
- Status: [ ]

#### E100 — Corrigir texto, ícone de resolver e contraste das Notificações

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: A contagem escreve "notificaçãos", o botão de resolver tem lixeira vermelha e as lidas ficam apagadas.
- Usuário percebe: A pessoa lê uma palavra errada no topo e acha que vai apagar o aviso, quando só vai arquivar. As já lidas ficam difíceis de ler.
- Evidência: `src/pages/notifications/NotificationsPage.tsx:215`, `src/pages/notifications/NotificationsPage.tsx:516`, `src/pages/notifications/NotificationsPage.tsx:509`, `src/pages/notifications/NotificationsPage.tsx:443`, `src/pages/notifications/NotificationsPage.tsx:442`, `src/pages/notifications/NotificationsPage.tsx:257`, `src/pages/notifications/NotificationsPage.tsx:281`, `src/pages/notifications/NotificationsPage.tsx:460`, `src/pages/notifications/NotificationsPage.tsx:334`, `src/pages/notifications/NotificationsPage.tsx:486`, `src/pages/notifications/NotificationsPage.tsx:368`, `src/pages/notifications/NotificationsPage.tsx:532` (1 plural errado, 1 ícone de lixeira, 1 bloco a 70%, 2 códigos internos à vista, 1 bloco de dados crus)
- Mudança:
  - NotificationsPage.tsx:215-217 plural com "s" -> `` `Você tem ${unreadCount} ${unreadCount === 1 ? "notificação não lida" : "notificações não lidas"}` `` (PADRAO-ALVO B4)
  - NotificationsPage.tsx:516 `Trash2` -> `Archive`; :509 `hover:text-destructive` -> `hover:text-foreground`; :514 `title="Resolver/Arquivar"` -> `title` e `aria-label` iguais a "Resolver notificação" ; `Trash2` sai do import (PADRAO-ALVO A8 e B2)
  - NotificationsPage.tsx:443 `item.lida && "opacity-70"` -> removido (PADRAO-ALVO B1)
  - NotificationsPage.tsx:442 `border-l-4 border-l-primary` -> `bg-primary/5` (PADRAO-ALVO B1)
  - NotificationsPage.tsx:257 `grid grid-cols-1 gap-3 md:grid-cols-3` -> `grid grid-cols-3 gap-2 md:gap-4`; o ícone de cada cartão -> soma `hidden md:flex` (PADRAO-ALVO A5)
  - NotificationsPage.tsx:281-283 selo "pendente/pendentes" repetido -> removido (PADRAO-ALVO A4)
  - NotificationsPage.tsx:292-297 cabeçalho "Filtros" -> removido; :298 -> soma `p-3` ; `CardHeader`, `CardTitle` e `Filter` saem do import se não tiverem outro uso (PADRAO-ALVO A4)
  - NotificationsPage.tsx:460-469 bolinha depois do título -> primeira da linha; bolinha e `h3` dentro de `flex min-w-0 items-center gap-2` (PADRAO-ALVO A4)
  - NotificationsPage.tsx:334 `t.replace(/_/g, " ")` e :486 `item.tipo.replace(/_/g, " ")` com `font-mono` -> função local `rotuloTipo(tipo)`: mapa em português para cada `TipoNotificacao` de `src/types/notifications.ts`; tipo fora do mapa -> `tipo.split("_").join(" ")` com a primeira letra maiúscula; sem `font-mono` (PADRAO-ALVO A2 e B4)
  - NotificationsPage.tsx:366-368 "Ajuste os filtros para ver outras notificações" sempre -> com `filtro === "todas" && tipoFiltro === "todos"`: "Novos avisos aparecem aqui."; em "nao_lidas" e com outro filtro: os textos atuais (PADRAO-ALVO A12)
  - NotificationsPage.tsx:531-533 `<pre>` com `JSON.stringify` -> `<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">`, uma linha por campo com valor simples e nome do campo no mesmo formato de `rotuloTipo`; campo que termina em `_id` fica fora (PADRAO-ALVO A2)
- Arquivos: `src/pages/notifications/NotificationsPage.tsx`
- Aceite:
  - Plural certo: `grep -hoF 'notificação${unreadCount' src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 1)
  - Nenhuma lixeira na ação de resolver: `grep -hoF '<Trash2' src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 1)
  - Notificação lida continua legível: `grep -hoF 'opacity-70' src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 1)
  - Nenhum código interno trocado só por espaço: `grep -hoF 'replace(/_/g' src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 2)
  - Nenhum bloco de dados crus: `grep -hoF 'JSON.stringify(item.dados' src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, os três contadores ficam na mesma linha. Com 3 não lidas, o topo diz "Você tem 3 notificações não lidas".
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E101 — Alinhar as linhas e tirar o sinal duplo da lista de Posições

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: A linha da lista separa a caixa de seleção do texto e repete o estado em uma bolinha de outra cor. Os dois filtros mostram o mesmo texto.
- Usuário percebe: O endereço fica solto no meio da linha, longe da caixa de marcar. A bolinha às vezes tem uma cor e a etiqueta outra, e os dois filtros mostram só "Todos".
- Evidência: `src/pages/Posicoes.tsx:445`, `src/pages/Posicoes.tsx:460`, `src/pages/Posicoes.tsx:461`, `src/pages/Posicoes.tsx:457`, `src/pages/Posicoes.tsx:395`, `src/pages/Posicoes.tsx:408`, `src/pages/Posicoes.tsx:391`, `src/pages/Posicoes.tsx:404` (1 linha espalhada, 1 bolinha repetida, 1 caixa nativa, 2 filtros com o mesmo texto)
- Mudança:
  - Posicoes.tsx:445 `flex items-center justify-between p-3` -> `flex items-center gap-3 p-3` (PADRAO-ALVO A4)
  - Posicoes.tsx:447 `mr-2 flex items-center gap-2` -> `flex shrink-0 items-center gap-2` (PADRAO-ALVO A4)
  - Posicoes.tsx:460 `flex items-center gap-3` -> `flex min-w-0 flex-1 items-center gap-3` (PADRAO-ALVO A4)
  - Posicoes.tsx:461-472 bolinha `h-3 w-3 rounded-full` -> removida; o estado fica só na etiqueta com texto (PADRAO-ALVO B1 e B2)
  - Posicoes.tsx:453-458 `<input type="checkbox">` -> `<Checkbox>` de `src/components/ui/checkbox.tsx` com `checked` e `aria-label` com o código da posição, sem `onCheckedChange`: a `div` em volta (:446-451) já alterna no clique e os dois juntos marcariam e desmarcariam (PADRAO-ALVO A9)
  - Posicoes.tsx:395 "Todos" -> "Todos os status"; :408 "Todos" -> "Todos os tipos" (PADRAO-ALVO B4)
  - Posicoes.tsx:391 `w-[130px]` e :404 `w-[140px]` -> `w-[160px]` (PADRAO-ALVO A4)
- Arquivos: `src/pages/Posicoes.tsx`
- Aceite:
  - Nenhuma caixa de seleção nativa: `grep -hoF 'type="checkbox"' src/pages/Posicoes.tsx | wc -l` → 0 (hoje 1)
  - Os filtros dizem o que filtram: `grep -hoE '>Todos<' src/pages/Posicoes.tsx | wc -l` → 0 (hoje 2)
  - Nenhuma bolinha repetindo o estado: `grep -hoF 'h-3 w-3 rounded-full' src/pages/Posicoes.tsx | wc -l` → 0 (hoje 1)
  - A linha não espalha o conteúdo: `grep -hoF 'flex items-center justify-between p-3' src/pages/Posicoes.tsx | wc -l` → 0 (hoje 1)
  - Em 375 e 1366 px, o endereço começa logo depois da caixa de marcar. Um clique na caixa marca a linha e o seguinte desmarca.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E102 — Mostrar a lista de Lotes mais cedo e com textos legíveis

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Dois gráficos altos empurram a lista para baixo. O lote que vence no dia aparece como 0d, a data de recebimento não tem nome e o filtro mostra só Todos.
- Usuário percebe: A lista de lotes aparece mais cedo. O lote do dia diz "Vence hoje", a data vem com "Recebido em" e o filtro diz "Todos os status".
- Evidência: `src/components/charts/LotesCharts.tsx:56`, `src/components/charts/LotesCharts.tsx:84`, `src/components/wms/ExpirationWarning.tsx:49`, `src/pages/Lotes.tsx:419`, `src/pages/Lotes.tsx:445`, `src/pages/Lotes.tsx:430`, `src/pages/Lotes.tsx:359`, `src/pages/Lotes.tsx:354` (2 gráficos de 200 px, 1 aviso com 0d, 1 data sem nome, 1 filtro com texto genérico)
- Mudança:
  - LotesCharts.tsx:56 e :84 `height={200}` -> `height={140}`; :62 e :90 `innerRadius={40}` -> `innerRadius={30}`; :63 e :91 `outerRadius={70}` -> `outerRadius={52}` (PADRAO-ALVO A4)
  - ExpirationWarning.tsx:49 `` `Vence em ${diffDays}d` `` -> `diffDays === 0 ? "Vence hoje"` e, nos demais, o texto atual (PADRAO-ALVO B5)
  - Lotes.tsx:419 `className="text-xs"` -> removido (PADRAO-ALVO A9)
  - Lotes.tsx:430 `flex items-center gap-1 rounded-sm bg-muted px-1.5 py-0.5 font-mono text-xs` (canto deixado pela E066) -> soma `shrink-0 whitespace-nowrap` (PADRAO-ALVO A4)
  - Lotes.tsx:445 data sem nome -> "Recebido em " antes da data (PADRAO-ALVO B5)
  - Lotes.tsx:359 "Todos" -> "Todos os status"; :354 `w-[150px]` -> `w-[180px]`, para o texto caber com o ícone (PADRAO-ALVO B4)
- Arquivos: `src/components/charts/LotesCharts.tsx`, `src/components/wms/ExpirationWarning.tsx`, `src/pages/Lotes.tsx`
- Aceite:
  - O lote do dia diz Vence hoje: `grep -hoF 'Vence hoje' src/components/wms/ExpirationWarning.tsx | wc -l` → 1 (hoje 0)
  - A data do lote diz o que é: `grep -hoF 'Recebido em' src/pages/Lotes.tsx | wc -l` → 1 (hoje 0)
  - Gráficos mais baixos: `grep -hoF 'height={200}' src/components/charts/LotesCharts.tsx | wc -l` → 0 (hoje 2)
  - O filtro diz o que filtra: `grep -hoE '>Todos<' src/pages/Lotes.tsx | wc -l` → 0 (hoje 1)
  - Em 1366x768, o primeiro lote aparece sem rolar mais de uma tela. Um lote que vence hoje mostra "Vence hoje".
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E103 — Destacar só o botão Novo pedido e enxugar a tabela em Pedidos de compra

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Cada linha da tabela tem um botão laranja que disputa com Novo pedido, o selo Recebido usa a mesma cor dos botões e, no celular, o número do pedido quebra em três linhas.
- Usuário percebe: O botão Novo pedido passa a ser o único laranja da tela. No celular cada pedido ocupa menos altura e a data de entrega aparece junto do número.
- Evidência: `src/components/compras/PedidosCompraTabela.tsx:82`, `src/components/compras/PedidosCompraTabela.tsx:23`, `src/components/compras/PedidosCompraTabela.tsx:59`, `src/components/compras/PedidosCompraTabela.tsx:51`, `src/components/compras/PedidosCompraTabela.tsx:69`, `src/components/compras/PedidosCompraTabela.tsx:74`, `src/pages/PedidosCompra.tsx:62`, `src/components/compras/FornecedoresPainel.tsx:52`, `src/i18n/locales/pt-BR.json:1002`, `src/i18n/locales/en.json:1002`, `src/i18n/locales/es.json:1002` (1 estilo de botão por linha na cor primária (até 15 visíveis em 1366); 2 botões de 48 px; linha de 125 px no celular)
- Mudança:
  - src/components/compras/PedidosCompraTabela.tsx:82 `variant={destino === "cancelled" ? "outline" : "default"}` -> `variant={destino === "cancelled" ? "ghost" : "outline"}` (PADRAO-ALVO A8)
  - src/components/compras/PedidosCompraTabela.tsx:59 `className="font-medium"` -> `className="font-medium whitespace-nowrap"` (PADRAO-ALVO A2)
  - src/components/compras/PedidosCompraTabela.tsx:51 `<TableHead>{t("compras.pedidos.entrega")}` -> `<TableHead className="hidden sm:table-cell">{t("compras.pedidos.entrega")}` (PADRAO-ALVO A5)
  - src/components/compras/PedidosCompraTabela.tsx:69 `<TableCell>` da entrega -> `<TableCell className="hidden sm:table-cell">` (PADRAO-ALVO A5)
  - src/components/compras/PedidosCompraTabela.tsx:63 depois do `</span>` da contagem de itens -> acrescentar `<span className="block text-xs text-muted-foreground sm:hidden">{t("compras.pedidos.entrega")}: ` seguido da mesma expressão de data das linhas 70 a 72 e `</span>` (PADRAO-ALVO A2)
  - src/components/compras/PedidosCompraTabela.tsx:74 `className="text-right"` -> `className="text-right tabular-nums whitespace-nowrap"` (PADRAO-ALVO A2 regra 7)
  - src/components/compras/PedidosCompraTabela.tsx:19-25 mapa `VARIANTE`: `draft: "outline"` -> `"secondary"`, `pending: "outline"` -> `"secondary"`, `sent: "secondary"` -> `"info"`, `received: "default"` -> `"success"`, `cancelled: "destructive"` -> `"secondary"`; na linha 19 o tipo do valor -> `BadgeProps["variant"]`, importando `type BadgeProps` de `@/components/ui/badge` (PADRAO-ALVO B2)
  - src/pages/PedidosCompra.tsx:62 `<Button className="min-h-12" onClick` -> `<Button onClick` (PADRAO-ALVO A8, 40 px)
  - src/components/compras/FornecedoresPainel.tsx:52 `className="min-h-12" ` -> removido (PADRAO-ALVO A8, 40 px)
  - src/i18n/locales/pt-BR.json:1002 `"itens": "{{count}} item(ns)"` -> `"itens_one": "{{count}} item", "itens_other": "{{count}} itens"` (PADRAO-ALVO B4)
  - src/i18n/locales/en.json:1002 `"itens": "{{count}} item(s)"` -> `"itens_one": "{{count}} item", "itens_other": "{{count}} items"` (PADRAO-ALVO B4)
  - src/i18n/locales/es.json:1002 `"itens": "{{count}} ítem(s)"` -> `"itens_one": "{{count}} ítem", "itens_other": "{{count}} ítems"` (PADRAO-ALVO B4)
- Arquivos: `src/components/compras/PedidosCompraTabela.tsx`, `src/pages/PedidosCompra.tsx`, `src/components/compras/FornecedoresPainel.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`
- Aceite:
  - Nenhum botão de linha usa a cor primária: `grep -hF -e '"outline" : "default"' src/components/compras/PedidosCompraTabela.tsx | wc -l` → 0 (hoje 1)
  - Nenhum botão da tela tem 48 px fixos: `grep -hF -e 'min-h-12' src/pages/PedidosCompra.tsx src/components/compras/FornecedoresPainel.tsx | wc -l` → 0 (hoje 2)
  - Nenhum plural escrito com parênteses: `grep -hF -e '{{count}} item(ns)' -e '{{count}} item(s)' -e '{{count}} ítem(s)' src/i18n/locales/pt-BR.json src/i18n/locales/en.json src/i18n/locales/es.json | wc -l` → 0 (hoje 3)
  - O selo Recebido deixa de usar a cor primária: `grep -hF -e 'received: "default"' src/components/compras/PedidosCompraTabela.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, com pedidos na lista: o número do pedido fica em uma linha, a data de entrega aparece embaixo dele e a coluna Entrega prevista não aparece.
  - Em 1366 px: Novo pedido é o único botão laranja da aba Pedidos, com 40 px de altura.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E014, E057, E058
- Status: [ ]

#### E104 — Mostrar a triagem reprovada como reprovada no Painel do triador

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: A tela procura um resultado que o banco não usa, então toda triagem reprovada sai com ícone azul de certo, e o aviso de atualização desconectada pisca a cada abertura.
- Usuário percebe: Triagem reprovada aparece em vermelho com um X, e a com ressalva em amarelo. O aviso de atualização parada só surge quando a conexão realmente cai.
- Evidência: `src/features/quality/pages/DashboardTriador.tsx:453`, `src/features/quality/pages/DashboardTriador.tsx:458`, `src/features/quality/pages/DashboardTriador.tsx:461`, `src/features/quality/pages/DashboardTriador.tsx:466`, `src/features/quality/pages/DashboardTriador.tsx:85`, `src/features/quality/pages/DashboardTriador.tsx:192`, `src/features/quality/pages/DashboardTriador.tsx:222`, `src/features/quality/pages/DashboardTriador.tsx:223`, `src/features/quality/pages/DashboardTriador.tsx:329`, `supabase/migrations/00000000000000_baseline_public.sql:5860`, `src/hooks/useProdutividade.ts:85` (1 comparação com valor inexistente (rejeitado); 10 resultados possíveis, 1 só ícone; 5 usos do estado de conexão)
- Mudança:
  - src/lib/statusColors.ts, a fonte única criada pela E058: acrescentar os resultados de triagem que faltam. Alerta: `aprovado_parcial` = "Aprovado parcial", `conferido_ressalva` = "Conferido com ressalva", `conserto` = "Em conserto"; erro: `divergente` = "Divergente"; info: `triagem_conferencia` = "Conferência de triagem". `aprovado`, `reprovado`, `parcial`, `ressalva` e `pendente` já estão lá (PADRAO-ALVO A9 e B2)
  - src/features/quality/pages/DashboardTriador.tsx: antes de `export default function DashboardTriadorPage` (linha 55) -> `const iconeResultado: Record<string, typeof CheckCircle>`, só com o ícone: `aprovado` `CheckCircle`; `reprovado` `XCircle`; `aprovado_parcial`, `parcial`, `ressalva`, `conferido_ressalva`, `conserto` e `divergente` `AlertTriangle`; `pendente` `Clock`; `triagem_conferencia` `ClipboardCheck` (PADRAO-ALVO B1 regra 4)
  - src/features/quality/pages/DashboardTriador.tsx:9-28 import de `lucide-react` -> acrescentar `XCircle`; importar `getStatusClasses` e `getStatusLabel` de `@/lib/statusColors` (PADRAO-ALVO A8 e A9)
  - src/features/quality/pages/DashboardTriador.tsx:443 `recentHistory.map((item) => (` -> `recentHistory.map((item) => { const Icone = iconeResultado[item.resultado ?? ""] ?? CheckCircle; return (`, fechando com `); })` (PADRAO-ALVO B2)
  - src/features/quality/pages/DashboardTriador.tsx:450-456 ternário `item.resultado === "aprovado" ... "rejeitado" ...` -> `className={`rounded-full p-1.5 ${getStatusClasses(item.resultado ?? "")}`}` (PADRAO-ALVO B2)
  - src/features/quality/pages/DashboardTriador.tsx:458 `<CheckCircle className="h-4 w-4" />` -> `<Icone className="h-4 w-4" aria-hidden="true" />` (PADRAO-ALVO B1 regra 4)
  - src/features/quality/pages/DashboardTriador.tsx:461-463 `text-sm font-medium capitalize` com `{item.resultado || "Triado"}` -> `text-sm font-medium` com `{item.resultado ? getStatusLabel(item.resultado) : "Triado"}` (PADRAO-ALVO B4)
  - src/features/quality/pages/DashboardTriador.tsx:465-470 `new Date(item.data_fim).toLocaleTimeString(...)` e o ternário com `"---"` -> `{formatDateTime(item.data_fim)}`, importando `formatDateTime` de `@/lib/formatters` (PADRAO-ALVO B5)
  - src/features/quality/pages/DashboardTriador.tsx:85 `const [realtimeAtivo, setRealtimeAtivo] = useState(false)` -> `const [conexao, setConexao] = useState<"conectando" | "ativo" | "caiu">("conectando")` (PADRAO-ALVO A12)
  - src/features/quality/pages/DashboardTriador.tsx:142 antes de `const channel` -> `let vigente = true;`; :159 `.subscribe((status) => setRealtimeAtivo(status === "SUBSCRIBED"))` -> `.subscribe((status) => { if (!vigente) return; setConexao(status === "SUBSCRIBED" ? "ativo" : "caiu"); })`; :166 `setRealtimeAtivo(false);` -> `vigente = false; setConexao("conectando");` (PADRAO-ALVO A12)
  - src/features/quality/pages/DashboardTriador.tsx:192 `(erroAtividade || !realtimeAtivo)` -> `(erroAtividade || conexao === "caiu")` (PADRAO-ALVO A12)
  - src/features/quality/pages/DashboardTriador.tsx:222 `h-20 w-20` -> `h-14 w-14`, mantendo o `shrink-0` posto pela E017; :223 `h-10 w-10` -> `h-6 w-6` (PADRAO-ALVO A8)
  - src/features/quality/pages/DashboardTriador.tsx:329 `Triagens</p>` -> `Triagens (30 dias)</p>` (PADRAO-ALVO B4)
  - `src/features/quality/pages/__tests__/DashboardTriador.erro.test.tsx:109`-127 os dois testes do aviso esperam o texto com o canal ainda conectando -> no primeiro, chamar `act(() => listeners[listeners.length - 1]("CHANNEL_ERROR"))` antes do `findByText`; no segundo, chamar `CHANNEL_ERROR`, esperar o texto e só então chamar `SUBSCRIBED` no mesmo `listeners[listeners.length - 1]` (PADRAO-ALVO A12)
- Arquivos: `src/features/quality/pages/DashboardTriador.tsx`, `src/features/quality/pages/__tests__/DashboardTriador.erro.test.tsx`, `src/lib/statusColors.ts`
- Aceite:
  - A tela não compara mais com um resultado que o banco não tem: `grep -hF -e '"rejeitado"' src/features/quality/pages/DashboardTriador.tsx | wc -l` → 0 (hoje 1)
  - Os resultados de triagem usam a fonte única de cor e rótulo: `grep -hoF 'conferido_ressalva' src/lib/statusColors.ts | sort -u | wc -l` → 1 (hoje 0)
  - O aviso não nasce ligado: `grep -hF -e 'realtimeAtivo' src/features/quality/pages/DashboardTriador.tsx | wc -l` → 0 (hoje 2)
  - Nenhum valor interno vira texto de tela: `grep -hF -e 'font-medium capitalize' src/features/quality/pages/DashboardTriador.tsx | wc -l` → 0 (hoje 1)
  - O círculo do troféu não estica mais: `grep -hF -e 'h-20 w-20' src/features/quality/pages/DashboardTriador.tsx | wc -l` → 0 (hoje 1)
  - Em 1366 px, com uma triagem reprovada na atividade recente: ícone X vermelho, texto Reprovado, dia e hora.
  - Ao abrir a tela com a conexão normal, em 375 e 1366 px: nenhum aviso amarelo pisca no topo.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E029, E058
- Status: [ ]

#### E105 — Pintar cada classe com sua cor e subir a tabela em Fornecedores

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: A cor da pizza depende da ordem das fatias e não da classe, então a Classe D, a crítica, pode sair azul ou verde, e a tabela começa fora da primeira tela.
- Usuário percebe: Classe A fica sempre verde, B azul, C amarela e D vermelha, igual à tabela. A tabela de fornecedores sobe e já aparece na primeira tela do computador.
- Evidência: `src/pages/RelatorioFornecedores.tsx:51`, `src/pages/RelatorioFornecedores.tsx:12`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:85`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:113`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:94`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:81`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:109`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:209`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx:217` (4 cores dadas por posição; 2 gráficos de 250 px; 1ª linha da tabela em y=853 (0 linhas visíveis em 1366 x 768))
- Mudança:
  - src/pages/RelatorioFornecedores.tsx:12-17 a lista `COLORS`, com cor por posição (a E033 já trocou os valores por tokens de gráfico) -> `const COR_CLASSE: Record<ClassificacaoFornecedor, string> = { A: "hsl(var(--success))", B: "hsl(var(--info))", C: "hsl(var(--warning))", D: "hsl(var(--destructive))" }` (PADRAO-ALVO B1 regra 5 e B2)
  - src/pages/RelatorioFornecedores.tsx:51 `.map(([cls, qtd], i) => ({ name: `Classe ${cls}`, value: qtd, color: COLORS[i] }))` -> `.map(([cls, qtd]) => ({ name: `Classe ${cls}`, value: qtd, color: COR_CLASSE[cls as ClassificacaoFornecedor] }))` (PADRAO-ALVO B2)
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx:85 e :113 `h-[250px]` -> `h-[180px]` (PADRAO-ALVO A4)
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx:94 `outerRadius={80}` -> `outerRadius={55}` (PADRAO-ALVO A4)
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx:81 e :109 `<CardHeader>` -> `<CardHeader className="p-4 pb-2">`; :84 e :112 `<CardContent>` -> `<CardContent className="p-4 pt-0">` (PADRAO-ALVO A4)
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx:209 e :217 `className="h-2 w-20"` -> `className="hidden h-2 w-20 sm:block"` (PADRAO-ALVO A5)
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx:210 e :218 `<span className="text-sm">` -> `<span className="text-sm tabular-nums">` (PADRAO-ALVO A2 regra 7)
- Arquivos: `src/pages/RelatorioFornecedores.tsx`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx`
- Aceite:
  - A cor não depende mais da posição: `grep -hF -e 'COLORS[i]' src/pages/RelatorioFornecedores.tsx | wc -l` → 0 (hoje 1)
  - Nenhum gráfico com 250 px de altura: `grep -hF -e 'h-[250px]' src/components/fornecedores/FornecedoresVisaoGeral.tsx | wc -l` → 0 (hoje 2)
  - As barras saem de cena no celular: `grep -hF -e 'className="h-2 w-20"' src/components/fornecedores/FornecedoresVisaoGeral.tsx | wc -l` → 0 (hoje 2)
  - Em 1366 px, só com fornecedores de Classe D: a fatia sai vermelha, igual ao selo da tabela.
  - Em 375 px: a coluna Pontualidade mostra só o percentual, sem barra.
  - Em 1366 x 768: o cabeçalho da tabela de fornecedores aparece sem rolar.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E024, E033
- Status: [ ]

#### E106 — Fazer o fluxo do dia caber no celular e a busca não travar na Rastreabilidade

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: No celular os nomes das seis etapas se colam e a última sai do cartão, e na aba Buscar Produto um erro deixa o botão girando para sempre.
- Usuário percebe: No celular as etapas do dia ficam em duas fileiras legíveis. Se a busca por produto falhar, aparece um aviso e dá para tentar de novo, e cada movimentação passa a mostrar o nome do produto.
- Evidência: `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:47`, `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:45`, `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:46`, `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:54`, `src/components/rastreabilidade/FluxoOperacionalPainel.tsx:82`, `src/components/rastreabilidade/BuscaProdutoTab.tsx:24`, `src/components/rastreabilidade/BuscaProdutoTab.tsx:26`, `src/components/rastreabilidade/MovimentacaoCard.tsx:35`, `src/components/rastreabilidade/ConsertoRetidosCard.tsx:32`, `src/components/rastreabilidade/ConsertoRetidosCard.tsx:43`, `src/pages/Rastreabilidade.tsx:141` (6 etapas em 1 fileira de 375 px; 1 busca sem tratamento de erro; 1º evento em y=732 em 1366)
- Mudança:
  - src/components/rastreabilidade/FluxoOperacionalPainel.tsx:45 `relative pt-8 pb-4` -> `relative pt-2 pb-0`; :46 `absolute top-[52px] right-[10%] left-[10%]` -> `absolute top-7 right-[10%] left-[10%] hidden sm:block` (PADRAO-ALVO A4)
  - src/components/rastreabilidade/FluxoOperacionalPainel.tsx:47 `relative flex items-start justify-between` -> `relative grid grid-cols-3 gap-y-4 sm:grid-cols-6`; :54 `flex flex-col items-center gap-2` -> `flex min-w-0 flex-col items-center gap-2` (PADRAO-ALVO A5)
  - src/components/rastreabilidade/FluxoOperacionalPainel.tsx:82 `mt-4 rounded-xl border border-dashed border-muted-foreground/20 bg-muted/30 p-3 text-[10px] font-bold text-muted-foreground uppercase` -> `mt-2 text-xs text-muted-foreground`, com o mesmo texto (PADRAO-ALVO A2 e A4)
  - src/components/rastreabilidade/BuscaProdutoTab.tsx:23-27 `setBuscando(true); const historico = await onSearch(produtoBusca); setHistoricoProduto(historico); setBuscando(false); setHasSearched(true);` -> `setBuscando(true); try { setHistoricoProduto(await onSearch(produtoBusca)); setHasSearched(true); } catch { setHistoricoProduto([]); setHasSearched(false); toast({ title: "Não foi possível buscar o histórico", description: "Confira o ID do produto e tente de novo.", variant: "destructive" }); } finally { setBuscando(false); }`, importando `toast` de `@/hooks/use-toast` (PADRAO-ALVO A12)
  - src/components/rastreabilidade/MovimentacaoCard.tsx:35 `<p className="font-medium">{mov.descricao || mov.produto_nome || "Movimentação"}</p>` -> `<p className="font-medium">{mov.produto_nome || mov.descricao || "Movimentação"}</p>{mov.produto_nome && mov.descricao && (<p className="text-sm text-muted-foreground">{mov.descricao}</p>)}` (PADRAO-ALVO A2)
  - src/components/rastreabilidade/MovimentacaoCard.tsx:48 `flex items-center gap-1` -> `flex items-center gap-1 sm:justify-end` (PADRAO-ALVO A4)
  - src/components/rastreabilidade/ConsertoRetidosCard.tsx: depois da linha 29 -> `const critico = !error && retidas > 0;` (PADRAO-ALVO B1 regra 4)
  - src/components/rastreabilidade/ConsertoRetidosCard.tsx:32 `className="border-destructive/20 bg-destructive/5"` -> `className={cn(critico && "border-destructive/20 bg-destructive/5")}`, importando `cn` de `@/lib/utils` (PADRAO-ALVO B2)
  - src/components/rastreabilidade/ConsertoRetidosCard.tsx:34, :43 e :48, cor final -> `text-destructive` quando `critico`; senão `text-foreground` em :34 e :43 e `text-muted-foreground` em :48 (PADRAO-ALVO B1 regra 2 e B2)
  - src/components/rastreabilidade/ConsertoRetidosCard.tsx:41 `mb-1 flex items-end justify-between` -> `mb-1 flex flex-wrap items-end justify-between gap-x-2` (PADRAO-ALVO A4)
  - src/components/rastreabilidade/ConsertoRetidosCard.tsx:58 `border-destructive/10` -> `border-border`; :63 as classes de cor, tamanho, peso e caixa do botão -> removidas; fica só `w-full` (PADRAO-ALVO A8)
  - src/pages/Rastreabilidade.tsx:141 `<div className="absolute top-0 bottom-0 left-6 w-0.5 bg-border" />` -> `{movimentacoesFiltradas.length > 0 && (<div className="absolute top-0 bottom-0 left-6 w-0.5 bg-border" />)}` (PADRAO-ALVO A12)
- Arquivos: `src/pages/Rastreabilidade.tsx`, `src/components/rastreabilidade/FluxoOperacionalPainel.tsx`, `src/components/rastreabilidade/BuscaProdutoTab.tsx`, `src/components/rastreabilidade/MovimentacaoCard.tsx`, `src/components/rastreabilidade/ConsertoRetidosCard.tsx`
- Aceite:
  - As etapas não dividem mais uma só fileira no celular: `grep -hF -e 'relative flex items-start justify-between' src/components/rastreabilidade/FluxoOperacionalPainel.tsx | wc -l` → 0 (hoje 1)
  - A busca trata erro e libera o botão: `grep -hF -e 'const historico = await onSearch' src/components/rastreabilidade/BuscaProdutoTab.tsx | wc -l` → 0 (hoje 1)
  - Todo evento mostra o produto antes da descrição: `grep -hF -e 'mov.descricao || mov.produto_nome' src/components/rastreabilidade/MovimentacaoCard.tsx | wc -l` → 0 (hoje 1)
  - O cartão Conserto não fica vermelho sempre: `grep -hF -e 'Card className="border-destructive/20 bg-destructive/5"' src/components/rastreabilidade/ConsertoRetidosCard.tsx | wc -l` → 0 (hoje 1)
  - Em 375 px, com eventos hoje: 2 fileiras de 3 etapas, nenhum nome encostado em outro e nada fora do cartão.
  - Na aba Buscar Produto, ao digitar um texto que não é ID: aparece o aviso de erro e o botão volta a funcionar.
  - Com 0 peças retidas, em 1366 px: o cartão Conserto fica na cor neutra.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E015, E056
- Status: [ ]

#### E107 — Levar ao formulário quando se clica em Editar na lista de Clientes

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: Editar abre o formulário no topo da página sem rolar até ele, então no fim da lista o clique parece não fazer nada, e o e-mail longo invade o cartão vizinho.
- Usuário percebe: Ao tocar em Editar, a tela sobe até o formulário com o campo Nome pronto para digitar. E-mails e nomes longos ficam dentro do próprio cartão.
- Evidência: `src/pages/customers/CustomersPage.tsx:178`, `src/pages/customers/CustomersPage.tsx:216`, `src/pages/customers/CustomersPage.tsx:397`, `src/pages/customers/CustomersPage.tsx:347`, `src/pages/customers/CustomersPage.tsx:349`, `src/pages/customers/CustomersPage.tsx:346`, `src/pages/customers/CustomersPage.tsx:227`, `src/pages/customers/CustomersPage.tsx:259`, `src/pages/customers/CustomersPage.tsx:289`, `src/pages/customers/CustomersPage.tsx:299`, `src/pages/customers/CustomersPage.tsx:406`, `src/pages/customers/CustomersPage.tsx:194` (2 caminhos que abrem o formulário sem rolar; 24 textos fora do cartão em 1366 com dados extremos; 1 formulário em 2 colunas no celular)
- Mudança:
  - src/pages/customers/CustomersPage.tsx:1 `import { useEffect, useState }` -> `import { useEffect, useRef, useState }`; depois da linha 76 -> `const formRef = useRef<HTMLDivElement>(null); const [aberturaForm, setAberturaForm] = useState(0); useEffect(() => { if (aberturaForm === 0) return; formRef.current?.scrollIntoView({ block: "start" }); formRef.current?.querySelector("input")?.focus({ preventScroll: true }); }, [aberturaForm]);` (PADRAO-ALVO A12)
  - src/pages/customers/CustomersPage.tsx:178 e :208 `setShowForm(true);` -> `setShowForm(true); setAberturaForm((n) => n + 1);` (PADRAO-ALVO A12)
  - src/pages/customers/CustomersPage.tsx:217 `<Card>` do formulário -> `<Card ref={formRef} className="scroll-mt-24">` (PADRAO-ALVO A7)
  - src/pages/customers/CustomersPage.tsx:194 `space-y-4` -> `space-y-6`, mantendo a margem posta pela E010 (PADRAO-ALVO A4)
  - src/pages/customers/CustomersPage.tsx:227 `grid grid-cols-2 gap-3` -> `grid grid-cols-1 gap-4 sm:grid-cols-2` (PADRAO-ALVO A11)
  - src/pages/customers/CustomersPage.tsx:259 `className="col-span-2"` -> `className="sm:col-span-2"`; :289 `col-span-2 space-y-1` -> `space-y-1 sm:col-span-2`; :299 `col-span-2 flex` -> `flex sm:col-span-2` (PADRAO-ALVO A11)
  - src/pages/customers/CustomersPage.tsx:341 `gap-3` -> `gap-4` (PADRAO-ALVO A4)
  - src/pages/customers/CustomersPage.tsx:345 `flex items-start justify-between` -> `flex items-start justify-between gap-2`; :346 `flex items-center gap-2` -> `flex min-w-0 flex-1 items-start gap-2`; :347 `h-5 w-5 text-primary` -> `mt-0.5 h-5 w-5 shrink-0 text-primary`; :348 `<div>` -> `<div className="min-w-0">` (PADRAO-ALVO A8)
  - src/pages/customers/CustomersPage.tsx:349 `className="font-semibold hover:underline"` -> `className="line-clamp-2 font-semibold hover:underline" title={c.nome}`; :358 `flex gap-1` -> `flex shrink-0 gap-1` (PADRAO-ALVO A2)
  - src/pages/customers/CustomersPage.tsx:395 `flex items-center gap-1` -> `flex min-w-0 items-center gap-1`; :396 `h-3 w-3` -> `h-3 w-3 shrink-0`; :397 `{c.email}` -> `<span className="truncate" title={c.email}>{c.email}</span>` (PADRAO-ALVO A2)
  - src/pages/customers/CustomersPage.tsx:403 `{c.telefone}` -> `{formatPhone(c.telefone)}`, importando `formatPhone` de `@/lib/formatters` (PADRAO-ALVO B5)
  - src/pages/customers/CustomersPage.tsx:406 `{c.endereco && (` -> `{(c.cidade || c.estado) && (`; :409 `{c.cidade}/{c.estado}` -> `{[c.cidade, c.estado].filter(Boolean).join("/")}` (PADRAO-ALVO A12)
- Arquivos: `src/pages/customers/CustomersPage.tsx`
- Aceite:
  - O formulário não fica em 2 colunas no celular: `grep -hF -e 'grid grid-cols-2 gap-3' -e 'className="col-span-2' src/pages/customers/CustomersPage.tsx | wc -l` → 0 (hoje 4)
  - Toda abertura do formulário conta para rolar e focar: `grep -F 'setShowForm(true);' src/pages/customers/CustomersPage.tsx | grep -vF 'setAberturaForm' | wc -l` → 0 (hoje 2)
  - A cidade não depende mais do endereço: `grep -hF -e '{c.endereco && (' src/pages/customers/CustomersPage.tsx | wc -l` → 0 (hoje 1)
  - Em 375 e 1366 px, no fim de uma lista com 24 clientes, tocar em Editar: o formulário fica visível no topo e o cursor está em Nome.
  - Em 1366 px, com e-mail de 60 letras: o texto termina em reticências dentro do cartão.
  - Em 375 px: formulário em 1 coluna e nome do cliente em até 2 linhas.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E010
- Status: [ ]

#### E108 — Tornar a prévia legível no tema escuro e avisar o que será impresso nas Etiquetas

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: No tema escuro a prévia mostra letra clara em papel branco e, sem nada marcado, a tela imprime a etiqueta da prévia sem avisar.
- Usuário percebe: A prévia fica legível nos dois temas. A tela diz qual etiqueta vai sair quando nada foi marcado, e os botões ficam apagados quando não há o que imprimir.
- Evidência: `src/components/etiquetas/EtiquetaPreview.tsx:116`, `src/components/etiquetas/EtiquetaPreview.tsx:174`, `src/components/etiquetas/EtiquetaPreview.tsx:38`, `src/pages/Etiquetas.tsx:503`, `src/pages/Etiquetas.tsx:515`, `src/pages/Etiquetas.tsx:463`, `src/pages/Etiquetas.tsx:350` (3 prévias em papel branco sem cor de texto; 2 botões ativos com lista vazia)
- Mudança:
  - src/components/etiquetas/EtiquetaPreview.tsx:38, :116 e :174 `bg-white` -> `bg-white text-slate-900` (PADRAO-ALVO B1 regra 5, exceção de impressão)
  - src/components/etiquetas/EtiquetaPreview.tsx:39, :60, :61, :74, :90, :158 e :216 `text-muted-foreground` -> `text-slate-600`. Esses textos ficam sobre o papel branco e no tema escuro continuariam claros (PADRAO-ALVO B1 regra 5, exceção de impressão)
  - src/pages/Etiquetas.tsx:466 depois do `)}` que fecha o bloco de volumes e antes do `</CardContent>` da linha 467 -> acrescentar `{selectedIds.size === 0 && previewId && (<p className="text-xs text-muted-foreground">Sem seleção: sai a etiqueta da prévia.</p>)}`, valendo para lotes e entregas (PADRAO-ALVO A12)
  - src/pages/Etiquetas.tsx:503 e :515 `disabled={isGenerating}` -> `disabled={isGenerating || (selectedIds.size === 0 && !previewId)}` (PADRAO-ALVO A12)
  - src/pages/Etiquetas.tsx:350 `max-h-[400px] overflow-y-auto p-0` -> `max-h-[400px] overflow-y-auto p-0 lg:max-h-[590px]` (PADRAO-ALVO A5)
- Arquivos: `src/components/etiquetas/EtiquetaPreview.tsx`, `src/pages/Etiquetas.tsx`
- Aceite:
  - Toda prévia branca tem cor de texto própria: `grep -F 'bg-white' src/components/etiquetas/EtiquetaPreview.tsx | grep -vF 'text-slate-900' | wc -l` → 0 (hoje 3)
  - Nenhum texto da prévia segue a cor do tema: `grep -hoF 'text-muted-foreground' src/components/etiquetas/EtiquetaPreview.tsx | wc -l` → 0 (hoje 7)
  - Os botões não ficam ativos sem etiqueta: `grep -hF -e 'disabled={isGenerating}' src/pages/Etiquetas.tsx | wc -l` → 0 (hoje 2)
  - No tema escuro, em 1366 px: produto, lote, fornecedor e tamanho da prévia aparecem em letra escura sobre branco.
  - Sem nada marcado e com prévia aberta: aparece Sem seleção: sai a etiqueta da prévia.
  - Sem nenhum registro, em 375 e 1366 px: Baixar PDF e Imprimir ficam apagados.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E016
- Status: [ ]

#### E109 — Fazer aparecer o que se digita ao recuperar a senha e acertar as telas de entrada

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: No tema claro, o texto digitado em Esqueceu a senha e em Nova senha é escuro sobre fundo escuro e não aparece. O link Esqueceu a senha se repete em Entrar, e as mensagens de erro são pequenas e fracas.
- Usuário percebe: Dá para ler o e-mail e conferir a senha ao recuperar o acesso. A tela Entrar tem um só link de recuperação e mostra os erros com letra legível.
- Evidência: `src/pages/auth/ForgotPassword.tsx:72`, `src/pages/auth/ResetPassword.tsx:76`, `src/pages/auth/ResetPassword.tsx:92`, `src/components/auth/LoginForm.tsx:48`, `src/components/auth/LoginForm.tsx:91`, `src/components/auth/PasswordStrengthMeter.tsx:25`, `src/pages/Auth.tsx:248`, `src/pages/auth/Login.tsx:150` (3 campos com contraste de 1,0:1 no tema claro; 2 links repetidos de senha; 2 erros com 3,96:1)
- Mudança:
  - src/pages/auth/ForgotPassword.tsx:72 `border-sidebar-border bg-sidebar-accent/60` -> `h-11 rounded-lg border-sidebar-border bg-sidebar-accent/60 text-sidebar-foreground placeholder:text-sidebar-foreground/70` (PADRAO-ALVO A8 e B1)
  - src/pages/auth/ResetPassword.tsx:76 e :92 `border-sidebar-border bg-sidebar-accent/60` -> `h-11 rounded-lg border-sidebar-border bg-sidebar-accent/60 text-sidebar-foreground placeholder:text-sidebar-foreground/70 pr-10` (PADRAO-ALVO A8 e B1)
  - src/pages/auth/ResetPassword.tsx:73 e :89 `type="password"` -> `type={mostrarSenha ? "text" : "password"}`, com `const [mostrarSenha, setMostrarSenha] = useState(false)` depois da linha 17; importar `Eye` e `EyeOff` de `lucide-react`; envolver cada `Input` em `<div className="relative">` e copiar para dentro o botão de src/components/auth/LoginForm.tsx:79-88, trocando `showPassword` por `mostrarSenha` e o `aria-label` por `Ocultar senhas` / `Mostrar senhas` (PADRAO-ALVO A11)
  - src/pages/auth/ResetPassword.tsx:93 depois do campo de confirmação -> `{confirmPassword && password !== confirmPassword && (<p className="dark text-sm text-[hsl(var(--destructive))]" role="alert">As senhas não coincidem</p>)}` (PADRAO-ALVO A11)
  - src/components/auth/PasswordStrengthMeter.tsx:25 `if (!password) return null;` -> removida; :35 `{level.label}` -> `{password ? level.label : "Requisitos da senha"}`, com a classe `text-sidebar-foreground` no lugar de `level.textColor` quando `password` estiver vazio (PADRAO-ALVO A11)
  - src/components/auth/PasswordStrengthMeter.tsx:31 `space-y-2.5` -> `dark space-y-2`; :11-15 `textColor` `text-destructive`, `text-destructive`, `text-warning`, `text-info`, `text-success` -> `text-[hsl(var(--destructive))]`, `text-[hsl(var(--destructive))]`, `text-[hsl(var(--warning))]`, `text-[hsl(var(--info))]`, `text-[hsl(var(--success))]`; :53 `text-success` -> `text-[hsl(var(--success))]`; :60 `text-success/80` -> `text-sidebar-foreground` (PADRAO-ALVO B1 regra 2)
  - src/components/auth/LoginForm.tsx:48 e :91 `text-xs text-destructive` -> `dark text-sm text-[hsl(var(--destructive))]`, que usa o vermelho do tema escuro porque o painel é sempre escuro (PADRAO-ALVO B1)
  - src/components/auth/LoginForm.tsx:64 `text-xs font-medium` -> `inline-flex min-h-11 items-center text-sm font-medium lg:min-h-6`; :73 `placeholder="••••••••"` -> `placeholder="Sua senha"` (PADRAO-ALVO A8 e A11)
  - src/pages/Auth.tsx:248-253 e src/pages/auth/Login.tsx:150-155 `<Link to="/auth/forgot-password" ...>Esqueceu sua senha?</Link>` -> removidos, junto com `Link` no import da linha 2 dos dois arquivos (PADRAO-ALVO A9)
  - src/pages/auth/Login.tsx:145 `<Zap className="h-4 w-4" />` -> o `<svg>` do Google de src/pages/Auth.tsx:223-240, sem `mr-2`, com o import de `Zap` removido (PADRAO-ALVO B1 regra 5, exceção do logo)
  - src/components/auth/BrandingContent.tsx:18 `flex-col justify-between overflow-hidden p-10 lg:flex xl:p-16` -> `flex-col justify-between gap-8 overflow-hidden p-10 lg:flex 2xl:p-16` (PADRAO-ALVO A4)
- Arquivos: `src/pages/auth/ForgotPassword.tsx`, `src/pages/auth/ResetPassword.tsx`, `src/pages/auth/Login.tsx`, `src/pages/Auth.tsx`, `src/components/auth/LoginForm.tsx`, `src/components/auth/BrandingContent.tsx`, `src/components/auth/PasswordStrengthMeter.tsx`
- Aceite:
  - Nenhum campo de senha ou e-mail sem cor de texto: `grep -hF -e 'className="border-sidebar-border bg-sidebar-accent/60"' src/pages/auth/ForgotPassword.tsx src/pages/auth/ResetPassword.tsx | wc -l` → 0 (hoje 3)
  - Esqueceu a senha aparece uma vez por tela: `grep -hF -e 'Esqueceu sua senha?' src/pages/Auth.tsx src/pages/auth/Login.tsx | wc -l` → 0 (hoje 2)
  - Mensagem de erro do login com contraste e tamanho legíveis: `grep -hF -e 'text-xs text-destructive' src/components/auth/LoginForm.tsx | wc -l` → 0 (hoje 2)
  - Senha vazia não parece preenchida: `grep -hF -e 'placeholder="••••••••"' src/components/auth/LoginForm.tsx | wc -l` → 0 (hoje 1)
  - No tema claro, em 375 e 1366 px, ao digitar em Esqueceu a senha e em Nova senha: o texto ou os pontos aparecem claros sobre o campo escuro.
  - Em 1366 x 768, em Entrar: a página não rola e há espaço entre a marca, a frase e o rodapé.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E029
- Status: [ ]

#### E110 — Mostrar em Automações só o que dá para executar

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: Duas automações têm o botão Executar ativo, mas nada acontece: o aviso diz que será executado conforme programado e nada foi programado. O estado aparece três vezes em cada cartão e o nome sai com 20 px. O título da tela não é o do menu.
- Usuário percebe: O botão Executar só funciona onde há o que executar. Nos outros cartões, um texto diz que ainda não está disponível. O estado aparece na etiqueta ao lado do nome e no interruptor, sem o ícone repetido.
- Evidência: `src/pages/Automacoes.tsx:231`, `src/pages/Automacoes.tsx:244`, `src/pages/Automacoes.tsx:270`, `src/pages/Automacoes.tsx:300`, `src/pages/Automacoes.tsx:301`, `src/pages/Automacoes.tsx:336` (2 de 5 automações com botão que não faz nada; estado repetido 3 vezes em cada um dos 5 cartões; 1 título diferente do menu)
- Mudança:
  - src/pages/Automacoes.tsx, depois da linha 277: `const semExecucao = wf.tipo === "aprovacao_movimentacao" || wf.tipo === "resumo_diario";`; :336 `disabled={executing === wf.id}` do botão -> `disabled={semExecucao || executing === wf.id}` (PADRAO-ALVO A12).
  - src/pages/Automacoes.tsx:313, depois do parágrafo da descrição: `{semExecucao && (<p className="mb-3 texto-apoio text-muted-foreground">Execução manual ainda não disponível</p>)}` (PADRAO-ALVO A2 e A12).
  - src/pages/Automacoes.tsx:244-248 a função `getStatusIcon` e :301 `{getStatusIcon(wf)}` -> removidas, com `CheckCircle2` e `Pause` fora do import. Durante a execução, o giro continua no botão (PADRAO-ALVO B1 regra 4).
  - src/pages/Automacoes.tsx:300: `font-bold text-foreground` -> `titulo-card text-foreground` (PADRAO-ALVO A2).
  - src/pages/Automacoes.tsx:270: `Automações & Workflows` -> `Automações` (PADRAO-ALVO B4).
  - A quebra dos cartões em 375 px não entra aqui: é da E015.
- Arquivos: `src/pages/Automacoes.tsx`
- Aceite:
  - O ícone que repete o estado saiu: `grep -hF -e 'getStatusIcon' src/pages/Automacoes.tsx | wc -l` → 0 (hoje 2)
  - Título igual ao do menu: `grep -hF -e 'Automações & Workflows' src/pages/Automacoes.tsx | wc -l` → 0 (hoje 1)
  - Botão desligado nas automações sem execução: `grep -hF -e 'disabled={semExecucao' src/pages/Automacoes.tsx | wc -l` → 1 (hoje 0)
  - Em /automacoes, Executar fica apagado em Aprovação de Movimentações Críticas e em Resumo Diário por Email, com o texto Execução manual ainda não disponível. Nos outros três cartões o botão funciona como antes.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E028
- Status: [ ]

#### E111 — Deixar claro como importar um arquivo em Importar e exportar

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: A área de envio só aparece depois de clicar em um cartão, e nada diz isso. O único botão à vista é Baixar template. No celular, a área nasce abaixo da tela. O cartão é um botão com outro botão dentro, o que confunde o teclado e o leitor de tela.
- Usuário percebe: Dois passos escritos no topo, um botão Importar em cada cartão e a área de envio que aparece no meio da tela ao clicar.
- Evidência: `src/components/ImportExport/ImportSection.tsx:188`, `src/components/ImportExport/ImportSection.tsx:200`, `src/components/ImportExport/ImportSection.tsx:226`, `src/components/ImportExport/ImportSection.tsx:227`, `src/components/ImportExport/ImportSection.tsx:30`, `src/components/ImportExport/TemplateCard.tsx:25`, `src/components/ImportExport/TemplateCard.tsx:48`, `src/components/ImportExport/TemplateCard.tsx:57`, `src/components/layout/sidebar/sidebarNavData.ts:304`, `src/lib/navigation/breadcrumbLabels.ts:59`, `src/pages/ImportExport.tsx:19` (3 cartões sem botão de importar; 3 botões dentro de botão; 0 botão principal na tela; 2 textos com template; 2 nomes em inglês no menu e na trilha; 1 título com barra)
- Mudança:
  - src/components/ImportExport/ImportSection.tsx:188, antes da grade: `<p className="text-sm text-muted-foreground">1. Escolha o que importar. 2. Envie o arquivo CSV.</p>` (PADRAO-ALVO A2).
  - src/components/ImportExport/TemplateCard.tsx:25 e :59: `<motion.button>` -> `<motion.div>`, mantendo `onClick={() => onSelect(id)}` para o clique no cartão e acrescentando `cursor-pointer` às classes. Quem usa teclado chega pelo botão novo (PADRAO-ALVO A8).
  - src/components/ImportExport/TemplateCard.tsx:48-58: envolver em `<div className="flex flex-wrap items-center gap-2">` e pôr antes do botão de baixar: `<Button type="button" variant="outline" size="sm" aria-label={`Importar ${label}`} aria-pressed={isSelected} onClick={(e) => { e.stopPropagation(); onSelect(id); }}><Upload /> Importar</Button>`, importando `Upload` de `lucide-react` (PADRAO-ALVO A8: ação que se repete é `outline`).
  - src/components/ImportExport/TemplateCard.tsx:57: `Baixar template` -> `Baixar modelo`; :51 `text-xs text-primary` -> `text-primary` (PADRAO-ALVO A2 e B4).
  - src/components/ImportExport/ImportSection.tsx, depois da linha 16: `const areaEnvio = useRef<HTMLDivElement>(null); useEffect(() => { if (selectedTemplate) areaEnvio.current?.scrollIntoView?.({ block: "center", behavior: "smooth" }); }, [selectedTemplate]);`, importando `useEffect` e `useRef` de `react`; :201 `<Card` -> `<Card ref={areaEnvio}` (PADRAO-ALVO A12).
  - src/components/ImportExport/ImportSection.tsx:221-223: `Arraste seu arquivo CSV aqui` -> `Arraste aqui o CSV de {IMPORT_TEMPLATES.find((t) => t.id === selectedTemplate)?.label}` (PADRAO-ALVO A12).
  - src/components/ImportExport/ImportSection.tsx:226: `className="hidden"` -> `className="peer sr-only"` com `aria-label="Selecionar arquivo CSV"`; :227 `variant="outline" className="gap-2"` -> `className="peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"`. O campo passa a receber o teclado e o botão vira o principal da tela (PADRAO-ALVO A8).
  - src/components/ImportExport/ImportSection.tsx:30: `Template ${template.label} baixado!` -> `Modelo de ${template.label} baixado`; :27 `template_${templateId}.csv` -> `modelo_${templateId}.csv` (PADRAO-ALVO B4).
  - src/components/layout/sidebar/sidebarNavData.ts:304 e src/lib/navigation/breadcrumbLabels.ts:59: `Import/Export` -> `Importar e exportar` (PADRAO-ALVO B4).
  - src/pages/ImportExport.tsx:19: `title="Importar / Exportar"` -> `title="Importar e exportar"` (PADRAO-ALVO B4).
- Arquivos: `src/components/ImportExport/ImportSection.tsx`, `src/components/ImportExport/TemplateCard.tsx`, `src/components/layout/sidebar/sidebarNavData.ts`, `src/lib/navigation/breadcrumbLabels.ts`, `src/pages/ImportExport.tsx`
- Aceite:
  - Nenhum cartão é um botão com outro botão dentro: `grep -hF -e 'motion.button' src/components/ImportExport/TemplateCard.tsx | wc -l` → 0 (hoje 2)
  - O botão de baixar está em português: `grep -hF -e 'Baixar template' src/components/ImportExport/TemplateCard.tsx | wc -l` → 0 (hoje 1)
  - Menu, trilha e título com o mesmo nome, Importar e exportar: `grep -hF -e '"Import/Export"' -e '"Importar / Exportar"' src/components/layout/sidebar/sidebarNavData.ts src/lib/navigation/breadcrumbLabels.ts src/pages/ImportExport.tsx | wc -l` → 0 (hoje 3)
  - O campo de arquivo recebe o teclado: `grep -hF -e 'className="hidden"' src/components/ImportExport/ImportSection.tsx | wc -l` → 0 (hoje 1)
  - Em 375 e 1366 px, ao clicar em Importar no cartão Produtos: a área de envio aparece no meio da tela, com o texto Arraste aqui o CSV de Produtos.
  - Só com o teclado: Tab chega a Importar, Enter abre a área e o próximo destino do envio é Selecionar arquivo, com contorno de foco visível.
  - O teste `src/components/ImportExport/__tests__/ImportSection.lote.test.tsx` passa sem alteração.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E112 — Manter o campo de pergunta sempre à vista no Assistente IA

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: O cartão da conversa cresce a cada pergunta e empurra o campo para fora da tela. Em 1366 x 768 ele já começa cortado; no celular fica na segunda tela, abaixo das 5 ações. O selo Online é fixo e continua verde com a IA fora do ar. O rodapé está em inglês.
- Usuário percebe: O campo de pergunta não sai do lugar, a conversa rola dentro do cartão até a última resposta, e no celular as ações rápidas ficam em uma faixa que desliza.
- Evidência: `src/pages/AssistenteIA.tsx:76`, `src/pages/AssistenteIA.tsx:188`, `src/pages/AssistenteIA.tsx:189`, `src/pages/AssistenteIA.tsx:200`, `src/pages/AssistenteIA.tsx:211`, `src/pages/AssistenteIA.tsx:219`, `src/pages/AssistenteIA.tsx:240`, `src/pages/AssistenteIA.tsx:242`, `src/pages/AssistenteIA.tsx:283`, `src/pages/AssistenteIA.tsx:329`, `src/pages/AssistenteIA.tsx:347`, `src/components/ui/scroll-area.tsx:15` (1 cartão sem altura máxima (de 600 para 855 px após 4 perguntas); 1 hora com opacidade; 1 selo que não mede nada; 1 frase em inglês)
- Mudança:
  - src/pages/AssistenteIA.tsx:211: `flex min-h-[600px] glass-card flex-col` -> `flex h-[calc(100dvh-416px)] min-h-[360px] glass-card flex-col lg:h-[calc(100dvh-262px)] lg:min-h-[420px]`. 262 px é o que cabeçalho, trilha, título e margem ocupam no computador; 416 px soma a faixa de ações e a barra de baixo no celular (PADRAO-ALVO A5).
  - src/pages/AssistenteIA.tsx:240: `flex flex-1 flex-col p-0` -> `flex min-h-0 flex-1 flex-col p-0`; :242 `flex-1 p-4` -> `min-h-0 flex-1 p-4`.
  - src/pages/AssistenteIA.tsx:76-80: o corpo do efeito -> `const area = scrollRef.current?.querySelector<HTMLElement>("[data-radix-scroll-area-viewport]"); if (area) area.scrollTop = area.scrollHeight;`, e `[messages]` -> `[messages, loading]`. Quem rola é a área interna, não a moldura.
  - src/pages/AssistenteIA.tsx:188: `space-y-2 lg:col-span-1` -> `min-w-0 lg:col-span-1`; envolver só o `quickActions.map` (:193-207) em `<div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">` (PADRAO-ALVO A4).
  - src/pages/AssistenteIA.tsx:200: `flex w-full items-center gap-3` -> `flex shrink-0 items-center gap-3 lg:w-full`.
  - src/pages/AssistenteIA.tsx:189, classes do título -> `mb-3 flex items-center gap-2 texto-rotulo text-foreground`, seja qual for o texto deixado pela E047 e pela E048; :191 `Ações Rápidas` -> `Ações rápidas` (PADRAO-ALVO A2 e B1 regra 2).
  - src/pages/AssistenteIA.tsx:219-224: o `<Badge>` Online -> removido, junto com o import de `Badge` na linha 21 (PADRAO-ALVO B1 regra 4: estado que não é medido não aparece).
  - src/pages/AssistenteIA.tsx:283: `text-primary-foreground/60` -> `text-primary-foreground` (PADRAO-ALVO B1 regra 2).
  - src/pages/AssistenteIA.tsx:329: `text-sm` -> `text-base md:text-sm`. A opacidade do texto de exemplo já saiu na E048 (PADRAO-ALVO A2 regra 4).
  - src/pages/AssistenteIA.tsx:347: `Powered by Lovable AI • Os dados são analisados em tempo real` -> `Respostas geradas por IA. Confira antes de agir.` O tamanho e a cor já vêm da E042 e da E048 (PADRAO-ALVO B4).
- Arquivos: `src/pages/AssistenteIA.tsx`
- Aceite:
  - O cartão da conversa tem altura limitada à tela: `grep -hF -e 'min-h-[600px]' src/pages/AssistenteIA.tsx | wc -l` → 0 (hoje 1)
  - A hora da pergunta não usa cor com opacidade: `grep -hoF 'text-primary-foreground/60' src/pages/AssistenteIA.tsx | wc -l` → 0 (hoje 1)
  - Rodapé em português: `grep -hF -e 'Powered by' src/pages/AssistenteIA.tsx | wc -l` → 0 (hoje 1)
  - O selo fixo saiu: `grep -hE '^ +Online$' src/pages/AssistenteIA.tsx | wc -l` → 0 (hoje 1)
  - A rolagem automática usa a área que rola: `grep -hF -e 'data-radix-scroll-area-viewport' src/pages/AssistenteIA.tsx | wc -l` → 1 (hoje 0)
  - Em 1366 x 768 e em 375 x 812, com 0 e com 6 perguntas: o campo e o botão de enviar aparecem inteiros sem rolar a página, e a última resposta fica visível dentro do cartão.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E028
- Status: [ ]

#### E113 — Dizer a verdade sobre conexão e dados baixados no Modo Offline

- Onda: 6 Demais telas
- Tipo: Correção
- Problema: O selo diz Sincronizado sempre que há internet, mesmo com 0 registros baixados e com operações pendentes. Tabelas vazias mostram um sinal de concluído. Os ícones dos 4 indicadores quase não se veem. No celular, o botão Sincronizar passa da borda.
- Usuário percebe: O selo fala só da conexão. Tabela sem dados diz Nada baixado ainda. Os ícones aparecem e o botão Sincronizar cabe na tela do celular.
- Evidência: `src/pages/ModoOffline.tsx:172`, `src/pages/ModoOffline.tsx:188`, `src/pages/ModoOffline.tsx:192`, `src/pages/ModoOffline.tsx:236`, `src/pages/ModoOffline.tsx:257`, `src/pages/ModoOffline.tsx:286`, `src/pages/ModoOffline.tsx:288`, `src/pages/ModoOffline.tsx:307`, `src/pages/ModoOffline.tsx:380`, `src/pages/ModoOffline.tsx:384`, `src/pages/ModoOffline.tsx:391` (1 selo que confunde internet com dados baixados; 4 ícones com opacidade 20 %; 4 tabelas com sinal de concluído mesmo vazias; 1 botão fora da tela em 375 px)
- Mudança:
  - src/pages/ModoOffline.tsx:188: `variant={isOnline ? "default" : "destructive"}` -> `variant={isOnline ? "success" : "destructive"}`; :192 `"Sincronizado"` -> `"Conectado"` e `"Offline"` -> `"Sem conexão"`; :215 os valores `"Online"` e `"Offline"` do indicador Rede -> `"Conectado"` e `"Sem conexão"` (PADRAO-ALVO A9 e B1 regra 4).
  - src/pages/ModoOffline.tsx:257: `border border-current opacity-20 transition-opacity group-hover:opacity-40` -> `border border-current` (PADRAO-ALVO A8).
  - src/pages/ModoOffline.tsx:286: `flex items-center justify-between gap-4 p-6` -> `flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6`; :288 acrescentar `shrink-0`; :307 acrescentar `w-full sm:w-auto` (PADRAO-ALVO A4).
  - src/pages/ModoOffline.tsx:380: `<CheckCircle2 className="h-5 w-5" />` -> `{table.count > 0 ? <CheckCircle2 className="h-5 w-5" /> : <Download className="h-5 w-5" />}` (PADRAO-ALVO B1 regra 4).
  - src/pages/ModoOffline.tsx:384-390: a barra, que só mostra 0 ou 100 % -> removida (PADRAO-ALVO A12).
  - src/pages/ModoOffline.tsx:391-396: `{table.lastSync && (...)}` -> `{table.lastSync ? (...) : (<p className="text-xs text-muted-foreground">Nada baixado ainda</p>)}`, com o mesmo conteúdo de hoje no primeiro caso (PADRAO-ALVO A12).
  - src/pages/ModoOffline.tsx:172: `(size / 1024).toFixed(1)` -> `formatNumber(size / 1024, 1)`, importando `formatNumber` de `@/lib/formatters` (PADRAO-ALVO B5).
  - Não entram aqui: a cor do aviso de pendências (:292 e :295) é da E030; o botão Baixar que só aparece com o mouse (:356) é da E132; o alinhamento do título com os cartões vem da E010.
- Arquivos: `src/pages/ModoOffline.tsx`
- Aceite:
  - O selo de conexão não diz Sincronizado: `grep -hF -e '"Sincronizado"' src/pages/ModoOffline.tsx | wc -l` → 0 (hoje 1)
  - Ícones dos indicadores com cor inteira: `grep -hF -e 'opacity-20' src/pages/ModoOffline.tsx | wc -l` → 0 (hoje 1)
  - A barra que só vale 0 ou 100 % saiu: `grep -hF -e 'table.count > 0 ? "100%" : "0%"' src/pages/ModoOffline.tsx | wc -l` → 0 (hoje 1)
  - Tamanho do cache com vírgula: `grep -hF -e 'toFixed(1)' src/pages/ModoOffline.tsx | wc -l` → 0 (hoje 1)
  - Com internet e nada baixado: o selo diz Conectado, as 4 tabelas mostram Nada baixado ainda e nenhuma mostra o sinal de concluído. O tamanho aparece como 0,0 KB.
  - Em 375 px, com 3 operações pendentes: o botão Sincronizar ocupa a largura do cartão e não passa da borda.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E057
- Status: [ ]

#### E114 — Dar uma saída clara nas telas de aviso e na segunda etapa do login

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Em Verifique seu e-mail, a única ação é um link de texto. Na segunda etapa do login, as 6 caixas passam do espaço do cartão no celular e o dígito encolhe no computador. Em Acesso negado, o botão em destaque leva de volta ao mesmo lugar. Na página não encontrada, o título e o cartão começam em pontos diferentes.
- Usuário percebe: Cada aviso tem um botão grande que resolve. As 6 caixas do código cabem no cartão. Acesso negado leva ao Início e diz a quem pedir acesso.
- Evidência: `src/pages/auth/VerifyEmail.tsx:16`, `src/pages/auth/VerifyEmail.tsx:23`, `src/components/MFAVerify.tsx:108`, `src/components/forms/OTPInput.tsx:44`, `src/components/forms/OTPInput.tsx:58`, `src/pages/Unauthorized.tsx:23`, `src/pages/Unauthorized.tsx:33`, `src/pages/Unauthorized.tsx:35`, `src/pages/NotFound.tsx:44`, `src/pages/NotFound.tsx:62`, `src/components/templates/BasePageTemplate.tsx:50` (1 tela sem nenhum botão; 6 caixas de 328 px em 293 px; 1 destaque no botão errado; 352 px entre o título e o cartão do 404 em 1920 px; 4 telas)
- Mudança:
  - src/pages/auth/VerifyEmail.tsx:22-29: a `div` e o `<Link>` -> `<Button asChild className="h-11 w-full"><Link to="/auth/login">Ir para o login</Link></Button>`, importando `Button` de `@/components/ui/button` e retirando do import `ArrowRight` e `Box`, que não é usado (PADRAO-ALVO A8).
  - src/pages/auth/VerifyEmail.tsx:16 `Verifique seu email` -> `Verifique seu e-mail`; :19 `endereço de email` -> `endereço de e-mail` (PADRAO-ALVO B4).
  - src/components/forms/OTPInput.tsx:44: `flex gap-2` -> `flex gap-1.5 sm:gap-2`; :58 a classe inteira passa a ser `h-12 w-10 px-0 text-center font-mono text-lg sm:w-12 md:text-lg` (PADRAO-ALVO A2 regra 4 e C1). O valor final é este, com ou sem a troca de tamanho da E044.
  - src/components/MFAVerify.tsx:108: `w-full text-center text-xs text-primary` -> `min-h-11 w-full text-center text-sm text-primary` (PADRAO-ALVO A8).
  - src/pages/Unauthorized.tsx:35: `<Button onClick={() => navigate("/auth")}>` -> `<Button variant="outline" size="lg" onClick={() => navigate("/auth")}>`; :39 `<Button variant="outline" asChild>` -> `<Button size="lg" asChild>`; :33 `flex flex-wrap justify-center gap-4` -> `flex flex-wrap items-center justify-center gap-4`. A ordem dos botões não muda (PADRAO-ALVO A8).
  - src/pages/Unauthorized.tsx:23: `h-24 w-24` -> `h-16 w-16`; :24 `text-4xl font-bold` -> `titulo-pagina` (PADRAO-ALVO A2).
  - src/i18n/locales/pt-BR.json:802: acrescentar ` Peça acesso ao administrador.` ao fim da frase; src/i18n/locales/en.json, chave `experiencia.acessoNegado.descricao`: ` Ask an administrator for access.`; src/i18n/locales/es.json, a mesma chave: ` Pide acceso al administrador.` (PADRAO-ALVO A12).
  - src/pages/NotFound.tsx:44: `text-3xl font-bold tracking-tight` -> `titulo-card`; :62 `flex flex-wrap items-center gap-2` -> `grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap`; :64, :70 e :78 `size="sm"` -> `size="lg"` (PADRAO-ALVO A2 e A8).
  - src/components/templates/BasePageTemplate.tsx:50: `<div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">` -> `<div className={cn("mx-auto flex w-full flex-col justify-between gap-4 md:flex-row md:items-center", maxWidthClass)}>`. O título passa a ter a mesma largura do conteúdo; desde a E010 só o 404 pede largura menor (PADRAO-ALVO A5).
- Arquivos: `src/pages/auth/VerifyEmail.tsx`, `src/components/MFAVerify.tsx`, `src/components/forms/OTPInput.tsx`, `src/pages/Unauthorized.tsx`, `src/pages/NotFound.tsx`, `src/components/templates/BasePageTemplate.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`
- Aceite:
  - A ação de Verifique seu e-mail é um botão, não um link de texto: `grep -hF -e 'inline-flex items-center font-semibold' src/pages/auth/VerifyEmail.tsx | wc -l` → 0 (hoje 1)
  - As caixas do código têm largura própria no celular: `grep -hF -e 'h-12 w-12 text-center' src/components/forms/OTPInput.tsx | wc -l` → 0 (hoje 1)
  - Fazer login deixou de ser o destaque em Acesso negado: `grep -hF -e '<Button onClick={() => navigate("/auth")}>' src/pages/Unauthorized.tsx | wc -l` → 0 (hoje 1)
  - Acesso negado diz a quem pedir acesso: `grep -hF -e 'Peça acesso ao administrador.' src/i18n/locales/pt-BR.json | wc -l` → 1 (hoje 0)
  - Botões do 404 com 44 px, como a seta ao lado: `grep -hF -e 'size="sm"' src/pages/NotFound.tsx | wc -l` → 0 (hoje 3)
  - Na segunda etapa do login, em 375 px, as 6 caixas ficam dentro do cartão, com a mesma folga dos outros itens. Em 1366 px o dígito tem 18 px.
  - Em Acesso negado, Início é o botão laranja e Fazer login tem só contorno. Os dois têm a altura da seta.
  - Em 1920 px, em um endereço que não existe, o título e o cartão começam no mesmo ponto. Em 375 px os botões formam duas fileiras de dois.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E010, E028, E046
- Status: [ ]

### Onda 7 — Estados e retorno

#### E115 — Mostrar aviso de erro com Tentar novamente em vez de zero ou lista vazia

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Quando a busca falha, 15 pontos mostram zero ou "nenhum registro", e as Configurações do sistema mostram valores padrão que podem ser salvos por cima dos reais. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Se a internet ou o banco falhar, a tela diz que não conseguiu carregar e oferece Tentar novamente. Hoje parece que está tudo zerado.
- Evidência: `src/features/dashboard/hooks/useDashboard.ts:87`, `src/features/dashboard/hooks/useDashboard.ts:92`, `src/pages/admin/SettingsPage.tsx:81`, `src/pages/putaway/PutawayPage.tsx:262`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:57`, `src/features/inventory/pages/InventarioCiclico.tsx:164`, `src/pages/RelatoriosAgendados.tsx:270`, `src/components/governanca/CustodiaTab.tsx:213`, `src/pages/profile/ProfilePage.tsx:184`, `src/hooks/usePasswordResetRequests.ts:32`, `src/hooks/usePermissions.ts:50`, `src/features/inventory/components/AlertaPerdaLogistica.tsx:61` (14 arquivos de tela sem ErrorState e 2 "return 0" que escondem falha no hook da Início)
- Mudança:
  - src/features/dashboard/hooks/useDashboard.ts:87 `return 0;` -> `throw error;` (PADRAO-ALVO A12)
  - src/features/dashboard/hooks/useDashboard.ts:92 `return 0;` -> `throw error;` (PADRAO-ALVO A12)
  - src/features/dashboard/hooks/useDashboard.ts:167 `const { data: eventosHojeBrutos } = await supabase` -> `const { data: eventosHojeBrutos, error: erroEventosHoje } = await supabase` (PADRAO-ALVO A12); na linha após o fim dessa consulta (171) acrescentar `if (erroEventosHoje) throw erroEventosHoje;`
  - src/features/dashboard/hooks/useDashboard.ts:231 `const { data: eventosRastreamento } = await supabase` -> `const { data: eventosRastreamento, error: erroRastreamento } = await supabase` (PADRAO-ALVO A12); na linha após o fim dessa consulta (235) acrescentar `if (erroRastreamento) throw erroRastreamento;`
  - src/features/dashboard/pages/DashboardPage.tsx:41 `const { kpis: stats, loading: loadingKpis } = useDashboard();` -> `const { kpis: stats, loading: loadingKpis, error: erroKpis, refetch: refetchKpis } = useDashboard();`
  - src/features/dashboard/pages/DashboardPage.tsx:150 `<IndexKPIs items={kpiItems} loading={loadingKpis} onNavigate={navigate} />` -> `{erroKpis && !stats ? <ErrorState message="Não foi possível carregar os indicadores." onRetry={() => void refetchKpis()} /> : <IndexKPIs items={kpiItems} loading={loadingKpis} onNavigate={navigate} />}` (PADRAO-ALVO A9 e A12); src/features/dashboard/pages/DashboardPage.tsx:164 `<IndexQuickStats` -> `{!(erroKpis && !stats) && <IndexQuickStats`, com `}` depois do `/>`: os três números dela vêm da mesma busca
  - src/hooks/usePutaway.ts:29 `const { data: tasks = [], isLoading } = useQuery({` -> `const { data: tasks = [], isLoading, isError, refetch } = useQuery({`; no retorno (linha 171) acrescentar `isError,` e `refetch,`
  - src/pages/putaway/PutawayPage.tsx:29 `const { tasks, isLoading, startTask, finishTask } = usePutaway();` -> `const { tasks, isLoading, isError, refetch, startTask, finishTask } = usePutaway();`
  - src/pages/putaway/PutawayPage.tsx:214 `{isLoading ? (` ... `) : (` da linha 220 -> `) : isError && tasks.length === 0 ? (<ErrorState message="Não foi possível carregar as tarefas de Putaway." onRetry={() => void refetch()} />) : (` (PADRAO-ALVO A12)
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:57 `const { recebimentos, isLoading } = useRecebimentos();` -> `const { recebimentos, isLoading, error: erroRecebimentos, refetch: refetchRecebimentos } = useRecebimentos();`
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:644 antes de `if (!recebimento) {` acrescentar `if (!recebimento && erroRecebimentos) { return (<AppLayout title="Conferência" showBack><ErrorState message="Não foi possível carregar o recebimento." onRetry={() => void refetchRecebimentos()} /></AppLayout>); }` (PADRAO-ALVO A12)
  - src/features/inventory/pages/InventarioCiclico.tsx:24 `const { ciclos, loading, criarCiclo, iniciarCiclo, refetch } = useInventarioCiclico();` -> `const { ciclos, loading, error: erroCiclos, criarCiclo, iniciarCiclo, refetch } = useInventarioCiclico();`
  - src/features/inventory/pages/InventarioCiclico.tsx:164 `{ciclosFiltrados.length === 0 ? (` -> `{erroCiclos && ciclos.length === 0 ? (<ErrorState message="Não foi possível carregar os ciclos." onRetry={() => void refetch()} />) : ciclosFiltrados.length === 0 ? (` (PADRAO-ALVO A12)
  - src/pages/RelatoriosAgendados.tsx:58 `const { data: relatorios = [], isLoading: loading } = useQuery({` -> `const { data: relatorios = [], isLoading: loading, isError: erroRelatorios } = useQuery({`
  - src/pages/RelatoriosAgendados.tsx:270 `) : relatorios.length === 0 ? (` -> `) : erroRelatorios && relatorios.length === 0 ? (<ErrorState message="Não foi possível carregar os agendamentos." onRetry={reload} />) : relatorios.length === 0 ? (` (PADRAO-ALVO A12)
  - src/components/governanca/CustodiaTab.tsx:213 `{!transferencias.isLoading && (transferencias.data || []).length === 0 && (` -> `{transferencias.isError && (<ErrorState message="Não foi possível carregar as transferências." onRetry={() => void transferencias.refetch()} />)} {!transferencias.isLoading && !transferencias.isError && (transferencias.data || []).length === 0 && (` (PADRAO-ALVO A12)
  - src/components/governanca/CheckpointsTab.tsx:171 `{!checkpoints.isLoading && (checkpoints.data || []).length === 0 && (` -> `{checkpoints.isError && (<ErrorState message="Não foi possível carregar os checkpoints." onRetry={() => void checkpoints.refetch()} />)} {!checkpoints.isLoading && !checkpoints.isError && (checkpoints.data || []).length === 0 && (` (PADRAO-ALVO A12)
  - src/components/governanca/OcorrenciasTab.tsx:277 `{!ocorrencias.isLoading && (ocorrencias.data || []).length === 0 && (` -> `{ocorrencias.isError && (<ErrorState message="Não foi possível carregar as ocorrências." onRetry={() => void ocorrencias.refetch()} />)} {!ocorrencias.isLoading && !ocorrencias.isError && (ocorrencias.data || []).length === 0 && (` (PADRAO-ALVO A12)
  - src/pages/admin/SettingsPage.tsx: criar o estado `const [erroCarga, setErroCarga] = useState(false);`; src/pages/admin/SettingsPage.tsx:81 `if (!error && row?.value) {` -> `if (error) { setErroCarga(true); return; } if (row?.value) {`; src/pages/admin/SettingsPage.tsx:85 `// Tabela ainda nao existe — usa defaults silenciosamente` -> `setErroCarga(true);`
  - src/pages/admin/SettingsPage.tsx:166 antes do `return (` final acrescentar `if (erroCarga) { return (<AppLayout title="Configurações do sistema" showBack><ErrorState message="Não foi possível carregar as configurações. Nada foi alterado." onRetry={() => window.location.reload()} /></AppLayout>); }`: sem isso o botão Salvar grava os valores padrão por cima dos reais (PADRAO-ALVO A12)
  - src/pages/profile/ProfilePage.tsx:184 `if (error) return;` -> `if (error) { setErroMfa(true); return; } setErroMfa(false);` (PADRAO-ALVO A12); criar `const [erroMfa, setErroMfa] = useState(false);` junto dos outros estados (linha 180) e, no bloco da linha 436, com `erroMfa` verdadeiro, mostrar "Não foi possível consultar" no lugar de "Inativo"
  - Quatro hooks que calam o erro ganham `const [erro, setErro] = useState(false);`, `setErro(false)` antes da busca, `setErro(true)` na falha e `erro` no retorno: src/hooks/useWebAuthn.ts:71, src/hooks/usePasswordResetRequests.ts:32 e :52, src/hooks/usePermissions.ts:50, src/hooks/useGeoWhitelist.ts:53 (PADRAO-ALVO A12)
  - As telas desses hooks, com `erro` verdadeiro, trocam a frase de vazio por `<ErrorState>` com a função de busca do hook em `onRetry` (`fetchPasskeys` em useWebAuthn; `refresh` em usePasswordResetRequests, usePermissions e useGeoWhitelist): src/components/security/PasskeySettings.tsx:231 "Não foi possível carregar as passkeys."; src/components/security/PasswordResetApproval.tsx:181 e :229 "Não foi possível carregar as solicitações."; src/components/security/PermissionsManager.tsx:71 "Não foi possível carregar as permissões."; src/components/security/GeoBlockingManager.tsx:117 "Não foi possível carregar os países permitidos." (PADRAO-ALVO A12)
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:37 `const { data: alertas = [] } = useQuery<AlertaPerda[]>({` -> `const { data: alertas = [], isError: erroAlertas, refetch: refetchAlertas } = useQuery<AlertaPerda[]>({`; src/features/inventory/components/AlertaPerdaLogistica.tsx:61 `{alertas.length === 0 ? null : (` -> `{erroAlertas && alertas.length === 0 ? (<ErrorState message="Não foi possível consultar as perdas." onRetry={() => void refetchAlertas()} />) : alertas.length === 0 ? null : (` (PADRAO-ALVO A12)
  - Em cada arquivo que passa a usar ErrorState e ainda não importa: acrescentar `import { ErrorState } from "@/components/common/AsyncStates";`
- Arquivos: `src/features/dashboard/hooks/useDashboard.ts`, `src/features/dashboard/pages/DashboardPage.tsx`, `src/hooks/usePutaway.ts`, `src/pages/putaway/PutawayPage.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/components/governanca/CustodiaTab.tsx`, `src/components/governanca/CheckpointsTab.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/hooks/useWebAuthn.ts`, `src/hooks/usePasswordResetRequests.ts`, `src/hooks/usePermissions.ts`, `src/hooks/useGeoWhitelist.ts`, `src/components/security/PasskeySettings.tsx`, `src/components/security/PasswordResetApproval.tsx`, `src/components/security/PermissionsManager.tsx`, `src/components/security/GeoBlockingManager.tsx`, `src/features/inventory/components/AlertaPerdaLogistica.tsx`
- Aceite:
  - Nenhum dos 14 arquivos fica sem ErrorState: `grep -LE 'ErrorState' src/pages/putaway/PutawayPage.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx src/features/inventory/pages/InventarioCiclico.tsx src/pages/RelatoriosAgendados.tsx src/components/governanca/CustodiaTab.tsx src/components/governanca/CheckpointsTab.tsx src/components/governanca/OcorrenciasTab.tsx src/pages/admin/SettingsPage.tsx src/components/security/PasskeySettings.tsx src/components/security/PasswordResetApproval.tsx src/components/security/PermissionsManager.tsx src/components/security/GeoBlockingManager.tsx src/features/inventory/components/AlertaPerdaLogistica.tsx src/features/dashboard/pages/DashboardPage.tsx | wc -l` → 0 (hoje 14)
  - A contagem da Início não devolve zero em caso de falha: `grep -hE 'return 0;' src/features/dashboard/hooks/useDashboard.ts | wc -l` → 0 (hoje 2)
  - Em 1366 e 375 px, com o endereço do servidor de dados bloqueado nas ferramentas do navegador e a página recarregada, Início, Putaway, Inventário cíclico e Governança mostram "Tentar novamente" no lugar da lista vazia; liberado o endereço, o botão traz os dados.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E093
- Status: [ ]

#### E116 — Travar o botão e mostrar "Salvando…" enquanto a gravação acontece

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Botões que gravam aceitam dois cliques seguidos ou só ficam apagados, sem dizer que estão trabalhando; em Endereçamento, dois cliques podem somar o saldo duas vezes. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Ao tocar em Aprovar, Iniciar, Concluir ou Salvar, o botão trava e mostra Salvando até terminar. Não dá mais para gravar duas vezes sem querer.
- Evidência: `src/pages/EndereçamentoAutomatico.tsx:339`, `src/pages/AprovacaoMovimentacoes.tsx:230`, `src/pages/Ondas.tsx:562`, `src/pages/Romaneios.tsx:633`, `src/components/inventario/CicloCard.tsx:126`, `src/components/tarefas/TarefaCard.tsx:115`, `src/components/alertas/AlertasHistoricoTable.tsx:163`, `src/components/trocas-page/DetalheRegistroDialog.tsx:379`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:90`, `src/components/security/PasskeySettings.tsx:282`, `src/features/quality/pages/DashboardTriador.tsx:671`, `src/pages/categories/CategoriesPage.tsx:284` (17 arquivos gravam sem travar e 13 travam sem mostrar que trabalham; 21 arquivos sem `loadingText`)
- Mudança:
  - src/hooks/useAcaoPendente.ts (novo): `export function useAcaoPendente() { const [pendente, setPendente] = useState<string | null>(null); const executar = async (chave: string, acao: () => unknown) => { if (pendente) return; setPendente(chave); try { await acao(); } finally { setPendente(null); } }; return { pendente, executar }; }` (PADRAO-ALVO A8 e A12)
  - Nos arquivos abaixo, chamar `const { pendente, executar } = useAcaoPendente();` no componente. O `loading` do Button já desliga o botão e gira o ícone (button.tsx:66)
  - src/pages/AprovacaoMovimentacoes.tsx:230 `onClick={() => handleDecisao(aprov.id, "aprovada")}` -> `onClick={() => executar(`aprovar-${aprov.id}`, () => handleDecisao(aprov.id, "aprovada"))} disabled={pendente !== null} loading={pendente === `aprovar-${aprov.id}`} loadingText="Salvando…"`
  - src/pages/AprovacaoMovimentacoes.tsx:239 `onClick={() => handleDecisao(aprov.id, "rejeitada")}` -> `onClick={() => executar(`rejeitar-${aprov.id}`, () => handleDecisao(aprov.id, "rejeitada"))} disabled={pendente !== null} loading={pendente === `rejeitar-${aprov.id}`} loadingText="Salvando…"`
  - src/pages/EndereçamentoAutomatico.tsx:339 `onClick={() => confirmarArmazenamento(sug)}` -> `onClick={() => executar(sug.posicao.id, () => confirmarArmazenamento(sug))} disabled={pendente !== null} loading={pendente === sug.posicao.id} loadingText="Salvando…"`
  - src/pages/Ondas.tsx:562 `onClick={() => handleIniciar(onda.id)}` -> `onClick={() => executar(`iniciar-${onda.id}`, () => handleIniciar(onda.id))} disabled={pendente !== null} loading={pendente === `iniciar-${onda.id}`} loadingText="Salvando…"`
  - src/pages/Ondas.tsx:573 `onClick={() => handleSincronizar(onda.id)}` -> `onClick={() => executar(`atualizar-${onda.id}`, () => handleSincronizar(onda.id))} disabled={pendente !== null} loading={pendente === `atualizar-${onda.id}`} loadingText="Salvando…"`
  - src/pages/Ondas.tsx:581 `onClick={() => handleConcluir(onda.id)}` -> `onClick={() => executar(`concluir-${onda.id}`, () => handleConcluir(onda.id))} loading={pendente === `concluir-${onda.id}`} loadingText="Salvando…"`; src/pages/Ondas.tsx:582 `disabled={(onda.total_tarefas ?? 0) === 0}` -> `disabled={pendente !== null || (onda.total_tarefas ?? 0) === 0}`
  - src/pages/Romaneios.tsx:633 `onClick={() => atualizarStatus(romaneio.id, "em_transito")}` -> `onClick={() => executar(romaneio.id, () => atualizarStatus(romaneio.id, "em_transito"))} disabled={pendente !== null} loading={pendente === romaneio.id} loadingText="Salvando…"`
  - src/pages/Romaneios.tsx:757 `onClick={() => atualizarStatus(romaneio.id, "em_transito")}` -> `onClick={() => executar(romaneio.id, () => atualizarStatus(romaneio.id, "em_transito"))} disabled={pendente !== null} loading={pendente === romaneio.id} loadingText="Salvando…"`; src/features/shipping/hooks/useRomaneios.ts:157 `updateStatusMutation.mutate({ id, status }),` (dentro de `atualizarStatus`) -> `updateStatusMutation.mutateAsync({ id, status }).catch(() => undefined),`: sem isso a chamada não espera a resposta e o botão destrava na hora; o aviso de erro continua no hook
  - src/components/inventario/CicloCard.tsx:126 `onClick={() => onIniciar(ciclo.id)}` -> `onClick={() => executar(ciclo.id, () => onIniciar(ciclo.id))} disabled={pendente !== null} loading={pendente === ciclo.id} loadingText="Salvando…"`
  - src/components/tarefas/TarefaCard.tsx:110 `onClick={() => onIniciar(tarefa.id)}` -> `onClick={() => executar(tarefa.id, () => onIniciar(tarefa.id))} disabled={pendente !== null} loading={pendente === tarefa.id} loadingText="Salvando…"`
  - src/components/tarefas/TarefaCard.tsx:115 `onClick={() => onConcluir(tarefa.id)}` -> `onClick={() => executar(tarefa.id, () => onConcluir(tarefa.id))} disabled={pendente !== null} loading={pendente === tarefa.id} loadingText="Salvando…"`
  - src/components/alertas/AlertasHistoricoTable.tsx:156 `onClick={() => onReconhecer(alerta.id)}` -> `onClick={() => executar(`reconhecer-${alerta.id}`, () => onReconhecer(alerta.id))} disabled={pendente !== null} loading={pendente === `reconhecer-${alerta.id}`} loadingText="Salvando…"`
  - src/components/alertas/AlertasHistoricoTable.tsx:163 e :181 `onClick={() => onResolver(alerta.id)}` -> `onClick={() => executar(`resolver-${alerta.id}`, () => onResolver(alerta.id))} disabled={pendente !== null} loading={pendente === `resolver-${alerta.id}`} loadingText="Salvando…"`
  - src/components/alertas/AlertasHistoricoTable.tsx:170 e :188 `onClick={() => onIgnorar(alerta.id)}` -> `onClick={() => executar(`ignorar-${alerta.id}`, () => onIgnorar(alerta.id))} disabled={pendente !== null} loading={pendente === `ignorar-${alerta.id}`} loadingText="Salvando…"`
  - src/components/trocas-page/DetalheRegistroDialog.tsx:379 `<Button onClick={confirmarRecebimento}>` -> `<Button onClick={() => executar("recebimento", confirmarRecebimento)} loading={pendente === "recebimento"} loadingText="Salvando…">`; src/components/trocas-page/DetalheRegistroDialog.tsx:34, retorno de `onStatusChange`: `void` -> `void | Promise<void>`; `confirmarRecebimento` (:89) passa a `async` e `onStatusChange(registro.id, "recebido"` -> `await onStatusChange(registro.id, "recebido"`: a janela fecha só depois da gravação
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:90, :99 e :108: acrescentar `disabled={updatePosicao.isPending} loading={updatePosicao.isPending} loadingText="Salvando…"` nos três botões
  - src/components/security/PasskeySettings.tsx:282 `onClick={() => handleDelete(passkey.id)}` -> `onClick={() => executar(passkey.id, () => handleDelete(passkey.id))} disabled={pendente !== null} loading={pendente === passkey.id} loadingText="Salvando…"`
  - src/pages/categories/CategoriesPage.tsx:364 `onClick={() => reativar.mutate(c)}` -> `onClick={() => reativar.mutate(c)} disabled={reativar.isPending}`; src/pages/customers/CustomersPage.tsx:386 `onClick={() => reativar.mutate(c)}` -> `onClick={() => reativar.mutate(c)} disabled={reativar.isPending}`; src/pages/warehouses/WarehousesPage.tsx:413 `onClick={() => reativar.mutate(a)}` -> `onClick={() => reativar.mutate(a)} disabled={reativar.isPending}`
  - src/features/quality/pages/DashboardTriador.tsx:671 `<button onClick={() => { coletarRecompensa(d.id); }}` -> `<Button size="sm" onClick={() => executar(d.id, () => coletarRecompensa(d.id))} disabled={pendente !== null} loading={pendente === d.id} loadingText="Coletando…">` (PADRAO-ALVO A8)
  - src/pages/RelatoriosAgendados.tsx:296 `onCheckedChange={() => toggleAtivo(rel.id, rel.ativo)}` -> `disabled={pendente !== null} onCheckedChange={() => executar(rel.id, () => toggleAtivo(rel.id, rel.ativo))}`
  - src/components/governanca/CustodiaTab.tsx:199: acrescentar `disabled={confirmarRecebimento.isPending} loading={confirmarRecebimento.isPending && confirmarRecebimento.variables === t.id} loadingText="Salvando…"`; src/components/governanca/OcorrenciasTab.tsx:199: acrescentar `disabled={atualizarOcorrencia.isPending} loading={atualizarOcorrencia.isPending && atualizarOcorrencia.variables?.id === oc.id} loadingText="Salvando…"`: só o botão tocado gira
  - Botões que só ficam apagados ganham `loading` com a mesma condição e `loadingText="Salvando…"`: src/components/compras/FornecedorDialog.tsx:63 (salvando), src/components/governanca/CheckpointsTab.tsx:109 (registrarCheckpoint.isPending), src/components/governanca/CustodiaTab.tsx:141 (criarTransferencia.isPending), src/components/governanca/OcorrenciasTab.tsx:155 (criarOcorrencia.isPending) e :249 (atualizarOcorrencia.isPending), src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:210 (salvar.isPending), src/pages/AjustesEstoque.tsx:402 (createAdjustment.isPending), src/pages/RelatoriosAgendados.tsx:256 (salvando), src/pages/admin/acessoIp/IpNovoForm.tsx:58 (salvando), src/pages/categories/CategoriesPage.tsx:284, src/pages/customers/CustomersPage.tsx:303 e src/pages/warehouses/WarehousesPage.tsx:330 (save.isPending), src/pages/orders/OrdersPage.tsx:456 (criar.isPending) (PADRAO-ALVO A8)
  - src/components/ui/button.tsx:63 `disabled={isDisabled}` -> `disabled={isDisabled} aria-busy={loading || undefined}` (PADRAO-ALVO A8)
  - Nos três formulários de Governança, fechar e limpar só quando gravou, para o "Salvando…" aparecer: `setOpen(false)` e `setForm({ ... })` saem do fim de `handleSubmit` e entram no `onSuccess` da própria chamada, `X.mutate(dados, { onSuccess: () => { setOpen(false); setForm({ ... }); } })`: src/components/governanca/CheckpointsTab.tsx:36 a :41 (registrarCheckpoint), src/components/governanca/CustodiaTab.tsx:38 a :55 (criarTransferencia) e src/components/governanca/OcorrenciasTab.tsx:40 a :49 (criarOcorrencia) (PADRAO-ALVO A12)
- Arquivos: `src/hooks/useAcaoPendente.ts` (novo), `src/pages/AprovacaoMovimentacoes.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/Ondas.tsx`, `src/pages/Romaneios.tsx`, `src/components/inventario/CicloCard.tsx`, `src/components/tarefas/TarefaCard.tsx`, `src/components/alertas/AlertasHistoricoTable.tsx`, `src/components/trocas-page/DetalheRegistroDialog.tsx`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`, `src/components/security/PasskeySettings.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/components/governanca/CustodiaTab.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/components/compras/FornecedorDialog.tsx`, `src/components/governanca/CheckpointsTab.tsx`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/admin/acessoIp/IpNovoForm.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/components/ui/button.tsx`, `src/features/shipping/hooks/useRomaneios.ts`
- Aceite:
  - Todos os arquivos com botão de gravar usam o texto de espera: `grep -L 'loadingText' src/pages/AprovacaoMovimentacoes.tsx src/pages/EndereçamentoAutomatico.tsx src/pages/Ondas.tsx src/pages/Romaneios.tsx src/components/inventario/CicloCard.tsx src/components/tarefas/TarefaCard.tsx src/components/alertas/AlertasHistoricoTable.tsx src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx src/components/security/PasskeySettings.tsx src/components/compras/FornecedorDialog.tsx src/components/governanca/CheckpointsTab.tsx src/components/governanca/CustodiaTab.tsx src/components/governanca/OcorrenciasTab.tsx src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx src/pages/AjustesEstoque.tsx src/pages/admin/acessoIp/IpNovoForm.tsx src/pages/categories/CategoriesPage.tsx src/pages/customers/CustomersPage.tsx src/pages/warehouses/WarehousesPage.tsx src/pages/orders/OrdersPage.tsx src/components/trocas-page/DetalheRegistroDialog.tsx | wc -l` → 0 (hoje 21)
  - Em 375 e 1366 px, com a rede lenta do navegador, dois cliques rápidos em Armazenar aqui (Endereçamento) geram uma só chamada e o botão mostra "Salvando…".
- Impacto: A · Esforço: M · Risco: M
- Depende de: E049, E078, E079, E082
- Status: [ ]

#### E117 — Avisar que deu certo só depois da resposta do servidor

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Seis ações dizem "concluído" antes da resposta ou mesmo quando ela falhou. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Quando aparecer "Armazenamento concluído", é porque foi gravado mesmo. Se falhar, a tela continua aberta com o que foi digitado.
- Evidência: `src/pages/putaway/PutawayPage.tsx:67`, `src/hooks/usePutaway.ts:174`, `src/pages/InventarioCicloDetalhe.tsx:152`, `src/pages/ModoOffline.tsx:137`, `src/pages/ModoOffline.tsx:144`, `src/hooks/useDesafiosDiarios.ts:168`, `src/pages/notifications/NotificationsPage.tsx:195`, `src/pages/notifications/NotificationsPage.tsx:395` (6 avisos de sucesso que não esperam ou não conferem a resposta)
- Mudança:
  - src/hooks/usePutaway.ts:172 e :174 `updateTaskStatus.mutate(` -> `updateTaskStatus.mutateAsync(`; no retorno acrescentar `tarefaPendente: updateTaskStatus.isPending ? (updateTaskStatus.variables?.taskId ?? null) : null,` (PADRAO-ALVO A12)
  - src/pages/putaway/PutawayPage.tsx:43 `const handleStartTask = (task: PutawayTask) => { startTask(task.id); setActiveTask(task); };` -> `const handleStartTask = async (task: PutawayTask) => { try { await startTask(task.id); setActiveTask(task); } catch { /* aviso já dado por lib/mutationCache */ } };`
  - src/pages/putaway/PutawayPage.tsx:63 `finishTask(activeTask.id, qty);` -> `try { await finishTask(activeTask.id, qty); } catch { return; }` (PADRAO-ALVO A12), com a função que contém a linha passando a `async`: a tela só limpa e avisa depois da resposta
  - src/pages/putaway/PutawayPage.tsx:29: acrescentar `tarefaPendente` na lista que vem de `usePutaway()`; :184: acrescentar ao Button `loading={tarefaPendente !== null} loadingText="Salvando…"`; :250: acrescentar ao Button `disabled={tarefaPendente !== null} loading={tarefaPendente === task.id} loadingText="Salvando…"`: na lista, só o botão tocado gira (PADRAO-ALVO A8)
  - src/pages/InventarioCicloDetalhe.tsx:152 `await finalizarCiclo(id);` -> `const ok = await finalizarCiclo(id); if (!ok) return;` (PADRAO-ALVO A12); a linha 153 (aviso) sai na E124
  - src/pages/ModoOffline.tsx:113 `syncTable` devolve `true` depois da linha 125 e `false` depois da 127; src/pages/ModoOffline.tsx:134 `await syncTable(table);` -> `if (!(await syncTable(table))) falhas += 1;`, com `let falhas = 0;` na linha 132; src/pages/ModoOffline.tsx:137 `toast.success("Todos os dados sincronizados para uso offline!");` -> `if (falhas === 0) toast.success("Dados prontos para uso sem internet"); else toast.error(`${falhas} de ${tables.length} listas não foram baixadas. Tente de novo.`);` (PADRAO-ALVO A12)
  - src/hooks/useOfflineCache.ts:115, fim de `syncPendingOps`: nada -> `return restantes;` (hoje a função não devolve nada); src/pages/ModoOffline.tsx:142 `await syncPendingOps();` -> `const restantes = await syncPendingOps();`; src/pages/ModoOffline.tsx:144 `toast.success("Operações pendentes sincronizadas!");` -> `if (restantes === 0) toast.success("Operações pendentes enviadas"); else toast.error(`${restantes} operações ainda não foram enviadas. Tente de novo.`);` (PADRAO-ALVO A12)
  - src/hooks/useDesafiosDiarios.ts:168 a :179: o `toast.success` entra no bloco `if (data ... .success) {` da linha 172, antes de `await fetchDesafios();`; depois do bloco, `else { toast.error("Não foi possível coletar a recompensa"); return false; }` (PADRAO-ALVO A12)
  - src/pages/notifications/NotificationsPage.tsx:195 `toast.success("Todas resolvidas")` -> `toast.success("Lista limpa nesta tela")`
  - src/pages/notifications/NotificationsPage.tsx:394 `title="Resolver todas as notificações?"` -> `title="Limpar a lista de notificações?"`; src/pages/notifications/NotificationsPage.tsx:395 `description="Todas as notificações pendentes serão arquivadas e sairão do contador do cabeçalho. Essa ação não pode ser desfeita."` -> `description="As notificações saem desta tela até você recarregar a página. Nenhuma é apagada."`; src/pages/notifications/NotificationsPage.tsx:396 `confirmLabel="Resolver todas"` -> `confirmLabel="Limpar lista"` (a ação só esconde na tela, src/hooks/useNotificacoes.ts:163)
- Arquivos: `src/hooks/usePutaway.ts`, `src/pages/putaway/PutawayPage.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/pages/ModoOffline.tsx`, `src/hooks/useDesafiosDiarios.ts`, `src/pages/notifications/NotificationsPage.tsx`, `src/hooks/useOfflineCache.ts`
- Aceite:
  - O Putaway espera a resposta: `grep -hE 'updateTaskStatus\.mutate\(' src/hooks/usePutaway.ts | wc -l` → 0 (hoje 2)
  - As frases de sucesso sem conferência saem: `grep -hE 'Todos os dados sincronizados para uso offline|Operações pendentes sincronizadas!|Todas resolvidas|serão arquivadas' src/pages/ModoOffline.tsx src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 4)
  - Em 375 px, com a tarefa aberta e o endereço do servidor de dados bloqueado nas ferramentas do navegador, Finalizar no Putaway mostra erro, não mostra "concluído" e mantém a posição lida e a quantidade.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E022, E074, E100
- Status: [ ]

#### E118 — Pedir confirmação antes das 15 ações que apagam, cancelam ou bloqueiam

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Cancelar onda, recusar entrega, revogar permissões e outras 12 ações acontecem no primeiro toque. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Um toque errado em Cancelar ou Recusado não vale mais na hora: o sistema pergunta antes e diz o que vai acontecer.
- Evidência: `src/components/romaneios/RomaneioDetalhesDialog.tsx:211`, `src/pages/Ondas.tsx:593`, `src/pages/InventarioCicloDetalhe.tsx:388`, `src/pages/admin/FeatureFlagsPage.tsx:287`, `src/components/security/PermissionsManager.tsx:276`, `src/pages/admin/UsersPage.tsx:751`, `src/components/security/ActiveSessions.tsx:108`, `src/pages/AprovacaoMovimentacoes.tsx:239`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:108`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:197`, `src/pages/profile/ProfilePage.tsx:445`, `src/features/quality/components/FotosLoteObrigatorias.tsx:210` (15 ações em 12 arquivos sem nenhuma janela de confirmação)
- Mudança:
  - Regra para as 15 ações: o clique só guarda o item num estado (`useState<T | null>(null)`) e a ação roda no `onConfirm` do ConfirmDialog de `@/components/ui/confirm-dialog`. Título com o nome do item, texto com a consequência, botão com o verbo da ação (PADRAO-ALVO A9 e A10)
  - src/pages/admin/FeatureFlagsPage.tsx:287 `onClick={() => excluir.mutate(flag.key)}` -> `onClick={() => setFlagExcluir(flag.key)}`; janela "Excluir a funcionalidade {flagExcluir}?", "Ela some da lista e o recurso volta ao padrão do sistema. Não pode ser desfeito.", botão "Excluir", ação `excluir.mutate(flagExcluir)`
  - src/pages/admin/UsersPage.tsx:735 `onClick={() => void revogarSessao(sessao.id)}` -> `onClick={() => setSessaoEncerrar(sessao)}`; janela "Encerrar a sessão de {sessaoEncerrar.user_agent || "dispositivo não identificado"}?", "A pessoa sai do sistema nesse aparelho e precisa entrar de novo.", botão "Encerrar sessão"
  - src/pages/admin/UsersPage.tsx:751 `onClick={() => void encerrarTodasSessoes()}` -> `onClick={() => setEncerrarTodasAberto(true)}`; janela "Encerrar as {sessoes.length} sessões?", "A pessoa sai de todos os aparelhos e perde o que não salvou.", botão "Encerrar todas"
  - src/components/security/ActiveSessions.tsx:108 `onClick={handleRevokeAll}` -> `onClick={() => setConfirmarEncerrar(true)}`; janela "Encerrar todas as suas sessões?", "Você também sai deste aparelho e precisa entrar de novo.", botão "Encerrar todas"
  - src/pages/profile/ProfilePage.tsx:515 e :528 `onClick={handleEncerrarOutrasSessoes}` -> `onClick={() => setConfirmarSessoes(true)}`; janela "Encerrar as outras sessões?", "Os outros aparelhos saem do sistema. Este continua conectado.", botão "Encerrar outras"
  - src/pages/profile/ProfilePage.tsx:445 `onClick={handleDesativar2FA}` -> `onClick={() => setConfirmar2FA(true)}`; janela "Desativar a verificação em duas etapas?", "Sua conta passa a ser protegida só pela senha.", botão "Desativar"
  - src/pages/Ondas.tsx:593 `onClick={() => handleCancelar(onda.id)}` -> `onClick={() => setOndaCancelar(onda)}`; janela "Cancelar a onda {ondaCancelar.codigo}?", "As tarefas de separação dela são canceladas. Não pode ser desfeito.", botão "Cancelar onda"
  - src/pages/InventarioCicloDetalhe.tsx:388 `onClick={handleCancelar}` -> `onClick={() => setConfirmarCancelar(true)}`; janela "Cancelar o ciclo {ciclo.nome}?", "As contagens feitas ficam guardadas para auditoria, mas o ciclo não continua. Não pode ser desfeito.", botão "Cancelar ciclo"
  - src/pages/AprovacaoMovimentacoes.tsx:239 texto deixado pela E116, `onClick={() => executar(`rejeitar-${aprov.id}`, () => handleDecisao(aprov.id, "rejeitada"))}` -> `onClick={() => setRejeitar(aprov)}`; janela "Rejeitar esta movimentação?", "A mercadoria não é movimentada. Não pode ser desfeito.", botão "Rejeitar"; o `executar` da E116 passa para o `onConfirm`
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:108 `onClick={() => handleToggleStatus("bloqueado")}` -> `onClick={() => setConfirmarBloqueio(true)}`; janela "Bloquear a posição {position.codigo}?", "Ninguém guarda material nela até ser liberada.", botão "Bloquear posição"
  - src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:197 `onClick={aoRemover}` -> `onClick={() => setConfirmarRemover(true)}`; janela "Remover a regra deste produto?", "O ponto de pedido e a quantidade sugerida voltam ao cálculo automático.", botão "Remover regra"
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:186 `onClick={() => handleRemoverItem(item.id)}` -> `onClick={() => setItemRemover(item)}`; janela "Remover a entrega de {itemRemover.cliente}?", "Ela sai deste romaneio e o registro dela é apagado.", botão "Remover"
  - src/components/romaneios/RomaneioDetalhesDialog.tsx:211 `onClick={() => finalizarEntrega(item.id, "recusado")}` -> `onClick={() => setItemRecusar(item)}`; janela "Marcar a entrega de {itemRecusar.cliente} como recusada?", "O registro da recusa não pode ser desfeito.", botão "Marcar recusada"
  - src/components/security/PermissionsManager.tsx:276 `onClick={() => handleRevokeAll(category)}` -> `onClick={() => setCategoriaRevogar(category)}`; janela "Revogar todas as permissões de {categoriaRevogar}?", "Quem tem esse papel perde essas permissões.", botão "Revogar todas"
  - src/features/quality/components/FotosLoteObrigatorias.tsx:210 `onClick={() => onRemoveFoto(foto.id)}` -> `onClick={() => setFotoRemover(foto.id)}`; janela "Remover esta foto?", "A foto sai da triagem. São necessárias pelo menos 2 para concluir.", botão "Remover foto"
  - Textos novos das telas que já usam `t()` entram em src/i18n/locales/pt-BR.json, en.json e es.json, no bloco da própria tela
- Arquivos: `src/pages/admin/FeatureFlagsPage.tsx`, `src/pages/admin/UsersPage.tsx`, `src/components/security/ActiveSessions.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/pages/Ondas.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx`, `src/components/romaneios/RomaneioDetalhesDialog.tsx`, `src/components/security/PermissionsManager.tsx`, `src/features/quality/components/FotosLoteObrigatorias.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`
- Aceite:
  - Os 12 arquivos usam a janela de confirmação: `grep -L '<ConfirmDialog' src/pages/admin/FeatureFlagsPage.tsx src/pages/admin/UsersPage.tsx src/components/security/ActiveSessions.tsx src/pages/profile/ProfilePage.tsx src/pages/Ondas.tsx src/pages/InventarioCicloDetalhe.tsx src/pages/AprovacaoMovimentacoes.tsx src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx src/components/romaneios/RomaneioDetalhesDialog.tsx src/components/security/PermissionsManager.tsx src/features/quality/components/FotosLoteObrigatorias.tsx | wc -l` → 0 (hoje 12)
  - Em 375 e 1366 px, tocar em Recusado no romaneio abre a janela; Voltar com Esc ou Cancelar não grava nada.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E062, E116
- Status: [ ]

#### E119 — Usar uma só janela de confirmação, com botão vermelho e o nome do item

- Onda: 7 Estados e retorno
- Tipo: Padronização
- Problema: Há dois componentes de confirmação e 12 telas com janela própria; em 11 delas o botão que apaga é laranja, igual ao de salvar, e 6 janelas não dizem qual item será apagado.
- Usuário percebe: Toda pergunta de confirmação fica igual: diz o nome do que vai ser excluído e o botão perigoso é sempre vermelho.
- Evidência: `src/components/ui/confirmation-dialog.tsx:42`, `src/components/ui/confirm-dialog.tsx:69`, `src/components/common/LeaveGuard.tsx:60`, `src/features/picking/pages/PickingPage.tsx:443`, `src/components/kpis-page/KPIMetasTable.tsx:111`, `src/pages/customers/CustomersPage.tsx:468`, `src/pages/categories/CategoriesPage.tsx:401`, `src/pages/Produtos.tsx:436`, `src/components/compras/FornecedoresPainel.tsx:118`, `src/pages/Romaneios.tsx:800`, `src/pages/Lotes.tsx:522`, `src/components/security/DeviceManagement.tsx:210` (2 componentes de confirmação, 12 janelas à mão e 6 sem nome do item)
- Mudança:
  - src/components/ui/confirm-dialog.tsx:18 `onConfirm: () => void;` -> `onConfirm: () => void | Promise<void>;`; acrescentar `onCancel?: () => void;`; a função passa a aceitar `onCancel`
  - src/components/ui/confirm-dialog.tsx:69 `<AlertDialogAction onClick={onConfirm} disabled={isLoading} className={buttonClass}>` -> `<AlertDialogAction onClick={async (e) => { e.preventDefault(); setEspera(true); try { await onConfirm(); onOpenChange(false); } finally { setEspera(false); } }} disabled={isLoading || espera} className={buttonVariants({ variant: variant === "destructive" ? "destructive" : "default" })}>` (PADRAO-ALVO A8 e A10), com `const [espera, setEspera] = useState(false);`, `import { useState } from "react"` e `import { buttonVariants } from "@/components/ui/button"`
  - src/components/ui/confirm-dialog.tsx:70 `{isLoading ? "Processando..." : confirmLabel}` -> `{isLoading || espera ? "Salvando…" : confirmLabel}`
  - src/components/ui/confirm-dialog.tsx:68 `<AlertDialogCancel disabled={isLoading}>` -> `<AlertDialogCancel disabled={isLoading || espera} onClick={onCancel}>`
  - src/components/ui/confirm-dialog.tsx:28 a :38: `buttonClass` -> removido dos três tons e da linha 52; as cores de `iconClass` já saem na E063 e na E064 (PADRAO-ALVO B1)
  - src/components/ui/confirm-dialog.tsx:64 `className="ml-12"` -> `className="sm:pl-12"` (PADRAO-ALVO A4)
  - src/components/common/LeaveGuard.tsx:60 `<ConfirmationDialog` -> `<ConfirmDialog` e src/features/picking/pages/PickingPage.tsx:443 `<ConfirmationDialog` -> `<ConfirmDialog`, com a importação trocada para `@/components/ui/confirm-dialog`; src/components/ui/confirmation-dialog.tsx -> arquivo removido (PADRAO-ALVO A9)
  - Janelas `<AlertDialog>` montadas à mão -> `<ConfirmDialog variant="destructive">` com o mesmo título, texto e ação, e o verbo da ação no botão: src/components/kpis-page/KPIMetasTable.tsx:111; src/components/security/GeoBlockingManager.tsx:175; src/pages/Posicoes.tsx:510; src/pages/admin/acessoIp/IpTabela.tsx:94; src/pages/InventarioCicloDetalhe.tsx:408; src/pages/Produtos.tsx:436; src/pages/Lotes.tsx:527; src/pages/categories/CategoriesPage.tsx:401; src/pages/customers/CustomersPage.tsx:468; src/pages/warehouses/WarehousesPage.tsx:456; src/pages/admin/SettingsPage.tsx:439; src/components/security/DeviceManagement.tsx:218 (PADRAO-ALVO A9). Em GeoBlockingManager, IpTabela e DeviceManagement a janela hoje abre por um `AlertDialogTrigger` em cada linha: o botão da linha passa a guardar o item (`useState<T | null>(null)`) e fica uma só `<ConfirmDialog>` no fim do componente. O ícone ShieldAlert do botão de Lotes sai
  - src/pages/AjustesEstoque.tsx:562 (aprovar ou rejeitar) e src/components/trocas-page/RecusaDialog.tsx (campo de motivo, botão já vermelho) continuam em AlertDialog; em AjustesEstoque o AlertDialogAction ganha `className={confirmacao?.status === "aprovado" ? undefined : buttonVariants({ variant: "destructive" })}`, com `buttonVariants` importado de `@/components/ui/button` (PADRAO-ALVO A8)
  - Nome do item no título: src/components/compras/FornecedoresPainel.tsx:118 `title={t("compras.fornecedor.confirmarTitulo")}` -> `title={t("compras.fornecedor.confirmarTitulo", { nome: excluindo?.name ?? "" })}` e a chave vira "Excluir {{nome}}?" em pt-BR.json, en.json e es.json; src/pages/Romaneios.tsx:800 `title="Cancelar romaneio"` -> `title={`Cancelar o romaneio ${romaneioCancelar?.codigo ?? ""}?`}`; src/pages/Lotes.tsx:522 `{t("lotes.confirmarQuarentenaTitulo")}` -> `{t("lotes.confirmarQuarentenaTitulo", { lote: lotes.find((l) => l.id === confirmando?.lote)?.numero_lote ?? "" })}` e a chave ganha `{{lote}}`
  - Nome do item no título: src/components/security/DeviceManagement.tsx:210 `Remover dispositivo?` -> `title={`Remover ${dispositivoRemover?.browser ?? ""} em ${dispositivoRemover?.os ?? ""}?`}` na janela única; src/pages/InventarioCicloDetalhe.tsx:401 `{t("inventarioCiclico.excluir.titulo")}` -> `{t("inventarioCiclico.excluir.titulo", { nome: ciclo?.nome ?? "" })}` e a chave vira "Excluir o ciclo {{nome}}?" nos três idiomas; src/components/trocas-page/RecusaDialog.tsx recebe a prop `item: string` e a mostra em `<p className="texto-corpo font-medium">` acima do campo; src/components/trocas-page/DetalheRegistroDialog.tsx:416 passa em `item` o pedido e o produto do registro
- Arquivos: `src/components/ui/confirm-dialog.tsx`, `src/components/common/LeaveGuard.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/components/ui/confirmation-dialog.tsx`, `src/components/kpis-page/KPIMetasTable.tsx`, `src/components/security/GeoBlockingManager.tsx`, `src/pages/Posicoes.tsx`, `src/pages/admin/acessoIp/IpTabela.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/pages/Produtos.tsx`, `src/pages/Lotes.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/components/security/DeviceManagement.tsx`, `src/pages/AjustesEstoque.tsx`, `src/components/trocas-page/RecusaDialog.tsx`, `src/components/compras/FornecedoresPainel.tsx`, `src/pages/Romaneios.tsx`, `src/components/trocas-page/DetalheRegistroDialog.tsx`, `src/i18n/locales/pt-BR.json`, `src/i18n/locales/en.json`, `src/i18n/locales/es.json`
- Aceite:
  - Só existe um componente de confirmação: `grep -rl 'confirmation-dialog' src --include=*.tsx | wc -l` → 0 (hoje 2)
  - Nenhuma tela de exclusão monta a própria janela: `grep -l '<AlertDialogAction' src/components/kpis-page/KPIMetasTable.tsx src/components/security/GeoBlockingManager.tsx src/pages/Posicoes.tsx src/pages/admin/acessoIp/IpTabela.tsx src/pages/InventarioCicloDetalhe.tsx src/pages/Produtos.tsx src/pages/Lotes.tsx src/pages/categories/CategoriesPage.tsx src/pages/customers/CustomersPage.tsx src/pages/warehouses/WarehousesPage.tsx src/pages/admin/SettingsPage.tsx src/components/security/DeviceManagement.tsx | wc -l` → 0 (hoje 12)
  - Em 375 e 1366 px, Excluir em Clientes mostra o nome do cliente no título e botão vermelho; Esc fecha e o foco volta ao botão que abriu.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E028, E029, E062, E063, E064, E095, E118
- Status: [ ]

#### E120 — Dizer o próximo passo quando a lista está vazia

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: As listas vazias mostram só "Nenhum registro encontrado", sem dizer por que nem o que fazer, e existem três versões do mesmo componente.
- Usuário percebe: Lista vazia passa a explicar o que fazer e, quando dá, mostra o botão ali mesmo. No Inventário cíclico, aparece "Crie um ciclo para começar a contar as posições".
- Evidência: `src/components/produtos/ProductGrid.tsx:50`, `src/components/governanca/CustodiaTab.tsx:214`, `src/components/governanca/CheckpointsTab.tsx:172`, `src/components/governanca/OcorrenciasTab.tsx:278`, `src/features/inventory/pages/InventarioCiclico.tsx:167`, `src/pages/RelatoriosAgendados.tsx:274`, `src/pages/putaway/PutawayPage.tsx:265`, `src/components/alertas/AlertasHistoricoTable.tsx:103`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx:91`, `src/pages/DashboardTrocas.tsx:153`, `src/pages/PedidosCompra.tsx:77`, `src/features/receiving/pages/RecebimentoPage.tsx:6` (14 listas com vazio sem próximo passo e 4 telas presas a 2 cópias do componente)
- Mudança:
  - Todo vazio usa `EmptyState` de `@/components/common/AsyncStates`: título, uma frase que diz o próximo passo e, quando a tela tem botão de criar, o mesmo botão em `action` (PADRAO-ALVO A9 e A12)
  - src/components/produtos/ProductGrid.tsx:50 `<p className="text-muted-foreground">Nenhum produto encontrado</p>` -> `<EmptyState title="Nenhum produto encontrado" description="Mude a busca ou os filtros, ou cadastre um produto novo." />` (PADRAO-ALVO A9); o Card e o ícone das linhas 47 a 49 saem, e `data-testid="product-grid-empty"` vai para uma `div` em volta
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx:91 `<p className="text-sm font-bold text-muted-foreground">Nenhum item encontrado</p>` -> `<EmptyState title={items.length === 0 ? "Nenhuma contagem nas últimas 24 horas" : "Nenhum item com este filtro"} description={items.length === 0 ? "Abra o Inventário cíclico para começar uma contagem." : "Limpe a busca ou mude o filtro."} />` (PADRAO-ALVO A9); as linhas 87 a 90 saem
  - src/components/alertas/AlertasHistoricoTable.tsx:103 `<p>Nenhum alerta encontrado</p>` -> `<EmptyState title="Nenhum alerta com estes filtros" description="Mude ou limpe os filtros para ver o histórico completo." />` (PADRAO-ALVO A9); as linhas 101 e 102 saem
  - src/pages/Etiquetas.tsx:361 a :363 `<p className="py-8 text-center text-sm text-muted-foreground">Nenhum registro encontrado</p>` -> `<EmptyState title={fonte === "lotes" ? "Nenhum lote encontrado" : "Nenhuma entrega encontrada"} description="Limpe a busca ou escolha a outra lista para imprimir etiquetas." />` (PADRAO-ALVO A9)
  - src/components/kanban/KanbanColumn.tsx:38 `Nenhum lote` -> `Nenhum lote nesta etapa` (PADRAO-ALVO A12)
  - src/components/filters/SavedFiltersDropdown.tsx:106 `Nenhum filtro salvo` -> `Nenhum filtro salvo. Escolha os filtros da tela e toque em Salvar filtro atual.`; `src/components/filters/__tests__/SavedFiltersDropdown.test.tsx:59` `findByText("Nenhum filtro salvo")` -> `findByText(/Nenhum filtro salvo/)` (PADRAO-ALVO A12)
  - src/components/governanca/CustodiaTab.tsx:214 `<p className="py-8 text-center text-muted-foreground">Nenhuma transferência registrada</p>` -> `<EmptyState title="Nenhuma transferência registrada" description="Registre a passagem de material de uma pessoa para outra." action={<Button variant="outline" onClick={() => setOpen(true)}>Nova transferência</Button>} />` (PADRAO-ALVO A9)
  - src/components/governanca/CheckpointsTab.tsx:172 `<p className="py-8 text-center text-muted-foreground">Nenhum checkpoint registrado</p>` -> `<EmptyState title="Nenhum checkpoint registrado" description="Registre a entrada ou a saída de material em cada zona." action={<Button variant="outline" onClick={() => setOpen(true)}>Registrar checkpoint</Button>} />` (PADRAO-ALVO A9)
  - src/components/governanca/OcorrenciasTab.tsx:278 `<p className="py-8 text-center text-muted-foreground">Nenhuma ocorrência registrada</p>` -> `<EmptyState title="Nenhuma ocorrência registrada" description="Registre aqui perdas e avarias para abrir a investigação." action={<Button variant="outline" onClick={() => setOpen(true)}>Registrar ocorrência</Button>} />` (PADRAO-ALVO A9)
  - src/pages/DashboardTrocas.tsx:153 `<p className="py-8 text-center text-muted-foreground">Nenhum registro encontrado</p>` -> `<EmptyState title="Nenhuma troca com estes filtros" description="Mude os filtros ou abra Trocas e devoluções para registrar uma." action={<Button variant="outline" onClick={() => navigate("/trocas")}>Abrir Trocas e devoluções</Button>} />` (PADRAO-ALVO A9)
  - src/features/inventory/pages/InventarioCiclico.tsx:167 `<p>Nenhum ciclo encontrado</p>` -> `<EmptyState title="Nenhum ciclo encontrado" description="Crie um ciclo para começar a contar as posições." action={<Button variant="outline" onClick={() => setShowNewCicloDialog(true)}>Novo ciclo</Button>} />` (PADRAO-ALVO A9); as linhas 165, 166 e 168 saem
  - src/pages/RelatoriosAgendados.tsx:274 `<p className="text-muted-foreground">Nenhum relatório agendado</p>` -> `<EmptyState title="Nenhum relatório agendado" description="Crie um agendamento para receber o relatório por e-mail." action={<Button variant="outline" onClick={() => setDialogOpen(true)}>Novo agendamento</Button>} />` (PADRAO-ALVO A9); o Card e as linhas 272, 273 e 275 a 278 saem
  - src/pages/putaway/PutawayPage.tsx:265 `<p>Nenhuma tarefa de armazenamento pendente.</p>` -> `<EmptyState title={searchTerm ? "Nenhuma tarefa com esta busca" : "Nada para guardar agora"} description={searchTerm ? "Limpe a busca para ver todas." : "As tarefas de armazenamento aparecem aqui assim que forem criadas."} />` (PADRAO-ALVO A9); as linhas 263, 264 e 266 saem
  - src/pages/categories/CategoriesPage.tsx:377 a :379 -> `<div className="col-span-full"><EmptyState title="Nenhuma categoria encontrada" description="Mude a busca ou crie uma categoria." /></div>` (PADRAO-ALVO A9)
  - Cópias do componente: src/features/receiving/pages/RecebimentoPage.tsx:6 e src/features/inventory/pages/EstoquePage.tsx:47 (`@/components/common/EmptyState`), src/components/compras/FornecedoresPainel.tsx:6 e src/pages/PedidosCompra.tsx:10 (`@/components/ui/empty-state`) -> `import { EmptyState } from "@/components/common/AsyncStates"`, com `icon` recebendo o elemento `<Package className="h-8 w-8 text-muted-foreground" />` e `action` recebendo o `<Button>` pronto; `variant`, `className` e `secondaryAction` saem (PADRAO-ALVO A9). Em src/features/inventory/pages/EstoquePage.tsx:350 a :368, `NovaPosicaoDialog` está dentro do EmptyState antigo; o novo não aceita filhos, então ela vira irmã, logo depois de `<EmptyState ... />`
  - src/pages/PedidosCompra.tsx:77 e :99 `<EmptyState variant="error" title={X} />` -> `<ErrorState message={X} onRetry={() => void pedidos.refetch()} />` e, na :99, `fornecedores.refetch()` (PADRAO-ALVO A12)
  - src/components/common/EmptyState.tsx e src/components/ui/empty-state.tsx -> arquivos removidos; `src/features/receiving/__tests__/RecebimentoPagePapel.test.tsx:59` a :61: o `vi.mock("@/components/common/EmptyState", ...)` sai junto; `emptyStates.estoque` vira o texto direto em src/features/inventory/pages/EstoquePage.tsx:351: "Nenhuma posição cadastrada" e "Cadastre as posições do armazém para começar a guardar material."
- Arquivos: `src/components/produtos/ProductGrid.tsx`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx`, `src/components/alertas/AlertasHistoricoTable.tsx`, `src/pages/Etiquetas.tsx`, `src/components/kanban/KanbanColumn.tsx`, `src/components/filters/SavedFiltersDropdown.tsx`, `src/components/governanca/CustodiaTab.tsx`, `src/components/governanca/CheckpointsTab.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/pages/DashboardTrocas.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/putaway/PutawayPage.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/features/receiving/pages/RecebimentoPage.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/components/compras/FornecedoresPainel.tsx`, `src/pages/PedidosCompra.tsx`, `src/components/common/EmptyState.tsx`, `src/components/ui/empty-state.tsx`, `src/components/filters/__tests__/SavedFiltersDropdown.test.tsx`, `src/features/receiving/__tests__/RecebimentoPagePapel.test.tsx`
- Aceite:
  - Ninguém usa as cópias do componente: `grep -rlE 'from "@/components/(common/EmptyState|ui/empty-state)"' src --include=*.tsx | wc -l` → 0 (hoje 4)
  - As frases secas saem: `grep -hE '>Nenhum produto encontrado<|>Nenhuma transferência registrada<|>Nenhum checkpoint registrado<|>Nenhuma ocorrência registrada<|>Nenhum ciclo encontrado<|>Nenhum relatório agendado<|>Nenhum alerta encontrado<|>Nenhum item encontrado<|>Nenhum registro encontrado<' src/components/produtos/ProductGrid.tsx src/components/governanca/CustodiaTab.tsx src/components/governanca/CheckpointsTab.tsx src/components/governanca/OcorrenciasTab.tsx src/features/inventory/pages/InventarioCiclico.tsx src/pages/RelatoriosAgendados.tsx src/components/alertas/AlertasHistoricoTable.tsx src/features/inventory/components/inventory-page/InventorySessionList.tsx src/pages/DashboardTrocas.tsx | wc -l` → 0 (hoje 9)
  - Em 375 px, a aba Custódia sem dados mostra título, frase e o botão Nova transferência, e o botão abre o formulário.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E084, E093, E099, E115
- Status: [ ]

#### E121 — Mostrar uma mensagem nos gráficos sem dados

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Sem dados no período, os gráficos deixam um retângulo vazio que parece defeito.
- Usuário percebe: Gráfico sem dados passa a dizer "Sem dados no período. Mude o filtro ou aguarde novos registros", em vez de ficar em branco.
- Evidência: `src/components/kpis-page/KPICharts.tsx:42`, `src/components/kpis-page/KPICharts.tsx:89`, `src/components/produtividade/ProdutividadeCharts.tsx:52`, `src/components/trocas/TrocasCharts.tsx:41`, `src/components/trocas/TrocasCharts.tsx:102`, `src/components/charts/AlertasCharts.tsx:58`, `src/components/charts/OndasCharts.tsx:77`, `src/components/charts/RecebimentoCharts.tsx:105`, `src/components/charts/MovimentacaoCharts.tsx:63`, `src/components/analytics/abc/ABCCharts.tsx:91`, `src/components/divergencias/DivergenciasVisaoGeral.tsx:32`, `src/components/tarefas/TarefaCharts.tsx:30` (33 gráficos em 16 arquivos sem mensagem de vazio)
- Mudança:
  - src/components/charts/GraficoSemDados.tsx (novo): `interface Props { dados: readonly object[]; altura?: number; children: React.ReactElement }`; se `dados.length === 0` ou se todo campo numérico de todas as linhas for 0, devolve `<div role="status" className="flex items-center justify-center text-center text-sm text-muted-foreground" style={{ height: altura ?? 200 }}>Sem dados no período. Mude o filtro ou aguarde novos registros.</div>`; senão devolve `children` (PADRAO-ALVO A12 e B3)
  - Nos 33 gráficos abaixo, `<ResponsiveContainer ...>...</ResponsiveContainer>` -> `<GraficoSemDados dados={X} altura={H}>` em volta dele, com X = a lista entre parênteses e H = a altura já usada no gráfico ou na `div` em volta: src/components/kpis-page/KPICharts.tsx: :42 (evolucaoDiaria), :65 (evolucaoDiaria), :89 (evolucaoSemanal), :111 (evolucaoDiaria), :133 (evolucaoDiaria); src/components/produtividade/ProdutividadeCharts.tsx: :52 (dadosEvolucao), :93 (dadosBarras); src/components/trocas/TrocasCharts.tsx: :41 (dadosTipo), :71 (dadosStatus), :102 (dadosFornecedor); src/components/charts/AlertasCharts.tsx: :58 (severidadeData), :85 (statusData); src/components/charts/OndasCharts.tsx: :77 (statusData), :104 (prioridadeData); src/components/charts/RecebimentoCharts.tsx: :77 (statusData), :105 (fornecedorData); src/components/charts/MovimentacaoCharts.tsx: :63 (tipoData), :90 (dailyData); src/components/charts/GamificacaoCharts.tsx: :65 (barData), :96 (xpData); src/components/analytics/abc/ABCCharts.tsx: :91 (dadosPie), :120 (dadosPareto); src/components/divergencias/DivergenciasVisaoGeral.tsx: :32 (evolucaoDiaria), :68 (dadosPizza); src/components/tarefas/TarefaCharts.tsx: :30 (dadosStatus), :58 (dadosTipo); src/components/charts/EstoqueCharts.tsx: :58 (statusData); src/components/charts/LotesCharts.tsx: :56 (statusData); src/components/charts/RomaneiosCharts.tsx: :47 (statusData); src/components/charts/TriagemCharts.tsx: :220 (resultadoData), :257 (trendData), :349 (defectData); src/components/inventario/InventarioDashboardTab.tsx: :69 (dadosStatus) (PADRAO-ALVO B3)
  - src/components/inventario/InventarioDashboardTab.tsx:117 a :121 (texto próprio) fica como está
- Arquivos: `src/components/charts/GraficoSemDados.tsx` (novo), `src/components/kpis-page/KPICharts.tsx`, `src/components/produtividade/ProdutividadeCharts.tsx`, `src/components/trocas/TrocasCharts.tsx`, `src/components/charts/AlertasCharts.tsx`, `src/components/charts/OndasCharts.tsx`, `src/components/charts/RecebimentoCharts.tsx`, `src/components/charts/MovimentacaoCharts.tsx`, `src/components/charts/GamificacaoCharts.tsx`, `src/components/analytics/abc/ABCCharts.tsx`, `src/components/divergencias/DivergenciasVisaoGeral.tsx`, `src/components/tarefas/TarefaCharts.tsx`, `src/components/charts/EstoqueCharts.tsx`, `src/components/charts/LotesCharts.tsx`, `src/components/charts/RomaneiosCharts.tsx`, `src/components/charts/TriagemCharts.tsx`, `src/components/inventario/InventarioDashboardTab.tsx`
- Aceite:
  - Os 16 arquivos usam a mensagem: `grep -L 'GraficoSemDados' src/components/kpis-page/KPICharts.tsx src/components/produtividade/ProdutividadeCharts.tsx src/components/trocas/TrocasCharts.tsx src/components/charts/AlertasCharts.tsx src/components/charts/OndasCharts.tsx src/components/charts/RecebimentoCharts.tsx src/components/charts/MovimentacaoCharts.tsx src/components/charts/GamificacaoCharts.tsx src/components/analytics/abc/ABCCharts.tsx src/components/divergencias/DivergenciasVisaoGeral.tsx src/components/tarefas/TarefaCharts.tsx src/components/charts/EstoqueCharts.tsx src/components/charts/LotesCharts.tsx src/components/charts/RomaneiosCharts.tsx src/components/charts/TriagemCharts.tsx src/components/inventario/InventarioDashboardTab.tsx | wc -l` → 0 (hoje 16)
  - Em 375 e 1366 px, com um período sem registros em KPIs e em Trocas, cada gráfico mostra a frase e mantém a altura do card.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E024, E065, E079, E098
- Status: [ ]

#### E122 — Usar um só desenho de "carregando" em todas as telas

- Onda: 7 Estados e retorno
- Tipo: Padronização
- Problema: A espera aparece de cinco jeitos: roda com e sem texto, roda de borda, blocos pulsando à mão e três versões do esqueleto do painel.
- Usuário percebe: Toda tela que hoje mostra uma roda girando passa a mostrar a mesma roda, com a palavra Carregando, no mesmo lugar.
- Evidência: `src/features/analytics/pages/ABCAnalysisPage.tsx:98`, `src/features/quality/pages/DashboardTriador.tsx:182`, `src/features/quality/pages/FormularioTriagem.tsx:583`, `src/pages/GestaoTarefas.tsx:134`, `src/pages/Rastreabilidade.tsx:75`, `src/pages/Relatorios.tsx:392`, `src/components/security/ActiveSessions.tsx:79`, `src/components/security/DeviceManagement.tsx:107`, `src/components/gamificacao/PlacarLideres.tsx:42`, `src/components/gamificacao/StreakSystem.tsx:51`, `src/components/ui/loading-skeleton.tsx:91`, `src/components/dashboard/DashboardSkeleton.tsx:5` (13 esperas de tela à mão, 3 rodas de borda, 5 blocos pulsando e 3 esqueletos do painel)
- Mudança:
  - Espera de tela inteira: `<div className="flex h-64 items-center justify-center"><Loader2 ... /></div>` -> `<PageLoader />` de `@/components/common/AsyncStates` em src/features/analytics/pages/ABCAnalysisPage.tsx:98, src/features/inventory/pages/InventarioCiclico.tsx:97, src/features/quality/pages/DashboardTriador.tsx:182, src/features/quality/pages/FormularioTriagem.tsx:583, src/features/receiving/pages/ConferenciaRecebimento.tsx:637, src/pages/DashboardTrocas.tsx:89, src/pages/GestaoTarefas.tsx:134, src/pages/Produtividade.tsx:64, src/pages/Rastreabilidade.tsx:75, src/pages/RelatorioDivergencias.tsx:69, src/pages/RelatorioFornecedores.tsx:65, src/pages/Relatorios.tsx:392, src/pages/admin/SettingsPage.tsx:159 (PADRAO-ALVO A9)
  - Roda feita com borda (`animate-spin rounded-full border-b-2`) -> `<div role="status" className="flex flex-col items-center gap-3"><Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" /><p className="text-sm text-muted-foreground">Carregando...</p></div>` em src/components/security/ActiveSessions.tsx:79 e src/components/security/DeviceManagement.tsx:107 (o PageLoader ocupa 60 % da altura da tela e não cabe dentro do card); src/features/receiving/components/ImportarNFDialog.tsx:229 -> `<Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />` (PADRAO-ALVO A9)
  - Bloco pulsando à mão -> `<Skeleton className="..." />` de `@/components/ui/skeleton`, com as mesmas classes de tamanho e sem `animate-pulse`: src/components/fornecedores/DashboardFornecedores.tsx:75, src/components/gamificacao/PlacarLideres.tsx:42, src/components/gamificacao/StreakSystem.tsx:51, src/pages/RelatoriosAgendados.tsx:267, src/pages/admin/BackendHealthPage.tsx:209 (PADRAO-ALVO A9)
  - DashboardSkeleton: src/pages/admin/FeatureFlagsPage.tsx:20, src/pages/admin/AutomacoesPage.tsx:37 e src/pages/admin/ObservabilidadePage.tsx:24 (de `@/components/ui/loading-skeleton`) e src/pages/Dashboard.tsx:20 (de `@/components/dashboard/DashboardSkeleton`) -> importar de `@/components/common/PageSkeleton`; a função DashboardSkeleton de src/components/ui/loading-skeleton.tsx:91, a linha `DashboardSkeleton,` do `export default` do mesmo arquivo e o arquivo src/components/dashboard/DashboardSkeleton.tsx -> removidos (PADRAO-ALVO A9)
  - Loader2 dentro de botão, campo ou janela continua como está; nas 13 telas, o import de Loader2 que ficar sem uso sai
- Arquivos: `src/features/analytics/pages/ABCAnalysisPage.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/pages/DashboardTrocas.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/Produtividade.tsx`, `src/pages/Rastreabilidade.tsx`, `src/pages/RelatorioDivergencias.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/Relatorios.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/components/security/ActiveSessions.tsx`, `src/components/security/DeviceManagement.tsx`, `src/features/receiving/components/ImportarNFDialog.tsx`, `src/components/fornecedores/DashboardFornecedores.tsx`, `src/components/gamificacao/PlacarLideres.tsx`, `src/components/gamificacao/StreakSystem.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/admin/BackendHealthPage.tsx`, `src/pages/admin/FeatureFlagsPage.tsx`, `src/pages/admin/AutomacoesPage.tsx`, `src/pages/admin/ObservabilidadePage.tsx`, `src/pages/Dashboard.tsx`, `src/components/ui/loading-skeleton.tsx`, `src/components/dashboard/DashboardSkeleton.tsx`
- Aceite:
  - As 13 telas usam PageLoader: `grep -L 'PageLoader' src/features/analytics/pages/ABCAnalysisPage.tsx src/features/inventory/pages/InventarioCiclico.tsx src/features/quality/pages/DashboardTriador.tsx src/features/quality/pages/FormularioTriagem.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx src/pages/DashboardTrocas.tsx src/pages/GestaoTarefas.tsx src/pages/Produtividade.tsx src/pages/Rastreabilidade.tsx src/pages/RelatorioDivergencias.tsx src/pages/RelatorioFornecedores.tsx src/pages/Relatorios.tsx src/pages/admin/SettingsPage.tsx | wc -l` → 0 (hoje 13)
  - A roda de borda sai: `grep -hE 'animate-spin rounded-full border' src/components/security/ActiveSessions.tsx src/components/security/DeviceManagement.tsx src/features/receiving/components/ImportarNFDialog.tsx | wc -l` → 0 (hoje 3)
  - Sobra um esqueleto de painel: `grep -rlE 'export (const|function) DashboardSkeleton' src --include=*.tsx | wc -l` → 1 (hoje 3)
- Impacto: M · Esforço: M · Risco: B
- Depende de: E098, E115
- Status: [ ]

#### E123 — Mostrar um só aviso por ação, com cor e sem texto técnico

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Os avisos de certo, erro e atenção saem todos da mesma cor. Quando a tela já avisa o erro, o aviso geral repete a mensagem. Criar e concluir tarefa mostram dois avisos de sucesso. Erro do banco aparece como "[object Object]".
- Usuário percebe: Cada ação gera um aviso só. O ícone é verde quando deu certo, vermelho no erro e amarelo na atenção, e a frase diz o que fazer.
- Evidência: `src/components/ui/sonner.tsx:22`, `src/lib/mutationCache.ts:8`, `src/lib/mutationCache.ts:10`, `src/hooks/useTarefas.ts:58`, `src/hooks/useTarefas.ts:106`, `src/hooks/useGestaoTarefasPage.ts:142`, `src/hooks/useGestaoTarefasPage.ts:153`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:97`, `src/pages/SetorConserto.tsx:142`, `src/pages/PedidosCompra.tsx:24`, `src/features/inventory/pages/EstoquePage.tsx:158`, `src/pages/Posicoes.tsx:121` (25 gravações sem aviso próprio cuja tela já avisa, em 12 arquivos; mais 4 telas que repetem o aviso do próprio hook (Estoque, Posições, Triagem e Importar Produtos) e 2 sucessos em dobro em Tarefas)
- Mudança:
  - src/components/ui/sonner.tsx, dentro de `classNames`, depois de `cancelButton`: acrescentar `success: "[&_[data-icon]]:text-success"`, `error: "[&_[data-icon]]:text-destructive"`, `warning: "[&_[data-icon]]:text-warning"` e `info: "[&_[data-icon]]:text-info"` (PADRAO-ALVO A12 e B2).
  - src/lib/mutationCache.ts:8: `if (mutation.options.onError) return;` -> `if (mutation.options.onError || mutation.options.meta?.avisoNaTela) return;` (PADRAO-ALVO A12).
  - src/lib/erroPermissao.ts: acrescentar no fim do arquivo a função abaixo (PADRAO-ALVO A12 e B4):

    ```ts
    export function mensagemLegivel(erro: unknown): string {
      const e = erro as Partial<PostgrestError> | null | undefined;
      const texto = typeof e?.message === "string" ? e.message : "";
      if (e?.code === "42501" || /row-level security/i.test(texto)) {
        return "Seu perfil não tem permissão para esta ação. Peça a um supervisor.";
      }
      if (/failed to fetch|networkerror|load failed/i.test(texto)) {
        return "Sem conexão com o servidor. Confira a internet e tente de novo.";
      }
      if (texto && (erro instanceof Error || e?.code === "P0001")) return texto;
      return "Tente de novo. Se continuar, avise um supervisor.";
    }
    ```

  - src/lib/mutationCache.ts:10: `error instanceof Error ? error.message : String(error)` -> `mensagemLegivel(error)`, com `import { mensagemLegivel } from "@/lib/erroPermissao";` (PADRAO-ALVO A12).
  - Acrescentar `meta: { avisoNaTela: true },` como primeira linha das opções de cada `useMutation` (PADRAO-ALVO A12): src/hooks/useTarefas.ts:41, :93, :101 e :111; src/features/inventory/hooks/useRegrasPontoPedido.ts:24 e :29; src/hooks/useCompras.ts:33, :37, :41 e :45; src/hooks/useRecuperacaoMateriais.ts:23; src/hooks/useVerificarPedidosParados.ts:7; src/hooks/useBackups.ts:17 e :22; src/hooks/useIpWhitelist.ts:10, :11 e :15; src/hooks/useMalhaEventos.ts:147, :162 e :177; src/features/analytics/hooks/useKPIsOperacionais/index.ts:63 e :101; src/hooks/useInventarioConfig.ts:85; src/features/analytics/hooks/useCurvaABC.ts:263; src/pages/orders/hooks/useGerarListaSeparacao.ts:10; src/hooks/useProdutos.ts:99.
  - src/hooks/useProdutos.ts:108 a :110: remover o `onError` de `bulkCreateProdutos`; o aviso fica em src/components/produtos/BulkImportDialog.tsx:68 (PADRAO-ALVO A12).
  - src/hooks/useTarefas.ts:58 e :106: remover as chamadas `toast(...)`; remover o import de `useToast` (:3) e `const { toast } = useToast();` (:15). O sucesso fica em src/hooks/useGestaoTarefasPage.ts:140 e :176 (PADRAO-ALVO A12).
  - src/hooks/useGestaoTarefasPage.ts:141 e :142: `catch {` com `toast.error("Erro ao criar tarefa")` -> `catch (erro) {` com `toast.error("Não foi possível criar a tarefa", { description: mensagemLegivel(erro) })` (PADRAO-ALVO A12).
  - src/hooks/useGestaoTarefasPage.ts:153, :169 e :178: -> `toast.error("Não foi possível iniciar a tarefa", { description: mensagemLegivel(erro) })`, `toast.error("Não foi possível mover a tarefa", { description: mensagemLegivel(erro) })` e `toast.error("Não foi possível concluir a tarefa", { description: mensagemLegivel(erro) })`, com o import de `mensagemLegivel` (PADRAO-ALVO A12).
  - src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:97 e :108: `toast.error(erro instanceof Error ? erro.message : String(erro))` -> `toast.error(mensagemLegivel(erro))`; src/pages/SetorConserto.tsx:140: `e instanceof Error ? e.message : "Não foi possível gravar o resultado"` -> `mensagemLegivel(e)`; importar a função nos dois (PADRAO-ALVO A12).
  - src/features/analytics/pages/KPIsPage.tsx:129 e :137 e src/pages/admin/AcessoIpPage.tsx:25: `catch {` -> `catch (erro) {`, e o `toast.error(...)` da linha seguinte ganha `{ description: mensagemLegivel(erro) }` como segundo argumento, com o import. Sem isso, calar o aviso geral esconderia o motivo da falha (PADRAO-ALVO A12).
  - src/features/inventory/pages/EstoquePage.tsx:157 e :158, src/pages/Posicoes.tsx:120 e :121 e src/features/quality/pages/TriagemPage.tsx:351 e :352: `catch (…) { toast.error(…) }` -> `catch { // o aviso de erro é do hook }`, com o comentário em linha própria (PADRAO-ALVO A12).
  - `src/components/common/__tests__/confirmacao-destrutiva.test.tsx`: manter os testes atuais e acrescentar dois: com `meta: { avisoNaTela: true }` o aviso geral não é chamado; com um objeto `{ code: "23505", message: "duplicate key" }` a descrição é "Tente de novo. Se continuar, avise um supervisor.".
  - `src/pages/__tests__/PosicoesLoteConfirmacao.test.tsx`: no caso "mostra a recusa do servidor em vez de mensagem generica", trocar a espera por `toastError` com o texto da recusa por duas: a janela fecha e `toastError` não é chamado. O motivo da recusa sai uma vez, no aviso de src/features/inventory/hooks/useEstoque.ts:100-107. O teste `src/features/inventory/__tests__/bulk-guards.test.ts` continua passando sem mudança.
- Arquivos: `src/components/ui/sonner.tsx`, `src/lib/mutationCache.ts`, `src/lib/erroPermissao.ts`, `src/hooks/useGestaoTarefasPage.ts`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx`, `src/pages/SetorConserto.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/pages/Posicoes.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/components/common/__tests__/confirmacao-destrutiva.test.tsx`, `src/hooks/useTarefas.ts`, `src/features/inventory/hooks/useRegrasPontoPedido.ts`, `src/hooks/useCompras.ts`, `src/hooks/useRecuperacaoMateriais.ts`, `src/hooks/useVerificarPedidosParados.ts`, `src/hooks/useBackups.ts`, `src/hooks/useIpWhitelist.ts`, `src/hooks/useMalhaEventos.ts`, `src/features/analytics/hooks/useKPIsOperacionais/index.ts`, `src/hooks/useInventarioConfig.ts`, `src/features/analytics/hooks/useCurvaABC.ts`, `src/pages/orders/hooks/useGerarListaSeparacao.ts`, `src/hooks/useProdutos.ts`, `src/features/analytics/pages/KPIsPage.tsx`, `src/pages/admin/AcessoIpPage.tsx`, `src/pages/__tests__/PosicoesLoteConfirmacao.test.tsx`
- Aceite:
  - Os 4 tipos de aviso têm cor no ícone.: `grep -F '[&_[data-icon]]:text-' src/components/ui/sonner.tsx | wc -l` → 4 (hoje 0)
  - As gravações com aviso na tela não disparam o aviso geral.: `grep -rnF 'avisoNaTela: true' src --include=*.ts --include=*.tsx --exclude-dir=__tests__ | wc -l` → 26 (hoje 0)
  - Tarefas não avisa sucesso duas vezes.: `grep -E 'toast\(' src/hooks/useTarefas.ts | wc -l` → 0 (hoje 2)
  - A tela de Posições não repete o aviso do hook.: `grep -hF 'Não foi possível atualizar as posições' src/pages/Posicoes.tsx | wc -l` → 0 (hoje 1)
  - O aviso geral e a regra de ponto de pedido não convertem objeto em texto.: `grep -hE 'String\((error|erro)\)' src/lib/mutationCache.ts src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx | wc -l` → 0 (hoje 3)
  - Criar e concluir uma tarefa: um aviso cada, com ícone verde. Sem internet, concluir uma tarefa: um aviso só, com ícone vermelho e a frase "Sem conexão com o servidor. Confira a internet e tente de novo.".
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

#### E124 — Dar um aviso, e só um, ao fim de cada ação

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Duas ações terminam sem dizer nada e quatro mostram o mesmo aviso duas vezes. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Ligar um agendamento passa a confirmar na tela. Criar um ciclo de contagem mostra um aviso só, não dois empilhados.
- Evidência: `src/hooks/useDesafiosDiarios.ts:183`, `src/pages/RelatoriosAgendados.tsx:118`, `src/features/inventory/pages/InventarioCiclico.tsx:81`, `src/components/inventario/NovoCicloDialog.tsx:87`, `src/pages/InventarioCicloDetalhe.tsx:153`, `src/hooks/useInventarioCiclico/index.ts:318` (2 ações sem aviso e 4 avisos em dobro)
- Mudança:
  - src/hooks/useDesafiosDiarios.ts:183 depois de `if (import.meta.env.DEV) console.error("Erro ao coletar recompensa:", error);` acrescentar `toast.error("Não foi possível coletar a recompensa. Tente de novo.");` (PADRAO-ALVO A12)
  - src/pages/RelatoriosAgendados.tsx:118 `reload();` -> `toast.success(ativo ? "Agendamento desligado" : "Agendamento ligado"); reload();` (PADRAO-ALVO A12)
  - src/features/inventory/pages/InventarioCiclico.tsx:81 `toast({ title: "Inventário Iniciado", description: "O ciclo de inventário foi iniciado" });` -> linha removida (o aviso fica em src/hooks/useInventarioCiclico/index.ts:159)
  - src/components/inventario/NovoCicloDialog.tsx:87 `toast({ title: "Sucesso", description: "Ciclo de inventário criado" });` -> linha removida (o aviso fica em src/hooks/useInventarioCiclico/index.ts:101)
  - src/pages/InventarioCicloDetalhe.tsx:153 `toast({ title: "Ciclo finalizado", description: "Inventario concluido com sucesso." });` -> linha removida (o aviso fica em src/hooks/useInventarioCiclico/index.ts:215)
  - src/pages/InventarioCicloDetalhe.tsx:119 `toast({ title: "Contagem registrada", description: `${qty} un. salvo.` });` -> linha removida; ficam os avisos de src/hooks/useInventarioCiclico/index.ts:318 e :350, que cobrem contagem nova e recontagem (PADRAO-ALVO A12)
- Arquivos: `src/hooks/useDesafiosDiarios.ts`, `src/pages/RelatoriosAgendados.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/components/inventario/NovoCicloDialog.tsx`, `src/pages/InventarioCicloDetalhe.tsx`
- Aceite:
  - Os 4 avisos repetidos saem: `grep -hE 'Inventário Iniciado|description: "Ciclo de inventário criado"|Inventario concluido com sucesso|un\. salvo' src/features/inventory/pages/InventarioCiclico.tsx src/components/inventario/NovoCicloDialog.tsx src/pages/InventarioCicloDetalhe.tsx | wc -l` → 0 (hoje 4)
  - Em 1366 px, criar um ciclo no Inventário cíclico mostra um único aviso; ligar um agendamento mostra "Agendamento ligado".
- Impacto: M · Esforço: P · Risco: B
- Depende de: E117, E123
- Status: [ ]

#### E125 — Manter os botões finais à vista nas janelas longas

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Cinco rodapés são montados à mão e não recebem o rodapé fixo das janelas. Em dois formulários o rodapé encosta no último campo. A escolha do tipo de movimento gasta uma linha inteira para cada opção. No Novo Recebimento, o erro pode ficar acima da parte visível e o botão parece não funcionar.
- Usuário percebe: Salvar, Registrar e Cancelar ficam sempre no pé da janela. Se faltar um dado no recebimento, a janela vai até o campo com problema.
- Evidência: `src/components/trocas-page/NovoRegistroDialog.tsx:111`, `src/components/trocas-page/NovoRegistroDialog.tsx:235`, `src/components/trocas-page/DetalheRegistroDialog.tsx:295`, `src/components/trocas-page/DetalheRegistroDialog.tsx:375`, `src/components/trocas-page/DetalheRegistroDialog.tsx:404`, `src/components/produtos/BulkImportDialog.tsx:136`, `src/components/movimentacao/MovimentacaoTipoSelector.tsx:22`, `src/components/movimentacao/MovimentacaoTipoSelector.tsx:28`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:206`, `src/features/receiving/components/NovoRecebimentoDialog.tsx:90`, `src/pages/orders/OrdersPage.tsx:452`, `src/components/kpis-page/KPIMetaDialog.tsx:134` (5 rodapés feitos à mão em 3 janelas (Novo registro, Detalhe da troca com 3 e Importar produtos), 2 rodapés colados ao último campo, 6 tipos de movimento em coluna única e 1 formulário que não leva ao erro)
- Mudança:
  - src/components/trocas-page/NovoRegistroDialog.tsx:235 e :245, src/components/trocas-page/DetalheRegistroDialog.tsx:375 e :380, src/components/trocas-page/DetalheRegistroDialog.tsx:404 e :412, src/components/produtos/BulkImportDialog.tsx:136 e :148: `<div className="flex justify-end gap-2">` … `</div>` -> `<DialogFooter>` … `</DialogFooter>`, com os mesmos botões; acrescentar `DialogFooter` ao import de `@/components/ui/dialog` nos 3 arquivos (PADRAO-ALVO A10).
  - src/components/trocas-page/DetalheRegistroDialog.tsx:295 e :320: `<div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">` (texto deixado pela E026) … `</div>` -> `<DialogFooter className="flex-row flex-wrap items-center justify-between sm:justify-between">` … `</DialogFooter>` (PADRAO-ALVO A10).
  - src/components/trocas-page/NovoRegistroDialog.tsx:111: `space-y-4 py-4` -> `space-y-4 pb-6` (PADRAO-ALVO A4).
  - src/pages/orders/OrdersPage.tsx:452 e src/components/kpis-page/KPIMetaDialog.tsx:134: `<DialogFooter>` -> `<DialogFooter className="mt-6">` (PADRAO-ALVO A4 e A10).
  - src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx:206: `flex gap-2` -> `flex gap-2 [&>button]:flex-1 sm:[&>button]:flex-none` (PADRAO-ALVO A8).
  - src/components/movimentacao/MovimentacaoTipoSelector.tsx:22: `space-y-2` -> `sm:grid-cols-2`; a base já é grade com `gap-2` (PADRAO-ALVO A4 e A5).
  - src/components/movimentacao/MovimentacaoTipoSelector.tsx:28: `flex cursor-pointer items-center` -> `flex min-h-11 cursor-pointer items-center`; `p-3` -> `px-3 py-2` (PADRAO-ALVO A8).
  - src/features/receiving/components/NovoRecebimentoDialog.tsx:90: logo depois de `setErrors(newErrors);` acrescentar `const primeiro = String(err.issues[0]?.path[0] ?? "");` e `document.getElementById(primeiro === "produto_id" ? "produto" : primeiro)?.focus();` (PADRAO-ALVO A11).
  - Nova Movimentação, Novo Romaneio e Novo Recebimento já usam `<DialogFooter>` e ficam fixos pela E062: não mexer no rodapé delas.
- Arquivos: `src/components/trocas-page/NovoRegistroDialog.tsx`, `src/components/trocas-page/DetalheRegistroDialog.tsx`, `src/components/produtos/BulkImportDialog.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/components/kpis-page/KPIMetaDialog.tsx`, `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx`, `src/components/movimentacao/MovimentacaoTipoSelector.tsx`, `src/features/receiving/components/NovoRecebimentoDialog.tsx`
- Aceite:
  - Não sobra rodapé montado à mão nas 3 janelas.: `grep -hF '<div className="flex justify-end gap-2">' src/components/trocas-page/NovoRegistroDialog.tsx src/components/trocas-page/DetalheRegistroDialog.tsx src/components/produtos/BulkImportDialog.tsx | wc -l` → 0 (hoje 4)
  - As 3 janelas usam o rodapé padrão (1, 3 e 1 vezes).: `grep -hE '<DialogFooter' src/components/trocas-page/NovoRegistroDialog.tsx src/components/trocas-page/DetalheRegistroDialog.tsx src/components/produtos/BulkImportDialog.tsx | wc -l` → 5 (hoje 0)
  - Novo Pedido e Meta de KPI têm folga acima dos botões.: `grep -hF '<DialogFooter className="mt-6">' src/pages/orders/OrdersPage.tsx src/components/kpis-page/KPIMetaDialog.tsx | wc -l` → 2 (hoje 0)
  - Os tipos de movimento usam 2 colunas a partir de 640 px.: `grep -F 'sm:grid-cols-2' src/components/movimentacao/MovimentacaoTipoSelector.tsx | wc -l` → 1 (hoje 0)
  - Em 375 x 667 e em 1366 x 768, abrir Nova Movimentação, Novo Romaneio, Novo registro, Detalhe da troca e Regra de ponto de pedido: os botões finais aparecem sem rolar e continuam no lugar ao rolar.
  - No Novo Recebimento, rolar até o fim e tocar em Criar Recebimento sem escolher produto: a janela volta ao campo Produto, com a borda de erro e o foco nele.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E026, E062
- Status: [ ]

### Onda 8 — Navegação e acessibilidade

#### E126 — Dar um título visível a todas as telas que hoje não têm

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: 40 arquivos de tela não têm título principal: quem abre no celular não vê o nome da tela, e o leitor de tela anuncia "PROMO", do menu.
- Usuário percebe: Toda tela passa a mostrar o próprio nome no topo, com o mesmo nome do menu.
- Evidência: `src/pages/admin/UsersPage.tsx:393`, `src/pages/AjustesEstoque.tsx:210`, `src/pages/Armazenamento.tsx:277`, `src/pages/Lotes.tsx:259`, `src/pages/Ondas.tsx:365`, `src/pages/Produtos.tsx:261`, `src/features/picking/pages/PickingPage.tsx:474`, `src/pages/putaway/PutawayPage.tsx:202`, `src/pages/Relatorios.tsx:406`, `src/features/analytics/pages/ABCAnalysisPage.tsx:72`, `src/features/inventory/pages/InventarioCiclico.tsx:116`, `src/components/layout/sidebar/SidebarHeader.tsx:46` (40 arquivos sem h1 e sem PageHeader (43 rotas medidas em 375 px))
- Mudança:
  - Primeiro filho da caixa da página, na linha seguinte à indicada: nada -> `<PageHeader title="NOME" className="pb-0" />` de `@/components/ui/page-header` (PADRAO-ALVO A2 e A9), com estes nomes: src/pages/admin/AcessoIpPage.tsx:34 "Acesso por IP" (`title={t("acessoIp.titulo")}`); src/pages/admin/AuditLogPage.tsx:138 "Auditoria"; src/pages/admin/AuditoriaCriticaPage.tsx:475 "Auditoria crítica"; src/pages/admin/CobrancasPage.tsx:46 "Cobranças" (`title={t("cobrancas.titulo")}`); src/pages/admin/SettingsPage.tsx:169 "Configurações do sistema"; src/pages/admin/MalhaEventosPage.tsx:46 "Malha de eventos" (`title={t("malhaEventos.titulo")}`); src/pages/admin/RolesPage.tsx:130 "Papéis"; src/pages/admin/UsersPage.tsx:393 "Usuários"; src/pages/admin/WebhookEventsPage.tsx:60 "Eventos de webhook" (`title={t("webhookEvents.titulo")}`); src/pages/AjustesEstoque.tsx:210 "Ajustes de estoque"; src/pages/Armazenamento.tsx:277 "Armazenamento"; src/pages/Configuracoes.tsx:159 "Configurações"; src/pages/RelatorioDivergencias.tsx:93 "Divergências"; src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx:33 "Estoque de segurança"; src/pages/Gamificacao.tsx:139 "Gamificação"; src/pages/Lotes.tsx:259 "Lotes"; src/pages/OcupacaoVisual.tsx:173 "Ocupação visual"; src/pages/Ondas.tsx:365 "Ondas"; src/features/picking/pages/PickingPage.tsx:474 "Picking"; src/pages/Posicoes.tsx:248 "Posições"; src/pages/Produtividade.tsx:84 "Produtividade"; src/pages/Produtos.tsx:261 "Produtos"; src/pages/putaway/PutawayPage.tsx:202 "Putaway"; src/pages/quality/QualityPage.tsx:153 "Qualidade"; src/pages/Relatorios.tsx:406 "Relatórios"; src/pages/Scanner.tsx:131 "Scanner"; src/pages/SetorConserto.tsx:153 "Setor de conserto"; src/features/quality/pages/DashboardTriador.tsx:191 "Painel do triador"; src/pages/TrocasDevolucoes.tsx:188 "Trocas e devoluções"
  - Telas que já têm o nome num `<h2>`: `<h2 className="...">TEXTO</h2>` -> `<h1 className="titulo-pagina">NOME</h1>` (PADRAO-ALVO A2): src/features/analytics/pages/ABCAnalysisPage.tsx:72 "Curva ABC"; src/pages/Etiquetas.tsx:282 "Etiquetas"; src/pages/RelatorioFornecedores.tsx:76 "Qualidade de fornecedores"; src/pages/Hub.tsx:88 "Hub de operações"; src/features/inventory/pages/InventarioCiclico.tsx:116 "Inventário cíclico"; src/pages/orders/OrdersPage.tsx:199 "Pedidos"; src/pages/Rastreabilidade.tsx:93 "Rastreabilidade"; src/pages/GestaoTarefas.tsx:152 "Tarefas"; src/pages/DashboardTrocas.tsx:101 "Painel de trocas"
  - src/pages/Etiquetas.tsx:283 o ícone Tag sai de dentro do título
  - Frases que hoje ficam soltas no topo viram `description` do PageHeader e saem da linha antiga: src/pages/admin/AcessoIpPage.tsx:35, src/pages/admin/CobrancasPage.tsx:47, src/pages/admin/MalhaEventosPage.tsx:48, src/pages/admin/WebhookEventsPage.tsx:61, src/pages/admin/RolesPage.tsx:132 (nas quatro primeiras, o mesmo `t()` da descrição que já está lá). Em src/pages/admin/MalhaEventosPage.tsx:47 e src/pages/admin/RolesPage.tsx:131 a caixa que tinha frase e botões fica só com os botões: `justify-between` -> `justify-end` em MalhaEventosPage e `sm:justify-between` -> `sm:justify-end` em RolesPage, como a E011 deixa
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:672 `<h2 className="flex items-center gap-2 text-lg font-bold">` -> `<h1 className="titulo-pagina">` e o fechamento da linha 675 vira `</h1>`; o texto "Lote: {recebimento.numero_lote}" fica (é tela de detalhe, PADRAO-ALVO A2)
  - src/features/quality/pages/FormularioTriagem.tsx:626, primeiro filho da caixa: nada -> `<h1 className="sr-only">Formulário de triagem</h1>`; o cabeçalho visível com o lote é da E069
  - src/features/picking/pages/PickingPage.tsx:253 (tarefa aberta), primeiro filho da caixa: nada -> `<h1 className="sr-only">Separar {activeTask.produto_nome}</h1>`; o destaque visível é da E073
  - src/features/quality/pages/DashboardTriador.tsx:229 `<h2 className="text-2xl font-bold">` -> `<p className="titulo-secao">` (o nome da pessoa deixa de ser o maior título da tela, PADRAO-ALVO A2)
  - src/components/layout/sidebar/SidebarHeader.tsx:46 `<h1 className=...>PROMO</h1>` -> `<p className=...>PROMO</p>`, mesmas classes (um h1 por tela, PADRAO-ALVO A2)
- Arquivos: `src/pages/admin/AcessoIpPage.tsx`, `src/pages/admin/AuditLogPage.tsx`, `src/pages/admin/AuditoriaCriticaPage.tsx`, `src/pages/admin/CobrancasPage.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/pages/admin/MalhaEventosPage.tsx`, `src/pages/admin/RolesPage.tsx`, `src/pages/admin/UsersPage.tsx`, `src/pages/admin/WebhookEventsPage.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/Armazenamento.tsx`, `src/pages/Configuracoes.tsx`, `src/pages/RelatorioDivergencias.tsx`, `src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx`, `src/pages/Gamificacao.tsx`, `src/pages/Lotes.tsx`, `src/pages/OcupacaoVisual.tsx`, `src/pages/Ondas.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/pages/Posicoes.tsx`, `src/pages/Produtividade.tsx`, `src/pages/Produtos.tsx`, `src/pages/putaway/PutawayPage.tsx`, `src/pages/quality/QualityPage.tsx`, `src/pages/Relatorios.tsx`, `src/pages/Scanner.tsx`, `src/pages/SetorConserto.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/features/analytics/pages/ABCAnalysisPage.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/Hub.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/pages/Rastreabilidade.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/DashboardTrocas.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/components/layout/sidebar/SidebarHeader.tsx`
- Aceite:
  - Nenhum desses arquivos fica sem título: `grep -LE '<h1|<PageHeader' src/pages/admin/AcessoIpPage.tsx src/pages/admin/AuditLogPage.tsx src/pages/admin/AuditoriaCriticaPage.tsx src/pages/admin/CobrancasPage.tsx src/pages/admin/SettingsPage.tsx src/pages/admin/MalhaEventosPage.tsx src/pages/admin/RolesPage.tsx src/pages/admin/UsersPage.tsx src/pages/admin/WebhookEventsPage.tsx src/pages/AjustesEstoque.tsx src/pages/Armazenamento.tsx src/pages/Configuracoes.tsx src/pages/RelatorioDivergencias.tsx src/features/inventory/components/seguranca/EstoqueSegurancaPanel.tsx src/pages/Gamificacao.tsx src/pages/Lotes.tsx src/pages/OcupacaoVisual.tsx src/pages/Ondas.tsx src/features/picking/pages/PickingPage.tsx src/pages/Posicoes.tsx src/pages/Produtividade.tsx src/pages/Produtos.tsx src/pages/putaway/PutawayPage.tsx src/pages/quality/QualityPage.tsx src/pages/Relatorios.tsx src/pages/Scanner.tsx src/pages/SetorConserto.tsx src/features/quality/pages/DashboardTriador.tsx src/pages/TrocasDevolucoes.tsx src/features/analytics/pages/ABCAnalysisPage.tsx src/pages/Etiquetas.tsx src/pages/RelatorioFornecedores.tsx src/pages/Hub.tsx src/features/inventory/pages/InventarioCiclico.tsx src/pages/orders/OrdersPage.tsx src/pages/Rastreabilidade.tsx src/pages/GestaoTarefas.tsx src/pages/DashboardTrocas.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx src/features/quality/pages/FormularioTriagem.tsx | wc -l` → 0 (hoje 40)
  - O logo do menu deixa de ser título: `grep -hE '<h1' src/components/layout/sidebar/SidebarHeader.tsx | wc -l` → 0 (hoje 1)
  - Em 375 e 1366 px, com o menu aberto, cada uma das telas mostra um único título de página e ele aparece sem rolar.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E009, E010, E028, E041, E044, E069, E073
- Status: [ ]

#### E127 — Usar o mesmo nome no menu, no título, na trilha e na aba

- Onda: 8 Navegação e acessibilidade
- Tipo: Padronização
- Problema: O nome de cada tela vem de quatro listas diferentes: Movimentações aparece como Movimentar, Movimentação, Fluxo de Movimentações e Histórico Operacional.
- Usuário percebe: O nome que você clica no menu é o mesmo que aparece no topo da tela, no caminho e na aba do navegador.
- Evidência: `src/components/layout/sidebar/sidebarNavData.ts:123`, `src/components/layout/sidebar/sidebarNavData.ts:198`, `src/lib/navigation/breadcrumbLabels.ts:19`, `src/lib/rotuloRota.ts:11`, `src/config/menu.ts:23`, `src/pages/inventory/StockMovementsPage.tsx:141`, `src/pages/inventory/StockMovementsPage.tsx:146`, `src/pages/KanbanPipeline.tsx:37`, `src/features/quality/pages/DashboardTriador.tsx:190`, `src/pages/admin/RolesPage.tsx:128`, `src/i18n/locales/pt-BR.json:1074` (58 de 82 rotas com ao menos um nome diferente; 19 rotas sem nome na trilha)
- Mudança:
  - src/lib/navigation/breadcrumbLabels.ts, valores de `routeLabels`: "/dashboard-realtime": "Tempo Real" -> "Tempo real"; "/monitor": "Monitor Live" -> "Monitor operacional"; "/inspecoes-qualidade": "Inspeções de Qualidade" -> "Inspeções de qualidade"; "/kanban": "Kanban Pipeline" -> "Kanban de materiais"; "/movimentacao": "Movimentação" -> "Movimentações"; "/conferencia": "Conferência" -> "Conferência de recebimento"; "/inventario": "Inventário Cíclico" -> "Inventário cíclico"; "/tarefas": "Gestão Tarefas" -> "Tarefas"; "/kpis-operacionais": "KPIs Operacionais" -> "KPIs operacionais"; "/etiquetas": "Etiquetas QR" -> "Etiquetas"; "/fornecedores": "Qualidade Fornec." -> "Qualidade de fornecedores"; "/fornecedores-avancado": "Fornecedores Score" -> "Ranking de fornecedores"; "/pedidos-compra": "Pedidos de Compra" -> "Pedidos de compra"; "/trocas": "Trocas/Devoluções" -> "Trocas e devoluções"; "/trocas-dashboard": "Dashboard Trocas" -> "Painel de trocas"; "/relatorios-agendados": "Relatórios Agendados" -> "Relatórios agendados"; "/enderecamento": "Endereçamento Auto" -> "Endereçamento automático"; "/previsao-demanda": "Previsão Demanda" -> "Previsão de demanda"; "/modo-offline": "Modo Offline" -> "Modo offline"; "/ocupacao": "Ocupação Visual" -> "Ocupação visual"; "/perfil": "Meu Perfil" -> "Meu perfil"; "/admin/configuracoes": "Config Admin" -> "Configurações do sistema"; "/admin/automacoes": "Automações" -> "Automações do sistema" (PADRAO-ALVO B4)
  - src/lib/navigation/breadcrumbLabels.ts, rotas que faltam em `routeLabels` e hoje mostram o endereço cru na trilha: nada -> "/hub": "Hub de operações"; "/ajustes": "Ajustes de estoque"; "/estoque/seguranca": "Estoque de segurança"; "/triador": "Painel do triador"; "/setor-conserto": "Setor de conserto"; "/dashboard-gerencial": "Painel multiarmazém"; "/inventory": "Inventário geral"; "/inventory/movements": "Movimentações"; "/formulario-triagem": "Formulário de triagem"; "/admin/api": "Portal de APIs"; "/admin/auditoria-critica": "Auditoria crítica"; "/admin/backups": "Backups"; "/admin/circuit-breakers": "Proteção contra falhas"; "/admin/eventos": "Malha de eventos"; "/admin/funcionalidades": "Funcionalidades"; "/admin/saude-backend": "Saúde do backend"; "/admin/simulacao": "Simulador de carga"; "/admin/telemetria": "Telemetria"; "/admin/webhook-events": "Eventos de webhook" (PADRAO-ALVO B4)
  - src/components/layout/sidebar/sidebarNavData.ts: em todo item com `path`, `label: "TEXTO"` -> `label: routeLabels["O MESMO PATH"]`, com `import { routeLabels } from "@/lib/navigation/breadcrumbLabels"`. Assim "Receber" vira Recebimento, "Movimentar" vira Movimentações e "Logística Kanban" vira Kanban de materiais (PADRAO-ALVO B4)
  - src/components/layout/sidebar/sidebarNavData.ts:257 `label: "Analytics"` -> `label: "Análises"` (nome de grupo, sem rota)
  - src/lib/rotuloRota.ts:11: antes de procurar em `menuItems`, `const doMapa = routeLabels[pathname]; if (doMapa) return doMapa;` (a aba passa a usar a mesma lista do menu, PADRAO-ALVO B4)
  - src/config/menu.ts: em cada item, `name: "TEXTO"` -> `name: routeLabels["O MESMO PATH"]`
  - Atributo `title` de AppLayout, SEO, BasePageTemplate e PageHeader (PADRAO-ALVO B4): src/pages/AlertasInteligentes.tsx:203, :207 "Alertas Inteligentes" -> "Alertas"; src/features/inventory/pages/InventoryPage.tsx:36 "Centro de Inventário" -> "Inventário geral"; src/features/picking/pages/PickingPage.tsx:248 "Executando Picking" -> "Picking"; src/features/picking/pages/PickingPage.tsx:472 "Lista de Picking" -> "Picking"; src/features/quality/pages/DashboardTriador.tsx:181, :190 "Meu Dashboard" -> "Painel do triador"; src/pages/DashboardTrocas.tsx:88 "Dashboard Trocas" -> "Painel de trocas"; src/pages/DashboardTrocas.tsx:97 "Dashboard Trocas/Devoluções" -> "Painel de trocas"; src/pages/Etiquetas.tsx:278 "Etiquetas QR Code" -> "Etiquetas"; src/pages/GestaoTarefas.tsx:125, :133, :144, :148 "Gestão de Tarefas" -> "Tarefas"; src/pages/Hub.tsx:79, :81 "Hub de Integração" -> "Hub de operações"; src/pages/OcupacaoVisual.tsx:142, :153, :172 "Mapa Visual – Portapaletes" -> "Ocupação visual"; src/pages/Ondas.tsx:315, :327, :359, :363 "Ondas de Separação" -> "Ondas"; src/pages/Posicoes.tsx:188, :198, :219, :224 "Posições de Estoque" -> "Posições"; src/pages/RelatorioDivergencias.tsx:68, :78, :92 "Relatório de Divergências" -> "Divergências"; src/pages/RelatorioFornecedores.tsx:64, :73 "Relatório Fornecedores" -> "Qualidade de fornecedores"; src/pages/Romaneios.tsx:369 "Romaneios de Entrega" -> "Romaneios"; src/pages/Scanner.tsx:130 "Centro de Captura" -> "Scanner"; src/pages/admin/AuditLogPage.tsx:136 "Logs de Auditoria" -> "Auditoria"; src/pages/admin/RolesPage.tsx:113, :128 "Níveis de Acesso" -> "Papéis"; src/pages/admin/SettingsPage.tsx:158, :167 "Configurações do Sistema" -> "Configurações do sistema"; src/pages/help/HelpPage.tsx:47, :49 "Central de Ajuda" -> "Ajuda"; src/pages/inventory/StockMovementsPage.tsx:141 "Histórico Operacional" -> "Movimentações"; src/pages/orders/OrdersPage.tsx:194 "Gestão de Pedidos" -> "Pedidos"; src/pages/putaway/PutawayPage.tsx:72 "Executando Putaway" -> "Putaway"; src/pages/putaway/PutawayPage.tsx:200 "Lista de Putaway" -> "Putaway"; src/features/analytics/pages/OperationalMonitorPage.tsx:369 "Dashboard Operacional" -> "Monitor operacional"; src/pages/KanbanPipeline.tsx:29 "Kanban Pipeline" -> "Kanban de materiais"; src/pages/Dashboard.tsx:76, :105, :111 "Dashboard Analítico" -> "Dashboard"; src/features/dashboard/pages/DashboardPage.tsx:131 "Painel Principal" -> "Início"; src/features/quality/pages/TriagemPage.tsx:391 "Triagem Operacional" -> "Triagem"; src/features/quality/pages/TriagemPage.tsx:397 "Controle de Qualidade" -> "Triagem"; src/pages/admin/SimulationPage.tsx:166 "Simulador de Stress" -> "Simulador de carga"; src/features/analytics/pages/KPIsPage.tsx:214 "KPIs Operacionais" -> "KPIs operacionais"; src/features/inventory/pages/InventarioCiclico.tsx:96, :107, :111 "Inventário Cíclico" -> "Inventário cíclico"; src/pages/AjustesEstoque.tsx:195, :199 "Ajustes de Estoque" -> "Ajustes de estoque"; src/pages/SetorConserto.tsx:147, :149 "Setor de Conserto" -> "Setor de conserto"; src/pages/TrocasDevolucoes.tsx:172, :177 "Trocas e Devoluções" -> "Trocas e devoluções"; src/pages/admin/AuditoriaCriticaPage.tsx:473 "Auditoria Crítica" -> "Auditoria crítica"; src/pages/ModoOffline.tsx:178, :183 "Modo Offline" -> "Modo offline"; src/pages/profile/ProfilePage.tsx:276 "Meu Perfil" -> "Meu perfil"; src/pages/admin/BackendHealthPage.tsx:184 "Saúde do Backend" -> "Saúde do backend"
  - Texto do título na tela (h1), sem o emoji, que é da E147 (PADRAO-ALVO B4): src/features/analytics/pages/DemandForecastPage.tsx:307 "Previsão de Demanda" -> "Previsão de demanda"; src/features/analytics/pages/KPIsPage.tsx:224 "KPIs Operacionais" -> "KPIs operacionais"; src/features/analytics/pages/OperationalMonitorPage.tsx:210 "Monitor Operacional" -> "Monitor operacional"; src/features/analytics/pages/RealtimeDashboardPage.tsx:267 "Dashboard Tempo Real" -> "Tempo real"; src/features/inventory/pages/InventoryPage.tsx:41 "Controle de Inventário" -> "Inventário geral"; src/pages/AlertasInteligentes.tsx:211 "Central de Alertas" -> "Alertas"; src/pages/AprovacaoMovimentacoes.tsx:118 "Aprovação de Movimentações" -> "Aprovações"; src/pages/EndereçamentoAutomatico.tsx:203 "Endereçamento Automático" -> "Endereçamento automático"; src/pages/FornecedoresAvancado.tsx:129 "Painel de Fornecedores" -> "Ranking de fornecedores"; src/pages/Governanca.tsx:18 "Governança & Responsabilização" -> "Governança"; src/pages/IntegracaoTransportadoras.tsx:241 "Integração Transportadoras" -> "Transportadoras"; src/pages/KanbanPipeline.tsx:37 "Pipeline de Materiais" -> "Kanban de materiais"; src/pages/RelatoriosAgendados.tsx:179 "Relatórios Agendados" -> "Relatórios agendados"; src/pages/Romaneios.tsx:378 "Romaneios de Entrega" -> "Romaneios"; src/pages/Seguranca.tsx:27 "Central de Segurança" -> "Segurança"; src/pages/admin/AdminTelemetriaPage.tsx:374 "Telemetria de Queries" -> "Telemetria"; src/pages/admin/ApiPortalPage.tsx:91 "Portal da API" -> "Portal de APIs"; src/pages/admin/CircuitBreakersPage.tsx:51 "Circuit Breakers" -> "Proteção contra falhas"; src/pages/notifications/NotificationsPage.tsx:209 "Central de Notificações" -> "Notificações"; src/pages/inventory/StockMovementsPage.tsx:146 "Fluxo de Movimentações" -> "Movimentações"
  - src/i18n/locales/pt-BR.json:1074 `"titulo": "Gerenciamento de Usuários"` -> `"titulo": "Usuários"`; na mesma leva, `dashboard.multiWarehouse.title` e `seoTitle` -> "Painel multiarmazém", `estoqueSeguranca.titulo` -> "Estoque de segurança", `compras.titulo` -> "Pedidos de compra", `qualidade.titulo` -> "Qualidade"
  - Testes que esperam o nome antigo (PADRAO-ALVO B4): `src/lib/__tests__/rotuloRota.test.ts:8` "Movimentação" -> "Movimentações"; :13 "Estoque" -> "Estoque de segurança"; :17 "Relatorios agendados" -> "Relatórios agendados"; :22 "" -> "Início"; tests/e2e/basic-flow.spec.ts:66 `/romaneios de entrega|erro ao carregar romaneios/i` -> `/^romaneios$|erro ao carregar romaneios/i`
- Arquivos: `src/lib/navigation/breadcrumbLabels.ts`, `src/components/layout/sidebar/sidebarNavData.ts`, `src/lib/rotuloRota.ts`, `src/config/menu.ts`, `src/pages/AlertasInteligentes.tsx`, `src/features/inventory/pages/InventoryPage.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/DashboardTrocas.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/Hub.tsx`, `src/pages/OcupacaoVisual.tsx`, `src/pages/Ondas.tsx`, `src/pages/Posicoes.tsx`, `src/pages/RelatorioDivergencias.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/Romaneios.tsx`, `src/pages/Scanner.tsx`, `src/pages/admin/AuditLogPage.tsx`, `src/pages/admin/RolesPage.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/pages/help/HelpPage.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/pages/putaway/PutawayPage.tsx`, `src/features/analytics/pages/OperationalMonitorPage.tsx`, `src/pages/KanbanPipeline.tsx`, `src/pages/Dashboard.tsx`, `src/features/dashboard/pages/DashboardPage.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/pages/admin/SimulationPage.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/SetorConserto.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/pages/admin/AuditoriaCriticaPage.tsx`, `src/pages/ModoOffline.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/pages/admin/BackendHealthPage.tsx`, `src/features/analytics/pages/DemandForecastPage.tsx`, `src/features/analytics/pages/RealtimeDashboardPage.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/FornecedoresAvancado.tsx`, `src/pages/Governanca.tsx`, `src/pages/IntegracaoTransportadoras.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/Seguranca.tsx`, `src/pages/admin/AdminTelemetriaPage.tsx`, `src/pages/admin/ApiPortalPage.tsx`, `src/pages/admin/CircuitBreakersPage.tsx`, `src/pages/notifications/NotificationsPage.tsx`, `src/i18n/locales/pt-BR.json`, `src/lib/__tests__/rotuloRota.test.ts`, `tests/e2e/basic-flow.spec.ts`
- Aceite:
  - Os nomes antigos saem do menu e da trilha: `grep -hE '"(Receber|Movimentar|Monitor\ Live|Logística\ Kanban|Dashboard\ Multi\-Filial|Endereçamento\ Auto|Qualidade\ Fornec\.|Fornecedores\ Score|Dashboard\ Trocas|Relat\.\ Agendados|Previsão\ Demanda|Gestão\ Tarefas|Etiquetas\ QR|Config\ Admin|Simulador\ de\ Stress|Trocas/Devoluções|Recebimento\ e\ Conferência|Movimentações\ de\ Estoque|Kanban\ Pipeline)"' src/components/layout/sidebar/sidebarNavData.ts src/lib/navigation/breadcrumbLabels.ts | wc -l` → 0 (hoje 31)
  - Os títulos antigos saem das telas: `grep -rhE 'title="(Ajustes de Estoque|Alertas Inteligentes|Auditoria Crítica|Central de Ajuda|Centro de Captura|Centro de Inventário|Configurações do Sistema|Controle de Qualidade|Dashboard Analítico|Dashboard Operacional|Dashboard Trocas|Dashboard Trocas/Devoluções|Etiquetas QR Code|Executando Picking|Executando Putaway|Gestão de Pedidos|Gestão de Tarefas|Histórico Operacional|Hub de Integração|Inventário Cíclico|KPIs Operacionais|Kanban Pipeline|Lista de Picking|Lista de Putaway|Logs de Auditoria|Mapa Visual – Portapaletes|Meu Dashboard|Meu Perfil|Modo Offline|Níveis de Acesso|Ondas de Separação|Painel Principal|Posições de Estoque|Relatório Fornecedores|Relatório de Divergências|Romaneios de Entrega|Saúde do Backend|Setor de Conserto|Simulador de Stress|Triagem Operacional|Trocas e Devoluções)"' src/features/analytics/pages/KPIsPage.tsx src/features/analytics/pages/OperationalMonitorPage.tsx src/features/dashboard/pages/DashboardPage.tsx src/features/inventory/pages/InventarioCiclico.tsx src/features/inventory/pages/InventoryPage.tsx src/features/picking/pages/PickingPage.tsx src/features/quality/pages/DashboardTriador.tsx src/features/quality/pages/TriagemPage.tsx src/pages/AjustesEstoque.tsx src/pages/AlertasInteligentes.tsx src/pages/Dashboard.tsx src/pages/DashboardTrocas.tsx src/pages/Etiquetas.tsx src/pages/GestaoTarefas.tsx src/pages/Hub.tsx src/pages/KanbanPipeline.tsx src/pages/ModoOffline.tsx src/pages/OcupacaoVisual.tsx src/pages/Ondas.tsx src/pages/Posicoes.tsx src/pages/RelatorioDivergencias.tsx src/pages/RelatorioFornecedores.tsx src/pages/Romaneios.tsx src/pages/Scanner.tsx src/pages/SetorConserto.tsx src/pages/TrocasDevolucoes.tsx src/pages/admin/AuditLogPage.tsx src/pages/admin/AuditoriaCriticaPage.tsx src/pages/admin/BackendHealthPage.tsx src/pages/admin/RolesPage.tsx src/pages/admin/SettingsPage.tsx src/pages/admin/SimulationPage.tsx src/pages/help/HelpPage.tsx src/pages/inventory/StockMovementsPage.tsx src/pages/orders/OrdersPage.tsx src/pages/profile/ProfilePage.tsx src/pages/putaway/PutawayPage.tsx | wc -l` → 0 (hoje 69)
  - Em 1366 px, em Movimentações, Kanban de materiais e Papéis, menu, título, trilha e aba do navegador mostram o mesmo texto.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E009, E075, E099, E110, E111, E126
- Status: [ ]

#### E128 — Guardar a aba escolhida no endereço da página

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Ao atualizar a página, voltar ou mandar o link, a tela sempre abre na primeira aba. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Se você está em Tarefas, na aba Dashboard, e atualiza a página, continua na mesma aba. Dá para mandar o link direto da aba.
- Evidência: `src/pages/admin/SettingsPage.tsx:170`, `src/pages/AprovacaoMovimentacoes.tsx:43`, `src/features/inventory/pages/EstoquePage.tsx:162`, `src/pages/GestaoTarefas.tsx:85`, `src/pages/TrocasDevolucoes.tsx:49`, `src/features/analytics/pages/KPIsPage.tsx:369`, `src/features/inventory/pages/InventarioCiclico.tsx:26`, `src/pages/Relatorios.tsx:92`, `src/features/quality/pages/DashboardTriador.tsx:76`, `src/pages/Seguranca.tsx:34`, `src/pages/Governanca.tsx:28`, `src/pages/notifications/NotificationsPage.tsx:343` (26 telas com abas que se perdem ao atualizar)
- Mudança:
  - src/hooks/useAbaNaUrl.ts (novo): `export function useAbaNaUrl<T extends string>(padrao: T, validas: readonly T[], chave = "aba") { const [params, setParams] = useSearchParams(); const lida = params.get(chave) as T | null; const aba = lida && validas.includes(lida) ? lida : padrao; const setAba = (v: string) => setParams((p) => { const n = new URLSearchParams(p); if (v === padrao) n.delete(chave); else n.set(chave, v); return n; }, { replace: true }); return [aba, setAba] as const; }`, com `useSearchParams` de react-router-dom
  - src/pages/admin/AuditoriaCriticaPage.tsx:465 `const [tab, setTab] = useState("acoes");` -> `const [tab, setTab] = useAbaNaUrl("acoes", ["acoes", "estoque", "xp"]);`
  - src/pages/AprovacaoMovimentacoes.tsx:43 `const [tab, setTab] = useState("pendente");` -> `const [tab, setTab] = useAbaNaUrl("pendente", ["pendente", "em_analise", "aprovada", "rejeitada", "cancelada"]);`
  - src/features/analytics/pages/ABCAnalysisPage.tsx:25 `const [tab, setTab] = useState("analise");` -> `const [tab, setTab] = useAbaNaUrl("analise", ["analise", "produtos", "acoes"]);`
  - src/features/inventory/pages/EstoquePage.tsx:162 `const [activeTab, setActiveTab] = useState("mapa");` -> `const [activeTab, setActiveTab] = useAbaNaUrl("mapa", ["mapa", "boxes", "lista"]);`
  - src/pages/RelatorioFornecedores.tsx:28 `const [tab, setTab] = useState("visao-geral");` -> `const [tab, setTab] = useAbaNaUrl("visao-geral", ["visao-geral", "ranking", "criticos", "painel"]);`
  - src/pages/ImportExport.tsx:15 `const [activeTab, setActiveTab] = useState("import");` -> `const [activeTab, setActiveTab] = useAbaNaUrl("import", ["import", "export"]);`
  - src/features/inventory/pages/InventarioCiclico.tsx:26 `const [tab, setTab] = useState("ciclos");` -> `const [tab, setTab] = useAbaNaUrl("ciclos", ["ciclos", "dashboard", "config"]);`
  - src/pages/Produtividade.tsx:19 `const [tab, setTab] = useState("visao-geral");` -> `const [tab, setTab] = useAbaNaUrl("visao-geral", ["visao-geral", "ranking", "detalhes"]);`
  - src/pages/Rastreabilidade.tsx:28 `const [tab, setTab] = useState("timeline");` -> `const [tab, setTab] = useAbaNaUrl("timeline", ["timeline", "busca"]);`
  - src/pages/Relatorios.tsx:92 `const [reportTab, setReportTab] = useState("movimentacoes");` -> `const [reportTab, setReportTab] = useAbaNaUrl("movimentacoes", ["movimentacoes", "estoque"]);`
  - src/pages/GestaoTarefas.tsx:85 `const [tab, setTab] = useState("kanban");` -> `const [tab, setTab] = useAbaNaUrl("kanban", ["kanban", "tarefas", "dashboard"]);`
  - src/pages/IntegracaoTransportadoras.tsx:73 `const [tab, setTab] = useState("rastrear");` -> `const [tab, setTab] = useAbaNaUrl("rastrear", ["rastrear", "romaneios", "cotar"]);`
  - src/features/quality/pages/DashboardTriador.tsx:76 `const [tab, setTab] = useState("hoje");` -> `const [tab, setTab] = useAbaNaUrl("hoje", ["hoje", "conquistas", "desafios", "ranking"]);`
  - src/pages/TrocasDevolucoes.tsx:49 `const [activeTab, setActiveTab] = useState("pendentes");` -> `const [activeTab, setActiveTab] = useAbaNaUrl("pendentes", ["pendentes", "em_andamento", "concluidos", "todos"]);`
  - src/pages/Gamificacao.tsx:60 `const [tab, setTab] = useState("visao-geral");` -> `const [tab, setTab] = useAbaNaUrl("visao-geral", ["visao-geral", "desafios", "conquistas", "ranking", "loja"]);`
  - src/pages/admin/SettingsPage.tsx:170 `defaultValue="geral"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("geral", ["geral", "wms", "notificacoes", "seguranca", "avancado"]);`
  - src/pages/admin/MalhaEventosPage.tsx:69 `defaultValue="saude"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("saude", ["saude", "saidas", "entradas"]);`
  - src/pages/AlertasInteligentes.tsx:252 `defaultValue="historico"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("historico", ["historico", "config"]);`
  - src/components/dashboard/DashboardCharts.tsx:53 `defaultValue="ocupacao"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("ocupacao", ["ocupacao", "movimentacoes", "distribuicao"]);`
  - src/pages/RelatorioDivergencias.tsx:113 `defaultValue="visao-geral"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("visao-geral", ["visao-geral", "fornecedores", "detalhes"]);`
  - src/pages/Governanca.tsx:28 `defaultValue="custodia"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("custodia", ["custodia", "checkpoints", "ocorrencias"]);`
  - src/features/analytics/pages/KPIsPage.tsx:369 `defaultValue="evolucao"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("evolucao", ["evolucao", "triagem", "picking", "metas"]);`
  - src/pages/PedidosCompra.tsx:68 `defaultValue="pedidos"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("pedidos", ["pedidos", "fornecedores"]);`
  - src/pages/Seguranca.tsx:34 `defaultValue="overview"` -> `value={aba} onValueChange={setAba}`; no componente, `const [aba, setAba] = useAbaNaUrl("overview", ["overview", "sessions", "devices", "mfa", "access", "alerts"]);`
  - src/pages/Etiquetas.tsx:98 `const [fonte, setFonte] = useState<FonteData>("lotes");` -> `const [fonte, setFonte] = useAbaNaUrl<FonteData>("lotes", ["lotes", "entregas"]);`
  - src/pages/notifications/NotificationsPage.tsx: o `useState<FiltroStatus>` do `filtro` -> `useAbaNaUrl<FiltroStatus>(valor inicial atual, ["todas", "nao_lidas", "lidas"], "filtro")`; as abas das linhas 299 e 343 usam o mesmo estado
  - Os outros parâmetros da URL (produto em Rastreabilidade, filtros do Estoque) continuam: o hook copia os que já existem
  - Testes que montam a tela sem endereço passam a envolver a tela em `<MemoryRouter>` de react-router-dom, porque `useSearchParams` precisa dele: `src/pages/__tests__/RelatorioFornecedores.test.tsx` (:95 e :106), `src/pages/__tests__/PedidosCompra.test.tsx` (:27), `src/pages/__tests__/AlertasInteligentesPapel.test.tsx` (:95) e `src/pages/__tests__/GestaoTarefasDistribuicao.test.tsx` (:138 a :192, sete montagens)
- Arquivos: `src/hooks/useAbaNaUrl.ts` (novo), `src/pages/admin/AuditoriaCriticaPage.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/features/analytics/pages/ABCAnalysisPage.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/ImportExport.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/pages/Produtividade.tsx`, `src/pages/Rastreabilidade.tsx`, `src/pages/Relatorios.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/IntegracaoTransportadoras.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/TrocasDevolucoes.tsx`, `src/pages/Gamificacao.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/pages/admin/MalhaEventosPage.tsx`, `src/pages/AlertasInteligentes.tsx`, `src/components/dashboard/DashboardCharts.tsx`, `src/pages/RelatorioDivergencias.tsx`, `src/pages/Governanca.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/pages/PedidosCompra.tsx`, `src/pages/Seguranca.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/notifications/NotificationsPage.tsx`, `src/pages/__tests__/RelatorioFornecedores.test.tsx`, `src/pages/__tests__/PedidosCompra.test.tsx`, `src/pages/__tests__/AlertasInteligentesPapel.test.tsx`, `src/pages/__tests__/GestaoTarefasDistribuicao.test.tsx`
- Aceite:
  - Todas as telas com abas usam o endereço: `grep -L 'useAbaNaUrl' src/pages/admin/AuditoriaCriticaPage.tsx src/pages/AprovacaoMovimentacoes.tsx src/features/analytics/pages/ABCAnalysisPage.tsx src/features/inventory/pages/EstoquePage.tsx src/pages/RelatorioFornecedores.tsx src/pages/ImportExport.tsx src/features/inventory/pages/InventarioCiclico.tsx src/pages/Produtividade.tsx src/pages/Rastreabilidade.tsx src/pages/Relatorios.tsx src/pages/GestaoTarefas.tsx src/pages/IntegracaoTransportadoras.tsx src/features/quality/pages/DashboardTriador.tsx src/pages/TrocasDevolucoes.tsx src/pages/Gamificacao.tsx src/pages/admin/SettingsPage.tsx src/pages/admin/MalhaEventosPage.tsx src/pages/AlertasInteligentes.tsx src/components/dashboard/DashboardCharts.tsx src/pages/RelatorioDivergencias.tsx src/pages/Governanca.tsx src/features/analytics/pages/KPIsPage.tsx src/pages/PedidosCompra.tsx src/pages/Seguranca.tsx src/pages/Etiquetas.tsx src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 26)
  - Em 1366 px, abrir Ranking no Painel do triador, atualizar a página e continuar em Ranking; Voltar do navegador sai da tela em um toque só.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E013
- Status: [ ]

#### E129 — Dar nome aos botões que só têm ícone

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Botões só com ícone não dizem o que fazem: o X de remover foto e o de apagar uma busca recente não têm nome, e no menu recolhido nenhum item tem nome para o leitor de tela. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Ao passar o mouse, o botão diz o que faz: Remover foto, Remover marcação, Buscar produto. O leitor de tela diz o mesmo nome.
- Evidência: `src/features/quality/components/FotosLoteObrigatorias.tsx:209`, `src/components/common/GlobalSearchDialog.tsx:211`, `src/components/layout/sidebar/SidebarNavButton.tsx:115`, `src/features/quality/components/formulario/VisualDefectTagging.tsx:100`, `src/components/rastreabilidade/BuscaProdutoTab.tsx:49` (4 botões só com ícone sem nome, mais os itens do menu recolhido)
- Mudança:
  - Botão só com ícone ganha `aria-label` e `title` com o verbo da ação; o ícone ganha `aria-hidden="true"` (PADRAO-ALVO A8)
  - src/features/quality/components/FotosLoteObrigatorias.tsx:209 `<button` -> `<button type="button" aria-label="Remover foto" title="Remover foto"`; src/features/quality/components/formulario/VisualDefectTagging.tsx:100 `<button` -> `<button type="button" aria-label="Remover marcação" title="Remover marcação"`; src/components/common/GlobalSearchDialog.tsx:211 `<button` -> `<button type="button" aria-label={`Tirar ${term} das buscas recentes`} title={`Tirar ${term} das buscas recentes`}`
  - src/components/rastreabilidade/BuscaProdutoTab.tsx:49 `<Button onClick={handleBuscarProduto} disabled={buscando}>` -> `<Button onClick={handleBuscarProduto} disabled={buscando} aria-label="Buscar produto" title="Buscar produto">`
  - src/components/layout/sidebar/SidebarNavButton.tsx:121 (menu recolhido) `aria-current={isActive ? "page" : undefined}` -> `aria-current={isActive ? "page" : undefined} aria-label={item.label}`
  - Iniciar e Concluir em Tarefas são da E078; as setas da paginação em Triagem são da E061; o botão de limpar a busca é da E054; os de pedido de senha, passeio inicial e aviso de instalação são da E051; os da barra de ocupação são da E052; os de integridade do volume são da E069
- Arquivos: `src/features/quality/components/FotosLoteObrigatorias.tsx`, `src/features/quality/components/formulario/VisualDefectTagging.tsx`, `src/components/common/GlobalSearchDialog.tsx`, `src/components/rastreabilidade/BuscaProdutoTab.tsx`, `src/components/layout/sidebar/SidebarNavButton.tsx`
- Aceite:
  - Nenhum botão só com ícone fica sem nome nesses arquivos: `node -e 'const fs=require("fs");let n=0;for(const f of process.argv.slice(1)){const s=fs.readFileSync(f,"utf8").replace(/=>/g,"");for(const m of s.matchAll(/<(Button|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)){if(/aria-label/.test(m[2]))continue;const t=m[3].replace(/<[^>]*>/g,"");if(!/[".]|t\(/.test(t)&&t.replace(/\{[^{}]*\}/g,"").replace(/[^A-Za-zÀ-ú]/g,"").length<2)n++}}console.log(n)' src/components/security/PasswordResetApproval.tsx src/components/ocupacao/OcupacaoToolbar.tsx src/features/quality/components/FotosLoteObrigatorias.tsx src/features/quality/components/formulario/VisualDefectTagging.tsx src/components/common/GlobalSearchDialog.tsx src/components/common/OnboardingTour.tsx src/components/pwa/InstallPrompt.tsx src/components/rastreabilidade/BuscaProdutoTab.tsx` → 0 (hoje 11)
  - Os itens do menu recolhido têm nome: `grep -o 'aria-label={item.label}' src/components/layout/sidebar/SidebarNavButton.tsx | wc -l` → 1 (hoje 0)
  - Em 1366 px, com o menu recolhido, Tab percorre os itens e o leitor de tela anuncia o nome de cada um.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E051, E054, E061, E076, E078
- Status: [ ]

#### E130 — Mostrar o nome de cada campo mesmo depois de digitar

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em Clientes, Armazéns, Categorias, Usuários e Governança o nome do campo é só o texto cinza de dentro, que some quando se digita.
- Usuário percebe: Cada campo tem o nome escrito em cima e ele não some. Dá para conferir o que foi digitado antes de salvar.
- Evidência: `src/pages/customers/CustomersPage.tsx:229`, `src/pages/customers/CustomersPage.tsx:235`, `src/pages/warehouses/WarehousesPage.tsx:300`, `src/pages/categories/CategoriesPage.tsx:235`, `src/pages/admin/UsersPage.tsx:578`, `src/pages/admin/UsersPage.tsx:597`, `src/components/governanca/OcorrenciasTab.tsx:138`, `src/components/governanca/OcorrenciasTab.tsx:237`, `src/components/governanca/CustodiaTab.tsx:85`, `src/components/governanca/CheckpointsTab.tsx:95`, `src/components/compras/PedidoCompraDialog.tsx:98`, `src/pages/EndereçamentoAutomatico.tsx:241` (40 campos em 7 formulários, mais 9 em outros 4 arquivos, sem nome visível)
- Mudança:
  - Modelo para cada campo: `<Input placeholder="X" aria-label="X" ... />` -> `<div className="space-y-2"><Label htmlFor="ID">X</Label><Input id="ID" ... /></div>`; `placeholder` igual ao rótulo sai, `aria-label` sai, e `className="col-span-2"` ou `"sm:col-span-2"` do campo passa para a `div`. Label de `@/components/ui/label`. Obrigatório leva ` *` no fim (PADRAO-ALVO A11)
  - src/pages/customers/CustomersPage.tsx: :229 "Nome \*"; :235 "CPF ou CNPJ"; :241 "E-mail"; :248 "Telefone"; :254 "Endereço"; :261 "Cidade"; :267 "UF"; :280 "CEP". ID = `cliente-` + nome do campo no `form`; a grade de uma coluna no celular já vem da E107
  - src/pages/warehouses/WarehousesPage.tsx: :263 "Código"; :269 "Nome"; :275 "Endereço"; :282 "Cidade"; :287 "Estado (UF)"; :301 "CEP"; :309 "Capacidade em kg" (linha do nome do campo). ID = `armazem-` + nome do campo no `form`; exemplo de formato fica só no CEP: `placeholder="00000-000"`
  - src/pages/categories/CategoriesPage.tsx: :235 "Nome \*"; :241 "Cor"; :248 "Descrição"; :255 "Ícone". ID = `categoria-` + nome do campo
  - src/pages/admin/UsersPage.tsx: :551 "Papel"; :578 "Nome \*"; :584 "E-mail \*"; :597 "Papel"; :620 "Nome \*"; :628 "E-mail \*". ID = `usuario-papel`, `convite-nome`, `convite-email`, `convite-papel`, `edicao-nome`, `edicao-email`; no Select o `id` vai no SelectTrigger
  - src/components/governanca/OcorrenciasTab.tsx: :113 "Tipo de ocorrência"; :127 "Zona onde detectou"; :138 "Quantidade"; :146 "Valor do prejuízo (R$)"; :237 "Parecer da investigação"; :243 "Ação corretiva recomendada". ID = `ocorrencia-` + campo
  - src/components/governanca/CustodiaTab.tsx: :85 "Código do operador que recebe"; :96 "Zona de origem"; :113 "Zona de destino"; :127 "Quantidade"; :135 "Motivo (opcional)". ID = `custodia-` + campo
  - src/components/governanca/CheckpointsTab.tsx: :72 "Zona"; :87 "Tipo de checkpoint"; :95 "Quantidade"; :103 "Observações (opcional)". ID = `checkpoint-` + campo
  - src/components/compras/PedidoCompraDialog.tsx:67 `<Label>` -> `<Label htmlFor="po-fornecedor">` e :69 `<SelectTrigger ` -> `<SelectTrigger id="po-fornecedor" `; na linha 95, depois da legenda, acrescentar `<div className="grid grid-cols-[1fr_5rem_6rem_auto] gap-2 text-xs font-medium text-muted-foreground" aria-hidden="true"><span>{t("compras.form.sku")}</span><span>{t("compras.form.quantidade")}</span><span>{t("compras.form.preco")}</span><span className="w-10" /></div>`; o `aria-label` das linhas 99, 105 e 112 fica (PADRAO-ALVO A11)
  - src/features/quality/components/formulario/GruposReprovacaoCard.tsx:59, :70, :85 e :100: cada campo ganha acima `<span className="text-xs font-medium text-muted-foreground" aria-hidden="true">` com `t("triagemConclusao.grupos.quantidade")`, `.motivo`, `.destino` e `.foto`, dentro de `<div className="space-y-2">`; o `aria-label` fica (PADRAO-ALVO A11); o Button de remover o grupo ganha `className="self-end"`, para continuar na linha dos campos
  - src/pages/EndereçamentoAutomatico.tsx:241 `<label className="mb-1 block text-xs font-semibold text-muted-foreground">` -> `<Label htmlFor="enderecamento-quantidade" className="mb-1 block text-xs font-semibold text-muted-foreground">`, igual aos rótulos ao lado; :244 `<input type="number"` -> `<Input id="enderecamento-quantidade" type="number"`, sem as classes da linha 249
  - src/pages/AssistenteIA.tsx:322 `<textarea` -> `<textarea aria-label="Pergunta para o assistente"` (campo de conversa: nome só para o leitor de tela)
- Arquivos: `src/pages/customers/CustomersPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/admin/UsersPage.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/components/governanca/CustodiaTab.tsx`, `src/components/governanca/CheckpointsTab.tsx`, `src/components/compras/PedidoCompraDialog.tsx`, `src/features/quality/components/formulario/GruposReprovacaoCard.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/AssistenteIA.tsx`
- Aceite:
  - Os 7 formulários usam rótulo visível: `grep -L '<Label' src/pages/customers/CustomersPage.tsx src/pages/warehouses/WarehousesPage.tsx src/pages/categories/CategoriesPage.tsx src/pages/admin/UsersPage.tsx src/components/governanca/OcorrenciasTab.tsx src/components/governanca/CustodiaTab.tsx src/components/governanca/CheckpointsTab.tsx | wc -l` → 0 (hoje 7)
  - Em 375 px, Novo cliente mostra um campo por linha, cada um com o nome em cima; preencher Telefone não apaga o nome do campo.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E031, E092, E107
- Status: [ ]

#### E131 — Abrir pelo teclado os cards que hoje só abrem com clique

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Mais de 20 cards e linhas reagem ao clique, mas o Tab passa direto por eles e o Enter não faz nada. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Quem usa teclado consegue abrir lote, posição, produto e notificação. O card selecionado ganha um contorno.
- Evidência: `src/pages/Posicoes.tsx:440`, `src/components/kanban/LoteCard.tsx:36`, `src/components/produtos/ProductGrid.tsx:67`, `src/features/receiving/pages/RecebimentoPage.tsx:426`, `src/features/dashboard/components/IndexKPIs.tsx:70`, `src/features/dashboard/components/IndexHero.tsx:114`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx:12`, `src/pages/notifications/NotificationsPage.tsx:445`, `src/components/notifications/NotificationCenter.tsx:56`, `src/pages/Etiquetas.tsx:369`, `src/components/armazenamento/SugestaoCard.tsx:48`, `src/components/armazenamento/WarehouseVisualMap.tsx:106` (23 cards e linhas clicáveis sem teclado em 20 arquivos)
- Mudança:
  - src/lib/clicavel.ts (novo): `export function clicavel(acao: () => void) { return { role: "button" as const, tabIndex: 0, onClick: acao, onKeyDown: (e: React.KeyboardEvent) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); acao(); } } }; }`, com `import type React from "react"` (mesmo comportamento de EstoqueVirtualList.tsx:80 a :94)
  - Em cada elemento que recebe `clicavel(...)` ou vira `<button>` abaixo, acrescentar às classes `focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden` (PADRAO-ALVO A8). Nos cards que já têm outro botão ou caixa de seleção dentro (LoteCard, NotificationCenter, RecebimentoPage, Etiquetas, Posicoes e NotificationsPage) o card não pode virar botão: ele mantém o `onClick` do mouse, o nome do item vira `<button type="button" data-abrir className="max-w-full truncate text-left focus-visible:outline-hidden" onClick={(e) => { e.stopPropagation(); ACAO; }}>` e o card ganha `has-[[data-abrir]:focus-visible]:ring-2 has-[[data-abrir]:focus-visible]:ring-ring`
  - src/components/armazenamento/SugestaoCard.tsx:48 `onClick={() => onSelect(melhorSugestao)}` -> `{...clicavel(() => onSelect(melhorSugestao))} aria-label={`Escolher a posição ${melhorSugestao.codigo}`} aria-pressed={posicaoSelecionada?.id === melhorSugestao.id}`
  - src/components/armazenamento/SugestaoCard.tsx:93 `onClick={() => onSelect(pos)}` -> `{...clicavel(() => onSelect(pos))} aria-label={`Escolher a posição ${pos.codigo}`} aria-pressed={posicaoSelecionada?.id === pos.id}`
  - src/components/armazenamento/WarehouseVisualMap.tsx:106 `<div` -> `<button type="button" aria-disabled={!disponivel}`; src/components/armazenamento/WarehouseVisualMap.tsx:107 `onClick={() => disponivel && onSelect(p)}` -> `onClick={() => disponivel && onSelect(p)} aria-label={`Posição ${p.codigo}`} aria-pressed={isSelecionada}`; o fechamento vira `</button>` e a `div` do ponto de sugestão vira `span`; com `disabled` a dica da posição ocupada deixaria de abrir
  - src/components/dashboard/DynamicAIInsights.tsx:119 `onClick={handleNext}` -> removido; :111 `<div className="group relative">` -> `<div {...clicavel(handleNext)} className="group relative rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">`, sem `aria-label`: o nome vem do texto do aviso. O cartão de dentro é recriado a cada aviso e perderia o foco
  - src/components/dashboard/SystemHealthHUD.tsx:41 `onClick={() => setIsExpanded(!isExpanded)}` -> `{...clicavel(() => setIsExpanded(!isExpanded))} aria-label="Saúde do sistema" aria-expanded={isExpanded}`
  - src/components/data/VirtualizedTable.tsx:78 `onClick={() => onRowClick?.(item)}` -> `{...(onRowClick ? { ...clicavel(() => onRowClick(item)), role: "row" } : {})}`, para manter o `role="row"` posto pela E021, sem `aria-label`: o nome vem do texto da linha
  - src/components/filters/SavedFiltersDropdown.tsx:110 `<DropdownMenuItem key={filter.id} className="flex items-center justify-between p-2">` -> o mesmo com `onSelect={() => handleApply(filter.filters, filter.id)}`; src/components/filters/SavedFiltersDropdown.tsx:113 `onClick={() => handleApply(filter.filters, filter.id)}` -> `sem onClick`
  - src/components/kanban/LoteCard.tsx:41 `{lote.numero_lote}` -> dentro do `<button data-abrir>` do modelo acima, com `ACAO` = `onLoteClick(lote)`
  - src/components/notifications/NotificationCenter.tsx:66 `{notification.title}` -> dentro do `<button data-abrir>` do modelo, com `ACAO` = `markAsRead(notification.id)`
  - src/components/produtos/ProductGrid.tsx:67 `onClick={() => onSelect(produto)}` -> `{...clicavel(() => onSelect(produto))} aria-label={`Abrir ${produto.nome}`}`
  - src/components/trocas/RegistroCard.tsx:56 `onClick={onView}` -> `{...clicavel(() => onView())} aria-label={`Abrir a troca do pedido ${registro.pedido}`}`
  - src/components/wms/SerialNumber.tsx:54 `onClick={onClick}` -> `{...(onClick ? clicavel(() => onClick()) : {})}`
  - src/features/dashboard/components/IndexHero.tsx:114 `<div` -> `<button type="button" aria-label="Abrir a busca"`; src/features/dashboard/components/IndexHero.tsx:116 `className="group relative cursor-pointer"` -> `className="group relative w-full cursor-pointer text-left"`; o fechamento vira `</button>` e as `div` de dentro viram `span` com `block` ou `flex`
  - src/features/dashboard/components/IndexKPIs.tsx:70 `onClick={() => onNavigate(item.path)}` -> `{...clicavel(() => onNavigate(item.path))} aria-label={`${item.label}: ${item.value}. Abrir`}`
  - src/features/inventory/components/inventory-page/InventoryActionCards.tsx:12 `onClick={() => navigate("/inventario")}` -> `{...clicavel(() => navigate("/inventario"))} aria-label="Abrir Inventário cíclico"`
  - src/features/inventory/components/inventory-page/InventoryActionCards.tsx:40 `onClick={() => navigate("/inventory/movements")}` -> `{...clicavel(() => navigate("/inventory/movements"))} aria-label="Abrir Movimentações"`
  - src/features/receiving/components/ImportarNFDialog.tsx:195 `onClick={() => fileInputRef.current?.click()}` -> `{...clicavel(() => fileInputRef.current?.click())} aria-label="Escolher o arquivo XML da nota"`
  - src/features/receiving/pages/RecebimentoPage.tsx, `<h3>` do card: `{item.produto?.nome || item.produto_id}` -> com `podeRegistrar`, dentro do `<button data-abrir>` do modelo, com `ACAO` = o mesmo código do `onClick` da linha 426; sem `podeRegistrar`, o texto fica como está
  - src/pages/Etiquetas.tsx, lista de lotes (:369) `{lote.produto_nome || "Produto"}` -> dentro do `<button data-abrir>` do modelo, com `ACAO` = `setPreviewId(lote.id)`; lista de entregas (:395) `{ent.cliente}` -> dentro do `<button data-abrir>` do modelo, com `ACAO` = `setPreviewId(ent.id)`
  - src/pages/Posicoes.tsx, card da linha 440: `{pos.codigo}` de `<p className="font-medium">` -> dentro do `<button data-abrir>` do modelo, com `aria-label={`Abrir a posição ${pos.codigo}`}` e `ACAO` = `setSelectedPosicao(pos)`
  - src/pages/notifications/NotificationsPage.tsx, card da linha 445: `{item.titulo}` do `<h3>` -> dentro do `<button data-abrir>` do modelo, com `aria-expanded={expandida}` e `ACAO` = `onToggle()`
  - src/pages/Scanner.tsx:393 `onClick={() => item.result && handleNavigate(item.result)}` -> `{...(item.result ? clicavel(() => handleNavigate(item.result)) : {})}`
  - Fora desta etapa: a marcação de defeito sobre a foto (VisualDefectTagging.tsx:66, precisa de ponto na tela), os itens com caixa de seleção (TriagemListItem.tsx, E068, e InventarioCiclico.tsx:172, E086) e os cards de movimento (MovimentacaoTipoSelector.tsx:25, o botão redondo de dentro já aceita teclado)
- Arquivos: `src/lib/clicavel.ts` (novo), `src/components/armazenamento/SugestaoCard.tsx`, `src/components/armazenamento/WarehouseVisualMap.tsx`, `src/components/dashboard/DynamicAIInsights.tsx`, `src/components/dashboard/SystemHealthHUD.tsx`, `src/components/data/VirtualizedTable.tsx`, `src/components/filters/SavedFiltersDropdown.tsx`, `src/components/kanban/LoteCard.tsx`, `src/components/notifications/NotificationCenter.tsx`, `src/components/produtos/ProductGrid.tsx`, `src/components/trocas/RegistroCard.tsx`, `src/components/wms/SerialNumber.tsx`, `src/features/dashboard/components/IndexHero.tsx`, `src/features/dashboard/components/IndexKPIs.tsx`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx`, `src/features/receiving/components/ImportarNFDialog.tsx`, `src/features/receiving/pages/RecebimentoPage.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/Posicoes.tsx`, `src/pages/notifications/NotificationsPage.tsx`, `src/pages/Scanner.tsx`
- Aceite:
  - Os 11 arquivos de card simples usam o ajudante de teclado: `grep -L 'clicavel(' src/components/armazenamento/SugestaoCard.tsx src/components/dashboard/DynamicAIInsights.tsx src/components/dashboard/SystemHealthHUD.tsx src/components/data/VirtualizedTable.tsx src/components/produtos/ProductGrid.tsx src/components/trocas/RegistroCard.tsx src/components/wms/SerialNumber.tsx src/features/dashboard/components/IndexKPIs.tsx src/features/inventory/components/inventory-page/InventoryActionCards.tsx src/features/receiving/components/ImportarNFDialog.tsx src/pages/Scanner.tsx | wc -l` → 0 (hoje 11)
  - Os 6 arquivos de card com outro botão dentro têm o nome do item como botão: `grep -L 'data-abrir' src/components/kanban/LoteCard.tsx src/components/notifications/NotificationCenter.tsx src/features/receiving/pages/RecebimentoPage.tsx src/pages/Etiquetas.tsx src/pages/Posicoes.tsx src/pages/notifications/NotificationsPage.tsx | wc -l` → 0 (hoje 6)
  - Em 1366 px, em Posições, Tab chega ao código da posição, o card ganha contorno, Enter abre o detalhe e Esc devolve o foco ao mesmo código.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E021, E055, E068, E086
- Status: [ ]

#### E132 — Deixar à vista as ações que só aparecem com o mouse

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em 9 telas o botão de abrir, remover ou encerrar fica invisível até o mouse passar por cima; no celular e no coletor não existe mouse.
- Usuário percebe: Os botões de abrir, remover e dispensar ficam sempre à vista, também no celular.
- Evidência: `src/components/common/GlobalSearchDialog.tsx:216`, `src/components/notifications/NotificationCenter.tsx:79`, `src/components/kanban/LoteCard.tsx:51`, `src/features/quality/components/FotosLoteObrigatorias.tsx:211`, `src/pages/profile/ProfilePage.tsx:516`, `src/pages/ModoOffline.tsx:356`, `src/features/quality/components/formulario/VisualDefectTagging.tsx:101`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx:147`, `src/pages/inventory/StockMovementsPage.tsx:427` (9 ações escondidas em 9 arquivos)
- Mudança:
  - Ação que só aparece com o mouse em cima passa a ficar sempre visível (PADRAO-ALVO A8). Nas linhas abaixo as classes de esconder saem e entra `text-muted-foreground hover:text-foreground`. A E049 já terá trocado `h-6 w-6` por `h-8 w-8` nos `<Button>`; aqui só mudam as classes citadas. O alvo de toque é da E139
  - src/components/common/GlobalSearchDialog.tsx:216 `opacity-0 transition-all group-hover:opacity-100` -> `text-muted-foreground hover:text-foreground`
  - src/components/notifications/NotificationCenter.tsx:79 `opacity-0 transition-opacity group-hover:opacity-100` -> `text-muted-foreground hover:text-foreground`
  - src/components/kanban/LoteCard.tsx:51 `opacity-0 group-hover:opacity-100` -> `text-muted-foreground hover:text-foreground`
  - src/features/quality/components/FotosLoteObrigatorias.tsx:211 `opacity-0 transition-opacity group-hover:opacity-100` -> `transition-colors` (continua vermelho)
  - src/pages/profile/ProfilePage.tsx:516 `opacity-0 transition-all group-hover:opacity-100` -> `transition-colors` (continua vermelho)
  - src/pages/ModoOffline.tsx:356 `opacity-0 transition-opacity group-hover:opacity-100` -> `transition-colors`
  - src/features/quality/components/formulario/VisualDefectTagging.tsx:101 `opacity-0 transition-opacity group-hover/point:opacity-100` -> `transition-colors hover:bg-muted`
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx:147 `opacity-0 transition-opacity group-hover/item:opacity-100` -> `text-muted-foreground hover:text-foreground`
  - src/pages/inventory/StockMovementsPage.tsx:427 `opacity-0 transition-opacity group-hover/item:opacity-100` -> `text-muted-foreground hover:text-foreground`
  - Enfeites que aparecem com o mouse (IndexHero.tsx:118, DashboardKPIs.tsx:191, EstoqueStatsCards.tsx:68) não são ação e ficam como estão; a seta de IndexAtividade.tsx:173 é da E067; o botão sem ação de ExpedicaoTimeline.tsx:143 sai na E089
- Arquivos: `src/components/common/GlobalSearchDialog.tsx`, `src/components/notifications/NotificationCenter.tsx`, `src/components/kanban/LoteCard.tsx`, `src/features/quality/components/FotosLoteObrigatorias.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/pages/ModoOffline.tsx`, `src/features/quality/components/formulario/VisualDefectTagging.tsx`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx`, `src/pages/inventory/StockMovementsPage.tsx`
- Aceite:
  - Nenhuma ação depende do mouse: `grep -hE 'opacity-0[^"]*group-hover[^"]*:opacity-100' src/components/common/GlobalSearchDialog.tsx src/components/notifications/NotificationCenter.tsx src/components/kanban/LoteCard.tsx src/features/quality/components/FotosLoteObrigatorias.tsx src/pages/profile/ProfilePage.tsx src/pages/ModoOffline.tsx src/features/quality/components/formulario/VisualDefectTagging.tsx src/features/inventory/components/inventory-page/InventorySessionList.tsx src/pages/inventory/StockMovementsPage.tsx | wc -l` → 0 (hoje 9)
  - Em 375 px, em Movimentações e no Kanban de materiais, o botão de abrir detalhes aparece sem tocar na linha.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E067, E086, E088
- Status: [ ]

#### E133 — Prender as barras de seleção abaixo do cabeçalho e da trilha

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: As barras "3 selecionados" grudam no topo da janela, onde o cabeçalho de 64 px e a trilha logo abaixo dele cobrem os botões delas. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Ao rolar a lista com itens marcados, a barra com as ações continua inteira, logo abaixo da trilha.
- Evidência: `src/features/quality/pages/TriagemPage.tsx:465`, `src/features/quality/pages/TriagemPage.tsx:748`, `src/pages/Posicoes.tsx:253`, `src/components/organisms/layout/Header.tsx:53`, `src/components/common/Breadcrumbs.tsx:64` (3 barras presas em 0 ou 16 px, com cabeçalho e trilha ocupando os primeiros 125 px)
- Mudança:
  - A E036 já terá trocado `z-20`, `z-30` e `z-10` destas linhas por `z-fixo`; aqui muda só a distância do topo. O cabeçalho ocupa 64 px e a trilha, presa em `top-16` (src/components/common/Breadcrumbs.tsx:64), vai até perto de 125 px: a barra gruda em 128 px (PADRAO-ALVO A7)
  - src/features/quality/pages/TriagemPage.tsx:465 `sticky top-0` -> `sticky top-32` (PADRAO-ALVO A7)
  - src/features/quality/pages/TriagemPage.tsx:748 `sticky top-4` -> `sticky top-36` (PADRAO-ALVO A7)
  - src/pages/Posicoes.tsx:253 `sticky top-0` -> `sticky top-32` (PADRAO-ALVO A7)
  - O fundo dessas barras é translúcido e deixa a lista aparecer por baixo: src/features/quality/pages/TriagemPage.tsx:465 `bg-primary/10` -> `bg-card`; src/pages/Posicoes.tsx:253 `bg-primary/10` -> `bg-card`; src/features/quality/pages/TriagemPage.tsx:748 `bg-primary/5` -> `bg-card` (a borda laranja fica, PADRAO-ALVO B1)
  - A barra do Inventário cíclico (SelectionToolbar.tsx) não entra: a E086 apaga o arquivo
- Arquivos: `src/features/quality/pages/TriagemPage.tsx`, `src/pages/Posicoes.tsx`
- Aceite:
  - Nenhuma barra gruda atrás do cabeçalho: `grep -hE 'sticky top-(0|4) ' src/features/quality/pages/TriagemPage.tsx src/pages/Posicoes.tsx | wc -l` → 0 (hoje 3)
  - As 3 barras grudam abaixo da trilha: `grep -hE 'sticky top-(32|36) ' src/features/quality/pages/TriagemPage.tsx src/pages/Posicoes.tsx | wc -l` → 3 (hoje 0)
  - Em 375 e 1366 px, marcar uma posição em Posições, rolar 800 px e ver a barra inteira abaixo do cabeçalho e da trilha, com os botões clicáveis.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E002, E036, E086, E101
- Status: [ ]

#### E134 — Devolver o foco ao botão que abriu a janela

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Quando a janela é aberta por um botão comum, sem o gatilho do componente, o fechamento joga o foco para o começo da página. Quem usa teclado ou leitor de tela perde o lugar e refaz o caminho.
- Usuário percebe: Ao fechar uma janela com Esc, Cancelar ou o X, a seleção volta ao botão que a abriu, e a pessoa continua de onde parou.
- Evidência: `src/components/ui/dialog.tsx:36`, `src/components/ui/sheet.tsx:61`, `src/components/ui/alert-dialog.tsx:34`, `src/components/trocas-page/DetalheRegistroDialog.tsx:130`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:118`, `src/features/receiving/components/NovoRecebimentoDialog.tsx:141` (45 arquivos vivos abrem janela sem gatilho próprio; nenhum trata a volta do foco. A correção fica em 3 componentes base e 1 arquivo novo)
- Mudança:
  - src/components/ui/useDevolverFoco.ts (novo), com este conteúdo (PADRAO-ALVO A10):

    ```ts
    import * as React from "react";

    type Origem = React.MutableRefObject<HTMLElement | null>;

    function CapturaOrigem({ origem }: { origem: Origem }) {
      React.useState(() => {
        const ativo = document.activeElement;
        const menu = ativo?.closest('[role="menu"]');
        origem.current = (
          menu ? document.getElementById(menu.getAttribute("aria-labelledby") ?? "") : ativo
        ) as HTMLElement | null;
        return null;
      });
      return null;
    }

    export function useDevolverFoco(aoFechar?: (evento: Event) => void) {
      const origem = React.useRef<HTMLElement | null>(null);
      const onCloseAutoFocus = (evento: Event) => {
        aoFechar?.(evento);
        if (evento.defaultPrevented) return;
        const alvo = origem.current;
        if (!alvo || alvo === document.body || !alvo.isConnected) return;
        evento.preventDefault();
        alvo.focus();
      };
      return { captura: React.createElement(CapturaOrigem, { origem }), onCloseAutoFocus };
    }
    ```

  - src/components/ui/dialog.tsx:33: acrescentar `onCloseAutoFocus` às props lidas de `DialogContent` e trocar o corpo `=> ( … )` por `=> { const foco = useDevolverFoco(onCloseAutoFocus); return ( … ); }` (PADRAO-ALVO A10).
  - src/components/ui/dialog.tsx:42 e :44: depois de `{...props}` acrescentar `onCloseAutoFocus={foco.onCloseAutoFocus}`; como primeiro filho de `<DialogPrimitive.Content>` acrescentar `{foco.captura}` (PADRAO-ALVO A10).
  - src/components/ui/sheet.tsx:58, :61 e :62: a mesma mudança em `SheetContent`, com `{foco.captura}` como primeiro filho de `<SheetPrimitive.Content>` (PADRAO-ALVO A10).
  - src/components/ui/alert-dialog.tsx:31, :34 e :41: a mesma mudança em `AlertDialogContent`; `children` passa a ser lido das props, `<AlertDialogPrimitive.Content … />` vira `<AlertDialogPrimitive.Content …>{foco.captura}{children}</AlertDialogPrimitive.Content>` (PADRAO-ALVO A10).
  - Não mexer nas telas que abrem as janelas. O detalhe da posição do estoque é da E135.
  - `src/components/ui/__tests__/devolver-foco.test.tsx` (novo): um teste para Dialog e um para AlertDialog abertos por estado, com um campo `autoFocus` dentro; Esc fecha e `document.activeElement` é o botão que abriu.
- Arquivos: `src/components/ui/useDevolverFoco.ts` (novo), `src/components/ui/__tests__/devolver-foco.test.tsx` (novo), `src/components/ui/dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/ui/alert-dialog.tsx`
- Aceite:
  - Os 3 componentes base devolvem o foco.: `grep -lF 'useDevolverFoco(' src/components/ui/dialog.tsx src/components/ui/sheet.tsx src/components/ui/alert-dialog.tsx | wc -l` → 3 (hoje 0)
  - Os 3 componentes base registram quem abriu.: `grep -hF '{foco.captura}' src/components/ui/dialog.tsx src/components/ui/sheet.tsx src/components/ui/alert-dialog.tsx | wc -l` → 3 (hoje 0)
  - Só com o teclado: abrir o detalhe de uma troca e de um romaneio pela lista e fechar com Esc. O contorno de foco volta ao mesmo botão.
  - Abrir uma janela por um item do menu de três pontos e fechar com Esc: o foco volta ao botão de três pontos.
  - Janela com gatilho próprio (Novo Recebimento) continua devolvendo o foco ao botão Novo.
- Impacto: M · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E135 — Fazer o detalhe da posição se comportar como as outras janelas

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: O detalhe da posição é uma janela feita à mão: Esc não fecha, o Tab foge para a tela de trás e o leitor de tela não sabe que abriu uma janela. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: A janela da posição fecha com Esc, fica igual às outras e, ao fechar, você volta para o mesmo card.
- Evidência: `src/features/inventory/components/PosicaoDetalhesDialog.tsx:42`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:43`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:47`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:50`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:57`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:63`, `src/features/inventory/components/PosicaoDetalhesDialog.tsx:75` (1 janela de tela cheia feita à mão)
- Mudança:
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx:41 a :56 `<AnimatePresence><motion.div className="fixed inset-0 z-50 ..." onClick={onClose}><motion.div className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-card sm:max-w-lg sm:rounded-2xl" ...>` -> `<Dialog open onOpenChange={(aberto) => { if (!aberto) onClose(); }}><DialogContent aria-describedby={undefined}>`; os fechamentos do fim do arquivo viram `</DialogContent></Dialog>` (PADRAO-ALVO A10)
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx:57 a :78 cabeçalho `sticky` -> `<DialogHeader><DialogTitle>{position.codigo}</DialogTitle>`, com o `<Badge>` da linha 64 logo abaixo do título, e `</DialogHeader>`. O tipo já aparece no primeiro cartão do corpo e não se repete (PADRAO-ALVO A10)
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx:59 a :61 (quadrado com o ícone MapPin) -> removido (PADRAO-ALVO A10)
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx:75 a :77 `<Button aria-label="Fechar" ...><X /></Button>` -> removido: o Dialog já traz o botão de fechar
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx:80 `<div className="space-y-4 p-4">` -> `<div className="space-y-4">` (o Dialog já dá a margem, PADRAO-ALVO A4)
  - src/features/inventory/components/PosicaoDetalhesDialog.tsx: importações de `AnimatePresence`, `motion`, `useReducedMotion`, `MapPin`, `X` e `Button` -> removidas, junto com `const shouldReduceMotion`, que ficam sem uso; entram `Dialog, DialogContent, DialogHeader, DialogTitle` de `@/components/ui/dialog`
- Arquivos: `src/features/inventory/components/PosicaoDetalhesDialog.tsx`
- Aceite:
  - A janela feita à mão sai: `grep -hE 'fixed inset-0|motion.div' src/features/inventory/components/PosicaoDetalhesDialog.tsx | wc -l` → 0 (hoje 5)
  - Em 375 e 1366 px, abrir uma posição, apertar Esc e ver a janela fechar com o foco de volta no card; com a janela aberta, Tab não sai dela.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E023, E062, E101, E131, E134
- Status: [ ]

#### E136 — Ajustar o contorno de foco que invade rótulos e emoldura menus

- Onda: 8 Navegação e acessibilidade
- Tipo: Ajuste
- Problema: O contorno de foco tem 4 px e vale para tudo. Nos campos, ele cobre o rótulo de cima e a mensagem de baixo. Ao abrir um menu ou uma lista, a caixa inteira ganha uma moldura laranja. O seletor ainda soma um segundo anel ao clicar.
- Usuário percebe: O campo selecionado continua marcado, com uma linha fina que não encosta no texto em volta. Menus e listas abrem sem moldura laranja, e a opção atual segue destacada.
- Evidência: `src/index.css:636`, `src/index.css:639`, `src/components/ui/select.tsx:20` (1 regra global de foco, válida para todas as telas nos dois temas, e 1 anel repetido no seletor base)
- Mudança:
  - src/index.css:636: `:focus-visible {` -> `:focus-visible:not([role="menu"], [role="listbox"]) {`; as 3 declarações da regra ficam iguais (PADRAO-ALVO A8 e A10).
  - src/index.css, logo depois da regra de :636 a :640, acrescentar: `:is(input, textarea, select, [role="combobox"]):focus-visible { outline-offset: 0; box-shadow: none; }` (PADRAO-ALVO A8).
  - src/index.css, logo depois da regra anterior, acrescentar: `:is([role^="menuitem"], [role="option"], [cmdk-input]):focus-visible { outline-offset: -2px; box-shadow: none; }` (PADRAO-ALVO A8).
  - src/components/ui/select.tsx:20: remover `focus:ring-2 focus:ring-ring focus:ring-offset-2`; manter `focus:outline-hidden` (PADRAO-ALVO A8).
  - Botões, links, abas e cards mantêm o contorno de hoje. Não mexer em `--focus-ring`.
- Arquivos: `src/index.css`, `src/components/ui/select.tsx`
- Aceite:
  - A regra global deixa de fora a caixa do menu e da lista.: `grep -F ':focus-visible:not([role="menu"], [role="listbox"])' src/index.css | wc -l` → 1 (hoje 0)
  - Campos e itens têm contorno próprio.: `grep -E '^:is\(.*:focus-visible' src/index.css | wc -l` → 2 (hoje 0)
  - O seletor não soma um segundo anel.: `grep -F 'focus:ring-ring focus:ring-offset-2' src/components/ui/select.tsx | wc -l` → 0 (hoje 1)
  - Em Novo Recebimento, andar com Tab: o campo ativo mostra uma linha laranja de 2 px encostada na borda, e o rótulo e o erro ficam livres.
  - Abrir com o teclado o menu do usuário e um seletor, nos temas claro e escuro: a caixa não tem moldura laranja, mantém a sombra, e a opção atual aparece destacada.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E137 — Marcar no menu, uma única vez, a tela em que se está

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: O menu compara o endereço inteiro. Nas 8 telas de detalhe nenhum item fica marcado. Em Recebimento e em Movimentações, dois itens ficam marcados juntos. Ao recarregar a página, o item marcado pode ficar fora da parte visível do menu.
- Usuário percebe: O menu sempre mostra onde a pessoa está, com um só item marcado e visível, inclusive ao abrir um pedido, um cliente ou uma triagem.
- Evidência: `src/components/organisms/layout/Sidebar.tsx:80`, `src/components/organisms/layout/Sidebar.tsx:130`, `src/components/organisms/layout/Sidebar.tsx:158`, `src/components/organisms/layout/Sidebar.tsx:174`, `src/components/organisms/layout/Sidebar.tsx:188`, `src/components/organisms/layout/Sidebar.tsx:202`, `src/components/organisms/layout/Sidebar.tsx:217`, `src/components/organisms/layout/MobileNavigation.tsx:170`, `src/components/organisms/layout/MobileNavigation.tsx:210`, `src/components/layout/sidebar/SidebarAccordionGroup.tsx:90`, `src/components/layout/sidebar/SidebarAccordionGroup.tsx:145`, `src/components/layout/sidebar/sidebarNavData.ts:289` (7 comparações por endereço inteiro (5 no menu lateral, 2 na barra do celular); 8 rotas de detalhe sem item marcado; 2 caminhos com dois itens marcados)
- Mudança:
  - src/lib/navigation/itemAtivo.ts (novo): `export function itemAtivo(pathname: string, caminhos: string[]): string | null { return caminhos.filter((c) => pathname === c || (c !== "/" && pathname.startsWith(`${c}/`))).sort((a, b) => b.length - a.length)[0] ?? null; }`. Vence o caminho mais longo (PADRAO-ALVO B4: o nome do menu é o nome da tela).
  - src/components/organisms/layout/Sidebar.tsx, depois de `const filteredItems`: `const caminhoAtivo = itemAtivo(pathname, [...allItems, ...gruposPlugins.flatMap((g) => g.items)].map((i) => i.path));`, importando `itemAtivo` de `@/lib/navigation/itemAtivo`.
  - src/components/organisms/layout/Sidebar.tsx, na linha seguinte: `const secaoAtiva = !caminhoAtivo ? null : favorites.includes(caminhoAtivo) && allItems.some((i) => i.path === caminhoAtivo) ? "favoritos" : mainItems.some((i) => i.path === caminhoAtivo) ? "principal" : (grupos.find((g) => g.items.some((i) => i.path === caminhoAtivo))?.label ?? "outros");`. O item marcado é o primeiro que aparece na tela.
  - src/components/organisms/layout/Sidebar.tsx, resultado da busca (`search-`): `isActive={pathname === item.path}` -> `isActive={item.path === caminhoAtivo}`.
  - src/components/organisms/layout/Sidebar.tsx, favoritos (`fav-`): `isActive={pathname === item.path}` -> `isActive={secaoAtiva === "favoritos" && item.path === caminhoAtivo}`.
  - src/components/organisms/layout/Sidebar.tsx, lista Principal: `isActive={pathname === item.path}` -> `isActive={secaoAtiva === "principal" && item.path === caminhoAtivo}`.
  - src/components/organisms/layout/Sidebar.tsx, listas Administração e Conta: `isActive={pathname === item.path}` -> `isActive={secaoAtiva === "outros" && item.path === caminhoAtivo}`.
  - src/components/organisms/layout/Sidebar.tsx, em `<SidebarAccordionGroup>`: `pathname={pathname}` -> `pathname={secaoAtiva === group.label ? (caminhoAtivo ?? "") : ""}`. O arquivo SidebarAccordionGroup.tsx não muda.
  - src/components/organisms/layout/Sidebar.tsx:80-85: o efeito de rolagem -> `useEffect(() => { const espera = window.setTimeout(() => { navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: "nearest" }); }, 250); return () => window.clearTimeout(espera); }, [caminhoAtivo, isCollapsed, userRole]);`, com `const navRef = useRef<HTMLElement>(null);` e `ref={navRef}` no `<nav>`, importando `useRef` de `react`. Os 250 ms esperam o grupo abrir, que leva 200 ms (PADRAO-ALVO A13).
  - src/components/organisms/layout/Sidebar.tsx, no `<nav>`: `space-y-1 py-4` -> `space-y-1 py-4 [&_a]:scroll-my-16`, para o item não parar atrás da busca do menu, que é fixa (PADRAO-ALVO A7).
  - src/components/organisms/layout/MobileNavigation.tsx, depois da linha 38: `const caminhoAtivo = itemAtivo(pathname, getAllNavItems().map((i) => i.path));`, importando `getAllNavItems` de `@/components/layout/sidebar`; :170 e :210 `isActive={pathname === item.path}` -> `isActive={item.path === caminhoAtivo}`.
  - `src/lib/navigation/__tests__/itemAtivo.test.ts` (novo): 5 casos. `/` marca só `/`; `/clientes/1` marca `/clientes`; `/inventory/movements` marca `/inventory/movements` e não `/inventory`; `/dashboard-realtime` não marca `/dashboard`; caminho desconhecido devolve `null`.
- Arquivos: `src/components/organisms/layout/Sidebar.tsx`, `src/components/organisms/layout/MobileNavigation.tsx`, `src/lib/navigation/itemAtivo.ts` (novo), `src/lib/navigation/__tests__/itemAtivo.test.ts` (novo)
- Aceite:
  - Nenhum item do menu é marcado por comparação do endereço inteiro: `grep -hF -e 'isActive={pathname === item.path}' src/components/organisms/layout/Sidebar.tsx src/components/organisms/layout/MobileNavigation.tsx | wc -l` → 0 (hoje 7)
  - O menu lateral e a barra do celular usam a mesma regra: `grep -hF -e 'itemAtivo(' src/components/organisms/layout/Sidebar.tsx src/components/organisms/layout/MobileNavigation.tsx | wc -l` → 2 (hoje 0)
  - Ao abrir /clientes/:id, /pedidos/:id, /armazens/:id, /triagem/:id, /recebimento/:id, /recebimento/conferencia/:id, /inventario/:id e /picking/:taskId, um item do menu fica marcado: o da lista de onde o registro veio.
  - Em /recebimento e em /inventory/movements, só um item do menu fica marcado.
  - Em 1366 x 768, ao recarregar /produtos e /picking, o item marcado aparece inteiro no menu, sem rolar à mão.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E138 — Voltar para a lista no mesmo ponto e com a mesma busca

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: A posição da rolagem é gravada depois que a lista já saiu da tela, e por isso vira zero. Ela é devolvida uma vez só, antes de os dados chegarem. Em Clientes e Armazéns, a busca some ao voltar. Na Triagem, o botão da linha abre a tela duas vezes e o primeiro Voltar não sai do lugar. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Ao voltar de um registro, a lista reaparece com a busca digitada, na mesma página e no mesmo ponto. Na Triagem, um clique em Voltar basta.
- Evidência: `src/hooks/useScrollRestoration.ts:67`, `src/hooks/useScrollRestoration.ts:75`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:41`, `src/features/quality/components/triagem-page/TriagemListItem.tsx:161`, `src/pages/customers/CustomersPage.tsx:69`, `src/pages/customers/CustomersPage.tsx:79`, `src/pages/customers/CustomerDetailPage.tsx:179`, `src/pages/warehouses/WarehousesPage.tsx:101`, `src/pages/warehouses/WarehouseDetailPage.tsx:177` (1 gravação tardia e 1 devolução única da rolagem; 2 listas que perdem a busca; 6 botões de detalhe com rota fixa; 1 botão que navega duas vezes)
- Mudança:
  - src/hooks/useScrollRestoration.ts:62-70: o efeito que grava passa de `useEffect` para `useLayoutEffect`, cuja limpeza roda antes de a lista sair da tela. `const posicao = useRef(0);` guarda a última rolagem; dentro do efeito, `const aoRolar = () => { posicao.current = window.scrollY; };` com `window.addEventListener("scroll", aoRolar, { passive: true })`; `salvar` grava `posicao.current` no lugar de `window.scrollY`; a limpeza remove os dois ouvintes. O navegador só é gravado na saída, nunca a cada rolagem (PADRAO-ALVO A12).
  - src/hooks/useScrollRestoration.ts:75: antes de rolar, `const mesmaTela = caminhoAnterior.current === location.pathname; caminhoAnterior.current = location.pathname; if (tipoNavegacao === "REPLACE" && mesmaTela) return;`, com `const caminhoAnterior = useRef<string | null>(null);`. Trocar aba ou filtro na mesma tela deixa de jogar a página para o topo.
  - src/hooks/useScrollRestoration.ts:75, depois do `window.scrollTo`: `if (!salvo || typeof ResizeObserver === "undefined") return;` e um `ResizeObserver` em `document.body` que repete `window.scrollTo({ top: salvo, left: 0, behavior: "auto" })` quando `document.documentElement.scrollHeight - window.innerHeight >= salvo` e `window.scrollY !== salvo`. Ele para depois de 3000 ms ou no primeiro `wheel`, `touchstart`, `pointerdown` ou `keydown`. A limpeza do efeito desliga o observador, o relógio e os 4 ouvintes.
  - src/features/quality/components/triagem-page/TriagemListItem.tsx:161: `onClick={() => onNavigate(item.id)}` -> `onClick={(e) => { e.stopPropagation(); onNavigate(item.id); }}` (só o do botão; o do cartão, na linha 41, fica).
  - src/hooks/useFiltrosDaEntrada.ts (novo): `export function useFiltrosDaEntrada<T extends object>(inicial: T): [T, (mudanca: Partial<T>) => void]`. Lê e grava em `sessionStorage` na chave `filtros:${location.key}`, com `try/catch` nos dois. Guarda o `pathname` da montagem em `useState` e só grava enquanto `location.pathname` for igual a ele. O filtro não vai para o endereço, porque a busca de Clientes aceita CPF.
  - src/pages/customers/CustomersPage.tsx:69, :72 e :76: os três `useState` de busca, inativos e página -> `const [filtros, mudarFiltros] = useFiltrosDaEntrada({ search: "", showInativos: false, page: 1 }); const { search, showInativos, page } = filtros; const setSearch = (search: string) => mudarFiltros({ search, page: 1 }); const setShowInativos = (showInativos: boolean) => mudarFiltros({ showInativos, page: 1 }); const setPage = (page: number) => mudarFiltros({ page });`.
  - src/pages/customers/CustomersPage.tsx:78-80: o efeito que volta para a página 1 -> removido, porque `setSearch` e `setShowInativos` já fazem isso.
  - src/pages/warehouses/WarehousesPage.tsx:101 e :104: os dois `useState` -> `const [filtros, mudarFiltros] = useFiltrosDaEntrada({ search: "", showInativos: false }); const { search, showInativos } = filtros; const setSearch = (search: string) => mudarFiltros({ search }); const setShowInativos = (showInativos: boolean) => mudarFiltros({ showInativos });`.
  - src/pages/customers/CustomersPage.tsx:349 e :360, src/pages/warehouses/WarehousesPage.tsx:376 e :387: acrescentar `state={{ daLista: true }}` ao `<Link>` que abre o detalhe.
  - src/pages/customers/CustomerDetailPage.tsx:131, :161 e :179: `onClick={() => navigate("/clientes")}` -> `onClick={voltarParaLista}`, com `const { state } = useLocation(); const voltarParaLista = () => (state?.daLista ? navigate(-1) : navigate("/clientes"));` depois da linha 68, importando `useLocation` (PADRAO-ALVO A9).
  - src/pages/warehouses/WarehouseDetailPage.tsx:123, :153 e :177: a mesma troca, com `navigate("/armazens")`, depois da linha 42.
  - `src/pages/warehouses/__tests__/WarehousesPage.test.tsx`: acrescentar `sessionStorage.clear();` no `beforeEach`. `src/hooks/__tests__/useScrollRestoration.test.tsx`: acrescentar o caso em que `window.scrollY` já é 0 na hora da troca de tela e a posição gravada continua sendo a última rolada.
- Arquivos: `src/hooks/useScrollRestoration.ts`, `src/hooks/__tests__/useScrollRestoration.test.tsx`, `src/hooks/useFiltrosDaEntrada.ts` (novo), `src/features/quality/components/triagem-page/TriagemListItem.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/pages/customers/CustomerDetailPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/pages/warehouses/WarehouseDetailPage.tsx`, `src/pages/warehouses/__tests__/WarehousesPage.test.tsx`
- Aceite:
  - A posição gravada é a última rolada, não a do momento da saída: `grep -hF -e 'gravar(chave, window.scrollY)' src/hooks/useScrollRestoration.ts | wc -l` → 0 (hoje 1)
  - Clientes e Armazéns não guardam a busca só em memória: `grep -hF -e 'const [search, setSearch] = useState("")' src/pages/customers/CustomersPage.tsx src/pages/warehouses/WarehousesPage.tsx | wc -l` → 0 (hoje 2)
  - Na Triagem, só o cartão navega; o botão não repete o clique: `grep -hF -e 'onClick={() => onNavigate(item.id)}' src/features/quality/components/triagem-page/TriagemListItem.tsx | wc -l` → 1 (hoje 2)
  - Os botões de voltar dos dois detalhes usam o histórico quando a pessoa veio da lista: `grep -hE 'onClick=\{\(\) => navigate\("/(clientes|armazens)"\)\}' src/pages/customers/CustomerDetailPage.tsx src/pages/warehouses/WarehouseDetailPage.tsx | wc -l` → 0 (hoje 6)
  - Em /clientes e /recebimento, com a lista rolada até o meio, abrir um registro e voltar: a lista reaparece no mesmo ponto em até 3 segundos. Se a pessoa rolar antes disso, a tela não puxa de volta.
  - Em /clientes, buscar um nome, ir à página 2, abrir um cliente e voltar: busca e página 2 continuam. O endereço não mostra o texto buscado. Abrir Clientes pelo menu começa sem busca.
  - Em /triagem, clicar em Continuar e depois em Voltar uma vez: a lista aparece.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E054, E061
- Status: [ ]

### Onda 9 — Responsivo, textos e formatos

#### E139 — Dar 44 px de toque a botões, campos, abas e caixas no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: No celular e no coletor os botões têm 36 ou 40 px e a caixa de seleção tem 16 px; o dedo com luva erra.
- Usuário percebe: No celular, botões, campos e caixas ficam fáceis de acertar. No computador nada muda de tamanho.
- Evidência: `src/components/ui/button.tsx:21`, `src/components/ui/button.tsx:22`, `src/components/ui/button.tsx:24`, `src/components/ui/input.tsx:11`, `src/components/ui/select.tsx:20`, `src/components/ui/tabs.tsx:30`, `src/components/ui/checkbox.tsx:14`, `src/components/ui/switch.tsx:12`, `src/components/common/GlobalSearchDialog.tsx:216`, `src/features/quality/components/formulario/VisualDefectTagging.tsx:101` (250 botões pequenos, 93 só de ícone e 0 regra para toque)
- Mudança:
  - src/components/ui/button.tsx:21 `default: "h-10 px-4 py-2"` -> `default: "h-10 px-4 py-2 pointer-coarse:min-h-11"` (PADRAO-ALVO A8)
  - src/components/ui/button.tsx:22 `sm: "h-9 px-3"` -> `sm: "h-9 px-3 pointer-coarse:min-h-11"` (PADRAO-ALVO A8)
  - src/components/ui/button.tsx:24 `icon: "h-10 w-10 [&_svg]:size-5"` -> `icon: "h-10 w-10 [&_svg]:size-5 pointer-coarse:min-h-11 pointer-coarse:min-w-11"` (PADRAO-ALVO A8)
  - src/components/ui/input.tsx:11 `"flex h-10 w-full` -> `"flex h-10 w-full pointer-coarse:min-h-11` (PADRAO-ALVO A8)
  - src/components/ui/select.tsx:20 `"flex h-10 w-full` -> `"flex h-10 w-full pointer-coarse:min-h-11` (PADRAO-ALVO A8)
  - src/components/ui/tabs.tsx:30, no gatilho (que a E013 já deixou com `inline-flex shrink-0 grow`), `"inline-flex` -> `"inline-flex pointer-coarse:min-h-11` (PADRAO-ALVO A8); src/components/ui/tabs.tsx:15 `"inline-flex h-10` -> `"inline-flex h-auto min-h-10`
  - src/components/ui/checkbox.tsx:14 `"peer h-4 w-4` -> `"peer relative h-4 w-4 pointer-coarse:after:absolute pointer-coarse:after:-inset-[15px] pointer-coarse:after:content-['']` (PADRAO-ALVO A8): o quadrado continua com 16 px e a área de toque passa a 44 px
  - src/components/ui/switch.tsx:12 `"peer inline-flex h-6 w-11` -> `"peer relative inline-flex h-6 w-11 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-0.5 pointer-coarse:after:-inset-y-3 pointer-coarse:after:content-['']` (PADRAO-ALVO A8): a chave continua com 24 px e a área de toque passa a 44 px
  - Botões feitos à mão, com a mesma área de toque invisível, para o desenho não crescer por cima da foto (PADRAO-ALVO A8): src/components/common/GlobalSearchDialog.tsx:216 `"rounded-lg p-1` -> `"relative rounded-lg p-1 pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']`; src/features/quality/components/FotosLoteObrigatorias.tsx:211 `"absolute -top-2 -right-2` -> `"absolute -top-2 -right-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']`; src/features/quality/components/formulario/VisualDefectTagging.tsx:101 `"absolute -top-2 -right-2` -> `"absolute -top-2 -right-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-4 pointer-coarse:after:content-['']`. O botão de dispensar aviso (NotificationCenter.tsx:79) e o Baixar (ModoOffline.tsx:356) são `<Button>` e já herdam a regra de button.tsx
  - Em tela de mouse nada muda de tamanho: todas as classes novas usam `pointer-coarse:`
- Arquivos: `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/select.tsx`, `src/components/ui/tabs.tsx`, `src/components/ui/checkbox.tsx`, `src/components/ui/switch.tsx`, `src/components/common/GlobalSearchDialog.tsx`, `src/features/quality/components/FotosLoteObrigatorias.tsx`, `src/features/quality/components/formulario/VisualDefectTagging.tsx`
- Aceite:
  - Os 6 componentes de base têm regra para toque: `grep -L 'pointer-coarse:' src/components/ui/button.tsx src/components/ui/input.tsx src/components/ui/select.tsx src/components/ui/tabs.tsx src/components/ui/checkbox.tsx src/components/ui/switch.tsx | wc -l` → 0 (hoje 6)
  - Os 3 botões feitos à mão têm regra para toque: `grep -L 'pointer-coarse:' src/components/common/GlobalSearchDialog.tsx src/features/quality/components/FotosLoteObrigatorias.tsx src/features/quality/components/formulario/VisualDefectTagging.tsx | wc -l` → 0 (hoje 3)
  - Em 375 px com toque, em Recebimento, Posições e Usuários, todo botão, campo e aba mede 44 px ou mais; em 1366 px com mouse o botão padrão continua com 40 px.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E013, E049, E051, E052, E066, E132
- Status: [ ]

#### E140 — Escrever número, percentual e dinheiro do jeito brasileiro

- Onda: 9 Responsivo, textos e formatos
- Tipo: Padronização
- Problema: A mesma tela mostra 87.5% com ponto e 87,5% com vírgula; valores de troca saem como R$ 1234.50.
- Usuário percebe: Todo número aparece com vírgula e ponto de milhar no lugar certo: 87,5 %, 1.234 e R$ 1.234,56.
- Evidência: `src/components/trocas-page/DetalheRegistroDialog.tsx:239`, `src/features/analytics/pages/KPIsPage.tsx:309`, `src/pages/OcupacaoVisual.tsx:183`, `src/components/inventario/CicloCard.tsx:95`, `src/components/analytics/abc/ABCProductList.tsx:136`, `src/pages/Romaneios.tsx:604`, `src/components/produtividade/ProdutividadeKPIs.tsx:38`, `src/components/compras/PedidoCompraDialog.tsx:153`, `src/components/governanca/OcorrenciasTab.tsx:78`, `src/components/gamificacao/placar/Podium.tsx:31`, `src/features/dashboard/pages/DashboardPage.tsx:107`, `src/lib/formatters.ts:18` (57 números com ponto em 37 arquivos, 6 sem idioma fixo e 5 valores em reais montados à mão)
- Mudança:
  - src/lib/formatters.ts:18 formatPercent: `return new Intl.NumberFormat("pt-BR", { style: "percent", minimumFractionDigits: decimals }).format(value / 100);` -> `return `${formatNumber(value, decimals)}\u00a0%`;` (87,5 %, espaço que não quebra, PADRAO-ALVO B5)
  - src/lib/formatters.ts:120, :128, :129 e :130 `X.toFixed(N)` -> `formatNumber(X, N)`
  - src/utils/number.ts: apagar o corpo de formatCurrency, formatNumber e formatPercent -> `export { formatCurrency, formatNumber, formatPercent } from "@/lib/formatters";` (um módulo só, PADRAO-ALVO B5)
  - Em todo arquivo abaixo, `import { formatNumber, formatPercent, formatCurrency } from "@/lib/formatters"` com só os nomes usados
  - src/components/analytics/abc/ABCCharts.tsx: :164 `{pct.toFixed(1)}%` -> `{formatPercent(pct, 1)}`
  - src/components/analytics/abc/ABCProductList.tsx: :136 `{p.percentual_acumulado.toFixed(1)}%` -> `{formatPercent(p.percentual_acumulado, 1)}`
  - src/components/dashboard/DashboardCharts.tsx: :208 `${(percent * 100).toFixed(0)}%` -> `${formatPercent(percent * 100, 0)}`
  - src/components/divergencias/DivergenciasFornecedores.tsx: :106 `{m.taxa_divergencia.toFixed(1)}%` -> `{formatPercent(m.taxa_divergencia, 1)}`
  - src/components/fornecedores/DashboardFornecedores.tsx: :170 `f.pontuacao?.toFixed(0) ?? "—"` -> `f.pontuacao == null ? "—" : formatNumber(f.pontuacao)`; :227 `{f.taxa_problemas?.toFixed(1) || 0}%` -> `{formatPercent(f.taxa_problemas ?? 0, 1)}`; :263 `{percent.toFixed(0)}%` -> `{formatPercent(percent, 0)}`
  - src/components/fornecedores/FornecedoresRanking.tsx: :43 `f.pontuacao?.toFixed(0) ?? "\u2014"` -> `f.pontuacao == null ? "—" : formatNumber(f.pontuacao)`
  - src/components/inventario/CicloCard.tsx: :95 `{progress.toFixed(0)}%` -> `{formatPercent(progress, 0)}`; :114 `{(ciclo.acuracidade ?? 0).toFixed(1)}%` -> `{formatPercent(ciclo.acuracidade ?? 0, 1)}`
  - src/components/produtividade/ProdutividadeDetalhes.tsx: :77 `{metrica.aprovacaoMedia.toFixed(1)}%` -> `{formatPercent(metrica.aprovacaoMedia, 1)}`; :84 `metrica.tempoMedioTriagem.toFixed(1)` -> `formatNumber(metrica.tempoMedioTriagem, 1)`
  - src/components/produtividade/ProdutividadeKPIs.tsx: :38, no valor do StatCard posto pela E056, `metricasGerais.aprovacaoMediaGeral.toFixed(1)` junto com o sinal `%` -> `formatPercent(metricasGerais.aprovacaoMediaGeral, 1)`, sem outro `%`; :67 `metricasGerais.tempoMedioGeral.toFixed(1)` -> `formatNumber(metricasGerais.tempoMedioGeral, 1)`
  - src/components/produtividade/ProdutividadeRanking.tsx: :79 `{op.aprovacaoMedia.toFixed(1)}%` -> `{formatPercent(op.aprovacaoMedia, 1)}`
  - src/components/scanner/ScannerOCR.tsx: :44 `(file.size / 1024 / 1024).toFixed(1)` -> `formatNumber(file.size / 1024 / 1024, 1)`
  - src/components/tarefas/TarefaCard.tsx: :97 `{((tarefa.quantidade_executada / tarefa.quantidade) * 100).toFixed(0)}%` -> `{formatPercent((tarefa.quantidade_executada / tarefa.quantidade) * 100, 0)}`
  - src/components/telemetry/TelemetryOffenders.tsx: :8 `(ms / 1000).toFixed(1)` -> `formatNumber(ms / 1000, 1)`
  - src/components/telemetry/TelemetryTable.tsx: :26 `(ms / 1000).toFixed(1)` -> `formatNumber(ms / 1000, 1)`
  - src/components/trocas-page/DetalheRegistroDialog.tsx: :239 `R$ {registro.valor_unitario.toFixed(2)}` -> `{formatCurrency(registro.valor_unitario)}`; :245 `R$ {registro.valor_total.toFixed(2)}` -> `{formatCurrency(registro.valor_total)}`; :289 `R$ {registro.valor_credito.toFixed(2)}` -> `{formatCurrency(registro.valor_credito)}`; :401 `valor: valorSugeridoCredito.toFixed(2)` -> `valor: formatNumber(valorSugeridoCredito, 2)`
  - src/features/analytics/hooks/useKPIAlerts.ts: :123 `kpi.valorAtual.toFixed(1)` -> `formatNumber(kpi.valorAtual, 1)`; :157 `kpi.valorAtual.toFixed(1)` -> `formatNumber(kpi.valorAtual, 1)`
  - src/features/analytics/pages/DemandForecastPage.tsx: :404 `${(previsao.backtest.mape * 100).toFixed(1)}%` -> `${formatPercent(previsao.backtest.mape * 100, 1)}`
  - src/features/analytics/pages/KPIsPage.tsx: :309 `kpisConsolidados.tempoMedioTriagem.toFixed(1)` -> `formatNumber(kpisConsolidados.tempoMedioTriagem, 1)`; :322 `{kpisConsolidados.taxaOcupacao.toFixed(1)}%` -> `{formatPercent(kpisConsolidados.taxaOcupacao, 1)}`; :348 `{variacaoRecebimento.valor.toFixed(1)}%` -> `{formatPercent(variacaoRecebimento.valor, 1)}`; :411 `kpisConsolidados.tempoMedioTriagem.toFixed(1)` -> `formatNumber(kpisConsolidados.tempoMedioTriagem, 1)`
  - src/features/dashboard/components/IndexQuickStats.tsx: :91 `${eficiencia.toFixed(1)}%` -> `${formatPercent(eficiencia, 1)}`
  - src/features/inventory/components/cyclic/CyclicInventoryStats.tsx: :42 `${acuracidadeMedia.toFixed(1)}%` -> `${formatPercent(acuracidadeMedia, 1)}`
  - src/features/quality/components/AmostragemAutomatica.tsx: :126 `((tamanhoAmostraSelecionado / tamanhoLote) * 100).toFixed(1)` -> `formatNumber((tamanhoAmostraSelecionado / tamanhoLote) * 100, 1)`
  - src/features/quality/components/AmostragemProgresso.tsx: :64 `${progresso.toFixed(0)}%` -> `${formatPercent(progresso, 0)}`
  - src/features/quality/components/DefeitoHistorico.tsx: :151 `{defeitoMaisComum.percentualLotes.toFixed(0)}%` -> `{formatPercent(defeitoMaisComum.percentualLotes, 0)}`; :201 `{defeito.percentualLotes.toFixed(0)}%` -> `{formatPercent(defeito.percentualLotes, 0)}`
  - src/features/quality/pages/DashboardTriador.tsx: :345 `{(minhasMetricas?.aprovacaoMedia || 0).toFixed(1)}%` -> `{formatPercent(minhasMetricas?.aprovacaoMedia || 0, 1)}`; :361 `(minhasMetricas?.tempoMedioTriagem || 0).toFixed(1)` -> `formatNumber(minhasMetricas?.tempoMedioTriagem || 0, 1)`; :692 `{pct.toFixed(0)}%` -> `{formatPercent(pct, 0)}`
  - src/features/quality/pages/FormularioTriagem.tsx: :1057 `(1 + Math.min(percentualConferido, 100) / 500).toFixed(1)` -> `formatNumber(1 + Math.min(percentualConferido, 100) / 500, 1)`
  - src/features/receiving/components/ImportarNFDialog.tsx: :276 `nfeData.transporte.volumes.pesoBruto.toFixed(2)` -> `formatNumber(nfeData.transporte.volumes.pesoBruto, 2)`
  - src/hooks/useScanner.ts: :201 `(file.size / 1024 / 1024).toFixed(1)` -> `formatNumber(file.size / 1024 / 1024, 1)`
  - src/hooks/useTrocasDevolucoes.ts: :306 `R$ ${valor.toFixed(2)} creditado` -> `${formatCurrency(valor)} creditado`
  - src/lib/fornecedorScore.ts: :69 `${valor.toFixed(1)}%` -> `${formatPercent(valor, 1)}`
  - src/pages/Armazenamento.tsx: :381 `(item.peso * item.quantidade).toFixed(1)` -> `formatNumber(item.peso * item.quantidade, 1)`
  - src/pages/EndereçamentoAutomatico.tsx: :272 `((produto.peso_unitario || 0.5) * quantidade).toFixed(1)` -> `formatNumber((produto.peso_unitario || 0.5) * quantidade, 1)`
  - src/pages/OcupacaoVisual.tsx: :183 `${stats.taxaOcupacao.toFixed(1)}%` -> `${formatPercent(stats.taxaOcupacao, 1)}`; :193 `${stats.total > 0 ? ((stats.livres / stats.total) * 100).toFixed(0) : 0}% do total` -> `${formatPercent(stats.total > 0 ? (stats.livres / stats.total) * 100 : 0, 0)} do total`; :268 `{stats.taxaOcupacao.toFixed(1)}%` -> `{formatPercent(stats.taxaOcupacao, 1)}`
  - src/pages/Relatorios.tsx: :538 `{delta.toFixed(1)}%` -> `{formatPercent(delta, 1)}`
  - src/pages/Romaneios.tsx: :604 `{progresso.toFixed(0)}%` -> `{formatPercent(progresso, 0)}`; :613 `romaneio.total_peso_kg.toFixed(0)` -> `formatNumber(romaneio.total_peso_kg, 0)`; :739 `{progresso.toFixed(0)}%` -> `{formatPercent(progresso, 0)}`
  - src/pages/admin/AdminTelemetriaPage.tsx: :317 `(ms / 1000).toFixed(1)` -> `formatNumber(ms / 1000, 1)`
  - src/pages/admin/CircuitBreakersPage.tsx: :81 `((r.totalSuccesses / r.totalCalls) * 100).toFixed(1)` -> `formatNumber((r.totalSuccesses / r.totalCalls) * 100, 1)`
  - src/pages/admin/backups/BackupsTabela.tsx: :23 `(bytes / 1024).toFixed(1)` -> `formatNumber(bytes / 1024, 1)`; :24 `(bytes / (1024 * 1024)).toFixed(1)` -> `formatNumber(bytes / (1024 * 1024), 1)`
  - Milhar sem idioma fixo: src/components/gamificacao/PlacarLideres.tsx:201 `{entry.xp_total.toLocaleString()}` -> `{formatNumber(entry.xp_total)}`; src/components/gamificacao/placar/RankingItem.tsx:41 `{entry.xp_total.toLocaleString()}` -> `{formatNumber(entry.xp_total)}`; src/components/gamificacao/placar/Podium.tsx:31 `{top3[1].xp_total.toLocaleString()}` -> `{formatNumber(top3[1].xp_total)}`; src/components/gamificacao/placar/Podium.tsx:55 `{top3[0].xp_total.toLocaleString()}` -> `{formatNumber(top3[0].xp_total)}`; src/components/gamificacao/placar/Podium.tsx:74 `{top3[2].xp_total.toLocaleString()}` -> `{formatNumber(top3[2].xp_total)}`; src/features/dashboard/pages/DashboardPage.tsx:107 `itensEstoque.toLocaleString()` -> `formatNumber(itensEstoque)`
  - Moeda montada à mão: src/components/compras/PedidoCompraDialog.tsx:153 `{total.toLocaleString(undefined, { style: "currency", currency: "BRL" })}` -> `{formatCurrency(total)}`; src/components/compras/PedidosCompraTabela.tsx:75 `{Number(p.total).toLocaleString(undefined, { style: "currency", currency: "BRL" })}` -> `{formatCurrency(Number(p.total))}`; src/components/governanca/OcorrenciasTab.tsx:78 `R$ {(s.prejuizoTotal || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` -> `{formatCurrency(s.prejuizoTotal || 0)}`; src/components/governanca/OcorrenciasTab.tsx:187 ` • R$ ${Number(oc.valor_prejuizo).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` -> ` • ${formatCurrency(Number(oc.valor_prejuizo))}`; src/components/trocas/TrocasKPIs.tsx, `value` do StatCard Créditos criado na E056: `R$` mais `toLocaleString` -> `value={formatCurrency(estatisticas.creditosGerados || 0)}`
  - Ficam como estão, porque são conta e não texto de tela: src/features/dashboard/hooks/useDashboard.ts:261, src/features/receiving/components/ResumoRevisaoConferencia.tsx:51, src/components/trocas-page/DetalheRegistroDialog.tsx:110, src/pages/Relatorios.tsx:505 e :507. Fica também a planilha exportada de src/features/quality/pages/TriagemPage.tsx:248, que não é texto de tela. O tamanho em Modo Offline é da E113
  - Testes que esperam o ponto: `src/lib/__tests__/fornecedorScore.test.ts:80` `"88.5%"` -> `"88,5\u00a0%"`; `src/pages/__tests__/FornecedoresAvancado.test.tsx:75` `"97.6%"` -> `"97,6 %"`; `src/pages/__tests__/RelatorioFornecedores.test.tsx:98` `"100.0%"` -> `"100,0 %"` e :99 `"50.0%"` -> `"50,0 %"` (na busca da tela o espaço que não quebra conta como espaço comum)
- Arquivos: `src/lib/formatters.ts`, `src/utils/number.ts`, `src/components/analytics/abc/ABCCharts.tsx`, `src/components/analytics/abc/ABCProductList.tsx`, `src/components/dashboard/DashboardCharts.tsx`, `src/components/divergencias/DivergenciasFornecedores.tsx`, `src/components/fornecedores/DashboardFornecedores.tsx`, `src/components/fornecedores/FornecedoresRanking.tsx`, `src/components/inventario/CicloCard.tsx`, `src/components/produtividade/ProdutividadeDetalhes.tsx`, `src/components/produtividade/ProdutividadeKPIs.tsx`, `src/components/produtividade/ProdutividadeRanking.tsx`, `src/components/scanner/ScannerOCR.tsx`, `src/components/tarefas/TarefaCard.tsx`, `src/components/telemetry/TelemetryOffenders.tsx`, `src/components/telemetry/TelemetryTable.tsx`, `src/components/trocas-page/DetalheRegistroDialog.tsx`, `src/features/analytics/hooks/useKPIAlerts.ts`, `src/features/analytics/pages/DemandForecastPage.tsx`, `src/features/analytics/pages/KPIsPage.tsx`, `src/features/dashboard/components/IndexQuickStats.tsx`, `src/features/inventory/components/cyclic/CyclicInventoryStats.tsx`, `src/features/quality/components/AmostragemAutomatica.tsx`, `src/features/quality/components/AmostragemProgresso.tsx`, `src/features/quality/components/DefeitoHistorico.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/receiving/components/ImportarNFDialog.tsx`, `src/hooks/useScanner.ts`, `src/hooks/useTrocasDevolucoes.ts`, `src/lib/fornecedorScore.ts`, `src/pages/Armazenamento.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/OcupacaoVisual.tsx`, `src/pages/Relatorios.tsx`, `src/pages/Romaneios.tsx`, `src/pages/admin/AdminTelemetriaPage.tsx`, `src/pages/admin/CircuitBreakersPage.tsx`, `src/pages/admin/backups/BackupsTabela.tsx`, `src/components/gamificacao/PlacarLideres.tsx`, `src/components/gamificacao/placar/RankingItem.tsx`, `src/components/gamificacao/placar/Podium.tsx`, `src/features/dashboard/pages/DashboardPage.tsx`, `src/components/compras/PedidoCompraDialog.tsx`, `src/components/compras/PedidosCompraTabela.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/components/trocas/TrocasKPIs.tsx`, `src/lib/__tests__/fornecedorScore.test.ts`, `src/pages/__tests__/FornecedoresAvancado.test.tsx`, `src/pages/__tests__/RelatorioFornecedores.test.tsx`
- Aceite:
  - Nenhum número de tela usa ponto decimal: `grep -hF '.toFixed(' src/components/analytics/abc/ABCCharts.tsx src/components/analytics/abc/ABCProductList.tsx src/components/dashboard/DashboardCharts.tsx src/components/divergencias/DivergenciasFornecedores.tsx src/components/fornecedores/DashboardFornecedores.tsx src/components/fornecedores/FornecedoresRanking.tsx src/components/inventario/CicloCard.tsx src/components/produtividade/ProdutividadeDetalhes.tsx src/components/produtividade/ProdutividadeKPIs.tsx src/components/produtividade/ProdutividadeRanking.tsx src/components/scanner/ScannerOCR.tsx src/components/tarefas/TarefaCard.tsx src/components/telemetry/TelemetryOffenders.tsx src/components/telemetry/TelemetryTable.tsx src/features/analytics/hooks/useKPIAlerts.ts src/features/analytics/pages/DemandForecastPage.tsx src/features/analytics/pages/KPIsPage.tsx src/features/dashboard/components/IndexQuickStats.tsx src/features/inventory/components/cyclic/CyclicInventoryStats.tsx src/features/quality/components/AmostragemAutomatica.tsx src/features/quality/components/AmostragemProgresso.tsx src/features/quality/components/DefeitoHistorico.tsx src/features/quality/pages/DashboardTriador.tsx src/features/quality/pages/FormularioTriagem.tsx src/features/receiving/components/ImportarNFDialog.tsx src/hooks/useScanner.ts src/hooks/useTrocasDevolucoes.ts src/lib/fornecedorScore.ts src/pages/Armazenamento.tsx src/pages/EndereçamentoAutomatico.tsx src/pages/OcupacaoVisual.tsx src/pages/Romaneios.tsx src/pages/admin/AdminTelemetriaPage.tsx src/pages/admin/CircuitBreakersPage.tsx src/pages/admin/backups/BackupsTabela.tsx src/lib/formatters.ts | wc -l` → 0 (hoje 56)
  - Nenhum valor em reais é montado à mão: `grep -hE 'R\$ ?\{|R\$\{" "\}|toLocaleString\((\)|undefined)' src/components/trocas-page/DetalheRegistroDialog.tsx src/components/governanca/OcorrenciasTab.tsx src/components/trocas/TrocasKPIs.tsx src/components/compras/PedidoCompraDialog.tsx src/components/compras/PedidosCompraTabela.tsx src/components/gamificacao/placar/Podium.tsx src/components/gamificacao/PlacarLideres.tsx src/components/gamificacao/placar/RankingItem.tsx src/features/dashboard/pages/DashboardPage.tsx | wc -l` → 0 (hoje 13)
  - Em 1366 px, em KPIs operacionais, um percentual aparece como "87,5 %" e não quebra linha entre o número e o sinal.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E098, E113
- Status: [ ]

#### E141 — Mostrar toda data como dia, mês, ano e hora no mesmo formato

- Onda: 9 Responsivo, textos e formatos
- Tipo: Padronização
- Problema: A mesma informação aparece como 05/03/26, 05 mar, 05/03 14:20 e "05/03/2026 as 14:20", e às vezes no formato do navegador.
- Usuário percebe: Toda data aparece como 05/03/2026 14:20, em qualquer tela e qualquer computador.
- Evidência: `src/pages/orders/OrdersPage.tsx:279`, `src/pages/inventory/StockMovementsPage.tsx:391`, `src/pages/inventory/StockMovementsPage.tsx:454`, `src/pages/quality/QualityPage.tsx:395`, `src/components/divergencias/DivergenciasDetalhes.tsx:131`, `src/components/relatorios/RelatorioTable.tsx:84`, `src/components/tarefas/TarefaCard.tsx:86`, `src/pages/AjustesEstoque.tsx:453`, `src/components/security/PasswordResetApproval.tsx:258`, `src/pages/admin/UsersPage.tsx:719`, `src/components/compras/PedidosCompraTabela.tsx:71`, `src/lib/formatters.ts:48` (27 datas fora do formato em 23 arquivos)
- Mudança:
  - src/lib/formatters.ts:48 `return d.toLocaleString("pt-BR");` -> `return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d).replace(", ", " ");` (dd/MM/yyyy HH:mm, PADRAO-ALVO B5)
  - src/utils/date.ts: apagar o corpo de formatDate (:8), formatDateTime (:16) e formatRelativeTime (:30) -> `export { formatDate, formatDateTime, formatRelativeTime } from "@/lib/formatters";`; as outras funções do arquivo ficam
  - Importar `formatDate` e `formatDateTime` de `@/lib/formatters` em cada arquivo e tirar `format` e `ptBR` quando não sobrar uso
  - src/components/admin/eventos/EntradasTabela.tsx:72 `new Date(e.recebido_em).toLocaleString()` -> `formatDateTime(e.recebido_em)`
  - src/components/admin/eventos/SaidasTabela.tsx:88 `new Date(s.proxima_tentativa_em).toLocaleString()` -> `formatDateTime(s.proxima_tentativa_em)`
  - src/components/compras/PedidosCompraTabela.tsx, nas duas ocorrências (a da célula de entrega, linha 71, e a que a E103 pôs embaixo do número do pedido) `new Date(`${p.expected_delivery}T12:00:00`).toLocaleDateString()` -> `formatDate(`${p.expected_delivery}T12:00:00`)`
  - src/pages/admin/UsersPage.tsx:719 `new Date(sessao.criada_em).toLocaleString()` -> `formatDateTime(sessao.criada_em)`
  - src/pages/admin/UsersPage.tsx:721 `new Date(sessao.expira_em).toLocaleString()` -> `formatDateTime(sessao.expira_em)`
  - src/pages/admin/backups/BackupsTabela.tsx:43 `new Date(b.criadoEm).toLocaleString()` -> `formatDateTime(b.criadoEm)`
  - src/components/wms/PackingSlip.tsx:42 `orderDate.toLocaleDateString()` -> `formatDate(orderDate)`
  - src/pages/AprovacaoMovimentacoes.tsx:199 `new Date(aprov.data_solicitacao).toLocaleString("pt-BR")` -> `formatDateTime(aprov.data_solicitacao)`
  - src/pages/Automacoes.tsx:326 `new Date(wf.ultimaExecucao).toLocaleString("pt-BR")` -> `formatDateTime(wf.ultimaExecucao)`
  - src/pages/RelatoriosAgendados.tsx:314 `new Date(rel.ultimo_envio).toLocaleString("pt-BR")` -> `formatDateTime(rel.ultimo_envio)`
  - src/pages/RelatoriosAgendados.tsx:317 `new Date(rel.proximo_envio).toLocaleString("pt-BR")` -> `formatDateTime(rel.proximo_envio)`
  - src/pages/admin/ObservabilidadePage.tsx:428 `new Date(data.generated_at).toLocaleString("pt-BR")` -> `formatDateTime(data.generated_at)`
  - src/components/divergencias/DivergenciasDetalhes.tsx:131 `format(new Date(d.data_conferencia), "dd/MM/yy", { locale: ptBR })` -> `formatDate(d.data_conferencia)`
  - src/components/relatorios/RelatorioTable.tsx:84 `format(new Date(mov.created_at), "dd/MM/yy HH:mm")` -> `formatDateTime(mov.created_at)`
  - src/components/security/ActiveSessions.tsx:173 `format(new Date(log.login_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })` -> `formatDateTime(log.login_at)`
  - src/components/security/PasswordResetApproval.tsx:258 `format(new Date(req.expira_em), "dd/MM HH:mm", { locale: ptBR })` -> `formatDateTime(req.expira_em)`
  - src/components/tarefas/TarefaCard.tsx:86 `format(new Date(tarefa.created_at), "dd/MM HH:mm", { locale: ptBR })` -> `formatDateTime(tarefa.created_at)`
  - src/components/produtos/ProdutoDetailDialog.tsx:190 `format(new Date(event.data_evento), "dd/MM HH:mm", { locale: ptBR })` -> `formatDateTime(event.data_evento)`
  - src/features/shipping/components/ExpedicaoTimeline.tsx:134 `format(event.time, "dd/MM HH:mm", { locale: ptBR })` -> `formatDateTime(event.time)`
  - src/pages/AjustesEstoque.tsx:453 `format(new Date(adj.created_at), "dd/MM HH:mm", { locale: ptBR })` -> `formatDateTime(adj.created_at)`
  - src/pages/Relatorios.tsx:277 `format(new Date(m.created_at), "dd/MM HH:mm")` -> `formatDateTime(m.created_at)`
  - src/pages/quality/QualityPage.tsx:395 `format(new Date(detalhe.created_at), "dd/MM/yyyy 'as' HH:mm")` -> `formatDateTime(detalhe.created_at)`
  - src/pages/inventory/StockMovementsPage.tsx:454 `format(new Date(detalhe.created_at), "dd/MM/yyyy 'às' HH:mm")` (texto que a E023 deixa) -> `formatDateTime(detalhe.created_at)`
  - src/components/security/PasskeySettings.tsx:254 a :256 `format(new Date(passkey.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })` -> `formatDate(passkey.created_at)`; :263 a :265 `format(new Date(passkey.last_used_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })` -> `formatDateTime(passkey.last_used_at)`
  - src/pages/inventory/StockMovementsPage.tsx:391 a :393 `format(new Date(mov.created_at), "dd MMM yyyy • HH:mm", { locale: ptBR })` -> `formatDateTime(mov.created_at)`
  - src/pages/orders/OrdersPage.tsx:279 a :281 `format(new Date(pedido.created_at), "dd MMM HH:mm", { locale: ptBR })` (a E080 só pôs "Criado em " antes, sem mudar o formato) -> `formatDateTime(pedido.created_at)`, mantendo "Criado em "
  - Ficam como estão: eixo de gráfico (dd/MM), nome de arquivo exportado (yyyy-MM-dd), relógio ao vivo e registros de auditoria com segundos (AuditLogPage.tsx, AuditoriaCriticaPage.tsx, WebhookEventsPage.tsx). A data de Putaway é da E074 e o relógio do Dashboard é da E096
- Arquivos: `src/lib/formatters.ts`, `src/utils/date.ts`, `src/components/admin/eventos/EntradasTabela.tsx`, `src/components/admin/eventos/SaidasTabela.tsx`, `src/components/compras/PedidosCompraTabela.tsx`, `src/pages/admin/UsersPage.tsx`, `src/pages/admin/backups/BackupsTabela.tsx`, `src/components/wms/PackingSlip.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/pages/Automacoes.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/admin/ObservabilidadePage.tsx`, `src/components/divergencias/DivergenciasDetalhes.tsx`, `src/components/relatorios/RelatorioTable.tsx`, `src/components/security/ActiveSessions.tsx`, `src/components/security/PasswordResetApproval.tsx`, `src/components/tarefas/TarefaCard.tsx`, `src/components/produtos/ProdutoDetailDialog.tsx`, `src/features/shipping/components/ExpedicaoTimeline.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/Relatorios.tsx`, `src/pages/quality/QualityPage.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/components/security/PasskeySettings.tsx`, `src/pages/orders/OrdersPage.tsx`
- Aceite:
  - Nenhum formato antigo nesses arquivos: `grep -hE "dd/MM HH:mm|dd/MM/yy[ \"]|dd MMM|'as'|'às'|'de' MMMM|Date\([^)]*\)\.toLocale(Date)?String|orderDate\.toLocale" src/components/admin/eventos/EntradasTabela.tsx src/components/admin/eventos/SaidasTabela.tsx src/components/compras/PedidosCompraTabela.tsx src/components/divergencias/DivergenciasDetalhes.tsx src/components/produtos/ProdutoDetailDialog.tsx src/components/relatorios/RelatorioTable.tsx src/components/security/ActiveSessions.tsx src/components/security/PasskeySettings.tsx src/components/security/PasswordResetApproval.tsx src/components/tarefas/TarefaCard.tsx src/components/wms/PackingSlip.tsx src/features/shipping/components/ExpedicaoTimeline.tsx src/pages/AjustesEstoque.tsx src/pages/AprovacaoMovimentacoes.tsx src/pages/Automacoes.tsx src/pages/Relatorios.tsx src/pages/RelatoriosAgendados.tsx src/pages/admin/ObservabilidadePage.tsx src/pages/admin/UsersPage.tsx src/pages/admin/backups/BackupsTabela.tsx src/pages/inventory/StockMovementsPage.tsx src/pages/orders/OrdersPage.tsx src/pages/quality/QualityPage.tsx | wc -l` → 0 (hoje 27)
  - Em 375 e 1366 px, Pedidos, Movimentações e Tarefas mostram data e hora como "05/03/2026 14:20".
- Impacto: M · Esforço: M · Risco: B
- Depende de: E023, E074, E080, E096, E103, E104
- Status: [ ]

#### E142 — Mostrar CEP e CNPJ pontuados e abrir o teclado certo no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: CEP aparece como foi gravado, com ou sem traço, em Clientes e Armazéns; e os campos de telefone e CEP abrem o teclado de letras no celular. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: CEP aparece sempre como 04538-133, e no celular os campos de telefone e CEP já abrem o teclado de números.
- Evidência: `src/pages/customers/CustomersPage.tsx:252`, `src/pages/customers/CustomersPage.tsx:284`, `src/pages/warehouses/WarehousesPage.tsx:303`, `src/pages/warehouses/WarehousesPage.tsx:425`, `src/components/romaneios/RomaneioDetalhesDialog.tsx:253`, `src/pages/customers/CustomerDetailPage.tsx:235`, `src/pages/warehouses/WarehouseDetailPage.tsx:205`, `src/features/receiving/components/ImportarNFDialog.tsx:158` (3 leituras de CEP sem pontuação, 1 formatador de CNPJ repetido e 4 campos com teclado de letras)
- Mudança:
  - Na leitura, com `import { formatCEP } from "@/lib/formatters"` (PADRAO-ALVO B5): src/pages/customers/CustomerDetailPage.tsx:235 `${cliente.cep}` -> `${formatCEP(cliente.cep)}`; src/pages/warehouses/WarehouseDetailPage.tsx:205 `${armazem.cep}` -> `${formatCEP(armazem.cep)}`; src/pages/warehouses/WarehousesPage.tsx:425 `{a.cep}` -> `{formatCEP(a.cep)}`
  - src/features/receiving/components/ImportarNFDialog.tsx:158 a :160 `const formatCNPJ = (cnpj: string) => {...}` -> removido; entra `import { formatCNPJ } from "@/lib/formatters"`, que dá o mesmo resultado
  - Teclado do celular, sem mudar o que é gravado (PADRAO-ALVO A11): src/pages/customers/CustomersPage.tsx, campo Telefone (:252) ganha `type="tel"` e campo CEP (:284) ganha `inputMode="numeric"`; src/pages/warehouses/WarehousesPage.tsx, campo CEP (:303) ganha `inputMode="numeric"`; src/components/romaneios/RomaneioDetalhesDialog.tsx, campo Telefone (:253) ganha `type="tel"`
  - CPF ou CNPJ continua com o teclado comum, porque o CNPJ novo aceita letras. O telefone da lista de clientes é da E107. O valor gravado, a busca e a regra de aceitar cada campo não mudam
- Arquivos: `src/pages/customers/CustomersPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/components/romaneios/RomaneioDetalhesDialog.tsx`, `src/pages/customers/CustomerDetailPage.tsx`, `src/pages/warehouses/WarehouseDetailPage.tsx`, `src/features/receiving/components/ImportarNFDialog.tsx`
- Aceite:
  - Os CEP lidos têm pontuação: `grep -hE '\{(a\.cep|cliente\.cep|armazem\.cep)\}' src/pages/customers/CustomerDetailPage.tsx src/pages/warehouses/WarehouseDetailPage.tsx src/pages/warehouses/WarehousesPage.tsx | wc -l` → 0 (hoje 3)
  - Os 4 campos pedem o teclado de números: `grep -hoE 'inputMode="numeric"|type="tel"' src/pages/customers/CustomersPage.tsx src/pages/warehouses/WarehousesPage.tsx src/components/romaneios/RomaneioDetalhesDialog.tsx | wc -l` → 4 (hoje 0)
  - No celular, em Novo cliente, tocar em Telefone e em CEP abre o teclado de números; salvar "11987654321" grava exatamente o que foi digitado.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E130
- Status: [ ]

#### E143 — Pôr os acentos que faltam nos avisos e botões

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: Avisos como "Nao foi possivel carregar as contagens" e "Codigos de Recuperacao" aparecem sem acento na tela.
- Usuário percebe: Os avisos, botões e planilhas aparecem em português correto.
- Evidência: `src/components/security/CodigosDeRecuperacao.tsx:171`, `src/components/security/CodigosDeRecuperacao.tsx:62`, `src/pages/InventarioCicloDetalhe.tsx:83`, `src/pages/InventarioCicloDetalhe.tsx:258`, `src/features/quality/pages/DashboardTriador.tsx:92`, `src/pages/inventory/StockMovementsPage.tsx:291`, `src/pages/admin/SettingsPage.tsx:414`, `src/pages/Ondas.tsx:157`, `src/features/receiving/pages/ConferenciaRecebimento.tsx:394`, `src/lib/erroPermissao.ts:12`, `src/pages/RelatoriosAgendados.tsx:150`, `src/pages/Produtos.tsx:429` (83 textos em 28 arquivos, mais os do arquivo de idioma)
- Mudança:
  - Texto que a pessoa lê, sem acento -> com acento (PADRAO-ALVO B4). Trocar só as palavras indicadas, só nas linhas indicadas; comentário de código e nome de campo ficam
  - src/components/security/CodigosDeRecuperacao.tsx: :30 "Codigo" -> "Código", "invalido" -> "inválido", "ja" -> "já"; :62 "Nao" -> "Não", "possivel" -> "possível", "codigos" -> "códigos"; :68 "Codigos" -> "Códigos", "nao" -> "não"; :78 "Codigos" -> "Códigos"; :80 "copia" -> "cópia", "codigos" -> "códigos"; :86 "codigos" -> "códigos", "recuperacao" -> "recuperação"; :89 "codigo" -> "código", "unica" -> "única"; :104 "codigo" -> "código"; :117 "Seguranca" -> "Segurança", "codigos" -> "códigos"; :129 "codigos" -> "códigos", "recuperacao" -> "recuperação", "voce" -> "você", "unica" -> "única", "nao" -> "não"; :133 "Codigo de recuperacao" -> "Código de recuperação" (o `htmlFor` fica); :155 "codigo" -> "código"; :171 "Codigos" -> "Códigos", "Recuperacao" -> "Recuperação"; :177 "Codigos" -> "Códigos", "unico" -> "único", "voce" -> "você", "nao" -> "não"; :185 "codigos" -> "códigos", "recuperacao" -> "recuperação"; :191 "codigo" -> "código", "unica" -> "única"; :198 "nao" -> "não", "sera" -> "será"; :226 "Gerar codigos de recuperacao" -> "Gerar códigos de recuperação"
  - src/pages/InventarioCicloDetalhe.tsx: :83 "Nao" -> "Não", "possivel" -> "possível"; :99 "invalida" -> "inválida"; :100 "numero" -> "número"; :213 "Inventario" -> "Inventário"; :216 "posicoes" -> "posições"; :234 "Nenhuma posicao atribuida" -> "Nenhuma posição atribuída"; :258 "Posicoes" -> "Posições"
  - src/features/quality/pages/TriagemPage.tsx: :122 "Numero" -> "Número"; :128 "Inicio" -> "Início"; :222 "Inicio" -> "Início"; :250 "Relatorio" -> "Relatório"; :260 "ja esta" -> "já está"
  - src/features/shipping/services/shippingService.ts: :332 "Nao" -> "Não"; :582 "nao" -> "não"; :584 "possivel" -> "possível", "So e" -> "Só é"; :638 "nao" -> "não"; :640 "possivel" -> "possível", "So e" -> "Só é"
  - src/components/produtos/produtoSchema.ts: :9 "numero" -> "número"; :18 "minimo" -> "mínimo"; :19 "maximo" -> "máximo"; :26 "maximo" -> "máximo", "nao" -> "não", "minimo" -> "mínimo"
  - src/features/quality/pages/DashboardTriador.tsx: :92 "Nao" -> "Não", "possivel" -> "possível", "historico" -> "histórico"; :116 "Nao" -> "Não", "possivel" -> "possível", "ultimas" -> "últimas"; :133 "Nao" -> "Não", "possivel" -> "possível"; :197 "Atualizacao" -> "Atualização", "automatica" -> "automática", "numeros" -> "números", "nao" -> "não"
  - src/plugins/host/PluginHostPage.tsx: :25 "nao" -> "não"; :26 "nao esta instalado ou nao foi" -> "não está instalado ou não foi"; :35 "nao" -> "não"; :36 "nao" -> "não"
  - src/features/inventory/components/AlertaPerdaLogistica.tsx: :23 "separacao" -> "separação"; :49 "sem codigo" -> "sem código"; :52 "nao" -> "não"
  - src/features/receiving/pages/ConferenciaRecebimento.tsx: :381 "conferencia" -> "conferência"; :394 "Conferencia" -> "Conferência"; :457 "conferencia" -> "conferência"
  - src/pages/Ondas.tsx: :157 "Codigo" -> "Código"; :160 "Descricao" -> "Descrição"; :162 "Criacao" -> "Criação"
  - src/pages/RelatoriosAgendados.tsx: :150 "Nao" -> "Não", "possivel" -> "possível"; :153 "Relatorio" -> "Relatório"; :156 "relatorio" -> "relatório"
  - src/pages/admin/SettingsPage.tsx: :120 "acao" -> "ação"; :414 "Padrao" -> "Padrão"; :418 "Alteracoes" -> "Alterações"
  - src/pages/inventory/StockMovementsPage.tsx: :117 "Descricao" -> "Descrição"; :291 "Nao" -> "Não", "possivel" -> "possível", "movimentacoes" -> "movimentações"
  - src/features/inventory/pages/EstoquePage.tsx: :98 "posicao" -> "posição"; :102 "Codigo" -> "Código"
  - src/hooks/useTrocasDevolucoes.ts: :103 "Nao" -> "Não", "possivel" -> "possível", "devolucoes" -> "devoluções", "conexao" -> "conexão"; :249 "alguem" -> "alguém", "ja" -> "já"
  - src/lib/csv.ts: :119 "Cabecalho" -> "Cabeçalho"; :120 "Cabecalho" -> "Cabeçalho"
  - src/lib/erroPermissao.ts: :12 "nao" -> "não", "permissao" -> "permissão"; :12 "Peca" -> "Peça"
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx: :64 "Nao" -> "Não", "possivel" -> "possível"
  - src/components/trocas-page/NovoRegistroDialog.tsx: :62 "numero" -> "número"
  - src/hooks/useTarefas.ts: :81 "nao" -> "não"
  - src/lib/filaOfflineIdb.ts: :41 "indisponivel" -> "indisponível"
  - src/pages/Armazenamento.tsx: :110 "Nao" -> "Não", "possivel" -> "possível"
  - src/pages/Posicoes.tsx: :149 "Codigo" -> "Código", "Secao" -> "Seção", "Nivel" -> "Nível"
  - src/pages/Produtos.tsx: :429 "catalogo" -> "catálogo", "historico" -> "histórico"
  - src/pages/admin/ApiPortalPage.tsx: :110 "publico" -> "público", "nao e mais" -> "não é mais"
  - src/plugins/registry.ts: :75 "permissao" -> "permissão", "nao" -> "não"
  - src/services/barcodeService.ts: :80 "Nao" -> "Não", "possivel" -> "possível", "codigo" -> "código", "unico" -> "único"
  - src/services/batchService.ts: :111 "nao" -> "não"
  - src/i18n/locales/pt-BR.json: nos valores das chaves `dashboard.multiWarehouse.*`, `settings.resetarOperacoes`, `settings.operacoesResetadas*` e `webhookEvents.replay.erro.titulo`, a mesma troca de palavras (Operacoes -> Operações, Visao -> Visão, Nao -> Não, possivel -> possível); as chaves não mudam
  - `src/lib/__tests__/erroPermissao.test.ts:8` e :15, os textos esperados -> "Seu perfil não tem permissão para registrar recebimento. Peça a um supervisor." e "permissão para salvar a conferencia"
  - src/lib/csv.ts:119 e :120 aceitam cabeçalho escrito das duas formas: muda só o texto do aviso
  - Fica sem acento de propósito: "ESTOKI - POSICAO" em src/lib/etiquetasPosicao.ts, texto enviado para a impressora de etiqueta
  - Outros testes que procuram o texto sem acento: `src/features/quality/pages/__tests__/DashboardTriador.erro.test.tsx:105` `Nao foi possivel (carregar as ultimas triagens|contar as triagens)` -> `Não foi possível (carregar as últimas triagens|contar as triagens)`, e :115, :124 e :126 `Atualizacao automatica desconectada` -> `Atualização automática desconectada`; `src/services/__tests__/barcodeService.test.ts:73` `Nao foi possivel gerar um codigo de barras unico` -> `Não foi possível gerar um código de barras único`
  - .i18n-hardcoded-baseline.json: regravar com `node scripts/i18n-hardcoded-check.mjs --update`. A conta sobe 1 em ApiPortalPage.tsx só porque o texto que já existe passa a ter acento; o diff só pode mostrar esse arquivo
  - Os nomes de estado da contagem em src/pages/InventarioCicloDetalhe.tsx:41 e :42 são da E058
- Arquivos: `src/components/security/CodigosDeRecuperacao.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/features/shipping/services/shippingService.ts`, `src/components/produtos/produtoSchema.ts`, `src/features/quality/pages/DashboardTriador.tsx`, `src/plugins/host/PluginHostPage.tsx`, `src/features/inventory/components/AlertaPerdaLogistica.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/pages/Ondas.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/hooks/useTrocasDevolucoes.ts`, `src/lib/csv.ts`, `src/lib/erroPermissao.ts`, `src/components/conferencia/AssinaturaConferenciaDialog.tsx`, `src/components/trocas-page/NovoRegistroDialog.tsx`, `src/hooks/useTarefas.ts`, `src/lib/filaOfflineIdb.ts`, `src/pages/Armazenamento.tsx`, `src/pages/Posicoes.tsx`, `src/pages/Produtos.tsx`, `src/pages/admin/ApiPortalPage.tsx`, `src/plugins/registry.ts`, `src/services/barcodeService.ts`, `src/services/batchService.ts`, `src/i18n/locales/pt-BR.json`, `src/lib/__tests__/erroPermissao.test.ts`, `src/features/quality/pages/__tests__/DashboardTriador.erro.test.tsx`, `src/services/__tests__/barcodeService.test.ts`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - Os trechos que dá para contar sem pegar comentário de código somem: `grep -hE 'possivel|codigos de|lote nao|Codigos de|nao declara|Cada codigo|Cabecalho do|numero inteiro|Estoque maximo|Nenhuma posicao|salvar a conferencia|Peca|ou ja|alguem|Padrao|Criacao|publico|numeros|nao foi|O codigo|fluxo ja|eles nao|sem codigo|Codigo de|Numero do|de codigos|Alteracoes|Plugin nao|os codigos|nao pode ir|Usar codigo|Data Inicio|Relatorio BI|indisponivel|permissao nao|de Inventario|nao registrada|Estoque minimo|mas o historico|Nao autenticado|enviar relatorio|Codigos copiados|Erro de separacao|Informe um numero|Posicoes Pendentes|Quantidade invalida' src/components/security/CodigosDeRecuperacao.tsx src/pages/InventarioCicloDetalhe.tsx src/features/quality/pages/TriagemPage.tsx src/features/shipping/services/shippingService.ts src/components/produtos/produtoSchema.ts src/features/quality/pages/DashboardTriador.tsx src/plugins/host/PluginHostPage.tsx src/features/inventory/components/AlertaPerdaLogistica.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx src/pages/Ondas.tsx src/pages/RelatoriosAgendados.tsx src/pages/admin/SettingsPage.tsx src/pages/inventory/StockMovementsPage.tsx src/features/inventory/pages/EstoquePage.tsx src/hooks/useTrocasDevolucoes.ts src/lib/csv.ts src/lib/erroPermissao.ts src/components/conferencia/AssinaturaConferenciaDialog.tsx src/components/trocas-page/NovoRegistroDialog.tsx src/hooks/useTarefas.ts src/lib/filaOfflineIdb.ts src/pages/Armazenamento.tsx src/pages/Posicoes.tsx src/pages/Produtos.tsx src/pages/admin/ApiPortalPage.tsx src/plugins/registry.ts src/services/barcodeService.ts src/services/batchService.ts | wc -l` → 0 (hoje 70)
  - Em 1366 px, em Perfil, o bloco se chama "Códigos de recuperação" e, ao abrir uma contagem do Inventário cíclico, o segundo título é "Posições pendentes" com acento.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E023, E116, E124
- Status: [ ]

#### E144 — Escrever botões, títulos de card e abas só com a primeira letra maiúscula

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Botões e títulos misturam "Nova Onda de Separação", "Nova onda" e "CONCLUIR ARMAZENAGEM" na mesma tela.
- Usuário percebe: Botões, abas e títulos de card passam a ler como frase normal: "Nova onda", "Salvar rascunho", "Concluir armazenamento".
- Evidência: `src/pages/Armazenamento.tsx:508`, `src/features/quality/components/DefeitoHistorico.tsx:111`, `src/pages/putaway/PutawayPage.tsx:88`, `src/components/ondas/NovoOndaDialog.tsx:166`, `src/components/romaneios/NovoRomaneioDialog.tsx:68`, `src/components/tarefas/NovaTarefaDialog.tsx:48`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx:185`, `src/features/quality/pages/DashboardTriador.tsx:301`, `src/pages/AjustesEstoque.tsx:410`, `src/pages/GestaoTarefas.tsx:166` (271 textos em 136 arquivos, mais 6 digitados em maiúsculas)
- Mudança:
  - Só a primeira letra da frase e os nomes próprios ficam em maiúscula (PADRAO-ALVO B4). Texto digitado todo em maiúscula: src/pages/Armazenamento.tsx:300 `"ATIVO" : "DESATIVADO"` -> `"Ativo" : "Desativado"`; src/pages/Armazenamento.tsx:508 `CONCLUIR ARMAZENAGEM` -> `Concluir armazenamento`; src/features/quality/components/DefeitoHistorico.tsx:111 `HISTÓRICO DE DEFEITOS` -> `Histórico de defeitos`; src/features/quality/components/DefeitoHistorico.tsx:133 `HISTÓRICO DE DEFEITOS` -> `Histórico de defeitos`; src/pages/putaway/PutawayPage.tsx:88 `Armazenamento ativo` (como a E057 deixa) -> `Armazenamento em andamento`; src/pages/AssistenteIA.tsx:218 `ESTOKI AI` -> `Assistente ESTOKI`
  - src/components/ImportExport/ImportResultsCard.tsx: :20 "Resultado da Importação" -> "Resultado da importação"
  - src/components/MFAEnroll.tsx: :81 "Ativar Autenticação 2FA" -> "Ativar autenticação 2FA"; :175 "Verificar Código" -> "Verificar código"
  - src/components/admin/AuditoriaEnterpriseViewer.tsx: :104 "Relatório de Auditoria Enterprise" -> "Relatório de auditoria"
  - src/components/admin/telemetry/TelemetryCharts.tsx: :136 "Alertas ao Longo do Tempo" -> "Alertas ao longo do tempo"; :179 "Distribuição de Severidade" -> "Distribuição de severidade"; :211 "Duração Média / Máxima ao Longo do Tempo" -> "Duração média e máxima ao longo do tempo"; :244 "Alertas por Tabela/RPC" -> "Alertas por tabela"
  - src/components/alertas/AlertasConfigTable.tsx: :240 "Configurações de Alertas" -> "Configurações de alertas"
  - src/components/analytics/abc/ABCActionsList.tsx: :39 "Ações Sugeridas pelo Sistema" -> "Ações sugeridas pelo sistema"
  - src/components/armazenamento/ArmazenamentoItemCard.tsx: :52 "Item a Armazenar" -> "Item a armazenar"
  - src/components/armazenamento/SugestaoCard.tsx: :42 "Sugestão Automática" -> "Sugestão automática"
  - src/components/charts/AlertasCharts.tsx: :55 "Alertas por Severidade" -> "Alertas por severidade"; :82 "Alertas por Status" -> "Alertas por status"
  - src/components/charts/EstoqueCharts.tsx: :55 "Distribuição por Status" -> "Distribuição por status"; :83 "Ocupação por Rua" -> "Ocupação por rua"
  - src/components/charts/GamificacaoCharts.tsx: :62 "Progresso de Conquistas" -> "Progresso de conquistas"
  - src/components/charts/LotesCharts.tsx: :53 "Lotes por Status" -> "Lotes por status"
  - src/components/charts/MovimentacaoCharts.tsx: :60 "Por Tipo de Movimento" -> "Por tipo de movimento"; :87 "Volume por Dia da Semana" -> "Volume por dia da semana"
  - src/components/charts/OndasCharts.tsx: :74 "Ondas por Status" -> "Ondas por status"; :101 "Distribuição de Prioridade" -> "Distribuição de prioridade"
  - src/components/charts/RecebimentoCharts.tsx: :74 "Status dos Recebimentos" -> "Status dos recebimentos"; :102 "Top Fornecedores" -> "Top fornecedores"
  - src/components/charts/RomaneiosCharts.tsx: :44 "Romaneios por Status" -> "Romaneios por status"
  - src/components/charts/TriagemCharts.tsx: :196 "Filtros Estratégicos" -> "Filtros estratégicos"; :214 "Status do Fluxo" -> "Status do fluxo"; :251 "Tendência de Qualidade x Volume" -> "Tendência de qualidade x volume"; :305 "Distribuição por Status" -> "Distribuição por status"; :345 "Pareto de Defeitos" -> "Pareto de defeitos"; :412 "Aplicar Otimização" -> "Aplicar otimização"
  - src/components/common/ErrorBoundary.tsx: :113 "Instabilidade Detectada" -> "Instabilidade detectada"; :145 "Reiniciar App" -> "Reiniciar o sistema"
  - src/components/common/ModuleErrorBoundary.tsx: :31 "Tentar Novamente" -> "Tentar novamente"
  - src/components/common/OnboardingTour.tsx: :90 "Fazer Tour" -> "Fazer tour"
  - src/components/common/RouteErrorBoundary.tsx: :66 "Página Inicial" -> "Página inicial"
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx: :119 "Assinar Conferência" -> "Assinar conferência"; :127 "Assinatura Digital" -> "Assinatura digital"
  - src/components/configuracoes/AlertasConfigCard.tsx: :28 "Parâmetros de Alertas" -> "Parâmetros de alertas"
  - src/components/configuracoes/EstoqueConfigCard.tsx: :26 "Níveis de Estoque" -> "Níveis de estoque"
  - src/components/configuracoes/PreferenciasCard.tsx: :55 "Preferências do Usuário" -> "Preferências do usuário"
  - src/components/dashboard/DashboardCharts.tsx: :81 "Ocupação por Porta-Palete" -> "Ocupação por porta-palete"; :134 "Fluxo Operacional - Últimos 7 dias" -> "Fluxo operacional - Últimos 7 dias"; :187 "Distribuição Global de Status" -> "Distribuição global de status"
  - src/components/divergencias/DivergenciasFornecedores.tsx: :34 "Fornecedores Críticos" -> "Fornecedores críticos"; :65 "Métricas por Fornecedor" -> "Métricas por fornecedor"
  - src/components/divergencias/DivergenciasVisaoGeral.tsx: :28 "Evolução Diária" -> "Evolução diária"; :64 "Distribuição por Tipo" -> "Distribuição por tipo"
  - src/components/etiquetas/GeradorEtiquetas.tsx: :94 "🏷️ Gerar Etiquetas QR Code" -> "Gerar etiquetas QR code"
  - src/components/filters/SavedFiltersDropdown.tsx: :79 "Filtros Salvos" -> "Filtros salvos"; :174 "Salvar Filtro" -> "Salvar filtro"
  - src/components/fornecedores/DashboardFornecedores.tsx: :189 "Fornecedores Críticos" -> "Fornecedores críticos"; :250 "Distribuição por Classificação" -> "Distribuição por classificação"
  - src/components/fornecedores/FornecedoresVisaoGeral.tsx: :82 "Por Classificação" -> "Por classificação"; :110 "Top Fornecedores" -> "Top fornecedores"
  - src/components/gamificacao/DesafiosDiarios.tsx: :136 "Desafios do Dia" -> "Desafios do dia"; :156 "Desafios do Dia" -> "Desafios do dia"; :176 "Desafios do Dia" -> "Desafios do dia"
  - src/components/gamificacao/GamificacaoLoja.tsx: :195 "Histórico de Compras" -> "Histórico de compras"
  - src/components/gamificacao/PlacarLideres.tsx: :38 "Placar de Líderes" -> "Placar de líderes"; :63 "Placar de Líderes" -> "Placar de líderes"; :83 "Placar de Líderes" -> "Placar de líderes"
  - src/components/gamificacao/StreakSystem.tsx: :181 "Sistema de Streak" -> "Sequência de dias"
  - src/components/governanca/CheckpointsTab.tsx: :47 "Checkpoints Obrigatórios" -> "Checkpoints obrigatórios"; :56 "Registrar Checkpoint" -> "Registrar checkpoint"; :61 "Registrar Checkpoint de Zona" -> "Registrar checkpoint de zona"; :110 "Registrar Checkpoint" -> "Registrar checkpoint"
  - src/components/governanca/CustodiaTab.tsx: :61 "Cadeia de Custódia" -> "Cadeia de custódia"; :70 "Nova Transferência" -> "Nova transferência"; :75 "Registrar Transferência de Custódia" -> "Registrar transferência de custódia"; :142 "Registrar com Assinatura Digital" -> "Registrar com assinatura digital"
  - src/components/governanca/OcorrenciasTab.tsx: :88 "Ocorrências de Perda" -> "Ocorrências de perda"; :97 "Registrar Ocorrência" -> "Registrar ocorrência"; :102 "Nova Ocorrência de Perda" -> "Nova ocorrência de perda"; :161 "Registrar Ocorrência" -> "Registrar ocorrência"; :220 "Emitir Parecer —" -> "Emitir parecer:"; :254 "Encerrar com Parecer" -> "Encerrar com parecer"
  - src/components/inventario/CicloCard.tsx: :140 "Ver Detalhes" -> "Ver detalhes"
  - src/components/inventario/InventarioConfigTab.tsx: :122 "Configurações do Inventário" -> "Configurações do inventário"; :182 "Salvar Configurações" -> "Salvar configurações"
  - src/components/inventario/InventarioDashboardTab.tsx: :65 "Distribuição por Status" -> "Distribuição por status"; :93 "Acuracidade por Ciclo" -> "Acuracidade por ciclo"
  - src/components/inventario/NovoCicloDialog.tsx: :95 "Novo Ciclo de Inventário" -> "Novo ciclo de inventário"; :179 "Criar Ciclo" -> "Criar ciclo"
  - src/components/kpis-page/KPICharts.tsx: :39 "Evolução Diária - Triagem" -> "Evolução diária - Triagem"; :86 "Média Semanal - Itens Triados" -> "Média semanal - Itens triados"
  - src/components/kpis-page/KPIMetasTable.tsx: :41 "Nova Meta" -> "Nova meta"
  - src/components/notifications/NotificationCenter.tsx: :165 "Ativar Notificações Push" -> "Ativar notificações push"
  - src/components/ondas/NovoOndaDialog.tsx: :166 "Nova Onda" -> "Nova onda"; :171 "Nova Onda de Separação" -> "Nova onda de separação"; :244 "Criar Onda" -> "Criar onda"
  - src/components/produtividade/ProdutividadeCharts.tsx: :88 "Por Operador" -> "Por operador"; :118 "Perfil do Operador" -> "Perfil do operador"
  - src/components/produtividade/ProdutividadeRanking.tsx: :46 "Ranking de Produtividade" -> "Ranking de produtividade"
  - src/components/produtos/BulkImportDialog.tsx: :84 "Importar Produtos" -> "Importar produtos"
  - src/components/rastreabilidade/BuscaProdutoTab.tsx: :36 "Buscar Histórico de Produto" -> "Buscar histórico de produto"
  - src/components/romaneios/NovoRomaneioDialog.tsx: :68 "Novo Romaneio" -> "Novo romaneio"; :248 "Criar Romaneio" -> "Criar romaneio"
  - src/components/scanner/BarcodeScanner.tsx: :227 "Iniciar Scanner" -> "Iniciar scanner"
  - src/components/scanner/QRScanner.tsx: :158 "Tentar Novamente" -> "Tentar novamente"; :167 "Iniciar Scanner" -> "Iniciar scanner"; :204 "Parar Scanner" -> "Parar scanner"
  - src/components/scanner/ScannerOCR.tsx: :124 "Tirar Foto" -> "Tirar foto"; :142 "Selecionar Arquivo" -> "Selecionar arquivo"
  - src/components/security/AccessControl.tsx: :105 "Reset Senha" -> "Redefinir senha"; :115 "Seu Nível de Acesso" -> "Seu nível de acesso"; :154 "Suas Permissões" -> "Suas permissões"
  - src/components/security/ActiveSessions.tsx: :105 "Sessões Ativas" -> "Sessões ativas"; :110 "Encerrar Todas" -> "Encerrar todas"
  - src/components/security/DeviceManagement.tsx: :131 "Dispositivos Conhecidos" -> "Dispositivos conhecidos"
  - src/components/security/GeoBlockingManager.tsx: :77 "Bloqueio Geográfico" -> "Bloqueio geográfico"
  - src/components/security/MFASettings.tsx: :167 "Métodos de Autenticação" -> "Métodos de autenticação"
  - src/components/security/PasskeySettings.tsx: :105 "Passkeys / Login Biométrico" -> "Passkeys e login por biometria"; :133 "Passkeys / Login Biométrico" -> "Passkeys e login por biometria"; :143 "Adicionar Passkey" -> "Adicionar passkey"; :148 "Registrar Nova Passkey" -> "Registrar nova passkey"; :196 "Registrar Passkey" -> "Registrar passkey"
  - src/components/security/PasswordResetApproval.tsx: :124 "Solicitar Reset" -> "Pedir nova senha"; :146 "Solicitar Reset de Senha" -> "Pedir nova senha"; :170 "Enviar Solicitação" -> "Enviar solicitação"; :178 "Minhas Solicitações" -> "Minhas solicitações"; :222 "Solicitações de Reset de Senha" -> "Pedidos de nova senha"
  - src/components/security/PermissionsManager.tsx: :156 "Gerenciador de Permissões" -> "Gerenciador de permissões"; :271 "Conceder Todas" -> "Conceder todas"; :280 "Revogar Todas" -> "Revogar todas"
  - src/components/security/SecurityAlerts.tsx: :157 "Configurações de Alertas" -> "Configurações de alertas"; :239 "Testar Notificação" -> "Testar notificação"; :261 "Eventos de Segurança Recentes" -> "Eventos de segurança recentes"
  - src/components/security/SecurityOverview.tsx: :182 "Pontuação de Segurança" -> "Pontuação de segurança"; :207 "Lista de Verificação de Segurança" -> "Lista de verificação de segurança"
  - src/components/tarefas/NovaTarefaDialog.tsx: :48 "Nova Tarefa" -> "Nova tarefa"
  - src/components/tarefas/TarefaCharts.tsx: :26 "Por Status" -> "Por status"; :54 "Por Tipo" -> "Por tipo"
  - src/components/telemetry/TelemetryOffenders.tsx: :18 "Tabelas Mais Problemáticas" -> "Tabelas mais problemáticas"
  - src/components/trocas-page/NovoRegistroDialog.tsx: :97 "Novo Registro" -> "Novo registro"
  - src/components/trocas/TrocasCharts.tsx: :37 "Distribuição por Tipo" -> "Distribuição por tipo"; :67 "Por Status" -> "Por status"; :98 "Por Fornecedor" -> "Por fornecedor"
  - src/components/versioning/VersionHistory.tsx: :189 "Restaurar Versão" -> "Restaurar versão"
  - src/features/analytics/pages/ABCAnalysisPage.tsx: :113 "Análise Detalhada" -> "Análise detalhada"; :114 "Lista de Produtos" -> "Lista de produtos"; :115 "Plano de Ação" -> "Plano de ação"
  - src/features/analytics/pages/RealtimeDashboardPage.tsx: :332 "Atividade do Dia" -> "Atividade do dia"
  - src/features/dashboard/components/IndexAtividade.tsx: :81 "Atividade Recente" -> "Atividade recente"
  - src/features/dashboard/components/IndexOcupacaoCard.tsx: :37 "Status de Ocupação" -> "Status de ocupação"; :45 "Mapa Visual" -> "Mapa visual"
  - src/features/dashboard/components/IndexOperations.tsx: :76 "Operações Rápidas" -> "Operações rápidas"
  - src/features/dashboard/components/IndexQuickStats.tsx: :75 "Fluxo Diário" -> "Fluxo diário"
  - src/features/inventory/components/AlertaPerdaLogistica.tsx: :65 "Alertas de Perda Logística" -> "Alertas de perda logística"
  - src/features/inventory/components/NovaPosicaoDialog.tsx: :49 "Nova Posição" -> "Nova posição"; :55 "Cadastrar Posição de Estoque" -> "Cadastrar posição de estoque"
  - src/features/inventory/components/inventory-page/InventoryActionCards.tsx: :24 "Inventário Cíclico" -> "Inventário cíclico"; :52 "Histórico de Fluxo" -> "Histórico de fluxo"
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx: :54 "Itens da Sessão Atual" -> "Itens da sessão atual"
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx: :52 "Ver Rastreio" -> "Ver rastreio"; :83 "Alocar Produto" -> "Alocar produto"; :92 "Liberar Posição" -> "Liberar posição"; :101 "Cancelar Reserva" -> "Cancelar reserva"; :110 "Bloquear Posição" -> "Bloquear posição"
  - src/features/inventory/pages/EstoquePage.tsx: :419 "Nova Posição" -> "Nova posição"; :613 "Lista Ocupada" -> "Lista ocupada"
  - src/features/inventory/pages/InventarioCiclico.tsx: :125 "Novo Ciclo" -> "Novo ciclo"
  - src/features/inventory/pages/InventoryPage.tsx: :72 "Nova Contagem" -> "Nova contagem"
  - src/features/quality/components/AmostragemProgresso.tsx: :36 "Amostragem em Andamento" -> "Amostragem em andamento"
  - src/features/quality/components/AmostragemSelecao.tsx: :48 "Amostragem Automática" -> "Amostragem automática"
  - src/features/quality/components/VolumeContagem.tsx: :95 "Controle de Volumes e Integridade" -> "Controle de volumes e integridade"; :310 "Ocorrência Crítica" -> "Ocorrência crítica"; :344 "Confirmar Volume" -> "Confirmar volume"
  - src/features/quality/components/formulario/ChecklistCard.tsx: :19 "Checklist de Inspeção" -> "Checklist de inspeção"
  - src/features/quality/components/formulario/RepairControlWorkflow.tsx: :69 "Workflow de Conserto" -> "Etapas do conserto"; :158 "Configurar Retrabalho" -> "Configurar retrabalho"
  - src/features/quality/components/formulario/ResultadoInspecaoCard.tsx: :41 "Resultado Final da Inspeção" -> "Resultado final da inspeção"
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx: :185 "Salvar Rascunho" -> "Salvar rascunho"; :193 "Validar Parcial" -> "Validar parcial"
  - src/features/quality/components/triagem-page/QuickScanner.tsx: :66 "Scanner Rápido" -> "Scanner rápido"; :126 "Novo Scan" -> "Nova leitura"; :132 "Ir para Triagem" -> "Ir para triagem"
  - src/features/quality/pages/DashboardTriador.tsx: :292 "Acesso Rápido" -> "Acesso rápido"; :301 "Iniciar Nova Triagem" -> "Iniciar nova triagem"; :312 "Consultar Estoque" -> "Consultar estoque"; :398 "Evolução Semanal" -> "Evolução semanal"; :433 "Atividade Recente" -> "Atividade recente"; :491 "Streak Ativo!" -> "Sequência ativa!"; :582 "Classificação Geral" -> "Classificação geral"; :639 "Desafios do Dia" -> "Desafios do dia"
  - src/features/quality/pages/FormularioTriagem.tsx: :701 "Fase 1: Conferência de Volumes" -> "Fase 1: Conferência de volumes"; :759 "Fase 2: Amostragem Estatística" -> "Fase 2: Amostragem estatística"; :818 "Fase 4: Evidências Fotográficas" -> "Fase 4: Evidências fotográficas"; :971 "Próxima Fase" -> "Próxima fase"; :1042 "Excelente Trabalho!" -> "Excelente trabalho!"
  - src/features/quality/pages/TriagemPage.tsx: :447 "Nova Triagem" -> "Nova triagem"
  - src/features/receiving/components/NovoRecebimentoDialog.tsx: :153 "Novo Recebimento" -> "Novo recebimento"; :175 "Criar Recebimento" -> "Criar recebimento"
  - src/features/receiving/pages/ConferenciaRecebimento.tsx: :702 "Validação de Fluxo" -> "Validação de fluxo"
  - src/features/shipping/components/ExpedicaoTimeline.tsx: :86 "Timeline de Expedição" -> "Linha do tempo da expedição"
  - src/features/shipping/components/VolumeChecklist.tsx: :49 "Conferência de Romaneios" -> "Conferência de romaneios"
  - src/pages/AjustesEstoque.tsx: :226 "Novo Ajuste" -> "Novo ajuste"; :231 "Solicitar Ajuste de Quantidade" -> "Solicitar ajuste de quantidade"; :410 "Enviar para Aprovação" -> "Enviar para aprovação"; :420 "Histórico de Ajustes" -> "Histórico de ajustes"
  - src/pages/Armazenamento.tsx: :344 "Auditoria de Capacidade" -> "Auditoria de capacidade"
  - src/pages/Dashboard.tsx: :198 "Atividade Operacional" -> "Atividade operacional"; :218 "Ver Log Completo" -> "Ver log completo"
  - src/pages/DashboardTrocas.tsx: :106 "Ver Todas" -> "Ver todas"; :148 "Últimos Registros" -> "Últimos registros"
  - src/pages/EndereçamentoAutomatico.tsx: :284 "Posições Sugeridas" -> "Posições sugeridas"; :343 "Armazenar Aqui" -> "Armazenar aqui"
  - src/pages/FornecedoresAvancado.tsx: :186 "Ranking de Scores" -> "Ranking por nota"; :231 "Top Fornecedores" -> "Top fornecedores"
  - src/pages/GestaoTarefas.tsx: :166 "Nova Tarefa" -> "Nova tarefa"
  - src/pages/Hub.tsx: :95 "Sincronizar Tudo" -> "Sincronizar tudo"; :112 "Compartilhamento de Dados" -> "Compartilhamento de dados"; :125 "Autenticação Unificada" -> "Autenticação unificada"; :138 "Endpoints de Rede" -> "Endereços de rede"; :152 "Unidades Conectadas" -> "Unidades conectadas"
  - src/pages/IntegracaoTransportadoras.tsx: :256 "Rastrear Código" -> "Rastrear código"
  - src/pages/InventarioCicloDetalhe.tsx: :377 "Finalizar Ciclo" -> "Finalizar ciclo"; :391 "Cancelar Ciclo" -> "Cancelar ciclo"
  - src/pages/ModoOffline.tsx: :204 "Sincronizar Tudo" -> "Sincronizar tudo"
  - src/pages/Posicoes.tsx: :241 "Nova Posição" -> "Nova posição"
  - src/pages/Produtividade.tsx: :97 "Visão Geral" -> "Visão geral"
  - src/pages/Produtos.tsx: :254 "Novo Produto" -> "Novo produto"
  - src/pages/Rastreabilidade.tsx: :105 "Buscar Produto" -> "Buscar produto"
  - src/pages/RelatorioDivergencias.tsx: :115 "Visão Geral" -> "Visão geral"; :116 "Por Fornecedor" -> "Por fornecedor"
  - src/pages/RelatorioFornecedores.tsx: :95 "Visão Geral" -> "Visão geral"
  - src/pages/Relatorios.tsx: :555 "Evolução Diária" -> "Evolução diária"; :608 "Por Tipo" -> "Por tipo"; :657 "Rupturas de Estoque" -> "Rupturas de estoque"; :681 "Produtos Monitorados" -> "Produtos monitorados"
  - src/pages/RelatoriosAgendados.tsx: :186 "Novo Agendamento" -> "Novo agendamento"; :191 "Novo Relatório Agendado" -> "Novo relatório agendado"; :257 "Criar Agendamento" -> "Criar agendamento"
  - src/pages/Romaneios.tsx: :408 "Novo Romaneio" -> "Novo romaneio"; :635 "Iniciar Rota" -> "Iniciar rota"
  - src/pages/Scanner.tsx: :347 "Novo Scan" -> "Nova leitura"; :354 "Ver Detalhes" -> "Ver detalhes"; :384 "Histórico de Scans" -> "Histórico de leituras"
  - src/pages/Seguranca.tsx: :38 "Visão Geral" -> "Visão geral"
  - src/pages/admin/AuditLogPage.tsx: :146 "Total de Eventos" -> "Total de eventos"; :158 "Eventos Hoje" -> "Eventos hoje"; :209 "Histórico Detalhado" -> "Histórico detalhado"; :286 "Detalhes do Evento" -> "Detalhes do evento"
  - src/pages/admin/AuditoriaCriticaPage.tsx: :480 "Painel de Auditoria Crítica" -> "Painel de auditoria crítica"
  - src/pages/admin/SettingsPage.tsx: :192 "Identidade do Armazém" -> "Identidade do armazém"; :230 "Regras de Operação" -> "Regras de operação"; :375 "Manutenção de Dados" -> "Manutenção de dados"; :414 "Restaurar Padrão" (acento posto pela E143) -> "Restaurar padrão"
  - src/pages/admin/SimulationPage.tsx: :204 "Iniciar Simulação" -> "Iniciar simulação"; :228 "Relatório de Execução" -> "Relatório de execução"
  - src/pages/admin/UsersPage.tsx: :681 "Sessões Ativas" -> "Sessões ativas"
  - src/pages/categories/CategoriesPage.tsx: :218 "Nova Categoria" -> "Nova categoria"
  - src/pages/customers/CustomersPage.tsx: :212 "Novo Cliente" -> "Novo cliente"
  - src/pages/help/HelpPage.tsx: :87 "Perguntas Frequentes" -> "Perguntas frequentes"; :141 "Falar com Consultor" -> "Falar com consultor"
  - src/pages/inventory/StockMovementsPage.tsx: :234 "Linha do Tempo" -> "Linha do tempo"
  - src/pages/orders/OrdersPage.tsx: :209 "Novo Pedido" -> "Novo pedido"; :228 "Novo Pedido" -> "Novo pedido"; :317 "Novo Pedido" -> "Novo pedido"
  - src/pages/profile/ProfilePage.tsx: :327 "Informações Básicas" -> "Informações básicas"; :389 "Segurança e Acesso" -> "Segurança e acesso"; :467 "Dispositivos Conectados" -> "Dispositivos conectados"; :543 "Estatísticas Operacionais" -> "Estatísticas operacionais"; :578 "Sair da Conta" -> "Sair da conta"
  - src/pages/putaway/PutawayPage.tsx: :170 "Escanear Local de Destino" -> "Escanear local de destino"; :189 "Finalizar Armazenamento" -> "Finalizar armazenamento"
  - src/pages/quality/QualityPage.tsx: :166 "Nova Inspeção" -> "Nova inspeção"; :206 "Rejeições Críticas" -> "Rejeições críticas"; :264 "Ver Detalhes" -> "Ver detalhes"
  - src/pages/warehouses/WarehousesPage.tsx: :244 "Novo Armazém" -> "Novo armazém"
  - Testes que procuram o texto antigo: `src/features/quality/pages/__tests__/FormularioTriagem.etapas.test.tsx:159` `Fase 1: Conferência de Volumes` -> `Fase 1: Conferência de volumes`; `src/pages/admin/__tests__/UsersPagePapelProprio.test.tsx:55` e :56 `"Alterar Cargo"` -> `"Alterar papel"`. Os que usam `/.../i` não mudam
  - Os textos de cross-docking em Armazenamento são da E075 e os nomes de estado, da E058; nome de tela é da E127; a caixa alta feita por estilo é da E047; acento é da E143
- Arquivos: `src/pages/Armazenamento.tsx`, `src/features/quality/components/DefeitoHistorico.tsx`, `src/pages/putaway/PutawayPage.tsx`, `src/pages/AssistenteIA.tsx`, `src/components/ImportExport/ImportResultsCard.tsx`, `src/components/MFAEnroll.tsx`, `src/components/admin/AuditoriaEnterpriseViewer.tsx`, `src/components/admin/telemetry/TelemetryCharts.tsx`, `src/components/alertas/AlertasConfigTable.tsx`, `src/components/analytics/abc/ABCActionsList.tsx`, `src/components/armazenamento/ArmazenamentoItemCard.tsx`, `src/components/armazenamento/SugestaoCard.tsx`, `src/components/charts/AlertasCharts.tsx`, `src/components/charts/EstoqueCharts.tsx`, `src/components/charts/GamificacaoCharts.tsx`, `src/components/charts/LotesCharts.tsx`, `src/components/charts/MovimentacaoCharts.tsx`, `src/components/charts/OndasCharts.tsx`, `src/components/charts/RecebimentoCharts.tsx`, `src/components/charts/RomaneiosCharts.tsx`, `src/components/charts/TriagemCharts.tsx`, `src/components/common/ErrorBoundary.tsx`, `src/components/common/ModuleErrorBoundary.tsx`, `src/components/common/OnboardingTour.tsx`, `src/components/common/RouteErrorBoundary.tsx`, `src/components/conferencia/AssinaturaConferenciaDialog.tsx`, `src/components/configuracoes/AlertasConfigCard.tsx`, `src/components/configuracoes/EstoqueConfigCard.tsx`, `src/components/configuracoes/PreferenciasCard.tsx`, `src/components/dashboard/DashboardCharts.tsx`, `src/components/divergencias/DivergenciasFornecedores.tsx`, `src/components/divergencias/DivergenciasVisaoGeral.tsx`, `src/components/etiquetas/GeradorEtiquetas.tsx`, `src/components/filters/SavedFiltersDropdown.tsx`, `src/components/fornecedores/DashboardFornecedores.tsx`, `src/components/fornecedores/FornecedoresVisaoGeral.tsx`, `src/components/gamificacao/DesafiosDiarios.tsx`, `src/components/gamificacao/GamificacaoLoja.tsx`, `src/components/gamificacao/PlacarLideres.tsx`, `src/components/gamificacao/StreakSystem.tsx`, `src/components/governanca/CheckpointsTab.tsx`, `src/components/governanca/CustodiaTab.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/components/inventario/CicloCard.tsx`, `src/components/inventario/InventarioConfigTab.tsx`, `src/components/inventario/InventarioDashboardTab.tsx`, `src/components/inventario/NovoCicloDialog.tsx`, `src/components/kpis-page/KPICharts.tsx`, `src/components/kpis-page/KPIMetasTable.tsx`, `src/components/notifications/NotificationCenter.tsx`, `src/components/ondas/NovoOndaDialog.tsx`, `src/components/produtividade/ProdutividadeCharts.tsx`, `src/components/produtividade/ProdutividadeRanking.tsx`, `src/components/produtos/BulkImportDialog.tsx`, `src/components/rastreabilidade/BuscaProdutoTab.tsx`, `src/components/romaneios/NovoRomaneioDialog.tsx`, `src/components/scanner/BarcodeScanner.tsx`, `src/components/scanner/QRScanner.tsx`, `src/components/scanner/ScannerOCR.tsx`, `src/components/security/AccessControl.tsx`, `src/components/security/ActiveSessions.tsx`, `src/components/security/DeviceManagement.tsx`, `src/components/security/GeoBlockingManager.tsx`, `src/components/security/MFASettings.tsx`, `src/components/security/PasskeySettings.tsx`, `src/components/security/PasswordResetApproval.tsx`, `src/components/security/PermissionsManager.tsx`, `src/components/security/SecurityAlerts.tsx`, `src/components/security/SecurityOverview.tsx`, `src/components/tarefas/NovaTarefaDialog.tsx`, `src/components/tarefas/TarefaCharts.tsx`, `src/components/telemetry/TelemetryOffenders.tsx`, `src/components/trocas-page/NovoRegistroDialog.tsx`, `src/components/trocas/TrocasCharts.tsx`, `src/components/versioning/VersionHistory.tsx`, `src/features/analytics/pages/ABCAnalysisPage.tsx`, `src/features/analytics/pages/RealtimeDashboardPage.tsx`, `src/features/dashboard/components/IndexAtividade.tsx`, `src/features/dashboard/components/IndexOcupacaoCard.tsx`, `src/features/dashboard/components/IndexOperations.tsx`, `src/features/dashboard/components/IndexQuickStats.tsx`, `src/features/inventory/components/AlertaPerdaLogistica.tsx`, `src/features/inventory/components/NovaPosicaoDialog.tsx`, `src/features/inventory/components/inventory-page/InventoryActionCards.tsx`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx`, `src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/features/inventory/pages/InventarioCiclico.tsx`, `src/features/inventory/pages/InventoryPage.tsx`, `src/features/quality/components/AmostragemProgresso.tsx`, `src/features/quality/components/AmostragemSelecao.tsx`, `src/features/quality/components/VolumeContagem.tsx`, `src/features/quality/components/formulario/ChecklistCard.tsx`, `src/features/quality/components/formulario/RepairControlWorkflow.tsx`, `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx`, `src/features/quality/components/triagem-page/QuickScanner.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/features/receiving/components/NovoRecebimentoDialog.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/features/shipping/components/ExpedicaoTimeline.tsx`, `src/features/shipping/components/VolumeChecklist.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/Dashboard.tsx`, `src/pages/DashboardTrocas.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/FornecedoresAvancado.tsx`, `src/pages/GestaoTarefas.tsx`, `src/pages/Hub.tsx`, `src/pages/IntegracaoTransportadoras.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/pages/ModoOffline.tsx`, `src/pages/Posicoes.tsx`, `src/pages/Produtividade.tsx`, `src/pages/Produtos.tsx`, `src/pages/Rastreabilidade.tsx`, `src/pages/RelatorioDivergencias.tsx`, `src/pages/RelatorioFornecedores.tsx`, `src/pages/Relatorios.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/pages/Romaneios.tsx`, `src/pages/Scanner.tsx`, `src/pages/Seguranca.tsx`, `src/pages/admin/AuditLogPage.tsx`, `src/pages/admin/AuditoriaCriticaPage.tsx`, `src/pages/admin/SettingsPage.tsx`, `src/pages/admin/SimulationPage.tsx`, `src/pages/admin/UsersPage.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/pages/help/HelpPage.tsx`, `src/pages/inventory/StockMovementsPage.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/pages/quality/QualityPage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/features/quality/pages/__tests__/FormularioTriagem.etapas.test.tsx`, `src/pages/admin/__tests__/UsersPagePapelProprio.test.tsx`
- Aceite:
  - Os textos mais repetidos saem da forma antiga: `grep -hE 'Visão Geral|Registrar Checkpoint|Placar de Líderes|Novo Pedido|Nova Posição|Distribuição por Status|Tentar Novamente|Solicitar Reset|Sincronizar Tudo|Registrar Ocorrência|Novo Scan|Novo Romaneio|Novo Ciclo|Nova Triagem|Nova Tarefa|Nova Onda|Iniciar Scanner|Distribuição por Tipo|Configurações de Alertas|Atividade Recente|Assinatura Digital|Últimos Registros|Workflow de Conserto|Volume por Dia da Semana|Verificar Código|Ver Todas|Ver Rastreio|Ver Log Completo|Validação de Fluxo|Unidades Conectadas|Total de Eventos|Tirar Foto|Timeline de Expedição|Testar Notificação|Tendência de Qualidade x Volume|Tabelas Mais Problemáticas|Sugestão Automática|Suas Permissões|Streak Ativo!|Status dos Recebimentos|Status do Fluxo|Status de Ocupação|Solicitações de Reset de Senha|Solicitar Reset de Senha|Solicitar Ajuste de Quantidade|Sistema de Streak|Seu Nível de Acesso|Selecionar Arquivo|Segurança e Acesso|Scanner Rápido' src/components/ImportExport/ImportResultsCard.tsx src/components/MFAEnroll.tsx src/components/admin/AuditoriaEnterpriseViewer.tsx src/components/admin/telemetry/TelemetryCharts.tsx src/components/alertas/AlertasConfigTable.tsx src/components/analytics/abc/ABCActionsList.tsx src/components/armazenamento/ArmazenamentoItemCard.tsx src/components/armazenamento/SugestaoCard.tsx src/components/charts/AlertasCharts.tsx src/components/charts/EstoqueCharts.tsx src/components/charts/GamificacaoCharts.tsx src/components/charts/LotesCharts.tsx src/components/charts/MovimentacaoCharts.tsx src/components/charts/OndasCharts.tsx src/components/charts/RecebimentoCharts.tsx src/components/charts/RomaneiosCharts.tsx src/components/charts/TriagemCharts.tsx src/components/common/ErrorBoundary.tsx src/components/common/ModuleErrorBoundary.tsx src/components/common/OnboardingTour.tsx src/components/common/RouteErrorBoundary.tsx src/components/conferencia/AssinaturaConferenciaDialog.tsx src/components/configuracoes/AlertasConfigCard.tsx src/components/configuracoes/EstoqueConfigCard.tsx src/components/configuracoes/PreferenciasCard.tsx src/components/dashboard/DashboardCharts.tsx src/components/divergencias/DivergenciasFornecedores.tsx src/components/divergencias/DivergenciasVisaoGeral.tsx src/components/etiquetas/GeradorEtiquetas.tsx src/components/filters/SavedFiltersDropdown.tsx src/components/fornecedores/DashboardFornecedores.tsx src/components/fornecedores/FornecedoresVisaoGeral.tsx src/components/gamificacao/DesafiosDiarios.tsx src/components/gamificacao/GamificacaoLoja.tsx src/components/gamificacao/PlacarLideres.tsx src/components/gamificacao/StreakSystem.tsx src/components/governanca/CheckpointsTab.tsx src/components/governanca/CustodiaTab.tsx src/components/governanca/OcorrenciasTab.tsx src/components/inventario/CicloCard.tsx src/components/inventario/InventarioConfigTab.tsx src/components/inventario/InventarioDashboardTab.tsx src/components/inventario/NovoCicloDialog.tsx src/components/kpis-page/KPICharts.tsx src/components/kpis-page/KPIMetasTable.tsx src/components/notifications/NotificationCenter.tsx src/components/ondas/NovoOndaDialog.tsx src/components/produtividade/ProdutividadeCharts.tsx src/components/produtividade/ProdutividadeRanking.tsx src/components/produtos/BulkImportDialog.tsx src/components/rastreabilidade/BuscaProdutoTab.tsx src/components/romaneios/NovoRomaneioDialog.tsx src/components/scanner/BarcodeScanner.tsx src/components/scanner/QRScanner.tsx src/components/scanner/ScannerOCR.tsx src/components/security/AccessControl.tsx src/components/security/ActiveSessions.tsx src/components/security/DeviceManagement.tsx src/components/security/GeoBlockingManager.tsx src/components/security/MFASettings.tsx src/components/security/PasskeySettings.tsx src/components/security/PasswordResetApproval.tsx src/components/security/PermissionsManager.tsx src/components/security/SecurityAlerts.tsx src/components/security/SecurityOverview.tsx src/components/tarefas/NovaTarefaDialog.tsx src/components/tarefas/TarefaCharts.tsx src/components/telemetry/TelemetryOffenders.tsx src/components/trocas-page/NovoRegistroDialog.tsx src/components/trocas/TrocasCharts.tsx src/components/versioning/VersionHistory.tsx src/features/analytics/pages/ABCAnalysisPage.tsx src/features/analytics/pages/RealtimeDashboardPage.tsx src/features/dashboard/components/IndexAtividade.tsx src/features/dashboard/components/IndexOcupacaoCard.tsx src/features/dashboard/components/IndexOperations.tsx src/features/dashboard/components/IndexQuickStats.tsx src/features/inventory/components/AlertaPerdaLogistica.tsx src/features/inventory/components/NovaPosicaoDialog.tsx src/features/inventory/components/inventory-page/InventoryActionCards.tsx src/features/inventory/components/inventory-page/InventorySessionList.tsx src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx src/features/inventory/pages/EstoquePage.tsx src/features/inventory/pages/InventarioCiclico.tsx src/features/inventory/pages/InventoryPage.tsx src/features/quality/components/AmostragemProgresso.tsx src/features/quality/components/AmostragemSelecao.tsx src/features/quality/components/VolumeContagem.tsx src/features/quality/components/formulario/ChecklistCard.tsx src/features/quality/components/formulario/RepairControlWorkflow.tsx src/features/quality/components/formulario/ResultadoInspecaoCard.tsx src/features/quality/components/formulario/TriagemHeaderCard.tsx src/features/quality/components/triagem-page/QuickScanner.tsx src/features/quality/pages/DashboardTriador.tsx src/features/quality/pages/FormularioTriagem.tsx src/features/quality/pages/TriagemPage.tsx src/features/receiving/components/NovoRecebimentoDialog.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx src/features/shipping/components/ExpedicaoTimeline.tsx src/features/shipping/components/VolumeChecklist.tsx src/pages/AjustesEstoque.tsx src/pages/Armazenamento.tsx src/pages/AssistenteIA.tsx src/pages/Dashboard.tsx src/pages/DashboardTrocas.tsx src/pages/EndereçamentoAutomatico.tsx src/pages/FornecedoresAvancado.tsx src/pages/GestaoTarefas.tsx src/pages/Hub.tsx src/pages/IntegracaoTransportadoras.tsx src/pages/InventarioCicloDetalhe.tsx src/pages/ModoOffline.tsx src/pages/Posicoes.tsx src/pages/Produtividade.tsx src/pages/Produtos.tsx src/pages/Rastreabilidade.tsx src/pages/RelatorioDivergencias.tsx src/pages/RelatorioFornecedores.tsx src/pages/Relatorios.tsx src/pages/RelatoriosAgendados.tsx src/pages/Romaneios.tsx src/pages/Scanner.tsx src/pages/Seguranca.tsx src/pages/admin/AuditLogPage.tsx src/pages/admin/AuditoriaCriticaPage.tsx src/pages/admin/SettingsPage.tsx src/pages/admin/SimulationPage.tsx src/pages/admin/UsersPage.tsx src/pages/categories/CategoriesPage.tsx src/pages/customers/CustomersPage.tsx src/pages/help/HelpPage.tsx src/pages/inventory/StockMovementsPage.tsx src/pages/orders/OrdersPage.tsx src/pages/profile/ProfilePage.tsx src/pages/putaway/PutawayPage.tsx src/pages/quality/QualityPage.tsx src/pages/warehouses/WarehousesPage.tsx | wc -l` → 0 (hoje 77)
  - Nada fica digitado todo em maiúsculas nessas telas: `grep -hE 'CONCLUIR ARMAZENAGEM|"DESATIVADO"|HISTÓRICO DE DEFEITOS|ARMAZENAMENTO ATIVO|^ *ESTOKI AI$' src/pages/AssistenteIA.tsx src/features/quality/components/DefeitoHistorico.tsx src/pages/putaway/PutawayPage.tsx src/pages/Armazenamento.tsx | wc -l` → 0 (hoje 6)
  - Em 1366 px, em Ondas, Romaneios e Tarefas, o botão principal mostra "Nova onda", "Novo romaneio" e "Nova tarefa".
- Impacto: M · Esforço: G · Risco: B
- Depende de: E047, E112, E127, E143
- Status: [ ]

#### E145 — Trocar inglês e códigos internos por palavras do dia a dia

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: A tela mostra "porta_palete", "critico", "UPDATE", "Quality Intelligence 2.0", "Handoff Realizado" e botões só com "Item" ou "Template".
- Usuário percebe: No lugar de códigos e inglês aparecem palavras comuns: Porta-palete, Crítico, Alteração, Enviado para a triagem, Adicionar item.
- Evidência: `src/components/alertas/AlertasConfigTable.tsx:142`, `src/components/governanca/OcorrenciasTab.tsx:182`, `src/features/inventory/components/posicao-detalhes/PosicaoInfoCard.tsx:16`, `src/features/picking/pages/PickingPage.tsx:521`, `src/pages/admin/AuditoriaCriticaPage.tsx:187`, `src/pages/Armazenamento.tsx:495`, `src/components/charts/TriagemCharts.tsx:174`, `src/components/common/WMSStatusBadge.tsx:73`, `src/features/quality/components/VolumeContagem.tsx:327`, `src/components/ui/dialog.tsx:47`, `src/pages/orders/OrdersPage.tsx:415` (17 códigos internos, 19 textos em inglês e 15 botões sem verbo)
- Mudança:
  - src/lib/rotulos.ts (novo): `import { getStatusLabel } from "@/lib/statusColors"; const ROTULOS: Record<string, string> = {"porta_palete": "Porta-palete", "box": "Box", "info": "Informativo", "aviso": "Aviso", "critico": "Crítico", "critica": "Crítica", "urgente": "Urgente", "baixa": "Baixa", "media": "Média", "alta": "Alta", "perda": "Perda", "avaria": "Avaria", "extravio": "Extravio", "furto": "Suspeita de furto", "aguardando_triagem": "Aguardando triagem", "completo": "Completo", "amostragem": "Amostragem", "curva_a": "Curva A", "curva_b": "Curva B", "curva_c": "Curva C", "posicao": "Por posição", "zona": "Por zona", "estoque_minimo": "Estoque mínimo", "estoque_maximo": "Estoque máximo", "ponto_pedido": "Ponto de pedido", "posicao_ociosa": "Posição ociosa", "vencimento_proximo": "Vencimento próximo", "gargalo_triagem": "Gargalo na triagem", "divergencia_inventario": "Divergência de inventário", "item_sem_movimentacao": "Item sem movimentação", "INSERT": "Criação", "UPDATE": "Alteração", "DELETE": "Exclusão"};` e `export function rotulo(codigo: string | null | undefined): string { if (!codigo) return "Não informado"; if (ROTULOS[codigo]) return ROTULOS[codigo]; const estado = getStatusLabel(codigo); if (estado !== codigo) return estado; const t = codigo.replace(/_/g, " ").toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); }` (PADRAO-ALVO B4). Nome de estado continua com uma fonte só, a da E058; nome de tipo de movimentação é da E088
  - Código interno na tela, com `import { rotulo } from "@/lib/rotulos"`, e sem `capitalize` nem `uppercase` no mesmo elemento: src/components/kanban/LoteDetailDialog.tsx:74 `{lote.status}` -> `{rotulo(lote.status)}`; src/components/alertas/AlertasConfigTable.tsx:142 `{config.tipo}` -> `{rotulo(config.tipo)}`; src/components/alertas/AlertasConfigTable.tsx:181 `{config.severidade}</Badge>` -> `{rotulo(config.severidade)}</Badge>`; src/components/governanca/OcorrenciasTab.tsx:182 `{oc.tipo}` -> `{rotulo(oc.tipo)}`; src/features/inventory/components/posicao-detalhes/PosicaoInfoCard.tsx:16 `{position.tipo.replace("_", " ")}` -> `{rotulo(position.tipo)}`; src/features/inventory/components/posicao-detalhes/LoteInfoCard.tsx:39 `{lote.status.replace("_", " ")}` -> `{rotulo(lote.status)}`; src/components/ocupacao/PosicaoDetalhePanel.tsx:62 `{posicao.tipo}` -> `{rotulo(posicao.tipo)}`; src/features/inventory/components/estoque-page/EstoqueVirtualList.tsx:124 `{position.tipo}` -> `{rotulo(position.tipo)}`; src/components/armazenamento/WarehouseVisualMap.tsx:127 `{p.status}` -> `{getStatusLabel(p.status, "f")}`, de `@/lib/statusColors`; src/features/picking/pages/PickingPage.tsx:521 `{task.prioridade}` (como a E047 deixa) -> `{rotulo(task.prioridade)}`; src/pages/AjustesEstoque.tsx:611 `{detalhe.status}` -> `{rotulo(detalhe.status)}`; src/pages/Armazenamento.tsx:390 `{posicaoSelecionada.tipo}` -> `{rotulo(posicaoSelecionada.tipo)}`; src/pages/Armazenamento.tsx:434 `{q.prioridade}` -> `{rotulo(q.prioridade)}`; src/pages/admin/ObservabilidadePage.tsx:324 `{item.severidade}` -> `{rotulo(item.severidade)}`; src/pages/admin/AuditoriaCriticaPage.tsx:187 `{r.action}` -> `{rotulo(r.action)}`; src/pages/admin/AuditoriaCriticaPage.tsx:323 `{a.status}` -> `{rotulo(a.status)}`; src/components/armazenamento/ArmazenamentoItemCard.tsx:105 `{item.rotatividade}` -> `{rotulo(item.rotatividade).toLowerCase()}`
  - Texto em inglês (PADRAO-ALVO B4): src/components/charts/TriagemCharts.tsx:174 `Quality Intelligence 2.0` -> `Indicadores de triagem`; src/components/dashboard/SystemHealthHUD.tsx:66 `System Health Monitor` -> `Saúde do sistema`; src/components/common/WMSStatusBadge.tsx:73 `Sync On` -> `Sincronizado`; src/components/common/WMSStatusBadge.tsx:84 `Conectado ao Realtime Engine` -> `Conectado: os dados atualizam sozinhos`; src/features/analytics/pages/OperationalMonitorPage.tsx:43 `LIVE` -> `Ao vivo`; src/features/dashboard/components/IndexHero.tsx:55 `Live` -> `Ao vivo`; src/features/dashboard/components/IndexHero.tsx:109 `Dashboard` -> `Abrir Dashboard`; src/components/armazenamento/WarehouseVisualMap.tsx:50 `(3D View)` -> ``; src/components/armazenamento/WarehouseVisualMap.tsx:130 `{p.score}% Match` -> `{p.score} % de afinidade`; src/features/quality/components/AmostragemAutomatica.tsx:57 `🚀 Fast-Track Platinum Ativado` -> `Conferência reduzida ativada`; src/features/quality/components/VolumeContagem.tsx:327 `Handoff Realizado` -> `Enviado para a triagem`; src/features/quality/components/formulario/TriagemHeaderCard.tsx:153 `Takt Time` -> `Tempo por peça`; src/pages/admin/BackendHealthPage.tsx:274 `calls · avg` -> `chamadas · média`; src/pages/admin/BackendHealthPage.tsx:306 `calls · avg` -> `chamadas · média`; src/pages/admin/BackendHealthPage.tsx:330 `rows` -> `linhas`; src/components/ui/dialog.tsx:47 `Close` -> `Fechar`; src/components/ui/sheet.tsx:65 `Close` -> `Fechar`; src/components/layout/sidebar/SidebarHeader.tsx:57 `INTELLIGENCE WMS` -> `Gestão de armazém`; src/pages/Armazenamento.tsx:495 `Scanear Bin` -> `Ler posição`
  - Botão sem verbo: src/features/inventory/pages/EstoquePage.tsx:446 `Scan` -> `Ler código`; src/features/quality/pages/TriagemPage.tsx:422 `Scanner` -> `Ler código`; src/features/quality/pages/TriagemPage.tsx:435 `"Sair Zen" : "Modo Zen"` -> `"Sair do modo foco" : "Modo foco"`; src/components/DataImporter.tsx:110 `Template` -> `Baixar modelo`; src/components/produtos/BulkImportDialog.tsx:94 `Template CSV` -> `Baixar modelo CSV`; src/components/relatorios/RelatorioTable.tsx:53 `PDF` -> `Exportar PDF`; src/components/relatorios/RelatorioTable.tsx:57 `Excel` -> `Exportar Excel`; src/pages/admin/AdminTelemetriaPage.tsx:388 `CSV` -> `Exportar CSV`; src/features/inventory/components/EstoqueMapaTab.tsx:112 `Heatmap` -> `Ver mapa de calor`; src/features/receiving/components/NovoRecebimentoDialog.tsx:145 `Novo` -> `Novo recebimento`; src/pages/orders/OrdersPage.tsx:415 `Item` -> `Adicionar item`; src/components/governanca/OcorrenciasTab.tsx:215 `Parecer` -> `Emitir parecer`; src/components/romaneios/RomaneioDetalhesDialog.tsx:205 `Entregue` -> `Marcar entregue`; src/components/romaneios/RomaneioDetalhesDialog.tsx:213 `Recusado` -> `Marcar recusado`; src/features/analytics/pages/DemandForecastPage.tsx:315 `Análise Global IA` -> `Analisar com IA`
  - As frases do Dashboard ("Live Connect" e "Update:") são da E096, como o rótulo do bloco de avisos. A frase do pé do Assistente IA é da E112 e o "Stock" da lista de triagem é da E068
- Arquivos: `src/lib/rotulos.ts` (novo), `src/components/kanban/LoteDetailDialog.tsx`, `src/components/alertas/AlertasConfigTable.tsx`, `src/components/governanca/OcorrenciasTab.tsx`, `src/features/inventory/components/posicao-detalhes/PosicaoInfoCard.tsx`, `src/features/inventory/components/posicao-detalhes/LoteInfoCard.tsx`, `src/components/ocupacao/PosicaoDetalhePanel.tsx`, `src/features/inventory/components/estoque-page/EstoqueVirtualList.tsx`, `src/components/armazenamento/WarehouseVisualMap.tsx`, `src/features/picking/pages/PickingPage.tsx`, `src/pages/AjustesEstoque.tsx`, `src/pages/Armazenamento.tsx`, `src/pages/admin/ObservabilidadePage.tsx`, `src/pages/admin/AuditoriaCriticaPage.tsx`, `src/components/armazenamento/ArmazenamentoItemCard.tsx`, `src/components/charts/TriagemCharts.tsx`, `src/components/dashboard/SystemHealthHUD.tsx`, `src/components/common/WMSStatusBadge.tsx`, `src/features/analytics/pages/OperationalMonitorPage.tsx`, `src/features/dashboard/components/IndexHero.tsx`, `src/features/quality/components/AmostragemAutomatica.tsx`, `src/features/quality/components/VolumeContagem.tsx`, `src/features/quality/components/formulario/TriagemHeaderCard.tsx`, `src/pages/admin/BackendHealthPage.tsx`, `src/components/ui/dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/layout/sidebar/SidebarHeader.tsx`, `src/features/inventory/pages/EstoquePage.tsx`, `src/features/quality/pages/TriagemPage.tsx`, `src/components/DataImporter.tsx`, `src/components/produtos/BulkImportDialog.tsx`, `src/components/relatorios/RelatorioTable.tsx`, `src/pages/admin/AdminTelemetriaPage.tsx`, `src/features/inventory/components/EstoqueMapaTab.tsx`, `src/features/receiving/components/NovoRecebimentoDialog.tsx`, `src/pages/orders/OrdersPage.tsx`, `src/components/romaneios/RomaneioDetalhesDialog.tsx`, `src/features/analytics/pages/DemandForecastPage.tsx`, `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - Os textos em inglês saem: `grep -hE 'Quality Intelligence 2\.0|System Health Monitor|Sync On|Conectado ao Realtime Engine|\(3D View\)|\{p\.score\}% Match|Fast-Track Platinum Ativado|Handoff Realizado|Takt Time|calls · avg|INTELLIGENCE WMS|Scanear Bin|>Close<' src/features/quality/components/AmostragemAutomatica.tsx src/pages/admin/BackendHealthPage.tsx src/components/layout/sidebar/SidebarHeader.tsx src/components/dashboard/SystemHealthHUD.tsx src/components/charts/TriagemCharts.tsx src/features/quality/components/formulario/TriagemHeaderCard.tsx src/features/quality/components/VolumeContagem.tsx src/components/common/WMSStatusBadge.tsx src/components/armazenamento/WarehouseVisualMap.tsx src/pages/Armazenamento.tsx src/components/ui/dialog.tsx src/components/ui/sheet.tsx | wc -l` → 0 (hoje 15)
  - Os arquivos com código interno usam o tradutor: `grep -L 'rotulo(' src/components/alertas/AlertasConfigTable.tsx src/components/armazenamento/ArmazenamentoItemCard.tsx src/components/governanca/OcorrenciasTab.tsx src/components/kanban/LoteDetailDialog.tsx src/components/ocupacao/PosicaoDetalhePanel.tsx src/features/inventory/components/estoque-page/EstoqueVirtualList.tsx src/features/inventory/components/posicao-detalhes/LoteInfoCard.tsx src/features/inventory/components/posicao-detalhes/PosicaoInfoCard.tsx src/features/picking/pages/PickingPage.tsx src/pages/AjustesEstoque.tsx src/pages/Armazenamento.tsx src/pages/admin/AuditoriaCriticaPage.tsx src/pages/admin/ObservabilidadePage.tsx | wc -l` → 0 (hoje 13)
  - Em 1366 px, em Alertas e no detalhe de uma posição, o tipo aparece como "Estoque mínimo" e "Porta-palete", sem palavra com sublinhado; em Auditoria crítica a ação aparece como "Alteração".
- Impacto: M · Esforço: M · Risco: B
- Depende de: E047, E058, E068, E088, E096, E112, E143, E144
- Status: [ ]

#### E146 — Explicar o erro e o que fazer, em vez de "Erro" e texto técnico

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: 36 avisos têm só o título "Erro" e 82 mostram a mensagem crua do banco, em inglês. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: O aviso diz o que não deu certo e o que fazer: "Não foi possível criar o ciclo. Tente de novo. Se continuar, avise um supervisor."
- Evidência: `src/lib/erroPermissao.ts:15`, `src/hooks/useInventarioCiclico/index.ts:109`, `src/features/inventory/components/BoxForm.tsx:72`, `src/features/inventory/hooks/useEstoque.ts:119`, `src/pages/admin/UsersPage.tsx:187`, `src/pages/customers/CustomersPage.tsx:130`, `src/pages/categories/CategoriesPage.tsx:133`, `src/pages/warehouses/WarehousesPage.tsx:146`, `src/pages/profile/ProfilePage.tsx:161`, `src/features/shipping/hooks/useRomaneios.ts:68`, `src/pages/auth/Login.tsx:74` (36 títulos "Erro" e 82 mensagens cruas em 43 arquivos)
- Mudança:
  - src/lib/erroPermissao.ts:15 no fim de `mensagemDeErro`, `return erro instanceof Error ? erro.message : String(erro);` -> `const tentar = "Tente de novo. Se continuar, avise um supervisor."; if (e?.code === "23505") return "Já existe um registro com esses dados."; if (e?.code === "23503") return "Este registro está em uso em outra parte do sistema e não pode ser alterado."; if (e?.code === "PGRST301" || /jwt expired/i.test(texto)) return "Sua sessão expirou. Entre de novo."; if (e?.code && e.code !== "P0001" && /^([0-9A-Z]{5}|PGRST\d+)$/.test(e.code)) return `Não foi possível ${acao}. ${tentar}`; if (typeof erro === "string" && erro) return erro; return mensagemLegivel(erro);` (`mensagemLegivel` é a função que a E123 criou no mesmo arquivo: ela já trata a falta de conexão e a frase geral; o aviso escrito pela regra de negócio, código P0001 ou `Error` sem código, continua inteiro, PADRAO-ALVO A12)
  - `src/lib/__tests__/erroPermissao.test.ts`: entram 5 casos, um para cada código e um para "Failed to fetch"; os 4 casos atuais continuam
  - Título "Erro" que não diz nada, `title: "Erro"` -> `title:` com o texto indicado; quando a descrição repetir o título, ela vira "Tente de novo. Se continuar, avise um supervisor."
  - src/components/inventario/NovoCicloDialog.tsx: :64 -> "Falta o nome do ciclo"
  - src/features/inventory/components/BoxForm.tsx: :72, :106 -> "Não foi possível salvar o box"
  - src/features/inventory/components/PortaPaleteForm.tsx: :75, :118 -> "Não foi possível salvar o porta-palete"
  - src/features/inventory/hooks/useEstoque.ts: :69 -> "Não foi possível criar a posição"; :103 -> "Não foi possível atualizar a posição"; :119 -> "Não foi possível concluir a ação no estoque"
  - src/features/quality/hooks/useTriagens.ts: :57 -> "Não foi possível iniciar a triagem"
  - src/hooks/useInventarioCiclico/index.ts: :109 -> "Não foi possível criar o ciclo"; :124, :182, :410 -> "Ciclo não encontrado"; :167 -> "Não foi possível iniciar o ciclo"; :223 -> "Não foi possível finalizar o ciclo"; :257 -> "Contagem repetida nesta posição"; :358 -> "Não foi possível registrar a contagem"; :392 -> "Não foi possível aceitar a contagem"; :449 -> "Não foi possível cancelar o ciclo"; :480 -> "Não foi possível excluir o ciclo"
  - src/hooks/useMovimentacoes.ts: :79 -> "Sua sessão expirou"; :95 -> "Não foi possível registrar a movimentação"
  - src/hooks/useTriagemFotos.ts: :29 -> "Sua sessão expirou"; :156 -> "Não foi possível salvar as fotos"
  - src/pages/Auth.tsx: :86, :99 -> "Não foi possível entrar com Google"
  - src/pages/auth/Login.tsx: :74, :78 -> "Não foi possível entrar com Google"
  - src/pages/InventarioCicloDetalhe.tsx: :82 -> "Não foi possível carregar as contagens"
  - src/pages/admin/UsersPage.tsx: :187 -> "Não foi possível alterar o papel"; :326 -> "Não foi possível encerrar a sessão"; :348 -> "Não foi possível encerrar as sessões"
  - src/pages/auth/ForgotPassword.tsx: :19 -> "Falta o e-mail"; :28 -> "Não foi possível enviar o e-mail"
  - src/pages/auth/ResetPassword.tsx: :34 -> "As senhas não são iguais"; :40 -> "Não foi possível trocar a senha"
  - Mensagem crua do banco, com `import { mensagemDeErro } from "@/lib/erroPermissao"`. A frase já traz o motivo e o que fazer
  - src/components/ImportExport/ExportSection.tsx: :87 `Erro na exportação: ${error.message || String(err)}` -> `mensagemDeErro(error, "exportar os dados")`
  - src/components/ImportExport/ImportSection.tsx: :65 `Não foi possível consultar os SKUs: ${erroProdutos.message}` -> `mensagemDeErro(erroProdutos, "consultar os SKUs")`; :160 `Erro ao ler arquivo: ${err.message}` -> `mensagemDeErro(err, "ler o arquivo")`
  - src/components/inventario/InventarioConfigTab.tsx: :111 `falha instanceof Error ? falha.message : String(falha)` -> `mensagemDeErro(falha, "salvar a configuração")`
  - src/components/produtos/BulkImportDialog.tsx: :68 `error.message || "Erro ao processar arquivo CSV"` -> `mensagemDeErro(error, "ler o arquivo CSV")`
  - src/contexts/NotificationContext.tsx: :165 `erro instanceof Error ? erro.message : String(erro)` -> `mensagemDeErro(erro, "marcar como lida")`; :181 `erro instanceof Error ? erro.message : String(erro)` -> `mensagemDeErro(erro, "marcar todas como lidas")`
  - src/features/analytics/pages/DemandForecastPage.tsx: :284 `err instanceof Error ? err.message : "Erro ao calcular a estimativa"` -> `mensagemDeErro(err, "calcular a estimativa")`
  - src/features/inventory/components/BoxForm.tsx: :73 `err instanceof Error ? err.message : "Erro"` -> `mensagemDeErro(err, "salvar o box")`; :107 `err instanceof Error ? err.message : "Erro"` -> `mensagemDeErro(err, "salvar o box")`
  - src/features/inventory/components/PortaPaleteForm.tsx: :76 `err instanceof Error ? err.message : "Erro"` -> `mensagemDeErro(err, "salvar o porta-palete")`; :119 `err instanceof Error ? err.message : "Erro"` -> `mensagemDeErro(err, "salvar o porta-palete")`
  - src/features/inventory/hooks/useEstoque.ts: :119 `error.message` -> `mensagemDeErro(error, "concluir a ação")`
  - src/features/picking/components/RotaColetaDialog.tsx: :39 `e.message` -> `mensagemDeErro(e, "calcular a rota")`
  - src/features/picking/hooks/usePicking.ts: :78 `Erro ao atualizar tarefa: ${err.message}` -> `mensagemDeErro(err, "atualizar a tarefa")`; :92 `err.message` -> `mensagemDeErro(err, "cancelar a tarefa")`; :100 `err.message` -> `mensagemDeErro(err, "pular a tarefa")`
  - src/features/picking/pages/PickingPage.tsx: :165 `err instanceof Error ? err.message : "Erro ao iniciar tarefa"` -> `mensagemDeErro(err, "iniciar a tarefa")`; :202 `err instanceof Error ? err.message : "Erro ao concluir picking"` -> `mensagemDeErro(err, "concluir o picking")`
  - src/features/quality/components/triagem-page/RepescarTriagemButton.tsx: :33 `erro instanceof Error ? erro.message : undefined` -> `mensagemDeErro(erro, "reabrir a triagem")`
  - src/features/quality/pages/FormularioTriagem.tsx: :321 `error.message` -> `mensagemDeErro(error, "emitir o alerta de extravio")`; :483 `erroConclusao instanceof Error ? erroConclusao.message : undefined` -> `mensagemDeErro(erroConclusao, "concluir a triagem")`
  - src/features/receiving/pages/ConferenciaRecebimento.tsx: :187 `erro instanceof Error ? erro.message : "Erro ao gravar o handoff"` -> `mensagemDeErro(erro, "enviar para a triagem")`; :201 `erroEvento.message` -> `mensagemDeErro(erroEvento, "registrar o evento")`
  - src/features/shipping/components/CotarFreteForm.tsx: :36 `e.message` -> `mensagemDeErro(e, "cotar o frete")`
  - src/features/shipping/hooks/useRomaneios.ts: :68 `Erro ao criar romaneio: ${err.message}` -> `mensagemDeErro(err, "criar o romaneio")`; :81 `Erro ao atualizar status: ${err.message}` -> `mensagemDeErro(err, "atualizar o status")`; :94 `Erro ao cancelar romaneio: ${err.message}` -> `mensagemDeErro(err, "cancelar o romaneio")`; :107 `Erro ao confirmar romaneio: ${err.message}` -> `mensagemDeErro(err, "confirmar o romaneio")`; :120 `Erro ao adicionar item: ${err.message}` -> `mensagemDeErro(err, "adicionar o item")`; :133 `Erro ao remover item: ${err.message}` -> `mensagemDeErro(err, "remover o item")`
  - src/hooks/useAdjustments.ts: :104 `error.message` -> `mensagemDeErro(error, "enviar o ajuste")`; :147 `erro instanceof Error ? erro.message : String(erro)` -> `mensagemDeErro(erro, "mudar o status do ajuste")`
  - src/hooks/useEntityVersions.ts: :77 `Erro ao restaurar: ${error.message}` -> `mensagemDeErro(error, "restaurar a versão")`
  - src/hooks/useExport.ts: :186 `Erro ao exportar: ${exportError.message}` -> `mensagemDeErro(exportError, "exportar")`; :217 `Erro ao exportar: ${exportError.message}` -> `mensagemDeErro(exportError, "exportar")`
  - src/hooks/useProdutos.ts: :81 `err.message || "Erro ao salvar produto"` -> `mensagemDeErro(err, "salvar o produto")`; :95 `err.message || "Erro ao atualizar produto"` -> `mensagemDeErro(err, "atualizar o produto")`; :121 `err.message || "Erro ao inativar produto"` -> `mensagemDeErro(err, "inativar o produto")`; :133 `err.message || "Erro ao reativar produto"` -> `mensagemDeErro(err, "reativar o produto")`
  - src/hooks/useSavedFilters.ts: :86 `Erro ao salvar filtro: ${error.message}` -> `mensagemDeErro(error, "salvar o filtro")`
  - src/hooks/useTriagemFotos.ts: :93 `err instanceof Error ? err.message : "Falha ao enviar imagem"` -> `mensagemDeErro(err, "enviar a imagem")`
  - src/hooks/useTrocasDevolucoes.ts: :174 `err instanceof Error ? err.message : String(err)` -> `mensagemDeErro(err, "salvar o registro")`; :269 `err instanceof Error ? err.message : String(err)` -> `mensagemDeErro(err, "mudar o status")`; :314 `err instanceof Error ? err.message : String(err)` -> `mensagemDeErro(err, "registrar o crédito")`
  - src/pages/AlertasInteligentes.tsx: :133 `erro instanceof Error ? erro.message : String(erro)` -> `mensagemDeErro(erro, "salvar a configuração do alerta")`
  - src/pages/AprovacaoMovimentacoes.tsx: :73 `erro instanceof Error ? erro.message : "Erro ao processar"` -> `mensagemDeErro(erro, "registrar a decisão")`
  - src/pages/Armazenamento.tsx: :111 `error.message` -> `mensagemDeErro(error, "carregar a fila")`
  - src/pages/Automacoes.tsx: :238 `Erro: ${err instanceof Error ? err.message : String(err)}` -> `mensagemDeErro(err, "executar a automação")`
  - src/pages/EndereçamentoAutomatico.tsx: :190 `error.message || "Erro ao armazenar"` -> `mensagemDeErro(error, "armazenar o produto")`
  - src/pages/Etiquetas.tsx: :260 `err instanceof Error ? err.message : String(err)` -> `mensagemDeErro(err, "gerar as etiquetas")`
  - src/pages/FornecedoresAvancado.tsx: :71 `err instanceof Error ? err.message : "Erro ao recalcular scores"` -> `mensagemDeErro(err, "recalcular as notas")`
  - src/pages/InventarioCicloDetalhe.tsx: :129 `err instanceof Error ? err.message : "Erro desconhecido"` -> `mensagemDeErro(err, "salvar a contagem")`; :158 `err instanceof Error ? err.message : "Erro desconhecido"` -> `mensagemDeErro(err, "finalizar o ciclo")`
  - src/pages/Lotes.tsx: :172 `Não foi possível alterar o lote: ${e.message}` -> `mensagemDeErro(e, "alterar o lote")`
  - src/pages/Posicoes.tsx: :143 `err instanceof Error ? err.message : "Falha ao gerar as etiquetas"` -> `mensagemDeErro(err, "gerar as etiquetas")`
  - src/pages/admin/AutomacoesPage.tsx: :198 `erro.message` -> `mensagemDeErro(erro, "alterar a sugestão de reposição")`
  - src/pages/admin/FeatureFlagsPage.tsx: :82 `Falha ao alterar a flag: ${erro.message}` -> `mensagemDeErro(erro, "alterar a funcionalidade")`; :101 `Falha ao ocultar a flag: ${erro.message}` -> `mensagemDeErro(erro, "ocultar a funcionalidade")`; :114 `Falha ao remover a flag: ${erro.message}` -> `mensagemDeErro(erro, "remover a funcionalidade")`; :131 `Falha ao criar a flag: ${erro.message}` -> `mensagemDeErro(erro, "criar a funcionalidade")`
  - src/pages/admin/ObservabilidadePage.tsx: :125 `err.message || "Não foi possível recalcular os indicadores."` -> `mensagemDeErro(err, "recalcular os indicadores")`
  - src/pages/admin/SimulationPage.tsx: :157 `"Erro ao executar simulação: " + error.message` -> `mensagemDeErro(error, "executar a simulação")`
  - src/pages/admin/WebhookEventsPage.tsx: :49 `err instanceof Error ? err.message : t("webhookEvents.replay.erro.descricao")` -> `mensagemDeErro(err, "reenviar o evento")`
  - src/pages/categories/CategoriesPage.tsx: :133 `e.message` -> `mensagemDeErro(e, "criar a categoria")`; :149 `e.message` -> `mensagemDeErro(e, "atualizar a categoria")`; :165 `e.message` -> `mensagemDeErro(e, "excluir a categoria")`
  - src/pages/customers/CustomersPage.tsx: :130 `e.message` -> `mensagemDeErro(e, "criar o cliente")`; :146 `e.message` -> `mensagemDeErro(e, "atualizar o cliente")`; :162 `e.message` -> `mensagemDeErro(e, "excluir o cliente")`
  - src/pages/profile/ProfilePage.tsx: :121 `"Erro ao salvar: " + error.message` -> `mensagemDeErro(error, "salvar o perfil")`; :161 `error.message` -> `mensagemDeErro(error, "trocar a senha")`; :201 `"Não foi possível iniciar a ativação: " + (error?.message ?? "")` -> `mensagemDeErro(error, "iniciar a ativação")`; :223 `"Não foi possível gerar o desafio: " + (erroCh?.message ?? "")` -> `mensagemDeErro(erroCh, "gerar o desafio")`; :233 `"Código inválido: " + erroVer.message` -> `mensagemDeErro(erroVer, "validar o código")`; :250 `"Não foi possível desativar: " + error.message` -> `mensagemDeErro(error, "desativar a verificação")`; :262 `"Não foi possível encerrar as outras sessões: " + error.message` -> `mensagemDeErro(error, "encerrar as outras sessões")`
  - src/pages/warehouses/WarehousesPage.tsx: :146 `e.message` -> `mensagemDeErro(e, "criar o armazém")`; :170 `e.message` -> `mensagemDeErro(e, "atualizar o armazém")`; :186 `e.message` -> `mensagemDeErro(e, "excluir o armazém")`
  - src/hooks/useInventarioCiclico/index.ts:109, :167, :223, :358, :449 e :480 e src/hooks/useMovimentacoes.ts:95: `const message = err instanceof Error ? err.message : "..."` -> `const message = mensagemDeErro(err, "criar o ciclo")`, com a ação do título da mesma linha: criar o ciclo, iniciar o ciclo, finalizar o ciclo, registrar a contagem, cancelar o ciclo, excluir o ciclo e registrar a movimentação
  - src/components/common/AsyncStates.tsx:79 `Algo deu errado` -> `Não foi possível carregar os dados`; src/components/common/RouteErrorBoundary.tsx:34 `Ops! Algo deu errado` -> `Esta tela parou de responder`
  - Testes que reconhecem a tela quebrada pelo texto antigo, e que sem isto passariam mesmo com a tela fora do ar: `src/routes/__tests__/publicRoutes.test.tsx:38` e :45 `Ops! Algo deu errado` -> `Esta tela parou de responder`; tests/e2e/auth-real.spec.ts:114 e :122 a mesma troca; tests/e2e/a11y-private.spec.ts:139 `/algo deu errado/i` -> `/esta tela parou de responder/i`; tests/e2e/routes-smoke.spec.ts:219 e tests/e2e/wms-flow.spec.ts:125 `Algo deu errado|` -> `Esta tela parou de responder|Algo deu errado|`; `src/pages/customers/__tests__/CustomerDetailPage.test.tsx:152` `"Algo deu errado"` -> `"Não foi possível carregar os dados"`
  - Nenhuma função nova entra: `mensagemDeErro` já existe em src/lib/erroPermissao.ts:7 e só é completada. A E123 já criou `mensagemLegivel` no mesmo arquivo e já trocou o aviso geral (mutationCache.ts), a regra de ponto de pedido, a gestão de tarefas, a importação de produtos em useProdutos.ts e a atualização de posições: essas linhas não entram aqui
- Arquivos: `src/lib/erroPermissao.ts`, `src/lib/__tests__/erroPermissao.test.ts`, `src/components/inventario/NovoCicloDialog.tsx`, `src/features/inventory/components/BoxForm.tsx`, `src/features/inventory/components/PortaPaleteForm.tsx`, `src/features/inventory/hooks/useEstoque.ts`, `src/features/quality/hooks/useTriagens.ts`, `src/hooks/useInventarioCiclico/index.ts`, `src/hooks/useMovimentacoes.ts`, `src/hooks/useTriagemFotos.ts`, `src/pages/Auth.tsx`, `src/pages/auth/Login.tsx`, `src/pages/InventarioCicloDetalhe.tsx`, `src/pages/admin/UsersPage.tsx`, `src/pages/auth/ForgotPassword.tsx`, `src/pages/auth/ResetPassword.tsx`, `src/components/ImportExport/ExportSection.tsx`, `src/components/ImportExport/ImportSection.tsx`, `src/components/inventario/InventarioConfigTab.tsx`, `src/components/produtos/BulkImportDialog.tsx`, `src/contexts/NotificationContext.tsx`, `src/features/analytics/pages/DemandForecastPage.tsx`, `src/features/picking/components/RotaColetaDialog.tsx`, `src/features/picking/hooks/usePicking.ts`, `src/features/picking/pages/PickingPage.tsx`, `src/features/quality/components/triagem-page/RepescarTriagemButton.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`, `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `src/features/shipping/components/CotarFreteForm.tsx`, `src/features/shipping/hooks/useRomaneios.ts`, `src/hooks/useAdjustments.ts`, `src/hooks/useEntityVersions.ts`, `src/hooks/useExport.ts`, `src/hooks/useProdutos.ts`, `src/hooks/useSavedFilters.ts`, `src/hooks/useTrocasDevolucoes.ts`, `src/pages/AlertasInteligentes.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/pages/Armazenamento.tsx`, `src/pages/Automacoes.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/Etiquetas.tsx`, `src/pages/FornecedoresAvancado.tsx`, `src/pages/Lotes.tsx`, `src/pages/Posicoes.tsx`, `src/pages/admin/AutomacoesPage.tsx`, `src/pages/admin/FeatureFlagsPage.tsx`, `src/pages/admin/ObservabilidadePage.tsx`, `src/pages/admin/SimulationPage.tsx`, `src/pages/admin/WebhookEventsPage.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/pages/customers/CustomersPage.tsx`, `src/pages/profile/ProfilePage.tsx`, `src/pages/warehouses/WarehousesPage.tsx`, `src/components/common/AsyncStates.tsx`, `src/components/common/RouteErrorBoundary.tsx`, `src/pages/customers/__tests__/CustomerDetailPage.test.tsx`, `src/routes/__tests__/publicRoutes.test.tsx`, `tests/e2e/routes-smoke.spec.ts`, `tests/e2e/wms-flow.spec.ts`, `tests/e2e/a11y-private.spec.ts`, `tests/e2e/auth-real.spec.ts`
- Aceite:
  - Nenhum aviso tem só o título "Erro": `grep -rhF --include=*.ts --include=*.tsx --exclude-dir=__tests__ 'title: "Erro"' src | wc -l` → 0 (hoje 36)
  - Nenhum desses arquivos mostra a mensagem crua: `grep -hE '(toast\.error\(|description: ).*(\w+\??\.message|String\(\w+\))' src/components/ImportExport/ExportSection.tsx src/components/ImportExport/ImportSection.tsx src/components/inventario/InventarioConfigTab.tsx src/components/produtos/BulkImportDialog.tsx src/contexts/NotificationContext.tsx src/features/analytics/pages/DemandForecastPage.tsx src/features/inventory/components/BoxForm.tsx src/features/inventory/components/PortaPaleteForm.tsx src/features/inventory/hooks/useEstoque.ts src/features/picking/components/RotaColetaDialog.tsx src/features/picking/hooks/usePicking.ts src/features/picking/pages/PickingPage.tsx src/features/quality/components/triagem-page/RepescarTriagemButton.tsx src/features/quality/pages/FormularioTriagem.tsx src/features/receiving/pages/ConferenciaRecebimento.tsx src/features/shipping/components/CotarFreteForm.tsx src/features/shipping/hooks/useRomaneios.ts src/hooks/useAdjustments.ts src/hooks/useEntityVersions.ts src/hooks/useExport.ts src/hooks/useProdutos.ts src/hooks/useSavedFilters.ts src/hooks/useTriagemFotos.ts src/hooks/useTrocasDevolucoes.ts src/pages/AlertasInteligentes.tsx src/pages/AprovacaoMovimentacoes.tsx src/pages/Armazenamento.tsx src/pages/Automacoes.tsx src/pages/EndereçamentoAutomatico.tsx src/pages/Etiquetas.tsx src/pages/FornecedoresAvancado.tsx src/pages/InventarioCicloDetalhe.tsx src/pages/Lotes.tsx src/pages/Posicoes.tsx src/pages/admin/AutomacoesPage.tsx src/pages/admin/FeatureFlagsPage.tsx src/pages/admin/ObservabilidadePage.tsx src/pages/admin/SimulationPage.tsx src/pages/admin/WebhookEventsPage.tsx src/pages/categories/CategoriesPage.tsx src/pages/customers/CustomersPage.tsx src/pages/profile/ProfilePage.tsx src/pages/warehouses/WarehousesPage.tsx | wc -l` → 0 (hoje 82)
  - Em 375 px, sem internet, salvar um cliente mostra "Sem conexão com o servidor. Confira a internet e tente de novo." e o que foi digitado continua no formulário.
- Impacto: A · Esforço: G · Risco: M
- Depende de: E116, E119, E123, E143
- Status: [ ]

#### E147 — Tirar emoji de títulos, selos e avisos

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Títulos e selos usam emoji, que muda de desenho em cada aparelho e destoa dos ícones do resto do sistema.
- Usuário percebe: Títulos e avisos ficam só com o texto; onde a figura ajuda, entra o ícone do sistema, igual em qualquer aparelho.
- Evidência: `src/features/analytics/pages/RealtimeDashboardPage.tsx:267`, `src/features/analytics/pages/DemandForecastPage.tsx:307`, `src/pages/AprovacaoMovimentacoes.tsx:118`, `src/pages/FornecedoresAvancado.tsx:129`, `src/pages/EndereçamentoAutomatico.tsx:203`, `src/pages/IntegracaoTransportadoras.tsx:241`, `src/pages/RelatoriosAgendados.tsx:179`, `src/features/dashboard/components/IndexHero.tsx:41`, `src/features/quality/components/DefeitoHistorico.tsx:25`, `src/components/governanca/CheckpointsTab.tsx:91`, `src/pages/admin/AdminTelemetriaPage.tsx:432` (7 títulos e mais de 60 emojis em 26 arquivos)
- Mudança:
  - O emoji sai do título da tela e nada entra no lugar, porque os outros títulos do sistema não têm ícone (PADRAO-ALVO A2): src/features/analytics/pages/DemandForecastPage.tsx:307 `📊 ` -> nada; src/features/analytics/pages/RealtimeDashboardPage.tsx:267 `📡 ` -> nada; src/pages/AprovacaoMovimentacoes.tsx:118 `🔐 ` -> nada; src/pages/EndereçamentoAutomatico.tsx:203 `📦 ` -> nada; src/pages/FornecedoresAvancado.tsx:129 `📊 ` -> nada; src/pages/IntegracaoTransportadoras.tsx:241 `🔗 ` -> nada; src/pages/RelatoriosAgendados.tsx:179 `📋 ` -> nada
  - Emoji que só enfeita o texto sai, com o espaço que sobra: src/components/common/onboardingTourSteps.ts: :15 `🚀` -> nada, :20 `📊` -> nada, :26 `📦` -> nada, :32 `🔍` -> nada, :38 `🏭` -> nada, :44 `📱` -> nada, :50 `⌨️` -> nada, :54 `✅` -> nada; src/features/dashboard/components/IndexHero.tsx: :41 `! 👋` -> `!`; src/components/governanca/CheckpointsTab.tsx: :91 `📥` -> nada, :92 `📤` -> nada, :157 `📥` -> nada; src/components/movimentacao/MovimentacaoDetalhesForm.tsx: :28 `📍` -> nada; src/pages/admin/AdminTelemetriaPage.tsx: :432 `🟡` -> nada, :433 `🔴` -> nada, :434 `❌` -> nada, :446 `📅` -> nada; src/components/kpis/AlertIndicator.tsx: :134 `⚠️` -> nada, :135 `🚨` -> nada; src/features/analytics/hooks/useKPIAlerts.ts: :127 `🚨` -> nada, :133 `⚠️` -> nada, :156 `✅` -> nada; src/features/analytics/pages/DemandForecastPage.tsx: :295 `🔴` -> nada, :296 `🟠` -> nada, :297 `🟡` -> nada, :298 `🟢` -> nada; src/hooks/usePushNotifications.ts: :105 `🔔` -> nada, :110 `⚠️` -> nada, :115 `🔐` -> nada, :120 `🔒` -> nada; src/pages/AprovacaoMovimentacoes.tsx: :77 `✅` -> nada; src/pages/Armazenamento.tsx: :143 `🚀` -> nada; src/pages/AssistenteIA.tsx: :161 `❌` -> nada, :253 `🤖` -> nada; src/pages/Automacoes.tsx: :149 `⚠️` -> nada; src/pages/EndereçamentoAutomatico.tsx: :155 `⚠️` -> nada; src/pages/admin/BackendHealthPage.tsx: :405 `🎉` -> nada; src/features/quality/components/FotosLoteObrigatorias.tsx: :108 `📦` -> nada, :121 `🏷️` -> nada, :245 `⚠️` -> nada
  - src/components/governanca/CheckpointsTab.tsx:157 também `📤 Saída` -> `Saída`; src/pages/AprovacaoMovimentacoes.tsx:77 também `❌ Movimentação rejeitada` -> `Movimentação rejeitada`
  - src/features/quality/components/DefeitoHistorico.tsx:25 a :32 `emoji: "..."` -> `icone: Palette`, `Ruler`, `Droplet`, `Zap`, `Package`, `CircleHelp`, `Settings`, `TriangleAlert`, nesta ordem; :9 `emoji: string` -> `icone: LucideIcon`; :89 `emoji: DEFEITOS_PADRAO[tipo].emoji` -> `icone: DEFEITOS_PADRAO[tipo].icone`; :149 e :177 `<span ...>{x.emoji}</span>` -> `<x.icone className="h-4 w-4 text-muted-foreground" aria-hidden="true" />`
  - src/features/quality/components/FotosLoteObrigatorias.tsx:22, :28 e :34 `emoji: "..."` -> `icone: Package`, `icone: Tag`, `icone: Search`; :173 e :206 passam a desenhar o ícone com `h-5 w-5` e `h-3 w-3`
  - src/components/armazenamento/ArmazenamentoItemCard.tsx:44 `getPesoIcon` -> removido; :101 `{getPesoIcon(item.peso)} {item.peso}kg` -> `{item.peso} kg` (o ícone de peso já está na linha 100)
  - src/components/gamificacao/ConquistaNotificacoes.tsx:77 a :80 `emoji: "..."` -> removido, com o campo do tipo na linha 72; :120 `${config.emoji} Nova Conquista Desbloqueado!` -> `Nova conquista desbloqueada`; :135 `${config.emoji} Conquista: ${conquista.nome}` -> `Conquista: ${conquista.nome}`
  - src/components/theme/ThemeToggle.tsx:36 `<span ...>💻</span>` -> `<Monitor className="mr-2 h-4 w-4" aria-hidden="true" />`; src/features/quality/pages/DashboardTriador.tsx:559 `<div className="mb-2 text-2xl">🏆</div>` -> `<Trophy className="mx-auto mb-2 h-6 w-6 text-primary" aria-hidden="true" />`; src/pages/Etiquetas.tsx:439 `{key === "10x15" && "⭐"}` -> `{key === "10x15" && "(padrão)"}` (é o tamanho que a tela já traz escolhido)
  - Ficam: etiqueta impressa e PDF (EtiquetaPreview.tsx:82, pdfGenerators.ts:231), bandeiras do idioma (src/i18n/index.ts:17). O aviso de conferência reduzida é da E145, o título de Gerar etiquetas é da E144, o aviso de armazenamento concluído é da E075 e os selos de estado (posição e telemetria) são da E058
- Arquivos: `src/features/analytics/pages/DemandForecastPage.tsx`, `src/features/analytics/pages/RealtimeDashboardPage.tsx`, `src/pages/AprovacaoMovimentacoes.tsx`, `src/pages/EndereçamentoAutomatico.tsx`, `src/pages/FornecedoresAvancado.tsx`, `src/pages/IntegracaoTransportadoras.tsx`, `src/pages/RelatoriosAgendados.tsx`, `src/components/common/onboardingTourSteps.ts`, `src/features/dashboard/components/IndexHero.tsx`, `src/components/governanca/CheckpointsTab.tsx`, `src/components/movimentacao/MovimentacaoDetalhesForm.tsx`, `src/pages/admin/AdminTelemetriaPage.tsx`, `src/components/kpis/AlertIndicator.tsx`, `src/features/analytics/hooks/useKPIAlerts.ts`, `src/hooks/usePushNotifications.ts`, `src/pages/Armazenamento.tsx`, `src/pages/AssistenteIA.tsx`, `src/pages/Automacoes.tsx`, `src/pages/admin/BackendHealthPage.tsx`, `src/features/quality/components/FotosLoteObrigatorias.tsx`, `src/features/quality/components/DefeitoHistorico.tsx`, `src/components/armazenamento/ArmazenamentoItemCard.tsx`, `src/components/gamificacao/ConquistaNotificacoes.tsx`, `src/components/theme/ThemeToggle.tsx`, `src/features/quality/pages/DashboardTriador.tsx`, `src/pages/Etiquetas.tsx`
- Aceite:
  - Nenhum emoji sobra nesses arquivos: `node -e 'const fs=require("fs");let n=0;for(const f of process.argv.slice(1))for(const l of fs.readFileSync(f,"utf8").split("\n"))if(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B1B-\u2B50\u2328]/u.test(l))n++;console.log(n)' src/components/armazenamento/ArmazenamentoItemCard.tsx src/components/common/onboardingTourSteps.ts src/components/gamificacao/ConquistaNotificacoes.tsx src/components/governanca/CheckpointsTab.tsx src/components/kpis/AlertIndicator.tsx src/components/movimentacao/MovimentacaoDetalhesForm.tsx src/components/theme/ThemeToggle.tsx src/features/analytics/hooks/useKPIAlerts.ts src/features/analytics/pages/DemandForecastPage.tsx src/features/analytics/pages/RealtimeDashboardPage.tsx src/features/dashboard/components/IndexHero.tsx src/features/quality/components/DefeitoHistorico.tsx src/features/quality/components/FotosLoteObrigatorias.tsx src/features/quality/pages/DashboardTriador.tsx src/hooks/usePushNotifications.ts src/pages/AprovacaoMovimentacoes.tsx src/pages/Armazenamento.tsx src/pages/AssistenteIA.tsx src/pages/Automacoes.tsx src/pages/EndereçamentoAutomatico.tsx src/pages/Etiquetas.tsx src/pages/FornecedoresAvancado.tsx src/pages/IntegracaoTransportadoras.tsx src/pages/RelatoriosAgendados.tsx src/pages/admin/AdminTelemetriaPage.tsx src/pages/admin/BackendHealthPage.tsx` → 0 (hoje 70)
  - Em 375 e 1366 px, Tempo real, Aprovações e Transportadoras mostram o título só com texto, no mesmo tamanho das outras telas.
- Impacto: B · Esforço: M · Risco: B
- Depende de: E058, E075, E097, E127, E144, E145
- Status: [ ]

### Onda 10 — Blindagem

#### E148 — Barrar cor fora do padrão antes de ela entrar no código

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Nada impede que uma tela nova use verde, azul ou cinza soltos: hoje há 439 linhas assim em 94 arquivos. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: As cores que foram acertadas continuam certas: tela nova sai no mesmo tom das outras.
- Evidência: `src/components/governanca/OcorrenciasTab.tsx:65`, `src/components/governanca/CustodiaTab.tsx:181`, `src/components/divergencias/DivergenciasKPIs.tsx:22`, `src/components/ui/stat-card.tsx:46`, `src/components/gamificacao/ConquistaNotificacoes.tsx:78`, `src/components/security/PasswordResetApproval.tsx:266`, `src/components/security/PasswordResetApproval.tsx:274` (439 linhas com cor solta em 94 arquivos e 39 linhas com código de cor em 9)
- Mudança:
  - eslint-rules/cor-fora-do-token.js (novo), no mesmo formato de eslint-rules/update-delete-exige-select.js: percorre todo `Literal` de texto e todo `TemplateElement` dos arquivos `src/**/*.tsx` e acusa `/\b(bg|text|border|ring|from|to|via|fill|stroke|shadow|divide|outline)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/`, `#[0-9a-fA-F]{3,8}` e `hsl(` com número dentro. Mensagem: "Use a cor do sistema (PADRAO-ALVO B1), não a cor solta."
  - eslint.config.js:7 -> logo abaixo, `import corForaDoToken from "./eslint-rules/cor-fora-do-token.js";`; :42 `plugins: { local: { rules: { "update-delete-exige-select": updateDeleteExigeSelect } } }` -> `plugins: { local: { rules: { "update-delete-exige-select": updateDeleteExigeSelect, "cor-fora-do-token": corForaDoToken } } }`; :44 -> logo abaixo, `"local/cor-fora-do-token": "error",`
  - Exceções fixas na regra (PADRAO-ALVO B1): arquivos `src/components/wms/PackingSlip.tsx`, `src/components/etiquetas/**`, `src/components/ui/chart.tsx`, `src/pages/categories/CategoriesPage.tsx`, `src/components/conferencia/AssinaturaDigital.tsx` (desenho da assinatura), os 4 códigos de cor do logo do Google em `src/pages/Auth.tsx`, e `**/__tests__/**`
  - .design-tokens-baseline.json (novo): `{ "cor": { "caminho/do/arquivo.tsx": quantidade }, "escala": {} }` com o que ainda sobrar no dia; a regra só acusa o arquivo que passar da quantidade registrada
  - scripts/design-tokens-check.mjs (novo), nos moldes de scripts/i18n-hardcoded-check.mjs: sem argumento mostra o total por grupo; com `--update` regrava o arquivo de quantidades
  - package.json, em "scripts": entra `"design:tokens": "node scripts/design-tokens-check.mjs"`
  - Nenhum arquivo de .github/workflows muda: `npm run lint` já barra a entrada de código
- Arquivos: `eslint-rules/cor-fora-do-token.js` (novo), `eslint.config.js`, `.design-tokens-baseline.json` (novo), `scripts/design-tokens-check.mjs` (novo), `package.json`
- Aceite:
  - A regra existe e está ligada: `grep -hE 'local/cor-fora-do-token' eslint.config.js | wc -l` → 1 (hoje 0)
  - Escrever `bg-green-500` numa tela e rodar `npx eslint` no arquivo acusa erro com o nome da regra; trocar por `bg-success` passa.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E063, E064, E065
- Status: [ ]

#### E149 — Barrar tamanho de letra, canto e peso fora do padrão

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Nada impede letra de 9 px, canto de 32 px ou peso preto: hoje há 443 linhas com tamanho solto, 208 com peso preto e 43 com canto solto. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Letra miúda e canto diferente não voltam: tela nova sai com o mesmo tamanho de texto das outras.
- Evidência: `src/features/quality/components/VolumeContagem.tsx:326`, `src/pages/inventory/StockMovementsPage.tsx:389`, `src/components/ocupacao/PosicaoDetalhePanel.tsx:61`, `src/features/inventory/components/estoque-page/EstoqueVirtualList.tsx:123`, `src/features/dashboard/components/IndexHero.tsx:109`, `src/pages/Armazenamento.tsx:430` (443 linhas com tamanho solto, 208 com peso preto e 43 com canto solto)
- Mudança:
  - eslint-rules/escala-fora-do-token.js (novo), no mesmo formato de eslint-rules/update-delete-exige-select.js: percorre todo `Literal` de texto e todo `TemplateElement` dos arquivos `src/**/*.tsx` e acusa `/\btext-\[\d+(\.\d+)?(px|rem)\]/`, `/\bfont-(black|extrabold)\b/`, `/\brounded(-[a-z]+)?-(3xl|\[)/` e `/\btracking-(widest|\[)/`. Mensagem: "Use o tamanho, o canto e o peso do sistema (PADRAO-ALVO A2 e A6)."
  - eslint.config.js: importar `./eslint-rules/escala-fora-do-token.js` como `escalaForaDoToken` abaixo da linha da E148; somar `"escala-fora-do-token": escalaForaDoToken` em `plugins.local.rules` e `"local/escala-fora-do-token": "error"` em `rules`
  - Exceções fixas na regra: `src/components/wms/PackingSlip.tsx`, `src/components/etiquetas/**`, `**/__tests__/**` e `src/features/analytics/pages/OperationalMonitorPage.tsx` (número lido à distância, E097)
  - .design-tokens-baseline.json (novo, criado na E148): o grupo `"escala"` recebe as quantidades do dia, com `node scripts/design-tokens-check.mjs --update`
  - scripts/design-tokens-check.mjs (novo, criado na E148): passa a contar também os quatro padrões desta regra
- Arquivos: `eslint-rules/escala-fora-do-token.js` (novo), `eslint.config.js`, `.design-tokens-baseline.json` (novo), `scripts/design-tokens-check.mjs` (novo)
- Aceite:
  - A regra existe e está ligada: `grep -hE 'local/escala-fora-do-token' eslint.config.js | wc -l` → 1 (hoje 0)
  - Escrever `text-[10px]` ou `font-black` numa tela e rodar `npx eslint` no arquivo acusa erro com o nome da regra; trocar por `text-xs` ou `font-bold` passa.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E039, E040, E041, E046, E066, E097, E148
- Status: [ ]

#### E150 — Criar uma página que mostra o padrão visual do sistema

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Não existe lugar no sistema que mostre as cores, textos, botões e selos certos; cada tela nova copia da última que alguém abriu. (NÃO VERIFICADO VISUALMENTE)
- Usuário percebe: Quem é administrador abre o endereço /admin/design-system e vê todas as peças do sistema lado a lado. O menu não muda.
- Evidência: `src/routes/adminRoutes.tsx:178`, `src/lib/navigation/breadcrumbLabels.ts:16`, `src/components/common/AsyncStates.tsx:79`, `src/lib/statusColors.ts:37` (0 páginas de referência hoje)
- Mudança:
  - src/pages/admin/DesignSystemPage.tsx (novo): `<AppLayout title="Padrão visual"><div className="space-y-6 p-4 md:p-6"><PageHeader title="Padrão visual" description="Como cada peça do sistema deve parecer" className="pb-0" />` e 8 `Card`, nesta ordem, com título em `h2`: Cores, Texto, Espaço e cantos, Botões, Campos, Selos de estado, Tabela, Vazio, erro e carregando
  - Cores: um quadrado de 64 px por token (`bg-primary`, `bg-success`, `bg-warning`, `bg-destructive`, `bg-info`, `bg-muted`, `bg-card`, `bg-background`) com o nome embaixo (PADRAO-ALVO A1 e B2)
  - Texto: uma linha para cada papel (`titulo-pagina`, `titulo-secao`, `titulo-card`, `texto-corpo`, `texto-apoio`, `texto-rotulo`, `numero-destaque`, `titulo-vitrine`), escrita com o próprio papel (PADRAO-ALVO A2)
  - Botões: todas as variantes de `Button` em `sm`, `default` e `lg`, mais `icon`, e o estado desligado (PADRAO-ALVO A8). Campos: `Input`, `Select`, `Textarea`, `Checkbox`, `Switch` e `SearchInput`, cada um com rótulo, mais um com erro embaixo (PADRAO-ALVO A11)
  - Selos: um `Badge` para cada estado de src/lib/statusColors.ts, com `getStatusLabel`. Tabela: `Table` com 3 linhas fixas, coluna de número à direita. Vazio, erro e carregando: as três peças de src/components/common/AsyncStates.tsx (PADRAO-ALVO A9 e B2)
  - A página só usa as peças de src/components/ui e src/components/common, sem estilo próprio e sem buscar dado no banco
  - src/routes/adminRoutes.tsx:12 -> logo abaixo, `const DesignSystemPage = lazy(() => import("@/pages/admin/DesignSystemPage"));` (com `export default` na página); antes da linha 178, `<Route path="admin/design-system" element={<RouteErrorBoundary><Suspense fallback={<RouteLoadingFallback type="dashboard" />}><ProtectedRoute allowedRoles={["admin"]}><DesignSystemPage /></ProtectedRoute></Suspense></RouteErrorBoundary>} />`
  - src/lib/navigation/breadcrumbLabels.ts: em `routeLabels`, nada -> `"/admin/design-system": "Padrão visual"`
  - tests/e2e/routes-smoke.spec.ts:108, na lista de rotas, abaixo de `"/admin/eventos",`: nada -> `"/admin/design-system",` (o teste `src/routes/__tests__/rotas-smoke-completas.test.ts` falha se a rota nova ficar fora da lista)
  - .i18n-hardcoded-baseline.json: regravar com `node scripts/i18n-hardcoded-check.mjs --update`; o diff só pode mostrar DesignSystemPage.tsx
- Arquivos: `src/pages/admin/DesignSystemPage.tsx` (novo), `src/routes/adminRoutes.tsx`, `src/lib/navigation/breadcrumbLabels.ts`, `tests/e2e/routes-smoke.spec.ts`, `.i18n-hardcoded-baseline.json`
- Aceite:
  - A rota, o nome e o teste de rotas existem: `grep -hF 'admin/design-system' src/routes/adminRoutes.tsx src/lib/navigation/breadcrumbLabels.ts tests/e2e/routes-smoke.spec.ts | wc -l` → 3 (hoje 0)
  - Em 375 e 1366 px, como administrador, o endereço abre a página com 8 blocos, sem rolagem lateral; como operador, abre a tela de acesso negado. O menu fica igual ao de antes.
- Impacto: M · Esforço: M · Risco: B
- Depende de: E028, E054, E057, E063, E127
- Status: [ ]

## Backlog além das 150

Só títulos. A maior parte tem a evidência em `AUDITORIA.md`, seção 5.

**Telas (etapas redigidas que ficaram fora por impacto menor)**

- Trocar as tabelas feitas à mão pelo componente de tabela
- Usar uma só duração de animação e só animar o que muda
- Corrigir título, espera e horários do Dashboard em tempo real
- Aproximar a tabela do topo no Estoque de segurança
- Alinhar níveis, cartões e legenda do mapa de Ocupação
- Mostrar mais itens por tela na lista de Produtos
- Fazer caber mais colunas no Kanban de materiais
- Subir a lista de contagens para a primeira tela no Inventário geral
- Mostrar mais inspeções por tela e corrigir os rótulos em Qualidade
- Diferenciar a situação de cada pedido no detalhe do cliente
- Arrumar o cabeçalho e identificar cada produto no gráfico da Curva ABC
- Mostrar valor e status no celular e mais linhas por tela nas Cobranças

**Telas sem etapa própria (só recebem as etapas globais)**

- Hub de operações
- Dashboard gerencial de vários armazéns
- Relatórios agendados
- Números de série
- Categorias
- Armazéns e detalhe do armazém
- Endereçamento automático
- Previsão de demanda
- Configurações: campos de 2 dígitos com mais de 1.000 px
- Telemetria: largura máxima própria e emoji no filtro de severidade

**Layout e celular**

- Aviso de atualização do sistema cobre o cabeçalho
- Seletor de idioma sempre visível aperta o cabeçalho em 1366 px
- Mesmo identificador de navegação no menu lateral e na barra do celular
- Selo CRÍTICO passa da borda do cartão em Segurança
- Selo 'Abaixo da segurança' quebra para a segunda linha
- Quadros de ícone fixos que encolhem com texto longo, nos arquivos fora da etapa de ícones
- 640 px vazios entre a marca e o formulário de entrada em 1920 px

**Componentes e base visual**

- Estado de erro e de mouse no campo, no seletor e na área de texto
- Caixas de seleção e seletores nativos que ainda restam
- Segunda barra de progresso e anel de progresso duplicados
- Selo genérico de status sem uso
- Dois componentes de busca com o mesmo nome
- Dois sistemas de aviso convivendo
- Título de cartão sempre no terceiro nível, mesmo quando é o segundo da tela
- Duas animações de entrada com o mesmo nome e durações diferentes
- Campos sem borda própria dentro de barras de filtro
- Tema escuro aplicado só depois de a página abrir
- Cor da barra do navegador fora da marca
- Ícone do aplicativo e página sem internet em azul
- Cabeçalho do PDF de Relatórios com propriedade de cor que parece não ter efeito

**Textos e detalhes de tela**

- Gráfico de conquistas mostra 'Restante 1' sem dado
- Botão 'Dashboard' em inglês e em destaque no topo do Início
- Três círculos vazios decorativos no Início
- Barra que enche com o cronômetro no formulário de triagem
- Texto fixo 'ORIGEM: LOGÍSTICA' no formulário de triagem
- Descrição da página de Trocas diz 5 etapas e a tela mostra 6
- Versão do sistema escrita à mão em mais de um lugar
- Monitor mostra o operador por parte do código, sem nome
- Botão de atualizar da Auditoria com classe colada: o ícone não gira

**Janelas e acessibilidade**

- Busca global: acertos vistos na captura
- Filtros de Estoque: acertos da janela
- Vibração dupla no botão Voltar do celular
- As 6 caixas do código de verificação usam o mesmo identificador
- Marcar defeito na foto pelo teclado
- Avisos neutros de sucesso sem ícone nem cor (67 usos)

## Propostas além do refinamento

Mudam estrutura de tela, fluxo ou regra. Só títulos, para decisão do dono.

**Ordem dos blocos nas telas**

- Busca e lista antes dos gráficos em Triagem, Estoque, Lotes, Recebimento e Ondas
- Operações rápidas primeiro no Início do celular
- Tabela como primeiro bloco em Relatórios
- Gráficos de Alertas depois da lista
- Lista de Romaneios logo depois dos cartões
- Lista antes dos cartões de atalho no Inventário geral
- Tabela antes dos gráficos em Fornecedores
- Movimentações antes dos painéis na Rastreabilidade
- Baixar PDF e Imprimir antes da prévia das Etiquetas
- Ação principal do triador antes da faixa de perfil
- Reposição sugerida antes de Execuções em Automações do administrador

**Formato de lista**

- Fila de Picking em uma linha por tarefa, para caberem 8 por tela
- Produtos em tabela no computador
- Histórico de Qualidade em tabela no computador
- Clientes em tabela, com cadastro em janela
- Um cartão por produto no celular no Estoque de segurança
- Primeira coluna fixa na tabela de Estoque de segurança
- Racks em duas colunas no mapa de Ocupação em tela grande
- Coluna própria para tarefas bloqueadas e atrasadas

**Fluxo**

- Contagem cega no inventário, sem mostrar o saldo antes de contar
- Busca no quadro de Pedidos
- Clicar no resumo leva à coluna no Kanban
- Abrir o registro ao clicar em Últimos Registros de Trocas
- Escolher produto e operador por nome, em vez de código interno
- Guardar busca e filtros no endereço da página em todas as listas
- Não perder o que foi digitado ao clicar fora da janela
- Botão Cancelar em Novo pedido de compra e em Fornecedor
- Botão Reenviar e-mail na verificação de conta
- Confirmação com Enviar de novo após pedir a recuperação de senha
- Uma só página de entrada, em vez de duas
- Botão Desfazer depois de Ignorar uma sugestão de reposição

**Menu e telas repetidas**

- Tirar do menu os itens repetidos e os que só redirecionam
- Tirar Armazenamento do menu, já que depende de uma tarefa
- Retirar um dos dois botões Filtros no Estoque
- Tirar da aba Painel de Fornecedores os números que já estão no topo
- Dar destino aos 4 cartões da Ajuda
- Remover os componentes que nenhuma tela usa
- Remover ou restringir as 8 telas de demonstração
