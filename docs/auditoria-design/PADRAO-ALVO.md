# PADRÃO-ALVO — Estoki V2

Decisões fechadas. Cada valor saiu do que **já predomina** no código vivo (a menor mudança que chega à consistência) e respeita o piso de qualidade do briefing. As contagens são de `src/` alcançável a partir de `src/main.tsx` (731 arquivos vivos, 458 `.tsx`) no commit `1128b8a`.

- **Parte A — regra comum**: escala, espaço, proporção, forma, controles, movimento. Reaproveitável em outros sistemas.
- **Parte B — próprio do Estoki**: cores, marca, vocabulário. Identidade não muda.
- **Parte C — tabela "valor atual → token"**: o de/para que o plano executa.

---

## Parte A — Regra comum

### A1. Duas camadas de token

| Camada    | Onde vive                                                   | Exemplo                                      | Quem usa                                                |
| --------- | ----------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------- |
| Primitivo | escala padrão do Tailwind v4 e variáveis em `src/index.css` | `text-sm`, `p-4`, `--radius`                 | só dentro de `src/components/ui/**` e nos papéis abaixo |
| Semântico | `@theme inline` e `@utility` em `src/index.css`             | `bg-success`, `titulo-pagina`, `z-cabecalho` | telas                                                   |

Camada de componente: só onde já existe (`src/components/ui`, `sidebar-*`). Não se cria outra.

### A2. Texto — 8 papéis

| Papel (`@utility`) | Tamanho / linha | Peso | Tracking          | Equivale a                        | Uso                                            |
| ------------------ | --------------- | ---- | ----------------- | --------------------------------- | ---------------------------------------------- |
| `texto-apoio`      | 12 / 16         | 500  | 0                 | `text-xs`                         | legenda, rótulo de KPI, badge, data secundária |
| `texto-corpo`      | 14 / 20         | 400  | 0                 | `text-sm`                         | corpo, célula de tabela, item de lista         |
| `texto-rotulo`     | 14 / 20         | 500  | 0                 | `text-sm font-medium`             | label de campo, botão, item de menu            |
| `titulo-card`      | 16 / 24         | 600  | 0                 | `text-base font-semibold`         | título de card e de item em lista              |
| `titulo-secao`     | 18 / 24         | 600  | −0,01em           | `text-lg font-semibold`           | título de seção e de modal                     |
| `titulo-pagina`    | 24 / 32         | 700  | −0,01em           | `text-2xl font-bold`              | um por tela, `h1`                              |
| `numero-destaque`  | 24 / 32         | 700  | 0, `tabular-nums` | `text-2xl font-bold tabular-nums` | KPI                                            |
| `titulo-vitrine`   | 36 / 44         | 700  | −0,02em           | `text-4xl font-bold`              | só login e telas públicas                      |

Regras:

1. **Tamanho fixo.** Título e número não crescem com a largura da tela (nada de `md:text-3xl` em tela de trabalho).
2. **Piso de 12 px.** Exceção única: arte impressa (`src/components/etiquetas/EtiquetaPreview.tsx`, `src/components/wms/PackingSlip.tsx`), que segue o tamanho físico da etiqueta.
3. **Teto em tela de trabalho: 24 px.** Exceção única: `/monitor`, painel de parede, número em 32 / 40.
4. **Campo de digitação ≥ 16 px no celular**: `text-base md:text-sm`, como `src/components/ui/input.tsx:11` já faz. Vale também para seletor e área de texto.
5. **4 pesos**: 400, 500, 600, 700. `font-black` e `font-extrabold` saem. Exceção: o nome da marca (menu lateral, cabeçalho e telas de entrada) mantém o desenho atual, em tamanho, peso e caixa.
6. **CAIXA ALTA** só em sigla. Rótulo, botão, badge e título em caixa de sentença.
7. Coluna numérica: `text-right tabular-nums`. `font-mono` só para código (SKU, lote, posição, NF, chave, JSON).
8. Linha de leitura: `max-w-prose` (65 caracteres) em descrição e ajuda.

Os papéis não começam com `text-` de propósito: `cn()` usa `tailwind-merge`, que leria `text-corpo` como cor e apagaria a cor vizinha.

### A3. Fonte

Uma família: **Inter variável, servida pelo próprio site** (`public/fonts/`, `font-display: swap`), porque hoje ela é declarada e nunca carregada. Reserva: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Mono: a do sistema. Sem fonte de display.

### A4. Espaço — grade de 4 px

Escala: **4, 8, 12, 16, 24, 32, 48, 64** (`1 2 3 4 6 8 12 16`). 2 e 6 px só dentro de `src/components/ui`.

