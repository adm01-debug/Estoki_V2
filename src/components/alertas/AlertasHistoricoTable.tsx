import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Bell, AlertTriangle, XCircle, Filter, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { LinkPedidoAlerta } from "./LinkPedidoAlerta";

export interface AlertaHistorico {
  id: string;
  titulo: string;
  mensagem: string;
  severidade: "info" | "warning" | "critical";
  status: "ativo" | "reconhecido" | "resolvido" | "ignorado";
  dados_contexto?: Record<string, unknown>;
  created_at: string;
}

const severidadeConfig = {
  info: { label: "Info", color: "bg-blue-500", icon: Bell },
  warning: { label: "Aviso", color: "bg-amber-500", icon: AlertTriangle },
  critical: { label: "Crítico", color: "bg-red-500", icon: XCircle },
};

const statusConfig = {
  ativo: { label: "Ativo", variant: "destructive" as const },
  reconhecido: { label: "Reconhecido", variant: "secondary" as const },
  resolvido: { label: "Resolvido", variant: "outline" as const },
  ignorado: { label: "Ignorado", variant: "outline" as const },
};

const SEVERIDADE_FALLBACK = { label: "Info", color: "bg-muted-foreground", icon: Bell };

interface Props {
  historico: AlertaHistorico[];
  loading: boolean;
  filtroSeveridade: string;
  filtroStatus: string;
  onChangeSeveridade: (v: string) => void;
  onChangeStatus: (v: string) => void;
  onReconhecer: (id: string) => void;
  onResolver: (id: string) => void;
  onIgnorar: (id: string) => void;
}

export function AlertasHistoricoTable({
  historico,
  loading,
  filtroSeveridade,
  filtroStatus,
  onChangeSeveridade,
  onChangeStatus,
  onReconhecer,
  onResolver,
  onIgnorar,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            className="rounded border px-3 py-1.5 text-sm"
            value={filtroSeveridade}
            onChange={(e) => onChangeSeveridade(e.target.value)}
          >
            <option value="todos">Todas severidades</option>
            <option value="critico">Crítico</option>
            <option value="aviso">Aviso</option>
            <option value="info">Info</option>
          </select>
        </div>
        <select
          className="rounded border px-3 py-1.5 text-sm"
          value={filtroStatus}
          onChange={(e) => onChangeStatus(e.target.value)}
        >
          <option value="todos">Todos status</option>
          <option value="ativo">Ativo</option>
          <option value="reconhecido">Reconhecido</option>
          <option value="resolvido">Resolvido</option>
        </select>
      </div>
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : historico.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Bell className="mx-auto mb-2 h-12 w-12 opacity-50" />
              <p>Nenhum alerta encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Severidade</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Mensagem</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historico.map((alerta) => {
                    // Status/severidade vem do banco: enum novo (ou valor nao previsto)
                    // derrubava a aba inteira com TypeError no lookup direto.
                    const sevConfig = severidadeConfig[alerta.severidade] ?? SEVERIDADE_FALLBACK;
                    const stConfig = statusConfig[alerta.status] ?? {
                      label: alerta.status,
                      variant: "secondary" as const,
                    };
                    const SevIcon = sevConfig.icon;
                    return (
                      <TableRow key={alerta.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className={`rounded p-1 ${sevConfig.color}`}>
                              <SevIcon className="h-3 w-3 text-white" />
                            </div>
                            <span className="text-sm">{sevConfig.label}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{alerta.titulo}</TableCell>
                        <TableCell className="max-w-xs truncate">{alerta.mensagem}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(alerta.created_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge variant={stConfig.variant}>{stConfig.label}</Badge>
                        </TableCell>
                        <TableCell className="sticky right-0 space-y-1 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                          <LinkPedidoAlerta contexto={alerta.dados_contexto} />
                          {alerta.status === "ativo" && (
                            <div className="flex flex-col items-start gap-1 sm:flex-row">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onReconhecer(alerta.id)}
                              >
                                Reconhecer
                              </Button>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => onResolver(alerta.id)}
                              >
                                Resolver
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onIgnorar(alerta.id)}
                              >
                                {t("alerts.ignorar")}
                              </Button>
                            </div>
                          )}
                          {alerta.status === "reconhecido" && (
                            <div className="flex flex-col items-start gap-1 sm:flex-row">
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => onResolver(alerta.id)}
                              >
                                Resolver
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onIgnorar(alerta.id)}
                              >
                                {t("alerts.ignorar")}
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
