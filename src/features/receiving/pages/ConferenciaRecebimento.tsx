import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Check,
  AlertTriangle,
  Package,
  Loader2,
  QrCode,
  TrendingUp,
  History,
  BarChart3,
  Filter,
  Download,
  Info,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { logger } from "@/utils/logger";
import { mensagemDeErro } from "@/lib/erroPermissao";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useBalanca } from "@/hooks/useBalanca";
import { useRecebimentos } from "../hooks/useRecebimentos";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { BalancaCard } from "@/components/conferencia/BalancaCard";
import { ConferenciaForm } from "@/components/conferencia/ConferenciaForm";
import { statusConfig } from "@/components/conferencia/conferenciaHelpers";
import { PersistentStepper } from "@/components/molecules/navigation/PersistentStepper";
import { LeaveGuard } from "@/components/common/LeaveGuard";
import { ProximoItemFila } from "@/components/common/ProximoItemFila";
import { RetomarRascunhoBanner } from "@/components/common/RetomarRascunhoBanner";
import { ResumoRevisaoConferencia } from "../components/ResumoRevisaoConferencia";
import { AssinaturaConferenciaDialog } from "@/components/conferencia/AssinaturaConferenciaDialog";
import { useDraft } from "@/hooks/useDraft";
import { flowFinish, flowStart, flowStep } from "@/lib/flowTelemetry";
import { Recebimento, TipoEmbalagem, VolumeData } from "@/components/conferencia/types";

// Codigos de erro de "funcao nao existe" no PostgREST/Postgres: enquanto a migration que cria a
// RPC de conferencia nao chegou no ambiente, a tela usa o caminho antigo (ver handleSalvar).
const RPC_CONFERENCIA_AUSENTE = new Set(["PGRST202", "42883"]);
import { Mic, MicOff, Printer } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BarcodeScanner } from "@/components/scanner/BarcodeScanner";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";

