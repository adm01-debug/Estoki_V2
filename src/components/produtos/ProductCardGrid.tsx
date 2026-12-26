import { useQuery } from "@tanstack/react-query";
import { ErrorState } from "@/components/common/AsyncStates";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCardAvancado } from "@/components/produtos/ProductCardAvancado";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import type { Produto } from "@/types/product";

interface Props {
  produtos: Produto[];
  onViewDetails: (p: Produto) => void;
  onViewHistory: (p: Produto) => void;
  onGenerateLabel: (p: Produto) => void;
  onAnalyzeDemand?: (p: Produto) => void;
}

async function fetchSaldos(ids: string[]): Promise<Record<string, number>> {
  const { linhas, truncado } = await buscarPaginado<{ produto_id: string; quantidade: number }>(
    (de, ate) =>
      supabase
        .from("estoque_posicao")
        .select("produto_id, quantidade")
        .in("produto_id", ids)
        .order("id")
        .range(de, ate)
  );
  // Soma parcial mostraria saldo menor que o real como se fosse verdade.
  if (truncado) throw new Error("Saldo grande demais para somar de uma vez");
  return linhas.reduce<Record<string, number>>((acc, l) => {
    acc[l.produto_id] = (acc[l.produto_id] ?? 0) + l.quantidade;
    return acc;
  }, {});
}

export function ProductCardGrid({
  produtos,
  onViewDetails,
  onViewHistory,
  onGenerateLabel,
  onAnalyzeDemand,
}: Props) {
  const ids = produtos.map((p) => p.id);
  const {
    data: saldos,
    error,
    refetch,
  } = useQuery({
    queryKey: ["produtos-saldo", ids],
    queryFn: () => fetchSaldos(ids),
  });

  if (error) {
    return (
      <ErrorState
        message={`Não foi possível carregar o saldo: ${(error as Error).message}`}
        onRetry={() => refetch()}
      />
    );
  }

  const comProduto = (id: string, acao: (p: Produto) => void) => {
    const produto = produtos.find((p) => p.id === id);
    if (produto) acao(produto);
  };

  return (
    <div
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      data-testid="product-card-grid"
    >
      {produtos.map((p) =>
        saldos ? (
          <ProductCardAvancado
            key={p.id}
            produto={{
              id: p.id,
              nome: p.nome,
              sku: p.sku,
              unidade: p.unidade,
              curva_abc: p.curva_abc,
              estoque_minimo: p.estoque_minimo ?? 0,
              estoque_atual: saldos[p.id] ?? 0,
            }}
            onViewDetails={(id) => comProduto(id, onViewDetails)}
            onViewHistory={(id) => comProduto(id, onViewHistory)}
            onGenerateLabel={(id) => comProduto(id, onGenerateLabel)}
            onAnalyzeDemand={onAnalyzeDemand ? (id) => comProduto(id, onAnalyzeDemand) : undefined}
          />
        ) : (
          <Skeleton key={p.id} className="h-56 w-full" />
        )
      )}
    </div>
  );
}
