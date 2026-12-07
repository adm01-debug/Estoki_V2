import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CarrierTrackSchema } from "../_shared/schemas.ts";
import { hasCredentials, track as correiosTrack } from "../_shared/correios.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { corpoValidado, erroInterno } from "../_shared/envelope.ts";
import { podePersistir, resolverRastreio } from "../_shared/rastreio.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    // O contrato publico (public/openapi.json) declara /carrier-track como GET com
    // ?codigo=&transportadora=. A funcao so lia corpo JSON, entao a chamada conforme
    // documentada caia em 422. GET agora e convertido para o mesmo schema do POST.
    let reqCorpo = req;
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams;
      reqCorpo = new Request(req.url, {
        method: "POST",
        headers: req.headers,
        body: JSON.stringify({
          tracking_number: q.get("codigo") ?? q.get("tracking_number") ?? "",
          carrier: q.get("transportadora") ?? q.get("carrier") ?? undefined,
        }),
      });
    }
    const corpo = await corpoValidado(reqCorpo, CarrierTrackSchema);
    if (!corpo.ok) return corpo.resposta;

    const { tracking_number, carrier } = corpo.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const rastreio = await resolverRastreio(tracking_number, carrier, {
      buscar: correiosTrack,
      temCredencial: hasCredentials,
    });

    if (rastreio.modo === "indisponivel") {
      console.warn(`[carrier-track] ${tracking_number}: sem rastreio real (${rastreio.motivo})`);
    }

    // Persistencia: so rastreio REAL entra no banco.
    //
    // Duas armadilhas corrigidas aqui, as duas invisiveis antes:
    // 1. a coluna gravada era `status`, que NAO existe em `shipments` (o schema tem `current_status`,
    //    ver src/integrations/supabase/types.ts) -- o PostgREST devolvia erro de coluna inexistente;
    // 2. o erro vinha em `{ error }` no RESULTADO, nao como excecao, e o try/catch que envolvia o
    //    update nunca disparava. Resultado: `tracking_events` e `last_tracking_update` nunca foram
    //    salvos e ninguem soube.
    //
    // O cliente aqui usa `service_role`, que ignora RLS: um `.eq("tracking_number", ...)` solto
    // escreveria no embarque de OUTRO tenant que tenha o mesmo codigo. Por isso a busca vem primeiro
    // e a escrita so acontece quando o codigo identifica UM embarque. Escopo por tenant de verdade
    // depende do helper da etapa 007 (`_shared/tenant.ts`, que ainda nao existe).
    let persistido = false;
    let persistenciaErro: string | null = null;

    if (podePersistir(rastreio)) {
      const { data: alvos, error: erroBusca } = await supabase
        .from("shipments")
        .select("id")
        .eq("tracking_number", tracking_number)
        .limit(2);

      if (erroBusca) {
        persistenciaErro = erroBusca.message;
      } else if (!alvos || alvos.length === 0) {
        persistenciaErro = "nenhum embarque com este codigo de rastreio";
      } else if (alvos.length > 1) {
        persistenciaErro =
          "mais de um embarque com este codigo; gravacao recusada para nao escrever no embarque errado";
      } else {
        const { data: gravados, error: erroUpdate } = await supabase
          .from("shipments")
          .update({
            current_status: rastreio.statusAtual,
            last_tracking_update: new Date().toISOString(),
            tracking_events: rastreio.eventos,
          })
          .eq("id", alvos[0].id)
          .select("id");

        if (erroUpdate) {
          persistenciaErro = erroUpdate.message;
        } else if (!gravados || gravados.length === 0) {
          persistenciaErro = "a gravacao nao afetou nenhuma linha";
        } else {
          persistido = true;
        }
      }

      if (persistenciaErro) {
        console.error(`[carrier-track] ${tracking_number}: falha ao gravar -- ${persistenciaErro}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        mode: rastreio.modo,
        motivo: rastreio.motivo,
        tracking_number,
        carrier,
        current_status: rastreio.statusAtual,
        events: rastreio.eventos,
        persistido,
        persistencia_erro: persistenciaErro,
      }),
      { headers },
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return erroInterno(req, msg, "carrier-track");
  }
});
