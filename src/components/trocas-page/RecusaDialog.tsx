import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface RecusaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (justificativa: string) => void;
}

/**
 * Recusar uma troca/devolucao e irreversivel para o cliente e a coluna `resolucao`
 * ficava sempre nula. Este dialogo exige o motivo antes de confirmar.
 */
export function RecusaDialog({ open, onOpenChange, onConfirm }: RecusaDialogProps) {
  const { t } = useTranslation();
  const [justificativa, setJustificativa] = useState("");

  const fechar = (aberto: boolean) => {
    if (!aberto) setJustificativa("");
    onOpenChange(aberto);
  };

  const confirmar = () => {
    const texto = justificativa.trim();
    if (!texto) return;
    onConfirm(texto);
    setJustificativa("");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={fechar}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("common.rejectTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("common.rejectWarning")}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor="justificativa-recusa">{t("common.justification")}</Label>
          <Textarea
            id="justificativa-recusa"
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            placeholder={t("common.justificationPlaceholder")}
            rows={3}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmar}
            disabled={!justificativa.trim()}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {t("common.reject")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
