/**
 * Guarda de SSRF para URL vinda do corpo do request (ERP on-premise).
 *
 * As functions integration-sap e integration-totvs recebem `config.base_url` do cliente e
 * chamam esse endereco com service_role no mesmo processo. Sem guarda, um admin (ou um token
 * de admin vazado) consegue apontar a base_url para 169.254.169.254 ou para a rede interna e
 * usar a edge function como proxy. Esta guarda recusa antes do fetch.
 *
 * A mensagem de erro e fixa e NAO ecoa a URL recusada (nao devolver ao chamador o que ele
 * conseguiu ou nao alcancar).
 */

const MSG = "base_url nao permitida";

const HOSTS_BLOQUEADOS = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "[::1]",
  "169.254.169.254",
  "metadata.google.internal",
]);

/** IP literal em faixa privada, loopback ou link-local. */
function ipPrivado(host: string): boolean {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (a === 10) return true; // 10/8
  if (a === 127) return true; // loopback 127/8
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16/12
  if (a === 192 && b === 168) return true; // 192.168/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64/10 (CGNAT)
  if (a === 169 && b === 254) return true; // 169.254/16 (link-local / metadata)
  if (a === 0) return true; // 0.0.0.0/8
  return false;
}

/**
 * Valida que `raw` e uma URL https externa. Lanca Error("base_url nao permitida") caso
 * contrario. Quando a env `ERP_ALLOWED_HOSTS` existir (CSV de hosts), o host tem de estar nela.
 */
export function assertExternalHttpsUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(MSG);
  }

  if (url.protocol !== "https:") throw new Error(MSG);

  const host = url.hostname.toLowerCase();
  if (!host) throw new Error(MSG);
  if (HOSTS_BLOQUEADOS.has(host)) throw new Error(MSG);
  if (host.endsWith(".localhost") || host.endsWith(".internal")) throw new Error(MSG);
  if (ipPrivado(host)) throw new Error(MSG);

  const lista = hostsPermitidos();
  if (lista.length && !lista.includes(host)) throw new Error(MSG);

  return url;
}

/** Hosts da env `ERP_ALLOWED_HOSTS` (CSV). Vazio quando a env falta ou so tem separador. */
function hostsPermitidos(): string[] {
  return (Deno.env.get("ERP_ALLOWED_HOSTS") ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Para onde a credencial SALVA pode ir. Mais rigida que `assertExternalHttpsUrl`: sem lista, ninguem.
 * Quem pede o teste nao conhece o segredo; se pudesse escolher o endereco, receberia o segredo la.
 */
export function assertDestinoDeCredencial(raw: string): URL {
  const url = assertExternalHttpsUrl(raw);
  if (!hostsPermitidos().includes(url.hostname.toLowerCase())) throw new Error(MSG);
  return url;
}
