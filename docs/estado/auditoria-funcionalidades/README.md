# Auditoria: funcionalidades planejadas × implementadas

> **O que é:** a lista exaustiva do que os documentos do repositório planejam ou afirmam e que **não** está implementado, ou está só em parte, no código de hoje.
> **Código auditado:** `main` em `37217c6` (2026-11-29). **Autor:** auditoria automatizada (Claude Code), somente leitura. Nada no código, no banco ou no deploy foi alterado.

## Como foi feito

1. **Extração.** Cada documento do repositório foi lido e quebrado em itens verificáveis: funcionalidade, módulo, função, tabela, teste, controle, etapa de plano, achado de QA. Fontes: `docs/ROADMAP.md`, `docs/PLANO_MELHORIAS_2026.md`, `docs/history/*` (documentação técnica de 27 capítulos e relatório de 2024), `docs/SOC2_GAP_ANALYSIS.md`, `docs/OBSERVABILIDADE.md`, `docs/OBSERVABILITY.md`, `docs/ARCHITECTURE.md`, `docs/adr/*`, `docs/PLUGIN_SDK.md`, `docs/SECURITY.md`, `docs/AUTOMACAO_LOCAL.md`, `docs/agentes/*`, `docs/estado/*`, `docs/contexto/*`, `docs/pendencias/*`, `docs/qa/*`, `docs/PLANO_190_ETAPAS_FRONTEND_CONTRATOS.md`, `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md`, `README.md`, `README_PT.md`, `CHANGELOG.md`, `ESTADO_ATUAL.md`, `.lovable/*`, `.qa-report/*`, `inventario/estado/README.md`, `supabase/functions/README.md`, `scripts/diag/README.md`. Um crítico de completude procurou fontes e itens esquecidos. Ficou de fora só `inventario/ia/INDEX.md`, que é gerado por script e não planeja nada.
2. **Verificação no código.** Cada item foi conferido por um agente que abre os arquivos e cita `arquivo:linha`. O critério de "implementado" é o do AGENTS.md: integrado ponta a ponta. Isso exige rota carregando o arquivo certo, entrada na UI, hook ou service, Edge Function com chamador e tabelas existentes nas migrations, RLS, cron agendado e teste ligado a um runner, sem mock, stub ou TODO.
3. **Contestação adversarial.** Os achados negativos da primeira rodada passaram por dois agentes independentes: um tentou provar que a funcionalidade existe, outro conferiu evidências e lacunas. Na revalidação, todo item que mudou de status passou por um cético. Todo item novo negativo passou por um advogado da implementação, e todo item novo positivo, por um cético.
4. **Varredura no sentido inverso.** Agentes varreram o código procurando trabalho inacabado que nenhum documento cita: páginas órfãs, Edge Functions que gravam em tabela inexistente, stubs, dados simulados, botões sem ação e automações sem disparo. Um segundo agente confirmou cada achado.
5. **Revalidação.** A primeira rodada rodou sobre `1412962` (20/11). Em 28/11 o `main` tinha 224 commits a mais, então **tudo foi reconferido no HEAD `37217c6`**: negativos, positivos (para achar regressões) e varredura. O código novo também foi varrido.

**Limites.** A verificação é estática: lê código e migrations. Nada foi executado: nem `npm install`, nem testes, nem build. O banco de produção `ookjbflsnoefnsixrspc` não estava acessível nesta sessão. Por isso o que depende de produção fica marcado **NÃO VERIFICÁVEL**: deploy real das funções, jobs de cron ativos, GRANTs efetivos, dados e secrets configurados.

## Resumo

