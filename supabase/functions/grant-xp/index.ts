// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { GrantXpSchema } from "../_shared/schemas.ts";
import { bonusPorTipo } from "../_shared/xp.ts";

/**
 * Credita o bônus de XP de uma ação concluída no perfil de quem está logado.
 *
 * Existe porque `public.adicionar_xp` é SECURITY DEFINER e teve o EXECUTE
 * revogado de `anon`/`authenticated` por migrations de hardening; o front
 * chamava `.rpc("adicionar_xp")` direto e descartava o erro, então o bônus de
 * triagem aprovada nunca era creditado (falha silenciosa).
 *
 * O usuário vem da sessão, nunca do corpo, e a quantidade vem de `BONUS_XP` —
 * o cliente não escolhe quanto XP recebe.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, GrantXpSchema);
    if (!parsed.ok) return parsed.resposta;
    const { tipo, referencia_id } = parsed.data;

    const usuarioId = await usuarioDaSessao(req);
    if (!usuarioId) {
      return erro(req, 401, CODIGOS.UNAUTHORIZED, "Sessão sem usuário identificado");
    }

    const bonus = bonusPorTipo(tipo);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // `adicionar_xp` credita toda chamada: sem esta leitura, repetir o POST (retry de rede,
    // clique duplo, tela reaberta) somava o bonus de novo, e o perfil ganhava XP que nao
    // aconteceu. A chave e (usuario, tipo, referencia): o mesmo fato do negocio so rende uma vez.
    const { count: jaCreditado, error: erroDaConsulta } = await supabase
      .from("xp_historico")
      .select("id", { count: "exact", head: true })
      .eq("user_id", usuarioId)
      .eq("tipo", tipo)
      .eq("referencia_id", referencia_id);
    if (erroDaConsulta) throw erroDaConsulta;

    if ((jaCreditado ?? 0) > 0) {
      return new Response(
        JSON.stringify({ success: true, repetido: true, bonus, usuario: { user_id: usuarioId } }),
        { headers },
      );
    }

    const { data, error } = await supabase.rpc("adicionar_xp", {
      p_user_id: usuarioId,
      p_quantidade: bonus.quantidade,
      p_tipo: tipo,
      p_descricao: bonus.descricao,
      p_referencia_id: referencia_id,
    });
    if (error) throw error;

    const perfil = (data ?? {}) as { user_id?: string; xp_total?: number; nivel?: number };

    return new Response(
      JSON.stringify({
        success: true,
        repetido: false,
        bonus,
        usuario: {
          user_id: perfil.user_id ?? usuarioId,
          xp_total: perfil.xp_total ?? null,
          nivel: perfil.nivel ?? null,
        },
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "grant-xp");
  }
});