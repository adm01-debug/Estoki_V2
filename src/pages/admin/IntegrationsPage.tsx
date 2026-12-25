import { useCallback, useEffect, useState } from "react";
<<<<<<< HEAD
import { useTranslation } from "react-i18next";
=======
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CatalogoMestreCard } from "@/components/integracoes/CatalogoMestreCard";
import { toast } from "@/hooks/use-toast";
import { mensagemDeErro } from "@/lib/erroPermissao";
import { invokeFn, mensagemParaUsuario } from "@/lib/edge/invoke";

type IntegrationKind = "sap" | "totvs" | "amazon" | "mercado-livre" | "ifood" | "rappi";

interface IntegrationDef {
  kind: IntegrationKind;
  name: string;
  fn: string;
  action: string;
  desc: string;
  urlLabel: string;
  credLabel: string;
  needsKey?: boolean;
  hasUrl?: boolean;
}

const INTEGRACOES: IntegrationDef[] = [
  {
    kind: "sap",
    name: "SAP Business One",
    fn: "integration-sap",
    action: "get_items",
    desc: "Service Layer (B1S) — itens e estoque",
    urlLabel: "Base URL do Service Layer",
    credLabel: "Sessão B1SESSION",
  },
  {
    kind: "totvs",
    name: "TOTVS Protheus",
    fn: "integration-totvs",
    action: "get_products",
    desc: "REST Protheus — produtos e estoque",
    urlLabel: "Base URL do REST Protheus",
    credLabel: "Token de acesso",
  },
  {
    kind: "amazon",
    name: "Amazon SP-API",
    fn: "integration-amazon",
    action: "list_catalog_items",
    desc: "Selling Partner API — itens",
    urlLabel: "Marketplace endpoint",
    credLabel: "Access token",
    needsKey: true,
    hasUrl: false,
  },
  {
    kind: "mercado-livre",
    name: "Mercado Livre",
    fn: "integration-mercado-livre",
    action: "list_items",
    desc: "Sincroniza produtos via ml_item_id",
    urlLabel: "Base URL da API",
    credLabel: "Access token",
    hasUrl: false,
  },
  {
    kind: "ifood",
    name: "iFood",
    fn: "integration-ifood",
    action: "get_merchants",
    desc: "Pedidos e cardápio",
    urlLabel: "Base URL da API",
    credLabel: "Access token",
    hasUrl: false,
  },
  {
    kind: "rappi",
    name: "Rappi",
    fn: "integration-rappi",
    action: "get_stores",
    desc: "Pedidos e entregas",
    urlLabel: "Base URL da API",
    credLabel: "API key",
    hasUrl: false,
  },
];

/** Linha de `integration_configuracoes` que a edge `integration-credenciais` devolve. */
interface ConfigSalva {
  id: string;
  provedor: IntegrationKind;
  rotulo: string | null;
  base_url: string | null;
  marketplace_id: string | null;
  ativo: boolean;
  atualizado_em: string | null;
  /** Ultimos 4 caracteres do token salvo. NUNCA o token: a edge nao devolve o segredo. */
  credencial_sufixo: string | null;
}

interface RespostaListar {
  success?: boolean;
  configuracoes?: ConfigSalva[];
}

