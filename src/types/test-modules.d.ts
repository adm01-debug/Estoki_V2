// O arquivo original redeclarava o módulo "vitest" inteiro (describe, it,
// expect...), o que apagava a tipagem real do vitest: `expect.extend` sumia e
// o `Assertion` redeclarado colidia com o original. Hoje só os matchers
// próprios do projeto entram aqui; o resto vem de `node_modules/vitest`.
import type { AxeMatchers } from "vitest-axe/dist/matchers";

declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-empty-object-type
  interface Assertion<T = any> extends AxeMatchers {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
