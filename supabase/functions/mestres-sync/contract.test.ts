import { assertEquals, assertRejects } from "https://deno.land/std@0.203.0/assert/mod.ts";
import {
  cursorAvancou,
  cursorDaEmpresa,
  depoisDoCursor,
  inicioDaLeitura,
  lotesDeContatos,
  nomeDoContato,
  passadaDaVez,
  percorrerEmpresas,
} from "./index.ts";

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

// Medido em 29/12 no Singu: so com o `or`, 43.630 linhas lidas e jogadas fora por pagina; com o `gte`, 104.
Deno.test("mestres-sync: a pagina seguinte comeca na data do cursor, para o Singu usar o indice", () => {
  const [inicio, desempate] = depoisDoCursor({ atualizadoAte: "2026-12-08T23:34:29.251533+00:00", id: "a1" });
  assertEquals(new URLSearchParams(inicio).get("updated_at"), "gte.2026-12-08T23:34:29.251533+00:00");
  assertEquals(
    new URLSearchParams(desempate).get("or"),
    '(updated_at.gt."2026-12-08T23:34:29.251533+00:00",and(updated_at.eq."2026-12-08T23:34:29.251533+00:00",id.gt.a1))'
  );
});

const empresa = (id: string, updated_at: string, extra: Record<string, unknown> = {}) => ({
  id,
  nome_crm: `Empresa ${id}`,
  razao_social: null,
  nome_fantasia: null,
  cnpj: null,
  inscricao_estadual: null,
  situacao_rf: null,
  logo_url: null,
  deleted_at: null,
  updated_at,
  created_at: "2026-12-09T15:00:28.223205+00:00",
  ...extra,
});
type Empresa = ReturnType<typeof empresa>;

/** Singu e Estoki de mentira: a origem responde como o PostgREST, por (updated_at, id). */
function cenario(iniciais: Empresa[]) {
  const origem = new Map(iniciais.map((e) => [e.id, e]));
  const espelho = new Map<string, Empresa>();
  let lidas = 0;
  const chave = (e: { updated_at?: string | null; id: string }) => `${e.updated_at}|${e.id}`;
  const buscar = (cursor: { atualizadoAte: string; id: string } | null, tamanho: number) => {
    const depois = cursor ? `${cursor.atualizadoAte}|${cursor.id}` : "";
    return Promise.resolve(
      [...origem.values()].filter((e) => chave(e) > depois)
        .sort((a, b) => (chave(a) < chave(b) ? -1 : 1)).slice(0, tamanho),
    );
  };
  const gravar = (empresas: { id: string }[]) => {
    lidas += empresas.length;
    for (const e of empresas) espelho.set(e.id, e as Empresa);
    return Promise.resolve({ replicados: empresas.length, contatos: 0 });
  };
  return { origem, espelho, buscar, gravar, zerar: () => (lidas = 0), lidas: () => lidas };
}

Deno.test("mestres-sync: cursor de empresa usa a data de alteracao", () => {
  const e = empresa("e1", "2026-12-20T10:00:00+00:00");
  assertEquals(cursorDaEmpresa(e), { atualizadoAte: "2026-12-20T10:00:00+00:00", id: "e1" });
});

Deno.test("mestres-sync: empresa antiga que muda na origem chega na proxima execucao, e so ela", async () => {
  const c = cenario(
    Array.from({ length: 1201 }, (_, i) =>
      empresa(`e${String(i).padStart(4, "0")}`, "2026-12-09T15:00:28.223205+00:00")),
  );
  const primeira = await percorrerEmpresas(null, 5000, c.buscar, c.gravar);
  assertEquals([primeira.processados, primeira.paginas, primeira.terminou], [1201, 3, true]);
  assertEquals(c.espelho.size, 1201);

  c.zerar();
  c.origem.set("e0007", empresa("e0007", "2026-12-27T19:00:00+00:00", { nome_crm: "Nome novo" }));
  const segunda = await percorrerEmpresas(primeira.cursor, 5000, c.buscar, c.gravar);
  assertEquals(c.lidas(), 1);
  assertEquals(c.espelho.get("e0007")?.nome_crm, "Nome novo");
  assertEquals(segunda.cursor?.id, "e0007");
});

Deno.test("mestres-sync: passada da semana retoma de onde parou e pega o que a data nao mostrou", async () => {
  const c = cenario(
    Array.from({ length: 900 }, (_, i) =>
      empresa(`e${String(i).padStart(4, "0")}`, "2026-12-09T15:00:28.223205+00:00")),
  );
  const carga = await percorrerEmpresas(null, 5000, c.buscar, c.gravar);
  // Mudou sem mexer na data: as novidades nao enxergam.
  c.origem.set("e0800", empresa("e0800", "2026-12-09T15:00:28.223205+00:00", { nome_crm: "Outro" }));
  const novidades = await percorrerEmpresas(carga.cursor, 600, c.buscar, c.gravar);
  assertEquals(novidades.processados, 0);

  const agora = new Date("2026-12-28T06:00:00Z");
  const passada = passadaDaVez(null, agora)!;
  const parte1 = await percorrerEmpresas(passada.cursor, 600, c.buscar, c.gravar);
  assertEquals([parte1.processados, parte1.terminou], [600, false]);
  const emCurso = passadaDaVez({ ...passada, cursor: parte1.cursor }, agora)!;
  const parte2 = await percorrerEmpresas(emCurso.cursor, 600, c.buscar, c.gravar);
  assertEquals([parte2.processados, parte2.terminou], [300, true]);
  assertEquals(c.espelho.get("e0800")?.nome_crm, "Outro");
});

