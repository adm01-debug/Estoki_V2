import { useTranslation } from "react-i18next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LINHAS_NA_PREVIA = 5;

/** Primeiras linhas como serão gravadas, para conferir as colunas antes de confirmar. */
export function PreviaImportacao({ linhas }: { linhas: unknown[] }) {
  const { t } = useTranslation();
  const previa = linhas.slice(0, LINHAS_NA_PREVIA) as Record<string, unknown>[];
  if (previa.length === 0) return null;
  const colunas = [...new Set(previa.flatMap((linha) => Object.keys(linha)))];

  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">
        {t("importador.previa", { mostradas: previa.length, total: linhas.length })}
      </p>
      <div className="max-h-48 overflow-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {colunas.map((coluna) => (
                <TableHead key={coluna}>{coluna}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {previa.map((linha, i) => (
              <TableRow key={i}>
                {colunas.map((coluna) => (
                  <TableCell key={coluna} className="max-w-[160px] truncate">
                    {String(linha[coluna] ?? "")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