| Lugar                      | Valor                                                             |
| -------------------------- | ----------------------------------------------------------------- |
| Página, lateral e topo     | 16 no celular, 24 a partir de `md` (`p-4 md:p-6`)                 |
| Entre seções da página     | 24 (`space-y-6`)                                                  |
| Entre cards da mesma grade | 16 (`gap-4`)                                                      |
| Dentro do card             | 16 (`p-4`) no KPI e no item de lista; 24 (`p-6`) no card de seção |
| Entre campos do formulário | 16; entre rótulo e campo, 8                                       |
| Entre ícone e texto        | 8 (o `gap-2` do botão; nunca `mr-*` a mais)                       |

### A5. Largura e grade

- Largura máxima do conteúdo: **1600 px**, a do `AppLayout`, igual em todas as telas. Nenhuma tela define outra.
- Exceções: formulário de etapas e contagem, `max-w-4xl` (896 px) **centralizado**; texto corrido, `max-w-prose`.
- Cabeçalho, trilha, título e conteúdo começam no **mesmo x**.
- Grade de KPI: 2 colunas no celular, 4 a partir de `lg`; 5 itens usam 5 colunas em `lg`. Última linha nunca fica com buraco.
- Cards da mesma fileira têm a mesma altura (`h-full` no card, `items-stretch` na grade).

### A6. Forma

| Token          | px  | Uso                                            |
| -------------- | --- | ---------------------------------------------- |
| `rounded-sm`   | 8   | badge, chip, checkbox, célula                  |
| `rounded-lg`   | 12  | botão, campo, select, abas, caixa interna      |
| `rounded-2xl`  | 20  | card, modal, painel                            |
| `rounded-full` | —   | avatar, interruptor, contador, ponto de status |

Sombras: `shadow-xs` (card), `shadow-md` (menu, popover, elemento arrastado), `shadow-lg` (modal, flutuante). Sem sombra colorida e sem brilho em tela de trabalho. Borda: 1 px em `border-border`; 2 px só em seleção.

### A7. Camadas (z-index)

| Token            | Valor | Quem                                                |
| ---------------- | ----- | --------------------------------------------------- |
| `z-conteudo`     | 10    | elemento sobre outro dentro do card                 |
| `z-fixo`         | 20    | cabeçalho de tabela, barra de seleção, etapas       |
| `z-cabecalho`    | 30    | cabeçalho do sistema e trilha                       |
| `z-navegacao`    | 40    | menu lateral, barra inferior, barra de ação da tela |
| `z-flutuante`    | 45    | "Fazer Tour", instalar app                          |
| 50 (Radix, fica) | 50    | modal, menu, popover, select                        |
| `z-aviso`        | 60    | toast, barra de carregamento, pular para o conteúdo |

`<main>` não cria contexto de empilhamento: é isso que hoje prende as barras de ação atrás da navegação.

### A8. Controles

| Controle                            | Altura | Observação                                        |
| ----------------------------------- | ------ | ------------------------------------------------- |
| Padrão (botão, campo, select, abas) | 40     | já é 302 de 622 botões e 208 de 225 campos        |
| Compacto (`sm`)                     | 36     | dentro de tabela, card e barra densa              |
| Mínimo                              | 32     | paginação e ação dentro de linha                  |
| Toque (`pointer-coarse`)            | ≥ 44   | todo controle, por área ampliada ou altura mínima |
| Ação repetida no coletor            | 48     | "Confirmar coleta", "Finalizar", "Próxima fase"   |

- Campo e botão da mesma linha têm a mesma altura.
- Hierarquia: `default` (primária, **uma por tela**), `outline` (secundária), `ghost` (terciária), `destructive`. Ação que se repete por linha é `outline` ou `ghost`.
- Hover: primária escurece para `--primary-hover`; `outline` e `ghost` usam `muted`, não laranja sólido.
- Ícone: 16 px ao lado de texto, 20 px em item de menu e botão só de ícone, 20 px dentro de quadro de 40 px no KPI, 48 px em estado vazio. Um traço: 2.

### A9. Componentes canônicos

