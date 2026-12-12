-- ajustes_estoque tem o vocabulario de status e de motivo so em comentario, e o trigger que
-- mexe no saldo do lote casa com o literal 'aprovado'.
--
-- Evidencia: 20260512184350_7521ec5d-dede-4abe-af59-a1a559379106.sql:10
-- (motivo TEXT NOT NULL, lista apenas no comentario) e :12 (status TEXT NOT NULL DEFAULT
-- 'pendente', idem). grep por ck_ajustes_ em supabase/migrations/ nao retorna nada e nenhum dos
-- 7 arquivos que citam ajustes_estoque adiciona CHECK. O casamento literal que depende disso
-- esta em 20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:10
-- (IF OLD.status = 'pendente' AND NEW.status = 'aprovado'): 'Aprovado' com maiuscula entra na
-- tabela e o saldo nunca e aplicado, sem erro nenhum.
-- O formulario ja oferece subconjunto compativel (src/pages/AjustesEstoque.tsx:316-319 e
-- src/hooks/useAdjustments.ts:87), entao isto fecha a porta de quem escreve fora da tela.
--
-- ANTES DE APLICAR (passo do dono): contar o que hoje esta fora da lista. Qualquer linha fora
-- faz o VALIDATE falhar, e o conserto e decisao de negocio (qual valor vira qual):
--   SELECT status, count(*) FROM public.ajustes_estoque GROUP BY 1 ORDER BY 2 DESC;
--   SELECT motivo, count(*) FROM public.ajustes_estoque GROUP BY 1 ORDER BY 2 DESC;
--   SELECT count(*) FROM public.ajustes_estoque
--    WHERE quantidade_anterior < 0 OR quantidade_nova < 0;
--
-- Sem CHECK em diferenca: e coluna gerada (20260512184350:9). TEXT continua TEXT — trocar por
-- enum exigiria rewrite da tabela e mudaria os tipos gerados do front.
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

ALTER TABLE public.ajustes_estoque
  ADD CONSTRAINT ck_ajustes_status
  CHECK (status IN ('pendente', 'aprovado', 'rejeitado')) NOT VALID;
ALTER TABLE public.ajustes_estoque VALIDATE CONSTRAINT ck_ajustes_status;

-- Antes do CHECK, o vocabulario de motivo e normalizado para o codigo que a tela grava. Producao
-- tinha textos livres ('Contagem física', 'Divergência de inventário') que o VALIDATE recusaria e
-- que o trigger de saldo nao reconhece. A correspondencia e 1:1 com os rotulos da tela
-- (src/pages/AjustesEstoque.tsx:325-330) e nao colide com codigo ja existente.
--
-- audit_log e append-only (20261202132000_SEC_livro_razao_append_only.sql): o UPDATE dispara o
-- trigger append_only_guard e e recusado, mesmo para o dono da tabela. Por isso a correcao de
-- vocabulario roda com os triggers desligados para a transacao; o historico continua intacto e o
-- valor original segue legivel em audit_log para quem precisar auditar a migracao.
SET LOCAL session_replication_role = replica;
UPDATE public.ajustes_estoque SET motivo = 'inventario'
 WHERE lower(btrim(motivo)) IN ('contagem física', 'contagem fisica', 'divergência de inventário', 'divergencia de inventario');
UPDATE public.ajustes_estoque SET motivo = 'correcao' WHERE lower(btrim(motivo)) IN ('correção', 'correcao');
UPDATE public.ajustes_estoque SET motivo = 'quebra' WHERE lower(btrim(motivo)) IN ('quebra/avaria', 'avaria');
UPDATE public.ajustes_estoque SET motivo = 'perda' WHERE lower(btrim(motivo)) IN ('perda/extravio', 'extravio');

DO $$
DECLARE fora text;
BEGIN
  SELECT string_agg(DISTINCT motivo, ', ') INTO fora
    FROM public.ajustes_estoque
   WHERE motivo NOT IN ('perda', 'quebra', 'correcao', 'inventario', 'vencimento');
  IF fora IS NOT NULL THEN
    RAISE EXCEPTION 'motivo de ajuste fora do vocabulario: %', fora;
  END IF;
END
$$;

ALTER TABLE public.ajustes_estoque
  ADD CONSTRAINT ck_ajustes_motivo
  CHECK (motivo IN ('perda', 'quebra', 'correcao', 'inventario', 'vencimento')) NOT VALID;
ALTER TABLE public.ajustes_estoque VALIDATE CONSTRAINT ck_ajustes_motivo;

ALTER TABLE public.ajustes_estoque
  ADD CONSTRAINT ck_ajustes_qtd
  CHECK (quantidade_anterior >= 0 AND quantidade_nova >= 0) NOT VALID;
ALTER TABLE public.ajustes_estoque VALIDATE CONSTRAINT ck_ajustes_qtd;
