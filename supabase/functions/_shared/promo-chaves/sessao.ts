/**
 * `exigirColaboradorAtivo()` (E039) — porta única que recusa sessão de quem não
 * é mais colaborador.
 *
 * Hoje cada sistema decide sozinho se a pessoa ainda pode entrar, e nenhum
 * olha o DP: desligar alguém no DP não fecha porta nenhuma. Este módulo é a
 * regra, uma só, que todo sistema do ecossistema chama depois de ler o
 * colaborador do DP (pela leitura assinada ou pelo espelho local).
 *
 * Não fala com banco e não importa cliente: recebe a linha já lida. O chamador
 * traduz o `motivo` em 401/403 — sempre fail-closed, porque sem colaborador
 * identificado a resposta é "não".
 *
 * Valores de `status` lidos do enum real do DP (`status_colaborador`, medido em
 * 11/12/2026): ativo, ferias, afastado, desligado, pendente.
 *
 *   deno test --node-modules-dir=none edge/_shared/promo-chaves/sessao.test.ts
 */

/** Ainda é gente da casa: continua entrando. */
export const STATUS_QUE_ENTRAM = ['ativo', 'ferias', 'afastado'] as const;
/** `pendente` ainda não foi admitido; `desligado` não é mais colaborador. */
export const STATUS_QUE_NAO_ENTRAM = ['desligado', 'pendente'] as const;

export interface ColaboradorLido {
  dp_colaborador_id?: string | null;
  status?: string | null;
  data_desligamento?: string | null;
}

export type MotivoRecusa =
  | 'sem_colaborador'
  | 'sem_status'
  | 'status_desconhecido'
  | 'colaborador_desligado'
  | 'colaborador_pendente';

export type ResultadoSessao =
  | { ok: true; dpColaboradorId: string; status: string }
  | { ok: false; motivo: MotivoRecusa };

function desligamentoNoPassado(data: string | null | undefined, agoraMs: number): boolean {
  if (!data) return false;
  const quando = Date.parse(data.length === 10 ? `${data}T23:59:59Z` : data);
  return Number.isFinite(quando) && quando <= agoraMs;
}

/**
 * Aprova a sessão só com colaborador identificado, status conhecido que entra e
 * sem data de desligamento já vencida. Qualquer outra coisa recusa.
 */
export function exigirColaboradorAtivo(
  colaborador: ColaboradorLido | null | undefined,
  agoraMs: number = Date.now(),
): ResultadoSessao {
  const id = colaborador?.dp_colaborador_id;
  if (!id) return { ok: false, motivo: 'sem_colaborador' };

  const status = (colaborador?.status ?? '').trim().toLowerCase();
  if (!status) return { ok: false, motivo: 'sem_status' };
  if (status === 'desligado') return { ok: false, motivo: 'colaborador_desligado' };
  if (status === 'pendente') return { ok: false, motivo: 'colaborador_pendente' };
  if (!(STATUS_QUE_ENTRAM as readonly string[]).includes(status)) {
    // Status novo no DP que este kit ainda não conhece: fail-closed.
    return { ok: false, motivo: 'status_desconhecido' };
  }
  if (desligamentoNoPassado(colaborador?.data_desligamento, agoraMs)) {
    // Data de saída já venceu e o status não acompanhou: vale a data.
    return { ok: false, motivo: 'colaborador_desligado' };
  }
  return { ok: true, dpColaboradorId: id, status };
}
