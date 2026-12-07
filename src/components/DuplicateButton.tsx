import { Button } from "@/components/ui/button";
import { Copy, Loader2 } from "lucide-react";
import { useDuplicate, type TableName } from "@/hooks/useDuplicate";

interface DuplicateButtonProps<T extends Record<string, unknown> & { id: string }> {
  item: T;
  tableName: TableName;
  queryKey: string[];
  onSuccess?: (newItem: T) => void;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "icon";
}

export function DuplicateButton<T extends Record<string, unknown> & { id: string }>({
  item,
  tableName,
  queryKey,
  onSuccess,
  variant = "ghost",
  size = "icon",
}: DuplicateButtonProps<T>) {
  const { duplicate, isDuplicating: isPending } = useDuplicate<T>({ table: tableName, queryKey });

  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => duplicate(item.id)}
      disabled={isPending}
      title="Duplicar"
    >
      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
}
