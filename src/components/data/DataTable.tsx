import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Highlight } from "@/components/display/Highlight";
import { Skeleton } from "@/components/ui/skeleton";
import { useExportData, type ExportFormat } from "@/hooks/useExportData";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search } from "lucide-react";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
  align?: "left" | "center" | "right";
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  exportable?: boolean;
  exportFileName?: string;
  /** Ligar em telas que têm ação em lote: mostra checkbox por linha. */
  selectable?: boolean;
  selectedIds?: Set<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  /** Enquanto os dados ainda est?o chegando: mostra linhas em esqueleto no lugar da tabela. */
  loading?: boolean;
  /** Linhas de esqueleto exibidas durante o carregamento. */
  loadingRows?: number;
  /** Clique na linha (a tabela inteira fica clic?vel e foc?vel pelo teclado). */
  onRowClick?: (item: T) => void;
  /** Texto do estado vazio quando n?o h? dados. */
  emptyMessage?: string;
}

function renderCelula(valor: unknown, busca: string): React.ReactNode {
  if (typeof valor === "string" && busca) {
    return <Highlight query={busca}>{valor}</Highlight>;
  }
  return valor as React.ReactNode;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchable = true,
  pagination = true,
  pageSize = 10,
  exportable = false,
  exportFileName = "dados",
  selectable = false,
  selectedIds,
  onSelectionChange,
  loading = false,
  loadingRows = 5,
  onRowClick,
  emptyMessage,
}: DataTableProps<T>) {
  const { t } = useTranslation("common");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(0);
  const [sortKey, setSortKey] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");

  const filteredData = React.useMemo(() => {
    let result = [...data];
    if (search) {
      result = result.filter((item) =>
        Object.values(item).some((v) => String(v).toLowerCase().includes(search.toLowerCase()))
      );
    }
    if (sortKey) {
      result.sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return result;
  }, [data, search, sortKey, sortDir]);

  const pageCount = Math.ceil(filteredData.length / pageSize);
  const pagedData = pagination
    ? filteredData.slice(page * pageSize, (page + 1) * pageSize)
    : filteredData;

  const idDe = React.useCallback((item: T, indice: number) => String(item.id ?? indice), []);

  const idsDaPagina = React.useMemo(
    () => (selectable ? pagedData.map((item, i) => idDe(item, page * pageSize + i)) : []),
    [selectable, pagedData, page, pageSize, idDe]
  );
  const todosMarcados = idsDaPagina.length > 0 && idsDaPagina.every((id) => selectedIds?.has(id));

  const alternarTodos = () => {
    if (!onSelectionChange) return;
    const proximo = new Set(selectedIds);
    if (todosMarcados) idsDaPagina.forEach((id) => proximo.delete(id));
    else idsDaPagina.forEach((id) => proximo.add(id));
    onSelectionChange(proximo);
  };

  const alternarUm = (id: string) => {
    if (!onSelectionChange) return;
    const proximo = new Set(selectedIds);
    if (proximo.has(id)) proximo.delete(id);
    else proximo.add(id);
    onSelectionChange(proximo);
  };

  const { exportData, isExporting } = useExportData<T>({
    columns: columns.map((c) => ({
      key: c.key as keyof T,
      header: c.header,
    })),
    fileName: exportFileName,
  });

  const selecionadas = React.useMemo(
    () =>
      selectedIds?.size ? filteredData.filter((item, i) => selectedIds.has(idDe(item, i))) : [],
    [selectedIds, filteredData, idDe]
  );

  return (
    <div className="space-y-4">
      {(searchable || exportable) && (
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <div className="relative max-w-sm flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Buscar"
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          )}
          {exportable && (
            <div className="flex gap-1">
              {(["csv", "xlsx", "pdf"] as ExportFormat[]).map((formato) => (
                <Button
                  key={formato}
                  variant="outline"
                  size="sm"
                  disabled={isExporting || !filteredData.length}
                  onClick={() => void exportData(filteredData, formato)}
                >
                  {formato.toUpperCase()}
                </Button>
              ))}
              {/* Marcar linhas nao servia para nada alem das acoes em lote: o arquivo saia
                  sempre com a tabela inteira. Aqui o operador leva so o que marcou. */}
              {selecionadas.length > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isExporting}
                  onClick={() => void exportData(selecionadas, "csv")}
                  data-testid="exportar-selecionadas"
                >
                  {t("exportSelected", { count: selecionadas.length })}
                </Button>
              )}
            </div>
          )}
        </div>
      )}
      {loading ? (
        <div className="space-y-2 rounded-md border p-3" data-testid="data-table-loading">
          {Array.from({ length: loadingRows }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead className="w-10">
                    <Checkbox
                      aria-label={t("selectAll")}
                      checked={todosMarcados}
                      onCheckedChange={alternarTodos}
                    />
                  </TableHead>
                )}
                {columns.map((col) => (
                  <TableHead
                    key={String(col.key)}
                    onClick={() =>
                      col.sortable &&
                      (setSortKey(String(col.key)), setSortDir(sortDir === "asc" ? "desc" : "asc"))
                    }
                    className={col.sortable ? "cursor-pointer hover:bg-muted" : ""}
                    style={col.align ? { textAlign: col.align } : undefined}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedData.map((item, i) => {
                const idLinha = idDe(item, page * pageSize + i);
                return (
                  <TableRow
                    key={idLinha}
                    data-state={selectedIds?.has(idLinha) ? "selected" : undefined}
                    onClick={onRowClick ? () => onRowClick(item) : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e: React.KeyboardEvent<HTMLTableRowElement>) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onRowClick(item);
                            }
                          }
                        : undefined
                    }
                    className={onRowClick ? "cursor-pointer" : undefined}
                  >
                    {selectable && (
                      <TableCell className="w-10">
                        <Checkbox
                          aria-label={t("selectRow")}
                          checked={selectedIds?.has(idLinha) ?? false}
                          onCheckedChange={() => alternarUm(idLinha)}
                        />
                      </TableCell>
                    )}
                    {columns.map((col) => (
                      <TableCell
                        key={String(col.key)}
                        style={col.align ? { textAlign: col.align } : undefined}
                      >
                        {col.render
                          ? col.render(item)
                          : renderCelula(item[col.key as keyof T], search)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
              {pagedData.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className="py-8 text-center text-sm text-muted-foreground"
                    data-testid="data-table-empty"
                  >
                    {emptyMessage ?? "Nenhum resultado encontrado"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
      {pagination && pageCount > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Página {page + 1} de {pageCount}
          </span>
          <div className="flex gap-1">
            <Button
              aria-label="Primeira página"
              variant="outline"
              size="icon"
              onClick={() => setPage(0)}
              disabled={page === 0}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              aria-label="Página anterior"
              variant="outline"
              size="icon"
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              aria-label="Próxima página"
              variant="outline"
              size="icon"
              onClick={() => setPage(page + 1)}
              disabled={page >= pageCount - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              aria-label="Última página"
              variant="outline"
              size="icon"
              onClick={() => setPage(pageCount - 1)}
              disabled={page >= pageCount - 1}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
