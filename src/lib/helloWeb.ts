/**
 * Links para o Hello V3, a central de chamadas do ecossistema.
 *
 * O telefone do cliente aparecia no Estoki como texto puro: para ligar, alguem
 * copiava o numero e discava do celular. A ligacao saia de um aparelho pessoal,
 * nao entrava em fila, ninguem gravava e nada ficava registrado no sistema.
 * Apontando para o Hello, a ligacao sai pela central, com gravacao e historico.
 *
 * O Hello recebe o telefone na rota
 * `/calls?tel=<numero>&origem=<sistema>&ref=<id>&nome=<nome>`
 * (Hello_V3, src/hooks/useDeepLinkTelefone.ts): ele preenche o softphone e
 * espera o clique em Ligar — nunca disca sozinho. `estoki` ja esta na lista de
 * origens aceitas por aquele hook.
 */

import { normalizarTelefone } from "@/lib/formatters";

/**
 * Endereco do Hello em producao. `VITE_HELLO_URL` sobrepoe (homologacao ou
 * dominio proprio).
 */
const HELLO_URL_PADRAO = "https://hello-v3.vercel.app";

export const helloBaseUrl = (): string => {
  const configurado = String(import.meta.env?.VITE_HELLO_URL ?? "").trim();
  return (configurado || HELLO_URL_PADRAO).replace(/\/+$/, "");
};

/**
 * URL que abre no Hello a central de chamadas com o telefone informado, ou
 * `null` quando o numero nao e um telefone brasileiro completo (quem chama
 * mantem o botao desabilitado nesse caso).
 *
 * `ref` identifica a origem no Estoki (id do cliente) e `nome` rotula o
 * contato no softphone. O Hello cria o registro do telefone quando ainda nao
 * existe; o retorno da ligacao para o Estoki depende do evento
 * `ligacao.registrada` do kit de eventos, que ainda nao chegou ao Hello.
 */
export const buildHelloChamadaUrl = (
  telefone: string | null | undefined,
  opcoes: { ref?: string | null; nome?: string | null } = {},
): string | null => {
  const numero = normalizarTelefone(telefone);
  if (!numero) return null;
  const params = new URLSearchParams({ tel: numero, origem: "estoki" });
  if (opcoes.ref) params.set("ref", opcoes.ref);
  if (opcoes.nome) params.set("nome", opcoes.nome);
  return `${helloBaseUrl()}/calls?${params.toString()}`;
};
