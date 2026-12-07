import { useTranslation } from "react-i18next";
import { SEO } from "@/components/common/SEO";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { EstoqueSegurancaPanel } from "../components/seguranca/EstoqueSegurancaPanel";

export default function EstoqueSegurancaPage() {
  const { t } = useTranslation();
  return (
    <>
      <SEO
        title={t("estoqueSeguranca.titulo")}
        path="/estoque/seguranca"
        description={t("estoqueSeguranca.descricao")}
      />
      <AppLayout title={t("estoqueSeguranca.titulo")} showBack>
        <PageTransition>
          <EstoqueSegurancaPanel />
        </PageTransition>
      </AppLayout>
    </>
  );
}
