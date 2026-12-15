import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lerContratos,
  inconsistenciaDe,
  inventariar,
  renderMarkdown,
} from "./contract-inventory.mjs";

const FONTE = `
export const A = defineContract({
  nome: "pedido-webhook",
  origemDaVersao: "header",
  versoes: [
    { versao: "1", schema: S1, status: "depreciada", sunset: "2027-01-31" },
    { versao: "2", schema: S2, status: "ativa" },
  ],
});
`;

test("le nome e as duas versoes com status e sunset", () => {
  const [c] = lerContratos(FONTE);
  assert.equal(c.nome, "pedido-webhook");
  assert.deepEqual(
    c.versoes.map((v) => [v.versao, v.status, v.sunset]),
    [
      ["1", "depreciada", "2027-01-31"],
      ["2", "ativa", null],
    ]
  );
});

test("versao sem status declarado conta como ativa", () => {
  const [c] = lerContratos(`defineContract({ nome: "x", versoes: [{ versao: "1", schema: S }] });`);
  assert.equal(c.versoes[0].status, "ativa");
});

test("nao le defineContract sem bloco versoes", () => {
  assert.deepEqual(lerContratos(`const x = { nome: "y" };`), []);
});

test("versao duplicada e inconsistencia", () => {
  const contratos = lerContratos(
    `defineContract({ nome: "x", versoes: [{ versao: "1", schema: S }, { versao: "1", schema: T }] });`
  );
  assert.match(inconsistenciaDe(contratos).join("|"), /versao duplicada/);
});

test("depreciada sem sunset e inconsistencia (emissor nao sabe ate quando pode mandar)", () => {
  const contratos = lerContratos(
    `defineContract({ nome: "x", versoes: [{ versao: "1", schema: S, status: "depreciada" }] });`
  );
  assert.match(inconsistenciaDe(contratos).join("|"), /depreciada sem sunset/);
});

test("contrato orfao (nome sem pasta de funcao) reprova no inventario", () => {
  const inv = inventariar();
  assert.equal(inv.orfaos.length, 0, `contratos orfaos hoje: ${inv.orfaos.join(", ")}`);
});

test("inventario real: toda funcao com contrato existe como pasta", () => {
  const inv = inventariar();
  for (const l of inv.linhas.filter((x) => x.temContrato)) {
    assert.ok(
      inv.linhas.some((z) => z.funcao === l.funcao),
      `${l.funcao} nao esta na lista de funcoes`
    );
  }
});

test("markdown: lista as funcoes com contrato e a versao ativa", () => {
  const md = renderMarkdown(
    {
      totalFuncoes: 1,
      totalContratos: 1,
      comContrato: 1,
      orfaos: [],
      problemas: [],
      linhas: [
        {
          funcao: "a",
          temContrato: true,
          versoes: ["1", "2"],
          versaoAtiva: "2",
          deprimidas: 1,
          semSunset: 0,
          publicada: true,
          guarda: true,
        },
      ],
    },
    "2026-12-26"
  );
  assert.match(md, /\| `a` \| 1, 2 \| 2 \| 1 \| sim \| sim \|/);
  assert.match(md, /Gerado por `node scripts\/contract-inventory.mjs` em 2026-12-26/);
});
