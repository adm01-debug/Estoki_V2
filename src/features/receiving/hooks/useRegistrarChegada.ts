import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { mensagemDeErro } from "@/lib/erroPermissao";
import type { LoteDeChegada } from "../utils/chegada";

export interface ChegadaInput {
  loteId: string;
  /** Zero = o material não vem mais. */
  quantidade: number;
  volumes: number | null;
  nota: string;
  restoVem: boolean | null;
  observacao: string;
  avaria: boolean;
  /** Resposta do supervisor quando a nota já tem lote. Sem resposta, o banco pergunta. */
  mesmaMercadoria?: boolean;
}

export interface NotaRepetida {
  lote: string;
  fornecedor: string | null;
  nota: string;
  quantidade: number;
  /** Lote criado pela importação e ainda não contado: as peças da compra podem sair dele. */
  importado: boolean;
  /** As peças deste lote já foram contadas, e ele ainda não é de nenhuma compra: pode fechar esta. */
  ja_contado?: boolean;
  /** Chegou sem o papel: outras notas deste produto, contadas há pouco. */
  contadas?: string;
}

/** A nota já tem lote deste produto: a janela mostra os dois e pergunta, em vez de só avisar. */
export class NotaJaTemLote extends Error {
  readonly repetida: NotaRepetida;

  constructor(mensagem: string, detalhe: string) {
    super(mensagem);
    this.repetida = JSON.parse(detalhe) as NotaRepetida;
  }
}

interface ChegadaResposta {
  status: string;
  lote_resto_numero?: string | null;
  sem_nota: boolean;
  /** Só quando a compra fechou pelo lote da nota já contada. */
  lote_existente?: string;
}

/** As duas funções do banco que recebem nota respondem 23505 com os dados do lote que ela já tem. */
function falhar(erro: { code?: string; message: string; details?: string | null }): never {
  if (erro.code === "23505" && erro.details?.startsWith("{")) {
    throw new NotaJaTemLote(erro.message, erro.details);
  }
  throw new Error(erro.message);
}

/** Duas pessoas gravando a mesma nota no mesmo instante: o banco desfaz uma, e basta repetir. */
const CRUZAMENTO = new Set(["40P01", "40001"]);

async function comNovaTentativa<T extends { error: { code?: string } | null }>(
  chamar: () => PromiseLike<T>
): Promise<T> {
  let resposta = await chamar();
  for (let vez = 1; vez <= 2 && CRUZAMENTO.has(resposta.error?.code ?? ""); vez++) {
    await new Promise((seguir) => setTimeout(seguir, 200 * vez));
    resposta = await chamar();
  }
  return resposta;
}

export function useRegistrarChegada() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  const atualizarListas = () => {
    void queryClient.invalidateQueries({ queryKey: ["recebimentos"] });
    void queryClient.invalidateQueries({ queryKey: ["kanban-lotes"] });
  };
  // A nota repetida não vira aviso: a janela aberta mostra as duas e pergunta.
  const avisarErro = (erro: unknown) => {
    if (erro instanceof NotaJaTemLote) return;
    toast({ title: mensagemDeErro(erro, t("chegada.registrar")), variant: "destructive" });
  };

  const registrar = useMutation({
    mutationFn: async (dados: ChegadaInput) => {
      const { data, error } = await comNovaTentativa(() =>
        supabase.rpc(
          "registrar_chegada_lote" as never,
          {
            p_lote_id: dados.loteId,
            p_quantidade: dados.quantidade,
            p_volumes: dados.volumes,
            p_nota: dados.nota.trim() || null,
            p_resto_vem: dados.restoVem,
            p_observacao: dados.observacao.trim() || null,
            p_avaria: dados.avaria,
            ...(dados.mesmaMercadoria === undefined
              ? {}
              : { p_mesma_mercadoria: dados.mesmaMercadoria }),
          } as never
        )
      );
      if (error) falhar(error);
      return data as unknown as ChegadaResposta;
    },
    onSuccess: (resposta) => {
      atualizarListas();
      const avisos = [
        resposta.lote_resto_numero &&
          t("chegada.restoAguardando", { lote: resposta.lote_resto_numero }),
        resposta.sem_nota && resposta.status === "recebido" && t("chegada.notaPendente"),
      ].filter(Boolean);
      if (resposta.status === "ja_entrou") avisos.unshift(t("chegada.saldoNaoMudou"));
      toast({
        title:
          resposta.status === "ja_entrou"
            ? t("chegada.fechadaPelaNota", { lote: resposta.lote_existente })
            : t(resposta.status === "recebido" ? "chegada.sucesso" : "chegada.sucessoNaoVem"),
        description: avisos.join(" ") || undefined,
      });
    },
    onError: avisarErro,
  });

  const informarNota = useMutation({
    mutationFn: async (dados: { loteId: string; nota: string; mesmaMercadoria?: boolean }) => {
      const { error } = await comNovaTentativa(() =>
        supabase.rpc(
          "informar_nota_lote" as never,
          {
            p_lote_id: dados.loteId,
            p_nota: dados.nota.trim(),
            ...(dados.mesmaMercadoria === undefined
              ? {}
              : { p_mesma_mercadoria: dados.mesmaMercadoria }),
          } as never
        )
      );
      if (error) falhar(error);
    },
    onSuccess: () => {
      atualizarListas();
      toast({ title: t("chegada.notaSalva") });
    },
    onError: avisarErro,
  });

  /** Completa a conferência cuja contagem foi salva e não chegou ao estoque. */
  const lancarNoEstoque = useMutation({
    mutationFn: async ({ lote, codigo }: { lote: LoteDeChegada; codigo: string }) => {
      const { data: posicao, error: erroPosicao } = await supabase
        .from("posicoes_estoque")
        .select("id")
        .eq("codigo", codigo)
        .maybeSingle();
      if (erroPosicao) throw new Error(erroPosicao.message);
      if (!posicao) throw new Error(t("chegada.posicaoInexistente"));
      const { error } = await supabase.rpc("concluir_conferencia_lote", {
        p_lote_id: lote.id,
        p_quantidade: lote.quantidade_conferida ?? 0,
        p_posicao_id: posicao.id,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      atualizarListas();
      toast({ title: t("chegada.lancado") });
    },
    onError: avisarErro,
  });

  /** O administrador devolve ao lote importado as peças confirmadas por engano como da compra. */
  const reabrirNota = useMutation({
    mutationFn: async ({ loteId, motivo }: { loteId: string; motivo: string }) => {
      const { error } = await supabase.rpc(
        "reabrir_nota_importada" as never,
        { p_lote_id: loteId, p_motivo: motivo } as never
      );
      if (error) falhar(error);
    },
    onSuccess: () => {
      atualizarListas();
      toast({ title: t("chegada.notaReaberta") });
    },
    onError: avisarErro,
  });

  return { registrar, informarNota, lancarNoEstoque, reabrirNota };
}
