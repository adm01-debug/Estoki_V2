import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Barcode as BarcodeIcon } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { barcodeService } from "@/services/barcodeService";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { produtoSchema, type ProdutoFormData } from "./produtoSchema";
import { z } from "zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { useEffect, useRef, useState } from "react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<ProdutoFormData>;
  saving: boolean;
  onSave: (data: ProdutoFormData) => void;
}

export function ProdutoFormDialog({ open, onOpenChange, initialData, saving, onSave }: Props) {
  const { t } = useTranslation();
  const form = useForm<z.input<typeof produtoSchema>, any, ProdutoFormData>({
    resolver: zodResolver(produtoSchema),
    defaultValues: {
      sku: "",
      nome: "",
      descricao: "",
      unidade: "UN",
      estoque_minimo: 0,
      estoque_maximo: 0,
      ponto_pedido: 0,
      peso_unitario: 0,
      fornecedor_principal: "",
      barcode: "",
      ...initialData,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        sku: "",
        nome: "",
        descricao: "",
        unidade: "UN",
        estoque_minimo: 0,
        estoque_maximo: 0,
        ponto_pedido: 0,
        peso_unitario: 0,
        fornecedor_principal: "",
        barcode: "",
        ...initialData,
      });
    }
  }, [open, initialData, form]);

  const handleSubmit = form.handleSubmit((data) => {
    onSave(data);
  });

  const [gerando, setGerando] = useState(false);
  const gerandoRef = useRef(false);

  // Gera um EAN-13 conferindo unicidade na base; e o mesmo codigo que o picking le no scanner.
  const gerarCodigo = async () => {
    if (gerandoRef.current) return;
    gerandoRef.current = true;
    setGerando(true);
    try {
      form.setValue("barcode", await barcodeService.generateBarcode("EAN13"), {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch {
      toast.error(t("produtos.form.erroGerarBarcode"));
    } finally {
      gerandoRef.current = false;
      setGerando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initialData?.sku ? "Editar Produto" : "Novo Produto"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SKU *</FormLabel>
                    <FormControl>
                      <Input {...field} maxLength={50} placeholder="EX: PROD-001" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {["UN", "KG", "L", "M", "CX", "PC", "PAR"].map((u) => (
                          <SelectItem key={u} value={u}>
                            {u}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome *</FormLabel>
                  <FormControl>
                    <Input {...field} maxLength={200} placeholder="Nome do produto" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="descricao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value || ""}
                      maxLength={500}
                      placeholder="Breve descrição..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="estoque_minimo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Est. Mínimo</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(+e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estoque_maximo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Est. Máximo</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(+e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ponto_pedido"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ponto Pedido</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(+e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="peso_unitario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Peso (kg)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        {...field}
                        onChange={(e) => field.onChange(+e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fornecedor_principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fornecedor</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} maxLength={200} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="barcode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("produtos.form.barcode")}</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value || ""}
                        maxLength={50}
                        placeholder={t("produtos.form.barcodePlaceholder")}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={gerarCodigo}
                      disabled={gerando}
                      title={t("produtos.form.gerarBarcode")}
                    >
                      {gerando ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <BarcodeIcon className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Salvar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
