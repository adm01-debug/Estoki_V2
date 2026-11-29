# Auditoria — BASE#15 a BASE#24 (idx 180-189), HEAD `37217c6` (28/11/2026)

> Verificação estática, só leitura (`git log`, `git show --stat`, `grep -n`, `find`, contagem de arquivos),
> sem acesso a produção (Supabase Management API/banco) e sem rodar `scripts/inventario/*`, `qa:*`,
> `npm install` ou `db:*`. Itens extraídos de `docs/pendencias/_linha-de-base.md` (linhas 26-43), medidos
> originalmente em 20/11/2026 (main @ 94df929c). Todos os 10 itens são `mudou=novo` (primeira verificação
> nesta auditoria, sem `status_antigo` prévio).

## Resumo

| idx | código  | status_atual                      | confiança |
| --- | ------- | ---------------------------------- | --------- |
| 180 | BASE#15 | não_verificável_estaticamente      | alta      |
| 181 | BASE#16 | parcial                            | média     |
| 182 | BASE#17 | parcial                            | alta      |
| 183 | BASE#18 | parcial                            | média     |
| 184 | BASE#19 | parcial                            | alta      |
| 185 | BASE#20 | implementado                       | alta      |
| 186 | BASE#21 | implementado                       | média     |
| 187 | BASE#22 | não_verificável_estaticamente      | alta      |
| 188 | BASE#23 | parcial                            | média     |
| 189 | BASE#24 | parcial                            | média     |

## idx 180 — BASE#15

**Afirmação original** (`docs/pendencias/_linha-de-base.md:26`): "20 das 100 deployadas fazem `.from()`
para tabela inexistente: sales_orders, shipments, lots, alerts ('lerts'), location_stock,
integration_logs, cron_logs, pick_lists etc."

**status_atual:** não_verificável_estaticamente (quais das ~100 funções estão deployadas em produção
depende do Management API do Supabase, fora do escopo desta auditoria).

**Evidências:**
- `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3` — `CREATE TABLE IF NOT EXISTS
  public.shipments`: a tabela `shipments`, citada como exemplo de "inexistente" no baseline, **passou a
  existir** depois de 20/11/2026.
- `supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6` — `CREATE TABLE IF NOT EXISTS
  public.integration_logs`: idem para `integration_logs`.
