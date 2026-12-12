-- F708 — `get_backend_health` deixa de ser executavel por `anon` e por PUBLIC.
--
-- Medido em producao 07/12/2026: proacl = {=X/postgres, postgres=X, anon=X,
-- authenticated=X, service_role=X}. O `=X` e o EXECUTE para PUBLIC. A funcao se
-- defende na 1a linha (`has_role(auth.uid(),'admin')`), entao nao havia vazamento
-- de dado, mas uma RPC de diagnostico de infraestrutura nao deve nem ser
-- chamavel sem sessao — e AGENTS.md exige que SECURITY DEFINER nasca sem EXECUTE
-- para anon. Este e um dos itens da lista "6 RPCs executaveis por anon" (DB-08).

REVOKE ALL ON FUNCTION public.get_backend_health() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_backend_health() FROM anon;
GRANT EXECUTE ON FUNCTION public.get_backend_health() TO authenticated, service_role;
