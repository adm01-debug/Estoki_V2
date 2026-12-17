// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirAdmin, tokenDoBearer } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { AuthSessionListSchema } from "../_shared/schemas.ts";
import {
  CODIGOS,
  corpoValidado,
  erroInterno,
  ErroPublico,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";

/**
 * Listar sessões de um usuário — CONSTRUÍDA.
 *
 * Antes respondia 501 NOT_IMPLEMENTED com o motivo correto: `auth.sessions` não é exposto ao
 * PostgREST, e ler de lá exigia uma função SECURITY DEFINER em `public`. Ela existe desde a
 * migration `20261209172800_SEC_sessoes_usuario_rpc.sql` (`public.sessoes_do_usuario`), que também
 * faz a guarda: sessão obrigatória, `admin` no tenant e alvo dentro do mesmo tenant.
 *
 * A RPC é chamada com a chave publica + o JWT do chamador (não com service_role) para que a
 * autorização valha no banco, e não só nesta função. `exigirAdmin` continua antes como guarda
 * rápida — recusa quem nem é admin sem gastar uma ida ao banco.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  try {
    const corpo = await corpoValidado(req, AuthSessionListSchema);
    if (!corpo.ok) return corpo.resposta;

    const alvo = corpo.data.userId ?? aut.userId;
    if (!alvo) {
      throw new ErroPublico(
        "Informe o usuário cujas sessões devem ser listadas",
        422,
        CODIGOS.VALIDATION_ERROR,
      );
    }

    const token = tokenDoBearer(req);
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    if (!token || !anon) {
      throw new ErroPublico(
        "Não foi possível identificar a sessão do chamador",
        503,
        CODIGOS.DEPENDENCY_ERROR,
      );
    }

    const comSessao = createClient(Deno.env.get("SUPABASE_URL")!, anon, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const { data, error } = await comSessao.rpc("sessoes_do_usuario", {
      p_user_id: alvo,
      p_limite: corpo.data.limit ?? 50,
    });
    if (error) throw error;

    const sessoes = data ?? [];
    return new Response(
      JSON.stringify({ success: true, user_id: alvo, total: sessoes.length, sessoes }),
      { status: 200, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    // 42501 da RPC = sem sessão, sem papel ou alvo fora do tenant. É decisão de autorização, não
    // defeito: 403 com a mensagem da própria guarda do banco.
    const detalhe = error instanceof Error ? error.message : String(error);
    if (detalhe.includes("permissao insuficiente") || detalhe.includes("usuario fora do tenant")) {
      return new Response(
        JSON.stringify({ success: false, error: detalhe, code: CODIGOS.FORBIDDEN }),
        { status: 403, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }
    return erroInterno(req, error, "auth-session-list");
  }
});
