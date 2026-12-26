/**
 * A CSP não permite `eval`. O zod 4 sonda `new Function("")` ao construir cada schema de objeto
 * e o navegador registra a violação mesmo com o erro capturado; `jitless` desliga a sonda.
 * Precisa ser o primeiro import do app.
 *
 * Escreve no objeto de configuração global do zod em vez de importá-lo: `import { z }` aqui
 * puxava o zod para o chunk de entrada e estourava o orçamento do `size-limit`.
 */
const alvo = globalThis as { __zod_globalConfig?: { jitless?: boolean } };

(alvo.__zod_globalConfig ??= {}).jitless = true;
