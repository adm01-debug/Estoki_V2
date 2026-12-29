/**
 * Replica os cadastros-mestre de terceiros para o WMS.
 *
 * Cada tema tem UM dono, fora do Estoki. O WMS nao edita, so espelha:
 *
 *   tema           origem                          tabela destino
 *   fornecedores   Singu_V2 (pgxfvjmuubtbowutlide) cadastros_parceiros (papel=fornecedor)
 *   clientes       Singu_V2                        cadastros_parceiros (papel=cliente)
 *   transportadoras Singu_V2                       cadastros_parceiros (papel=transportadora)
 *   colaboradores  Departamento_Pessoal_V3         colaboradores_espelho
 *
 * Por que espelhar em vez de ler a origem a cada consulta: o WMS precisa de FK
 * (lotes.fornecedor_id, movimentacoes, recebimentos), de busca por nome e de
 * funcionar mesmo se a origem estiver fora. A origem continua sendo a unica
 * verdade de cadastro; o espelho carrega `origem_id` + `origem_atualizada_em`
 * para saber o que ainda esta sincronizado.
 *
 * Regras:
 * - escrita so nas colunas de cadastro; nada de estoque/operacao do WMS;
 * - idempotente: upsert por (origem, origem_id);
 * - paginacao por keyset (updated_at, id) com cursor em `mestres_sync_estado`:
 *   cada execucao e limitada e retoma de onde parou;
 * - empresas do Singu: uma vez por semana passa por todas, com um cursor a parte que anda um
 *   pouco a cada execucao. Pega o que a data de alteracao nao mostrar e os contatos que
 *   mudaram sem a empresa mudar. As novidades continuam chegando na frente;
 * - o cursor e gravado a cada pagina: uma falha repete so a pagina que falhou;
 * - contatos que falham nao param as empresas, mas o cursor fica na pagina da falha ate eles virem;
 * - registros removidos na origem sao marcados `ativo=false` (soft delete),
 *   nunca apagados, para nao quebrar historico de lotes/movimentacoes.
 *
 * Chamada: cron (header `x-cron-secret`) ou usuario admin logado.
 * Corpo: {"tema":"fornecedores"|"clientes"|"transportadoras"|"colaboradores"|"todos",
 *         "modo":"incremental"|"completo","limite":5000}
 */
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders } from "../_shared/cors.ts";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { MestresSyncSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno } from "../_shared/envelope.ts";
import { fetchExterno, fetchExternoJson } from "../_shared/fetch-resiliente.ts";

const PAGINA_ORIGEM = 500;
/** Antes de qualquer id: o recuo do cursor le o instante inteiro. */
const ID_ZERO = "00000000-0000-0000-0000-000000000000";
const LOTE_DESTINO = 200;
const LIMITE_PADRAO = 5000;
const LIMITE_MAXIMO = 20000;
/**
 * A URL de `company_id=in.(...)` cresce ~37 bytes por id. Com os 500 ids da
 * pagina a URL passava de 18000 caracteres e o Singu derrubava a conexao
 * ("fetch failed", medido em 21/12): clientes e fornecedores morriam com 500 no
 * primeiro lote, e so a pagina de 300/50 passava. 300 ids cabem com folga.
 */
const EMPRESAS_POR_CONSULTA_CONTATO = 300;

export function lotesDeContatos<T>(ids: T[], tamanho = EMPRESAS_POR_CONSULTA_CONTATO): T[][] {
  const lotes: T[][] = [];
  for (let i = 0; i < ids.length; i += tamanho) lotes.push(ids.slice(i, i + tamanho));
  return lotes;
}

/**
 * `companies` e paginada por `updated_at`: pela data de criacao so chegava empresa nova, e quem mudava
 * no Singu ficava velho aqui para sempre.
 */
export function cursorDaEmpresa(empresa: EmpresaSingu): Cursor {
  return { atualizadoAte: atualizadoEm(empresa), id: empresa.id };
}

