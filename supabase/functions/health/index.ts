// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { getCorsHeaders } from "../_shared/cors.ts";
import { metodoNaoPermitido } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return metodoNaoPermitido(req, ["GET", "POST"]);
  }

  const health = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    uptime: Deno.osUptime ? Deno.osUptime() : "unknown",
  };

  return new Response(JSON.stringify(health), {
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    status: 200,
  });
});