| Família             | Canônico                                                                                                                          | Sai                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Cabeçalho de página | `ui/page-header` (título, descrição, ações)                                                                                       | título de `BasePageTemplate`, h1 à mão                   |
| Trilha e voltar     | uma vez, no `AppLayout`                                                                                                           | a segunda trilha do `BasePageTemplate`, o segundo voltar |
| KPI                 | `ui/stat-card`                                                                                                                    | 5 paralelos e blocos à mão                               |
| Busca               | `common/SearchInput` (já existe no repositório, hoje sem uso; campo de 40 com lupa e limpar)                                      | 36 montagens à mão                                       |
| Confirmação         | `ui/confirm-dialog`, botão `destructive`, texto citando o item                                                                    | `ui/confirmation-dialog`, `AlertDialog` à mão            |
| Estados             | `common/AsyncStates` (`PageLoader`, `EmptyState`, `ErrorState`)                                                                   | `ui/empty-state`, `common/EmptyState`, spinner solto     |
| Status              | `ui/badge` com variantes `success · warning · info · destructive · secondary · outline`, alimentado por `src/lib/statusColors.ts` | cerca de 25 mapas locais                                 |
| Tabela              | `ui/table` com `px-4 py-2` (linha de 36 a 40 px), cabeçalho fixo e altura máxima de `70dvh` quando a lista é longa                | 7 `<table>` cruas de tela                                |
| Paginação           | `ui/pagination` (a criar; modelo: `src/pages/admin/AuditLogPage.tsx:354`)                                                         | 6 montagens à mão                                        |
| Barra de ação       | `layout/ActionBar` (a criar; respeita menu lateral e barra inferior)                                                              | 4 `fixed bottom-0` à mão                                 |

### A10. Modal

Três larguras: **512** (`max-w-lg`: confirmação e formulário curto), **672** (`max-w-2xl`: formulário em grupos, detalhe), **896** (`max-w-4xl`: tabela). Altura máxima `90dvh` com rolagem **no corpo**, título e botões sempre visíveis. No celular ocupa a largura com margem de 16 px. Janela longa mantém os botões finais fixos no rodapé. Esc fecha e o foco volta para quem abriu.

### A11. Formulário

Uma coluna no celular; duas só a partir de `sm` e quando os campos formam par. Rótulo sempre visível. Obrigatório com `*`. Erro abaixo do campo, dizendo como corrigir. CNPJ, CPF, CEP e telefone aparecem pontuados na leitura, com `src/lib/formatters.ts`; a digitação não muda o valor gravado. Moeda com `R$` e vírgula.

### A12. Retorno ao usuário

- Toda busca tem carregando, vazio (com o próximo passo) e erro (com "Tentar novamente"). Falha **nunca** aparece como zero ou lista vazia.
- Toda gravação desabilita o botão e mostra "Salvando…" (`loading` do `Button`), e só avisa sucesso depois da resposta.
- Ação destrutiva confirma citando o item.

### A13. Movimento

200 ms, `cubic-bezier(0.2, 0, 0, 1)` (a curva que já está em `src/index.css:182`), só em cor, opacidade, sombra e transformação (`transition-colors` no lugar de `transition-all`). Animação contínua só em carregamento. `prefers-reduced-motion` já é respeitado e continua.

---

## Parte B — Próprio do Estoki

### B1. Cor

A marca fica como está: laranja `--primary` (24 90% 37% no claro, 24 95% 53% no escuro), menu lateral escuro, neutros azulados. Só mudam valores que hoje **reprovam** em contraste:

| Token                                                                 | Tema           | Hoje                       | Passa a ser               | Razão antes → depois                                       |
| --------------------------------------------------------------------- | -------------- | -------------------------- | ------------------------- | ---------------------------------------------------------- |
| `--info`                                                              | claro          | 217 91% 60%                | 217 85% 45%               | 3,64 → 5,99 em card                                        |
| `--info`                                                              | escuro         | não existe                 | 217 91% 65%               | 5,11 → 6,12                                                |
| `--destructive`                                                       | claro          | 0 72% 51%                  | 0 72% 42%                 | 4,13 → 5,46 sobre a própria tinta /10                      |
| `--destructive`                                                       | escuro         | 0 72% 51%                  | 0 80% 68%                 | 3,88 → 6,23                                                |
| `--destructive-foreground`                                            | escuro         | branco                     | 220 25% 5%                | acompanha o tom claro                                      |
| `--success-foreground` · `--warning-foreground` · `--info-foreground` | escuro         | branco                     | 220 25% 5%                | 2,59 · 2,13 · — → 7,55 · 9,18 · 5,38                       |
| `--input`                                                             | claro / escuro | 220 13% 91% / 220 20% 14%  | 220 13% 55% / 220 10% 42% | cerca de 1,2 → 3,61 / 3,31 (borda de campo)                |
| `--primary-hover`                                                     | claro / escuro | não existe (`/90` dá 4,46) | 24 90% 32% / 24 95% 58%   | 4,46 → 6,56 / 7,62                                         |
| `--accent`                                                            | os dois        | igual a `--primary`        | igual a `--muted`         | hover de menu e de `outline` deixa de virar laranja sólido |

