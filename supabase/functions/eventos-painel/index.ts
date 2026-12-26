// Edge `eventos-painel`: leitura e operacao da malha de eventos (inbox/outbox) para o admin.
//
// Por que uma edge e nao `.from()` direto no front: as tabelas da malha
// (`evento_destinos`, `outbox`, `outbox_entregas`, `evento_inbox`,
// `evento_inbox_erros`, `evento_publicacao_falha`) e a view `evento_fila_saude`
// tem GRANT e policy SO para `service_role`
// (supabase/migrations/20261221090000_INTEG_promo_eventos.sql:470-500), e os RPCs
// de operacao (`eventos_reenfileirar`, `eventos_reprocessar_entrada`,
// `eventos_reenviar_janela`) tem `REVOKE ALL ... FROM
// authenticated`. Qualquer leitura pelo cliente devolveria zero linha e qualquer RPC
// devolveria 42501. A propria migration previa o painel entrando por fora do app.
//
// Guarda: `exigirAdmin` (papel por tenant), nao so sessao — a funcao usa
// service_role, que ignora RLS.
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { type Logger, withLogging } from "../_shared/logger.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";

const LIMITE_PADRAO = 50;
const LIMITE_MAXIMO = 500;

const PainelSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("resumo") }),
  z.object({
    action: z.literal("saidas"),
    status: z.enum(["pendente", "enviando", "erro", "entregue", "morto"]).optional(),
    destino: z.string().min(1).max(120).optional(),
    tipo: z.string().min(1).max(120).optional(),
    limite: z.number().int().min(1).max(LIMITE_MAXIMO).optional(),
  }),
  z.object({
    action: z.literal("entradas"),
    tipo: z.string().min(1).max(120).optional(),
    pendentes: z.boolean().optional(),
    limite: z.number().int().min(1).max(LIMITE_MAXIMO).optional(),
  }),
  z.object({
    action: z.literal("reenfileirar"),
    evento_id: z.string().uuid(),
    destino: z.string().min(1).max(120).optional(),
  }),
  z.object({ action: z.literal("reprocessar_entrada"), evento_id: z.string().uuid() }),
  z.object({
    action: z.literal("reenviar_janela"),
    destino: z.string().min(1).max(120),
    de: z.string().datetime({ offset: true }),
    ate: z.string().datetime({ offset: true }),
  }),
]);

type Payload = z.infer<typeof PainelSchema>;

/**
 * O cliente nasce desta fabrica so para o tipo: `ReturnType<typeof createClient>`
 * resolve os genericos para os padroes (`never` no schema) e nao casa com o cliente
 * de verdade, que vem instanciado com o schema `public`.
 */
function criarCliente() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );
}
type Cliente = ReturnType<typeof criarCliente>;

function json(req: Request, corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
}

/** Painel de saude: uma linha por destino + contagens das filas e das falhas. */
async function resumo(supabase: Cliente) {
  const [saude, destinos, falhas, erros] = await Promise.all([
    supabase.from("evento_fila_saude").select("*"),
    supabase.from("evento_destinos").select("*").order("nome"),
    supabase
      .from("evento_publicacao_falha")
      .select("id, evento_id, tipo, chave_negocio, origem, motivo, criado_em")
      .order("criado_em", { ascending: false })
      .limit(LIMITE_PADRAO),
    supabase
      .from("evento_inbox_erros")
      .select("evento_id, tipo, erro, tentativas, primeiro_em, ultimo_em, resolvido_em")
      .is("resolvido_em", null)
      .order("ultimo_em", { ascending: false })
      .limit(LIMITE_PADRAO),
  ]);
  for (const r of [saude, destinos, falhas, erros]) if (r.error) throw r.error;

  // `head: true` + `count` nao traz linha: so o numero, sem puxar a tabela.
  const [total, pendentes] = await Promise.all([
    supabase.from("evento_inbox").select("*", { count: "exact", head: true }),
    supabase
      .from("evento_inbox")
      .select("*", { count: "exact", head: true })
      .is("processado_em", null),
  ]);
  for (const r of [total, pendentes]) if (r.error) throw r.error;
  const entradasTotal = total.count ?? 0;
  const entradasPendentes = pendentes.count ?? 0;

  return {
    saude: saude.data ?? [],
    destinos: destinos.data ?? [],
    falhas_publicacao: falhas.data ?? [],
    erros_entrada: erros.data ?? [],
    entradas: { total: entradasTotal, pendentes: entradasPendentes },
  };
}

