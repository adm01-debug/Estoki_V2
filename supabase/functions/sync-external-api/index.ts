import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Sync externo (o `external-sync` da documentacao tecnica). Antes era eco de
 * payload: nao lia configuracao, nao chamava API, nao gravava nada.
 *
 * A URL/metodo/headers/corpo da API de destino ficam em `system_settings` com
 * a chave `external_api_sync` (por tenant):
 *   { "url": "https://...", "method": "GET|POST|...", "headers": {...}, "body": {...} }
 * A funcao le a configuracao, chama a API externa via `fetchExterno` (timeout e
 * log de integracao), registra o resultado em `integration_logs` e devolve o
 * status/contagem de registros. Sem configuracao, responde 422 dizendo onde
 * cadastrar -- nao finge sucesso.
 *
 * O corpo opcional `{ override_url?, override_body? }` permite ao operador
 * testar uma URL/consulta especifica sem alterar a configuracao salva.
 */
const Schema = z.object({
  override_url: z.string().url().optional(),
  override_body: z.record(z.unknown()).optional(),
  force: z.boolean().optional(),
}).passthrough();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST" && req.method !== "GET") {
    return metodoNaoPermitido(req, ["GET", "POST", "OPTIONS"]);
  }

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const v = Schema.safeParse(raw ?? {});
    if (!v.success) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Dados invalidos", {
        detalhes: v.error.issues.map((i) => ({ campo: i.path.join("."), erro: i.message })),
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const { data: cfgRow, error: erroCfg } = await supabase
      .from("system_settings")
      .select("key, value")
      .eq("key", "external_api_sync")
      .limit(1)
      .maybeSingle();
    if (erroCfg) throw erroCfg;

    const cfg = (cfgRow?.value ?? {}) as {
      url?: string;
      method?: string;
      headers?: Record<string, string>;
      body?: Record<string, unknown>;
    };
    const url = v.data.override_url ?? cfg.url;
    if (!url) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        "Sync externo nao configurado. Cadastre em system_settings a chave external_api_sync com { url, method?, headers?, body? }.",
        { chave: "external_api_sync", configurado: false },
      );
    }
    let alvo: URL;
    try {
      alvo = new URL(url);
    } catch {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "URL de destino invalida.", { url });
    }
    if (alvo.protocol !== "https:" && alvo.protocol !== "http:") {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "URL deve usar http ou https.", {
        protocolo: alvo.protocol,
      });
    }

    const metodo = (cfg.method ?? "POST").toUpperCase();
    const corpoFinal = v.data.override_body ?? cfg.body ?? null;
    const cabecalhos: Record<string, string> = {
      Accept: "application/json",
      ...(cfg.headers ?? {}),
    };
    let corpoTexto: string | undefined;
    if (corpoFinal && metodo !== "GET" && metodo !== "HEAD") {
      corpoTexto = JSON.stringify(corpoFinal);
      cabecalhos["Content-Type"] = "application/json";
    }

    const usuario = await usuarioDaSessao(req);
    const inicio = Date.now();
    let resposta: Response;
    try {
      resposta = await fetchExterno(alvo.toString(), {
        servico: "sync-external-api",
        timeoutMs: 30_000,
        falharEmErroHttp: false,
        method: metodo,
        headers: cabecalhos,
        body: corpoTexto,
      });
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : String(e);
      await supabase.from("integration_logs").insert({
        integration: "sync-external-api",
        action: "sync",
        request: { url: alvo.origin + alvo.pathname, method: metodo, usuario },
        response: { erro: mensagem },
        status: "error",
      });
      return erro(req, 502, CODIGOS.DEPENDENCY_ERROR, "Falha ao chamar a API externa.", {
        erro: mensagem,
      });
    }

    const texto = await resposta.text();
    let json: unknown = null;
    try {
      json = JSON.parse(texto);
    } catch {
      json = null;
    }
    const registros = Array.isArray(json)
      ? json.length
      : Array.isArray((json as { data?: unknown })?.data)
      ? ((json as { data: unknown[] }).data).length
      : null;

    const { error: erroLog } = await supabase.from("integration_logs").insert({
      integration: "sync-external-api",
      action: "sync",
      request: {
        url: alvo.origin + alvo.pathname,
        method: metodo,
        usuario,
        force: v.data.force === true,
      },
      response: { status: resposta.status, bytes: texto.length, registros },
      status: resposta.ok ? "success" : "error",
    });
    if (erroLog) console.error("[sync-external-api] falha ao registrar integration_logs:", erroLog);

    return new Response(
      JSON.stringify({
        success: resposta.ok,
        function: "sync-external-api",
        url: alvo.origin + alvo.pathname,
        method: metodo,
        status: resposta.status,
        duracao_ms: Date.now() - inicio,
        registros,
        data: json,
      }),
      { status: resposta.ok ? 200 : 502, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "sync-external-api");
  }
});
