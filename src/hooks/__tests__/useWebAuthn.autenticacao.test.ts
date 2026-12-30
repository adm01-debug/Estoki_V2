import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const invokeFnMock = vi.fn();
const toastError = vi.fn();
const getSessionMock = vi.fn();
const credentialsGetMock = vi.fn();

vi.mock("@/lib/edge/invoke", () => ({
  invokeFn: (...args: unknown[]) => invokeFnMock(...args),
}));

vi.mock("sonner", () => ({
  toast: { error: (...a: unknown[]) => toastError(...a), success: vi.fn(), info: vi.fn() },
}));

vi.mock("@/integrations/supabase/client", () => {
  const cadeia = {
    select: () => cadeia,
    order: () => cadeia,
    limit: () => Promise.resolve({ data: [], error: null }),
    delete: () => cadeia,
    eq: () => Promise.resolve({ data: null, error: null }),
  };
  return {
    supabase: {
      auth: { getSession: (...a: unknown[]) => getSessionMock(...a) },
      from: () => cadeia,
    },
  };
});

import { useWebAuthn } from "@/hooks/useWebAuthn";

const buffer = (...bytes: number[]) => new Uint8Array(bytes).buffer;

const credencialDoNavegador = {
  id: "cred-1",
  rawId: buffer(1, 2, 3),
  type: "public-key",
  response: {
    clientDataJSON: buffer(4, 5),
    authenticatorData: buffer(6, 7),
    signature: buffer(8, 9),
    userHandle: null,
  },
};

const opcoesDoServidor = {
  options: {
    challenge: "Y2hhbGxlbmdl",
    allowCredentials: [{ id: "Y3JlZC0x", type: "public-key", transports: ["internal"] }],
    userVerification: "preferred" as UserVerificationRequirement,
  },
  challengeId: "challenge-1",
  userId: "user-1",
};

describe("useWebAuthn · authenticateWithPasskey", () => {
  beforeEach(() => {
    invokeFnMock.mockReset();
    toastError.mockReset();
    getSessionMock.mockReset();
    credentialsGetMock.mockReset();
    vi.stubGlobal("PublicKeyCredential", {
      isUserVerifyingPlatformAuthenticatorAvailable: vi.fn().mockResolvedValue(true),
    });
    Object.defineProperty(navigator, "credentials", {
      value: { get: credentialsGetMock },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sem sessão não chama a edge e avisa que precisa estar logado", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null } });
    const { result } = renderHook(() => useWebAuthn());

    let retorno: unknown = "nao-executou";
    await act(async () => {
      retorno = await result.current.authenticateWithPasskey("fulano@promo.com.br");
    });

    expect(retorno).toBeNull();
    expect(invokeFnMock).not.toHaveBeenCalled();
    expect(credentialsGetMock).not.toHaveBeenCalled();
    expect(toastError).toHaveBeenCalledWith("Você precisa estar logado para usar a passkey");
  });

  it("verifica a assertion e devolve success quando a edge aprova", async () => {
    getSessionMock.mockResolvedValue({ data: { session: { access_token: "t" } } });
    invokeFnMock.mockResolvedValueOnce(opcoesDoServidor).mockResolvedValueOnce({ success: true });
    credentialsGetMock.mockResolvedValue(credencialDoNavegador);

    const { result } = renderHook(() => useWebAuthn());

    let retorno: unknown;
    await act(async () => {
      retorno = await result.current.authenticateWithPasskey("fulano@promo.com.br");
    });

    expect(retorno).toEqual({ success: true });
    expect(invokeFnMock).toHaveBeenNthCalledWith(1, "webauthn-auth-options", {
      email: "fulano@promo.com.br",
    });
    // challenge e allowCredentials chegam em base64url e viram ArrayBuffer
    const pedido = credentialsGetMock.mock.calls[0][0] as {
      publicKey: { challenge: ArrayBuffer; allowCredentials: { id: ArrayBuffer }[] };
    };
    expect(pedido.publicKey.challenge).toBeInstanceOf(ArrayBuffer);
    expect(pedido.publicKey.allowCredentials[0].id).toBeInstanceOf(ArrayBuffer);

    const [, payload] = invokeFnMock.mock.calls[1];
    expect(payload.challengeId).toBe("challenge-1");
    expect(payload.userId).toBe("user-1");
    expect(payload.credential.response.signature).toBe(
      btoa(String.fromCharCode(8, 9)).replace(/=/g, "")
    );
    expect(payload.credential.response.authenticatorData).toBeTruthy();
  });

  it("assertion reprovada pela edge vira erro na tela e retorno nulo", async () => {
    getSessionMock.mockResolvedValue({ data: { session: { access_token: "t" } } });
    invokeFnMock.mockResolvedValueOnce(opcoesDoServidor).mockResolvedValueOnce({ success: false });
    credentialsGetMock.mockResolvedValue(credencialDoNavegador);

    const { result } = renderHook(() => useWebAuthn());

    let retorno: unknown = "nao-executou";
    await act(async () => {
      retorno = await result.current.authenticateWithPasskey("fulano@promo.com.br");
    });

    expect(retorno).toBeNull();
    expect(toastError).toHaveBeenCalledWith("Autenticação falhou");
  });
});
