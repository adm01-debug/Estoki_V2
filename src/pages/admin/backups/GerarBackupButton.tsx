import { Loader2, DatabaseBackup } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

interface GerarBackupButtonProps {
  gerando: boolean;
  onGerar: () => void;
}

export function GerarBackupButton({ gerando, onGerar }: GerarBackupButtonProps) {
  const { t } = useTranslation();
  return (
    <Button onClick={onGerar} disabled={gerando} className="gap-2">
      {gerando ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
      )}
      {gerando ? t("backups.gerando") : t("backups.gerar")}
    </Button>
  );
}
