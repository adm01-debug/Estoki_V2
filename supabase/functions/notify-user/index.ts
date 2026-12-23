// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
  semPermissao,
  semSessao,
} from "../_shared/envelope.ts";
import {
  exigirSessao,
  exigirSupervisao,
  tenantDaSessao,
  usuarioDaSessao,
  veioDoCron,
  veioDoInterno,
} from "../_shared/auth.ts";

/**
 * Grava a notificação na tabela que a tela `/notifications` realmente lê (`notificacoes`,
 * usada por `src/services/notificacaoService.ts`). A tabela `notifications` nunca existiu
 * neste banco — todo insert falhava com 42P01 e o 500 era mascarado como "erro interno".
 */
const NotifyUserSchema = z.object({
  userId: z.string().uuid(),
  titulo: z.string().min(1).max(255),
  mensagem: z.string().min(1).max(2000),
  tipo: z.string().min(1).max(50).default("info"),
  referencia_id: z.string().max(200).nullish(),
  referencia_tipo: z.string().max(100).nullish(),
  tenant_id: z.string().uuid().nullish(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, NotifyUserSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    // O insert abaixo usa service_role (ignora RLS). Sem o bloco a seguir, `userId` e
    // `tenant_id` vinham do corpo sem conferencia: qualquer usuario logado criava
    // notificacao em nome de outra pessoa, inclusive de outra empresa.
    let tenantId = dados.tenant_id ?? null;
    if (!veioDoInterno(req) && !veioDoCron(req)) {
      const chamador = await usuarioDaSessao(req);
      if (!chamador) return semSessao(req);

      try {
        tenantId = await tenantDaSessao(req);
      } catch (e) {
        console.error("[notify-user] falha ao resolver o tenant da sessao", e);
        return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Não foi possível verificar a permissão");
      }
      if (!tenantId) return semPermissao(req, [], "Sessão sem tenant resolvido");

      // Notificar terceiro é ação de supervisão; notificar a si mesmo, não.
      if (dados.userId !== chamador) {
        const aut = await exigirSupervisao(req);
        if (aut instanceof Response) return aut;
      }
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: notification, error } = await supabase
      .from("notificacoes")
      .insert({
        user_id: dados.userId,
        tipo: dados.tipo,
        titulo: dados.titulo,
        mensagem: dados.mensagem,
        referencia_id: dados.referencia_id ?? null,
        referencia_tipo: dados.referencia_tipo ?? null,
        ...(tenantId ? { tenant_id: tenantId } : {}),
      })
      .select("id, user_id, titulo, lida, created_at")
      .single();
    if (error) throw error;

    return new Response(
      JSON.stringify({ success: true, function: "notify-user", notification }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "notify-user");
  }
});
