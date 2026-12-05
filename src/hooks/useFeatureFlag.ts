import { useSyncExternalStore } from "react";
import { featureFlags } from "@/lib/featureFlags";

// F360: existiam tres implementacoes de feature flag: `config/feature-flags.tsx`
// (23 flags por ambiente, alcancavel so por `config/index.ts`, que ninguem
// importa), `lib/featureFlags.ts` (le a tabela `feature_flags`, usada pela tela
// admin) e este arquivo, um stub com `const flags = {}` que sempre devolvia o
// default. Ficou uma so: a tabela, que e a unica que muda sem deploy.

let inscritos = 0;
let cancelar: (() => void) | null = null;

function assinar(aoMudar: () => void): () => void {
  // So assina o servico quando o primeiro componente monta.
  if (inscritos === 0) cancelar = featureFlags.subscribe(aoMudar);
  inscritos += 1;
  return () => {
    inscritos -= 1;
    if (inscritos === 0 && cancelar) {
      cancelar();
      cancelar = null;
    }
  };
}

function obterVersao(): number {
  return featureFlags.getVersion();
}

/**
 * `useFeatureFlag("picking.nova_fila")` → bool. O valor vem da tabela
 * `feature_flags` (editavel em Admin → Funcionalidades), com o default do
 * app enquanto a leitura nao chega.
 */
export function useFeatureFlag(chave: string, padrao = false): boolean {
  const versao = useSyncExternalStore(assinar, obterVersao, obterVersao);
  // `versao` e a dependencia real: o valor pode mudar sem a chave mudar.
  void versao;
  return featureFlags.isEnabled(chave, padrao);
}

/** Todas as flags ligadas, para telas de diagnostico. */
export function useFeatureFlagsLigadas(): string[] {
  const versao = useSyncExternalStore(assinar, obterVersao, obterVersao);
  void versao;
  return Array.from(featureFlags.getAll().values())
    .filter((flag) => flag.enabled)
    .map((flag) => flag.key);
}
