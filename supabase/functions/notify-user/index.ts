import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";

/** Grava a notificacao na tabela lida pela tela /notifications. */
const NotifyUserSchema = z.object({
  userId: z.string().uuid(),
  titulo: z.string().min(1).max(255),
  mensagem: z.string().min(1).max(2000),
  tipo: z.string().max(50).optional(),
  prioridade: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  acao_url: z.string().max(500).optional(),
  referencia_id: z.string().max(200).optional(),
  referencia_tipo: z.string().max(100).optional(),
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, NotifyUserSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: notification, error } = await supabase
      .from("notifications")
      .insert({
        user_id: dados.userId,
        type: dados.tipo ?? "info",
        title: dados.titulo,
        message: dados.mensagem,
        priority: dados.prioridade,
        action_url: dados.acao_url ?? null,
        metadata: {
          referencia_id: dados.referencia_id ?? null,
          referencia_tipo: dados.referencia_tipo ?? null,
        },
        read: false,
      })
      .select("id, user_id, title, created_at")
      .single();
    if (error) throw error;

    return new Response(
      JSON.stringify({ success: true, function: "notify-user", notification }),
      { headers }
    );
  } catch (error) {
    return erroInterno(req, error, "notify-user");
  }
});
