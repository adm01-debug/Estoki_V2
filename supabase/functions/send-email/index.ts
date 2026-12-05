import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";

const SendEmailSchema = z.object({
  to: z.union([z.string().email(), z.array(z.string().email()).min(1)]),
  subject: z.string().min(1).max(500),
  body: z.string().max(50000).optional(),
  template: z.string().max(100).optional(),
});

const jsonResponse = (body: unknown, status = 200, request?: Request) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(request), "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  try {
    const parsed = await corpoValidado(req, SendEmailSchema);
    if (!parsed.ok) return parsed.resposta;

    const { to, subject } = parsed.data;

    console.log(
      `Email queued → to: ${Array.isArray(to) ? to.join(", ") : to}, subject: ${subject}`,
    );

    return jsonResponse({ success: true, message: "Email queued" }, 200, req);
  } catch (error) {
    return erroInterno(req, error, "send-email");
  }
});

// Reexportado para quem já importava o código de erro desta função.
export { CODIGOS, erro };
