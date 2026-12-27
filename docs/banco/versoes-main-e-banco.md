# Versões: `main` e banco

Medido em 27/12/2026 às 14h20, só leitura. A `main` tem 443 migrations; o registro do banco, 502.

| Situação                                         | Quantas                                                |
| ------------------------------------------------ | ------------------------------------------------------ |
| Na pasta ativa e no banco                        | 90                                                     |
| Na pasta ativa, esperando a vez                  | 2                                                      |
| Histórico (`_history`) e no banco                | 313                                                    |
| Preservadas em `_archived`, não aplicar          | 38, das quais 2 já estão no banco com o próprio número |
| Só no banco (`docs/banco/aplicadas-sem-arquivo`) | 97                                                     |

`scripts/ci/migrations-preservadas.mjs` recusa, em toda PR, a volta de qualquer preservada ou de versão que só
existe no banco.

## Esperando a vez

| Migration                                     | Depois de quê                                                                                       |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `20270105150000_LOTE6_aviso_no_navegador`     | Chaves do aviso no servidor. Aplicar e, em seguida, publicar `push-subscribe` e `notification-push` |
| `20270105160000_LOTE7_envio_ligado_ao_pedido` | Aplicar e, em seguida, publicar `create-shipment` e `shipping-label`. Nenhuma tela usa hoje         |

## Na `main` e fora do banco

"Já coberta" foi conferido objeto por objeto: tudo o que o arquivo cria existe no banco ou entra pela migration
indicada. As cobertas pela `20270105150000` e pela `20270105160000` entram quando elas forem aplicadas.

