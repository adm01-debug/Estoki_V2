import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { GeneratePutawayListSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof GeneratePutawayListSchema>>(
      GeneratePutawayListSchema,
      raw,
    );
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { receivingId, items } = v.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const putawayList = [];
    for (const item of items) {
      const { data: location } = await supabase
        .from("locations")
        .select("*")
        .eq("zone", item.preferredZone || "A")
        .eq("status", "available")
        .order("occupancy")
        .limit(1)
        .single();
      if (!location) {
        const { data: anyLoc } = await supabase
          .from("locations")
          .select("*")
          .eq("status", "available")
          .order("occupancy")
          .limit(1)
          .single();
        if (anyLoc) putawayList.push({ ...item, locationId: anyLoc.id, locationCode: anyLoc.code });
      } else {
        putawayList.push({ ...item, locationId: location.id, locationCode: location.code });
      }
    }
    const { data: putaway, error } = await supabase
      .from("putaway_orders")
      .insert({ receiving_id: receivingId, items: putawayList, status: "pending" })
      .select()
      .single();
    if (error) throw error;
    return new Response(JSON.stringify({ putawayOrder: putaway, items: putawayList }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
