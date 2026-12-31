# Auditoria de branches, parte 2: trabalho parcial descartado

Continuação de [`auditoria-branches-261231.md`](auditoria-branches-261231.md). A pergunta aqui é outra: entre as 1.002 branches excluídas e os arquivos que a própria `main` apagou, havia trabalho de outro agente que ficou pela metade e merecia ser terminado?

## O que foi lido

| Material                                          | Quantidade | Resultado                                                                      |
| ------------------------------------------------- | ---------- | ------------------------------------------------------------------------------ |
| Linhas de código que nunca chegaram à `main`      | 2.273      | nenhuma função de produto perdida                                              |
| Pontas de branch com SQL (312 arquivos distintos) | 922        | nenhuma tabela ou função perdida; leituras de operador e supervisor derrubadas |
| Migrations arquivadas, conferidas uma a uma       | 28         | falta só a agenda `queue-process-5min`, que depende da função publicada        |
| Símbolos que sumiram da `main`                    | 61         | trocados por versão que funciona                                               |
| Arquivos que a `main` apagou                      | 366        | 28 tinham função que nenhuma tela viva cobria                                  |

Os 366 arquivos, por destino:

| Área                | Coberto por versão viva | Sem função própria (casca, simulado, reexport) | Função parcial a terminar |
| ------------------- | ----------------------- | ---------------------------------------------- | ------------------------- |
| Telas               | 35                      | 50                                             | 11                        |
| Formulários         | 57                      | 42                                             | 9                         |
| Funções de servidor | 25                      | 25                                             | 2                         |
| Lógica e hooks      | 45                      | 59                                             | 6                         |

Nas funções de servidor que continuam vivas, a comparação com versões antigas achou mais quatro perdas. Nenhuma branch precisou ser recriada: o que faltava foi refeito sobre o código atual.

## Terminado

