import { supabase } from "@/integrations/supabase/client";

/**
 * F725 — codigos de recuperacao do MFA.
 *
 * O Supabase so entrega o TOTP; sem codigo de backup, perder o celular e perder
 * a conta. Os 10 codigos de uso unico ficam como hash SHA-256 no proprio fator
 * (RPC `mfa_backup_codigo_gravar`), nunca em claro no banco. O codigo em claro
 * aparece uma vez para o usuario guardar.
 */

/** Sem 0/O/1/I/L: o codigo e digitado por gente, com pressa e no celular. */
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const TAMANHO = 10;
export const TOTAL_CODIGOS_BACKUP = 10;

/**
 * Math.random nao serve para segredo: e previsivel o bastante para reduzir o
 * espaco de busca de um codigo de recuperacao. O gerador padrao sai do CSPRNG
 * do navegador; o parametro continua injetavel para teste.
 */
function aleatorioCripto(): number {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0] / 2 ** 32;
}

export function gerarCodigoBackup(aleatorio: () => number = aleatorioCripto): string {
  let saida = "";
  for (let i = 0; i < TAMANHO; i++) {
    saida += ALFABETO[Math.floor(aleatorio() * ALFABETO.length)];
  }
  return `${saida.slice(0, 5)}-${saida.slice(5)}`;
}

/** Remove hifen e caixa: `abcde-fghij`, `ABCDE FGHIJ` e `abcdefghij` valem o mesmo. */
export function normalizarCodigoBackup(codigo: string): string {
  return codigo.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

export function codigoBackupValido(codigo: string): boolean {
  return normalizarCodigoBackup(codigo).length === TAMANHO;
}

export async function gerarHashCodigo(codigo: string): Promise<string> {
  const normalizado = normalizarCodigoBackup(codigo);
  const bytes = new TextEncoder().encode(normalizado);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Cria 10 codigos novos, guarda os hashes e devolve os codigos em claro (uma vez).
 * Um lote novo substitui o anterior — os codigos velhos param de funcionar.
 */
export async function gerarCodigosBackup(
  aleatorio: () => number = aleatorioCripto
): Promise<{ codigos: string[]; erro: string | null }> {
  const codigos = Array.from({ length: TOTAL_CODIGOS_BACKUP }, () => gerarCodigoBackup(aleatorio));
  const hashes = await Promise.all(codigos.map((codigo) => gerarHashCodigo(codigo)));
  const { error } = await supabase.rpc("mfa_backup_codigos_gravar", { p_hashes: hashes });
  if (error) return { codigos: [], erro: error.message };
  return { codigos, erro: null };
}

export async function contarCodigosBackup(): Promise<number> {
  const { data, error } = await supabase.rpc("mfa_codigos_backup_contar");
  if (error) return 0;
  return typeof data === "number" ? data : 0;
}

/**
 * Confere e consome um codigo (uso unico). Deu certo: o fator TOTP perdido e
 * removido no servidor, senao o usuario ficaria preso no /2fa para sempre.
 * A sessao e recarregada aqui para o `nextLevel` voltar a aal1.
 */
export async function consumirCodigoBackup(codigo: string): Promise<boolean> {
  if (!codigoBackupValido(codigo)) return false;
  const hash = await gerarHashCodigo(codigo);
  const { data, error } = await supabase.rpc("mfa_backup_codigo_consumir", { p_hash: hash });
  if (error || data !== true) return false;
  await supabase.auth.refreshSession();
  return true;
}
