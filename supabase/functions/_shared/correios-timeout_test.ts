import { assert } from "https://deno.land/std@0.203.0/assert/mod.ts";

// F279: os fetch do cliente Correios passavam sem deadline e um Correios degradado prendia a
// edge ate o limite da plataforma. A guarda aqui e estatica de proposito: o contrato e que TODA
// chamada de rede do arquivo carregue `signal`.
Deno.test("todo fetch do cliente Correios carrega AbortSignal", () => {
  const fonte = Deno.readTextFileSync(
    new URL("./correios.ts", import.meta.url),
  );
  const chamadas = fonte.match(/await fetch\(/g) ?? [];
  assert(chamadas.length >= 2, `esperava 2 chamadas de fetch, achei ${chamadas.length}`);
  const comSinal = fonte.match(/signal: sinalDeTimeout\(\)/g) ?? [];
  assert(
    comSinal.length === chamadas.length,
    `fetch sem timeout: ${chamadas.length} chamadas, ${comSinal.length} com sinal`,
  );
});
