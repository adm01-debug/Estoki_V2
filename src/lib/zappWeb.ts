/**
 * Links para o Zapp Web V2, o sistema de atendimento do ecossistema.
 *
 * Uma conversa aberta pelo `wa.me` vai para o WhatsApp pessoal de quem clica: a
 * conversa com o cliente fica no celular de um operador, a equipe nao ve o
 * historico e o atendimento nao entra em fila nenhuma. Apontando para o Zapp, a
 * conversa acontece no numero da empresa e fica registrada.
 *
 * O Zapp resolve o telefone para o contato na rota
 * `?view=inbox&telefone=<numero>`
 * (Zapp_Web_V2, src/hooks/system/useDeepLinkTelefone.ts).
 */

import { normalizarTelefone } from "@/lib/formatters";

/**
 * Endereco do Zapp em producao. `VITE_ZAPP_URL` sobrepoe (homologacao ou
 * dominio proprio).
 */
const ZAPP_URL_PADRAO = "https://app.zappweb.app.br";

export const zappBaseUrl = (): string => {
  const configurado = String(import.meta.env?.VITE_ZAPP_URL ?? "").trim();
  return (configurado || ZAPP_URL_PADRAO).replace(/\/+$/, "");
};

/**
 * Limite do rascunho aceito pelo Zapp na rota de entrada
 * (Zapp_Web_V2, src/lib/deepLinkContato.ts: `TEXTO_MAX`). Acima disso o Zapp
 * descarta o texto e abre a conversa vazia, entao cortamos aqui.
 */
const TEXTO_MAX = 2000;

/**
 * URL que abre no Zapp a conversa do telefone informado, ou `null` quando o
 * numero nao e um telefone brasileiro completo (quem chama mantem o botao
 * desabilitado nesse caso).
 *
 * `ref` identifica a origem no Estoki (id do cliente, codigo do pedido). O
 * texto entra no campo de mensagem como rascunho: o Zapp nao envia nada
 * sozinho, quem atende revisa e manda.
 */
export const buildZappConversaUrl = (
  telefone: string | null | undefined,
  opcoes: { ref?: string | null; texto?: string | null } = {},
): string | null => {
  const numero = normalizarTelefone(telefone);
  if (!numero) return null;
  const params = new URLSearchParams({ view: "inbox", telefone: numero, origem: "estoki" });
  if (opcoes.ref) params.set("ref", opcoes.ref);
  const texto = (opcoes.texto ?? "").trim();
  if (texto) params.set("texto", texto.slice(0, TEXTO_MAX));
  return `${zappBaseUrl()}/?${params.toString()}`;
};
