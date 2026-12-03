# Auditoria das branches `claude/*` de 02/12/2026

> Executada em 03/12/2026 sobre `origin/main` = `c437b80c`. Método: para cada arquivo tocado pela
> branch, `git diff --quiet origin/main <branch> -- <arquivo>` (comparação de conteúdo, não de
> histórico — squash engana). Onde diferiu, comparou-se linha a linha o que existia só na branch.

## Resultado: 18 branches, 0 trabalho pendente

| Branch                                            | Arquivos tocados | Idênticos à `main` | Veredito                                                                                   |
| ------------------------------------------------- | ---------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| `fix-leaveguard-tres-telas-quebradas-261202-0905` | 4                | 4                  | incorporada                                                                                |
| `fix-inventario-contagem-261202-0730`             | 8                | 8                  | incorporada                                                                                |
| `fix-expedicao-romaneios-261202-0730`             | 6                | 6                  | incorporada                                                                                |
| `fix-curva-abc-produtividade-261202-0730`         | 8                | 7                  | incorporada (a 8ª reescrita na `main`)                                                     |
| `feat-roleroute-rotas-protegidas-261202-0730`     | 21               | 18                 | incorporada (as 3 reescritas na `main`)                                                    |
| `fix-aplicar-3-migrations-sec-261202-0950`        | 3                | 0                  | contida no #517 — `main` é superconjunto                                                   |
| `docs-fatos-falsos-261202-0730`                   | 6                | 4                  | incorporada; `edge-functions.md` fica com a `main`                                         |
| `docs-corrige-215-migrations-261202-0930`         | 2                | 0                  | `AGENTS.md`/`banco.md` ficam com a `main`                                                  |
| `docs-cron-fatos-medidos-261202-1240`             | 2                | 2                  | incorporada                                                                                |
| `docs-medicao-planos-261202-1445`                 | 1                | 1                  | incorporada (#523)                                                                         |
| `fix-crons-telemetria-261202-1340`                | 16               | —                  | incorporada (#521, `git cherry` = aplicada)                                                |
| `fix-sec-pagamentos-anon-e-tenant-261202-1210`    | 2                | —                  | incorporada (`git cherry` = aplicada)                                                      |
| `fix-rls-audit-corpo-policy-261202-0730`          | 7                | —                  | incorporada (#522)                                                                         |
| `fix-defeitos-novos-remedicao-261202-1200`        | 10               | —                  | incorporada (`git cherry` = aplicada)                                                      |
| `fix-tenant-filial-isolamento-261202-1230`        | 28               | 28                 | incorporada (#517) — `TenantContext.tsx`, as 9 migrations e todos os arquivos, hash a hash |
| `computador_local`                                | 0                | —                  | tip = `c437b80c` = `origin/main`, byte a byte                                              |
| `feat-ux-*` (5 lotes)                             | 151              | —                  | consolidadas na PR #532 (5 merge commits `--no-ff`, tips ancestrais)                       |
| `feat-ux-plano200-261202-1600`                    | 124              | —                  | PR #532, aguardando o E2E                                                                  |

## Divergências resolvidas por medição, não por opinião

- **`docs/agentes/edge-functions.md`** — a branch afirmava o contrato de `/functions/v1/metrics` e
  `/functions/v1/external-db-bridge` como se estivessem no ar. Sonda em `ookjbflsnoefnsixrspc`:
  **`404` nas duas**, `401` nas que existem (`health`, `reorder-check`, `stock-alert`). A `main` está
  certa; a branch foi descartada nesse arquivo.
- **`scripts/db-audit/aplicar-pendentes.mjs`** — a branch tinha 5 linhas exclusivas, todas pares de
  `json_build_object`; a `main` já os reescreveu em blocos de 50 (`c00099be`) com cobertura maior
  (inclui `PAGAMENTOS_FECHADO` e `PROFILES_ISOLADO_POR_TENANT`, que a branch não tem).
- **`AGENTS.md`** — a branch descrevia o `rls-audit.mjs` antigo (só RLS habilitado); a `main` descreve
  as 4 verificações vigentes após o #522.

## Conclusão

Nenhuma branch desta lista carrega trabalho exclusivo. Nada foi apagado: as branches continuam no
GitHub, byte a byte, e podem ser conferidas com os comandos acima.
