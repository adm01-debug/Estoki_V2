/**
 * Webhook de entrada da Stripe. Toda a logica esta em `handler.ts`; aqui so o registro do
 * servidor, para que o teste de contrato possa importar o handler sem subir servidor nenhum.
 *
 * `verify_jwt` desta funcao e `false` em `supabase/config.toml`: a Stripe nao manda JWT de
 * usuario, e a credencial dela e a assinatura verificada dentro do handler.
 */
import { criarHandler } from "./handler.ts";

Deno.serve(criarHandler());
