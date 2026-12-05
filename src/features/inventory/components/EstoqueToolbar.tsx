import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Download, Upload, RefreshCw, Package } from "lucide-react";
import { SearchInput } from "@/components/SearchInput";
import { SavedFiltersDropdown } from "@/components/SavedFiltersDropdown";
import { DataImporter } from "@/components/DataImporter";
import { produtoEstoqueSchema } from "@/lib/wmsSchemas";
import { exportRowsToCSV } from "@/lib/export";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface EstoqueToolbarProps {
  onSearch: (term: string) => void;
  onRefresh: () => void;
  onNewClick: () => void;
  selectedCount: number;
  onClearSelection: () => void;
  onBulkAjustar: () => void;
  currentFilters: Record<string, unknown>;
  data?: Record<string, unknown>[];
}

/**
 * Toolbar de estoque.
 *
 * F129: a versao anterior importava em `produtos_estoque`, tabela que nao existe em producao,
 * entao "importar" sempre falhava. Agora grava em `produtos`, a tabela real de cadastro, com o
 * mesmo mapeamento usado em `EstoquePage.handleImport`.
 */
export const EstoqueToolbar = memo(function EstoqueToolbar({
  onSearch,
  onRefresh,
  onNewClick,
  selectedCount,
  onClearSelection,
  onBulkAjustar,
  currentFilters,
  data = [],
}: EstoqueToolbarProps) {
  const handleImport = async (produtos: unknown[]) => {
    const linhas = produtos.map((linha) => {
      const l = linha as Record<string, unknown>;
      return {
        nome: l.nome,
        sku: l.codigo ?? l.sku,
        descricao: l.descricao ?? null,
        unidade: l.unidade ?? "UN",
        estoque_minimo: 0,
      };
    });
    const { error } = await supabase.from("produtos").insert(linhas as never);
    if (error) throw error;
    toast.success(`${linhas.length} produtos importados!`);
    onRefresh();
  };

  const handleExport = () => {
    if (data.length === 0) {
      toast.warning("Nenhum dado");
      return;
    }
    const headers = Object.keys(data[0]);
    const rows = data.map((linha) => headers.map((h) => linha[h] ?? ""));
    exportRowsToCSV(headers, rows, `estoque_${new Date().toISOString().split("T")[0]}`);
    toast.success("Exportado!");
  };

  return (
    <div className="space-y-3">
      {selectedCount > 0 && (
        <div className="flex items-center gap-2 rounded-lg bg-muted p-2">
          <span className="text-sm font-medium">{selectedCount} selecionado(s)</span>
          <Button variant="ghost" size="sm" onClick={onClearSelection}>
            Limpar
          </Button>
          <Button variant="outline" size="sm" onClick={onBulkAjustar}>
            <Package className="mr-1 h-4 w-4" /> Ajustar Estoque
          </Button>
        </div>
      )}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput onChange={onSearch} placeholder="Buscar produto..." className="w-64" />
          <SavedFiltersDropdown
            entityType="produtos_estoque"
            currentFilters={currentFilters}
            onApplyFilter={() => {}}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <DataImporter
            schema={produtoEstoqueSchema}
            onImport={handleImport}
            entityName="Produtos"
            trigger={
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4" />
              </Button>
            }
          />
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
          </Button>
          <Button size="sm" onClick={onNewClick}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
});
export default EstoqueToolbar;
