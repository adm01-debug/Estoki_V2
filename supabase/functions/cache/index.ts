// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { escopoDeTenant } from "../_shared/escopo-tenant.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CacheSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

const cache = new Map<string, { value: any; expiresAt: number }>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const tenantId = await escopoDeTenant(req);
  if (tenantId instanceof Response) return tenantId;

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof CacheSchema>>(CacheSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { action, value, ttl = 300 } = v.data;
    // O Map e do processo, comum a todos: sem prefixo, um tenant lia e apagava a chave de outro.
    const key = `${tenantId ?? "interno"}:${v.data.key}`;
    const now = Date.now();

    if (action === "get") {
      const entry = cache.get(key);
      if (entry && entry.expiresAt > now) {
        return new Response(JSON.stringify({ hit: true, value: entry.value }), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ hit: false }), {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    if (action === "set") {
      cache.set(key, { value, expiresAt: now + ttl * 1000 });
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    if (action === "delete") {
      cache.delete(key);
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
