import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Contagem } from "@/hooks/useInventarioCiclico/types";

interface Props {
  contagem: Contagem | null;
  onClose: () => void;
  onConfirm: (contagem: Contagem, justificativa: string) => Promise<boolean>;
}

const MINIMO = 5;

export function AceitarContagemDialog({ contagem, onClose, onConfirm }: Props) {
  const { t } = useTranslation();
  const [justificativa, setJustificativa] = useState("");
  const [salvando, setSalvando] = useState(false);

  const final = contagem ? (contagem.quantidade_recontada ?? contagem.quantidade_contada ?? 0) : 0;
  const valida = justificativa.trim().length >= MINIMO;

  const fechar = () => {
    if (salvando) return;
    setJustificativa("");
    onClose();
  };

  const confirmar = async () => {
    if (!contagem || !valida || salvando) return;
    setSalvando(true);
    try {
      const ok = await onConfirm(contagem, justificativa.trim());
      if (ok) {
        setJustificativa("");
        onClose();
      }
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={contagem !== null} onOpenChange={(aberto) => !aberto && fechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("inventarioCiclico.aceitar.titulo")}</DialogTitle>
          <DialogDescription>
            {t("inventarioCiclico.aceitar.descricao", {
              produto: contagem?.produto_nome ?? contagem?.produto_id ?? "",
              sistema: contagem?.quantidade_sistema ?? 0,
              contado: final,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="justificativa-contagem">
            {t("inventarioCiclico.aceitar.justificativa")}
          </Label>
          <Textarea
            id="justificativa-contagem"
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            placeholder={t("inventarioCiclico.aceitar.placeholder")}
            disabled={salvando}
          />
          <p className="text-xs text-muted-foreground">
            {t("inventarioCiclico.aceitar.aviso", { minimo: MINIMO })}
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={fechar} disabled={salvando}>
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={confirmar} disabled={!valida || salvando}>
            {salvando && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {t("inventarioCiclico.aceitar.confirmar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
