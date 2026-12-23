# O que falta no Estoki V2 — reauditoria item a item (medida em 14/12/2026, atualizada em 23/12/2026)

Esta pasta reconfere, **um por um**, os **2.214 itens** que estavam abertos na auditoria de 05/12/2026
(`docs/estado/auditoria-planejado-vs-implementado-261205/`, HEAD `a486f10`) contra o código do `main`
`41ea55d0` (13/12 23:13, horário de Brasília) e contra o estado de produção. Nada foi alterado no código,
no banco ou no deploy para produzir este documento.

Complementa, sem substituir, `docs/estado/o-que-falta-2026-12-14.md` (#1122). Aquele documento cruza 299
itens: o plano de 300 etapas, o backlog F e 7 pendências. Este cobre as **10 frentes inteiras** da auditoria
de 05/12: planos 300, 190 e 200, backlog F, pendências, módulos de negócio, transversais, varredura do código
e banco. Cada achado de "resolvido" passou por um verificador adversarial.

## Arquivos

| Arquivo                   | O que tem                                                                                                                                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `itens.csv`               | Os 2.214 itens, um por linha: situação em 05/12 e hoje, verificação adversarial, tipo, área, gravidade, se depende do dono, evidência `arquivo:linha` no HEAD `41ea55d0`, o que falta e commits posteriores que citam o item |
| `lacunas-verificadas.csv` | As 81 lacunas de maior peso, reconferidas em 5 frentes temáticas e, quando abertas, submetidas a um segundo agente que tentou derrubá-las, mais 10 lacunas novas achadas depois de 05/12                                     |
| `por-area/<area>.md`      | Os itens **abertos** de cada área, ordenados por gravidade, em tabela legível                                                                                                                                                |

## Resultado em uma frase

De 2.214 itens abertos em 05/12, **624 fecharam** (514 resolvidos, 110 obsoletos) e **1.590 continuam
abertos**. Desses, **436 dependem de decisão, credencial, custo ou aprovação de DDL do dono**, e **47 são
graves** (20 P0 de segurança e 27 P1 de coisa quebrada em produção). **5 itens regrediram** depois de 05/12.

## Por situação (itens abertos)

| Situação                                                | Itens     |
| ------------------------------------------------------- | --------- |
| Implementado com falha                                  | 458       |
| Existe, mas falta ligar de ponta a ponta                | 298       |
| Iniciado e abandonado                                   | 292       |
| Parado: depende de decisão, credencial ou custo do dono | 225       |
| Planejado e nunca iniciado                              | 211       |
| Não verificável daqui                                   | 64        |
| Regra de negócio indefinida (decisão do dono)           | 42        |
| **Total aberto**                                        | **1.590** |

## Por gravidade (itens abertos)

| Gravidade                                           | Itens |
| --------------------------------------------------- | ----- |
| P0 — segurança ou exposição                         | 20    |
| P1 — quebrado em produção (o usuário tenta e falha) | 27    |
| P2 — fluxo de negócio incompleto                    | 338   |
| P3 — acabamento ou melhoria                         | 1.205 |

## Por área (itens abertos)

| Área                                | Itens | Detalhe                                                                        |
| ----------------------------------- | ----- | ------------------------------------------------------------------------------ |
| Infra, CI, testes e deploy          | 256   | [por-area/infra-ci-testes-deploy.md](por-area/infra-ci-testes-deploy.md)       |
| Documentação                        | 180   | [por-area/documentacao.md](por-area/documentacao.md)                           |
| Segurança, LGPD e acesso            | 174   | [por-area/seguranca-lgpd-acesso.md](por-area/seguranca-lgpd-acesso.md)         |
| Telas, UX, navegação e idiomas      | 155   | [por-area/telas-ux-navegacao-i18n.md](por-area/telas-ux-navegacao-i18n.md)     |
| Integrações, API e webhooks         | 133   | [por-area/integracoes-api-webhooks.md](por-area/integracoes-api-webhooks.md)   |
| Dados e banco                       | 102   | [por-area/dados-banco.md](por-area/dados-banco.md)                             |
| Relatórios, painel e indicadores    | 85    | [por-area/relatorios-dashboard-kpis.md](por-area/relatorios-dashboard-kpis.md) |
| Expedição, entrega e frete          | 74    | [por-area/expedicao-entrega-frete.md](por-area/expedicao-entrega-frete.md)     |
| Alertas, notificações e e-mail      | 73    | [por-area/alertas-notificacoes.md](por-area/alertas-notificacoes.md)           |
| Estoque e movimentação              | 63    | [por-area/estoque-movimentacao.md](por-area/estoque-movimentacao.md)           |
| Outros                              | 51    | [por-area/outros.md](por-area/outros.md)                                       |
| Recebimento e NF-e                  | 45    | [por-area/recebimento-nfe.md](por-area/recebimento-nfe.md)                     |
| Celular, offline e leitor de código | 42    | [por-area/pwa-mobile-scanner.md](por-area/pwa-mobile-scanner.md)               |
| Separação (picking) e ondas         | 41    | [por-area/picking-ondas.md](por-area/picking-ondas.md)                         |
| Inteligência artificial             | 30    | [por-area/ia.md](por-area/ia.md)                                               |
| Triagem e qualidade                 | 29    | [por-area/triagem-qualidade.md](por-area/triagem-qualidade.md)                 |
| Inventário                          | 21    | [por-area/inventario.md](por-area/inventario.md)                               |
| Gamificação                         | 13    | [por-area/gamificacao.md](por-area/gamificacao.md)                             |
| Plugins e SDK                       | 12    | [por-area/plugins-sdk.md](por-area/plugins-sdk.md)                             |
| Trocas e devoluções                 | 11    | [por-area/trocas-devolucoes.md](por-area/trocas-devolucoes.md)                 |

## Por frente da auditoria de 05/12

| Frente                     | Itens     | Resolvido | Obsoleto | Parcial | Ainda falta | Com falha | Regressão | Não verif. | Abertos   |
| -------------------------- | --------- | --------- | -------- | ------- | ----------- | --------- | --------- | ---------- | --------- |
| A1 plano 300, onda 1       | 64        | 38        | 2        | 12      | 4           | 6         | 0         | 2          | 24        |
| A2 plano 300, ondas 2–8    | 65        | 45        | 1        | 15      | 2           | 2         | 0         | 0          | 19        |
| B1 plano 190               | 147       | 18        | 1        | 74      | 51          | 2         | 1         | 0          | 128       |
| B2 plano 200               | 87        | 6         | 0        | 31      | 45          | 5         | 0         | 0          | 81        |
| C1 backlog F               | 250       | 80        | 1        | 99      | 36          | 33        | 0         | 1          | 169       |
| C2 pendências e auditorias | 293       | 77        | 5        | 90      | 106         | 5         | 0         | 10         | 211       |
| D1 módulos de negócio      | 351       | 56        | 25       | 92      | 155         | 19        | 2         | 2          | 270       |
| D2 transversais            | 554       | 46        | 42       | 163     | 225         | 35        | 1         | 42         | 466       |
| E varredura do código      | 393       | 145       | 33       | 126     | 85          | 1         | 1         | 2          | 215       |
| F banco de produção        | 10        | 3         | 0        | 3       | 2           | 1         | 0         | 1          | 7         |
| **Total**                  | **2.214** | **514**   | **110**  | **705** | **711**     | **109**   | **5**     | **60**     | **1.590** |

## Atualização de 23/12/2026 — o que mudou depois da medição

- **Produção voltou ao ar.** Em 14/12 o projeto `estoki-v2` da Vercel respondia `503 DEPLOYMENT_PAUSED`.
  Em 23/12 o deploy de produção `dpl_39VrNYCeAp1UiLRswSLy2naFKAFT` está `READY` no commit `a248fedf`, e
  `estoki-v2.vercel.app` abre a tela de login. Os itens que pedem "destravar o deploy" (A2-300, D2 AG-8,
  D2 TST-M156) estão superados nesse ponto. A escolha formal de qual hospedagem é a oficial (Vercel ou
  Lovable) continua pendente.
- **181 commits entraram no `main` entre `41ea55d0` e `a248fedf`.** Em **118 itens abertos**, ao menos um
  desses commits cita o código do item (F###, E-###, U-### ou "etapa NNN"). Esses itens estão marcados na
  coluna `possivel_correcao_apos_14_12` do `itens.csv`. Exemplos: F265 (`stock-alert` olhava só 500 de
  20.860 produtos, #1335) e F292 (lista de recebimento cortada em 500, #1339). **A citação não prova a
  correção**: confira o commit antes de fechar o item.
- **A função de servidor `packing-start` em produção é a versão anterior à #1115.** Nenhum dos 7 deploys de
  funções entre 15/12 e 23/12 a incluiu (logs dos runs `49672949855` a `51214087777`). Ela responde
  `401 {"error":"sessao obrigatoria"}` sem login, então está publicada, mas sem a trava de supervisor e de
  empresa que a #1115 acrescentou.

## O que mais pesa no negócio

Lista deduplicada dos P0 e P1 abertos. "Dono" quer dizer que a solução exige decisão, credencial, custo ou
DDL em produção. Evidência completa nas linhas citadas do `itens.csv` e do `lacunas-verificadas.csv`.

### Segurança (P0) — depende do dono

1. **O repositório é público e a senha mestra do banco de produção continua legível no histórico do git.**
   Não há prova de que ela foi trocada. Qualquer pessoa pode copiar a senha e ler, alterar ou apagar estoque,
   pedidos e clientes (C2 AUD28-1, D2 AG-1/AG-2/AUTH-M28, A1-032, C2 INV#035).
2. **O endereço do gateway que dá acesso direto ao banco está versionado em `.mcp.json:4`**, com um trecho
   que funciona como chave, e `.claude/settings.json` liga esse servidor em qualquer cópia do repositório
   (C2 AUD28-1b).
3. **O token da Management API do Supabase foi exposto e não há prova de rotação** (C2 EA-PEND#3,
   ORDEM#15). Esse mesmo token hoje responde `401 Invalid access token`, o que também impede os agentes de
   ler o banco (F DB-14).
4. **Senhas de usuários de produção que estavam em scripts continuam no histórico público** (C1 F694).
   O webhook do Bitrix24 também ficou exposto (A1-086). O Bitrix24 será descomissionado, então o caminho é
   revogar o webhook, não endurecê-lo.
5. **Funções do banco com poder elevado (`SECURITY DEFINER`) ainda podem ser chamadas sem login:**
   `is_tenant_admin`, `is_tenant_member` e `default_tenant_id` (D2 AUTH-M42, AUTH-M58, AG-27, BD-M44,
   BD-M52). Corrigir exige migration aplicada pelo dono.
6. **Cabeçalhos de segurança do navegador incompletos.** O HSTS foi publicado depois (`893f3488`). Falta a CSP
   completa, porque a atual é uma `<meta>` com `'unsafe-inline' 'unsafe-eval'` (B1 E-187).

### Segurança (P1) — isolamento entre empresas

7. **A troca de papel de usuário (`definir_papel_usuario`) apaga e grava papéis sem filtrar empresa**
   (A1-016). Papéis continuam globais e não por empresa (C2 INV#239). Funções `SECURITY DEFINER` e funções de
   servidor com `service_role` contornam o isolamento (C2 INV#237, INV#238). O backfill deu papel `owner` a
   todos os usuários existentes (E V-outro-1). A maioria exige DDL do dono.
8. **6 funções de servidor sem nenhuma guarda de sessão** respondem com a chave pública, e as funções de
   escrita não conferem papel (C2 INV#014, INV#018, INV#015, INV#107, RES-R1). Isso **não** depende do
   dono: é código.

### Operação quebrada ou com dado errado (P1)

9. **Telas mostram números inventados como se fossem reais:**
   - o mapa de calor "Zonas de Pressão" e o botão "Sugestão IA" em `/estoque`;
   - os "insights de IA" do Dashboard;
   - a produtividade fixa no Perfil (12 triagens, 98,5%, 2h45);
   - o "Nível 14" e os 99,8% na Triagem;
   - 7 filiais inventadas no Hub.

   Fonte: `lacunas-verificadas.csv`, telas-ux-01/03/06/N01/N02/N03.

10. **Romaneio despachado nunca é finalizado como "Entregue" ou "Parcial" pela tela.** É uma regressão: a
    #633 removeu a `ShippingPage`, que era o único botão que fazia isso (D1-EXP-M24). A entrega também não
    tem comprovante (assinatura, foto, recebedor, motivo de recusa), e os itens do romaneio são gravados sem
    produto nem lote.
11. **O estoque baixa em dois pontos da cadeia, na separação e no despacho** (D1-RN-03, regressão). O dono
    precisa decidir qual é o ponto único da baixa.
12. **Itens de pedido (`order_items`) não têm política de escrita para o app** (D2 OUT-M29, C1 F474): o
    banco recusa gravar ou apagar itens pelo app. Corrigir exige DDL do dono.
13. **Um ajuste aprovado sem lote não altera estoque nenhum, mas fica registrado como corrigido** (C1
    F016). Corrigir exige DDL do dono.
14. **O inventário cíclico criado pela tela não gera contagens.** Só a função `cycle-count` gera, e ela não
    tem chamador (lacuna estoque-recebimento-04).
15. **No recebimento de até 100 unidades, o passo a passo trava no passo 2** e mostra um falso alerta de
    "volume não localizado" (C1 F135).
16. **O cálculo diário de indicadores não grava acuracidade de picking, taxa de aprovação na triagem nem
    volumes recebidos** (D1-DAS-M18, M20, M23).
17. **E-mails não saem.** Falta a chave do Resend e o remetente é o de teste, `onboarding@resend.dev`
    (D2 OUT-M43, backend-automacao-03). Exige o dono verificar o domínio no Resend.

### Fluxos de negócio incompletos mais visíveis (P2)

- Os cadastros de fornecedores, clientes e transportadoras (`mestres-sync`) **nunca sincronizaram**
  (backend-automacao-12, critico-03).
- A integração por eventos com Supply e Finance está instalada, mas sem tráfego (critico-02).
- O seletor de filial no topo não filtra estoque, lotes, inventário nem recebimento (critico-05).
- O giro mensal dos produtos nunca é calculado, e a curva ABC, o estoque de segurança e a previsão dependem
  dele (critico-04).
- A cotação de frete dos Correios é sempre simulada, por falta de credencial (critico-06).
- As fotos da triagem gravam um link que expira em 7 dias, então a evidência some (operacao-saida-07).
- O login ignora o link de destino e a busca global abre a lista, não o registro (telas-ux-10/11).
- Não há exportação nem anonimização de dados por titular (LGPD), não há política de privacidade nem termos,
  e a tela de login anuncia "SOC 2 Compliant" sem certificação (seguranca-deploy-10/11/12).

## Regressões (pioraram depois de 05/12)

| Item                               | O que regrediu                                                                                                                          |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| D1-EXP-M24                         | A #633 (`6b68367d`) removeu a `ShippingPage`, único botão que marcava o romaneio como `entregue`                                        |
| D1-RN-03                           | O despacho passou a chamar `move_stock` além da baixa que já existe em `concluir_tarefa_picking`: o estoque baixa duas vezes na cadeia  |
| B1 E-024                           | Entraram 6 novos `supabase.functions.invoke` diretos (NovoLoteDialog.tsx:87, UsersPage.tsx:206/290/314/336), contra o padrão `invokeFn` |
| D2 TST-M76                         | `scripts/migrations-todo-check.mjs` sai com código 1: falso positivo com a palavra "todo" (em português) numa migration de 14/12        |
| E V-rota-sem-destino-ou-quebrada-5 | `cfb3cf73` (#842) restaurou a CSP do `index.html` sem `cdn.jsdelivr.net`: o Swagger UI de `/admin/api` fica bloqueado                   |

## Decisões que só o dono pode tomar

São 436 itens abertos com `depende_do_dono = sim` (filtre o `itens.csv` por essa coluna). Agrupados:

1. **Segredos:** trocar a senha do Postgres, o token da Management API, o segmento do gateway MCP e as
   senhas que estiveram nos scripts, revogar o webhook do Bitrix24 e decidir se o repositório vira privado.
2. **DDL em produção:** revogar `anon` das 3 funções `SECURITY DEFINER`, filtrar empresa em
   `definir_papel_usuario`, decidir o papel por empresa, criar as políticas de escrita de `order_items` e
   corrigir o ajuste sem lote (F016).
3. **Regra de negócio** (42 itens com situação "regra indefinida"): ponto único da baixa de estoque, o que
   pode ser anonimizado pela LGPD e quais transições de estado o banco deve impor.
4. **Custo e infra:** domínio verificado no Resend, credenciais dos Correios e da IA, limite de funções do
   plano Supabase e escolha da hospedagem oficial.

## Método

1. **Universo.** Os itens com situação diferente de `IMPLEMENTADO` nas tabelas dos 10 arquivos de frente
   de `docs/estado/auditoria-planejado-vs-implementado-261205/`, extraídos por script: 2.214 linhas, cada
   uma com identificador estável `frente|id|linha`.
2. **Reconferência.** 37 lotes de 43 a 70 itens, cada um com um agente que leu o código no HEAD
   `41ea55d0` (grep, `git log -S`, `git log --grep`, leitura por trecho). Todo item saiu com situação, tipo,
   área, gravidade, dono e evidência `arquivo:linha` ou commit.
3. **Verificação adversarial.** Todo item que saiu como RESOLVIDO, OBSOLETO ou REGRESSÃO foi entregue, por
   frente, a outro agente instruído a derrubar a classificação. Foram 653 vereditos: 629 confirmados, 14
   parciais (situação corrigida para PARCIAL) e 10 refutados (situação corrigida conforme o verificador).
   A coluna `verificacao_adversarial` registra o resultado.
4. **Lacunas principais.** As 81 lacunas de maior peso (P0, P1 e P2 da auditoria de 05/12, mais as achadas
   no caminho) foram reconferidas por 5 agentes temáticos. Cada lacuna aberta foi entregue a um segundo
   agente adversarial. Um crítico de completude levantou mais 10 lacunas novas, posteriores a 05/12
   (`lacunas-verificadas.csv`, ids `critico-##`).
5. **Cruzamento com commits posteriores.** Os 181 commits entre `41ea55d0` e `a248fedf` foram varridos atrás
   dos códigos dos itens (coluna `possivel_correcao_apos_14_12`).

## Limites e o que não foi verificado

- **Leitura direta do banco de produção falhou.** O gateway `SUPABASE - ESTOKI V2` e a Management API
  respondem `401 Invalid access token`. Os itens de banco foram conferidos contra o
  `supabase/migrations/00000000000000_baseline_public.sql` (pg_dump de produção de 12/12, #983) e contra
  `inventario/estado/banco.json` (medido em 13/12, #1119), não contra o banco ao vivo.
- **64 itens ficaram como "não verificável daqui"**, porque dependem de painel ou credencial que a sessão
  não tem: painel do Supabase Auth, do Resend ou da Vercel, ou rotação de senha.
- **A medição foi feita no HEAD `41ea55d0`.** O que entrou depois só foi cruzado pelo código citado no
  commit, não foi reconferido item a item.
- A gravidade e a área foram atribuídas por cada agente seguindo a mesma régua (P0 segurança, P1 quebrado
  em produção, P2 fluxo incompleto, P3 acabamento). Pode haver variação de critério entre lotes.
- Os itens de mesmo defeito vindos de fontes diferentes não foram fundidos: o mesmo problema pode aparecer
  no plano 300, no backlog F e na varredura. Os números medem a cobertura dos planos, não defeitos únicos.
- A seção "O que mais pesa" deduplica à mão os P0 e P1.
