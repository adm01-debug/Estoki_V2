import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Button } from "@/components/ui/button";
import { useInventoryCount } from "@/hooks/useInventoryCount";
import { Plus, Download, Clock } from "lucide-react";
import { exportRowsToCSV } from "@/lib/export";
import { InventoryStats } from "@/features/inventory/components/inventory-page/InventoryStats";
import { InventoryActionCards } from "@/features/inventory/components/inventory-page/InventoryActionCards";
import {
  InventorySessionList,
  type FiltroDivergencia,
} from "@/features/inventory/components/inventory-page/InventorySessionList";

export default function InventoryPage() {
  const { items, getAccuracy, getTotalVariance, dataUpdatedAt } = useInventoryCount();
  const [query, setQuery] = useState("");
  const [filtro, setFiltro] = useState<FiltroDivergencia>("todos");
  const navigate = useNavigate();

  const accuracy = getAccuracy();
  const variance = getTotalVariance();

  const handleExportCSV = () => {
    const headers = ["SKU", "Esperado", "Contado", "Variação"];
    const rows = items.map((item) => [item.sku, item.expected, item.counted, item.variance]);
    exportRowsToCSV(
      headers,
      rows,
      `inventario_contagens_${new Date().toISOString().split("T")[0]}`
    );
  };

  return (
    <AppLayout title="Centro de Inventário" showBack>
      <PageTransition>
        <div className="mx-auto max-w-[1600px] space-y-8 p-4 md:p-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Controle de Inventário
              </h1>
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-muted-foreground/60 uppercase">
                <Clock className="h-3.5 w-3.5" />
                Última atualização:{" "}
                {dataUpdatedAt
                  ? dataUpdatedAt.toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "aguardando a primeira leitura"}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                disabled={items.length === 0}
                className="h-9 gap-2 rounded-xl border-border/40 text-xs font-bold tracking-wider uppercase"
              >
                <Download className="h-4 w-4" /> Exportar
              </Button>
              <Button
                size="sm"
                onClick={() => navigate("/inventario")}
                className="glow-button h-9 gap-2 rounded-xl text-xs font-bold tracking-wider uppercase"
              >
                <Plus className="h-4 w-4" /> Nova Contagem
              </Button>
            </div>
          </div>

          <InventoryStats accuracy={accuracy} itemCount={items.length} variance={variance} />

          <InventoryActionCards />

          <InventorySessionList
            items={items}
            query={query}
            onQueryChange={setQuery}
            filtro={filtro}
            onFiltroChange={setFiltro}
            onVerDetalhes={(sku) => navigate(`/estoque?sku=${encodeURIComponent(sku)}`)}
          />
        </div>
      </PageTransition>
    </AppLayout>
  );
}
