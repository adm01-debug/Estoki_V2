import { beforeEach, describe, expect, it, vi } from "vitest";
import { EdgeHttpError, EdgeRateLimitError } from "@/lib/edge/invoke";

const invoke = vi.fn();
const setSession = vi.fn();
const signInWithPassword = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      setSession: (...args: unknown[]) => setSession(...args),
      signInWithPassword: (...args: unknown[]) => signInWithPassword(...args),
    },
    functions: { invoke: (...args: unknown[]) => invoke(...args) },
  },
}));

import { entrarComBloqueio } from "@/services/loginComLockout";

describe("entrarComBloqueio (F093)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("aplica a sessão devolvida pela edge auth-login", async () => {
    invoke.mockResolvedValue({
      data: { user: { id: "u1" }, session: { access_token: "at", refresh_token: "rt" } },
      error: null,
    });
    setSession.mockResolvedValue({ error: null });

    const r = await entrarComBloqueio("a@b.com", "segredo123");

    expect(r.error).toBeNull();
    expect(invoke).toHaveBeenCalledWith("auth-login", {
      body: { email: "a@b.com", password: "segredo123" },
    });
    expect(setSession).toHaveBeenCalledWith({ access_token: "at", refresh_token: "rt" });
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("mostra a mensagem de bloqueio e não tenta o login direto", async () => {
    invoke.mockRejectedValue(
      new EdgeHttpError("auth-login", "Muitas tentativas de login. Tente de novo em 5 min.", 423)
    );

    const r = await entrarComBloqueio("a@b.com", "errada");

    expect(r.error?.message).toMatch(/Muitas tentativas/);
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("credencial errada vem da edge, sem fallback", async () => {
    invoke.mockRejectedValue(new EdgeHttpError("auth-login", "Email ou senha incorretos", 401));

    const r = await entrarComBloqueio("a@b.com", "errada");

    expect(r.error?.message).toBe("Email ou senha incorretos");
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  // `invokeFn` lança `EdgeRateLimitError` no 429, não `EdgeHttpError` — o teste antigo
  // montava um caso que não acontece em produção e por isso passava verde enquanto o
  // 429 real caía no login direto.
  it("rate limit (429) da edge não vira login direto", async () => {
    invoke.mockRejectedValue(
      new EdgeRateLimitError("auth-login", "Too many requests. Try again later.", 30)
    );

    const r = await entrarComBloqueio("a@b.com", "errada");

    expect(r.error).toBeInstanceOf(Error);
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("cai para o login direto quando a edge está fora do ar", async () => {
    invoke.mockRejectedValue(new Error("Failed to fetch"));
    signInWithPassword.mockResolvedValue({ error: null });

    const r = await entrarComBloqueio("a@b.com", "segredo123");

    expect(r.error).toBeNull();
    expect(signInWithPassword).toHaveBeenCalledWith({ email: "a@b.com", password: "segredo123" });
  });
});
