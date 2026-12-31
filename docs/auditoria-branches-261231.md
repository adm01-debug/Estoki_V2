# Auditoria de branches: 31/12/2026

Base da prova: `main` em 348488040, refeita em a4f015d8b. Janela de atividade de 24h medida às 12:00 UTC.

| Veredito         | Branches |
| ---------------- | -------- |
| EXCLUÍDA         | 1.002    |
| MANTIDA          | 5        |
| MANTIDA (robô)   | 84       |
| ATIVA            | 29       |
| Sumiu sem ação   | 1        |
| Total inventário | 1.121    |

## Como cada branch foi provada

- I: `git rev-list --count main..branch` deu 0.
- A: `git merge-tree --write-tree` devolveu a mesma árvore da `main`; mesclar não acrescentaria nada.
- C: comparação arquivo a arquivo; toda linha da branch está na `main` ou foi trocada ou removida por commit dela.
- G: só sobra arquivo gerado por automação: `docs/contexto/` (ignorado em `.gitignore:62-68`, refeito por `contexto.yml`), `inventario/estado/`, `.qa-report/`, baselines, locks e `types.ts`.
- R: sobra lida à mão; evidência na última seção.

Antes de cada lote a ponta foi conferida com `git ls-remote`; depois, a ausência. Para restaurar: `gh api repos/adm01-debug/Estoki_V2/commits/<sha> --jq .sha` devolve o SHA completo (testado em 5 excluídas) e `git push origin <sha completo>:refs/heads/<nome>` recria a branch.

Das 996 do primeiro lote, 988 seguem também em `refs/arquivo`, `refs/tags/arquivo`, `refs/autosave` ou `refs/pull`. Das outras 8, duas estão contidas na `main` e seis ficam registradas aqui por inteiro:

```text
fd19d0571a852282f3219bd258a37e11d3afecd0 claude/feat-o-que-vai-chegar-261227-1650
a4e0422d3b974f93007a911bd7b5242aec5f1e33 resgate/20261223/NAO-COMMITADO-a4e0422
ea80bbb7b0d43947859ff6917262506320fc6cfc resgate/20261223/f124-NAO-COMMITADO-ea80bbb
3b1622f0ff6d25a5efb2f6cffe2bc50504fde3bb resgate/20261223/f562-NAO-COMMITADO-3b1622f
aa0b6db99e5247b17957aa59d781921efa980c93 K:estoki-main/completo
5fb87ceb178ed2913d9cb9372f4c68d3a1414dd3 W:estoki-main/completo
```

Atalhos de nome usados nas listas:

```text
D:  arquivo/2026-12-18/            nome+ = existia também como claude/nome, no mesmo SHA
B:  arquivo/bundles/Agentes_de_Intelig_ncia_Artificial_-_BackUps/Antropic_-_Claude_-_Backup/GitHub_-_reposit_rios__c_pia_/repos/adm01-debug__Estoki_V2.git/
    número N = pull/N/head; Nm = pull/N/merge
S:  arquivo/soltos-20261130/       o nome da branch é o próprio SHA completo
K:  arquivo/copilot-20261129/chats/2026-11-11/copilot-ref-kind-pr-target-id-adm01-debu-40e170e1/
W:  arquivo/vigia/mnt/c/Users/Joaquim_Ataides/_copilot/chats/2026-11-11/copilot-ref-kind-pr-target-id-adm01-debu-40e170e1/
T:  arquivo/vigia/mnt/c/Users/Joaquim_Ataides/AppData/Local/Temp/
P:  arquivo/vigia/projetos/
```

## MANTIDA: o que falta

- `claude/chore-tira-duas-funcoes-sem-uso-261227-1450` (44b0ae1b): marca `ai-summarize` e `ai-translate` para remoção em `scripts/edge-functions/decisao-edges.json`. Tirar função do ar é decisão do dono.
- `claude/feat-f235-romaneio-loggie-261227-2002` (01d6430a, PR 1516): romaneio e Loggi no barramento, com migration em produção.
- `claude/feat-ocorrencia-ao-finance-ligada-261229-0900` (ee610113, PR 1542): liga o envio de ocorrência ao Finance, com migration.
- `claude/fix-devolucao-papel-261229-1305` (797cfb5a, PR 1580): papel e unidade na devolução; migration 20270105300000 não aplicada.
- `copilot/feat-emissao-chave-360-301231` (7c24a795, PR 1579): chave dos indicadores 360; migration 20270112000000 não aplicada.

Robô (dependabot, e cópias arquivadas cuja ponta é dele):

```text
dependabot/github_actions/actions/checkout-7.0.1@261f725a dependabot/npm_and_yarn/jsdom-31.3.0@c6976854
dependabot/npm_and_yarn/radix-ui-4300682c93@ea887276 dependabot/npm_and_yarn/vitejs/plugin-react-swc-4.3.3@f7c5a1a2
B:
1@bd5752bd 106@bd71cd96 107@a1ce7cf5 108@0d79de06 109@6a91c608 11@82ac8a85 111@adbd6907 112@e9ec310c 113@b45de228 114@dc13de12 115@37d3dc8f
12@3861cb35 123@d60d3028 124@ad0fe985 125@4ebf8676 126@6cf0acfc 2@f9fd3411 20@5d4277fa 21@562d153c 219@d8db3201 220@939695c0 221@8fdb684c 222@9be5b1bb
223@f6d1f993 224@cf889a98 225@324c7b67 226@1e7e921e 24@296287ba 25@e921eced 26@4aac1808 27@752960a5 28@8d40c62d 3@005bbcd7 30@9aa75228 31@7cd9dc03
32@caf6a8af 4@ab6fd687 5@d5fd39d2 6@63bdad78
S:
06bf6c80 11924267 1e601a06 1eeda02b 20bf76f1 288451ed 28e32f77 401467a7 4c28907a 4cf309ef 4dd25233 52971ee2 537ce051 5b8c8fcd 69b1f4d5 6f96a5b1
79fa5d3d 7ad6022b 7be7742a 7c96b37f 853bc392 9b04eba7 a18d200a b2c5059e b7e3eed4 b89ac316 c1e08c2d cc864658 db8e65f6 e028987e f0425efc f59620cb
T:
estoki-dep2/head@e9ec310c estoki-dependabot-test/head@6a91c608 estoki-full-audit/heads/dependabot/npm_and_yarn/react-helmet-async-3.1.0@adbd6907
estoki-full-audit/heads/dependabot/npm_and_yarn/typescript-eslint-8.72.2@adbd6907 estoki-full-audit/heads/testing-local@5b8c8fcd
pr107-rebase/repo/head@2c3b3c9b pr107-rebase/repo/heads/fix-rebase@3f248bcb pr107-rebase/repo/heads/main@2c3b3c9b
pr107-rebase/repo/heads/main-check@2c3b3c9b
```

## ATIVA: não tocadas

