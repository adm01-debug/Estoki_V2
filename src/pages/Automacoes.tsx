import { logger } from "@/utils/logger";
import { canTransition } from "@/lib/state-machines";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Shield,
  Loader2,
  RefreshCw,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/ui/page-header";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { useTranslation } from "react-i18next";
import { HorasLimiteInput } from "@/components/automacoes/HorasLimiteInput";
import { useVerificarPedidosParados } from "@/hooks/useVerificarPedidosParados";
import { HORAS_PADRAO, horasValidas } from "@/services/pedidosParadosService";
import { invokeFn, mensagemParaUsuario } from "@/lib/edge/invoke";

interface Workflow {
  id: string;
  nome: string;
  descricao: string;
  tipo:
    | "auto_block_vencido"
    | "alerta_estoque_baixo"
    | "aprovacao_movimentacao"
    | "resumo_diario"
    | "pedidos_parados";
  ativo: boolean;
  ultimaExecucao: string | null;
  config: Record<string, string | number | boolean | null>;
}

const defaultWorkflows: Workflow[] = [
  {
    id: "auto-block-vencido",
    nome: "Auto-Bloqueio de Lotes Vencidos",
    descricao: "Bloqueia automaticamente lotes com data de validade expirada e gera alerta",
    tipo: "auto_block_vencido",
    ativo: true,
    ultimaExecucao: null,
    config: { dias_antecedencia: 0 },
  },
  {
    id: "alerta-estoque-baixo",
    nome: "Alerta de Estoque Baixo",
    descricao: "Notifica quando produto atinge o ponto de pedido",
    tipo: "alerta_estoque_baixo",
    ativo: true,
    ultimaExecucao: null,
    config: { incluir_email: false },
  },
  {
    id: "aprovacao-movimentacao",
    nome: "Aprovação de Movimentações Críticas",
    descricao: "Requer aprovação de supervisor para movimentações acima de limite",
    tipo: "aprovacao_movimentacao",
    ativo: false,
    ultimaExecucao: null,
    config: { limite_quantidade: 100 },
  },
  {
    id: "resumo-diario",
    nome: "Resumo Diário por Email",
    descricao: "Envia resumo das operações do dia para gestores",
    tipo: "resumo_diario",
    ativo: false,
    ultimaExecucao: null,
    config: { horario: "18:00" },
  },
  {
    // nome/descricao vêm de t("alerts.pedidosParados*") na renderização (textoDoWorkflow)
    id: "pedidos-parados",
    nome: "",
    descricao: "",
    tipo: "pedidos_parados",
    ativo: true,
    ultimaExecucao: null,
    config: { horas_limite: HORAS_PADRAO },
  },
];

