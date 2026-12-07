import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Warehouse,
  Bell,
  ShieldCheck,
  Database,
  Cpu,
  Save,
  Globe,
  Loader2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface SystemSettings {
  nome_unidade: string;
  codigo_identificador: string;
  exigir_scan_qr: boolean;
  validacao_fefo: boolean;
  picking_multi_ondas: boolean;
  // V017: abas "Avisos" e "Seguranca" abriam vazias ("disponiveis em breve").
  notif_estoque_minimo: boolean;
  notif_divergencia: boolean;
  notif_email: boolean;
  sessao_minutos: number;
  bloquear_apos_tentativas: number;
}

const DEFAULTS: SystemSettings = {
  nome_unidade: "ESTOKI - CD Central",
  codigo_identificador: "CDC-01",
  exigir_scan_qr: true,
  validacao_fefo: true,
  picking_multi_ondas: false,
  notif_estoque_minimo: true,
  notif_divergencia: true,
  notif_email: false,
  sessao_minutos: 60,
  bloquear_apos_tentativas: 5,
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmacao, setConfirmacao] = useState<"cache" | "operacoes" | null>(null);
  const [executando, setExecutando] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("system_settings")
          .select("value")
          .eq("key", "wms_config")
          .maybeSingle();
        const row = data as { value?: Partial<SystemSettings> | null } | null;
        if (!error && row?.value) {
          setSettings({ ...DEFAULTS, ...(row.value as Partial<SystemSettings>) });
        }
      } catch {
        // Tabela ainda nao existe — usa defaults silenciosamente
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  // V016/V039: "{t("settings.limparCache")}" e "{t("settings.resetarOperacoes")}" estavam `disabled`
  // sem nenhum caminho. Agora limpam de verdade e pedem confirmacao antes.
  const handleConfirmar = async () => {
    setExecutando(true);
    try {
      if (confirmacao === "cache") {
        // Cache de consulta do React Query + cache offline (chaves `wms-cache-*`
        // gravadas por useOfflineCache), que fica so no navegador.
        queryClient.clear();
        Object.keys(localStorage)
          .filter((k) => k.startsWith("wms-cache-"))
          .forEach((k) => localStorage.removeItem(k));
        toast({
          title: t("settings.cacheLimpoTitulo"),
          description: t("settings.cacheLimpoDesc"),
        });
      } else if (confirmacao === "operacoes") {
        const { error } = await supabase.rpc("resetar_operacoes_wms");
        if (error) throw error;
        await queryClient.invalidateQueries();
        toast({
          title: t("settings.operacoesResetadasTitulo"),
          description: t("settings.operacoesResetadasDesc"),
        });
      }
      setConfirmacao(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Falha ao executar a acao.";
      toast({ title: t("settings.erroTitulo"), description: msg, variant: "destructive" });
    } finally {
      setExecutando(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("system_settings")
        .upsert({ key: "wms_config", value: settings } as never, { onConflict: "tenant_id,key" });

      if (error) throw error;
      toast({ title: "Configurações salvas", description: "As alterações foram aplicadas." });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar";
      // Se a tabela nao existe ainda, avisa de forma amigavel
      if (msg.includes("does not exist") || msg.includes("42P01")) {
        toast({
          title: "Configuração não persistida",
          description: "A gravação no banco depende da migração pendente.",
          variant: "destructive",
        });
      } else {
        toast({ title: "Erro ao salvar", description: msg, variant: "destructive" });
      }
    } finally {
      setSaving(false);
    }
  };

  const set = (key: keyof SystemSettings, value: SystemSettings[typeof key]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  if (loading) {
    return (
      <AppLayout title="Configurações do Sistema" showBack>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Configurações do Sistema" showBack>
      <PageTransition>
        <div className="space-y-6 p-4">
          <Tabs defaultValue="geral" className="w-full">
            <TabsList className="mb-8 grid grid-cols-2 lg:grid-cols-5">
              <TabsTrigger value="geral" className="gap-2">
                <Settings className="h-4 w-4" /> Geral
              </TabsTrigger>
              <TabsTrigger value="wms" className="gap-2">
                <Warehouse className="h-4 w-4" /> WMS
              </TabsTrigger>
              <TabsTrigger value="notificacoes" className="gap-2">
                <Bell className="h-4 w-4" /> Avisos
              </TabsTrigger>
              <TabsTrigger value="seguranca" className="gap-2">
                <ShieldCheck className="h-4 w-4" /> Segurança
              </TabsTrigger>
              <TabsTrigger value="avancado" className="gap-2">
                <Cpu className="h-4 w-4" /> Avançado
              </TabsTrigger>
            </TabsList>

            <TabsContent value="geral" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Identidade do Armazém</CardTitle>
                  <CardDescription>
                    Configure as informações básicas da sua operação.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="nome-da-unidade">Nome da Unidade</Label>
                      <Input
                        id="nome-da-unidade"
                        value={settings.nome_unidade}
                        onChange={(e) => set("nome_unidade", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="codigo-identificador">Código Identificador</Label>
                      <Input
                        id="codigo-identificador"
                        value={settings.codigo_identificador}
                        onChange={(e) => set("codigo_identificador", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Fuso Horário</Label>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">America/Sao_Paulo (UTC-03:00)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="wms" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Regras de Operação</CardTitle>
                  <CardDescription>
                    Defina como o fluxo de mercadorias deve se comportar.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="exigir-scan-de-qr-code">Exigir Scan de QR Code</Label>
                      <p className="text-xs text-muted-foreground">
                        Obrigatório escanear item e local em todas as movimentações.
                      </p>
                    </div>
                    <Switch
                      id="exigir-scan-de-qr-code"
                      checked={settings.exigir_scan_qr}
                      onCheckedChange={(v) => set("exigir_scan_qr", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="validacao-de-validade-fefo">
                        Validação de Validade (FEFO)
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Priorizar saída de itens com vencimento mais próximo.
                      </p>
                    </div>
                    <Switch
                      id="validacao-de-validade-fefo"
                      checked={settings.validacao_fefo}
                      onCheckedChange={(v) => set("validacao_fefo", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="picking-multi-ondas">Picking Multi-Ondas</Label>
                      <p className="text-xs text-muted-foreground">
                        Permitir agrupamento de vários pedidos em uma única rota.
                      </p>
                    </div>
                    <Switch
                      id="picking-multi-ondas"
                      checked={settings.picking_multi_ondas}
                      onCheckedChange={(v) => set("picking_multi_ondas", v)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notificacoes">
              <Card>
                <CardHeader>
                  <CardTitle>{t("settings.avisosTitulo")}</CardTitle>
                  <CardDescription>{t("settings.avisosDesc")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    {
                      id: "notif-estoque-minimo",
                      chave: "notif_estoque_minimo" as const,
                      titulo: t("settings.notifEstoqueMinimoTitulo"),
                      descricao: t("settings.notifEstoqueMinimoDesc"),
                    },
                    {
                      id: "notif-divergencia",
                      chave: "notif_divergencia" as const,
                      titulo: t("settings.notifDivergenciaTitulo"),
                      descricao: t("settings.notifDivergenciaDesc"),
                    },
                    {
                      id: "notif-email",
                      chave: "notif_email" as const,
                      titulo: t("settings.notifEmailTitulo"),
                      descricao: t("settings.notifEmailDesc"),
                    },
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="space-y-0.5 pr-4">
                        <Label htmlFor={item.id}>{item.titulo}</Label>
                        <p className="text-xs text-muted-foreground">{item.descricao}</p>
                      </div>
                      <Switch
                        id={item.id}
                        checked={settings[item.chave]}
                        onCheckedChange={(v) => set(item.chave, v)}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="seguranca">
              <Card>
                <CardHeader>
                  <CardTitle>{t("settings.segurancaTitulo")}</CardTitle>
                  <CardDescription>{t("settings.segurancaDesc")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="sessao-minutos">{t("settings.sessaoDuracao")}</Label>
                    <p className="text-xs text-muted-foreground">
                      {t("settings.sessaoDuracaoDesc")}
                    </p>
                    <Input
                      id="sessao-minutos"
                      type="number"
                      min={5}
                      max={1440}
                      value={settings.sessao_minutos}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, sessao_minutos: Number(e.target.value) || 0 }))
                      }
                      className="max-w-[160px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tentativas">{t("settings.sessaoTentativas")}</Label>
                    <p className="text-xs text-muted-foreground">
                      {t("settings.sessaoTentativasDesc")}
                    </p>
                    <Input
                      id="tentativas"
                      type="number"
                      min={1}
                      max={20}
                      value={settings.bloquear_apos_tentativas}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          bloquear_apos_tentativas: Number(e.target.value) || 0,
                        }))
                      }
                      className="max-w-[160px]"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="avancado">
              <Card>
                <CardHeader>
                  <CardTitle>Manutenção de Dados</CardTitle>
                  <CardDescription>
                    Ferramentas críticas para administração do banco.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3 rounded-lg border border-red-500/10 bg-red-500/5 p-4">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-red-500">
                      <Database className="h-4 w-4" /> {t("settings.zonaPerigo")}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Estas ações são irreversíveis. Requerem confirmação adicional.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setConfirmacao("cache")}
                      >
                        {t("settings.limparCache")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-500/20 text-red-500"
                        onClick={() => setConfirmacao("operacoes")}
                      >
                        {t("settings.resetarOperacoes")}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t("settings.zonaPerigoAviso")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setSettings(DEFAULTS)}>
              Restaurar Padrao
            </Button>
            <Button onClick={handleSave} className="gap-2" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "Salvando..." : "Salvar Alteracoes"}
            </Button>
          </div>
        </div>
        <AlertDialog
          open={confirmacao !== null}
          onOpenChange={(open) => !open && !executando && setConfirmacao(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirmacao === "cache" ? "Limpar cache global" : "Resetar operações"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {confirmacao === "cache"
                  ? "Todas as consultas em cache e os dados offline serão descartados. O sistema recarrega as informações do servidor."
                  : "As operações em andamento serão encerradas. Esta ação não pode ser desfeita."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={executando}>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmar} disabled={executando}>
                {executando ? "Executando..." : "Confirmar"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PageTransition>
    </AppLayout>
  );
}
