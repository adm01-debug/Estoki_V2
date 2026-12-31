import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { usePrazoReal } from "@/hooks/usePrazoReal";
import { PrazoRealFornecedor } from "@/components/compras/PrazoRealFornecedor";
import { FornecedorDialog } from "@/components/compras/FornecedorDialog";
import type { DadosFornecedor, Fornecedor } from "@/services/comprasService";

interface FornecedoresPainelProps {
  fornecedores: Fornecedor[];
  salvando: boolean;
  onSalvar: (dados: DadosFornecedor) => Promise<void>;
  onExcluir: (id: string) => Promise<void>;
  /** Quando false, os botoes de escrita ficam desabilitados (policy exige admin/supervisor — etapa 259). */
  podeGerenciar?: boolean;
}

export function FornecedoresPainel({
  fornecedores,
  salvando,
  onSalvar,
  onExcluir,
  podeGerenciar: podeGerenciarProp,
}: FornecedoresPainelProps) {
  const { hasRole } = useAuth();
  // GUARD: a autoridade e a policy "Authenticated users can manage suppliers" (etapa 259).
  // Este booleano so evita botao que falha com erro de permissao; hierarquico como a policy.
  const podeGerenciar = podeGerenciarProp ?? hasRole("supervisor");
  const { t } = useTranslation();
  const prazoReal = usePrazoReal();
  const [editando, setEditando] = useState<Fornecedor | null>(null);
  const [aberto, setAberto] = useState(false);
  const [excluindo, setExcluindo] = useState<Fornecedor | null>(null);

  const abrir = (f: Fornecedor | null) => {
    setEditando(f);
    setAberto(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => abrir(null)} className="min-h-12" disabled={!podeGerenciar}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("compras.fornecedor.novo")}
        </Button>
      </div>

      {fornecedores.length === 0 ? (
        <EmptyState
          title={t("compras.fornecedor.vazio")}
          description={t("compras.fornecedor.vazioDescricao")}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("compras.fornecedor.nome")}</TableHead>
              <TableHead>{t("compras.fornecedor.email")}</TableHead>
              <TableHead>{t("compras.fornecedor.prazo")}</TableHead>
              <TableHead>{t("compras.fornecedor.prazoReal")}</TableHead>
              <TableHead className="sticky right-0 bg-background text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                {t("compras.pedidos.acoes")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fornecedores.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">{f.name}</TableCell>
                <TableCell className="text-muted-foreground">{f.email ?? "—"}</TableCell>
                <TableCell>
                  {t("compras.fornecedor.prazoDias", { count: f.lead_time_days })}
                </TableCell>
                <TableCell>
                  {prazoReal.isSuccess ? (
                    <PrazoRealFornecedor
                      prazo={prazoReal.data.get(f.id)}
                      cadastradoDias={f.lead_time_days}
                    />
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="sticky right-0 bg-background text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("compras.fornecedor.editarAcao")}
                    onClick={() => abrir(f)}
                    disabled={!podeGerenciar}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("compras.fornecedor.excluir")}
                    onClick={() => setExcluindo(f)}
                    disabled={!podeGerenciar}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <FornecedorDialog
        open={aberto}
        onOpenChange={setAberto}
        fornecedor={editando}
        salvando={salvando}
        onSalvar={(dados) => void onSalvar(dados).then(() => setAberto(false))}
      />
      <ConfirmDialog
        open={excluindo !== null}
        onOpenChange={(o) => !o && setExcluindo(null)}
        variant="destructive"
        title={t("compras.fornecedor.confirmarTitulo")}
        description={t("compras.fornecedor.confirmarDescricao")}
        confirmLabel={t("compras.fornecedor.excluir")}
        onConfirm={() => {
          if (excluindo) void onExcluir(excluindo.id);
          setExcluindo(null);
        }}
      />
    </div>
  );
}
