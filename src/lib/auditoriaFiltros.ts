/** Valores gravados hoje em `audit_log.action` (telas, RPCs e gatilhos do banco). */
export const ACOES_AUDITORIA = [
  "create",
  "update",
  "delete",
  "login",
  "logout",
  "approve",
  "reject",
  "adjust",
  "adjust_estorno",
  "export",
  "bulk_create",
  "role_grant",
  "role_revoke",
  "error",
] as const;

/** Valores gravados hoje em `audit_log.entity_type`. */
export const ENTIDADES_AUDITORIA = [
  "produtos",
  "estoque",
  "ajustes_estoque",
  "aprovacao_movimentacao",
  "orders",
  "receiving",
  "shipment",
  "comprovante_entrega",
  "nfe_document",
  "gamificacao_transacoes",
  "user_roles",
  "session",
  "system",
] as const;

/**
 * Filtro `or` do PostgREST para a busca livre: e-mail, entidade ou ID (a tela mostra só o começo
 * do ID). Prefixo, e não `%texto%`, para aproveitar os índices. Aspas e barra saem do termo: são
 * elas que fechariam o valor e deixariam o texto digitado virar filtro.
 */
export function filtroBuscaAuditoria(termo?: string): string | undefined {
  const limpo = termo?.replace(/["\\]/g, "").trim();
  if (!limpo) return undefined;
  return ["user_email", "entity_type", "entity_id"]
    .map((coluna) => `${coluna}.ilike."${limpo}%"`)
    .join(",");
}
