// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const bucket = (formData.get("bucket") as string) || "uploads";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const results = [];
    for (const file of files) {
      const path = `${Date.now()}-${file.name}`;
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { contentType: file.type });
      if (!error) {
        const {
          data: { publicUrl },
        } = supabase.storage.from(bucket).getPublicUrl(path);
        results.push({ path: data.path, url: publicUrl, name: file.name });
      }
    }
    return new Response(JSON.stringify({ uploaded: results.length, files: results }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
