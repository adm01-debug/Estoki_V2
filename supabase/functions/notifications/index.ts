// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";
import { NotificationsSchema } from "../_shared/schemas.ts";

/**
 * CRUD de notificações sobre `notificacoes`, a tabela que a tela lê
 * (`src/services/notificacaoService.ts`). Antes usava `notifications`
 * (inexistente) e `profiles.role` para broadcast.
 *
 * Autorização: cada sessão só mexe nas próprias notificações; `broadcast` e
 * `cleanup` são restritos a chamada interna (service role) ou administrador
 * em `user_roles` (admin/gestor/owner), para uma conta comum não inundar a caixa de todo mundo.
 */
type Cliente = any;

const TIPOS = ["info", "success", "warning", "error"] as const;

function texto(valor: unknown): string | null {
  return typeof valor === "string" && valor.trim() ? valor.trim() : null;
}

async function ehAdministrador(supabase: Cliente, usuarioId: string | null): Promise<boolean> {
  if (!usuarioId) return false;
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", usuarioId);
  if (error) return false;
  return ((data ?? []) as { role: string | null }[]).some((linha) =>
    ["admin", "administrador", "owner", "gestor"].includes((linha.role ?? "").toLowerCase())
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, NotificationsSchema);
    if (!parsed.ok) return parsed.resposta;
    const { action } = parsed.data;
    const corpo = parsed.data.data as Record<string, unknown>;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);
    const interno = veioDoInterno(req);

    switch (action) {
      case "create": {
        const destinatario = texto(corpo.user_id) ?? autor;
        if (!destinatario) return semValidacao(req, {}, "Sessão sem usuário: informe `user_id`.");
        const tipo = texto(corpo.tipo) ?? texto(corpo.type) ?? "info";
        if (!TIPOS.includes(tipo as (typeof TIPOS)[number])) {
          return semValidacao(req, { tipo: [tipo] }, `Campo \`tipo\` deve ser um de: ${TIPOS.join(", ")}.`);
        }
        if (destinatario !== autor && !interno && !(await ehAdministrador(supabase, autor))) {
          return semValidacao(req, {}, "Sem permissão para criar notificação para outro usuário.");
        }
        const titulo = texto(corpo.titulo) ?? texto(corpo.title);
        const mensagem = texto(corpo.mensagem) ?? texto(corpo.message);
        if (!titulo || !mensagem) {
          return semValidacao(req, {}, "Campos `titulo` e `mensagem` são obrigatórios.");
        }

        const { data: criada, error } = await supabase
          .from("notificacoes")
          .insert({
            user_id: destinatario,
            tipo,
            titulo,
            mensagem,
            referencia_tipo: texto(corpo.referencia_tipo),
            referencia_id: texto(corpo.referencia_id),
            tenant_id: texto(corpo.tenant_id),
            lida: false,
          })
          .select("id, user_id, tipo, titulo, mensagem, lida, created_at")
          .single();
        if (error) throw error;

        return new Response(JSON.stringify({ success: true, notification: criada }), { headers });
      }

      case "broadcast": {
        if (!interno && !(await ehAdministrador(supabase, autor))) {
          return semValidacao(req, {}, "Broadcast restrito a administradores ou chamada interna.");
        }
        const titulo = texto(corpo.titulo) ?? texto(corpo.title);
        const mensagem = texto(corpo.mensagem) ?? texto(corpo.message);
        const tipo = texto(corpo.tipo) ?? texto(corpo.type) ?? "info";
        if (!titulo || !mensagem) {
          return semValidacao(req, {}, "Campos `titulo` e `mensagem` são obrigatórios.");
        }

        const { data: usuarios, error: erroUsuarios } = await supabase
          .from("profiles")
          .select("id")
          .limit(5000);
        if (erroUsuarios) throw erroUsuarios;

        const linhas = ((usuarios ?? []) as { id: string }[]).map((usuario) => ({
          user_id: usuario.id,
          tipo,
          titulo,
          mensagem,
          referencia_tipo: texto(corpo.referencia_tipo),
          referencia_id: texto(corpo.referencia_id),
          tenant_id: texto(corpo.tenant_id),
          lida: false,
        }));
        if (!linhas.length) {
          return new Response(JSON.stringify({ success: true, count: 0 }), { headers });
        }

        const { error } = await supabase.from("notificacoes").insert(linhas);
        if (error) throw error;

        return new Response(JSON.stringify({ success: true, count: linhas.length }), { headers });
      }

      case "mark_read": {
        const alvo = texto(corpo.notification_id) ?? texto(corpo.id);
        const dono = texto(corpo.user_id) ?? autor;
        if (!dono && !interno) {
          return semValidacao(req, {}, "Sessão sem usuário: informe `user_id`.");
        }
        if (!interno && dono !== autor) {
          return semValidacao(req, {}, "Sem permissão para marcar notificação de outro usuário.");
        }

        let query = supabase
          .from("notificacoes")
          .update({ lida: true, data_leitura: new Date().toISOString() })
          .eq("lida", false);
        if (alvo) query = query.eq("id", alvo);
        else query = query.eq("user_id", dono!);

        const { data: atualizadas, error } = await query.select("id");
        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, updated: ((atualizadas ?? []) as unknown[]).length }),
          { headers },
        );
      }

      case "cleanup": {
        if (!interno && !(await ehAdministrador(supabase, autor))) {
          return semValidacao(req, {}, "Limpeza restrita a administradores ou chamada interna.");
        }
        const dias = Math.min(Math.max(Number(corpo.days_old) || 30, 1), 3650);
        const corte = new Date(Date.now() - dias * 86_400_000).toISOString();
        const { data: removidas, error } = await supabase
          .from("notificacoes")
          .delete()
          .eq("lida", true)
          .lt("created_at", corte)
          .select("id");
        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, removed: ((removidas ?? []) as unknown[]).length, dias }),
          { headers },
        );
      }

      default:
        return semValidacao(
          req,
          { acoes: ["create", "broadcast", "mark_read", "cleanup"] },
          `Ação desconhecida: ${action}.`,
        );
    }
  } catch (error) {
    return erroInterno(req, error, "notifications");
  }
});
