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
