import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Settings, XCircle, Plus } from "lucide-react";
import type { MetaKPI } from "@/features/analytics/hooks/useKPIsOperacionais";

interface KPIMetasTableProps {
  metas: MetaKPI[];
  onEdit: (meta: MetaKPI) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export function KPIMetasTable({ metas, onEdit, onDelete, onNew }: KPIMetasTableProps) {
  const [metaParaExcluir, setMetaParaExcluir] = useState<MetaKPI | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={onNew}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Meta
        </Button>
      </div>
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Métrica</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Meta</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                  Ações
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metas.map((meta) => (
                <TableRow key={meta.id}>
                  <TableCell className="font-medium">{meta.nome}</TableCell>
                  <TableCell>{meta.metrica}</TableCell>
                  <TableCell>
                    <Badge variant={meta.tipo === "maior_melhor" ? "default" : "secondary"}>
                      {meta.tipo === "maior_melhor" ? "Maior é melhor" : "Menor é melhor"}
                    </Badge>
                  </TableCell>
                  <TableCell>{meta.valor_meta}</TableCell>
                  <TableCell>{meta.unidade || "-"}</TableCell>
                  <TableCell className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Editar meta ${meta.nome}`}
                        onClick={() => onEdit(meta)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500"
                        aria-label={`Excluir meta ${meta.nome}`}
                        onClick={() => setMetaParaExcluir(meta)}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog
        open={metaParaExcluir !== null}
        onOpenChange={(open) => !open && setMetaParaExcluir(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir meta?</AlertDialogTitle>
            <AlertDialogDescription>
              A meta {metaParaExcluir?.nome} será removida do acompanhamento de KPIs. Esta ação não
              pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (metaParaExcluir) onDelete(metaParaExcluir.id);
                setMetaParaExcluir(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
