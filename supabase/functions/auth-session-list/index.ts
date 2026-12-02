import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { AuthSessionListSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, naoImplementado } from "../_shared/envelope.ts";

/**
 * Listar sessões de usuário — PUBLICADA E NÃO CONSTRUÍDA.
 *
 * Antes respondia `{ success: true, function: "auth-session-list", ...corpo }`: o eco do próprio
 * pedido, com sucesso e sem nenhuma sessão. Um painel que chamasse isso mostraria "nenhuma sessão
 * ativa" para um usuário com dez sessões abertas — pior que uma tela vazia, porque parece resposta.
 *
 * É uma das DUAS únicas funções-casca de fato publicadas (medido em 02/12/2026 por
 * `scripts/edge-functions/medir-stubs.mjs` cruzado com `inventario/estado/banco.json`: 87 cascas no
 * repo, 2 publicadas — esta e `auth-session-revoke`). Nenhuma tela chama: `grep -rn
 * auth-session-list src/` só acha `src/contracts/openapi.json`, que é gerado.
 *
 * O que falta para construir de verdade: as sessões vivem em `auth.sessions`, e o schema `auth` não
 * é exposto ao PostgREST. Ler de lá exige uma função `SECURITY DEFINER` em `public` (com
 * `SET search_path` e guarda de autorização na primeira linha, como manda o AGENTS.md), ou seja uma
 * migration — e migration de produção é decisão do dono.
 *
 * A guarda virou `exigirAdmin`: a lista de sessões de outra pessoa é dado sensível, e mesmo sem
 * capacidade a rota não deve ser alcançável por qualquer sessão.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const corpo = await corpoValidado(req, AuthSessionListSchema);
    if (!corpo.ok) return corpo.resposta;

    return naoImplementado(
      req,
      "Listagem de sessões ainda não foi construída. A resposta vazia anterior não significava 'nenhuma sessão'.",
      "auth.sessions não é exposto ao PostgREST; ler de lá exige uma função SECURITY DEFINER em public, criada por migration",
    );
  } catch (error) {
    return erroInterno(req, error, "auth-session-list");
  }
});
