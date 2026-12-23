import { Download, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BackupArquivo } from "@/services/backupService";

interface BackupsTabelaProps {
  backups: BackupArquivo[];
  /** Nome do arquivo cujo link está sendo gerado agora, se houver. */
  baixando: string | null;
  onBaixar: (nome: string) => void;
}

function formatarTamanho(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function BackupsTabela({ backups, baixando, onBaixar }: BackupsTabelaProps) {
  const { t } = useTranslation();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("backups.colArquivo")}</TableHead>
          <TableHead>{t("backups.colData")}</TableHead>
          <TableHead className="text-right">{t("backups.colTamanho")}</TableHead>
          <TableHead className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
            {t("backups.colAcoes")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {backups.map((b) => (
          <TableRow key={b.nome}>
            <TableCell className="font-mono text-sm">{b.nome}</TableCell>
            <TableCell>{b.criadoEm ? new Date(b.criadoEm).toLocaleString() : "-"}</TableCell>
            <TableCell className="text-right tabular-nums">
              {formatarTamanho(b.tamanhoBytes)}
            </TableCell>
            <TableCell className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
              <Button
                size="sm"
                variant="outline"
                className="gap-2"
                disabled={baixando !== null}
                onClick={() => onBaixar(b.nome)}
                aria-label={t("backups.baixarArquivo", { nome: b.nome })}
              >
                {baixando === b.nome ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                {t("backups.baixar")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
