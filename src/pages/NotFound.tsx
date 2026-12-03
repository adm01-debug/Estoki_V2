import { useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Compass, Home, LayoutDashboard, Search } from "lucide-react";
import { BasePageTemplate } from "@/components/templates/BasePageTemplate";
import { BackButton } from "@/components/molecules/navigation/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAllNavItems } from "@/components/layout/sidebar/sidebarNavData";
import { sugerirRota } from "@/lib/navigation/sugerirRota";
import { trackEvent } from "@/lib/analytics";

const NotFound = () => {
  const location = useLocation();
  const { t } = useTranslation();

  const sugestao = useMemo(
    () =>
      sugerirRota(
        location.pathname,
        getAllNavItems().map((item) => item.path)
      ),
    [location.pathname]
  );

  useEffect(() => {
    // U-168: o path tentado e o unico dado util para dimensionar link quebrado.
    trackEvent("navegacao", "nav_404", location.pathname);
    if (import.meta.env.DEV) console.error("404: rota inexistente acessada:", location.pathname);
  }, [location.pathname]);

  return (
    <BasePageTemplate
      title={t("experiencia.naoEncontrado.titulo")}
      description={t("experiencia.naoEncontrado.descricao")}
      showBreadcrumbs={false}
      maxWidth="sm"
    >
      <Card className="border-primary/20">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <Compass className="h-10 w-10 text-primary" aria-hidden="true" />
            <div>
              <p className="text-3xl font-black tracking-tight">
                {t("experiencia.naoEncontrado.codigo")}
              </p>
              <p className="text-sm text-muted-foreground">
                <code className="rounded bg-muted px-1">{location.pathname}</code>
              </p>
            </div>
          </div>

          {sugestao && (
            <p className="text-sm text-foreground">
              {t("experiencia.naoEncontrado.quisDizer")}{" "}
              <Link to={sugestao} className="font-semibold text-primary underline">
                {sugestao}
              </Link>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <BackButton variant="outline" fallbackPath="/" />
            <Button asChild size="sm" className="gap-2">
              <Link to="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                {t("experiencia.naoEncontrado.inicio")}
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link to="/dashboard">
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                {t("experiencia.naoEncontrado.dashboard")}
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => window.dispatchEvent(new CustomEvent("open-global-search"))}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {t("experiencia.naoEncontrado.buscar")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </BasePageTemplate>
  );
};

export default NotFound;
