import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SEO } from "@/components/common/SEO";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Search, Plus, Filter, X, Download, AlertCircle, LayoutGrid, List } from "lucide-react";
import { ProductCardGrid } from "@/components/produtos/ProductCardGrid";
import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { RouteLoadingFallback } from "@/components/common/RouteLoadingFallback";
import { useProdutos } from "@/hooks/useProdutos";
import { productService } from "@/services/productService";
import { ProdutosStats } from "@/components/produtos/ProdutosStats";
import { ProdutoFormDialog } from "@/components/produtos/ProdutoFormDialog";
import { ProdutoDetailDialog } from "@/components/produtos/ProdutoDetailDialog";
import type { Produto } from "@/types/product";
import { DataTable } from "@/components/data/DataTable";
import type { Column } from "@/components/data/DataTable";
import { BulkImportDialog } from "@/components/produtos/BulkImportDialog";
import { useDebounce } from "@/hooks/useDebounce";
import { type ProdutoFormData } from "@/components/produtos/produtoSchema";
import { exportRowsToCSV } from "@/lib/export";

const PAGE_SIZE = 50;

export default function ProdutosPage() {
  // INSERT e UPDATE em produtos sao de admin/supervisor pela RLS
  // (supabase/migrations/20260516140930_06010ed1-5d32-4d8d-9c17-6c2c9a3a68b6.sql:27-35);
  // sem esta checagem o operador preenchia o formulario e so errava no envio. Cobre as DUAS
  // portas de escrita: os botoes do header (INSERT) e o "Editar produto" do dialogo de
  // detalhe (UPDATE), que abre o mesmo ProdutoFormDialog pelo grid.
  const { role } = useAuth();
  const podeEscrever = role === "admin" || role === "supervisor";
  // A curva ABC manda o usuario para ca com ?busca= e ?curva= (botao "Resolver"),
  // entao o filtro nasce do que veio na URL em vez de abrir a lista inteira.
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [visao, setVisao] = useState<"lista" | "grade">("lista");
  const [abaDetalhe, setAbaDetalhe] = useState<"detalhes" | "historico">("detalhes");
  const [search, setSearch] = useState(() => searchParams.get("busca") ?? "");
  const debouncedSearch = useDebounce(search, 300);
  const [isSearching, setIsSearching] = useState(false);
  const [curvaFilter, setCurvaFilter] = useState<string>(
    () => searchParams.get("curva") ?? "todos"
  );
  const [page, setPage] = useState(1);
  // Inativados saem do catalogo; o toggle deixa o admin/supervisor ver e reativar.
  const [mostrarInativos, setMostrarInativos] = useState(false);
  const [produtoAInativar, setProdutoAInativar] = useState<Produto | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null);
  const [editingProduto, setEditingProduto] = useState<Produto | null>(null);

  const filtrosAtuais = useMemo(() => ({ search, curva: curvaFilter }), [search, curvaFilter]);

  const aplicarFiltros = useCallback((filtros: Record<string, unknown>) => {
    setSearch(typeof filtros.search === "string" ? filtros.search : "");
    setCurvaFilter(typeof filtros.curva === "string" ? filtros.curva : "todos");
    setPage(1);
  }, []);

  useApplyDefaultSavedFilter("produtos", aplicarFiltros);

  const {
    produtos,
    total,
    loading: productsLoading,
    isFetching,
    error,
    refetch,
    createProduto,
    updateProduto,
    inativarProduto,
    reativarProduto,
    stats,
  } = useProdutos({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch,
    curva: curvaFilter,
    incluirInativos: mostrarInativos,
    enableRealtime: true,
  });

  useEffect(() => {
    if (search !== debouncedSearch) {
      setIsSearching(true);
    } else {
      const timer = setTimeout(() => setIsSearching(false), 200);
      return () => clearTimeout(timer);
    }
  }, [search, debouncedSearch]);

  // A busca global manda ?produto=<id>; abre a ficha do produto encontrado.
  const produtoParam = searchParams.get("produto");
  useEffect(() => {
    if (!produtoParam) return;
    const daLista = produtos.find((p) => p.id === produtoParam);
    if (daLista) {
      setSelectedProduto(daLista);
      return;
    }
    if (productsLoading || isFetching) return;
    let ativo = true;
    productService
      .getById(produtoParam)
      .then((p) => {
        if (ativo) setSelectedProduto(p);
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [produtoParam, produtos, productsLoading, isFetching]);

  const abrirDetalhe = useCallback(
    (produto: Produto, aba: "detalhes" | "historico" = "detalhes") => {
      setAbaDetalhe(aba);
      setSelectedProduto(produto);
    },
    []
  );

  const initialData = useMemo<Partial<ProdutoFormData> | undefined>(() => {
    if (!editingProduto) return undefined;
    return {
      sku: editingProduto.sku,
      nome: editingProduto.nome,
      descricao: editingProduto.descricao ?? "",
      unidade: editingProduto.unidade ?? "UN",
      estoque_minimo: editingProduto.estoque_minimo ?? 0,
      estoque_maximo: editingProduto.estoque_maximo ?? 0,
      ponto_pedido: editingProduto.ponto_pedido ?? 0,
      peso_unitario: editingProduto.peso_unitario ?? 0,
      fornecedor_principal: editingProduto.fornecedor_principal ?? "",
      barcode: editingProduto.barcode ?? "",
    };
  }, [editingProduto]);

  const handleSave = async (data: ProdutoFormData) => {
    const payload = {
      ...data,
      descricao: data.descricao || null,
      peso_unitario: data.peso_unitario || null,
      fornecedor_principal: data.fornecedor_principal || null,
      barcode: data.barcode?.trim() || null,
    };

    if (editingProduto) {
      await updateProduto.mutateAsync(
        { id: editingProduto.id, ...payload },
        {
          onSuccess: () => {
            setEditingProduto(null);
            setSelectedProduto(null);
          },
        }
      );
      return;
    }

    await createProduto.mutateAsync(payload, {
      onSuccess: () => {
        setShowAddDialog(false);
      },
    });
  };

  const handleExport = () => {
    const headers = [
      "SKU",
      "Nome",
      "Unidade",
      "Curva ABC",
      "Estoque Min",
      "Estoque Max",
      "Fornecedor",
    ];
    const rows = produtos.map((p) => [
      p.sku,
      p.nome,
      p.unidade,
      p.curva_abc || "",
      p.estoque_minimo,
      p.estoque_maximo,
      p.fornecedor_principal || "",
    ]);
    exportRowsToCSV(headers, rows, `produtos_estoki_${new Date().toISOString().split("T")[0]}`);
  };

  const getCurvaBadge = (curva?: string | null) => {
    switch (curva) {
      case "A":
        return <Badge className="bg-primary text-primary-foreground">Curva A</Badge>;
      case "B":
        return <Badge variant="secondary">Curva B</Badge>;
      case "C":
        return <Badge variant="outline">Curva C</Badge>;
      default:
        return (
          <Badge variant="outline" className="text-muted-foreground">
            Sem curva
          </Badge>
        );
    }
  };

  const colunasTabela = useMemo<Column<Produto>[]>(
    () => [
      {
        key: "nome",
        header: "Nome",
        sortable: true,
        render: (p) => <span className="font-medium">{p.nome}</span>,
      },
      {
        key: "sku",
        header: "SKU",
        sortable: true,
        render: (p) => <span className="font-mono text-xs">{p.sku}</span>,
      },
      {
        key: "curva_abc",
        header: "Curva",
        sortable: true,
        render: (p) => getCurvaBadge(p.curva_abc),
      },
      {
        key: "unidade",
        header: "Unidade",
        render: (p) => p.unidade ?? "UN",
      },
    ],
    [getCurvaBadge, abrirDetalhe],
  );

  if (productsLoading) {
    return (
      <AppLayout title="Produtos" showBack>
        <RouteLoadingFallback type="table" />
      </AppLayout>
    );
  }

  // `total` tambem vem indefinido em algumas respostas; sem o numero o recorte imprimia "NaN".
  const totalListado = Number.isFinite(total) ? total : produtos.length;
  const primeiro = totalListado === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const ultimo = Math.min(page * PAGE_SIZE, totalListado);

  return (
    <>
      <SEO
        title="Produtos"
        path="/produtos"
        description="Cadastro e gestão de produtos, SKUs e categorias no ESTOKI WMS."
      />
      <AppLayout
        title="Produtos"
        showBack
        rightAction={
          <div className="flex flex-wrap justify-end gap-2">
            {podeEscrever && <BulkImportDialog />}
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={handleExport}
              disabled={produtos.length === 0}
              title="Exportar a página atual em CSV"
            >
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </Button>
            {podeEscrever && (
              <Button size="sm" className="gap-2" onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4" />
                <span>Novo Produto</span>
              </Button>
            )}
          </div>
        }
      >
        <PageTransition>
          <div className="space-y-4 p-4">
            <ProdutosStats
              total={stats.total}
              curvaA={stats.curvaA}
              curvaB={stats.curvaB}
              curvaC={stats.curvaC}
            />

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Buscar por nome ou SKU"
                  placeholder="Buscar por nome ou SKU..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
                {search && (
                  <button
                    className="absolute top-1/2 right-3 -translate-y-1/2"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <Select
                value={curvaFilter}
                onValueChange={(valor) => {
                  setCurvaFilter(valor);
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filtrar por curva ABC" className="w-[130px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todas</SelectItem>
                  <SelectItem value="A">Curva A</SelectItem>
                  <SelectItem value="B">Curva B</SelectItem>
                  <SelectItem value="C">Curva C</SelectItem>
                </SelectContent>
              </Select>
              {podeEscrever && (
                <Button
                  size="sm"
                  variant={mostrarInativos ? "default" : "outline"}
                  className="gap-2"
                  onClick={() => {
                    setMostrarInativos((atual) => !atual);
                    setPage(1);
                  }}
                  aria-pressed={mostrarInativos}
                  data-testid="produtos-toggle-inativos"
                >
                  {mostrarInativos ? "Ocultar inativos" : "Mostrar inativos"}
                </Button>
              )}
              <Button
                size="icon"
                variant="outline"
                aria-label={visao === "lista" ? "Ver em grade" : "Ver em lista"}
                onClick={() => setVisao((atual) => (atual === "lista" ? "grade" : "lista"))}
                data-testid="produtos-toggle-visao"
              >
                {visao === "lista" ? (
                  <LayoutGrid className="h-4 w-4" />
                ) : (
                  <List className="h-4 w-4" />
                )}
              </Button>
              <SavedFiltersDropdown
                entityType="produtos"
                currentFilters={filtrosAtuais}
                onApplyFilter={aplicarFiltros}
              />
            </div>

            {error && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <span className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  Não foi possível carregar os produtos.
                </span>
                <Button size="sm" variant="outline" onClick={() => refetch()}>
                  Tentar novamente
                </Button>
              </div>
            )}

            {visao === "grade" && produtos.length > 0 && !isSearching && !isFetching ? (
              <ProductCardGrid
                produtos={produtos}
                onViewDetails={abrirDetalhe}
                onViewHistory={(p) => abrirDetalhe(p, "historico")}
                onGenerateLabel={(p) => navigate(`/etiquetas?sku=${encodeURIComponent(p.sku)}`)}
                onAnalyzeDemand={
                  podeEscrever ? (p) => navigate(`/previsao-demanda?produto=${p.id}`) : undefined
                }
              />
            ) : (
              <DataTable<Produto>
                data={produtos}
                columns={colunasTabela}
                searchable
                pagination
                pageSize={10}
                loading={isSearching || isFetching}
                emptyMessage="Nenhum produto encontrado"
                onRowClick={abrirDetalhe}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span data-testid="produtos-contagem">
                {totalListado === 0
                  ? "Nenhum produto encontrado"
                  : `Mostrando ${primeiro}–${ultimo} de ${total}`}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((atual) => Math.max(1, atual - 1))}
                >
                  Anterior
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={ultimo >= totalListado}
                  onClick={() => setPage((atual) => atual + 1)}
                >
                  Próxima
                </Button>
              </div>
            </div>
          </div>
        </PageTransition>

        <ProdutoFormDialog
          open={showAddDialog || !!editingProduto}
          onOpenChange={(aberto) => {
            if (!aberto) {
              setShowAddDialog(false);
              setEditingProduto(null);
            }
          }}
          initialData={initialData}
          saving={createProduto.isPending || updateProduto.isPending}
          onSave={handleSave}
        />

        <ProdutoDetailDialog
          produto={selectedProduto}
          onClose={() => {
            setSelectedProduto(null);
            setAbaDetalhe("detalhes");
          }}
          abaInicial={abaDetalhe}
          getCurvaBadge={getCurvaBadge}
          onEdit={
            podeEscrever
              ? (produto) => {
                  setEditingProduto(produto);
                  setSelectedProduto(null);
                }
              : undefined
          }
          onInativar={podeEscrever ? (produto) => setProdutoAInativar(produto) : undefined}
          onReativar={
            podeEscrever
              ? (produto) => {
                  reativarProduto.mutate(produto.id, {
                    onSuccess: () => setSelectedProduto(null),
                  });
                }
              : undefined
          }
          alternandoStatus={inativarProduto.isPending || reativarProduto.isPending}
        />

        <AlertDialog
          open={!!produtoAInativar}
          onOpenChange={(aberto) => {
            if (!aberto) setProdutoAInativar(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Inativar este produto?</AlertDialogTitle>
              <AlertDialogDescription>
                {produtoAInativar?.nome} ({produtoAInativar?.sku}) sai do catalogo, mas o historico,
                os lotes e o saldo em estoque continuam guardados. Nada e apagado e o cadastro pode
                ser reativado depois.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  if (!produtoAInativar) return;
                  const alvo = produtoAInativar;
                  setProdutoAInativar(null);
                  await inativarProduto.mutateAsync(alvo.id).catch(() => undefined);
                  setSelectedProduto(null);
                }}
              >
                Inativar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AppLayout>
    </>
  );
}
