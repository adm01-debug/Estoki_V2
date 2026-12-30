import { useState, useCallback, useMemo } from "react";
export type Priority = "baixa" | "media" | "alta" | "urgente";

const PESO: Record<Priority, number> = { baixa: 0, media: 1, alta: 2, urgente: 3 };

export interface WaveOrder {
  id: string;
  /** prioridade_tarefa do banco: baixa < media < alta < urgente */
  priority: Priority;
  items: number;
  zone: string;
  dueAt: Date;
}
export function useWaveManagement(orders: WaveOrder[]) {
  const [waves, setWaves] = useState<WaveOrder[][]>([]);
  const createWave = useCallback(
    (orderIds: string[]) => {
      const waveOrders = orders.filter((o) => orderIds.includes(o.id));
      setWaves((w) => [...w, waveOrders]);
      return waveOrders;
    },
    [orders]
  );
  const autoCreateWaves = useCallback(
    (maxItemsPerWave = 100) => {
      const sorted = [...orders].sort(
        (a, b) =>
          PESO[b.priority] - PESO[a.priority] ||
          new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
      );
      const newWaves: WaveOrder[][] = [];
      let current: WaveOrder[] = [];
      let count = 0;
      sorted.forEach((o) => {
        if (count + o.items > maxItemsPerWave) {
          newWaves.push(current);
          current = [];
          count = 0;
        }
        current.push(o);
        count += o.items;
      });
      if (current.length > 0) newWaves.push(current);
      setWaves(newWaves);
      return newWaves;
    },
    [orders]
  );
  const stats = useMemo(
    () => ({
      totalWaves: waves.length,
      totalOrders: waves.flat().length,
      avgOrdersPerWave: waves.length > 0 ? waves.flat().length / waves.length : 0,
    }),
    [waves]
  );
  return { waves, createWave, autoCreateWaves, stats, clearWaves: () => setWaves([]) };
}
