import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BackButton } from "@/components/molecules/navigation/BackButton";
import { ShieldX, Home, LogIn } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface EstadoAcessoNegado {
  requiredRole?: string;
  from?: string;
}

const Unauthorized = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const estado = (location.state ?? null) as EstadoAcessoNegado | null;

  return (
    <TooltipProvider>
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="space-y-6 p-8 text-center">
          <ShieldX className="mx-auto h-24 w-24 text-destructive" aria-hidden="true" />
          <h1 className="text-4xl font-bold">{t("experiencia.acessoNegado.titulo")}</h1>
          <p className="max-w-md text-muted-foreground">
            {t("experiencia.acessoNegado.descricao")}
          </p>
          {estado?.requiredRole && (
            <p className="max-w-md text-sm text-muted-foreground">
              {t("experiencia.acessoNegado.papelExigido", { papel: estado.requiredRole })}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-4">
            <BackButton variant="outline" fallbackPath="/" />
            <Button onClick={() => navigate("/auth")}>
              <LogIn className="mr-2 h-4 w-4" aria-hidden="true" />
              {t("experiencia.acessoNegado.entrar")}
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">
                <Home className="mr-2 h-4 w-4" aria-hidden="true" />
                {t("experiencia.acessoNegado.inicio")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default Unauthorized;
