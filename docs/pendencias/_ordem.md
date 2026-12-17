# _ordem.md — Backlog verificado (Fase 1)

> Gerado em 2026-11-20. Estado real conferido no código (main @ 94df929c) e no banco de produção (ookjbflsnoefnsixrspc), NÃO no que o documento de auditoria afirma.

## Ordem de execução (fundação → dependentes)

### Já resolvidos nesta sessão (não entram no backlog)

- **RLS-audit/CI** — PR #131 mergeada: lint local passou a bater com CI (0 errors; antes 12731 falsos por .vercel/). CI main verde.

### Backlog (gap real, código/banco em produção)

1. **BANCO-01 — 20 edge functions deployadas com .from() para tabela inexistente** — ✔ EXECUTADO (20/11/2026): 20 deploys mortos removidos (100→80), source preservado em supabase/functions/. Ver docs/pendencias/BANCO-01-functions-tabelas-inexistentes.md.
2. **FRONT-01 — 34 páginas órfãs (sem rota)** — ✔ EXECUTADO (20/11/2026): 34/34 removidas com prova (varredura completa de imports no src/ incl. relativos e alias); OperationalMonitorPage excluída da lista por ter consumidor real (/monitor). typecheck+lint+testes+build verdes. Ver docs/pendencias/FRONT-01-paginas-orfas.md. · src/pages/
3. **CICD-01 — Cobertura gate baixo (6/7/5/5)** — ✔ EXECUTADO (20/11/2026): thresholds 6/8/5/6 via medição real (antes 6/7/5/5), PR #135 mergeada, CI 100% verde. Ver docs/pendencias/CICD-01-cobertura-gate.md. · vitest.config.ts
4. **AUTO-01 — cron.job 0 jobs** — ✔ EXECUTADO (21/11/2026): 4 crons ativos em produção — db-health-check (@hourly), reorder-check-daily (06:30), stock-alert-daily (06:45) e alert-expiration-daily (07:00) — stock-alert e alert-expiration validados end-to-end (dedup confirmado). Ver docs/pendencias/AUTO-01-cron-automacao.md. · Supabase cron
5. **EST01 — backbone para alertas de estoque** — ✔ EXECUTADO (21/11/2026): PRs #138/#139 mergeadas; reorder-check deployada e testada (sugestão real); cron 06:30 ativo; thresholds 12%/35% aplicados. Ver docs/pendencias/EST01-stock-alert-backbone.md. · banco
6. **QUAL-01 — Math.random (47), TODO (11), MOCK (10) em src/** — ✔ EXECUTADO (29/11/2026): remedido em `src/` → **Math.random 47→38, TODO/FIXME 11→0, MOCK (caixa alta) 10→0**. Os 38 `Math.random` restantes são todos legítimos, triados um a um: (a) ids de canal realtime do Supabase (`usePicking`, `useRomaneios`, `useRecebimentos`, `useTriagens`, `useEstoque`, `useProdutos`, `useMovimentacoes`, `useGamificacao`, `useRealtimeKPIs`, `useKanbanData`, `useNotificacoes`, `useNotificationRealtime`) — precisam de sufixo único por aba; (b) ids de toast/app (`AppContext.tsx:40`, `ToastContext.tsx:21`); (c) chaves de animação (`Fireworks`, `Confetti`, `ConquistaNotificacoes:230-233`) e posições de skeleton (`sidebar.tsx:633`, `skeleton-card.tsx:27`); (d) `VisualDefectTagging.tsx:26` (id de defeito) e `config/analytics.ts:60` (`sessionId`); (e) **já injetáveis para teste**: `codigoOnda.ts:4` e `barcodeService.ts:12` expõem `random: () => number = Math.random`. Observação: `grep -w mock` ainda retorna 136 ocorrências, mas são `vi.mock`/nomes de fixture do vitest — não dado falso de produção. · src/
7. **QUAL-02 — Swagger/OpenAPI para Edge Functions** — ✔ EXECUTADO (21/11/2026): openapi.json com 248 paths (PR #144) + portal /admin/api. Ver docs/pendencias/QUAL-02-doc-api-openapi.md. · supabase/functions/
8. **DOC-01 — ESTADO_ATUAL.md e docs/estado defasados (16/08/2026)** — ✅ EXECUTADO (21/11/2026): seção “Atualização 21/11/2026” no ESTADO_ATUAL.md + nota em EVIDENCIAS.md, histórico preservado; link para _linha-de-base.md. · ESTADO_ATUAL.md

### Mapa real dos crons (medido 29/11/2026, `diag-producao` alvo=db, job 46221861853)

Os 6 jobs `pg_cron` chamam **exatamente 4 edges**, todas publicadas e respondendo:

| job                         | agenda         | chama                                                       |
| --------------------------- | -------------- | ----------------------------------------------------------- |
| 4 `db-health-check`         | `@hourly`      | SQL puro (`public.check_db_alert_thresholds`), nenhuma edge |
| 35 `produtos-sync-catalogo` | `*/30 * * * *` | `produtos-sync`                                             |
| 36 `reorder-check-daily`    | `30 6 * * *`   | `reorder-check`                                             |
| 37 `stock-alert-daily`      | `45 6 * * *`   | `stock-alert`                                               |
| 38 `alert-expiration-daily` | `0 7 * * *`    | `alert-expiration`                                          |
| 39 `dashboard-mv-refresh`   | `20 7 * * *`   | SQL puro (3 `refresh materialized view concurrently`)       |

**Correção de premissa:** `cron-daily`, `cron-weekly` e `edi-process` existem em `supabase/functions/` sem deploy, mas **não são chamadas por nenhum cron nem pelo app** (sonda `404`, cruzamento contra as 22 edges invocadas na UI e contra o corpo real dos 6 jobs). Publicá-las criaria endpoints sem chamador — ficam `nao-publicada` em `decisao-edges.json`, que é a decisão correta. `falhas_7d: 0` nos 6 jobs.

### Itens OBSOLETOS (auditoria defasada — já resolvidos)

- **🔴1 Migrations sem controle** — supabase_migrations.schema_migrations existe.
- **🔴4 CI quebrado (0/8)** — CI verde (8/8 em 20/11/2026).
- **🟠7 Workflow morto github/** — diretório removido.
- **🟡10 Tabelas sem consumidor** — 0 tabelas sem referência em código.

### Itens AGUARDANDO HUMANO (decisão / credencial / produção)

- **SEC-01 — Rotacionar o Management token sbp\_...** — foi exposto em chat/.env local (aparou na conversa). Tem poder de deploy/delete de functions.
- **SEC-02 — Conferir publishable key ativa no Vercel** — ✅ RESOLVIDO (29/11/2026), medido contra produção: o bundle servido por `estoki-v2.vercel.app` (`/assets/index-C4W6JP0p.js`) contém **`sb_publishable_lBoxcGwOv0lccSjiahKbng_0XD1m9RO`**, a mesma chave do ambiente local. Ela responde **`200`** em `GET /rest/v1/produtos?limit=1` **e** em `POST /functions/v1/health` com essa apikey. O `401` anterior era pontual, não é o estado atual. Nenhuma ação necessária.
- **SEC-01 — pendente** (ação exclusiva do dono, fora do alcance de MCP).

- **DEPLOY-01 — `admin-convidar-usuario` e `mestres-sync` não estão no ar (limite de plano)** — ✅ **RESOLVIDO em 16/12/2026** para as duas funções: produção mediu **97 deployadas** (limite 100), então o bloqueio sumiu e ambas entraram no ar. O texto abaixo fica como histórico da medição de 09/12; a cota **não** é barreira hoje, mas está a 3 slots do teto. O `mestres-sync` ainda respondia 500 por bug próprio (tenant e schema do DP) — corrigido na PR #1250.
  - Estado em 16/12/2026: `admin-convidar-usuario` e `mestres-sync` **deployadas**; cron `mestres-sync-cadastros` **reagendado** (job 76, `15 * * * *`). Medido no banco em 27/12: o job tem 2 execuções bem-sucedidas (`22:15` e `23:15`), os 4 temas têm cursor em `mestres_sync_estado` com `tenant_id` preenchido, mas o cron **não rodou depois de 16/12** — a próxima execução depende de o agendamento no plano free voltar a disparar.

  **Medição histórica de 09/12/2026** contra `ookjbflsnoefnsixrspc`: **100 funções deployadas**, o limite exato do plano free. Qualquer deploy novo responde `HTTP 402 entitlement_required / function.max_count`. Consequências hoje: (a) o botão "Convidar Usuário" (`src/pages/admin/UsersPage.tsx:181`) falha; (b) o cron `mestres-sync-cadastros` registrava **404 a cada hora** em `net._http_response` — foi desagendado pela migration `20261209140000_CRON_desagenda_mestres_sync.sql`. Para destravar é preciso liberar **2 slots** (upgrade de plano ou remoção de função sem chamador). Reagendar o cron depois do deploy, com `cron.schedule` idêntico ao da `20261206160000_SYNC_mestres_singu_dp`.

  **Medição de 09/12/2026 (antes de pedir upgrade ou corte):** procurei função descartável para abrir slot e **não existe**.
  - 100 deployadas, 100 no inventário como `real` ou `publica-por-design` — **zero cascas publicadas** (`scripts/edge-functions/medir-stubs.mjs`: 80 cascas no repo, nenhuma publicada).
  - `decisao-edges.json`: 29 já removidas por outro agente, **0 candidatas a `remover`**.
  - 55 deployadas sem chamador no código, mas **todas as 55 estão em `src/contracts/openapi.json`** (API pública em `/admin/api`) — cortar quebraria contrato publicado.
  - As 11 `auth-*` parecem descartáveis (é o que o front usa: `supabase.auth.*` nativo), mas `auth-session-list` e `auth-session-revoke` são **funcionalidade de segurança não construída**, documentada por outro agente como pendência — remover seria perder trabalho.
  - Nenhum addon de função disponível em `/projects/<ref>/billing/addons`.

  Conclusão: destravar exige **upgrade de plano** (decisão de custo do dono) ou **consolidar** duas edges em uma (refatoração, não corte). · `supabase/functions/admin-convidar-usuario`, `supabase/functions/mestres-sync`

  **Estado em 09/12/2026 depois da medição:**
  - Deploy de edge function estava **quebrado para todos os slugs**, independente de cota: o workflow instalava a CLI e chamava `node_modules/supabase/bin/supabase.js`, que deixou de existir na CLI 3.x (o entrypoint virou `dist/supabase.js`). O `npm install` saía exit 0, então o erro só aparecia dentro do `xargs` do deploy (run 48342291084, `MODULE_NOT_FOUND`, exit 123). Corrigido em `.github/workflows/deploy-functions.yml` resolvendo o caminho a partir do `package.json` do pacote, com falha cedo listando os caminhos testados. Prova: `deploy-functions.yml` disparado da branch do fix (run 48352849808) concluiu **success** e subiu a função.
  - Enquanto isso o código da #809 chegou em produção **pela CLI local**, sem depender do workflow: `relatorios-agendados-enviar` versão **4**, `verify_jwt=true`. Verificado por `net._http_response`: a chamada do cron passou a devolver **503** com `nao_configurados` em vez de **500** com `falhas`.
  - Os 2 slots continuam bloqueados: **100/100** funções, `admin-convidar-usuario` e `mestres-sync` ausentes. Não há função descartável (medição acima).
  - **Atualização 18/12/2026 (medição ao vivo na Management API):** o projeto tem **93 funções ACTIVE**, não 100 —
    o teto do plano deixou de ser o limitador. `admin-convidar-usuario` e `wave-optimize` **foram implantadas**
    (botões "Convidar Usuário" e "Otimizar rota" passaram a funcionar; smoke test 401 sem sessão).
    `mestres-sync` **continua ausente e não tem chamador** (0 ocorrências em `src/`, cron `mestres-sync-cadastros`
    removido por `scripts/db-audit/aplicar-pendentes.mjs:1607-1613` justamente porque a edge não existe):
    a sincronização de cadastros mestres roda por outro caminho, então a falta dela não quebra tela — é dívida,
    não bloqueio. Ver `docs/qa/09` F699.

### Revisao 12/12/2026 - as tres auditorias de `idx` estao em boa parte obsoletas

As auditorias `AUDITORIA-idx632-642.md`, `AUDITORIA-idx698-709.md` e `AUDITORIA-idx783-793.md` foram
relidas item por item no HEAD `4d199d74` e agora trazem o veredito com `arquivo:linha` no fim de cada
arquivo. Resumo: **14 resolvidos, 6 obsoletos** (o arquivo citado saiu do repo), **2 parciais**,
**4 vivos**, **1 mitigado** (INV#270 - a cotacao simulada passou a ser avisada na tela),
**1 decisao do dono** (dominio oficial) e **2 nao reverificados** (INV#266 `.single()` e F402). Os vivos que restam sao perf/arquitetura (F244, F247, F394, F403) ou decisao do dono — nao ha bug
de negocio aberto nessas tres listas.

## Regras herdadas (repo)

- Migration aditiva somente. Nunca DROP/TRUNCATE massa em dados existentes. Toda mudança em branch própria claude/<tipo>-<slug>-<AAMMDD-HHMM> com PR. Regra 8 (workflows/infra) exige aprovação do dono para merge.
