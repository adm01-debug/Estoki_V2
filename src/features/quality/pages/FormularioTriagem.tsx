import { eventosPlugin } from "@/plugins/host/eventos";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ImagePlus,
  AlertCircle,
  Calculator,
  Target,
  ChevronRight,
  Sparkles,
  Trophy,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useConfirmation } from "@/components/ui/confirmation-dialog";
import { supabase } from "@/integrations/supabase/client";
import { invokeFn } from "@/lib/edge/invoke";
import { logger } from "@/utils/logger";
import { useAuth } from "@/contexts/AuthContext";
import { useTriagens } from "../hooks/useTriagens";
import { useTriagemTimer } from "@/hooks/useTriagemTimer";
import { useTriagemFotos, FotoTriagem } from "@/hooks/useTriagemFotos";
import { AmostragemAutomatica } from "../components/AmostragemAutomatica";
import { avaliarAmostragem } from "../components/amostragemUtils";
import { DefeitoHistorico, derivaHistoricoDefeitos } from "../components/DefeitoHistorico";
import { FotosLoteObrigatorias } from "../components/FotosLoteObrigatorias";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { haptics } from "@/utils/haptics";
import { TriagemHeaderCard } from "../components/formulario/TriagemHeaderCard";
import { AceiteDeCompras } from "../components/AceiteDeCompras";
import { ChecklistCard } from "../components/formulario/ChecklistCard";
import { ResultadoInspecaoCard } from "../components/formulario/ResultadoInspecaoCard";
import { checklistItems } from "../components/formulario/constants";
import { VolumeContagem, VolumeData } from "../components/VolumeContagem";
import { PersistentStepper } from "@/components/molecules/navigation/PersistentStepper";
import { LeaveGuard } from "@/components/common/LeaveGuard";
import { PendenciasEtapa, type Pendencia } from "@/components/common/PendenciasEtapa";
import { ProximoItemFila } from "@/components/common/ProximoItemFila";
import { RetomarRascunhoBanner } from "@/components/common/RetomarRascunhoBanner";
import { useDraft } from "@/hooks/useDraft";
import {
  flowFinish,
  flowStart,
  flowStep,
  formatarSegundos,
  percentisFluxo,
} from "@/lib/flowTelemetry";
import { getStatus } from "../components/formulario/triagemHelpers";
import { VisualDefectTagging } from "../components/formulario/VisualDefectTagging";
import { RepairControlWorkflow } from "../components/formulario/RepairControlWorkflow";
import { consertoService } from "../services/consertoService";
import {
  concluirTriagem,
  registrarTempoTriagem,
  relatorioTriagem,
  somaReprovada,
  validarConclusao,
  type GrupoReprovacao,
} from "../services/triagemConclusao";
import { GruposReprovacaoCard } from "../components/formulario/GruposReprovacaoCard";
import { RelatorioTriagemCard } from "../components/formulario/RelatorioTriagemCard";

const TOTAL_ETAPAS = 5;