| Trabalho parcial de origem                                                                | O que ficou pronto                                                                    | PR                                                                                                                                  |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `AuditLogs`                                                                               | filtro por ação e entidade; exportação respeita o filtro                              | [#1633](https://github.com/adm01-debug/Estoki_V2/pull/1633)                                                                         |
| Leitura perdida em `_history/20261127090000` e afins                                      | operador volta a ler tarefas, posições, saldo e conserto; supervisor, metas e alertas | [#1634](https://github.com/adm01-debug/Estoki_V2/pull/1634)                                                                         |
| `CEPInput`, `CNPJInput`, `CPFInput`, `PhoneInput`                                         | endereço pelo CEP e máscaras em clientes e armazéns                                   | [#1635](https://github.com/adm01-debug/Estoki_V2/pull/1635)                                                                         |
| `PasswordInput`, `DateRangePicker`, `userSchema`, `waveFormSchema`, `receivingFormSchema` | mostrar senha, período válido, e-mail, código da onda e chave da NF-e conferidos      | [#1636](https://github.com/adm01-debug/Estoki_V2/pull/1636)                                                                         |
| `DataImporter` antigo, `batch-import`                                                     | prévia, modelo de planilha e ajuste de estoque por planilha                           | [#1637](https://github.com/adm01-debug/Estoki_V2/pull/1637)                                                                         |
| `TriagemCard`, `TriagemTimer`                                                             | barra de aprovados e cor do cronômetro na triagem                                     | [#1639](https://github.com/adm01-debug/Estoki_V2/pull/1639)                                                                         |
| `PosicaoCard`, `BinGrid`, `WarehouseMap`, `CycleCountCard`, `ProductCard`                 | ocupação em peso, última contagem e validade próxima                                  | [#1640](https://github.com/adm01-debug/Estoki_V2/pull/1640)                                                                         |
| `receive-purchase-order`                                                                  | compra fecha quando tudo chega; item reconhecido pelo código                          | [#1641](https://github.com/adm01-debug/Estoki_V2/pull/1641)                                                                         |
| `useLeadTime`                                                                             | prazo real de cada fornecedor                                                         | [#1642](https://github.com/adm01-debug/Estoki_V2/pull/1642)                                                                         |
| `usePickingOptimization`                                                                  | tempo previsto da rota                                                                | [#1643](https://github.com/adm01-debug/Estoki_V2/pull/1643)                                                                         |
| `send-sms`, `send-whatsapp`                                                               | envio real volta a existir; só liga quando houver conta de provedor nos secrets       | [#1645](https://github.com/adm01-debug/Estoki_V2/pull/1645)                                                                         |
| `cycleCountFormSchema` (`blindCount`)                                                     | contagem cega no ciclo de inventário                                                  | [#1647](https://github.com/adm01-debug/Estoki_V2/pull/1647)                                                                         |
| `EstoqueToolbar`                                                                          | filtros salvos e planilha de contagem em `/estoque`                                   | branch `claude/feat-estoque-filtros-e-contagem-261231-1610`, depende da [#1637](https://github.com/adm01-debug/Estoki_V2/pull/1637) |

A [#1638](https://github.com/adm01-debug/Estoki_V2/pull/1638) abre espaço no limite de tamanho da primeira tela para esses textos.

O estado de cada PR está no próprio link. A [#1634](https://github.com/adm01-debug/Estoki_V2/pull/1634) muda regra de acesso no banco e espera o dono.

Na mesma leitura apareceu um defeito novo: desde `5fd8a4acb` (29/12) a tabela `feature_flags` era lida com ordenação por uma coluna que não existe, e ligar ou desligar uma função em Admin não valia no app. Corrigido na [#1646](https://github.com/adm01-debug/Estoki_V2/pull/1646).

Para achar outros casos assim, 990 consultas do app e das funções foram comparadas com as colunas de `src/integrations/supabase/types.ts`. Sobraram três:

- `reports` lia `lotes.valor_unitario`, que não existe, e o valor do estoque saía zero. Ao seguir quem usa essa função, apareceu um defeito maior: o relatório agendado, criado em `d1c1757f1` (04/12), nunca mostrou dados, porque o e-mail não entendia a resposta de nenhum dos 13 relatórios. Corrigido na [#1649](https://github.com/adm01-debug/Estoki_V2/pull/1649);
- `audit-log` pedia `profiles.full_name`, que não existe, e respondia sem o nome da pessoa: [#1648](https://github.com/adm01-debug/Estoki_V2/pull/1648). Nenhuma tela chama;
- `wave-optimize` com `order_ids` lê colunas inexistentes: a tela usa `picking-optimize`, que cobre o caso. Não foi religado porque usa `service_role` sem filtrar por tenant.

## Não terminado, por motivo

**Nunca funcionou e ninguém usa:** liga e desliga de função por usuário ou percentual (`checkOverride`, em `config/feature-flags.tsx`). O arquivo não era importado por nenhuma tela, e hoje só uma chave é lida no app.

**Arquivo em PR aberta de outro agente.** Mexer agora criaria conflito com o trabalho dele:

- romaneio: entregar tudo de uma vez, filtro de parcial e cancelado, motivo do cancelamento, reagendar e telefone com máscara ([#1516](https://github.com/adm01-debug/Estoki_V2/pull/1516));
- triagem: aprovar com ressalva ([#1600](https://github.com/adm01-debug/Estoki_V2/pull/1600));
- chaves dos indicadores 360: emitir e revogar ([#1579](https://github.com/adm01-debug/Estoki_V2/pull/1579));
- `preco_custo`: há três correções concorrentes ([#1579](https://github.com/adm01-debug/Estoki_V2/pull/1579), [#1610](https://github.com/adm01-debug/Estoki_V2/pull/1610), [#1613](https://github.com/adm01-debug/Estoki_V2/pull/1613)); só uma deve entrar.

**Decisão do dono**, por custo, arquitetura, banco ou segurança:

- contratar provedor de SMS e WhatsApp: o código de envio está na [#1645](https://github.com/adm01-debug/Estoki_V2/pull/1645) e fica parado sem a conta;
- assinatura paga (`create-subscription`): nunca teve tela;
- permissões finas de `/admin/roles`: são gravadas, mas nada as consulta; hoje só o papel vale;
- `webhook-handler` aceitar sistema externo: a trava de sessão de `f1249f54b` foi registrada como intencional em `webhooks_com_contrato_test.ts:88`;
- estoque de segurança pela variação do prazo: mudaria a sugestão de compra;
- foto do produto: exige coluna nova;
- avisos em `/notificacoes`: a página abre para o operador, mas o banco só mostra `alertas_historico` a supervisor e admin;
- zerar o cronômetro da triagem;
- conferência de senha vazada;
- agenda `queue-process-5min` e publicação da função que ela chama.

## Como restaurar

O código de origem continua no histórico. Para arquivo apagado: `git log --diff-filter=D -- <caminho>` dá o commit e `git show <commit>^:<caminho>` mostra o conteúdo. Para branch, vale o procedimento da parte 1.
