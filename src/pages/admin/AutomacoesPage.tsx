import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, formatDistanceToNow, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  PackageSearch,
  RefreshCw,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import { DashboardSkeleton } from "@/components/ui/loading-skeleton";
import { exportRowsToCSV } from "@/lib/export";
import { useTranslation } from "react-i18next";
import { CronHttpBadge, cronHttpFalhando, type CronHttp } from "@/components/admin/CronHttpBadge";

interface IntegrationLog {
  id: string;
  integration: string;
  action: string;
  request: unknown;
  response: unknown;
  status: string | null;
  created_at: string;
}

interface ReorderSuggestion {
  id: string;
  product_name: string | null;
  sku: string | null;
  current_stock: number;
  reorder_point: number;
  suggested_quantity: number;
  supplier_name: string | null;
  estimated_delivery: string | null;
  status: string;
  created_at: string;
  // F268: o que o comprador decidiu fica gravado e sobrevive as rodadas do cron.
  quantidade_ajustada: number | null;
  decidido_em: string | null;
  observacao: string | null;
}

interface DecisaoReposicao {
  id: string;
  suggestion_id: string;
  product_id: string | null;
  status_anterior: string | null;
  status_novo: string;
  quantidade_sugerida: number | null;
  quantidade_ajustada: number | null;
  usuario_id: string | null;
  criado_em: string;
}

interface CronSaude {
  jobid: number;
  jobname: string;
  schedule: string;
  ultima_execucao: string | null;
  ultimo_status: string | null;
  falhas_48h: number;
  http: CronHttp | null;
}

interface SaudeAutomacoes {
  crons: CronSaude[];
  catalogo: {
    produtos: number;
    cursor_ate: string | null;
    cursor_sku: string | null;
    ultima_execucao: string | null;
    ultima_duracao_ms: number | null;
    ultimo_resultado: unknown;
  } | null;
  gerado_em: string;
}

const PERIODOS = [
  { value: "1", label: "Últimas 24h" },
  { value: "7", label: "Últimos 7 dias" },
  { value: "30", label: "Últimos 30 dias" },
];

const STATUS_REPOSICAO: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Pendente", variant: "default" },
  approved: { label: "Aprovada", variant: "secondary" },
  dismissed: { label: "Ignorada", variant: "outline" },
};

const ROTULO_INTEGRACAO: Record<string, string> = {
  sap_b1: "SAP Business One",
  totvs_protheus: "TOTVS Protheus",
  amazon: "Amazon",
  ifood: "iFood",
  rappi: "Rappi",
  mercado_livre: "Mercado Livre",
};

const rotuloIntegracao = (slug: string) => ROTULO_INTEGRACAO[slug] ?? slug;

const falhou = (log: IntegrationLog): boolean => {
  if (log.status && ["error", "failed", "erro", "falha"].includes(log.status.toLowerCase())) {
    return true;
  }
  return Boolean(log.response && typeof log.response === "object" && "error" in log.response);
};

