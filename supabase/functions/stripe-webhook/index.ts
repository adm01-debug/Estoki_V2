/**
 * Webhook de entrada da Stripe. Toda a logica esta em `handler.ts`; aqui so o registro do
 * servidor, para que o contract test possa importar o handler sem subir servidor nenhum.
 *
 * Deploy: `verify_jwt` precisa ser `false` para esta funcao (etapa E-044, em `supabase/config.toml`)
 * — a Stripe nao manda JWT de usuario, e a credencial dela e a assinatura verificada no handler.
 * Sem isso a plataforma devolve 401 antes do handler, que e o estado medido em 02/12/2026.
 */
import { criarHandler } from "./handler.ts";

Deno.serve(criarHandler());
