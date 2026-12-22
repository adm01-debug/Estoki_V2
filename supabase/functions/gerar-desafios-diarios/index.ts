import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessaoOuCron, tenantDaSessao, veioDoCron, veioDoInterno } from "../_shared/auth.ts";
import { erroInterno } from "../_shared/envelope.ts";
import { registrarRodadaCron } from "../_shared/integration-log.ts";
import { resolverDataAtivo } from "../_shared/desafios.ts";

// Templates de desafios por tipo
const DESAFIOS_TEMPLATES = [
  // Triagens
  {
    tipo: "triagem",
    titulo: "Triador Iniciante",
    descricao: "Complete {meta} triagens hoje",
    meta: 5,
    xp: 50,
    dificuldade: "facil",
  },
  {
    tipo: "triagem",
    titulo: "Triador Dedicado",
    descricao: "Complete {meta} triagens hoje",
    meta: 10,
    xp: 100,
    dificuldade: "normal",
  },
  {
    tipo: "triagem",
    titulo: "Mestre da Triagem",
    descricao: "Complete {meta} triagens hoje",
    meta: 20,
    xp: 200,
    dificuldade: "dificil",
  },

  // Velocidade
  {
    tipo: "velocidade",
    titulo: "Velocista",
    descricao: "Complete {meta} triagens ultra-rápidas (menos de 2 min)",
    meta: 3,
    xp: 75,
    dificuldade: "normal",
  },
  {
    tipo: "velocidade",
    titulo: "Flash da Triagem",
    descricao: "Complete {meta} triagens ultra-rápidas",
    meta: 5,
    xp: 150,
    dificuldade: "dificil",
  },

  // Qualidade
  {
    tipo: "qualidade",
    titulo: "Aprovador",
    descricao: "Aprove {meta} itens na triagem",
    meta: 5,
    xp: 60,
    dificuldade: "facil",
  },
  {
    tipo: "qualidade",
    titulo: "Olho de Águia",
    descricao: "Aprove {meta} itens na triagem",
    meta: 15,
    xp: 120,
    dificuldade: "normal",
  },

  // Tarefas
  {
    tipo: "tarefa",
    titulo: "Trabalhador",
    descricao: "Complete {meta} tarefas hoje",
    meta: 3,
    xp: 50,
    dificuldade: "facil",
  },
  {
    tipo: "tarefa",
    titulo: "Produtivo",
    descricao: "Complete {meta} tarefas hoje",
    meta: 8,
    xp: 100,
    dificuldade: "normal",
  },
  {
    tipo: "tarefa",
    titulo: "Incansável",
    descricao: "Complete {meta} tarefas hoje",
    meta: 15,
    xp: 200,
    dificuldade: "dificil",
  },

  // XP
  {
    tipo: "xp",
    titulo: "Caçador de XP",
    descricao: "Ganhe {meta} XP hoje",
    meta: 100,
    xp: 50,
    dificuldade: "facil",
  },
  {
    tipo: "xp",
    titulo: "Acumulador",
    descricao: "Ganhe {meta} XP hoje",
    meta: 300,
    xp: 100,
    dificuldade: "normal",
  },
  {
    tipo: "xp",
    titulo: "XP Master",
    descricao: "Ganhe {meta} XP hoje",
    meta: 500,
    xp: 175,
    dificuldade: "dificil",
  },

  // Streak
  {
    tipo: "streak",
    titulo: "Consistente",
    descricao: "Mantenha seu streak de {meta} dias",
    meta: 3,
    xp: 75,
    dificuldade: "facil",
  },
  {
    tipo: "streak",
    titulo: "Dedicação",
    descricao: "Mantenha seu streak de {meta} dias",
    meta: 7,
    xp: 150,
    dificuldade: "normal",
  },
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function selectDailyDesafios(count: number = 5) {
  const shuffled = shuffleArray(DESAFIOS_TEMPLATES);

  // Garantir variedade de dificuldades
  const faceis = shuffled.filter((d) => d.dificuldade === "facil");
  const normais = shuffled.filter((d) => d.dificuldade === "normal");
  const dificeis = shuffled.filter((d) => d.dificuldade === "dificil");

  const selected: typeof DESAFIOS_TEMPLATES = [];

  // 2 fáceis, 2 normais, 1 difícil
  if (faceis.length >= 2) selected.push(faceis[0], faceis[1]);
  if (normais.length >= 2) selected.push(normais[0], normais[1]);
  if (dificeis.length >= 1) selected.push(dificeis[0]);

  // Preencher o restante se necessário
  while (selected.length < count && shuffled.length > selected.length) {
    const next = shuffled.find((d) => !selected.includes(d));
    if (next) selected.push(next);
  }

  return selected.slice(0, count);
}

// F340 manda tipar o client estruturalmente: `ReturnType<typeof createClient>` nao aceita
// o client real (schema "public" vs never).
// deno-lint-ignore no-explicit-any
async function gerarParaTenant(
  supabase: SupabaseClient<any, any, any>,
  tenantId: string,
  hoje: string,
) {
  const { data: existentes, error: checkError } = await supabase
    .from("desafios_diarios")
    .select("id")
    .eq("tenant_id", tenantId)
    .eq("data_ativo", hoje)
    .eq("ativo", true);

  if (checkError) throw checkError;

  if (existentes && existentes.length > 0) {
    console.log(`Ja existem ${existentes.length} desafios para ${hoje} no tenant ${tenantId}`);
    return { criados: 0, existentes: existentes.length, inseridos: [] as unknown[] };
  }

  // Desativar desafios antigos do mesmo tenant
  const { error: deactivateError } = await supabase
    .from("desafios_diarios")
    .update({ ativo: false })
    .eq("tenant_id", tenantId)
    .neq("data_ativo", hoje)
    .eq("ativo", true);

  if (deactivateError) {
    console.error("Erro ao desativar desafios antigos:", deactivateError);
  }

  const desafiosSelecionados = selectDailyDesafios(5);

  // `tenant_id` e NOT NULL com DEFAULT `effective_tenant_id()`, que volta NULL sob
  // service_role: sem explicitar o tenant o insert falhava com 23502 (F188).
  const desafiosParaInserir = desafiosSelecionados.map((d) => ({
    titulo: d.titulo,
    descricao: d.descricao.replace("{meta}", d.meta.toString()),
    tipo: d.tipo,
    meta: d.meta,
    xp_recompensa: d.xp,
    dificuldade: d.dificuldade,
    data_ativo: hoje,
    ativo: true,
    tenant_id: tenantId,
  }));

  const { data: inserted, error: insertError } = await supabase
    .from("desafios_diarios")
    .insert(desafiosParaInserir)
    .select();

  if (insertError) {
    console.error("Erro ao inserir desafios:", insertError);
    throw insertError;
  }

  console.log(`${inserted?.length || 0} desafios criados para ${hoje} no tenant ${tenantId}`);
  return { criados: inserted?.length || 0, existentes: 0, inseridos: inserted ?? [] };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  // Aceita o segredo do cron (`x-cron-secret`) alem da sessao de usuario (F188).
  const recusaSemSessao = await exigirSessaoOuCron(req);
  if (recusaSemSessao) return recusaSemSessao;

  const interno = veioDoCron(req) || veioDoInterno(req);
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    // Corpo e opcional: o cron nao manda nada e cai no dia UTC.
    const corpo = await req.json().catch(() => null);
    const hoje = resolverDataAtivo(corpo);

    console.log(`Gerando desafios para: ${hoje} (${interno ? "cron" : "sessao"})`);

    let tenantIds: string[];
    if (interno) {
      const { data: tenants, error: erroTenants } = await supabase.from("tenants").select("id");
      if (erroTenants) throw erroTenants;
      tenantIds = ((tenants ?? []) as { id: string }[]).map((t) => t.id);
    } else {
      const tenantId = await tenantDaSessao(req);
      if (!tenantId) {
        return new Response(
          JSON.stringify({ success: false, error: "tenant nao resolvido para a sessao" }),
          {
            status: 403,
            headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
          },
        );
      }
      tenantIds = [tenantId];
    }

    let criados = 0;
    let existentes = 0;
    let inseridos: unknown[] = [];
    for (const tenantId of tenantIds) {
      const resultado = await gerarParaTenant(supabase, tenantId, hoje);
      criados += resultado.criados;
      existentes += resultado.existentes;
      if (resultado.inseridos.length > 0) inseridos = resultado.inseridos;
    }

    if (interno) {
      await registrarRodadaCron(supabase, "gerar-desafios-diarios", {
        ok: true,
        detalhe: { data: hoje, criados, existentes, tenants: tenantIds.length },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: criados > 0
          ? `${criados} desafios criados para ${hoje}`
          : `Ja existem ${existentes} desafios para hoje`,
        desafios: criados > 0 ? inseridos : existentes,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Erro ao gerar desafios:", errorMessage);
    if (interno) {
      await registrarRodadaCron(supabase, "gerar-desafios-diarios", {
        ok: false,
        erro: errorMessage,
      });
    }
    return erroInterno(req, errorMessage, "gerar-desafios-diarios");
  }
});
