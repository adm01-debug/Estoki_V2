// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, naoImplementado, semValidacao } from "../_shared/envelope.ts";

/**
 * Antes devolvia `success: true` com o proprio payload (eco generico): o front dava a mensagem por enviada e nada saia. Um envio que nao aconteceu precisa falhar, nao confirmar.
 */
const FALTA =
  "integrar web-push (chaves VAPID) — duplicata de send-push, consolidar antes de ligar";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const v = validateInput(GenericPayloadSchema, await req.json().catch(() => ({})));
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

    return naoImplementado(
      req,
      "Envio de push indisponivel: sem chaves VAPID nem envio implementado.",
      FALTA,
    );
  } catch (error) {
    return erroInterno(req, error, "push-notification");
  }
});