```text
contexto@d5521ca6 copilot/feat-e150-fecha-exclusao-dado-301230@9bff91a0 copilot/feat-e265-reprocessar-pendentes-301231@9a730fde
copilot/feat-e314-lote-prova-nao-suja-estoque@a5ffd4e5 copilot/feat-e400-baixa-perda-nao-duplica-301230@269a631c
copilot/feat-e665-presente-comprador-261231-0150@c114137e copilot/feat-e711-compra-emitida-previsao-301306@eaaff691
copilot/feat-f4-nivel-real-triagem-301230@eaa8e1f6 copilot/feat-f6-ondas-previa-301230@9a6d0d37 copilot/feat-tela-chaves-360-301230@b9045fe4
copilot/fix-devolucao-papel-301230@b6733557 copilot/fix-e119-papel-onda-e-auditoria-311231@cf9b6239
copilot/fix-e265-reprocessar-entrada-261231-0410@7a9fab24 copilot/fix-e314-dashboard-filial-311231-0620@7d0d9266
copilot/fix-e315-indicadores-e-notificacao-261231-0340@46b30104 copilot/fix-e315-indicadores-sem-custo-311231@baa407cb
copilot/fix-e665-seguranca-261231-0227@022ee3fc copilot/fix-e665-tenant-no-lugar-311231-1240@f0af22b5
copilot/fix-e665-valor-e-transacao-261231-0520@f51dec43 copilot/fix-f235-versao-e-prova-301230@e28eca45 copilot/fix-motivo-erro-painel-301231@8b2a7aa6
copilot/fix-pedido-formalizado-null-301231@3b55a4ba copilot/fix-pendencias-20270120000000-311231-1200@2256268c
copilot/fix-prettier-e665-261231-0855@e870f96a copilot/fix-tratador-nulo-311231-0700@701ef42e copilot/infra-e149-conferir-funcoes-301230@bc3b855f
copilot/test-e400-volume-bipeco-e-tempos-311231@26eaabd0 dependabot/npm_and_yarn/glob-14.0.9@495ed716
dependabot/npm_and_yarn/typescript-7.1.2@5c6d505d
```

`copilot/feat-e265-barramento-limpo-301230` (7b5a253c) estava ativa e foi apagada por outra sessão durante a auditoria; o trabalho seguiu em `copilot/feat-e265-notificacao-dono-resgate-311231-1320` (9f41e5b3, PR 1626), também ativa.

## O que foi portado antes de excluir

