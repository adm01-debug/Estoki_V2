import { Database } from "@/integrations/supabase/types";
import { logger } from "@/utils/logger";
import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IMPORT_TEMPLATES } from "./types";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/** Tamanho da pagina na leitura para exportacao. */
const TAMANHO_PAGINA_EXPORT = 500;
/** Teto de seguranca: acima disso o arquivo deixa de ser util para conferencia. */
export const LIMITE_MAXIMO_EXPORT = 20000;

/**
 * Le a tabela inteira em paginas ordenadas por `created_at`.
 *
 * F423: antes era `.select("*").limit(5000)` sem `order` — acima de 5.000 linhas
 * o usuario recebia um recorte arbitrario, sem saber que faltava dado.
 */
async function lerTodasAsLinhas(
  tabela: string
): Promise<{ linhas: Record<string, unknown>[]; truncado: boolean }> {
  const linhas: Record<string, unknown>[] = [];
  let pagina = 0;
  let truncado = false;

  for (;;) {
    const { data, error } = await (supabase as any)
      .from(tabela)
      .select("*")
      .order("created_at", { ascending: false })
      .range(pagina * TAMANHO_PAGINA_EXPORT, (pagina + 1) * TAMANHO_PAGINA_EXPORT - 1);

    if (error) throw error;

    const lote = (data ?? []) as Record<string, unknown>[];
    // E314: lote de prova nao sai na planilha; linha sem a marca passa.
    linhas.push(...lote.filter((l) => l.eh_teste !== true));

    if (lote.length < TAMANHO_PAGINA_EXPORT) break;
    if (linhas.length >= LIMITE_MAXIMO_EXPORT) {
      truncado = true;
      break;
    }
    pagina++;
  }

  return { linhas, truncado };
}

export function ExportSection() {
  const [exporting, setExporting] = useState<string | null>(null);

  const exportData = async (templateId: string) => {
    const template = IMPORT_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    setExporting(templateId);
    try {
      const { linhas: data, truncado } = await lerTodasAsLinhas(template.table);

      if (data.length === 0) {
        toast.info(`Nenhum dado encontrado na tabela ${template.label}`);
        return;
      }

      const Papa = (await import("papaparse")).default || (await import("papaparse"));
      const csv = Papa.unparse(data);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `export_${templateId}_${new Date().toISOString().split("T")[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      if (truncado) {
        toast.warning(
          `${data.length} registros exportados — o limite de ${LIMITE_MAXIMO_EXPORT} foi atingido e há mais linhas na tabela.`
        );
      } else {
        toast.success(`${data.length} registros exportados!`);
      }
    } catch (err) {
      const error = err as Error;
      logger.error("Erro na exportação", error);
      toast.error(`Erro na exportação: ${error.message || String(err)}`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {IMPORT_TEMPLATES.map((t) => (
        <Card key={t.id} className="glass-card border-border/30">
          <CardContent className="p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <t.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{t.label}</p>
                <p className="text-xs text-muted-foreground">{t.description}</p>
              </div>
            </div>
            <Button
              onClick={() => exportData(t.id)}
              disabled={exporting !== null}
              className="w-full gap-2"
              variant="outline"
            >
              {exporting === t.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Exportar CSV
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