Regras de uso:

1. Texto colorido só sobre tinta de **até 10 %** em card. Sobre o fundo da página, até 5 %.
2. Texto não usa opacidade: secundário é `text-muted-foreground` inteiro.
3. Uma cor de ação primária. Verde, vermelho e amarelo indicam estado, não são botão de avançar.
4. Estado nunca só por cor: cor + ícone ou palavra.
5. Paleta crua (`bg-green-500` etc.), `#hex` e `hsl()` literal não entram em tela. Exceções: impressão, PDF, canvas, logo do Google e cor de categoria escolhida pelo usuário.

### B2. Significado das cores de status

Fonte única: `src/lib/statusColors.ts`.

| Tom                  | Status                                                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| neutro (`secondary`) | aguardando, pendente, rascunho, agendado, cancelado, em manutenção, inativo, aberto, ignorado, expirado                                        |
| info                 | em trânsito, enviado, recebido, em conferência, em andamento, em triagem, atribuída, em separação, embalagem, ocupado, confirmado, reconhecido |
| sucesso              | conferido, aprovado, autorizado, concluído, finalizado, encerrado, entregue, resolvido, recuperado, ativo, livre, pago                         |
| alerta               | quarentena, parcial, com ressalva, em análise, em investigação, reservado, em recuperação, devolvido, a vencer                                 |
| erro                 | divergência, reprovado, recusado, rejeitado, bloqueado, vencido, atrasado, descartado, sucata, falhou                                          |

Prioridade: baixa neutro · média info · alta alerta · urgente erro. Curva: A sucesso · B alerta · C info.

### B3. Cores de gráfico

Seis tokens nos dois temas. Os `--chart-*` que hoje existem só no escuro, sem nenhum uso, saem.

| Token       | Papel      | Claro       | Escuro      |
| ----------- | ---------- | ----------- | ----------- |
| `--chart-1` | primária   | 24 90% 37%  | 24 95% 53%  |
| `--chart-2` | info       | 217 85% 45% | 217 91% 65% |
| `--chart-3` | sucesso    | 158 85% 24% | 160 84% 39% |
| `--chart-4` | alerta     | 42 95% 37%  | 38 92% 50%  |
| `--chart-5` | destrutiva | 0 72% 42%   | 0 80% 68%   |
| `--chart-6` | neutro     | 220 10% 44% | 220 10% 56% |

O alerta claro do gráfico é mais amarelo que `--warning` de propósito: o tom exato se confunde com a primária na mesma pizza. Roxo sai do gráfico: vira `chart-1`, ou `chart-2` quando a primária já está no mesmo gráfico. Eixo e legenda em `--muted-foreground`, 12 px; dica (`Tooltip`) com o estilo de `src/components/charts/chartStyles.ts`. Mais de 6 fatias: as menores viram "Outros", em `chart-6`.

### B4. Vocabulário

**O nome do menu é o nome da tela**: menu = título = trilha = aba do navegador. Fonte única: `src/lib/navigation/breadcrumbLabels.ts`. Caixa de sentença.

| Conceito              | Termo único                                                         | Sai                                                       |
| --------------------- | ------------------------------------------------------------------- | --------------------------------------------------------- |
| Entrada de mercadoria | Recebimento                                                         | Receber, Inbound                                          |
| Guardar na posição    | Putaway (a tela de tarefa) · Armazenamento (a tela de guardar item) | Armazenagem, Inbound Putaway Excellence, WMS Putaway AI   |
| Separar               | Picking (a tela) · separação (o ato)                                | Coleta como nome de tela                                  |
| Lugar no armazém      | Posição                                                             | Bin, Endereço, Local                                      |
| Checar qualidade      | Triagem (o fluxo) · Inspeção (o registro em Qualidade)              | "Controle de Qualidade" como título da Triagem            |
| Movimentação          | Movimentações                                                       | Histórico Operacional, Fluxo de Movimentações, Movimentar |
| Perfil de acesso      | Papel                                                               | Cargo, Nível de acesso, role                              |
| Unidade física        | Armazém                                                             | Filial, Unidade                                           |
| Correio eletrônico    | E-mail                                                              | Email                                                     |
| Criar registro        | Novo … (abre) · Criar … (grava)                                     | Adicionar, Cadastrar                                      |
| Apagar registro       | Excluir                                                             | — (Remover = tirar de uma lista)                          |

### B5. Formatos

`dd/MM/yyyy`, `dd/MM/yyyy HH:mm`, `R$ 1.234,56`, `87,5 %`, `1.234`. Um módulo: `src/lib/formatters.ts` (`src/utils/date.ts` passa a reexportar). Todo `toFixed` visível vira `formatNumber`, `formatPercent` ou `formatCurrency`.

