/**
 * Destino para onde o usuario deve ir depois de entrar (etapa U-036 do PLANO_200).
 *
 * O `ProtectedRoute` e o `AppLayout` montam `/auth?redirectTo=<pathname+query>` quando barram
 * alguem sem sessao; ate aqui as duas telas de login ignoravam esse parametro no submit e
 * mandavam todo mundo para a raiz — quem clicou num link de `/pedidos?status=aberto` perdia o
 * destino e tinha de navegar de novo.
 *
 * So caminho INTERNO passa: `redirectTo` vem da URL, entao aceitar qualquer valor abriria um
 * open redirect (`/auth?redirectTo=https://site-falso`). Protocolo-relativo (`//host`) e
 * tambem recusado porque o navegador o trata como absoluto.
 */
export const DESTINO_PADRAO_POS_LOGIN = "/";

export function destinoPosLogin(search: string): string {
  const bruto = new URLSearchParams(search).get("redirectTo");
  if (!bruto) return DESTINO_PADRAO_POS_LOGIN;
  return caminhoInterno(bruto) ?? DESTINO_PADRAO_POS_LOGIN;
}

/** Devolve o caminho quando ele e interno, ou `null` quando nao e. Exportado para o `/2fa`,
 *  que recebe o destino por `state` (nao por query) e precisa da mesma validacao. */
export function caminhoInterno(valor: string | null | undefined): string | null {
  if (!valor) return null;
  if (!valor.startsWith("/")) return null;
  if (valor.startsWith("//")) return null;
  // `/\host` e tratado como `//host` por navegador que normaliza a barra invertida.
  if (valor.startsWith("/\\")) return null;
  // Voltar para a propria tela de entrada faria laco.
  if (/^\/(auth|2fa)([/?#]|$)/i.test(valor)) return null;
  return valor;
}