export default function FormularioTriagem() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { id } = useParams();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { triagens, isLoading: triagensLoading, refetch } = useTriagens();

  const {
    elapsedSeconds,
    formattedTime,
    isRunning,
    start: iniciarTimer,
    pause: pausarTimer,
    stop: pararTimer,
    reset: zerarTimer,
  } = useTriagemTimer();
  const confirmacao = useConfirmation();

  // Zerar e manual: o cronometro comeca junto com a tela, e quem abriu o registro errado
  // ficaria com tempo inflado no takt. Pede confirmacao porque o tempo zerado nao volta.
  async function handleZerarTimer() {
    const ok = await confirmacao.confirm({
      title: t("triagemConclusao.tempo.confirmarZerar"),
      description: t("triagemConclusao.tempo.zerarDescricao"),
      confirmLabel: t("triagemConclusao.tempo.zerar"),
      variant: "warning",
      onConfirm: zerarTimer,
    });
    if (ok) toast.success(t("triagemConclusao.tempo.zerado"));
  }

  const {
    fotos,
    uploading: loadingFotos,
    addFotoFromFile,
    removeFoto,
    requisitosAtendidos,
    salvarFotosTriagem,
  } = useTriagemFotos({ triagemId: id });

  const [triagem, setTriagem] = useState<any>(null);
  // eventos_triagem nao tem coluna `produto_sku` (o SKU vem de lotes.produtos.sku no join
  // do qualityService): lido de `triagem.produto_sku`, o historico de defeitos e a
  // amostragem por SKU nunca rodavam.
  const skuProduto: string | undefined =
    triagem?.lotes?.produtos?.sku ?? triagem?.produto_sku ?? undefined;
  const [loadingTriagem, setLoadingTriagem] = useState(true);
  const [triagemSemId, setTriagemSemId] = useState(!id);
  const [submitting, setSubmitting] = useState(false);
  const [concluida, setConcluida] = useState(false);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [observacoes, setObservacoes] = useState("");
  const [quantidadeAprovada, setQuantidadeAprovada] = useState(0);
  // RB-100: a reprovacao e a soma dos grupos (ate 4); a liberada acompanha a aprovada ate o
  // operador mudar.
  const [grupos, setGrupos] = useState<GrupoReprovacao[]>([]);
  const [liberadaEditada, setLiberadaEditada] = useState<number | null>(null);
  const [testeFuncionalOk, setTesteFuncionalOk] = useState(false);
  const [testeFuncionalObs, setTesteFuncionalObs] = useState("");
  const quantidadeReprovada = somaReprovada(grupos);
  const quantidadeLiberada = liberadaEditada ?? quantidadeAprovada;
  const [mostrarAmostragem, setMostrarAmostragem] = useState(true);
  const [amostragemConfirmada, setAmostragemConfirmada] = useState(false);
  const [amostragem, setAmostragem] = useState<{
    tamanhoAmostra: number;
    metodo: string;
    criterios: { aceite: number; rejeite: number };
  } | null>(null);
  const [planoConserto, setPlanoConserto] = useState<{
    selectedActions: string[];
    priority: string;
  } | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [volumes, setVolumes] = useState<VolumeData[]>([]);
  const [missingReported, setMissingReported] = useState(false);
  const [defectCategory, setDefectCategory] = useState<string>("funcional");

  // U-015: a etapa vive na URL (`?etapa=`), nao em `useState`. Assim recarregar a pagina,
  // compartilhar o link ou usar o Voltar do navegador mantem o operador na mesma fase.
  const activeStep = useMemo(() => {
    const bruto = Number.parseInt(searchParams.get("etapa") ?? "", 10);
    if (!Number.isFinite(bruto)) return 0;
    return Math.min(TOTAL_ETAPAS - 1, Math.max(0, bruto));
  }, [searchParams]);

  const setActiveStep = useCallback(
    (proxima: number) => {
      const destino = Math.min(TOTAL_ETAPAS - 1, Math.max(0, proxima));
      setSearchParams(
        (atual) => {
          const params = new URLSearchParams(atual);
          params.set("etapa", String(destino));
          return params;
        },
        { preventScrollReset: true }
      );
    },
    [setSearchParams]
  );

  const quantidadeTotal =
    (triagem as any)?.lotes?.quantidade_inicial || (triagem as any)?.quantidade_total || 100;
  // RB-100: o recebido real (repescagem traz o seu; senao o do lote). Sem o "100" de enfeite.
  const quantidadeRecebida: number | null =
    (triagem as any)?.quantidade_recebida ?? (triagem as any)?.lotes?.quantidade_inicial ?? null;
  const dadosConclusao = {
    aprovada: quantidadeAprovada,
    liberada: quantidadeLiberada,
    recebida: quantidadeRecebida,
    grupos,
  };
  const relatorio = relatorioTriagem(dadosConclusao);
  const quantidadeConserto = relatorio.conserto;

  useEffect(() => {
    const carregarTriagem = async () => {
      // F033: sem `:id` na URL (atalhos antigos e link sem triagem) a tela precisa dizer que
      // nao ha o que abrir. Antes, `triagem` ficava null e o operador via "Triagem nao
      // encontrada" mesmo com a fila cheia, sem entender que faltava escolher uma linha.
      if (!id) {
        setTriagem(null);
        setTriagemSemId(true);
        setLoadingTriagem(false);
        return;
      }
      setTriagemSemId(false);

      setLoadingTriagem(true);
      if (triagens) {
        const found = triagens.find((t) => t.id === id);
        if (found) {
          setTriagem(found);
          // Deriva volumes de conferência a partir da quantidade do lote (50 itens por volume)
          const qty =
            (found as any)?.lotes?.quantidade_inicial || (found as any)?.quantidade_total || 100;
          const totalVolumes = Math.ceil(qty / 50) || 1; // Example: 50 items per box
          const initialVolumes: VolumeData[] = Array.from({ length: totalVolumes }, (_, i) => ({
            id: i + 1,
            numero: String(i + 1).padStart(2, "0"),
            qtdEsperada: i === totalVolumes - 1 ? qty % 50 || 50 : 50,
            qtdContada: null,
            conferido: false,
            integridade: "ok",
          }));
          setVolumes(initialVolumes);
          iniciarTimer();
        }
      }
      setLoadingTriagem(false);
    };

    carregarTriagem();

    return () => {
      pararTimer();
    };
  }, [id, triagens]);

  // U-137: proximo item da fila = proxima triagem ainda em andamento, na ordem da lista.
  const proximaTriagem = useMemo(
    () =>
      (triagens as any[]).find(
        (candidata) => candidata.id !== id && getStatus(candidata) === "em_andamento"
      ) ?? null,
    [triagens, id]
  );

  const irParaProximaTriagem = useCallback(() => {
    if (proximaTriagem) navigate(`/triagem/${proximaTriagem.id}`, { replace: true });
  }, [navigate, proximaTriagem]);

  // U-128: rascunho local do laudo. Sem isso os 20+ `useState` desta tela viviam so em memoria
  // e qualquer saida (F5, troca de tela, sessao caida) jogava o preenchimento fora.
  const dadosRascunho = useMemo(
    () => ({
      checklist,
      observacoes,
      quantidadeAprovada,
      grupos,
      liberadaEditada,
      testeFuncionalOk,
      testeFuncionalObs,
      defectCategory,
      volumes,
    }),
    [
      checklist,
      observacoes,
      quantidadeAprovada,
      grupos,
      liberadaEditada,
      testeFuncionalOk,
      testeFuncionalObs,
      defectCategory,
      volumes,
    ]
  );

  const rascunho = useDraft(id ? `triagem:${id}` : null, dadosRascunho);

  const aplicarRascunho = useCallback(() => {
    const dados = rascunho.rascunhoSalvo?.dados;
    if (!dados) return;
    setChecklist(dados.checklist ?? {});
    setObservacoes(dados.observacoes ?? "");
    setQuantidadeAprovada(dados.quantidadeAprovada ?? 0);
    setGrupos(Array.isArray(dados.grupos) ? dados.grupos : []);
    setLiberadaEditada(dados.liberadaEditada ?? null);
    setTesteFuncionalOk(dados.testeFuncionalOk ?? false);
    setTesteFuncionalObs(dados.testeFuncionalObs ?? "");
    setDefectCategory(dados.defectCategory ?? "funcional");
    if (Array.isArray(dados.volumes) && dados.volumes.length > 0) setVolumes(dados.volumes);
    setHasChanges(true);
    rascunho.ignorarRascunho();
  }, [rascunho]);

  // Precisao real do HUD: fracao de volumes ja conferidos (100% quando nao ha volumes).
  const percentualConferido = useMemo(() => {
    if (volumes.length === 0) return 100;
    return Math.round((volumes.filter((v) => v.conferido).length / volumes.length) * 100);
  }, [volumes]);

  // Bônus de XP real: a RPC adicionar_xp credita no perfil do operador.
  const [xpGanho, setXpGanho] = useState(0);
  const [nivelAtual, setNivelAtual] = useState<number | null>(null);

  const handleChecklistChange = (itemId: string, checked: boolean) => {
    setHasChanges(true);
    setChecklist((prev) => ({ ...prev, [itemId]: checked }));
  };

  const todosItensVerificados = () => {
    return checklistItems.every((item) => checklist[item.id] === true);
  };

  const handleAddFoto = async (
    file: File,
    tipo: FotoTriagem["tipo"]
  ): Promise<FotoTriagem | null> => {
    setHasChanges(true);
    return await addFotoFromFile(file, tipo);
  };

  const handleRemoveFoto = async (fotoId: string) => {
    await removeFoto(fotoId);
  };

  // Extravio: persiste uma ocorrência de perda (governança) em vez de só avisar na tela.
  const registrarExtravio = useCallback(
    async (volId: string) => {
      if (!user) {
        toast.error("Alerta de Extravio Emitido", {
          description: `Volume ${volId} marcado como ausente, mas o alerta não foi gravado (sem sessão).`,
          duration: 5000,
        });
        return;
      }
      const { error } = await supabase.from("ocorrencias_perda").insert({
        codigo: `OC-${Date.now().toString(36).toUpperCase()}`,
        reportado_por: user.id,
        produto_id: triagem?.produto_id ?? null,
        lote_id: triagem?.lote_id ?? null,
        // Falta um volume, e ninguém sabe quantas peças havia nele.
        quantidade: null,
        quantidade_desconhecida_motivo: `Volume ${volId} ausente: peças não contadas`,
        tipo: "extravio",
        status: "aberto",
        zona_detectada: `Volume ${volId} ausente na triagem ${id ?? ""}`.trim(),
      } as any);
      if (error) {
        toast.error("Falha ao emitir o alerta de extravio", { description: error.message });
        return;
      }
      toast.warning("Alerta de Extravio Emitido", {
        description: `O volume ${volId} foi marcado como ausente e registrado na governança.`,
        duration: 5000,
      });
    },
    [id, triagem, user]
  );

  // Validar Parcial: grava as quantidades conferidas sem fechar o laudo.
  const validarParcial = useCallback(() => {
    if (!id) return;
    const conferidos = Object.values(checklist).filter(Boolean).length;
    const total = Object.keys(checklist).length;
    rascunho.gravar(dadosRascunho);
    toast.success("Parcial validado", {
      description: `${conferidos} de ${total || 0} itens do checklist conferidos. Laudo segue aberto.`,
    });
    setHasChanges(true);
  }, [checklist, dadosRascunho, id, rascunho]);

  // F150: trava sincrona da conclusao. `submitting` sozinho so desabilita o botao no proximo
  // render; um duplo clique antes disso chamava `concluir_triagem` duas vezes e o operador
  // via "triagem ja concluida" para um laudo que ele mesmo acabou de gravar.
  const enviandoRef = useRef(false);
  const liberarEnvio = () => {
    enviandoRef.current = false;
    setSubmitting(false);
  };

  const handleSubmit = async () => {
    if (!id || !triagem) return;
    if (enviandoRef.current) return;
    enviandoRef.current = true;
    setSubmitting(true);

    // RB-100: o resultado sai das quantidades (aprovado / aprovado parcial / reprovado).
    const erro = validarConclusao(dadosConclusao);
    if (erro) {
      toast.error(t(`triagemConclusao.erros.${erro.chave}`, erro.valores));
      liberarEnvio();
      return;
    }
    const resultado = relatorio.resultado;

    // A amostragem definia aceite/rejeite e o resultado era ignorado: dava para aprovar um
    // lote que a propria amostra reprovou. Os tres argumentos de onConfirmarAmostra eram
    // descartados em :423.
    // Aprovado parcial segue liberado: e o caso de lote reprovado na amostra e triado a 100%.
    if (resultado === "aprovado" && amostragem) {
      const selo = avaliarAmostragem(
        quantidadeAprovada + quantidadeReprovada,
        amostragem.tamanhoAmostra,
        quantidadeReprovada,
        amostragem.criterios
      );
      if (selo === "rejeitado") {
        toast.error("Amostragem reprovou o lote", {
          description: `${quantidadeReprovada} defeito(s) na amostra de ${amostragem.tamanhoAmostra} (rejeite ${amostragem.criterios.rejeite}). Registre como reprovado.`,
        });
        liberarEnvio();
        return;
      }
    }

    if (!requisitosAtendidos) {
      toast.error("Fotos obrigatórias", {
        description: "É necessário adicionar foto geral e de etiqueta",
      });
      liberarEnvio();
      return;
    }

    // Etapas 193/208: o cronometro existia so para exibir. Guarda o tempo final antes de parar.
    const segundosTriagem = pararTimer();

    try {
      if (fotos.length > 0) {
        // F151: a falha vinha por retorno (false) e o formulario seguia concluindo a triagem, que
        // aparecia sem foto nenhuma dias depois. Aborta aqui, antes da RPC de conclusao.
        const fotosSalvas = await salvarFotosTriagem(id);
        if (!fotosSalvas) return;
      }

      // RB-100: grupos, quantidades, teste funcional e fim numa transacao so. A resposta traz
      // o gancho do `triagem.ok` com a quantidade liberada (publicado pelo RB-101).
      await concluirTriagem({
        triagemId: id,
        ...dadosConclusao,
        // Sem marcar nem descrever = teste nao feito (nulo), e nao "reprovado no teste".
        testeFuncionalOk: testeFuncionalOk || testeFuncionalObs ? testeFuncionalOk : null,
        testeFuncionalObs,
        observacoes,
        checklist,
        amostragem: amostragem
          ? {
              tamanho: amostragem.tamanhoAmostra,
              metodo: amostragem.metodo,
              criterios: amostragem.criterios,
              confirmada: amostragemConfirmada,
            }
          : null,
      });
      // Etapa 193: tempo do cronometro vai depois da conclusao (a funcao so grava em triagem
      // com `data_fim`). Best-effort: nao bloqueia nem falha a conclusao.
      void registrarTempoTriagem(id, segundosTriagem);
      void refetch?.();
      setHasChanges(false);

      // Conserto: os grupos com destino conserto viram registro no setor de conserto.
      let consertoFalhou: string | null = null;
      if (quantidadeConserto > 0) {
        const defeito = planoConserto
          ? `Ações: ${planoConserto.selectedActions.join(", ")} · prioridade ${planoConserto.priority}`
          : `Defeito ${defectCategory} (plano não detalhado)`;
        try {
          await consertoService.registrarPlanoConserto({
            loteId: (triagem as any)?.lote_id ?? null,
            produtoId: (triagem as any)?.produto_id ?? null,
            quantidade: quantidadeConserto,
            defeito,
          });
        } catch (erroConserto) {
          consertoFalhou =
            erroConserto instanceof Error ? erroConserto.message : "Falha ao abrir o conserto";
          toast.error("Conserto não registrado", { description: consertoFalhou });
        }
      }

      // U-128: o laudo foi gravado, o rascunho local nao serve mais para nada.
      rascunho.descartar();
      flowFinish("triagem", id, resultado);
      setConcluida(true);

      if (resultado !== "reprovado") {
        setShowCelebration(true);
        // Play success haptics
        haptics.success();

        toast.success("Excelente! Triagem aprovada.", {
          description: `Tempo: ${formattedTime}`,
          icon: <Trophy className="h-4 w-4 text-warning" />,
        });
        // `referencia_id` é obrigatório na edge: é ele que impede o mesmo laudo de
        // creditar XP duas vezes. Sem id, não credita em vez de creditar sem controle.
        if (user && id) {
          // O EXECUTE de `adicionar_xp` é revogado de anon/authenticated (hardening),
          // então o crédito passa por edge function com service role.
          invokeFn<{ tipo: string; referencia_id: string }, { bonus: { quantidade: number } }>(
            "grant-xp",
            { tipo: "triagem_aprovada", referencia_id: id }
          )
            .then((resposta) => {
              const xp = resposta?.bonus?.quantidade ?? 0;
              setXpGanho(xp);
              if (xp > 0) eventosPlugin.xpGanho(user.id, xp, "triagem_aprovada");
              // F4/G022: antes era o texto fixo "Novo nível em breve". O nível real sai do
              // perfil do operador (gamificacao_usuarios), mesma conta da RPC adicionar_xp.
              void supabase
                .from("gamificacao_usuarios")
                .select("nivel")
                .eq("user_id", user.id)
                .maybeSingle()
                .then(({ data, error: erroNivel }) => {
                  if (erroNivel) {
                    logger.warn("Falha ao ler o nível do operador", erroNivel);
                    return;
                  }
                  if (typeof data?.nivel === "number") setNivelAtual(data.nivel);
                });
            })
            .catch((erroXp) => logger.warn("Falha ao creditar XP da triagem", erroXp));
        }
        // U-137: com fila, quem decide o destino e o operador (botao "Proximo item"); sem fila,
        // volta sozinho — e com `replace`, para o Voltar nao reabrir o laudo ja finalizado (U-008).
        if (!proximaTriagem) {
          setTimeout(() => navigate("/triagem", { replace: true }), 3000);
        }
      } else {
        haptics.error();
        toast.error("Triagem reprovada", {
          description: consertoFalhou
            ? `Tempo: ${formattedTime} · conserto NÃO registrado: ${consertoFalhou}`
            : quantidadeConserto > 0
              ? `${quantidadeConserto} unidade(s) enviada(s) ao setor de conserto · tempo: ${formattedTime}`
              : `Tempo: ${formattedTime}`,
          icon: <XCircle className="h-4 w-4" />,
        });
        // U-138: reprovar tambem oferece o proximo item; sem fila, volta a lista com `replace`.
        if (!proximaTriagem) navigate("/triagem", { replace: true });
      }
    } catch (erroConclusao) {
      toast.error(t("triagemConclusao.concluir.falhou"), {
        description: erroConclusao instanceof Error ? erroConclusao.message : undefined,
      });
    } finally {
      liberarEnvio();
    }
  };

  const steps = [
    { id: 1, label: "Volumes e Lacre", description: "Integridade de embalagens" },
    { id: 2, label: "Amostragem", description: "Amostragem estatística" },
    { id: 3, label: "Checklist Técnico", description: "Verificação de conformidade" },
    { id: 4, label: "Evidências", description: "Evidência fotográfica" },
    { id: 5, label: "Resultado", description: "Finalização do laudo" },
  ];

  const currentStep = activeStep;

  const canGoNext = useMemo(() => {
    switch (activeStep) {
      case 0:
        return volumes.every((v) => v.conferido);
      case 1:
        return amostragemConfirmada;
      case 2:
        return todosItensVerificados();
      case 3:
        return fotos.length >= 2;
      case 4:
        return true;
      default:
        return false;
    }
  }, [activeStep, volumes, amostragemConfirmada, checklist, fotos]);

  // U-166: marcacao do fluxo longo (inicio, cada etapa, fim) para medir p50/p90 por etapa.
  useEffect(() => {
    if (id) flowStart("triagem", id);
  }, [id]);

  useEffect(() => {
    if (!id) return;
    flowStep("triagem", activeStep, steps[activeStep]?.label ?? String(activeStep));
    // `steps` e literal reconstruido a cada render; depender dele reemitiria o evento sem troca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep, id]);

  // U-133: o que falta para avancar, item por item, com link para o campo.
  const pendencias = useMemo<Pendencia[]>(() => {
    switch (activeStep) {
      case 0:
        return volumes
          .filter((volume) => !volume.conferido)
          .map((volume) => ({
            id: `volume-${volume.id}`,
            rotulo: t("fluxo.pendencias.volume", { numero: volume.numero }),
            seletor: "#etapa-triagem-0",
          }));
      case 1:
        return amostragemConfirmada
          ? []
          : [
              {
                id: "amostragem",
                rotulo: t("fluxo.pendencias.amostragem"),
                seletor: "#etapa-triagem-1",
              },
            ];
      case 2:
        return checklistItems
          .filter((item) => checklist[item.id] !== true)
          .map((item) => ({
            id: item.id,
            rotulo: item.label,
            seletor: "#etapa-triagem-2",
          }));
      case 3:
        return requisitosAtendidos
          ? []
          : [
              {
                id: "fotos",
                rotulo: t("fluxo.pendencias.fotos"),
                seletor: "#etapa-triagem-3",
              },
            ];
      default:
        return [];
    }
  }, [activeStep, volumes, amostragemConfirmada, checklist, requisitosAtendidos, t]);

  // U-134: takt medido (tempo decorrido / itens inspecionados) e tempo estimado pela mediana das
  // triagens anteriores desta sessao. Antes eram as constantes "0:42" e "08:15" na etapa 4.
  const itensInspecionados = quantidadeAprovada + quantidadeReprovada;
  const taktMedido =
    itensInspecionados > 0 ? Math.round(elapsedSeconds / itensInspecionados) : null;
  const estimativaP50 = percentisFluxo("triagem").p50;

  if (loadingTriagem || triagensLoading) {
    return (
      <AppLayout title="Triagem" showBack>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (triagemSemId) {
    return (
      <AppLayout title="Triagem" showBack>
        <div className="p-4 text-center">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-warning" />
          <h2 className="text-xl font-bold">Escolha uma triagem na fila</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Esta tela abre a triagem de um volume específico. Abra pelo código de barras ou pela
            lista de pendências.
          </p>
          <Button onClick={() => navigate("/triagem")} className="mt-4">
            Ir para a fila de triagem
          </Button>
        </div>
      </AppLayout>
    );
  }

  if (!triagem) {
    return (
      <AppLayout title="Triagem" showBack>
        <div className="p-4 text-center">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-warning" />
          <h2 className="text-xl font-bold">Triagem não encontrada</h2>
          <Button onClick={() => navigate("/triagem")} className="mt-4">
            Voltar
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Formulário de Triagem" showBack>
      <LeaveGuard hasChanges={hasChanges && !concluida} />
      {/* U-130: stepper sticky, igual ao da conferencia; o `StepProgress` rolava para fora da tela. */}
      <PersistentStepper steps={steps} currentStep={currentStep} />
      <div className="mx-auto max-w-4xl space-y-6 p-4">
        {rascunho.rascunhoSalvo && !concluida && (
          <RetomarRascunhoBanner
            salvoEm={rascunho.rascunhoSalvo.salvoEm}
            onRetomar={aplicarRascunho}
            onDescartar={rascunho.descartar}
          />
        )}
        <confirmacao.Dialog />
        <TriagemHeaderCard
          id={id}
          loteId={triagem.lote_id}
          produtoNome={triagem.produto_nome}
          quantidadeTotal={quantidadeTotal}
          formattedTime={formattedTime}
          isRunning={isRunning}
          onPausar={pausarTimer}
          onIniciar={iniciarTimer}
          onZerar={() => void handleZerarTimer()}
          taktTime={formatarSegundos(taktMedido) ?? "---"}
          tempoEstimado={formatarSegundos(estimativaP50) ?? "---"}
          onSalvarRascunho={() => {
            rascunho.gravar(dadosRascunho);
            toast.success("Rascunho salvo", {
              description: "O preenchimento fica guardado neste navegador.",
            });
          }}
          onValidarParcial={validarParcial}
        />
        <AceiteDeCompras triagem={triagem} />

        {/* Operator HUD - Real-time stats */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="fixed top-24 right-4 z-20 hidden lg:block"
        >
          <div className="w-48 space-y-3 rounded-2xl border border-primary/20 bg-background/80 p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
              <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                Sessão Ativa
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Produtividade</p>
              <p className="text-xl font-black text-primary">
                {Math.round(quantidadeAprovada + quantidadeReprovada)}{" "}
                <span className="text-[10px]">itens</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Precisão</p>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${percentualConferido}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                key="step-0"
                id="etapa-triagem-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <Card className="overflow-hidden border-primary/20 shadow-lg">
                  <CardHeader className="border-b border-primary/10 bg-primary/5">
                    <CardTitle className="flex items-center gap-2">
                      <Calculator className="h-5 w-5 text-primary" />
                      Fase 1: Conferência de Volumes
                    </CardTitle>
                    <CardDescription>
                      Valide a integridade física de cada caixa/volume.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {volumes.length > 0 && (
                      <VolumeContagem
                        volumes={volumes}
                        totalEsperado={quantidadeTotal}
                        onVolumeChange={(volId, val) => {
                          setHasChanges(true);
                          setVolumes((prev) =>
                            prev.map((v) => (v.id === volId ? { ...v, qtdContada: val } : v))
                          );
                        }}
                        onVolumeConfirm={(volId) => {
                          setVolumes((prev) =>
                            prev.map((v) => (v.id === volId ? { ...v, conferido: true } : v))
                          );
                        }}
                        onVolumeIntegrityChange={(volId, integrity) => {
                          setVolumes((prev) =>
                            prev.map((v) => (v.id === volId ? { ...v, integridade: integrity } : v))
                          );
                        }}
                        onReportMissing={(volId) => {
                          setMissingReported(true);
                          void registrarExtravio(String(volId));
                        }}
                        onVolumeHandoff={(volId) => {
                          setVolumes((prev) =>
                            prev.map((v) =>
                              v.id === volId ? { ...v, handoffConfirmado: true } : v
                            )
                          );
                          toast.success(`Volume ${volId} liberado.`);
                        }}
                      />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                key="step-1"
                id="etapa-triagem-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Card className="border-primary/20 shadow-lg">
                  <CardHeader className="border-b border-primary/10 bg-primary/5">
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      Fase 2: Amostragem Estatística
                    </CardTitle>
                    <CardDescription>
                      Defina o rigor da inspeção com base no nível de confiança.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {mostrarAmostragem && quantidadeTotal > 0 && (
                      <AmostragemAutomatica
                        tamanhoLote={quantidadeTotal}
                        sku={skuProduto}
                        triagens={triagens}
                        itensVerificados={quantidadeAprovada + quantidadeReprovada}
                        defeitosEncontrados={quantidadeReprovada}
                        onConfirmarAmostra={(tamanhoAmostra, metodo, criterios) => {
                          setAmostragem({ tamanhoAmostra, metodo, criterios });
                          setAmostragemConfirmada(true);
                        }}
                      />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step-2"
                id="etapa-triagem-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <ChecklistCard checklist={checklist} onChecklistChange={handleChecklistChange} />

                {skuProduto && triagens.length > 0 && (
                  <DefeitoHistorico
                    sku={skuProduto}
                    produto={triagem.lotes?.produtos?.nome || triagem.produto_nome || "Produto"}
                    historico={derivaHistoricoDefeitos(triagens, skuProduto).historico}
                    totalTriagens={derivaHistoricoDefeitos(triagens, skuProduto).totalTriagens}
                  />
                )}
              </motion.div>
            )}

            {activeStep === 3 && (
              <motion.div
                key="step-3"
                id="etapa-triagem-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Card className="border-primary/20 shadow-lg">
                  <CardHeader className="border-b border-primary/10 bg-primary/5">
                    <CardTitle className="flex items-center gap-2">
                      <ImagePlus className="h-5 w-5 text-primary" />
                      Fase 4: Evidências Fotográficas
                    </CardTitle>
                    <CardDescription>
                      Capture fotos em alta resolução para rastreabilidade técnica.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <FotosLoteObrigatorias
                      triagemId={id}
                      fotos={fotos}
                      onAddFoto={handleAddFoto}
                      onRemoveFoto={handleRemoveFoto}
                      uploading={loadingFotos}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeStep === 4 && (
              <motion.div
                key="step-4"
                id="etapa-triagem-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <ResultadoInspecaoCard
                  quantidadeTotal={quantidadeRecebida ?? quantidadeTotal}
                  quantidadeAprovada={quantidadeAprovada}
                  setQuantidadeAprovada={(val) => {
                    setHasChanges(true);
                    setQuantidadeAprovada(val);
                  }}
                  quantidadeReprovada={quantidadeReprovada}
                  quantidadeLiberada={quantidadeLiberada}
                  setQuantidadeLiberada={(val) => {
                    setHasChanges(true);
                    setLiberadaEditada(val);
                  }}
                  observacoes={observacoes}
                  setObservacoes={setObservacoes}
                />

                <GruposReprovacaoCard
                  grupos={grupos}
                  onChange={(novos) => {
                    setHasChanges(true);
                    setGrupos(novos);
                  }}
                  fotos={fotos.filter((f) => !f.uploading).map((f) => f.url)}
                />

                <RelatorioTriagemCard
                  relatorio={relatorio}
                  testeFuncionalOk={testeFuncionalOk}
                  onTesteFuncionalOk={(ok) => {
                    setHasChanges(true);
                    setTesteFuncionalOk(ok);
                  }}
                  testeFuncionalObs={testeFuncionalObs}
                  onTesteFuncionalObs={(obs) => {
                    setHasChanges(true);
                    setTesteFuncionalObs(obs);
                  }}
                />

                {quantidadeConserto > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <RepairControlWorkflow
                      quantity={quantidadeConserto}
                      onConfirm={(data) => {
                        setHasChanges(true);
                        setPlanoConserto({
                          selectedActions: data?.selectedActions ?? [],
                          priority: data?.priority ?? "media",
                        });
                        toast.success("Plano de Retrabalho Configurado", {
                          description: `Será enviado ao setor de conserto com ${quantidadeConserto} unidade(s) ao finalizar a triagem.`,
                        });
                      }}
                    />
                  </motion.div>
                )}

                <Card className="border-primary/20 shadow-md">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                          Mapeamento Visual de Defeitos
                        </p>
                        <Badge variant="outline" className="text-[9px] font-black uppercase">
                          Opcional
                        </Badge>
                      </div>
                      <VisualDefectTagging />

                      <div className="border-t border-border/40 pt-4">
                        <p className="mb-4 text-sm font-bold tracking-wider text-muted-foreground uppercase">
                          Causa Raiz do Defeito (Pareto)
                        </p>
                        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                          {["Funcional", "Estético", "Embalagem", "Incompleto"].map((cat) => (
                            <Button
                              key={cat}
                              variant={defectCategory === cat.toLowerCase() ? "default" : "outline"}
                              className={cn(
                                "h-10 rounded-xl text-[10px] font-bold uppercase transition-all",
                                defectCategory === cat.toLowerCase()
                                  ? "shadow-lg shadow-primary/20"
                                  : ""
                              )}
                              onClick={() => setDefectCategory(cat.toLowerCase())}
                            >
                              {cat}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="sticky bottom-[calc(6.25rem+env(safe-area-inset-bottom))] z-40 flex gap-4 rounded-2xl border border-border/20 bg-background/80 p-2 pt-6 shadow-2xl backdrop-blur-md lg:bottom-4">
          {activeStep > 0 && (
            <Button
              variant="outline"
              className="h-12 rounded-xl border-border/40 px-8 font-bold uppercase"
              onClick={() => setActiveStep(activeStep - 1)}
            >
              Voltar
            </Button>
          )}

          {activeStep < 4 ? (
            <Button
              className="glow-button h-12 flex-1 rounded-xl font-black tracking-widest uppercase shadow-xl shadow-primary/20"
              onClick={() => {
                haptics.medium();
                if (canGoNext) setActiveStep(activeStep + 1);
                else toast.warning("Complete a fase atual para prosseguir.");
              }}
            >
              Próxima Fase
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          ) : (
            <Button
              variant={relatorio.resultado === "reprovado" ? "destructive" : "default"}
              className="h-12 flex-1 rounded-xl font-black tracking-widest uppercase shadow-xl shadow-primary/20"
              onClick={() => handleSubmit()}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : relatorio.resultado === "reprovado" ? (
                <XCircle className="mr-2 h-5 w-5" />
              ) : (
                <CheckCircle2 className="mr-2 h-5 w-5" />
              )}
              {t(`triagemConclusao.concluir.${relatorio.resultado}`, { qtd: quantidadeLiberada })}
            </Button>
          )}
        </div>

        {/* U-133: lista as pendencias com link para o campo, em vez do aviso generico. */}
        {!canGoNext && activeStep < 4 && <PendenciasEtapa pendencias={pendencias} />}

        {/* U-137: reprovada ou sem celebracao, a saida ainda e pelo proximo item da fila. */}
        {concluida && !showCelebration && (
          <ProximoItemFila
            descricaoProximo={
              proximaTriagem
                ? (proximaTriagem.produto_nome ?? proximaTriagem.lote_id ?? proximaTriagem.id)
                : null
            }
            onProximo={irParaProximaTriagem}
            onVoltarLista={() => navigate("/triagem", { replace: true })}
          />
        )}
      </div>

      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.5, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="flex flex-col items-center gap-4 rounded-2xl border-2 border-primary bg-card p-8 text-center shadow-2xl"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[-20px] rounded-full border-2 border-dashed border-primary/30"
                />
                <div className="rounded-full bg-primary/10 p-6">
                  <Trophy className="h-16 w-16 text-primary" />
                </div>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-2 -right-2 rounded-full bg-warning p-2 text-warning-foreground shadow-lg"
                >
                  <Star className="h-4 w-4 fill-current" />
                </motion.div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-primary">Excelente Trabalho!</h2>
                <p className="mt-2 text-muted-foreground">Você concluiu a triagem com sucesso.</p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-primary/10 bg-primary/5 px-6 py-3">
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">
                    Bônus de XP
                  </p>
                  <p className="text-2xl font-bold text-primary">+{xpGanho} XP</p>
                </div>
                <div className="h-8 w-px bg-primary/20" />
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Combo</p>
                  <p className="text-2xl font-bold text-primary">
                    x{(1 + Math.min(percentualConferido, 100) / 500).toFixed(1)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-warning" />
                <span>
                  {nivelAtual !== null
                    ? `Nível ${nivelAtual} · ${xpGanho} XP`
                    : "Novo nível em breve!"}
                </span>
              </div>

              {/* U-137: encadeia a fila sem passar pela lista. */}
              <ProximoItemFila
                className="w-full"
                descricaoProximo={
                  proximaTriagem
                    ? (proximaTriagem.produto_nome ?? proximaTriagem.lote_id ?? proximaTriagem.id)
                    : null
                }
                onProximo={irParaProximaTriagem}
                onVoltarLista={() => navigate("/triagem", { replace: true })}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
