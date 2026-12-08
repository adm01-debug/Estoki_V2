import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";

interface NovoLoteDialogProps {
  onSuccess?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * V056 — a edge `create-lot` existia testada e sem nenhum caminho de UI.
 * Este dialogo e esse caminho: cria o lote com a RLS do chamador (admin/supervisor).
 */
export function NovoLoteDialog({
  onSuccess,
  open: openExterno,
  onOpenChange,
}: NovoLoteDialogProps) {
  const { t } = useTranslation();
  const [openInterno, setOpenInterno] = useState(false);
  const open = openExterno ?? openInterno;
  const setOpen = (v: boolean) => {
    setOpenInterno(v);
    onOpenChange?.(v);
  };

  const [numeroLote, setNumeroLote] = useState("");
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [fabricacao, setFabricacao] = useState("");
  const [validade, setValidade] = useState("");
  const [salvando, setSalvando] = useState(false);

  const { data: produtos = [] } = useQuery({
    queryKey: ["produtos-para-lote"],
    enabled: open,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("produtos")
        .select("id, sku, nome")
        .order("nome")
        .limit(500);
      if (error) throw error;
      return data || [];
    },
  });

  const limpar = () => {
    setNumeroLote("");
    setProdutoId("");
    setQuantidade("");
    setFabricacao("");
    setValidade("");
  };

  const handleSalvar = async () => {
    const qtd = Number(quantidade);
    if (!numeroLote.trim()) return toast.error("Informe o número do lote");
    if (!produtoId) return toast.error("Selecione o produto");
    if (!Number.isFinite(qtd) || qtd <= 0) return toast.error("Quantidade deve ser maior que zero");

    setSalvando(true);
    const { data, error } = await supabase.functions.invoke("create-lot", {
      body: {
        lotNumber: numeroLote.trim(),
        productId: produtoId,
        quantity: qtd,
        manufacturingDate: fabricacao || undefined,
        expirationDate: validade || undefined,
      },
    });
    setSalvando(false);

    if (error || (data as { error?: string } | null)?.error) {
      const msg =
        (data as { error?: string } | null)?.error ||
        (error instanceof Error ? error.message : "Não foi possível criar o lote");
      toast.error(msg);
      return;
    }

    toast.success(`Lote ${numeroLote.trim()} criado`);
    limpar();
    setOpen(false);
    onSuccess?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-10 gap-2 rounded-xl">
          <Plus className="h-4 w-4" />
          {t("lotes.novoLote")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{t("lotes.novoLote")}</DialogTitle>
          <DialogDescription>{t("lotes.descricaoNovoLote")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="lote-numero">{t("lotes.numeroLote")}</Label>
            <Input
              id="lote-numero"
              value={numeroLote}
              onChange={(e) => setNumeroLote(e.target.value)}
              placeholder={t("lotes.numeroLotePlaceholder")}
              maxLength={80}
            />
          </div>

          <div className="space-y-1.5">
            <Label>{t("lotes.produto")}</Label>
            <Select value={produtoId} onValueChange={setProdutoId}>
              <SelectTrigger aria-label={t("lotes.produto")}>
                <SelectValue placeholder={t("lotes.selecioneProduto")} />
              </SelectTrigger>
              <SelectContent>
                {produtos.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.sku ? `${p.sku} — ` : ""}
                    {p.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lote-qtd">{t("lotes.quantidade")}</Label>
            <Input
              id="lote-qtd"
              type="number"
              min={1}
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="lote-fab">{t("lotes.fabricacao")}</Label>
              <Input
                id="lote-fab"
                type="date"
                value={fabricacao}
                onChange={(e) => setFabricacao(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lote-val">{t("lotes.validade")}</Label>
              <Input
                id="lote-val"
                type="date"
                value={validade}
                onChange={(e) => setValidade(e.target.value)}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={salvando}>
            {t("lotes.cancelar")}
          </Button>
          <Button onClick={handleSalvar} disabled={salvando}>
            {salvando ? t("lotes.criando") : t("lotes.criarLote")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
