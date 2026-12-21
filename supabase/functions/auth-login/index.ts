// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import { LoginSchema } from "../_shared/schemas.ts";

/**
 * Login com bloqueio por tentativas — F093.
 *
 * Antes o front chamava `supabase.auth.signInWithPassword` direto e as RPCs de lockout
 * (`check_login_lockout`, `record_failed_login`, `reset_login_attempts`) existiam no banco sem
 * nenhum chamador: senha podia ser testada sem limite. Aqui a ordem é a que o banco já previa:
 *
 * 1. `check_login_lockout(email)` — e-mail bloqueado responde 423 antes de qualquer senha ser testada;
 * 2. `signInWithPassword` com a chave pública;
 * 3. falha  → `record_failed_login(email, ip)`: conta e, a partir da 3ª, trava (5 min, 30 min, 2 h);
 * 4. sucesso → `reset_login_attempts(email)`: zera o contador.
 *
 * As três RPCs são SECURITY DEFINER e só `service_role` executa, por isso este endpoint existe: o
 * navegador não as alcança, e continua não podendo forjar o contador. Não há `verify_jwt` aqui — o
 * propósito é justamente atender quem ainda não tem sessão; a proteção é o rate limit por IP.
 */

const CORS_ORIGIN = Deno.env.get("ESTOKI_WEB_ORIGIN") ?? "";

function cors(req: Request): Record<string, string> {
  const base = getCorsHeaders(req);
  if (CORS_ORIGIN) base["Access-Control-Allow-Origin"] = CORS_ORIGIN;
  return base;
}

interface Bloqueio {
  is_locked: boolean | null;
  locked_until: string | null;
  attempts_count: number | null;
  seconds_remaining: number | null;
}

function responder(
  req: Request,
  corpo: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json", ...extraHeaders },
  });
}

function respostaBloqueado(req: Request, b: Bloqueio): Response {
  const segundos = Math.max(0, b.seconds_remaining ?? 0);
  const minutos = Math.max(1, Math.ceil(segundos / 60));
  return erro(
    req,
    423,
    CODIGOS.FORBIDDEN,
    `Muitas tentativas de login. Tente de novo em ${minutos} min.`,
    { bloqueado_ate: b.locked_until ? [b.locked_until] : [], restante_segundos: [String(segundos)] },
    { "Retry-After": String(segundos) },
  );
}

async function chamarRpc<T>(
  db: SupabaseClient,
  nome: string,
  args: Record<string, unknown>,
): Promise<T | null> {
  const { data, error } = await db.rpc(nome, args);
  if (error) {
    // Lockout é defesa em profundidade: se o banco não responder, o login segue e a falha fica
    // registrada aqui. Recusar todo login por causa do contador derrubaria o sistema inteiro.
    console.error(`[auth-login] RPC ${nome} falhou:`, error.message);
    return null;
  }
  const linha = Array.isArray(data) ? data[0] : data;
  return (linha ?? null) as T | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    const headers = getCorsHeaders(req);
    if (CORS_ORIGIN) headers["Access-Control-Allow-Origin"] = CORS_ORIGIN;
    return new Response(null, { headers });
  }
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const rl = rateLimit(req, { key: "auth-login", ...RateLimitPresets.auth });
  if (!rl.ok) return rateLimitResponse(rl, req);

  const corpo = await corpoValidado(req, LoginSchema);
  if (!corpo.ok) return corpo.resposta;
  const { email, password } = corpo.data;
  const emailNormalizado = email.trim().toLowerCase();

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const bloqueio = await chamarRpc<Bloqueio>(db, "check_login_lockout", {
      p_email: emailNormalizado,
    });
    // Já bloqueado: recusa antes de gastar uma tentativa de senha.
    if (bloqueio?.is_locked) return respostaBloqueado(req, bloqueio);

    const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data, error } = await anon.auth.signInWithPassword({
      email: emailNormalizado,
      password,
    });

    if (error) {
      // E-mail ainda não confirmado: a senha estava certa, não conta tentativa nem revela mais
      // do que o próprio Supabase já revelava antes.
      if (/email not confirmed/i.test(error.message)) {
        return erro(req, 401, CODIGOS.UNAUTHORIZED, "Email not confirmed");
      }

      const ip =
        req.headers.get("cf-connecting-ip") ??
        req.headers.get("x-real-ip") ??
        (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();

      const estado = await chamarRpc<Bloqueio>(db, "record_failed_login", {
        p_email: emailNormalizado,
        p_ip_address: ip || null,
      });
      if (estado?.is_locked) return respostaBloqueado(req, estado);

      // Não distinguir "usuário não existe" de "senha errada": as duas respostas são iguais.
      return erro(
        req,
        401,
        CODIGOS.UNAUTHORIZED,
        "Email ou senha incorretos",
        estado?.attempts_count
          ? { tentativas: [String(estado.attempts_count)] }
          : undefined,
      );
    }

    await chamarRpc<null>(db, "reset_login_attempts", { p_email: emailNormalizado });

    return responder(req, {
      user: data.user,
      session: data.session,
    });
  } catch (erroCapturado) {
    return erroInterno(req, erroCapturado, "auth-login");
  }
});
