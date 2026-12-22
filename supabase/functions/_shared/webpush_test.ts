import { assertEquals, assertNotEquals } from "jsr:@std/assert@1";
import { b64u } from "./webpush-helpers.ts";
import { chavesVapidDoAmbiente, cifrarPayload, jwtVapid } from "./webpush.ts";

/** Gera um par VAPID P-256 real para os testes. */
async function gerarVapid() {
  const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const jwk = await crypto.subtle.exportKey("jwk", par.privateKey);
  return {
    chavePublica: b64u(pub),
    chavePrivada: jwk.d!,
    contato: "mailto:teste@estoki.com.br",
  };
}

Deno.test("jwtVapid tem tres partes e aud do endpoint", async () => {
  const chaves = await gerarVapid();
  const jwt = await jwtVapid("https://fcm.googleapis.com/fcm/send/abc", chaves);
  const partes = jwt.split(".");
  assertEquals(partes.length, 3);
  const corpo = JSON.parse(atob(partes[1].replace(/-/g, "+").replace(/_/g, "/")));
  assertEquals(corpo.aud, "https://fcm.googleapis.com");
  assertEquals(corpo.sub, "mailto:teste@estoki.com.br");
  assertEquals(corpo.exp > Math.floor(Date.now() / 1000), true);
});

Deno.test("jwtVapid assina com ES256 verificavel pela chave publica", async () => {
  const chaves = await gerarVapid();
  const jwt = await jwtVapid("https://push.example.com/x", chaves);
  const [cab, cor, ass] = jwt.split(".");
  const b64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const pubBytes = b64(chaves.chavePublica);
  const publica = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: b64u(pubBytes.slice(1, 33)),
      y: b64u(pubBytes.slice(33)),
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"],
  );
  const ok = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publica,
    b64(ass),
    new TextEncoder().encode(`${cab}.${cor}`),
  );
  assertEquals(ok, true);
});

Deno.test("jwtVapid recusa chave publica com formato errado", async () => {
  let falhou = false;
  try {
    await jwtVapid("https://push.example.com/x", {
      chavePublica: "AAAA",
      chavePrivada: "x",
      contato: "mailto:a@b.c",
    });
  } catch {
    falhou = true;
  }
  assertEquals(falhou, true);
});

Deno.test("cifrarPayload gera cabecalho aes128gcm de 86 bytes + texto", async () => {
  // Par de chaves do "navegador".
  const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ]);
  const p256dh = b64u(new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey)));
  const auth = b64u(crypto.getRandomValues(new Uint8Array(16)));
  const payload = new TextEncoder().encode(JSON.stringify({ titulo: "teste" }));

  const saida = await cifrarPayload(payload, p256dh, auth);
  // Cabecalho aes128gcm: salt(16) + rs(4) + idlen(1) + chave efemera(65) = 86.
  // Depois vem o payload cifrado (+1 byte de delimitador) e o tag GCM de 16 bytes.
  assertEquals(saida.length, 86 + payload.length + 1 + 16);
  // rs(4) = 4096; idlen(1) = 65; keyid comeca com 0x04 (ponto P-256 nao comprimido).
  assertEquals(Array.from(saida.slice(16, 22)), [0, 0, 16, 0, 65, 4]);
});

Deno.test("cifrarPayload usa salt aleatorio (dois envios iguais diferem)", async () => {
  const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ]);
  const p256dh = b64u(new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey)));
  const auth = b64u(crypto.getRandomValues(new Uint8Array(16)));
  const payload = new TextEncoder().encode("oi");
  const a = await cifrarPayload(payload, p256dh, auth);
  const b = await cifrarPayload(payload, p256dh, auth);
  assertNotEquals(b64u(a), b64u(b));
  assertNotEquals(b64u(a.slice(0, 16)), b64u(b.slice(0, 16)));
});

Deno.test("chavesVapidDoAmbiente exige as duas chaves", () => {
  assertEquals(chavesVapidDoAmbiente(() => undefined), null);
  assertEquals(chavesVapidDoAmbiente((n) => (n === "VAPID_PUBLIC_KEY" ? "abc" : undefined)), null);
  assertEquals(chavesVapidDoAmbiente((n) => (n === "VAPID_PRIVATE_KEY" ? "abc" : undefined)), null);
  assertEquals(chavesVapidDoAmbiente((n) => (n === "VAPID_PUBLIC_KEY" || n === "VAPID_PRIVATE_KEY" ? "  " : undefined)), null);
  const chaves = chavesVapidDoAmbiente((n) =>
    n === "VAPID_PUBLIC_KEY" ? "abc" : n === "VAPID_PRIVATE_KEY" ? "def" : undefined
  );
  assertEquals(chaves?.chavePublica, "abc");
  assertEquals(chaves?.chavePrivada, "def");
  assertEquals(chaves?.contato.startsWith("mailto:"), true);
});
