// Web Push (RFC 8030 + RFC 8291 aes128gcm + RFC 8292 VAPID) sem dependencia externa.
//
// Fecha o canal de push do app: `push_subscriptions` guarda os endpoints e esta
// function entrega a mensagem que o service worker mostra (`notificationclick`).
// A criptografia e obrigatoria — navegador rejeita payload em claro.

const subtle = globalThis.crypto.subtle;

// Deno 2 + TS 5.7 tipam `new Uint8Array` como `ArrayBufferLike`; WebCrypto exige
// `ArrayBuffer` explicito, entao tudo que vai para `subtle` usa este tipo.
type Bytes = Uint8Array<ArrayBuffer>;

const b64uParaBytes = (b64u: string): Bytes => {
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  return Uint8Array.from(atob(b64 + pad), (c) => c.charCodeAt(0)) as Bytes;
};

const bytesParaB64u = (bytes: Bytes): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const concat = (...partes: Bytes[]): Bytes => {
  const total = partes.reduce((n, p) => n + p.length, 0);
  const saida = new Uint8Array(total) as Bytes;
  let pos = 0;
  for (const p of partes) {
    saida.set(p, pos);
    pos += p.length;
  }
  return saida;
};

async function hkdf(ikm: Bytes, salt: Bytes, info: Bytes, tamanho: number): Promise<Bytes> {
  const chave = await subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(
    await subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, chave, tamanho * 8),
  ) as Bytes;
}

export type ChavesVapid = { chavePublica: string; chavePrivada: string; contato: string };

/** Gera o JWT ES256 exigido pelo endpoint de push (RFC 8292). */
export async function jwtVapid(
  endpoint: string,
  chaves: ChavesVapid,
  validadeSegundos = 12 * 3600,
): Promise<string> {
  const agora = Math.floor(Date.now() / 1000);
  const cabecalho = { typ: "JWT", alg: "ES256" };
  const corpo = { aud: new URL(endpoint).origin, exp: agora + validadeSegundos, sub: chaves.contato };
  const b64u = (o: unknown) => bytesParaB64u(new TextEncoder().encode(JSON.stringify(o)));
  const assinaturaBase = `${b64u(cabecalho)}.${b64u(corpo)}`;

  const publica = b64uParaBytes(chaves.chavePublica);
  if (publica.length !== 65 || publica[0] !== 4) {
    throw new Error("VAPID_PUBLIC_KEY invalida: esperado formato uncompressed P-256 de 65 bytes");
  }
  const chavePrivada = await subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      d: chaves.chavePrivada,
      x: bytesParaB64u(publica.slice(1, 33)),
      y: bytesParaB64u(publica.slice(33, 65)),
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const assinatura = new Uint8Array(
    await subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      chavePrivada,
      new TextEncoder().encode(assinaturaBase),
    ),
  ) as Bytes;
  return `${assinaturaBase}.${bytesParaB64u(assinatura)}`;
}

/** Cifra o payload para o endpoint conforme RFC 8291 (aes128gcm). */
export async function cifrarPayload(
  payload: Bytes,
  p256dh: string,
  auth: string,
): Promise<Bytes> {
  const chaveCliente = await subtle.importKey(
    "raw",
    b64uParaBytes(p256dh),
    { name: "ECDH", namedCurve: "P-256" },
    false,
    [],
  );
  const efemera = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ]);
  const segredo = new Uint8Array(
    await subtle.deriveBits(
      { name: "ECDH", public: chaveCliente },
      efemera.privateKey,
      256,
    ),
  ) as Bytes;
  const chavePublicaServidor = new Uint8Array(
    (await subtle.exportKey("raw", efemera.publicKey)) as ArrayBuffer,
  ) as Bytes;

  const authBytes = b64uParaBytes(auth);
  const segredoAuth = await hkdf(segredo, authBytes, new TextEncoder().encode("WebPush: info\0"), 32);
  const chaveClientePublica = b64uParaBytes(p256dh);
  const ikm = await hkdf(
    segredoAuth,
    chaveClientePublica,
    concat(chavePublicaServidor, chaveClientePublica),
    32,
  );

  const salt = crypto.getRandomValues(new Uint8Array(16)) as Bytes;
  const chaveConteudo = await hkdf(
    ikm,
    salt,
    new TextEncoder().encode("Content-Encoding: aes128gcm\0"),
    16,
  );
  const nonce = await hkdf(ikm, salt, new TextEncoder().encode("Content-Encoding: nonce\0"), 12);

  const aes = await subtle.importKey("raw", chaveConteudo, "AES-GCM", false, ["encrypt"]);
  // 0x02 = ultimo registro; 0x00 0x00 = sem padding.
  const cifrado = new Uint8Array(
    await subtle.encrypt(
      { name: "AES-GCM", iv: nonce },
      aes,
      concat(payload, new Uint8Array([2]) as Bytes),
    ),
  ) as Bytes;

  // Cabecalho RFC 8188: salt(16) | rs(4, big-endian) | idlen(1) | keyid(65).
  // Sem o idlen o navegador le a chave efemera como se fosse o tamanho do keyid.
  const rs = new Uint8Array([0, 0, 16, 0]) as Bytes;
  const idlen = new Uint8Array([chavePublicaServidor.length]) as Bytes;
  return concat(salt, rs, idlen, chavePublicaServidor, cifrado);
}

export type MensagemPush = {
  titulo: string;
  corpo?: string;
  url?: string;
  tag?: string;
};

export type AssinaturaPush = { endpoint: string; p256dh: string; auth: string };

export type ResultadoEnvio =
  | { ok: true; status: number }
  | { ok: false; status: number; expirada: boolean; motivo: string };

/** Envia uma notificacao para uma assinatura. 404/410 significam assinatura morta. */
export async function enviarPush(
  assinatura: AssinaturaPush,
  mensagem: MensagemPush,
  chaves: ChavesVapid,
  timeoutMs = 10_000,
): Promise<ResultadoEnvio> {
  const payload = new TextEncoder().encode(JSON.stringify(mensagem)) as Bytes;
  const corpo = await cifrarPayload(payload, assinatura.p256dh, assinatura.auth);
  const jwt = await jwtVapid(assinatura.endpoint, chaves);

  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), timeoutMs);
  try {
    const resposta = await fetch(assinatura.endpoint, {
      method: "POST",
      headers: {
        Authorization: `vapid t=${jwt}, k=${chaves.chavePublica}`,
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: "3600",
        Urgency: "normal",
      },
      body: corpo,
      signal: controle.signal,
    });
    if (resposta.ok) return { ok: true, status: resposta.status };
    const morta = resposta.status === 404 || resposta.status === 410;
    return {
      ok: false,
      status: resposta.status,
      expirada: morta,
      motivo: (await resposta.text().catch(() => "")).slice(0, 300) || `HTTP ${resposta.status}`,
    };
  } catch (erro) {
    return { ok: false, status: 0, expirada: false, motivo: String(erro).slice(0, 300) };
  } finally {
    clearTimeout(timer);
  }
}

/** `null` quando falta qualquer uma das chaves — sem par completo o push nao sobe. */
export function chavesVapidDoAmbiente(env: (nome: string) => string | undefined): ChavesVapid | null {
  const chavePublica = env("VAPID_PUBLIC_KEY");
  const chavePrivada = env("VAPID_PRIVATE_KEY");
  if (!chavePublica?.trim() || !chavePrivada?.trim()) return null;
  return {
    chavePublica: chavePublica.trim(),
    chavePrivada: chavePrivada.trim(),
    contato: env("VAPID_SUBJECT") ?? "mailto:alertas@estoki.com.br",
  };
}
