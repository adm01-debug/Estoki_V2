/**
 * E-111: UPDATE/DELETE no PostgREST nao retorna erro quando a RLS bloqueia a
 * linha - volta `{ error: null }` com 0 linhas afetadas. Sem `.select(...)` no fim
 * da cadeia nenhum codigo consegue saber que nada foi gravado, e a tela mostra
 * "salvo" sem ter salvado. Fecha a query com `.select("id")` e passe o resultado
 * por `exigirLinhaAfetada` (src/lib/exigirLinhaAfetada.ts).
 */

const METODOS_DE_FILTRO = new Set([
  "eq",
  "neq",
  "gt",
  "gte",
  "lt",
  "lte",
  "like",
  "ilike",
  "is",
  "in",
  "contains",
  "containedBy",
  "overlaps",
  "textSearch",
  "match",
  "not",
  "or",
  "filter",
]);

const METODOS_FINAIS = new Set(["single", "maybeSingle", "csv", "geojson", "explain"]);

function nomeDaPropriedade(membro) {
  const prop = membro.property;
  if (!prop) return null;
  if (prop.type === "Identifier") return prop.name;
  if (prop.type === "Literal" && typeof prop.value === "string") return prop.value;
  return null;
}

function ehChamada(node, nomes) {
  if (!node || node.type !== "CallExpression") return false;
  if (node.callee.type !== "MemberExpression") return false;
  return nomes.has(nomeDaPropriedade(node.callee));
}

/** Só vale para cadeias que nascem em `supabase.from(...)`; o resto é outro tipo de objeto. */
function nasceDoFrom(node) {
  let atual = node.callee.object;
  while (atual) {
    if (atual.type === "CallExpression" && atual.callee.type === "MemberExpression") {
      if (nomeDaPropriedade(atual.callee) === "from") return true;
      atual = atual.callee.object;
      continue;
    }
    if (atual.type === "MemberExpression") {
      atual = atual.object;
      continue;
    }
    return false;
  }
  return false;
}

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "UPDATE/DELETE no Supabase precisa de .select() para saber se alguma linha foi afetada.",
    },
    schema: [],
    messages: {
      semSelect:
        "UPDATE/DELETE sem .select(): RLS bloqueada ou linha inexistente volta como sucesso com 0 linhas. Termine com .select('id') e use exigirLinhaAfetada.",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (!ehChamada(node, new Set(["update", "delete"]))) return;
        if (!nasceDoFrom(node)) return;

        let atual = node;
        let viuSelect = false;

        while (atual.parent) {
          const pai = atual.parent;

          if (pai.type === "MemberExpression" && pai.object === atual) {
            const nome = nomeDaPropriedade(pai);
            if (nome === "select") {
              viuSelect = true;
            } else if (!METODOS_DE_FILTRO.has(nome) && !METODOS_FINAIS.has(nome)) {
              break;
            }
            if (!pai.parent || pai.parent.type !== "CallExpression" || pai.parent.callee !== pai) {
              break;
            }
            atual = pai.parent;
            continue;
          }

          break;
        }

        if (!viuSelect) {
          context.report({ node, messageId: "semSelect" });
        }
      },
    };
  },
};
