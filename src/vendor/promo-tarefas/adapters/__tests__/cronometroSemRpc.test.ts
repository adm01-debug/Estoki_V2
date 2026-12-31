import { describe, it, expect, vi } from 'vitest';
import type { ClienteSupabase } from '../supabaseConversationTasks';
import { criarPainelTarefas } from '../supabaseTarefasPainel';

/**
 * Em produção o RPC `tarefas_cronometro` não existe (a versão que o criou, do kit 0.23.1,
 * lê `tarefas_kit`; o painel desta tela grava em `tarefas`). O cronômetro não pode parar:
 * cai na coluna da própria linha, com as mesmas regras da função de banco.
 */
function clienteDeCronometro(
  linha: { tempo_gasto_minutos: number | null; cronometro_iniciado_em: string | null },
  opcoes: { comRpc?: boolean; erroRpc?: { code?: string; message: string; hint?: string } } = {},
) {
  const gravacoes: Array<Record<string, unknown>> = [];
  const builder: Record<string, unknown> = {};
  for (const nome of ['select', 'eq', 'single']) builder[nome] = () => builder;
  builder.update = (mudanca: Record<string, unknown>) => {
    gravacoes.push(mudanca);
    return builder;
  };
  (builder as { then: (fn: (r: unknown) => void) => void }).then = (fn) => fn({ data: linha, error: null });
  const cliente: ClienteSupabase = { from: vi.fn(() => builder), channel: vi.fn(), removeChannel: vi.fn() };
  const rpc = vi.fn(async (_fn: string) => ({ data: null, error: opcoes.erroRpc ?? null }));
  if (opcoes.comRpc !== false) cliente.rpc = rpc;
  return { cliente, gravacoes, rpc };
}

describe('cronômetro sem a função de banco', () => {
  it('iniciar grava o instante agora quando o relógio estava parado', async () => {
    const { cliente, gravacoes } = clienteDeCronometro({ tempo_gasto_minutos: 0, cronometro_iniciado_em: null });
    await criarPainelTarefas(cliente).cronometro('t1', 'iniciar');
    expect(gravacoes).toHaveLength(1);
    expect(typeof gravacoes[0].cronometro_iniciado_em).toBe('string');
  });

  it('iniciar com o relógio já andando não regrava o instante', async () => {
    const { cliente, gravacoes } = clienteDeCronometro({ tempo_gasto_minutos: 3, cronometro_iniciado_em: '2026-12-30T10:00:00Z' });
    await criarPainelTarefas(cliente).cronometro('t1', 'iniciar');
    expect(gravacoes).toHaveLength(0);
  });

  it('pausar soma os minutos decorridos ao tempo gasto e zera o relógio', async () => {
    const duasHorasAtras = new Date(Date.now() - 120 * 60000).toISOString();
    const { cliente, gravacoes } = clienteDeCronometro({ tempo_gasto_minutos: 15, cronometro_iniciado_em: duasHorasAtras });
    await criarPainelTarefas(cliente).cronometro('t1', 'pausar');
    expect(gravacoes[0].tempo_gasto_minutos).toBe(135);
    expect(gravacoes[0].cronometro_iniciado_em).toBeNull();
  });

  it('pausar com o relógio parado não mexe em nada', async () => {
    const { cliente, gravacoes } = clienteDeCronometro({ tempo_gasto_minutos: 40, cronometro_iniciado_em: null });
    await criarPainelTarefas(cliente).cronometro('t1', 'pausar');
    expect(gravacoes).toHaveLength(0);
  });

  it('lançar minutos soma ao tempo gasto; fora de 1..1440 recusa como a função de banco', async () => {
    const { cliente, gravacoes } = clienteDeCronometro({ tempo_gasto_minutos: 10, cronometro_iniciado_em: null });
    const painel = criarPainelTarefas(cliente);
    await painel.cronometro('t1', 'lancar', 30);
    expect(gravacoes[0].tempo_gasto_minutos).toBe(40);
    await expect(painel.cronometro('t1', 'lancar', 0)).rejects.toThrow('minutos fora de 1..1440');
    await expect(painel.cronometro('t1', 'lancar', 1441)).rejects.toThrow('minutos fora de 1..1440');
    expect(gravacoes).toHaveLength(1);
  });

  it('RPC respondendo "função não encontrada" cai na coluna da linha em vez de estourar', async () => {
    const { cliente, gravacoes, rpc } = clienteDeCronometro(
      { tempo_gasto_minutos: 5, cronometro_iniciado_em: null },
      { erroRpc: { code: 'PGRST202', message: 'Could not find the function public.tarefas_cronometro' } },
    );
    await criarPainelTarefas(cliente).cronometro('t1', 'lancar', 25);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(gravacoes[0].tempo_gasto_minutos).toBe(30);
  });

  it('erro de negócio do RPC (tarefa fechada, sem permissão) sobe e não vira gravação direta', async () => {
    const { cliente, gravacoes } = clienteDeCronometro(
      { tempo_gasto_minutos: 5, cronometro_iniciado_em: null },
      { erroRpc: { code: 'P0001', message: 'tarefa fechada', hint: 'tarefa_fechada' } },
    );
    await expect(criarPainelTarefas(cliente).cronometro('t1', 'iniciar')).rejects.toMatchObject({ hint: 'tarefa_fechada' });
    expect(gravacoes).toHaveLength(0);
  });

  it('cliente sem RPC nenhum usa a coluna da linha', async () => {
    const { cliente, gravacoes } = clienteDeCronometro({ tempo_gasto_minutos: 1, cronometro_iniciado_em: null }, { comRpc: false });
    await criarPainelTarefas(cliente).cronometro('t1', 'lancar', 9);
    expect(gravacoes[0].tempo_gasto_minutos).toBe(10);
  });
});