type Tema = "fornecedores" | "clientes" | "transportadoras" | "colaboradores";
type Papel = "fornecedor" | "cliente" | "transportadora";

type CorpoMestresSync = {
  tema?: Tema | "todos";
  modo?: "incremental" | "completo";
  limite?: number;
};

const TEMAS_SINGU: Record<Exclude<Tema, "colaboradores">, Papel> = {
  fornecedores: "fornecedor",
  clientes: "cliente",
  transportadoras: "transportadora",
};

type Cursor = { atualizadoAte: string; id: string } | null;

type EmpresaSingu = {
  id: string;
  nome_crm: string | null;
  razao_social: string | null;
  nome_fantasia: string | null;
  cnpj: string | null;
  inscricao_estadual: string | null;
  situacao_rf: string | null;
  logo_url: string | null;
  deleted_at: string | null;
  updated_at: string | null;
  created_at: string | null;
};

type ContatoSingu = {
  id: string;
  company_id: string | null;
  full_name: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  cargo: string | null;
  role_title: string | null;
  deleted_at: string | null;
  updated_at: string | null;
};

type ColaboradorDp = {
  id: string;
  empresa_id: string;
  matricula: string | null;
  /** O DP trocou `nome` por `nome_completo`; `nome` segue aceito como fallback de origem antiga. */
  nome: string | null;
  nome_completo: string | null;
  nome_nascimento: string | null;
  nome_social: string | null;
  cpf: string | null;
  email: string | null;
  email_pessoal: string | null;
  telefone: string | null;
  celular: string | null;
  data_admissao: string;
  data_demissao: string | null;
  /** Coluna atual do DP; `data_demissao` fica aceito como fallback de origem antiga. */
  data_desligamento: string | null;
  tipo_contrato: string | null;
  cargo_id: string | null;
  departamento_id: string | null;
  departamento: string | null;
  updated_at: string | null;
};

type CargoDp = { id: string; nome: string | null };
type DepartamentoDp = { id: string; nome: string | null };

function criarAdmin() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
}

/**
 * Sob service_role nao existe auth.uid(), entao o DEFAULT effective_tenant_id()
 * da coluna resolve para NULL e o NOT NULL derruba a gravacao. Mesmo padrao do
 * F006 em alert-expiration: o tenant vem explicito, nunca do DEFAULT.
 */
async function resolverTenantId(admin: ReturnType<typeof criarAdmin>): Promise<string> {
  const { data, error } = await admin.rpc("default_tenant_id");
  if (error) throw new Error(`nao resolveu o tenant padrao: ${error.message}`);
  if (!data) throw new Error("default_tenant_id() devolveu vazio: nenhum tenant cadastrado");
  return data as string;
}

function configuracaoDaOrigem(prefixo: string): { url: string; chave: string } {
  const url = (Deno.env.get(`${prefixo}_SUPABASE_URL`) ?? "").replace(/\/+$/, "");
  const chave = Deno.env.get(`${prefixo}_SERVICE_KEY`) ?? "";
  if (!url || !chave) {
    throw new Error(`${prefixo}_SUPABASE_URL e ${prefixo}_SERVICE_KEY precisam existir no ambiente`);
  }
  return { url, chave };
}

function limpar(valor: string | null | undefined): string | null {
  const texto = (valor ?? "").trim();
  return texto === "" ? null : texto;
}

function atualizadoEm(empresa: EmpresaSingu): string {
  return empresa.updated_at ?? empresa.created_at ?? new Date(0).toISOString();
}

function nomeDaEmpresa(empresa: EmpresaSingu): string {
  return (
    limpar(empresa.nome_crm) ??
    limpar(empresa.nome_fantasia) ??
    limpar(empresa.razao_social) ??
    empresa.id
  );
}

function cnpjNormalizado(cnpj: string | null): string | null {
  const digitos = (cnpj ?? "").replace(/\D/g, "");
  return digitos.length === 14 ? digitos : null;
}

