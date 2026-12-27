// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CarrierTrackSchema } from "../_shared/schemas.ts";
import { hasCredentials, track as correiosTrack } from "../_shared/correios.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { CODIGOS, corpoValidado, erro, erroInterno } from "../_shared/envelope.ts";
import { podePersistir, resolverRastreio } from "../_shared/rastreio.ts";
import { requestIdFrom, withLogging } from "../_shared/logger.ts";

// F279: sem withLogging, Correios degradado nao aparecia em /admin/saude-backend.
Deno.serve(withLogging("carrier-track", async (req: Request) => {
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
        // Mesmo id de `req`: senão o 422 sai com um request_id que não é o do log.
        headers: { ...Object.fromEntries(req.headers), "x-request-id": requestIdFrom(req) },
        body: JSON.stringify({
          tracking_number: q.get("codigo") ?? q.get("tracking_number") ?? "",
          carrier: q.get("transportadora") ?? q.get("carrier") ?? undefined,
        }),
      });
    }
    const corpo = await corpoValidado(reqCorpo, CarrierTrackSchema);
    if (!corpo.ok) return corpo.resposta;

    const { tracking_number, carrier } = corpo.data;
    // Client do usuário (não service_role): shipments tem RLS por tenant
    // (shipments_update_tenant, tenant_id = effective_tenant_id()) — isso faz o UPDATE abaixo
    // falhar com 0 linhas afetadas (tratado mais abaixo) em vez de gravar no embarque de outro
    // tenant quando o tracking_number colide entre tenants.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization")! },
        },
      },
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
    // O cliente agora e o do usuario (authenticated, nao mais service_role): a policy
    // shipments_update_tenant (tenant_id = effective_tenant_id()) faz o UPDATE abaixo afetar 0
    // linhas se o `tracking_number` colidir com o embarque de OUTRO tenant, tratado como
    // "a gravacao nao afetou nenhuma linha" mais abaixo. A busca por `.eq("tracking_number", ...)`
    // ainda enxerga outros tenants (shipments_select_authenticated nao filtra por tenant), por
    // isso o `.limit(2)`/recusa de ambiguidade abaixo continuam necessarios mesmo com RLS na escrita.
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

    const corpoResposta = {
      success: true,
      mode: rastreio.modo,
      motivo: rastreio.motivo,
      tracking_number,
      carrier,
      current_status: rastreio.statusAtual,
      events: rastreio.eventos,
      persistido,
      persistencia_erro: persistenciaErro,
    };

    // "indisponivel" nao e mais 200: o chamador precisa saber que a consulta de verdade falhou
    // (sem credencial ou a transportadora nao respondeu), nao que o codigo foi checado e nao tem
    // rastreio real. `erro()` ja inclui o corpo do envelope; os campos extras acima tambem viajam
    // para quem quiser o detalhe sem decidir so pelo status.
    if (rastreio.modo === "indisponivel") {
      return erro(
        req,
        503,
        CODIGOS.DEPENDENCY_ERROR,
        rastreio.motivo ?? "Rastreio indisponível",
        corpoResposta,
      );
    }

    return new Response(JSON.stringify(corpoResposta), { headers });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return erroInterno(req, msg, "carrier-track");
  }
}));
