// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, semValidacao } from "../_shared/envelope.ts";
import { sequenciarTarefas, type TarefaParaRota } from "../_shared/ondaRota.ts";
import { validateInput } from "../_shared/schemas.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Otimiza a ordem de visita de uma onda de separacao e grava o resultado em
 * `ondas_separacao.rota` — a coluna que a tela `src/pages/Ondas.tsx` exibe.
 *
 * Antes esta funcao:
 *  - resolvia os pedidos da onda por `ondas_separacao.pedidos_ids`, coluna que
 *    nao existe em nenhuma migration, entao `wave_id` sozinho sempre respondia
 *    "Nenhum pedido na onda";
 *  - gravava `status: "otimizada"` no enum `status_onda`, que so aceita
 *    pendente/em_andamento/concluida/cancelada — o UPDATE falhava e o erro era
 *    descartado, entao a rota nunca chegava ao banco.
 *
 * Agora a onda e resolvida pelas tarefas reais (`tarefas.onda_id` x
 * `posicoes_estoque.codigo`) e o resultado e o texto da rota.
 */
type Cliente = any;

const BodySchema = z
  .object({
    wave_id: z.string().uuid().optional(),
    order_ids: z.array(z.string().uuid()).optional(),
    seeds: z.number().int().min(1).max(10).optional(),
  })
  .refine((d) => Boolean(d.wave_id) || Boolean(d.order_ids && d.order_ids.length > 0), {
    message: "Informe wave_id ou order_ids",
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const raw = await req.json().catch(() => ({}));
    // `validateInput<T>` recebe o tipo explicito: sem ele o `.refine()` acima faz o `z.ZodSchema<T>`
    // resolver para `ZodEffects<...>`, e o TS estoura com TS2589 (F340).
    type WaveBody = z.infer<typeof BodySchema>;
    const v = validateInput<WaveBody>(BodySchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { wave_id, order_ids, seeds } = v.data;

    let tarefas: TarefaParaRota[] = [];
    let origem: "onda" | "pedidos" = "onda";

    if (wave_id) {
      const { data: onda, error: erroOnda } = await supabase
        .from("ondas_separacao")
        .select("id, codigo")
        .eq("id", wave_id)
        .maybeSingle();
      if (erroOnda) throw erroOnda;
      if (!onda) return erro(req, 404, CODIGOS.NOT_FOUND, "Onda não encontrada");

      const { data: linhas, error: erroTarefas } = await supabase
        .from("tarefas")
        .select("id, quantidade, zona, produto_id, posicao:posicoes_estoque!posicao_origem_id(codigo)")
        .eq("onda_id", wave_id);
      if (erroTarefas) throw erroTarefas;

      tarefas = (linhas ?? []).map((t: Cliente) => ({
        id: String(t.id),
        endereco: t.posicao?.codigo ?? null,
        zona: t.zona ?? null,
        produto_id: t.produto_id ?? null,
        quantidade: t.quantidade ?? 0,
      }));
      if (tarefas.length === 0) {
        return erro(req, 422, CODIGOS.VALIDATION_ERROR, "A onda não tem tarefas de separação");
      }
    } else {
      origem = "pedidos";
      const { data: itens, error: erroItens } = await supabase
        .from("order_items")
        .select("order_id, product_id, quantity, produto:produtos!product_id(primary_location)")
        .in("order_id", order_ids ?? []);
      if (erroItens) throw erroItens;
      tarefas = (itens ?? []).map((it: Cliente) => ({
        id: `${it.order_id}:${it.product_id}`,
        endereco: it.produto?.primary_location ?? null,
        produto_id: it.product_id ?? null,
        quantidade: it.quantity ?? 0,
      }));
      if (tarefas.length === 0) return erro(req, 404, CODIGOS.NOT_FOUND, "Nenhum item nos pedidos");
    }

    const rota = sequenciarTarefas(tarefas, { seeds });

    if (wave_id) {
      const { error: erroPersistencia } = await supabase
        .from("ondas_separacao")
        .update({ rota: rota.resumo, updated_at: new Date().toISOString() })
        .eq("id", wave_id);
      if (erroPersistencia) throw erroPersistencia;
    }

    return new Response(
      JSON.stringify({
        success: true,
        wave_id: wave_id ?? null,
        origem,
        total_tarefas: rota.total_tarefas,
        total_posicoes: rota.total_posicoes,
        sem_endereco: rota.sem_endereco,
        resumo: rota.resumo,
        optimization: {
          algorithm: "nearest_neighbor + 2-opt",
          seeds: seeds ?? Math.min(5, Math.max(1, rota.total_posicoes)),
          baseline_distance: rota.distancia_base,
          optimized_distance: rota.distancia_otimizada,
          improvement_pct: rota.ganho_pct,
        },
        sequence: rota.itens,
      }),
      { headers }
    );
  } catch (error) {
    return erroInterno(req, error, "wave-optimize");
  }
});
