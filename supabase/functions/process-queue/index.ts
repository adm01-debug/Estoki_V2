// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno } from "../_shared/envelope.ts";
import { QueueProcessSchema } from "../_shared/schemas.ts";

/**
 * Nome antigo do worker da fila. Antes nao fazia nada alem de devolver o payload recebido com
 * `success: true`; agora repassa a chamada para `queue-process`, que executa os jobs de verdade.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, QueueProcessSchema, "Dados invalidos");
    if (!parsed.ok) return parsed.resposta;

    const url = new URL(req.url);
    const destino = new URL("../queue-process", url);
    const resposta = await fetch(destino.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: req.headers.get("Authorization") ?? "",
        apikey: req.headers.get("apikey") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      },
      body: JSON.stringify(parsed.data),
    });

    return new Response(await resposta.text(), {
      status: resposta.status,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return erroInterno(req, error, "process-queue");
  }
});
