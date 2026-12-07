import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CODIGOS, ErroPublico, erroInterno } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  // Backup é dump de tabelas operacionais: só admin (cron e chamada interna passam em
  // `exigirAdmin`). Antes bastava qualquer sessão logada.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // `recebimentos` nao existe (o recebimento real e `receivings`).
    const tables = ["posicoes_estoque", "eventos_triagem", "receivings", "lotes", "tarefas"];
    const backup: Record<string, unknown[]> = {};
    const falhas: string[] = [];

    for (const table of tables) {
      const { data, error } = await supabase.from(table).select("*").limit(50000);
      if (error) falhas.push(`${table}: ${error.message}`);
      backup[table] = data ?? [];
    }

    const backupData = {
      timestamp: new Date().toISOString(),
      tables: Object.keys(backup),
      counts: Object.fromEntries(Object.entries(backup).map(([k, v]) => [k, v.length])),
      data: backup,
    };

    // Salvar no storage
    const fileName = `backup_${new Date().toISOString().split("T")[0]}.json`;
    const { error: erroUpload } = await supabase.storage
      .from("backups")
      .upload(fileName, JSON.stringify(backupData), {
        contentType: "application/json",
        upsert: true,
      });
    if (erroUpload) throw erroUpload;

    if (falhas.length > 0) {
      // Backup parcial nao e backup: o job precisa falhar para alguem ver.
      // ErroPublico: a tela do admin precisa ler quais tabelas ficaram de fora.
      return erroInterno(
        req,
        new ErroPublico(
          "Backup parcial: o arquivo foi gravado, mas faltam tabelas (" + falhas.join("; ") + ")",
          500,
          CODIGOS.INTERNAL_ERROR,
        ),
        "backup-database",
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        fileName,
        tables: backupData.tables,
        counts: backupData.counts,
        falhas,
        timestamp: backupData.timestamp,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return erroInterno(
      req,
      error instanceof Error ? error.message : String(error),
      "backup-database",
    );
  }
});
