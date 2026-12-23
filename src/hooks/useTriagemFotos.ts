import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export interface FotoTriagem {
  id: string;
  url: string;
  tipo: "geral" | "etiqueta" | "detalhe" | "defeito";
  timestamp: Date;
  uploading?: boolean;
}

interface UseTriagemFotosOptions {
  triagemId?: string;
}

// F691: o bucket aceitava qualquer arquivo. Foto de triagem e evidencia de conferencia, entao
// so entra imagem, e imagem ate 8 MB (o teto que o painel ja mostrava ao estourar).
export const TIPOS_IMAGEM_TRIAGEM = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];
export const TAMANHO_MAX_FOTO_TRIAGEM_BYTES = 8 * 1024 * 1024;

export function arquivoTriagemAceito(file: File): string | null {
  if (!TIPOS_IMAGEM_TRIAGEM.includes(file.type)) {
    return "Envie uma imagem (JPG, PNG, WEBP ou HEIC).";
  }
  if (file.size > TAMANHO_MAX_FOTO_TRIAGEM_BYTES) {
    const mb = (TAMANHO_MAX_FOTO_TRIAGEM_BYTES / (1024 * 1024)).toFixed(0);
    return `A imagem tem ${(file.size / (1024 * 1024)).toFixed(1)} MB; o limite e ${mb} MB.`;
  }
  return null;
}

export function useTriagemFotos(options: UseTriagemFotosOptions = {}) {
  const [fotos, setFotos] = useState<FotoTriagem[]>([]);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const uploadFoto = useCallback(
    async (file: File, tipo: FotoTriagem["tipo"]): Promise<FotoTriagem | null> => {
      if (!user) {
        toast({
          title: "Erro",
          description: "Você precisa estar autenticado para fazer upload",
          variant: "destructive",
        });
        return null;
      }

      const problema = arquivoTriagemAceito(file);
      if (problema) {
        toast({ title: "Arquivo nao aceito", description: problema, variant: "destructive" });
        return null;
      }

      const tempId = `temp-${Date.now()}`;
      const tempFoto: FotoTriagem = {
        id: tempId,
        url: URL.createObjectURL(file),
        tipo,
        timestamp: new Date(),
        uploading: true,
      };

      // Add temp foto to show immediately
      setFotos((prev) => [...prev, tempFoto]);
      setUploading(true);

      try {
        // Create unique file path
        // F304: o nome antes era `Date.now()` + tipo. Duas fotos do mesmo tipo enviadas no mesmo
        // milissegundo (upload multiplo / retry) geravam o mesmo caminho e a segunda sobrescrevia
        // a primeira no bucket, apagando a evidencia. O sufixo aleatorio torna o caminho unico.
        // F284: extensao derivada do MIME, nao de `file.name` — arquivo sem extensao gravava
        // caminho sem sufixo e o bucket recusava o content-type.
        const fileExt = (
          file.type === "image/png" ? "png" : file.type.split("/")[1] || "jpg"
        ).replace("jpeg", "jpg");
        const sufixo = Math.random().toString(36).slice(2, 10);
        const fileName = `${user.id}/${options.triagemId || "novo"}/${Date.now()}-${sufixo}-${tipo}.${fileExt}`;

        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from("triagem-fotos")
          .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (error) throw error;

        // Bucket é privado: gera URL assinada em vez de pública (F035)
        const { data: urlData, error: signedError } = await supabase.storage
          .from("triagem-fotos")
          .createSignedUrl(data.path, 60 * 60 * 24 * 7, { download: false });

        if (signedError || !urlData?.signedUrl) {
          throw signedError || new Error("Falha ao gerar URL assinada");
        }

        const foto: FotoTriagem = {
          id: data.path,
          url: urlData.signedUrl,
          tipo,
          timestamp: new Date(),
          uploading: false,
        };

        // Replace temp foto with real one
        setFotos((prev) => prev.map((f) => (f.id === tempId ? foto : f)));

        return foto;
      } catch (err) {
        if (import.meta.env.DEV) console.error("Erro ao fazer upload:", err);

        // Remove temp foto on error
        setFotos((prev) => prev.filter((f) => f.id !== tempId));

        toast({
          title: "Erro no upload",
          description: err instanceof Error ? err.message : "Falha ao enviar imagem",
          variant: "destructive",
        });
        return null;
      } finally {
        setUploading(false);
      }
    },
    [user, options.triagemId, toast]
  );

  const removeFoto = useCallback(async (fotoId: string) => {
    try {
      // Remove from storage
      const { error } = await supabase.storage.from("triagem-fotos").remove([fotoId]);

      if (error) {
        if (import.meta.env.DEV) console.warn("Erro ao deletar do storage:", error);
      }

      // Remove from state
      setFotos((prev) => prev.filter((f) => f.id !== fotoId));
    } catch (err) {
      if (import.meta.env.DEV) console.error("Erro ao remover foto:", err);
    }
  }, []);

  const addFotoFromFile = useCallback(
    async (file: File, tipo: FotoTriagem["tipo"]) => {
      return uploadFoto(file, tipo);
    },
    [uploadFoto]
  );

  // Helper para verificar requisitos
  const temFotoGeral = fotos.some((f) => f.tipo === "geral" && !f.uploading);
  const temFotoEtiqueta = fotos.some((f) => f.tipo === "etiqueta" && !f.uploading);
  const requisitosAtendidos = temFotoGeral && temFotoEtiqueta;

  // Get all foto URLs for saving
  const getFotosUrls = useCallback((): string[] => {
    return fotos.filter((f) => !f.uploading).map((f) => f.url);
  }, [fotos]);

  // Save fotos to triagem record
  const salvarFotosTriagem = useCallback(
    async (triagemId: string) => {
      const urls = getFotosUrls();

      if (urls.length === 0) return true;

      try {
        const resultado = await supabase
          .from("eventos_triagem")
          .update({ fotos: urls })
          .eq("id", triagemId)
          .select("id");

        exigirLinhaAfetada(resultado, "salvar as fotos da triagem");
        return true;
      } catch (err) {
        if (import.meta.env.DEV) console.error("Erro ao salvar fotos na triagem:", err);
        toast({
          title: "Erro",
          description: "Falha ao salvar fotos na triagem",
          variant: "destructive",
        });
        return false;
      }
    },
    [getFotosUrls, toast]
  );

  return {
    fotos,
    uploading,
    addFotoFromFile,
    removeFoto,
    temFotoGeral,
    temFotoEtiqueta,
    requisitosAtendidos,
    getFotosUrls,
    salvarFotosTriagem,
  };
}
