/**
 * Bateria 422: campo ausente, tipo incorreto e valor vazio, sobre TODO schema exportado.
 *
 * Por que existe: o envelope ja garantia o FORMATO da recusa (`code`, `error`, `details`), e o
 * `contrato_universal_test.ts` garante que toda funcao responde nesse formato. Faltava a terceira
 * pergunta, que e a que o front depende: quando o payload esta errado, `details` NOMEIA o campo
 * errado? Um schema que recuse sem dizer qual campo caiu produz um 422 correto e inutil -- a tela
 * mostra "Payload inválido" e nenhum campo marcado em vermelho.
 *
 * O teste e dirigido por tabela, gerada do proprio `schemas.ts`: cada schema de objeto exportado
 * entra sozinho, sem lista escrita a mao, entao schema novo e coberto no commit em que nasce.
 *
 * Os tres casos, para cada campo:
 *   AUSENTE  -- objeto vazio: todo campo obrigatorio precisa aparecer em `details`;
 *   TIPO     -- valor de tipo errado no campo: o campo precisa aparecer em `details`;
 *   VAZIO    -- string "" em campo que exige conteudo: o campo precisa aparecer em `details`.
 *
 * E o fecho: a recusa, passada por `semValidacao`, tem de sair 422 VALIDATION_ERROR com
 * `details` no formato campo -> lista de mensagens -- o mesmo que `src/lib/edge/invoke.ts` le para
 * marcar o campo no formulario.
 */
import { assert, assertEquals } from "std/assert";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { CODIGOS, semValidacao } from "../envelope.ts";
import * as schemas from "../schemas.ts";

/** Requisicao de mentira: `semValidacao` so le URL e headers para CORS e request-id. */
function req(): Request {
  return new Request("http://contrato.local/functions/v1/alvo", {
    method: "POST",
    headers: { origin: "https://contrato.teste", "content-type": "application/json" },
  });
}

/**
 * Desembrulha `.refine()`/`.transform()` (ZodEffects) e `.default()` ate achar o objeto, para o
 * schema com refinamento nao escapar da bateria -- varios de `schemas.ts` tem um.
 */
// deno-lint-ignore no-explicit-any
function comoObjeto(valor: any): z.ZodObject<z.ZodRawShape> | null {
  let atual = valor;
  for (let volta = 0; volta < 6 && atual; volta++) {
    const nome = atual?._def?.typeName;
    if (nome === "ZodObject") return atual as z.ZodObject<z.ZodRawShape>;
    if (nome === "ZodEffects") atual = atual._def.schema;
    else if (nome === "ZodDefault" || nome === "ZodOptional" || nome === "ZodNullable") {
      atual = atual._def.innerType;
    } else if (nome === "ZodUnion" || nome === "ZodDiscriminatedUnion") return null;
    else return null;
  }
  return null;
}

interface SchemaSobTeste {
  readonly nome: string;
  readonly objeto: z.ZodObject<z.ZodRawShape>;
  /** O schema como exportado, com refinamentos: e ele que a funcao usa de verdade. */
  // deno-lint-ignore no-explicit-any
  readonly original: any;
}

function schemasExportados(): SchemaSobTeste[] {
  const out: SchemaSobTeste[] = [];
  for (const [nome, valor] of Object.entries(schemas)) {
    if (!nome.endsWith("Schema")) continue;
    const objeto = comoObjeto(valor);
    if (objeto) out.push({ nome, objeto, original: valor });
  }
  return out.sort((a, b) => a.nome.localeCompare(b.nome));
}

/** Campos que o schema recusa quando ausentes (obrigatorios de verdade, ja contando default). */
function obrigatorios(objeto: z.ZodObject<z.ZodRawShape>): string[] {
  return Object.entries(objeto.shape)
    .filter(([, campo]) => !(campo as z.ZodTypeAny).safeParse(undefined).success)
    .map(([nome]) => nome);
}

/** Valor de tipo errado para um campo: se ele aceita string, mandamos numero, e vice-versa. */
function valorDeTipoErrado(campo: z.ZodTypeAny): unknown | null {
  const candidatos: unknown[] = [123456789, "texto-de-tipo-errado", true, [], { a: 1 }];
  for (const candidato of candidatos) {
    if (!campo.safeParse(candidato).success) return candidato;
  }
  // Campo que aceita qualquer coisa (z.unknown/z.any): nao da para errar o tipo.
  return null;
}

/** `true` quando o campo e string e recusa "" (tem `min(1)`, `email`, `uuid`, `regex`...). */
function recusaStringVazia(campo: z.ZodTypeAny): boolean {
  return campo.safeParse("").success === false && campo.safeParse("x").success === true;
}

const TABELA = schemasExportados();

Deno.test("bateria 422: a tabela cobre os schemas de objeto de _shared/schemas.ts", () => {
  assert(
    TABELA.length > 100,
    `so ${TABELA.length} schemas de objeto na tabela -- a varredura de schemas.ts quebrou?`,
  );
  console.log(`[contrato-422] ${TABELA.length} schemas de objeto sob teste`);
});

