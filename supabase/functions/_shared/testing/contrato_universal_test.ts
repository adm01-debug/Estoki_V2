/**
 * Teste de contrato UNIVERSAL das Edge Functions.
 *
 * Por que existe: ate 25/12/2026 havia 9 `contract_test.ts` para 220 funcoes, e a maioria deles
 * so exercitava o *schema* -- nenhuma `Response` real. O efeito medido: 177 das 210 funcoes que o
 * harness consegue servir respondiam a recusa de sessao com `{ "error": "..." }` cru, fora do
 * envelope unico de `envelope.ts`, sem `code`, sem `success` e sem `x-request-id`. Era o erro mais
 * comum do sistema inteiro e nenhum teste o via, porque nenhum teste chamava as 220.
 *
 * O que este arquivo garante, para TODA funcao, sem lista escrita a mao:
 *
 *   1. toda resposta de erro (>= 400) e JSON no envelope unico: `success: false`, `code` do
 *      catalogo e `error` nao vazio -- nunca `{ error }` solto;
 *   2. `405` traz o header `Allow`, senao o cliente nao descobre o metodo certo;
 *   3. `422 VALIDATION_ERROR` traz `details` como mapa de campo -> lista de mensagens, que e o
 *      formato que o front usa para marcar o campo errado;
 *   4. nenhuma funcao escapa da varredura em silencio: quem nao e servivel esta em
 *      `NAO_SERVIVEIS`, com motivo, e funcao nova fora dessa lista reprova aqui.
 *
 * Isto NAO substitui o contract test por funcao: aqui so se checa o que vale para todas. Regra de
 * negocio, campo obrigatorio e caminho feliz continuam no `contract_test.ts` de cada uma.
 */
import { assert, assertEquals } from "std/assert";

import { CODIGOS } from "../envelope.ts";
import { CODIGO_VERSAO_NAO_SUPORTADA } from "../contracts/registry.ts";

/** Raiz de `supabase/functions/`, a dois niveis deste arquivo (`_shared/testing/`). */
const RAIZ = new URL("../../", import.meta.url);

/** Pastas de `supabase/functions` que nao sao funcao publicavel. */
const NAO_E_FUNCAO = new Set(["_shared", "tests", "node_modules"]);

/**
 * Funcoes que NAO registram servidor no topo do modulo: guardam `Deno.serve` atras de
 * `import.meta.main` e exportam o nucleo puro (`executar`, `criarHandler*`). E padrao deliberado --
 * sem ele, importar o modulo num teste subia porta e exigia `SUPABASE_URL`. O contrato delas se
 * testa pelo nucleo exportado, no `_test.ts` de cada uma.
 *
 * Esta lista e congelada de proposito: funcao nova que nao sirva e nao esteja aqui reprova, para
 * ninguem sair da varredura sem dizer por que.
 */
const NAO_SERVIVEIS: ReadonlyMap<string, string> = new Map([
  ["eventos-despachante", "kit promo-tarefas: handler via criarHandlerDespachante sob import.meta.main"],
  ["eventos-inbox", "kit promo-tarefas: handler via criarHandlerRecebedor sob import.meta.main"],
  ["tarefas-api", "kit promo-tarefas: handler via criarHandlerApi sob import.meta.main"],
  ["tarefas-inbox", "kit promo-tarefas: handler via criarHandlerInbox sob import.meta.main"],
  ["integration-amazon", "nucleo puro exportado como executar(); serve sob import.meta.main"],
  ["integration-ifood", "nucleo puro exportado como executar(); serve sob import.meta.main"],
  ["integration-mercado-livre", "nucleo puro exportado como executar(); serve sob import.meta.main"],
  ["integration-rappi", "nucleo puro exportado como executar(); serve sob import.meta.main"],
  ["integration-sap", "nucleo puro exportado como executar(); serve sob import.meta.main"],
  ["integration-totvs", "nucleo puro exportado como executar(); serve sob import.meta.main"],
]);

