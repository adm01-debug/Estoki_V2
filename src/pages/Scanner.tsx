import { useNavigate } from "react-router-dom";
import { SEO } from "@/components/common/SEO";
import { lazy, Suspense, useState } from "react";
import { ScannerOCR } from "@/components/scanner/ScannerOCR";
import {
  Package,
  FileText,
  MapPin,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  Loader2,
  History,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
const QRScanner = lazy(() =>
  import("@/components/scanner/QRScanner").then((m) => ({ default: m.QRScanner }))
);
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useScanner, ScanResult } from "@/hooks/useScanner";
import { useBarcodeScanner } from "@/hooks/useBarcodeScanner";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// Mapeamento de status para badges
const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pendente: { label: "Pendente", variant: "secondary" },
  em_triagem: { label: "Em Triagem", variant: "default" },
  aprovado: { label: "Aprovado", variant: "default" },
  reprovado: { label: "Reprovado", variant: "destructive" },
  armazenado: { label: "Armazenado", variant: "default" },
  livre: { label: "Livre", variant: "outline" },
  ocupado: { label: "Ocupado", variant: "default" },
  desconhecido: { label: "Desconhecido", variant: "secondary" },
};

// Mapeamento de tipo para ícones e cores
const tipoConfig: Record<string, { label: string; color: string }> = {
  recebimento: { label: "Recebimento", color: "text-blue-500" },
  triagem: { label: "Triagem", color: "text-amber-500" },
  lote: { label: "Lote", color: "text-green-500" },
  posicao: { label: "Posição", color: "text-purple-500" },
  desconhecido: { label: "Desconhecido", color: "text-gray-500" },
};

