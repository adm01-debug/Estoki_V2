// Inventario do banco (scripts/inventario/gerar-banco.mjs) - alerta de funcao executavel por `anon`.
// O Postgres concede EXECUTE a PUBLIC por padrao e `anon` herda: `REVOKE ... FROM PUBLIC` sozinho nao
// bloqueia (foi o furo das RPCs de picking, corrigido em 20261124120000_SEC_revoke_anon_execute.sql).
// Estes testes fixam as duas metades da regra: o fluxo pre-login nao vira ruido permanente e qualquer
// outra funcao executavel pela chave publica vira alerta nomeado.

import test from "node:test";
import assert from "node:assert/strict";
import { ANON_PRE_LOGIN, casarLedger, montarInventario, sondarPublicadas } from "./gerar-banco.mjs";

const base = (funcoesAnon) => ({
  medido_em: "2026-11-24T00:00:00Z",
  tabelas: [],
  funcoes: [],
  funcoes_executaveis_anon: funcoesAnon,
  cron: { jobs: [], horas_paradas_7d: [], historico: { mais_de_7_dias: 0 } },
});

const alertasDe = (funcoesAnon) => montarInventario(base(funcoesAnon), {}).alertas;

test("funcao fora do fluxo pre-login executavel por anon vira alerta nomeado", () => {
  const alertas = alertasDe(["get_backend_health", "iniciar_tarefa_picking", "concluir_tarefa_picking"]);
  assert.deepEqual(alertas.filter((a) => a.tipo === "funcao_anon_executavel"), [
    {
      tipo: "funcao_anon_executavel",
      detalhe: ["iniciar_tarefa_picking", "concluir_tarefa_picking"],
    },
  ]);
});

test("so o fluxo pre-login executavel por anon nao gera alerta", () => {
  assert.deepEqual(alertasDe([...ANON_PRE_LOGIN]).filter((a) => a.tipo === "funcao_anon_executavel"), []);
});

test("inventario antigo sem a chave nova nao quebra nem inventa alerta", () => {
  const dado = base(undefined);
  delete dado.funcoes_executaveis_anon;
  assert.deepEqual(montarInventario(dado, {}).alertas, []);
});

test("security definer sem search_path fixado vira alerta nomeado", () => {
  const dado = { ...base([]), funcoes_security_definer_sem_search_path: ["move_stock(uuid, integer)"] };
  assert.deepEqual(montarInventario(dado, {}).alertas, [
    {
      tipo: "funcao_security_definer_sem_search_path",
      detalhe: ["move_stock(uuid, integer)"],
    },
  ]);
});

test("nenhum security definer frouxo (ou chave ausente) nao gera alerta", () => {
  assert.deepEqual(alertasDe([]), []);
  assert.deepEqual(
    montarInventario({ ...base([]), funcoes_security_definer_sem_search_path: [] }, {}).alertas,
    []
  );
});

test("view legivel por anon sem security_invoker vira alerta nomeado", () => {
  const dado = { ...base([]), views_sem_security_invoker: ["vw_produtos (v)"] };
  assert.deepEqual(montarInventario(dado, {}).alertas, [
    { tipo: "view_sem_security_invoker", detalhe: ["vw_produtos (v)"] },
  ]);
});

test("nenhuma view sem security_invoker nao gera alerta", () => {
  assert.deepEqual(
    montarInventario({ ...base([]), views_sem_security_invoker: [] }, {}).alertas,
    []
  );
});
test("tabela sem PK, trigger desligado e constraint nao validada viram alerta nomeado", () => {
  const dado = {
    ...base([]),
    tabelas_sem_pk: ["log_eventos"],
    triggers_desabilitados: [{ tabela: "estoque", trigger: "baixa_estoque", estado: "D" }],
    constraints_nao_validadas: [{ tabela: "pedidos", constraint: "fk_cliente", tipo: "f" }],
  };
  assert.deepEqual(montarInventario(dado, {}).alertas, [
    { tipo: "tabela_sem_pk", detalhe: ["log_eventos"] },
    { tipo: "trigger_desabilitado", detalhe: ["estoque.baixa_estoque (D)"] },
    { tipo: "constraint_nao_validada", detalhe: ["pedidos.fk_cliente (f)"] },
  ]);
});

test("estado integro (tres listas vazias ou ausentes) nao gera alerta", () => {
  assert.deepEqual(montarInventario(base([]), {}).alertas, []);
  assert.deepEqual(
    montarInventario(
      { ...base([]), tabelas_sem_pk: [], triggers_desabilitados: [], constraints_nao_validadas: [] },
      {}
    ).alertas,
    []
  );
});