- `git log --oneline -S"carrier-track" -- src/` → commit `5cdd8ec` ("fix(qual01): rastreio real via
  carrier-track + codigo de onda sem colisao (#167)") criou a tabela `shipments` e o chamador em
  `src/pages/IntegracaoTransportadoras.tsx:98` no mesmo PR.
- `sales_orders`, `location_stock`, `cron_logs`, `pick_lists` **continuam** sem `CREATE TABLE` em
  `supabase/migrations/*.sql` (grep confirmado); `lots`/`alerts` (exato) não aparecem mais como `.from()`
  em nenhuma function local — os `.from("alertas_historico")`/`.from("alertas_config")` usados em
  `alert-expiration`, `check-reorder`, `stock-alert` já citam tabela real.

**Lacunas:** sem acesso ao Management API do Supabase não há como confirmar quais das 247 functions locais
estão de fato deployadas hoje, nem repetir a contagem "20 de 100". Precisa do dono ou de uma sessão com
acesso ao projeto `ookjbflsnoefnsixrspc`.

**commit/PR:** `5cdd8ec` (#167) resolveu parte do exemplo (shipments); não cobre o item como um todo.

## idx 181 — BASE#16

**Afirmação original** (`_linha-de-base.md:27`): "Nenhuma das 20 é referenciada pelo app (0 imports em
src/)."

**status_atual:** parcial.

**Evidências:**
- Checagem estática no HEAD atual (`.from()` em `supabase/functions/*/index.ts` vs `CREATE TABLE` em
  `supabase/migrations/*.sql`) encontra hoje 28 functions locais citando 33 tabelas inexistentes:
  `adjust-inventory, ai-classification, backup-database, batch-import, boleto-generate, carrier-label,
  cleanup-sessions, create-sales-order, cron-daily, cron-weekly, edi-process, generate-pick-list,
  inventory-reserve, invoice-generate, merge-pdfs, nfe-process, packing-start, payment-create,
  picking-assign, picking-confirm, picking-optimize, pix-generate, receiving-putaway, shipping-manifest,
  transfer-stock, upload-file, wave-planning, wave-release`. Todas as 28 aparecem na lista "sem chamador"
  do índice regerado para este HEAD (nenhuma com import em `src/`, migration ou outra edge) — a frase
  "0 imports" **continua verdadeira para o conjunto atual**.
- Mas o caso `carrier-track` (commit `5cdd8ec`, #167) mostra que a afirmação não é mais absoluta: antes de
  20/11 ele batia em tabela inexistente (`shipments`) e não tinha chamador; depois ganhou tabela real
  **e** chamador real em `src/pages/IntegracaoTransportadoras.tsx:98`. Ou seja, pelo menos 1 function do
  grupo original deixou de se encaixar na descrição (resolvida, não "ainda sem uso").

**Lacunas:** não é possível confirmar quais eram exatamente "os 20" do baseline (depende da lista de
deploy), então não dá para dizer se **todas** as 20 originais continuam sem chamador ou se mais alguma foi
corrigida como `carrier-track`.

**commit/PR:** `5cdd8ec` (#167).

## idx 182 — BASE#17

**Afirmação original** (`_linha-de-base.md:28`): "47 tabelas inexistentes citadas via `.from()` no total
(51 funções locais), 27 não deployadas."

**status_atual:** parcial.

**Evidências:**
- Script local (grep `.from('...')` em `supabase/functions/*/index.ts`, exceto `_shared`/`tests`, contra
  `CREATE TABLE` em `supabase/migrations/*.sql`) no HEAD atual encontra **33 tabelas inexistentes em 28
  funções locais** — abaixo de "47 tabelas / 51 funções" do baseline.
- Parte da redução é explicada por tabelas criadas desde 20/11: `shipments`
  (`supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql:3`) e `integration_logs`
  (`supabase/migrations/20261121161500_ERP01_integration_backbone.sql:6`).

**Lacunas:** a parte "27 não deployadas" depende de saber quais das 247 functions locais estão nas ~100
deployadas em produção — não verificável neste checkout.

**commit/PR:** nenhum commit único cobre a redução completa; `5cdd8ec` (#167) é o caso identificado.

## idx 183 — BASE#18

**Afirmação original** (`_linha-de-base.md:32`): "120 arquivos de página (`src/pages/**` +
`src/features/*/pages/**`)."

**status_atual:** parcial (número defasado).

**Evidências:**
- Contagem em disco no HEAD atual: `find src/pages -type f \( -name "*.tsx" -o -name "*.ts" \) | grep -v
  __tests__ | wc -l` → 77; `find src/features -path "*/pages/*" -type f ... | grep -v __tests__` → 15.
  Total **92** (sem testes); incluindo arquivos `__tests__`/`.test.tsx`, total **107-108**. Bem abaixo dos
  120 do baseline.
- `git show 50bad1a --stat` (commit "docs: FRONT-01 executado - 34 paginas orfas removidas com prova
  byte-a-byte (#134)", 20/11/2026 17:50:07 -03:00) lista 34 arquivos de página deletados em
  `src/pages/**` (`Recebimento.tsx`, `Triagem.tsx`, `Estoque.tsx`, `CurvaABC.tsx`,
  `DashboardTempoReal.tsx`, `KPIsOperacionais.tsx`, `PrevisaoDemandaIA.tsx`, páginas de relatório em
  inglês, etc.) — explica a maior parte da queda de 120 para ~92-108.

**Lacunas:** a metodologia exata usada para chegar a "120" no doc-base não está documentada (não sabemos
se já incluía ou não arquivos de teste); por isso a comparação numérica exata tem incerteza, mas a direção
(queda por remoção de órfãs) é clara.

**commit/PR:** `50bad1a` (#134).

## idx 184 — BASE#19

**Afirmação original** (`_linha-de-base.md:33`): "85 referências de página nos routers (App/wms/admin/
analytics/feature/public) → 0 rota para arquivo inexistente."

**status_atual:** parcial (parte qualitativa confirmada, número mudou).

**Evidências:**
- Tabela de rotas regerada para este HEAD (93 linhas) tem 92 entradas que apontam para um arquivo (só
  `/ -> None` não resolve, porque usa `lazy()` em `src/App.tsx:17`
  `const Index = lazy(() => import("./features/dashboard/pages/DashboardPage"))`, que o indexador estático
  não resolve).
- Script local (`os.path.isfile` para as 92 entradas) confirma **0 arquivo inexistente** — a parte "0 rota
  para arquivo inexistente" do baseline **continua verdadeira**.
- O total de 92 é maior que os "85" do baseline (8 dias de desenvolvimento entre as medições).

**Lacunas:** nenhuma relevante para a parte qualitativa; só o número absoluto mudou.

**commit/PR:** não identificado um commit único (crescimento incremental).

## idx 185 — BASE#20

**Afirmação original** (`_linha-de-base.md:34`): "35 páginas órfãs (sem nenhuma rota), incl. duplicatas
(`src/pages/Recebimento` vs `features/receiving/pages/RecebimentoPage`, `ConferenciaRecebimento`,
`Triagem`, `Estoque`) e legadas (`CurvaABC`, `DashboardTempoReal`, `KPIsOperacionais`,
`PrevisaoDemandaIA`, report pages EN)."

**status_atual:** implementado (achado corrigido).

**Evidências:**
- Commit `50bad1a` ("docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134)",
  20/11/2026) remove via `git show 50bad1a --stat` exatamente as páginas citadas como órfãs no baseline:
  `src/pages/Recebimento.tsx`, `Triagem.tsx`, `Estoque.tsx`, `CurvaABC.tsx`, `DashboardTempoReal.tsx`,
  `KPIsOperacionais.tsx`, `PrevisaoDemandaIA.tsx`, `ConferenciaRecebimento.tsx`, páginas em inglês de
  relatório, etc. — 34 arquivos.
- Checagem estática no HEAD atual (92 arquivos de página sem teste vs 90 arquivos únicos referenciados
  pelas rotas) aponta só 2 candidatos: `src/features/analytics/pages/OperationalMonitorPage.tsx` e
  `src/features/dashboard/pages/DashboardPage.tsx`. Confirmando manualmente, **nenhum dos dois é órfão de
  verdade**: `DashboardPage.tsx` é importado via `lazy()` em `src/App.tsx:17` (rota `/`), e
  `OperationalMonitorPage.tsx` é reexportado por `src/pages/DashboardOperacional.tsx:1-2`
  (`import OperationalMonitorPage ...; export default OperationalMonitorPage;`), que é o arquivo da rota
  `/monitor`. Logo: **0 páginas órfãs reais hoje**.

**Lacunas:** nenhuma — achado resolvido.

**commit/PR:** `50bad1a` (#134).

## idx 186 — BASE#21

**Afirmação original** (`_linha-de-base.md:35`): "Menu: 72 itens em `sidebarNavData.ts` +
`mobileNavItems`."

**status_atual:** implementado (número compatível, variação dentro do esperado).

**Evidências:**
- `src/components/layout/sidebar/sidebarNavData.ts`: `sidebarMainItems` (12 itens, linhas 71-84) +
  `sidebarGroups` (43 itens em 5 grupos, linhas 86-160) + `sidebarAdminItems` (9 itens, linhas 162-172) +
  `sidebarUtilityItems` (3 itens, linhas 174-178) = 67 itens via `getAllNavItems()` (linhas 180-187); mais
  `mobileNavItems` (4 itens, linhas 57-62, exportado do mesmo arquivo — é o item citado no baseline) = 71;
  somando também `fabActions` (4 itens, linhas 64-69) = 75.
- `grep -c "path:" sidebarNavData.ts` = 76 (75 itens + 1 da interface `NavItem`).

**Lacunas:** a variação (71-75 contra 72) é compatível com pequenos ajustes no menu entre 20/11 e 28/11
(ex.: item "Dashboard Multi-Filial", linha 96); não indica regressão.

**commit/PR:** não identificado um commit único.

## idx 187 — BASE#22

**Afirmação original** (`_linha-de-base.md:41`, tabela de riscos): "🔴1 Migrations sem controle →
`schema_migrations` existe → RESOLVIDO."

**status_atual:** não_verificável_estaticamente.

**Evidências:**
- `AGENTS.md:91` confirma, na própria convenção do repo, que não há ledger de migrations neste
  checkout ("DDL = arquivo em `supabase/migrations/` (163 hoje, **sem ledger neste repo**)") — a tabela
  `supabase_migrations.schema_migrations`, se existe, só é visível via Management API/banco do projeto
  `ookjbflsnoefnsixrspc`.
- `ls supabase/migrations/*.sql | wc -l` = **209** arquivos hoje, contra os "163" que o próprio
  `AGENTS.md:91` cita — ou seja, até a documentação interna já está defasada quanto à contagem de
  migrations.

**Lacunas:** existência/estado da tabela `schema_migrations` em produção não pode ser confirmada sem
acessar o banco (proibido nesta tarefa).

**commit/PR:** não aplicável.

## idx 188 — BASE#23

**Afirmação original** (`_linha-de-base.md:42`, tabela de riscos): "🔴2 52 fns p/ tabelas inexistentes →
20 deployadas + 0 refs no app → CONFIRMADO (gap morto)."

**status_atual:** parcial.

**Evidências:** mesma apuração estática do idx 182 (BASE#17) — hoje **28 funções locais** citam **33
tabelas inexistentes** (vs. "52 fns" do risco / "47 tabelas-51 funções" da linha de base), e nenhuma das
28 tem chamador em `src/`, migration ou outra edge (confirmado via índice "sem chamador" regerado para
este HEAD + checagem manual). O veredito "CONFIRMADO (gap morto)" ainda é majoritariamente verdadeiro,
mas o volume caiu desde 20/11 por correções como `supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql`
+ `src/pages/IntegracaoTransportadoras.tsx:98` (commit `5cdd8ec`, #167): `carrier-track` deixou de citar
tabela inexistente e ganhou chamador real.

**Lacunas:** a parte "20 deployadas" depende de produção, não verificável neste checkout.

**commit/PR:** `5cdd8ec` (#167) é o único caso identificado dentro do gap.

## idx 189 — BASE#24

**Afirmação original** (`_linha-de-base.md:43`, tabela de riscos): "🔴3 Cron sem trigger manual → 0 crons
ativos → MUDOU."

**status_atual:** parcial.

**Evidências:**
- Desde 20/11 entraram pelo menos 9 migrations com `cron.schedule(...)` (índice regerado para este HEAD):
  `supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:13`,
  `20261121120000_EST01_stock-alert-cron.sql:13`,
  `20261121130000_AUTO01_alert-expiration-cron.sql:13`,
  `20261126090000_SEC_edges-cron-com-credencial.sql`,
  `20261126120000_SEC_cron-header-x-cron-secret.sql:29`,
  `20261126130000_CAT_produtos-sync.sql:46`,
  `20261126190000_PERF_cron_timeout_pgnet.sql`,
  `20261126194000_OBS_refresh_mv_dashboard_cron.sql:29`,
  `20261120185000_906555fff2864c878a2c604d14ac6c69.sql`.
- Pelo critério estático ("job: `cron.schedule` em migration"), isso **passa a ser atendido** — algo que
  não constava (ou não bastava) na medição de 20/11 ("0 crons ativos").

**Lacunas:** "ativos" é estado do `pg_cron` em produção (`cron.job`), e migrations do Supabase são
aplicadas manualmente (`AGENTS.md`: "Nenhum workflow aplica DDL: é manual"). Sem acessar o banco não há
como confirmar se essas 9 migrations já foram de fato aplicadas e os jobs estão rodando em produção.

**commit/PR:** não identificado um commit único (9 migrations, datas 20-26/11).
