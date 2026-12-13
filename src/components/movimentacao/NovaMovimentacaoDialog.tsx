import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";

import { ProdutoSearchSelect } from "@/components/common/ProdutoSearchSelect";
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
import type { MovimentacaoInput, TipoMovimentacao } from "@/types/movimentacao";

import { MovimentacaoDetalhesForm } from "./MovimentacaoDetalhesForm";
import { MovimentacaoTipoSelector } from "./MovimentacaoTipoSelector";

interface NovaMovimentacaoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** `registrarMovimentacao` de `useMovimentacoes`; devolve false quando falha. */
  onRegistrar: (input: MovimentacaoInput) => Promise<boolean>;
  onRegistrada?: () => void;
}

const FORM_VAZIO = { localizacao: "", localizacao_origem: "", quantidade: 1, descricao: "" };

export function NovaMovimentacaoDialog({
  open,
  onOpenChange,
  onRegistrar,
  onRegistrada,
}: NovaMovimentacaoDialogProps) {
  const { t } = useTranslation();
  const [tipoMovimento, setTipoMovimento] = useState<TipoMovimentacao>("armazenamento");
  const [produtoId, setProdutoId] = useState("");
  const [formData, setFormData] = useState(FORM_VAZIO);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);

  const exigeOrigem = tipoMovimento === "transferencia" || tipoMovimento === "armazenamento";

  const validar = () => {
    const erros: Record<string, string> = {};
    if (!produtoId) erros.produto_id = t("movimentacoes.nova.erroProduto");
    if (!formData.localizacao.trim()) erros.localizacao = t("movimentacoes.nova.erroLocalizacao");
    if (exigeOrigem && !formData.localizacao_origem.trim())
      erros.localizacao_origem = t("movimentacoes.nova.erroOrigem");
    if (!formData.quantidade || formData.quantidade < 1)
      erros.quantidade = t("movimentacoes.nova.erroQuantidade");
    if (formData.descricao.trim().length < 3)
      erros.descricao = t("movimentacoes.nova.erroDescricao");
    setFormErrors(erros);
    return Object.keys(erros).length === 0;
  };

  const fechar = () => {
    setTipoMovimento("armazenamento");
    setProdutoId("");
    setFormData(FORM_VAZIO);
    setFormErrors({});
    onOpenChange(false);
  };

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (salvando || !validar()) return;
    setSalvando(true);
    try {
      const ok = await onRegistrar({
        tipo: tipoMovimento,
        produto_id: produtoId,
        quantidade: formData.quantidade,
        localizacao: formData.localizacao.trim(),
        localizacao_origem: exigeOrigem ? formData.localizacao_origem.trim() : undefined,
        descricao: formData.descricao.trim(),
      });
      if (ok) {
        onRegistrada?.();
        fechar();
      }
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(true) : fechar())}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("movimentacoes.nova.titulo")}</DialogTitle>
          <DialogDescription>{t("movimentacoes.nova.descricao")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={submeter} className="space-y-4">
          <MovimentacaoTipoSelector
            tipoMovimento={tipoMovimento}
            setTipoMovimento={setTipoMovimento}
          />

          <div className="rounded-xl border border-border bg-card p-4">
            <Label htmlFor="nova-mov-produto" className="mb-2 block text-sm font-medium">
              {t("movimentacoes.nova.produto")}
            </Label>
            <ProdutoSearchSelect
              id="nova-mov-produto"
              value={produtoId}
              ariaLabel={t("movimentacoes.nova.produto")}
              onChange={(id) => {
                setProdutoId(id);
                setFormErrors((prev) => ({ ...prev, produto_id: "" }));
              }}
            />
            {formErrors.produto_id && (
              <p className="mt-1 text-xs text-destructive">{formErrors.produto_id}</p>
            )}
          </div>

          <MovimentacaoDetalhesForm
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
            setFormErrors={setFormErrors}
            tipoMovimento={tipoMovimento}
          />
          {formErrors.localizacao_origem && (
            <p className="text-xs text-destructive">{formErrors.localizacao_origem}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={fechar} disabled={salvando}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {t("movimentacoes.nova.salvar")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
