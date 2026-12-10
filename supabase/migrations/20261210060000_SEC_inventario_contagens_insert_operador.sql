-- useInventarioCiclico (etapa 168, remedição das 300 etapas) passou a criar a linha de
-- contagem quando a posição não tinha nenhuma prévia no ciclo, em vez de só recusar. O caminho
-- novo é um INSERT em inventario_contagens — mas a única policy de INSERT para quem não é
-- admin/supervisor, "Operators can insert and update own counts" (20260317222353), apesar do
-- nome só cobre UPDATE (cmd = 'UPDATE'), confirmado em produção via pg_policies. Um operador
-- comum contando uma posição sem contagem prévia recebe erro de permissão do Postgres.
--
-- Mesmo predicado da policy de UPDATE (contado_por = auth.uid()): o hook já grava
-- contado_por: user?.id no insert novo, então o operador só cria contagem em seu próprio nome.
-- Não toca na policy de UPDATE existente, só acrescenta o INSERT que faltava.
CREATE POLICY "Operators can insert own counts"
  ON public.inventario_contagens FOR INSERT TO authenticated
  WITH CHECK (contado_por = auth.uid());
