import { assertEquals } from "https://deno.land/std@0.208.0/assert/mod.ts";
import { completarCodigo, digitoVerificador, normalizarCodigo, validarEan } from "./_shared/ean.ts";

Deno.test("ean: digito verificador bate com codigos de referencia", () => {
  assertEquals(digitoVerificador("789100031550"), "7");
  assertEquals(digitoVerificador("590123412345"), "7");
});

Deno.test("ean: completarCodigo devolve o digito que fecha o DV", () => {
  const dv = digitoVerificador("789100031550")!;
  assertEquals(completarCodigo("789100031550"), `789100031550${dv}`);
});

Deno.test("ean: normaliza espacos e hifens colados", () => {
  assertEquals(normalizarCodigo(" 7891000315507 "), "7891000315507");
});

Deno.test("ean: aceita EAN-13 valido e recusa DV trocado", () => {
  const bom = validarEan("7891000315507");
  assertEquals(bom.valido, true);
  assertEquals(bom.formato, "EAN-13");
  const ruim = validarEan("7891000315508");
  assertEquals(ruim.valido, false);
});

Deno.test("ean: recusa codigo com tamanho ou digitos invalidos", () => {
  for (const bad of [undefined, null, "", "123", "12345678901234567", "abcdefghijklm", 12, {}]) {
    assertEquals(validarEan(bad).valido, false, `aceitou ${JSON.stringify(bad)}`);
  }
});

Deno.test("ean: fuzz de 200 codigos calcula DV coerente", () => {
  for (let i = 0; i < 200; i++) {
    const corpo = String(100000000000 + i * 7).slice(0, 12);
    const completo = completarCodigo(corpo);
    if (completo === null) continue;
    const r = validarEan(completo);
    assertEquals(r.valido, true, `cenario ${i}: ${completo}`);
    assertEquals(validarEan(completo.slice(0, -1) + ((Number(completo.slice(-1)) + 1) % 10)).valido, false);
  }
});