Deno.test("bateria 422: CAMPO AUSENTE -- objeto vazio nomeia todo campo obrigatorio", () => {
  const falhas: string[] = [];
  let conferidos = 0;

  for (const { nome, objeto, original } of TABELA) {
    const exigidos = obrigatorios(objeto);
    if (!exigidos.length) continue; // Schema todo opcional: `{}` e payload valido, nao ha o que exigir.
    const parsed = original.safeParse({});
    if (parsed.success) {
      falhas.push(`${nome}: aceita objeto vazio mesmo exigindo ${exigidos.join(", ")}`);
      continue;
    }
    const campos = Object.keys(parsed.error.flatten().fieldErrors);
    for (const campo of exigidos) {
      conferidos++;
      if (!campos.includes(campo)) {
        falhas.push(
          `${nome}: campo obrigatorio "${campo}" ausente nao aparece em details ` +
            `(details trouxe: ${campos.join(", ") || "nada"})`,
        );
      }
    }
  }

  console.log(`[contrato-422] campo ausente: ${conferidos} campos obrigatorios conferidos`);
  assertEquals(falhas, [], `campo obrigatorio nao nomeado:\n  - ${falhas.join("\n  - ")}`);
});

Deno.test("bateria 422: TIPO INCORRETO -- o campo errado aparece em details", () => {
  const falhas: string[] = [];
  let conferidos = 0;

  for (const { nome, objeto, original } of TABELA) {
    for (const [campo, def] of Object.entries(objeto.shape)) {
      const errado = valorDeTipoErrado(def as z.ZodTypeAny);
      if (errado === null) continue; // campo que aceita qualquer tipo
      const parsed = original.safeParse({ [campo]: errado });
      if (parsed.success) {
        falhas.push(`${nome}.${campo}: aceita ${JSON.stringify(errado)}, de tipo errado`);
        continue;
      }
      conferidos++;
      const campos = Object.keys(parsed.error.flatten().fieldErrors);
      if (!campos.includes(campo)) {
        falhas.push(
          `${nome}.${campo}: tipo errado recusado sem nomear o campo ` +
            `(details trouxe: ${campos.join(", ") || "nada"})`,
        );
      }
    }
  }

  console.log(`[contrato-422] tipo incorreto: ${conferidos} campos conferidos`);
  assertEquals(falhas, [], `tipo errado sem campo em details:\n  - ${falhas.join("\n  - ")}`);
});

Deno.test("bateria 422: VALOR VAZIO -- string vazia em campo que exige conteudo", () => {
  const falhas: string[] = [];
  let conferidos = 0;

  for (const { nome, objeto, original } of TABELA) {
    for (const [campo, def] of Object.entries(objeto.shape)) {
      if (!recusaStringVazia(def as z.ZodTypeAny)) continue;
      const parsed = original.safeParse({ [campo]: "" });
      if (parsed.success) {
        falhas.push(`${nome}.${campo}: aceita string vazia`);
        continue;
      }
      conferidos++;
      const campos = Object.keys(parsed.error.flatten().fieldErrors);
      if (!campos.includes(campo)) {
        falhas.push(
          `${nome}.${campo}: string vazia recusada sem nomear o campo ` +
            `(details trouxe: ${campos.join(", ") || "nada"})`,
        );
      }
    }
  }

  console.log(`[contrato-422] valor vazio: ${conferidos} campos conferidos`);
  assertEquals(falhas, [], `string vazia sem campo em details:\n  - ${falhas.join("\n  - ")}`);
});

Deno.test("bateria 422: toda recusa vira o MESMO envelope 422 com details por campo", async () => {
  const falhas: string[] = [];
  let conferidos = 0;

  for (const { nome, objeto, original } of TABELA) {
    if (!obrigatorios(objeto).length) continue;
    const parsed = original.safeParse({});
    if (parsed.success) continue; // ja reportado no caso CAMPO AUSENTE
    const resposta = semValidacao(req(), parsed.error.flatten().fieldErrors);
    const corpo = await resposta.json() as Record<string, unknown>;
    conferidos++;

    if (resposta.status !== 422) falhas.push(`${nome}: status ${resposta.status}, esperava 422`);
    if (corpo.success !== false) falhas.push(`${nome}: sem "success: false"`);
    if (corpo.code !== CODIGOS.VALIDATION_ERROR) {
      falhas.push(`${nome}: code ${JSON.stringify(corpo.code)}, esperava VALIDATION_ERROR`);
    }
    if (typeof corpo.error !== "string" || !corpo.error.trim()) {
      falhas.push(`${nome}: sem mensagem em "error"`);
    }
    if (!resposta.headers.get("x-request-id")) falhas.push(`${nome}: sem x-request-id`);

    const details = corpo.details as Record<string, unknown> | undefined;
    if (!details || !Object.keys(details).length) {
      falhas.push(`${nome}: 422 sem details -- o front nao tem campo para marcar`);
    } else {
      for (const [campo, mensagens] of Object.entries(details)) {
        if (!Array.isArray(mensagens) || !mensagens.length) {
          falhas.push(`${nome}: details["${campo}"] nao e lista de mensagens`);
        } else if (mensagens.some((m) => typeof m !== "string" || !m.trim())) {
          falhas.push(`${nome}: details["${campo}"] tem mensagem vazia ou nao textual`);
        }
      }
    }
  }

  console.log(`[contrato-422] envelope: ${conferidos} recusas conferidas de ponta a ponta`);
  assertEquals(falhas, [], `envelope 422 inconsistente:\n  - ${falhas.join("\n  - ")}`);
});