export default function IntegrationsPage() {
  const { t } = useTranslation();
  const [creds, setCreds] = useState<Record<string, { url: string; cred: string; key: string }>>(
    {}
  );
  const [testing, setTesting] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, { ok: boolean; detail: string }>>({});
  /** O que esta gravado no servidor, por provedor. F081: sem isso o admin redigitava o token. */
  const [salvas, setSalvas] = useState<Partial<Record<IntegrationKind, ConfigSalva>>>({});
  const [salvando, setSalvando] = useState<string | null>(null);
  const [erroCarga, setErroCarga] = useState<string | null>(null);

  const carregarConfiguracoes = useCallback(async () => {
    try {
      const data = await invokeFn<Record<string, unknown>, RespostaListar>(
        "integration-credenciais",
        { action: "listar" }
      );
      const mapa: Partial<Record<IntegrationKind, ConfigSalva>> = {};
      for (const c of data?.configuracoes ?? []) mapa[c.provedor] = c;
      setSalvas(mapa);
      setCreds((atual) => {
        const proximo = { ...atual };
        for (const c of data?.configuracoes ?? []) {
          proximo[c.provedor] = {
            url: c.base_url ?? "",
            // O segredo nao volta: o campo fica vazio com o aviso do sufixo.
            cred: "",
            key: c.marketplace_id ?? "",
          };
        }
        return proximo;
      });
      setErroCarga(null);
    } catch (err) {
      // Falha de leitura nao trava a tela: o admin ainda consegue testar digitando.
<<<<<<< HEAD
      setErroCarga(mensagemDeErro(err, t("integracoesCredenciais.carregarSalvas")));
=======
      setErroCarga(mensagemDeErro(err, "carregar as configuracoes salvas"));
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
    }
  }, []);

  useEffect(() => {
    void carregarConfiguracoes();
  }, [carregarConfiguracoes]);

  const handleSalvar = async (def: IntegrationDef) => {
    const cfg = creds[def.kind] ?? { url: "", cred: "", key: "" };
    const credencial = cfg.cred.trim();
    if (!credencial && !salvas[def.kind]?.credencial_sufixo) {
      toast({
<<<<<<< HEAD
        title: t("integracoesCredenciais.informeCredencial"),
        description: t("integracoesCredenciais.credencialUmaVez"),
=======
        title: "Informe a credencial",
        description: "Preencha o token uma vez; depois ele fica gravado no servidor.",
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
        variant: "destructive",
      });
      return;
    }
    setSalvando(def.kind);
    try {
      await invokeFn("integration-credenciais", {
        action: "salvar",
        provedor: def.kind,
        base_url: def.hasUrl !== false ? cfg.url.trim() : undefined,
        marketplace_id: def.needsKey ? cfg.key.trim() : undefined,
        // Sem token digitado, nao manda o campo: mantem o segredo que ja esta gravado.
        ...(credencial ? { credencial } : {}),
      });
<<<<<<< HEAD
      toast({ title: def.name, description: t("integracoesCredenciais.configGravada") });
=======
      toast({ title: def.name, description: "Configuracao gravada." });
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
      setCreds((c) => ({ ...c, [def.kind]: { ...cfg, cred: "" } }));
      await carregarConfiguracoes();
    } catch (err) {
      toast({
<<<<<<< HEAD
        title: t("integracoesCredenciais.naoSalvar"),
        description: mensagemDeErro(
          err,
          t("integracoesCredenciais.salvarIntegracao", { nome: def.name })
        ),
=======
        title: "Nao foi possivel salvar",
        description: mensagemDeErro(err, `salvar a integracao ${def.name}`),
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
        variant: "destructive",
      });
    } finally {
      setSalvando(null);
    }
  };

  const handleRemover = async (def: IntegrationDef) => {
    setSalvando(def.kind);
    try {
      await invokeFn("integration-credenciais", { action: "remover", provedor: def.kind });
<<<<<<< HEAD
      toast({ title: def.name, description: t("integracoesCredenciais.configRemovida") });
=======
      toast({ title: def.name, description: "Configuracao e credencial removidas." });
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
      setCreds((c) => ({ ...c, [def.kind]: { url: "", cred: "", key: "" } }));
      setResults((r) => {
        const proximo = { ...r };
        delete proximo[def.kind];
        return proximo;
      });
      await carregarConfiguracoes();
    } catch (err) {
      toast({
<<<<<<< HEAD
        title: t("integracoesCredenciais.naoRemover"),
        description: mensagemDeErro(
          err,
          t("integracoesCredenciais.removerIntegracao", { nome: def.name })
        ),
=======
        title: "Nao foi possivel remover",
        description: mensagemDeErro(err, `remover a integracao ${def.name}`),
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
        variant: "destructive",
      });
    } finally {
      setSalvando(null);
    }
  };

  const handleTest = async (def: IntegrationDef) => {
    const cfg = creds[def.kind] ?? { url: "", cred: "", key: "" };
    const salva = salvas[def.kind];
    // Sem token digitado agora, testa com a credencial GRAVADA (a edge le o segredo no banco).
    if (!cfg.cred.trim() && salva?.credencial_sufixo) {
      setTesting(def.kind);
      setResults((r) => ({ ...r, [def.kind]: { ok: true, detail: "Conectando…" } }));
      try {
        const d = (await invokeFn("integration-credenciais", {
          action: "testar",
          provedor: def.kind,
        })) as { success?: boolean; upstream_ok?: boolean; motivo?: string };
        if (d?.success === true && d?.upstream_ok === true) {
          setResults((r) => ({
            ...r,
            [def.kind]: { ok: true, detail: "Conexão OK — credencial salva funcionou." },
          }));
<<<<<<< HEAD
          toast({
            title: def.name,
            description: t("integracoesCredenciais.credencialFuncionando"),
          });
=======
          toast({ title: def.name, description: "Credencial salva esta funcionando." });
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
        } else {
          setResults((r) => ({
            ...r,
            [def.kind]: {
              ok: false,
              detail: `Credencial salva recusada: ${d?.motivo ?? "sem resposta"}`,
            },
          }));
        }
      } catch (err) {
        const msg = mensagemParaUsuario(err);
        setResults((r) => ({ ...r, [def.kind]: { ok: false, detail: msg } }));
      } finally {
        setTesting(null);
      }
      return;
    }

    setTesting(def.kind);
    setResults((r) => ({ ...r, [def.kind]: { ok: true, detail: "Conectando…" } }));
    const body: Record<string, unknown> = {
      action: def.action,
      data: { limit: 1 },
    };
    if (def.hasUrl !== false) body.config = { base_url: cfg.url };
    // SAP/TOTVS: handler recebe config { base_url, credencial }.
    if (def.kind === "sap") body.config = { base_url: cfg.url, session_id: cfg.cred };
    if (def.kind === "totvs") body.config = { base_url: cfg.url, token: cfg.cred };
    // Marketplaces: handler recebe credentials (endpoint fixo na function).
    if (def.kind === "amazon") {
      body.credentials = { access_token: cfg.cred };
      body.marketplace_id = cfg.key;
    }
    if (def.kind === "mercado-livre" || def.kind === "ifood") {
      body.credentials = { access_token: cfg.cred };
    }
    if (def.kind === "rappi") body.credentials = { api_key: cfg.cred };

    try {
      const data = await invokeFn(def.fn, body);
      const d = (data ?? {}) as {
        success?: boolean;
        error?: string;
        data?: unknown;
        ok?: boolean;
        upstream_ok?: boolean;
        upstream_status?: number;
        upstream_body?: string;
      };
      // `success: true` sozinho só prova que a edge function respondeu; quem diz que o ERP/
      // marketplace respondeu 2xx é `upstream_ok`.
      if (d.success === true && d.upstream_ok === true) {
        setResults((r) => ({
          ...r,
          [def.kind]: { ok: true, detail: "Conexão OK — integração respondeu." },
        }));
        toast({ title: `${def.name}`, description: "Integração funcional e respondendo." });
      } else {
        const doTerceiro =
          d.upstream_status !== undefined
            ? `HTTP ${d.upstream_status} do serviço externo: ${(d.upstream_body ?? "").slice(0, 200)}`
            : (d.error ?? JSON.stringify(d));
        setResults((r) => ({
          ...r,
          [def.kind]: { ok: false, detail: `Integração respondeu mas retornou: ${doTerceiro}` },
        }));
      }
    } catch (err) {
      const msg = mensagemParaUsuario(err);
      setResults((r) => ({ ...r, [def.kind]: { ok: false, detail: msg } }));
    } finally {
      setTesting(null);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Integrações</h1>
        <p className="text-muted-foreground">
          Conecte o Estoki a ERPs (SAP / TOTVS) e marketplaces (Amazon, Mercado Livre, iFood,
          Rappi). Preencha os dados da API e clique em{" "}
          <strong>{t("integracoesCredenciais.testarConexao")}</strong>.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
<<<<<<< HEAD
          <strong>{t("integracoesCredenciais.salvarConfiguracao")}</strong> grava a URL e o token no
          servidor, cifrados; o token nunca volta para esta tela (aparecem só os 4 últimos
          caracteres). Depois de salvo, <strong>{t("integracoesCredenciais.testarConexao")}</strong>{" "}
          usa a credencial gravada sem você redigitar nada.
=======
          <strong>Salvar configuração</strong> grava a URL e o token no servidor, cifrados; o token
          nunca volta para esta tela (aparecem só os 4 últimos caracteres). Depois de salvo,{" "}
          <strong>Testar conexão</strong> usa a credencial gravada sem você redigitar nada.
>>>>>>> 488b812fa (feat(integracoes): credencial de integracao persistida por tenant, cifrada e testavel (F081))
        </p>
        {erroCarga && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            Não foi possível carregar as configurações salvas: {erroCarga}. Você ainda pode testar
            digitando os dados abaixo.
          </p>
        )}
      </div>

      <CatalogoMestreCard />

      <div className="grid gap-6 md:grid-cols-2">
        {INTEGRACOES.map((def) => {
          const cfg = creds[def.kind] ?? { url: "", cred: "", key: "" };
          const res = results[def.kind];
          const busy = testing === def.kind;
          const ocupado = salvando === def.kind;
          const salva = salvas[def.kind];
          return (
            <Card key={def.kind}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{def.name}</CardTitle>
                  <Badge
                    variant={res?.ok === false ? "destructive" : res?.ok ? "default" : "secondary"}
                  >
                    {busy
                      ? "Testando…"
                      : res?.ok === false
                        ? "Falha"
                        : res?.ok
                          ? "Testado agora"
                          : "Não testado"}
                  </Badge>
                </div>
                <CardDescription>{def.desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {def.hasUrl !== false && (
                  <div className="space-y-1">
                    <Label htmlFor={`${def.kind}-url`}>{def.urlLabel}</Label>
                    <Input
                      id={`${def.kind}-url`}
                      placeholder="https://..."
                      value={cfg.url}
                      onChange={(e) =>
                        setCreds((c) => ({ ...c, [def.kind]: { ...cfg, url: e.target.value } }))
                      }
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <Label htmlFor={`${def.kind}-cred`}>{def.credLabel}</Label>
                  <Input
                    id={`${def.kind}-cred`}
                    type="password"
                    placeholder={
                      salva?.credencial_sufixo
                        ? `••••${salva.credencial_sufixo} (salvo — deixe vazio para manter)`
                        : "chave / token"
                    }
                    value={cfg.cred}
                    onChange={(e) =>
                      setCreds((c) => ({ ...c, [def.kind]: { ...cfg, cred: e.target.value } }))
                    }
                  />
                </div>
                {def.needsKey && (
                  <div className="space-y-1">
                    <Label htmlFor={`${def.kind}-key`}>Marketplace ID</Label>
                    <Input
                      id={`${def.kind}-key`}
                      placeholder="ex.: ATVPDKIKX0DER"
                      value={cfg.key}
                      onChange={(e) =>
                        setCreds((c) => ({ ...c, [def.kind]: { ...cfg, key: e.target.value } }))
                      }
                    />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button disabled={busy} onClick={() => handleTest(def)}>
                    {busy ? "Testando…" : "Testar conexão"}
                  </Button>
                  <Button variant="outline" disabled={ocupado} onClick={() => handleSalvar(def)}>
                    {ocupado ? "Salvando…" : "Salvar configuração"}
                  </Button>
                  {salva && (
                    <Button
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      disabled={ocupado}
                      onClick={() => handleRemover(def)}
                    >
                      Remover
                    </Button>
                  )}
                </div>
                {salva && (
                  <p className="text-xs text-muted-foreground">
                    Salvo em{" "}
                    {salva.atualizado_em
                      ? new Date(salva.atualizado_em).toLocaleString("pt-BR")
                      : "data desconhecida"}
                    {salva.credencial_sufixo
                      ? ` · credencial ••••${salva.credencial_sufixo}`
                      : " · sem credencial"}
                  </p>
                )}
                {res && (
                  <p className={`text-sm ${res.ok ? "text-emerald-600" : "text-destructive"}`}>
                    {res.detail}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
