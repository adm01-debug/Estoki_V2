/**
 * F081 — "Testar conexão" usando a credencial SALVA, sem o admin redigitar o token.
 *
 * A tela `/admin/integracoes` nunca ve o segredo: ela so conhece o id da configuracao. Esta
 * funcao monta o corpo que o handler de cada integracao entende
 * (`config` para ERP, `credentials` para marketplace) e delega para o `executar()` do proprio
 * handler — o mesmo codigo que roda em producao, sem copia da receita.
 *
 * Puro de proposito: `lerConfiguracao` e `lerSegredo` sao injetados, entao o teste roda sem
 * banco e sem rede.
 */
import { executar as executarAmazon } from "../integration-amazon/index.ts";
import { executar as executarIfood } from "../integration-ifood/index.ts";
import { executar as executarMercadoLivre } from "../integration-mercado-livre/index.ts";
import { executar as executarRappi } from "../integration-rappi/index.ts";
import { executar as executarSap } from "../integration-sap/index.ts";
import { executar as executarTotvs } from "../integration-totvs/index.ts";
import { assertDestinoDeCredencial } from "./url-guard.ts";

export type Provedor = "sap" | "totvs" | "amazon" | "mercado-livre" | "ifood" | "rappi";

/** Acao de leitura usada como sonda: a mais barata que prova credencial funcionando. */
export const ACAO_SONDA: Record<Provedor, string> = {
  sap: "get_items",
  totvs: "get_products",
  amazon: "list_catalog_items",
  "mercado-livre": "list_items",
  ifood: "get_merchants",
  rappi: "get_stores",
};

const HANDLERS: Record<Provedor, typeof executarSap> = {
  sap: executarSap,
  totvs: executarTotvs,
  amazon: executarAmazon,
  "mercado-livre": executarMercadoLivre,
  ifood: executarIfood,
  rappi: executarRappi,
};

export interface ConfiguracaoIntegracao {
  id: string;
  provedor: Provedor;
  base_url: string | null;
  marketplace_id: string | null;
  ativo: boolean;
}

/**
 * Corpo no formato que o handler do provedor espera.
 *
 * ERP (`config`): `base_url` + o token no campo que cada Service Layer le (`session_id` no SAP,
 * `token` no Protheus). Marketplace (`credentials`): o token em `access_token`, `api_key` no
 * Rappi, mais `marketplace_id` na Amazon.
 */
export function montarCorpoDoProvedor(
  cfg: Pick<ConfiguracaoIntegracao, "provedor" | "base_url" | "marketplace_id">,
  segredo: string,
  acao?: string,
): Record<string, unknown> {
  const action = acao ?? ACAO_SONDA[cfg.provedor];
  const base: Record<string, unknown> = { action, data: { limit: 1 } };

  if (cfg.provedor === "sap") {
    return { ...base, config: { base_url: cfg.base_url ?? "", session_id: segredo } };
  }
  if (cfg.provedor === "totvs") {
    return { ...base, config: { base_url: cfg.base_url ?? "", token: segredo } };
  }
  if (cfg.provedor === "rappi") {
    return { ...base, credentials: { api_key: segredo } };
  }
  if (cfg.provedor === "amazon") {
    return {
      ...base,
      credentials: { access_token: segredo },
      marketplace_id: cfg.marketplace_id ?? "ATVPDKIKX0DER",
    };
  }
  return { ...base, credentials: { access_token: segredo } };
}

export interface DepsTesteConexao {
  lerConfiguracao(id: string): Promise<ConfiguracaoIntegracao | null>;
  lerSegredo(id: string): Promise<string | null>;
  supabase: unknown;
}

export type ResultadoTeste =
  | { ok: true; configuracao: ConfiguracaoIntegracao; resposta: Record<string, unknown> }
  | { ok: false; status: number; motivo: string; configuracao: ConfiguracaoIntegracao | null };

/**
 * Roda a sonda e traduz o resultado. `upstream_ok: true` e o que prova que o TERCEIRO respondeu
 * 2xx; `success: true` sozinho so diz que a edge respondeu.
 */
export async function testarCredencialSalva(
  req: Request,
  id: string,
  deps: DepsTesteConexao,
): Promise<ResultadoTeste> {
  const cfg = await deps.lerConfiguracao(id);
  if (!cfg) {
    return { ok: false, status: 404, motivo: "configuracao_nao_encontrada", configuracao: null };
  }
  if (!cfg.ativo) {
    return { ok: false, status: 409, motivo: "configuracao_inativa", configuracao: cfg };
  }

  // Marketplace tem endereco fixo no handler; no ERP quem escolhe e o administrador. Confere antes de
  // ler o segredo.
  if (cfg.provedor === "sap" || cfg.provedor === "totvs") {
    if (!cfg.base_url) {
      return { ok: false, status: 409, motivo: "base_url_ausente", configuracao: cfg };
    }
    try {
      assertDestinoDeCredencial(cfg.base_url);
    } catch {
      return { ok: false, status: 409, motivo: "endereco_nao_permitido", configuracao: cfg };
    }
  }

  const segredo = await deps.lerSegredo(id);
  if (!segredo) return { ok: false, status: 409, motivo: "credencial_ausente", configuracao: cfg };

  const handler = HANDLERS[cfg.provedor];
  const corpo = montarCorpoDoProvedor(cfg, segredo);
  // A `req` original ja passou pela guarda de admin na edge; os headers de autorizacao bastam.
  const resposta = await handler(req, corpo, { supabase: deps.supabase });
  const json = (await resposta.json().catch(() => ({}))) as Record<string, unknown>;

  if (resposta.ok && json.upstream_ok === true) {
    return { ok: true, configuracao: cfg, resposta: json };
  }

  const detalhe = json.upstream_status !== undefined
    ? `HTTP ${json.upstream_status}`
    : String(json.error ?? json.message ?? `status ${resposta.status}`);
  return {
    ok: false,
    status: resposta.ok ? 502 : resposta.status,
    motivo: detalhe,
    configuracao: cfg,
  };
}
