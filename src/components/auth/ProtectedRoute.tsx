import { ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { exigeSegundoFator } from "@/lib/exigeSegundoFator";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type AppRole = "operador" | "supervisor" | "admin";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: AppRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, role, loading, roleLoading, canAccess, refreshProfile } = useAuth();
  const [recarregando, setRecarregando] = useState(false);
  // null = ainda verificando o segundo fator; evita liberar a tela antes da resposta
  const [segundoFatorPendente, setSegundoFatorPendente] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) {
      setSegundoFatorPendente(false);
      return;
    }
    let cancelado = false;
    setSegundoFatorPendente(null);
    void exigeSegundoFator().then((pendente) => {
      if (!cancelado) setSegundoFatorPendente(pendente);
    });
    return () => {
      cancelado = true;
    };
  }, [user]);

  const tentarDeNovo = async () => {
    setRecarregando(true);
    try {
      await refreshProfile();
    } finally {
      setRecarregando(false);
    }
  };

  if (loading || (user && roleLoading) || (user && segundoFatorPendente === null)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // U-036: preserva o destino para o login devolver o usuário à tela pedida.
    const destino = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
    return <Navigate to={`/auth?redirectTo=${destino}`} replace />;
  }

  if (segundoFatorPendente) {
    // Quem tem 2FA verificado nao entra em tela interna sem concluir o segundo fator.
    return (
      <Navigate
        to="/2fa"
        state={{ returnTo: `${window.location.pathname}${window.location.search}` }}
        replace
      />
    );
  }

  if (allowedRoles && !canAccess(allowedRoles)) {
    // Papel nulo nao e so "perfil sem permissao": a leitura de user_roles pode ter
    // falhado (rede, 500, RLS) e `getRole` e fail-closed. Sem recurso na tela, o
    // usuario legitimo ficava preso aqui ate recarregar a pagina na mao.
    const papelIndefinido = !role;
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="space-y-4 text-center">
          <h1 className="text-2xl font-bold text-destructive">Acesso Negado</h1>
          <p className="text-muted-foreground">
            {papelIndefinido
              ? "Não foi possível confirmar seu perfil de acesso."
              : "Você não tem permissão para acessar esta página."}
          </p>
          <p className="text-sm text-muted-foreground">
            Seu perfil atual: <strong className="capitalize">{role || "Não definido"}</strong>
          </p>
          <p className="text-sm text-muted-foreground">
            Perfis permitidos: <strong className="capitalize">{allowedRoles?.join(", ")}</strong>
          </p>
          {papelIndefinido && (
            <Button variant="outline" onClick={tentarDeNovo} disabled={recarregando}>
              {recarregando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Tentar de novo
            </Button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
