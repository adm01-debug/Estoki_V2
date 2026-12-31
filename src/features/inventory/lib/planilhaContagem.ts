import type { PosicaoEstoque } from "@/types/inventory";

/**
 * Uma linha por produto e lote do endereço, com as mesmas colunas que a tela de ajustes importa.
 * A quantidade vai preenchida com o saldo: quem conta corrige só o que estiver diferente.
 */
export function linhasDeContagem(posicoes: PosicaoEstoque[]) {
  return posicoes.flatMap((p) =>
    (p.saldos ?? []).flatMap((s) =>
      s.produto?.sku
        ? [
            {
              sku: s.produto.sku,
              posicao: p.codigo,
              lote: s.lote?.numero_lote ?? "",
              quantidade: s.quantidade,
              motivo: "inventario",
              observacoes: "",
            },
          ]
        : []
    )
  );
}
