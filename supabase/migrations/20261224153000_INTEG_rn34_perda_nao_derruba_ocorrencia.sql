-- =============================================================================
-- RN-34: a ocorrência de perda não pode ser derrubada pela publicação do evento
--
-- `tg_ocorrencia_aberta_da_ocorrencia()` (20261224151000) chamava
-- `publicar_ocorrencia_aberta_da_ocorrencia()` sem proteção. A função tem um
-- `exception` próprio em volta de `eventos_publicar`, mas depende de escrever no
-- registro de tentativas (`evento_publicacao_falha`) antes e depois: sem ids do
-- lote, com divergência e no ramo de erro. Qualquer falha nessa escrita (ou uma
-- alteração futura da função acima do bloco protegido) abortava o INSERT do
-- operador e a perda registrada no chão de fábrica se perdia.
--
-- A #1225 já protege o outro lado da corrente (`a2_publica_ocorrencia_aberta`,
-- gatilho do lote); a #1226 faz o mesmo para o gatilho do recebimento. Esta
-- camada fecha a terceira porta: o registro da ocorrência.
--
-- Prova (PG 17 descartável, schema montado pelas migrations): com
-- `evento_publicacao_falha` indisponível, INSERT em `ocorrencias_perda` abortava
-- com 42P01 e gravava 0 linhas; com este bloco, grava a ocorrência e emite
-- WARNING com SQLSTATE. Mesmo resultado com `eventos_publicar` indisponível.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
BEGIN
  -- O registro da perda nao pode depender do barramento: sem este bloco, uma
  -- falha no registro de falhas (ou na publicacao) desfaz a ocorrencia que o
  -- operador acabou de gravar.
  BEGIN
    PERFORM public.publicar_ocorrencia_aberta_da_ocorrencia(NEW.id);
  EXCEPTION WHEN others THEN
    RAISE WARNING 'RN-34: falha ao publicar ocorrencia.aberta da ocorrencia % (sqlstate %, %); perda preservada',
      NEW.id, SQLSTATE, SQLERRM;
  END;
  RETURN NULL;
END
$fn$;

COMMENT ON FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia() IS
  'RN-34: publica ocorrencia.aberta no INSERT da perda e NUNCA derruba o registro do operador (falha vira WARNING).';

REVOKE ALL ON FUNCTION public.tg_ocorrencia_aberta_da_ocorrencia() FROM PUBLIC, anon, authenticated;