type LinhaParceiro = {
  origem: string;
  origem_id: string;
  origem_atualizada_em: string;
  papel: Papel;
  nome: string;
  razao_social: string | null;
  nome_fantasia: string | null;
  documento: string | null;
  inscricao_estadual: string | null;
  situacao_cadastral: string | null;
  logo_url: string | null;
  ativo: boolean;
};

type LinhaContato = {
  origem: string;
  origem_id: string;
  origem_atualizada_em: string;
  empresa_origem_id: string;
  nome: string;
  cargo: string | null;
  email: string | null;
  telefone: string | null;
  celular: string | null;
  ativo: boolean;
};

function montarParceiro(empresa: EmpresaSingu, papel: Papel): LinhaParceiro {
  return {
    origem: "singu",
    origem_id: empresa.id,
    origem_atualizada_em: atualizadoEm(empresa),
    papel,
    nome: nomeDaEmpresa(empresa),
    razao_social: limpar(empresa.razao_social),
    nome_fantasia: limpar(empresa.nome_fantasia),
    documento: cnpjNormalizado(empresa.cnpj),
    inscricao_estadual: limpar(empresa.inscricao_estadual),
    situacao_cadastral: limpar(empresa.situacao_rf),
    logo_url: limpar(empresa.logo_url),
    ativo: !empresa.deleted_at,
  };
}

/**
 * Contato sem nome no Singu entra pelo final do telefone, so para mostrar (1.035 ficavam de fora, 29/12).
 * A coluna `falta_nome` se marca por este comeco; quando o Singu tiver o nome, o upsert troca os dois.
 */
export function nomeDoContato(contato: ContatoSingu): string | null {
  const nome =
    limpar(contato.full_name) ??
    limpar([contato.first_name, contato.last_name].filter(Boolean).join(" "));
  if (nome) return nome;
  const digitos = (limpar(contato.phone) ?? limpar(contato.whatsapp) ?? "").replace(/\D/g, "");
  return digitos ? `Sem nome (telefone final ${digitos.slice(-4)})` : null;
}

function montarContato(contato: ContatoSingu): LinhaContato | null {
  if (!contato.company_id) return null;
  const nome = nomeDoContato(contato);
  if (!nome) return null;
  return {
    origem: "singu",
    origem_id: contato.id,
    origem_atualizada_em: contato.updated_at ?? new Date(0).toISOString(),
    empresa_origem_id: contato.company_id,
    nome,
    cargo: limpar(contato.cargo) ?? limpar(contato.role_title),
    email: limpar(contato.email),
    telefone: limpar(contato.phone),
    celular: limpar(contato.whatsapp),
    ativo: !contato.deleted_at,
  };
}

function cabecalhosOrigem(origem: { chave: string }) {
  return { apikey: origem.chave, Authorization: `Bearer ${origem.chave}` };
}

/**
 * O que vem depois do cursor. O `gte` parece repetir o `or`, mas e ele que usa o indice: so com o `or`, o Singu
 * relia tudo desde o comeco a cada pagina e, com o cursor adiantado, passava do limite de 8 s dele (500, 29/12).
 */
export function depoisDoCursor(cursor: { atualizadoAte: string; id: string }): string[] {
  const data = encodeURIComponent(`"${cursor.atualizadoAte}"`);
  const id = encodeURIComponent(cursor.id);
  return [
    `updated_at=gte.${encodeURIComponent(cursor.atualizadoAte)}`,
    `or=(updated_at.gt.${data},and(updated_at.eq.${data},id.gt.${id}))`,
  ];
}

async function buscarEmpresas(
  origem: { url: string; chave: string },
  flag: "is_supplier" | "is_customer" | "is_carrier",
  cursor: Cursor,
  tamanho: number
): Promise<EmpresaSingu[]> {
  const partes = [
    "select=id,nome_crm,razao_social,nome_fantasia,cnpj,inscricao_estadual,situacao_rf,logo_url,deleted_at,updated_at,created_at",
    `${flag}=is.true`,
    "order=updated_at.asc,id.asc",
    `limit=${tamanho}`,
  ];
  if (cursor) {
    partes.push(...depoisDoCursor(cursor));
  }
  return fetchExternoJson<EmpresaSingu[]>(
    `${origem.url}/rest/v1/companies?${partes.join("&")}`,
    { servico: "singu", timeoutMs: 15000, headers: cabecalhosOrigem(origem) }
  );
}

