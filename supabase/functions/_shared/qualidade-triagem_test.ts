import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  alertasDeQualidade,
  medirPorTenant,
  TAXA_CRITICA,
  TAXA_MINIMA_PADRAO,
  type TriagemParaQualidade,
} from "./qualidade-triagem.ts";

const t = (over: Partial<TriagemParaQualidade> = {}): TriagemParaQualidade => ({
  tenant_id: "t1",
  quantidade_aprovada: 90,
  quantidade_reprovada: 10,
  ...over,
});

Deno.test("soma em pecas, nao em eventos", () => {
  const [m] = medirPorTenant([t({ quantidade_aprovada: 50, quantidade_reprovada: 5 }), t()]);
  assertEquals(m.aprovado, 140);
  assertEquals(m.reprovado, 15);
  assertEquals(m.avaliado, 155);
  assertEquals(m.triagens, 2);
});

Deno.test("taxa e reprovado sobre aprovado mais reprovado", () => {
  const [m] = medirPorTenant([t({ quantidade_aprovada: 80, quantidade_reprovada: 20 })]);
  assertEquals(m.taxa, 20);
});

Deno.test("nao mistura tenants diferentes", () => {
  const medidos = medirPorTenant([
    t({ tenant_id: "a", quantidade_aprovada: 0, quantidade_reprovada: 30 }),
    t({ tenant_id: "b", quantidade_aprovada: 100, quantidade_reprovada: 0 }),
  ]);
  assertEquals(medidos.length, 2);
  assertEquals(medidos.find((m) => m.tenant_id === "a")?.taxa, 100);
  assertEquals(medidos.find((m) => m.tenant_id === "b")?.taxa, 0);
});

Deno.test("triagem sem peca avaliada nao entra (nada de taxa inventada)", () => {
  const medidos = medirPorTenant([t({ quantidade_aprovada: 0, quantidade_reprovada: 0 })]);
  assertEquals(medidos.length, 0);
});

Deno.test("quantidade nula conta como zero", () => {
  const [m] = medirPorTenant([
    t({ quantidade_aprovada: null, quantidade_reprovada: 5 }),
  ]);
  assertEquals(m.aprovado, 0);
  assertEquals(m.taxa, 100);
});

Deno.test("triagem com tenant nulo fica de fora (nasceria invisivel na RLS)", () => {
  const medidos = medirPorTenant([t({ tenant_id: "" })]);
  assertEquals(medidos.length, 0);
});

Deno.test("abaixo do limite padrao de 10% nao gera alerta", () => {
  const medidos = medirPorTenant([t({ quantidade_aprovada: 98, quantidade_reprovada: 2 })]);
  assertEquals(alertasDeQualidade(medidos).length, 0);
});

Deno.test("no limite exato gera alerta (>= e nao >)", () => {
  const medidos = medirPorTenant([t({ quantidade_aprovada: 90, quantidade_reprovada: 10 })]);
  assertEquals(alertasDeQualidade(medidos, TAXA_MINIMA_PADRAO).length, 1);
});

Deno.test("severidade vira critico so a partir de 30%", () => {
  const aviso = alertasDeQualidade(
    medirPorTenant([t({ quantidade_aprovada: 80, quantidade_reprovada: 20 })]),
  );
  assertEquals(aviso[0].severidade, "aviso");
  const critico = alertasDeQualidade(
    medirPorTenant([t({ quantidade_aprovada: 69, quantidade_reprovada: 31 })]),
  );
  assertEquals(critico[0].severidade, "critico");
  assertEquals(TAXA_CRITICA, 30);
});

Deno.test("o alerta leva a conta que o gerou no contexto", () => {
  const [a] = alertasDeQualidade(
    medirPorTenant([t({ tenant_id: "t9", quantidade_aprovada: 70, quantidade_reprovada: 30 })]),
  );
  assertEquals(a.tenant_id, "t9");
  assertEquals(a.dados_contexto.aprovado, 70);
  assertEquals(a.dados_contexto.reprovado, 30);
  assertEquals(a.dados_contexto.avaliado, 100);
  assertEquals(a.dados_contexto.fonte, "alert-quality");
  assertEquals(a.dados_contexto.triagens, 1);
});

Deno.test("taxa_minima configuravel muda quem entra", () => {
  const medidos = medirPorTenant([t({ quantidade_aprovada: 95, quantidade_reprovada: 5 })]);
  assertEquals(alertasDeQualidade(medidos, 10).length, 0);
  assertEquals(alertasDeQualidade(medidos, 3).length, 1);
});

Deno.test("mensagem cita reprovadas, avaliadas e a janela", () => {
  const [a] = alertasDeQualidade(
    medirPorTenant([t({ quantidade_aprovada: 80, quantidade_reprovada: 20 })]),
    10,
    30,
  );
  assertEquals(a.mensagem.includes("20 de 100"), true);
  assertEquals(a.mensagem.includes("últimos 30 dias"), true);
  assertEquals(a.mensagem.includes("Limite configurado: 10%"), true);
});
