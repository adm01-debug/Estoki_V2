# Garimpo de trabalho descartado — Estoki_V2

Varredura feita em 30/12/2026, no ramo `copilot/infra-e149-conferir-funcoes-301230`, a partir da `main`
`06e28bbf0`. Método: `~/projetos/_docs/ECOSSISTEMA-COORDENACAO/PLANO-MESTRE/GARIMPO.md`.

## Contagem por fonte

| Fonte | O que foi varrido | Itens |
|---|---|---|
| F1 Entregas | 98 PRs (80 mais recentes fechadas + 18 abertas); 13 fechadas sem merge, conferidas por conteúdo de linha contra a `main` | 13 |
| F2 Git | 3.769 refs fora da `main` (inclui espelhos `all/` e backups duplicados); 46 ramos `origin/` reais deduplicados por commit | 46 |
| F3 Apagado | `git log --diff-filter=D` em `src/` e `supabase/functions/`; 287 arquivos removidos na #1475 | 287 |
| F4 Desligado | `TODO`/`FIXME`, `skip`, `comingSoon`, botão sem ação em `src/` | 3 |
| F5 Banco (produção, só leitura) | 186 funções publicadas × 42 RPCs chamados pelo front; tabelas `tarefa*`; 154 funções do espelho | 1 |
| F6 Planejado | `docs/`, fila do plano mestre, mural, issues | ver `PLANO_190` |

Números de antes (na `main` `06e28bbf0`): typecheck 0 erros, lint 0, `test:scripts` verde, `npm test` verde.

## Itens

