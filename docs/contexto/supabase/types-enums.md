# Tipos customizados (enums, domains, composites)

| tipo | kind | valores / definição | usado em |
|---|---|---|---|
| public.app_role | enum | operador, supervisor, admin | public.convites_usuario.role, public.role_permissions.role, public.user_roles.role |
| public.motivo_td | enum | defeito, cor_errada, tamanho_errado, quantidade_errada, produto_errado, avaria_transporte, desistencia, outro | public.trocas_devolucoes.motivo |
| public.order_status | enum | pendente, em_separacao, embalagem, aguardando_transporte, enviado, cancelado | public.orders.status |
| public.prioridade_tarefa | enum | baixa, media, alta, urgente | public.ondas_separacao.prioridade, public.tarefas.prioridade |
| public.severidade_alerta | enum | info, aviso, critico, urgente | public.alertas_config.severidade, public.alertas_historico.severidade, public.mv_alertas_severidade.severidade |
| public.status_alerta | enum | ativo, reconhecido, resolvido, ignorado | public.alertas_historico.status, public.mv_alertas_severidade.status |
| public.status_ciclo_inventario | enum | agendado, em_andamento, concluido, cancelado | public.inventario_ciclos.status |
| public.status_contagem | enum | pendente, em_andamento, concluido, divergencia | public.inventario_contagens.status |
| public.status_entrega | enum | pendente, em_rota, entregue, recusado, parcial, reagendado | public.comprovantes_entrega.status |
| public.status_onda | enum | pendente, em_andamento, concluida, cancelada | public.ondas_separacao.status |
| public.status_posicao | enum | livre, ocupado, reservado, bloqueado | public.posicoes_estoque.status |
| public.status_recebimento | enum | aguardando, em_transito, recebido, em_conferencia, conferido, divergencia, cancelado, quarentena | public.lotes.status |
| public.status_registro_td | enum | aberto, em_analise, aprovado, recusado, em_transito, recebido, finalizado | public.trocas_devolucoes.status |
| public.status_romaneio | enum | rascunho, confirmado, em_transito, entregue, parcial, cancelado | public.romaneios.status |
| public.status_tarefa | enum | pendente, atribuida, em_andamento, concluida, bloqueada, cancelada, atrasada | public.tarefas.status |
| public.tipo_alerta | enum | estoque_minimo, estoque_maximo, ponto_pedido, posicao_ociosa, vencimento_proximo, gargalo_triagem, divergencia_inventario, item_sem_movimentacao, webhook, sistema | public.alertas_config.tipo, public.alertas_historico.tipo, public.mv_alertas_severidade.tipo |
| public.tipo_evento_rastreamento | enum | recebimento_nf, conferencia, triagem_inicio, triagem_fim, armazenamento, reserva, separacao, conferencia_expedicao, carregamento, saida_transporte, entrega, devolucao, ajuste_estoque, perda_confirmada | public.rastreamento_historico.tipo_evento |
| public.tipo_evento_rastreamento_v2 | enum | recebimento_entrada, triagem_conferencia, armazenamento_pallet, saida_para_gravacao, retorno_da_gravacao, saida_para_manuseio, retorno_do_manuseio, setor_conserto_entrada, setor_conserto_saida, expedicao_saida_conferencia, expedicao_saida_liberado, devolucao_fornecedor, perda_confirmada |  |
| public.tipo_posicao | enum | porta_palete, box | public.posicoes_estoque.tipo |
| public.tipo_registro_td | enum | troca, devolucao | public.trocas_devolucoes.tipo |
| public.tipo_tarefa | enum | separacao, armazenagem, transferencia, inventario, expedicao, recebimento, triagem, manutencao | public.tarefas.tipo |
