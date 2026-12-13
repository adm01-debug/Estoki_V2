import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, naoImplementado } from "../_shared/envelope.ts";

const SendEmailSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email()).min(1)]),
  subject: z.string().min(1).max(500),
  body: z.string().max(50000).optional(),
  template: z.string().max(100).optional(),
});

/**
 * Antes so escrevia no log e respondia `{ success: true, message: "Email queued" }`. Nada era
 * enfileirado nem enviado: o usuario lia "em fila" e o email nunca saia. As rotas que enviam de
 * verdade sao `notification-email` e `send-email-alert` (Resend, RESEND_API_KEY).
 */
const FALTA =
  "integrar provedor de email transacional (Resend ja usado por notification-email/send-email-alert)";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, SendEmailSchema);
    if (!parsed.ok) return parsed.resposta;

    return naoImplementado(
      req,
      "Envio de email indisponivel: esta rota nao tem provedor integrado.",
      FALTA,
    );
  } catch (error) {
    return erroInterno(req, error, "send-email");
  }
});
