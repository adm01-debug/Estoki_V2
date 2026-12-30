import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, Save, History, Loader2 } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { AppLayout } from "@/components/layout/AppLayout";
import { ErrorState } from "@/components/common/AsyncStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { rotaDoSetor } from "@/features/wms/services/setores";
import {
  listarTemposSetor,
  atualizarTempoSetor,
  listarHistoricoTempos,
  minutosEmTexto,
  type SetorTempo,
} from "@/features/wms/services/temposService";

export default function TemposSetor() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const podeEditar = role === "admin" || role === "supervisor";
  const [edicoes, setEdicoes] = useState<Record<string, string>>({});

  const temposQuery = useQuery({ queryKey: ["setores-tempos"], queryFn: listarTemposSetor });
  const historicoQuery = useQuery({
    queryKey: ["setores-tempos-historico"],
    queryFn: () => listarHistoricoTempos(30),
  });

  const salvar = useMutation({
    mutationFn: async ({ setor, minutos }: { setor: string; minutos: number }) => {
      await atualizarTempoSetor(setor, minutos);
    },
    onSuccess: (_d, v) => {
      setEdicoes((prev) => {
        const n = { ...prev };
        delete n[v.setor];
        return n;
      });
      queryClient.invalidateQueries({ queryKey: ["setores-tempos"] });
      queryClient.invalidateQueries({ queryKey: ["setores-tempos-historico"] });
      toast({ title: "Tempo atualizado" });
    },
    onError: (err: unknown) => {
      toast({
        title: "Não foi possível salvar",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    },
  });

  const valorAtual = (t: SetorTempo) => edicoes[t.setor] ?? String(t.limite_minutos);
  const alterado = (t: SetorTempo) =>
    edicoes[t.setor] !== undefined && Number(edicoes[t.setor]) !== t.limite_minutos;

  return (
    <>
      <SEO
        title={t("temposSetor.title")}
        path="/tempos-setor"
        description={t("temposSetor.metaDescription")}
      />
      <AppLayout title={t("temposSetor.title")} showBack>
        <div className="space-y-6 p-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Clock className="h-5 w-5 text-primary" />
              {t("temposSetor.heading")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("temposSetor.explain")}</p>
          </div>

          <Card>
            <CardHeader className="px-4 py-3">
              <CardTitle className="text-sm">{t("temposSetor.sectors")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {temposQuery.isError ? (
                <ErrorState
                  message={`Não foi possível carregar os tempos: ${temposQuery.error instanceof Error ? temposQuery.error.message : ""}`}
                  onRetry={() => temposQuery.refetch()}
                />
              ) : temposQuery.isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (temposQuery.data ?? []).length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Nenhum setor cadastrado
                </p>
              ) : (
                (temposQuery.data ?? []).map((tempo) => (
                  <div
                    key={tempo.setor}
                    className="flex flex-wrap items-end gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <Label htmlFor={`tempo-${tempo.setor}`}>{tempo.rotulo}</Label>
                      <p className="text-xs text-muted-foreground">
                        Hoje: {minutosEmTexto(tempo.limite_minutos)} ({tempo.limite_minutos} min) ·{" "}
                        <Link
                          className="underline underline-offset-2"
                          to={rotaDoSetor(tempo.setor).rota}
                        >
                          {rotaDoSetor(tempo.setor).tela}
                        </Link>
                      </p>
                    </div>
                    <div className="w-32">
                      <Input
                        id={`tempo-${tempo.setor}`}
                        type="number"
                        min={1}
                        inputMode="numeric"
                        aria-label={`Tempo em minutos de ${tempo.rotulo}`}
                        value={valorAtual(tempo)}
                        disabled={!podeEditar}
                        onChange={(e) =>
                          setEdicoes((prev) => ({ ...prev, [tempo.setor]: e.target.value }))
                        }
                      />
                    </div>
                    <Button
                      size="sm"
                      disabled={!podeEditar || !alterado(tempo) || salvar.isPending}
                      onClick={() =>
                        salvar.mutate({ setor: tempo.setor, minutos: Number(valorAtual(tempo)) })
                      }
                    >
                      <Save className="mr-1 h-4 w-4" />
                      Salvar
                    </Button>
                    {alterado(tempo) && (
                      <Badge variant="secondary">{t("temposSetor.naoSalvo")}</Badge>
                    )}
                  </div>
                ))
              )}
              {!podeEditar && (
                <p className="pt-2 text-xs text-muted-foreground">
                  Só a Coordenação de Logística (supervisor) e o admin alteram os tempos.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-4 py-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <History className="h-4 w-4" />
                Histórico de alterações
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {historicoQuery.isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (historicoQuery.data ?? []).length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Nenhuma alteração registrada
                </p>
              ) : (
                <div className="max-h-[320px] overflow-y-auto">
                  {(historicoQuery.data ?? []).map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2 text-sm last:border-b-0"
                    >
                      <span className="font-medium capitalize">{h.setor}</span>
                      <span className="text-muted-foreground">
                        {h.limite_minutos_anterior === null
                          ? "—"
                          : minutosEmTexto(h.limite_minutos_anterior)}{" "}
                        → {minutosEmTexto(h.limite_minutos_novo)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(h.alterado_em).toLocaleString("pt-BR")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    </>
  );
}
