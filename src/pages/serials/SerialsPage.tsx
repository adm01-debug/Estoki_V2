import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Hash, Search } from "lucide-react";
import { ErrorState } from "@/components/common/AsyncStates";
import { SerialNumber } from "@/components/wms/SerialNumber";

// Coluna real de public.serial_numbers (provada no banco): numero_serial. Nao existe codigo.
type Serial = {
  id: string;
  numero_serial: string;
  produto_id: string | null;
  lote_id: string | null;
  status: string;
  produtos?: { nome: string } | null;
  lotes?: { numero_lote: string } | null;
};

export default function SerialsPage() {
  const [search, setSearch] = useState("");

  const {
    data: serials = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["serial_numbers", "with_products"],
    queryFn: async () => {
      // Colunas explicitas + `.limit(500)`: `select("*")` sem teto cresce com a tabela.
      // O lote vem pela FK `serial_numbers_lote_id_fkey` e e o que faltava na tela.
      const { data, error } = await supabase
        .from("serial_numbers")
        .select("id, numero_serial, produto_id, lote_id, status, produtos(nome), lotes(numero_lote)")
        .order("numero_serial")
        .limit(500);
      if (error) throw error;
      return (data ?? []) as Serial[];
    },
  });

  const filtered = serials.filter(
    (s) =>
      s.numero_serial.toLowerCase().includes(search.toLowerCase()) ||
      (s.produtos?.nome || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.lotes?.numero_lote || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Hash className="h-6 w-6" />
          Seriais
        </h1>
        <p className="text-sm text-muted-foreground">Rastreamento de números de série</p>
      </div>

      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Buscar por serial, produto ou lote"
          placeholder="Buscar por serial, produto ou lote..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {isError ? (
        <ErrorState
          message={`Não foi possível carregar os seriais: ${String((error as Error)?.message ?? error ?? "erro desconhecido")}`}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <Card key={s.id}>
              <CardContent className="space-y-1 p-3">
                <SerialNumber
                  serial={s.numero_serial}
                  status={s.status}
                  productName={s.produtos?.nome ?? undefined}
                  lotNumber={s.lotes?.numero_lote ?? undefined}
                />
                {s.produtos?.nome && (
                  <p className="text-xs text-muted-foreground">{s.produtos.nome}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Lote: {s.lotes?.numero_lote ?? "—"}
                </p>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full py-8 text-center text-muted-foreground">
              Nenhum serial encontrado
            </p>
          )}
        </div>
      )}
    </div>
  );
}
