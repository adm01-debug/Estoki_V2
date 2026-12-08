/**
 * Responde se um usuario tem a permissao pedida, pelo modelo real de RBAC:
 * `user_roles.role` -> `role_permissions.granted` -> `permissions.code`
 * (codigos semeados como `recurso.acao`, ex.: `estoque.view`).
 *
 * Antes esta funcao consultava `user_roles.permissions`, coluna que nao existe:
 * a query falhava, o erro era descartado e `allowed` saia sempre `false`. Pior:
 * a identidade vinha do `userId` do corpo, com client service_role e sem ler o
 * header `Authorization` — qualquer visitante com a chave publica do site podia
 * sondar permissoes de qualquer uuid. Agora a identidade sai da sessao: cada um
 * consulta a si mesmo e consultar terceiro exige papel `admin`.
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  metodoNaoPermitido,
  semPermissao,
  semValidacao,
} from "../_shared/envelope.ts";
import { CheckPermissionSchema } from "../_shared/schemas.ts";

type Papel = "operador" | "supervisor" | "admin";
// deno-lint-ignore no-explicit-any
type Db = any;

const PAPEIS_ADMIN = ["admin"] as const;

async function papeisDe(supabase: Db, userId: string): Promise<Papel[]> {
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (error) throw error;
  return ((data ?? []) as { role: Papel }[]).map((r) => r.role);
}

/** Codigos concedidos aos papeis informados, so com `granted = true`. */
async function codigosConcedidos(supabase: Db, papeis: readonly Papel[]): Promise<Set<string>> {
  if (papeis.length === 0) return new Set();
  const { data, error } = await supabase
    .from("role_permissions")
    .select("granted, permissions(code)")
    .in("role", [...papeis])
    .eq("granted", true);
  if (error) throw error;
  const codigos = new Set<string>();
  for (const linha of (data ?? []) as { permissions?: { code?: string } | null }[]) {
    const codigo = linha.permissions?.code;
    if (codigo) codigos.add(codigo);
  }
  return codigos;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const body = await corpoValidado(req, CheckPermissionSchema);
    if (!body.ok) return body.resposta;
    const { userId, permission, resource } = body.data;

    const interno = veioDoInterno(req);
    const chamador = await usuarioDaSessao(req);
    const alvo = userId ?? chamador;
    if (!alvo) return semValidacao(req, { userId: "obrigatorio" }, "Informe userId");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (!interno && alvo !== chamador) {
      const papeisDoChamador = await papeisDe(supabase, chamador!);
      if (!papeisDoChamador.some((p) => (PAPEIS_ADMIN as readonly string[]).includes(p))) {
        return semPermissao(req, PAPEIS_ADMIN, "Consultar terceiro exige papel admin");
      }
    }

    const papeisDoAlvo = await papeisDe(supabase, alvo);
    const concedidos = await codigosConcedidos(supabase, papeisDoAlvo);

    // `recurso.acao` e o formato do seed; `recurso` + `acao` cobrem a chamada antiga.
    const candidatos = new Set<string>([permission]);
    if (resource && !permission.includes(".")) candidatos.add(`${resource}.${permission}`);
    if (resource) candidatos.add(`${resource}.${permission.split(".").pop()}`);

    const atendidos = [...candidatos].filter((c) => concedidos.has(c));

    return new Response(
      JSON.stringify({
        allowed: atendidos.length > 0,
        permission,
        userId: alvo,
        papeis: papeisDoAlvo,
        atendidos,
      }),
      { status: 200, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "check-permission");
  }
});