export default function Automacoes() {
  const { role, user, hasRole } = useAuth();
  const { t } = useTranslation();
  const verificarPedidosParados = useVerificarPedidosParados();
  const [horasLimite, setHorasLimite] = useState(String(HORAS_PADRAO));
  const [workflows, setWorkflows] = useState<Workflow[]>(defaultWorkflows);
  const [executing, setExecuting] = useState<string | null>(null);

  const textoDoWorkflow = (wf: Workflow) =>
    wf.tipo === "pedidos_parados"
      ? { nome: t("alerts.pedidosParadosNome"), descricao: t("alerts.pedidosParadosDescricao") }
      : { nome: wf.nome, descricao: wf.descricao };

  const toggleWorkflow = (id: string) => {
    setWorkflows((prev) => prev.map((w) => (w.id === id ? { ...w, ativo: !w.ativo } : w)));
    const wf = workflows.find((w) => w.id === id);
    toast.success(`${wf ? textoDoWorkflow(wf).nome : ""} ${wf?.ativo ? "desativado" : "ativado"}`);
  };

  const executeWorkflow = async (id: string) => {
    const wf = workflows.find((w) => w.id === id);
    if (!wf) return;

    setExecuting(id);

    try {
      switch (wf.tipo) {
        case "auto_block_vencido": {
          // Find expired lots and update status
          // .limit(500) aqui deixava lote vencido fora do bloqueio, ou seja,
          // disponivel para venda. A automacao precisa varrer o conjunto inteiro.
          const { linhas: lotesVencidos } = await buscarPaginado((de, ate) =>
            supabase
              .from("lotes")
              .select("id, numero_lote, data_validade, produto_id, status")
              .lt("data_validade", new Date().toISOString())
              .neq("status", "quarentena")
              .order("id")
              .range(de, ate)
          );

          let blocked = 0;
          for (const lote of lotesVencidos || []) {
            if (!canTransition("lote", lote.status, "quarentena")) continue;
            const resultadoLote = await supabase
              .from("lotes")
              .update({ status: "quarentena" as const })
              .eq("id", lote.id)
              .select("id");

            if (!resultadoLote.error && (resultadoLote.data ?? []).length > 0) {
              blocked++;
              if (user?.id) {
                await supabase.from("notificacoes").insert({
                  user_id: user.id,
                  tipo: "lote_vencido",
                  titulo: "⚠️ Lote Vencido Bloqueado",
                  mensagem: `Lote ${lote.numero_lote} foi bloqueado automaticamente por estar vencido.`,
                  referencia_tipo: "lote",
                  referencia_id: lote.id,
                });
              }
            }
          }

          toast.success(`${blocked} lotes vencidos bloqueados automaticamente`);
          break;
        }

        case "alerta_estoque_baixo": {
          // A regra de alerta é da edge function `stock-alert` (e da configuração em
          // Configurações > Alertas). Esta tela mantinha uma segunda régua, mais frouxa
          // (`ponto_pedido` sozinho), e gravava notificação pessoal em vez de alerta
          // visível em /alertas. Agora só dispara a função e mostra o que ela devolveu.
          // A função varre o catálogo com service_role: restrito a admin.
          if (!hasRole("admin")) {
            toast.error("Gerar alertas de estoque é ação de administrador");
            break;
          }
          // E-024 do PLANO_190: a chamada passa por `invokeFn`, que lê o corpo do erro. Antes,
          // `functions.invoke` cru mostrava só "Failed to send a request" e escondia o motivo
          // real (403 de papel, 503 de configuração, 429 de limite).
          let r: {
            alerts_created?: number;
            low_stock?: number;
            out_of_stock?: number;
          } | null = null;
          try {
            r = await invokeFn<
              Record<string, unknown>,
              {
                alerts_created?: number;
                low_stock?: number;
                out_of_stock?: number;
              }
            >("stock-alert", {});
          } catch (erro) {
            logger.error("Falha ao gerar alertas de estoque", erro);
            toast.error(`Não foi possível gerar os alertas: ${mensagemParaUsuario(erro)}`);
            break;
          }
          toast.success(`${r?.alerts_created ?? 0} alertas criados`, {
            description: `Abaixo do mínimo: ${r?.low_stock ?? 0} · Zerados: ${r?.out_of_stock ?? 0}`,
          });
          break;
        }

        case "pedidos_parados": {
          const horas = Number(horasLimite);
          if (!horasValidas(horas)) {
            toast.error(t("alerts.pedidosParadosHorasInvalidas"));
            return;
          }
          try {
            const r = await verificarPedidosParados.mutateAsync(horas);
            if (r.pedidos_parados === 0) {
              toast.info(t("alerts.pedidosParadosNenhum", { horas }));
            } else if (r.alertas_criados === 0) {
              toast.info(t("alerts.pedidosParadosJaAlertados", { count: r.ja_alertados }));
            } else {
              toast.success(t("alerts.pedidosParadosCriados", { count: r.alertas_criados }), {
                description: t("alerts.pedidosParadosCriadosDescricao", {
                  horas,
                  parados: r.pedidos_parados,
                  jaAlertados: r.ja_alertados,
                }),
              });
            }
          } catch (erro) {
            toast.error(t("alerts.pedidosParadosErro"), {
              description: mensagemParaUsuario(erro),
            });
            return;
          }
          break;
        }

        default:
          toast.info("Workflow configurado. Será executado conforme programado.");
      }

      setWorkflows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, ultimaExecucao: new Date().toISOString() } : w))
      );
    } catch (err: unknown) {
      toast.error(`Erro: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setExecuting(null);
    }
  };

  const getStatusIcon = (wf: Workflow) => {
    if (executing === wf.id) return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
    if (wf.ativo) return <CheckCircle2 className="h-4 w-4 text-success" />;
    return <Pause className="h-4 w-4 text-muted-foreground" />;
  };

  const getTypeIcon = (tipo: string) => {
    switch (tipo) {
      case "auto_block_vencido":
        return AlertTriangle;
      case "alerta_estoque_baixo":
        return Zap;
      case "aprovacao_movimentacao":
        return Shield;
      case "resumo_diario":
        return Clock;
      case "pedidos_parados":
        return AlertTriangle;
      default:
        return Settings;
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] p-4 md:p-6">
      <PageHeader
        title="Automações & Workflows"
        description="Configure regras automáticas para seu armazém"
      />

      <div className="space-y-4">
        {workflows.map((wf, index) => {
          const TypeIcon = getTypeIcon(wf.tipo);
          const texto = textoDoWorkflow(wf);
          return (
            <motion.div
              key={wf.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card border-border/30">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        wf.ativo ? "bg-primary/10" : "bg-muted"
                      }`}
                    >
                      <TypeIcon
                        className={`h-6 w-6 ${wf.ativo ? "text-primary" : "text-muted-foreground"}`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <h3 className="font-bold text-foreground">{texto.nome}</h3>
                        {getStatusIcon(wf)}
                        <Badge
                          variant="outline"
                          className={
                            wf.ativo
                              ? "border-success/30 bg-success/10 text-success"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {wf.ativo ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                      <p className="mb-3 text-sm text-muted-foreground">{texto.descricao}</p>

                      {wf.tipo === "pedidos_parados" && (
                        <HorasLimiteInput
                          id={`horas-${wf.id}`}
                          valor={horasLimite}
                          onChange={setHorasLimite}
                          disabled={executing === wf.id}
                        />
                      )}

                      {wf.ultimaExecucao && (
                        <p className="text-xs text-muted-foreground">
                          Última execução: {new Date(wf.ultimaExecucao).toLocaleString("pt-BR")}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => executeWorkflow(wf.id)}
                        disabled={executing === wf.id}
                        className="gap-1"
                      >
                        {executing === wf.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Play className="h-3 w-3" />
                        )}
                        Executar
                      </Button>
                      <Switch
                        aria-label={texto.nome}
                        checked={wf.ativo}
                        onCheckedChange={() => toggleWorkflow(wf.id)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
