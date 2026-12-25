// F329 — as integration-* liam `__raw` (corpo cru) depois de "validar" com o Zod. Aqui fica provado
<<<<<<< HEAD

// que o payload validado (`__v.data`) carrega os campos que o codigo usa; se um campo sai do schema,

// o teste quebra antes de a chamada externa receber `undefined`.

import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

=======
// que o payload validado (`__v.data`) carrega os campos que o codigo usa; se um campo sai do schema,
// o teste quebra antes de a chamada externa receber `undefined`.
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
>>>>>>> aa8f977ff (fix(integracoes): payload validado vale de fato nas integration-* e no WebAuthn (F329))
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { IntegrationActionSchema, validateInput } from "../_shared/schemas.ts";

const TIPADO = "IntegrationActionSchema tipado";

function validar(corpo: unknown) {
<<<<<<< HEAD

  return validateInput<z.infer<typeof IntegrationActionSchema>>(IntegrationActionSchema, corpo);

}

Deno.test(`${TIPADO}: credenciais do Mercado Livre sobrevivem a validacao`, () => {

  const v = validar({

    action: "list_orders",

    credentials: { access_token: "APP_USR-1", user_id: "123456" },

    data: { limit: 10 },

  });

  if (!v.success) throw new Error("payload valido foi recusado");

  assertEquals(v.data.credentials?.access_token, "APP_USR-1");

  assertEquals(v.data.credentials?.user_id, "123456");

  assertEquals(v.data.data?.limit, 10);

});

Deno.test(`${TIPADO}: credencial do Rappi (api_key) nao e descartada pelo schema`, () => {

  const v = validar({ action: "get_stores", credentials: { api_key: "rappi-key" } });

  if (!v.success) throw new Error("payload valido foi recusado");

  assertEquals(v.data.credentials?.api_key, "rappi-key");

});

Deno.test(`${TIPADO}: update_stock do SAP passa com item_code, warehouse e quantity`, () => {

  const v = validar({

    action: "update_stock",

    config: { base_url: "https://sap.exemplo.com" },

    data: { item_code: "IT-1", warehouse: "01", quantity: -3 },

  });

  if (!v.success) throw new Error("payload valido foi recusado");

  assertEquals(v.data.data?.quantity, -3);

  assertEquals(v.data.config?.base_url, "https://sap.exemplo.com");

});

=======
  return validateInput<z.infer<typeof IntegrationActionSchema>>(IntegrationActionSchema, corpo);
}

Deno.test(`${TIPADO}: credenciais do Mercado Livre sobrevivem a validacao`, () => {
  const v = validar({
    action: "list_orders",
    credentials: { access_token: "APP_USR-1", user_id: "123456" },
    data: { limit: 10 },
  });
  if (!v.success) throw new Error("payload valido foi recusado");
  assertEquals(v.data.credentials?.access_token, "APP_USR-1");
  assertEquals(v.data.credentials?.user_id, "123456");
  assertEquals(v.data.data?.limit, 10);
});

Deno.test(`${TIPADO}: credencial do Rappi (api_key) nao e descartada pelo schema`, () => {
  const v = validar({ action: "get_stores", credentials: { api_key: "rappi-key" } });
  if (!v.success) throw new Error("payload valido foi recusado");
  assertEquals(v.data.credentials?.api_key, "rappi-key");
});

Deno.test(`${TIPADO}: update_stock do SAP passa com item_code, warehouse e quantity`, () => {
  const v = validar({
    action: "update_stock",
    config: { base_url: "https://sap.exemplo.com" },
    data: { item_code: "IT-1", warehouse: "01", quantity: -3 },
  });
  if (!v.success) throw new Error("payload valido foi recusado");
  assertEquals(v.data.data?.quantity, -3);
  assertEquals(v.data.config?.base_url, "https://sap.exemplo.com");
});

Deno.test(`${TIPADO}: access_token vazio e recusado em vez de virar "Bearer "`, () => {
  const v = validar({ action: "get_user", credentials: { access_token: "" } });
  assertEquals(v.success, false);
});
>>>>>>> aa8f977ff (fix(integracoes): payload validado vale de fato nas integration-* e no WebAuthn (F329))