| Migration                                                      | Destino       | Por qual                           | Por quê                                                                                                                                                                                            |
| -------------------------------------------------------------- | ------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20240115000001_notifications`                                 | Nunca aplicar | `00000000000000`                   | Projeto antigo: cria tabela que o sistema não usa. Quem faz o papel é `notificacoes`.                                                                                                              |
| `20240115000002_audit_logs`                                    | Nunca aplicar | `00000000000000`                   | Projeto antigo: cria tabela que o sistema não usa. Quem faz o papel é `audit_log`.                                                                                                                 |
| `20240115000003_inventory_counts`                              | Nunca aplicar | `00000000000000`                   | Projeto antigo: cria tabela que o sistema não usa. Quem faz o papel são `inventario_ciclos` e `inventario_contagens`; a regra dela deixaria qualquer pessoa ler as contagens de todas as unidades. |
| `20241231000000_saved_filters`                                 | Nunca aplicar | `00000000000000`                   | A tabela existe, com outras regras. Rodar de novo poria quatro regras sem separação por unidade.                                                                                                   |
| `20241231000001_entity_versions`                               | Nunca aplicar | `00000000000000`                   | A tabela existe, com outras regras. Rodar de novo deixaria qualquer pessoa ler o histórico de todas as unidades.                                                                                   |
| `20261223090000_RLS_push_subscriptions_isolamento_tenant`      | Já coberta    | `20270105150000`                   | Regra de unidade da tabela do aviso no navegador; entra junto com ela.                                                                                                                             |
| `20261223100000_F081_credenciais_integracao`                   | Já coberta    | `20270105140000`                   | Os 7 objetos estão no banco. As 2 funções foram corrigidas: a chave vem do cofre e só o servidor lê o segredo.                                                                                     |
| `20261226095000_F565_shipments_colunas_e_orders_envio`         | Já coberta    | `20270105160000`                   | Colunas do envio; entram quando a 20270105160000 for aplicada. A trava de situação do original não entra: conflita com as telas.                                                                   |
| `20261226101000_F564_notificacoes_dono_e_broadcast_por_tenant` | Já coberta    | `20270105170000`                   | A chave e o índice estão no banco. A chave recusa apagar a pessoa em vez de apagar os avisos dela. A regra de leitura do original não entrou: `tenant_isolation` já separa os avisos por unidade.  |
| `20261226110000_F313_move_stock_saldo_todos_eventos`           | Já coberta    | `20270105120000`                   | `move_stock` está no banco, corrigida: ajuste para mais baixava o lote.                                                                                                                            |
| `20261227090000_INTEG_promo_eventos_01930`                     | Nunca aplicar | `20261230100000`, `20270104110000` | Barramento 0.19.30. Os 38 objetos já estão no banco, em versão mais nova; rodar voltaria 3 funções.                                                                                                |
| `20261227095000_INTEG_promo_eventos_01931`                     | Nunca aplicar | `20261230100000`, `20270104110000` | Barramento 0.19.31. Os 36 objetos já estão no banco, em versão mais nova; rodar voltaria 3 funções.                                                                                                |
| `20261228090000_F268_historico_reposicao`                      | Já coberta    | `20270105110000`                   | Os 12 objetos estão no banco. A função de decisão foi corrigida: a rodada diária parava.                                                                                                           |
| `20261228090000_INTEG_promo_acessos`                           | Nunca aplicar | `20270105190000`                   | Pessoas e papéis do kit 0.19.31. A versão atual do kit vem na 20270105190000 (PR #1500).                                                                                                           |
| `20261228100000_INTEG_promo_tarefas_kit`                       | Nunca aplicar | `20270105190000`                   | Tarefas do kit 0.19.31. A versão atual do kit vem na 20270105190000 (PR #1500).                                                                                                                    |
| `20261229110000_F564_notificacoes_user_id_fk_e_policy`         | Nunca aplicar | `20270105170000`                   | Cópia da 20261226101000.                                                                                                                                                                           |
| `20261229130000_F178_cron_daily_agendada`                      | Nunca aplicar | —                                  | Agendaria `cron-daily`, que não está publicada. `reorder-check-daily` e `stock-alert-daily` já fazem o mesmo.                                                                                      |
| `20261229150000_F178_queue_process_agendada`                   | Nunca aplicar | —                                  | Agendaria `queue-process` a cada 5 minutos, e ela não está publicada: erro 404 em toda rodada. Ao publicar a função, criar migration nova.                                                         |
| `20261229180000_F561_fk_colunas_id_orfaos`                     | Já coberta    | `20270105170000`                   | 16 das 17 chaves nasceram no lote 8; `reorder_suggestions.product_id` já tinha a sua. O original apagava 8 vínculos.                                                                               |
| `20261229190000_F291_nfe_item_fracionado_e_conferencia`        | Já coberta    | `20270105100000`                   | `import_nfe` está no banco com o mesmo corpo.                                                                                                                                                      |
| `20261230110000_F132_lotes_quantidade_conferida`               | Já coberta    | `20270105100000`                   | A coluna, a regra e o índice estão no banco, iguais.                                                                                                                                               |
| `20270102120000_F291_lote_entra_e_saldo_na_conferencia`        | Já coberta    | `20270105100000`                   | `concluir_conferencia_lote` está no banco, corrigida: com a tela atual, nada entrava no estoque.                                                                                                   |
| `20270102120001_F291_import_nfe_lote_previsto`                 | Nunca aplicar | `20270105100000`                   | Faria o lote da nota nascer `aguardando`, e nenhuma tela o tira daí.                                                                                                                               |
| `20270103100000_F242_indices_colunas_quentes`                  | Já coberta    | `20270105170000`                   | Os 3 índices estão no banco, iguais.                                                                                                                                                               |
| `20270103130000_promo_eventos_outbox_inbox`                    | Nunca aplicar | `20261230100000`, `20270104110000` | Cópia do barramento 0.20.7. Os 37 objetos já estão no banco; rodar voltaria uma função.                                                                                                            |
| `20270104100000_F563_updated_at_triggers_faltantes`            | Nunca aplicar | `20261229140000`                   | As 16 tabelas já têm o gatilho, com outro nome; ficariam em dobro.                                                                                                                                 |
| `20270104120000_INTEG_acesso_sem_chave_do_chefe`               | Nunca aplicar | `20270105190000`                   | Tira uma chave que só as duas do kit antigo criam. Sem elas, não faz nada; a 20270105190000 já nasce sem a chave.                                                                                  |

## As outras preservadas

Não aparecem numa comparação só de números: o número já é de outra migration no banco, ou o nome é do formato
antigo.

| Migration                                                   | Destino       | Por qual         | Por quê                                                                                                                                                               |
| ----------------------------------------------------------- | ------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20240115_notifications`                                    | Nunca aplicar | `00000000000000` | Projeto antigo: cria tabela que o sistema não usa. Quem faz o papel é `notificacoes`.                                                                                 |
| `20240116_audit_logs`                                       | Nunca aplicar | `00000000000000` | Projeto antigo: cria tabela que o sistema não usa. Quem faz o papel é `audit_log`.                                                                                    |
| `20240117_inventory_count`                                  | Nunca aplicar | `00000000000000` | Projeto antigo: cria tabela que o sistema não usa. Quem faz o papel são `inventario_ciclos` e `inventario_contagens`.                                                 |
| `20240118_stock_reservations`                               | Nunca aplicar | —                | Projeto antigo: cria tabela que o sistema não usa. Depende de `stock_balances`, que não existe.                                                                       |
| `20240119_import_logs`                                      | Nunca aplicar | —                | Projeto antigo: cria tabela que o sistema não usa. Nenhuma tela ou função lê `import_logs`.                                                                           |
| `20261222100000_CRON_push_subscriptions_e_canal_push`       | Já coberta    | `20270105150000` | Tabela do aviso no navegador; entra quando a 20270105150000 for aplicada.                                                                                             |
| `20261226090000_F365_tenant_restrictivo_pagamentos_membros` | Já coberta    | `20270105130000` | As 2 regras estão no banco, iguais.                                                                                                                                   |
| `20261226100000_F365b_auditoria_trigger_tenant_id`          | Já coberta    | `20270105130000` | A função está no banco com o mesmo corpo.                                                                                                                             |
| `20261229220000_conquistas_definicoes_leitura_autenticada`  | Aplicada      | `20270105130000` | Aplicada em 27/12/2026 com este número, por outra frente. A 20270105130000 repete a mesma regra.                                                                      |
| `20261230100000_ABC1_giro_mensal_pipeline`                  | Já coberta    | `20270105180000` | As 2 funções e a rotina estão no banco. Corrigida: o original zeraria o giro de 15 produtos.                                                                          |
| `20261230120000_SEC_movimentacao_produto_exige_papel`       | Aplicada      | `20270105120000` | Aplicada em 27/12/2026 com este número, por outra frente. A 20270105120000 a refez, exigindo papel também na movimentação com lote; rodar esta de novo desfaria isso. |