/**
 * Funcoes de status publico: respondem 2xx cru de proposito (sonda de saude e de balde), e 2xx
 * esta fora do envelope de ERRO. Listadas so para o relatorio final deixar claro que foram vistas.
 */
const STATUS_PUBLICO = new Set(["health", "rate-limit"]);

/**
 * Funcao cujo corpo de resposta E o contrato, em qualquer status: `health-check` devolve o mesmo
 * objeto de diagnostico com 200 ou 503, e `/admin/saude-backend` le esse objeto. Enveloper o 503
 * quebraria o painel sem resolver nada -- nenhum front trata esse corpo como erro de campo.
 * Lista congelada: entrada nova aqui so com motivo, igual a `NAO_SERVIVEIS`.
 */
const PAYLOAD_DE_STATUS = new Set(["health-check"]);

/** Codigos aceitos num envelope de erro: o catalogo de `envelope.ts` mais o da negociacao de versao. */
const CODIGOS_VALIDOS: ReadonlySet<string> = new Set<string>([
  ...Object.values(CODIGOS),
  CODIGO_VERSAO_NAO_SUPORTADA,
]);

type Handler = (req: Request) => Response | Promise<Response>;

/**
 * Chave de mentira usada como Bearer na sonda autenticada. `veioDoInterno` (`_shared/auth.ts:26`)
 * considera interna a chamada cujo Bearer e igual a `SUPABASE_SERVICE_ROLE_KEY`, entao mandar este
 * valor atravessa a guarda de sessao e leva a sonda ao caminho de VALIDACAO DE CORPO -- que e onde
 * mora o 422 e, portanto, a parte do contrato que o front usa para marcar campo. Sem isto a
 * varredura parava no 401 de toda funcao e nunca via o que vem depois da guarda.
 */
const SERVICE_ROLE_DE_MENTIRA = "contrato-service-role";

/** Ambiente minimo: sem isto 3 funcoes lancam no import (`createClient` no topo do modulo). */
function prepararAmbiente(): void {
  const dummies: Record<string, string> = {
    SUPABASE_URL: "http://contrato.local",
    SUPABASE_SERVICE_ROLE_KEY: SERVICE_ROLE_DE_MENTIRA,
    SUPABASE_ANON_KEY: "contrato-anon",
  };
  for (const [chave, valor] of Object.entries(dummies)) {
    if (!Deno.env.get(chave)) Deno.env.set(chave, valor);
  }
}

async function nomesDasFuncoes(): Promise<string[]> {
  const nomes: string[] = [];
  for await (const entrada of Deno.readDir(RAIZ)) {
    if (!entrada.isDirectory || NAO_E_FUNCAO.has(entrada.name)) continue;
    try {
      await Deno.stat(new URL(`${entrada.name}/index.ts`, RAIZ));
      nomes.push(entrada.name);
    } catch {
      // Pasta sem index.ts nao e funcao publicavel (README, _shared/, etc.).
    }
  }
  return nomes.sort();
}

/**
 * Importa a funcao com `Deno.serve` desviado e devolve o handler, sem subir porta. Query unica
 * porque outro arquivo de teste da mesma execucao pode ja ter importado o modulo -- ai o
 * `Deno.serve` real teria rodado la e nao haveria nada a capturar aqui.
 */
async function capturarHandler(nome: string): Promise<Handler | null> {
  let capturado: unknown;
  const original = Deno.serve;
  // deno-lint-ignore no-explicit-any
  (Deno as any).serve = (primeiro: unknown, segundo?: unknown) => {
    capturado = typeof primeiro === "function" ? primeiro : segundo;
    return {
      finished: Promise.resolve(),
      shutdown: () => Promise.resolve(),
      ref() {},
      unref() {},
    };
  };
  try {
    await import(`${new URL(`${nome}/index.ts`, RAIZ).href}?contrato=${crypto.randomUUID()}`);
  } finally {
    // deno-lint-ignore no-explicit-any
    (Deno as any).serve = original;
  }
  return (capturado as Handler | undefined) ?? null;
}

