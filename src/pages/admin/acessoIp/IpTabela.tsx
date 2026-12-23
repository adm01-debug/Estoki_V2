import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/formatters";
import type { IpPermitido } from "@/services/ipWhitelistService";

interface Props {
  itens: IpPermitido[];
  onAlternar: (id: string, ativo: boolean) => void;
  onExcluir: (id: string) => void;
}

export function IpTabela({ itens, onAlternar, onExcluir }: Props) {
  const { t } = useTranslation();
  const agora = Date.now();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("acessoIp.colunas.ip")}</TableHead>
          <TableHead>{t("acessoIp.colunas.descricao")}</TableHead>
          <TableHead>{t("acessoIp.colunas.criadoEm")}</TableHead>
          <TableHead>{t("acessoIp.colunas.expiraEm")}</TableHead>
          <TableHead>{t("acessoIp.colunas.ativo")}</TableHead>
          <TableHead className="sticky right-0 w-12 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
            <span className="sr-only">{t("acessoIp.colunas.acoes")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {itens.map((i) => {
          const expirado = !!i.expires_at && new Date(i.expires_at).getTime() < agora;
          return (
            <TableRow key={i.id}>
              <TableCell className="font-mono">{i.ip_address}</TableCell>
              <TableCell>{i.description ?? "—"}</TableCell>
              <TableCell>{formatDateTime(i.created_at)}</TableCell>
              <TableCell>
                {i.expires_at ? formatDateTime(i.expires_at) : t("acessoIp.semExpiracao")}
                {expirado && (
                  <Badge variant="destructive" className="ml-2">
                    {t("acessoIp.expirado")}
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <Switch
                  checked={i.is_active}
                  onCheckedChange={(v) => onAlternar(i.id, v)}
                  aria-label={t("acessoIp.alternar", { ip: i.ip_address })}
                />
              </TableCell>
              <TableCell className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("acessoIp.excluir.acao", { ip: i.ip_address })}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t("acessoIp.excluir.titulo")}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("acessoIp.excluir.descricao", { ip: i.ip_address })}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t("acessoIp.excluir.cancelar")}</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onExcluir(i.id)}>
                        {t("acessoIp.excluir.confirmar")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
