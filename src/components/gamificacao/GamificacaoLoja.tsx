import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { ShoppingCart, Coins, Star, Zap, Coffee, Gift, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { ErrorState } from "@/components/common/AsyncStates";

interface CompraHistorico {
  id: string;
  nome: string;
  valor: number;
  data_compra: string | null;
}

interface LojaItem {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  imagem_url: string;
  categoria: string;
  estoque: number;
}

export function GamificacaoLoja() {
  const { user } = useAuth();
  const [itens, setItens] = useState<LojaItem[]>([]);
  const [pontos, setPontos] = useState(0);
  const [loading, setLoading] = useState(true);
  const [comprando, setComprando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [compras, setCompras] = useState<CompraHistorico[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);

  useEffect(() => {
    fetchLoja();
    fetchSaldo();
    // recarrega ao trocar de usuário
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function fetchCompras() {
    if (!user) return;
    setCarregandoHistorico(true);
    // `gamificacao_transacoes` é a fonte real das compras; o nome do item vem da loja.
    const { data, error } = await supabase
      .from("gamificacao_transacoes")
      .select("id, valor, data_compra, item:gamificacao_loja(nome)")
      .eq("user_id", user.id)
      .order("data_compra", { ascending: false })
      .limit(50);
    if (error) {
      toast.error("Não foi possível carregar o histórico de compras.");
      setCompras([]);
    } else {
      setCompras(
        (data ?? []).map((t) => ({
          id: t.id,
          valor: t.valor,
          data_compra: t.data_compra,
          nome: (t.item as { nome?: string } | null)?.nome ?? "Item da loja",
        }))
      );
    }
    setCarregandoHistorico(false);
  }

  function alternarHistorico() {
    setHistoricoAberto((v) => {
      const abrindo = !v;
      if (abrindo) void fetchCompras();
      return abrindo;
    });
  }

  async function fetchLoja() {
    // `const { data } = ...` descartava o `error`: RLS/rede falhando mostrava uma loja vazia
    // como se nao houvesse item a vender (F341).
    type ItemLoja = {
      id: string;
      nome: string;
      descricao: string | null;
      preco: number;
      imagem_url: string | null;
      categoria: string | null;
      estoque: number | null;
    };
    let data: ItemLoja[] = [];
    let error: { message: string } | null = null;
    try {
      // .limit(500) escondia itens da loja, que ficavam impossiveis de resgatar.
      const res = await buscarPaginado<ItemLoja>((de, ate) =>
        supabase
          .from("gamificacao_loja")
          .select("*")
          .eq("ativo", true)
          .order("preco")
          .order("id")
          .range(de, ate)
      );
      data = res.linhas;
    } catch (e) {
      error = { message: (e as Error).message };
    }
    if (error) {
      setErro(error.message);
      setLoading(false);
      return;
    }
    setErro(null);
    if (data) {
      setItens(
        data.map((item) => ({
          id: item.id,
          nome: item.nome,
          descricao: item.descricao || "",
          preco: item.preco,
          imagem_url: item.imagem_url || "",
          categoria: item.categoria || "cosmetico",
          estoque: item.estoque || -1,
        }))
      );
    }
    setLoading(false);
  }

  async function fetchSaldo() {
    if (!user) return;
    const { data } = await supabase
      .from("gamificacao_usuarios")
      .select("pontos")
      .eq("user_id", user.id)
      .single();
    if (data) setPontos(data.pontos || 0);
  }

  async function comprarItem(item: LojaItem) {
    if (!user) return;
    if (pontos < item.preco) {
      toast.error("Pontos insuficientes!");
      return;
    }

    setComprando(item.id);
    try {
      // 1. Inserir transação
      const { error: transacaoError } = await supabase.from("gamificacao_transacoes").insert({
        user_id: user.id,
        item_id: item.id,
        valor: item.preco,
      });

      if (transacaoError) throw transacaoError;

      // 2. Descontar pontos via RPC (usando as any para evitar erros de tipos desatualizados)
      const { error: pontosError } = await (supabase.rpc as any)("descontar_pontos", {
        p_user_id: user.id,
        p_valor: item.preco,
      });

      // Sem fallback de UPDATE direto: ele gravava o saldo sem passar pela guarda do banco e sem
      // olhar saldo (pontos ia a negativo). O RPC aceita o proprio usuario, entao falhar aqui e erro.
      if (pontosError) throw pontosError;

      toast.success(`${item.nome} adquirido com sucesso!`);
      setPontos((prev) => prev - item.preco);
      fetchSaldo();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao processar compra.");
    } finally {
      setComprando(null);
    }
  }

  if (loading)
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-lg bg-primary/10 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary p-2">
            <Coins className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
              Seu Saldo
            </p>
            <p className="text-2xl font-bold">{pontos} Pontos</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="hidden md:flex"
          onClick={alternarHistorico}
          aria-expanded={historicoAberto}
        >
          Histórico de Compras
        </Button>
      </div>

      {historicoAberto && (
        <Card>
          <CardContent className="space-y-3 p-4">
            <p className="text-sm font-bold">Suas compras</p>
            {carregandoHistorico ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Carregando histórico...
              </div>
            ) : compras.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma compra realizada ainda. Suas compras aparecem aqui depois de resgatadas.
              </p>
            ) : (
              <ul className="divide-y divide-border/30">
                {compras.map((compra) => (
                  <li key={compra.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-medium">{compra.nome}</span>
                    <span className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Badge variant="secondary">{compra.valor} pts</Badge>
                      {compra.data_compra
                        ? new Date(compra.data_compra).toLocaleDateString("pt-BR")
                        : "—"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {erro ? (
        <ErrorState
          message={`Não foi possível carregar a loja: ${erro}`}
          onRetry={() => fetchLoja()}
        />
      ) : !loading && itens.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            Nenhum item disponível na loja no momento.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {itens.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="group flex h-full flex-col overflow-hidden transition-colors hover:border-primary/50">
                <div className="flex h-32 items-center justify-center bg-muted p-4 transition-colors group-hover:bg-primary/5">
                  <img
                    src={item.imagem_url}
                    alt={item.nome}
                    className="h-20 w-20 object-contain drop-shadow-md"
                  />
                </div>
                <CardHeader className="p-4 pb-2">
                  <div className="mb-1 flex items-start justify-between">
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {item.categoria}
                    </Badge>
                    <div className="flex items-center text-sm font-bold text-primary">
                      <Coins className="mr-1 h-3 w-3" /> {item.preco}
                    </div>
                  </div>
                  <CardTitle className="text-md">{item.nome}</CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">
                    {item.descricao}
                  </CardDescription>
                </CardHeader>
                <CardFooter className="mt-auto p-4 pt-0">
                  <Button
                    className="w-full"
                    disabled={pontos < item.preco || comprando === item.id}
                    onClick={() => comprarItem(item)}
                  >
                    {comprando === item.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <ShoppingCart className="mr-2 h-4 w-4" />
                    )}
                    {pontos < item.preco ? "Pontos Insuficientes" : "Comprar"}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
