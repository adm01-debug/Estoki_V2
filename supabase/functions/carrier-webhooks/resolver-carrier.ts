/**
 * Resolve a transportadora do corpo bruto do webhook e o nome do segredo dela.
 *
 * As duas funcoes vivem em `_shared/webhooks.ts` desde o E-043: o replay administrativo precisa
 * da mesma regra de normalizacao para assinar o reenvio com o segredo que este handler le.
 * Reexportado para nao mudar os imports (e os testes) que ja existiam aqui.
 */
export { lerCarrier, nomeSegredoCarrier } from "../_shared/webhooks.ts";
