import { useState } from "react";
import { Key, Plus, Copy, ShieldOff, Loader2, AlertCircle } from "lucide-react";
import { SEO } from "@/components/common/SEO";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useChavesIndicadores360, type ChaveEmitida } from "@/hooks/useChavesIndicadores360";

const dataBR = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "—";

// Chaves da porta indicadores-360: e por aqui que o painel Promo 360 le os numeros do Estoque.
// Sem chave emitida a porta recusa, e o painel nao mostra nada deste sistema.
export default function ChavesIndicadores360() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const {
    data: chaves = [],
    isLoading,
    isError,
    error,
    refetch,
    emitir,
    revogar,
  } = useChavesIndicadores360();
  const [nome, setNome] = useState("");
  const [empresaId, setEmpresaId] = useState("");
  const [expiraEm, setExpiraEm] = useState("");
  const [emitida, setEmitida] = useState<ChaveEmitida | null>(null);

  const criar = async () => {
    if (!nome.trim()) {
      toast({
        title: "Dê um nome à chave",
        description: "Use o nome de quem vai ler, como Promo 360.",
        variant: "destructive",
      });
      return;
    }
    try {
      const chave = await emitir.mutateAsync({
        nome: nome.trim(),
        empresaId,
        expiraEm: expiraEm || null,
      });
      setEmitida(chave);
      setNome("");
      setEmpresaId("");
      setExpiraEm("");
      toast({ title: "Chave emitida", description: "Copie agora: ela não pode ser lida de novo." });
    } catch (erro) {
      toast({
        title: "Não foi possível emitir a chave",
        description: erro instanceof Error ? erro.message : "Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const copiar = async (valor: string) => {
    try {
      await navigator.clipboard.writeText(valor);
      toast({ title: "Chave copiada", description: "Entregue por canal seguro." });
    } catch {
      toast({
        title: "Não foi possível copiar",
        description: "Selecione o texto e copie à mão.",
        variant: "destructive",
      });
    }
  };

  const desligar = async (id: string) => {
    try {
      await revogar.mutateAsync(id);
      toast({ title: "Chave revogada", description: "Ela deixa de valer na hora." });
    } catch (erro) {
      toast({
        title: "Não foi possível revogar",
        description: erro instanceof Error ? erro.message : "Tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <AppLayout>
      <SEO
        title={t("chaves360.titulo")}
        description="Chaves de leitura da porta indicadores-360 do Estoque."
      />
      <PageTransition>
        <div className="space-y-6 p-4 md:p-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{t("chaves360.titulo")}</h1>
            <p className="text-sm text-muted-foreground">{t("chaves360.explicacao")}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" /> {t("chaves360.emitir")}
              </CardTitle>
              <CardDescription>{t("chaves360.descricaoEmissao")}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="chave-nome">{t("chaves360.nomeLabel")}</Label>
                <Input
                  id="chave-nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder={t("chaves360.exemploNome")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="chave-empresa">{t("chaves360.empresa")}</Label>
                <Input
                  id="chave-empresa"
                  value={empresaId}
                  onChange={(e) => setEmpresaId(e.target.value)}
                  placeholder={t("chaves360.exemploEmpresa")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="chave-expira">{t("chaves360.valeAte")}</Label>
                <Input
                  id="chave-expira"
                  type="date"
                  value={expiraEm}
                  onChange={(e) => setExpiraEm(e.target.value)}
                />
              </div>
              <div className="sm:col-span-3">
                <Button onClick={criar} disabled={emitir.isPending}>
                  {emitir.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Key className="mr-2 h-4 w-4" />
                  )}
                  Emitir chave
                </Button>
              </div>
            </CardContent>
          </Card>

          {emitida && (
            <Card className="border-primary/40">
              <CardHeader>
                <CardTitle>{t("chaves360.guardeAgora")}</CardTitle>
                <CardDescription>{emitida.aviso}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <code className="block rounded-md bg-muted p-3 text-sm break-all">
                  {emitida.chave}
                </code>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => copiar(emitida.chave)}>
                    <Copy className="mr-2 h-4 w-4" /> Copiar
                  </Button>
                  <Button variant="ghost" onClick={() => setEmitida(null)}>
                    {t("chaves360.jaGuardei")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{t("chaves360.emitidas")}</CardTitle>
              <CardDescription>{t("chaves360.descricaoLista")}</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> {t("chaves360.carregando")}
                </div>
              )}
              {isError && (
                <div className="flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-sm">
                  <AlertCircle className="mt-0.5 h-4 w-4 text-destructive" />
                  <div className="flex-1">
                    <p>
                      Não foi possível carregar as chaves:{" "}
                      {error instanceof Error ? error.message : "erro desconhecido"}.
                    </p>
                    <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>
                      {t("chaves360.tentarDeNovo")}
                    </Button>
                  </div>
                </div>
              )}
              {!isLoading && !isError && chaves.length === 0 && (
                <p className="py-6 text-sm text-muted-foreground">{t("chaves360.vazio")}</p>
              )}
              {chaves.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("chaves360.colunaNome")}</TableHead>
                      <TableHead>{t("chaves360.colunaEmpresa")}</TableHead>
                      <TableHead>{t("chaves360.colunaCriada")}</TableHead>
                      <TableHead>{t("chaves360.colunaValeAte")}</TableHead>
                      <TableHead>{t("chaves360.colunaSituacao")}</TableHead>
                      <TableHead className="text-right">{t("chaves360.colunaAcao")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {chaves.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.nome}</TableCell>
                        <TableCell>{c.empresa_id || "—"}</TableCell>
                        <TableCell>{dataBR(c.criado_em)}</TableCell>
                        <TableCell>{dataBR(c.expira_em)}</TableCell>
                        <TableCell>
                          <Badge variant={c.ativo ? "default" : "secondary"}>
                            {c.ativo
                              ? t("chaves360.situacaoAtiva")
                              : t("chaves360.situacaoRevogada")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {c.ativo && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => desligar(c.id)}
                              disabled={revogar.isPending}
                            >
                              <ShieldOff className="mr-2 h-4 w-4" /> Revogar
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
