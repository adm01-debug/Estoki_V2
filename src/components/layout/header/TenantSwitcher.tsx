import { useTranslation } from "react-i18next";
import { Building } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTenant } from "@/contexts/TenantContext";
import { cn } from "@/lib/utils";

/**
 * Seletor de tenant (unidade/empresa) do header.
 *
 * Mesmo padrão visual e de posição do `FilialSwitcher`, mas troca o tenant via
 * `TenantContext.setTenant` em vez da filial. Some quando o usuário tem um tenant só
 * (nada a escolher) ou enquanto a lista carrega.
 */
export function TenantSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { tenants, tenantAtual, setTenant, isLoading } = useTenant();

  if (isLoading || tenants.length < 2) return null;

  return (
    <Select value={tenantAtual ?? undefined} onValueChange={setTenant}>
      <SelectTrigger
        aria-label={t("layout.tenantEmUso")}
        className={cn(
          "h-9 w-auto min-w-[8rem] gap-2 border-border/20 bg-background/50 text-xs",
          "hover:bg-primary/10 focus:ring-2 focus:ring-ring",
          className
        )}
      >
        <Building className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
        <SelectValue placeholder={t("layout.tenant")} />
      </SelectTrigger>
      <SelectContent align="end">
        {tenants.map((tn) => (
          <SelectItem key={tn.id} value={tn.id} className="text-xs">
            {tn.nome}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
