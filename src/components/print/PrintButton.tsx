import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { imprimirElemento } from "@/lib/print";

interface PrintButtonProps {
  targetId: string;
  title?: string;
}

export function PrintButton({ targetId, title = "Imprimir" }: PrintButtonProps) {
  const handlePrint = () => {
    imprimirElemento(targetId, { titulo: title });
  };

  return (
    <Button variant="outline" size="sm" onClick={handlePrint}>
      <Printer className="mr-2 h-4 w-4" />
      {title}
    </Button>
  );
}
