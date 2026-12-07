import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Building2 } from "lucide-react";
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
 * Seletor de filial (armazem) do header.
 *
 * `useFilialAtual` alimenta 11 hooks de dado, mas ate agora nao havia como escolher entre as
 * filiais: o provider caia sempre na primeira em ordem de codigo. Com 4 armazens ativos no
 * banco, todo mundo lia a mesma unidade e nao tinha como mudar.
 *
 * Some quando o usuario tem uma filial so (nada a escolher) ou enquanto a lista carrega.
 * A troca e de TELA, nao de isolamento: quem isola linha e a RLS (ver TenantContext.tsx).
 */
export function FilialSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { filiais, filialAtual, setFilialAtual, isLoading } = useTenant();

  const ativas = useMemo(() => filiais.filter((f) => f.ativo), [filiais]);

  if (isLoading || ativas.length < 2) return null;

  return (
    <Select value={filialAtual ?? undefined} onValueChange={setFilialAtual}>
      <SelectTrigger
        aria-label={t("layout.filialEmUso")}
        className={cn(
          "h-9 w-auto min-w-[8rem] gap-2 border-border/20 bg-background/50 text-xs",
          "hover:bg-primary/10 focus:ring-2 focus:ring-ring",
          className
        )}
      >
        <Building2 className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
        <SelectValue placeholder={t("layout.filial")} />
      </SelectTrigger>
      <SelectContent align="end">
        {ativas.map((f) => (
          <SelectItem key={f.id} value={f.id} className="text-xs">
            {f.codigo} — {f.nome}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
