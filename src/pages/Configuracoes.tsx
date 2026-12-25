import { useState, useEffect } from "react";
import { SEO } from "@/components/common/SEO";
import { useTheme } from "@/contexts/ThemeContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { ActionBar } from "@/components/layout/ActionBar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Save, RotateCcw } from "lucide-react";
import { ativarPushNoNavegador, desativarPushNoNavegador } from "@/lib/pushSubscription";
import { LeaveGuard } from "@/components/common/LeaveGuard";
import {
  AlertasConfigCard,
  ConfiguracaoAlertas,
} from "@/components/configuracoes/AlertasConfigCard";
import {
  EstoqueConfigCard,
  ConfiguracaoEstoque,
} from "@/components/configuracoes/EstoqueConfigCard";
import { PreferenciasCard, PreferenciasUsuario } from "@/components/configuracoes/PreferenciasCard";
import {
  carregarConfiguracoes,
  salvarConfiguracoes,
  gravarCacheLocal,
  lerCacheLocal,
} from "@/lib/configuracoesOperador";

/** Chave da linha em `system_settings` (uma por tenant). */
const CHAVE_BANCO = "operador";

const configPadrao = {
  alertas: {
    diasParadoAlerta: 30,
    diasParadoCritico: 45,
    estoqueMinimoPadrao: 10,
    alertaSonoro: true,
    alertaVibrar: true,
    notificacaoPush: false,
  } as ConfiguracaoAlertas,
  estoque: {
    nivelMinimoGeral: 50,
    nivelCriticoGeral: 20,
    diasGiroIdeal: 15,
    capacidadeMaxPP: 24,
    capacidadeMaxBox: 48,
  } as ConfiguracaoEstoque,
  preferencias: {
    nome: "Operador",
    tema: "system" as const,
    idioma: "pt-BR",
    formatoData: "DD/MM/YYYY",
    paginacaoPadrao: 20,
    exibirValores: true,
    navSound: false,
  } as PreferenciasUsuario,
};

const ConfiguracoesPage = () => {
  const { theme, setTheme } = useTheme();
  const [alertas, setAlertas] = useState<ConfiguracaoAlertas>(configPadrao.alertas);
  const [estoque, setEstoque] = useState<ConfiguracaoEstoque>(configPadrao.estoque);
  const [preferencias, setPreferencias] = useState<PreferenciasUsuario>(configPadrao.preferencias);
  const [salvando, setSalvando] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const [origem, setOrigem] = useState<"banco" | "cache" | "padrao" | null>(null);

  useEffect(() => {
    let cancelado = false;
    // O cache local pinta a tela na hora; o banco sobrepoe quando responde.
    const cache = lerCacheLocal<Record<string, unknown>>();
    const local = cache?.[CHAVE_BANCO] as
      | {
          alertas?: ConfiguracaoAlertas;
          estoque?: ConfiguracaoEstoque;
          preferencias?: PreferenciasUsuario;
        }
      | undefined;
    if (local?.alertas) setAlertas(local.alertas);
    if (local?.estoque) setEstoque(local.estoque);
    if (local?.preferencias) setPreferencias(local.preferencias);

    void carregarConfiguracoes(CHAVE_BANCO, {
      alertas: configPadrao.alertas,
      estoque: configPadrao.estoque,
      preferencias: configPadrao.preferencias,
    }).then(({ config, origem: de }) => {
      if (cancelado) return;
      setAlertas(config.alertas);
      setEstoque(config.estoque);
      setPreferencias(config.preferencias);
      setOrigem(de);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  const handleSalvar = async () => {
    setSalvando(true);
    try {
      await salvarConfiguracoes(CHAVE_BANCO, { alertas, estoque, preferencias });
      setAlterado(false);
      setOrigem("banco");
      // Avisa quem depende da preferencia (notificacao do navegador) sem exigir reload.
      window.dispatchEvent(new Event("configuracoes:alteradas"));
      toast({
        title: "Configurações salvas!",
        description: "Valem para todos os dispositivos e usuários desta unidade.",
      });
    } catch (e) {
      // Sem acesso de admin a RLS impede gravar: guarda localmente e avisa.
      gravarCacheLocal({ [CHAVE_BANCO]: { alertas, estoque, preferencias } });
      setAlterado(false);
      setOrigem("cache");
      window.dispatchEvent(new Event("configuracoes:alteradas"));
      toast({
        title: "Salvo apenas neste dispositivo",
        description:
          "Sem permissão para gravar na unidade. As preferências valem só neste navegador.",
        variant: "destructive",
      });
      if (import.meta.env.DEV) console.error("Erro ao salvar configurações:", e);
    } finally {
      setSalvando(false);
    }
  };

  const handleResetar = () => {
    setAlertas(configPadrao.alertas);
    setEstoque(configPadrao.estoque);
    setPreferencias(configPadrao.preferencias);
    setAlterado(true);
    toast({
      title: "Configurações resetadas",
      description: "Valores padrão restaurados. Clique em salvar para confirmar.",
    });
  };

  const updateAlertas = (updates: Partial<ConfiguracaoAlertas>) => {
    setAlertas((p) => ({ ...p, ...updates }));
    setAlterado(true);
    // Liga/desliga a inscricao Web Push de verdade: sem isto o interruptor so
    // gravava a preferencia e o navegador nunca recebia nada.
    if (updates.notificacaoPush === true) {
      void ativarPushNoNavegador();
    } else if (updates.notificacaoPush === false) {
      void desativarPushNoNavegador();
    }
  };
  const updateEstoque = (updates: Partial<ConfiguracaoEstoque>) => {
    setEstoque((p) => ({ ...p, ...updates }));
    setAlterado(true);
  };
  const updatePreferencias = (updates: Partial<PreferenciasUsuario>) => {
    setPreferencias((p) => ({ ...p, ...updates }));
    setAlterado(true);
  };

  return (
    <>
      <SEO
        title="Configurações"
        path="/configuracoes"
        description="Configurações gerais, integrações e preferências do ESTOKI WMS."
      />
      <AppLayout title="Configurações" showBack>
        <LeaveGuard hasChanges={alterado} />
        <div className="space-y-4 p-4 md:p-6">
          <AlertasConfigCard alertas={alertas} onChange={updateAlertas} />
          <EstoqueConfigCard estoque={estoque} onChange={updateEstoque} />
          <PreferenciasCard
            preferencias={preferencias}
            theme={theme}
            onChange={updatePreferencias}
            onThemeChange={setTheme}
          />

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Versão do Sistema</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Origem das configurações</span>
                <span className="font-medium">
                  {origem === "banco"
                    ? "Unidade (sincronizado)"
                    : origem === "cache"
                      ? "Apenas este dispositivo"
                      : origem === "padrao"
                        ? "Valores padrão"
                        : "Carregando..."}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <ActionBar>
          <div className="mx-auto flex max-w-lg gap-3">
            <Button variant="outline" className="flex-1 gap-2" onClick={handleResetar}>
              <RotateCcw className="h-4 w-4" />
              Resetar
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={handleSalvar}
              disabled={salvando || !alterado}
            >
              <Save className="h-4 w-4" />
              {salvando ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </ActionBar>
      </AppLayout>
    </>
  );
};

export default ConfiguracoesPage;