interface Sonda {
  readonly rotulo: string;
  readonly metodo: string;
  /** Ja serializado: permite mandar JSON invalido de proposito. */
  readonly corpo?: string;
  /** Manda o Bearer que `veioDoInterno` aceita, para passar da guarda de sessao. */
  readonly comoInterno?: boolean;
}

/**
 * As tres sondas que valem para QUALQUER funcao, sem conhecer o dominio dela:
 * metodo sem corpo, JSON ilegivel e objeto vazio (todo campo obrigatorio ausente).
 */
const SONDAS: readonly Sonda[] = [
  { rotulo: "GET sem corpo", metodo: "GET" },
  { rotulo: "POST com JSON invalido", metodo: "POST", corpo: "{" },
  { rotulo: "POST com objeto vazio", metodo: "POST", corpo: "{}" },
  // As tres acima param na guarda de sessao (401). Esta atravessa e exercita a validacao do corpo.
  { rotulo: "POST interno com objeto vazio", metodo: "POST", corpo: "{}", comoInterno: true },
  { rotulo: "POST interno com JSON invalido", metodo: "POST", corpo: "{", comoInterno: true },
];

function requisicao(sonda: Sonda): Request {
  const headers = new Headers({ origin: "https://contrato.teste" });
  if (sonda.corpo !== undefined) headers.set("content-type", "application/json");
  if (sonda.comoInterno) headers.set("authorization", `Bearer ${SERVICE_ROLE_DE_MENTIRA}`);
  return new Request("http://contrato.local/functions/v1/alvo", {
    method: sonda.metodo,
    headers,
    body: sonda.corpo,
  });
}

/** Falha descrita com funcao, sonda e corpo recebido -- senao o verde/vermelho nao diz onde olhar. */
function onde(nome: string, sonda: Sonda, extra: string): string {
  return `${nome} / ${sonda.rotulo}: ${extra}`;
}

/**
 * Checa o envelope de UMA resposta de erro. Devolve a descricao da falha, ou `null` quando passa.
 * Nao usa `assert` direto para o teste poder juntar todas as falhas numa mensagem so, em vez de
 * parar na primeira funcao errada de 210.
 */
function conferirEnvelope(
  nome: string,
  sonda: Sonda,
  status: number,
  allow: string | null,
  texto: string,
): string | null {
  let json: Record<string, unknown>;
  try {
    json = JSON.parse(texto) as Record<string, unknown>;
  } catch {
    return onde(nome, sonda, `erro ${status} nao e JSON: ${texto.slice(0, 120)}`);
  }

  if (json.success !== false) {
    return onde(nome, sonda, `erro ${status} sem "success: false" (chaves: ${Object.keys(json).join(", ")})`);
  }
  if (typeof json.code !== "string" || !CODIGOS_VALIDOS.has(json.code)) {
    return onde(nome, sonda, `erro ${status} com code fora do catalogo: ${JSON.stringify(json.code)}`);
  }
  if (typeof json.error !== "string" || !json.error.trim()) {
    return onde(nome, sonda, `erro ${status} sem mensagem em "error"`);
  }
  if (status === 405 && !allow) {
    return onde(nome, sonda, "405 sem header Allow");
  }
  if (json.code === CODIGOS.VALIDATION_ERROR && json.details !== undefined) {
    const details = json.details;
    if (typeof details !== "object" || details === null || Array.isArray(details)) {
      return onde(nome, sonda, `422 com "details" que nao e mapa de campos: ${JSON.stringify(details)}`);
    }
    for (const [campo, mensagens] of Object.entries(details as Record<string, unknown>)) {
      if (!Array.isArray(mensagens) || mensagens.some((m) => typeof m !== "string")) {
        return onde(nome, sonda, `422 com details["${campo}"] que nao e lista de mensagens`);
      }
    }
  }
  return null;
}

