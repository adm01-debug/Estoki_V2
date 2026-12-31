import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRightLeft, History, Loader2, ScanLine } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { AppLayout } from "@/components/layout/AppLayout";
import { ErrorState } from "@/components/common/AsyncStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { listarTemposSetor } from "@/features/wms/services/temposService";
import {
  buscarVolumePorCodigo,
  listarMovimentosDoVolume,
  moverVolume,
  type Volume,
} from "@/features/wms/services/volumesService";
import { useTranslation } from "react-i18next";

/**
 * E400/R153: nada muda de mao sem bipar. A tela so envia o movimento depois que o operador le o
 * codigo do proprio volume, e o banco recusa o insert sem o bipe - a tela nao consegue abrir excecao.
 */
export default function MovimentacaoVolume() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [codigo, setCodigo] = useState("");
  const [volume, setVolume] = useState<Volume | null>(null);
  const [setorDestino, setSetorDestino] = useState<string>("");
  const [observacoes, setObservacoes] = useState("");

  const setoresQuery = useQuery({
    queryKey: ["setores-tempos"],
    queryFn: listarTemposSetor,
  });

  const movimentosQuery = useQuery({
    queryKey: ["volume-movimentos", volume?.id],
    queryFn: () => listarMovimentosDoVolume(volume!.id),
    enabled: !!volume,
  });

  const buscar = useMutation({
    mutationFn: (c: string) => buscarVolumePorCodigo(c),
    onSuccess: (v) => {
      if (!v) {
        setVolume(null);
        toast({
          title: t("movimentacaoVolume.naoEncontrado"),
          description: codigo,
          variant: "destructive",
        });
        return;
      }
      setVolume(v);
      setCodigo(v.codigo);
    },
    onError: (err: unknown) =>
      toast({
        title: t("movimentacaoVolume.falhaBusca"),
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      }),
  });

  const mover = useMutation({
    mutationFn: async () => {
      if (!volume) throw new Error(t("movimentacaoVolume.bipePrimeiro"));
      if (!setorDestino) throw new Error(t("movimentacaoVolume.escolhaSetor"));
      return moverVolume(volume.id, codigo, setorDestino, observacoes.trim() || undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["volume-movimentos", volume?.id] });
      toast({
        title: t("movimentacaoVolume.movido"),
        description: `${volume?.codigo} → ${setorDestino}`,
      });
      setVolume(null);
      setCodigo("");
      setSetorDestino("");
      setObservacoes("");
    },
    onError: (err: unknown) =>
      toast({
        title: t("movimentacaoVolume.falhaMover"),
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      }),
  });

  const setores = setoresQuery.data ?? [];
  const podeMover = !!volume && !!setorDestino && codigo.trim() !== "" && !mover.isPending;

  return (
    <>
      <SEO
        title={t("movimentacaoVolume.title")}
        path="/movimentacao-volume"
        description={t("movimentacaoVolume.metaDescription")}
      />
      <AppLayout title={t("movimentacaoVolume.title")} showBack>
        <div className="space-y-6 p-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <ScanLine className="h-5 w-5 text-primary" />
              {t("movimentacaoVolume.heading")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("movimentacaoVolume.explain")}</p>
          </div>

          <Card>
            <CardHeader className="px-4 py-3">
              <CardTitle className="text-sm">{t("movimentacaoVolume.volume")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-0 flex-1">
                  <Label htmlFor="codigo-volume">{t("movimentacaoVolume.codigo")}</Label>
                  <Input
                    id="codigo-volume"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && codigo.trim()) {
                        e.preventDefault();
                        buscar.mutate(codigo.trim());
                      }
                    }}
                    placeholder={t("movimentacaoVolume.codigoPlaceholder")}
                    autoComplete="off"
                    autoFocus
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => buscar.mutate(codigo.trim())}
                  disabled={!codigo.trim() || buscar.isPending}
                >
                  {buscar.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ScanLine className="mr-2 h-4 w-4" />
                  )}
                  {t("movimentacaoVolume.bipar")}
                </Button>
              </div>

              {volume && (
                <div className="rounded-md border border-border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-medium">{volume.codigo}</span>
                    <Badge variant="secondary">
                      {t("movimentacaoVolume.setorAtual")}: {volume.setor_atual ?? "—"}
                    </Badge>
                    <Badge variant="outline">
                      {t("movimentacaoVolume.quantidade")}: {volume.quantidade}
                    </Badge>
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="setor-destino">{t("movimentacaoVolume.destino")}</Label>
                  {setoresQuery.isError ? (
                    <ErrorState
                      message={t("movimentacaoVolume.falhaSetores")}
                      onRetry={() => setoresQuery.refetch()}
                    />
                  ) : (
                    <Select value={setorDestino} onValueChange={setSetorDestino}>
                      <SelectTrigger id="setor-destino">
                        <SelectValue placeholder={t("movimentacaoVolume.escolhaSetor")} />
                      </SelectTrigger>
                      <SelectContent>
                        {setores.map((s) => (
                          <SelectItem key={s.setor} value={s.setor}>
                            {s.rotulo}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div>
                  <Label htmlFor="obs">{t("movimentacaoVolume.observacoes")}</Label>
                  <Input
                    id="obs"
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    maxLength={280}
                  />
                </div>
              </div>

              <Button onClick={() => mover.mutate()} disabled={!podeMover}>
                {mover.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRightLeft className="mr-2 h-4 w-4" />
                )}
                {t("movimentacaoVolume.mover")}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-4 py-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <History className="h-4 w-4" />
                {t("movimentacaoVolume.historico")}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {!volume ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {t("movimentacaoVolume.bipePrimeiro")}
                </p>
              ) : movimentosQuery.isError ? (
                <ErrorState
                  message={t("movimentacaoVolume.falhaHistorico")}
                  onRetry={() => movimentosQuery.refetch()}
                />
              ) : movimentosQuery.isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (movimentosQuery.data ?? []).length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {t("movimentacaoVolume.semHistorico")}
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {(movimentosQuery.data ?? []).map((m) => (
                    <li
                      key={m.id}
                      className="flex flex-wrap items-center gap-2 border-b border-border pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="text-muted-foreground">
                        {new Date(m.created_at).toLocaleString("pt-BR")}
                      </span>
                      <span>
                        {m.setor_origem ?? "—"} → <strong>{m.setor_destino}</strong>
                      </span>
                      <Badge variant="outline" className="font-mono">
                        {m.codigo_bipado}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    </>
  );
}
