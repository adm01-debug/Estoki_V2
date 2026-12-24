/**
 * Guarda de `update_stock` do SAP (F680), fora do `index.ts` para poder ser testada.
 *
 * O corpo de `update_stock` chega em `data` (record livre do `IntegrationActionSchema`), então cada
 * campo é conferido aqui. Sem `warehouse` o Service Layer lança no depósito padrão do usuário da
 * sessão — movimento no armazém errado que ninguém descobre depois.
 */

export interface AtualizacaoEstoque {
  item_code: string;
  warehouse: string;
  quantity: number;
}

export type ResultadoValidacao =
  | { ok: true; linha: { ItemCode: string; WarehouseCode: string; Quantity: number } }
  | { ok: false; erro: string };

const OBRIGATORIOS = "item_code, warehouse e quantity sao obrigatorios";

export function validarAtualizacaoEstoque(
  data: Record<string, unknown> | null | undefined,
): ResultadoValidacao {
  const itemCode = typeof data?.item_code === "string" ? data.item_code.trim() : "";
  const warehouse = typeof data?.warehouse === "string" ? data.warehouse.trim() : "";
  const quantity = data?.quantity;

  if (!itemCode || !warehouse || quantity === undefined || quantity === null) {
    return { ok: false, erro: OBRIGATORIOS };
  }
  if (typeof quantity !== "number" || !Number.isFinite(quantity)) {
    return { ok: false, erro: "quantity tem que ser numerico" };
  }
  // Zero nao movimenta estoque: o Service Layer devolve documento vazio e polui o log da integracao.
  if (quantity === 0) {
    return { ok: false, erro: "quantity nao pode ser zero" };
  }

  return { ok: true, linha: { ItemCode: itemCode, WarehouseCode: warehouse, Quantity: quantity } };
}
