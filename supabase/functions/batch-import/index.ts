import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { BatchImportSchema, validateInput } from "../_shared/schemas.ts";

/**
 * Importacao em lote de produtos, recebimento, enderecos e ajuste de estoque.
 *
 * A versao anterior usava o schema antigo (`products`, `categories`,
 * `units_of_measure`, `suppliers`, `receiving_documents`) e gravava o resumo em
 * `import_logs`: nenhuma dessas tabelas existe, entao TODA importacao falhava e
 * o log tambem. Agora segue o modelo canonico do app — `produtos`,
 * `categorias`, `receivings`/`receiving_items`, `posicoes_estoque` e
 * `estoque_posicao` — e registra o resumo em `audit_log`.
 */

// deno-lint-ignore no-explicit-any
type Cliente = any;

interface ResultadoImportacao {
  total: number;
  success: number;
  errors: number;
  errorDetails: Array<{ row: number; error: string }>;
}

function novoResultado(total: number): ResultadoImportacao {
  return { total, success: 0, errors: 0, errorDetails: [] };
}

function mensagemErro(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput(BatchImportSchema, raw);
    if (!v.success) {
      return new Response(JSON.stringify({ success: false, error: v.error, details: v.details }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const { type, data } = v.data as {
      type: string;
      data: unknown;
      options?: Record<string, unknown>;
    };
    const options = ((v.data as { options?: Record<string, unknown> }).options ?? {}) as {
      skip_errors?: boolean;
      update_existing?: boolean;
      batch_size?: number;
    };
    const skipErrors = options.skip_errors ?? true;
    const updateExisting = options.update_existing ?? true;

    let result: ResultadoImportacao;
    switch (type) {
      case "products":
        result = await importarProdutos(supabase, data as Record<string, unknown>[], {
          skipErrors,
          updateExisting,
        });
        break;
      case "receiving":
        result = await importarRecebimento(supabase, data as Record<string, unknown>, { skipErrors });
        break;
      case "locations":
        result = await importarPosicoes(supabase, data as Record<string, unknown>[], {
          skipErrors,
          updateExisting,
        });
        break;
      case "stock_adjustment":
        result = await importarAjusteEstoque(supabase, data as Record<string, unknown>[], {
          skipErrors,
        });
        break;
      default:
        throw new Error(`Tipo de importacao nao suportado: ${type}`);
    }

    await supabase.from("audit_log").insert({
      action: "batch_import",
      entity_type: "importacao",
      new_values: {
        tipo: type,
        total: result.total,
        sucesso: result.success,
        erros: result.errors,
        primeiros_erros: result.errorDetails.slice(0, 20),
        opcoes: options,
      },
    });

    return new Response(JSON.stringify({ success: true, result }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[batch-import] Error:", error);
    return new Response(JSON.stringify({ success: false, error: mensagemErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});

async function importarProdutos(
  supabase: Cliente,
  produtos: Record<string, unknown>[],
  options: { skipErrors: boolean; updateExisting: boolean }
): Promise<ResultadoImportacao> {
  const result = novoResultado(produtos.length);

  const { data: categorias } = await supabase.from("categorias").select("id, nome");
  const categoriasPorNome = new Map<string, string>(
    (categorias ?? []).map((c: { id: string; nome: string }) => [c.nome.toLowerCase(), c.id])
  );

  for (let i = 0; i < produtos.length; i++) {
    const linha = produtos[i];
    try {
      const sku = String(linha.sku ?? "").trim();
      const nome = String(linha.nome ?? linha.name ?? "").trim();
      if (!sku || !nome) throw new Error("sku e nome sao obrigatorios");

      const dados: Record<string, unknown> = {
        sku,
        nome,
        descricao: linha.descricao ?? linha.description ?? null,
        barcode: linha.barcode ?? null,
        unidade: linha.unidade ?? linha.unit_code ?? "UN",
        peso_unitario: linha.peso_unitario ?? linha.weight ?? null,
        volume_unitario: linha.volume_unitario ?? null,
        estoque_minimo: Number(linha.estoque_minimo ?? linha.min_stock ?? 0),
        estoque_maximo: linha.estoque_maximo ?? linha.max_stock ?? null,
        ponto_pedido: linha.ponto_pedido ?? null,
      };

      const categoriaCodigo = linha.categoria ?? linha.category_code ?? linha.categoria_nome;
      if (typeof categoriaCodigo === "string") {
        const id = categoriasPorNome.get(categoriaCodigo.toLowerCase());
        if (id) dados.categoria_id = id;
      }

      const { data: existente, error: erroBusca } = await supabase
        .from("produtos")
        .select("id")
        .eq("sku", sku)
        .maybeSingle();
      if (erroBusca) throw erroBusca;

      if (existente) {
        if (!options.updateExisting) throw new Error(`SKU ${sku} ja existe`);
        const { error } = await supabase.from("produtos").update(dados).eq("id", existente.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("produtos").insert(dados);
        if (error) throw error;
      }
      result.success++;
    } catch (error) {
      result.errors++;
      result.errorDetails.push({ row: i + 1, error: mensagemErro(error) });
      if (!options.skipErrors) throw error;
    }
  }
  return result;
}

async function importarRecebimento(
  supabase: Cliente,
  recebimento: Record<string, unknown>,
  options: { skipErrors: boolean }
): Promise<ResultadoImportacao> {
  const itens = (recebimento.items ?? []) as Record<string, unknown>[];
  const result = novoResultado(itens.length);

  const { data: doc, error: erroDoc } = await supabase
    .from("receivings")
    .insert({
      receiving_number: String(recebimento.document_number ?? `IMP-${Date.now()}`),
      status: "pendente",
      items: itens.length,
    })
    .select("id")
    .single();
  if (erroDoc) throw erroDoc;

  for (let i = 0; i < itens.length; i++) {
    const item = itens[i];
    try {
      const { data: produto, error: erroProduto } = await supabase
        .from("produtos")
        .select("id")
        .eq("sku", String(item.sku ?? ""))
        .maybeSingle();
      if (erroProduto) throw erroProduto;
      if (!produto) throw new Error(`Produto nao encontrado: ${item.sku}`);

      const { error } = await supabase.from("receiving_items").insert({
        receiving_id: doc.id,
        product_id: produto.id,
        expected_quantity: Number(item.quantity ?? 0),
        received_quantity: 0,
        lot_number: item.lot_number ?? null,
        expiration_date: item.expiry_date ?? null,
        notes: item.location_code ? `Endereco previsto: ${item.location_code}` : null,
        status: "pendente",
      });
      if (error) throw error;
      result.success++;
    } catch (error) {
      result.errors++;
      result.errorDetails.push({ row: i + 1, error: mensagemErro(error) });
      if (!options.skipErrors) throw error;
    }
  }
  return result;
}

async function importarPosicoes(
  supabase: Cliente,
  posicoes: Record<string, unknown>[],
  options: { skipErrors: boolean; updateExisting: boolean }
): Promise<ResultadoImportacao> {
  const result = novoResultado(posicoes.length);

  for (let i = 0; i < posicoes.length; i++) {
    const linha = posicoes[i];
    try {
      const codigo = String(linha.codigo ?? linha.code ?? "").trim();
      if (!codigo) throw new Error("codigo e obrigatorio");

      const dados = {
        codigo,
        zona: linha.zona ?? linha.zone ?? null,
        nivel: linha.nivel ?? linha.level ?? null,
        box: linha.box ?? linha.bin ?? null,
        secao: linha.secao ?? linha.rack ?? null,
        tipo: linha.tipo ?? linha.type ?? "armazenagem",
      };

      const { data: existente, error: erroBusca } = await supabase
        .from("posicoes_estoque")
        .select("id")
        .eq("codigo", codigo)
        .maybeSingle();
      if (erroBusca) throw erroBusca;

      if (existente) {
        if (!options.updateExisting) throw new Error(`Endereco ${codigo} ja existe`);
        const { error } = await supabase.from("posicoes_estoque").update(dados).eq("id", existente.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("posicoes_estoque").insert(dados);
        if (error) throw error;
      }
      result.success++;
    } catch (error) {
      result.errors++;
      result.errorDetails.push({ row: i + 1, error: mensagemErro(error) });
      if (!options.skipErrors) throw error;
    }
  }
  return result;
}

async function importarAjusteEstoque(
  supabase: Cliente,
  ajustes: Record<string, unknown>[],
  options: { skipErrors: boolean }
): Promise<ResultadoImportacao> {
  const result = novoResultado(ajustes.length);

  for (let i = 0; i < ajustes.length; i++) {
    const ajuste = ajustes[i];
    try {
      const { data: produto, error: erroProduto } = await supabase
        .from("produtos")
        .select("id")
        .eq("sku", String(ajuste.sku ?? ""))
        .maybeSingle();
      if (erroProduto) throw erroProduto;
      if (!produto) throw new Error(`Produto nao encontrado: ${ajuste.sku}`);

      const codigoPosicao = String(ajuste.posicao ?? ajuste.location_code ?? "").trim();
      const { data: posicao, error: erroPosicao } = await supabase
        .from("posicoes_estoque")
        .select("id")
        .eq("codigo", codigoPosicao)
        .maybeSingle();
      if (erroPosicao) throw erroPosicao;
      if (!posicao) throw new Error(`Endereco nao encontrado: ${codigoPosicao}`);

      const quantidade = Number(ajuste.quantidade ?? ajuste.quantity ?? 0);
      if (!Number.isFinite(quantidade) || quantidade === 0) {
        throw new Error("quantidade precisa ser diferente de zero");
      }

      // Saldo do par produto+endereco (soma dos lotes, ja que a chave inclui lote).
      const { data: saldos, error: erroSaldo } = await supabase
        .from("estoque_posicao")
        .select("quantidade")
        .eq("produto_id", produto.id)
        .eq("posicao_id", posicao.id);
      if (erroSaldo) throw erroSaldo;
      const saldoAtual = (saldos ?? []).reduce(
        (soma: number, s: { quantidade: number | string | null }) => soma + Number(s.quantidade ?? 0),
        0
      );
      const saldoNovo = saldoAtual + quantidade;
      if (saldoNovo < 0) throw new Error(`saldo ficaria negativo (${saldoNovo})`);

      await supabase.from("ajustes_estoque").insert({
        produto_id: produto.id,
        posicao_id: posicao.id,
        quantidade_anterior: saldoAtual,
        quantidade_nova: saldoNovo,
        motivo: String(ajuste.motivo ?? "ajuste_importacao"),
        observacoes: ajuste.notes ?? "Ajuste via importacao em lote",
        status: "pendente",
      });
      result.success++;
    } catch (error) {
      result.errors++;
      result.errorDetails.push({ row: i + 1, error: mensagemErro(error) });
      if (!options.skipErrors) throw error;
    }
  }
  return result;
}
