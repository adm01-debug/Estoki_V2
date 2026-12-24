/**
 * Resumo do corpo de terceiro antes de gravar em `integration_logs`.
 *
 * As 6 functions de integracao gravavam a resposta crua do ERP/marketplace na tabela — num
 * pedido de iFood/Rappi isso inclui nome, telefone e endereco do consumidor final, numa tabela
 * de auditoria que a tela /admin/automacoes le. `resumir` troca o corpo por tres fatos
 * (deu certo, quantos itens, quais ids), com allowlist estrita: nenhum campo de contato e
 * copiado, nem por acaso, porque so as chaves da lista sao olhadas.
 */

/** Chaves de identificador tecnico que podem ir para o log. */
const CHAVES_ID = [
  "id",
  "ID",
  "order_id",
  "orderId",
  "external_ref",
  "externalId",
  "DocEntry",
  "DocNum",
  "ItemCode",
] as const;

const MAX_IDS = 20;

function colherIds(item: unknown, destino: string[]) {
  if (destino.length >= MAX_IDS) return;
  if (!item || typeof item !== "object") return;
  const reg = item as Record<string, unknown>;
  for (const chave of CHAVES_ID) {
    const valor = reg[chave];
    if (typeof valor === "string" || typeof valor === "number") {
      const texto = String(valor).slice(0, 100);
      if (texto && !destino.includes(texto)) destino.push(texto);
      if (destino.length >= MAX_IDS) return;
    }
  }
}

export interface ResumoIntegracao {
  ok: boolean;
  item_count: number | null;
  external_ids: string[];
}

/** Resumo sem PII do que o terceiro devolveu. */
export function resumir(result: unknown): ResumoIntegracao {
  const external_ids: string[] = [];

  if (Array.isArray(result)) {
    for (const item of result) colherIds(item, external_ids);
    return { ok: true, item_count: result.length, external_ids };
  }

  if (result && typeof result === "object") {
    const reg = result as Record<string, unknown>;
    colherIds(reg, external_ids);

    // SAP Service Layer devolve colecao em `value`; os marketplaces usam `orders`/`items`/`details`.
    let item_count: number | null = null;
    for (const chave of ["value", "orders", "items", "details", "payload"]) {
      const lista = reg[chave];
      if (Array.isArray(lista)) {
        item_count = lista.length;
        for (const item of lista) colherIds(item, external_ids);
        break;
      }
    }
    if (item_count === null && typeof reg.synced === "number") item_count = reg.synced;

    const ok = reg.error === undefined && reg.errors === undefined;
    return { ok, item_count, external_ids };
  }

  return { ok: result !== null && result !== undefined, item_count: null, external_ids };
}

/**
 * Grava o desfecho de uma rodada de cron em `integration_logs` (etapa 156).
 *
 * `get_automacoes_saude` le `cron.job_run_details`, que registra que o `net.http_post` saiu — nao
 * o que a edge respondeu. Sem esta linha, cron que devolve 500 todo dia aparece saudavel na tela.
 * Best-effort por contrato: log nunca pode derrubar a rodada.
 */
export async function registrarRodadaCron(
  // `unknown` + cast: importar o tipo do supabase-js aqui so para um insert obrigaria toda edge
  // que ja tem o client a bater com os genericos da tabela, e o insert e best-effort de proposito.
  supabase: unknown,
  funcao: string,
  desfecho: { ok: boolean; detalhe?: Record<string, unknown>; erro?: string },
): Promise<void> {
  const client = supabase as {
    from: (tabela: string) => { insert: (valor: Record<string, unknown>) => Promise<unknown> };
  };
  try {
    await client.from("integration_logs").insert({
      integration: funcao,
      action: "run",
      request: { action: "run" },
      response: {
        ok: desfecho.ok,
        ...desfecho.detalhe,
        ...(desfecho.erro ? { error: desfecho.erro } : {}),
      },
      status: desfecho.ok ? "success" : "error",
    });
  } catch {
    // intencional: log best-effort
  }
}

/**
<<<<<<< ours
 * Grava em `integration_logs` o desfecho de UMA acao de integracao, inclusive quando falha (F675).
 *
 * Antes, as 6 functions `integration-*` so gravavam dentro do `try` de sucesso: toda recusa de
 * credencial, timeout e erro 5xx do ERP/marketplace sumia da trilha, e `/admin/automacoes`
 * mostrava a integracao como sempre sauda vel. O `status` separa o que deu certo do que nao deu,
 * e o corpo e sempre `resumir(...)`/mensagem — nunca a resposta crua do terceiro.
 */
export async function registrarDesfecho(
  // `unknown` + cast pelo mesmo motivo de `registrarRodadaCron`: o insert e best-effort e nao
  // pode obrigar toda edge a bater com os genericos da tabela.
  supabase: unknown,
  desfecho: {
    integration: string;
    action: string;
    ok: boolean;
    request?: Record<string, unknown>;
    response?: unknown;
=======
 * Grava o desfecho de uma ACAO de integracao em `integration_logs` — sucesso **e** erro (F675).
 *
 * Antes, cada uma das 6 integracoes fazia o insert no fim do caminho feliz: quando o Mercado Livre
 * recusava o token ou o SAP caia, nao sobrava linha nenhuma e o diagnostico dependia dos logs do
 * Supabase (que expiram). `status` existia na tabela e nunca era preenchido.
 *
 * Best-effort por contrato: log nunca pode derrubar a integracao.
 */
export async function registrarAcaoIntegracao(
  supabase: unknown,
  entrada: {
    integracao: string;
    acao: string;
    ok: boolean;
    upstreamStatus?: number | null;
    /** Corpo ja passado por `resumir()` (nunca o cru: carrega PII do comprador). */
    resumo?: unknown;
>>>>>>> theirs
    erro?: string;
  },
): Promise<void> {
  const client = supabase as {
    from: (tabela: string) => { insert: (valor: Record<string, unknown>) => Promise<unknown> };
  };
<<<<<<< ours
  try {
    await client.from("integration_logs").insert({
      integration: desfecho.integration,
      action: desfecho.action,
      request: desfecho.request ?? { action: desfecho.action },
      response: desfecho.ok
        ? desfecho.response
        : { ok: false, ...(desfecho.erro ? { error: desfecho.erro } : {}) },
      status: desfecho.ok ? "success" : "error",
      created_at: new Date().toISOString(),
    });
  } catch {
    // intencional: log best-effort, nunca derruba a integracao
=======
  const response: Record<string, unknown> = { ok: entrada.ok };
  if (entrada.resumo !== undefined) response.data = entrada.resumo;
  if (entrada.upstreamStatus != null) response.upstream_status = entrada.upstreamStatus;
  if (entrada.erro) response.error = entrada.erro.slice(0, 500);

  try {
    await client.from("integration_logs").insert({
      // Sem o corpo cru: pedido de marketplace carrega PII do comprador final.
      integration: entrada.integracao,
      action: entrada.acao || "desconhecida",
      request: { action: entrada.acao || "desconhecida" },
      response,
      status: entrada.ok ? "success" : "error",
    });
  } catch {
    // intencional: log best-effort
>>>>>>> theirs
  }
}
