import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { LoteKanban } from "./types";
import { PIPELINE_COLUMNS } from "./constants";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

/** F244: agrupa a janela de eventos realtime — um lote = 1 evento, mas 500 lotes chegando juntos = 500 refetches. */
const JANELA_REAGENDAMENTO_MS = 800;

export function useKanbanData() {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLote, setSelectedLote] = useState<LoteKanban | null>(null);

  const {
    data: lotes = [],
    isLoading,
    refetch,
    isError,
  } = useQuery({
    queryKey: ["kanban-lotes"],
    queryFn: async () => {
      // Kanban cortado em 500 escondia lote pendente de recebimento: ele existia
      // no sistema e nao aparecia em nenhuma coluna do quadro.
      const { linhas: data } = await buscarPaginado((de, ate) =>
        supabase
          .from("lotes")
          .select(
            "id, numero_lote, status, quantidade_atual, quantidade_inicial, quantidade_conferida, fornecedor, nf_entrada, data_recebimento, data_validade, updated_at, produto_id, produtos(nome, sku)"
          )
          // E314: lote da prova diaria nao e trabalho de armazem; no quadro ele virava card fantasma.
          .eq("eh_teste", false)
          .order("updated_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      return (data || []).map((l: any) => ({
        ...l,
        produto: l.produtos || null,
      })) as LoteKanban[];
    },
    refetchInterval: 30000,
  });

  // Realtime subscription
  const reagendamentoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    const channel = supabase
      .channel(`kanban-lotes-realtime-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lotes", ...filtroTenant },
        () => {
          if (reagendamentoRef.current) clearTimeout(reagendamentoRef.current);
          reagendamentoRef.current = setTimeout(() => {
            reagendamentoRef.current = null;
            refetch();
          }, JANELA_REAGENDAMENTO_MS);
        }
      )
      .subscribe();

    return () => {
      if (reagendamentoRef.current) clearTimeout(reagendamentoRef.current);
      supabase.removeChannel(channel);
    };
  }, [refetch, filtroTenant]);

  const filteredLotes = useMemo(() => {
    if (!searchTerm) return lotes;
    const term = searchTerm.toLowerCase();
    return lotes.filter(
      (l) =>
        l.numero_lote.toLowerCase().includes(term) ||
        l.produto?.nome?.toLowerCase().includes(term) ||
        l.fornecedor?.toLowerCase().includes(term) ||
        l.nf_entrada?.toLowerCase().includes(term)
    );
  }, [lotes, searchTerm]);

  const columns = useMemo(() => {
    return PIPELINE_COLUMNS.map((col) => ({
      ...col,
      items: filteredLotes.filter((l) => col.statuses.includes(l.status)),
    }));
  }, [filteredLotes]);

  return {
    lotes,
    isLoading,
    isError,
    refetch,
    searchTerm,
    setSearchTerm,
    selectedLote,
    setSelectedLote,
    columns,
    totalLotes: lotes.length,
  };
}
