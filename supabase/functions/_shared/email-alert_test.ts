import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { EmailAlertSchema } from "./schemas.ts";
import { parseBody } from "./http.ts";

const req = (corpo: unknown) =>
  new Request("https://exemplo/functions/v1/send-email-alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });

Deno.test("EmailAlertSchema aceita o corpo do cron de relatorios", () => {
  const r = EmailAlertSchema.safeParse({
    to: ["a@b.com", "c@d.com"],
    subject: "[ESTOKI] Relatorio de estoque",
    html: "<h2>ok</h2>",
    tipo: "relatorio_agendado",
  });
  assert(r.success);
  assertEquals(r.data.to, ["a@b.com", "c@d.com"]);
});

Deno.test("EmailAlertSchema aceita corpo minimo do alerta de divergencia", () => {
  const r = EmailAlertSchema.safeParse({ to: "fornecedor@x.com", tipo: "divergencia_fornecedor" });
  assert(r.success);
});

Deno.test("EmailAlertSchema recusa campo fora do contrato", () => {
  const r = EmailAlertSchema.safeParse({ html: "<p>x</p>", reportType: "estoque" });
  assertEquals(r.success, false);
});

Deno.test("EmailAlertSchema recusa tipo desconhecido e e-mail invalido", () => {
  assertEquals(EmailAlertSchema.safeParse({ tipo: "outro" }).success, false);
  assertEquals(EmailAlertSchema.safeParse({ to: "nao-e-email" }).success, false);
  assertEquals(EmailAlertSchema.safeParse({ to: [] }).success, false);
});

Deno.test("EmailAlertSchema recusa assunto vazio ou acima de 200", () => {
  assertEquals(EmailAlertSchema.safeParse({ subject: "   " }).success, false);
  assertEquals(EmailAlertSchema.safeParse({ subject: "a".repeat(201) }).success, false);
  assertEquals(EmailAlertSchema.safeParse({ subject: "a".repeat(200) }).success, true);
});

Deno.test("parseBody devolve VALIDATION_ERROR com fieldErrors em vez de 400 solto", async () => {
  const r = await parseBody(req({ to: "nao-e-email" }), EmailAlertSchema);
  assertEquals(r.ok, false);
  if (!r.ok) {
    assertEquals(r.resposta.status, 422);
    const corpo = await r.resposta.json();
    assertEquals(corpo.code, "VALIDATION_ERROR");
    assertEquals(corpo.success, false);
    assert(corpo.details.to.length > 0);
  }
});
