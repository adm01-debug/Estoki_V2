import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno } from "../_shared/envelope.ts";

const jsonResponse = (body: unknown, status = 200, request?: Request) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(request), "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return erro(req, 401, CODIGOS.VALIDATION_ERROR, "Missing authorization header");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return erro(req, 401, CODIGOS.VALIDATION_ERROR, "Não autenticado");
    }

    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);

    // `user_roles` nao tem coluna `permissions`: o select antigo falhava calado e
    // devolvia lista vazia para todo mundo. As permissoes moram em
    // `role_permissions` (por papel) -> `permissions.code`.
    const papeis = (roles ?? []).map((r) => r.role);
    const permissions = new Set<string>();
    if (papeis.length > 0) {
      const { data: concedidas } = await supabase
        .from("role_permissions")
        .select("granted, permissions(code)")
        .in("role", papeis)
        .eq("granted", true);
      for (const linha of concedidas || []) {
        const codigo = (linha as { permissions?: { code?: string } | null }).permissions?.code;
        if (codigo) permissions.add(codigo);
      }
    }

    return jsonResponse({
      userId: user.id,
      email: user.email,
      roles: papeis,
      permissions: Array.from(permissions),
    });
  } catch (error) {
    return erroInterno(req, error, "get-permissions");
  }
});