/** Saidas: o evento da outbox com as entregas por destino. */
async function saidas(supabase: Cliente, p: Extract<Payload, { action: "saidas" }>) {
  const limite = Math.min(p.limite ?? LIMITE_PADRAO, LIMITE_MAXIMO);
  let entregas = supabase
    .from("outbox_entregas")
    .select("evento_id, destino, status, tentativas, proxima_tentativa_em, ultimo_erro, entregue_em")
    .order("proxima_tentativa_em", { ascending: false })
    .limit(limite);
  if (p.status) entregas = entregas.eq("status", p.status);
  if (p.destino) entregas = entregas.eq("destino", p.destino);
  const { data: linhas, error } = await entregas;
  if (error) throw error;

  const ids = [...new Set((linhas ?? []).map((l) => l.evento_id as string))];
  let eventos: Record<string, unknown>[] = [];
  if (ids.length > 0) {
    let q = supabase
      .from("outbox")
      .select("evento_id, tipo, versao, origem, ocorrido_em, chave_unica, ids")
      .in("evento_id", ids);
    if (p.tipo) q = q.eq("tipo", p.tipo);
    const { data, error: erroEventos } = await q;
    if (erroEventos) throw erroEventos;
    eventos = (data ?? []) as Record<string, unknown>[];
  }
  const porId = new Map(eventos.map((e) => [e.evento_id as string, e]));

  // Filtro por tipo e feito no evento: a entrega sem evento correspondente sai da lista.
  const itens = (linhas ?? [])
    .filter((l) => !p.tipo || porId.has(l.evento_id as string))
    .map((l) => ({ ...l, evento: porId.get(l.evento_id as string) ?? null }));
  return { itens, total: itens.length };
}

/** Entradas recebidas, com o erro de processamento quando houver. */
async function entradas(supabase: Cliente, p: Extract<Payload, { action: "entradas" }>) {
  const limite = Math.min(p.limite ?? LIMITE_PADRAO, LIMITE_MAXIMO);
  let q = supabase
    .from("evento_inbox")
    .select("evento_id, tipo, origem, ocorrido_em, recebido_em, processado_em, ids")
    .order("recebido_em", { ascending: false })
    .limit(limite);
  if (p.tipo) q = q.eq("tipo", p.tipo);
  if (p.pendentes) q = q.is("processado_em", null);
  const { data: linhas, error } = await q;
  if (error) throw error;

  const ids = (linhas ?? []).map((l) => l.evento_id as string);
  let erros: Record<string, unknown>[] = [];
  if (ids.length > 0) {
    const { data, error: erroErros } = await supabase
      .from("evento_inbox_erros")
      .select("evento_id, erro, tentativas, ultimo_em, resolvido_em")
      .in("evento_id", ids);
    if (erroErros) throw erroErros;
    erros = (data ?? []) as Record<string, unknown>[];
  }
  const porId = new Map(erros.map((e) => [e.evento_id as string, e]));
  return {
    itens: (linhas ?? []).map((l) => ({ ...l, erro: porId.get(l.evento_id as string) ?? null })),
    total: linhas?.length ?? 0,
  };
}

Deno.serve(
  withLogging("eventos-painel", async (req: Request, log: Logger) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
    if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

    const aut = await exigirAdmin(req);
    if (aut instanceof Response) return aut;

    const corpo = await corpoValidado(req, PainelSchema);
    if (!corpo.ok) return corpo.resposta;
    const payload = corpo.data as Payload;

    const supabase = criarCliente();

    try {
      switch (payload.action) {
        case "resumo":
          return json(req, { success: true, data: await resumo(supabase) });
        case "saidas":
          return json(req, { success: true, data: await saidas(supabase, payload) });
        case "entradas":
          return json(req, { success: true, data: await entradas(supabase, payload) });
        case "reenfileirar": {
          const { data, error } = await supabase.rpc("eventos_reenfileirar", {
            p_evento_id: payload.evento_id,
            p_destino: payload.destino ?? null,
          });
          if (error) throw error;
          log.info("eventos.reenfileirado", { evento_id: payload.evento_id, afetados: data });
          return json(req, { success: true, data: { afetados: Number(data ?? 0) } });
        }
        case "reprocessar_entrada": {
          // Kit 0.20.7 (20261230100000): `eventos_reprocessar_entrada` limpa o
          // `processado_em` E ja processa de novo, numa chamada so; devolve false apenas
          // quando o evento nao esta na inbox. Chamar `reprocessar_evento_recebido` em
          // seguida, como antes, rodava o tratador duas vezes na falha e respondia
          // `processado: false` no sucesso (o evento ja estava carimbado). O desfecho
          // vem do proprio evento: carimbado = processado; sem carimbo = o motivo esta
          // em `evento_inbox_erros`.
          const { data: liberado, error } = await supabase.rpc("eventos_reprocessar_entrada", {
            p_evento_id: payload.evento_id,
          });
          if (error) throw error;
          const { data: evento, error: erroEvento } = await supabase
            .from("evento_inbox")
            .select("processado_em")
            .eq("evento_id", payload.evento_id)
            .maybeSingle();
          if (erroEvento) throw erroEvento;
          const processado = Boolean(evento?.processado_em);
          log.info("eventos.entrada_reprocessada", {
            evento_id: payload.evento_id,
            liberado: Boolean(liberado),
            processado,
          });
          return json(req, {
            success: true,
            data: { liberado: Boolean(liberado), processado },
          });
        }
        case "reenviar_janela": {
          const { data, error } = await supabase.rpc("eventos_reenviar_janela", {
            p_destino: payload.destino,
            p_de: payload.de,
            p_ate: payload.ate,
          });
          if (error) throw error;
          log.info("eventos.janela_reenviada", { destino: payload.destino, afetados: data });
          return json(req, { success: true, data: { afetados: Number(data ?? 0) } });
        }
      }
    } catch (error) {
      return erroInterno(req, error, "eventos-painel");
    }
  })
);