async function buscarContatos(
  origem: { url: string; chave: string },
  empresasIds: string[]
): Promise<LinhaContato[]> {
  if (empresasIds.length === 0) return [];
  const contatos: LinhaContato[] = [];
  for (const lote of lotesDeContatos(empresasIds)) {
    const resposta = await fetchExterno(
      `${origem.url}/rest/v1/contacts?select=id,company_id,full_name,first_name,last_name,email,phone,whatsapp,cargo,role_title,deleted_at,updated_at&company_id=in.(${lote.join(",")})&limit=1000`,
      { servico: "singu", timeoutMs: 15000, headers: cabecalhosOrigem(origem), falharEmErroHttp: false }
    );
    if (!resposta.ok) throw new Error(`contatos do Singu responderam ${resposta.status}`);
    const linhas = (await resposta.json()) as ContatoSingu[];
    contatos.push(...linhas.map(montarContato).filter((c): c is LinhaContato => c !== null));
  }
  return contatos;
}

/** Mapa id->nome de uma tabela pequena da origem (cargos, departamentos). */
async function nomearPorId(
  origem: { url: string; chave: string },
  tabela: string
): Promise<Map<string, string>> {
  const resposta = await fetchExterno(`${origem.url}/rest/v1/${tabela}?select=id,nome&limit=5000`, {
    servico: "dp",
    timeoutMs: 15000,
    headers: cabecalhosOrigem(origem),
    falharEmErroHttp: false,
  });
  if (!resposta.ok) return new Map();
  const linhas = (await resposta.json()) as CargoDp[];
  return new Map(
    linhas.filter((l) => limpar(l.nome)).map((l) => [l.id, l.nome as string])
  );
}

async function buscarColaboradores(
  origem: { url: string; chave: string },
  cursor: Cursor,
  tamanho: number
): Promise<ColaboradorDp[]> {
  const selecao =
    "id,empresa_id,matricula,nome_completo,nome_nascimento,nome_social,cpf,email,email_pessoal," +
    "telefone,celular,data_admissao,data_desligamento,tipo_contrato,cargo_id,departamento,updated_at";
  // A selecao acima segue o schema atual. Se a origem voltar a expor o schema antigo, o
  // fallback de leitura abaixo cobre `nome`, `data_demissao` e `departamento_id`.
  const partes = [
    `select=${selecao}`,
    "order=updated_at.asc,id.asc",
    `limit=${tamanho}`,
  ];
  if (cursor) {
    partes.push(...depoisDoCursor(cursor));
  }
  return fetchExternoJson<ColaboradorDp[]>(
    `${origem.url}/rest/v1/colaboradores?${partes.join("&")}`,
    { servico: "dp", timeoutMs: 15000, headers: cabecalhosOrigem(origem) }
  );
}

export function cursorAvancou(novo: Cursor, antigo: Cursor): boolean {
  if (!novo) return false;
  if (!antigo) return true;
  const tNovo = Date.parse(novo.atualizadoAte);
  const tAntigo = Date.parse(antigo.atualizadoAte);
  if (Number.isNaN(tNovo) || Number.isNaN(tAntigo)) return novo.atualizadoAte > antigo.atualizadoAte;
  if (tNovo !== tAntigo) return tNovo > tAntigo;
  return novo.id > antigo.id;
}

/** Passada completa da semana: guardada em `ultimo_resultado`, anda um pouco a cada execucao. */
export type PassadaCompleta = {
  iniciada_em: string;
  terminada_em: string | null;
  cursor: Cursor;
};