test("policy que vale para anon e libera tudo vira alerta nomeado", () => {
  const dado = {
    ...base([]),
    policies_anon_permissivas: [
      { tabela: "produtos", cmd: "SELECT", policy: "leitura_publica", roles: ["anon", "authenticated"] },
    ],
  };
  assert.deepEqual(montarInventario(dado, {}).alertas, [
    { tipo: "policy_anon_permissiva", detalhe: ["produtos.SELECT.leitura_publica (anon,authenticated)"] },
  ]);
});

test("sem policy permissiva para anon nao ha alerta", () => {
  assert.deepEqual(montarInventario(base([]), {}).alertas, []);
  assert.deepEqual(
    montarInventario({ ...base([]), policies_anon_permissivas: [] }, {}).alertas,
    []
  );
});

test("security definer alcancavel sem guarda no corpo vira alerta nomeado", () => {
  const dado = {
    ...base([]),
    funcoes_definer_sem_guarda: [
      { nome: "descontar_pontos", args: "uuid, integer", anon: true, authenticated: true, chamada_por: [] },
      { nome: "adicionar_xp", args: "uuid, integer", anon: false, authenticated: true, chamada_por: [] },
    ],
  };
  assert.deepEqual(montarInventario(dado, {}).alertas, [
    {
      tipo: "funcao_definer_sem_guarda",
      detalhe: ["descontar_pontos(uuid, integer)", "adicionar_xp(uuid, integer)"],
    },
  ]);
});

test("so funcao do fluxo pre-login sem guarda nao gera alerta", () => {
  const dado = {
    ...base([]),
    funcoes_definer_sem_guarda: [
      { nome: "is_tenant_admin", args: "uuid, uuid", anon: true, authenticated: true, chamada_por: [] },
      { nome: "has_role", args: "uuid, text", anon: true, authenticated: true, chamada_por: [] },
    ],
  };
  assert.deepEqual(montarInventario(dado, {}).alertas, []);
});

test("inventario sem a chave de definer sem guarda nao quebra nem inventa alerta", () => {
  assert.deepEqual(montarInventario({ ...base([]), funcoes_definer_sem_guarda: [] }, {}).alertas, []);
  assert.deepEqual(montarInventario(base([]), {}).alertas, []);
});

