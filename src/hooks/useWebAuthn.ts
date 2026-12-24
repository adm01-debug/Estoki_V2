import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { invokeFn } from "@/lib/edge/invoke";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

interface PasskeyCredential {
  id: string;
  device_name: string | null;
  created_at: string;
  last_used_at: string | null;
}

// Convert base64url to ArrayBuffer
function base64urlToBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(padLen);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

// Convert ArrayBuffer to base64url
function bufferToBase64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

export function useWebAuthn() {
  const [loading, setLoading] = useState(false);
  const [passkeys, setPasskeys] = useState<PasskeyCredential[]>([]);
  const [isSupported, setIsSupported] = useState<boolean | null>(null);

  // Check if WebAuthn is supported
  const checkSupport = useCallback(async () => {
    if (!window.PublicKeyCredential) {
      setIsSupported(false);
      return false;
    }

    try {
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      setIsSupported(available);
      return available;
    } catch {
      setIsSupported(false);
      return false;
    }
  }, []);

  // Fetch user's passkeys
  const fetchPasskeys = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("passkey_credentials")
        .select("id, device_name, created_at, last_used_at")
        .order("created_at", { ascending: false })
        .limit(500);

      if (error) throw error;
      setPasskeys(data || []);
      return data || [];
    } catch (error) {
      if (import.meta.env.DEV) console.error("Error fetching passkeys:", error);
      return [];
    }
  }, []);

  // Register a new passkey
  const registerPasskey = useCallback(
    async (deviceName?: string) => {
      setLoading(true);
      try {
        const supported = await checkSupport();
        if (!supported) {
          throw new Error("Seu dispositivo não suporta autenticação biométrica");
        }

        // Get registration options from server
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) {
          throw new Error("Você precisa estar logado para registrar uma passkey");
        }

        const { options } = await invokeFn<
          { deviceName: string },
          {
            options: {
              challenge: string;
              user: { id: string; name: string; displayName: string; [k: string]: unknown };
              excludeCredentials?: { id: string; type: string; transports?: string[] }[];
            } & Record<string, unknown>;
          }
        >("webauthn-register-options", { deviceName: deviceName || "Dispositivo" });

        // Convert challenge and user.id to ArrayBuffer
        const publicKeyCredentialCreationOptions = {
          ...options,
          challenge: base64urlToBuffer(options.challenge),
          user: {
            ...options.user,
            id: base64urlToBuffer(options.user.id),
          },
          excludeCredentials: options.excludeCredentials?.map(
            (cred: { id: string; type: string; transports?: string[] }) =>
              ({
                ...cred,
                id: base64urlToBuffer(cred.id),
              }) as PublicKeyCredentialDescriptor
          ),
        } as PublicKeyCredentialCreationOptions;

        // Create credential
        const credential = (await navigator.credentials.create({
          publicKey: publicKeyCredentialCreationOptions,
        })) as PublicKeyCredential;

        if (!credential) {
          throw new Error("Falha ao criar credencial");
        }

        const response = credential.response as AuthenticatorAttestationResponse;

        // Prepare credential for server
        const credentialData = {
          id: credential.id,
          rawId: bufferToBase64url(credential.rawId),
          type: credential.type,
          response: {
            clientDataJSON: bufferToBase64url(response.clientDataJSON),
            attestationObject: bufferToBase64url(response.attestationObject),
            publicKey: credential.id,
            transports: response.getTransports?.() || ["internal"],
          },
        };

        // Verify registration on server
        await invokeFn("webauthn-register-verify", {
          credential: credentialData,
          deviceName: deviceName || "Dispositivo",
        });

        toast.success("Passkey registrada com sucesso!");
        await fetchPasskeys();
        return true;
      } catch (error) {
        if (import.meta.env.DEV) console.error("Error registering passkey:", error);
        const message = error instanceof Error ? error.message : "Erro ao registrar passkey";
        toast.error(message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [checkSupport, fetchPasskeys]
  );

  // Verify an existing passkey (segundo fator: exige sessão ativa)
  const authenticateWithPasskey = useCallback(
    async (email: string) => {
      setLoading(true);
      try {
        const supported = await checkSupport();
        if (!supported) {
          throw new Error("Seu dispositivo não suporta autenticação biométrica");
        }

        // Passkey e segundo fator: sem sessao nao ha credencial para verificar
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) {
          throw new Error("Você precisa estar logado para usar a passkey");
        }

        const { options, challengeId, userId } = await invokeFn<
          { email: string },
          {
            // chega como JSON (challenge e ids em base64url), nao como objeto do navegador
            options: {
              challenge: string;
              rpId?: string;
              allowCredentials?: { id: string; type: string; transports?: string[] }[];
              timeout?: number;
              userVerification?: UserVerificationRequirement;
            };
            challengeId: string;
            userId: string;
          }
        >("webauthn-auth-options", { email });

        if (!options || !challengeId || !userId) {
          throw new Error("Resposta inválida do servidor");
        }

        const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
          ...options,
          challenge: base64urlToBuffer(options.challenge),
          allowCredentials: options.allowCredentials?.map(
            (cred: { id: string; type: string; transports?: string[] }) =>
              ({
                ...cred,
                id: base64urlToBuffer(cred.id),
              }) as PublicKeyCredentialDescriptor
          ),
        } as PublicKeyCredentialRequestOptions;

        const credential = (await navigator.credentials.get({
          publicKey: publicKeyCredentialRequestOptions,
        })) as PublicKeyCredential | null;

        if (!credential) {
          throw new Error("Autenticação cancelada");
        }

        const response = credential.response as AuthenticatorAssertionResponse;

        const credentialData = {
          id: credential.id,
          rawId: bufferToBase64url(credential.rawId),
          type: credential.type,
          response: {
            clientDataJSON: bufferToBase64url(response.clientDataJSON),
            authenticatorData: bufferToBase64url(response.authenticatorData),
            signature: bufferToBase64url(response.signature),
            userHandle: response.userHandle ? bufferToBase64url(response.userHandle) : null,
          },
        };

        const verifyResponse = await invokeFn<
          { credential: unknown; challengeId: string; userId: string },
          { success: boolean }
        >("webauthn-auth-verify", { credential: credentialData, challengeId, userId });

        if (!verifyResponse.success) {
          throw new Error("Autenticação falhou");
        }

        toast.success("Passkey verificada com sucesso!");
        await fetchPasskeys();
        return verifyResponse;
      } catch (error) {
        if (import.meta.env.DEV) console.error("Error authenticating with passkey:", error);
        const message = error instanceof Error ? error.message : "Erro ao autenticar";
        toast.error(message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [checkSupport, fetchPasskeys]
  );

  // Delete a passkey
  const deletePasskey = useCallback(
    async (id: string) => {
      try {
        const resultado = await supabase
          .from("passkey_credentials")
          .delete()
          .eq("id", id)
          .select("id");

        exigirLinhaAfetada(resultado, "remover a passkey");

        toast.success("Passkey removida com sucesso");
        await fetchPasskeys();
        return true;
      } catch (error) {
        if (import.meta.env.DEV) console.error("Error deleting passkey:", error);
        toast.error("Erro ao remover passkey");
        return false;
      }
    },
    [fetchPasskeys]
  );

  return {
    loading,
    passkeys,
    isSupported,
    checkSupport,
    fetchPasskeys,
    registerPasskey,
    authenticateWithPasskey,
    deletePasskey,
  };
}
