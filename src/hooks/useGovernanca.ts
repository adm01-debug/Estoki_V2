import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { normalizeOcorrenciaStatus } from "@/components/governanca/GovernancaHelpers";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { buscarPaginado } from "@/lib/supabasePaginacao";

// ── Cadeia de Custódia ──
export function useCustodiaTransferencias() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const transferencias = useQuery({
    queryKey: ["custodia-transferencias"],
    queryFn: async () => {
      // Transferencia antiga fora do teto sumia da governanca: custodia sem rastro na tela.
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("custodia_transferencias")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      return linhas;
    },
  });

  const criarTransferencia = useMutation({
    mutationFn: async (params: {
      produto_id?: string;
      lote_id?: string;
      quantidade: number;
      operador_destino_id: string;
      zona_origem: string;
      zona_destino: string;
      motivo?: string;
    }) => {
      if (!user) throw new Error("Não autenticado");
      const { data, error } = await supabase
        .from("custodia_transferencias")
        .insert({
          ...params,
          operador_origem_id: user.id,
          assinatura_origem: true,
          status: "pendente",
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custodia-transferencias"] });
      toast.success("Transferência de custódia registrada");
    },
    onError: () => toast.error("Erro ao registrar transferência"),
  });

  const confirmarRecebimento = useMutation({
    mutationFn: async (id: string) => {
      const resultado = await supabase
        .from("custodia_transferencias")
        .update({
          assinatura_destino: true,
          status: "confirmado",
          confirmado_em: new Date().toISOString(),
        } as any)
        .eq("id", id)
        .select("id");
      exigirLinhaAfetada(resultado, "confirmar o recebimento");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custodia-transferencias"] });
      toast.success("Recebimento confirmado com assinatura digital");
    },
    onError: () => toast.error("Erro ao confirmar recebimento"),
  });

  return { transferencias, criarTransferencia, confirmarRecebimento };
}

// ── Checkpoints por Zona ──
export function useCheckpointsZona() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const checkpoints = useQuery({
    queryKey: ["checkpoints-zona"],
    queryFn: async () => {
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("checkpoints_zona")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      return linhas;
    },
  });

  const registrarCheckpoint = useMutation({
    mutationFn: async (params: {
      produto_id?: string;
      lote_id?: string;
      quantidade: number;
      zona: string;
      tipo: "entrada" | "saida";
      posicao_id?: string;
      observacoes?: string;
    }) => {
      if (!user) throw new Error("Não autenticado");
      const { data, error } = await supabase
        .from("checkpoints_zona")
        .insert({
          ...params,
          operador_id: user.id,
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["checkpoints-zona"] });
      toast.success("Checkpoint registrado");
    },
    onError: () => toast.error("Erro ao registrar checkpoint"),
  });

  // Items stuck in a zone (entered but never left)
  const itensPresos = useQuery({
    queryKey: ["checkpoints-itens-presos"],
    queryFn: async () => {
      // Entrada e saida precisam da serie completa: com um lado truncado a entrada sem saida
      // aparecia como "item preso" e o item desaparecido passava batido.
      const { linhas: data } = await buscarPaginado((de, ate) =>
        supabase
          .from("checkpoints_zona")
          .select("*")
          .eq("tipo", "entrada")
          .order("created_at", { ascending: true })
          .order("id")
          .range(de, ate)
      );

      // Group by lote_id+zona and find entries without a corresponding exit
      const entradas = new Map<string, (typeof data)[number]>();
      (data || []).forEach((cp) => {
        const key = `${cp.lote_id || cp.produto_id}-${cp.zona}`;
        entradas.set(key, cp);
      });

      // Get exits
      const { linhas: saidas } = await buscarPaginado((de, ate) =>
        supabase
          .from("checkpoints_zona")
          .select("*")
          .eq("tipo", "saida")
          .order("created_at", { ascending: true })
          .order("id")
          .range(de, ate)
      );

      (saidas || []).forEach((cp) => {
        const key = `${cp.lote_id || cp.produto_id}-${cp.zona}`;
        const entrada = entradas.get(key);
        if (entrada && new Date(cp.created_at) > new Date(entrada.created_at)) {
          entradas.delete(key);
        }
      });

      // Filter items stuck for more than 4 hours
      const agora = Date.now();
      const presos: Array<(typeof data)[number] & { horas_preso: number }> = [];
      entradas.forEach((cp) => {
        const horasDecorridas = (agora - new Date(cp.created_at).getTime()) / (1000 * 60 * 60);
        if (horasDecorridas > 4) {
          presos.push({ ...cp, horas_preso: Math.round(horasDecorridas) });
        }
      });

      return presos;
    },
  });

  return { checkpoints, registrarCheckpoint, itensPresos };
}

