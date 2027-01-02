import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQualityControl } from "@/hooks/useQualityControl";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ClipboardCheck, CheckCircle2, XCircle, AlertCircle, Plus, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/AsyncStates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { toast } from "sonner";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function QualityPage() {
  const { t } = useTranslation();
  const { inspections, isLoading, isError, refetch, submitInspection } = useQualityControl();
  const [searchTerm, setSearchTerm] = useState("");
  // F231: "Nova Inspecao" e "Ver Detalhes" eram botoes sem handler.
  const [dialogAberto, setDialogAberto] = useState(false);
  const [detalhe, setDetalhe] = useState<(typeof inspections)[number] | null>(null);
  const [nova, setNova] = useState({
    produto_id: "",
    lote_id: "",
    resultado: "aprovado" as "aprovado" | "rejeitado" | "condicional",
    pontuacao: 100,
    observacoes: "",
  });

  const { data: produtos = [] } = useQuery({
    queryKey: ["qualidade-produtos"],
    enabled: dialogAberto,
    queryFn: async () => {
      // .limit(500) escondia produtos do seletor de controle de qualidade.
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase.from("produtos").select("id, nome, sku").order("nome").order("id").range(de, ate)
      );
      return linhas as { id: string; nome: string; sku: string }[];
    },
  });

  // A inspecao e sempre de um lote: e o lote que muda de status quando reprovado.
  const { data: lotesDoProduto = [] } = useQuery({
    queryKey: ["qualidade-lotes", nova.produto_id],
    enabled: dialogAberto && Boolean(nova.produto_id),
    queryFn: async () => {
      // .limit(500) escondia lotes do seletor: o lote que existe nao podia ser
      // escolhido na nova inspecao.
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("lotes")
          .select("id, numero_lote, quantidade_atual")
          .eq("produto_id", nova.produto_id)
          .order("data_validade", { ascending: true, nullsFirst: false })
          .order("id")
          .range(de, ate)
      );
      return linhas as { id: string; numero_lote: string; quantidade_atual: number }[];
    },
  });

  const fecharDialog = () => {
    setDialogAberto(false);
    setNova({
      produto_id: "",
      lote_id: "",
      resultado: "aprovado",
      pontuacao: 100,
      observacoes: "",
    });
  };

  const handleCriarInspecao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nova.lote_id) {
      toast.error("Escolha o lote inspecionado");
      return;
    }
    const pontuacao = Number(nova.pontuacao);
    if (!Number.isInteger(pontuacao) || pontuacao < 0 || pontuacao > 100) {
      toast.error(t("qualidade.pontuacaoInvalida"));
      return;
    }
    const user = (await supabase.auth.getUser()).data.user;
    await submitInspection.mutateAsync({
      lote_id: nova.lote_id,
      inspecionado_por: user?.id ?? "",
      resultado: nova.resultado,
      pontuacao,
      observacoes: nova.observacoes.trim() || undefined,
    });
    fecharDialog();
  };

  // E314: inspecao de lote de prova segue no historico, mas nao conta nos indicadores.
  const inspecoesReais = inspections.filter((i) => !i.lote?.eh_teste);

  const filteredInspections = inspections.filter(
    (ins) =>
      ins.lote?.numero_lote?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ins.lote?.produto?.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (resultado: string) => {
    switch (resultado) {
      case "aprovado":
        return (
          <Badge className="bg-success hover:bg-success/90">
            <CheckCircle2 className="mr-1 h-3 w-3" /> Aprovado
          </Badge>
        );
      case "rejeitado":
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" /> Rejeitado
          </Badge>
        );
      case "condicional":
        return (
          <Badge
            variant="secondary"
            className="bg-warning text-warning-foreground hover:bg-warning/90"
          >
            <AlertCircle className="mr-1 h-3 w-3" /> Condicional
          </Badge>
        );
      default:
        return <Badge variant="outline">{resultado}</Badge>;
    }
  };

  return (
    <AppLayout title={t("qualidade.titulo")} showBack>
      <PageTransition>
        <div className="space-y-6 p-4 md:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="relative max-w-md flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label={t("qualidade.buscarPorLoteOuProduto")}
                placeholder={t("qualidade.buscarPorLoteOuProdutoPlaceholder")}
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button className="gap-2" onClick={() => setDialogAberto(true)}>
              <Plus className="h-4 w-4" /> Nova Inspeção
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("qualidade.totalInspecoes")}
                </CardTitle>
                <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{inspecoesReais.length}</div>
                <p className="text-xs text-muted-foreground">Últimos 30 dias</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("qualidade.taxaAprovacao")}
                </CardTitle>
                <CheckCircle2 className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {inspecoesReais.length > 0
                    ? Math.round(
                        (inspecoesReais.filter((i) => i.resultado === "aprovado").length /
                          inspecoesReais.length) *
                          100
                      )
                    : 0}
                  %
                </div>
                <p className="text-xs text-muted-foreground">{t("qualidade.geralDoSistema")}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rejeições Críticas</CardTitle>
                <XCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {inspecoesReais.filter((i) => i.resultado === "rejeitado").length}
                </div>
                <p className="text-xs text-muted-foreground">Necessitam atenção</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("qualidade.historicoInspecoes")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isError ? (
                <ErrorState
                  message="Não foi possível carregar o histórico de inspeções."
                  onRetry={() => refetch()}
                />
              ) : isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredInspections.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  Nenhuma inspeção encontrada.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInspections.map((ins) => (
                    <div
                      key={ins.id}
                      className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">
                            Lote: {ins.lote?.numero_lote || "N/A"}
                          </span>
                          {getStatusBadge(ins.resultado)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {ins.lote?.produto?.nome || "Produto desconhecido"}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Score: {ins.pontuacao}/100</span>
                          <span>•</span>
                          <span>
                            {format(new Date(ins.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setDetalhe(ins)}>
                        Ver Detalhes
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>

      <Dialog
        open={dialogAberto}
        onOpenChange={(v) => (v ? setDialogAberto(true) : fecharDialog())}
      >
        <DialogContent aria-describedby={undefined} className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("qualidade.novaInspecao")}</DialogTitle>
            <DialogDescription>
              Um lote reprovado passa automaticamente para o status de divergência.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCriarInspecao} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ins-produto">{t("qualidade.produtoObrigatorio")}</Label>
              <Select
                value={nova.produto_id}
                onValueChange={(v) => setNova({ ...nova, produto_id: v, lote_id: "" })}
              >
                <SelectTrigger id="ins-produto">
                  <SelectValue placeholder={t("qualidade.selecioneProduto")} />
                </SelectTrigger>
                <SelectContent>
                  {produtos.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nome} <span className="text-muted-foreground">({p.sku})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ins-lote">{t("qualidade.loteObrigatorio")}</Label>
              <Select
                value={nova.lote_id}
                disabled={!nova.produto_id || lotesDoProduto.length === 0}
                onValueChange={(v) => setNova({ ...nova, lote_id: v })}
              >
                <SelectTrigger id="ins-lote">
                  <SelectValue
                    placeholder={
                      !nova.produto_id
                        ? t("qualidade.escolhaProdutoPrimeiro")
                        : lotesDoProduto.length === 0
                          ? t("qualidade.produtoSemLote")
                          : t("qualidade.selecioneLote")
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {lotesDoProduto.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      Lote {l.numero_lote}
                      <span className="text-muted-foreground"> · saldo {l.quantidade_atual}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ins-resultado">{t("qualidade.resultado")}</Label>
                <Select
                  value={nova.resultado}
                  onValueChange={(v) => setNova({ ...nova, resultado: v as typeof nova.resultado })}
                >
                  <SelectTrigger id="ins-resultado">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aprovado">{t("qualidade.aprovado")}</SelectItem>
                    <SelectItem value="condicional">{t("qualidade.condicional")}</SelectItem>
                    <SelectItem value="rejeitado">{t("qualidade.rejeitado")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ins-pontuacao">{t("qualidade.pontuacao")}</Label>
                <Input
                  id="ins-pontuacao"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={nova.pontuacao}
                  onChange={(e) => setNova({ ...nova, pontuacao: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ins-obs">{t("qualidade.observacoes")}</Label>
              <Textarea
                id="ins-obs"
                value={nova.observacoes}
                onChange={(e) => setNova({ ...nova, observacoes: e.target.value })}
                placeholder="Descreva o defeito ou a ressalva encontrada..."
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={fecharDialog}>
                Cancelar
              </Button>
              <Button type="submit" disabled={submitInspection.isPending || !nova.lote_id}>
                {submitInspection.isPending
                  ? t("qualidade.registrando")
                  : t("qualidade.registrarInspecao")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet open={Boolean(detalhe)} onOpenChange={(v) => !v && setDetalhe(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>
              {t("qualidade.inspecaoDoLote", {
                lote: detalhe?.lote?.numero_lote ?? t("qualidade.semLote"),
              })}
            </SheetTitle>
            <SheetDescription>
              {detalhe ? format(new Date(detalhe.created_at), "dd/MM/yyyy 'as' HH:mm") : ""}
            </SheetDescription>
          </SheetHeader>
          {detalhe && (
            <dl className="space-y-4 px-4 pb-6 text-sm">
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("qualidade.produto")}
                </dt>
                <dd>{detalhe.lote?.produto?.nome ?? t("qualidade.produtoDesconhecido")}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("qualidade.resultado")}
                </dt>
                <dd className="mt-1">{getStatusBadge(detalhe.resultado)}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("qualidade.pontuacaoCurta")}
                </dt>
                <dd>{detalhe.pontuacao ?? 0}/100</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("qualidade.observacoes")}
                </dt>
                <dd className="whitespace-pre-wrap">
                  {detalhe.observacoes?.trim() || t("qualidade.nenhumaObservacao")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted-foreground uppercase">
                  {t("qualidade.fotos")}
                </dt>
                <dd>
                  {detalhe.fotos && detalhe.fotos.length > 0
                    ? `${detalhe.fotos.length} foto(s) anexada(s)`
                    : "Nenhuma foto anexada."}
                </dd>
              </div>
            </dl>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
}
