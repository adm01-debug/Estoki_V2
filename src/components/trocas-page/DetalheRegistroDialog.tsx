import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RecusaDialog } from "./RecusaDialog";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { TrocaDevolucao, StatusRegistro, RecebimentoTroca } from "@/hooks/useTrocasDevolucoes";
import {
  StatusBadge,
  TipoBadge,
  statusConfig,
  statusWorkflow,
  motivoLabels,
  mapStatusToUI,
  mapUIStatusToDB,
} from "@/components/trocas";

interface DetalheRegistroDialogProps {
  registro: TrocaDevolucao | null;
  open: boolean;
  onClose: () => void;
  onStatusChange: (
    id: string,
    newStatus: StatusRegistro,
    resolucao?: string,
    recebimento?: RecebimentoTroca
  ) => void | Promise<unknown>;
  // F148: gerarCredito existia no hook sem nenhum consumidor — o credito nunca era emitido.
  onGerarCredito?: (id: string, valor: number) => Promise<boolean>;
}

export function DetalheRegistroDialog({
  registro,
  open,
  onClose,
  onStatusChange,
  onGerarCredito,
}: DetalheRegistroDialogProps) {
  const [recusaAberta, setRecusaAberta] = useState(false);
  const [creditoAberto, setCreditoAberto] = useState(false);
  const [valorCredito, setValorCredito] = useState("");
  const [gerandoCredito, setGerandoCredito] = useState(false);
  // F029/F030: ao receber, a peca tem que ir para uma posicao e, na troca, o
  // substituto tem que sair do saldo. Sem estes campos o recebimento voltava a
  // ser so troca de status, que era exatamente o bug.
  const [recebimentoAberto, setRecebimentoAberto] = useState(false);
  // Evita disparar a mesma mudanca de status duas vezes (toque repetido no
  // celular enquanto a primeira ainda esta no ar).
  const [salvandoStatus, setSalvandoStatus] = useState(false);
  const [posicoes, setPosicoes] = useState<{ id: string; codigo: string }[]>([]);
  const [produtos, setProdutos] = useState<{ id: string; nome: string; sku: string }[]>([]);
  const [posicaoRetorno, setPosicaoRetorno] = useState("");
  const [substitutoId, setSubstitutoId] = useState("");
  const [substitutoQtd, setSubstitutoQtd] = useState("1");
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    void buscarPaginado<{ id: string; codigo: string }>(
      (de, ate) =>
        supabase
          .from("posicoes_estoque")
          .select("id, codigo")
          .order("codigo")
          .order("id")
          .range(de, ate) as never
    ).then(({ linhas }) => setPosicoes(linhas));
    void buscarPaginado<{ id: string; nome: string; sku: string }>(
      (de, ate) =>
        supabase
          .from("produtos")
          .select("id, nome, sku")
          .order("nome")
          .order("id")
          .range(de, ate) as never
    ).then(({ linhas }) => setProdutos(linhas));
  }, [open]);

  if (!registro) return null;

  const uiStatus = mapStatusToUI(registro.status);
  const currentIndex = statusWorkflow.indexOf(uiStatus);
  const nextUIStatus =
    currentIndex < statusWorkflow.length - 1 ? statusWorkflow[currentIndex + 1] : null;

  const abrirRecebimento = () => {
    setPosicaoRetorno(registro.posicao_retorno_id ?? "");
    setSubstitutoId(registro.substituir_produto_id ?? "");
    setSubstitutoQtd(String(registro.substituir_quantidade ?? registro.quantidade));
    setRecebimentoAberto(true);
  };

  const confirmarRecebimento = async () => {
    const precisaSubstituto = registro.tipo === "troca";
    if (precisaSubstituto && !substitutoId) {
      toast.error(t("trocas.substitutoObrigatorio"));
      return;
    }
    const qtd = Number(substitutoQtd);
    if (precisaSubstituto && (!Number.isFinite(qtd) || qtd <= 0)) {
      toast.error(t("trocas.quantidadeInvalida"));
      return;
    }
    if (salvandoStatus) return;
    setSalvandoStatus(true);
    try {
      // A ordem "fecha o dialogo por ultimo" importa: setRecebimentoAberto(false)
      // no mesmo tick desmonta este pedaco da arvore e a gravacao nunca sai do
      // navegador (o toast de erro nem chega a ser enfileirado).
      await onStatusChange(registro.id, "recebido", undefined, {
        posicao_retorno_id: posicaoRetorno || null,
        substituir_produto_id: precisaSubstituto ? substitutoId : null,
        substituir_quantidade: precisaSubstituto ? qtd : null,
      });
      setRecebimentoAberto(false);
    } finally {
      setSalvandoStatus(false);
    }
  };

  const valorSugeridoCredito = registro.valor_total ?? registro.valor_unitario ?? 0;
  const abrirCredito = () => {
    setValorCredito(valorSugeridoCredito > 0 ? valorSugeridoCredito.toFixed(2) : "");
    setCreditoAberto(true);
  };
  const confirmarCredito = async () => {
    if (!onGerarCredito) return;
    const valor = Number(valorCredito.replace(",", "."));
    if (!Number.isFinite(valor) || valor <= 0) {
      toast.error(t("trocas.valorCreditoInvalido"));
      return;
    }
    setGerandoCredito(true);
    const ok = await onGerarCredito(registro.id, valor);
    setGerandoCredito(false);
    if (ok) {
      setCreditoAberto(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono text-muted-foreground">#{registro.pedido}</span>
            <TipoBadge tipo={registro.tipo} />
            <StatusBadge status={uiStatus} />
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="rounded-lg bg-muted/50 p-4">
            <h3 className="mb-2 text-lg font-semibold">{registro.produto}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
              {registro.sku && (
                <div>
                  <p className="text-muted-foreground">SKU</p>
                  <p className="font-medium">{registro.sku}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Quantidade</p>
                <p className="font-medium text-primary">{registro.quantidade} peças</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cliente</p>
                <p className="font-medium">{registro.cliente}</p>
              </div>
              {registro.fornecedor && (
                <div>
                  <p className="text-muted-foreground">Fornecedor</p>
                  <p className="font-medium">{registro.fornecedor}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-medium">Progresso do Workflow</h4>
            <div className="flex items-center gap-2">
              {statusWorkflow.map((step, index) => {
                const isCompleted = index <= currentIndex;
                const isCurrent = index === currentIndex;
                const config = statusConfig[step];
                return (
                  <div key={step} className="flex flex-1 items-center">
                    <div
                      className={`flex flex-1 flex-col items-center ${isCurrent ? "scale-110" : ""}`}
                    >
                      <div
                        className={`mb-1 flex h-8 w-8 items-center justify-center rounded-full transition-colors ${isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                      >
                        {config.icon}
                      </div>
                      <span
                        className={`text-center text-xs ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}
                      >
                        {config.label}
                      </span>
                    </div>
                    {index < statusWorkflow.length - 1 && (
                      <div className={`h-0.5 w-full ${isCompleted ? "bg-primary" : "bg-muted"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="mb-2 font-medium">Informações do Problema</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <span className="font-medium">{motivoLabels[registro.motivo]}</span>
              </div>
              {registro.descricao_problema && (
                <p className="pl-6 text-sm text-muted-foreground">{registro.descricao_problema}</p>
              )}
            </div>
          </div>

          {registro.fotos && registro.fotos.length > 0 && (
            <div>
              <h4 className="mb-2 font-medium">Fotos</h4>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {registro.fotos.map((foto, idx) => (
                  <div key={idx} className="aspect-square overflow-hidden rounded-lg bg-muted">
                    <img
                      src={foto}
                      alt={`Foto ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(registro.valor_unitario || registro.valor_total) && (
            <div className="grid grid-cols-2 gap-4">
              {registro.valor_unitario && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">Valor Unitário</p>
                  <p className="font-medium">R$ {registro.valor_unitario.toFixed(2)}</p>
                </div>
              )}
              {registro.valor_total && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">Valor Total</p>
                  <p className="font-medium">R$ {registro.valor_total.toFixed(2)}</p>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Data de Abertura</p>
              <p className="font-medium">
                {format(new Date(registro.data_abertura), "dd/MM/yyyy HH:mm", { locale: ptBR })}
              </p>
            </div>
            {registro.data_analise && (
              <div>
                <p className="mb-1 text-xs text-muted-foreground">Data de Análise</p>
                <p className="font-medium">
                  {format(new Date(registro.data_analise), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </p>
              </div>
            )}
            {registro.data_resolucao && (
              <div>
                <p className="mb-1 text-xs text-muted-foreground">Data de Resolução</p>
                <p className="font-medium">
                  {format(new Date(registro.data_resolucao), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </p>
              </div>
            )}
          </div>

          {registro.resolucao && (
            <div>
              <h4 className="mb-2 font-medium">Resolução</h4>
              <p className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                {registro.resolucao}
              </p>
            </div>
          )}

          {registro.credito_gerado && registro.valor_credito && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3">
              <p className="mb-1 text-xs text-green-400">Crédito Gerado</p>
              <p className="text-lg font-bold text-green-400">
                R$ {registro.valor_credito.toFixed(2)}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          {uiStatus !== "concluido" && uiStatus !== "recusado" && nextUIStatus && (
            <div className="flex gap-2">
              <Button
                onClick={() =>
                  nextUIStatus === "recebido"
                    ? abrirRecebimento()
                    : onStatusChange(registro.id, mapUIStatusToDB(nextUIStatus))
                }
              >
                Avançar para {statusConfig[nextUIStatus].label}
              </Button>
              <Button variant="destructive" onClick={() => setRecusaAberta(true)}>
                Recusar
              </Button>
              {onGerarCredito && !registro.credito_gerado && (
                <Button variant="secondary" onClick={abrirCredito}>
                  {t("trocas.gerarCredito")}
                </Button>
              )}
            </div>
          )}
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>

        <Dialog open={recebimentoAberto} onOpenChange={setRecebimentoAberto}>
          <DialogContent aria-describedby={undefined} className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t("trocas.receberMercadoria")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <div className="space-y-2">
                <Label htmlFor="posicao-retorno">{t("trocas.posicaoRetorno")}</Label>
                <select
                  id="posicao-retorno"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={posicaoRetorno}
                  onChange={(e) => setPosicaoRetorno(e.target.value)}
                >
                  <option value="">{t("trocas.posicaoAutomatica")}</option>
                  {posicoes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo}
                    </option>
                  ))}
                </select>
              </div>
              {registro.tipo === "troca" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="substituto">{t("trocas.produtoSubstituto")}</Label>
                    <select
                      id="substituto"
                      className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={substitutoId}
                      onChange={(e) => setSubstitutoId(e.target.value)}
                    >
                      <option value="">{t("trocas.selecioneProduto")}</option>
                      {produtos.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.sku} - {p.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="substituto-qtd">{t("trocas.quantidadeSubstituto")}</Label>
                    <Input
                      id="substituto-qtd"
                      type="number"
                      min={1}
                      value={substitutoQtd}
                      onChange={(e) => setSubstitutoQtd(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRecebimentoAberto(false)}>
                {t("common.cancel")}
              </Button>
              <Button onClick={confirmarRecebimento} disabled={salvandoStatus}>
                {salvandoStatus ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {t("common.confirm")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={creditoAberto} onOpenChange={setCreditoAberto}>
          <DialogContent aria-describedby={undefined} className="max-w-sm">
            <DialogHeader>
              <DialogTitle>{t("trocas.gerarCredito")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor="valor-credito">{t("trocas.valorCredito")}</Label>
              <Input
                id="valor-credito"
                type="number"
                min={0}
                step="0.01"
                placeholder="0,00"
                value={valorCredito}
                onChange={(e) => setValorCredito(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {t("trocas.valorCreditoPadrao", { valor: valorSugeridoCredito.toFixed(2) })}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreditoAberto(false)}>
                {t("common.cancel")}
              </Button>
              <Button onClick={confirmarCredito} disabled={gerandoCredito}>
                {gerandoCredito ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {t("common.confirm")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <RecusaDialog
          open={recusaAberta}
          onOpenChange={setRecusaAberta}
          onConfirm={(justificativa) => {
            onStatusChange(registro.id, "recusado", justificativa);
            setRecusaAberta(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
