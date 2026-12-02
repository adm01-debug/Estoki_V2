import { useEffect, useState } from "react";
import { useAvisoAoSair, useTemDataRouter, useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

interface LeaveGuardProps {
  hasChanges: boolean;
  title?: string;
  description?: string;
}

/**
 * Aviso de "você vai perder o que não salvou".
 *
 * Este componente LANÇAVA na renderização. `useUnsavedChanges` chamava `useBlocker`, que no
 * react-router v7 exige data router, e o app usa `<BrowserRouter>`/`<Routes>`
 * (`src/App.tsx:22,24`). Como o `LeaveGuard` é montado sem condição em três telas vivas --
 * `FormularioTriagem.tsx:292`, `ConferenciaRecebimento.tsx:288` e `Configuracoes.tsx:114` --
 * as três não abriam: o `RouteErrorBoundary` capturava a exceção e mostrava página de erro.
 *
 * Agora a escolha é explícita: COM data router, bloqueia também a navegação interna; SEM,
 * protege o que dá para proteger (F5, fechar a aba) e avisa no console que o resto depende da
 * etapa U-122. Dois componentes separados porque cada um chama seus hooks sem condição; a
 * presença do data router é estável pela vida do app.
 */
export function LeaveGuard(props: LeaveGuardProps) {
  return useTemDataRouter() ? <GuardaComBloqueio {...props} /> : <GuardaSemBloqueio {...props} />;
}

/** Sem data router: só `beforeunload`. Não renderiza diálogo porque não há o que interceptar. */
function GuardaSemBloqueio({ hasChanges }: LeaveGuardProps) {
  useAvisoAoSair(hasChanges);
  return null;
}

function GuardaComBloqueio({
  hasChanges,
  title = "Sair sem salvar?",
  description = "Você tem alterações que não foram salvas. Se sair agora, essas alterações serão perdidas.",
}: LeaveGuardProps) {
  const blocker = useUnsavedChanges(hasChanges);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowDialog(true);
    }
  }, [blocker.state]);

  const handleConfirm = () => {
    setShowDialog(false);
    blocker.proceed?.();
  };

  const handleCancel = () => {
    setShowDialog(false);
    blocker.reset?.();
  };

  return (
    <ConfirmationDialog
      open={showDialog}
      onOpenChange={setShowDialog}
      title={title}
      description={description}
      confirmLabel="Sair mesmo assim"
      cancelLabel="Continuar editando"
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      variant="warning"
    />
  );
}