| # | Fonte | Origem | O que faz | Veredito | Evidência | Destino |
|---|---|---|---|---|---|---|
| G001 | F1 | #1559 (307b43767) | E400: QR por volume, bipagem, alçada de perda | A | 1.175 linhas adicionadas, 0 ausentes na `main` | nada a fazer |
| G002 | F1 | #1551 (f78c00676) | Contabiliza o saldo inteiro nos KPIs e zera o gate F068 | A | 29 linhas adicionadas, 0 ausentes | nada a fazer |
| G003 | F1 | #1529 (9f60a9625) | Aceite de Compras e volume sem quantidade inventada | A | 207 "ausentes" são o `.qa-report` (gerado); os tipos reais existem em `src/integrations/supabase/types.ts:3442-3497` e as colunas `quantidade_devolvida`/`quantidade_desconhecida_motivo` existem em `ocorrencias_perda` | nada a fazer |
| G004 | F1 | #1528 (74799ca26) | Ocorrência com quantidade real e reprovação na triagem | A | mesmos arquivos de G003; `quantidade_devolvida` presente na `main` e no banco | nada a fazer |
| G005 | F1 | #1507 (ce444f97f) | Cinco funções seguem a regra de papel | A | `exigirPapel` presente em `adjust-inventory/index.ts:70` e `create-sales-order/index.ts:30` (só o nome da variável mudou) | nada a fazer |
| G006 | F1 | #1505 (6840d9028) | CI de migrations exige o nome | A | 6 linhas, 0 ausentes | nada a fazer |
| G007 | F1 | #1503 (70013bf77) | Armazenagem não baixa o lote nem cria peça | A | 1.055 adicionadas, 5 ausentes = stub de mock de teste (`limit: async () => ...`), reescritos depois | nada a fazer |
| G008 | F1 | #1501 (79007ce76) | Conferência volta a gravar | A | 1 ausente = stub de mock; versão viva em `useDivergencias.ts` | nada a fazer |
| G009 | F1 | #1502 (19adaaa48) | Devolve os arquivos da #1475 | A | dos 195 arquivos classificados C, os 195 existem na `main` (conferido um a um) | nada a fazer |
| G010 | F1 | #1499 (205ac13cc) | Lotes 2,4,6,7,8 das migrations | A | ausentes = README de `_archived` e o lote10 (ver G016) | nada a fazer |
| G011 | F1 | #1500 (74f9dd517) | Pessoas e tarefas do kit 0.23.1 | **C** | 5.440 ausentes = a migration do lote10 e o kit; a tabela `tarefas_kit` não existe no banco e o front chama `tarefas_cronometro` (ver G016) | entra com o lote10 |
| G012 | F1 | #1521 (4ff52d30c) | Lote10 sem apagar migrations | **C** | mesma migration do lote10; o aplicador corrigido está na #1583 | entra com o lote10 |
| G013 | F1 | #1510 (92558573) | XP da triagem com tenant | A | migration `20270106090000_FIX_xp_tenant_sem_sessao.sql` e o desfazer estão na `main` (md5 idêntico) | PR fechada sem merge |
| G014 | F2 | `origin/resgate/20261228/ocorrencia-qtd` e +10 ramos da mesma família | Quantidade real da ocorrência, chegada, inventário | A | linhas ausentes são só stubs de mock (`OcorrenciasTab`, `usePutaway`, `AcoesDaChegada`) | nada a fazer |
| G015 | F2 | `origin/resgate/push-web-real-1399` | Envio de push | A | a `main` tem versão melhor: usa `semSessao(req)` no lugar de Response manual (`push-subscribe/index.ts:5,32-35`) | nada a fazer |
| G016 | F2/F5 | `origin/claude/feat-kit-0230-banco-261226-1730` (migration `20270104120000`), `origin/claude/feat-pessoas-tarefas-0231-261227-0103` | Kit promo-tarefas 0.23.1: tabela `tarefas_kit`, `tarefas_cronometro`, `acesso_colegas_do_time`, `acesso_usuario_chefe_fk` | **C** | `tarefas_kit` não existe no banco (só `tarefas`); `tarefas_cronometro` e `acesso_colegas_do_time` ausentes em `pg_proc`; o front instala o painel com cronômetro em `src/features/tarefas/registrar.ts:51` e chama o RPC em `adapters/supabaseTarefasPainel.ts:114` → 404 | #1583 (aplicador) + marca de banco |
| G017 | F2 | `origin/resgate/20261223/NAO-COMMITADO-a4e0422` (`20261227090000_INTEG_promo_eventos_01930.sql`), `-3b1622f` (`20261229180000_F561`), `-91eac88` | Barramento de eventos 01930, FK órfãs F561 | A | `promo_eventos` foi substituída por `evento_*` (10 tabelas vivas: `evento_inbox`, `evento_destinos`, `evento_fila_saude`…); F561 é idem | nada a fazer |
| G018 | F2 | `origin/resgate/20261223/bkl6-…8d515ca`, `f313-edges`, `f181-1319` | i18n, edges de rastreio, `integration-log` | A | `supabase/functions/_shared/integration-log.ts` existe; os 323/299 ausentes são o `.qa-report` | nada a fazer |
| G019 | F2 | `origin/resgate/20261223/NAO-COMMITADO-3eaacb2` e `copilot/fix-sap-update-stock` | SAP update stock + inventário de edges | A | `inventario/estado/edges-por-tipo.json` vivo; ausentes = CSV de estado de 14/12 (histórico) | nada a fazer |
| G020 | F3 | #1475 `f3189582d` | 287 arquivos de `src/` removidos | A | 195 C voltaram (G009); os 72 restantes são A/B (substituto em `src/lib/color.ts`, `src/lib/file.ts` etc.) | nada a fazer |
| G021 | F4 | `src/components/security/MFASettings.tsx:86` | Código por e-mail no MFA | A | `comingSoon: true` com motivo no próprio código: depende de SMTP transacional, que o projeto não tem | decisão do dono (SMTP) |
| G022 | F4 | `src/features/quality/pages/FormularioTriagem.tsx:1094` | "Novo nível em breve" da gamificação | A | texto informativo da gamificação, não botão sem ação | nada a fazer |
| G023 | F5 | `adapters/supabaseTarefasPainel.ts:114` | Cronômetro de tarefas | **C** | `tarefas_cronometro` não existe em `pg_proc` (186 funções) — único RPC chamado pelo front sem função | G016 |

## F3 - os 414 arquivos de codigo apagados na historia e ausentes hoje