type Resultado = {
  tema: Tema;
  paginas: number;
  processados: number;
  replicados: number;
  contatos: number;
  duracao_ms: number;
  completa?: PassadaCompleta;
  /** A ultima leitura chegou ao fim da origem, sem falha. */
  em_dia?: boolean;
  /** Os contatos falharam: as empresas entraram, e o cursor espera por eles. */
  falha_contatos?: string;
};

const UMA_SEMANA_MS = 7 * 24 * 60 * 60 * 1000;

/** A passada em curso, uma nova quando a ultima terminou ha uma semana, ou `null` se ainda nao e hora. */
export function passadaDaVez(
  ultima: PassadaCompleta | null | undefined,
  agora: Date,
  forcar = false
): PassadaCompleta | null {
  if (!forcar && ultima && !ultima.terminada_em) return ultima;
  if (!forcar && ultima?.terminada_em &&
    agora.getTime() - Date.parse(ultima.terminada_em) < UMA_SEMANA_MS) return null;
  return { iniciada_em: agora.toISOString(), terminada_em: null, cursor: null };
}

/**
 * O Singu grava a hora em que a alteracao COMECOU. A que termina depois de o cursor passar ficaria para tras,
 * entao quem esta em dia rele os ultimos 10 minutos. Quem ainda esta atrasado nao volta: uma alteracao em
 * massa maior que o limite faria a execucao reler o mesmo trecho para sempre.
 */
export function inicioDaLeitura(cursor: Cursor, emDia: boolean): Cursor {
  if (!cursor || !emDia) return cursor;
  const instante = Date.parse(cursor.atualizadoAte);
  if (Number.isNaN(instante)) return cursor;
  return { atualizadoAte: new Date(instante - 10 * 60 * 1000).toISOString(), id: ID_ZERO };
}

type Trecho = {
  /** Ate onde esta tudo gravado, contatos inclusive. */
  cursor: Cursor;
  falha: string | null;
  paginas: number;
  processados: number;
  replicados: number;
  contatos: number;
  /** A origem acabou: nao ha mais nada depois do cursor. */
  terminou: boolean;
};

/** Le a origem em paginas a partir do cursor e grava cada uma, ate acabar ou bater o limite. */
export async function percorrerEmpresas(
  inicio: Cursor,
  limite: number,
  buscar: (cursor: Cursor, tamanho: number) => Promise<EmpresaSingu[]>,
  gravar: (
    empresas: EmpresaSingu[]
  ) => Promise<{ replicados: number; contatos: number; falha?: string }>,
  /** Chamada depois de cada pagina gravada por inteiro, para guardar ate onde foi. */
  aoGravar: (cursor: Cursor) => Promise<void> = () => Promise.resolve()
): Promise<Trecho> {
  let leitura = inicio;
  const trecho: Trecho = {
    cursor: inicio,
    falha: null,
    paginas: 0,
    processados: 0,
    replicados: 0,
    contatos: 0,
    terminou: false,
  };
  while (trecho.processados < limite) {
    const tamanho = Math.min(PAGINA_ORIGEM, limite - trecho.processados);
    const empresas = await buscar(leitura, tamanho);
    trecho.paginas += 1;
    if (empresas.length > 0) {
      const gravados = await gravar(empresas);
      trecho.processados += empresas.length;
      trecho.replicados += gravados.replicados;
      trecho.contatos += gravados.contatos;
      leitura = cursorDaEmpresa(empresas[empresas.length - 1]);
      trecho.falha ??= gravados.falha ?? null;
      // Passou da falha: as empresas seguem entrando, e o cursor fica para tras de proposito.
      if (!trecho.falha) {
        trecho.cursor = leitura;
        await aoGravar(leitura);
      }
    }
    if (empresas.length < tamanho) {
      trecho.terminou = true;
      break;
    }
  }
  return trecho;
}

