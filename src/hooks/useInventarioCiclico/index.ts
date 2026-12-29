import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { Ciclo, TipoCiclo, StatusCiclo, Contagem, StatusContagem } from "./types";
import { contarEscopoCiclo, mapCiclo, mapContagem, updateCicloProgress } from "./utils";
import { INVENTARIO_CONFIG_PADRAO, divergenciaExcedeTolerancia } from "@/hooks/useInventarioConfig";
import { canTransition } from "@/lib/state-machines";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { mensagemDeErro } from "@/lib/erroPermissao";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export function useInventarioCiclico() {
  const [ciclos, setCiclos] = useState<Ciclo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [thresholdDivergencia, setThresholdDivergencia] = useState<number>(
    INVENTARIO_CONFIG_PADRAO.threshold_divergencia
  );

  useEffect(() => {
    let ativo = true;
    supabase
      .from("inventario_config")
      .select("threshold_divergencia")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!ativo) return;
        const valor = Number(data?.threshold_divergencia);
        if (Number.isFinite(valor) && valor > 0) setThresholdDivergencia(valor);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const fetchCiclos = useCallback(async (opts?: { silencioso?: boolean }) => {
    try {
      if (!opts?.silencioso) setLoading(true);
      setError(null);

      // Ciclo antigo fora das 500 primeiras linhas sumia da lista inteira.
      const { linhas } = await buscarPaginado<Record<string, unknown>>(
        (de, ate) =>
          supabase
            .from("inventario_ciclos")
            .select(
              `
          *,
          profiles:responsavel_id (nome)
        `
            )
            .order("created_at", { ascending: false })
            .order("id")
            .range(de, ate) as never
      );

      setCiclos(linhas.map((linha) => mapCiclo(linha as never)));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao buscar ciclos";
      setError(message);
      if (import.meta.env.DEV) console.error("Erro ao buscar ciclos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCiclos();
  }, [fetchCiclos]);

  const criarCiclo = async (dados: {
    nome: string;
    descricao?: string;
    tipo: TipoCiclo;
    data_agendada: string;
    zona_alvo?: string;
    porta_palete_alvo?: string;
  }): Promise<Ciclo | null> => {
    try {
      const { data, error: insertError } = await supabase
        .from("inventario_ciclos")
        .insert([
          {
            nome: dados.nome,
            descricao: dados.descricao,
            tipo: dados.tipo,
            status: "agendado" as const,
            data_agendada: dados.data_agendada,
            zona_alvo: dados.zona_alvo,
            porta_palete_alvo: dados.porta_palete_alvo,
            // F460: o ciclo ja nasce com o tamanho real do escopo — antes ficava 0, e o card
            // marcava o ciclo como 100% concluido na primeira contagem.
            total_posicoes: await contarEscopoCiclo(dados),
            posicoes_contadas: 0,
            divergencias_encontradas: 0,
            responsavel_id: user?.id,
          },
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      toast({
        title: "Ciclo criado",
        description: `Inventário "${dados.nome}" agendado`,
      });

      return mapCiclo(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao criar ciclo";
      toast({ title: "Erro", description: message, variant: "destructive" });
      return null;
    }
  };

  /**
   * Inicia o ciclo e cria as contagens do escopo na mesma transação. Em ciclo aberto sem contagem, só gera.
   * O banco trava a linha do ciclo: clique duplo ou duas pessoas não criam nada em dobro.
   */
  const iniciarCiclo = async (id: string): Promise<boolean> => {
    try {
      const { data, error: rpcError } = await supabase.rpc(
        "iniciar_ciclo_inventario" as never,
        { p_ciclo_id: id } as never
      );
      if (rpcError) throw new Error(rpcError.message);

      const { contagens } = data as unknown as { contagens: number };
      toast({
        title: t("inventarioCiclico.gerar.sucesso"),
        description: t("inventarioCiclico.gerar.sucessoDesc", { total: contagens }),
      });
      return true;
    } catch (err) {
      toast({
        title: mensagemDeErro(err, t("inventarioCiclico.gerar.acao")),
        variant: "destructive",
      });
      return false;
    }
  };

  const finalizarCiclo = async (id: string): Promise<boolean> => {
    try {
      const { data: atual, error: selectError } = await supabase
        .from("inventario_ciclos")
        .select("status")
        .eq("id", id)
        .maybeSingle();

      if (selectError) throw selectError;
      if (!atual) {
        toast({ title: "Erro", description: "Ciclo não encontrado", variant: "destructive" });
        return false;
      }

      if (!canTransition("ciclo", atual.status, "concluido")) {
        toast({
          title: "Transição inválida",
          description: `Não é possível finalizar um ciclo com status "${atual.status}"`,
          variant: "destructive",
        });
        return false;
      }

      const { data: updated, error: updateError } = await supabase
        .from("inventario_ciclos")
        .update({
          status: "concluido" as const,
          data_fim: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("status", "em_andamento")
        .select("id");

      if (updateError) throw updateError;
      if (!updated || updated.length === 0) {
        toast({
          title: "Transição inválida",
          description: "O ciclo foi alterado por outro usuário. Recarregue a lista.",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Ciclo finalizado",
        description: "Inventário concluído com sucesso",
      });

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao finalizar ciclo";
      toast({ title: "Erro", description: message, variant: "destructive" });
      return false;
    }
  };

  const registrarContagem = async (
    cicloId: string,
    posicaoId: string,
    quantidadeContada: number,
    observacao?: string,
    // F107/F113: a posicao guarda UM saldo por produto+lote. Sem o recorte, um lote de 10
    // no mesmo endereco de outro de 90 fazia a tela comparar 10 contra 100 e gravar a
    // divergencia no lote errado.
    escopo?: { produtoId: string; loteId?: string | null }
  ): Promise<boolean> => {
    try {
      let consulta = supabase
        .from("inventario_contagens")
        .select("*")
        .eq("ciclo_id", cicloId)
        .eq("posicao_id", posicaoId)
        // escopo produto+lote identifica no maximo uma linha; sem teto a leitura traz a
        // tabela toda do ciclo e o maybeSingle() estoura com "multiple rows".
        .limit(1);
      if (escopo?.produtoId) {
        consulta = consulta.eq("produto_id", escopo.produtoId);
        consulta = escopo.loteId
          ? consulta.eq("lote_id", escopo.loteId)
          : consulta.is("lote_id", null);
      }
      const { data: contagem, error: selectError } = await consulta.maybeSingle();

      // Com maybeSingle(), PGRST116 significa 2+ linhas (posicao com mais de um lote/produto
      // no ciclo). A mensagem crua do PostgREST vem em ingles e descreve o caso errado.
      if (selectError) {
        if (selectError.code === "PGRST116") {
          toast({
            title: "Erro",
            description:
              "Posição com mais de uma contagem neste ciclo (lotes ou produtos diferentes). Chame o supervisor.",
            variant: "destructive",
          });
          return false;
        }
        throw selectError;
      }

      if (!contagem) {
        // Posição do ciclo sem linha prévia em inventario_contagens: busca o saldo
        // real em estoque_posicao (uma linha por lote na posição) em vez de recusar.
        // Paginado, nao `.limit(500)`: `saldoSistema` abaixo e a SOMA das linhas da posicao e
        // define a divergencia tolerada da contagem — subconjunto arbitrario libera divergencia
        // real como se fosse aceitavel.
        const { linhas: estoquePosicao } = await buscarPaginado<{
          quantidade: number | null;
          lote_id: string | null;
        }>((de, ate) => {
          let saldoConsulta = supabase
            .from("estoque_posicao")
            .select("quantidade, lote_id")
            .eq("posicao_id", posicaoId);
          if (escopo?.produtoId) {
            saldoConsulta = saldoConsulta.eq("produto_id", escopo.produtoId);
          }
          return saldoConsulta.order("id").range(de, ate);
        });

        // O lote_id da contagem sai do proprio saldo da posicao: e o unico jeito de o aceite
        // (aceitar_contagem_ciclica) achar a linha certa em estoque_posicao depois.
        const linhaSaldo = escopo?.loteId
          ? (estoquePosicao || []).find((item) => item.lote_id === escopo.loteId)
          : (estoquePosicao || [])[0];
        const loteGravado = escopo?.produtoId ? (linhaSaldo?.lote_id ?? null) : undefined;
        const saldoSistema = (estoquePosicao || []).reduce(
          (acc, item) => acc + (item.quantidade || 0),
          0
        );
        const divergenciaNova = divergenciaExcedeTolerancia(
          quantidadeContada,
          saldoSistema,
          thresholdDivergencia
        );

        const { error: insertError } = await supabase.from("inventario_contagens").insert([
          {
            ciclo_id: cicloId,
            posicao_id: posicaoId,
            produto_id: escopo?.produtoId,
            lote_id: loteGravado,
            quantidade_sistema: saldoSistema,
            quantidade_contada: quantidadeContada,
            status: (divergenciaNova ? "divergencia" : "concluido") as StatusContagem,
            recontagem_necessaria: divergenciaNova,
            contado_por: user?.id,
            data_contagem: new Date().toISOString(),
            observacoes: observacao,
          },
        ]);

        if (insertError) throw insertError;

        await updateCicloProgress(cicloId);

        toast({
          title: "Contagem registrada",
          description: `${quantidadeContada} unidades contadas`,
        });

        return true;
      }

      // A linha nasce ao iniciar o ciclo, e o estoque anda até alguém contar: compara com o saldo de
      // agora, senão toda saída no meio do ciclo viraria divergência.
      // Soma o saldo de TODAS as linhas do endereco/produto: com teto de 500 a soma saia
      // menor que o real e a contagem certa virava divergencia falsa.
      const { linhas: saldos } = await buscarPaginado<{ quantidade: number | null }>((de, ate) => {
        let consulta = supabase
          .from("estoque_posicao")
          .select("quantidade")
          .eq("posicao_id", posicaoId);
        if (contagem.produto_id) {
          consulta = consulta.eq("produto_id", contagem.produto_id);
          consulta = contagem.lote_id
            ? consulta.eq("lote_id", contagem.lote_id)
            : consulta.is("lote_id", null);
        }
        return consulta.order("id").range(de, ate) as never;
      });
      const quantidadeSistema = saldos.reduce((soma, s) => soma + (s.quantidade ?? 0), 0);

      const divergencia = divergenciaExcedeTolerancia(
        quantidadeContada,
        quantidadeSistema,
        thresholdDivergencia
      );
      const newStatus: StatusContagem = divergencia ? "divergencia" : "concluido";

      const resultado = await supabase
        .from("inventario_contagens")
        .update({
          quantidade_sistema: quantidadeSistema,
          quantidade_contada: quantidadeContada,
          status: newStatus,
          recontagem_necessaria: divergencia,
          contado_por: user?.id,
          data_contagem: new Date().toISOString(),
          observacoes: observacao,
        })
        .eq("id", contagem.id)
        .select("id");

      exigirLinhaAfetada(resultado, "registrar a contagem");

      await updateCicloProgress(cicloId);

      toast({
        title: "Contagem registrada",
        description: `${quantidadeContada} unidades contadas`,
      });

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao registrar contagem";
      toast({ title: "Erro", description: message, variant: "destructive" });
      return false;
    }
  };

  const getContagensCiclo = useCallback(async (cicloId: string): Promise<Contagem[]> => {
    try {
      // As contagens nascem todas de uma vez: um ciclo completo passa de 500 linhas.
      const { linhas } = await buscarPaginado<unknown>((de, ate) =>
        supabase
          .from("inventario_contagens")
          .select(
            "*, posicao:posicoes_estoque(codigo), produto:produtos(nome, sku), lote:lotes(numero_lote)"
          )
          .eq("ciclo_id", cicloId)
          .order("id")
          .range(de, ate)
      );

      return linhas.map(mapContagem).sort((a, b) =>
        (a.posicao_codigo ?? "").localeCompare(b.posicao_codigo ?? "", undefined, {
          numeric: true,
        })
      );
    } catch (err) {
      if (import.meta.env.DEV) console.error("Erro ao buscar contagens:", err);
      return [];
    }
  }, []);

  // F721: aceita a contagem divergente como saldo correto (RPC grava ajuste, saldo e auditoria).
  const aceitarContagem = async (contagemId: string, justificativa: string): Promise<boolean> => {
    try {
      const { error: rpcError } = await supabase.rpc(
        "aceitar_contagem_ciclica" as never,
        { p_contagem_id: contagemId, p_justificativa: justificativa } as never
      );
      if (rpcError) throw rpcError;
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : (err as { message?: string })?.message;
      toast({
        title: "Erro",
        description: message ?? "Erro ao aceitar contagem",
        variant: "destructive",
      });
      return false;
    }
  };

  const cancelarCiclo = async (id: string): Promise<boolean> => {
    try {
      const { data: atual, error: selectError } = await supabase
        .from("inventario_ciclos")
        .select("status")
        .eq("id", id)
        .maybeSingle();

      if (selectError) throw selectError;
      if (!atual) {
        toast({ title: "Erro", description: "Ciclo não encontrado", variant: "destructive" });
        return false;
      }

      if (!canTransition("ciclo", atual.status, "cancelado")) {
        toast({
          title: "Transição inválida",
          description: `Não é possível cancelar um ciclo com status "${atual.status}"`,
          variant: "destructive",
        });
        return false;
      }

      // O status no WHERE evita cancelar um ciclo que outro usuário concluiu no meio do caminho.
      const { data: updated, error: updateError } = await supabase
        .from("inventario_ciclos")
        .update({ status: "cancelado" as const })
        .eq("id", id)
        .eq("status", atual.status)
        .select("id");

      if (updateError) throw updateError;
      if (!updated || updated.length === 0) {
        toast({
          title: "Transição inválida",
          description: "O ciclo foi alterado por outro usuário. Recarregue a lista.",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Ciclo cancelado",
        description: "O ciclo saiu da fila e as contagens ficam registradas para auditoria",
      });

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao cancelar ciclo";
      toast({ title: "Erro", description: message, variant: "destructive" });
      return false;
    }
  };

  const deleteCiclo = async (id: string): Promise<boolean> => {
    try {
      // A tela ja so oferece exclusao para ciclo sem contagem; o filtro de status aqui
      // impede apagar um ciclo que saiu de "planejado" no meio do caminho (corrida entre
      // duas abas) e que, portanto, ja tem trabalho registrado.
      const { data: removidos, error: deleteError } = await supabase
        .from("inventario_ciclos")
        .delete()
        .eq("id", id)
        .in("status", ["agendado", "em_andamento", "cancelado"])
        .select("id");

      if (deleteError) throw deleteError;
      if (!removidos || removidos.length === 0) {
        toast({
          title: "Ciclo não excluído",
          description: "O ciclo mudou de status. Recarregue a lista antes de tentar de novo.",
          variant: "destructive",
        });
        return false;
      }

      toast({ title: "Ciclo excluído" });
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao excluir ciclo";
      toast({ title: "Erro", description: message, variant: "destructive" });
      return false;
    }
  };

  return {
    ciclos,
    loading,
    error,
    refetch: fetchCiclos,
    criarCiclo,
    iniciarCiclo,
    finalizarCiclo,
    cancelarCiclo,
    deleteCiclo,
    registrarContagem,
    getContagensCiclo,
    aceitarContagem,
  };
}
