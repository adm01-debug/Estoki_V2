import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { ErrorState } from "@/components/common/AsyncStates";
import { PageTransition } from "@/components/layout/PageTransition";
import { useDemandForecast, type DemandData } from "../hooks/useDemandForecast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { toast } from "sonner";
import { preverConsumoDiario, type ResultadoBacktest } from "../services/backtestDemanda";
import { motion } from "framer-motion";
import {
  Brain,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  AlertTriangle,
  BarChart3,
  Package,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from "recharts";

interface Produto {
  id: string;
  nome: string;
  sku: string;
  giro_mensal: number | null;
  estoque_minimo: number | null;
  ponto_pedido: number | null;
}

/** Giro de 1 un/dia: único caso em que o sistema inventa número, e a tela avisa que é padrão. */
const GIRO_PADRAO_MENSAL = 30;

type OrigemGiro = "consumo" | "cadastro" | "padrao";

interface Previsao {
  produto: Produto;
  estoqueAtual: number;
  consumoMedio: number;
  diasAteRuptura: number;
  previsao30d: number;
  previsao60d: number;
  previsao90d: number;
  tendencia: "alta" | "estavel" | "baixa";
  sugestaoCompra: number;
  urgencia: "critica" | "alta" | "media" | "baixa";
  origemGiro: OrigemGiro;
  giroBase: number;
  /** Resultado do backtest walk-forward sobre a série diária real de saídas. */
  backtest: ResultadoBacktest | null;
  projecao: { dia: string; estoque: number; previsao: number }[];
}

const COLUNAS_PREVISAO = "id, nome, sku, giro_mensal, estoque_minimo, ponto_pedido";

async function fetchProdutosPrevisao(produtoId: string): Promise<Produto[]> {
  const { data, error } = await supabase
    .from("produtos")
    .select(COLUNAS_PREVISAO)
    // F349: a consulta baixava o catalogo inteiro a cada visita.
    .order("nome")
    .limit(500);
  if (error) throw error;
  const lista = (data as Produto[]) || [];
  // O produto pedido por ?produto= pode estar além do teto de 500.
  if (!produtoId || lista.some((p) => p.id === produtoId)) return lista;
  const pedido = await supabase
    .from("produtos")
    .select(COLUNAS_PREVISAO)
    .eq("id", produtoId)
    .maybeSingle();
  if (pedido.error) throw pedido.error;
  return pedido.data ? [pedido.data as Produto, ...lista] : lista;
}

interface ConsumoReal {
  total60d: number;
  ultimos30d: number;
  anteriores30d: number;
  eventos: number;
  serie: { date: Date; quantity: number }[];
}

/**
 * Saídas reais dos últimos 60 dias por produto (F197). Usa os mesmos dois `tipo_evento` que a
 * Curva ABC soma (src/features/analytics/hooks/useCurvaABC.ts:186) e guarda a série para a
 * tendência sair do movimento, não do mês do calendário.
 */
async function fetchConsumoReal(): Promise<Record<string, ConsumoReal>> {
  const desde = new Date();
  desde.setDate(desde.getDate() - 60);
  // Paginado: `.limit(5000)` truncava em silêncio e a média saía de um subconjunto do período.
  const paginado = await buscarPaginado((de, ate) =>
    supabase
      .from("rastreamento_historico")
      .select("produto_id, quantidade, data_evento")
      .gte("data_evento", desde.toISOString())
      .in("tipo_evento", ["saida_transporte", "separacao"])
      .order("id")
      .range(de, ate)
  );
  if (paginado.truncado) {
    toast.warning(
      "Histórico de 60 dias acima do limite de leitura: a previsão pode estar subestimada."
    );
  }

  const corte30d = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const resultado: Record<string, ConsumoReal> = {};
  for (const mov of paginado.linhas) {
    if (!mov.produto_id || !mov.data_evento) continue;
    const dataEvento = new Date(mov.data_evento);
    const quantidade = mov.quantidade || 0;
    const atual = resultado[mov.produto_id] ?? {
      total60d: 0,
      ultimos30d: 0,
      anteriores30d: 0,
      eventos: 0,
      serie: [],
    };
    resultado[mov.produto_id] = atual;
    atual.total60d += quantidade;
    atual.eventos += 1;
    atual.serie.push({ date: dataEvento, quantity: quantidade });
    if (dataEvento.getTime() >= corte30d) atual.ultimos30d += quantidade;
    else atual.anteriores30d += quantidade;
  }
  return resultado;
}

export default function PrevisaoDemandaIA() {
  const [searchParams] = useSearchParams();
  const produtoInicial = searchParams.get("produto") ?? "";
  const [selectedProduto, setSelectedProduto] = useState(produtoInicial);
  const [previsao, setPrevisao] = useState<Previsao | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    data: produtos = [],
    isError: erroProdutos,
    error: erroProdutosObj,
    refetch: recarregarProdutos,
  } = useQuery({
    queryKey: ["produtos-previsao", produtoInicial],
    queryFn: () => fetchProdutosPrevisao(produtoInicial),
    staleTime: 1000 * 60 * 5,
  });

  const { data: consumoReal = {} } = useQuery({
    queryKey: ["previsao-consumo-real"],
    queryFn: fetchConsumoReal,
    staleTime: 1000 * 60 * 5,
  });

  const historicoSku = useMemo<DemandData[]>(
    () =>
      produtos.reduce<DemandData[]>((acc, p) => {
        const consumo = consumoReal[p.id];
        if (consumo && consumo.serie.length > 0) acc.push({ sku: p.sku, history: consumo.serie });
        return acc;
      }, []),
    [produtos, consumoReal]
  );

  const {
    gerarPrevisaoIA,
    loading: loadingIA,
    previsoesIA,
    resumoIA,
    periodoIA,
    trend,
  } = useDemandForecast(historicoSku);

  const calcularPrevisao = async (produto: Produto): Promise<Previsao> => {
    // Buscar estoque atual
    const estoquePg = await buscarPaginado<{ quantidade: number | null }>((de, ate) =>
      supabase
        .from("estoque_posicao")
        .select("quantidade")
        .eq("produto_id", produto.id)
        .order("id")
        .range(de, ate)
    );
    const estoqueAtual = estoquePg.linhas.reduce((s, e) => s + (e.quantidade ?? 0), 0);

    // F197: consumo real dos últimos 60 dias manda; o giro do cadastro é o segundo critério e o
    // padrão de 1 un/dia só entra quando os dois não existem. Com `?? 30`, giro zero (produto
    // sem cadastro de giro) virava 30 un/mês e um produto parado ganhava previsão inventada.
    const consumo = consumoReal[produto.id];
    const giroConsumo = consumo && consumo.total60d > 0 ? consumo.total60d / 2 : 0;
    const giroCadastro = Number(produto.giro_mensal) > 0 ? Number(produto.giro_mensal) : 0;
    const giro =
      giroConsumo > 0 ? giroConsumo : giroCadastro > 0 ? giroCadastro : GIRO_PADRAO_MENSAL;
    const origemGiro: OrigemGiro =
      giroConsumo > 0 ? "consumo" : giroCadastro > 0 ? "cadastro" : "padrao";
    // V3/V4: quando há série diária real, quem projeta é o backtest walk-forward (mesmo núcleo
    // da edge `demand-forecast`), não a média do período multiplicada por um fator de calendário
    // fixo. Sem histórico suficiente o backtest cai na média e a tela diz que é base simples.
    const backtest =
      consumo && consumo.serie.length > 0 ? preverConsumoDiario(consumo.serie) : null;
    const consumoAjustado = backtest && !backtest.fallback ? backtest.previsaoDiaria : giro / 30;
    const diasAteRuptura = consumoAjustado > 0 ? Math.floor(estoqueAtual / consumoAjustado) : 999;

    const previsao30d = Math.round(consumoAjustado * 30);
    const previsao60d = Math.round(consumoAjustado * 60);
    const previsao90d = Math.round(consumoAjustado * 90);

    // F197: tendência vem da série de saídas (30 dias recentes contra os 30 anteriores); só cai
    // no `trend` do hook quando não há janela anterior para comparar. Antes saía do fator
    // sazonal do mês, então todo produto ficava "alta" em novembro só porque era novembro.
    const tendenciaSerie = trend(produto.sku);
    const tendencia: "alta" | "estavel" | "baixa" =
      consumo && consumo.anteriores30d > 0
        ? consumo.ultimos30d > consumo.anteriores30d * 1.1
          ? "alta"
          : consumo.ultimos30d < consumo.anteriores30d * 0.9
            ? "baixa"
            : "estavel"
        : tendenciaSerie === "increasing"
          ? "alta"
          : tendenciaSerie === "decreasing"
            ? "baixa"
            : "estavel";

    const sugestaoCompra = Math.max(0, previsao30d - estoqueAtual + (produto.estoque_minimo || 0));
    const urgencia: "critica" | "alta" | "media" | "baixa" =
      diasAteRuptura <= 7
        ? "critica"
        : diasAteRuptura <= 15
          ? "alta"
          : diasAteRuptura <= 30
            ? "media"
            : "baixa";

    // Projeção gráfica
    const projecao: Array<{ dia: string; estoque: number; previsao: number }> = [];
    let estoqueProj = estoqueAtual;
    for (let d = 0; d <= 60; d++) {
      const data = new Date();
      data.setDate(data.getDate() + d);
      projecao.push({
        dia: data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
        estoque: Math.max(0, Math.round(estoqueProj)),
        previsao: produto.estoque_minimo || 0,
      });
      estoqueProj -= consumoAjustado;
    }

    return {
      produto,
      estoqueAtual,
      consumoMedio: Math.round(consumoAjustado * 100) / 100,
      diasAteRuptura,
      previsao30d,
      previsao60d,
      previsao90d,
      tendencia,
      origemGiro,
      giroBase: Math.round(giro * 100) / 100,
      backtest,
      sugestaoCompra,
      urgencia,
      projecao,
    };
  };

  const handlePrever = async () => {
    if (!selectedProduto) {
      toast.error("Selecione um produto");
      return;
    }
    setLoading(true);
    try {
      const produto = produtos.find((p) => p.id === selectedProduto);
      if (!produto) throw new Error("Produto não encontrado na lista carregada");
      const prev = await calcularPrevisao(produto);
      setPrevisao(prev);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao calcular a estimativa");
    } finally {
      setLoading(false);
    }
  };

  const handlePreverTodos = async () => {
    await gerarPrevisaoIA();
  };

  const urgenciaConfig: Record<string, { color: string; label: string }> = {
    critica: { color: "text-destructive", label: "🔴 Crítica" },
    alta: { color: "text-warning", label: "🟠 Alta" },
    media: { color: "text-info", label: "🟡 Média" },
    baixa: { color: "text-success", label: "🟢 Baixa" },
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          {/* F203: o botao "Prever" e conta local (consumo real x fator sazonal), nao IA -- o
              titulo chamava as duas coisas de IA e o gestor tomava heuristica por modelo. */}
          <h1 className="text-2xl font-bold text-foreground">📊 Previsão de Demanda</h1>
          <p className="text-sm text-muted-foreground">
            Estimativa heurística local (consumo real dos últimos 60 dias × sazonalidade) e
            recomendações por IA no botão Análise Global IA
          </p>
        </div>
        <Button onClick={handlePreverTodos} disabled={loadingIA} variant="outline">
          <Brain className={`mr-2 h-4 w-4 ${loadingIA ? "animate-pulse" : ""}`} />
          {loadingIA ? "Analisando..." : "Análise Global IA"}
        </Button>
      </div>

      {/* Product selector */}
      {erroProdutos && (
        <ErrorState
          message={`Não foi possível carregar os produtos para previsão: ${(erroProdutosObj as Error).message}`}
          onRetry={() => recarregarProdutos()}
        />
      )}
      <Card className="glass-card">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Select value={selectedProduto} onValueChange={setSelectedProduto}>
              <SelectTrigger aria-label="Selecione um produto" className="flex-1">
                <SelectValue placeholder="Selecione um produto" />
              </SelectTrigger>
              <SelectContent>
                {produtos.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.sku} - {p.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handlePrever} disabled={loading}>
              <Brain className="mr-2 h-4 w-4" />
              {loading ? "Calculando..." : "Prever"}
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            A estimativa do botão Prever usa as saídas reais dos últimos 60 dias; sem movimento, o
            giro mensal do cadastro; sem os dois, assume 1 un/dia e avisa no resultado. O fator
            sazonal do mês ajusta o consumo. Para previsão com IA use o botão Análise Global IA.
          </p>
        </CardContent>
      </Card>

      {/* Single product prediction */}
      {previsao && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              {
                label: "Estoque Atual",
                value: previsao.estoqueAtual,
                icon: Package,
                color: "text-primary",
              },
              {
                label: "Consumo/dia",
                value: previsao.consumoMedio,
                icon: TrendingDown,
                color: "text-warning",
              },
              {
                label: "Dias até Ruptura",
                value: previsao.diasAteRuptura > 200 ? "200+" : previsao.diasAteRuptura,
                icon: AlertTriangle,
                color: urgenciaConfig[previsao.urgencia].color,
              },
              {
                label: "Sugestão Compra",
                value: previsao.sugestaoCompra,
                icon: ShoppingCart,
                color: "text-success",
              },
            ].map((kpi, i) => (
              <Card key={kpi.label} className="glass-card">
                <CardContent className="flex items-center gap-3 p-3">
                  <kpi.icon className={`h-6 w-6 ${kpi.color}`} />
                  <div>
                    <p className={`text-lg font-bold ${kpi.color}`}>{kpi.value}</p>
                    <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {previsao.backtest && (
            <p className="text-xs text-muted-foreground" data-testid="previsao-modelo">
              {previsao.backtest.fallback
                ? `Histórico curto (menos de 14 dias de saídas): projeção pela média diária do período, sem backtest.`
                : `Modelo ${previsao.backtest.modelo} escolhido por backtest walk-forward de 14 dias sobre as saídas reais (erro médio ${(previsao.backtest.mape * 100).toFixed(1)}% em ${previsao.backtest.diasSerie} dias).`}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {previsao.origemGiro === "consumo"
              ? `Base: ${previsao.giroBase} un/mês de saídas reais dos últimos 60 dias.`
              : previsao.origemGiro === "cadastro"
                ? `Base: giro mensal de ${previsao.giroBase} un cadastrado no produto (sem saída nos últimos 60 dias).`
                : `Base: sem saídas e sem giro cadastrado — usando o padrão de ${previsao.giroBase} un/mês.`}
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Card className="glass-card">
              <CardContent className="p-3 text-center">
                <p className="text-xs text-muted-foreground">Previsão 30 dias</p>
                <p className="text-xl font-bold text-foreground">{previsao.previsao30d} un</p>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-3 text-center">
                <p className="text-xs text-muted-foreground">Previsão 60 dias</p>
                <p className="text-xl font-bold text-foreground">{previsao.previsao60d} un</p>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-3 text-center">
                <p className="text-xs text-muted-foreground">Previsão 90 dias</p>
                <p className="text-xl font-bold text-foreground">{previsao.previsao90d} un</p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <BarChart3 className="h-4 w-4 text-primary" />
                Projeção de Estoque (60 dias)
                <Badge variant="outline" className={urgenciaConfig[previsao.urgencia].color}>
                  {urgenciaConfig[previsao.urgencia].label}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={previsao.projecao}>
                  <defs>
                    <linearGradient id="colorEstoque" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="dia"
                    tick={{ fontSize: 10 }}
                    stroke="hsl(var(--muted-foreground))"
                    interval={7}
                  />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                  />
                  <ReferenceLine
                    y={previsao.produto.estoque_minimo || 0}
                    stroke="hsl(var(--destructive))"
                    strokeDasharray="5 5"
                    label={{ value: "Estoque Mín.", fill: "hsl(var(--destructive))", fontSize: 10 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="estoque"
                    stroke="hsl(var(--primary))"
                    fill="url(#colorEstoque)"
                    strokeWidth={2}
                    name="Estoque Projetado"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* All products predictions */}
      {previsoesIA.length > 0 && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              Recomendações da IA (Próximos 30 dias)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {resumoIA && (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <p className="mb-1 text-sm font-medium text-primary">Resumo da Análise</p>
                <p className="text-sm text-muted-foreground">{resumoIA}</p>
                {periodoIA && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Período analisado: {new Date(periodoIA.inicio).toLocaleDateString("pt-BR")} –{" "}
                    {new Date(periodoIA.fim).toLocaleDateString("pt-BR")}
                  </p>
                )}
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="p-2 text-left">
                      Produto
                    </th>
                    <th scope="col" className="p-2 text-center">
                      Demanda Prevista
                    </th>
                    <th scope="col" className="p-2 text-center">
                      Tendência
                    </th>
                    <th scope="col" className="p-2 text-center">
                      Confiança
                    </th>
                    <th scope="col" className="p-2 text-left">
                      Recomendação IA
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {previsoesIA.map((p: any) => (
                    <tr key={p.produto_id} className="border-b border-border/30 hover:bg-muted/20">
                      <td className="p-2">
                        <span className="font-medium">{p.produto_nome}</span>
                      </td>
                      <td className="p-2 text-center font-bold text-primary">
                        {p.demanda_prevista} un
                      </td>
                      <td className="p-2 text-center">
                        <Badge
                          variant="outline"
                          className={
                            p.tendencia === "alta"
                              ? "text-success"
                              : p.tendencia === "baixa"
                                ? "text-destructive"
                                : ""
                          }
                        >
                          {p.tendencia.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="p-2 text-center">{p.confianca}%</td>
                      <td className="p-2 text-left text-muted-foreground italic">
                        "{p.recomendacao}"
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