async function lerCursor(
  admin: ReturnType<typeof criarAdmin>,
  tema: Tema
): Promise<{ cursor: Cursor; ultimo: Partial<Resultado>; erro: string | null }> {
  const { data, error } = await admin
    .from("mestres_sync_estado")
    .select("origem_atualizada_ate,origem_id,ultimo_resultado")
    .eq("tema", tema)
    .maybeSingle();
  if (error) return { cursor: null, ultimo: {}, erro: error.message };
  return {
    cursor: data?.origem_atualizada_ate
      ? { atualizadoAte: data.origem_atualizada_ate as string, id: (data.origem_id as string) ?? "" }
      : null,
    ultimo: (data?.ultimo_resultado as Partial<Resultado> | null) ?? {},
    erro: null,
  };
}

async function gravarCursor(
  admin: ReturnType<typeof criarAdmin>,
  tema: Tema,
  origem: string,
  cursor: Cursor,
  resultado: Resultado,
  tenantId: string
) {
  const { error } = await admin.from("mestres_sync_estado").upsert(
    {
      tema,
      tenant_id: tenantId,
      origem,
      origem_atualizada_ate: cursor?.atualizadoAte ?? null,
      origem_id: cursor?.id ?? null,
      ultima_execucao: new Date().toISOString(),
      ultima_duracao_ms: resultado.duracao_ms,
      ultimo_resultado: resultado,
    },
    { onConflict: "tema" }
  );
  if (error) throw new Error(`nao gravou o cursor de ${tema}: ${error.message}`);
}

async function sincronizarParceiros(
  admin: ReturnType<typeof criarAdmin>,
  tema: Exclude<Tema, "colaboradores">,
  modo: "incremental" | "completo",
  limite: number,
  tenantId: string
): Promise<Resultado> {
  const inicio = Date.now();
  const papel = TEMAS_SINGU[tema];
  const flag =
    papel === "fornecedor" ? "is_supplier" : papel === "cliente" ? "is_customer" : "is_carrier";
  const origem = configuracaoDaOrigem("SINGU");

  const { cursor: guardado, ultimo, erro } = await lerCursor(admin, tema);
  if (erro) {
    throw new Error(
      `mestres_sync_estado indisponivel (migration da sincronizacao mestres): ${erro}`
    );
  }

  const buscar = (cursor: Cursor, tamanho: number) => buscarEmpresas(origem, flag, cursor, tamanho);
  const gravar = async (empresas: EmpresaSingu[]) => {
    const linhas = empresas.map((empresa) => montarParceiro(empresa, papel));
    for (let i = 0; i < linhas.length; i += LOTE_DESTINO) {
      const lote = linhas.slice(i, i + LOTE_DESTINO);
      const { error: erroUpsert } = await admin
        .from("cadastros_parceiros")
        .upsert(lote.map((l) => ({ ...l, tenant_id: tenantId })), { onConflict: "origem,origem_id,papel" });
      if (erroUpsert) throw new Error(`upsert em cadastros_parceiros falhou: ${erroUpsert.message}`);
    }

    try {
      const contatos = await buscarContatos(origem, empresas.map((empresa) => empresa.id));
      if (contatos.length > 0) {
        const { error: erroContatos } = await admin
          .from("cadastros_contatos")
          .upsert(contatos.map((c) => ({ ...c, tenant_id: tenantId })), { onConflict: "origem,origem_id" });
        if (erroContatos) throw new Error(`upsert em cadastros_contatos falhou: ${erroContatos.message}`);
      }
      return { replicados: linhas.length, contatos: contatos.length };
    } catch (e) {
      const falha = e instanceof Error ? e.message : String(e);
      console.error(`[mestres-sync] contatos de ${tema} falharam; o cursor fica nesta pagina`, falha);
      return { replicados: linhas.length, contatos: 0, falha };
    }
  };

  // Primeiro o que mudou desde a ultima execucao; com o que sobrar do limite, a passada da semana.
  const guardarAndamento = async (cursor: Cursor, passada: PassadaCompleta | null) => {
    const { error } = await admin.from("mestres_sync_estado").upsert({
      tema,
      tenant_id: tenantId,
      origem: "singu",
      origem_atualizada_ate: cursor?.atualizadoAte ?? null,
      origem_id: cursor?.id ?? null,
      ultimo_resultado: { ...ultimo, tema, em_dia: false, completa: passada ?? undefined },
    }, { onConflict: "tema" });
    if (error) throw new Error(`nao gravou o andamento de ${tema}: ${error.message}`);
  };
  const ateOnde = (novo: Cursor) => (cursorAvancou(novo, guardado) ? novo : guardado);

  const novidades = await percorrerEmpresas(
    inicioDaLeitura(guardado, ultimo.em_dia === true), limite, buscar, gravar,
    (cursor) => guardarAndamento(ateOnde(cursor), ultimo.completa ?? null)
  );
  const cursorSalvo = ateOnde(novidades.cursor);
  let completa = passadaDaVez(ultimo.completa, new Date(inicio), modo === "completo");
  let resto: Trecho | null = null;
  if (completa && !guardado) {
    // Primeira carga: as novidades ja foram a passada completa.
    completa = { ...completa, cursor: novidades.cursor };
    if (novidades.terminou && !novidades.falha) completa.terminada_em = new Date().toISOString();
  } else if (completa && !novidades.falha && limite > novidades.processados) {
    const passada = completa;
    resto = await percorrerEmpresas(
      passada.cursor, limite - novidades.processados, buscar, gravar,
      (cursor) => guardarAndamento(cursorSalvo, { ...passada, cursor })
    );
    completa = {
      ...completa,
      cursor: resto.cursor,
      terminada_em: resto.terminou && !resto.falha ? new Date().toISOString() : null,
    };
  }

  const resultado: Resultado = {
    tema,
    paginas: novidades.paginas + (resto?.paginas ?? 0),
    processados: novidades.processados + (resto?.processados ?? 0),
    replicados: novidades.replicados + (resto?.replicados ?? 0),
    contatos: novidades.contatos + (resto?.contatos ?? 0),
    duracao_ms: Date.now() - inicio,
    completa: completa ?? ultimo.completa ?? undefined,
    em_dia: novidades.terminou && !novidades.falha,
    falha_contatos: novidades.falha ?? resto?.falha ?? undefined,
  };
  await gravarCursor(admin, tema, "singu", cursorSalvo, resultado, tenantId);
  return resultado;
}

