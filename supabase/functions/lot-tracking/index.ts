// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { LotTrackingSchema, validateInput } from "../_shared/schemas.ts";
import { semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Escrita de lote com service role: sem sessao, qualquer portador da chave publica mexia no estoque.
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const __raw = await req.json().catch(() => ({}));
    const __v = validateInput<z.infer<typeof LotTrackingSchema>>(LotTrackingSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const { action, lot_number, product_id, quantity, location, metadata } = __v.data;

    if (!action || !lot_number) throw new Error("action e lot_number são obrigatórios");

    let result;

    switch (action) {
      case "create":
        result = await supabase
          .from("inventory_lots")
          .insert({
            batch_number: lot_number,
            product_id,
            quantity,
            location,
            received_at: new Date().toISOString(),
            status: "active",
            metadata,
          })
          .select()
          .single();
        break;

      case "move": {
        const { data: loteMovido, error: erroMove } = await supabase
          .from("inventory_lots")
          .update({ location })
          .eq("batch_number", lot_number)
          .select()
          .single();
        // Etapa 294: antes o erro do update era descartado e a resposta dizia sucesso
        // com o lote parado na posicao antiga.
        if (erroMove) throw new Error(`Falha ao mover o lote: ${erroMove.message}`);
        const { error: erroTrilhaMove } = await supabase.from("lot_movements").insert({
          lot_number,
          movement_type: "transfer",
          to_location: location,
        });
        if (erroTrilhaMove) console.error("lot_movements (transfer):", erroTrilhaMove.message);
        result = { data: loteMovido };
        break;
      }

      case "consume": {
        const { data: lot } = await supabase
          .from("inventory_lots")
          .select("quantity")
          .eq("batch_number", lot_number)
          .single();

        // O schema ja garante quantity; o TS nao enxerga o refine por acao.
        if (quantity === undefined) throw new Error("consume exige quantity");
        if (!lot || lot.quantity < quantity) throw new Error("Quantidade insuficiente no lote");

        const { data: loteConsumido, error: erroConsumo } = await supabase
          .from("inventory_lots")
          .update({ quantity: lot.quantity - quantity })
          .eq("batch_number", lot_number)
          .select()
          .single();
        // Etapa 294: o saldo do lote e a escrita de maior risco da funcao; erro silencioso
        // aqui fazia a tela mostrar consumo concluido com saldo intacto.
        if (erroConsumo) throw new Error(`Falha ao consumir o lote: ${erroConsumo.message}`);

        const { error: erroTrilhaConsumo } = await supabase.from("lot_movements").insert({
          lot_number,
          movement_type: "consumption",
          quantity,
        });
        if (erroTrilhaConsumo) {
          console.error("lot_movements (consumption):", erroTrilhaConsumo.message);
        }
        result = { data: loteConsumido };
        break;
      }

      case "history":
        result = await supabase
          .from("lot_movements")
          .select("*")
          .eq("lot_number", lot_number)
          .order("created_at", { ascending: false });
        break;

      default:
        throw new Error("Ação inválida");
    }

    return new Response(JSON.stringify({ success: true, data: result?.data }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 400,
    });
  }
});
