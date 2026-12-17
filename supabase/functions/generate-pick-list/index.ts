// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { ordenarSaldos, saldoDisponivel } from "../_shared/pick-list.ts";
import { GeneratePickListSchema } from "../_shared/schemas.ts";

/**
 * Monta a lista de separação de um pedido com endereçamento real.
 *
 * Antes usava `location_stock` + `locations(code, zone, aisle, level)` — nenhuma
 * dessas colunas/tabelas existe — e gravava a lista dentro de `pick_orders`,
 * que só tem `order_id`/`status`. Agora:
 *   - saldo vem de `estoque_posicao` (posição + lote + quantidade), sem posição
 *     `bloqueado` nem lote em `quarentena`, e só do armazém do pedido (se houver);
 *     ordenação FIFO/FEFO/LOCATION em memória (`_shared/pick-list.ts`)
 *   - endereço vem de `posicoes_estoque` (codigo, zona, nivel, box, secao)
 *   - a lista é materializada em `tarefas` (tipo `separacao`), que é o que a
 *     tela de picking consome, e sobra quantidade volta como `faltante`
 *
 * Guarda de PAPEL (admin/supervisor), não só de sessão: a função escreve com
 * `service_role`, então toda leitura/escrita é filtrada pelo `tenant_id` da
 * sessão e `tarefas.tenant_id` é gravado explicitamente. A tabela legada
 * `pick_orders` deixou de ser gravada (0 linhas, nenhum leitor).
 */
type Cliente = any;

const ESTRATEGIAS = ["FIFO", "FEFO", "LOCATION"] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (!aut.userId || !aut.tenantId) {
    return erro(req, 403, CODIGOS.FORBIDDEN, "Gerar lista de separação exige um usuário com tenant.");
  }
  const tenantId = aut.tenantId;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, GeneratePickListSchema);
    if (!parsed.ok) return parsed.resposta;
    const { orderId, items, strategy = "FIFO" } = parsed.data as {
      orderId: string;
      items: { productId: string; quantity: number }[];
      strategy?: string;
    };
    if (!ESTRATEGIAS.includes(strategy as (typeof ESTRATEGIAS)[number])) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, `Estratégia inválida: ${strategy}.`, {
        estrategias: [...ESTRATEGIAS],
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = aut.userId;

    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .select("id, codigo, status, warehouse_id")
      .eq("id", orderId)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${orderId} não encontrado.`);

    // `tarefas` não tem coluna de pedido: o vínculo é o código no texto de `instrucoes`.
    // Evita lista em duplicidade enquanto ainda há tarefa aberta desse pedido.
    const prefixo = `Pedido ${pedido.codigo ?? orderId} — `;
    const { count: abertas, error: erroAbertas } = await supabase
      .from("tarefas")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("tipo", "separacao")
      .in("status", ["pendente", "atribuida", "em_andamento", "bloqueada", "atrasada"])
      .like("instrucoes", `${prefixo.replace(/[\\%_]/g, "\\$&")}%`);
    if (erroAbertas) throw erroAbertas;
    if ((abertas ?? 0) > 0) {
      return erro(
        req,
        409,
        CODIGOS.VALIDATION_ERROR,
        `O pedido ${pedido.codigo ?? orderId} já tem ${abertas} tarefa(s) de separação em aberto.`,
        { tarefas_abertas: abertas },
      );
    }

    const lista: Record<string, unknown>[] = [];
    const faltantes: Record<string, unknown>[] = [];

    for (const item of items) {
      const { data: saldos, error: erroSaldos } = await supabase
        .from("estoque_posicao")
        .select(
          "id, posicao_id, lote_id, quantidade, created_at, posicoes_estoque(codigo, zona, nivel, box, secao, status, warehouse_id), lotes(numero_lote, data_validade, status)",
        )
        .eq("produto_id", item.productId)
        .eq("tenant_id", tenantId)
        .gt("quantidade", 0);
      if (erroSaldos) throw erroSaldos;
      // Ordenação e filtros em memória: `data_validade`/`codigo` não existem em estoque_posicao.
      const saldosOrdenados = ordenarSaldos(
        saldoDisponivel((saldos ?? []) as Record<string, any>[], pedido.warehouse_id ?? null),
        strategy,
      );

      let restante = Number(item.quantity);
      for (const saldo of saldosOrdenados) {
        if (restante <= 0) break;
        const disponivel = Number(saldo.quantidade ?? 0);
        if (disponivel <= 0) continue;
        const separar = Math.min(restante, disponivel);
        lista.push({
          produto_id: item.productId,
          posicao_id: saldo.posicao_id,
          posicao_codigo: saldo.posicoes_estoque?.codigo ?? null,
          zona: saldo.posicoes_estoque?.zona ?? null,
          nivel: saldo.posicoes_estoque?.nivel ?? null,
          box: saldo.posicoes_estoque?.box ?? null,
          secao: saldo.posicoes_estoque?.secao ?? null,
          lote_id: saldo.lote_id,
          lote_numero: saldo.lotes?.numero_lote ?? null,
          validade: saldo.lotes?.data_validade ?? null,
          quantidade_separar: separar,
          estoque_posicao_id: saldo.id,
        });
        restante -= separar;
      }
      if (restante > 0) faltantes.push({ produto_id: item.productId, faltante: restante });
    }

    lista.sort((a, b) => {
      const zona = String(a.zona ?? "").localeCompare(String(b.zona ?? ""));
      if (zona) return zona;
      const codigo = String(a.posicao_codigo ?? "").localeCompare(String(b.posicao_codigo ?? ""));
      if (codigo) return codigo;
      return Number(a.nivel ?? 0) - Number(b.nivel ?? 0);
    });

    const tarefas = lista.map((linha) => ({
      tenant_id: tenantId,
      tipo: "separacao",
      status: "pendente",
      // A fila de picking filtra por `warehouse_id` (pickingService.ts): sem ele a tarefa some da tela.
      warehouse_id: pedido.warehouse_id ?? null,
      // `tarefas.prioridade` é enum (baixa/media/alta/urgente): o número que ia aqui
      // fazia o INSERT falhar com "invalid input value for enum" sempre que havia saldo.
      prioridade: "media",
      produto_id: linha.produto_id,
      quantidade: linha.quantidade_separar,
      posicao_origem_id: linha.posicao_id,
      instrucoes: `Pedido ${pedido.codigo ?? orderId} — ${linha.quantidade_separar} un ` +
        `em ${linha.posicao_codigo ?? "posição sem código"}` +
        (linha.lote_numero ? ` (lote ${linha.lote_numero})` : ""),
      observacoes: autor ? `Lista gerada por ${autor} (${strategy})` : `Lista gerada (${strategy})`,
    }));

    let tarefasCriadas: Record<string, unknown>[] = [];
    if (tarefas.length) {
      const { data: criadas, error: erroTarefas } = await supabase.from("tarefas").insert(tarefas)
        .select("id, produto_id, quantidade");
      if (erroTarefas) throw erroTarefas;
      tarefasCriadas = (criadas ?? []) as Record<string, unknown>[];
    }

    return new Response(
      JSON.stringify({
        success: true,
        pedido: { id: pedido.id, codigo: pedido.codigo, status: pedido.status },
        estrategia: strategy,
        itens: lista,
        tarefas_criadas: tarefasCriadas.length,
        tarefas: tarefasCriadas,
        faltantes,
        completo: faltantes.length === 0,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "generate-pick-list");
  }
});
