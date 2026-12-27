/**
 * F081 — guarda a credencial das integracoes externas no servidor.
 *
 * Antes, `/admin/integracoes` guardava URL/token/API key so em `useState`: bastava recarregar a
 * aba para perder tudo e ter que digitar de novo. Agora:
 *
 *   action=listar   -> configuracoes do tenant + se ja existe segredo (so o sufixo, nunca o token)
 *   action=salvar   -> grava configuracao e, quando vem `credencial`, cifra o segredo no banco
 *   action=remover  -> apaga a configuracao e o segredo (cascade)
 *   action=testar   -> roda a sonda do provedor com a credencial SALVA (nunca com uma digitada
 *                      agora), pelo `executar()` do proprio handler — `_shared/credencial-config.ts`
 *
 * O SEGREDO NUNCA VOLTA para o navegador: `listar` e `salvar` devolvem so `credencial_sufixo`, os 4
 * ultimos caracteres de um segredo longo ou "****" quando ele e curto. Trocar o endereco apaga a
 * credencial (gatilho no banco) e `salvar` avisa com `credencial_apagada`. Quem precisa do token de verdade e a edge de
 * integracao, e ela le com service_role pela RPC `integration_credencial_ler`.
 *
 * Guarda de PAPEL: `exigirAdmin`. A edge le/escreve com service_role (BYPASSRLS), entao sessao
 * de operador nao basta.
 */
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { erroInterno, ErroPublico, semValidacao } from "../_shared/envelope.ts";
import {
  type ConfiguracaoIntegracao,
  type Provedor,
  testarCredencialSalva,
} from "../_shared/credencial-config.ts";

const PROVEDORES = ["sap", "totvs", "amazon", "mercado-livre", "ifood", "rappi"] as const;

const CorpoSchema = z.object({
  action: z.enum(["listar", "salvar", "remover", "testar"]),
  provedor: z.enum(PROVEDORES).optional(),
  configuracao_id: z.string().uuid().optional(),
  rotulo: z.string().trim().max(120).optional(),
  base_url: z.string().trim().max(500).optional(),
  marketplace_id: z.string().trim().max(120).optional(),
  ativo: z.boolean().optional(),
  // `null` limpa o segredo; ausente mantem o que ja esta gravado.
  credencial: z.string().max(4000).nullable().optional(),
});

/** `true` quando a URL tem protocolo http(s) e host. Vazio e aceito (limpa o campo). */
export function urlValida(valor: string | null | undefined): boolean {
  if (!valor) return true;
  try {
    const u = new URL(valor);
    return (u.protocol === "https:" || u.protocol === "http:") && Boolean(u.host);
  } catch {
    return false;
  }
}

/** Id da configuracao do provedor no tenant (a tela manda `provedor`, nao o id). */
async function idDoProvedor(
  admin: any,
  tenantId: string,
  provedor: Provedor,
): Promise<string | null> {
  const { data, error } = await admin
    .from("integration_configuracoes")
    .select("id")
    .eq("tenant_id", tenantId)
    .eq("provedor", provedor)
    .maybeSingle();
  if (error) throw error;
  return (data?.id as string | undefined) ?? null;
}

