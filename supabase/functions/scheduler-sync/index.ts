import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { registrarRodadaCron } from "../_shared/integration-log.ts";

/**
 * Sincronizacao diaria das fontes externas: dispara `produtos-sync` (catalogo
 * do ERP para `produtos`) e `inventory-sync` (reconcilia `lotes` com
 * `estoque_posicao`). Antes era eco de payload e nenhuma das duas rodava
 * agendada.
 *
 * `inventory-sync` so reporta por padrao; o corpo aceita `aplicar: true` para
 * corrigir `lotes.quantidade_atual`. `produtos-sync` respeita a credencial de
 * origem que ele mesmo valida — se ela nao estiver configurada, ele responde
 * 503 e a rodada termina `ok: false` com o motivo, sem mascarar.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  const base = Deno.env.get("SUPABASE_URL") ?? "";
  const chave = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  async function chamar(nome: string, corpo: Record<string, unknown>) {
    try {
      const resposta = await fetchExterno(`${base}/functions/v1/${nome}`, {
        servico: "interno",
        timeoutMs: 30_000,
        falharEmErroHttp: false,
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
        body: JSON.stringify(corpo),
      });
      const texto = await resposta.text();
      let parseado: unknown = texto.slice(0, 400);
      try {
        parseado = JSON.parse(texto);
      } catch {
        // corpo nao-JSON: mantem o trecho
      }
      return { funcao: nome, status: resposta.status, ok: resposta.ok, corpo: parseado };
    } catch (e) {
      return { funcao: nome, status: 0, ok: false, erro: e instanceof Error ? e.message : String(e) };
    }
  }

  try {
    const corpo = await req.json().catch(() => ({}));
    const aplicar = corpo?.aplicar === true;

    const produtos = await chamar("produtos-sync", {});
    const inventario = await chamar("inventory-sync", { aplicar });
    const resultados = [produtos, inventario];
    const ok = resultados.every((r) => r.ok);

    await registrarRodadaCron(supabase, "scheduler-sync", {
      ok,
      detalhe: { produtos: produtos.status, inventory: inventario.status, aplicar },
      erro: ok ? undefined : resultados.filter((r) => !r.ok).map((r) => `${r.funcao}:${r.status}`).join(", "),
    });

    return new Response(
      JSON.stringify({ success: ok, aplicar, resultados }),
      { status: ok ? 200 : 207, headers },
    );
  } catch (error) {
    await registrarRodadaCron(supabase, "scheduler-sync", {
      ok: false,
      erro: error instanceof Error ? error.message : String(error),
    });
    return erroInterno(req, error, "scheduler-sync");
  }
});
