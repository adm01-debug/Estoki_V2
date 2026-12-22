import { assertEquals } from "jsr:@std/assert@1";
import { completarCodigo, digitoVerificador, normalizarCodigo, validarEan } from "./ean.ts";

Deno.test("EAN-13 com DV correto e aceito", () => {
  const r = validarEan("7891000315507");
  assertEquals(r.valido, true);
  if (r.valido) assertEquals(r.formato, "EAN-13");
});

Deno.test("EAN-13 com DV errado e recusado", () => {
  const r = validarEan("7891000315508");
  assertEquals(r.valido, false);
  if (!r.valido) assertEquals(r.motivo, "digito_verificador_invalido");
});

Deno.test("EAN-8 valido", () => {
  assertEquals(digitoVerificador("9638507"), "4");
  assertEquals(validarEan("96385074").valido, true);
});

Deno.test("UPC-A valido", () => {
  assertEquals(validarEan("036000291452").valido, true);
});

Deno.test("GTIN-14 valido", () => {
  assertEquals(validarEan("17891000315504").valido, true);
});

Deno.test("tamanho fora da faixa e recusado", () => {
  const r = validarEan("123456");
  assertEquals(r.valido, false);
  if (!r.valido) assertEquals(r.motivo, "tamanho_invalido");
});

Deno.test("caracteres nao numericos sao recusados", () => {
  const r = validarEan("78910AB315507");
  assertEquals(r.valido, false);
  if (!r.valido) assertEquals(r.motivo, "caracteres_nao_numericos");
});

Deno.test("espacos e hifens sao ignorados", () => {
  assertEquals(normalizarCodigo(" 789 1000-315507 "), "7891000315507");
  assertEquals(validarEan(" 789 1000-315507 ").valido, true);
});

Deno.test("completarCodigo acrescenta o DV", () => {
  assertEquals(completarCodigo("789100031550"), "7891000315507");
  assertEquals(completarCodigo("abc"), null);
});
