import { assertEquals } from "std/assert";

import { enviarSms, enviarWhatsapp, telefoneInternacional } from "./canais.ts";

const TWILIO: Record<string, string> = {
  TWILIO_ACCOUNT_SID: "AC1",
  TWILIO_AUTH_TOKEN: "t",
  TWILIO_PHONE_NUMBER: "+15550001111",
};
const META: Record<string, string> = { WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_ID: "99" };

/** Troca o `fetch` por um que só anota a chamada. */
async function comFetch<T>(resposta: () => Response, fn: (chamadas: Request[]) => Promise<T>) {
  const original = globalThis.fetch;
  const chamadas: Request[] = [];
  globalThis.fetch = (entrada: string | URL | Request, init?: RequestInit) => {
    chamadas.push(new Request(entrada, init));
    return Promise.resolve(resposta());
  };
  try {
    return await fn(chamadas);
  } finally {
    globalThis.fetch = original;
  }
}

Deno.test("telefone: aceita número brasileiro com e sem +55", () => {
  assertEquals(telefoneInternacional("(11) 98888-7777"), "5511988887777");
  assertEquals(telefoneInternacional("+55 11 98888-7777"), "5511988887777");
  assertEquals(telefoneInternacional("(55) 98888-7777"), "5555988887777");
  assertEquals(telefoneInternacional("123"), null);
  assertEquals(telefoneInternacional(undefined), null);
});

Deno.test("canais: sem provedor ou sem telefone nada sai", async () => {
  await comFetch(() => Response.json({}), async (chamadas) => {
    const m = { telefone: "11988887777", texto: "oi" };
    assertEquals((await enviarSms(m, () => undefined)).estado, "nao_configurado");
    assertEquals((await enviarWhatsapp(m, () => undefined)).estado, "nao_configurado");
    assertEquals((await enviarSms({ texto: "oi" }, (n) => TWILIO[n])).estado, "sem_telefone");
    assertEquals(chamadas.length, 0);
  });
});

Deno.test("sms: manda para o Twilio e devolve o id", async () => {
  await comFetch(() => Response.json({ sid: "SM1" }), async (chamadas) => {
    const r = await enviarSms({ telefone: "11988887777", texto: "Chegou" }, (n) => TWILIO[n]);
    assertEquals(r, { estado: "enviado", provedor_id: "SM1" });
    const corpo = new URLSearchParams(await chamadas[0].text());
    assertEquals([corpo.get("To"), corpo.get("Body")], ["+5511988887777", "Chegou"]);
  });
});

Deno.test("whatsapp: usa o modelo aprovado quando informado, texto quando não", async () => {
  await comFetch(() => Response.json({ messages: [{ id: "w1" }] }), async (chamadas) => {
    const m = { telefone: "11988887777", texto: "Chegou" };
    assertEquals(await enviarWhatsapp({ ...m, modelo: "aviso" }, (n) => META[n]), {
      estado: "enviado",
      provedor_id: "w1",
    });
    await enviarWhatsapp(m, (n) => META[n]);
    const [comModelo, comTexto] = await Promise.all(chamadas.map((c) => c.json()));
    assertEquals([comModelo.type, comModelo.template.name], ["template", "aviso"]);
    assertEquals([comTexto.type, comTexto.text.body], ["text", "Chegou"]);
  });
});

Deno.test("canais: recusa do provedor vira falha, não envio", async () => {
  await comFetch(() => new Response("numero invalido", { status: 400 }), async () => {
    const r = await enviarSms({ telefone: "11988887777", texto: "x" }, (n) => TWILIO[n]);
    assertEquals(r, { estado: "falhou", provedor_id: null });
  });
});