Deno.test("contrato universal: toda Edge Function responde erro no envelope unico", async () => {
  prepararAmbiente();
  const nomes = await nomesDasFuncoes();
  assert(nomes.length > 100, `varredura achou so ${nomes.length} funcoes -- caminho da raiz errado?`);

  const falhas: string[] = [];
  const naoServiramAgora: string[] = [];
  let servidas = 0;
  let respostasConferidas = 0;

  for (const nome of nomes) {
    let handler: Handler | null;
    try {
      handler = await capturarHandler(nome);
    } catch (erroImport) {
      const motivo = erroImport instanceof Error ? erroImport.message : String(erroImport);
      falhas.push(`${nome}: modulo nao importa (${motivo.slice(0, 160)})`);
      continue;
    }

    if (!handler) {
      naoServiramAgora.push(nome);
      continue;
    }
    servidas++;
    if (PAYLOAD_DE_STATUS.has(nome)) continue;

    for (const sonda of SONDAS) {
      let resposta: Response;
      try {
        resposta = await handler(requisicao(sonda));
      } catch (lancou) {
        const motivo = lancou instanceof Error ? lancou.message : String(lancou);
        falhas.push(onde(nome, sonda, `handler lancou em vez de responder (${motivo.slice(0, 120)})`));
        continue;
      }
      const status = resposta.status;
      const allow = resposta.headers.get("allow");
      const texto = await resposta.text();
      if (status < 400) continue; // 2xx/3xx nao e envelope de erro.
      respostasConferidas++;
      const falha = conferirEnvelope(nome, sonda, status, allow, texto);
      if (falha) falhas.push(falha);
    }
  }

  // Nao servivel E esperado so para quem esta na lista congelada, com motivo.
  const inesperadas = naoServiramAgora.filter((n) => !NAO_SERVIVEIS.has(n));
  if (inesperadas.length) {
    falhas.push(
      `funcoes que nao registram servidor e nao estao em NAO_SERVIVEIS: ${inesperadas.join(", ")}` +
        ` -- registre o motivo la (nucleo puro exportado?) ou faca a funcao chamar Deno.serve no topo.`,
    );
  }

  console.log(
    `[contrato-universal] ${nomes.length} funcoes | ${servidas} servidas | ` +
      `${naoServiramAgora.length} sem serve | ${respostasConferidas} respostas de erro conferidas | ` +
      `${STATUS_PUBLICO.size} de status publico (2xx, fora do envelope de erro)`,
  );

  assertEquals(
    falhas,
    [],
    `contrato de erro violado em ${falhas.length} ponto(s):\n  - ${falhas.join("\n  - ")}`,
  );
});

Deno.test("contrato universal: a lista NAO_SERVIVEIS nao tem entrada morta", async () => {
  prepararAmbiente();
  const nomes = new Set(await nomesDasFuncoes());
  const sumidas = [...NAO_SERVIVEIS.keys()].filter((n) => !nomes.has(n));
  assertEquals(
    sumidas,
    [],
    `NAO_SERVIVEIS cita funcao que nao existe mais: ${sumidas.join(", ")} -- tire da lista.`,
  );

  // Toda entrada precisa dizer POR QUE escapa: lista sem motivo vira esconderijo.
  const semMotivo = [...NAO_SERVIVEIS.entries()].filter(([, motivo]) => motivo.trim().length < 10);
  assertEquals(semMotivo.map(([n]) => n), [], "entrada de NAO_SERVIVEIS sem motivo descrito");
});

Deno.test("contrato universal: toda funcao de STATUS_PUBLICO existe", async () => {
  const nomes = new Set(await nomesDasFuncoes());
  const sumidas = [...STATUS_PUBLICO].filter((n) => !nomes.has(n));
  assertEquals(sumidas, [], `STATUS_PUBLICO cita funcao inexistente: ${sumidas.join(", ")}`);
});
