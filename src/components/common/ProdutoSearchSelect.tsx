import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDebounce } from "@/hooks/useDebounce";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export interface ProdutoOpcao {
  id: string;
  nome: string;
  sku: string | null;
}

interface Props {
  value: string;
  onChange: (id: string, produto: ProdutoOpcao | null) => void;
  id?: string;
  ariaLabel?: string;
  className?: string;
}

const LIMITE = 50;

// O PostgREST corta em 1000 linhas e o catalogo tem ~21 mil produtos: lista carregada
// inteira esconde quase tudo. Aqui a busca e no servidor, 50 por vez.
// `,` `(` `)` quebram a sintaxe do filtro `or` e `%`/`_` sao curingas do ILIKE.
const limparTermo = (termo: string) => termo.replace(/[,()%_*\\]/g, " ").trim();

const rotulo = (p: ProdutoOpcao) => (p.sku ? `${p.sku} · ${p.nome}` : p.nome);

export function ProdutoSearchSelect({ value, onChange, id, ariaLabel, className }: Props) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [escolhido, setEscolhido] = useState<ProdutoOpcao | null>(null);
  const termo = useDebounce(limparTermo(busca), 300);

  const resultados = useQuery({
    queryKey: ["produtos-busca", termo],
    enabled: aberto,
    staleTime: 60_000,
    queryFn: async () => {
      let consulta = supabase.from("produtos").select("id, nome, sku").order("nome").limit(LIMITE);
      if (termo) consulta = consulta.or(`nome.ilike.%${termo}%,sku.ilike.%${termo}%`);
      const { data, error } = await consulta;
      if (error) throw error;
      return (data ?? []) as ProdutoOpcao[];
    },
  });

  // Valor inicial vindo de fora (sem passar pela busca): resolve o rotulo por id.
  const atual = useQuery({
    queryKey: ["produto-por-id", value],
    enabled: Boolean(value) && escolhido?.id !== value,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("produtos")
        .select("id, nome, sku")
        .eq("id", value)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as ProdutoOpcao | null;
    },
  });

  const exibido = escolhido?.id === value ? escolhido : (atual.data ?? null);

  const escolher = (p: ProdutoOpcao) => {
    setEscolhido(p);
    setAberto(false);
    onChange(p.id, p);
  };

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={aberto}
          aria-label={ariaLabel}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className={cn("truncate", !exibido && "text-muted-foreground")}>
            {exibido ? rotulo(exibido) : t("common.produtoBusca.placeholder")}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] min-w-[18rem] p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={busca}
            onValueChange={setBusca}
            placeholder={t("common.produtoBusca.buscar")}
          />
          <CommandList>
            {resultados.isError ? (
              <div role="alert" className="p-3 text-sm text-destructive">
                {t("common.produtoBusca.erro")}
              </div>
            ) : (
              <>
                <CommandEmpty>
                  {resultados.isLoading ? t("common.loading") : t("common.produtoBusca.vazio")}
                </CommandEmpty>
                <CommandGroup>
                  {(resultados.data ?? []).map((p) => (
                    <CommandItem key={p.id} value={p.id} onSelect={() => escolher(p)}>
                      <Check
                        className={cn("mr-2 h-4 w-4", p.id === value ? "opacity-100" : "opacity-0")}
                        aria-hidden="true"
                      />
                      <span className="line-clamp-2">{rotulo(p)}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
