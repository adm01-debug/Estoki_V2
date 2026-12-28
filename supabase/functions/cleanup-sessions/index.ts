// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { CleanupSessionsSchema } from "../_shared/schemas.ts";

/**
 * Limpa o que acumula e pode ser apagado com segurança: notificações já lidas
 * e expiradas por idade, e eventos antigos de `rastreamento_historico`.
 *
 * As tabelas originais (`user_sessions`, `temp_tokens`, `temp_files`,
 * `cache_entries`, `cron_logs`) não existem no banco — a limpeza "rodava" sem
 * apagar nada e ainda gravava log em tabela ausente. As sessões do Supabase Auth
 * ficam no schema `auth`, fora do alcance da chave de serviço usada aqui, então
 * não entram nesta rotina.
 */
type Cliente = any;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Apaga dados: antes bastava qualquer sessao. So admin (cron e service role passam).
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  try {
    const parsed = await corpoValidado(req, CleanupSessionsSchema);
    if (!parsed.ok) return parsed.resposta;
    const { max_age_hours, dry_run } = parsed.data as { max_age_hours: number; dry_run: boolean };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const corte = new Date(Date.now() - max_age_hours * 60 * 60 * 1000).toISOString();
    const resultado: Record<string, unknown> = { corte, dry_run };

    // service_role ignora RLS: admin com sessao so conta e apaga o proprio tenant.
    const doTenant = (q: Cliente) => (aut.tenantId ? q.eq("tenant_id", aut.tenantId) : q);

    const contar = async (tabela: string, filtro: (q: Cliente) => Cliente) => {
      const { count, error } = await filtro(
        supabase.from(tabela).select("id", { count: "exact", head: true }),
      );
      if (error) throw error;
      return count ?? 0;
    };

    // Notificações lidas há mais que o corte.
    const filtroLidas = (q: Cliente) => doTenant(q.eq("lida", true).lt("created_at", corte));
    const lidas = await contar("notificacoes", filtroLidas);
    if (!dry_run && lidas > 0) {
      const { error } = await filtroLidas(supabase.from("notificacoes").delete());
      if (error) throw error;
    }
    resultado.notificacoes_lidas = lidas;

    // Eventos de rastreamento muito antigos.
    const filtroEventos = (q: Cliente) => doTenant(q.lt("created_at", corte));
    const eventos = await contar("rastreamento_historico", filtroEventos);
    if (!dry_run && eventos > 0) {
      const { error } = await filtroEventos(supabase.from("rastreamento_historico").delete());
      if (error) throw error;
    }
    resultado.eventos_rastreamento = eventos;

    resultado.total = lidas + eventos;
    resultado.sucesso = true;

    return new Response(JSON.stringify(resultado), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return erroInterno(req, error, "cleanup-sessions");
  }
});
