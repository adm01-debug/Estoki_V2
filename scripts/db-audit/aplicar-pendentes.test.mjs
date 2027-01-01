import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import http from "node:http";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./aplicar-pendentes.mjs", import.meta.url));
const OFICIAL = "dono/repo/.github/workflows/migrations-producao.yml@refs/heads/main";

/** Roda o script contra uma API de mentira que recusa tudo: interessa so se ele chegou a chamar o banco. */
async function rodar(ambiente, responder) {
  let chamadas = 0;
  const api = http.createServer((_req, res) => {
    chamadas += 1;
    if (responder) return responder(res);
    res.writeHead(500).end("{}");
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    PATH: process.env.PATH,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
    SUPABASE_ACCESS_TOKEN: "teste",
    ARQUIVO: "20270105250000_INTEG_ocorrencia_resolvida.sql",
    ...ambiente,
  };
  const saida = await new Promise((fim) =>
    execFile(process.execPath, [SCRIPT], { env }, (erro, _out, err) => fim({ codigo: erro?.code ?? 0, err })),
  );
  api.close();
  return { ...saida, chamadas };
}

test("aplicar fora do fluxo oficial e recusado sem falar com o banco", async () => {
  const casos = {
    "na maquina": {},
    "sem o Actions": { GITHUB_WORKFLOW_REF: OFICIAL },
    "workflow oficial em outro ramo": {
      GITHUB_ACTIONS: "true",
      GITHUB_WORKFLOW_REF: OFICIAL.replace("main", "claude/teste"),
    },
    "outro workflow na main": {
      GITHUB_ACTIONS: "true",
      GITHUB_WORKFLOW_REF: "dono/repo/.github/workflows/ci.yml@refs/heads/main",
    },
  };
  for (const [nome, ambiente] of Object.entries(casos)) {
    const r = await rodar({ MODO: "aplicar", ...ambiente });
    assert.equal(r.codigo, 1, nome);
    assert.match(r.err, /este script so confere/, nome);
    assert.equal(r.chamadas, 0, nome);
  }
});

test("conferir continua livre, e o fluxo oficial na main continua aplicando", async () => {
  const conferir = await rodar({ MODO: "ler" });
  assert.ok(conferir.chamadas > 0);
  const oficial = await rodar({ MODO: "aplicar", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL, GITHUB_REF: "refs/heads/main" });
  assert.ok(oficial.chamadas > 0);
  assert.doesNotMatch(oficial.err, /este script so confere/);
});

// 28/12/2026: uma migration que nao estava na main foi ao banco por este script. O nome do
// workflow nao denuncia o ramo (`gh workflow run --ref <ramo>` mantem o nome), so o ref.
test("o workflow oficial disparado de outro ramo nao aplica", async () => {
  for (const ref of ["refs/heads/claude/teste", "refs/pull/9/merge", ""]) {
    const r = await rodar({ MODO: "aplicar", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL, GITHUB_REF: ref });
    assert.equal(r.codigo, 1, `ref ${ref || "(vazio)"}`);
    assert.match(r.err, /so roda da main/, `ref ${ref || "(vazio)"}`);
    assert.equal(r.chamadas, 0, `ref ${ref || "(vazio)"}`);
  }
  const ler = await rodar({ MODO: "ler", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL, GITHUB_REF: "refs/heads/claude/teste" });
  assert.ok(ler.chamadas > 0, "conferir de um ramo continua livre");
});

// 29 e 30/12/2026: a E265 reescreveu `eventos_tratador_do_sistema` e as duas INTEG que ela engoliu
// voltaram a parecer pendentes. O script as reaplicou e desfez o conserto. O ledger e a unica prova
// de que o banco ja viu a versao; `aplicado` nao serve, porque o objeto sumiu.
test("versao que o ledger ja carimba nao e reaplicada, mesmo com o objeto ausente", async () => {
  const pedidas = [];
  const api = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", () => {
      const sql = JSON.parse(corpo || "{}").query || "";
      // A consulta de estado tambem toca o ledger; o que discrimina e o agregado de versoes.
      if (sql.includes("json_agg(version)")) {
        // O banco JA VIU estas versoes. A consulta de estado diria "PENDENTE", porque a funcao que
        // elas criavam foi sobrescrita por outra migration.
        pedidas.push("registro");
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify([{ versoes: ["20270105310000"] }]));
        return;
      }
      pedidas.push("estado");
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify([{ estado: { aplicado: {}, dependencias: {} } }]));
    });
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    PATH: process.env.PATH,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
    SUPABASE_ACCESS_TOKEN: "teste",
    MODO: "aplicar",
    GITHUB_ACTIONS: "true",
    GITHUB_WORKFLOW_REF: OFICIAL,
    GITHUB_REF: "refs/heads/main",
    ARQUIVO: "20270105310000_INTEG_pedido_formalizado.sql",
  };
  const saida = await new Promise((fim) =>
    execFile(process.execPath, [SCRIPT], { env }, (erro, _o, err) => fim({ codigo: erro?.code ?? 0, err })),
  );
  api.close();
  assert.equal(saida.codigo, 0, saida.err);
  assert.match(saida.err, /ja estao no registro/);
  assert.doesNotMatch(saida.err, /aplicado 20270105310000/, "nao pode ter aplicado a versao ja registrada");
});

