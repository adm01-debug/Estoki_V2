import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/formatters";
import type { Pagamento } from "@/services/pagamentosService";
import { BadgeStatusCobranca } from "./CobrancasTabela";

interface Props {
  pagamento: Pagamento | null;
  onFechar: () => void;
}

function Campo({ rotulo, valor, mono }: { rotulo: string; valor: string | null; mono?: boolean }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs text-muted-foreground">{rotulo}</dt>
      <dd className={mono ? "font-mono text-xs break-all" : "text-sm break-words"}>
        {valor || "-"}
      </dd>
    </div>
  );
}

function dadosVazios(dados: Pagamento["dados"]): boolean {
  return (
    dados === null ||
    dados === undefined ||
    (typeof dados === "object" && !Array.isArray(dados) && Object.keys(dados).length === 0)
  );
}

export function CobrancaDetalheDialog({ pagamento, onFechar }: Props) {
  const { t } = useTranslation();
  const p = pagamento;
  return (
    <Dialog open={p !== null} onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("cobrancas.detalhe.titulo")}</DialogTitle>
          <DialogDescription>{t("cobrancas.detalhe.descricao")}</DialogDescription>
        </DialogHeader>
        {p && (
          <ScrollArea className="max-h-[65vh] pr-3">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-2xl font-bold">{formatCurrency(p.valor)}</span>
              <BadgeStatusCobranca status={p.status} />
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Campo rotulo={t("cobrancas.detalhe.id")} valor={p.id} mono />
              <Campo rotulo={t("cobrancas.detalhe.descricaoCampo")} valor={p.descricao} />
              <Campo rotulo={t("cobrancas.detalhe.pagador")} valor={p.pagador_nome} />
              <Campo rotulo={t("cobrancas.detalhe.documento")} valor={p.pagador_documento} />
              <Campo rotulo={t("cobrancas.detalhe.email")} valor={p.pagador_email} />
              <Campo rotulo={t("cobrancas.detalhe.referencia")} valor={p.referencia_externa} mono />
              <Campo rotulo={t("cobrancas.detalhe.pedido")} valor={p.pedido_id} mono />
              <Campo rotulo={t("cobrancas.detalhe.vencimento")} valor={formatDate(p.vencimento)} />
              <Campo
                rotulo={t("cobrancas.detalhe.criadaEm")}
                valor={formatDateTime(p.created_at)}
              />
              <Campo
                rotulo={t("cobrancas.detalhe.atualizadaEm")}
                valor={formatDateTime(p.updated_at)}
              />
              <Campo rotulo={t("cobrancas.detalhe.codigo")} valor={p.codigo_pagamento} mono />
              <Campo
                rotulo={t("cobrancas.detalhe.linhaDigitavel")}
                valor={p.linha_digitavel}
                mono
              />
            </dl>
            <div className="mt-4 space-y-1">
              <h3 className="text-xs text-muted-foreground">{t("cobrancas.detalhe.dados")}</h3>
              {dadosVazios(p.dados) ? (
                <p className="text-sm">{t("cobrancas.detalhe.dadosVazio")}</p>
              ) : (
                <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
                  {JSON.stringify(p.dados, null, 2)}
                </pre>
              )}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
