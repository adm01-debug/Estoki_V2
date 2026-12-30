-- Desfazer de 20270112000000_E315_emissao_chave_indicadores_360.
--
-- Remove as duas funcoes de emissao/revogacao. Nao toca na tabela indicadores_360_chaves nem nas
-- chaves ja emitidas: desfazer a EMISSAO nao pode derrubar acesso de quem ja tem chave valida.
-- Para derrubar uma chave especifica, use public.indicadores_360_chave_revogar(id) antes.

drop function if exists public.indicadores_360_chave_revogar(uuid);
drop function if exists public.indicadores_360_chave_emitir(text, text, timestamptz, uuid);