Deno.test("mestres-sync: quem esta em dia rele os ultimos 10 minutos; quem esta atrasado, nao", () => {
  const cursor = { atualizadoAte: "2026-12-27T18:00:00.5+00:00", id: "x" };
  assertEquals(inicioDaLeitura(cursor, true), {
    atualizadoAte: "2026-12-27T17:50:00.500Z",
    id: "00000000-0000-0000-0000-000000000000",
  });
  assertEquals(inicioDaLeitura(cursor, false), cursor);
  assertEquals(inicioDaLeitura(null, true), null);
});

Deno.test("mestres-sync: falha no meio guarda ate a ultima pagina gravada", async () => {
  const { buscar, gravar } = cenario(
    Array.from({ length: 1200 }, (_, i) => empresa(String(i).padStart(4, "0"), "2026-12-20T00:00:00+00:00")),
  );
  const guardados: string[] = [];
  let pagina = 0;
  const falhaNaTerceira = (empresas: Parameters<typeof gravar>[0]) => {
    pagina += 1;
    return pagina === 3 ? Promise.reject(new Error("contatos do Singu responderam 500")) : gravar(empresas);
  };
  await assertRejects(
    () =>
      percorrerEmpresas(null, 5000, buscar, falhaNaTerceira, (cursor) => {
        guardados.push(cursor!.id);
        return Promise.resolve();
      }),
    Error,
    "responderam 500",
  );
  assertEquals(guardados, ["0499", "0999"]);
});

Deno.test("mestres-sync: contatos que falham nao param as empresas, e o cursor espera por eles", async () => {
  const { espelho, buscar, gravar } = cenario(
    Array.from({ length: 1700 }, (_, i) => empresa(String(i).padStart(4, "0"), "2026-12-20T00:00:00+00:00")),
  );
  const guardados: string[] = [];
  const guardar = (cursor: { id: string } | null) => {
    guardados.push(cursor!.id);
    return Promise.resolve();
  };
  let pagina = 0;
  const semContatosNaSegunda = async (empresas: Parameters<typeof gravar>[0]) => {
    pagina += 1;
    return { ...await gravar(empresas), ...(pagina === 2 ? { falha: "contatos responderam 500" } : {}) };
  };
  const trecho = await percorrerEmpresas(null, 5000, buscar, semContatosNaSegunda, guardar);
  assertEquals([espelho.size, trecho.processados, trecho.terminou], [1700, 1700, true]);
  assertEquals([trecho.falha, trecho.cursor?.id], ["contatos responderam 500", "0499"]);
  assertEquals(guardados, ["0499"]);

  const depois = await percorrerEmpresas(trecho.cursor, 5000, buscar, gravar, guardar);
  assertEquals([depois.falha, depois.processados, depois.cursor?.id], [null, 1200, "1699"]);
});

Deno.test("mestres-sync: a passada completa e semanal, e o modo completo a antecipa", () => {
  const agora = new Date("2026-12-28T06:00:00Z");
  const feita = (terminada_em: string) => ({ iniciada_em: terminada_em, terminada_em, cursor: null });
  assertEquals(passadaDaVez(feita("2026-12-22T06:00:00Z"), agora), null);
  assertEquals(passadaDaVez(feita("2026-12-21T06:00:00Z"), agora)?.cursor, null);
  assertEquals(passadaDaVez(feita("2026-12-27T06:00:00Z"), agora, true)?.terminada_em, null);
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

Deno.test("mestres-sync: contato sem nome entra pelo final do telefone, e o nome do Singu sempre vence", () => {
  const contato = (dados: Partial<Parameters<typeof nomeDoContato>[0]>) =>
    nomeDoContato({
      id: "c1", company_id: "e1", full_name: null, first_name: null, last_name: null, email: null, phone: null,
      whatsapp: null, cargo: null, role_title: null, deleted_at: null, updated_at: null, ...dados,
    });
  assertEquals(contato({ phone: "+55 (17) 99999-1234" }), "Sem nome (telefone final 1234)");
  assertEquals(contato({ full_name: "  ", phone: " ", whatsapp: "5517988885678" }), "Sem nome (telefone final 5678)");
  assertEquals(contato({ full_name: "Ana Lima", phone: "17999991234" }), "Ana Lima");
  assertEquals(contato({ full_name: "", first_name: "Ana", last_name: "Lima", phone: "17999991234" }), "Ana Lima");
  assertEquals(contato({ email: "a@teste.invalid" }), null);
});
