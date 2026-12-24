import { useState, useCallback } from "react";
import { Upload, Loader2, FileText } from "lucide-react";
import { logger } from "@/utils/logger";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TemplateCard } from "./TemplateCard";
import { IMPORT_TEMPLATES, ImportResult } from "./types";
import { ImportResultsCard } from "./ImportResultsCard";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export function ImportSection() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const downloadTemplate = async (templateId: string) => {
    const template = IMPORT_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    const Papa = (await import("papaparse")).default || (await import("papaparse"));
    const csv = Papa.unparse({ fields: template.headers, data: [] });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `template_${templateId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Template ${template.label} baixado!`);
  };

  const handleImport = useCallback(async (file: File, templateId: string) => {
    const template = IMPORT_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    setImporting(true);
    setResult(null);

    const Papa = (await import("papaparse")).default || (await import("papaparse"));
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const importResult: ImportResult = { success: 0, errors: [], total: results.data.length };
        const linhas: { indice: number; dados: Record<string, any> }[] = [];

        // F239: normaliza todas as linhas antes de gravar e manda um INSERT so. Antes era um
        // INSERT por linha da planilha (e uma consulta de SKU por linha em `lotes`), o que
        // transformava uma importação de 500 linhas em ~1000 round-trips.
        const skusLotes = new Set<string>();
        if (templateId === "lotes") {
          results.data.forEach((row: any) => {
            if (row.produto_sku) skusLotes.add(String(row.produto_sku));
          });
        }
        let mapaSkuProduto = new Map<string, string>();
        if (skusLotes.size > 0) {
          // Sem teto e paginado: aqui a consulta e um MAPA sku -> id usado para gravar o lote em
          // cada linha. Truncar em 500 fazia a importacao recusar linha cujo SKU existe.
          try {
            const pg = await buscarPaginado<{ id: string; sku: string }>((de, ate) =>
              supabase
                .from("produtos")
                .select("id, sku")
                .in("sku", [...skusLotes])
                .order("id")
                .range(de, ate)
            );
            mapaSkuProduto = new Map(pg.linhas.map((produto) => [produto.sku, produto.id]));
          } catch (erro: any) {
            setImporting(false);
            toast.error(`Não foi possível consultar os SKUs: ${erro?.message ?? ""}`);
            return;
          }
        }

        results.data.forEach((row: any, i: number) => {
          try {
            if (templateId === "produtos" && (!row.sku || !row.nome)) {
              throw new Error("SKU e nome são obrigatórios");
            }
            if (templateId === "posicoes" && (!row.codigo || !row.tipo)) {
              throw new Error("Código e tipo são obrigatórios");
            }
            if (templateId === "lotes" && (!row.numero_lote || !row.produto_sku)) {
              throw new Error("Número do lote e SKU do produto são obrigatórios");
            }

            const insertData = { ...row };

            if (templateId === "lotes" && row.produto_sku) {
              const produtoId = mapaSkuProduto.get(String(row.produto_sku));
              if (!produtoId) throw new Error(`Produto SKU "${row.produto_sku}" não encontrado`);
              insertData.produto_id = produtoId;
              delete insertData.produto_sku;
              insertData.quantidade_inicial = Number(insertData.quantidade_inicial) || 0;
              insertData.quantidade_atual =
                Number(insertData.quantidade_atual) || insertData.quantidade_inicial;
              insertData.data_recebimento = new Date().toISOString();
            }

            Object.keys(insertData).forEach((key) => {
              if (insertData[key] === "") delete insertData[key];

              const numericFields = [
                "estoque_minimo",
                "estoque_maximo",
                "ponto_pedido",
                "capacidade_kg",
                "quantidade_inicial",
                "quantidade_atual",
              ];
              if (numericFields.includes(key) && insertData[key] !== undefined) {
                insertData[key] = Number(insertData[key]);
              }
            });

            linhas.push({ indice: i, dados: insertData });
          } catch (err: any) {
            importResult.errors.push({
              row: i + 2,
              message: err.message || String(err),
            });
          }
        });

        if (linhas.length > 0) {
          const { error } = await (supabase.from(template.table as any) as any).insert(
            linhas.map((linha) => linha.dados)
          );
          if (!error) {
            importResult.success = linhas.length;
          } else {
            logger.error("Erro ao inserir lote de importação", error, { table: template.table });
            // Uma linha inválida derruba o INSERT inteiro: volta ao modo linha a linha para nao
            // perder as válidas nem esconder qual delas falhou.
            for (const linha of linhas) {
              try {
                const { error: erroLinha } = await (
                  supabase.from(template.table as any) as any
                ).insert(linha.dados);
                if (erroLinha) throw erroLinha;
                importResult.success++;
              } catch (err: any) {
                importResult.errors.push({
                  row: linha.indice + 2,
                  message: err.message || String(err),
                });
              }
            }
          }
        }

        importResult.errors.sort((a, b) => a.row - b.row);

        setResult(importResult);
        setImporting(false);

        if (importResult.errors.length === 0) {
          toast.success(`${importResult.success} registros importados com sucesso!`);
        } else {
          toast.warning(`${importResult.success} importados, ${importResult.errors.length} erros`);
        }
      },
      error: (err) => {
        toast.error(`Erro ao ler arquivo: ${err.message}`);
        setImporting(false);
      },
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && selectedTemplate) {
        handleImport(file, selectedTemplate);
      }
    },
    [selectedTemplate, handleImport]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedTemplate) {
      handleImport(file, selectedTemplate);
    }
    e.target.value = ""; // Reset
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {IMPORT_TEMPLATES.map((t) => (
          <TemplateCard
            key={t.id}
            {...t}
            isSelected={selectedTemplate === t.id}
            onSelect={setSelectedTemplate}
            onDownloadTemplate={downloadTemplate}
          />
        ))}
      </div>

      {selectedTemplate && (
        <Card
          className={`glass-card border-2 border-dashed transition-all ${
            dragOver ? "border-primary bg-primary/5" : "border-border/40"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            {importing ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm font-medium">Importando dados...</p>
              </div>
            ) : (
              <>
                <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
                <p className="mb-1 text-sm font-medium text-foreground">
                  Arraste seu arquivo CSV aqui
                </p>
                <p className="mb-4 text-xs text-muted-foreground">ou clique para selecionar</p>
                <label className="cursor-pointer">
                  <input type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
                  <Button variant="outline" className="gap-2" asChild>
                    <span>
                      <FileText className="h-4 w-4" /> Selecionar arquivo
                    </span>
                  </Button>
                </label>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {result && <ImportResultsCard result={result} />}
    </div>
  );
}
