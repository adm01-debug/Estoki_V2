import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { mensagemDeErro } from "@/lib/erroPermissao";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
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
  /** O supervisor confirmou que a nota já importada é esta mesma mercadoria. */
  mesmaMercadoria?: boolean;
}

export interface NotaImportada {
  lote: string;
  fornecedor: string | null;
  nota: string;
  quantidade: number;
}

/** A nota já foi importada e criou outro lote: a janela mostra as duas em vez de só avisar. */
export class NotaJaImportada extends Error {
  readonly importada: NotaImportada;

  constructor(mensagem: string, detalhe: string) {
    super(mensagem);
    this.importada = JSON.parse(detalhe) as NotaImportada;
  }
}

interface ChegadaResposta {
  status: string;
  lote_resto_numero?: string | null;
  sem_nota: boolean;
}

export function useRegistrarChegada() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  const atualizarListas = () => {
    void queryClient.invalidateQueries({ queryKey: ["recebimentos"] });
    void queryClient.invalidateQueries({ queryKey: ["kanban-lotes"] });
  };
  const avisarErro = (erro: unknown) =>
    toast({ title: mensagemDeErro(erro, t("chegada.registrar")), variant: "destructive" });

  const registrar = useMutation({
    mutationFn: async (dados: ChegadaInput) => {
      const { data, error } = await supabase.rpc(
        "registrar_chegada_lote" as never,
        {
          p_lote_id: dados.loteId,
          p_quantidade: dados.quantidade,
          p_volumes: dados.volumes,
          p_nota: dados.nota.trim() || null,
          p_resto_vem: dados.restoVem,
          p_observacao: dados.observacao.trim() || null,
          p_avaria: dados.avaria,
          ...(dados.mesmaMercadoria ? { p_mesma_mercadoria: true } : {}),
        } as never
      );
      if (error?.code === "23505" && error.details?.startsWith("{")) {
        throw new NotaJaImportada(error.message, error.details);
      }
      if (error) throw new Error(error.message);
      return data as unknown as ChegadaResposta;
    },
    onSuccess: (resposta) => {
      atualizarListas();
      const avisos = [
        resposta.lote_resto_numero &&
          t("chegada.restoAguardando", { lote: resposta.lote_resto_numero }),
        resposta.sem_nota && resposta.status === "recebido" && t("chegada.notaPendente"),
      ].filter(Boolean);
      toast({
        title: t(resposta.status === "recebido" ? "chegada.sucesso" : "chegada.sucessoNaoVem"),
        description: avisos.join(" ") || undefined,
      });
    },
    onError: (erro) => {
      if (!(erro instanceof NotaJaImportada)) avisarErro(erro);
    },
  });

  const informarNota = useMutation({
    mutationFn: async ({ loteId, nota }: { loteId: string; nota: string }) => {
      const resultado = await supabase
        .from("lotes")
        .update({ nf_entrada: nota.trim() })
        .eq("id", loteId)
        .is("nf_entrada", null)
        .select("id");
      exigirLinhaAfetada(resultado, t("chegada.informarNota"));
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

  return { registrar, informarNota, lancarNoEstoque };
}