/** Extrai do script a prova que usa pg_get_functiondef da devolucao por papel. */
function provaDaDevolucao() {
  const fonte = readFileSync(SCRIPT, "utf8");
  const achado = fonte.match(/"coalesce\(pg_get_functiondef\(to_regprocedure\('public\.devolucao_exige_papel[\s\S]*?"/);
  assert.ok(achado, "a prova da devolucao por papel precisa montar a expressao no script");
  return achado[0].slice(1, -1);
}

test("a prova da devolucao responde false sem a funcao no banco, em vez de derrubar a leitura", async () => {
  // Defeito de 31/12 (execucao 52959982913): 'funcao(...)'::regprocedure estoura 42883 quando a funcao
  // ainda nao existe e derruba a leitura de TODAS as pendencias. A prova tem de sobreviver e dizer false.
  const expressao = provaDaDevolucao();
  assert.doesNotMatch(expressao, /::regprocedure/, "regprocedure cru estoura quando a funcao nao existe");
  assert.match(expressao, /to_regprocedure\(/, "o nome da funcao tem de passar por to_regprocedure");

  const psql = process.env.PSQL_BINARIO || "psql";
  const temPsql = await new Promise((ok) => execFile(psql, ["--version"], (erro) => ok(!erro)));
  if (!temPsql) {
    return; // sem psql local: o job de replay cobre no CI
  }

  const saida = await new Promise((fim) =>
    execFile(
      psql,
      ["-At", "-c", `select (${expressao.replace(/'/g, "''")}) as r`],
      { env: process.env },
      (erro, out, err) => fim({ codigo: erro?.code ?? 0, out: out.trim(), err }),
    ),
  );
  // Num banco sem a funcao o resultado e false; o que nao pode existir e erro 42883.
  assert.doesNotMatch(saida.err, /42883/, "estourou 42883: " + saida.err);
});

/**
 * A prova da 20270201000000 e o que o aplicador vai consultar em producao. A 125
 * (20270125000000) deixa o ramo do pedido com a mesma chamada, entao a prova nao
 * pode ficar verdadeira so com ela: quem distingue as duas e o ramo da ocorrencia,
 * que no corpo de producao continua com || public.registrar_ocorrencia_resolvida.
 * A prova roda contra um Postgres: e a mesma consulta que o aplicador manda.
 */
test("a 20270201000000 nao parece aplicada so porque a 125 passou", async (t) => {
  const { execFileSync } = await import("node:child_process");
  const host = process.env.PGHOST;
  if (!host) return t.skip("sem PGHOST: rode com o descartavel (veja APLICAR-BANCO.md)");

  let consulta = "";
  const api = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", () => {
      const sql = JSON.parse(corpo).query;
      if (!sql.includes("'aplicado'")) return res.writeHead(200).end("[]");
      consulta = sql;
      const saida = execFileSync(
        "psql",
        ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", consulta],
        { encoding: "utf8", env: process.env },
      );
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify([{ estado: JSON.parse(saida) }]));
    });
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    PATH: process.env.PATH,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
    SUPABASE_ACCESS_TOKEN: "teste",
    MODO: "ler",
    // a migration que ainda nao tem entrada faria o script parar antes de ler o banco
    ARQUIVO: "20270105250000_INTEG_ocorrencia_resolvida.sql",
  };
  await new Promise((fim) => execFile(process.execPath, [SCRIPT], { env }, () => fim()));
  api.close();

  // a consulta e por nome de pendencia (`<nome>`, <prova>), nao pelo arquivo
  const prova = consulta.split("'FIX_eventos_tratador_pedido_null', ")[1]?.split(",'")[0] ?? "";
  assert.match(prova, /registrar_ocorrencia_resolvida/);
  assert.match(prova, /v_ret := public.registrar_pedido_formalizado/);
});
