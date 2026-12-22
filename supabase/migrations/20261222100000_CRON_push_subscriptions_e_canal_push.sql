-- F181/F-push: canal de push do app estava pela metade.
--
-- `src/lib/register-sw.ts:140` ja criava a inscricao Web Push (`subscribeToPush`
-- com `VITE_VAPID_PUBLIC_KEY`), mas ninguem chamava a funcao e nao existia tabela
-- para guardar o endpoint nem edge que entregasse a mensagem: o botao de ativar
-- notificacao no navegador nao tinha para onde enviar. `push-notification` e
-- `send-push` sao envelopes vazios (`success: true, function: ...`) — nenhum envio
-- real saia do servidor.
--
-- Esta migration cria o armazenamento. O envio fica em `notification-push` com
-- `_shared/webpush.ts` (RFC 8030/8291/8292) e o registro da inscricao em
-- `push-subscribe`.
--
-- Escrita: `service_role` (edge) e o proprio usuario via policy de insert/update
-- restrita a `user_id = auth.uid()`. Leitura: dono da inscricao e admin do tenant.
-- `endpoint` e unico por assinatura do navegador — reinscrever no mesmo navegador
-- faz UPDATE, nao duplica.

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL DEFAULT public.current_tenant_id(),
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  ativo boolean NOT NULL DEFAULT true,
  ultimo_sucesso_em timestamptz,
  ultima_falha_em timestamptz,
  ultimo_erro text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT push_subscriptions_endpoint_key UNIQUE (endpoint)
);

CREATE INDEX IF NOT EXISTS push_subscriptions_user_ativo_idx
  ON public.push_subscriptions (user_id)
  WHERE ativo;

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS push_subscriptions_select_proprias ON public.push_subscriptions;
CREATE POLICY push_subscriptions_select_proprias
  ON public.push_subscriptions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_tenant_admin(tenant_id, auth.uid()));

DROP POLICY IF EXISTS push_subscriptions_insert_proprias ON public.push_subscriptions;
CREATE POLICY push_subscriptions_insert_proprias
  ON public.push_subscriptions FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS push_subscriptions_update_proprias ON public.push_subscriptions;
CREATE POLICY push_subscriptions_update_proprias
  ON public.push_subscriptions FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS push_subscriptions_delete_proprias ON public.push_subscriptions;
CREATE POLICY push_subscriptions_delete_proprias
  ON public.push_subscriptions FOR DELETE TO authenticated
  USING (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;

DROP TRIGGER IF EXISTS push_subscriptions_updated_at ON public.push_subscriptions;
CREATE TRIGGER push_subscriptions_updated_at
  BEFORE UPDATE ON public.push_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
