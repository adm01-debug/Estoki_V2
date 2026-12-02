import { History } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRotasRecentes } from "@/hooks/useRecentRoutes";

/**
 * Menu "Recentes" do header (U-028): atalho para as últimas telas visitadas,
 * alimentado pela pilha de `useRecentRoutes`.
 */
export function RecentRoutes() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const rotas = useRotasRecentes();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="hidden hover:bg-primary/10 md:inline-flex"
          aria-label={t("layout.rotasRecentes")}
        >
          <History className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>{t("layout.rotasRecentes")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {rotas.length === 0 ? (
          <DropdownMenuItem disabled>{t("layout.semRotasRecentes")}</DropdownMenuItem>
        ) : (
          rotas.map((rota) => (
            <DropdownMenuItem key={rota.path} onSelect={() => navigate(rota.path)}>
              <span className="truncate">{rota.label}</span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
