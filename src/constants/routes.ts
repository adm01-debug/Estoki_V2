/**
 * Caminhos usados fora do roteador (deep links em e-mail e redirecionamentos).
 *
 * F427: o mapa antigo tinha 19 chaves e só `RESET_PASSWORD` era usada — as
 * outras descreviam o roteador antigo e divergiam dele (`/inventario-ciclico`,
 * `/trocas-devolucoes`, `/404`). Ficou só o que é consumido de fato; os demais
 * caminhos vivem em `src/routes/*`, que é a fonte de verdade.
 */
export const ROUTES = {
  RESET_PASSWORD: "/auth/reset-password",
} as const;
