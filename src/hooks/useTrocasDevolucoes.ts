import { useState, useCallback, useEffect } from "react";
import { mensagemDeErro } from "@/lib/erroPermissao";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { slaDoRegistro } from "@/lib/slaTrocas";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export type TipoRegistro = "troca" | "devolucao";
export type StatusRegistro =
  "aberto" | "em_analise" | "aprovado" | "recusado" | "em_transito" | "recebido" | "finalizado";
export type MotivoTD =
  | "defeito"
  | "cor_errada"
  | "tamanho_errado"
  | "quantidade_errada"
  | "produto_errado"
  | "avaria_transporte"
  | "desistencia"
  | "outro";

export interface TrocaDevolucao {
  id: string;
  tipo: TipoRegistro;
  pedido: string;
  cliente: string;
  fornecedor?: string;
  produto: string;
  sku?: string;
  quantidade: number;
  valor_unitario?: number;
  valor_total?: number;
  motivo: MotivoTD;
  descricao_problema?: string;
  fotos?: string[];
  status: StatusRegistro;
  data_abertura: string;
  data_analise?: string;
  data_resolucao?: string;
  aberto_por?: string;
  analisado_por?: string;
  resolucao?: string;
  credito_gerado?: boolean;
  valor_credito?: number;
  /** F029: produto do catalogo por tras do texto livre de `produto`. */
  produto_id?: string | null;
  posicao_retorno_id?: string | null;
  produto_substituto_nome?: string | null;
  substituir_produto_id?: string | null;
  substituir_quantidade?: number | null;
  posicao_substituto_id?: string | null;
  recebido_em?: string | null;
  estoque_reposto?: boolean;
  created_at: string;
  updated_at: string;
}

/** F030: dados que a tela informa quando o registro e marcado como recebido. */
export interface RecebimentoTroca {
  posicao_retorno_id?: string | null;
  substituir_produto_id?: string | null;
  substituir_quantidade?: number | null;
  posicao_substituto_id?: string | null;
}

export interface TrocaDevolucaoInput {
  tipo: TipoRegistro;
  pedido: string;
  cliente: string;
  fornecedor?: string;
  produto: string;
  sku?: string;
  quantidade: number;
  valor_unitario?: number;
  motivo: MotivoTD;
  descricao_problema?: string;
  fotos?: string[];
}

