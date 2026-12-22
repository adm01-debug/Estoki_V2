import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { tenantDaSessao } from "../_shared/auth.ts";
import { ImportProductsSchema, validateInput } from "../_shared/schemas.ts";

/**
 * Importacao em lote de produtos para `produtos` (chave natural: tenant + sku).
 * Modos: `upsert` (padrao), `insert` (ignora SKU que ja existe) e `update` (so
 * altera existentes). O nome e obrigatorio no banco; item sem `nome`/`name`
 * reaproveita o nome atual no upsert/update e e ignorado quando e novo.
 */
type LinhaProduto = {
  tenant_id: string;
  sku: string;
  nome: string;
  unidade: string;
  ativo: boolean;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = await req.json().catch(() => null);
    const v = validateInput(ImportProductsSchema, raw);
    if (!v.success) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Dados invalidos", v.details ?? {});
    }
    const products = v.data.products as Array<{
      sku: string;
      nome?: string;
      name?: string;
      unidade?: string;
      categoria?: string;
    }>;
    const modo = (v.data.mode ?? "upsert") as "insert" | "upsert" | "update";

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const tenantId = await tenantDaSessao(req);
    if (!tenantId) {
      return erro(req, 403, CODIGOS.FORBIDDEN, "Nao foi possivel resolver o tenant da sessao.");
    }

    const skus = [...new Set(products.map((p) => p.sku.trim()).filter(Boolean))];
    const existentes = new Map<string, string>();
    for (let i = 0; i < skus.length; i += 200) {
      const bloco = skus.slice(i, i + 200);
      const { data, error } = await supabase
        .from("produtos")
        .select("sku, nome")
        .eq("tenant_id", tenantId)
        .in("sku", bloco);
      if (error) throw error;
      for (const p of (data ?? []) as Array<{ sku: string; nome: string }>) {
        existentes.set(p.sku, p.nome);
      }
    }

    const ignorados: Array<{ sku: string; motivo: string }> = [];
    let criados = 0;
    let atualizados = 0;
    const paraInserir: LinhaProduto[] = [];
    const paraAtualizar: Array<{ sku: string; nome: string; unidade: string }> = [];
    const vistos = new Set<string>();

    for (const p of products) {
      const sku = p.sku.trim();
      if (!sku) {
        ignorados.push({ sku: "", motivo: "sku vazio" });
        continue;
      }
      if (vistos.has(sku)) {
        ignorados.push({ sku, motivo: "sku repetido no lote" });
        continue;
      }
      vistos.add(sku);
      const nome = (p.nome ?? p.name ?? "").trim();
      const unidade = (p.unidade ?? "UN").trim().toUpperCase().slice(0, 20);
      const jaExiste = existentes.has(sku);

      if (modo === "insert") {
        if (jaExiste) {
          ignorados.push({ sku, motivo: "sku ja cadastrado" });
          continue;
        }
        if (!nome) {
          ignorados.push({ sku, motivo: "nome obrigatorio para produto novo" });
          continue;
        }
        paraInserir.push({ tenant_id: tenantId, sku, nome, unidade, ativo: true });
        criados++;
        continue;
      }

      if (modo === "update") {
        if (!jaExiste) {
          ignorados.push({ sku, motivo: "sku nao cadastrado" });
          continue;
        }
        paraAtualizar.push({ sku, nome: nome || existentes.get(sku) || sku, unidade });
        atualizados++;
        continue;
      }

      // upsert
      if (jaExiste) {
        paraAtualizar.push({ sku, nome: nome || existentes.get(sku) || sku, unidade });
        atualizados++;
      } else {
        if (!nome) {
          ignorados.push({ sku, motivo: "nome obrigatorio para produto novo" });
          continue;
        }
        paraInserir.push({ tenant_id: tenantId, sku, nome, unidade, ativo: true });
        criados++;
      }
    }

    for (let i = 0; i < paraInserir.length; i += 500) {
      const { error } = await supabase
        .from("produtos")
        .upsert(paraInserir.slice(i, i + 500), { onConflict: "tenant_id,sku" });
      if (error) throw error;
    }
    for (const linha of paraAtualizar) {
      const { error } = await supabase
        .from("produtos")
        .update({ nome: linha.nome, unidade: linha.unidade, updated_at: new Date().toISOString() })
        .eq("tenant_id", tenantId)
        .eq("sku", linha.sku);
      if (error) throw error;
    }

    await supabase.from("audit_log").insert({
      action: "products_imported",
      entity_type: "produto",
      entity_label: `${modo} (${products.length} itens)`,
      user_id: await usuarioDaSessao(req),
      new_values: { modo, criados, atualizados, ignorados: ignorados.length },
    });

    return new Response(
      JSON.stringify({
        success: true,
        modo,
        total: products.length,
        criados,
        atualizados,
        ignorados: ignorados.length,
        motivos: ignorados.slice(0, 50),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "import-products");
  }
});