// ── Ocorrências de Perda ──
export function useOcorrenciasPerda() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const ocorrencias = useQuery({
    queryKey: ["ocorrencias-perda"],
    queryFn: async () => {
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("ocorrencias_perda")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      return linhas.map((o) => ({
        ...o,
        status: normalizeOcorrenciaStatus(o.status),
      }));
    },
  });

  const criarOcorrencia = useMutation({
    mutationFn: async (params: {
      tipo: string;
      produto_id?: string;
      lote_id?: string;
      /** `null`: ninguém sabe ainda, e o motivo é obrigatório. Nunca zero. */
      quantidade: number | null;
      quantidade_desconhecida_motivo: string | null;
      zona_detectada?: string;
      valor_prejuizo?: number;
    }) => {
      if (!user) throw new Error("Não autenticado");
      const codigo = `OC-${Date.now().toString(36).toUpperCase()}`;
      const { data, error } = await supabase
        .from("ocorrencias_perda")
        .insert({
          ...params,
          codigo,
          reportado_por: user.id,
          status: "aberto",
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ocorrencias-perda"] });
      toast.success("Ocorrência registrada com sucesso");
    },
    onError: () => toast.error("Erro ao registrar ocorrência"),
  });

  const atualizarOcorrencia = useMutation({
    mutationFn: async ({
      id,
      posicao_id,
      observacao_baixa,
      ...updates
    }: {
      id: string;
      status?: string;
      parecer?: string;
      acao_corretiva?: string;
      investigado_por?: string;
      quantidade?: number | null;
      quantidade_desconhecida_motivo?: string | null;
      quantidade_devolvida?: number | null;
      /** E400/R157: de onde o material sai quando a ocorrencia e encerrada. */
      posicao_id?: string | null;
      observacao_baixa?: string | null;
    }) => {
      const encerrando = updates.status === "encerrado";
      // Encerrar tira o material do estoque. Primeiro a baixa (que o banco faz uma vez so e confere
      // a alcada); se ela falhar, a ocorrencia NAO e encerrada — nada muda pela metade.
      if (encerrando) {
        if (!posicao_id) throw new Error("Informe de onde o material sai para encerrar a perda");
        const baixa = await supabase.rpc("baixar_ocorrencia_perda" as never, {
          p_ocorrencia_id: id,
          p_posicao_id: posicao_id,
          p_observacao: observacao_baixa ?? null,
        } as never);
        if (baixa.error) throw baixa.error;
      }

      const resultado = await supabase
        .from("ocorrencias_perda")
        .update({
          ...updates,
          ...(updates.status === "encerrado"
            ? { data_encerramento: new Date().toISOString() }
            : {}),
          ...(updates.status === "aberto" ? { data_encerramento: null } : {}),
          ...(updates.status === "investigacao"
            ? { data_investigacao: new Date().toISOString(), investigado_por: user?.id }
            : {}),
        } as any)
        .eq("id", id)
        .select("id");
      exigirLinhaAfetada(resultado, "atualizar a ocorrência");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ocorrencias-perda"] });
      queryClient.invalidateQueries({ queryKey: ["ocorrencias-stats"] });
      toast.success("Ocorrência atualizada");
    },
    onError: (erro: unknown) =>
      toast.error("Erro ao atualizar ocorrência", {
        description: erro instanceof Error ? erro.message : undefined,
      }),
  });

  // Stats
  const stats = useQuery({
    queryKey: ["ocorrencias-stats"],
    queryFn: async () => {
      // O total de prejuizo e a contagem de ocorrencias sao soma de todas as linhas.
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("ocorrencias_perda")
          .select("status, tipo, valor_prejuizo, zona_detectada")
          .order("id")
          .range(de, ate)
      );
      const items = linhas.map((o) => ({
        ...o,
        status: normalizeOcorrenciaStatus(o.status),
      }));
      return {
        total: items.length,
        abertas: items.filter((o) => o.status === "aberto").length,
        investigacao: items.filter((o) => o.status === "investigacao").length,
        encerradas: items.filter((o) => o.status === "encerrado").length,
        prejuizoTotal: items.reduce((s, o) => s + (Number(o.valor_prejuizo) || 0), 0),
        porZona: items.reduce(
          (acc: Record<string, number>, o) => {
            const z = o.zona_detectada || "Não informada";
            acc[z] = (acc[z] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>
        ),
      };
    },
  });

  return { ocorrencias, criarOcorrencia, atualizarOcorrencia, stats };
}