export default function ScannerPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  // A tela de conferencia so faz UPDATE em lotes, restrito a admin/supervisor pela RLS
  // (wmsRoutes.tsx:119-146): quem nao pode conferir vai para a lista, nao para "Acesso Negado".
  const { role } = useAuth();
  const podeConferir = role === "admin" || role === "supervisor";
  const [mode, setMode] = useState<"qr" | "ocr">("qr");
  const {
    isScanning,
    isLoading,
    lastResult,
    scanHistory,
    error,
    processQRCode,
    clearLastResult,
    setScanning,
  } = useScanner();

  const handleScanSuccess = async (decodedText: string) => {
    const result = await processQRCode(decodedText);

    if (result) {
      toast({
        title: "QR Code lido com sucesso!",
        description: `${tipoConfig[result.tipo].label}: ${result.produto}`,
      });
    } else if (error) {
      toast({
        title: "Erro ao processar",
        description: error,
        variant: "destructive",
      });
    }
  };

  const handleNavigate = (result: ScanResult) => {
    switch (result.tipo) {
      case "recebimento":
        navigate(podeConferir ? `/recebimento/${result.id}` : "/recebimento");
        break;
      case "triagem":
        navigate(`/triagem/${result.id}`);
        break;
      case "lote":
        navigate(`/lotes?lote=${encodeURIComponent(result.id)}`);
        break;
      case "posicao":
        navigate(`/estoque?posicao=${encodeURIComponent(result.localizacao ?? "")}`);
        break;
      default:
        toast({
          title: "Navegação não disponível",
          description: "Este tipo de item não possui página de detalhes",
          variant: "destructive",
        });
    }
  };

  const handleNewScan = () => {
    clearLastResult();
    setScanning(true);
  };

  // Leitor USB digita o codigo e da Enter: cai no mesmo fluxo do QR da camera.
  useBarcodeScanner((codigo) => {
    void handleScanSuccess(codigo);
  });

  return (
    <>
      <SEO
        title="Scanner"
        path="/scanner"
        description="Leitura rápida de códigos de barras e QR codes para operações no ESTOKI WMS."
      />
      <AppLayout title="Centro de Captura" showBack>
        <div className="mx-auto max-w-[1200px] space-y-8 p-4 md:p-8">
          {/* Seletor de Modo */}
          <div className="mx-auto flex max-w-sm items-center justify-between rounded-2xl border border-border/20 bg-muted/30 p-1.5">
            <Button
              variant={mode === "qr" ? "default" : "ghost"}
              size="sm"
              onClick={() => setMode("qr")}
              className={cn(
                "h-10 flex-1 gap-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all",
                mode === "qr"
                  ? "glow-button"
                  : "text-muted-foreground hover:bg-transparent hover:text-primary"
              )}
            >
              <Package className="h-4 w-4" />
              QR Code
            </Button>
            <Button
              variant={mode === "ocr" ? "default" : "ghost"}
              size="sm"
              onClick={() => setMode("ocr")}
              className={cn(
                "h-10 flex-1 gap-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all",
                mode === "ocr"
                  ? "glow-button"
                  : "text-muted-foreground hover:bg-transparent hover:text-primary"
              )}
            >
              <FileText className="h-4 w-4" />
              OCR
            </Button>
          </div>

          {mode === "ocr" && <ScannerOCR />}

          {mode === "qr" && (
            <>
              {/* Scanner ativo */}
              {isScanning && !lastResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Scanner de QR Code
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mx-auto max-w-md">
                      <Suspense fallback={null}>
                        <QRScanner
                          onScan={handleScanSuccess}
                          onError={(err) => {
                            toast({
                              title: "Erro no scanner",
                              description: err,
                              variant: "destructive",
                            });
                          }}
                        />
                      </Suspense>
                      <p className="mt-4 text-center text-sm text-muted-foreground">
                        Aponte a câmera para o QR Code do produto, lote ou posição
                      </p>
                      <p className="mt-1 text-center text-xs text-muted-foreground">
                        Leitor de código de barras USB também funciona: basta apontar e disparar.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Loading */}
              {isLoading && (
                <Card>
                  <CardContent className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2">Processando QR Code...</span>
                  </CardContent>
                </Card>
              )}

              {/* Resultado do scan */}
              {lastResult && !isLoading && (
                <Card className="glass-card overflow-hidden border-primary/20 bg-primary/5 animate-in fade-in zoom-in-95">
                  <div className="absolute top-0 left-0 h-full w-1 bg-primary/40" />
                  <CardHeader className="border-b border-primary/10 pb-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl border bg-background shadow-xs",
                            tipoConfig[lastResult.tipo].color
                          )}
                        >
                          <Package className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="mb-1 text-[10px] leading-none font-bold tracking-widest text-primary/60 uppercase">
                            Tipo de Captura
                          </p>
                          <CardTitle className="text-lg font-black tracking-tight">
                            {tipoConfig[lastResult.tipo].label}
                          </CardTitle>
                        </div>
                      </div>
                      <Badge
                        className={cn(
                          "rounded-full px-2.5 text-[10px] font-black tracking-widest uppercase",
                          statusConfig[lastResult.status]?.variant === "destructive"
                            ? "bg-destructive text-destructive-foreground"
                            : "bg-primary text-primary-foreground"
                        )}
                      >
                        {statusConfig[lastResult.status]?.label || lastResult.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 p-8">
                    {/* Informações principais */}
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                          Produto / SKU
                        </p>
                        <p className="text-base font-black tracking-tight text-foreground">
                          {lastResult.produto}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                          Documento / Pedido
                        </p>
                        <p className="text-base font-black tracking-tight text-foreground">
                          {lastResult.pedido}
                        </p>
                      </div>
                      {lastResult.lote && (
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                            Lote de Origem
                          </p>
                          <p className="text-base font-black tracking-tight text-foreground">
                            {lastResult.lote}
                          </p>
                        </div>
                      )}
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                          Quantidade Capturada
                        </p>
                        <p className="text-2xl font-black tracking-tighter text-primary">
                          {lastResult.quantidade}{" "}
                          <span className="ml-1 text-xs text-muted-foreground uppercase">
                            unidades
                          </span>
                        </p>
                      </div>
                      {lastResult.localizacao && (
                        <div className="col-span-full flex items-center gap-4 rounded-2xl border border-border/40 bg-background/50 p-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <MapPin className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="mb-1 text-[10px] leading-none font-bold tracking-widest text-muted-foreground uppercase">
                              Localização no Armazém
                            </p>
                            <p className="text-base font-black tracking-tight text-foreground">
                              {lastResult.localizacao}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Datas */}
                    {(lastResult.dataRecebimento ||
                      lastResult.dataTriagem ||
                      lastResult.dataArmazenamento) && (
                      <div className="border-t pt-4">
                        <p className="mb-2 text-sm text-muted-foreground">Histórico</p>
                        <div className="space-y-1 text-sm">
                          {lastResult.dataRecebimento && (
                            <p>
                              Recebido:{" "}
                              {format(new Date(lastResult.dataRecebimento), "dd/MM/yyyy HH:mm", {
                                locale: ptBR,
                              })}
                            </p>
                          )}
                          {lastResult.dataTriagem && (
                            <p>
                              Triado:{" "}
                              {format(new Date(lastResult.dataTriagem), "dd/MM/yyyy HH:mm", {
                                locale: ptBR,
                              })}
                            </p>
                          )}
                          {lastResult.dataArmazenamento && (
                            <p>
                              Armazenado:{" "}
                              {format(new Date(lastResult.dataArmazenamento), "dd/MM/yyyy HH:mm", {
                                locale: ptBR,
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Ações */}
                    <div className="flex gap-3 border-t border-border/20 pt-6">
                      <Button
                        variant="outline"
                        onClick={handleNewScan}
                        className="h-12 flex-1 gap-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all hover:bg-primary/5"
                      >
                        <RotateCcw className="h-4 w-4" /> Novo Scan
                      </Button>
                      {lastResult.tipo !== "desconhecido" && (
                        <Button
                          onClick={() => handleNavigate(lastResult)}
                          className="glow-button h-12 flex-1 gap-2 rounded-xl text-xs font-bold tracking-wider uppercase"
                        >
                          Ver Detalhes <ArrowRight className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Erro */}
              {error && !lastResult && !isLoading && (
                <Card className="border-destructive">
                  <CardContent className="flex items-center gap-4 py-6">
                    <AlertCircle className="h-8 w-8 text-destructive" />
                    <div className="flex-1">
                      <p className="font-medium">Erro ao processar QR Code</p>
                      <p className="text-sm text-muted-foreground">{error}</p>
                    </div>
                    <Button variant="outline" onClick={handleNewScan}>
                      Tentar novamente
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Histórico de scans */}
              {scanHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <History className="h-5 w-5" />
                      Histórico de Scans
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {scanHistory.slice(0, 5).map((item, index) => (
                        <div
                          key={index}
                          className="flex cursor-pointer items-center justify-between rounded-lg bg-muted/50 p-3 transition-colors hover:bg-muted"
                          onClick={() => item.result && handleNavigate(item.result)}
                        >
                          <div className="flex items-center gap-3">
                            <Package
                              className={cn(
                                "h-4 w-4",
                                item.result ? tipoConfig[item.result.tipo].color : "text-gray-500"
                              )}
                            />
                            <div>
                              <p className="text-sm font-medium">
                                {item.result?.produto || "Não encontrado"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {format(item.timestamp, "HH:mm:ss", { locale: ptBR })}
                              </p>
                            </div>
                          </div>
                          {item.result && (
                            <Badge
                              variant={statusConfig[item.result.status]?.variant || "secondary"}
                              className="text-xs"
                            >
                              {statusConfig[item.result.status]?.label || item.result.status}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </AppLayout>
    </>
  );
}