/** Por que o teste nao saiu, para quem le a tela. O que nao esta aqui vem do servico externo. */
const MOTIVOS: Record<string, string> = {
  endereco_nao_permitido:
    "O endereço desta integração não está na lista de endereços permitidos. A credencial não foi enviada.",
  credencial_ausente: "Não há credencial gravada para este endereço. Digite e salve de novo.",
  base_url_ausente: "Falta o endereço desta integração.",
  configuracao_inativa: "Esta integração está desativada.",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const bruto = await req.json().catch(() => ({}));
    const parsed = CorpoSchema.safeParse(bruto);
    if (!parsed.success) {
      const campos: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const campo = issue.path.join(".") || "corpo";
        (campos[campo] ??= []).push(issue.message);
      }
      return semValidacao(req, campos, "Dados invalidos");
    }
    const {
      action,
      provedor,
      configuracao_id,
      rotulo,
      base_url,
      marketplace_id,
      ativo,
      credencial,
    } = parsed.data;

    if (!urlValida(base_url)) {
      throw new ErroPublico("base_url precisa ser http(s) com host valido");
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const tenantId = aut.tenantId ?? null;
    if (!tenantId) throw new ErroPublico("Sessao sem tenant resolvido", 403);

    if (action === "testar") {
      const id = configuracao_id ??
        (provedor ? await idDoProvedor(admin, tenantId, provedor) : null);
      if (!id) throw new ErroPublico("configuracao_id ou provedor obrigatorio");

      const resultado = await testarCredencialSalva(req, id, {
        supabase: admin,
        lerConfiguracao: async (alvo) => {
          const { data, error } = await admin
            .from("integration_configuracoes")
            .select("id, provedor, base_url, marketplace_id, ativo")
            .eq("id", alvo)
            .eq("tenant_id", tenantId)
            .maybeSingle();
          if (error) throw error;
          return (data as ConfiguracaoIntegracao | null) ?? null;
        },
        lerSegredo: async (alvo) => {
          const { data, error } = await admin.rpc("integration_credencial_ler", {
            p_configuracao_id: alvo,
          });
          if (error) throw error;
          return (data as string | null) ?? null;
        },
      });

      if (resultado.ok) {
        return Response.json(
          { success: true, upstream_ok: true, provedor: resultado.configuracao.provedor },
          { headers: getCorsHeaders(req) },
        );
      }
      const status = resultado.status === 404 ? 404 : resultado.status === 409 ? 409 : 502;
      return Response.json(
        {
          success: false,
          upstream_ok: false,
          motivo: resultado.motivo,
          error: MOTIVOS[resultado.motivo] ?? resultado.motivo,
        },
        { headers: getCorsHeaders(req), status },
      );
    }

    if (action === "listar") {
      const { data: configs, error } = await admin
        .from("integration_configuracoes")
        .select("id, provedor, rotulo, base_url, marketplace_id, ativo, atualizado_em")
        .eq("tenant_id", tenantId)
        .order("provedor")
        .limit(1_000);
      if (error) throw error;

      const ids = (configs ?? []).map((c) => c.id as string);
      const sufixos = new Map<string, { sufixo: string | null; atualizado_em: string | null }>();
      if (ids.length) {
        const { data: segredos, error: erroSegredo } = await admin
          .from("integration_credenciais")
          .select("configuracao_id, segredo_sufixo, atualizado_em")
          .in("configuracao_id", ids);
        // Falha aqui nao derruba a listagem: a tela so perde o "token salvo".
        if (!erroSegredo) {
          for (const s of segredos ?? []) {
            sufixos.set(s.configuracao_id as string, {
              sufixo: (s.segredo_sufixo as string | null) ?? null,
              atualizado_em: (s.atualizado_em as string | null) ?? null,
            });
          }
        }
      }

      return Response.json({
        success: true,
        configuracoes: (configs ?? []).map((c) => ({
          ...c,
          credencial_sufixo: sufixos.get(c.id as string)?.sufixo ?? null,
          credencial_atualizada_em: sufixos.get(c.id as string)?.atualizado_em ?? null,
        })),
      }, { headers: getCorsHeaders(req) });
    }

    if (!provedor) throw new ErroPublico("provedor obrigatorio");

    const { data: existente, error: erroBusca } = await admin
      .from("integration_configuracoes")
      .select("id, base_url, marketplace_id, rotulo, ativo")
      .eq("tenant_id", tenantId)
      .eq("provedor", provedor)
      .maybeSingle();
    if (erroBusca) throw erroBusca;

    if (action === "remover") {
      if (existente) {
        const { error } = await admin
          .from("integration_configuracoes")
          .delete()
          .eq("id", existente.id)
          .eq("tenant_id", tenantId);
        if (error) throw error;
      }
      return Response.json({ success: true, removido: Boolean(existente) }, {
        headers: getCorsHeaders(req),
      });
    }

    // action = salvar
    const linha = {
      tenant_id: tenantId,
      provedor,
      rotulo: rotulo ?? existente?.rotulo ?? "",
      base_url: base_url?.trim() ? base_url.trim() : null,
      marketplace_id: marketplace_id?.trim() ? marketplace_id.trim() : null,
      ativo: ativo ?? existente?.ativo ?? true,
      atualizado_por: aut.userId ?? null,
      atualizado_em: new Date().toISOString(),
    };

    // O gatilho do banco apaga a credencial quando o endereco muda. Le antes para poder avisar.
    const trocouEndereco = Boolean(existente) &&
      (existente?.base_url ?? null) !== linha.base_url;
    let tinhaCredencial = false;
    if (trocouEndereco) {
      const { count, error } = await admin
        .from("integration_credenciais")
        .select("configuracao_id", { count: "exact", head: true })
        .eq("configuracao_id", existente?.id);
      if (error) throw error;
      tinhaCredencial = (count ?? 0) > 0;
    }

    const { data: salvo, error: erroUpsert } = await admin
      .from("integration_configuracoes")
      .upsert(linha, { onConflict: "tenant_id,provedor" })
      .select("id")
      .single();
    if (erroUpsert) throw erroUpsert;

    let sufixo: string | null = null;
    let credencialGravada = false;

    if (credencial === null) {
      const { error } = await admin
        .from("integration_credenciais")
        .delete()
        .eq("configuracao_id", salvo.id);
      if (error) throw error;
    } else if (credencial !== undefined) {
      if (!credencial.trim()) throw new ErroPublico("credencial vazia — use null para apagar");
      // A cifra acontece no banco: a chave (Vault, integration_secret_key) nao passa pelo processo da
      // edge, entao nem o log da function veria o material de cifra.
      const { data: gravado, error } = await admin.rpc("integration_credencial_salvar", {
        p_configuracao_id: salvo.id,
        p_segredo: credencial,
      });
      if (error) throw error;
      sufixo = (gravado as { sufixo?: string } | null)?.sufixo ?? null;
      credencialGravada = true;
    }

    return Response.json({
      success: true,
      id: salvo.id,
      provedor,
      credencial_gravada: credencialGravada,
      credencial_apagada: tinhaCredencial && !credencialGravada,
      credencial_sufixo: sufixo,
    }, { headers: getCorsHeaders(req) });
  } catch (error) {
    return erroInterno(req, error, "integration-credenciais");
  }
});
