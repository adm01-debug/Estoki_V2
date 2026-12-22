import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { montarAlertas, severidadeDe, mapaDeRegras, type ProdutoComEstoque, type RegraAlerta } from "./alertas.ts";

const produto = (over: Partial<ProdutoComEstoque> = {}): ProdutoComEstoque => ({
  id: "p1",
  tenant_id: "t1",
  sku: "SKU-1",
  nome: "Produto 1",
  estoque_minimo: 10,
  estoque_maximo: null,
  ponto_pedido: 20,
  estoque_atual: 5,
  ...over,
});

const regra = (over: Partial<RegraAlerta> = {}): RegraAlerta => ({
  tipo: "estoque_minimo",
  ativo: true,
  threshold_valor: null,
  threshold_dias: null,
  severidade: "critico",
  ...over,
});

Deno.test("gera alerta de estoque minimo abaixo do minimo", () => {
  const alertas = montarAlertas([produto()], [regra()]);
  assertEquals(alertas.length, 1);
  assertEquals(alertas[0].tipo, "estoque_minimo");
  assertEquals(alertas[0].severidade, "critico");
});

Deno.test("F264: produto exatamente no minimo gera alerta de estoque minimo", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 10, estoque_minimo: 10, ponto_pedido: null })],
    [regra({ tipo: "estoque_minimo" })]
  );
  assertEquals(alertas.length, 1);
  assertEquals(alertas[0].tipo, "estoque_minimo");
  assertEquals((alertas[0].dados_contexto as { estoque_atual: number }).estoque_atual, 10);
});

Deno.test("regra desativada na config nao gera alerta daquele tipo", () => {
  const alertas = montarAlertas([produto()], [regra({ ativo: false })]);
  assertEquals(alertas.length, 0);
});

Deno.test("sem configuracao o alerta continua sendo gerado", () => {
  assertEquals(montarAlertas([produto()], []).length, 1);
  assertEquals(montarAlertas([produto()], null).length, 1);
});

Deno.test("severidade vem da configuracao e cai no padrao quando ausente", () => {
  const mapa = mapaDeRegras([regra({ severidade: "urgente" })]);
  assertEquals(severidadeDe(mapa, "estoque_minimo"), "urgente");
  assertEquals(severidadeDe(mapa, "ponto_pedido"), "aviso");
  assertEquals(severidadeDe(mapaDeRegras([regra({ severidade: "desconhecida" })]), "estoque_minimo"), "critico");
});

Deno.test("ponto de pedido so alerta entre o minimo e o ponto", () => {
  const dentro = montarAlertas([produto({ estoque_atual: 15 })], [regra({ tipo: "ponto_pedido" })]);
  assertEquals(dentro.map((a) => a.tipo), ["ponto_pedido"]);
  const acima = montarAlertas([produto({ estoque_atual: 30 })], [regra({ tipo: "ponto_pedido" })]);
  assertEquals(acima.length, 0);
});

Deno.test("estoque acima do maximo gera alerta quando ha maximo definido", () => {
  const alertas = montarAlertas([produto({ estoque_atual: 50, estoque_maximo: 40 })], [regra({ tipo: "estoque_maximo" })]);
  assertEquals(alertas.map((a) => a.tipo), ["estoque_maximo"]);
});

Deno.test("estoque zerado gera um alerta urgente de ruptura mesmo sem minimo configurado", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 0, estoque_minimo: null, ponto_pedido: null })],
    []
  );
  assertEquals(alertas.length, 1);
  assertEquals(alertas[0].tipo, "estoque_minimo");
  assertEquals(alertas[0].severidade, "urgente");
  assertEquals((alertas[0].dados_contexto as { motivo: string }).motivo, "ruptura");
});

Deno.test("estoque zerado sem controle no WMS nao vira ruptura (catalogo importado)", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 0, estoque_minimo: 0, ponto_pedido: 0, tem_controle_estoque: false })],
    []
  );
  assertEquals(alertas.length, 0);
});

Deno.test("estoque zerado com controle explicito continua gerando ruptura", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 0, estoque_minimo: 0, ponto_pedido: 0, tem_controle_estoque: true })],
    []
  );
  assertEquals(alertas.length, 1);
  assertEquals((alertas[0].dados_contexto as { motivo: string }).motivo, "ruptura");
});

Deno.test("estoque zerado com minimo definido gera um unico alerta, nao dois", () => {
  const alertas = montarAlertas([produto({ estoque_atual: 0, estoque_minimo: 10 })], [regra()]);
  assertEquals(alertas.length, 1);
  assertEquals((alertas[0].dados_contexto as { motivo: string }).motivo, "ruptura");
});

Deno.test("alerta abaixo do minimo registra o motivo abaixo_minimo", () => {
  const alertas = montarAlertas([produto({ estoque_atual: 3, estoque_minimo: 10 })], [regra()]);
  assertEquals((alertas[0].dados_contexto as { motivo: string }).motivo, "abaixo_minimo");
});

Deno.test("threshold_valor da config vale como limiar quando o produto nao tem o seu", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 3, estoque_minimo: null, ponto_pedido: null })],
    [regra({ threshold_valor: 5 })]
  );
  assertEquals(alertas.length, 1);
  assertEquals((alertas[0].dados_contexto as { estoque_minimo: number }).estoque_minimo, 5);
});

Deno.test("limiar do produto tem precedencia sobre o threshold_valor da config", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 8, estoque_minimo: 10, ponto_pedido: null })],
    [regra({ threshold_valor: 5 })]
  );
  assertEquals((alertas[0].dados_contexto as { estoque_minimo: number }).estoque_minimo, 10);
});

Deno.test("sem limiar no produto nem na config o tipo nao alerta", () => {
  const alertas = montarAlertas(
    [produto({ estoque_atual: 3, estoque_minimo: null, ponto_pedido: null })],
    [regra()]
  );
  assertEquals(alertas.length, 0);
});

Deno.test("o alerta carrega o tenant do produto e produto sem tenant sai como nulo", () => {
  assertEquals(montarAlertas([produto()], [regra()])[0].tenant_id, "t1");
  assertEquals(montarAlertas([produto({ tenant_id: null })], [regra()])[0].tenant_id, null);
});
