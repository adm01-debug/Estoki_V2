/**
 * Guarda de sessao para Edge Functions.
 *
 * `verify_jwt = true` NAO protege: a chave publica do site (`sb_publishable_*`)
 * e aceita como Bearer e chega sem usuario, entao funcao sem checagem propria
 * fica executavel por qualquer visitante (medido em producao em 25/11/2026:
 * `reorder-check` devolvia produto/estoque e `send-email-alert` aceitava a
 * chamada anonima). Estas funcoes sao chamadas pelo app logado, por cron
 * interno (service role) ou por outra edge interna.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { CODIGOS, erro, semPermissao, semSessao } from "./envelope.ts";

/** Token do header `Authorization: Bearer <token>`, ou `null` quando ausente. */
export function tokenDoBearer(req: Request): string | null {
  const header = req.headers.get("Authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

/** `true` quando a chamada traz o proprio service role (cron ou edge interna). */
export function veioDoInterno(req: Request): boolean {
  const token = tokenDoBearer(req);
  const segredo = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return Boolean(token && segredo && token === segredo);
}

/** Id do usuario logado, ou `null` quando o token nao e de uma sessao real. */
export async function usuarioDaSessao(req: Request): Promise<string | null> {
  const token = tokenDoBearer(req);
  if (!token) return null;
  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user.id;
}

/**
 * `null` quando pode seguir; `Response` 401 quando nao ha sessao de usuario nem
 * o service role. Uso: `const recusa = await exigirSessao(req); if (recusa) return recusa;`
 */
export async function exigirSessao(req: Request): Promise<Response | null> {
  if (veioDoInterno(req)) return null;
  if (await usuarioDaSessao(req)) return null;
  // `semSessao` em vez de Response montada a mao: medido em 25/12/2026, 177 das 210 funcoes
  // servidas respondiam a recusa de sessao com `{ "error": "..." }` cru -- sem `code`, sem
  // `success` e sem `x-request-id`. O front nao tinha como distinguir "faca login" de qualquer
  // outra falha, e era o erro MAIS comum de todos. `exigirPapel`, logo abaixo, ja usava
  // `semSessao`: o envelope valia para a guarda de papel e nao para a de sessao.
  return semSessao(req);
}

/**
 * `true` quando a chamada traz o segredo dos crons internos (`x-cron-secret`).
 *
 * Existe porque o Bearer de API key NAO chega ao codigo: medido em 25/11/2026,
 * as 4 chaves do projeto (anon, service_role e as duas novas) devolveram 401 ao
 * serem enviadas como `Authorization: Bearer`, enquanto o mesmo trabalho roda
 * pelo segredo em header proprio. Comparacao em tempo constante.
 */
export function veioDoCron(req: Request): boolean {
  const recebido = req.headers.get("x-cron-secret") ?? "";
  const segredo = Deno.env.get("CRON_SECRET") ?? "";
  if (!recebido || !segredo || recebido.length !== segredo.length) return false;
  let diferenca = 0;
  for (let i = 0; i < segredo.length; i++) {
    diferenca |= segredo.charCodeAt(i) ^ recebido.charCodeAt(i);
  }
  return diferenca === 0;
}

/**
 * Guarda das funcoes chamadas por `pg_cron`: aceita o segredo do cron, o service
 * role ou uma sessao de usuario. Uso igual ao de `exigirSessao`.
 */
export function exigirSessaoOuCron(req: Request): Promise<Response | null> {
  if (veioDoCron(req)) return Promise.resolve(null);
  return exigirSessao(req);
}
/* ------------------------------------------------------------------------- *
 * Guarda de PAPEL
 *
 * `exigirSessao` fecha o acesso anônimo, mas não distingue operador de admin:
 * medido em 02/12/2026, 236 das 247 funções tinham guarda de sessão e **zero**
 * tinham guarda de papel. Como 198 delas montam o client com `service_role`
 * (que faz BYPASSRLS), a RLS também não separava — qualquer operador logado
 * executava rotina administrativa (apagar `alertas_historico`, gravar trilha de
 * auditoria, chamar ERP com URL arbitrária).
 *
 * O papel vem de `public.user_roles.role` (enum `app_role`), lido com
 * `service_role` porque o `EXECUTE` de `has_role` está revogado de
 * `authenticated` (migration 20260619201509) e a policy de leitura da própria
 * `user_roles` depende dele.
 * ------------------------------------------------------------------------- */

/** Os três papéis do enum `public.app_role`. */
export type Papel = "operador" | "supervisor" | "admin";

/** Quem está chamando, já autorizado. `userId` é `null` em chamada interna. */
export interface Autorizacao {
  userId: string | null;
  /** `true` para cron (`x-cron-secret`) ou service role: não tem papel a checar. */
  interno: boolean;
  papeis: Papel[];
  /** Tenant em que os papéis valem. `null` em chamada interna. */
  tenantId: string | null;
}

/** Assinatura do leitor de papéis, para o teste trocar sem tocar na rede. */
export type LeitorDePapeis = (userId: string, tenantId: string) => Promise<Papel[]>;

/** Resolvedor do usuário da sessão; mesma razão: testar sem rede. */
export type ResolvedorDeUsuario = (req: Request) => Promise<string | null>;

/** Resolvedor do tenant da sessão. */
export type ResolvedorDeTenant = (req: Request) => Promise<string | null>;

/** Costuras de injeção. Produção não passa nenhuma e usa os padrões reais. */
export interface SeamsAutorizacao {
  lerPapeis?: LeitorDePapeis;
  resolverUsuario?: ResolvedorDeUsuario;
  resolverTenant?: ResolvedorDeTenant;
}

/**
 * Tenant desta sessão, resolvido pela MESMA função que as policies de RLS usam:
 * `public.effective_tenant_id()`, que é `COALESCE(current_tenant_id(), default_tenant_id())`
 * (supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:33-40) e aparece em 8
 * policies da mesma migration. Resolver por outra fonte faria a guarda discordar do banco.
 *
 * A chamada vai com a ANON KEY mais o JWT do usuário no `Authorization`: assim o Postgres
 * executa como `authenticated` e a função devolve o tenant DELE. Com a service role o papel
 * seria outro e o resultado não valeria. Sem `SUPABASE_ANON_KEY` no ambiente, LANÇA -- o
 * chamador transforma isso em 503, nunca em "pode seguir".
 */
export async function tenantDaSessao(req: Request): Promise<string | null> {
  const token = tokenDoBearer(req);
  if (!token) return null;
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  if (!anon) throw new Error("SUPABASE_ANON_KEY ausente: nao da para resolver o tenant da sessao");
  const comSessao = createClient(Deno.env.get("SUPABASE_URL")!, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await comSessao.rpc("effective_tenant_id");
  if (error) throw error;
  return (data as string | null) ?? null;
}

/**
 * Papéis do usuário NO TENANT informado. Lista vazia quando não tem nenhum lá.
 *
 * O filtro por tenant não é zelo: sem ele esta função era escalada de privilégio entre
 * tenants. O client é `service_role`, que ignora RLS, então `.eq("user_id", userId)` sozinho
 * devolvia os papéis do usuário em TODOS os tenants -- e `papelSuficiente` concedia admin a
 * quem é admin em qualquer outro. Como a função chamadora segue agindo com `service_role`, a
 * RLS também não barrava a escrita depois. `user_roles.tenant_id` é NOT NULL
 * (src/integrations/supabase/types.ts, Row de user_roles).
 */
export async function papeisDoUsuario(userId: string, tenantId: string): Promise<Papel[]> {
  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  const { data, error } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("tenant_id", tenantId);
  if (error) throw error;
  return ((data ?? []) as { role: Papel }[]).map((linha) => linha.role);
}

/** Decisão pura: basta UM papel do usuário estar entre os exigidos. */
export function papelSuficiente(
  doUsuario: readonly Papel[],
  exigidos: readonly Papel[]
): boolean {
  return doUsuario.some((papel) => exigidos.includes(papel));
}

/**
 * Autoriza por papel. Devolve `Response` quando deve recusar e `Autorizacao`
 * quando pode seguir — então o chamador também recebe o `userId` sem repetir o
 * `getUser`:
 *
 * ```ts
 * const aut = await exigirPapel(req, ["admin"]);
 * if (aut instanceof Response) return aut;
 * // aut.userId, aut.papeis
 * ```
 *
 * Chamada interna (cron ou service role) passa sem consultar papel: é o próprio
 * servidor, não há usuário a quem atribuir papel.
 */
export async function exigirPapel(
  req: Request,
  papeis: readonly Papel[],
  seams: SeamsAutorizacao = {}
): Promise<Autorizacao | Response> {
  if (veioDoCron(req) || veioDoInterno(req)) {
    return { userId: null, interno: true, papeis: [], tenantId: null };
  }
  const resolver = seams.resolverUsuario ?? usuarioDaSessao;
  const userId = await resolver(req);
  if (!userId) return semSessao(req);

  // O papel vale POR TENANT: sem este passo, admin de um tenant passava a guarda de admin em
  // qualquer outro (o leitor usa service_role e ignora RLS).
  let tenantId: string | null;
  try {
    tenantId = await (seams.resolverTenant ?? tenantDaSessao)(req);
  } catch (e) {
    console.error("[auth] falha ao resolver o tenant da sessao", e);
    return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Não foi possível verificar a permissão");
  }
  // Sem tenant resolvido não há escopo em que o papel valha: nega.
  if (!tenantId) return semPermissao(req, papeis, "Sessão sem tenant resolvido");

  let doUsuario: Papel[];
  try {
    doUsuario = await (seams.lerPapeis ?? papeisDoUsuario)(userId, tenantId);
  } catch (e) {
    // Falha de leitura NÃO vira "pode seguir": nega e registra.
    console.error("[auth] falha ao ler papel do usuario", e);
    return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Não foi possível verificar a permissão");
  }
  if (!papelSuficiente(doUsuario, papeis)) return semPermissao(req, papeis);
  return { userId, interno: false, papeis: doUsuario, tenantId };
}

/** Atalho para a guarda mais usada: só `admin`. */
export function exigirAdmin(
  req: Request,
  seams?: SeamsAutorizacao
): Promise<Autorizacao | Response> {
  return exigirPapel(req, ["admin"], seams);
}

/** `admin` ou `supervisor` — quem pode operar o estoque e aprovar. */
export function exigirSupervisao(
  req: Request,
  seams?: SeamsAutorizacao
): Promise<Autorizacao | Response> {
  return exigirPapel(req, ["admin", "supervisor"], seams);
}
