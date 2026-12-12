-- Etapa 113 do plano de 300 etapas (docs/qa/07-PLANO-300-ETAPAS.md).
--
-- Causa raiz: a unica policy de SELECT de ajustes_estoque e "Ajustes sao visiveis para admins e
-- supervisores" (20260512184350:24-33, readaptada a TO authenticated em 20260715174652:2). O INSERT
-- aceita o operador com `WITH CHECK (auth.uid() = operador_id)` (20260512184350:35-38), mas ele nao tem
-- como ler o que acabou de pedir: src/hooks/useAdjustments.ts:32-41 devolve lista vazia para operador.
--
-- Policy nova, PERMISSIVE, soma por OR com a de admin/supervisor: amplia a visao do solicitante e nao
-- reduz a de ninguem. A RESTRICTIVE tenant_isolation continua combinando por AND. O UPDATE
-- (20260715150837:13-18) nao e tocado -- e ele que impede o operador de aprovar o proprio pedido.
-- A tela ja esconde as acoes de aprovacao fora de admin/supervisor (AjustesEstoque.tsx:174,459).

drop policy if exists "Solicitante ve o proprio ajuste" on public.ajustes_estoque;

create policy "Solicitante ve o proprio ajuste" on public.ajustes_estoque
  for select to authenticated
  using (auth.uid() = operador_id);
