/**
 * Preferencia de som da navegacao. A sidebar tocava `notification` a cada
 * clique de menu sem nenhuma condicional (`SidebarNavButton`), o que num
 * armazem com fone ou em reuniao nao tem como desligar.
 *
 * Le a mesma chave que a tela /configuracoes grava (`app-configuracoes`), para
 * nao criar uma segunda fonte de verdade de preferencia do usuario.
 */
const CHAVE_CONFIG = "app-configuracoes";

/** Som de navegacao fica DESLIGADO por padrao: opt-in, nao opt-out. */
export const SOM_NAVEGACAO_PADRAO = false;

interface ConfigArmazenada {
  preferencias?: { navSound?: boolean };
}

export function somDeNavegacaoAtivo(): boolean {
  if (typeof window === "undefined") return SOM_NAVEGACAO_PADRAO;
  try {
    const bruto = window.localStorage.getItem(CHAVE_CONFIG);
    if (!bruto) return SOM_NAVEGACAO_PADRAO;
    const config = JSON.parse(bruto) as ConfigArmazenada;
    return config.preferencias?.navSound === true;
  } catch {
    // localStorage bloqueado ou JSON corrompido: cai no padrao, nunca estoura.
    return SOM_NAVEGACAO_PADRAO;
  }
}