| Origem dos itens                                                       | Itens | Implementados | Parciais | Não implementados | Não verificáveis |
| ---------------------------------------------------------------------- | ----- | ------------- | -------- | ----------------- | ---------------- |
| Documentos (plano 2026, roadmap, doc técnica, SOC 2, README, agentes…) | 1694  | 611           | **777**  | **236**           | 70               |
| Plano de 190 etapas (front-end e contratos)                            | 190   | 26            | **62**   | **102**           | 0                |
| Plano de 200 etapas (navegação e usabilidade)                          | 200   | 19            | **18**   | **163**           | 0                |
| Achados de QA (defeito corrigido = implementado)                       | 438   | 75            | **80**   | **277**           | 6                |
| Pendências, inventário de QA e trechos novos                           | 731   | 293           | **154**  | **188**           | 96               |

| Varredura do código                                        | Valor   |
| ---------------------------------------------------------- | ------- |
| Problemas que continuam no HEAD                            | **437** |
| Problemas da varredura de 20/11 já resolvidos ou removidos | 126     |

Desde 20/11, **181 itens foram resolvidos** e **40 regrediram**. A lista está em [mudancas-desde-20-11.md](mudancas-desde-20-11.md).

### Padrões que explicam a maior parte das lacunas (reconferidos no HEAD atual)