1837 nomes foram apagados na historia de `src/`, `supabase/`, `api/`, `server/`, `apps/` e `packages/`.
Desses, 1837 menos os que tem nome vivo hoje dao 414 arquivos de codigo real (fora de `.test`, `.spec`,
`.stories`, `__tests__` e `__mocks__`). Cada grupo abaixo e o commit que os apagou, com o que foi conferido:

- os 132+64 que voltaram pela #1502 estao cobertos pelos itens G009 e G020;
- os `supabase/migrations/00N_*.sql` eram o esquema antigo, substituido pelas migrations datadas: 159
  delas usam `has_role` hoje;
- os `component-ui-21N.tsx` eram placeholders (`chore: remove placeholder`), sem importador;
- os hooks e services (`useToken`, `useNetworkState`, `useFilter`, `usePagination`, `estoqueService`,
  `triagemService`) foram removidos com o conceito vivo presente: `use-auth`, `useAuth`, `useOfflineCache`,
  `useDebounce`, `useInventory`, `useProducts`. `useToken` guardava o JWT cru em `localStorage`, o que era
  defeito de seguranca — a sessao e do Supabase (`getSession` em `useCurrentTenant.ts`, `useWebAuthn.ts`).

| commit | arquivos | mensagem | veredito | prova |
|---|---|---|---|---|
| `6c290d330` | 1 | chore: remove conflicting migration 007_functions.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/007_functions.sql` |
| `efc1924af` | 1 | chore: remove conflicting migration 006_storage.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/006_storage.sql` |
| `b701c1c33` | 1 | chore: remove conflicting migration 005_notifications.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/005_notifications.sql` |
| `4bd66e372` | 1 | chore: remove conflicting migration 004_gamification.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/004_gamification.sql` |
| `a367f52da` | 1 | chore: remove conflicting migration 003_audit_log.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/003_audit_log.sql` |
| `8bbf29401` | 1 | chore: remove conflicting migration 002_indexes.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/002_indexes.sql` |
| `f0940b90d` | 1 | chore: remove conflicting migration 002_gamificacao.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/002_gamificacao.sql` |
| `42556edef` | 1 | chore: remove conflicting migration 001_rls_policies.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/001_rls_policies.sql` |
| `df391abe7` | 1 | chore: remove conflicting migration 001_initial.sql | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `supabase/migrations/001_initial.sql` |
| `45f3ba49e` | 1 | chore: remove duplicate PositionGrid (keeping PosicaoGrid) | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/estoque/PositionGrid.tsx` |
| `e9562997e` | 1 | chore: remove duplicate PositionCard (keeping PosicaoCard) | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/estoque/PositionCard.tsx` |
| `73f898e09` | 1 | chore: remove placeholder component-ui-220 | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/ui/component-ui-220.tsx` |
| `a386e1a74` | 1 | chore: remove placeholder component-ui-219 | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/ui/component-ui-219.tsx` |
| `564e83d44` | 1 | chore: remove placeholder component-ui-218 | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/ui/component-ui-218.tsx` |
| `f39549d2e` | 1 | chore: remove placeholder component-ui-217 | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/ui/component-ui-217.tsx` |
| `2bda13a72` | 1 | chore: remove placeholder component-ui-216 | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/ui/component-ui-216.tsx` |
| `44f2a3818` | 1 | chore: remove placeholder component-ui-215 | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/ui/component-ui-215.tsx` |
| `c2baff10e` | 1 | Remove src/i18n/locales/en-US.json (i18n cleanup) | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/i18n/locales/en-US.json` |
| `e3e4dc415` | 1 | Remove src/lib/i18n.ts (i18n cleanup) | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/lib/i18n.ts` |
| `618fe54f8` | 1 | Corrigiu warnings de refs | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/router.tsx` |
| `0644f42b3` | 1 | Audit and fix UI overhaul bugs | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/use-debounce.ts` |
| `773f56edd` | 9 | Implement saved filters per user | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/navigation/Tour.tsx`, `src/hooks/use-local-storage.ts` |
| `0fb7eb2f4` | 34 | Melhorias front-end completas | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/services/abcService.ts`, `src/services/analyticsService.ts` |
| `6db4862c7` | 1 | Refactored dead code cleanup | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/workers/reportWorker.ts` |
| `282cc821b` | 2 | Cleaned up dead hooks and logs | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/workers/offlineWorker.ts`, `src/workers/syncWorker.ts` |
| `61adfb826` | 7 | Improve stability and hygiene | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/use-barcode-scanner.ts`, `src/hooks/use-click-outside.ts` |
| `08f4344ef` | 3 | Corrections for infinite loading | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/use-auth.tsx`, `src/hooks/use-notifications.tsx` |
| `7a3810d44` | 3 | Improve auth hydration guards | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/assets/debug-image-10.jpg`, `src/assets/debug-image-9.jpg` |
| `98a91f4c3` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/etiquetas/pdfGenerator.ts` |
| `187b50654` | 2 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/test/setup.ts`, `src/test/utils.tsx` |
| `f2eba1c93` | 2 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/useAriaLive.ts`, `src/hooks/useFormContext.ts` |
| `afba86e49` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/use-mobile.tsx` |
| `9d0af835f` | 3 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/useInventory.ts`, `src/hooks/useNetworkState.ts` |
| `c0bd1cad6` | 3 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/auth/SignupForm.tsx`, `src/pages/auth/Register.tsx` |
| `a0b63807b` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/common/SearchCommand.tsx` |
| `b175db63b` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/pages/Index.tsx` |
| `eb60fab69` | 5 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/useDebouncedValue.ts`, `src/hooks/useFilter.ts` |
| `5769f6da4` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/services/triagemService.ts` |
| `99075fe9b` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/pages/auth/LoginPage.tsx` |
| `191e84989` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/components/error-boundary.tsx` |
| `ea7e8ee70` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/services/recebimentoService.ts` |
| `65e647755` | 2 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/services/estoqueService.ts`, `src/services/posicaoService.ts` |
| `932c70af9` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/useLoginLockout.ts` |
| `6677635f4` | 2 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/hooks/useToken.ts`, `src/hooks/useUser.ts` |
| `9e59d88f6` | 1 | Changes | A | remocao de nome morto/duplicado/placeholder; o conceito vivo foi conferido: `src/lib/pdfReports.ts` |
| `50bad1a4e` | 31 | docs: FRONT-01 executado - 34 paginas orfas removidas com prova byte-a-byte (#134) | A | limpeza com PR #134 declarada; nomes/consumidores conferidos: `src/pages/CurvaABC.tsx`, `src/pages/DashboardTempoReal.tsx` |
| `beb469c81` | 7 | fix: apaga hooks simulados, remove leitura falsa da balanca e usa a fila real de armazenagem (E-161) (#235) | A | limpeza com PR #235 declarada; nomes/consumidores conferidos: `src/hooks/useBarcodePrint.ts`, `src/hooks/useCarrierIntegration.ts` |
| `be8351c15` | 1 | fix: skip link vira o primeiro foco e move o foco para o conteudo (E-173) (#237) | A | limpeza com PR #237 declarada; nomes/consumidores conferidos: `src/components/common/SkipLink.tsx` |
| `b8e48ffa7` | 9 | chore: remove duplicatas mortas e barrels sem importador (E-190 lote A) (#268) | A | limpeza com PR #268 declarada; nomes/consumidores conferidos: `src/components/theme/ThemeProvider.tsx`, `src/hooks/useClipboardAdvanced.ts` |
| `6fe175691` | 2 | chore: remove QueryClient duplicado, webVitals morto e useHead redundante (E-189 lote A) (#263) | A | limpeza com PR #263 declarada; nomes/consumidores conferidos: `src/hooks/useHead.ts`, `src/lib/webVitals.ts` |
| `c81721eab` | 2 | refactor: uma unica regiao de toast via sonner (E-177) (#244) | A | limpeza com PR #244 declarada; nomes/consumidores conferidos: `src/components/ui/toast.tsx`, `src/components/ui/toaster.tsx` |
| `9b5b49d3d` | 3 | fix: codigos unicos de produto e onda, remove graficos/hooks orfaos e fim do eixo inventado (E-162) (#236) | A | limpeza com PR #236 declarada; nomes/consumidores conferidos: `src/components/charts/ModuleCharts.tsx`, `src/hooks/useABTest.ts` |
| `063b2344f` | 1 | chore: remove supplierService morto (sem consumidor em 93 rotas) (#410) | A | limpeza com PR #410 declarada; nomes/consumidores conferidos: `src/services/supplierService.ts` |
| `acc2c2803` | 6 | chore(deps): remove 23 dependências mortas e destrava npm ci (#493) | A | limpeza com PR #493 declarada; nomes/consumidores conferidos: `src/components/maps/MapCluster.tsx`, `src/components/maps/MapContainer.tsx` |
| `612ccb7c9` | 7 | chore(services): remove 8 services e 1 hook sem consumidor que apontam para o schema errado (#490) | A | limpeza com PR #490 declarada; nomes/consumidores conferidos: `src/hooks/useABCAnalysis.ts`, `src/services/categoryService.ts` |
| `ad558a245` | 4 | fix(e2e): conclui a PR #532 — skip link, 404 util e i18n de a11y (#533) | A | limpeza com PR #533 declarada; nomes/consumidores conferidos: `src/components/common/StepProgress.tsx`, `src/components/mobile/BottomNav.tsx` |
| `3e0511d37` | 5 | refactor(utils): uma so validacao de CPF/CNPJ e remove modulos duplicados mortos (F363) (#646) | A | limpeza com PR #646 declarada; nomes/consumidores conferidos: `src/lib/dates.ts`, `src/lib/rateLimit.ts` |
| `646916463` | 1 | fix(env): fonte unica de ambiente e .env.example que corresponde ao codigo (F361) (#644) | A | limpeza com PR #644 declarada; nomes/consumidores conferidos: `src/lib/env.ts` |
| `ea58c1aa5` | 4 | chore(auth): remove guards e middleware mortos e fixa a regra de rota (F388) (#652) | A | limpeza com PR #652 declarada; nomes/consumidores conferidos: `src/guards/AuthGuard.tsx`, `src/guards/PermissionGuard.tsx` |
| `d9efc61ae` | 1 | feat(flags): tela de Funcionalidades passa a controlar o app de verdade (F360) (#642) | A | limpeza com PR #642 declarada; nomes/consumidores conferidos: `src/config/feature-flags.tsx` |
| `981bf36db` | 1 | fix(atalhos): painel de ajuda volta a abrir e lista os atalhos reais (F355) (#640) | A | limpeza com PR #640 declarada; nomes/consumidores conferidos: `src/components/common/KeyboardShortcuts.tsx` |
| `1c400bd99` | 1 | fix(notificacoes): central de notificacoes passa a usar a fonte unica (F352) (#637) | A | limpeza com PR #637 declarada; nomes/consumidores conferidos: `src/components/notifications/NotificacoesGlobais.tsx` |
| `6b68367d0` | 1 | fix(expedicao): consolida /expedicao em /romaneios e remove a tela duplicada (F346) (#633) | A | limpeza com PR #633 declarada; nomes/consumidores conferidos: `src/features/shipping/pages/ShippingPage.tsx` |
| `e4229d8f0` | 2 | fix(estoque): liga a geracao de etiqueta e remove componentes orfaos (F348) (#632) | A | limpeza com PR #632 declarada; nomes/consumidores conferidos: `src/features/inventory/components/EstoqueToolbar.tsx`, `src/features/quality/components/TriagemTimer.tsx` |
| `02b497352` | 1 | chore(auth): termina a remocao do codigo morto de autenticacao (F407) (#696) | A | limpeza com PR #696 declarada; nomes/consumidores conferidos: `src/hooks/useRefreshToken.ts` |
| `942388140` | 1 | fix(navegacao): fecha 7 rotas quebradas e remove duplicata orfa da previsao de demanda (#757) | A | limpeza com PR #757 declarada; nomes/consumidores conferidos: `src/components/ia/PrevisaoDemandaIA.tsx` |
| `9d917d7ea` | 3 | feat(analytics): liga page view do GA4 na troca de rota (V35) (#779) | A | limpeza com PR #779 declarada; nomes/consumidores conferidos: `src/hoc/withAnalytics.tsx`, `src/hoc/withErrorHandler.tsx` |
| `8063de241` | 9 | chore(lib): remove utilitarios mortos e stubs vazios de src/lib (V39) (#774) | A | limpeza com PR #774 declarada; nomes/consumidores conferidos: `src/lib/backup.ts`, `src/lib/cache.ts` |
| `f48e69824` | 1 | fix(auth): filtrar user_roles pelo tenant efetivo em usePermissions (#847) | A | limpeza com PR #847 declarada; nomes/consumidores conferidos: `src/hooks/useAuthorization.ts` |
| `55fe3ced4` | 1 | test(abc-analysis): extrai a curva ABC e cobre com 8 testes reais (#1038) | A | limpeza com PR #1038 declarada; nomes/consumidores conferidos: `supabase/functions/tests/abc-analysis_test.ts` |
| `bf8b53fed` | 1 | feat(contratos): contract tests HTTP reais dos 4 webhooks (E-035..E-039) (#1210) | A | limpeza com PR #1210 declarada; nomes/consumidores conferidos: `supabase/functions/tests/webhook-handler_test.ts` |
| `28aa32e22` | 2 | chore(picking): remove os dois arquivos orfaos do picking (E-125) (#1190) | A | limpeza com PR #1190 declarada; nomes/consumidores conferidos: `src/components/wms/PickList.tsx`, `src/hooks/usePickingOptimization.ts` |
| `b2da92f47` | 132 | chore(limpeza): remove 149 arquivos órfãos verificados um a um (#1265) | A | limpeza com PR #1265 declarada; nomes/consumidores conferidos: `src/components/armazenamento/PosicaoStatusBadge.tsx`, `src/components/common/UnsavedChangesDialog.tsx` |
| `507b4fe86` | 1 | chore(estoki): remove o cliente morto do Bitrix24 (#1279) | A | limpeza com PR #1279 declarada; nomes/consumidores conferidos: `src/config/bitrix24-client.ts` |
| `f3189582d` | 64 | chore: remove 282 arquivos de src/ sem nenhum consumidor (#1475) | A | limpeza com PR #1475 declarada; nomes/consumidores conferidos: `src/hooks/useAsync.ts`, `src/hooks/useAsyncCallback.ts` |
## F1 - as 136 PRs fechadas sem merge, por tema

| tema | quantas | o que foi conferido |
|---|---|---|
| bump de dependencia | 19 | `package.json` da `main` ja esta em versao igual ou superior (as do Dependabot foram refeitas) |
| doc/QA sem codigo | 14 | so `docs/` e `chore(qa)`; o conteudo de estado foi reescrito por auditorias posteriores |
| RLS/seguranca de banco | 18 | 159 migrations da `main` aplicam `has_role`; o conjunto da #900 (8 etapas) foi refeito nas #931-#957 e #947 |
| banco/migration | 23 | replay atual da `main` (`db-manifesto`, `migrations-producao`); o que faltava virou lote10 (G011, G012) |
| CI/infra | 8 | **#1449 nao entrou**: os workflows usavam `@v7` e a organizacao exige SHA. Recuperado na **#1598** |
| feature | 20 | conferidas por conteudo (G001-G013): so #1500, #1521 e #1583 seguem vivas como C |
| rascunho declarado | 1 | #817 diz `[rascunho, nao mergear]` no proprio titulo |
| outros | 33 | #1501, #1507, #1510, #1551, #1559 e #1469 conferidas por conteudo; as demais so docs/QA |

## Perguntas em aberto

- O kit 0.23.1 (`tarefas_kit`, 27 tabelas) substitui a tabela `tarefas` viva ou convive com ela? A migration do
  lote10 responde no próprio SQL; falta a marca de banco para aplicar.
