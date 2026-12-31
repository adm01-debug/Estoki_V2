/**
 * Escopo de tenant de quem chamou, para funcao que consulta com `service_role` (ignora RLS).
 *
 * `string` = filtrar tudo por este tenant; `null` = chamada interna (cron ou service role),
 * sem filtro; `Response` = recusar. Nao autentica sozinho: chamar depois da guarda de sessao.
 */
import { type ResolvedorDeTenant, tenantDaSessao, veioDoCron, veioDoInterno } from "./auth.ts";
import { CODIGOS, erro, semPermissao } from "./envelope.ts";

export async function escopoDeTenant(
  req: Request,
  resolver: ResolvedorDeTenant = tenantDaSessao,
): Promise<string | null | Response> {
  if (veioDoCron(req) || veioDoInterno(req)) return null;
  try {
    const tenantId = await resolver(req);
    return tenantId ?? semPermissao(req, [], "Sessão sem tenant resolvido");
  } catch (e) {
    console.error("[escopo-tenant] falha ao resolver o tenant da sessao", e);
    return erro(req, 503, CODIGOS.DEPENDENCY_ERROR, "Não foi possível verificar a permissão");
  }
}

/**
 * Client que filtra toda leitura por `tenant_id`. `null` devolve o client sem filtro.
 *
 * Expoe so `from(...).select(...)`: serve a funcao que apenas le, onde esquecer um `.eq` em uma
 * das consultas vazaria dado de outra empresa.
 */
// deno-lint-ignore no-explicit-any
export function clienteDoTenant(cliente: any, tenantId: string | null): any {
  if (!tenantId) return cliente;
  return {
    from: (tabela: string) => ({
      select: (...args: unknown[]) =>
        cliente.from(tabela).select(...args).eq("tenant_id", tenantId),
    }),
  };
}