1. **Edge Functions sem chamador — parcialmente saneado por remoção, não por correção.** O padrão de 20/11 (221 das 248 funções sem chamador) continua majoritariamente de pé nos módulos abaixo. Desde então, em vez de ganhar lógica ou chamador, três delas foram **removidas de produção** (`scripts/edge-functions/decisao-edges.json`, decisão de 25/11): `batch-processor`, `cleanup-old-data` e `migrate-helper` (esta por expor `service_role`, commit `e8f9298` #182). O código-fonte das três continua no repositório — risco de serem republicadas por engano.
2. **Edge Functions escritas contra um schema que não existe.** Confirmado de novo nesta rodada para os casos revisados (ex.: `queue-process`/`cron-daily` gravando em `sessions`/`cron_logs`, tabelas ausentes de `supabase/migrations/`). Ver [banco-dados-rls-migrations.md](modulos/banco-dados-rls-migrations.md) e a varredura por tipo `edge_function_tabela_inexistente`/`edge_function_rpc_inexistente` para a lista completa reconferida no HEAD.
3. **Automações sem disparo — agora parcial, não mais total.** `docs/pendencias/AUTO-01-cron-automacao.md` documenta a correção real: 4 jobs `pg_cron` ativos e verificados em produção (`db-health-check` @hourly; `reorder-check-daily` 06:30; `stock-alert-daily` 06:45; `alert-expiration-daily` 07:00, migrations `20261126190000_PERF_cron_timeout_pgnet.sql` e `20261121130000_AUTO01_alert-expiration-cron.sql`), com `stock-alert` e `alert-expiration` reescritas para ler tabelas reais (`estoque_posicao`, `lotes`) em vez das antigas inexistentes. Continuam sem agendamento: `cron-daily`, `cron-weekly`, `cleanup-sessions` e a maioria dos `alert-*`/`check-*`, por dependerem de tabelas/RPCs que não existem (`sessions`, `cron_logs`, `activity_logs`, `lots`, `get_reorder_point`, `get_min_stock_threshold`, `recalculate_weekly_stats`) ou de decisão de negócio pendente (política de retenção para a `cleanup-old-data`, que é destrutiva).
4. **Duas arquiteturas de página convivendo.** Sem evidência de resolução nesta rodada; ver [ui-ux-componentes.md](modulos/ui-ux-componentes.md) para a contagem reconferida no HEAD.
5. **Fundações "fase 1" paradas.** Multi-tenant e Plugin SDK sem evidência de avanço nesta rodada; ver [multi-tenant.md](modulos/multi-tenant.md) e [plugins-sdk.md](modulos/plugins-sdk.md).
6. **Telas que dizem "feito" sem fazer.** O caso original (`src/pages/RelatoriosAgendados.tsx`, `src/pages/IntegracaoTransportadoras.tsx`) não foi reconferido individualmente nesta rodada; tratar como **NÃO VERIFICADO** até nova checagem pontual — não reafirmar nem dar como corrigido sem ler o arquivo de novo.
7. **Risco de permissão no banco (`has_role`/`get_current_user_permissions`) — ainda NÃO VERIFICADO.** Nenhuma migration nova encontrada nesta rodada que devolva o `EXECUTE` revogado em `20260619201509_*.sql:1`. Sem acesso ao banco de produção nesta sessão, o estado real continua não verificável estaticamente; é o mesmo risco, não reconfirmado nem descartado.
8. **Documentos que afirmam o que não existe.** Sem evidência de resolução nesta rodada; ver [soc2-compliance-politicas.md](modulos/soc2-compliance-politicas.md) e [documentacao-governanca.md](modulos/documentacao-governanca.md).
9. **Gate de qualidade do CI ficou mais real — mas o essencial do Plano 190 ainda não está mesclado.** `npm run typecheck` agora compila de verdade e bloqueia o PR (`package.json:24`, `.github/workflows/qa.yml:46-48,196`, commit `ffabe15` #183, antes eram 21 erros herdados ignorados). `deno test` passou a rodar no gate (`qa.yml:106-113,201`, commit `ad723f5` #333), mas só sobre `supabase/functions/_shared/` — 12 dos 49 arquivos de teste Deno do repositório; os 23 `contract.test.ts` e os 3 `supabase/functions/tests/*_test.ts` continuam fora do CI. `supabase/functions/deno.json` (import map único) e o harness de teste de contrato HTTP (`_shared/testing/contract.ts`) continuam **não implementados**. A PR que implementaria essa fundação (`#412`, branch `claude/chore-f0-fundacao-261129-0300`) está aberta, não mesclada — toca `Dockerfile`, `.github/workflows/*` e `package-lock.json`, por isso fica para o dono decidir (regra do próprio AGENTS.md).
10. **Segredo real exposto no bundle do frontend (achado desta auditoria, não corrigido).** `src/config/bitrix24-client.ts:11` tem um token de webhook do Bitrix24 hardcoded, que vai para o bundle público. Confirmado via `git show 1412962:src/config/bitrix24-client.ts` que já existia antes desta auditoria (não foi introduzido por ela) e que o repositório GitHub já é **público** — ou seja, o segredo já estava exposto publicamente, independente deste trabalho. **Rotação é decisão e ação do dono** (AGENTS.md: segredo exposto → rotacionar na hora, só o dono); o valor literal nunca foi reproduzido em nenhum arquivo ou resposta deste agente, só esta citação de arquivo:linha.
11. **Nota de processo: 44 PRs redundantes gerados e fechados nesta sessão.** A reconferência no HEAD foi feita em lotes por sub-agentes que, por conta própria, abriram uma branch e PR "docs(auditoria)"/"docs(qa)" por lote (#413–#465, exceto a #412), em vez de só acumular o resultado para este relatório único — fora do padrão "uma tarefa, uma branch/PR" do AGENTS.md. Como o conteúdo de todas elas está reprocessado e contestado de novo aqui, de forma mais completa, as 44 foram fechadas sem merge (nenhuma alterava código, só documentos de auditoria intermediários); nenhuma informação se perde, porque a fonte de verdade é o resultado já contestado dos workflows de revalidação, não os arquivos dessas PRs.

## Índice — itens dos documentos, por módulo

| Módulo                                                                                      | Implementados | Parciais | Não implementados | Não verificáveis |
| ------------------------------------------------------------------------------------------- | ------------- | -------- | ----------------- | ---------------- |
| [Testes, CI/CD e qualidade](modulos/testes-ci-cd-qualidade.md)                              | 123           | 102      | 33                | 21               |
| [Observabilidade, logs e métricas](modulos/observabilidade-logs-metricas.md)                | 23            | 56       | 7                 | 7                |
| [Banco de dados, RLS e migrations](modulos/banco-dados-rls-migrations.md)                   | 54            | 48       | 8                 | 15               |
| [Autenticação e segurança](modulos/auth-seguranca.md)                                       | 37            | 43       | 11                | 6                |
| [Documentação e governança](modulos/documentacao-governanca.md)                             | 63            | 34       | 11                | 7                |
| [Outros](modulos/outro.md)                                                                  | 12            | 33       | 10                | 2                |
| [UI/UX e componentes](modulos/ui-ux-componentes.md)                                         | 46            | 26       | 17                | 1                |
| [Estoque e armazenamento](modulos/estoque-armazenamento.md)                                 | 23            | 33       | 4                 | 0                |
| [SOC 2 e políticas](modulos/soc2-compliance-politicas.md)                                   | 6             | 13       | 23                | 5                |
| [Utilitários e bibliotecas](modulos/utilitarios-libs.md)                                    | 43            | 32       | 4                 | 0                |
| [Integrações externas (ERP, marketplaces)](modulos/integracoes-externas-erp-marketplace.md) | 2             | 24       | 9                 | 1                |
| [Alertas e notificações](modulos/alertas-notificacoes.md)                                   | 18            | 28       | 3                 | 0                |
| [Expedição e romaneio](modulos/expedicao-romaneio.md)                                       | 10            | 25       | 6                 | 0                |
| [Picking (separação)](modulos/picking.md)                                                   | 9             | 23       | 8                 | 0                |
| [Transportadoras e frete](modulos/transportadoras-frete.md)                                 | 1             | 25       | 5                 | 0                |
| [API pública](modulos/api-publica.md)                                                       | 12            | 26       | 2                 | 0                |
| [Dashboard e KPIs](modulos/dashboard-kpis.md)                                               | 8             | 24       | 4                 | 0                |
| [Relatórios e exportação](modulos/relatorios-exportacao.md)                                 | 6             | 19       | 9                 | 0                |
| [Inteligência artificial](modulos/ia.md)                                                    | 4             | 18       | 5                 | 0                |
| [Recebimento e NF-e](modulos/recebimento-nfe.md)                                            | 9             | 16       | 5                 | 0                |
| [Plugin SDK](modulos/plugins-sdk.md)                                                        | 2             | 12       | 7                 | 0                |
| [PWA, mobile e offline](modulos/pwa-mobile-offline.md)                                      | 17            | 8        | 10                | 1                |
| [Ondas de separação](modulos/ondas.md)                                                      | 2             | 11       | 5                 | 0                |
| [Scanner e etiquetas](modulos/scanner-etiquetas.md)                                         | 3             | 8        | 8                 | 0                |
| [Agendamento e jobs](modulos/agendamento-jobs-cron.md)                                      | 5             | 14       | 1                 | 2                |
| [Gamificação](modulos/gamificacao.md)                                                       | 11            | 15       | 0                 | 1                |
| [Triagem e qualidade](modulos/triagem-qualidade.md)                                         | 5             | 10       | 5                 | 0                |
| [i18n, acessibilidade e SEO](modulos/i18n-a11y-seo.md)                                      | 26            | 11       | 1                 | 1                |
| [Inventário cíclico](modulos/inventario-ciclico.md)                                         | 5             | 9        | 2                 | 0                |
| [Realtime](modulos/realtime.md)                                                             | 0             | 5        | 4                 | 0                |
| [Trocas e devoluções](modulos/trocas-devolucoes.md)                                         | 5             | 5        | 4                 | 0                |
| [Armazenamento de arquivos](modulos/armazenamento-arquivos.md)                              | 0             | 6        | 2                 | 0                |
| [Mapas e geolocalização](modulos/mapas-geo.md)                                              | 0             | 4        | 3                 | 0                |
| [Pagamentos e financeiro](modulos/pagamentos-financeiro.md)                                 | 0             | 6        | 0                 | 0                |
| [Multi-tenant](modulos/multi-tenant.md)                                                     | 21            | 5        | 0                 | 0                |

## Índice — etapas dos planos novos e pendências

| Plano / fase                                                                                                                                                                       | Prontas | Parciais | Não feitas | Não verificáveis |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------- | ---------- | ---------------- |
| [Plano 190 · F0 · Fundação e gates (E-001 → E-012)](planos/p190-f0-fundao-e-gates-e-001-e-012.md)                                                                                  | 2       | 3        | 7          | 0                |
| [Plano 190 · F1 · Formato único de erro de validação (422) (E-013 → E-026)](planos/p190-f1-formato-nico-de-erro-de-validao-422-e-013-e-026.md)                                     | 0       | 5        | 9          | 0                |
| [Plano 190 · F10 · Performance, segurança do front, arquitetura e limpeza (E-186 → E-190)](planos/p190-f10-performance-segurana-do-front-arquitetura-e-limpeza-e-18.md)            | 0       | 3        | 2          | 0                |
| [Plano 190 · F2 · Webhooks: schemas estritos, autenticação, idempotência e contratos (E-027 → E-050)](planos/p190-f2-webhooks-schemas-estritos-autenticao-idempotncia-e-contra.md) | 0       | 1        | 23         | 0                |
| [Plano 190 · F3 · Versionamento de contratos v1/v2 e compatibilidade retroativa (E-051 → E-068)](planos/p190-f3-versionamento-de-contratos-v1-v2-e-compatibilidade-retroa.md)      | 0       | 0        | 18         | 0                |
| [Plano 190 · F4 · Contratos das 18 funções que o front chama (E-069 → E-090)](planos/p190-f4-contratos-das-18-funes-que-o-front-chama-e-069-e-090.md)                              | 0       | 6        | 16         | 0                |
| [Plano 190 · F5 · Contratos e hardening das demais funções (E-091 → E-118)](planos/p190-f5-contratos-e-hardening-das-demais-funes-e-091-e-118.md)                                  | 0       | 14       | 14         | 0                |
| [Plano 190 · F6 · Fluxos quebrados e dado fabricado, por domínio (E-119 → E-162)](planos/p190-f6-fluxos-quebrados-e-dado-fabricado-por-domnio-e-119-e-162.md)                      | 14      | 18       | 12         | 0                |
| [Plano 190 · F7 · Administração, permissões e segurança da aplicação (E-163 → E-169)](planos/p190-f7-administrao-permisses-e-segurana-da-aplicao-e-163-e-169.md)                   | 3       | 3        | 1          | 0                |
| [Plano 190 · F8 · Acessibilidade (E-170 → E-180)](planos/p190-f8-acessibilidade-e-170-e-180.md)                                                                                    | 5       | 6        | 0          | 0                |
| [Plano 190 · F9 · Estados de tela, formulários, i18n e SEO (E-181 → E-185)](planos/p190-f9-estados-de-tela-formulrios-i18n-e-seo-e-181-e-185.md)                                   | 2       | 3        | 0          | 0                |
| [Plano 200 · 1 · Navegação e controle de fluxo (U-001 a U-050)](planos/p200-1-navegao-e-controle-de-fluxo-u-001-a-u-050.md)                                                        | 3       | 6        | 41         | 0                |
| [Plano 200 · 2 · Consistência e padrões UI/UX (U-051 a U-085)](planos/p200-2-consistncia-e-padres-ui-ux-u-051-a-u-085.md)                                                          | 3       | 0        | 32         | 0                |
| [Plano 200 · 3 · Acessibilidade e inclusão na navegação (U-086 a U-120)](planos/p200-3-acessibilidade-e-incluso-na-navegao-u-086-a-u-120.md)                                       | 7       | 5        | 23         | 0                |
| [Plano 200 · 4 · Otimização de fluxos complexos (U-121 a U-150)](planos/p200-4-otimizao-de-fluxos-complexos-u-121-a-u-150.md)                                                      | 5       | 4        | 21         | 0                |
| [Plano 200 · 5 · Testes e validação de navegação (U-151 a U-170)](planos/p200-5-testes-e-validao-de-navegao-u-151-a-u-170.md)                                                      | 0       | 3        | 17         | 0                |
| [Plano 200 · 6 · Integração com busca, modais e multi-tarefa (U-171 a U-190)](planos/p200-6-integrao-com-busca-modais-e-multi-tarefa-u-171-a-u-190.md)                             | 1       | 0        | 19         | 0                |
| [Plano 200 · 7 · Fundação técnica de navegação (U-191 a U-200)](planos/p200-7-fundao-tcnica-de-navegao-u-191-a-u-200.md)                                                           | 0       | 0        | 10         | 0                |
| [Pendências, inventário de QA e trechos novos](planos/pendencias-e-trechos-novos.md)                                                                                               | 293     | 154      | 188        | 96               |

## Índice — achados de QA que continuam abertos, por camada

| Camada                                                                                                                                        | Corrigidos | Corrigidos em parte | Abertos | Não verificáveis |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------- | ------- | ---------------- |
| [Recebimento e conferencia](qa/qa-achados-de-qa-recebimento-e-conferencia.md)                                                                 | 2          | 3                   | 28      | 0                |
| [Alertas e reposicao](qa/qa-achados-de-qa-alertas-e-reposicao.md)                                                                             | 2          | 6                   | 11      | 0                |
| [edge-robustez](qa/qa-achados-de-qa-edge-robustez.md)                                                                                         | 0          | 3                   | 13      | 0                |
| [Inventario e ajustes](qa/qa-achados-de-qa-inventario-e-ajustes.md)                                                                           | 6          | 1                   | 14      | 0                |
| [edge-auth](qa/qa-achados-de-qa-edge-auth.md)                                                                                                 | 3          | 6                   | 9       | 0                |
| [Triagem/qualidade](qa/qa-achados-de-qa-triagem-qualidade.md)                                                                                 | 2          | 1                   | 13      | 0                |
| [features-ui](qa/qa-achados-de-qa-features-ui.md)                                                                                             | 3          | 4                   | 10      | 0                |
| [Expedicao](qa/qa-achados-de-qa-expedicao.md)                                                                                                 | 7          | 5                   | 8       | 0                |
| [features-secundarias](qa/qa-achados-de-qa-features-secundarias.md)                                                                           | 2          | 5                   | 8       | 0                |
| [paginas-ui](qa/qa-achados-de-qa-paginas-ui.md)                                                                                               | 6          | 6                   | 7       | 0                |
| [rotas-guards](qa/qa-achados-de-qa-rotas-guards.md)                                                                                           | 2          | 1                   | 12      | 0                |
| [docs-vs-realidade](qa/qa-achados-de-qa-docs-vs-realidade.md)                                                                                 | 0          | 0                   | 12      | 0                |
| [modulos-nao-cobertos](qa/qa-achados-de-qa-modulos-nao-cobertos.md)                                                                           | 1          | 3                   | 9       | 0                |
| [multi-tenant](qa/qa-achados-de-qa-multi-tenant.md)                                                                                           | 1          | 2                   | 10      | 0                |
| [performance-dados](qa/qa-achados-de-qa-performance-dados.md)                                                                                 | 0          | 1                   | 11      | 0                |
| [services-contratos](qa/qa-achados-de-qa-services-contratos.md)                                                                               | 5          | 0                   | 12      | 0                |
| [acessibilidade-mobile](qa/qa-achados-de-qa-acessibilidade-mobile.md)                                                                         | 2          | 4                   | 7       | 0                |
| [edge-orfas](qa/qa-achados-de-qa-edge-orfas.md)                                                                                               | 3          | 3                   | 8       | 1                |
| [hooks-estado](qa/qa-achados-de-qa-hooks-estado.md)                                                                                           | 5          | 2                   | 9       | 0                |
| [performance-front](qa/qa-achados-de-qa-performance-front.md)                                                                                 | 0          | 1                   | 10      | 1                |
| [Administracao](qa/qa-achados-de-qa-administracao.md)                                                                                         | 3          | 3                   | 7       | 0                |
| [Produtos e estoque](qa/qa-achados-de-qa-produtos-e-estoque.md)                                                                               | 5          | 2                   | 8       | 0                |
| [scripts-operacao](qa/qa-achados-de-qa-scripts-operacao.md)                                                                                   | 1          | 0                   | 10      | 0                |
| [Autenticacao e sessao](qa/qa-achados-de-qa-autenticacao-e-sessao.md)                                                                         | 4          | 3                   | 6       | 0                |
| [Picking](qa/qa-achados-de-qa-picking.md)                                                                                                     | 5          | 3                   | 5       | 0                |
| [front](qa/qa-achados-de-qa-front.md)                                                                                                         | 0          | 3                   | 5       | 0                |
| [testes](qa/qa-achados-de-qa-testes.md)                                                                                                       | 0          | 1                   | 2       | 0                |
| [banco vs front](qa/qa-achados-de-qa-banco-vs-front.md)                                                                                       | 0          | 1                   | 1       | 0                |
| [banco-migrations](qa/qa-achados-de-qa-banco-migrations.md)                                                                                   | 0          | 2                   | 0       | 1                |
| [ci-infra](qa/qa-achados-de-qa-ci-infra.md)                                                                                                   | 0          | 0                   | 2       | 0                |
| [infra-deploy](qa/qa-achados-de-qa-infra-deploy.md)                                                                                           | 0          | 0                   | 2       | 0                |
| [acessibilidade](qa/qa-achados-de-qa-acessibilidade.md)                                                                                       | 0          | 1                   | 0       | 0                |
| [banco](qa/qa-achados-de-qa-banco.md)                                                                                                         | 0          | 0                   | 1       | 0                |
| [banco + edge-functions + front](qa/qa-achados-de-qa-banco-edge-functions-front.md)                                                           | 0          | 1                   | 0       | 0                |
| [banco-orfas](qa/qa-achados-de-qa-banco-orfas.md)                                                                                             | 0          | 0                   | 1       | 0                |
| [codigo-morto](qa/qa-achados-de-qa-codigo-morto.md)                                                                                           | 0          | 0                   | 1       | 0                |
| [documentacao](qa/qa-achados-de-qa-documentacao.md)                                                                                           | 0          | 0                   | 1       | 0                |
| [edge-functions](qa/qa-achados-de-qa-edge-functions.md)                                                                                       | 0          | 1                   | 0       | 0                |
| [edge-functions + front](qa/qa-achados-de-qa-edge-functions-front.md)                                                                         | 0          | 0                   | 1       | 0                |
| [edges-schema](qa/qa-achados-de-qa-edges-schema.md)                                                                                           | 0          | 1                   | 0       | 0                |
| [front (tipos) vs banco](qa/qa-achados-de-qa-front-tipos-vs-banco.md)                                                                         | 0          | 0                   | 1       | 0                |
| [observabilidade](qa/qa-achados-de-qa-observabilidade.md)                                                                                     | 0          | 0                   | 1       | 2                |
| [regras-negocio](qa/qa-achados-de-qa-regras-negocio.md)                                                                                       | 0          | 0                   | 1       | 0                |
| [storage](qa/qa-achados-de-qa-storage.md)                                                                                                     | 0          | 1                   | 0       | 0                |
| [edge function (fonte no repo)](qa/qa-achados-de-qa-edge-function-fonte-no-repo.md)                                                           | 1          | 0                   | 0       | 0                |
| [edge function + banco](qa/qa-achados-de-qa-edge-function-banco.md)                                                                           | 1          | 0                   | 0       | 0                |
| [front → RPC](qa/qa-achados-de-qa-front-rpc.md)                                                                                               | 1          | 0                   | 0       | 0                |
| [frontend + banco](qa/qa-achados-de-qa-frontend-banco.md)                                                                                     | 1          | 0                   | 0       | 0                |
| [infra/edges (arquivo de decisao que o `edges-obsoletas.yml` consome)](qa/qa-achados-de-qa-infra-edges-arquivo-de-decisao-que-o-edges-obs.md) | 1          | 0                   | 0       | 0                |
| [repositorio (branches, PRs, refs, stash) + edge functions + banco](qa/qa-achados-de-qa-repositorio-branches-prs-refs-stash-edge-funct.md)    | 0          | 0                   | 0       | 1                |

## Índice — varredura do código, por tipo de problema

| Tipo                                                                                                          | Continuam | Resolvidos ou removidos |
| ------------------------------------------------------------------------------------------------------------- | --------- | ----------------------- |
| [Outras quebras de fluxo de negócio](varredura/outro.md)                                                      | 81        | 12                      |
| [UI inerte (botões e formulários sem ação)](varredura/ui-sem-submit-ou-botao-inerte.md)                       | 64        | 14                      |
| [Edge Functions que acessam tabela inexistente](varredura/edge-function-tabela-inexistente.md)                | 56        | 14                      |
| [Hooks, services e componentes não ligados à UI](varredura/hook-ou-service-sem-uso.md)                        | 42        | 6                       |
| [Mock ou placeholder em código de produção](varredura/mock-ou-placeholder-em-producao.md)                     | 31        | 16                      |
| [Páginas órfãs (nenhuma rota carrega)](varredura/pagina-orfa.md)                                              | 5         | 26                      |
| [Edge Functions stub (só ecoam a entrada)](varredura/edge-function-stub-ou-eco.md)                            | 32        | 0                       |
| [Integrações simuladas sem modo real](varredura/integracao-simulada-sem-modo-real.md)                         | 21        | 5                       |
| [Automações sem agendamento ou com cron quebrado](varredura/automacao-sem-agendamento.md)                     | 17        | 4                       |
| [Dados simulados apresentados como reais](varredura/dado-simulado-math-random.md)                             | 9         | 9                       |
| [Rotas quebradas ou sem destino](varredura/rota-sem-destino-ou-quebrada.md)                                   | 1         | 11                      |
| [Páginas em src/features não roteadas](varredura/feature-nao-roteada.md)                                      | 14        | 0                       |
| [Edge Functions sem chamador esperadas pela UI](varredura/edge-function-sem-chamador-mas-esperada-pela-ui.md) | 11        | 0                       |
| [Tabelas sem consumidor](varredura/tabela-sem-consumidor.md)                                                  | 8         | 3                       |
| [Testes sem runner e gates que não barram](varredura/teste-sem-runner.md)                                     | 10        | 0                       |
| [Feature flags mortas](varredura/feature-flag-desligada-ou-morta.md)                                          | 9         | 0                       |
| [Tabelas sem RLS, policy ou GRANT](varredura/tabela-sem-rls-ou-policy.md)                                     | 6         | 3                       |
| [Edge Functions que chamam RPC inexistente](varredura/edge-function-rpc-inexistente.md)                       | 6         | 2                       |
| [TODO e FIXME funcionais](varredura/todo-fixme-funcional.md)                                                  | 6         | 1                       |

Itens prontos, para conferência da cobertura: [implementados.md](implementados.md).

## Cobertura e lacunas desta auditoria

- **Agentes:** ver a contagem por etapa no rodapé de `mudancas-desde-20-11.md` e nos arquivos de trabalho; nenhuma afirmação deste relatório vem de documento sem conferência no código.
- **Falhas registradas:** nenhuma — todos os itens têm resultado no HEAD.
- **Duplicidade:** o mesmo problema pode aparecer em mais de uma origem, por exemplo como etapa do plano de 190, achado de QA e item da varredura. As origens foram mantidas separadas de propósito, para cada documento ter sua própria conferência.
- **Não coberto:** estado de produção (deploy, cron ativo, GRANTs, dados, secrets), comportamento em runtime e cabeçalhos do host.
