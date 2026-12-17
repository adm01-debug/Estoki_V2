# Auditoria de branches — 100% do remoto contra a `main`

Medição de **27/12/2026** sobre todas as branches do remoto, exceto `main` e as de
arquivo (`arquivo/...`, que são etiquetas de preservação, não trabalho pendente).

## Método

Para cada branch, três medidas contra `origin/main`:

1. **ancestralidade** — `git merge-base --is-ancestor origin/<b> origin/main`: prova
   aritmética de que o commit final já está na história da `main`;
2. **conteúdo por arquivo** — `git diff --quiet origin/main:<f> origin/<b>:<f>` para cada
   arquivo tocado: prova byte a byte de que o conteúdo da branch é o mesmo da `main`;
3. **deleção real** — arquivo que existia no `merge-base` e não existe na branch. Uma
   branch não pode "desfazer" sozinha o que a `main` tinha quando ela nasceu; arquivo
   que a `main` ganhou **depois** do `merge-base` não conta como deleção.

## Resultado

| Situação                                                           | Branches                                 |
| ------------------------------------------------------------------ | ---------------------------------------- |
| Ancestral da `main` (commit final já incorporado)                  | 1 — `claude_pink/wonderful-knuth-g5edfb` |
| Trabalho real resgatado nesta rodada                               | 4 (tabela abaixo)                        |
| **Nenhuma deleção real** — só acrescentam arquivo ou alteram texto | 110                                      |

Nas 110, o arquivo apagado que aparece em `git diff main...branch` é sempre arquivo que a
**`main` criou depois** do ponto em que a branch nasceu (o diff de três pontos mostra como
remoção). Verificado com `git cat-file -e "$mb:<f>"` para cada arquivo ausente na branch:
**zero** aparições de arquivo que existia no `merge-base`.

Os únicos arquivos "novos" dessas branches são `PickList.tsx` e `usePickingOptimization.ts`,
removidos de propósito pela PR #1190 (E-125, código órfão sem importador) — reintroduzir
seria regressão.

## Trabalho real encontrado e resgatado

| Branch                                       | Trabalho                                                               | Destino          |
| -------------------------------------------- | ---------------------------------------------------------------------- | ---------------- |
| `claude/fix-vigia-dominio-real-261216-1400`  | vigia de pausa lê o domínio real na API da Vercel                      | PR #1251         |
| `claude/fix-mestres-sync-tenant-261217-0900` | `tenant_id` explícito no `mestres-sync`, schema atual do DP, DEPLOY-01 | PR #1252 e #1255 |
| `claude/docs-vereditos-b1-261224-1442`       | vereditos E-125/130/134/144/145/188 re-medidos                         | PR #1253         |
| `claude/fix-replay-ghcr-261216-2200`         | pull do Postgres pelo espelho, sem 429                                 | PR #1254         |

## Conferido e descartado (com prova)

- `feat-rastreabilidade-kpis` (e a cópia `copilot/feat-rastreabilidade-kpis-261215-0300`):
  um commit antigo inseria timeline com dados mock (12 retidas, 75% de capacidade, passos
  sem data real) e **removia** `FluxoOperacionalPainel` e `ConsertoRetidosCard`, que hoje
  são os painéis reais da tela. Regressiva contra o estado atual — descartada.
- `feat-e136-triagem-acoes-massa`, `feat-e061-contrato-cliente`,
  `feat-e091-inventario-contratos`, `feat-cron-alert-monitor`, `feat-eventos-plugin-dominio`,
  `feat-webhooks-hardening-restantes`, `fix-convite-papel-por-tenant`, `fix-i18n-*`,
  `fix-e188-configuracoes-papel`, `feat-ocorrencia-aberta-publica`, `fix-e048-cors-webhook`,
  `copilot/fix-trigger-roles-auditoria`, `copilot/infra-deploy-edges-eventos`,
  `copilot/fix-ia-provedor-anthropic`: todo arquivo tocado é idêntico à `main`; os arquivos
  extras são duplicação de trabalho já incorporado.
- `feat-codigo-onda-unico`: a migration virou
  `20261224152000_CONS_ondas_separacao_codigo_por_tenant.sql` e **está aplicada em
  produção** — o índice `ondas_separacao_tenant_codigo_key` existe em `public.ondas_separacao`
  e a versão `20261224152000` está em `supabase_migrations.schema_migrations`.
- `fix-replay-ghcr`: coberto pela PR #1254.
- `dependabot/*`: bumps que dependem de decisão de dependência (`recharts` 2→3 é major).
