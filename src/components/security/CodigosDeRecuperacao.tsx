import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Key, Loader2, Copy, Check, Download, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  contarCodigosBackup,
  consumirCodigoBackup,
  codigoBackupValido,
  gerarCodigosBackup,
} from "@/lib/mfaCodigosBackup";

/**
 * F725 — codigo de recuperacao em dois momentos:
 *  - ja tem MFA ativo: gera lote novo (10 codigos, exibidos uma unica vez);
 *  - login sem o celular: o `/2fa` usa `modoRecuperacao` para trocar o TOTP pelo
 *    codigo de backup.
 */
interface CodigosDeRecuperacaoProps {
  temFatorAtivo: boolean;
  modoRecuperacao?: boolean;
  onCodigoAceito?: () => void;
  onCancelarRecuperacao?: () => void;
}

const ROTULO_ERRO = "Codigo invalido ou ja utilizado. Tente outro.";

export function CodigosDeRecuperacao({
  temFatorAtivo,
  modoRecuperacao = false,
  onCodigoAceito,
  onCancelarRecuperacao,
}: CodigosDeRecuperacaoProps) {
  const { user } = useAuth();
  const [restantes, setRestantes] = useState<number | null>(null);
  const [codigos, setCodigos] = useState<string[]>([]);
  const [codigoDigitado, setCodigoDigitado] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const carregar = useCallback(async () => {
    if (!user?.id || !temFatorAtivo) {
      setRestantes(0);
      return;
    }
    setRestantes(await contarCodigosBackup());
  }, [user?.id, temFatorAtivo]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const handleGerar = async () => {
    setCarregando(true);
    try {
      const { codigos: novos, erro } = await gerarCodigosBackup();
      if (erro) {
        toast.error(`Nao foi possivel gerar os codigos: ${erro}`);
        return;
      }
      setCodigos(novos);
      setCopiado(false);
      await carregar();
      toast.success("Codigos gerados. Guarde-os agora: eles nao aparecem de novo.");
    } finally {
      setCarregando(false);
    }
  };

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(codigos.join("\n"));
      setCopiado(true);
      toast.success("Codigos copiados");
    } catch {
      toast.error("O navegador bloqueou a copia. Selecione os codigos manualmente.");
    }
  };

  const handleBaixar = () => {
    const conteudo = [
      "Estoki — codigos de recuperacao de acesso",
      `Conta: ${user?.email ?? ""}`,
      "",
      "Cada codigo funciona uma unica vez. Guarde em local seguro e offline.",
      "",
      ...codigos,
    ].join("\n");
    const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "estoki-codigos-recuperacao.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleUsarCodigo = async () => {
    if (!codigoBackupValido(codigoDigitado)) {
      toast.error("O codigo tem 10 caracteres.");
      return;
    }
    setCarregando(true);
    try {
      const aceito = await consumirCodigoBackup(codigoDigitado);
      if (!aceito) {
        toast.error(ROTULO_ERRO);
        return;
      }
      setCodigoDigitado("");
      await carregar();
      toast.success(
        "Acesso liberado. O autenticador antigo foi removido: ative um novo em Seguranca e gere um lote novo de codigos."
      );
      onCodigoAceito?.();
    } finally {
      setCarregando(false);
    }
  };

  if (modoRecuperacao) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Digite um dos codigos de recuperacao que voce guardou. Ele vale uma unica vez e nao
          substitui o codigo do aplicativo autenticador.
        </p>
        <div className="space-y-2">
          <Label htmlFor="codigo-recuperacao">Codigo de recuperacao</Label>
          <Input
            id="codigo-recuperacao"
            value={codigoDigitado}
            onChange={(e) => setCodigoDigitado(e.target.value)}
            placeholder="ABCDE-FGHIJ"
            autoComplete="one-time-code"
            autoFocus
          />
        </div>
        <div className="flex gap-2">
          {onCancelarRecuperacao && (
            <Button variant="outline" onClick={onCancelarRecuperacao} className="flex-1">
              Voltar
            </Button>
          )}
          <Button
            onClick={handleUsarCodigo}
            disabled={carregando || !codigoBackupValido(codigoDigitado)}
            className="flex-1"
          >
            {carregando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Usar codigo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/10 p-3">
            <Key className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="flex items-center gap-2">
              Codigos de Recuperacao
              <Badge variant={(restantes ?? 0) > 0 ? "default" : "secondary"}>
                {restantes === null ? "..." : `${restantes} disponivel(is)`}
              </Badge>
            </CardTitle>
            <CardDescription>
              Codigos de uso unico para entrar quando voce nao tiver o celular
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!temFatorAtivo ? (
          <p className="text-sm text-muted-foreground">
            Ative primeiro o aplicativo autenticador (TOTP). Os codigos de recuperacao protegem
            aquele segundo fator.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Cada codigo funciona uma unica vez. Gerar um lote novo substitui todos os anteriores.
            </p>

            {codigos.length > 0 && (
              <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <ShieldCheck className="h-4 w-4" />
                  Guarde agora — este lote nao sera exibido de novo
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                  {codigos.map((codigo) => (
                    <span key={codigo} className="rounded bg-background px-2 py-1">
                      {codigo}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleCopiar}>
                    {copiado ? (
                      <Check className="mr-2 h-4 w-4" />
                    ) : (
                      <Copy className="mr-2 h-4 w-4" />
                    )}
                    Copiar
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleBaixar}>
                    <Download className="mr-2 h-4 w-4" />
                    Baixar .txt
                  </Button>
                </div>
              </div>
            )}

            <Button onClick={handleGerar} disabled={carregando}>
              {carregando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {codigos.length > 0 ? "Gerar lote novo" : "Gerar codigos de recuperacao"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default CodigosDeRecuperacao;
