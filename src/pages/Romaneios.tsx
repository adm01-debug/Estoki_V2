import { SavedFiltersDropdown } from "@/components/filters/SavedFiltersDropdown";
import { useApplyDefaultSavedFilter } from "@/hooks/useSavedFilters";
import { RomaneiosCharts } from "@/components/charts/WMSModuleCharts";
import { SEO } from "@/components/common/SEO";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { romaneioItemSchema, romaneioSchema, validateForm } from "@/lib/validations";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageLoader, ErrorState } from "@/components/common/AsyncStates";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useRomaneios } from "@/features/shipping/hooks/useRomaneios";
import { useRastreioDoRomaneio } from "@/features/shipping/hooks/useRastreioDoRomaneio";
import type {
  Romaneio,
  StatusRomaneio,
  StatusEntrega,
} from "@/features/shipping/hooks/useRomaneios";
import {
  Truck,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  FileText,
  User,
  MapPin,
  ChevronRight,
  Navigation,
  ExternalLink,
  Printer,
  Share2,
  MoreHorizontal,
  LayoutGrid,
  List,
  RefreshCw,
  Package,
  Loader2,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";
import {
  NovoRomaneioDialog,
  type RomaneioItemDraft,
} from "@/components/romaneios/NovoRomaneioDialog";
import { RomaneioDetalhesDialog } from "@/components/romaneios/RomaneioDetalhesDialog";
import {
  imprimirRomaneio,
  imprimirEtiquetasRomaneio,
} from "@/features/shipping/services/romaneiopdf";
import { ExpedicaoTimeline } from "@/features/shipping/components/ExpedicaoTimeline";
import { VolumeChecklist } from "@/features/shipping/components/VolumeChecklist";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import React from "react";

const statusConfig: Record<
  StatusRomaneio,
  { label: string; color: string; icon: React.ReactNode }
> = {
  rascunho: {
    label: "Rascunho",
    color: "bg-muted text-muted-foreground hover:bg-muted",
    icon: <FileText className="h-4 w-4" />,
  },
  confirmado: {
    label: "Confirmado",
    color: "bg-info text-info-foreground",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  em_transito: {
    label: "Em Trânsito",
    color: "bg-info text-info-foreground",
    icon: <Truck className="h-4 w-4" />,
  },
  entregue: {
    label: "Entregue",
    color: "bg-success text-success-foreground",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  parcial: {
    label: "Parcial",
    color: "bg-warning text-warning-foreground",
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  cancelado: {
    label: "Cancelado",
    color: "bg-muted text-muted-foreground hover:bg-muted",
    icon: <XCircle className="h-4 w-4" />,
  },
};

const itemVazio: RomaneioItemDraft = {
  cliente: "",
  endereco_entrega: "",
  quantidade: "1",
  peso_kg: "",
};

export default function RomaneiosPage() {
  const { t } = useTranslation();
  const {
    romaneios,
    loading,
    criarRomaneio,
    atualizarStatus,
    confirmarRomaneio,
    confirmandoRomaneioId,
    cancelarRomaneio,
    registrarEntrega,
    adicionarItemRomaneio,
    removerItemRomaneio,
    error,
    refetch,
    criandoRomaneio,
  } = useRomaneios({ enableRealtime: true });
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [busca, setBusca] = useState("");

  const filtrosAtuais = useMemo(
    () => ({ search: busca, status: filtroStatus }),
    [busca, filtroStatus]
  );

  const aplicarFiltros = useCallback((filtros: Record<string, unknown>) => {
    setBusca(typeof filtros.search === "string" ? filtros.search : "");
    setFiltroStatus(typeof filtros.status === "string" ? filtros.status : "todos");
  }, []);

  useApplyDefaultSavedFilter("romaneios", aplicarFiltros);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [romaneioSelecionadoId, setRomaneioSelecionadoId] = useState<string | null>(null);
  const romaneioSelecionado = romaneios.find((r) => r.id === romaneioSelecionadoId) ?? null;
  const rastreioPorLote = useRastreioDoRomaneio(
    romaneioSelecionado?.itens,
    romaneioSelecionado?.id
  );
  const [novoRomaneioOpen, setNovoRomaneioOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [romaneioCancelar, setRomaneioCancelar] = useState<Romaneio | null>(null);
  const [motivoCancelamento, setMotivoCancelamento] = useState("");
  const [novoRomaneio, setNovoRomaneio] = useState({
    motorista: "",
    placa_veiculo: "",
    tipo_veiculo: "",
    data_prevista_entrega: "",
    rota: "",
  });
  const [itensRomaneio, setItensRomaneio] = useState<RomaneioItemDraft[]>([]);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});

  const romaneiosFiltrados = romaneios.filter((r) => {
    const matchStatus = filtroStatus === "todos" || r.status === filtroStatus;
    const matchBusca =
      !busca ||
      r.codigo.toLowerCase().includes(busca.toLowerCase()) ||
      r.motorista?.toLowerCase().includes(busca.toLowerCase()) ||
      r.placa_veiculo?.toLowerCase().includes(busca.toLowerCase());
    return matchStatus && matchBusca;
  });

  const stats = {
    total: romaneios.length,
    emTransito: romaneios.filter((r) => r.status === "em_transito").length,
    entregas: romaneios.reduce((acc, r) => acc + (r.entregas_realizadas || 0), 0),
    pendentes: romaneios.reduce(
      (acc, r) => acc + ((r.total_entregas || 0) - (r.entregas_realizadas || 0)),
      0
    ),
  };

  const handleCancelarRomaneio = async () => {
    if (!romaneioCancelar) return;
    await cancelarRomaneio(romaneioCancelar.id, motivoCancelamento.trim() || undefined);
    setRomaneioCancelar(null);
    setMotivoCancelamento("");
  };

  const [imprimindoId, setImprimindoId] = useState<string | null>(null);

  const handleImprimirRomaneio = async (romaneio: Romaneio) => {
    setImprimindoId(romaneio.id);
    try {
      const arquivo = await imprimirRomaneio(romaneio);
      if (arquivo) {
        toast.success("Romaneio pronto", { description: `${arquivo} baixado.` });
      } else {
        toast.error("Romaneio sem entregas", {
          description: "Adicione ao menos uma entrega antes de imprimir.",
        });
      }
    } catch {
      toast.error("Falha ao gerar o PDF", {
        description: "Tente novamente em alguns instantes.",
      });
    } finally {
      setImprimindoId(null);
    }
  };

  const handleVerNoMapa = (romaneio: Romaneio) => {
    const paradas = romaneio.itens
      .filter((item) => item.endereco_entrega?.trim())
      .map((item) => item.endereco_entrega.trim());
    if (paradas.length === 0) {
      toast.error("Nenhum endereço cadastrado", {
        description: "As paradas deste romaneio ainda não têm endereço.",
      });
      return;
    }
    const destino = paradas[paradas.length - 1];
    const waypoints = paradas.slice(1, -1);
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("destination", destino);
    if (waypoints.length > 0) url.searchParams.set("waypoints", waypoints.join("|"));
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  };

  const handleCompartilharRastreio = async (romaneio: Romaneio) => {
    const paradas = romaneio.itens.map(
      (item, indice) =>
        `${indice + 1}. ${item.cliente} — ${item.endereco_entrega}` +
        (item.nf_saida ? ` (NF ${item.nf_saida})` : "")
    );
    const texto = [
      `Romaneio ${romaneio.codigo}`,
      romaneio.rota ? `Rota: ${romaneio.rota}` : null,
      romaneio.motorista ? `Motorista: ${romaneio.motorista}` : null,
      romaneio.placa_veiculo ? `Veículo: ${romaneio.placa_veiculo}` : null,
      `${romaneio.total_volumes || romaneio.itens.length} volume(s)`,
      paradas.length > 0 ? `Paradas:\n${paradas.join("\n")}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: `Romaneio ${romaneio.codigo}`, text: texto });
        return;
      }
      await navigator.clipboard.writeText(texto);
      toast.success("Rastreio copiado", {
        description: "Cole em e-mail ou WhatsApp para compartilhar.",
      });
    } catch {
      toast.error("Não foi possível compartilhar", {
        description: "Copie os dados manualmente e envie ao cliente.",
      });
    }
  };

  const handleImprimirEtiquetas = async (romaneio: Romaneio) => {
    setImprimindoId(romaneio.id);
    try {
      const arquivo = await imprimirEtiquetasRomaneio(romaneio);
      if (arquivo) {
        toast.success("Etiquetas geradas", { description: `${arquivo} baixado.` });
      } else {
        toast.error("Nada para etiquetar", {
          description: "O romaneio ainda não tem entregas.",
        });
      }
    } catch {
      toast.error("Falha ao gerar as etiquetas", {
        description: "Tente novamente em alguns instantes.",
      });
    } finally {
      setImprimindoId(null);
    }
  };

  const handleCriarRomaneio = async () => {
    const validation = validateForm(romaneioSchema, novoRomaneio);
    if (!validation.success) {
      setFormErrors(validation.errors);
      return;
    }

    if (itensRomaneio.length === 0) {
      setFormErrors({ itens: "Adicione ao menos um item ao romaneio" });
      return;
    }

    const errosItens: Record<string, string> = {};
    itensRomaneio.forEach((item, index) => {
      const itemValidation = validateForm(romaneioItemSchema, item);
      if (!itemValidation.success) {
        Object.entries(itemValidation.errors).forEach(([field, message]) => {
          errosItens[`${index}.${field}`] = message;
        });
      }
    });
    if (Object.keys(errosItens).length > 0) {
      setItemErrors(errosItens);
      setFormErrors({ itens: "Corrija os itens destacados" });
      return;
    }

    setFormErrors({});
    setItemErrors({});
    try {
      await criarRomaneio(
        novoRomaneio,
        itensRomaneio.map((item) => ({
          cliente: item.cliente,
          endereco_entrega: item.endereco_entrega,
          quantidade: Number(item.quantidade),
          peso_kg: item.peso_kg === "" ? undefined : Number(item.peso_kg),
        }))
      );
      setNovoRomaneioOpen(false);
      setNovoRomaneio({
        motorista: "",
        placa_veiculo: "",
        tipo_veiculo: "",
        data_prevista_entrega: "",
        rota: "",
      });
      setItensRomaneio([]);
    } catch {
      // Submission error handled by toast notifications
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setNovoRomaneio((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleAddItem = () => {
    setItensRomaneio((prev) => [...prev, { ...itemVazio }]);
    setFormErrors((prev) => ({ ...prev, itens: "" }));
  };

  const handleRemoveItem = (index: number) => {
    setItensRomaneio((prev) => prev.filter((_, i) => i !== index));
    setItemErrors({});
  };

  const handleItemChange = (index: number, field: keyof RomaneioItemDraft, value: string) => {
    setItensRomaneio((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
    setItemErrors((prev) => ({ ...prev, [`${index}.${field}`]: "" }));
  };

  if (loading)
    return (
      <AppLayout title="Romaneios" showBack>
        <PageLoader message="Carregando romaneios..." />
      </AppLayout>
    );

  if (error)
    return (
      <AppLayout showBack>
        <ErrorState message="Erro ao carregar romaneios" onRetry={() => refetch()} />
      </AppLayout>
    );

  return (
    <AppLayout title="Romaneios de Entrega" showBack>
      <SEO
        title="Romaneios"
        description="Gestão de romaneios de entrega, motoristas e rotas."
        path="/romaneios"
      />
      <div className="space-y-6 p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-black tracking-tight">
              <div className="rounded-xl bg-primary/10 p-2">
                <Truck className="h-7 w-7 text-primary" />
              </div>
              Romaneios de Entrega
            </h1>
            <p className="mt-1 text-muted-foreground">
              Orquestração de logística e distribuição de última milha
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              aria-label="Atualizar"
              variant="outline"
              size="icon"
              onClick={() => {
                setIsRefreshing(true);
                setTimeout(() => {
                  refetch();
                  setIsRefreshing(false);
                }, 1000);
              }}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </Button>
            <Button
              className="bg-primary shadow-lg shadow-primary/20 transition-transform hover:scale-105"
              onClick={() => setNovoRomaneioOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Novo Romaneio
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <VolumeChecklist romaneios={romaneios} />
          </div>
          <div className="lg:col-span-1">
            <ExpedicaoTimeline romaneios={romaneios} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[
            {
              label: "Total Geral",
              value: stats.total,
              color: "text-slate-900",
              bg: "bg-slate-50",
              icon: FileText,
            },
            {
              label: "Em Trânsito",
              value: stats.emTransito,
              color: "text-blue-600",
              bg: "bg-blue-50",
              icon: Truck,
            },
            {
              label: "Entregues",
              value: stats.entregas,
              color: "text-green-600",
              bg: "bg-green-50",
              icon: CheckCircle2,
            },
            {
              // F235: era "Ocupação Frota 88%" fixo (nao havia dado de capacidade de veiculo).
              // O card passa a mostrar a soma real de entregas pendentes dos romaneios.
              label: "Entregas Pendentes",
              value: stats.pendentes,
              color: "text-amber-600",
              bg: "bg-amber-50",
              icon: Clock,
            },
          ].map((s, idx) => (
            <Card key={idx} className="group overflow-hidden border-none shadow-xs">
              <CardContent className="flex items-center gap-4 p-5">
                <div
                  className={`${s.bg} rounded-2xl p-3 transition-transform group-hover:scale-110`}
                >
                  <s.icon className={`h-6 w-6 ${s.color}`} />
                </div>
                <div>
                  <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                    {s.label}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {romaneios.length > 0 && <RomaneiosCharts romaneios={romaneios} />}

        <div className="flex flex-col items-center justify-between gap-4 rounded-xl border bg-white p-2 shadow-xs md:flex-row">
          <div className="flex w-full flex-1 gap-4">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Filtrar romaneios"
                placeholder="Filtrar romaneios..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="border-none bg-muted/30 pl-10 focus-visible:ring-1"
              />
            </div>
            <Select value={filtroStatus} onValueChange={setFiltroStatus}>
              <SelectTrigger aria-label="Status" className="w-48 border-none bg-muted/30">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os Status</SelectItem>
                <SelectItem value="rascunho">Rascunho</SelectItem>
                <SelectItem value="confirmado">Confirmado</SelectItem>
                <SelectItem value="em_transito">Em Trânsito</SelectItem>
                <SelectItem value="entregue">Finalizado</SelectItem>
              </SelectContent>
            </Select>
            <SavedFiltersDropdown
              entityType="romaneios"
              currentFilters={filtrosAtuais}
              onApplyFilter={aplicarFiltros}
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-muted/50 p-1">
            <Button
              aria-label="Ver em grade"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8 shadow-xs"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              aria-label="Ver em lista"
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          }
        >
          <AnimatePresence>
            {romaneiosFiltrados.length === 0 ? (
              <div className="col-span-full py-20 text-center">
                <Truck className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                <p className="font-medium text-muted-foreground">
                  Nenhum romaneio atende aos filtros aplicados.
                </p>
                <Button
                  variant="link"
                  onClick={() => {
                    setBusca("");
                    setFiltroStatus("todos");
                  }}
                >
                  Limpar filtros
                </Button>
              </div>
            ) : (
              romaneiosFiltrados.map((romaneio, idx) => {
                const config = statusConfig[romaneio.status];
                const progresso =
                  romaneio.total_entregas > 0
                    ? (romaneio.entregas_realizadas / romaneio.total_entregas) * 100
                    : 0;

                if (viewMode === "grid") {
                  return (
                    <motion.div
                      key={romaneio.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="overflow-hidden border-t-4 border-t-primary/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                        <CardContent className="p-0">
                          <div className="space-y-4 p-5">
                            <div className="flex items-center justify-between">
                              <Badge
                                className={`${config.color} rounded-full px-3 py-1 text-[10px] font-bold tracking-widest uppercase`}
                              >
                                {config.label}
                              </Badge>
                              <span className="font-mono text-sm font-black text-muted-foreground">
                                #{romaneio.codigo}
                              </span>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600">
                                  {romaneio.motorista?.charAt(0) || "M"}
                                </div>
                                <div>
                                  <p className="text-sm leading-none font-bold">
                                    {romaneio.motorista || "Sem motorista"}
                                  </p>
                                  <p className="mt-1 text-[10px] font-medium tracking-tighter text-muted-foreground uppercase">
                                    {romaneio.placa_veiculo} • {romaneio.rota || "Rota não def."}
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                  <span>Progresso da Rota</span>
                                  <span className="text-primary">{progresso.toFixed(0)}%</span>
                                </div>
                                <Progress value={progresso} className="h-1.5" />
                                <div className="flex justify-between text-[10px] text-muted-foreground">
                                  <span>
                                    {romaneio.entregas_realizadas} de {romaneio.total_entregas}{" "}
                                    paradas
                                  </span>
                                  <span className="font-bold text-slate-700">
                                    {romaneio.total_peso_kg.toFixed(0)}kg total
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2 border-t bg-muted/30 p-3">
                            {romaneio.status === "rascunho" && (
                              <Button
                                className="h-9 flex-1 bg-green-600 hover:bg-green-700"
                                disabled={confirmandoRomaneioId === romaneio.id}
                                onClick={() => confirmarRomaneio(romaneio.id)}
                              >
                                <CheckCircle2 className="mr-2 h-3 w-3" /> {t("common.confirm")}
                              </Button>
                            )}
                            {romaneio.status === "confirmado" && (
                              <Button
                                className="h-9 flex-1 bg-primary"
                                onClick={() => atualizarStatus(romaneio.id, "em_transito")}
                              >
                                <Play className="mr-2 h-3 w-3" /> Iniciar Rota
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              className="h-9 flex-1 border shadow-xs"
                              onClick={() => setRomaneioSelecionadoId(romaneio.id)}
                            >
                              Detalhes
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  aria-label="Mais ações"
                                  variant="ghost"
                                  size="icon"
                                  className="h-9 w-9"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuItem
                                  disabled={imprimindoId === romaneio.id}
                                  onClick={() => void handleImprimirRomaneio(romaneio)}
                                >
                                  {imprimindoId === romaneio.id ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <Printer className="mr-2 h-4 w-4" />
                                  )}{" "}
                                  Imprimir Romaneio
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  disabled={imprimindoId === romaneio.id}
                                  onClick={() => void handleImprimirEtiquetas(romaneio)}
                                >
                                  {imprimindoId === romaneio.id ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <QrCode className="mr-2 h-4 w-4" />
                                  )}{" "}
                                  Imprimir etiquetas de entrega
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleVerNoMapa(romaneio)}>
                                  <Navigation className="mr-2 h-4 w-4" /> Visualizar no Mapa
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => void handleCompartilharRastreio(romaneio)}
                                >
                                  <Share2 className="mr-2 h-4 w-4" /> Compartilhar Rastreio
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => {
                                    setRomaneioCancelar(romaneio);
                                    setMotivoCancelamento("");
                                  }}
                                >
                                  <XCircle className="mr-2 h-4 w-4" /> Cancelar Rota
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                }

                // List View Mode
                return (
                  <Card key={romaneio.id} className="transition-colors hover:border-primary/50">
                    <CardContent className="p-4">
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3">
                            <Badge className={config.color}>{config.label}</Badge>
                            <span className="font-mono font-bold">{romaneio.codigo}</span>
                            <span className="border-l pl-3 text-xs font-medium text-muted-foreground">
                              {romaneio.rota}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {romaneio.motorista}
                            </span>
                            <span className="flex items-center gap-1">
                              <Truck className="h-3 w-3" />
                              {romaneio.placa_veiculo}
                            </span>
                            <span className="flex items-center gap-1">
                              <Package className="h-3 w-3" />
                              {romaneio.total_volumes} vol
                            </span>
                          </div>
                        </div>
                        <div className="w-full space-y-1 md:w-64">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span>
                              {romaneio.entregas_realizadas}/{romaneio.total_entregas} Paradas
                            </span>
                            <span>{progresso.toFixed(0)}%</span>
                          </div>
                          <Progress value={progresso} className="h-1.5" />
                        </div>
                        <div className="flex gap-2">
                          {romaneio.status === "rascunho" && (
                            <Button
                              size="sm"
                              disabled={confirmandoRomaneioId === romaneio.id}
                              onClick={() => confirmarRomaneio(romaneio.id)}
                            >
                              <CheckCircle2 className="mr-2 h-3 w-3" />
                              {t("common.confirm")}
                            </Button>
                          )}
                          {romaneio.status === "confirmado" && (
                            <Button
                              size="sm"
                              onClick={() => atualizarStatus(romaneio.id, "em_transito")}
                            >
                              <Play className="mr-2 h-3 w-3" />
                              Iniciar
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setRomaneioSelecionadoId(romaneio.id)}
                          >
                            Gerenciar
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </AnimatePresence>
        </div>

        <NovoRomaneioDialog
          open={novoRomaneioOpen}
          onOpenChange={setNovoRomaneioOpen}
          novoRomaneio={novoRomaneio}
          formErrors={formErrors}
          onFieldChange={handleFieldChange}
          itens={itensRomaneio}
          itemErrors={itemErrors}
          onItemChange={handleItemChange}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onSubmit={handleCriarRomaneio}
          isSubmitting={criandoRomaneio}
        />
        <ConfirmDialog
          open={!!romaneioCancelar}
          onOpenChange={(open) => {
            if (!open) setRomaneioCancelar(null);
          }}
          onConfirm={handleCancelarRomaneio}
          title="Cancelar romaneio"
          description="Esta ação cancela a rota do romaneio e não pode ser desfeita. Deseja continuar?"
          confirmLabel="Cancelar romaneio"
          variant="destructive"
        />
        <RomaneioDetalhesDialog
          romaneio={romaneioSelecionado}
          onClose={() => setRomaneioSelecionadoId(null)}
          onFinalizarEntrega={(rid, iid, status) => registrarEntrega(rid, iid, status)}
          onAdicionarItem={async (rid, item) => {
            await adicionarItemRomaneio(rid, item);
          }}
          onRemoverItem={(rid, iid) => removerItemRomaneio(rid, iid)}
          rastreioPorLote={rastreioPorLote}
        />
      </div>
    </AppLayout>
  );
}
