import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao, usuarioDaSessao, veioDoInterno } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
/**
 * Registra numero de serie de equipamento/ativo no estoque.
 *
 * `numero_serial` e UNIQUE global (serial_numbers_numero_serial_key); a
 * violacao (23505) vira 409 CONFLICT, nao 500. `lote_id`/`produto_id` sao
 * conferidos antes: serial apontando para produto inexistente e dado quebrado.
 */
const SerialSchema = z.object({
  numero_serial: z.string().trim().min(1).max(120),
  produto_id: z.string().uuid().optional(),
  lote_id: z.string().uuid().optional(),
  posicao_id: z.string().uuid().optional(),
  status: z.enum(["disponivel", "reservado", "vendido", "bloqueado", "descartado"]).optional(),
  lote: z.array(z.object({ numero_serial: z.string().trim().min(1).max(120) })).max(200).optional(),
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, SerialSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    if (dados.lote) {
      const unicos = [...new Set(dados.lote.map((s) => s.numero_serial))];
      const { data, error } = await supabase
        .from("serial_numbers")
        .upsert(
          unicos.map((numero_serial) => ({
            numero_serial,
            produto_id: dados.produto_id ?? null,
            lote_id: dados.lote_id ?? null,
            status: dados.status ?? "disponivel",
          })),
          { onConflict: "numero_serial", ignoreDuplicates: true },
        )
        .select("id, numero_serial");
      if (error) throw error;
      return new Response(
        JSON.stringify({
          success: true,
          function: "register-serial",
          registrados: unicos.length,
          novos: data?.length ?? 0,
          ja_existentes: unicos.length - (data?.length ?? 0),
          seriais: data ?? [],
        }),
        { headers: cabecalhos },
      );
    }

    if (dados.produto_id) {
      const { data: produto } = await supabase.from("produtos").select("id").eq("id", dados.produto_id).maybeSingle();
      if (!produto) return erro(req, 404, CODIGOS.NOT_FOUND, "produto informado nao existe");
    }

    const { data, error } = await supabase
      .from("serial_numbers")
      .insert({
        numero_serial: dados.numero_serial,
        produto_id: dados.produto_id ?? null,
        lote_id: dados.lote_id ?? null,
        posicao_id: dados.posicao_id ?? null,
        status: dados.status ?? "disponivel",
      })
      .select("id, numero_serial, status, produto_id, lote_id, posicao_id")
      .single();
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        return erro(req, 409, CODIGOS.CONFLICT, `serial '${dados.numero_serial}' ja registrado`);
      }
      throw error;
    }

    return new Response(
      JSON.stringify({ success: true, function: "register-serial", registro: data }),
      { status: 201, headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "register-serial");
  }
});
