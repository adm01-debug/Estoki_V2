import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/common/SEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Globe, RefreshCw, Link2, ShieldCheck, Database, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export default function HubPage() {
  const { t } = useTranslation();
  // F235: nao existe cadastro de unidades nem endpoint de sincronizacao real no sistema. O botao
  // antes simulava 2 s de "sincronizacao" e anunciava sucesso entre "7 projetos" que so existiam
  // na propria tela; agora ele diz a verdade.
  const handleSync = () => {
    toast.info("Sincronização entre unidades ainda não está disponível neste ambiente.");
  };

  return (
    <AppLayout title="Hub de Integração" showBack>
      <SEO
        title="Hub de Integração"
        path="/hub"
        description="Central de integrações e sincronização multi-canal do ESTOKI WMS."
      />
      <div className="space-y-6 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Estoki Hub Central</h2>
            <p className="text-sm text-muted-foreground">
              Gerencie a comunicação e sincronização de dados entre unidades.
            </p>
          </div>
          <Button onClick={handleSync} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Sincronizar Tudo
          </Button>
        </div>

        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{t("semDado.semDado")}</AlertTitle>
          <AlertDescription>{t("semDado.hubAviso")}</AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Database className="h-4 w-4 text-primary" /> Compartilhamento de Dados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">—</div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Recurso planejado: nenhuma unidade cadastrada ainda.
              </p>
            </CardContent>
          </Card>
          <Card className="border-green-500/20 bg-green-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck className="h-4 w-4 text-green-600" /> Autenticação Unificada
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">—</div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Recurso planejado: login único entre unidades ainda não configurado.
              </p>
            </CardContent>
          </Card>
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Globe className="h-4 w-4 text-blue-600" /> Endpoints de Rede
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">—</div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Recurso planejado: nenhum endpoint de sincronização cadastrado.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Link2 className="h-5 w-5 text-primary" /> Unidades Conectadas
          </h3>
          <p className="text-sm text-muted-foreground">{t("semDado.unidades")}</p>
        </div>
      </div>
    </AppLayout>
  );
}
