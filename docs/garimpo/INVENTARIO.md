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

## Perguntas em aberto

- O kit 0.23.1 (`tarefas_kit`, 27 tabelas) substitui a tabela `tarefas` viva ou convive com ela? A migration do
  lote10 responde no próprio SQL; falta a marca de banco para aplicar.