export default function AutomacoesPage() {
  const { t } = useTranslation();
  const [dias, setDias] = useState("7");
  const [integracao, setIntegracao] = useState("todas");
  const queryClient = useQueryClient();

  const desde = useMemo(() => subDays(new Date(), Number(dias)).toISOString(), [dias]);

  const integracoesQuery = useQuery({
    queryKey: ["automacoes-integracoes"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("integration_logs")
        .select("integration")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return Array.from(new Set((data ?? []).map((row) => row.integration as string))).sort();
    },
  });

  const logsQuery = useQuery({
    queryKey: ["automacoes-logs", integracao, desde],
    queryFn: async () => {
      let consulta = supabase
        .from("integration_logs")
        .select("id, integration, action, request, response, status, created_at")
        .gte("created_at", desde)
        .order("created_at", { ascending: false })
        .limit(200);
      if (integracao !== "todas") consulta = consulta.eq("integration", integracao);
      const { data, error } = await consulta;
      if (error) throw error;
      return (data ?? []) as IntegrationLog[];
    },
  });

  const reposicaoQuery = useQuery({
    queryKey: ["automacoes-reposicao"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reorder_suggestions")
        .select(
          "id, product_name, sku, current_stock, reorder_point, suggested_quantity, supplier_name, estimated_delivery, status, created_at, quantidade_ajustada, decidido_em, observacao"
        )
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as ReorderSuggestion[];
    },
  });

  // F268: o historico e o que faltava para auditar reposicao (quem aprovou, quando e quanto
  // pediu). A tabela e alimentada por trigger; aqui so leitura.
  const historicoQuery = useQuery({
    queryKey: ["automacoes-historico-reposicao"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("historico_reposicao")
        .select(
          "id, suggestion_id, product_id, status_anterior, status_novo, quantidade_sugerida, quantidade_ajustada, usuario_id, criado_em"
        )
        .order("criado_em", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []) as DecisaoReposicao[];
    },
  });

  const saudeQuery = useQuery({
    queryKey: ["automacoes-saude"],
    staleTime: 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_automacoes_saude");
      if (error) throw error;
      return data as unknown as SaudeAutomacoes;
    },
  });

  const alterarStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      quantidadeAjustada,
    }: {
      id: string;
      status: string;
      quantidadeAjustada?: number | null;
    }) => {
      // Etapa 285: `authenticated` tem GRANT UPDATE (status), mas a policy de UPDATE da tabela
      // pode barrar e o PostgREST devolve "sucesso" com 0 linhas — a tela dizia "atualizada" sem
      // ter mudado nada. `.select("id")` faz voltar a linha afetada e `exigirLinhaAfetada` barra.
      const { data, error } = await supabase
        .from("reorder_suggestions")
        .update({
          status,
          ...(quantidadeAjustada === undefined ? {} : { quantidade_ajustada: quantidadeAjustada }),
        })
        .eq("id", id)
        .select("id");
      exigirLinhaAfetada({ data, error }, "alterar a sugestão de reposição");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automacoes-reposicao"] });
      queryClient.invalidateQueries({ queryKey: ["automacoes-historico-reposicao"] });
      toast.success("Sugestão de reposição atualizada");
    },
    onError: (erro: Error) => toast.error(erro.message),
  });

  const logs = logsQuery.data ?? [];
  const sugestoes = reposicaoQuery.data ?? [];
  const historico = historicoQuery.data ?? [];
  const nomePorSugestao = new Map(
    sugestoes.map((s) => [
      s.id,
      s.product_name ?? s.sku ?? t("automacoes.reposicao.produtoRemovido"),
    ])
  );
  const falhas = logs.filter(falhou);
  const pendentes = sugestoes.filter((s) => s.status === "pending");
  const ultimaExecucao = logs[0]?.created_at;
  const saude = saudeQuery.data;
  const crons = saude?.crons ?? [];
  const cronsComFalha = crons.filter(
    (c) => c.falhas_48h > 0 || c.ultimo_status === "failed" || cronHttpFalhando(c.http)
  ).length;
  const catalogo = saude?.catalogo ?? null;

  const recarregarTudo = () => {
    queryClient.invalidateQueries({ queryKey: ["automacoes-logs"] });
    queryClient.invalidateQueries({ queryKey: ["automacoes-reposicao"] });
    queryClient.invalidateQueries({ queryKey: ["automacoes-integracoes"] });
    queryClient.invalidateQueries({ queryKey: ["automacoes-saude"] });
  };

  const exportarLogs = () => {
    if (logs.length === 0) return toast.info("Nada para exportar no período");
    exportRowsToCSV(
      ["Integração", "Ação", "Resultado", "Quando"],
      logs.map((log) => [
        rotuloIntegracao(log.integration),
        log.action,
        falhou(log) ? "erro" : "ok",
        format(new Date(log.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR }),
      ]),
      `logs-integracao-${dias}d`
    );
  };

  const exportarReposicao = () => {
    if (sugestoes.length === 0) return toast.info("Nenhuma sugestão para exportar");
    exportRowsToCSV(
      [
        "SKU",
        "Produto",
        "Estoque atual",
        "Ponto de reposição",
        "Quantidade sugerida",
        t("automacoes.reposicao.colunaPedido"),
        "Fornecedor",
        "Entrega estimada",
        "Status",
      ],
      sugestoes.map((s) => [
        s.sku ?? "",
        s.product_name ?? "",
        String(s.current_stock),
        String(s.reorder_point),
        String(s.suggested_quantity),
        s.quantidade_ajustada != null ? String(s.quantidade_ajustada) : "",
        s.supplier_name ?? "",
        s.estimated_delivery ?? "",
        STATUS_REPOSICAO[s.status]?.label ?? s.status,
      ]),
      "reposicao-sugerida"
    );
  };

  const carregando = logsQuery.isLoading || reposicaoQuery.isLoading;
  const erro = logsQuery.error ?? reposicaoQuery.error;

  if (carregando) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Automações · Estoki WMS</title>
        <meta
          name="description"
          content="Histórico das integrações ERP/marketplace e sugestões automáticas de reposição de estoque."
        />
      </Helmet>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Workflow className="h-6 w-6 text-primary" aria-hidden="true" />
            Automações
          </h1>
          <p className="text-sm text-muted-foreground">
            O que os jobs e integrações executaram, e o que eles recomendam fazer agora.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={dias} onValueChange={setDias}>
            <SelectTrigger className="w-[150px]" aria-label={t("automacoes.pagina.periodoLogs")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODOS.map((periodo) => (
                <SelectItem key={periodo.value} value={periodo.value}>
                  {periodo.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={recarregarTudo}>
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
            Atualizar
          </Button>
        </div>
      </div>

      {erro && <ErrorState message={erro.message} onRetry={recarregarTudo} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("automacoes.pagina.execucoesRegistradas")}
          value={logs.length}
          icon={Workflow}
        />
        <StatCard
          title={t("automacoes.pagina.execucoesComErro")}
          value={falhas.length}
          icon={AlertTriangle}
        />
        <StatCard
          title={t("automacoes.pagina.sugestoesPendentes")}
          value={pendentes.length}
          icon={PackageSearch}
        />
        <StatCard
          title={t("automacoes.pagina.ultimaExecucao")}
          value={
            ultimaExecucao
              ? formatDistanceToNow(new Date(ultimaExecucao), { addSuffix: true, locale: ptBR })
              : "—"
          }
          icon={RefreshCw}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base">{t("automacoes.pagina.saudeSincronizacao")}</CardTitle>
            <CardDescription>
              Jobs agendados no banco e replicação do catálogo mestre
              {saude
                ? ` · gerado ${formatDistanceToNow(new Date(saude.gerado_em), {
                    addSuffix: true,
                    locale: ptBR,
                  })}`
                : ""}
            </CardDescription>
          </div>
          {saude && (
            <Badge variant={cronsComFalha > 0 ? "destructive" : "secondary"}>
              {cronsComFalha > 0 ? `${cronsComFalha} job(s) com falha` : "todos os jobs em ordem"}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {saudeQuery.isError && (
            <ErrorState
              message={(saudeQuery.error as Error).message}
              onRetry={() => saudeQuery.refetch()}
            />
          )}

          {saude && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <p className="text-xs tracking-wide text-muted-foreground uppercase">
                    SKUs replicados
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {catalogo ? catalogo.produtos.toLocaleString("pt-BR") : "—"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs tracking-wide text-muted-foreground uppercase">
                    Catálogo sincronizado
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {catalogo?.ultima_execucao
                      ? format(new Date(catalogo.ultima_execucao), "dd/MM/yyyy HH:mm", {
                          locale: ptBR,
                        })
                      : "nunca"}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs tracking-wide text-muted-foreground uppercase">
                    Falhas nas últimas 48h
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {crons.reduce((total, c) => total + c.falhas_48h, 0)}
                  </p>
                </div>
              </div>

              {crons.length === 0 ? (
                <EmptyState
                  title={t("automacoes.pagina.semJobTitulo")}
                  description="O banco não reporta jobs ativos do pg_cron."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("automacoes.pagina.colunaJob")}</TableHead>
                      <TableHead>{t("automacoes.pagina.colunaAgenda")}</TableHead>
                      <TableHead>{t("automacoes.pagina.colunaUltimaExecucao")}</TableHead>
                      <TableHead>{t("automacoes.pagina.colunaStatus")}</TableHead>
                      <TableHead className="text-right">Falhas 48h</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {crons.map((cron) => (
                      <TableRow key={cron.jobid}>
                        <TableCell className="font-medium">{cron.jobname}</TableCell>
                        <TableCell className="font-mono text-xs">{cron.schedule}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {cron.ultima_execucao
                            ? formatDistanceToNow(new Date(cron.ultima_execucao), {
                                addSuffix: true,
                                locale: ptBR,
                              })
                            : "nunca executou"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={cron.ultimo_status === "failed" ? "destructive" : "secondary"}
                          >
                            {cron.ultimo_status ?? "—"}
                          </Badge>
                          <CronHttpBadge http={cron.http} />
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{cron.falhas_48h}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base">
              {t("automacoes.pagina.execucoesIntegracoes")}
            </CardTitle>
            <CardDescription>
              Cada chamada às edges de ERP e marketplace deixa um registro aqui. Hoje a tabela
              <code className="mx-1 rounded bg-muted px-1">integration_logs</code>
              não tem nenhuma tela que a exiba.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={integracao} onValueChange={setIntegracao}>
              <SelectTrigger
                className="w-[190px]"
                aria-label={t("automacoes.pagina.filtrarPorIntegracao")}
              >
                <SelectValue placeholder={t("automacoes.pagina.todas")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">{t("automacoes.pagina.todasIntegracoes")}</SelectItem>
                {(integracoesQuery.data ?? []).map((slug) => (
                  <SelectItem key={slug} value={slug}>
                    {rotuloIntegracao(slug)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={exportarLogs}>
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {logsQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              {t("automacoes.pagina.carregandoExecucoes")}
            </p>
          ) : logs.length === 0 ? (
            <EmptyState
              title={t("automacoes.pagina.semExecucaoTitulo")}
              description="As integrações não registraram chamadas neste intervalo. Amplie o período ou dispare uma sincronização."
              icon={<Workflow className="h-8 w-8" />}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("automacoes.pagina.colunaIntegracao")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaAcao")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaResultado")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaDetalhe")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaQuando")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">
                        {rotuloIntegracao(log.integration)}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{log.action}</TableCell>
                      <TableCell>
                        {falhou(log) ? (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Erro
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            OK
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[280px]">
                        <details>
                          <summary className="cursor-pointer text-xs text-muted-foreground">
                            ver payload
                          </summary>
                          <pre className="mt-1 max-h-40 overflow-auto rounded bg-muted p-2 text-[11px] leading-tight">
                            {JSON.stringify(
                              { request: log.request, response: log.response },
                              null,
                              2
                            )}
                          </pre>
                        </details>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {format(new Date(log.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base">{t("automacoes.pagina.reposicaoSugerida")}</CardTitle>
            <CardDescription>
              Gerada pelo job diário de ponto de pedido. Aprovar aqui não compra nada — registra a
              decisão para o comprador.
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={exportarReposicao}>
            <Download className="mr-2 h-4 w-4" aria-hidden="true" />
            CSV
          </Button>
        </CardHeader>
        <CardContent>
          {reposicaoQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              {t("automacoes.pagina.carregandoSugestoes")}
            </p>
          ) : sugestoes.length === 0 ? (
            <EmptyState
              title={t("automacoes.pagina.semSugestaoTitulo")}
              description="O job ainda não encontrou produto abaixo do ponto de pedido."
              icon={<PackageSearch className="h-8 w-8" />}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaProduto")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaEstoque")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaPonto")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaSugerido")}</TableHead>
                    <TableHead>{t("automacoes.reposicao.colunaPedido")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaFornecedor")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaStatus")}</TableHead>
                    <TableHead className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sugestoes.map((sugestao) => {
                    const meta = STATUS_REPOSICAO[sugestao.status] ?? {
                      label: sugestao.status,
                      variant: "outline" as const,
                    };
                    return (
                      <TableRow key={sugestao.id}>
                        <TableCell className="font-mono text-xs">{sugestao.sku ?? "—"}</TableCell>
                        <TableCell className="font-medium">
                          {sugestao.product_name ?? "—"}
                        </TableCell>
                        <TableCell>{sugestao.current_stock}</TableCell>
                        <TableCell>{sugestao.reorder_point}</TableCell>
                        <TableCell className="font-semibold">
                          {sugestao.suggested_quantity}
                        </TableCell>
                        <TableCell>
                          {sugestao.quantidade_ajustada != null ? (
                            <Input
                              type="number"
                              min={1}
                              aria-label={t("automacoes.reposicao.ariaQuantidadePedida", {
                                nome:
                                  sugestao.product_name ??
                                  sugestao.sku ??
                                  t("automacoes.reposicao.produtoGenerico"),
                              })}
                              className="h-8 w-24"
                              defaultValue={sugestao.quantidade_ajustada}
                              disabled={alterarStatus.isPending || sugestao.status !== "pending"}
                              onBlur={(evento) => {
                                const valor = Number(evento.target.value);
                                if (!Number.isInteger(valor) || valor < 1) return;
                                if (valor === sugestao.quantidade_ajustada) return;
                                alterarStatus.mutate({
                                  id: sugestao.id,
                                  status: sugestao.status,
                                  quantidadeAjustada: valor,
                                });
                              }}
                            />
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>{sugestao.supplier_name ?? "—"}</TableCell>
                        <TableCell>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                          {sugestao.decidido_em ? (
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {format(new Date(sugestao.decidido_em), "dd/MM/yyyy HH:mm")}
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                          {sugestao.status === "pending" ? (
                            <div className="flex flex-col items-end gap-1 sm:flex-row sm:justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={alterarStatus.isPending}
                                onClick={() =>
                                  alterarStatus.mutate({
                                    id: sugestao.id,
                                    status: "approved",
                                    // F268: aprovar sem quantidade gravada = pedir o sugerido.
                                    quantidadeAjustada:
                                      sugestao.quantidade_ajustada ?? sugestao.suggested_quantity,
                                  })
                                }
                              >
                                Aprovar
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={alterarStatus.isPending}
                                onClick={() =>
                                  alterarStatus.mutate({ id: sugestao.id, status: "dismissed" })
                                }
                              >
                                Ignorar
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("automacoes.reposicao.historicoTitulo")}</CardTitle>
          <CardDescription>
            Cada aprovação, ignoração ou reabertura, com quem decidiu e quando. É o que o job diário
            não apaga mais (F268).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {historicoQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              {t("automacoes.pagina.carregandoHistorico")}
            </p>
          ) : historicoQuery.isError ? (
            <ErrorState
              message={`Não foi possível carregar o histórico: ${(historicoQuery.error as Error).message}`}
              onRetry={() => historicoQuery.refetch()}
            />
          ) : historico.length === 0 ? (
            <EmptyState
              title={t("automacoes.reposicao.historicoVazioTitulo")}
              description={t("automacoes.reposicao.historicoVazioTexto")}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("automacoes.pagina.colunaQuando")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaProduto")}</TableHead>
                    <TableHead>{t("automacoes.pagina.dePara")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaSugerido")}</TableHead>
                    <TableHead>{t("automacoes.reposicao.colunaPedido")}</TableHead>
                    <TableHead>{t("automacoes.pagina.colunaQuem")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historico.map((decisao) => (
                    <TableRow key={decisao.id}>
                      <TableCell className="text-xs whitespace-nowrap">
                        {format(new Date(decisao.criado_em), "dd/MM/yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="font-medium">
                        {nomePorSugestao.get(decisao.suggestion_id) ?? "—"}
                      </TableCell>
                      <TableCell className="text-xs">
                        {STATUS_REPOSICAO[decisao.status_anterior ?? ""]?.label ??
                          t("automacoes.reposicao.statusNova")}{" "}
                        → {STATUS_REPOSICAO[decisao.status_novo]?.label ?? decisao.status_novo}
                      </TableCell>
                      <TableCell>{decisao.quantidade_sugerida ?? "—"}</TableCell>
                      <TableCell>{decisao.quantidade_ajustada ?? "—"}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {decisao.usuario_id
                          ? decisao.usuario_id.slice(0, 8)
                          : t("automacoes.reposicao.quemAutomatico")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
