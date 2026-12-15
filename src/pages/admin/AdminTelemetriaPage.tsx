import { useState } from "react";
import { format } from "date-fns";
import { exportRowsToCSV } from "@/lib/export";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/common/AsyncStates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Activity, RefreshCw, Trash2, Download, FileText, CalendarIcon } from "lucide-react";
import { TelemetryStatsCards } from "@/components/telemetry/TelemetryStatsCards";
import { TelemetryTable } from "@/components/telemetry/TelemetryTable";
import { TelemetryOffenders } from "@/components/telemetry/TelemetryOffenders";
import { Skeleton } from "@/components/ui/skeleton";
import { TelemetryCharts } from "@/components/admin/telemetry/TelemetryCharts";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuditLog } from "@/hooks/useAuditLog";

interface TelemetryRow {
  id: string;
  operation: string;
  table_name: string | null;
  rpc_name: string | null;
  duration_ms: number;
  record_count: number | null;
  query_limit: number | null;
  query_offset: number | null;
  count_mode: string | null;
  severity: string;
  error_message: string | null;
  user_id: string | null;
  created_at: string;
}

type SeverityFilter = "all" | "slow" | "very_slow" | "error";
type TimeFilter = "1h" | "6h" | "24h" | "7d" | "custom";

export default function AdminTelemetriaPage() {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("24h");
  const [customDateFrom, setCustomDateFrom] = useState<Date | undefined>();
  const [customDateTo, setCustomDateTo] = useState<Date | undefined>();
  const [limpezaAberta, setLimpezaAberta] = useState(false);
  const [limpezaAlvo, setLimpezaAlvo] = useState(0);
  const [limpezaLimite, setLimpezaLimite] = useState("");
  const [limpando, setLimpando] = useState(false);
  const { log } = useAuditLog();

  const getTimeThreshold = (): { from: string; to: string } => {
    const now = new Date();
    const to = now.toISOString();
    if (timeFilter === "custom" && customDateFrom) {
      const fromDate = new Date(customDateFrom);
      fromDate.setHours(0, 0, 0, 0);
      const toDate = customDateTo ? new Date(customDateTo) : new Date();
      toDate.setHours(23, 59, 59, 999);
      return { from: fromDate.toISOString(), to: toDate.toISOString() };
    }
    switch (timeFilter) {
      case "1h":
        return { from: new Date(now.getTime() - 60 * 60 * 1000).toISOString(), to };
      case "6h":
        return { from: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(), to };
      case "24h":
        return { from: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), to };
      case "7d":
        return { from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), to };
      default:
        return { from: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), to };
    }
  };

  const getPeriodLabel = (): string => {
    switch (timeFilter) {
      case "1h":
        return "Última hora";
      case "6h":
        return "Últimas 6h";
      case "24h":
        return "Últimas 24h";
      case "7d":
        return "Últimos 7 dias";
      case "custom":
        if (customDateFrom && customDateTo)
          return `${format(customDateFrom, "dd/MM/yyyy")} a ${format(customDateTo, "dd/MM/yyyy")}`;
        if (customDateFrom) return `Desde ${format(customDateFrom, "dd/MM/yyyy")}`;
        return "Personalizado";
      default:
        return "Últimas 24h";
    }
  };

  const {
    data: rows = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery<TelemetryRow[]>({
    queryKey: [
      "query-telemetry",
      severityFilter,
      timeFilter,
      customDateFrom?.toISOString(),
      customDateTo?.toISOString(),
    ],
    queryFn: async () => {
      const { from, to } = getTimeThreshold();
      let query = supabase
        .from("query_telemetry")
        .select("*")
        .gte("created_at", from)
        .lte("created_at", to)
        .order("created_at", { ascending: false })
        .limit(500);

      if (severityFilter !== "all") {
        query = query.eq("severity", severityFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data as unknown as TelemetryRow[]) || [];
    },
    refetchInterval: 30000,
    staleTime: 10000,
  });

  // Limpeza destrutiva: conta o alvo, pede confirmação e só então apaga.
  const abrirLimpeza = async () => {
    const threshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count, error } = await supabase
      .from("query_telemetry")
      .select("*", { count: "exact", head: true })
      .lt("created_at", threshold);
    if (error) {
      toast.error("Erro ao contar os dados antigos");
      return;
    }
    setLimpezaLimite(threshold);
    setLimpezaAlvo(count ?? 0);
    setLimpezaAberta(true);
  };

  const confirmarLimpeza = async () => {
    setLimpando(true);
    // Limpeza em massa: 0 linhas é resultado normal (não havia nada abaixo do corte).
    const { error } = await supabase
      .from("query_telemetry")
      .delete()
      .lt("created_at", limpezaLimite)
      .select("id");
    setLimpando(false);
    setLimpezaAberta(false);
    if (error) {
      toast.error("Erro ao limpar dados antigos");
      return;
    }
    toast.success("Dados com mais de 7 dias removidos");
    log.custom("delete", "query_telemetry", {
      removidos: limpezaAlvo,
      anterior_a: limpezaLimite,
    });
    refetch();
  };

  // === CSV Export ===
  const handleExportCSV = () => {
    if (rows.length === 0) {
      toast.error("Nenhum dado para exportar");
      return;
    }
    const headers = [
      "Data/Hora",
      "Operação",
      "Tabela/RPC",
      "Duração (ms)",
      "Severidade",
      "Registros",
      "Limit",
      "Offset",
      "Count Mode",
      "Erro",
    ];
    const csvRows = rows.map((r) => [
      new Date(r.created_at).toLocaleString("pt-BR"),
      r.operation,
      r.rpc_name || r.table_name || "-",
      r.duration_ms,
      r.severity,
      r.record_count ?? "-",
      r.query_limit ?? "-",
      r.query_offset ?? "-",
      r.count_mode ?? "-",
      r.error_message || "",
    ]);

    exportRowsToCSV(
      headers,
      csvRows,
      `telemetria_${format(new Date(), "yyyy-MM-dd")}_${severityFilter}`
    );
    toast.success(`CSV exportado com ${rows.length} registros`);
  };

  // === PDF Export ===
  const handleExportPDF = async () => {
    if (rows.length === 0) {
      toast.error("Nenhum dado para exportar");
      return;
    }
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const now = new Date();

      doc.setFontSize(16);
      doc.text("Telemetria de Queries", 14, 15);
      doc.setFontSize(9);
      doc.text(
        `Exportado em ${now.toLocaleString("pt-BR")} · Período: ${getPeriodLabel()}`,
        14,
        22
      );
      doc.text(
        `Total: ${rows.length} registros · Muito Lentas: ${verySlow} · Lentas: ${slow} · Erros: ${errors} · Média: ${formatDuration(avgDuration)}`,
        14,
        27
      );

      const headers = [
        "Data/Hora",
        "Operação",
        "Tabela/RPC",
        "Duração",
        "Severidade",
        "Records",
        "Limit",
        "Offset",
        "Count",
        "Erro",
      ];
      const body = rows.map((r) => [
        new Date(r.created_at).toLocaleString("pt-BR"),
        r.operation,
        r.rpc_name || r.table_name || "-",
        formatDuration(r.duration_ms),
        r.severity === "very_slow"
          ? "Muito Lenta"
          : r.severity === "slow"
            ? "Lenta"
            : r.severity === "error"
              ? "Erro"
              : r.severity,
        r.record_count?.toString() ?? "-",
        r.query_limit?.toString() ?? "-",
        r.query_offset?.toString() ?? "-",
        r.count_mode || "-",
        (r.error_message || "-").substring(0, 60),
      ]);

      autoTable(doc, {
        head: [headers],
        body,
        startY: 32,
        styles: { fontSize: 7, cellPadding: 1.5 },
        headStyles: { fillColor: [41, 37, 36], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 245, 244] },
      });

      const date = format(now, "yyyy-MM-dd");
      doc.save(`telemetria_${date}_${severityFilter}.pdf`);
      toast.success(`PDF exportado com ${rows.length} registros`);
    } catch (err) {
      toast.error("Erro ao gerar PDF");
      if (import.meta.env.DEV) console.error(err);
    }
  };

  // Stats
  const verySlow = rows.filter((r) => r.severity === "very_slow").length;
  const slow = rows.filter((r) => r.severity === "slow").length;
  const errors = rows.filter((r) => r.severity === "error").length;
  const avgDuration =
    rows.length > 0 ? Math.round(rows.reduce((s, r) => s + r.duration_ms, 0) / rows.length) : 0;

  // Top offenders
  const tableStats = new Map<string, { count: number; totalMs: number; maxMs: number }>();
  for (const r of rows) {
    const key = r.rpc_name || r.table_name || "unknown";
    const prev = tableStats.get(key) || { count: 0, totalMs: 0, maxMs: 0 };
    tableStats.set(key, {
      count: prev.count + 1,
      totalMs: prev.totalMs + r.duration_ms,
      maxMs: Math.max(prev.maxMs, r.duration_ms),
    });
  }
  const topOffenders = [...tableStats.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8);

  const formatDuration = (ms: number) => {
    if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
    return `${ms}ms`;
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      day: "2-digit",
      month: "2-digit",
    });
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "very_slow":
        return (
          <Badge className="border-destructive/30 bg-destructive/20 text-[10px] text-destructive">
            🔴 Muito Lenta
          </Badge>
        );
      case "slow":
        return (
          <Badge className="border-yellow-500/30 bg-yellow-500/20 text-[10px] text-yellow-600">
            🟡 Lenta
          </Badge>
        );
      case "error":
        return (
          <Badge className="border-destructive/30 bg-destructive/20 text-[10px] text-destructive">
            ❌ Erro
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="text-[10px]">
            {severity}
          </Badge>
        );
    }
  };

  const tituloLimpeza = "Limpar telemetria com mais de 7 dias";
  const rotuloLimpeza = "Apagar definitivamente";
  const descricaoLimpeza =
    limpezaAlvo === 0
      ? "Nenhum registro anterior a 7 dias foi encontrado. Nada será apagado."
      : `${limpezaAlvo} registro(s) de telemetria anteriores a 7 dias serão apagados do banco. Esta ação não tem volta.`;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Activity className="h-7 w-7 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Telemetria de Queries</h1>
            <p className="text-sm text-muted-foreground">
              Monitoramento de performance do banco externo
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={rows.length === 0}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            disabled={rows.length === 0}
          >
            <FileText className="mr-1.5 h-3.5 w-3.5" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={abrirLimpeza}>
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Limpar +7d
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isRefetching}>
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefetching ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        </div>
      </div>

      <TelemetryStatsCards
        verySlow={verySlow}
        slow={slow}
        errors={errors}
        avgDuration={formatDuration(avgDuration)}
      />
      <TelemetryOffenders offenders={topOffenders} />

      {/* Charts */}
      <TelemetryCharts rows={rows} timeFilter={timeFilter} />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={severityFilter}
          onValueChange={(v) => setSeverityFilter(v as SeverityFilter)}
        >
          <SelectTrigger aria-label="Severidade" className="w-44">
            <SelectValue placeholder="Severidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="slow">🟡 Lentas</SelectItem>
            <SelectItem value="very_slow">🔴 Muito Lentas</SelectItem>
            <SelectItem value="error">❌ Erros</SelectItem>
          </SelectContent>
        </Select>
        <Select value={timeFilter} onValueChange={(v) => setTimeFilter(v as TimeFilter)}>
          <SelectTrigger aria-label="Período" className="w-44">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1h">Última hora</SelectItem>
            <SelectItem value="6h">Últimas 6h</SelectItem>
            <SelectItem value="24h">Últimas 24h</SelectItem>
            <SelectItem value="7d">Últimos 7 dias</SelectItem>
            <SelectItem value="custom">📅 Personalizado</SelectItem>
          </SelectContent>
        </Select>

        {timeFilter === "custom" && (
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "w-[130px] text-left font-normal",
                    !customDateFrom && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                  {customDateFrom ? format(customDateFrom, "dd/MM/yyyy") : "De"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={customDateFrom}
                  onSelect={setCustomDateFrom}
                  autoFocus
                />
              </PopoverContent>
            </Popover>
            <span className="text-sm text-muted-foreground">→</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "w-[130px] text-left font-normal",
                    !customDateTo && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                  {customDateTo ? format(customDateTo, "dd/MM/yyyy") : "Até"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={customDateTo}
                  onSelect={setCustomDateTo}
                  autoFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        )}

        <span className="ml-auto text-xs text-muted-foreground">
          {rows.length} registros · auto-refresh 30s
        </span>
      </div>

      {isError ? (
        <ErrorState
          message={`Não foi possível carregar a telemetria: ${(error as Error).message}`}
          onRetry={() => refetch()}
        />
      ) : (
        <TelemetryTable rows={rows} isLoading={isLoading} />
      )}

      <ConfirmDialog
        open={limpezaAberta}
        onOpenChange={setLimpezaAberta}
        onConfirm={confirmarLimpeza}
        variant="destructive"
        isLoading={limpando}
        title={tituloLimpeza}
        description={descricaoLimpeza}
        confirmLabel={rotuloLimpeza}
      />
    </div>
  );
}
