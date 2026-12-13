import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  agregarPorProduto,
  classificarCurvaABC,
  type CortesABC,
  type ProdutoDoLote,
} from "./abc.ts";

const lote = (over: Partial<ProdutoDoLote> = {}): ProdutoDoLote => ({
  produto_id: "p1",
  quantidade_atual: 10,
  produto: { id: "p1", nome: "Produto 1", sku: "SKU-1" },
  ...over,
});

const cortesPadrao: CortesABC = { a: 80, b: 95 };

Deno.test("abc: soma os lotes do mesmo produto", () => {
  const agregados = agregarPorProduto([
    lote({ quantidade_atual: 10 }),
    lote({ quantidade_atual: 5 }),
  ]);
  assertEquals(agregados.length, 1);
  assertEquals(agregados[0].quantidade, 15);
});

Deno.test("abc: ignora lote cujo produto nao veio no join", () => {
  const agregados = agregarPorProduto([lote(), lote({ produto: null })]);
  assertEquals(agregados.length, 1);
  assertEquals(agregados[0].quantidade, 10);
});

Deno.test("abc: ordena do maior para o menor", () => {
  const agregados = agregarPorProduto([
    lote({ quantidade_atual: 3, produto: { id: "p2", nome: "B", sku: "SKU-2" } }),
    lote({ quantidade_atual: 9, produto: { id: "p3", nome: "C", sku: "SKU-3" } }),
    lote({ quantidade_atual: 6, produto: { id: "p1", nome: "A", sku: "SKU-1" } }),
  ]);
  assertEquals(agregados.map((p) => p.sku), ["SKU-3", "SKU-1", "SKU-2"]);
});

Deno.test("abc: classifica em A/B/C pelo acumulado", () => {
  const agregados = agregarPorProduto([
    lote({ quantidade_atual: 80, produto: { id: "p1", nome: "A", sku: "SKU-A" } }),
    lote({ quantidade_atual: 15, produto: { id: "p2", nome: "B", sku: "SKU-B" } }),
    lote({ quantidade_atual: 5, produto: { id: "p3", nome: "C", sku: "SKU-C" } }),
  ]);
  const { itens, quantidade_total, resumo } = classificarCurvaABC(agregados, cortesPadrao);
  assertEquals(quantidade_total, 100);
  assertEquals(itens.map((i) => i.classe), ["A", "B", "C"]);
  assertEquals(itens.map((i) => i.percentual_acumulado), [80, 95, 100]);
  assertEquals(resumo.A, { itens: 1, quantidade: 80 });
  assertEquals(resumo.B, { itens: 1, quantidade: 15 });
  assertEquals(resumo.C, { itens: 1, quantidade: 5 });
});

Deno.test("abc: respeita cortes customizados", () => {
  const agregados = agregarPorProduto([
    lote({ quantidade_atual: 50, produto: { id: "p1", nome: "A", sku: "SKU-A" } }),
    lote({ quantidade_atual: 50, produto: { id: "p2", nome: "B", sku: "SKU-B" } }),
  ]);
  const dois = classificarCurvaABC(agregados, { a: 50, b: 90 });
  assertEquals(dois.itens.map((i) => i.classe), ["A", "C"]);

  const tres = classificarCurvaABC(
    agregarPorProduto([
      lote({ quantidade_atual: 50, produto: { id: "p1", nome: "A", sku: "SKU-A" } }),
      lote({ quantidade_atual: 30, produto: { id: "p2", nome: "B", sku: "SKU-B" } }),
      lote({ quantidade_atual: 20, produto: { id: "p3", nome: "C", sku: "SKU-C" } }),
    ]),
    { a: 50, b: 80 },
  );
  assertEquals(tres.itens.map((i) => i.classe), ["A", "B", "C"]);
});

Deno.test("abc: lista vazia devolve zeros sem dividir por zero", () => {
  const { itens, quantidade_total, resumo } = classificarCurvaABC([], cortesPadrao);
  assertEquals(itens.length, 0);
  assertEquals(quantidade_total, 0);
  assertEquals(resumo, {
    A: { itens: 0, quantidade: 0 },
    B: { itens: 0, quantidade: 0 },
    C: { itens: 0, quantidade: 0 },
  });
});

Deno.test("abc: percentual acumulado sai com duas casas", () => {
  const agregados = agregarPorProduto([
    lote({ quantidade_atual: 1, produto: { id: "p1", nome: "A", sku: "SKU-A" } }),
    lote({ quantidade_atual: 2, produto: { id: "p2", nome: "B", sku: "SKU-B" } }),
  ]);
  const { itens } = classificarCurvaABC(agregados, cortesPadrao);
  assertEquals(itens[0].percentual_acumulado, 66.67);
});

Deno.test("abc: a soma do resumo bate com o total", () => {
  const agregados = agregarPorProduto([
    lote({ quantidade_atual: 70, produto: { id: "p1", nome: "A", sku: "SKU-A" } }),
    lote({ quantidade_atual: 20, produto: { id: "p2", nome: "B", sku: "SKU-B" } }),
    lote({ quantidade_atual: 10, produto: { id: "p3", nome: "C", sku: "SKU-C" } }),
  ]);
  const { resumo, quantidade_total } = classificarCurvaABC(agregados, cortesPadrao);
  const soma = resumo.A.quantidade + resumo.B.quantidade + resumo.C.quantidade;
  const contagem = resumo.A.itens + resumo.B.itens + resumo.C.itens;
  assertEquals(soma, quantidade_total);
  assertEquals(contagem, agregados.length);
});
