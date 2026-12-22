import { assertEquals } from "jsr:@std/assert@1";

import { soDigitos, validarCep, validarCnpj, validarCpf, validarEmail, validarTelefone } from "./documentos.ts";

Deno.test("cpf valido passa e normaliza para digitos", () => {
  const r = validarCpf("529.982.247-25");
  assertEquals(r.valido, true);
  assertEquals(r.normalizado, "52998224725");
});

Deno.test("cpf com digito verificador errado e recusado", () => {
  const r = validarCpf("529.982.247-26");
  assertEquals(r.valido, false);
  assertEquals(r.valido === false && r.motivo, "digito_verificador_invalido");
});

Deno.test("cpf com todos os digitos iguais e recusado", () => {
  assertEquals(validarCpf("111.111.111-11").valido, false);
});

Deno.test("cpf com tamanho errado e recusado", () => {
  assertEquals(validarCpf("123.456.789").valido, false);
});

Deno.test("cnpj valido passa", () => {
  const r = validarCnpj("11.222.333/0001-81");
  assertEquals(r.valido, true);
  assertEquals(r.normalizado, "11222333000181");
});

Deno.test("cnpj com digito errado e recusado", () => {
  assertEquals(validarCnpj("11.222.333/0001-82").valido, false);
});

Deno.test("cep valido e cep zero", () => {
  assertEquals(validarCep("01310-100").valido, true);
  assertEquals(validarCep("01310-100").normalizado, "01310100");
  assertEquals(validarCep("00000-000").valido, false);
});

Deno.test("email valido e invalido", () => {
  assertEquals(validarEmail("  Fulano@Estoki.COM.br ").valido, true);
  assertEquals(validarEmail("Fulano@Estoki.COM.br").normalizado, "fulano@estoki.com.br");
  assertEquals(validarEmail("sem-arroba.com").valido, false);
  assertEquals(validarEmail("a@b").valido, false);
});

Deno.test("telefone aceita fixo 10 e celular 11 digitos", () => {
  assertEquals(validarTelefone("(11) 3456-7890").valido, true);
  assertEquals(validarTelefone("(11) 91234-5678").valido, true);
  assertEquals(validarTelefone("1234").valido, false);
});

Deno.test("telefone com nono digito zero e recusado", () => {
  const r = validarTelefone("(11) 01234-5678");
  assertEquals(r.valido, false);
  assertEquals(r.valido === false && r.motivo, "celular_sem_nono_digito");
});

Deno.test("soDigitos limpa mascara", () => {
  assertEquals(soDigitos("(11) 91234-5678"), "11912345678");
  assertEquals(soDigitos(null), "");
});
