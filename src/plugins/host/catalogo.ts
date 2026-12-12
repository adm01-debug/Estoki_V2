/**
 * Catalogo de plugins do host. O SDK (`../sdk`) ja aceitava uma lista de
 * plugins; aqui ela passa a existir de fato — antes nada era carregado e todo
 * plugin escrito ficava orfao.
 *
 * Para instalar um plugin novo basta importa-lo e acrescentar `mod.default`
 * as entradas abaixo. O registry recusa permissao nao concedida e versao
 * minima maior que `HOST_VERSION`.
 */
import exemploEco from "../example-plugin";
import type { EstokiPlugin } from "../sdk";

export interface CatalogoEntry {
  /** De onde saiu o modulo (para diagnostico na tela de administracao). */
  origem: string;
  plugin: EstokiPlugin;
}

export const CATALOGO: CatalogoEntry[] = [{ origem: "example-plugin.ts", plugin: exemploEco }];
