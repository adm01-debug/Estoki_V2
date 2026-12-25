-- conquistas_definicoes so tinha a policy de admin (baseline "Admins can manage conquistas"):
-- operador e supervisor recebiam lista vazia e nunca viam conquista nem aviso.
-- A policy restritiva tenant_isolation continua valendo (AND), entao a leitura segue por tenant.
DROP POLICY IF EXISTS conquistas_definicoes_leitura_autenticada ON public.conquistas_definicoes;
CREATE POLICY conquistas_definicoes_leitura_autenticada ON public.conquistas_definicoes
  FOR SELECT TO authenticated
  USING (ativo);
