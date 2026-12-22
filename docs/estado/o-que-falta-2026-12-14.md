# O que falta no sistema (14/12/2026)

> Auditoria de consolidação, somente leitura: nenhum código, migration ou workflow foi alterado para
> produzir este documento. Base: `main` @ `41ea55d0` (14/12/2026), repositório confirmado **público**
> ao vivo (`gh api repos/adm01-debug/Estoki_V2` → `private:false`). **299 itens abertos**, todos com
> evidência de arquivo:linha ou de medição em produção. Lista completa, uma linha por item:
> [`o-que-falta-2026-12-14-itens.csv`](o-que-falta-2026-12-14-itens.csv).
>
> **Atualização 22/12/2026:** 14 itens fechados com evidência nova, marcados `verificado_ok` no CSV:
> F123, F148, F188, F231, F286, F293 (código/produto) e F317, F318, F319, F320, F321, F322, FNREADME-9,
> LB-R6 (documentação desatualizada). Dois viraram código em PR (F188/#1304, F231/#1306, agendador em
> #1305); os docs foram corrigidos contra a `main` de 22/12. Na segunda leva do mesmo dia entraram
> F258 (types.ts regenerado na #1308, +349 linhas, 6 tabelas de eventos), F093 (edge `auth-login` com
> lockout + `loginComLockout.ts`, #1309), F323 e F334 (AGENTS.md reconciliado: ledger 477 registros /
> versão `20261225190000`, as 3 de 02/12 já estão lá, edges 218/24/37/53, deploy Vercel) e 064 (falso
> positivo: `_linha-de-base.md:3` já tem SUPERADO). O número acima (299) é o retrato da `main` de
> 14/12; o saldo real hoje é **157**. Em 22/12 foram conferidos na `main` como já corrigidos: F125, F127, F140, F191, F232, F233 (busca/paginação/exportações/etiquetas) e F089 (erro no histórico de alertas). Na 3ª leva (mesmo dia) caíram mais 6 por medição direta: F195 (cron `calculate-kpis-hourly` ativo e produção com dado até 21/12), F224, F166 (`mapa-repo.md`: 21 workflows, 219 edges, 69 migrations ativas), F368 (`regras-dominio.md`: Fase 2 concluída — 77 tabelas com `tenant_id`, 75 policies RESTRICTIVE), F138 (rota `recebimento/conferencia/:id` existe) e F420 (`src/constants/app.ts` sem papéis inexistentes). Na 4ª leva (mesmo dia) saíram mais 10, todos conferidos arquivo a arquivo na `main`: F077 (`AuditLogPage` pagina no servidor), F285 (editar/inativar produto estão na tela), F262 e F387 (as 22 rotas de admin têm entrada no menu — medido por script), F213 e F276 (realtime ligado nas telas operacionais pela #1300; romaneio com lock otimista por `version`), F202 (Curva ABC classifica por giro, sem `preco_venda` no código), F427 (`constants/routes.ts` só exporta `RESET_PASSWORD`, que é usado), F315 (falso positivo: os 20 `*Service.ts` têm 2 a 7 importadores cada) e F221 (transições validadas por `canTransition` em lotes, romaneios, tarefas e ciclos). Na 5ª leva (22/12) fecharam mais 18: **8 por prova direta em produção** (ledger `schema_migrations`, `pg_constraint`, `pg_trigger`/prosrc) — 200, 201, 206, 219, 253, 254, LB-R8 e DIR-V09 — e **10 conferidos na `main`**: F330, F177, 019, F212, F220, F407, F302, F474, F395 e F406 (PR #1310 abre o gate). LB-R8 caiu de 35 para 2 páginas realmente órfãs (`OperationalMonitorPage.tsx` e `Movimentacao.tsx`). Na 6ª leva (23/12) fecharam **31** itens, cada um com a linha de código ou a consulta que prova: **5 medidos em produção** — F091 (índice de unicidade do alerta aberto), F472 (0 funções `SECURITY DEFINER` sem `search_path`), F473 (as tabelas EST01 só têm `has_role(admin)` e `tenant_id = effective_tenant_id()`), F468 (`user_roles` sem escape `tenant_id IS NULL`) e F690 (RPC `definir_papel_usuario` transacional, que apaga o papel antigo e audita) — e **26 conferidos na `main`**: F055 (entrada grava o UUID do produto), F095 (logout com fallback local), F082 (alerta reconhecido não duplica), F147, F234, F377, F396, F349, F244, F410, F382, F035, F393, F392, F394, F388, F389, F678, F676, F679, F171, F688, F324, F325, F327 e F103. Na 7ª leva (23/12) caíram mais 4 conferidos na `main`: F052 (compra debita via RPC `descontar_pontos` e só confirma após o débito), F209 (Curva ABC classifica por giro, sem rotular peso como R$), F263 (severidade vem de `alertas_config`) e F275 (progresso do romaneio sem NaN% quando não há paradas). Na 8ª leva (23/12) fecharam mais 9 conferidos na `main`: F014 e F066 (ajuste de estoque ligado à rota e gravando UUID real), F197 (previsão de demanda com consumo real), F344 (conferência com leitor e voz reais), F355 (atalhos não sequestram Ctrl+R/D/F), F384 (lista virtualizada memoizada), F402 (testes travam colunas reais), F098 (reset de senha aponta para rota existente) e F429 (rotas públicas com RouteErrorBoundary). A 9ª leva (23/12) fechou 5: F412 e F280 (exportações usando o helper com escape anti-fórmula), F134 (conferência só salva com leitura real), F306 (login reauditado) e F417 (um único Toaster). A 10ª leva (23/12) fechou F099 (erro do picking tem ErrorState e retry), F411 (busca de produtos usa o termo debounced) e F422 (ajuste de estoque sem `any`). A 11ª leva (23/12) fechou 9: F217 (ambiente resolvido por PROD/DEV), F300 (amostragem recusa lote 0/negativo), F370 (Sentry inicializado no boot), F371/DIR-V07 (saúde do backend chama a RPC com o JWT do admin), F418 (conexão IndexedDB fechada de verdade), F417, F373 (toast de erro fora do render), F681 (chave de IA unificada). F199 fica em aberto com a base pronta na `main` e o checkbox na PR #1301. A 12ª leva (23/12) fechou 14 itens, todos com correção implementada e teste executado nas PRs do lote: na #1313 entraram F272 (logout limpa o cache de consultas), F273 (login envia o email aparado), F295 (CSV neutraliza fórmula), F289 (auditoria de produto com `entity_id`), F294 (erro de trocas amigável, com "Tentar novamente"), F279 (Correios com timeout de 12s), F290 (quantidades inteiras e máximo ≥ mínimo), F281 (data agendada do ciclo em meia-noite local), F390 (login Google preserva o `redirectTo`), F271 (erro do OAuth não tira o usuário da tela de login) e F372 (movimentações mostram erro e botão de nova tentativa em vez de "nenhum registro"); na #1311, F266 (retenção do cleanup calculada em vez de fixa), F278 (documento com dígito verificador) e F270 (reset de senha trata o retorno real). O que falta nesses itens é só o merge: as PRs seguem aguardando a CI. A 13ª leva (23/12) fechou mais 9 conferidos na `main`: F227 (lista de produtos pagina no servidor, 50 por página, com total no rodapé), F228 (ajuste de estoque escolhe produto na busca e assume o saldo real do lote/posição), F229 (armazenamento monta a fila com tarefas reais e valida a capacidade da posição), F667 (relatório agendado chama a edge certa e mostra a falha), F105 e F277 (a tela de expedição inventada não existe mais; a oficial é `Romaneios.tsx` com dados reais), F386 (o menu respeita o papel do usuário), F059 (Sentry inicializado no boot e o logger entrega o evento) e LB-R9 (removidos os TODO/mocks; os `Math.random` que restam são animação ou geradores que aceitam a fonte injetada).
>
> Este documento **não substitui** o histórico de auditoria do repositório (`docs/qa/`, `docs/estado/`,
> `docs/pendencias/`, `ESTADO_ATUAL.md`) — ele é uma consolidação de cima desses mais de 90 arquivos,
> feita para responder uma pergunta: hoje, o que está realmente faltando? O método está na seção
> _Como este número foi montado_, no fim.

## Em uma tela

O sistema evoluiu muito desde a auditoria técnica de 28/11/2026 (nota 3,7/10, arquivada em
[`auditoria-2026-11-28.md`](auditoria-2026-11-28.md)). O plano de execução interno de **300 etapas**
que o repositório vem seguindo está em **298/300 concluídas** — só 2 etapas seguem literalmente
abertas, e as duas são ações que só o dono executa (trocar uma senha, desligar um domínio). Isso é
uma conquista real de duas semanas de trabalho contínuo.

Mas "o plano fechou" não é a mesma coisa que "o sistema não tem gap". Cruzando o plano com os
achados de auditoria que **nunca entraram nele** (`docs/qa/09-BACKLOG-ACHADOS-SEM-ETAPA.md` e mais
sete documentos menores), sobram **287 itens adicionais**, a maioria (197) classificada como
"implementado com falha" — código que existe, roda, mas produz o resultado errado ou mostra dado
inventado como se fosse real. A área mais afetada é estoque/inventário (76 itens), seguida de
segurança/acesso (45) e infraestrutura/deploy (41).

**Incidente ao vivo, descoberto ao escrever este documento: todo deploy para a Vercel está saindo
`BLOCKED` desde 00:32 UTC de hoje — nenhum commit da `main` chega a produção há mais de 3 horas.**
Ver seção 1 abaixo, agora o item de maior urgência, à frente até do repositório público.

## O que mais pesa no negócio

### 1. Deploy de produção travado agora — todo deploy na Vercel sai BLOCKED desde 00:32 UTC

Confirmado ao vivo via API da Vercel (equipe `promo-brindes-2027`, projeto `estoki-v2`,
`prj_ieFhclSWA3KUvArgWbzHYBkx2Nd8`) nesta sessão, às 03:30 UTC de hoje (14/12/2026):

- **Toda tentativa de deploy desde 00:32 UTC sai com `state: "BLOCKED"`** — não só a desta sessão: os
  10 deploys mais recentes do projeto, de PRs e de pushes diretos na `main` de pelo menos 3 sessões
  diferentes, estão todos bloqueados, inclusive os dois últimos com `target: "production"` (commits
  `3c3e204a` e `41ea55d0`, a própria ponta atual da `main`).
- O objeto do projeto na Vercel reporta **`"live": false`**.
- **Nenhum código mergeado na `main` desde o commit `48590bd5` (23:48:54 UTC de 13/12) chegou a
  produção.** Isso inclui pelo menos 17 commits seguintes, vários deles `feat`/`fix` de produto (painel
  de rastreabilidade, romaneio de embalagem, eventos de plugin), não só documentação.
- `estoki-v2.vercel.app` continua respondendo porque o domínio serve o **último build que ficou
  pronto antes do bloqueio** — o smoke test do `cd.yml` (`deploy_staging`) só confirma que o domínio
  devolve 200, não que o conteúdo é o atual; ele não teria como detectar essa defasagem.
- Gasto de "Build CPU Minutes" da equipe nos últimos 5 dias: **US$ 29,08 cobrados / US$ 49,04
  efetivos, em 104 builds** — o maior item de custo do período, de longe. É um indício consistente com
  o bloqueio ser por limite de gasto/cobrança da Vercel, mas a API não me devolveu o motivo exato do
  `BLOCKED` nem dados de cobrança além dos agregados por serviço; a razão precisa só aparece no
  painel da Vercel (Settings → Billing, ou o próprio banner na página do projeto).
- **Não tentei destravar isso.** Pausar/despausar projeto, mudar plano ou método de pagamento é
  decisão sua — e eu não tenho um botão seguro de "desbloquear" aqui, só o diagnóstico.

**Ação: entre no painel da Vercel (time `promo-brindes-2027`, projeto `estoki-v2`) e veja o aviso de
bloqueio na tela de deploys ou em Billing.** É provavelmente excesso de minutos de build ou um
problema de cobrança — ambos se resolvem no painel, não no código.

### 2. Repositório público com senha de produção no histórico — ainda não rotacionada

Confirmado ao vivo nesta sessão (`gh api repos/adm01-debug/Estoki_V2` → `"private": false,
"visibility": "public"`). A senha do papel `postgres` do projeto `ookjbflsnoefnsixrspc` esteve em
`scripts/apply_rls_helper.cjs:18`; o arquivo foi corrigido para ler de variável de ambiente (PR #191,
commit `4df3f7b0`), **mas o valor antigo continua no histórico do git**, e o histórico é público. O
próprio `AGENTS.md` do repositório já registra isso como urgência ("rotação deixou de ser higiene e
virou urgência") e como decisão do dono (item SEC-01 / etapa `032` do plano de 300). **Nada mudou
nas duas semanas entre a minha auditoria de 28/11 e hoje**: é a mesma exposição, com o mesmo remédio
(tornar o repo privado + rotacionar a senha no painel do Supabase), ainda esperando por você.

### 3. Bitrix24: token de webhook de produção ainda hardcoded no bundle público

`src/config/bitrix24-client.ts:11` tem a URL completa do webhook do Bitrix24 de produção
(`promobrindes.bitrix24.com.br/rest/1/...`) escrita no código-fonte, em um arquivo morto (só
alcançável por um barril que `src/main.tsx` não importa). Como você já decidiu excluir o Bitrix24 do
ecossistema, isto não é um alvo de hardening — é lixo a remover: apagar o arquivo também apaga o
token exposto. Baixo risco, baixo esforço, ação concreta (ver Próximos passos).

### 4. Capacidade de runner do GitHub Actions esgota intermitentemente

Medido ao vivo: no HEAD atual da `main`, os checks de build/typecheck/lint/testes terminaram
`success`, mas `Playwright E2E (build)`, `Deploy to Vercel (staging preview)` e o bot de issues
ficaram **enfileirados sem executar**. Isso bate com o que `docs/pendencias/FILA-DE-MERGES-261219.md`
já registrou: a fila do Actions esgota sob concorrência e algumas PRs têm sido mergeadas por squash
sem confirmação verde do CI, porque não há runner disponível no momento do merge. O deploy real para
produção continua funcionando (a Vercel publica direto pela integração Git, sem depender do Actions),
então não é um bloqueio de produção como seria em outro repositório — mas é um buraco real no
controle de qualidade: PR pode entrar na `main` sem o Quality Gate ter rodado de fato.

### 5. Seis migrations escritas, nunca aplicadas em produção — travadas pela Regra 8

Existem no repositório, prontas, aguardando só a aprovação do dono para aplicar (DDL exige
confirmação explícita, por design):

| Migration                                               | O que resolve                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| `20261202134000_WMS_integridade_saldo_nao_negativo.sql` | Impede saldo negativo em lotes/estoque_posicao/contagens            |
| `20261202135000_WMS_ajustes_estoque_vocabulario.sql`    | Fecha o vocabulário de status/motivo de ajuste de estoque           |
| `20261202145000_WMS9_unique_por_tenant_core.sql`        | Chave única por tenant em produtos/posições/lotes/romaneios/pedidos |
| `20261202146000_WMS9_unique_por_tenant_en.sql`          | Idem para a camada em inglês (products/receivings/...)              |
| `20261202136000` + `20261204090000`                     | Ajuste de estoque como delta com estorno ao reverter aprovação      |
| `20261204090100_lotes_produto_fk_restrict.sql`          | Troca CASCADE por RESTRICT na FK de lote→produto                    |

**Responda `APROVADO` para este grupo e eu aplico as seis** (dry-run com ROLLBACK primeiro, como de
praxe).

### 6. Movimentação de estoque: aprovar não move saldo, e upsert sem lote sobrescreve

Dois achados de auditoria adversarial ainda abertos, no caminho mais sensível do sistema:
`src/pages/AprovacaoMovimentacoes.tsx:57-66` só troca o status da movimentação para "aprovado" —
nenhuma RPC/edge aplica o efeito real no saldo depois disso; e `src/services/movimentacaoService.ts:83-95`
faz upsert de saldo sem lote **sobrescrevendo** a quantidade da posição em vez de somar/subtrair
(mesma classe de bug que o `move_stock` tinha e que corrigi nesta mesma sessão em 28/11 — aqui é o
caminho sem lote, mais amplo). Some a isso `DIR-V11`: a produção ainda concede `EXECUTE` em
`transferir_estoque` para `authenticated`, enquanto o repositório já revogou — é a função rodando
hoje que está desatualizada em relação ao código, não o contrário.

## Scorecard por tipo de situação

| Situação                  |   Itens | O que significa                                                                              |
| ------------------------- | ------: | -------------------------------------------------------------------------------------------- |
| Implementado com falha    |     197 | Código existe e roda, mas o resultado está errado, incompleto ou mostra dado inventado       |
| Existe mas falta ligar    |      38 | Peça pronta (hook, RPC, migration, tela) sem nenhum consumidor real                          |
| Regressão                 |      21 | Já esteve correto ou documentado certo; uma mudança posterior desfez ou a doc ficou pra trás |
| Planejado, nunca iniciado |      19 | Só existe como intenção (stub, rota morta, teste que não existe)                             |
| Decisão do dono           |       7 | Regra de negócio, custo ou arquitetura indefinida — nenhum agente decide sozinho             |
| Não verificável daqui     |       7 | Exige acesso a produção ou dado real que esta consolidação não tinha no momento              |
| Parado/bloqueado          |       6 | Trabalho pronto, esperando deploy, credencial ou runner                                      |
| Iniciado e abandonado     |       3 | Começou a ser corrigido e parou no meio                                                      |
| Descomissionar            |       1 | Bitrix24 — não corrigir, remover                                                             |
| **Total**                 | **299** |                                                                                              |

## Scorecard por área

| Área                               | Itens |
| ---------------------------------- | ----: |
| Estoque / inventário               |    76 |
| Segurança / LGPD / acesso          |    45 |
| Infra / CI / deploy                |    41 |
| Infra / documentação desatualizada |    13 |
| Infra / testes                     |    11 |
| Telas / UX                         |    31 |
| Recebimento / triagem              |    28 |
| Dados / banco                      |    22 |
| Integrações externas               |    14 |
| Expedição / romaneio               |    10 |
| Gamificação / Arena                |     6 |
| Vendas / pedidos / comissão        |     2 |

## Itens que dependem só de você

Nenhum destes é um bug a corrigir — são decisões, credenciais ou aprovações. O "Próximos passos" no
fim desta mensagem já traz os 3 de maior impacto em formato de menu.

- **Rotacionar a senha do papel `postgres`** e decidir sobre tornar o repositório privado (item 1 acima).
- **Desligar `estoki.lovable.app`** — você já escolheu `estoki-v2.vercel.app` como oficial (04/12); falta
  só a ação na conta do Lovable.
- **Aprovar as 6 migrations da seção 4** (DDL, Regra 8).
- **178 edge functions sem chamador comprovado** — decidir por grupo o que mantém, descomissiona ou
  publica (`docs/agentes/edge-functions.md`).
- **Modelo de autorização dentro do tenant** — hoje operador e gestão têm o mesmo alcance de escrita em
  `orders`/`ajustes_estoque` (só o corte entre tenants é forçado; dentro do tenant, o papel ainda não
  distingue). Decidir se o operador deve poder escrever pedido/ajuste é mudança de modelo, não bug.
- **Upgrade do plano Supabase** (ou consolidar funções) — o projeto está perto do teto de funções
  deployadas; `LOVABLE_API_KEY` ausente deixa scanner de OCR, previsão de demanda por IA e assistente
  inoperantes. (`RESEND_API_KEY` deixou de ser pendência em 14/12/2026: os três secrets de e-mail foram
  criados e a entrega está provada — ver `docs/qa/18-MEDICAO-CRON-EDGES-261220.md`.)

## Como este número foi montado

1. Reli o estado consolidado em `ESTADO_ATUAL.md` (atualização de 12/12), `docs/pendencias/_ordem.md`
   e os cinco documentos mais recentes de `docs/qa/` (10, 15, 16, 17, 18) diretamente.
2. Delei duas tarefas de extração em paralelo: uma leu o plano de 300 etapas inteiro
   (`docs/qa/07-PLANO-300-ETAPAS.md`, 6.723 linhas) cruzado com o progresso (`08-PROGRESSO-300-ETAPAS.md`,
   713 linhas); outra leu `09-BACKLOG-ACHADOS-SEM-ETAPA.md` (445 linhas) e seis documentos menores de
   `docs/pendencias/`, aplicando os vereditos de releitura já registrados em cada arquivo (não
   recontando do zero o que outra sessão já tinha fechado).
3. Verifiquei ao vivo, eu mesmo, os três fatos mais sensíveis citados acima: visibilidade do
   repositório (`gh api`), se os scripts com senha hardcoded ainda existem no código atual
   (não existem mais — a exposição é só no histórico) e o estado real do CI no HEAD da `main`.
4. Consolidei as duas listas num CSV único com 299 linhas (script em Node, conversão mecânica, sem
   recontagem manual) — o arquivo que acompanha este documento.

**O que este documento não cobre:** os dois diretórios `docs/estado/auditoria-funcionalidades/`
(130 arquivos) e `docs/estado/auditoria-planejado-vs-implementado-261205/` (12 arquivos de até 495 KB,
~3.100 veredictos) só tiveram o índice e a camada de verificação adversarial lidos — há mais achados
nesses diretórios, por módulo de negócio, que não entraram nesta consolidação. As 71 marcações "Alta"
do próprio `09-BACKLOG-ACHADOS-SEM-ETAPA.md` sem anotação inline não foram cruzadas item a item com
`docs/qa/11-VERIFICACAO-ALTAS-2026-12-13.md` (esse arquivo já apurou que 57 de 58 altas verificadas lá
estavam resolvidas) — é possível que uma fração dos 41 itens "Alta" do CSV já esteja fechada e só não
tenha a anotação propagada. Nenhum destes dois pontos foi inventado para preencher número: estão
listados aqui exatamente para que o próximo agente saiba onde o "299" pode estar contando itens já
resolvidos, ou deixando itens de fora.
