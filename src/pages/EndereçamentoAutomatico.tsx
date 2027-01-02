import { useState, useEffect, useCallback } from "react";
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
import { ErrorState } from "@/components/common/AsyncStates";
import { QRCode } from "@/components/display/QRCode";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  MapPin,
  Package,
  Warehouse,
  Zap,
  ArrowRight,
  CheckCircle2,
  Layers,
  Weight,
} from "lucide-react";

interface Produto {
  id: string;
  nome: string;
  sku: string;
  curva_abc: string | null;
  peso_unitario: number | null;
  volume_unitario: number | null;
}

interface Posicao {
  id: string;
  codigo: string;
  zona: string | null;
  secao: string | null;
  nivel: string | null;
  status: string;
  tipo: string;
  capacidade_kg: number | null;
}

interface Sugestao {
  posicao: Posicao;
  score: number;
  motivos: string[];
}

export default function EndereçamentoAutomatico() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [posicoes, setPosicoes] = useState<Posicao[]>([]);
  const [selectedProduto, setSelectedProduto] = useState<string>("");
  const [quantidade, setQuantidade] = useState(1);
  const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setErro(null);
    // .limit(500) aqui nao podia cortar: as posicoes "livres" saem deste conjunto,
    // entao posicao fora do teto nunca aparecia como candidata a endereco.
    try {
      const [{ linhas: prods }, { linhas: poss }] = await Promise.all([
        buscarPaginado<Produto>((de, ate) =>
          supabase
            .from("produtos")
            .select("id, nome, sku, curva_abc, peso_unitario, volume_unitario")
            .order("nome")
            .order("id")
            .range(de, ate)
        ),
        buscarPaginado<Posicao>((de, ate) =>
          supabase
            .from("posicoes_estoque")
            .select("id, codigo, zona, secao, nivel, status, tipo, capacidade_kg")
            .order("codigo")
            .order("id")
            .range(de, ate)
        ),
      ]);
      setProdutos(prods);
      setPosicoes(poss);
    } catch (e) {
      setErro((e as Error)?.message ?? "Falha ao carregar produtos e posições");
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const calcularSugestoes = async () => {
    if (!selectedProduto) {
      toast.error("Selecione um produto");
      return;
    }
    setLoading(true);

    const produto = produtos.find((p) => p.id === selectedProduto)!;
    const livres = posicoes.filter((p) => p.status === "livre");

    // Buscar posições que já têm este produto
    // Paginado: o Set abaixo diz "esta posicao JA tem este produto", e um subconjunto
    // arbitrario faria o enderecamento sugerir posicao que ja guarda o item.
    const { linhas: estoqueExistente } = await buscarPaginado<{ posicao_id: string | null }>(
      (de, ate) =>
        supabase
          .from("estoque_posicao")
          .select("posicao_id")
          .eq("produto_id", selectedProduto)
          .order("id")
          .range(de, ate)
    );

    const posicoesComProduto = new Set((estoqueExistente || []).map((e) => e.posicao_id));

    // Buscar posições com produtos da mesma curva ABC (só quando o produto tem curva).
    const curva = produto.curva_abc;
    const posicoesProximas = new Set<string | null>();
    if (curva) {
      const { linhas: produtosMesmaCurva } = await buscarPaginado<{ id: string }>((de, ate) =>
        supabase.from("produtos").select("id").eq("curva_abc", curva).order("id").range(de, ate)
      );

      const idsMesmaCurva = new Set((produtosMesmaCurva || []).map((p) => p.id));

      // Subconjunto arbitrario aqui sugeria posicao longe dos itens da mesma curva.
      const { linhas: estoquesMesmaCurva } = await buscarPaginado<{
        posicao_id: string | null;
        produto_id: string;
      }>((de, ate) =>
        supabase
          .from("estoque_posicao")
          .select("posicao_id, produto_id")
          .in("produto_id", Array.from(idsMesmaCurva))
          .order("id")
          .range(de, ate)
      );
      for (const estoque of estoquesMesmaCurva || []) posicoesProximas.add(estoque.posicao_id);
    }

    // Sem peso no cadastro não há peso total, e a posição não é pontuada por capacidade nem tipo.
    const pesoTotal = produto.peso_unitario ? produto.peso_unitario * quantidade : null;

    const scored: Sugestao[] = livres.map((pos) => {
      let score = 50;
      const motivos: string[] = [];

      // Proximidade: mesma posição onde produto já existe
      if (posicoesComProduto.has(pos.id)) {
        score += 30;
        motivos.push("Produto já armazenado nesta área");
      }

      // Proximidade curva ABC
      if (posicoesProximas.has(pos.id)) {
        score += 15;
        motivos.push(`Próximo de produtos curva ${curva}`);
      }

      // Curva ABC → nível de acesso
      if (produto.curva_abc === "A") {
        if (pos.nivel === "1" || pos.nivel === "2") {
          score += 20;
          motivos.push("Nível baixo para produto curva A (fácil acesso)");
        }
      } else if (produto.curva_abc === "C") {
        if (pos.nivel === "4" || pos.nivel === "5") {
          score += 10;
          motivos.push("Nível alto para produto curva C");
        }
      }

      if (pesoTotal === null) {
        motivos.push("Peso não cadastrado");
      } else {
        // Capacidade de peso
        if (pos.capacidade_kg && pesoTotal <= pos.capacidade_kg) {
          score += 10;
          motivos.push("Capacidade de peso adequada");
        } else if (pos.capacidade_kg && pesoTotal > pos.capacidade_kg) {
          score -= 30;
          motivos.push("⚠️ Excede capacidade de peso");
        }

        // Tipo preferencial
        if (pos.tipo === "porta_palete" && pesoTotal > 50) {
          score += 10;
          motivos.push("Porta-palete ideal para grandes volumes");
        } else if (pos.tipo === "prateleira" && pesoTotal <= 50) {
          score += 10;
          motivos.push("Prateleira ideal para volumes menores");
        }
      }

      // Zona picking para curva A
      if (produto.curva_abc === "A" && pos.zona?.toLowerCase().includes("picking")) {
        score += 15;
        motivos.push("Zona de picking para alta rotatividade");
      }

      return { posicao: pos, score: Math.min(100, Math.max(0, score)), motivos };
    });

    scored.sort((a, b) => b.score - a.score);
    setSugestoes(scored.slice(0, 8));
    setLoading(false);
  };

  const confirmarArmazenamento = async (sugestao: Sugestao) => {
    // RPC atomica: soma o saldo e marca a posicao como ocupada na mesma transacao.
    // Ver supabase/migrations/20261202131000_WMS_confirmar_armazenamento.sql.
    const { error } = await supabase.rpc("confirmar_armazenamento", {
      p_posicao_id: sugestao.posicao.id,
      p_produto_id: selectedProduto,
      p_quantidade: quantidade,
    });
    if (error) {
      toast.error(error.message || "Erro ao armazenar");
      return;
    }

    toast.success(`Produto armazenado em ${sugestao.posicao.codigo}!`);
    setSugestoes([]);
  };

  const produto = produtos.find((p) => p.id === selectedProduto);

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">📦 Endereçamento Automático</h1>
        <p className="text-sm text-muted-foreground">
          Sugestão inteligente de posição baseada em curva ABC, peso e proximidade
        </p>
      </div>

      {erro && <ErrorState message={erro} onRetry={() => void carregar()} />}

      {/* Selector */}
      <Card className="glass-card">
        <CardContent className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="produto"
                className="mb-1 block text-xs font-semibold text-muted-foreground"
              >
                Produto
              </label>
              <Select value={selectedProduto} onValueChange={setSelectedProduto}>
                <SelectTrigger id="produto">
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {produtos.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[9px]">
                          {p.curva_abc || "Sem curva"}
                        </Badge>
                        {p.sku} - {p.nome}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label
                htmlFor="enderecamento-quantidade"
                className="mb-1 block text-xs font-semibold text-muted-foreground"
              >
                Quantidade
              </label>
              <input
                id="enderecamento-quantidade"
                type="number"
                value={quantidade}
                onChange={(e) => setQuantidade(Number(e.target.value))}
                min={1}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={calcularSugestoes} disabled={loading} className="w-full">
                <Zap className="mr-2 h-4 w-4" />
                {loading ? "Calculando..." : "Sugerir Posição"}
              </Button>
            </div>
          </div>

          {produto && (
            <div className="flex items-center gap-4 rounded-lg bg-muted/30 p-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Layers className="h-3 w-3" />
                Curva: <strong>{produto.curva_abc || "Sem curva"}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Weight className="h-3 w-3" />
                Peso unit.:{" "}
                <strong>{produto.peso_unitario ? `${produto.peso_unitario} kg` : "N/D"}</strong>
              </span>
              <span>
                Peso total:{" "}
                <strong>
                  {produto.peso_unitario
                    ? `${(produto.peso_unitario * quantidade).toFixed(1)} kg`
                    : "N/D"}
                </strong>
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Suggestions */}
      {sugestoes.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <MapPin className="h-5 w-5 text-primary" />
            Posições Sugeridas
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {sugestoes.map((sug, i) => (
              <motion.div
                key={sug.posicao.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className={`glass-card ${i === 0 ? "border-primary/40 shadow-lg" : ""}`}>
                  <CardContent className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {i === 0 && (
                          <Badge className="bg-primary text-[9px] text-primary-foreground">
                            MELHOR
                          </Badge>
                        )}
                        <span className="text-lg font-bold text-foreground">
                          {sug.posicao.codigo}
                        </span>
                        <QRCode value={sug.posicao.codigo} size={48} includeMargin={false} />
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          sug.score >= 80
                            ? "border-success/30 text-success"
                            : sug.score >= 60
                              ? "border-warning/30 text-warning"
                              : "border-destructive/30 text-destructive"
                        }
                      >
                        Score: {sug.score}%
                      </Badge>
                    </div>
                    <div className="mb-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>Zona: {sug.posicao.zona || "-"}</span>
                      <span>Seção: {sug.posicao.secao || "-"}</span>
                      <span>Nível: {sug.posicao.nivel || "-"}</span>
                      <span>Tipo: {sug.posicao.tipo}</span>
                    </div>
                    <div className="mb-3 space-y-1">
                      {sug.motivos.map((m, j) => (
                        <p
                          key={j}
                          className="flex items-center gap-1 text-[10px] text-muted-foreground"
                        >
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-success" />
                          {m}
                        </p>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => confirmarArmazenamento(sug)}
                      className="w-full"
                    >
                      <ArrowRight className="mr-1 h-3 w-3" />
                      Armazenar Aqui
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <Warehouse className="mx-auto mb-1 h-6 w-6 text-info" />
            <p className="text-xl font-bold text-foreground">
              {posicoes.filter((p) => p.status === "livre").length}
            </p>
            <p className="text-xs text-muted-foreground">Posições Livres</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <Package className="mx-auto mb-1 h-6 w-6 text-primary" />
            <p className="text-xl font-bold text-foreground">{produtos.length}</p>
            <p className="text-xs text-muted-foreground">Produtos Cadastrados</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <MapPin className="mx-auto mb-1 h-6 w-6 text-success" />
            <p className="text-xl font-bold text-foreground">{posicoes.length}</p>
            <p className="text-xs text-muted-foreground">Total Posições</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