export default function ConferenciaRecebimento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { recebimentos, isLoading } = useRecebimentos();
  const balanca = useBalanca();

  const [recebimento, setRecebimento] = useState<Recebimento | null>(null);
  const [quantidadeConferida, setQuantidadeConferida] = useState(0);
  const [pesoConferido, setPesoConferido] = useState(0);
  const [tipoEmbalagem, setTipoEmbalagem] = useState<TipoEmbalagem>("original");
  const [observacoes, setObservacoes] = useState("");
  const [salvando, setSalvando] = useState(false);
  // U-017: a etapa de validacao vive em `?etapa=`. Antes `itemScanned`/`locationScanned` eram
  // estado local, entao recarregar a pagina no meio da conferencia devolvia o operador ao scan.
  const etapaInicial = Number.parseInt(searchParams.get("etapa") ?? "", 10);
  const validacaoFeita = Number.isFinite(etapaInicial) && etapaInicial >= 1;
  const [itemScanned, setItemScanned] = useState(validacaoFeita);
  const [locationScanned, setLocationScanned] = useState(validacaoFeita);
  const [posicaoDestinoId, setPosicaoDestinoId] = useState<string | null>(null);
  const [volumes, setVolumes] = useState<VolumeData[]>([]);
  // F344: o botao de scan so virava um booleano. Agora abre o leitor real e o codigo lido
  // e comparado com o SKU/EAN do produto do lote e com o codigo da posicao.
  const [scannerAlvo, setScannerAlvo] = useState<"produto" | "posicao" | null>(null);
  const [codigoProdutoLido, setCodigoProdutoLido] = useState<string | null>(null);
  const [codigoPosicaoLido, setCodigoPosicaoLido] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [concluida, setConcluida] = useState(false);

  const quantidadeEsperada = recebimento?.quantidade_pedida || recebimento?.quantidade_inicial || 0;

  // E-128: um lote só carrega volumes uma vez — refetch da lista não pode zerar a contagem.
  const volumesCarregadosDe = useRef<string | null>(null);
  useEffect(() => {
    if (!recebimento) return;
    if (volumesCarregadosDe.current === recebimento.id) return;
    volumesCarregadosDe.current = recebimento.id;
    // E-128: a quantidade de volumes é uma informação física (NF-e/romaneio/contagem do
    // operador), não uma divisão da quantidade esperada por 100. Se o lote já guardou os
    // volumes conferidos, retoma deles; senão começa com um volume sem esperado declarado.
    const guardados = (recebimento as { volumes_conferencia?: unknown }).volumes_conferencia;
    if (Array.isArray(guardados) && guardados.length > 0) {
      setVolumes(guardados as VolumeData[]);
      return;
    }
    setVolumes([
      {
        id: 1,
        numero: "01",
        qtdEsperada: null,
        qtdContada: null,
        conferido: false,
      },
    ]);
  }, [recebimento]);

  // E-128: quem declara o número de volumes é o operador (o que chegou de fato). Aumentar a
  // lista preserva os volumes já contados; diminuir descarta os que sobraram.
  const handleNumeroVolumes = (novoTotal: number) => {
    setHasChanges(true);
    setVolumes((prev) => {
      const total = Math.min(200, Math.max(1, Math.trunc(novoTotal) || 1));
      return Array.from({ length: total }, (_, i) => {
        const existente = prev[i];
        const id = i + 1;
        const numero = String(id).padStart(2, "0");
        return existente
          ? { ...existente, id, numero }
          : { id, numero, qtdEsperada: null, qtdContada: null, conferido: false };
      });
    });
  };

  const handleVolumeChange = (volumeId: number, qtdContada: number) => {
    setHasChanges(true);
    setVolumes((prev) => prev.map((v) => (v.id === volumeId ? { ...v, qtdContada } : v)));
  };

  const handleVolumeConfirm = (volumeId: number) => {
    setVolumes((prev) =>
      prev.map((v) =>
        v.id === volumeId ? { ...v, conferido: true, integridade: v.integridade || "ok" } : v
      )
    );
    setVolumes((prevVolumes) => {
      const updatedVolumes = prevVolumes.map((v) =>
        v.id === volumeId ? { ...v, conferido: true, integridade: v.integridade || "ok" } : v
      );
      const total = updatedVolumes.reduce(
        (acc, v) => acc + (v.conferido ? v.qtdContada || 0 : 0),
        0
      );
      setQuantidadeConferida(total);
      return updatedVolumes;
    });
  };

  const handleVolumeIntegrityChange = (
    volumeId: number,
    integridade: "ok" | "avaiado" | "critico"
  ) => {
    setHasChanges(true);
    setVolumes((prev) => prev.map((v) => (v.id === volumeId ? { ...v, integridade } : v)));
  };

  // F724: o handoff era so estado React. Agora grava os volumes no lote e cria o evento em
  // `eventos_triagem`, que e a fila que a triagem le.
  const handleVolumeHandoff = async (volumeId: number) => {
    setHasChanges(true);
    const volumesAtualizados = volumes.map((v) =>
      v.id === volumeId
        ? {
            ...v,
            handoffConfirmado: true,
            timestampHandoff: v.timestampHandoff ?? new Date().toISOString(),
          }
        : v
    );
    setVolumes(volumesAtualizados);

    const volume = volumesAtualizados.find((v) => v.id === volumeId);
    if (!id) return;

    const resultadoVolumes = await supabase
      .from("lotes")
      // Coluna criada na migration F724; o tipo gerado do banco so a conhece depois de aplicada.
      .update({ volumes_conferencia: volumesAtualizados } as never)
      .eq("id", id)
      .select("id");
    try {
      exigirLinhaAfetada(resultadoVolumes, "gravar o handoff do volume");
    } catch (erro) {
      toast({
        title: "Handoff não gravado",
        description: erro instanceof Error ? erro.message : "Erro ao gravar o handoff",
        variant: "destructive",
      });
      return;
    }

    const { error: erroEvento } = await supabase.from("eventos_triagem").insert({
      lote_id: id,
      produto_id: recebimento?.produto_id ?? null,
      observacoes: `Volume ${volumeId} liberado da conferência (${volume?.qtdContada ?? 0} un., integridade ${volume?.integridade ?? "ok"}).`,
    });
    if (erroEvento) {
      toast({
        title: "Evento de triagem não criado",
        description: erroEvento.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Volume Liberado",
      description: `Volume ${volumeId} encaminhado para triagem.`,
    });
  };

  useEffect(() => {
    if (id && recebimentos && recebimentos.length > 0) {
      const rec = recebimentos.find((r) => r.id === id);
      if (rec) {
        setRecebimento(rec as unknown as Recebimento);
        // F132: ao reabrir a conferencia, o campo parte da contagem ja registrada. Cair para
        // `quantidade_atual` so quando ainda nao houve conferencia evita mostrar o saldo
        // remanescente como se fosse a contagem.
        setQuantidadeConferida(rec.quantidade_conferida ?? rec.quantidade_atual ?? 0);
        setObservacoes(rec.observacoes_conferencia || "");
      }
    }
  }, [id, recebimentos]);

  const confirmarCodigoProduto = useCallback(
    async (codigo: string) => {
      const lido = codigo.trim();
      if (!lido || !recebimento?.produto_id) {
        toast({
          title: "Não foi possível validar",
          description: "Lote sem produto vinculado para conferência.",
          variant: "destructive",
        });
        return;
      }

      const { data: produto, error } = await supabase
        .from("produtos")
        .select("sku, barcode")
        .eq("id", recebimento.produto_id)
        .maybeSingle();

      if (error || !produto) {
        toast({
          title: "Não foi possível validar",
          description: "Produto do lote não encontrado. Verifique a conexão e tente de novo.",
          variant: "destructive",
        });
        return;
      }

      const esperados = [produto.sku, produto.barcode]
        .filter((v): v is string => Boolean(v))
        .map((v) => v.trim().toUpperCase());
      if (!esperados.length) {
        setCodigoProdutoLido(lido);
        setItemScanned(true);
        toast({
          title: "Item Validado",
          description: "Produto sem SKU/EAN cadastrado: código registrado na conferência.",
        });
        return;
      }

      if (!esperados.includes(lido.toUpperCase())) {
        toast({
          title: "Código não corresponde ao produto",
          description: `Lido "${lido}", esperado ${esperados.join(" ou ")}.`,
          variant: "destructive",
        });
        return;
      }

      setCodigoProdutoLido(lido);
      setItemScanned(true);
      toast({ title: "Item Validado", description: "Código do produto conferido com sucesso." });
    },
    [recebimento?.produto_id, toast]
  );

  const confirmarCodigoPosicao = useCallback(
    async (codigo: string) => {
      const lido = codigo.trim();
      if (!lido) return;

      const { data: posicao, error } = await supabase
        .from("posicoes_estoque")
        .select("id, codigo, status, warehouse_id")
        .eq("codigo", lido)
        .maybeSingle();

      if (error || !posicao) {
        toast({
          title: "Posição não encontrada",
          description: `Nenhuma posição com o código "${lido}".`,
          variant: "destructive",
        });
        return;
      }

      // O banco recusa ao salvar, quando a contagem ja foi gravada: avisa na leitura.
      if (recebimento?.warehouse_id && posicao.warehouse_id !== recebimento.warehouse_id) {
        toast({
          title: t("chegada.posicaoOutraFilial", { codigo: posicao.codigo }),
          variant: "destructive",
        });
        return;
      }

      if (posicao.status !== "livre" && posicao.status !== "ocupado") {
        toast({
          title: "Posição indisponível",
          description: `A posição ${posicao.codigo} está ${posicao.status}.`,
          variant: "destructive",
        });
        return;
      }

      setCodigoPosicaoLido(lido);
      setPosicaoDestinoId(posicao.id);
      setLocationScanned(true);
      toast({
        title: "Local Validado",
        description: `Posição de destino ${posicao.codigo} confirmada.`,
      });
    },
    [recebimento?.warehouse_id, t, toast]
  );

  const handleSalvar = async () => {
    if (!recebimento || !id) return;

    if (!itemScanned) {
      toast({
        title: "Item não validado",
        description: "É necessário escanear o produto para garantir a acuracidade.",
        variant: "destructive",
      });
      return;
    }

    if (!locationScanned) {
      toast({
        title: "Local não validado",
        description: "Escaneie a etiqueta da posição de triagem/estoque.",
        variant: "destructive",
      });
      return;
    }

    setSalvando(true);
    try {
      const novoStatus = quantidadeConferida === quantidadeEsperada ? "conferido" : "divergencia";
      // F136: quem conferiu. A coluna `conferido_por` existia e ficava sempre nula — sem isso a
      // conferencia nao tinha autor, e contestar divergencia com o fornecedor nao tinha de quem cobrar.
      const {
        data: { user: usuarioConferente },
      } = await supabase.auth.getUser();
      // Lock otimista: sem .eq("version") duas conferencias simultaneas sobrescreviam uma a
      // outra, e um UPDATE barrado pela RLS voltava "sucesso" com 0 linhas.
      const resultadoLote = await supabase
        .from("lotes")
        .update({
          // F132: a contagem do conferente vai para `quantidade_conferida`, nao para
          // `quantidade_atual` — este ultimo e o saldo do lote, debitado pelo picking. Gravar
          // a contagem nele devolvia ao saldo o que ja tinha sido consumido.
          quantidade_conferida: quantidadeConferida,
          // Prova de que o produto e a posicao foram lidos de verdade, nao apenas sinalizados.
          observacoes_conferencia: [
            observacoes,
            codigoProdutoLido && `Scan produto: ${codigoProdutoLido}`,
            codigoPosicaoLido && `Scan posicao: ${codigoPosicaoLido}`,
          ]
            .filter(Boolean)
            .join(" | "),
          status: novoStatus,
          data_conferencia: new Date().toISOString(),
          // F136: peso pesado na balanca e embalagem usada. Ficavam so no estado do React e
          // sumiam ao recarregar a pagina; sao a prova da conferencia para o fornecedor.
          peso_conferido_kg: pesoConferido > 0 ? pesoConferido : null,
          tipo_embalagem: tipoEmbalagem || null,
          conferido_por: usuarioConferente?.id ?? null,
          conferencia_contexto: {
            quantidade_esperada: quantidadeEsperada,
            quantidade_conferida: quantidadeConferida,
            peso_conferido_kg: pesoConferido > 0 ? pesoConferido : null,
            tipo_embalagem: tipoEmbalagem || null,
            volumes_com_avaria: volumes.filter(
              (v) => v.integridade === "avaiado" || v.integridade === "critico"
            ).length,
            volumes_conferidos: volumes.filter((v) => v.conferido).length,
          },
          // F724: volumes conferidos (quantidade + integridade) ficam no lote, nao so na tela.
          volumes_conferencia: volumes.map((v) => ({
            id: v.id,
            numero: v.numero,
            qtdEsperada: v.qtdEsperada,
            qtdContada: v.qtdContada,
            conferido: v.conferido,
            integridade: v.integridade ?? null,
            handoffConfirmado: v.handoffConfirmado ?? false,
            timestampHandoff: v.timestampHandoff ?? null,
          })),
        } as never)
        .eq("id", id)
        .eq("version", recebimento.version)
        // Guarda de TRANSICAO (etapa 058), alem do lock de versao: lote ja conferido, bloqueado
        // ou descartado nao volta para conferido/divergencia. O `.in` faz o UPDATE afetar 0
        // linhas nesse caso, e `exigirLinhaAfetada` transforma isso em erro na tela em vez de
        // reescrever silenciosamente um lote fechado.
        .in("status", ["recebido", "em_conferencia"])
        .select("id");

      exigirLinhaAfetada(resultadoLote, "salvar a conferencia");

      // etapa 106: elo de rastreabilidade da conferencia na timeline do lote. Mesmas colunas
      // que `move_stock` usa para gravar em rastreamento_historico; falha aqui e so aviso,
      // o dado primario (acima, em `lotes`) ja foi salvo.
      try {
        const volumesComAvaria = volumes.filter(
          (v) => v.integridade === "avaiado" || v.integridade === "critico"
        );
        const volumesComFalta = volumes.filter(
          (v) => v.conferido && v.qtdEsperada !== null && v.qtdEsperada > (v.qtdContada ?? 0)
        );
        const descricaoEvento = [
          `Conferencia: ${quantidadeConferida}/${quantidadeEsperada} un`,
          volumesComAvaria.length > 0 &&
            `avaria nos volumes ${volumesComAvaria.map((v) => v.numero).join(", ")}`,
          volumesComFalta.length > 0 &&
            `falta nos volumes ${volumesComFalta.map((v) => v.numero).join(", ")}`,
        ]
          .filter(Boolean)
          .join(" | ");

        const {
          data: { user },
        } = await supabase.auth.getUser();
        const { error: erroRastreamento } = await supabase.from("rastreamento_historico").insert({
          tipo_evento: "conferencia",
          produto_id: recebimento.produto_id,
          lote_id: id,
          quantidade: quantidadeConferida,
          localizacao: codigoPosicaoLido,
          descricao: descricaoEvento,
          operador_id: user?.id ?? null,
        });
        if (erroRastreamento) {
          console.error(
            "Falha ao registrar evento de conferencia em rastreamento_historico",
            erroRastreamento
          );
        }
      } catch (erroRastreamento) {
        console.error(
          "Falha ao registrar evento de conferencia em rastreamento_historico",
          erroRastreamento
        );
      }

      // F291 (2/2): a conferencia move o saldo para a posicao de destino numa unica transacao
      // (`concluir_conferencia_lote`). Antes eram dois passos independentes e o upsert da F026
      // GRAVAVA `quantidade = quantidadeConferida` em vez de somar: uma recontagem (100 -> 94)
      // trocava o saldo em vez de baixar a falta, e lote vindo da importacao de NF-e, que e criado
      // com saldo 0, ficava com estoque zero no sistema e cheio no chao de fabrica.
      //
      // O UPDATE direto acima continua valido como registro do lote: a RPC regrava
      // quantidade_atual/status a partir do mesmo numero, entao roda depois dele sem conflito.
      //
      // Compatibilidade de deploy: enquanto a RPC nao existe no ambiente (migration aplicada
      // depois da tela), cai no caminho antigo e a conferencia continua salvando.
      if (recebimento?.produto_id) {
        // `try` porque a chamada pode nao existir no cliente (versao antiga da tela/ambiente) e
        // isso lanca em vez de devolver `error`. Em qualquer um dos dois casos mantem o recebimento.
        // `try` porque a chamada pode nem existir no cliente (ambiente antigo) e isso lanca em vez
        // de devolver `error`. No cliente novo a funcao existe e sempre devolve `error`.
        let rpcAusente = false;
        let erroRpc: { code?: string; message?: string } | null = null;
        try {
          const { error } = await supabase.rpc("concluir_conferencia_lote", {
            p_lote_id: id,
            p_quantidade: quantidadeConferida,
            p_posicao_id: posicaoDestinoId,
          });
          erroRpc = error;
        } catch {
          rpcAusente = true;
        }

        if (erroRpc) {
          // 42883 = funcao inexistente: falta aplicar a migration. So nesse caso (ou no cliente sem
          // `rpc`) a tela cai no caminho antigo; qualquer outro erro e real e precisa aparecer.
          if (!RPC_CONFERENCIA_AUSENTE.has(erroRpc.code ?? "")) throw erroRpc;
          rpcAusente = true;
        }

        if (rpcAusente) {
          logger.warn("concluir_conferencia_lote ausente; usando o upsert antigo");
          // A posicao de destino pode nao ter sido bipada. Antes o upsert era pulado e o saldo sumia;
          // agora cai na posicao padrao de entrada para o estoque nao ficar invisivel.
          let posicaoId = posicaoDestinoId;
          if (!posicaoId && quantidadeConferida > 0) {
            const { data: padrao } = await supabase
              .from("posicoes_estoque")
              .select("id")
              .eq("status", "livre")
              .order("codigo")
              .limit(1)
              .maybeSingle();
            posicaoId = padrao?.id ?? null;
          }
          if (posicaoId && quantidadeConferida > 0) {
            const { error: upsertError } = await supabase.from("estoque_posicao").upsert(
              {
                produto_id: recebimento.produto_id,
                posicao_id: posicaoId,
                lote_id: id,
                quantidade: quantidadeConferida,
                data_entrada: new Date().toISOString(),
              },
              { onConflict: "posicao_id,produto_id,lote_id" }
            );
            if (upsertError) throw upsertError;
          }
        }
      }

      setHasChanges(false);
      // U-128: gravado no banco, o rascunho local nao serve mais.
      rascunho.descartar();
      flowFinish("conferencia", id, novoStatus);
      // U-008/U-138: em vez de voltar direto para a lista (sem `replace`, o que deixava o
      // Voltar do navegador reabrir a conferencia ja salva), oferece o proximo lote da fila.
      setConcluida(true);
      if (!proximoRecebimento) navigate("/recebimento", { replace: true });
    } catch (erro) {
      toast({
        title: "Erro ao salvar",
        description: mensagemDeErro(erro, "salvar a conferencia"),
        variant: "destructive",
      });
    } finally {
      setSalvando(false);
    }
  };

  const {
    transcript,
    isListening,
    start: iniciarVoz,
    stop: pararVoz,
    isSupported: vozSuportada,
  } = useSpeechRecognition();

  // F344: o "reconhecimento" era um setTimeout que inventava "50 unidades". Agora usa a Web
  // Speech API de verdade: a quantidade dita (numero ou palavra) preenche o proximo volume
  // pendente. Sem suporte no navegador o botao nao aparece.
  const numeroDitado = useMemo(() => {
    const texto = transcript
      .toLowerCase()
      .replace(/\b(adicionar|somar|contar|conferir|volume|caixa|unidades?)\b/g, " ")
      .trim();
    const digitos = texto.match(/\d+/);
    if (digitos) return Number(digitos[0]);
    const palavras: Record<string, number> = {
      zero: 0,
      um: 1,
      uma: 1,
      dois: 2,
      duas: 2,
      tres: 3,
      quatro: 4,
      cinco: 5,
      seis: 6,
      sete: 7,
      oito: 8,
      nove: 9,
      dez: 10,
      onze: 11,
      doze: 12,
      treze: 13,
      quatorze: 14,
      catorze: 14,
      quinze: 15,
      dezesseis: 16,
      dezessete: 17,
      dezoito: 18,
      dezenove: 19,
      vinte: 20,
      trinta: 30,
      quarenta: 40,
      cinquenta: 50,
      sessenta: 60,
      setenta: 70,
      oitenta: 80,
      noventa: 90,
      cem: 100,
      cento: 100,
    };
    const achado = texto.split(/\s+/).find((t) => palavras[t] !== undefined);
    return achado ? palavras[achado] : null;
  }, [transcript]);

  useEffect(() => {
    if (!isListening || numeroDitado === null) return;
    const alvo = volumes.find((v) => !v.conferido);
    if (!alvo) {
      pararVoz();
      return;
    }
    pararVoz();
    handleVolumeChange(alvo.id, numeroDitado);
    toast({
      title: "Quantidade reconhecida",
      description: `Volume ${alvo.numero}: ${numeroDitado} unidade(s).`,
    });
    // handleVolumeChange e estavel o bastante: volumes e lidos a cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript, isListening, numeroDitado, pararVoz]);

  const toggleVoice = () => {
    if (!isListening) {
      iniciarVoz();
      toast({
        title: "Comando de Voz Ativado",
        description: "Diga a quantidade do volume (ex: 'Dez')",
      });
    } else {
      pararVoz();
    }
  };

  const progresso = quantidadeEsperada > 0 ? (quantidadeConferida / quantidadeEsperada) * 100 : 0;
  const temDivergencia = quantidadeConferida !== quantidadeEsperada && quantidadeConferida > 0;

  const currentStep = useMemo(() => {
    if (!itemScanned || !locationScanned) return 0;
    const allVolumesConferidos = volumes.every((v) => v.conferido);
    const allHandoffs = volumes.every((v) => v.handoffConfirmado);
    if (!allVolumesConferidos) return 1;
    if (!allHandoffs) return 2;
    return 3;
  }, [itemScanned, locationScanned, volumes]);

  // F135: antes o alerta vermelho pulsava para qualquer volume ainda não marcado — ou seja, desde o
  // primeiro render o operador era avisado de "inconsistência" sem nenhuma ter sido registrada.
  // Inconsistência só existe para volume que já foi conferido e saiu crítico.
  const volumesCriticos = useMemo(() => {
    return volumes.filter((v) => v.conferido && v.integridade === "critico").length;
  }, [volumes]);

  const volumesNaoConferidos = useMemo(() => volumes.filter((v) => !v.conferido).length, [volumes]);

  const steps = [
    { id: 1, label: "Validação", description: "Escanear item e local" },
    { id: 2, label: "Conferência", description: "Conferir volumes e integridade" },
    { id: 3, label: "Handoff", description: "Liberar para Triagem" },
    { id: 4, label: "Finalização", description: "Confirmar dados" },
  ];

  // U-017: espelha a etapa derivada na URL, para o recarregamento cair na mesma fase.
  useEffect(() => {
    if (searchParams.get("etapa") === String(currentStep)) return;
    setSearchParams(
      (atual) => {
        const params = new URLSearchParams(atual);
        params.set("etapa", String(currentStep));
        return params;
      },
      { replace: true, preventScrollReset: true }
    );
  }, [currentStep, searchParams, setSearchParams]);

  // U-166: inicio e cada etapa do fluxo de conferencia.
  useEffect(() => {
    if (id) flowStart("conferencia", id);
  }, [id]);

  useEffect(() => {
    if (!id) return;
    flowStep("conferencia", currentStep, steps[currentStep]?.label ?? String(currentStep));
    // `steps` e literal reconstruido a cada render; depender dele reemitiria o evento sem troca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, id]);

  // U-128: rascunho local da conferencia (quantidade, peso, embalagem, volumes, observacoes).
  const dadosRascunho = useMemo(
    () => ({ quantidadeConferida, pesoConferido, tipoEmbalagem, observacoes, volumes }),
    [quantidadeConferida, pesoConferido, tipoEmbalagem, observacoes, volumes]
  );

  const rascunho = useDraft(id ? `conferencia:${id}` : null, dadosRascunho);

  const aplicarRascunho = useCallback(() => {
    const dados = rascunho.rascunhoSalvo?.dados;
    if (!dados) return;
    setQuantidadeConferida(dados.quantidadeConferida ?? 0);
    setPesoConferido(dados.pesoConferido ?? 0);
    setTipoEmbalagem(dados.tipoEmbalagem ?? "original");
    setObservacoes(dados.observacoes ?? "");
    if (Array.isArray(dados.volumes) && dados.volumes.length > 0) setVolumes(dados.volumes);
    setHasChanges(true);
    rascunho.ignorarRascunho();
  }, [rascunho]);

  // U-138: proximo lote da fila = proximo recebimento que ainda pede conferencia.
  const proximoRecebimento = useMemo(
    () =>
      (recebimentos as unknown as Recebimento[] | undefined)?.find(
        (candidato) =>
          candidato.id !== id &&
          ["recebido", "em_conferencia", "divergencia"].includes(candidato.status)
      ) ?? null,
    [recebimentos, id]
  );

  if (isLoading) {
    return (
      <AppLayout title="Conferência" showBack>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!recebimento) {
    return (
      <AppLayout title="Conferência" showBack>
        <div className="p-4 text-center">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-warning" />
          <h2 className="text-xl font-bold">Recebimento não encontrado</h2>
          <Button onClick={() => navigate("/recebimento")} className="mt-4">
            Voltar
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Conferência de Recebimento" showBack>
      <LeaveGuard hasChanges={hasChanges && !concluida} />
      <PersistentStepper steps={steps} currentStep={currentStep} />
      <div className="mx-auto mt-4 max-w-4xl space-y-6 p-4">
        {rascunho.rascunhoSalvo && !concluida && (
          <RetomarRascunhoBanner
            salvoEm={rascunho.rascunhoSalvo.salvoEm}
            onRetomar={aplicarRascunho}
            onDescartar={rascunho.descartar}
          />
        )}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Package className="h-5 w-5" />
              Lote: {recebimento.numero_lote}
            </h2>
            <p className="text-muted-foreground">{recebimento.fornecedor}</p>
          </div>
          <div className="flex items-center gap-2">
            {vozSuportada && (
              <Button
                aria-label={isListening ? "Desativar comando de voz" : "Ativar comando de voz"}
                variant={isListening ? "default" : "outline"}
                size="icon"
                onClick={toggleVoice}
                className={isListening ? "animate-pulse" : ""}
              >
                {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
            )}
            <Badge className={statusConfig[recebimento.status]?.color || "bg-muted"}>
              {statusConfig[recebimento.status]?.label || recebimento.status}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <BalancaCard onPesoCapturado={setPesoConferido} balanca={balanca} />
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <QrCode className="h-4 w-4" />
                Validação de Fluxo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  variant={itemScanned ? "secondary" : "outline"}
                  className={cn(
                    "h-12 justify-between px-4 transition-all",
                    itemScanned && "border-success/40 bg-success/20 text-success"
                  )}
                  onClick={() => setScannerAlvo("produto")}
                >
                  <div className="flex items-center gap-2">
                    <QrCode className="h-5 w-5" />
                    <span className="font-bold">Escanear Produto (SKU/EAN)</span>
                  </div>
                  {itemScanned && <Check className="h-5 w-5 animate-in zoom-in" />}
                </Button>
                <Button
                  variant={locationScanned ? "secondary" : "outline"}
                  className={cn(
                    "h-12 justify-between px-4 transition-all",
                    locationScanned && "border-success/40 bg-success/20 text-success"
                  )}
                  onClick={() => setScannerAlvo("posicao")}
                >
                  <div className="flex items-center gap-2">
                    <QrCode className="h-5 w-5" />
                    <span className="font-bold">Escanear Endereço/Posição</span>
                  </div>
                  {locationScanned && <Check className="h-5 w-5 animate-in zoom-in" />}
                </Button>
              </div>
              <p className="text-[10px] leading-tight font-medium text-muted-foreground">
                <Info className="mr-1 inline h-3 w-3" />A validação física é obrigatória para evitar
                erros de troca de mercadoria ou endereçamento indevido no WMS.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4">
          <div>
            <p className="text-sm text-muted-foreground">Produto</p>
            <p className="font-medium">{recebimento.produto_nome || recebimento.produto_id}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Quantidade Esperada</p>
            <p className="font-medium">{quantidadeEsperada} unidades</p>
          </div>
          {recebimento.pedido_compra && (
            <div>
              <p className="text-sm text-muted-foreground">Pedido de Compra</p>
              <p className="font-medium">{recebimento.pedido_compra}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">Data Prevista</p>
            <p className="font-medium">{recebimento.previsao_chegada || "Não informada"}</p>
          </div>
        </div>

        <div className="space-y-2">
          {volumesCriticos > 0 && (
            <div className="flex animate-pulse items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
              <div>
                <p className="text-sm font-black tracking-tighter text-destructive uppercase">
                  Atenção: Inconsistência Detectada
                </p>
                <p className="text-xs font-medium text-destructive/80">
                  {`${volumesCriticos} volume(s) marcados com avaria crítica. `}
                  {volumesNaoConferidos > 0 &&
                    `${volumesNaoConferidos} volume(s) ainda sem conferência.`}
                </p>
              </div>
            </div>
          )}
        </div>

        <ConferenciaForm
          volumes={volumes}
          quantidadeConferida={quantidadeConferida}
          setQuantidadeConferida={setQuantidadeConferida}
          pesoConferido={pesoConferido}
          setPesoConferido={setPesoConferido}
          tipoEmbalagem={tipoEmbalagem}
          setTipoEmbalagem={setTipoEmbalagem}
          observacoes={observacoes}
          setObservacoes={setObservacoes}
          quantidadeEsperada={quantidadeEsperada}
          onNumeroVolumesChange={handleNumeroVolumes}
          handleVolumeChange={handleVolumeChange}
          handleVolumeConfirm={handleVolumeConfirm}
          handleVolumeIntegrityChange={handleVolumeIntegrityChange}
          handleVolumeHandoff={handleVolumeHandoff}
          balancaConectada={balanca.conectada}
          leituraBalanca={balanca.leitura}
        />

        {/* U-139: recapitula o que vai ser gravado, com o delta contra o esperado, antes do submit. */}
        {!concluida && (
          <ResumoRevisaoConferencia
            quantidadeConferida={quantidadeConferida}
            quantidadeEsperada={quantidadeEsperada}
            pesoConferido={pesoConferido}
            // `lotes` nao guarda peso esperado (ver `Recebimento` em conferencia/types.ts:15-37),
            // logo o delta de peso fica em branco em vez de comparar com um numero inventado.
            pesoEsperado={null}
            tipoEmbalagem={tipoEmbalagem}
            volumesConferidos={volumes.filter((volume) => volume.conferido).length}
            volumesTotal={volumes.length}
          />
        )}

        <Dialog
          open={scannerAlvo !== null}
          onOpenChange={(aberto) => !aberto && setScannerAlvo(null)}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {scannerAlvo === "produto" ? "Escanear Produto" : "Escanear Posição"}
              </DialogTitle>
              <DialogDescription>
                {scannerAlvo === "produto"
                  ? "Aponte para o código SKU/EAN do produto do lote."
                  : "Aponte para a etiqueta da posição de destino."}
              </DialogDescription>
            </DialogHeader>
            {scannerAlvo === "produto" ? (
              <BarcodeScanner
                autoStart
                onScan={(codigo) => {
                  setScannerAlvo(null);
                  void confirmarCodigoProduto(codigo);
                }}
              />
            ) : (
              <BarcodeScanner
                autoStart
                onScan={(codigo) => {
                  setScannerAlvo(null);
                  void confirmarCodigoPosicao(codigo);
                }}
              />
            )}
          </DialogContent>
        </Dialog>

        {concluida ? (
          <ProximoItemFila
            className="pt-4"
            descricaoProximo={
              proximoRecebimento ? (proximoRecebimento.numero_lote ?? proximoRecebimento.id) : null
            }
            onProximo={() =>
              proximoRecebimento &&
              navigate(`/recebimento/conferencia/${proximoRecebimento.id}`, { replace: true })
            }
            onVoltarLista={() => navigate("/recebimento", { replace: true })}
          />
        ) : (
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => navigate("/recebimento")} className="flex-1">
              Cancelar
            </Button>
            <AssinaturaConferenciaDialog recebimentoId={id ?? ""} />
            <Button
              onClick={handleSalvar}
              disabled={salvando || quantidadeConferida === 0}
              className="flex-1"
            >
              {salvando ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              {temDivergencia ? "Registrar Divergência" : "Confirmar Conferência"}
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