export function useTrocasDevolucoes() {
  const [registros, setRegistros] = useState<TrocaDevolucao[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchRegistros = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Troca alem da 500a nao aparecia na lista: a devolucao existia e ninguem conseguia cobrar.
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("trocas_devolucoes")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      setRegistros(linhas as TrocaDevolucao[]);
    } catch (err: unknown) {
      if (import.meta.env.DEV) console.error("Erro ao buscar registros:", err);
      // F294: mensagem tecnica do banco/rede nao vai para a tela; o detalhe fica no console.
      setError(
        "Nao foi possivel carregar as trocas e devolucoes. Verifique a conexao e tente novamente."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistros();
  }, [fetchRegistros]);

  const criarRegistro = async (input: TrocaDevolucaoInput): Promise<TrocaDevolucao | null> => {
    const valorTotal = input.valor_unitario ? input.valor_unitario * input.quantidade : undefined;

    try {
      // F030: o registro guardava so o SKU em texto livre e a RPC de recebimento
      // nao achava o produto para dar entrada no estoque. Resolve o id na origem.
      let produtoId: string | null = null;
      if (input.sku) {
        const { data: produto } = await supabase
          .from("produtos")
          .select("id")
          .eq("sku", input.sku)
          .maybeSingle();
        produtoId = produto?.id ?? null;
      }

      const { data, error: insertError } = await supabase
        .from("trocas_devolucoes")
        .insert({
          tipo: input.tipo,
          pedido: input.pedido,
          cliente: input.cliente,
          fornecedor: input.fornecedor,
          produto: input.produto,
          sku: input.sku,
          produto_id: produtoId,
          quantidade: input.quantidade,
          valor_unitario: input.valor_unitario,
          valor_total: valorTotal,
          motivo: input.motivo,
          descricao_problema: input.descricao_problema,
          fotos: input.fotos,
        })
        .select()
        .single();

      // Etapa 292: o indice trocas_devolucoes_item_ativo_uidx barra a segunda devolucao ativa do
      // mesmo item; sem esta traducao o operador veria o texto cru do Postgres.
      if (insertError) {
        if ((insertError as { code?: string }).code === "23505") {
          throw new Error(
            `Já existe ${input.tipo === "troca" ? "troca" : "devolução"} ativa para o pedido #${input.pedido} deste item.`
          );
        }
        throw insertError;
      }

      const novoRegistro = data as TrocaDevolucao;
      setRegistros((prev) => [novoRegistro, ...prev]);

      toast({
        title: `${input.tipo === "troca" ? "Troca" : "Devolução"} registrada`,
        description: `Pedido #${input.pedido} - ${input.produto}`,
      });

      return novoRegistro;
    } catch (err: unknown) {
      if (import.meta.env.DEV) console.error("Erro ao criar registro:", err);
      toast({
        title: "Erro ao criar registro",
        description: mensagemDeErro(err, "registrar a devolucao"),
        variant: "destructive",
      });
      return null;
    }
  };

  const atualizarStatus = async (
    id: string,
    status: StatusRegistro,
    resolucao?: string,
    recebimento?: RecebimentoTroca
  ): Promise<boolean> => {
    try {
      if (status === "recebido") {
        // F029/F030/F031: entrar em 'recebido' move estoque, entao tem que ser a RPC
        // transacional. Ela bate a peca na posicao de retorno e, na troca, tira o
        // substituto do saldo -- e recusa a segunda chamada (registro ja recebido),
        // que era o furo do F031 (mesma devolucao registrada infinitas vezes).
        const { error: rpcError } = await supabase.rpc("mover_status_devolucao", {
          p_id: id,
          p_status: status,
          p_resolucao: resolucao ?? undefined,
          p_posicao_retorno_id: recebimento?.posicao_retorno_id ?? undefined,
          p_substituir_produto_id: recebimento?.substituir_produto_id ?? undefined,
          p_substituir_quantidade: recebimento?.substituir_quantidade ?? undefined,
          p_posicao_substituto_id: recebimento?.posicao_substituto_id ?? undefined,
        });
        if (rpcError) throw rpcError;

        await fetchRegistros();
        toast({
          title: "Devolução recebida",
          description: "A peça foi lançada no estoque.",
        });
        return true;
      }

      const updates: Record<string, any> = { status };

      if (status === "em_analise") {
        updates.data_analise = new Date().toISOString();
      }

      if (["aprovado", "recusado", "finalizado"].includes(status)) {
        updates.data_resolucao = new Date().toISOString();
        if (resolucao) updates.resolucao = resolucao;
      }

      // `analisado_por` existia na tabela e ficava SEMPRE nula: a interface declarava
      // o campo (linha 38) e nenhuma escrita o preenchia, entao nao havia como saber
      // quem analisou uma troca.
      const autor = (await supabase.auth.getUser()).data.user?.id ?? null;
      if (autor && status !== "aberto") updates.analisado_por = autor;

      // `.select("id")` + exigirLinhaAfetada: UPDATE barrado pela RLS afeta 0 linhas e
      // volta sem erro, e o codigo seguia reescrevendo o estado local e disparando
      // "Status atualizado" sem ter gravado nada.
      // F141: guarda de concorrencia. Sem o filtro de `status`, dois analistas que abrissem o
      // mesmo card e decidissem ao mesmo tempo se sobrescreviam -- o segundo "vencia" calado e
      // a resolucao do primeiro sumia. Agora o UPDATE so pega linha que ainda esta no estado
      // que o usuario viu, e `exigirLinhaAfetada` transforma "0 linhas" em erro visivel.
      const statusAnterior = registros.find((r) => r.id === id)?.status;
      // eslint-disable-next-line local/update-delete-exige-select -- a cadeia termina em
      // `consulta.select("id")` abaixo; a regra só reconhece o select inline.
      let consulta = supabase
        .from("trocas_devolucoes")
        .update(updates as TablesUpdate<"trocas_devolucoes">)
        .eq("id", id);
      if (statusAnterior) consulta = consulta.eq("status", statusAnterior);
      const resultado = await consulta.select("id");

      exigirLinhaAfetada(
        resultado,
        statusAnterior
          ? `mudar o status de ${statusAnterior} para ${status} (alguem ja moveu este registro)`
          : `mudar o status para ${status}`
      );

      setRegistros((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, ...updates, updated_at: new Date().toISOString() } : r
        )
      );

      toast({
        title: "Status atualizado",
        description: `Registro movido para: ${status}`,
      });

      return true;
    } catch (err: unknown) {
      if (import.meta.env.DEV) console.error("Erro ao atualizar status:", err);
      toast({
        title: "Erro ao atualizar status",
        description: mensagemDeErro(err, "mover em devolucao"),
        variant: "destructive",
      });
      return false;
    }
  };

  const gerarCredito = async (id: string, valor: number): Promise<boolean> => {
    try {
      // Mesmo motivo de atualizarStatus: sem `.select()` o 0-linhas da RLS passava
      // por sucesso e a tela dizia que o credito foi gerado.
      const resultado = await supabase
        .from("trocas_devolucoes")
        .update({
          credito_gerado: true,
          valor_credito: valor,
        })
        .eq("id", id)
        .select("id");

      exigirLinhaAfetada(resultado, "gerar o credito");

      setRegistros((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                credito_gerado: true,
                valor_credito: valor,
                updated_at: new Date().toISOString(),
              }
            : r
        )
      );

      toast({
        title: "Crédito gerado",
        description: `R$ ${valor.toFixed(2)} creditado`,
      });

      return true;
    } catch (err: unknown) {
      if (import.meta.env.DEV) console.error("Erro ao gerar crédito:", err);
      toast({
        title: "Erro ao gerar crédito",
        description: mensagemDeErro(err, "gerar credito"),
        variant: "destructive",
      });
      return false;
    }
  };

  const getEstatisticas = useCallback(() => {
    const total = registros.length;
    const trocas = registros.filter((r) => r.tipo === "troca").length;
    const devolucoes = registros.filter((r) => r.tipo === "devolucao").length;
    const abertos = registros.filter((r) => r.status === "aberto").length;
    const emAnalise = registros.filter((r) => r.status === "em_analise").length;
    const finalizados = registros.filter((r) => r.status === "finalizado").length;

    const valorTotal = registros.reduce((acc, r) => acc + (r.valor_total || 0), 0);
    const creditosGerados = registros
      .filter((r) => r.credito_gerado)
      .reduce((acc, r) => acc + (r.valor_credito || 0), 0);

    const porFornecedor: Record<string, number> = {};
    registros.forEach((r) => {
      if (r.fornecedor) {
        porFornecedor[r.fornecedor] = (porFornecedor[r.fornecedor] || 0) + 1;
      }
    });

    const porMotivo: Record<string, number> = {};
    registros.forEach((r) => {
      porMotivo[r.motivo] = (porMotivo[r.motivo] || 0) + 1;
    });

    return {
      total,
      trocas,
      devolucoes,
      abertos,
      emAnalise,
      vencidos: registros.filter((r) => slaDoRegistro(r).vencido).length,
      finalizados,
      valorTotal,
      creditosGerados,
      porFornecedor,
      porMotivo,
    };
  }, [registros]);

  return {
    registros,
    loading,
    error,
    refetch: fetchRegistros,
    criarRegistro,
    atualizarStatus,
    gerarCredito,
    getEstatisticas,
  };
}