// A sonda substitui o GET /v1/projects/<ref>/functions, que exige token: sem ele o inventario
// gravava `publicadas` sem as funcoes implantadas depois da ultima medicao (backup-database,
// batch-import e boleto-generate estavam no ar devolvendo 401 e ficavam de fora). A regra e so o
// 404: ele e a unica resposta que prova ausencia; 401/400/422 provam que a funcao existe.
test("sonda so descarta a funcao que responde 404", async () => {
  const chamadas = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    chamadas.push(url);
    const status = url.endsWith("/inexistente") ? 404 : url.endsWith("/health") ? 200 : 401;
    return { status };
  };
  const anteriorUrl = process.env.SUPABASE_URL;
  const anteriorChave = process.env.SUPABASE_ANON_KEY;
  const anteriorPub = process.env.SUPABASE_PUBLISHABLE_KEY;
  process.env.SUPABASE_URL = "https://exemplo.supabase.co";
  process.env.SUPABASE_ANON_KEY = "chave";
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  try {
    const achadas = await sondarPublicadas(["com-sessao", "inexistente", "health"]);
    assert.deepEqual(achadas, ["com-sessao", "health"]);
    assert.ok(chamadas.some((u) => u === "https://exemplo.supabase.co/functions/v1/com-sessao"));
  } finally {
    globalThis.fetch = original;
    if (anteriorUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = anteriorUrl;
    if (anteriorChave === undefined) delete process.env.SUPABASE_ANON_KEY; else process.env.SUPABASE_ANON_KEY = anteriorChave;
    if (anteriorPub === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY; else process.env.SUPABASE_PUBLISHABLE_KEY = anteriorPub;
  }
});

test("sonda sem chave publica nao afirma nada", async () => {
  const anteriorUrl = process.env.SUPABASE_URL;
  const anteriorChave = process.env.SUPABASE_ANON_KEY;
  const anteriorPub = process.env.SUPABASE_PUBLISHABLE_KEY;
  delete process.env.SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  try {
    assert.equal(await sondarPublicadas(["qualquer"]), null);
  } finally {
    if (anteriorUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = anteriorUrl;
    if (anteriorChave === undefined) delete process.env.SUPABASE_ANON_KEY; else process.env.SUPABASE_ANON_KEY = anteriorChave;
    if (anteriorPub === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY; else process.env.SUPABASE_PUBLISHABLE_KEY = anteriorPub;
  }
});

// --- Lacuna entre supabase/migrations/ e o ledger de producao -------------------------------
// Em 29/11/2026 o ledger do banco oficial tinha 125 registros contra 212 .sql no repo. A resposta
// do banco so trazia contagem e versao maxima, entao nao havia como dizer QUAL arquivo faltava --
// e o ledger carimba segundos proprios (visto: ledger 20260512154025 x arquivo 20260512154028),
// o que faz o casamento por igualdade exata acusar migration aplicada como pendente.
const arq = (versao, nome) => ({ arquivo: `${versao}_${nome}.sql`, versao, nome });

test("resposta sem a lista do ledger nao afirma lacuna nenhuma", () => {
  const r = casarLedger([arq("20260101000000", "a")], undefined);
  assert.equal(r.medido, false);
  assert.equal(r.lista, undefined, "lista vazia seria lida como 'nada pendente'");
});

test("versao igual casa", () => {
  const r = casarLedger([arq("20260101000000", "a")], [{ version: "20260101000000" }]);
  assert.deepEqual(r.lista, []);
  assert.deepEqual(r.ledger_fora_do_repo, []);
});

test("defasagem de segundos do ledger nao vira falso pendente", () => {
  const r = casarLedger([arq("20260512154028", "sec_algo")], [{ version: "20260512154025" }]);
  assert.deepEqual(r.lista, [], "3s de defasagem e o caso real medido em producao");
});

test("nome igual casa mesmo com carimbo longe da tolerancia", () => {
  const r = casarLedger([arq("20260512154028", "sec_algo")], [{ version: "20250101000000", name: "sec_algo" }]);
  assert.deepEqual(r.lista, []);
});

test("migration do repo sem registro no ledger aparece nomeada", () => {
  const r = casarLedger(
    [arq("20260101000000", "aplicada"), arq("20261202030000", "nunca_aplicada")],
    [{ version: "20260101000000" }],
  );
  assert.deepEqual(r.lista, ["20261202030000_nunca_aplicada.sql"]);
  assert.equal(r.migrations_no_repo, 2);
  assert.equal(r.ledger_registros, 1);
});

test("registro do ledger que nenhum arquivo explica aparece em ledger_fora_do_repo", () => {
  const r = casarLedger([arq("20260101000000", "a")], [{ version: "20260101000000" }, { version: "19990101000000" }]);
  assert.deepEqual(r.lista, []);
  assert.deepEqual(r.ledger_fora_do_repo, ["19990101000000"]);
});

test("casamento e 1-para-1: dois arquivos a 1s nao consomem o mesmo registro", () => {
  // 20240115000001/2/3 existem no repo com 1s de diferenca: dentro da tolerancia um do outro.
  const r = casarLedger(
    [arq("20240115000001", "um"), arq("20240115000002", "dois")],
    [{ version: "20240115000002" }],
  );
  assert.deepEqual(r.lista, ["20240115000001_um.sql"], "a igualdade exata tem de ganhar da proximidade");
});

test("inventario publica a lacuna e diz quando nao mediu", () => {
  const semLedger = montarInventario(base(), {}, undefined, { migrations: [], codigo: [] });
  assert.equal(semLedger.migrations_nao_aplicadas.medido, false);
  assert.match(semLedger.migrations_nao_aplicadas.criterio, /medido=false/);

  const comLedger = montarInventario(base(), {}, undefined, {
    migrations: [],
    codigo: [],
    nao_aplicadas: casarLedger([arq("20260101000000", "a"), arq("20260102000000", "b")], [{ version: "20260101000000" }]),
  });
  assert.equal(comLedger.migrations_nao_aplicadas.medido, true);
  assert.deepEqual(comLedger.migrations_nao_aplicadas.lista, ["20260102000000_b.sql"]);
});

test("carimbo impossivel nao casa por proximidade (Date.UTC normalizaria em silencio)", () => {
  // 20261130139997 tem segundos=97: Date.UTC rolaria para ~1h40 depois e poderia casar com outra
  // migration distante. Tem de sobrar como registro que nenhum arquivo explica.
  const r = casarLedger([arq("20261130140000", "a")], [{ version: "20261130139997" }]);
  assert.deepEqual(r.lista, ["20261130140000_a.sql"]);
  assert.deepEqual(r.ledger_fora_do_repo, ["20261130139997"]);
});

test("31 de fevereiro nao casa (dia que o mes nao tem)", () => {
  const r = casarLedger([arq("20260228120000", "a")], [{ version: "20260231120000" }]);
  assert.deepEqual(r.lista, ["20260228120000_a.sql"]);
});
