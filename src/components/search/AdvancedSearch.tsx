import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdvancedSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isSearching?: boolean;
  totalResults?: number;
  minChars?: number;
  className?: string;
  showResultCount?: boolean;
  onClear?: () => void;
}

export function AdvancedSearch({
  value,
  onChange,
  placeholder = "Buscar...",
  isSearching = false,
  totalResults,
  minChars = 2,
  className,
  showResultCount = true,
  onClear,
}: AdvancedSearchProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChange("");
    onClear?.();
  };

  const showClearButton = value.length > 0;
  const showResultBadge = showResultCount && value.length >= minChars && totalResults !== undefined;

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <div className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </div>

        <Input
          aria-label={placeholder || "Buscar"}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={cn("pr-20 pl-10 transition-all", isFocused && "ring-2 ring-primary/20")}
        />

        <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
          {showResultBadge && (
            <Badge variant="secondary" className="h-5 text-xs">
              {totalResults} resultado{totalResults !== 1 ? "s" : ""}
            </Badge>
          )}

          {showClearButton && (
            <Button
              aria-label="Limpar busca"
              variant="ghost"
              size="icon"
              className="relative h-6 w-6 after:absolute after:-inset-2.5 after:content-['']"
              onClick={handleClear}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {value.length > 0 && value.length < minChars && (
        <p className="mt-1 text-xs text-muted-foreground">
          Digite pelo menos {minChars} caracteres para buscar
        </p>
      )}
    </div>
  );
}

interface SearchHighlightProps {
  text: string;
  searchTerm: string;
  className?: string;
}

export function SearchHighlight({ text, searchTerm, className }: SearchHighlightProps) {
  // `text` pode chegar nulo (campo opcional do registro). Sem esta guarda o componente
  // estoura com "Cannot read properties of undefined (reading 'split')" e derruba a tela
  // inteira, porque a busca global mostra registros de tabelas diferentes.
  const texto = text ?? "";
  if (!searchTerm || searchTerm.length < 2) {
    return <span className={className}>{texto}</span>;
  }

  const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, "gi");
  const parts = texto.split(regex);

  return (
    <span className={className}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="rounded bg-warning/25 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
