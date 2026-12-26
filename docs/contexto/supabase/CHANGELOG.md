# CHANGELOG do snapshot Supabase

Diff semântico gerado a cada coleta em que algo mudou.

## 2026-12-25 00:49 UTC

- **functions** alterado (1): `public.increment_filter_usage(filter_id uuid)`

## 2026-12-24 01:30 UTC

- **functions** alterado (6): `public.default_tenant_id()`, `public.effective_tenant_id()`, `public.evento_inbox_ao_receber()`, `public.eventos_publicar(p_tipo text, p_origem text, p_dados jsonb, p_ids jsonb, p_chave_unica text, p_versao integer)`, `public.eventos_receber(p_evento_id uuid, p_tipo text, p_origem text, p_ocorrido_em timestamp with time zone, p_ids jsonb, p_dados jsonb)`, `public.has_role(_user_id uuid, _role app_role)`

## 2026-12-23 06:36 UTC

- **functions** alterado (3): `public.evento_inbox_ao_receber()`, `public.eventos_publicar(p_tipo text, p_origem text, p_dados jsonb, p_ids jsonb, p_chave_unica text, p_versao integer)`, `public.eventos_receber(p_evento_id uuid, p_tipo text, p_origem text, p_ocorrido_em timestamp with time zone, p_ids jsonb, p_dados jsonb)`

## 2026-12-18 00:46 UTC

- Snapshot inicial.

