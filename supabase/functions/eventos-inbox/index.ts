// Edge `eventos-inbox`: primeiro receptor dos eventos assinados da malha Promo (RB-004/RB-008).
// O Supply publica `compra.emitida` na `integration_outbox` dele com destino literal
// `https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/eventos-inbox`
// (migration 20261213180000 do Supply) assinado com `PROMO_EVENTOS_ESTOKI`. Enquanto esta
// edge nao existia, o worker do Supply via `sem_segredo`/404 e o Estoki nunca sabia da OC.
// Deploy com verify_jwt = false: quem autentica e a assinatura HMAC, nao a sessao.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { lerSegredos } from '../_shared/promo-tarefas/assinatura.ts';
import { criarCaixaSupabase, criarHandlerRecebedor } from '../_shared/promo-tarefas/eventos.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false } },
);

Deno.serve(criarHandlerRecebedor({
  segredos: lerSegredos(Deno.env.get('PROMO_EVENTOS_ESTOKI')),
  caixa: criarCaixaSupabase(supabase),
}));
