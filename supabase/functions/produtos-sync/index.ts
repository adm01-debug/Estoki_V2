/**
 * Replica o catalogo mestre de produtos (projeto externo de GESTAO DE PRODUTOS)
 * para a tabela `produtos` do WMS.
 *
 * Por que existe: o WMS lia 20.785 SKUs do catalogo mestre que nao existiam aqui
 * (medido em 25/11/2026). O mestre e a fonte; o WMS so replica.
 *
 * Regras:
 * - so escreve colunas de cadastro (sku, nome, descricao, barcode, unidade,
 *   peso, volume, fornecedor). Nunca toca em curva_abc, giro_mensal, estoque_*,
 *   ponto_pedido: isso e gestao do WMS.
 * - o estoque do mestre NAO vem para `produtos`: `produtos` nao tem coluna de
 *   quantidade e o estoque do WMS e `posicoes_estoque`.
 * - o que mudou chega por tres leituras, cada uma com o seu cursor (updated_at, chave) em
 *   `produtos_sync_estado`: a variacao, o produto dela e as medidas do produto. Nome, descricao, peso e
 *   volume moram no produto e nas medidas: so pela data da variacao, ficavam velhos aqui.
 * - uma vez por semana passa por todas as variacoes, por sku, andando um pouco a cada execucao com o que
 *   sobrar do limite. Pega o que nenhuma data mostrou.
 * - `ativo_origem` diz se o item esta ativo no catalogo. E so informacao: nada aqui desativa produto, e
 *   variacao inativa no catalogo nao e criada.
 * - upsert por `sku` (UNIQUE em produtos), idempotente.
 *
 * Chamada: cron (header `x-cron-secret`) ou usuario logado.
 * Corpo: {"modo":"incremental"|"completo","limite":5000}
 */
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { ProdutosSyncSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

const PAGINA_ORIGEM = 500;
/** Produtos por pagina: os ids vao na URL (~37 bytes cada) e cada produto traz varias variacoes. */
const PRODUTOS_POR_PAGINA = 150;
/** Antes de qualquer id: o recuo do cursor le o instante inteiro. */
const ID_ZERO = "00000000-0000-0000-0000-000000000000";
const LOTE_DESTINO = 200;
const LIMITE_PADRAO = 5000;
const LIMITE_MAXIMO = 20000;
const NOME_MAXIMO = 300;

const SELECAO = "sku,updated_at,is_active,color_name,size_code,last_sync_supplier_id," +
  "products(name,description,ean,gtin,is_active,deleted_at," +
  "product_physical(weight_g,length_cm,width_cm,height_cm,box_volume_cm3))";

type Fisico = {
  weight_g: number | null;
  length_cm: number | null;
  width_cm: number | null;
  height_cm: number | null;
  box_volume_cm3: number | null;
};

type Variante = {
  sku: string | null;
  updated_at: string | null;
  is_active: boolean | null;
  color_name: string | null;
  size_code: string | null;
  last_sync_supplier_id: string | null;
  products: {
    name: string | null;
    description: string | null;
    ean: string | null;
    gtin: string | null;
    is_active: boolean | null;
    deleted_at: string | null;
    product_physical: Fisico | null;
  } | null;
};

type LinhaProduto = {
  tenant_id: string;
  sku: string;
  nome: string;
  descricao: string | null;
  barcode: string | null;
  unidade: string;
  peso_unitario: number | null;
  volume_unitario: number | null;
  fornecedor_principal: string | null;
  ativo_origem: boolean;
};

/** Ate onde uma leitura chegou. `chave` desempata os registros do mesmo instante (sku ou id). */
export type Cursor = { atualizadoAte: string; chave: string } | null;

/** true se `novo` avanca em relacao a `antigo` (por instante, depois pela chave). */
export function cursorAvancou(novo: Cursor, antigo: Cursor): boolean {
  if (!novo) return false;
  if (!antigo) return true;
  const [a, b] = [Date.parse(novo.atualizadoAte), Date.parse(antigo.atualizadoAte)];
  if (a !== b) return a > b;
  // Mesmo milissegundo: o texto guarda os microssegundos.
  if (novo.atualizadoAte !== antigo.atualizadoAte) return novo.atualizadoAte > antigo.atualizadoAte;
  return novo.chave > antigo.chave;
}

/** A passada por todas as variacoes: `sku` e a ultima gravada. */
export type PassadaCompleta = { iniciada_em: string; terminada_em: string | null; sku: string };

const UMA_SEMANA_MS = 7 * 24 * 60 * 60 * 1000;

/** A passada em curso, uma nova quando a ultima terminou ha uma semana, ou `null` se ainda nao e hora. */
export function passadaDaVez(
  ultima: PassadaCompleta | null | undefined,
  agora: Date,
  forcar = false,
): PassadaCompleta | null {
  if (!forcar && ultima && !ultima.terminada_em) return ultima;
  if (!forcar && ultima?.terminada_em &&
    agora.getTime() - Date.parse(ultima.terminada_em) < UMA_SEMANA_MS) return null;
  return { iniciada_em: agora.toISOString(), terminada_em: null, sku: "" };
}

const FOLGA_MS = 10 * 60 * 1000;

/**
 * O catalogo grava a hora em que a alteracao COMECOU. A que terminou depois da ultima leitura pode ter hora
 * anterior ao cursor: quem ficou em dia volta ate 10 minutos antes daquela leitura. Cursor mais velho que isso
 * nao precisa voltar, e quem ainda esta atrasado tambem nao: uma alteracao em massa maior que o limite faria a
 * execucao reler o mesmo trecho para sempre.
 */
export function inicioDaLeitura(cursor: Cursor, emDiaDesde: string | null, menorChave: string): Cursor {
  if (!cursor || !emDiaDesde) return cursor;
  const corte = Date.parse(emDiaDesde) - FOLGA_MS;
  if (Number.isNaN(corte) || Date.parse(cursor.atualizadoAte) < corte) return cursor;
  return { atualizadoAte: new Date(corte).toISOString(), chave: menorChave };
}

/** Texto entre aspas para filtro do PostgREST: sku pode ter virgula, ponto ou parentese. */
function entreAspas(valor: string): string {
  return `"${valor.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/** Filtros da pagina seguinte, em ordem de (updated_at, `coluna`). */
export function depoisDoCursor(cursor: Cursor, coluna: string): string[] {
  if (!cursor) return [];
  const data = cursor.atualizadoAte;
  const depois = `(updated_at.gt."${data}",and(updated_at.eq."${data}",${coluna}.gt.${entreAspas(cursor.chave)}))`;
  return [`updated_at=gte.${encodeURIComponent(data)}`, `or=${encodeURIComponent(depois)}`];
}

type AdminDoWms = ReturnType<typeof criarAdmin>;

function criarAdmin() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

function configuracaoDaOrigem(): { url: string; chave: string } {
  const url = (Deno.env.get("SRC_SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const chave = Deno.env.get("SRC_SERVICE_KEY") ?? "";
  if (!url || !chave) {
    throw new Error("SRC_SUPABASE_URL e SRC_SERVICE_KEY precisam existir no ambiente da funcao");
  }
  return { url, chave };
}

function arredondar(valor: number, casas: number): number {
  const fator = 10 ** casas;
  return Math.round(valor * fator) / fator;
}

/** Acrescenta cor/tamanho ao nome sem repetir o que o nome ja traz. */
function comporNome(base: string, extras: (string | null)[]): string {
  let nome = base.trim();
  for (const extra of extras) {
    const limpo = (extra ?? "").trim();
    if (!limpo) continue;
    if (nome.toLowerCase().includes(limpo.toLowerCase())) continue;
    nome = `${nome} - ${limpo}`;
  }
  return nome.slice(0, NOME_MAXIMO);
}

/** Metro cubico com 6 casas = centimetro cubico inteiro. Arredonda antes de dividir: 253,5 cm3 virava 253. */
export function calcularVolume(fisico: Fisico | null): number | null {
  if (!fisico) return null;
  const { length_cm, width_cm, height_cm, box_volume_cm3 } = fisico;
  const cm3 = length_cm && width_cm && height_cm ? length_cm * width_cm * height_cm : box_volume_cm3;
  if (!cm3) return null;
  return Math.round(arredondar(cm3, 6)) / 1_000_000;
}

/** Ativo no catalogo: a variacao e o produto dela ativos, e o produto nao removido. */
export function ativoNaOrigem(variante: Pick<Variante, "is_active" | "products">): boolean {
  return variante.is_active === true && variante.products?.is_active !== false && !variante.products?.deleted_at;
}

function montarLinha(
  variante: Variante,
  fornecedores: Map<string, string>,
  tenant: string,
): LinhaProduto | null {
  const produto = variante.products;
  const sku = (variante.sku ?? "").trim();
  if (!produto || !sku) return null;
  if (produto.deleted_at) return null;

  const nomeBase = (produto.name ?? "").trim() || sku;
  const fisico = produto.product_physical ?? null;
  const pesoGramas = fisico?.weight_g ?? null;
  const fornecedorId = variante.last_sync_supplier_id ?? null;

  return {
    tenant_id: tenant,
    sku,
    nome: comporNome(nomeBase, [variante.color_name, variante.size_code]),
    descricao: produto.description ?? null,
    barcode: (produto.ean ?? "").trim() || (produto.gtin ?? "").trim() || null,
    unidade: "UN",
    // produtos.peso_unitario e exibido em kg no app (ProdutosList/ProductGrid)
    peso_unitario: pesoGramas ? arredondar(pesoGramas / 1000, 3) : null,
    // produtos.volume_unitario e DECIMAL(10,6): metro cubico
    volume_unitario: calcularVolume(fisico),
    fornecedor_principal: fornecedorId ? fornecedores.get(fornecedorId) ?? null : null,
    ativo_origem: ativoNaOrigem(variante),
  };
}

/**
 * `produtos` tem UNIQUE (tenant_id, barcode): dois SKUs do mestre com o mesmo codigo
 * de barras derrubariam o lote inteiro. Em 26/11/2026 o mestre tinha ean/gtin nulos nos
 * 20.785 SKUs, mas a guarda fica para a replicacao nao travar quando passarem a
 * preencher.
 */
async function limparBarcodesEmConflito(
  admin: AdminDoWms,
  lote: LinhaProduto[],
): Promise<number> {
  const codigos = lote.map((l) => l.barcode).filter((b): b is string => !!b);
  if (codigos.length === 0) return 0;

  const vistos = new Set<string>();
  let removidos = 0;
  for (const linha of lote) {
    if (!linha.barcode) continue;
    if (vistos.has(linha.barcode)) {
      linha.barcode = null;
      removidos += 1;
      continue;
    }
    vistos.add(linha.barcode);
  }

  const { data } = await admin
    .from("produtos")
    .select("sku,barcode")
    .eq("tenant_id", lote[0].tenant_id)
    .in("barcode", codigos);
  for (const existente of (data ?? []) as { sku: string; barcode: string }[]) {
    for (const linha of lote) {
      if (linha.barcode === existente.barcode && linha.sku !== existente.sku) {
        linha.barcode = null;
        removidos += 1;
      }
    }
  }
  return removidos;
}

async function buscarFornecedores(
  origem: { url: string; chave: string },
): Promise<Map<string, string>> {
  const resposta = await fetchExterno(`${origem.url}/rest/v1/suppliers?select=id,name&limit=1000`, {
    servico: "interno",
    timeoutMs: 15000,
    headers: { apikey: origem.chave, Authorization: `Bearer ${origem.chave}` },
    falharEmErroHttp: false,
  });
  if (!resposta.ok) return new Map();
  const linhas = (await resposta.json()) as { id: string; name: string | null }[];
  return new Map(linhas.filter((l) => l.name).map((l) => [l.id, l.name as string]));
}

type Origem = { url: string; chave: string };

async function lerOrigem<T>(origem: Origem, tabela: string, partes: string[]): Promise<T[]> {
  const resposta = await fetchExterno(`${origem.url}/rest/v1/${tabela}?${partes.join("&")}`, {
    servico: "interno",
    timeoutMs: 15000,
    headers: { apikey: origem.chave, Authorization: `Bearer ${origem.chave}` },
  });
  if (!resposta.ok) {
    const detalhe = (await resposta.text()).slice(0, 300);
    throw new Error(`origem respondeu ${resposta.status} em ${tabela}: ${detalhe}`);
  }
  return (await resposta.json()) as T[];
}

export type Pagina<C> = { variantes: Variante[]; proximo: C; acabou: boolean };
export type LerPagina<C> = (cursor: C, tamanho: number) => Promise<Pagina<C>>;

/** O que mudou na propria variacao. */
export function paginaDeVariantes(
  ler: (partes: string[]) => Promise<Variante[]>,
): LerPagina<Cursor> {
  return async (cursor, tamanho) => {
    const variantes = await ler([
      ...depoisDoCursor(cursor, "sku"), "sku=not.is.null", "order=updated_at.asc,sku.asc", `limit=${tamanho}`,
    ]);
    const ultima = variantes[variantes.length - 1];
    return {
      variantes,
      proximo: ultima?.updated_at ? { atualizadoAte: ultima.updated_at, chave: ultima.sku ?? "" } : cursor,
      acabou: variantes.length < tamanho,
    };
  };
}

type Alterado = { id: string; updated_at: string };

/** As variacoes dos produtos que mudaram (no produto ou nas medidas), qualquer que seja a data da variacao. */
export function paginaDeProdutos(
  lerAlterados: (cursor: Cursor, tamanho: number) => Promise<Alterado[]>,
  ler: (partes: string[]) => Promise<Variante[]>,
): LerPagina<Cursor> {
  return async (cursor) => {
    const alterados = await lerAlterados(cursor, PRODUTOS_POR_PAGINA);
    const variantes: Variante[] = [];
    if (alterados.length > 0) {
      const doGrupo = `product_id=in.(${alterados.map((a) => a.id).join(",")})`;
      for (let sku = "";;) {
        const lidas = await ler([doGrupo, ...depoisDoSku(sku), "order=sku.asc", `limit=${PAGINA_ORIGEM}`]);
        variantes.push(...lidas);
        if (lidas.length < PAGINA_ORIGEM) break;
        sku = lidas[lidas.length - 1].sku ?? "";
      }
    }
    const ultimo = alterados[alterados.length - 1];
    return {
      variantes,
      proximo: ultimo ? { atualizadoAte: ultimo.updated_at, chave: ultimo.id } : cursor,
      acabou: alterados.length < PRODUTOS_POR_PAGINA,
    };
  };
}

function depoisDoSku(sku: string): string[] {
  return ["sku=not.is.null", ...(sku ? [`sku=gt.${encodeURIComponent(sku)}`] : [])];
}

/** Todas as variacoes, por sku. */
export function paginaDaPassada(ler: (partes: string[]) => Promise<Variante[]>): LerPagina<string> {
  return async (sku, tamanho) => {
    const variantes = await ler([...depoisDoSku(sku), "order=sku.asc", `limit=${tamanho}`]);
    return {
      variantes,
      proximo: variantes[variantes.length - 1]?.sku ?? sku,
      acabou: variantes.length < tamanho,
    };
  };
}

/** Le paginas a partir do cursor e grava cada uma, ate acabar ou bater o limite. Guarda o andamento a cada pagina. */
export async function percorrer<C>(
  inicio: C,
  limite: number,
  lerPagina: LerPagina<C>,
  gravar: (variantes: Variante[]) => Promise<void>,
  aoGravar: (cursor: C) => Promise<void>,
): Promise<{ cursor: C; paginas: number; processados: number; acabou: boolean }> {
  const trecho = { cursor: inicio, paginas: 0, processados: 0, acabou: false };
  while (trecho.processados < limite && !trecho.acabou) {
    const pagina = await lerPagina(trecho.cursor, Math.min(PAGINA_ORIGEM, limite - trecho.processados));
    if (pagina.variantes.length > 0) await gravar(pagina.variantes);
    trecho.paginas += 1;
    trecho.processados += pagina.variantes.length;
    trecho.cursor = pagina.proximo;
    trecho.acabou = pagina.acabou;
    await aoGravar(trecho.cursor);
  }
  return trecho;
}

/** O que fica guardado entre uma execucao e outra, alem do cursor da variacao (que tem coluna propria). */
type Andamento = {
  cursores?: { produto: Cursor; medida: Cursor };
  completa?: PassadaCompleta | null;
  /** Comeco da ultima leitura que chegou ao fim das novidades. Vazio = ainda atrasada. */
  em_dia_desde?: string | null;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusa = await exigirSessaoOuCron(req);
  if (recusa) return recusa;

  const inicio = Date.now();
  const admin = criarAdmin();

  try {
    const bruto = await req.json().catch(() => ({}));
    const validado = validateInput(ProdutosSyncSchema, bruto);
    if (!validado.success) {
      return new Response(JSON.stringify(validado), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
    const corpo = validado.data;
    const modo = corpo.modo === "completo" ? "completo" : "incremental";
    const limite = Math.min(Math.max(Number(corpo.limite) || LIMITE_PADRAO, 1), LIMITE_MAXIMO);

    const origem = configuracaoDaOrigem();

    // F714: `produtos.tenant_id` tem DEFAULT `effective_tenant_id()`, que e NULL numa
    // chamada de cron (sem JWT de usuario). Sem tenant explicito a replicacao gravaria
    // linhas invisiveis para o app e fora do UNIQUE (tenant_id, sku) usado no upsert.
    const { data: tenantPadrao, error: erroTenant } = await admin.rpc("default_tenant_id");
    if (erroTenant) throw erroTenant;
    if (!tenantPadrao) {
      throw new Error("nenhum tenant padrao configurado para replicar o catalogo");
    }
    const tenant = tenantPadrao as string;

    const fornecedores = await buscarFornecedores(origem);

    const { data: estado, error: erroEstado } = await admin
      .from("produtos_sync_estado")
      .select("origem_atualizada_ate,origem_sku,ultimo_resultado")
      .eq("id", true)
      .maybeSingle();

    if (erroEstado) {
      throw new Error(
        `produtos_sync_estado indisponivel (migration 20261126130000_CAT_produtos-sync.sql): ${erroEstado.message}`,
      );
    }

    const ultimo = (estado?.ultimo_resultado ?? {}) as Andamento;
    // Na primeira vez, produto e medida partem de agora: o que ficou velho antes disso vem na passada completa.
    const deAgora: Cursor = { atualizadoAte: new Date(inicio - FOLGA_MS).toISOString(), chave: ID_ZERO };
    const cursores: Record<"variante" | "produto" | "medida", Cursor> = {
      variante: estado?.origem_atualizada_ate
        ? { atualizadoAte: estado.origem_atualizada_ate as string, chave: (estado.origem_sku as string) ?? "" }
        : null,
      produto: ultimo.cursores?.produto ?? deAgora,
      medida: ultimo.cursores?.medida ?? deAgora,
    };
    let completa = passadaDaVez(ultimo.completa, new Date(inicio), modo === "completo");
    const andamento = () => ({
      cursores: { produto: cursores.produto, medida: cursores.medida },
      completa: completa ?? ultimo.completa ?? null,
    });

    let replicados = 0;
    let ignorados = 0;
    let inativos = 0;
    let barcodesDescartados = 0;

    const gravar = async (variantes: Variante[]) => {
      const linhas: LinhaProduto[] = [];
      const foraDoCatalogo: string[] = [];
      for (const variante of variantes) {
        const linha = variante.is_active ? montarLinha(variante, fornecedores, tenant) : null;
        if (linha) linhas.push(linha);
        else if ((variante.sku ?? "").trim() && variante.products) foraDoCatalogo.push(variante.sku!.trim());
        else ignorados += 1;
      }

      for (let i = 0; i < linhas.length; i += LOTE_DESTINO) {
        const lote = linhas.slice(i, i + LOTE_DESTINO);
        barcodesDescartados += await limparBarcodesEmConflito(admin, lote);
        // F714: a UNIQUE de `sku` virou `produtos_tenant_sku_key` (tenant_id, sku) na
        // migration 20261202145000_WMS9_unique_por_tenant_core.sql. `onConflict: "sku"`
        // passou a dar 42P10 ("no unique or exclusion constraint matching the ON CONFLICT
        // specification") e derrubava toda execucao com pagina nao vazia.
        const { error } = await admin
          .from("produtos")
          .upsert(lote, { onConflict: "tenant_id,sku" });
        if (error) throw new Error(`upsert em produtos falhou: ${error.message}`);
        replicados += lote.length;
      }

      // Saiu do catalogo: quem ja existe aqui recebe a informacao; quem nao existe nao e criado.
      for (let i = 0; i < foraDoCatalogo.length; i += LOTE_DESTINO) {
        const { error } = await admin
          .from("produtos")
          .update({ ativo_origem: false })
          .eq("tenant_id", tenant)
          .in("sku", foraDoCatalogo.slice(i, i + LOTE_DESTINO))
          .or("ativo_origem.is.null,ativo_origem.eq.true");
        if (error) throw new Error(`situacao em produtos falhou: ${error.message}`);
      }
      inativos += foraDoCatalogo.length;
    };

    const guardar = async (resultado: Record<string, unknown>, final: boolean) => {
      const { error } = await admin.from("produtos_sync_estado").upsert(
        {
          id: true,
          origem_atualizada_ate: cursores.variante?.atualizadoAte ?? null,
          origem_sku: cursores.variante?.chave ?? null,
          ...(final && {
            ultima_execucao: new Date().toISOString(),
            ultima_duracao_ms: Date.now() - inicio,
          }),
          ultimo_resultado: resultado,
        },
        { onConflict: "id" },
      );
      if (error) throw new Error(`nao gravou o cursor em produtos_sync_estado: ${error.message}`);
    };
    const guardarAndamento = () => guardar({ ...ultimo, ...andamento(), em_dia_desde: null }, false);

    const lerVariantes = (partes: string[]) =>
      lerOrigem<Variante>(origem, "product_variants", [`select=${SELECAO}`, ...partes]);
    const lerProdutos = (cursor: Cursor, tamanho: number) =>
      lerOrigem<Alterado>(origem, "products", [
        "select=id,updated_at", ...depoisDoCursor(cursor, "id"), "order=updated_at.asc,id.asc", `limit=${tamanho}`,
      ]);
    const lerMedidas = (cursor: Cursor, tamanho: number) =>
      lerOrigem<Alterado>(origem, "product_physical", [
        "select=id:product_id,updated_at", ...depoisDoCursor(cursor, "product_id"),
        "order=updated_at.asc,product_id.asc", `limit=${tamanho}`,
      ]);

    // Primeiro o que mudou; com o que sobrar do limite, a passada da semana.
    const leituras: [keyof typeof cursores, LerPagina<Cursor>, string][] = [
      ["variante", paginaDeVariantes(lerVariantes), ""],
      ["produto", paginaDeProdutos(lerProdutos, lerVariantes), ID_ZERO],
      ["medida", paginaDeProdutos(lerMedidas, lerVariantes), ID_ZERO],
    ];
    let paginas = 0;
    let processados = 0;
    let emDia = true;
    for (const [nome, lerPagina, menorChave] of leituras) {
      const guardado = cursores[nome];
      const trecho = await percorrer(
        inicioDaLeitura(guardado, ultimo.em_dia_desde ?? null, menorChave), limite - processados, lerPagina, gravar,
        async (cursor) => {
          if (!cursorAvancou(cursor, cursores[nome])) return;
          cursores[nome] = cursor;
          await guardarAndamento();
        },
      );
      paginas += trecho.paginas;
      processados += trecho.processados;
      emDia = emDia && trecho.acabou;
    }

    if (completa && processados < limite) {
      const passada = completa;
      const trecho = await percorrer(
        passada.sku, limite - processados, paginaDaPassada(lerVariantes), gravar,
        async (sku) => {
          completa = { ...passada, sku };
          await guardarAndamento();
        },
      );
      paginas += trecho.paginas;
      processados += trecho.processados;
      if (trecho.acabou) completa = { ...passada, sku: trecho.cursor, terminada_em: new Date().toISOString() };
    }

    const resultado = {
      modo,
      paginas,
      processados,
      replicados,
      ignorados,
      inativos_na_origem: inativos,
      barcodes_descartados: barcodesDescartados,
      duracao_ms: Date.now() - inicio,
      ...andamento(),
      em_dia_desde: emDia ? new Date(inicio).toISOString() : null,
    };
    await guardar(resultado, true);

    return new Response(JSON.stringify({ ok: true, ...resultado, cursor: cursores.variante }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : String(erro);
    console.error("produtos-sync:", mensagem);
    return erroInterno(req, mensagem, "produtos-sync");
  }
});
