import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ipValido } from "@/services/ipWhitelistService";

interface Props {
  salvando: boolean;
  onSalvar: (v: { ip: string; descricao: string; expiraEm: string }) => Promise<boolean>;
}

export function IpNovoForm({ salvando, onSalvar }: Props) {
  const { t } = useTranslation();
  const [ip, setIp] = useState("");
  const [descricao, setDescricao] = useState("");
  const [expiraEm, setExpiraEm] = useState("");
  const invalido = ip.trim() !== "" && !ipValido(ip);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!ipValido(ip)) return;
    if (await onSalvar({ ip, descricao, expiraEm })) {
      setIp("");
      setDescricao("");
      setExpiraEm("");
    }
  };

  return (
    <form onSubmit={enviar} className="grid gap-3 md:grid-cols-[1fr_1fr_11rem_auto] md:items-end">
      <div className="space-y-1">
        <Label htmlFor="ip-endereco">{t("acessoIp.form.ip")}</Label>
        <Input
          id="ip-endereco"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          placeholder="203.0.113.10"
          aria-invalid={invalido}
          required
        />
        {invalido && <p className="text-xs text-destructive">{t("acessoIp.form.ipInvalido")}</p>}
      </div>
      <div className="space-y-1">
        <Label htmlFor="ip-descricao">{t("acessoIp.form.descricao")}</Label>
        <Input id="ip-descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="ip-expira">{t("acessoIp.form.expira")}</Label>
        <Input
          id="ip-expira"
          type="date"
          value={expiraEm}
          onChange={(e) => setExpiraEm(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={salvando || !ip.trim() || invalido} className="gap-2">
        <Plus className="h-4 w-4" aria-hidden="true" />
        {t("acessoIp.form.adicionar")}
      </Button>
    </form>
  );
}
