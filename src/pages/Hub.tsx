import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/common/SEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Globe,
  RefreshCw,
  Link2,
  ShieldCheck,
  Database,
  Server,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

export default function HubPage() {
  const projects = [
    {
      id: 1,
      name: "Unidade São Paulo - Matriz",
      status: "online",
      lastSync: "2 min atrás",
      type: "WMS Central",
    },
    {
      id: 2,
      name: "Unidade Curitiba - Filial 01",
      status: "online",
      lastSync: "15 min atrás",
      type: "Cross-docking",
    },
    {
      id: 3,
      name: "Unidade Rio de Janeiro - Filial 02",
      status: "syncing",
      lastSync: "Agora",
      type: "Full WMS",
    },
    {
      id: 4,
      name: "CD Nordeste - Pernambuco",
      status: "online",
      lastSync: "1h atrás",
      type: "Distribuição",
    },
    {
      id: 5,
      name: "Unidade Porto Alegre - Filial 03",
      status: "offline",
      lastSync: "2 dias atrás",
      type: "Expedição",
    },
    {
      id: 6,
      name: "CD Centro-Oeste - Goiás",
      status: "online",
      lastSync: "5 min atrás",
      type: "Armazenagem",
    },
    {
      id: 7,
      name: "Unidade Belo Horizonte - Filial 04",
      status: "online",
      lastSync: "10 min atrás",
      type: "Picking Center",
    },
  ];

  // F235: nao existe cadastro de unidades nem endpoint de sincronizacao real no sistema. O botao
  // antes simulava 2 s de "sincronizacao" e anunciava sucesso entre "7 projetos" que so existiam
  // neste arquivo; agora ele diz a verdade.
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
          <AlertTitle>Dados de demonstração</AlertTitle>
          <AlertDescription>
            Ainda não existe cadastro de unidades nem endpoint de sincronização no sistema. As
            unidades e os números abaixo são exemplos da tela — não vêm do seu estoque.
          </AlertDescription>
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
          <div className="grid grid-cols-1 gap-3">
            {projects.map((proj) => (
              <Card key={proj.id} className="transition-colors hover:border-primary/30">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${proj.status === "online" ? "bg-green-100" : proj.status === "syncing" ? "bg-blue-100" : "bg-red-100"}`}
                    >
                      <Server
                        className={`h-5 w-5 ${proj.status === "online" ? "text-green-600" : proj.status === "syncing" ? "text-blue-600" : "text-red-600"}`}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold">{proj.name}</h4>
                        <Badge variant="outline" className="py-0 text-[10px]">
                          {proj.type}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Último Sync: {proj.lastSync}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        proj.status === "online"
                          ? "default"
                          : proj.status === "syncing"
                            ? "secondary"
                            : "destructive"
                      }
                      className="text-[9px] uppercase"
                    >
                      {proj.status}
                    </Badge>
                    {/* F235: sem cadastro de unidade nao ha o que configurar. */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2"
                      disabled
                      title="Cadastro de unidades ainda não disponível"
                    >
                      Configurar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
