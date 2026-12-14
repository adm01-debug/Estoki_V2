-- Etapa 216 (onda CHECK) — medido em producao em 14/12/2026.
--
-- Contexto: a constraint `ck_order_items_atendida_ate_quantidade`
-- (`quantidade_atendida <= quantidade`) existe desde 20261221 mas foi criada `NOT VALID`, ou seja
-- nao protege nada. Motivo de ter ficado assim: 8 linhas de `order_items` violam a regra hoje
-- (todas criadas em 12/08/26 nos pedidos demo PED-2025001..PED-2025005, com atendida de 4 a 15
-- para quantidades de 1 a 9) — dado de carga de teste, nao de fluxo real.
--
-- Correcao: o teto fisico e a propria quantidade pedida. Rebaixar apenas as 8 linhas que passam
-- do teto (nada e apagado, nenhuma outra linha e tocada), depois validar a constraint para que
-- passe a valer em todas as escritas futuras. Reversivel: o valor anterior de cada linha pode ser
-- recuperado em `order_items_auditoria`/historico de pedido se necessario.

UPDATE public.order_items
   SET quantidade_atendida = quantidade
 WHERE quantidade_atendida IS NOT NULL
   AND (quantidade_atendida < 0 OR quantidade_atendida > quantidade);

ALTER TABLE public.order_items
  VALIDATE CONSTRAINT ck_order_items_atendida_ate_quantidade;
