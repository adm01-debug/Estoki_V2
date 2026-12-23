import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AssinaturaDigital } from "./AssinaturaDigital";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { PenLine, Check, Upload } from "lucide-react";

interface AssinaturaConferenciaDialogProps {
  recebimentoId: string;
  onSuccess?: (assinaturaUrl: string) => void;
  trigger?: React.ReactNode;
  assinaturaExistente?: string;
}

export function AssinaturaConferenciaDialog({
  recebimentoId,
  onSuccess,
  trigger,
  assinaturaExistente,
}: AssinaturaConferenciaDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSaveAssinatura = async (assinaturaBase64: string) => {
    setLoading(true);

    try {
      // Converter base64 para blob
      const response = await fetch(assinaturaBase64);
      const blob = await response.blob();

      // F692: a policy do bucket exige que a primeira pasta do caminho seja o id do
      // usuário (storage.foldername(name))[1] = auth.uid(); gravar tudo em
      // "assinaturas/" fazia o upload ser recusado e a prova de entrega nunca salvava.
      const { data: usuario, error: erroUsuario } = await supabase.auth.getUser();
      if (erroUsuario || !usuario?.user?.id) {
        throw erroUsuario ?? new Error("Sessão expirada; entre de novo para assinar.");
      }
      const fileName = `${usuario.user.id}/assinaturas/${recebimentoId}-${Date.now()}.png`;

      // Upload para o storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("triagem-fotos")
        .upload(fileName, blob, {
          contentType: "image/png",
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      // URL assinada, nao publica: a assinatura e dado pessoal do destinatario e
      // uma URL publica fica legivel por qualquer um que a obtenha, para sempre.
      // 7 dias e o mesmo prazo usado em useTriagemFotos.
      const { data: urlData, error: urlError } = await supabase.storage
        .from("triagem-fotos")
        .createSignedUrl(fileName, 60 * 60 * 24 * 7);

      if (urlError || !urlData?.signedUrl) {
        throw urlError ?? new Error("Nao foi possivel gerar a URL da assinatura");
      }

      const assinaturaUrl = urlData.signedUrl;

      // Grava o CAMINHO do arquivo, nao a URL assinada: a URL expira em 7 dias e o
      // registro ficaria com um link morto. O caminho nao expira e pode ser assinado
      // de novo quando a assinatura for exibida.
      const resultado = await supabase
        .from("lotes")
        .update({
          observacoes_conferencia: `Assinatura digital registrada: ${fileName}`,
          data_conferencia: new Date().toISOString(),
        })
        .eq("id", recebimentoId)
        .select("id");

      // O arquivo subiu, mas se o lote não recebeu o caminho a assinatura não existe de fato.
      exigirLinhaAfetada(resultado, "registrar a assinatura no lote");

      toast.success("Assinatura registrada com sucesso!");
      setOpen(false);
      onSuccess?.(assinaturaUrl);
    } catch (error) {
      if (import.meta.env.DEV) console.error("Erro ao salvar assinatura:", error);
      toast.error("Erro ao salvar assinatura. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (assinaturaExistente) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="border-green-600 text-green-600">
          <Check className="mr-1 h-3 w-3" />
          Assinado
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => window.open(assinaturaExistente, "_blank")}
        >
          Ver assinatura
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <PenLine className="mr-2 h-4 w-4" />
            Assinar Conferência
          </Button>
        )}
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PenLine className="h-5 w-5" />
            Assinatura Digital
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Upload className="mb-4 h-8 w-8 animate-pulse text-primary" />
            <p className="text-muted-foreground">Salvando assinatura...</p>
          </div>
        ) : (
          <AssinaturaDigital
            onSave={handleSaveAssinatura}
            onCancel={() => setOpen(false)}
            label="Assine para confirmar a conferência"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
