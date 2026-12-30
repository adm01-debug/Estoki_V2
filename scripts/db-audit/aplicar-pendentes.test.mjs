import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./aplicar-pendentes.mjs", import.meta.url));
const OFICIAL = "dono/repo/.github/workflows/migrations-producao.yml@refs/heads/main";

/** Roda o script contra uma API de mentira que recusa tudo: interessa so se ele chegou a chamar o banco. */
async function rodar(ambiente) {
  let chamadas = 0;
  const api = http.createServer((_req, res) => {
    chamadas += 1;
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
