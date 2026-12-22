import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { cursorAvancou, cursorDaEmpresa, lotesDeContatos } from "./index.ts";

// Medido em 21/12: a URL de `company_id=in.(...)` com os 500 ids da pagina passava de
// 18000 caracteres e o Singu derrubava a conexao; clientes e fornecedores respondiam 500.
Deno.test("mestres-sync: contatos sao consultados em lotes de no maximo 300 ids", () => {
  const ids = Array.from({ length: 500 }, (_, i) => `id-${i}`);
  const lotes = lotesDeContatos(ids);
  assertEquals(lotes.map((l) => l.length), [300, 200]);
  assertEquals(lotes.flat(), ids);
  assertEquals(lotesDeContatos([]), []);
  assertEquals(lotesDeContatos(ids, 1000).length, 1);
});

Deno.test("mestres-sync: uma URL de contatos com 300 ids cabe no limite do Singu", () => {
  const ids = Array.from({ length: 500 }, (_, i) => crypto.randomUUID());
  const maiorUrl = Math.max(
    ...lotesDeContatos(ids).map((l) => `company_id=in.(${l.join(",")})&limit=1000`.length)
  );
  assertEquals(maiorUrl < 15000, true);
});

// O cursor de `companies` e por `created_at`, que e a coluna da paginacao. Usar
// `nome_crm_atualizado_em` fazia o cursor voltar no tempo e o sync reler a mesma pagina.
Deno.test("mestres-sync: cursor de empresa usa created_at, nao a data de atualizacao do CRM", () => {
  const empresa = {
    id: "e1",
    nome_crm: null,
    razao_social: null,
    nome_fantasia: null,
    cnpj: null,
    inscricao_estadual: null,
    situacao_rf: null,
    logo_url: null,
    deleted_at: null,
    nome_crm_atualizado_em: "2026-12-20T10:00:00+00:00",
    created_at: "2026-12-09T15:00:28.223205+00:00",
  };
  assertEquals(cursorDaEmpresa(empresa), {
    atualizadoAte: "2026-12-09T15:00:28.223205+00:00",
    id: "e1",
  });
  const semCreated = { ...empresa, created_at: null };
  assertEquals(cursorDaEmpresa(semCreated)?.atualizadoAte, "2026-12-20T10:00:00+00:00");
});

Deno.test("mestres-sync: cursor so avanca e compara datas por instante", () => {
  const base = { atualizadoAte: "2026-12-09T15:00:28.223205+00:00", id: "a" };
  const depois = { atualizadoAte: "2026-12-09T18:00:00.000000+00:00", id: "b" };
  const antes = { atualizadoAte: "2026-12-09T12:00:00+00:00", id: "z" };
  assertEquals(cursorAvancou(depois, base), true);
  assertEquals(cursorAvancou(antes, base), false);
  assertEquals(cursorAvancou(base, base), false);
  // Fuso diferente, mesmo instante: nao avanca.
  assertEquals(
    cursorAvancou({ atualizadoAte: "2026-12-09T12:00:28.223205Z", id: "zz" }, base),
    false
  );
  assertEquals(cursorAvancou(base, null), true);
  assertEquals(cursorAvancou(null, base), false);
});
