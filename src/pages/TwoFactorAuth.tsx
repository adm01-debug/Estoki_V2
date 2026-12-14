import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MFAVerify } from "@/components/MFAVerify";
import { useMFA } from "@/hooks/useMFA";
import { caminhoInterno } from "@/lib/redirectPosLogin";

export default function TwoFactorAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getVerifiedFactors } = useMFA();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const returnTo =
    caminhoInterno((location.state as { returnTo?: string } | null)?.returnTo) ||
    caminhoInterno(new URLSearchParams(location.search).get("redirectTo")) ||
    "/dashboard";

  useEffect(() => {
    checkMFAStatus();
    // verifica status uma vez na montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkMFAStatus = async () => {
    try {
      const factors = await getVerifiedFactors();
      if (factors.length > 0) {
        setFactorId(factors[0].id);
      } else {
        // No MFA factors, redirect to dashboard
        navigate(returnTo, { replace: true });
      }
    } catch (err) {
      if (import.meta.env.DEV) console.error("Error checking MFA status:", err);
      navigate("/auth/login", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    navigate(returnTo, { replace: true });
  };

  const handleCancel = () => {
    navigate("/auth/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-muted">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted p-4">
      <MFAVerify
        factorId={factorId || undefined}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </div>
  );
}
