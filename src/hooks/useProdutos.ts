import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuditLog } from "./useAuditLog";
import { productService } from "@/services/productService";
import type { ProdutoUpdate } from "@/types/product";
import type { Json } from "@/integrations/supabase/types";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export interface UseProdutosOptions {
  enableRealtime?: boolean;
  page?: number;
  pageSize?: number;
  search?: string;
  curva?: string;
  incluirInativos?: boolean;
}

export const useProdutos = (options?: UseProdutosOptions) => {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 100;
  const search = options?.search ?? "";
  const curva = options?.curva ?? "todos";
  const incluirInativos = options?.incluirInativos ?? false;
  const queryClient = useQueryClient();
  const { log } = useAuditLog();
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    if (!options?.enableRealtime) return;

    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
      subscriptionRef.current = null;
    }

    subscriptionRef.current = supabase
      .channel(`products-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "produtos", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["produtos"] });
        }
      )
      .subscribe();

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [options?.enableRealtime, queryClient, filtroTenant]);

  const {
    data: result,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ["produtos", "lista", { page, pageSize, search, curva, incluirInativos }],
    queryFn: () => productService.getAll({ page, pageSize, search, curva, incluirInativos }),
  });

  const { data: contagem } = useQuery({
    queryKey: ["produtos", "stats"],
    queryFn: () => productService.contarPorCurva(),
  });

  const produtos = useMemo(() => result?.data || [], [result?.data]);
  const total = result?.total || 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  const createProduto = useMutation({
    mutationFn: productService.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
      toast.success("Produto cadastrado com sucesso!");
      // F289: a trilha de cadastro precisa do entity_id; `id` dentro de `detalhes` nao preenchia.
      log.create("produtos", data.id, data.nome, { sku: data.sku } as Json);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao salvar produto");
    },
  });

  const updateProduto = useMutation({
    mutationFn: async ({ id, ...dados }: { id: string } & ProdutoUpdate) => {
      return productService.update(id, dados);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
      toast.success("Produto atualizado!");
      log.update("produtos", data.id, undefined, { nome: data.nome } as Json);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao atualizar produto");
    },
  });

  const bulkCreateProdutos = useMutation({
    mutationFn: productService.bulkCreate,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
      toast.success(`${data.length} produtos importados com sucesso!`);
      log.custom("bulk_create", "produtos", {
        detalhes: `${data.length} produtos importados via CSV (${data.map((d) => d.id).join(",")})`,
      });
    },
    onError: (err: any) => {
      toast.error(err.message || "Erro ao importar produtos");
    },
  });

  const inativarProduto = useMutation({
    mutationFn: productService.inativar,
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
      toast.success("Produto inativado!");
      log.custom("update", "produtos", { detalhes: `Produto ${id} inativado`, id });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao inativar produto");
    },
  });

  const reativarProduto = useMutation({
    mutationFn: productService.reativar,
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
      toast.success("Produto reativado!");
      log.custom("update", "produtos", { detalhes: `Produto ${id} reativado`, id });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao reativar produto");
    },
  });

  const stats = useMemo(
    () => ({
      total: contagem?.total ?? 0,
      curvaA: contagem?.A ?? 0,
      curvaB: contagem?.B ?? 0,
      curvaC: contagem?.C ?? 0,
    }),
    [contagem]
  );

  return {
    produtos,
    total,
    page,
    pageCount,
    loading: isLoading,
    isFetching,
    error,
    refetch,
    createProduto,
    updateProduto,
    bulkCreateProdutos,
    inativarProduto,
    reativarProduto,
    stats,
  };
};
