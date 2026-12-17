// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirAdmin, tokenDoBearer } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { AuthSessionRevokeSchema } from "../_shared/schemas.ts";
import {
  CODIGOS,
  corpoValidado,
  erroInterno,
  ErroPublico,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";

/**
 * Revogar sessão de usuário — CONSTRUÍDA.
 *
 * Antes respondia 501 NOT_IMPLEMENTED: revogar sessão é controle de segurança e o Admin API do
 * Supabase não expõe "encerre as sessões do usuário X" de forma estável (`auth.admin.signOut` exige
 * o JWT do próprio usuário). A implementação honesta mexe em `auth.sessions`, tarefa da RPC
 * `public.revogar_sessoes_usuario` (migration `20261209172800_SEC_sessoes_usuario_rpc.sql`), que
 * apaga a linha — e `auth.refresh_tokens.session_id` é `ON DELETE CASCADE`, então os refresh tokens
 * daquela sessão caem junto. Não existe caminho que revogue "meia sessão".
 *
 * Contrato (AuthSessionRevokeSchema): `{ userId, sessionId?, all? }`.
 *   * `all: true` (ou `sessionId` ausente) → encerra todas as sessões do alvo;
 *   * `sessionId` → encerra só aquela.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  try {
    const corpo = await corpoValidado(req, AuthSessionRevokeSchema);
    if (!corpo.ok) return corpo.resposta;

    const alvo = corpo.data.userId ?? aut.userId;
    if (!alvo) {
      throw new ErroPublico(
        "Informe o usuário cujas sessões devem ser encerradas",
        422,
        CODIGOS.VALIDATION_ERROR,
      );
    }

    const todas = corpo.data.all === true || !corpo.data.sessionId;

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

    const { data, error } = await comSessao.rpc("revogar_sessoes_usuario", {
      p_user_id: alvo,
      p_sessao_id: todas ? null : corpo.data.sessionId,
    });
    if (error) throw error;

    const revogadas = typeof data === "number" ? data : Number(data ?? 0);
    return new Response(
      JSON.stringify({
        success: true,
        user_id: alvo,
        revogadas,
        escopo: todas ? "todas" : "uma",
      }),
      { status: 200, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    const detalhe = error instanceof Error ? error.message : String(error);
    if (detalhe.includes("permissao insuficiente") || detalhe.includes("usuario fora do tenant")) {
      return new Response(
        JSON.stringify({ success: false, error: detalhe, code: CODIGOS.FORBIDDEN }),
        { status: 403, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }
    return erroInterno(req, error, "auth-session-revoke");
  }
});
