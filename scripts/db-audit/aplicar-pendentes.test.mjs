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
  const oficial = await rodar({ MODO: "aplicar", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL });
  assert.ok(oficial.chamadas > 0);
  assert.doesNotMatch(oficial.err, /este script so confere/);
});