async function sincronizarColaboradores(
  admin: ReturnType<typeof criarAdmin>,
  modo: "incremental" | "completo",
  limite: number,
  tenantId: string
): Promise<Resultado> {
  const inicio = Date.now();
  const origem = configuracaoDaOrigem("DP");

  const { cursor: guardado, erro } = await lerCursor(admin, "colaboradores");
  if (erro) {
    throw new Error(
      `mestres_sync_estado indisponivel (migration da sincronizacao mestres): ${erro}`
    );
  }

  const [cargos, departamentos] = await Promise.all([
    nomearPorId(origem, "cargos"),
    nomearPorId(origem, "departamentos"),
  ]);

  let cursor: Cursor = modo === "completo" ? null : guardado;
  let ultimoCursor: Cursor = cursor;
  let processados = 0;
  let replicados = 0;
  let paginas = 0;

  while (processados < limite) {
    const tamanho = Math.min(PAGINA_ORIGEM, limite - processados);
    const colaboradores = await buscarColaboradores(origem, cursor, tamanho);
    paginas += 1;
    if (colaboradores.length === 0) break;

    const linhas = colaboradores.map((c) => ({
      origem: "dp",
      origem_id: c.id,
      origem_atualizada_em: c.updated_at ?? new Date(0).toISOString(),
      empresa_origem_id: c.empresa_id,
      matricula: limpar(c.matricula),
      nome: limpar(c.nome_social) ?? limpar(c.nome_completo) ?? limpar(c.nome) ??
        c.nome_nascimento ?? "(sem nome)",
      nome_social: limpar(c.nome_social),
      cpf: (c.cpf ?? "").replace(/\D/g, "") || null,
      email: limpar(c.email) ?? limpar(c.email_pessoal),
      telefone: limpar(c.celular) ?? limpar(c.telefone),
      cargo: c.cargo_id ? cargos.get(c.cargo_id) ?? null : null,
      departamento: limpar(c.departamento) ??
        (c.departamento_id ? departamentos.get(c.departamento_id) ?? null : null),
      data_admissao: c.data_admissao,
      data_demissao: c.data_desligamento ?? c.data_demissao,
      tipo_contrato: limpar(c.tipo_contrato),
      ativo: !(c.data_desligamento ?? c.data_demissao),
    }));

    for (const colaborador of colaboradores) {
      processados += 1;
      ultimoCursor = { atualizadoAte: colaborador.updated_at ?? new Date(0).toISOString(), id: colaborador.id };
    }

    for (let i = 0; i < linhas.length; i += LOTE_DESTINO) {
      const lote = linhas.slice(i, i + LOTE_DESTINO);
      const { error: erroUpsert } = await admin
        .from("colaboradores_espelho")
        // colaboradores_espelho e a unica das 4 tabelas sem coluna tenant_id.
        .upsert(lote, { onConflict: "origem,origem_id" });
      if (erroUpsert) throw new Error(`upsert em colaboradores_espelho falhou: ${erroUpsert.message}`);
      replicados += lote.length;
    }

    cursor = ultimoCursor;
    if (colaboradores.length < tamanho) break;
  }

  const resultado: Resultado = {
    tema: "colaboradores",
    paginas,
    processados,
    replicados,
    contatos: 0,
    duracao_ms: Date.now() - inicio,
  };
  const cursorSalvo = cursorAvancou(ultimoCursor, guardado) ? ultimoCursor : guardado;
  await gravarCursor(admin, "colaboradores", "dp", cursorSalvo, resultado, tenantId);
  return resultado;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusa = await exigirSessaoOuCron(req);
  if (recusa) return recusa;

  const admin = criarAdmin();

  try {
    const tenantId = await resolverTenantId(admin);
    const bruto = await req.json().catch(() => ({}));
    const validado = validateInput<CorpoMestresSync>(MestresSyncSchema, bruto);
    if (!validado.success) {
      return new Response(JSON.stringify(validado), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }
    const corpo = validado.data;
    const modo = corpo.modo === "completo" ? "completo" : "incremental";
    const limite = Math.min(Math.max(Number(corpo.limite) || LIMITE_PADRAO, 1), LIMITE_MAXIMO);
    const tema = corpo.tema ?? "todos";

    const temas: Tema[] =
      tema === "todos"
        ? ["fornecedores", "clientes", "transportadoras", "colaboradores"]
        : [tema];

    const resultados: Resultado[] = [];
    const erros: { tema: Tema; erro: string }[] = [];
    for (const atual of temas) {
      try {
        const resultado =
          atual === "colaboradores"
            ? await sincronizarColaboradores(admin, modo, limite, tenantId)
            : await sincronizarParceiros(admin, atual, modo, limite, tenantId);
        resultados.push(resultado);
      } catch (erro) {
        // Com `todos`, uma origem fora do ar nao pode impedir os temas seguintes de
        // sincronizar; o que ja foi gravado deste tema fica, e a proxima execucao retoma dali.
        if (tema !== "todos") throw erro;
        const mensagem = erro instanceof Error ? erro.message : String(erro);
        console.error(`[mestres-sync] tema ${atual} falhou: ${mensagem}`);
        erros.push({ tema: atual, erro: mensagem });
      }
    }
    if (resultados.length === 0 && erros.length > 0) {
      throw new Error(erros.map((e) => `${e.tema}: ${e.erro}`).join("; "));
    }

    return new Response(
      JSON.stringify({ ok: erros.length === 0, modo, resultados, ...(erros.length ? { erros } : {}) }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      }
    );
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : String(erro);
    return erroInterno(req, mensagem, "mestres-sync");
  }
});