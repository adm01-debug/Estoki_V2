import { useState, useEffect, memo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { FileWarning, Eye, Gavel, Plus } from "lucide-react";
import { useOcorrenciasPerda } from "@/hooks/useGovernanca";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { statusColor, statusLabel } from "./GovernancaHelpers";
import { CamposDaQuantidade, QuantidadeDaOcorrenciaDialog } from "./QuantidadeDaOcorrencia";
import { lerQuantidade, QUANTIDADE_VAZIA } from "@/services/quantidadeDaOcorrencia";

export const OcorrenciasTab = memo(function OcorrenciasTab() {
  const { ocorrencias, criarOcorrencia, atualizarOcorrencia, stats } = useOcorrenciasPerda();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [quantidade, setQuantidade] = useState(QUANTIDADE_VAZIA);
  const [corrigindo, setCorrigindo] = useState<{ ocorrencia: any; reabrir: boolean } | null>(null);
  const [posicoes, setPosicoes] = useState<{ id: string; codigo: string }[]>([]);
  const [posicaoBaixa, setPosicaoBaixa] = useState<string>("");
  const [parecerAberto, setParecerAberto] = useState(false);
  // Encerrar so vale com o de onde sai: sem isso a tela nao mente, o botao fica travado.
  useEffect(() => {
    if (!open && !parecerAberto) return;
    void buscarPaginado<{ id: string; codigo: string }>((de, ate) =>
      supabase
        .from("posicoes_estoque")
        .select("id, codigo")
        .order("codigo")
        .order("id")
        .range(de, ate) as never
    ).then(({ linhas }) => setPosicoes(linhas));
  }, [open, parecerAberto]);
  const [form, setForm] = useState({
    tipo: "perda",
    zona_detectada: "",
    valor_prejuizo: 0,
  });
  const [, setDetailId] = useState<string | null>(null);
  const [parecer, setParecer] = useState("");
  const [acao, setAcao] = useState("");

  const quantidadeLida = lerQuantidade(quantidade);

  const handleSubmit = () => {
    if (!quantidadeLida) return;
    criarOcorrencia.mutate({
      tipo: form.tipo,
      ...quantidadeLida,
      zona_detectada: form.zona_detectada || undefined,
      valor_prejuizo: form.valor_prejuizo || undefined,
    });
    setOpen(false);
    setForm({ tipo: "perda", zona_detectada: "", valor_prejuizo: 0 });
    setQuantidade(QUANTIDADE_VAZIA);
  };

  const s = stats.data;

  return (
    <div className="space-y-4">
      {s && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-destructive">{s.abertas}</p>
              <p className="text-xs text-muted-foreground">Abertas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{s.investigacao}</p>
              <p className="text-xs text-muted-foreground">Em Investigação</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-muted-foreground">{s.encerradas}</p>
              <p className="text-xs text-muted-foreground">Encerradas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-destructive">
                R$ {(s.prejuizoTotal || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground">Prejuízo Total</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Ocorrências de Perda</h3>
          <p className="text-sm text-muted-foreground">
            Registro formal com investigação e parecer.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive">
              <Plus className="mr-2 h-4 w-4" />
              Registrar Ocorrência
            </Button>
          </DialogTrigger>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Nova Ocorrência de Perda</DialogTitle>
            </DialogHeader>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (criarOcorrencia.isPending) return;
                handleSubmit();
              }}
            >
              <Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v }))}>
                <SelectTrigger aria-label="Tipo de ocorrência">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="perda">Perda</SelectItem>
                  <SelectItem value="avaria">Avaria</SelectItem>
                  <SelectItem value="extravio">Extravio</SelectItem>
                  <SelectItem value="furto">Furto Suspeito</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={form.zona_detectada}
                onValueChange={(v) => setForm((f) => ({ ...f, zona_detectada: v }))}
              >
                <SelectTrigger aria-label="Zona onde detectou">
                  <SelectValue placeholder="Zona onde detectou" />
                </SelectTrigger>
                <SelectContent>
                  {["Recebimento", "Triagem", "PP1", "PP2", "PP3", "Expedição", "BOX"].map((z) => (
                    <SelectItem key={z} value={z}>
                      {z}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <CamposDaQuantidade valor={quantidade} onChange={setQuantidade} />
              <Input
                aria-label="Valor do prejuízo (R$)"
                type="number"
                min={0}
                step="0.01"
                placeholder="Valor do prejuízo (R$)"
                value={form.valor_prejuizo}
                onChange={(e) => setForm((f) => ({ ...f, valor_prejuizo: Number(e.target.value) }))}
              />
              <Button
                type="submit"
                className="w-full"
                variant="destructive"
                disabled={criarOcorrencia.isPending || !quantidadeLida}
              >
                Registrar Ocorrência
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {ocorrencias.isLoading && <p className="text-sm text-muted-foreground">Carregando...</p>}
        {(ocorrencias.data || []).map((oc: any) => (
          <Card key={oc.id} className="border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileWarning className="h-5 w-5 text-destructive" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold">{oc.codigo}</span>
                      <Badge variant="outline" className={statusColor[oc.status] || ""}>
                        {statusLabel[oc.status] || oc.status}
                      </Badge>
                      <Badge variant="outline">{oc.tipo}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Zona: {oc.zona_detectada || "—"} •{" "}
                      {oc.quantidade == null
                        ? t("ocorrencia.desconhecida", {
                            motivo: oc.quantidade_desconhecida_motivo ?? "",
                          })
                        : `Qtd: ${oc.quantidade}`}
                      {oc.quantidade_devolvida
                        ? ` • ${t("ocorrencia.devolvidasResumo", { count: oc.quantidade_devolvida })}`
                        : ""}
                      {oc.valor_prejuizo
                        ? ` • R$ ${Number(oc.valor_prejuizo).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
                        : ""}
                      {" • "}
                      {formatDistanceToNow(new Date(oc.created_at), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setCorrigindo({ ocorrencia: oc, reabrir: oc.status === "encerrado" })
                    }
                  >
                    {t(
                      oc.status === "encerrado"
                        ? "ocorrencia.reabrir"
                        : oc.quantidade == null
                          ? "ocorrencia.informar"
                          : "ocorrencia.corrigir"
                    )}
                  </Button>
                  {oc.status === "aberto" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        atualizarOcorrencia.mutate({ id: oc.id, status: "investigacao" })
                      }
                    >
                      <Eye className="mr-1 h-4 w-4" />
                      Investigar
                    </Button>
                  )}
                  {oc.status === "investigacao" && (
                    <Dialog
                      onOpenChange={(aberto) => {
                        setParecerAberto(aberto);
                        if (!aberto) setPosicaoBaixa("");
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" onClick={() => setDetailId(oc.id)}>
                          <Gavel className="mr-1 h-4 w-4" />
                          Parecer
                        </Button>
                      </DialogTrigger>
                      <DialogContent aria-describedby={undefined}>
                        <DialogHeader>
                          <DialogTitle>Emitir Parecer — {oc.codigo}</DialogTitle>
                        </DialogHeader>
                        <form
                          className="space-y-3"
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (atualizarOcorrencia.isPending) return;
                            atualizarOcorrencia.mutate({
                              id: oc.id,
                              status: "encerrado",
                              parecer,
                              acao_corretiva: acao,
                              posicao_id: posicaoBaixa || null,
                            });
                            setParecer("");
                            setAcao("");
                            setPosicaoBaixa("");
                          }}
                        >
                          <Textarea
                            aria-label="Parecer da investigação"
                            placeholder="Parecer da investigação..."
                            value={parecer}
                            onChange={(e) => setParecer(e.target.value)}
                          />
                          <Textarea
                            aria-label="Ação corretiva recomendada"
                            placeholder="Ação corretiva recomendada..."
                            value={acao}
                            onChange={(e) => setAcao(e.target.value)}
                          />
                          <div className="space-y-1">
                            <Label htmlFor="posicao-baixa">De onde o material sai</Label>
                            <Select value={posicaoBaixa} onValueChange={setPosicaoBaixa}>
                              <SelectTrigger id="posicao-baixa">
                                <SelectValue placeholder="Escolha a posição" />
                              </SelectTrigger>
                              <SelectContent>
                                {posicoes.map((p) => (
                                  <SelectItem key={p.id} value={p.id}>
                                    {p.codigo}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                              Encerrar tira do estoque a quantidade desta perda, uma vez só. Acima de
                              R$ 500 a baixa é da direção.
                            </p>
                          </div>
                          <Button
                            type="submit"
                            className="w-full"
                            disabled={atualizarOcorrencia.isPending || !posicaoBaixa}
                          >
                            Encerrar com Parecer
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </div>
              {oc.parecer && (
                <div className="mt-3 rounded-md bg-muted p-3 text-sm">
                  <p className="mb-1 font-medium">Parecer:</p>
                  <p className="text-muted-foreground">{oc.parecer}</p>
                  {oc.acao_corretiva && (
                    <>
                      <p className="mt-2 mb-1 font-medium">Ação Corretiva:</p>
                      <p className="text-muted-foreground">{oc.acao_corretiva}</p>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {corrigindo && (
          <QuantidadeDaOcorrenciaDialog
            key={corrigindo.ocorrencia.id}
            ocorrencia={corrigindo.ocorrencia}
            reabrir={corrigindo.reabrir}
            enviando={atualizarOcorrencia.isPending}
            onFechar={() => setCorrigindo(null)}
            onConfirmar={(dados) =>
              atualizarOcorrencia.mutate(
                {
                  id: corrigindo.ocorrencia.id,
                  ...dados,
                  ...(corrigindo.reabrir ? { status: "aberto" } : {}),
                },
                { onSuccess: () => setCorrigindo(null) }
              )
            }
          />
        )}
        {!ocorrencias.isLoading && (ocorrencias.data || []).length === 0 && (
          <p className="py-8 text-center text-muted-foreground">Nenhuma ocorrência registrada</p>
        )}
      </div>
    </div>
  );
});
