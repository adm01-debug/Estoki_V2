/**
 * Documento de estoque do SAP Business One Service Layer (F680).
 *
 * O Service Layer tem DOIS endpoints de movimento de estoque, e usar um só não cobre o ajuste:
 *   - `InventoryGenEntries` — Goods Receipt. `Quantity` positivo entra no saldo.
 *   - `InventoryGenExits`  — Goods Issue. `Quantity` positivo SAI do saldo.
 *
 * Antes esta decisão morava dentro do `switch` da function, com a guarda invertida
 * (`data?.warehouse` sem o `!`): quem mandava depósito levava erro e quem omitia ia para o SAP com
 * `WarehouseCode: undefined` (o `JSON.stringify` descarta a chave), caindo no depósito padrão.
 * Extrair para cá deixa a regra coberta por teste sem subir servidor.
 */

export type DocumentoEstoqueSap = "InventoryGenEntries" | "InventoryGenExits";

/** Sinal da quantidade: `+1` para entrada, `-1` para saída. */
export function sinalDoMovimento(quantity: number): 1 | -1 {
  return quantity < 0 ? -1 : 1;
}

/**
 * Endpoint do Service Layer para a quantidade pedida.
 *
 * Não existe documento de "ajuste por delta" no Service Layer: cada endpoint é um sinal. Por isso a
 * magnitude vai em `Quantity` (sempre positiva) e o sentido vai no endpoint escolhido.
 */
export function documentoParaQuantidade(quantity: number): DocumentoEstoqueSap {
  return sinalDoMovimento(quantity) === -1 ? "InventoryGenExits" : "InventoryGenEntries";
}

export interface LinhaEstoqueSap {
  ItemCode: string;
  WarehouseCode: string;
  Quantity: number;
}

/** Linha do documento com `Quantity` em módulo — o sinal é do endpoint, não do número. */
export function linhaEstoqueSap(linha: LinhaEstoqueSap): LinhaEstoqueSap {
  return { ...linha, Quantity: Math.abs(linha.Quantity) };
}
