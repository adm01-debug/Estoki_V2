// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import { PixGenerateSchema, validateInput } from "../_shared/schemas.ts";
import { semValidacao } from "../_shared/envelope.ts";

function generatePixPayload(
  pixKey: string,
  amount: number,
  merchantName: string,
  description: string,
  txId: string,
): string {
  const formatField = (id: string, value: string) =>
    `${id}${String(value.length).padStart(2, "0")}${value}`;

  let payload = "";
  payload += formatField("00", "01"); // Payload Format Indicator
  payload += formatField("26", formatField("00", "br.gov.bcb.pix") + formatField("01", pixKey));
  payload += formatField("52", "0000"); // Merchant Category Code
  payload += formatField("53", "986"); // Transaction Currency (BRL)
  payload += formatField("54", amount.toFixed(2)); // Transaction Amount
  payload += formatField("58", "BR"); // Country Code
  payload += formatField("59", merchantName.substring(0, 25)); // Merchant Name
  payload += formatField("60", "SAO PAULO"); // Merchant City
  payload += formatField("62", formatField("05", txId.substring(0, 25))); // Additional Data Field

  // CRC16-CCITT placeholder
  payload += "6304";

  // Calculate CRC16
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
    }
  }
  crc &= 0xffff;

  return payload.replace("6304", "6304" + crc.toString(16).toUpperCase().padStart(4, "0"));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const rl = rateLimit(req, { key: "pix-generate", ...RateLimitPresets.pix });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const body = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof PixGenerateSchema>>(PixGenerateSchema, body);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const data = v.data;

    const txId = crypto.randomUUID().replace(/-/g, "").substring(0, 25);
    const pixKey = Deno.env.get("PIX_KEY") || "estoki@empresa.com.br";
    const merchantName = Deno.env.get("MERCHANT_NAME") || "ESTOKI WMS";

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + (data.expiration_minutes || 60));

    const payload = generatePixPayload(
      pixKey,
      data.amount,
      merchantName,
      data.description || "Pagamento",
      txId,
    );

    const { data: pix, error } = await supabase
      .from("pagamentos")
      .insert({
        metodo: "pix",
        referencia_externa: txId,
        valor: data.amount,
        descricao: data.description ?? "Pagamento",
        pagador_nome: data.payer_name,
        codigo_pagamento: payload,
        vencimento: expiresAt.toISOString(),
        status: "pendente",
        dados: { tx_id: txId, chave_pix: pixKey },
      })
      .select()
      .single();

    if (error) throw error;

    return new Response(
      JSON.stringify({
        success: true,
        pix: {
          ...pix,
          qr_code_url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${
            encodeURIComponent(payload)
          }`,
          copy_paste: payload,
        },
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});
