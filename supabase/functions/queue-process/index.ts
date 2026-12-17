// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { GenericPayloadSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, naoImplementado } from "../_shared/envelope.ts";

/**
 * Worker da fila `job_queue` — NÃO CONSTRUÍDO (e não publicado).
 *
 * Antes fabricava o resultado de cada job e o marcava `completed`: `send_email` respondia
 * `{ sent: true }` sem enviar nada, `generate_report` devolvia um UUID sem gerar relatório,
 * `sync_inventory` inventava `synced_items` com número aleatório e qualquer outro tipo caía no
 * `default` com `{ processed: true }`. Nenhum dos quatro tinha executor real, então publicar assim
 * criaria perda de trabalho silenciosa: a fila esvaziava, o job constava concluído e o trabalho
 * nunca acontecia — pior que uma fila parada, porque ninguém reprocessa o que está `completed`.
 *
 * Medido em 02/12/2026: a função não está deployada (`inventario/estado/banco.json`,
 * `edge_functions.no_repo_sem_deploy`) e `job_queue` tem 0 linhas em produção, então não houve
 * incidente — a dívida era latente.
 *
 * Mesmo padrão de `auth-session-list`/`auth-session-revoke`: 501 pelo envelope em vez de resposta
 * inventada. A fila NÃO é consumida aqui: nenhum job sai de `pending`, nada vira `processing`,
 * `completed` ou `failed`, e nenhuma tentativa é queimada. Quando houver executor de verdade por
 * `job_type`, ele entra aqui e só então o job pode mudar de status.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  try {
    const corpo = await corpoValidado(req, GenericPayloadSchema);
    if (!corpo.ok) return corpo.resposta;

    return naoImplementado(
      req,
      "O processamento da fila ainda não foi construído. Nenhum job foi lido, alterado ou concluído por esta chamada.",
      "nenhum job_type tem executor real (send_email, generate_report e sync_inventory devolviam resultado fabricado); construir um executor por tipo antes de mover job de pending",
    );
  } catch (error) {
    return erroInterno(req, error, "queue-process");
  }
});
