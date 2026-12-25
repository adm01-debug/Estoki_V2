import { useState, useMemo } from "react";
import { SEO } from "@/components/common/SEO";
import { exportRowsToCSV } from "@/lib/export";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useInventarioCiclico } from "@/hooks/useInventarioCiclico";
import { Plus, Download, Loader2, ClipboardList } from "lucide-react";
import { NovoCicloDialog } from "@/components/inventario/NovoCicloDialog";
import { CicloCard } from "@/components/inventario/CicloCard";
import { InventarioDashboardTab } from "@/components/inventario/InventarioDashboardTab";
import { InventarioConfigTab } from "@/components/inventario/InventarioConfigTab";
import { CyclicInventoryStats } from "@/features/inventory/components/cyclic/CyclicInventoryStats";
import { SelectionToolbar } from "@/features/inventory/components/cyclic/SelectionToolbar";
import { InventoryFilters } from "@/features/inventory/components/cyclic/InventoryFilters";
import { cn } from "@/lib/utils";

export default function InventarioCiclicoPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { ciclos, loading, criarCiclo, iniciarCiclo, refetch } = useInventarioCiclico();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tab, setTab] = useState("ciclos");
  const [showNewCicloDialog, setShowNewCicloDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const clearSelection = () => setSelectedIds([]);

  const handleExportCSV = () => {
    const headers = ["Nome", "Status", "Tipo", "Acuracidade", "Divergências", "Posições"];
    const rows = ciclosFiltrados.map((c) => [
      c.nome,
      c.status,
      c.tipo,
      `${c.acuracidade || 0}%`,
      c.divergencias_encontradas || 0,
      c.total_posicoes || 0,
    ]);
    exportRowsToCSV(headers, rows, `inventario_estoki_${new Date().toISOString().split("T")[0]}`);
  };

  const ciclosFiltrados = useMemo(
    () =>
      ciclos.filter((ciclo) => {
        const matchSearch =
          ciclo.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          ciclo.descricao?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === "todos" || ciclo.status === statusFilter;
        return matchSearch && matchStatus;
      }),
    [ciclos, searchTerm, statusFilter]
  );

  const stats = useMemo(() => {
    const agendados = ciclos.filter((c) => c.status === "agendado").length;
    const emAndamento = ciclos.filter((c) => c.status === "em_andamento").length;
    const concluidos = ciclos.filter((c) => c.status === "concluido").length;
    // `acuracidade` sai do mapper como `undefined` quando o ciclo ainda nao foi avaliado
    // (utils.ts); comparar com `null` deixava todo ciclo entrar na media como 0.
    const concludedCiclos = ciclos.filter(
      (c) => c.acuracidade !== undefined && c.acuracidade !== null
    );
    const acuracidadeMedia =
      concludedCiclos.length > 0
        ? concludedCiclos.reduce((acc, c) => acc + (c.acuracidade || 0), 0) / concludedCiclos.length
        : 0;
    return { agendados, emAndamento, concluidos, acuracidadeMedia };
  }, [ciclos]);

  const handleIniciarCiclo = async (id: string) => {
    const success = await iniciarCiclo(id);
    if (success) {
      toast({ title: "Inventário Iniciado", description: "O ciclo de inventário foi iniciado" });
      await refetch({ silencioso: true });
    }
  };

  // F110: NovoCicloDialog so fecha e avisa sucesso quando criarCiclo devolve o ciclo —
  // sem o refetch aqui, o card criado nao aparecia na lista ate a proxima navegacao.
  const handleCriarCiclo: typeof criarCiclo = async (dados) => {
    const ciclo = await criarCiclo(dados);
    if (ciclo) await refetch({ silencioso: true });
    return ciclo;
  };

  if (loading) {
    return (
      <AppLayout title="Inventário Cíclico" showBack>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <>
      <SEO
        title="Inventário Cíclico"
        path="/inventario"
        description="Contagens cíclicas por ABC/localização com divergências e ajustes."
      />
      <AppLayout title="Inventário Cíclico" showBack>
        <PageTransition>
          <div className="space-y-6 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Controle de Inventário</h2>
                <p className="text-sm text-muted-foreground">Gerencie ciclos de contagem</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
                  <Download className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only sm:inline">Exportar</span>
                </Button>
                <Button onClick={() => setShowNewCicloDialog(true)} className="gap-2" size="sm">
                  <Plus className="h-4 w-4" /> Novo Ciclo
                </Button>
              </div>
            </div>

            <SelectionToolbar
              selectedCount={selectedIds.length}
              onClear={clearSelection}
              onDelete={() =>
                toast({
                  title: "Ação não permitida",
                  description: "Use a exclusão individual por enquanto.",
                })
              }
            />

            <CyclicInventoryStats
              agendados={stats.agendados}
              emAndamento={stats.emAndamento}
              concluidos={stats.concluidos}
              acuracidadeMedia={stats.acuracidadeMedia}
            />

            <Tabs value={tab} onValueChange={setTab} className="space-y-4">
              <TabsList className="flex w-full sm:grid sm:grid-cols-3">
                <TabsTrigger value="ciclos">Ciclos</TabsTrigger>
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="config">Configurações</TabsTrigger>
              </TabsList>

              <TabsContent value="ciclos" className="space-y-4">
                <InventoryFilters
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                />

                <div className="space-y-3">
                  {ciclosFiltrados.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">
                      <ClipboardList className="mx-auto mb-4 h-12 w-12 opacity-50" />
                      <p>Nenhum ciclo encontrado</p>
                    </div>
                  ) : (
                    ciclosFiltrados.map((ciclo) => (
                      <div key={ciclo.id} className="group relative">
                        <div
                          className={cn(
                            "absolute top-1/2 left-4 z-10 -translate-y-1/2 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100",
                            selectedIds.includes(ciclo.id) && "opacity-100"
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelection(ciclo.id);
                          }}
                        >
                          <input
                            type="checkbox"
                            aria-label={`Selecionar ciclo ${ciclo.id}`}
                            checked={selectedIds.includes(ciclo.id)}
                            readOnly
                            aria-label={`Selecionar ciclo ${ciclo.id}`}
                            className="h-4 w-4 cursor-pointer rounded border-gray-300 text-primary focus:ring-primary"
                          />
                        </div>
                        <div className={cn(selectedIds.includes(ciclo.id) && "pl-8")}>
                          <CicloCard
                            ciclo={ciclo}
                            onIniciar={handleIniciarCiclo}
                            onContinuar={(id) => navigate(`/inventario/${id}`)}
                            onVerDetalhes={(id) => navigate(`/inventario/${id}`)}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="dashboard" className="space-y-4">
                <InventarioDashboardTab ciclos={ciclos} />
              </TabsContent>

              <TabsContent value="config" className="space-y-4">
                <InventarioConfigTab />
              </TabsContent>
            </Tabs>
          </div>

          <NovoCicloDialog
            open={showNewCicloDialog}
            onOpenChange={setShowNewCicloDialog}
            criarCiclo={handleCriarCiclo}
          />
        </PageTransition>
      </AppLayout>
    </>
  );
}