### B6. Trabalho x vitrine

- **Vitrine (8 rotas)**: `/auth`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`, `/2fa`, `/unauthorized` e o 404. Corpo 14 a 16, título até 36 px.
- **Trabalho**: todas as outras.

---

## Parte C — Valor atual → token

### C1. Texto

| Hoje                                                         | Usos                       | Vira                                               |
| ------------------------------------------------------------ | -------------------------- | -------------------------------------------------- |
| `text-[10px]`                                                | 328                        | `text-xs`                                          |
| `text-[9px]` · `[8px]` · `[7px]` · `[6px]`                   | 54 · 9 · 4 · 3             | `text-xs` (fora da arte impressa)                  |
| `text-[11px]` · `[12px]` · `[13px]` · `[0.8rem]`             | 41 · 1 · 1 · 1             | `text-xs`                                          |
| `text-xs` · `text-sm` · `text-base` · `text-lg` · `text-2xl` | 689 · 744 · 95 · 101 · 191 | ficam                                              |
| `text-xl`                                                    | 47                         | `text-lg` em título de seção; `text-2xl` em número |
| `text-3xl` · `text-4xl` · `text-5xl`                         | 42 · 3 · 2                 | `text-2xl` em trabalho; `text-4xl` só em vitrine   |
| `font-black` · `font-extrabold`                              | 202 · 6                    | `font-bold`                                        |
| `tracking-widest` · `wider` · `tighter` · arbitrários        | 98 · 56 · 29 · 12          | sem classe                                         |
| `uppercase`                                                  | 331                        | sem classe (fica em sigla)                         |

### C2. Cor

| Hoje                                | Usos    | Vira                                                                                                       |
| ----------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------- |
| green, emerald, teal                | 189     | `success`                                                                                                  |
| yellow, amber, orange               | 244     | `warning` (laranja de ação vira `primary`)                                                                 |
| red, pink, rose                     | 153     | `destructive`                                                                                              |
| blue, indigo, cyan, sky             | 158     | `info`                                                                                                     |
| gray, slate                         | 53      | `muted`, `muted-foreground`, `border`                                                                      |
| purple, fuchsia                     | 37      | `chart-1` em gráfico (`chart-2` se a primária já estiver nele); `info` ou `warning` em status, conforme B2 |
| `muted-foreground/NN` em texto      | 51      | `muted-foreground`                                                                                         |
| `#hex` · `hsl()` em gráfico de tela | 50 · 85 | `hsl(var(--chart-N))` ou token de estado                                                                   |

### C3. Forma

| Hoje                                        | Usos            | Vira                                                            |
| ------------------------------------------- | --------------- | --------------------------------------------------------------- |
| `rounded-xl`                                | 206             | `rounded-lg` em controle e caixa interna; `rounded-2xl` em card |
| `rounded-md`                                | 66              | `rounded-lg`                                                    |
| `rounded`                                   | 68              | `rounded-sm`                                                    |
| `rounded-3xl` · `[32px]` · `[40px]` · `4xl` | 15 · 25 · 2 · 1 | `rounded-2xl`                                                   |
| `shadow-xl` · `2xl` · `inner`               | 9 · 17 · 9      | `shadow-lg` · `shadow-lg` · nenhuma                             |
| `shadow-glow*`, coloridas e arbitrárias     | 17 + 35         | nenhuma, ou `shadow-md` se for elevação                         |
| `duration-300` · `500` · `700` · `1000`     | 32 · 18 · 4 · 1 | `duration-200`                                                  |
| `transition-all`                            | 148             | `transition-colors` (ou `transition` se move)                   |

### C4. Espaço

| Hoje                                              | Usos                      | Vira                                      |
| ------------------------------------------------- | ------------------------- | ----------------------------------------- |
| `p-5` · `p-10` · `py-10` · `py-20`                | 20 · 8 · 6 · 8            | `p-4` ou `p-6` · `p-8` · `py-8` · `py-12` |
| `p-2.5` · `py-2.5` · `px-2.5` · `gap-2.5`         | 4 · 3 · 11 · 1            | `2` ou `3`                                |
| `mr-*` em ícone dentro de `Button`                | 198                       | removido (o botão já tem `gap-2`)         |
| página `p-4` · `p-6` · `md:p-8` · `container` · 0 | 37 · 7 · 4 · 6 · 13 rotas | `p-4 md:p-6`                              |

### C5. Números que medem o progresso

A linha de base de cada dimensão está em `AUDITORIA.md`, seção "Linha de base". A meta é 100 %, salvo exceção listada aqui.
