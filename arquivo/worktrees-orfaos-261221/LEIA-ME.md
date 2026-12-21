# Arquivo dos worktrees orfaos removidos em 2026-12-21

Quatro diretorios em `projetos/_worktrees/Estoki_V2/` tinham conteudo em disco mas
metadado git morto (`fatal: not a git repository`). Foram auditados **byte a byte**
contra `origin/main` antes de qualquer remocao:

| Worktree | Migrations exclusivas | Componentes exclusivos | Na main? |
|---|---|---|---|
| copilot-resgate-vigia | 0 | 0 | sim (caminho novo) |
| cron156 | 0 | 0 | sim |
| ocr124 | 0 | 0 | sim |
| resgata-migrations-261214-0316 | 0 | 0 | sim |

Verificado: as 10 migrations `20261216*`..`20261221*`, as 313 de `_history`, as edges
`eventos-inbox`/`eventos-despachante`, `_shared/promo-tarefas` (17 arquivos) e os
componentes `ConsertoRetidosCard`, FluxoOperacionalPainel, IniciarTriagemDialog,
useLotesParaTriagem, useFluxoHoje, comprimirImagem **existem todos em `origin/main`**.
Os docs (`docs/webhooks/*`, `docs/qa/*`, `docs/estado/*`) tambem.

Este diretorio guarda, por precaucao, o **delta** de cada worktree contra a `main`
(arquivos que diferiam ou so existiam no worktree daquela epoca), para que nada do
conteudo historico fique apenas no disco.
