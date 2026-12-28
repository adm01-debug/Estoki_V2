import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { validateInput } from "../_shared/schemas.ts";
/**
 * Divide um romaneio de expedicao em dois.
 *
 * Move os itens escolhidos para um romaneio novo, que herda rota, veiculo,
 * motorista, data prevista e responsavel do original. Os totais de entregas e
 * peso dos dois sao recalculados a partir de `romaneio_itens` — os contadores
 * do romaneio original ficariam mentindo se so os itens mudassem de lugar.
 *
 * Guarda: romaneio `em_transito`, `entregue`, `parcial` ou `cancelado` nao
 * pode ser dividido (a carga ja saiu). `total_volumes` do novo romaneio nasce
 * 0 porque volume e unidade de embalagem, nao derivavel dos itens.
 */
const SplitSchema = z.object({
  romaneio_id: z.string().uuid(),
  codigo_novo: z.string().trim().min(1).max(60),
  item_ids: z.array(z.string().uuid()).min(1).max(500).optional(),
}).refine((d) => d.item_ids, { message: "informe item_ids" });

type Totais = { total_entregas: number; total_peso_kg: number };

function somar(itens: Array<{ peso_kg: number | null }> | null): Totais {
  const pesoSomado = (itens ?? []).reduce((acc, i) => acc + Number(i.peso_kg ?? 0), 0);
  return { total_entregas: itens?.length ?? 0, total_peso_kg: Number(pesoSomado.toFixed(3)) };
}

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof SplitSchema>>(SplitSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { romaneio_id, codigo_novo, item_ids } = v.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: romaneio, error: erroRomaneio } = await supabase
      .from("romaneios")
      .select("id, codigo, status, data_prevista_entrega, motorista, placa_veiculo, tipo_veiculo, rota, responsavel_id")
      .eq("id", romaneio_id)
      .maybeSingle();
    if (erroRomaneio) throw erroRomaneio;
    if (!romaneio) return erro(req, 404, CODIGOS.NOT_FOUND, "romaneio nao encontrado");

    const divideis = new Set(["rascunho", "confirmado"]);
    if (!divideis.has(romaneio.status)) {
      return erro(req, 409, CODIGOS.CONFLICT, `romaneio ${romaneio.codigo} esta '${romaneio.status}' e nao pode ser dividido`);
    }

    const { data: itens, error: erroItens } = await supabase
      .from("romaneio_itens")
      .select("id")
      .eq("romaneio_id", romaneio_id)
      .in("id", item_ids!);
    if (erroItens) throw erroItens;
    if ((itens ?? []).length !== new Set(item_ids).size) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "algum item informado nao pertence ao romaneio");
    }

    const { data: restantes, error: erroRestantes } = await supabase
      .from("romaneio_itens")
      .select("id")
      .eq("romaneio_id", romaneio_id)
      .not("id", "in", `(${item_ids!.join(",")})`)
      .limit(20_000);
    if (erroRestantes) throw erroRestantes;
    if ((restantes ?? []).length === 0) {
      return erro(req, 409, CODIGOS.CONFLICT, "nao da para mover todos os itens: o romaneio de origem ficaria vazio");
    }

    const { data: novo, error: erroNovo } = await supabase
      .from("romaneios")
      .insert({
        codigo: codigo_novo,
        status: "rascunho",
        data_prevista_entrega: romaneio.data_prevista_entrega,
        motorista: romaneio.motorista,
        placa_veiculo: romaneio.placa_veiculo,
        tipo_veiculo: romaneio.tipo_veiculo,
        rota: romaneio.rota,
        responsavel_id: romaneio.responsavel_id,
      })
      .select("id, codigo")
      .single();
    if (erroNovo) {
      if ((erroNovo as { code?: string }).code === "23505") {
        return erro(req, 409, CODIGOS.CONFLICT, `ja existe romaneio com codigo '${codigo_novo}'`);
      }
      throw erroNovo;
    }

    const { error: erroMover } = await supabase
      .from("romaneio_itens")
      .update({ romaneio_id: novo.id })
      .in("id", item_ids!);
    if (erroMover) {
      await supabase.from("romaneios").delete().eq("id", novo.id);
      throw erroMover;
    }

    const itensOrigem = await supabase.from("romaneio_itens").select("peso_kg").eq("romaneio_id", romaneio_id).limit(20_000);
    if (itensOrigem.error) throw itensOrigem.error;
    const itensNovo = await supabase.from("romaneio_itens").select("peso_kg").eq("romaneio_id", novo.id).limit(20_000);
    if (itensNovo.error) throw itensNovo.error;
    const totaisOrigem = somar(itensOrigem.data);
    const totaisNovo = somar(itensNovo.data);
    const agora = new Date().toISOString();
    await supabase.from("romaneios").update({ ...totaisOrigem, updated_at: agora }).eq("id", romaneio_id);
    await supabase.from("romaneios").update({ ...totaisNovo, total_volumes: 0, updated_at: agora }).eq("id", novo.id);

    return new Response(
      JSON.stringify({
        success: true,
        function: "packing-split",
        origem: { id: romaneio.id, codigo: romaneio.codigo, ...totaisOrigem },
        novo: { id: novo.id, codigo: novo.codigo, ...totaisNovo, total_volumes: 0 },
        itens_movidos: itens!.length,
      }),
      { status: 201, headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "packing-split");
  }
});
