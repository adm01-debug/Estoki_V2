// Contrato dos payloads de WebAuthn (F181) — as 4 funcoes de passkey sao as unicas das 55 que
// usavam GenericPayloadSchema e tem endpoint de verdade. O corpo conferido aqui e exatamente
// o que src/hooks/useWebAuthn.ts monta a partir de PublicKeyCredential.
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  GenericPayloadSchema,
  WebAuthnAuthOptionsSchema,
  WebAuthnAuthVerifySchema,
  WebAuthnRegisterOptionsSchema,
  WebAuthnRegisterVerifySchema,
} from "./schemas.ts";

// btoa sem padding, igual ao bufferToBase64url do cliente.
const b64 = (n: number) => btoa("a".repeat(n)).replace(/=+$/, "");

const assertion = {
  id: b64(32),
  rawId: b64(32),
  type: "public-key",
  response: {
    clientDataJSON: b64(120),
    authenticatorData: b64(37),
    signature: b64(70),
    userHandle: null,
  },
};

const attestation = {
  id: b64(32),
  rawId: b64(32),
  type: "public-key",
  response: {
    clientDataJSON: b64(120),
    attestationObject: b64(300),
    publicKey: b64(32),
    transports: ["internal", "hybrid"],
  },
};

Deno.test("auth-options aceita o email enviado pela tela", () => {
  assertEquals(WebAuthnAuthOptionsSchema.safeParse({ email: "a@b.com" }).success, true);
  assertEquals(WebAuthnAuthOptionsSchema.safeParse({}).success, false);
  assertEquals(WebAuthnAuthOptionsSchema.safeParse({ email: "sem-arroba" }).success, false);
});

Deno.test("auth-verify aceita a assertion do hook, com userHandle nulo", () => {
  const ok = WebAuthnAuthVerifySchema.safeParse({
    credential: assertion,
    challengeId: crypto.randomUUID(),
    userId: crypto.randomUUID(),
  });
  assertEquals(ok.success, true);
});

Deno.test("auth-verify recusa assertion sem assinatura", () => {
  const semAssinatura = { ...assertion, response: { ...assertion.response, signature: undefined } };
  assertEquals(
    WebAuthnAuthVerifySchema.safeParse({ credential: semAssinatura, challengeId: crypto.randomUUID() })
      .success,
    false,
  );
});

Deno.test("register-options aceita corpo vazio e deviceName", () => {
  assertEquals(WebAuthnRegisterOptionsSchema.safeParse({}).success, true);
  assertEquals(WebAuthnRegisterOptionsSchema.safeParse({ deviceName: "Notebook" }).success, true);
  assertEquals(WebAuthnRegisterOptionsSchema.safeParse({ deviceName: "" }).success, false);
});

Deno.test("register-verify exige attestationObject e clientDataJSON", () => {
  const completo = WebAuthnRegisterVerifySchema.safeParse({
    credential: attestation,
    deviceName: "Notebook",
  });
  assertEquals(completo.success, true);

  const semAttestation = {
    ...attestation,
    response: { ...attestation.response, attestationObject: undefined },
  };
  assertEquals(WebAuthnRegisterVerifySchema.safeParse({ credential: semAttestation }).success, false);
});

Deno.test("payload acima de 100KB continua barrado como antes", () => {
  const gigante = { deviceName: "x".repeat(101_000) };
  assertEquals(WebAuthnRegisterOptionsSchema.safeParse(gigante).success, false);
  assertEquals(GenericPayloadSchema.safeParse({ blob: "x".repeat(101_000) }).success, false);
});