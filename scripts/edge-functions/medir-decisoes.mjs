// Remede as decisoes das edge functions publicadas em producao.
//
// Uso: node scripts/edge-functions/medir-decisoes.mjs [--escrever]
// Fonte: inventario/estado/banco.json (lista publicada medida na API), o fonte de
// cada funcao em supabase/functions/<slug>/index.ts e inventario/estado/edges.json
// (chamadores por pasta). Sem --escrever so imprime o resumo — nada e alterado.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RAIZ = process.cwd();
const ARQUIVO = join(RAIZ, "scripts/edge-functions/decisao-edges.json");
const FUNCOES = join(RAIZ, "supabase/functions");

// Funcoes que existem para rodar antes de haver sessao (contrato de plataforma).
const POR_DESIGN = new Set([
  "auth-login",
  "auth-register",
  "auth-recover",
  "auth-refresh",
  "auth-verify",
  "health",
  "webauthn-register",
  "webauthn-authenticate",
  "webauthn-options",
]);

const GUARDA =
  /\b(exigirSessao|exigirSessaoOuCron|exigirAdmin|veioDoInterno|veioDoCron|usuarioDaSessao|tokenDoBearer)\b/;
// Delegacao de sessao: o cliente e criado com o Authorization do chamador e a RLS decide.
const SESSAO_DO_CHAMADOR = /Authorization:\s*req\.headers\.get\(\s*["']Authorization["']/;
// Barramento de eventos: a guarda mora nas fabricas de handler, nao no index.ts do slug.
// `criarHandlerDespachante` recusa sem `x-cron-secret` == PROMO_EVENTOS_CRON_SECRET e
// `criarHandlerRecebedor` exige a assinatura HMAC do emissor — medido em _shared/promo-tarefas/eventos.ts:195-196.
const GUARDA_BARRAMENTO = /\bcriarHandler(Despachante|Recebedor)\b/;

const banco = JSON.parse(readFileSync(join(RAIZ, "inventario/estado/banco.json"), "utf8"));
const edges = JSON.parse(readFileSync(join(RAIZ, "inventario/estado/edges.json"), "utf8"));
const atual = JSON.parse(readFileSync(ARQUIVO, "utf8"));

const publicadas = banco.edge_functions.publicadas;
const porSlug = new Map(publicadas.map((p) => [p.slug, p]));

function fonte(slug) {
  const caminho = join(FUNCOES, slug, "index.ts");
  return existsSync(caminho) ? readFileSync(caminho, "utf8") : null;
}

function ehPorDesign(slug, src) {
  if (POR_DESIGN.has(slug)) return true;
  if (!slug.startsWith("auth-")) return false;
  // Prefixo auth- nao basta: `auth-session-list`/`auth-session-revoke` exigem sessao de admin
  // antes de devolver qualquer dado — nao sao fluxo publico pre-sessao. Guarda detectada vence.
  return !(GUARDA.test(src ?? "") || SESSAO_DO_CHAMADOR.test(src ?? ""));
}

// Mesma regua de scripts/edge-functions/medir-stubs.mjs: "eco" devolve o proprio body
// recebido com selo de sucesso e nao le nem escreve o WMS — nao e funcionalidade.
const ECO = /\.\.\.\s*(v|__v|validation)\.data|\.\.\.\s*body\b|\{\s*ok:\s*true,\s*fn:/;

function classificar(slug, src, total) {
  if (!src) return "sem-codigo-no-repo";
  // Stub de eco sem chamador no repo: nao ha funcionalidade a preservar — nem quando
  // o nome esta na lista de fluxo publico (auth-social-login devolve o proprio body).
  if (ECO.test(src) && !/\.from\(|\.rpc\(/.test(src) && total === 0) return "remover";
  if (ehPorDesign(slug, src)) return "publica-por-design";
  if (GUARDA.test(src) || SESSAO_DO_CHAMADOR.test(src) || GUARDA_BARRAMENTO.test(src))
    return "mantem";
  if (total > 0) return "precisa-guarda";
  return "revisar";
}

function chamadores(slug) {
  const e = edges.edge_functions[slug];
  if (!e || !e.chamada_em) return 0;
  return Object.values(e.chamada_em).reduce((a, b) => a + b, 0);
}

const decisoes = [];

// As decisoes de 24/11 foram tomadas lendo cada funcao. Esta remedicao nao as
// derruba com regex: ela corrige o que ficou velho (funcao republicada, funcao que
// deixou de existir, funcao que entrou depois) e marca o que ainda precisa de olho
// humano como "revisar" — nunca "remover" automaticamente.
for (const slug of [...porSlug.keys()].sort()) {
  const pub = porSlug.get(slug);
  const src = fonte(slug);
  const total = chamadores(slug);
  const anterior = atual.funcoes.find((f) => f.slug === slug);
  // A decisao antiga so vale enquanto e prova de leitura: "mantem" (dono confirmado)
  // e "stub-sem-implementacao" (veio do medidor de stubs). As demais sao remedidas,
  // porque a funcao pode ter virado stub ou ganhado guarda depois de 24/11 — era o
  // que mantinha "auth-social-login" congelada como "publica-por-design".
  const decididoAntes = anterior && ["mantem", "stub-sem-implementacao"].includes(anterior.decisao);
  const decisao = decididoAntes ? anterior.decisao : classificar(slug, src, total);
  const motivo = decididoAntes
    ? anterior.motivo
    : decisao === "mantem"
      ? GUARDA_BARRAMENTO.test(src ?? "")
        ? "barramento de eventos: guarda x-cron-secret/assinatura nas fabricas de handler (_shared/promo-tarefas/eventos.ts)"
        : "index.ts verifica a sessao (_shared/auth.ts) ou cria o cliente com o Authorization do chamador"
      : decisao === "publica-por-design"
        ? "existe para rodar antes de haver sessao (auth/login/fluxo publico)"
        : decisao === "precisa-guarda"
          ? `sem guarda de sessao e chamada ${total}x pelo app — adicionar exigirSessao`
          : decisao === "sem-codigo-no-repo"
            ? "publicada mas sem pasta/index.ts no repo — ninguem consegue auditar nem corrigir"
            : decisao === "remover"
              ? "stub de eco (devolve o proprio body com selo de sucesso), nao le nem escreve o WMS e nao tem chamador no repo"
              : "sem guarda de sessao e sem chamador no repo; decisao manual pendente";
  decisoes.push({
    slug,
    decisao,
    motivo,
    verify_jwt: pub.verify_jwt,
    versao: pub.versao,
    atualizada_em: pub.atualizada_em,
  });
}

const jaEmitido = new Set(decisoes.map((d) => d.slug));

// Funcoes que tem fonte no repo e nunca foram implantadas. Sem isto elas ficavam fora do
// arquivo e cada agente recomecava a analise: sao 118 pastas, quase todas de dominio real
// (NFe, contagem, picking, relatorios). "nao-publicada" nao e decisao de negocio, e o
// estado medido: nada em producao, nada para o app chamar, nada para remover do repo.
const semDeploy = new Set(banco.edge_functions?.no_repo_sem_deploy ?? []);

// Preserva o historico: funcao que estava no arquivo e nao esta mais publicada
// continua registrada como "removido" (prova ao vivo e HTTP 404 com a chave publica),
// para o proximo agente nao recriar uma funcao que ja foi decidida. Funcao com fonte no
// repo entra como "nao-publicada" mais abaixo, nao como "removido": nada saiu de producao.
for (const antiga of atual.funcoes) {
  if (porSlug.has(antiga.slug) || jaEmitido.has(antiga.slug) || semDeploy.has(antiga.slug))
    continue;
  decisoes.push({
    ...antiga,
    decisao: "removido",
    motivo:
      antiga.decisao === "removido" || antiga.decisao === "remover"
        ? antiga.motivo
        : `${antiga.motivo} | nao estava publicada na remedicao de ${new Date().toISOString().slice(0, 10)}`,
  });
  jaEmitido.add(antiga.slug);
}

// Funcoes com fonte no repo e sem deploy entram como "nao-publicada" (ver semDeploy acima).
// O snapshot `banco.json` e a medicao da producao e fica velho a cada funcao nova: funcao
// criada depois dele nao estava em `no_repo_sem_deploy` e ficava sem entrada no arquivo,
// reprovando `src/lib/__tests__/funcoes-edge-sem-chamador.test.ts` (F175). Por isso o
// conjunto e a uniao do snapshot com o que existe no disco agora.
const comFonte = readdirSync(FUNCOES)
  .filter((nome) => !nome.startsWith("_") && existsSync(join(FUNCOES, nome, "index.ts")))
  .sort();

for (const slug of new Set([...semDeploy, ...comFonte])) {
  if (porSlug.has(slug) || jaEmitido.has(slug)) continue;
  const anterior = atual.funcoes.find((f) => f.slug === slug);
  // "removido" com versao significa que ja esteve implantada e saiu de producao: e decisao
  // de negocio e nao pode virar "nao-publicada". Sem versao, nunca saiu de producao.
  if (anterior && anterior.decisao === "removido" && anterior.versao != null) {
    decisoes.push(anterior);
    jaEmitido.add(slug);
    continue;
  }
  const src = fonte(slug);
  decisoes.push({
    slug,
    decisao: "nao-publicada",
    motivo: src
      ? "tem index.ts no repo e nunca foi implantada: nao ha endpoint publico nem chamador no app"
      : "listada como sem deploy sem pasta/index.ts no repo: nada a implantar",
    verify_jwt: null,
    versao: null,
    atualizada_em: null,
  });
  jaEmitido.add(slug);
}

decisoes.sort((a, b) => a.slug.localeCompare(b.slug));
const resumo = decisoes.reduce((acc, d) => ((acc[d.decisao] = (acc[d.decisao] ?? 0) + 1), acc), {});
const novo = {
  _medido_em: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
  _fonte:
    "inventario/estado/banco.json (publicadas) + supabase/functions/**/index.ts + inventario/estado/edges.json",
  _gerado_por: "node scripts/edge-functions/medir-decisoes.mjs --escrever",
  _criterios: {
    "publica-por-design": "existe para rodar antes de haver sessao (auth/health/webauthn)",
    mantem:
      "index.ts verifica a sessao (exigirSessao/exigirSessaoOuCron/usuarioDaSessao/getUser/veioDoCron/veioDoInterno)",
    "precisa-guarda": "sem guarda e chamada pelo app",
    remover: "sem guarda, sem chamador no repo (remocao exige autorizacao)",
    "sem-codigo-no-repo": "publicada em producao sem fonte versionado",
    "nao-publicada":
      "tem fonte no repo e nunca foi implantada: nenhum endpoint publico, nenhum chamador no app; publicado so consome slot do plano",
    revisar:
      "sem guarda detectavel e sem chamador no repo: decisao manual pendente (nao remover por atacado)",
    removido: "ja removida de producao; prova ao vivo: HTTP 404 com a chave publica",
  },
  funcoes: decisoes,
};

console.log("publicadas:", publicadas.length);
console.log("resumo:", resumo);
console.log(
  "remover:",
  decisoes
    .filter((d) => d.decisao === "remover")
    .map((d) => d.slug)
    .join(", ") || "(nenhuma)"
);
console.log(
  "revisar:",
  decisoes
    .filter((d) => d.decisao === "revisar")
    .map((d) => d.slug)
    .join(", ") || "(nenhuma)"
);
console.log(
  "sem-codigo-no-repo:",
  decisoes
    .filter((d) => d.decisao === "sem-codigo-no-repo")
    .map((d) => d.slug)
    .join(", ") || "(nenhuma)"
);

if (process.argv.includes("--escrever")) {
  writeFileSync(ARQUIVO, JSON.stringify(novo, null, 2) + "\n");
  console.log("escrito:", ARQUIVO);
}
