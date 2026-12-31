// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { WavePlanningSchema } from "../_shared/schemas.ts";

/**
 * Agrupa tarefas de separação em onda, como a tela `src/pages/Ondas.tsx:59`
 * faz sobre `ondas_separacao`.
 *
 * Antes lia `orders` com colunas que não existem (`warehouse_id` existe, mas
 * `priority` não; o status é `pendente`), seguia para `picking_waves` (tabela
 * inexistente) e gravava tudo em silêncio: `savedWave` era `null` e nenhum
 * pedido recebia onda. Agora cada onda é uma linha real em `ondas_separacao` e
 * as tarefas pendentes recebem `onda_id`.
 */
type Cliente = any;

// `status_tarefa` nao tem `em_separacao` (esse valor e de `order_status`): o filtro nunca
// alcancava tarefa em separacao e a previa de ondas saia vazia. Mesmo filtro de `src/pages/Ondas.tsx`.
const STATUS_PENDENTES = ["pendente", "em_andamento"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Mesma regra das funcoes de movimentacao: quem grava tem papel na unidade.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, WavePlanningSchema);
    if (!parsed.ok) return parsed.resposta;
    const { zona, limite = 200, max_tarefas_por_onda = 50, descricao } = parsed.data as {
      zona?: string;
      limite?: number;
      max_tarefas_por_onda?: number;
      descricao?: string;
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    const consulta = () =>
      supabase
        .from("tarefas")
        .select("id, produto_id, quantidade, prioridade, zona, posicao_origem_id")
        .eq("tipo", "separacao")
        .in("status", STATUS_PENDENTES)
        .is("onda_id", null)
        .order("prioridade", { ascending: false })
        .limit(limite);
    const base = consulta();
    const { data: tarefas, error: erroTarefas } = zona ? await base.eq("zona", zona) : await base;
    if (erroTarefas) throw erroTarefas;

    if (!tarefas?.length) {
      return new Response(
        JSON.stringify({
          success: true,
          ondas_criadas: 0,
          ondas: [],
          mensagem: "Nenhuma tarefa pendente.",
        }),
        { headers },
      );
    }

    const lotes: Cliente[][] = [];
    for (const tarefa of tarefas as Cliente[]) {
      const ultimo = lotes[lotes.length - 1];
      if (!ultimo || ultimo.length >= max_tarefas_por_onda) lotes.push([tarefa]);
      else ultimo.push(tarefa);
    }

    const ondas: Record<string, unknown>[] = [];
    for (const [indice, lote] of lotes.entries()) {
      const zonasDoLote = [...new Set(lote.map((t) => t.zona).filter(Boolean))];
      const { data: onda, error: erroOnda } = await supabase
        .from("ondas_separacao")
        .insert({
          codigo: `ONDA-${Date.now()}-${indice + 1}`,
          status: "pendente",
          data_criacao: new Date().toISOString(),
          total_tarefas: lote.length,
          tarefas_concluidas: 0,
          prioridade: Math.max(...lote.map((t) => Number(t.prioridade) || 0)),
          zona_alvo: zona ?? (zonasDoLote.length === 1 ? String(zonasDoLote[0]) : null),
          responsavel_id: autor,
          descricao: descricao ?? `Onda planejada com ${lote.length} tarefa(s)`,
        })
        .select("id, codigo, status, total_tarefas")
        .single();
      if (erroOnda) throw erroOnda;

      const { error: erroVinculo } = await supabase
        .from("tarefas")
        .update({ onda_id: onda.id, updated_at: new Date().toISOString() })
        .in(
          "id",
          lote.map((t) => t.id),
        );
      if (erroVinculo) throw erroVinculo;

      ondas.push({
        ...onda,
        tarefas: lote.length,
        produtos: [...new Set(lote.map((t) => t.produto_id))].length,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        ondas_criadas: ondas.length,
        tarefas_alocadas: tarefas.length,
        ondas,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "wave-planning");
  }
});
