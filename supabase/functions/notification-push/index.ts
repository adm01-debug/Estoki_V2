import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, naoImplementado } from "../_shared/envelope.ts";

/**
 * Antes devolvia `success: true` com o proprio payload (eco generico): o front dava a mensagem por enviada e nada saia. Um envio que nao aconteceu precisa falhar, nao confirmar.
 */
const FALTA = "integrar web-push (chaves VAPID)";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    return naoImplementado(
      req,
      "Envio de push indisponivel: sem chaves VAPID nem envio implementado.",
      FALTA,
    );
  } catch (error) {
    return erroInterno(req, error, "notification-push");
  }
});