- PR 1627: alerta de estoque baixo não se repete. De `claude/fix-tenant-edges-a-261226-1610` (43f5e778).
- PR 1628: `receiving-create` grava só coluna que existe. De `resgate/20261223/NAO-COMMITADO-3eaacb2`, `resgate/20261223/copilot/fix-sap-update-stock-261223-r-91eac88`, `resgate/20261223/bkl6-refs-heads-copilot-fix-f181-i18n-ondas-261224-8d515ca` e `resgate/f181-1319` (3bcfda6a). O resto delas já estava na `main`: `_shared/integration-log.ts:113-139`, `_shared/schemas.ts:1507`, `src/pages/Ondas.tsx:667-770`.
- PR 1629: guarda de tabelas reconhece view. De `arquivo/2026-12-18/awesome-goodall-k3cdyy` (2cdb8698).
- PR 1493 fechada sem merge: a `main` já tem a migration F367 em versão mais completa (bd7868523, #1571).

As branches das PRs 1627, 1628 e 1629 e a deste relatório são desta sessão e saem após o merge.

## Achados fora do escopo

- A migration F367 está na `main` e não constava no ledger do banco no retrato de 29/12.
- A exceção do `esbuild` na lista de dependências aceitas pode estar vencida: o lock só tem a versão 0.25.12.
- O deploy de edge function é manual: as PRs 1627 e 1628 só valem em produção depois dele.
- O acesso direto ao banco falhou nesta sessão (token recusado); a conferência usou o retrato da branch `contexto` de 29/12.

## EXCLUÍDA: lista completa

Além das 996 abaixo, as 6 de origem das PRs 1627, 1628 e 1629.

### I. `rev-list --count D..B` = 0 (35)

```text
claude_pink/festive-wright-e4j61g@f3189582 resgate/20261223/estoki-main-refs-heads-main-77a27d9@77a27d92
D:
chore-vereditos-b1-verificados-261216-1450@0e2b70c1 copilot/fix-cron-health-tenant-261216-0040@543e977e docs-medicao-remedida-261214-1017@c7769c91
feat-ocorrencia-aberta-261218-2330@b4880285 fix-adjust-inventory-papel-261216-1330@c7769c91 fix-plano300-format-261215-1300@c7769c91
local/claude/infra-migrations-aplicadas-261216-1500@025086f3
S:
184dca1b 4f1a984e 65cb2ca3 7a96fec7 8f2cfc5b a5611980 b43187ad ba37b8ad c3a6f5ba f60b90c1 fca0fb04 ffabe15b
K:
artifacts/pr107-rebase/repo/head@765441f2 artifacts/pr107-rebase/repo/heads/main@765441f2 estoki-main/heads/main@77a27d92
W:
artifacts/pr107-rebase/repo/head@765441f2 artifacts/pr107-rebase/repo/heads/main@765441f2 estoki-main/heads/main@77a27d92
T:
estoki-full-audit/head@bbf25612 estoki-full-audit/heads/audit-main@bbf25612 estoki-full-audit/heads/main@bbf25612
estoki-merge-check/heads/m6076@aebcde1b estoki-pr75-work/head@504eb120 estoki-pr75-work/heads/main@504eb120 estoki-v2-diag/heads/main@aebcde1b
P:
Estoki_V2/heads/main@ea74e95e
```

### A. `merge-tree` igual à árvore da `main` (82)

```text
claude/chore-docs-teto-varredura-261229-1645@b013b920 claude/chore-lote10-sem-apagar-migrations-261228-0135@4ff52d30
claude/ci-publicacao-nao-corta-261227-1805@e601afb1 claude/fix-copia-do-singu-usa-o-indice-261229-0825@548acdd2
claude/fix-fila-offline-261226-1613@34b7d1b9 copilot/fix-f367-armazem-codigo-por-tenant-261230@8fd940c0
D:
adota-1200-261215-1700+@de4542c2 chore-orfaos-picking-261224-1520@f74e13a7 claude/chore-prettier-docs-orfaos-261217-0450@467286f8
copilot/docs-vereditos-b1-261227-1230@0854691c copilot/fix-trigger-roles-auditoria-261215-2115@7154fc4f docs-vereditos-b1-261224-1442@c4ca6683
docs-webhooks-e049-261214-1800@e46b5fe8 feat-cron-alert-monitor-261214-0212@b6a3b98f feat-e057-goldens-contrato-261214-1654@0d6d9f4f
feat-e061-contrato-cliente-261214-1631@00544cd4 feat-e138-mapa-calor-real-261214-1011@1f6faffe feat-webhooks-schema-estrito-261216-0745@01fab169
fix-a1-026-convite-admin-tenant-261224-1720@81552124 fix-automacoes-invokefn-261216-1630@a3d62c6f fix-codigo-onda-unicidade-261215-1300@7c18294a
fix-contraste-token-dark-261224-1545@e1a5e69e fix-cotacao-correios-prazo-fixo-261216-0905@e233bb65 fix-e022-openapi-envelope-261214-1713@92023ece
fix-e184-rotulo-rota-menu-261224-1910@4c7fa734 fix-e189-chaves-e-helmet-261214-1701@ecc44767 fix-erro-externo-502-504-261216-1205+@c9ab91b0
fix-filial-isolation-locations-261214-1130@a47bb826 fix-fk-produtos-sem-cascade-261215-1430@628210a2 fix-format-main-261216-1720+@e7e74faf
fix-nfe-import-erro-delete-261216-0855@e5c35529 fix-picking-realtime-critica-261214-0951@2c9531ec fix-posicao-saldo-livre-261216-1600+@b195d096
fix-revoga-anon-261214-1105@483a304d fix-rls-integration-logs-leitura-admin-261216-0545@7b298338 fix-rls-user-roles-escrita-261216-0530@d3eaec3d
fix-sugestao-posicoes-reais-261216-1400+@b195d096 fix-trigger-rn34-perda-261215-1630@34893e01 fix-trigger-rn34-recebimento-261215-1535+@178425d7
infra-resgata-migrations-dez-261214-0316@f2cea462 local/claude/chore-residuais-f407-f417-261206-2340@e3326f6f
local/claude/feat-etapa297-inventario-backend-real-261211-0030@0474d88f local/claude/fix-2fa-rota-autenticado-261210-1850@a09de007
local/claude/fix-f234-movimentacao-paginacao-261206-2100@93203e69 local/claude/perf-indice-mapa-ocupacao-261212-1755@3feb5acf
local/copilot/chore-bundle-entry-verde-261209-0530@ba41d270 local/copilot/chore-ligar-transitions-lib-mortos-261208-1400@c0835c74
local/copilot/feat-ligar-inicializacao-app-261208-1800@72e0f9d5 local/copilot/fix-dependencia-triagem-261208-2230@f182f744
local/copilot/fix-eficiencia-dashboard-261207-1230@d72fe638 local/copilot/fix-pendencia-f029-261209-0215@e98fd231
local/copilot/fix-setor-conserto-no-menu-261209-0420@8338472f local/copilot/infra-diag-wf-tenant-261208-2345@d78a3d37
local/copilot/infra-fix-bin-supabase-cli-261209-1305@9b3dd4df local/copilot/infra-gate-bundle-no-pr-261209-0940@b9e36126
B:
121@20efb1b5 178@b8d543d3 183@b29d6c7f 187@2ab98fd6 188@8f910cfe 202@98e223dc 213@0e1ea7f7 255@65f1083c 268@5ccce0e0 272@0ccfda22 325@1f0af2d1
329@e1d7b503 388@3187593c 59@2c6708fb 77@e798b91e
S:
35408dce 9ac7773e
P:
Estoki_V2/heads/claude/chore-residuais-f407-f417-261206-2340@e3326f6f Estoki_V2/heads/claude/fix-f234-movimentacao-paginacao-261206-2100@93203e69
Estoki_V2/heads/copilot/fix-dashboard-status-indefinido-261207-0410@a13b63d5 Estoki_V2/heads/copilot/fix-eficiencia-dashboard-261207-1230@d72fe638
```

### C. Arquivo por arquivo: cada linha está na `main` ou foi trocada por commit dela (522)

```text
claude/chore-e096-versoes-main-e-banco-261227-1428@a5696cbc claude/chore-provas-migrations-261226-1630@50581c3c
claude/feat-chegada-e-cancelamento-261227-1002@d0033f20 claude/feat-e400-etiqueta-volume-bipe-261229-1600@307b4376
claude/feat-eventos-modelo-migration-261226-2145@bab895fb claude/feat-inventario-gera-contagens-261227-1615@76ac8549
claude/feat-kit-0230-261226-1642@0fa6eb68 claude/feat-kit-0230-banco-261226-1730@8ac947f9 claude/feat-o-que-vai-chegar-261227-1650@fd19d057
claude/feat-produtos-grade-261226-1602@b9cb5dc1 claude/feat-quantidade-real-da-ocorrencia-261229-0815@64c70ff9
claude/feat-vai-chegar-recupera-261228-0040@e35a1f2e claude/fix-ajuste-e-mestres-261228-1650@2b8595a8
claude/fix-aplicar-so-pelo-fluxo-oficial-261229-0800@74d057c4 claude/fix-contato-sem-nome-261229-1045@7d022da4
claude/fix-f367-armazens-unique-tenant-261226-2135@f005e245 claude/fix-papel-tarefas-e-pedidos-261227-1014@ce444f97
claude/fix-recebimento-e-estoque-junto-261227-1018@2ca8c22a claude/fix-teto-consulta-admin-261229-1126@c1b9672f
claude/fix-teto-consulta-admin-261229-1540@c1b9672f claude/infra-fila-ci-261226-1625@d4869666 copilot/fix-e400-volta-acesso-261229@4bfcb993
resgate/20261223/NAO-COMMITADO-a4e0422@a4e0422d resgate/push-web-real-1399@ebb807dd
D:
adota-1194-261215-1700+@8eb5aab6 adota-1197-261215-1700+@210e665a adota-1199-261215-1700+@54ede27f adota-1204-261215-1700+@658a5550
adota-1207-261215-1700+@e7e1c271 adota-1212-261215-1900+@129dd4da chore-dependabot-tipos-node-261215-2130+@a0e22d6c
chore-eslint-update-delete-select-261216-2340+@c7e803f3 chore-prettier-docs-vereditos-261216-1000@f1e53498
claude/chore-remove-orfaos-261217-2300@0e6606af contexto@11200e5a copilot/docs-orfaos-categoria-a-30011800@706b8ffb
copilot/fix-ia-provedor-anthropic-261215-2013@4db2a250 docs-vereditos-124-146-156-261216-0325@c3d97175
docs-vereditos-e110-e111-e135-e137-261217-0735+@d70fd4d3 feat-alerta-divergencia-body-validado-261216-0925@03b7985c
feat-contract-tests-webhooks-261214-1719@eb76e3c1 feat-dashboard-triador-erro-realtime-261217-0720+@7f4bbbda
feat-e034-contratos-webhook-261214-1731@7e124594 feat-e046-smoke-webhooks-261214-1646@c0a5de38
feat-e059-telemetria-versao-contrato-261214-1637@6145d375 feat-e060-alerta-versao-depreciada-261214-1643@07bc75bf
feat-e091-inventario-contratos-261214-1657@34cd5702 feat-e109-map-pg-error-261214-1001@621bdb15 feat-e113-guarda-limit-261214-1649@a17f3b0a
feat-e130-xml-nfe-261214-1920@70933f4d feat-e136-triagem-acoes-massa-261224-1700@d988f83d feat-ratelimit-previsao-retry-after-261216-1100@d8586fd9
feat-scanner-ocr-parse-multipart-261216-0945@3ee84e5a feat-triagem-tempo-261214-1010@b716803e feat-vigia-vercel-conta-inteira-261216-0930@666049f1
feat-webhooks-hardening-restantes-261216-0805@e85b4dc6 feat-webhooks-persistencia-261214-0121@7c839d84 fix-ajustes-confirmacao-261216-2220+@0baf7bc6
fix-conferencia-volumes-declarados-261216-2100@d16a3af2 fix-convite-papel-por-tenant-261216-0700@558245e5
fix-e075-email-alert-schema-261214-1022@7ff83a18 fix-e135-aleatoriedade-cripto-2612171015+@f56bd37d fix-e188-configuracoes-papel-261224-1855@e4509eab
fix-i18n-gate-baseline-2612171000+@ddd99e2a fix-inventario-atualizacao-real-261216-2240+@5e7ba675 fix-linha-afetada-servicos-261216-2310@97f70afd
fix-mestres-sync-tenant-261217-0900@b1e3bde7 fix-pendencias-cobertura-261215-1642+@0a11f59e fix-posicao-detalhes-erro-261216-1800+@15885428
fix-posicao-saldo-livre-261216-1610+@74f133cc fix-redirect-pos-login-261216-0840@fbce23d0 fix-remetente-email-configuravel-261214-0640@c6a1dbd2
fix-replay-ghcr-261216-2200@88553015 fix-romaneio-transicoes-261216-1900@cbc53079 fix-triagem-lote-obrigatorio-261216-2130+@1d847d56
fix-update-delete-linha-afetada-hooks-261217-0900@72685f98 fix-update-delete-linha-afetada-services-261217-0800@187dc76a
infra-hsts-headers-261224-1600@8be3b1a4 infra-hsts-vercel-261215-2145+@ca0b0382 local/claude/chore-auditoria-45-branches-fechadas-261216-2310@bbdc3e93
local/claude/chore-docs-fechamento-planos-190-200-261212-1822@b37285f1 local/claude/chore-drop-tabelas-mortas-261211-1045@d5ddccb6
local/claude/chore-f407-auth-morto-261207-0330@8962ff19 local/claude/chore-f407-auth-morto-resgate-261207-2100@ffd857f2
local/claude/chore-tracker14-261211-1413@9eacbfe3 local/claude/chore-tracker15-261211-1425@fd8dfd55 local/claude/chore-tracker9-261212@c8402d1f
local/claude/docs-atualiza-etapa292-progresso-261212-0000@c223a9c8 local/claude/docs-etapa298-destino-edges-261211-2340@cf74fb75
local/claude/docs-f049-f126-resolvidos-261211-1040@7d8ba20c local/claude/docs-vercel-equipe-nova-261208-1418@d3ab2744
local/claude/docs-vercel-equipe-pro-261209-1315@af8787e6 local/claude/feat-097-171-261212@e6cf134f
local/claude/feat-e042-tela-eventos-webhook-261211-0320@499107e7 local/claude/feat-etapa292-devolucao-unica-261211-0005@ae231f2a
local/claude/feat-misc-261212@777b1fc2 local/claude/feat-misc2-261212@55946162 local/claude/feat-romaneio-add-item-261211-1425@9419e3b6
local/claude/feat-romaneio-baixa-estoque-261211@e49f72f2 local/claude/feat-sync-mestres-singu-dp-261206-1520@e3a54f20
local/claude/fix-armazenagem-261212@c15071af local/claude/fix-check-reorder-schema-real-261210-2230@b1b92c05
local/claude/fix-classificador-auth-guarda-261210-1700@0afa3bda local/claude/fix-etapa294-erro-escritas-261210-2310@f5abfa7f
local/claude/fix-f229-f232-residuais-261206-1650@1b612936 local/claude/fix-health-check-tenant-cron-261210-1845@356d1af5
local/claude/fix-migration-sem-entrada-pendencias-261211-0307@3da10d80 local/claude/fix-nfe-sku-validacao-tracker-261213-0100@d40167bb
local/claude/fix-reorder-check-schema-real-261210-1223@f3b8c5fc local/claude/fix-syntax-useRoman-261211-2320@ae873956
local/claude/fix-tracker-ondas234-261211-1244@20c77dba local/claude/fix-tracker2-261211-1252@5c474559 local/claude/fix-tracker3-261211@29a72cbf
local/claude/fix-tracker4-261211@25384c1f local/claude/fix-tracker5-261211@be4f1271 local/claude/fix-tracker6-261211@6a3cf027
local/claude/fix-tracker7-261211@3f989e65 local/claude/fix-vercel-equipe-pro-261209-1316@44064ba5
local/claude/fix-webhooks-verify-jwt-261211-0937@368204cb local/claude/infra-ci-lockfile-baseline-261211-1957@e3dbd711
local/claude/infra-f340-typecheck-edge-261206-2010@89af9a2f local/claude/tracker8-261212@e6e3322a local/claude_pink/wonderful-knuth-g5edfb@91a6d415
local/copilot/chore-achados-crons-migrations-261207-0420@70430959 local/copilot/chore-f407-e-v21-261208-1200@f795a7d3
local/copilot/chore-paginas-orfas-261207-1330@3cd93f5e local/copilot/feat-boot-validacao-telemetria-261208-0810@94b1b791
local/copilot/feat-botoes-inertes-rb261208@b8f7d6a8 local/copilot/feat-check-permission-sessao-261208@6c4e0785
local/copilot/feat-estorno-trocas-261207-0400@923b3c81 local/copilot/feat-excluir-ciclo-inventario-261208-1200@6774b613
local/copilot/feat-flags-de-ambiente-261207-1145@c2787d24 local/copilot/feat-login-passkey-261208-0820@97c723d9
local/copilot/feat-produto-codigo-barras-261208-1500@67f30d9e local/copilot/feat-sessoes-usuario-261209-1728@5d0533ff
local/copilot/feat-tarefas-transicao-validada-261208-1700@dc59178b local/copilot/feat-todo-fixme-mfa-sw-rb261208@c59307f7
local/copilot/feat-triagem-quantidades-rb100-261208-1900@a1dc9d84 local/copilot/fix-backfill-tenant-nulo-261209-0010@8152c76d
local/copilot/fix-consolidar-reorder-duplicata-261209-0124@665d56d8 local/copilot/fix-dep-audit-unzipper-261208-0900@ebbedec4
local/copilot/fix-f051-reorder-check-261207-2100@02ad31c2 local/copilot/fix-f231b-botoes-mortos-261208-1800@f7ddbcba
local/copilot/fix-invariant-tenant-nullable-261210-1130@ede0e18a local/copilot/fix-logger-mascara-pii-261208-1900@d3047247
local/copilot/fix-movimentacao-filtros-salvos-261209-0400@295e93b3 local/copilot/fix-ordem-backfill-tenant-261209-0056@e713fcda
local/copilot/fix-pendencias-migrations-261208-2140@81a60313 local/copilot/fix-pendencias-restantes-261209-0450@83dd216b
local/copilot/fix-resumo-previsao-261208-0800@e9ccc9c8 local/copilot/fix-size-limit-entry-261208-1312@dcea337a
local/copilot/fix-truncate-authenticated-261207-0510@bc787629 local/copilot/infra-diag-tenant-nulos-261208-2330@5d28408c
local/copilot/infra-probe-fk-perfis-261208-1242@8a8482c6 resgata-malha-eventos-261217-1110@9105cac2
B:
110@f6cee6aa 117@ad98a65d 119@f540bc01 122@8e07f01e 127@b4e81685 129@55925bdd 134@571551f9 136@9cac1d66 142@589816bb 144@67a515b8 145@589816bb
157@6b14e910 161@8cba2976 164@671a05e2 165@41c1ae95 166@448d0aa0 167@a5296a1e 168@b5bd5c05 169@286a4f54 174@77eba8f6 175@26c04cae 176@36fc00e7
177@1032ebc6 181@7e5bb4fa 182@cbf12d78 184@a999ab5e 185@5d3985d9 186@4e080c45 189@c3396b45 190@8ef82f3c 191@075323bb 192@01a043ec 193@da68caec
194@4c4e3b4e 195@90dd2bc4 196@37c71fee 197@357e7032 198@fac7b10d 199@9cd5cea2 200@59a0f24d 201@42cd235e 203@b9c728c3 204@14163ea2 205@9ff2c2a5
206@607eff39 207@3773be25 208@6fe57ba6 209@1f88782a 210@61f8fb40 214@839040f0 215@ebe6d11c 216@0b300b2f 217@cfd09745 218@f97d6dfe 227@c0a46840
228@8e02d45e 229@2ffcd6ca 230@7efb7491 231@b18cebb9 232@7f86ebd6 233@c716a3ed 234@8997e927 235@66b2b36a 236@b92bb7d8 237@719dfc00 238@4d8cb029
239@51d8a097 241@6436ec7a 242@0f80b793 243@a389366c 244@5a3abd9a 246@0dba0684 247@7df12613 248@a3272578 249@aa07c088 250@d0f204b1 251@c29e6849
252@9d890a8b 253@a6b623b3 254@12b83332 256@ef33c5c6 257@342417cf 258@f3b4455d 259@2395f8fd 260@03ddeb1c 261@0bc4cfdf 262@66192651 264@8c4b3ed9
265@2a076491 266@862393a5 267@65f59b7a 269@b39131ff 270@4769d174 273@be3c8323 274@3d023a30 275@ea1acaad 276@1b945f55 277@1a22b566 278@f0854c0f
279@76ea19bd 280@24365efd 281@e8141165 282@22303b08 283@39fb46a1 284@2cf1792e 285@869cdaa7 286@cb9f1db7 287@5aa94efd 288@730dda0c 289@ae4a67eb
29@b3b22414 290@8b61ee6d 291@719246e3 292@29f3325e 293@65f76f35 294@aab4507b 295@cf682476 296@c6904089 297@4ee0d363 298@f9bbfcae 299@c241120b
300@426ce0a9 301@81bd55d7 302@e47f0c61 303@8549fd17 304@7681b4c6 305@c800d86a 306@9b7cbe58 307@31b6a803 308@bf9800a3 310@8c7998bd 311@5a1e1fce
312@af34b47f 313@ebbe1912 314@c8d647f0 315@d38bfe81 316@132523a6 317@a08eacf1 319@ac53a917 320@796ba5ce 321@a0d17232 322@09fd5674 323@c08823ae
324@ecd06d5b 326@932bb352 327@7184cd8b 328@e847607a 33@57dd2f2a 330@81894117 331@3be00fcd 332@c9cb9f1e 333@0da42409 334@0d04f442 335@3cb0ed2c
336@ce0fcc0d 337@4cd522e9 338@6400cb7c 339@f28fd902 34@7251b3b6 340@c0ddb8f7 341@d1d7497a 342@f4eb52b5 343@dcd214f4 344@056a22e7 345@b7f0789a
346@77259243 347@d4b3345d 348@2929b363 349@6248a3fc 350@0d09271f 351@d7f6dda7 352@94abbf13 353@da2d3c72 354@aeec99a8 355@be80d33c 356@571b1907
357@d52ccb2d 358@23475318 359@3f84e392 360@3f5013e8 362@1abe7345 363@2af0837f 373@3eb95b4d 375@79024ea8 376@c3caef6e 377@923b0edd 378@81d7d520
379@407de58f 380@7be75fcb 381@06cbd47a 382@27767236 383@9ee65abe 384@3c323d68 390@8fa6ab86 392@fe776feb 393@3377a119 394@a0b0b392 397@b3bd6974
399@8d303591 401@4deec318 402@b32af683 404@fb8537df 405@9de50458 406@28040bee 407@2763d5ad 409@4b83258c 413m@ad0b22f1 414m@505be350 416m@17cc1d9b
417m@2d068cb2 418m@a6f8fdaf 420m@f8763c2a 424m@db4eb2c3 425m@12e600ee 427m@90ae0fec 431m@0902f8dc 433@8ce9d90f 449@60981769 455@b72ba8f3 457@be58cd1f
50@464075d0 51@3462dc5a 52@ce409f4a 53@3c9dea26 54@81dacd90 55@7667f919 56@15366bb5 57@3f53ab99 60@765ae93d 61@9dd2643d 62@b7e643cc 63@113ed50b
64@1a022ccc 65@0ad1b5be 72@27f97d72 73@70eb42d1 74@d940d4b2 75@6247df60 76@d78f2dd2 79@a9ee1d77 80@02ae5304
S:
094d660a 0ba8adbd 0d3ea102 15b147fd 1613d92e 1c98874d 1d17fa53 212a4a38 235e6b88 2e8424f8 315610c0 361022ba 395e41fd 3f2deb72 4cf88d09 564967dc
6818b215 6a61c0a0 6b4a1b2b 6d6d4502 6de286a2 7385d16f 7a42e2dc 8165e563 8638a6fd 8805a4cf 8c2cc17b 97c65cda 9d61ce99 9ed6fc65 a653b894 a6986c83
a752b7e7 ab71a7ad ae56b81b b3221c44 b4a122f1 b6988d1d b7b6cec2 c1c121d0 c24c285f c96e5716 d17f3bc9 d37def01 d59f360b d906d347 d9c3e49e dc4114cb
e67eef22 e9efdd45 f4a0008f f4c4736c f9467b77 fa66baf1
K:
artifacts/pr107-rebase/repo/heads/claude/fix-size-limit-261118-2305@625aeba7 estoki-main/head@e279b4e6
estoki-main/heads/claude/fix-auth-role-failopen-261114-1243@e279b4e6 estoki-main/heads/claude/fix-e2e-deterministic-mock-261113-2218@61df11b0
estoki-main/heads/claude/fix-schema-cadastros-261113-1921@31bb2da0 estoki-main/heads/claude/fix-vercel-spa-rewrites-261113-2045@d91f83d5
estoki-main/heads/claude/fix-vitest-prosemirror-261113-2040@a697d4d2 estoki-main/heads/claude/infra-cd-log-oculto-261114-1312@525111f8
W:
artifacts/pr107-rebase/repo/heads/claude/fix-size-limit-261118-2305@625aeba7 estoki-main/head@e279b4e6
estoki-main/heads/claude/fix-auth-role-failopen-261114-1243@e279b4e6 estoki-main/heads/claude/fix-e2e-deterministic-mock-261113-2218@61df11b0
estoki-main/heads/claude/fix-schema-cadastros-261113-1921@31bb2da0 estoki-main/heads/claude/fix-vercel-spa-rewrites-261113-2045@d91f83d5
estoki-main/heads/claude/fix-vitest-prosemirror-261113-2040@a697d4d2 estoki-main/heads/claude/infra-cd-log-oculto-261114-1312@525111f8
T:
estoki-dep/completo@04946d6b estoki-dep/head@f6cee6aa estoki-dep3/completo@f2df2be5 estoki-dep3/head@7667f919 estoki-dep4/completo@5ab83815
estoki-dep4/head@ad98a65d estoki-dependabot-test/completo@8cef29ff estoki-full-audit/completo@9ba14521
estoki-full-audit/heads/claude/fix-node-runtime-261118-1343@ad98a65d estoki-full-audit/heads/dependabot/npm_and_yarn/testing-36352a709b@f6cee6aa
estoki-merge-check/completo@fa963159 estoki-merge-check/head@40a5da6a estoki-merge-check/heads/claude/fix-npm-ci-legacy-peer-deps-261111-1129@d78f2dd2
estoki-merge-check/heads/m76@835a0a5f estoki-pr75-work/completo@9eb5b0fc estoki-pr75-work/heads/claude/fix-automacao-75-261111-1600@6247df60
estoki-pr75-work/heads/claude/fix-npm-ci-legacy-peer-deps-261111-1129@39940117 estoki-pr75-work/sujo@a7e21cb3 estoki-v2-diag/head@d78f2dd2
estoki-v2-diag/heads/claude/fix-npm-ci-legacy-peer-deps-261111-1129@d78f2dd2
P:
Estoki_V2/heads/claude/chore-f407-auth-morto-261207-0330@8962ff19 Estoki_V2/heads/claude/chore-f407-auth-morto-resgate-261207-2100@ffd857f2
Estoki_V2/heads/claude/fix-f229-f232-residuais-261206-1650@1b612936 Estoki_V2/heads/claude/infra-f340-typecheck-edge-261206-2010@89af9a2f
Estoki_V2/heads/claude_pink/wonderful-knuth-g5edfb@91a6d415 Estoki_V2/heads/copilot/chore-achados-crons-migrations-261207-0420@70430959
Estoki_V2/heads/copilot/chore-paginas-orfas-261207-1330@3cd93f5e Estoki_V2/heads/copilot/feat-estorno-trocas-261207-0400@67d836b2
Estoki_V2/heads/copilot/feat-etapa112-papel-rotas-261207-0610@45134a7d Estoki_V2/heads/copilot/feat-flags-de-ambiente-261207-1145@c2787d24
Estoki_V2/heads/copilot/feat-liga-qualitypage-261207-0530@5dadef44 Estoki_V2/heads/copilot/feat-seletor-filial-261207-0700@a680f026
Estoki_V2/heads/copilot/fix-f051-reorder-check-261207-2100@02ad31c2 Estoki_V2/heads/copilot/fix-f231b-botoes-mortos-261208-1800@f7ddbcba
Estoki_V2/heads/copilot/fix-toggle-push-efeito-261207-0915@a9796fa0 Estoki_V2/heads/copilot/fix-truncate-authenticated-261207-0510@20d70956
Estoki_V2/heads/rebase-tmp-cobrancas@cc9a93be
```

### G. Sobra só artefato gerado (254)

```text
claude/feat-aceite-de-compras-e-quantidade-261228-2350@9f60a962 claude/feat-ocorrencia-quantidade-real-261228-1720@74799ca2
copilot/fila-206-261226-1816@19adaaa4 resgate/20261223/f124-NAO-COMMITADO-ea80bbb@ea80bbb7 resgate/20261223/f562-NAO-COMMITADO-3b1622f@3b1622f0
D:
feat-webhook-replay-261214-1741@1d11c4e1 fix-e048-cors-webhook-261224-1640@b9a86939 fix-i18n-triagem-inicio-261217-0725+@1dd32e6a
B:
heads/contexto@671737ff 240@a50b13b2 403@345bdb05 412m@3693b6e3 421m@140860cb 432m@59ef2bd1
S:
00b5ad3a 00f1c329 0293cf1d 03c1dc20 048105b6 04cbb78e 04d5bf19 05eafe7a 0665f103 08101d31 0a6f4125 0b1976a5 0cbb0dfb 0da8a95d 0dda1425 10dbb23b
11f58c3a 12c7f168 14edb0e8 15de7e6b 175281fa 175801ae 18f494d5 191d6e41 1978d60f 1b5bfebf 1bc8da10 1be4f85f 1eb7f7fe 215dcb1f 228a031f 228b7804
228d82c1 23cde16e 27aa03c5 291d610f 2a99d423 2b82c648 2b9c5f0a 2d55539c 2e4bc9dd 2e975c85 2ea17d8e 2efd2325 2f556d96 2f7e9f2b 3276fc67 34ea409b
35975cfe 387e9b94 389a5726 3ca24e1a 3cc54b38 3e3d4bfd 3ef65f83 42ff09cd 43a90520 45c2e4d5 46155637 472811ba 47401d50 48e2bf31 49e0da51 4b53ce5e
4c2bdea0 4c888783 5140912c 51e5afe3 526d5031 52f00680 52f046f0 55eb8c27 578fd65c 59b25b3a 5ad2de53 5ad99b78 5c370e61 5d012838 5e003c6a 5ef322af
606222d3 617d7959 62fc1663 63936632 65571e28 67e4ec4c 69325cc4 6a2e2187 6a9743ec 6b2de941 6de5789c 715c5381 721537f4 7267da14 72eec645 75bf2793
75d06370 774e0f25 775761a8 7793fa72 77a37616 77e58d8b 78465107 7899f5a0 78f58b71 7a3c5c6e 7afac0c2 7b10008a 80930b89 80e5edfb 82083971 8262bcdb
8425afc9 8509adb7 86dac4a8 8752ae0a 8868f870 89956eef 89d36b0d 8d324cb4 8e77d687 8fcfb1dd 8ff98b5e 9085c7a7 90b22699 9133b0f0 91a88579 926b4683
92a74d20 942fb5a3 9444bd1a 9494f810 959a4873 965e3186 9910f649 9b49ad54 9bade119 9c24f79d 9c778580 9cfb0c7b 9db58046 9db6f954 a02d76e5 a26f253f
a38827b3 a392ebf5 a3c507d7 a4e5f5a0 a4e70dad a598ce7e a5bc63a2 a5d4b3da a71877a6 a74f6784 a7aeb4ad a7d8492d a87afe49 a8a707f4 aa1e4b60 ab1821b5
abc211ff ad469087 ad6890c3 aeb01034 af2dfeee b0ae9c09 b14d52f2 b1fa7fe5 b21f8859 b58e82d3 b6b85b83 b729e640 b867a341 b880679e b9280c9c b9dc44cb
bbf93afb bdac40b6 bf356a8d bf41d89c c1d950ff c23033e1 c2499cb0 c5a9cb28 c68bd3fe c6bd4f17 c88280c5 c8f20f77 c9165ab4 c9832c82 c9b87f01 c9d24682
cb5fec27 cbaf6102 cd019278 d0422d17 d2605de0 d2c4f22a d2fb948e d465ddea d481621d d48d4303 d53d4d37 d5e1aa3b d5f925b3 db04415a dbe2c5ad dc5f3193
dd495e44 dd4b0d44 e0c9062c e1217bad e5d1feca e63d48e1 e68a31d6 e68ed7f7 e7569afc e764cae4 e7b80772 e84def77 e8b134e7 e8b252f0 ea791883 ec117f79
ec437f2b ec8ff237 f38eea85 f517dd9b f66202f2 f7f30c3f fbf7b0e7 fcdef5c0 fddd0937 ff38d4f3
K:
artifacts/pr107-rebase/repo/completo@18772834
W:
artifacts/pr107-rebase/repo/completo@a50e3f47
T:
estoki-dep2/completo@a6f2d157
P:
Estoki_V2/heads/copilot/fix-cobrancas-baseline-261207-0900@35e57d55 _tmp/copilot/mergesim/head@f66471b9
```

### R. Sobra revisada à mão (evidência na seção seguinte) (103)

```text
arquivo/stash/2026-12-14/Estoki_V2-0@f0391762 claude/chore-remove-codigo-morto-261226-1606@1a205197
claude/feat-chegada-do-material-261227-0132@8db81d64 claude/feat-ocorrencia-quantidade-real-261227-1825@2179d37d
claude/feat-pessoas-tarefas-0231-261227-0103@74f9dd51 claude/fix-mestres-data-de-alteracao-261227-1625@6ae03de4 copilot/fila-206-261226-1713@58bf7f7a
resgate/20261223/estoki-main-refs-stash-01fe52b@01fe52b8 resgate/20261223/estoki-main-stash-0--01fe52b@01fe52b8
resgate/20261223/stash0-01fe52b@01fe52b8 resgate/20261228/f313-edges@99179635 resgate/20261228/ocorrencia-qtd@693c9f58
D:
copilot/feat-vigia-dominio-api-261226-1500@3ef576ea feat-codigo-onda-unico-261214-1442@b200a095 feat-metricas-webhooks-261225-0245@e07e6d64
feat-vigia-dominio-api-261217-1200+@932e6807 fix-posicoes-confirmacao-lote-261225-0230@1f2d6ebb fix-vigia-dominio-real-261216-1400@b12b2d42
local/claude/chore-f417-toast-unico-261207-0300@c879fa8d local/claude/feat-triagem-quantidades-261206-2345@5402f208
local/claude/webhooks-retomada-261211-0931@58b14977 local/copilot/feat-botoes-inertes-261207-1130@6741654b
local/copilot/feat-todo-fixme-mfa-sw-261207-0800@efe2926f
B:
263@cb1d25d8 318@46accc91 395@b8959156 396@37c6491c 415m@e18fdd40 419m@042722b4 422m@c5d87679 426m@1ab2bd83 430m@a9d1bd04
S:
00c85474 0138c7d2 01cfbba5 0461ad32 067ca50e 0aaef894 0cc0c0fa 0e3264dd 142b20ce 175e68ea 1b3d2305 1dab3fef 28de5d6a 2a39d4d5 2d5e13f0 2fd175cf
33489d97 350089f3 48a6b904 4e0f0780 4ed68a6e 5886ad46 5a9ea944 6330a591 6a8c53a0 6f289974 6fd2c235 725c3fcb 7262e0ff 75b70015 75f05aaa 78bc0a29
7dc455a0 8ba388b4 90b83220 9107c174 915ac0d4 927f4a8d 989ae192 998d31b3 9be5a98d a43c75a3 aad2e3e3 ad08a28b b05d1be5 bf5cc2f5 c007c418 c583eefb
cacba30e cb576cd7 cb7574f7 d9dd3556 d9deb25b e1b3ce11 e6a583e6 e7992dc6 f721bf50 fb62dea9
K:
estoki-main/completo@aa0b6db9 estoki-main/stash@01fe52b8
W:
estoki-main/completo@5fb87ceb estoki-main/stash@01fe52b8
T:
pr107-rebase/repo/completo@0c5e3862 pr107-rebase/repo/sujo@f97a0191
P:
Estoki_V2/heads/claude/chore-f417-toast-unico-261207-0300@c879fa8d Estoki_V2/heads/claude/feat-sync-mestres-singu-dp-261206-1520@e2363585
Estoki_V2/heads/claude/feat-triagem-quantidades-261206-2345@5402f208 Estoki_V2/heads/copilot/feat-botoes-inertes-261207-1130@6741654b
Estoki_V2/heads/copilot/feat-todo-fixme-mfa-sw-261207-0800@efe2926f Estoki_V2/heads/rebase-tmp-triagem@0821cd34
```

## Evidência das revisadas à mão

- `.github/workflows/vigia-vercel-pausa.yml:86-105`, `scripts/vigia-vercel/dominios.py` (ac751c62a, c607b0605): `D:claude/feat-vigia-dominio-api-261217-1200 D:feat-vigia-dominio-api-261217-1200 D:copilot/feat-vigia-dominio-api-261226-1500 D:fix-vigia-dominio-real-261216-1400`
- `20261224152000_CONS_ondas_separacao_codigo_por_tenant.sql:61`, aplicada no banco: `D:feat-codigo-onda-unico-261214-1442`
- `supabase/functions/metrics/index.ts:198-213`: `D:feat-metricas-webhooks-261225-0245`
- `src/pages/Posicoes.tsx:518-534`: `D:fix-posicoes-confirmacao-lote-261225-0230`
- `src/hooks/use-toast.ts:2`: `D:local/claude/chore-f417-toast-unico-261207-0300 P:Estoki_V2/heads/claude/chore-f417-toast-unico-261207-0300`
- `supabase/migrations/00000000000000_baseline_public.sql:15994-15996`: `D:local/claude/feat-triagem-quantidades-261206-2345 P:Estoki_V2/heads/claude/feat-triagem-quantidades-261206-2345 P:Estoki_V2/heads/rebase-tmp-triagem`
- `scripts/rls-audit.mjs:83`, `supabase/functions/stripe-webhook/index.ts:3`: `D:local/claude/webhooks-retomada-261211-0931`
- `src/pages/Romaneios.tsx:231,669-698`, `useTarefas.ts:115` (b05fda15c, #790): `D:local/copilot/feat-botoes-inertes-261207-1130 P:Estoki_V2/heads/copilot/feat-botoes-inertes-261207-1130`
- `src/lib/filaOfflineIdb.ts:56`, `useOfflineCache.ts:12-32`: `D:local/copilot/feat-todo-fixme-mfa-sw-261207-0800 P:Estoki_V2/heads/copilot/feat-todo-fixme-mfa-sw-261207-0800`
- migrations em `supabase/migrations/_history/` e no ledger do banco (20261124120000, 20261126140000, 20261126150000, 20261130120000): `B:318 S:1b3d2305 S:2fd175cf`
- `.github/workflows/migrations-producao.yml`: `B:395`
- `supabase/migrations/00000000000000_baseline_public.sql:708`, `scripts/db-audit/aplicar-pendentes.mjs:765`: `B:396`
- só quebra de linha e formatação de markdown: `B:415m B:419m B:422m B:426m B:430m S:5a9ea944 S:75f05aaa S:c007c418 S:d9dd3556`
- obsoleto: `allowScripts` do `package.json` cita versões que não estão no lock: `K:estoki-main/stash W:estoki-main/stash resgate/20261223/estoki-main-refs-stash-01fe52b resgate/20261223/estoki-main-stash-0--01fe52b resgate/20261223/stash0-01fe52b`
- obsoleto: o arquivo só tem o texto PLACEHOLDER; a `main` tem o documento completo: `S:00c85474 S:0138c7d2 S:142b20ce S:175e68ea S:2d5e13f0 S:33489d97 S:350089f3 S:4ed68a6e S:6fd2c235 S:75b70015 S:78bc0a29 S:9be5a98d S:a43c75a3 S:cb576cd7 S:cb7574f7 S:e1b3ce11`
- `docs/estado/auditoria-funcionalidades/qa/qa-achados-de-qa-edges-schema.md:11` (7f135a5e2, #358): `S:01cfbba5`
- obsoleto: workflow e migrations temporários de diagnóstico, fora do ledger: `S:0461ad32 S:6f289974 S:9107c174 S:927f4a8d`
- `supabase/functions/merge-pdfs/index.ts:99,150` (fa22314e2, #373): `S:067ca50e S:0aaef894 S:4e0f0780 S:7262e0ff S:7dc455a0 S:90b83220 S:989ae192`
- obsoleto: arquivo com erro de sintaxe ou codificação quebrada; versão íntegra na `main`: `S:0e3264dd S:48a6b904 S:8ba388b4`
- `scripts/diag/probe-db.sh` da `main` tem as mesmas seções: `S:0cc0c0fa S:28de5d6a S:6a8c53a0 S:725c3fcb S:bf5cc2f5`
- `dryrun-migration.sh` da `main` tem o bloco KEEPERS: `S:1dab3fef`
- `.github/workflows/diag-producao.yml:151`, `scripts/diag/probe-fk-perfis.sh` (0308d395d, #785; 3bcbfb8ef, #409): `S:2a39d4d5 S:915ac0d4`
- `scripts/inventario/banco.sql:135-185`, `gerar-banco.mjs:124,143-165,391`: `S:5886ad46 S:6330a591 S:fb62dea9`
- `src/utils/role.ts:13`, `UsersPage.tsx:57,104` (cf35f8e52, #179): `S:998d31b3 S:e6a583e6`
- `movimentacaoService.ts:28-45,159`: `S:aad2e3e3`
- `tests/e2e/a11y-private.spec.ts:103`; specs reescritos (261d4c5e8, #1512): `S:ad08a28b S:b05d1be5`
- `WarehouseDetailPage.tsx:69-93` (411501381, #230): `S:c583eefb`
- obsoleto: versão final do mesmo trabalho é 5542bcbd4 (#81): `S:cacba30e`
- `RecebimentoPage.tsx:94` (94450dd28, #277): `S:d9deb25b`
- `graphify-local.mjs:3-842` (504eb1202, #75): `S:e7992dc6`
- 50bad1a4e (#134) refez; `OperationalMonitorPage` segue na `main`: `S:f721bf50`
- `comprasService.ts:96,143`, `inventoryService.ts:185`: `arquivo/stash/2026-12-14/Estoki_V2-0`
- `supabase/functions/mestres-sync/index.ts:21-27,726` (98491ef51, #1527): `P:Estoki_V2/heads/claude/feat-sync-mestres-singu-dp-261206-1520 claude/fix-mestres-data-de-alteracao-261227-1625`
- c0fbab21e (#1506), c92fe40b5 (#1514); `AcoesDaChegada.tsx:50-104`; migrations no ledger: `claude/feat-chegada-do-material-261227-0132`
- `src/services/quantidadeDaOcorrencia.ts`; 20270105260000 no ledger: `claude/feat-ocorrencia-quantidade-real-261227-1825 resgate/20261228/ocorrencia-qtd`
- `20270105190000` na `main` (#1521, #1572); sobra só rótulo e README: `claude/feat-pessoas-tarefas-0231-261227-0103`
- removidos de propósito: a64725c3a (#1513), `docs/garimpo/apagados-pr-1475.md`: `copilot/fila-206-261226-1713`
- `supabase/functions/_shared/integration-log.ts:113-139` (#1384), `_shared/schemas.ts:1507`, `shipping-track-webhook/index.ts:107-175` (#1461): `resgate/20261228/f313-edges`
- lixo de execução (`*.log`, sondas `.cjs`), ignorado no `.gitignore`: `K:estoki-main/completo W:estoki-main/completo T:pr107-rebase/repo/completo T:pr107-rebase/repo/sujo`
- restaurados de propósito em a64725c3a (#1513), ou seja, a remoção foi desfeita: `claude/chore-remove-codigo-morto-261226-1606`
- `src/lib/queryClient.ts` segue em uso na `main`: `B:263`
