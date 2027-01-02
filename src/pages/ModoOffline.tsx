import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useOfflineCache } from "@/hooks/useOfflineCache";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Database,
  CloudOff,
  Cloud,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  ShieldCheck,
  Clock,
  Eye,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import AppLayout from "@/components/layout/AppLayout";
import { BasePageTemplate } from "@/components/templates/BasePageTemplate";
import { haptics } from "@/utils/haptics";
import { SEO } from "@/components/common/SEO";
import { cn } from "@/lib/utils";

interface CachedTable {
  key: string;
  label: string;
  table: string;
  select: string;
  semProva?: boolean;
  count: number;
  lastSync: string | null;
}

export default function ModoOffline() {
  const { isOnline, pendingOps, cacheData, getCachedData, syncPendingOps } = useOfflineCache();
  const [tables, setTables] = useState<CachedTable[]>([
    {
      key: "produtos",
      label: "Produtos",
      table: "produtos",
      select: "id, sku, nome, unidade, curva_abc, estoque_minimo, ponto_pedido",
      count: 0,
      lastSync: null,
    },
    {
      key: "posicoes",
      label: "Posições",
      table: "posicoes_estoque",
      select: "id, codigo, zona, secao, nivel, status, tipo",
      count: 0,
      lastSync: null,
    },
    {
      key: "lotes",
      label: "Lotes Ativos",
      table: "lotes",
      select: "id, numero_lote, produto_id, quantidade_atual, status, data_validade, fornecedor",
      // E314: lote de prova nao conta como lote ativo.
      semProva: true,
      count: 0,
      lastSync: null,
    },
    {
      key: "tarefas",
      label: "Tarefas",
      table: "tarefas",
      select:
        "id, tipo, status, prioridade, produto_id, posicao_origem_id, posicao_destino_id, quantidade, zona",
      count: 0,
      lastSync: null,
    },
  ]);
  const [syncing, setSyncing] = useState(false);
  // V064: o cache era gravado e nunca lido por nenhuma tela. Este seletor abre a
  // consulta offline do que esta guardado no navegador.
  const [consultaAberta, setConsultaAberta] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState(() => localStorage.getItem("wms-auto-sync") === "true");

  const updateTableCount = useCallback(
    (key: string) => {
      const cached = getCachedData<unknown[]>(key);
      return cached?.length || 0;
    },
    [getCachedData]
  );

  useEffect(() => {
    setTables((prev) =>
      prev.map((t) => ({
        ...t,
        count: updateTableCount(t.key),
        lastSync: (() => {
          try {
            const item = localStorage.getItem(`wms-cache-${t.key}`);
            if (!item) return null;
            return JSON.parse(item).timestamp
              ? new Date(JSON.parse(item).timestamp).toLocaleString("pt-BR")
              : null;
          } catch {
            return null;
          }
        })(),
      }))
    );
  }, [updateTableCount]);

  const syncTable = async (table: CachedTable) => {
    try {
      const consulta = supabase.from(table.table as any).select(table.select);
      const { data, error } = await (table.semProva ? consulta.eq("eh_teste", false) : consulta);
      if (error) throw error;
      await cacheData(table.key, data);
      toast.success(`${table.label} sincronizado (${data?.length || 0} registros)`);
      setTables((prev) =>
        prev.map((t) =>
          t.key === table.key
            ? { ...t, count: data?.length || 0, lastSync: new Date().toLocaleString("pt-BR") }
            : t
        )
      );
    } catch (e) {
      toast.error(`Erro ao sincronizar ${table.label}`);
    }
  };

  const syncAll = async () => {
    setSyncing(true);
    for (const table of tables) {
      await syncTable(table);
    }
    setSyncing(false);
    toast.success("Todos os dados sincronizados para uso offline!");
  };

  const handleSyncPending = async () => {
    setSyncing(true);
    const restantes = await syncPendingOps();
    setSyncing(false);
    if (restantes > 0) {
      toast.error(`${restantes} operação(ões) não foram enviadas e continuam na fila.`);
    } else {
      toast.success("Operações pendentes sincronizadas!");
    }
  };

  const toggleAutoSync = (checked: boolean) => {
    setAutoSync(checked);
    localStorage.setItem("wms-auto-sync", String(checked));
    if (checked) toast.success("Auto-sync ativado");
  };

  useEffect(() => {
    if (autoSync && isOnline) {
      const interval = setInterval(
        () => {
          tables.forEach((t) => syncTable(t));
        },
        5 * 60 * 1000
      );
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSync, isOnline]);

  const totalCached = tables.reduce((s, t) => s + t.count, 0);
  const cacheSize = (() => {
    let size = 0;
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("wms-")) size += (localStorage.getItem(key) || "").length;
    }
    return (size / 1024).toFixed(1);
  })();

  return (
    <AppLayout showBack>
      <SEO
        title="Modo Offline"
        description="Gerencie dados para uso sem internet."
        path="/modo-offline"
      />
      <BasePageTemplate
        title="Modo Offline"
        description="Gestão de cache operacional para produtividade contínua em áreas de baixa conectividade."
        headerActions={
          <div className="flex items-center gap-3">
            <Badge
              variant={isOnline ? "default" : "destructive"}
              className="gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase"
            >
              {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {isOnline ? "Sincronizado" : "Offline"}
            </Badge>
            <Button
              onClick={() => {
                haptics.medium();
                syncAll();
              }}
              disabled={!isOnline || syncing}
              size="sm"
              className="glow-button h-10 rounded-xl px-6 font-bold tracking-tighter uppercase"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
              Sincronizar Tudo
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Status Cards */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              {
                label: "Rede",
                value: isOnline ? "Online" : "Offline",
                icon: isOnline ? ShieldCheck : CloudOff,
                color: isOnline ? "text-success" : "text-destructive",
                bg: isOnline ? "bg-success/5" : "bg-destructive/5",
              },
              {
                label: "Registros",
                value: totalCached,
                icon: Database,
                color: "text-primary",
                bg: "bg-primary/5",
              },
              {
                label: "Pendências",
                value: pendingOps,
                icon: Upload,
                color: pendingOps > 0 ? "text-warning" : "text-success",
                bg: pendingOps > 0 ? "bg-warning/5" : "bg-success/5",
              },
              {
                label: "Cache Local",
                value: `${cacheSize} KB`,
                icon: Smartphone,
                color: "text-muted-foreground",
                bg: "bg-muted/5",
              },
            ].map((kpi, i) => (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className={cn(
                    "group overflow-hidden border-none shadow-xs transition-transform hover:scale-[1.02]",
                    kpi.bg
                  )}
                >
                  <CardContent className="flex flex-col gap-4 p-5">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl border border-current opacity-20 transition-opacity group-hover:opacity-40",
                        kpi.color
                      )}
                    >
                      <kpi.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="mb-1 text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                        {kpi.label}
                      </p>
                      <p className={cn("text-2xl font-black tracking-tight", kpi.color)}>
                        {kpi.value}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Pending Operations */}
              {pendingOps > 0 && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <Card className="overflow-hidden border-warning/30 bg-warning/5">
                    <CardContent className="flex items-center justify-between gap-4 p-6">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/20">
                          <AlertTriangle className="h-6 w-6 text-warning" />
                        </div>
                        <div>
                          <p className="text-base font-black tracking-tight text-warning-foreground uppercase">
                            {pendingOps} Operações Pendentes
                          </p>
                          <p className="text-xs font-medium text-warning-foreground/70">
                            Dados registrados localmente que precisam ser enviados para a nuvem.
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => {
                          haptics.medium();
                          handleSyncPending();
                        }}
                        disabled={!isOnline || syncing}
                        variant="outline"
                        className="h-11 rounded-xl border-warning/30 bg-warning/10 px-8 font-bold tracking-tighter text-warning uppercase transition-all hover:bg-warning hover:text-white"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Sincronizar
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Tables Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {tables.map((table, i) => (
                  <motion.div
                    key={table.key}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                  >
                    <Card className="group overflow-hidden border-border/30 bg-card/50 shadow-md transition-all hover:shadow-lg">
                      <CardHeader className="border-b border-border/10 pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2 text-sm font-black tracking-widest uppercase">
                            <Database className="h-4 w-4 text-primary" />
                            {table.label}
                          </CardTitle>
                          <div className="flex items-center gap-1">
                            {table.count > 0 && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  haptics.light();
                                  setConsultaAberta(table.key);
                                }}
                                className="h-8 rounded-lg text-[10px] font-black uppercase"
                              >
                                <Eye className="mr-1.5 h-3 w-3" />
                                Ver
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                haptics.light();
                                syncTable(table);
                              }}
                              disabled={!isOnline}
                              className="h-8 rounded-lg text-[10px] font-black uppercase opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                            >
                              <Download className="mr-1.5 h-3 w-3" />
                              Baixar
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">
                              Registros
                            </p>
                            <p className="text-xl font-black">{table.count}</p>
                          </div>
                          <div
                            className={cn(
                              "rounded-xl p-2",
                              table.count > 0
                                ? "bg-success/10 text-success"
                                : "bg-muted/20 text-muted-foreground"
                            )}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: table.count > 0 ? "100%" : "0%" }}
                              className="h-full bg-primary"
                            />
                          </div>
                          {table.lastSync && (
                            <p className="flex items-center gap-1 text-[9px] font-bold tracking-tight text-muted-foreground uppercase">
                              <Clock className="h-2.5 w-2.5" /> Última Sincronização:{" "}
                              {table.lastSync}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {/* Settings Sidebar */}
              <Card className="border-border/30 bg-card/50 shadow-md">
                <CardHeader className="border-b border-border/10">
                  <CardTitle className="text-xs font-black tracking-widest uppercase">
                    Configurações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/20 bg-muted/20 p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-black tracking-tighter uppercase">
                        Auto-Sincronização
                      </p>
                      <p className="text-[10px] font-medium text-muted-foreground">
                        Atualiza dados a cada 5 min
                      </p>
                    </div>
                    <Switch
                      aria-label="Sincronização automática"
                      checked={autoSync}
                      onCheckedChange={(v) => {
                        haptics.light();
                        toggleAutoSync(v);
                      }}
                    />
                  </div>

                  <div className="space-y-2 rounded-2xl border border-dashed border-border/40 p-4 text-center">
                    <Smartphone className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="px-4 text-[10px] leading-relaxed font-bold text-muted-foreground uppercase">
                      O armazenamento local é limitado ao navegador atual.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {consultaAberta && (
            <Card className="border-border/30 bg-card/50 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border/10">
                <CardTitle className="text-xs font-black tracking-widest uppercase">
                  Consulta offline —{" "}
                  {tables.find((t) => t.key === consultaAberta)?.label ?? consultaAberta}
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setConsultaAberta(null)}>
                  Fechar
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <ConsultaOffline
                  registros={getCachedData<Record<string, unknown>[]>(consultaAberta) ?? []}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </BasePageTemplate>
    </AppLayout>
  );
}

/** V064: tabela simples para consultar os registros guardados no navegador. */
function ConsultaOffline({ registros }: { registros: Record<string, unknown>[] }) {
  if (registros.length === 0) {
    return (
      <p className="p-6 text-center text-xs text-muted-foreground">
        Nenhum registro em cache para esta tabela. Use "Baixar" estando online.
      </p>
    );
  }
  const colunas = Object.keys(registros[0]).slice(0, 7);
  const formatar = (v: unknown) =>
    v === null || v === undefined ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v);

  return (
    <div className="max-h-[420px] overflow-auto">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-muted/60">
          <tr>
            {colunas.map((c) => (
              <th key={c} scope="col" className="px-3 py-2 font-bold tracking-wider uppercase">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {registros.slice(0, 300).map((r, i) => (
            <tr key={i} className="border-t border-border/20">
              {colunas.map((c) => (
                <td key={c} className="max-w-[240px] truncate px-3 py-1.5">
                  {formatar(r[c])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {registros.length > 300 && (
        <p className="p-3 text-center text-[10px] text-muted-foreground uppercase">
          Mostrando 300 de {registros.length} registros
        </p>
      )}
    </div>
  );
}
