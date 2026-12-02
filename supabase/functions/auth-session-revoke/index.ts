import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { AuthSessionRevokeSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, naoImplementado } from "../_shared/envelope.ts";

/**
 * Revogar sessão de usuário — PUBLICADA E NÃO CONSTRUÍDA.
 *
 * Antes esta função respondia `{ success: true, function: "auth-session-revoke", ...corpo }`: o eco
 * do próprio pedido, com sucesso. Ela está entre as DUAS únicas funções-casca que estão de fato
 * publicadas (medido em 02/12/2026 por `scripts/edge-functions/medir-stubs.mjs` cruzado com
 * `inventario/estado/banco.json`: 87 cascas no repo, 2 publicadas — esta e `auth-session-list`).
 *
 * Por que isso é grave e não só feio: revogar sessão é controle de segurança. Um painel que chama
 * esta rota recebe sucesso, mostra "sessão encerrada" e a sessão continua válida. Nenhuma tela do
 * app chama esta rota hoje (`grep -rn auth-session-revoke src/` só acha `src/contracts/openapi.json`,
 * que é gerado), então ninguém está sendo enganado ainda — e é exatamente por isso que o momento de
 * trocar a mentira pela verdade é agora, antes de alguém ligar um botão nela.
 *
 * O que falta para construir de verdade: o Admin API do Supabase não expõe "encerrar as sessões do
 * usuário X" de forma estável (`auth.admin.signOut` exige o JWT do próprio usuário, não o id), então
 * a implementação honesta mexe em `auth.sessions` com `service_role`. Isso é decisão de produto e de
 * risco, não detalhe de implementação: fica para o dono.
 *
 * A guarda virou `exigirAdmin`: mesmo sem capacidade, uma rota de segurança não deve ser alcançável
 * por qualquer sessão. E a validação do corpo continua rodando antes, para o contrato publicado em
 * `src/contracts/openapi.json` seguir valendo.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const corpo = await corpoValidado(req, AuthSessionRevokeSchema);
    if (!corpo.ok) return corpo.resposta;

    return naoImplementado(
      req,
      "Revogação de sessão ainda não foi construída. Nenhuma sessão foi encerrada.",
      "encerrar as sessões do usuário exige escrita em auth.sessions com service_role; o Admin API não expõe revogação por id de usuário",
    );
  } catch (error) {
    return erroInterno(req, error, "auth-session-revoke");
  }
});
