import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DadosFornecedor, Fornecedor } from "@/services/comprasService";

interface FornecedorFormProps {
  fornecedor: Fornecedor | null;
  salvando: boolean;
  onSalvar: (dados: DadosFornecedor) => void;
}

function FornecedorForm({ fornecedor, salvando, onSalvar }: FornecedorFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(fornecedor?.name ?? "");
  const [email, setEmail] = useState(fornecedor?.email ?? "");
  const [prazo, setPrazo] = useState(String(fornecedor?.lead_time_days ?? 7));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (salvando || !name.trim()) return;
    onSalvar({
      id: fornecedor?.id,
      name,
      email,
      lead_time_days: Math.max(0, Math.round(Number(prazo) || 0)),
    });
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="forn-nome">{t("compras.fornecedor.nome")}</Label>
        <Input id="forn-nome" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="forn-email">{t("compras.fornecedor.email")}</Label>
        <Input
          id="forn-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="forn-prazo">{t("compras.fornecedor.prazo")}</Label>
        <Input
          id="forn-prazo"
          type="number"
          min={0}
          value={prazo}
          onChange={(e) => setPrazo(e.target.value)}
        />
      </div>
      <Button type="submit" className="min-h-12 w-full" disabled={salvando || !name.trim()}>
        {t("compras.fornecedor.salvar")}
      </Button>
    </form>
  );
}

interface FornecedorDialogProps {
  open: boolean;
  onOpenChange: (aberto: boolean) => void;
  fornecedor: Fornecedor | null;
  salvando: boolean;
  onSalvar: (dados: DadosFornecedor) => void;
}

export function FornecedorDialog({ open, onOpenChange, ...resto }: FornecedorDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {resto.fornecedor ? t("compras.fornecedor.editar") : t("compras.fornecedor.novo")}
          </DialogTitle>
          <DialogDescription>{t("compras.fornecedor.descricao")}</DialogDescription>
        </DialogHeader>
        <FornecedorForm {...resto} />
      </DialogContent>
    </Dialog>
  );
}
