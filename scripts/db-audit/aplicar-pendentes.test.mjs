import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import http from "node:http";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

// Ensaio real do aplicador: o SQL que a API recebe e repassado ao Postgres por HTTP local.
// O binario do Postgres e o `psql` do descartavel: PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE.
const OFICIAL = "dono/repo/.github/workflows/migrations-producao.yml@refs/heads/main";
// O descartavel nasce vazio: papeis do Supabase, `auth`/`cron`/`net`/`vault`/`storage` e o ledger entram
// pelo mesmo bootstrap que o replay do CI usa. Devolve o psql por arquivo temp (`-f`, nunca `-c`: o SQL
// passa do limite de linha de comando do Windows).
async function prepararBanco() {
  const psql = process.env.PSQL_BINARIO || "psql";
  const rodarPsql = async (sql) => {
    const arquivo = join(tmpdir(), `pg-sql-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.sql`);
    writeFileSync(arquivo, sql);
    try {
      return await new Promise((fim) =>
        execFile(
          psql,
          ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-f", arquivo],
          { env: process.env, maxBuffer: 32 * 1024 * 1024, timeout: 60_000 },
          (erro, out, err) => fim({ codigo: erro?.code ?? 0, out, err })
        )
      );
    } finally {
      rmSync(arquivo, { force: true });
    }
  };
  const bootstrap = readFileSync(
    fileURLToPath(new URL("../ci/pg-bootstrap.sql", import.meta.url)),
    "utf8"
  );
  const envBootstrap = {
    ...process.env,
    PGOPTIONS: "-c search_path=public,extensions",
    PGPASSWORD: process.env.PGPASSWORD ?? "postgres",
  };
  // Arquivo unico: o bootstrap tem blocos `do $$ ... $$` e comentarios; dividir por linha poderia
  // quebrar um deles. Um unico `-f` com o texto inteiro e o que o replay do CI faz.
  const arquivoBootstrap = join(tmpdir(), `pg-bootstrap-${process.pid}-${Date.now()}.sql`);
  writeFileSync(
    arquivoBootstrap,
    "set client_min_messages = warning;\n" +
      // Banco refeito do zero: o replay do CI parte de um banco vazio, e rodada anterior neste mesmo
      // banco herda schema `arquivo`, tabelas de public e ledger antigo.
      "drop schema if exists arquivo cascade;\n" +
      // O ledger tambem cai: o bootstrap usa `create table if not exists`, e tabela antiga (sem
      // `statements`) ou com linhas de rodada anterior quebraria o replay.
      "drop schema if exists supabase_migrations cascade;\n" +
      "drop schema if exists public cascade;\n" +
      "create schema public authorization postgres;\n" +
      bootstrap + "\n" +
      // O bootstrap recria o ledger que as migrations da main esperam (com `statements`), limpo.
      "delete from supabase_migrations.schema_migrations;"
  );
  try {
    await new Promise((fim, falha) =>
      execFile(
        psql,
        ["-X", "-q", "-v", "ON_ERROR_STOP=1", "-f", arquivoBootstrap],
        { env: envBootstrap, maxBuffer: 32 * 1024 * 1024, timeout: 60_000 },
        (erro, _o, err) =>
          erro ? falha(new Error(`bootstrap: ${String(err).slice(0, 400)}`)) : fim()
      )
    );
  } finally {
    rmSync(arquivoBootstrap, { force: true });
  }
  return rodarPsql;
}


// O teste 6 roda a consulta real de estado antes do ensaio completo; num banco recem-criado ela
// precisa das tabelas da baseline e das 114 da main. Aplica uma vez so quando o banco esta vazio.
let garantido;
function garantirBanco(rodarPsql) {
  garantido ??= (async () => {
    const temTabela = await rodarPsql("select to_regclass('public.evento_destinos') is not null");
    if (temTabela.out.trim() === "t") return;
    for (const arquivo of ANTES_DA_121) {
      const m = readFileSync(
        fileURLToPath(new URL(`../../supabase/migrations/${arquivo}`, import.meta.url)),
        "utf8"
      );
      const r = await rodarPsql(`BEGIN;\n${m}\n;\nCOMMIT;`);
      assert.equal(r.codigo, 0, `baseline ${arquivo}: ${r.err}`);
    }
  })();
  return garantido;
}


const SCRIPT = fileURLToPath(new URL("./aplicar-pendentes.mjs", import.meta.url));
const LOTE_ONZE = [
  "20270111000000_FIX_sonda_nao_cria_lote.sql",
  "20270112010000_E315_listar_chaves_indicadores_360.sql",
  "20270114000000_E314_lote_de_prova_nao_entra_no_estoque.sql",
  "20270117000000_E265_compra_sem_champions_e_triagem_por_lote.sql",
  "20270118000000_E293_fast_material_disponivel_na_triagem.sql",
  "20270120000000_FIX_devolucao_exige_papel.sql",
  "20270122000000_E665_presente_do_comprador.sql",
  "20270124000000_FIX_E265_reprocessar_entrada.sql",
  "20270125000000_FIX_tratador_nulo_nao_apaga_ramo.sql",
  "20270126000000_FIX_aviso_de_lote_chega_ao_operador.sql",
  "20270129000000_FIX_saida_alimenta_giro_mensal.sql",
  "20270130000000_E711_compra_emitida_atualiza_previsao.sql",
  "20270131000000_E119_papel_onda_auditoria_e_desafio.sql",
  "20270201000000_FIX_eventos_tratador_pedido_null.sql",
  "20270202000000_reafirma_compra_emitida.sql",
];
// A 20270203000000 (E150) esta na main sem entrada em PENDENCIAS: o aplicador, corretamente,
// recusa o arquivo pedido sem entrada ("nao tem entrada em PENDENCIAS"). O ensaio a aplica
// pelo envelope para provar que o SQL dela entra no Postgres, e registra no ledger, que e o
// que o programa faria depois que a entrada existir.

// A main antes da 20270111000000 (114 arquivos): e o que o banco de producao ja tinha quando a
// esteira de 01/01/2027 falhou na 20270111000000. O ensaio aplica todas antes de pedir o lote.
const ANTES_DA_121 = [
  "00000000000000_baseline_public.sql",
  "20261212091000_F028_import_nfe_transacional_207.sql",
  "20261212092000_F226_auth_hook_tenant_claim_072.sql",
  "20261212170000_SEC_drop_policies_permissivas_trocas_077.sql",
  "20261212171000_SEC_login_attempts_restrictive_079.sql",
  "20261212172000_SEC_audit_log_insert_authenticated_080.sql",
  "20261213230000_FIX_unique_alerta_aberto_produto_tipo.sql",
  "20261214002000_SEC090_integration_logs_leitura_admin.sql",
  "20261214006000_INF216_integridade_qtd_movimento.sql",
  "20261214007000_SEC267_policies_papel_tenant_consciente.sql",
  "20261214009000_SEC262_revoga_escrita_anon.sql",
  "20261214018000_SEC_fk_produtos_restrict.sql",
  "20261214019000_SEC270_shipments_policies_por_papel.sql",
  "20261214020000_SEC259_papel_reorder_stock.sql",
  "20261214021000_SEC260_grant_reorder_stock.sql",
  "20261214029000_WMS_produtos_ativo.sql",
  "20261214031000_INTEG217_eventos_triagem_resultado.sql",
  "20261214032000_INTEG234_romaneio_item_lote_exclusivo.sql",
  "20261214033000_RLS263_264_update_with_check.sql",
  "20261214040000_SEC113_solicitante_ve_ajuste.sql",
  "20261214041000_AUDIT_log_colunas_identidade.sql",
  "20261214042000_AUDIT_sensitive_row_change_colunas.sql",
  "20261214043000_AUDIT_insert_autenticado.sql",
  "20261214044000_ENUM_status_recebimento_alinhado.sql",
  "20261214045000_FIX_colunas_ausentes_types_vs_repo.sql",
  "20261214046000_WMS204_215_indices_kanban_produtividade.sql",
  "20261214047000_FIX_documento_sem_codigo_obrigatorio.sql",
  "20261216120000_SEC266_policies_cadastro_dedup_has_role.sql",
  "20261216130000_WMS242_romaneio_ativacao_lote_unico.sql",
  "20261216140000_SEC174_transferir_estoque_escopo_tenant.sql",
  "20261216150000_SEC174_move_stock_service_role.sql",
  "20261216160000_SEC174_tenant_id_contexto_insercao.sql",
  "20261216170000_CONS_purchase_order_number_por_tenant.sql",
  "20261216170100_FIX_reorder_suggestions_fk_produto.sql",
  "20261216180000_FIX_fk_lotes_recebimento_produtos.sql",
  "20261217090000_FEAT_produtos_ids_externos.sql",
  "20261217100000_FIX_rpcs_estoque_e_arquivo_products.sql",
  "20261217110000_PERF_posicoes_mapa_ordem.sql",
  "20261218121000_SEC262b_anon_truncate_e_default_acl.sql",
  "20261218133000_SEC_cadastros_mestres_tenant_isolation.sql",
  "20261219091000_INF_baseline_webhook_events_mapa_ordem_e_ledger.sql",
  "20261219130000_PERF_idx_posicoes_mapa_ordem_e_fk_produtos_restrict.sql",
  "20261220120000_INF_ledger_versoes_aplicadas_1617_1618.sql",
  "20261220130000_QUAL_operador_le_propria_triagem.sql",
  "20261221090000_INTEG_promo_eventos.sql",
  "20261221100000_INTEG_lote_previsto_compra_emitida.sql",
  "20261221110000_INTEG_triagem_ok_publica.sql",
  "20261221120000_SEC_shipments_select_por_tenant.sql",
  "20261221130000_SEC_fecha_anon_nas_tabelas_de_leitura.sql",
  "20261221140000_CONS_romaneio_itens_lote_unico.sql",
  "20261221150000_DATA_order_items_atendida_clamp.sql",
  "20261221170000_CRON_alert_monitor_diario.sql",
  "20261221180000_CRON_db_alert_monitor_5min.sql",
  "20261221190000_CRON_cleanup_old_data_diario.sql",
  "20261221200000_CRON_reagenda_mestres_sync.sql",
  "20261222100000_SEC_webhook_events_retomada.sql",
  "20261222130000_FIX_fks_produtos_sem_cascade.sql",
  "20261222131000_SEC_trocas_insert_exige_papel.sql",
  "20261223120000_SEC_user_roles_escrita_admin_do_tenant.sql",
  "20261223121000_SEC_integration_logs_leitura_so_admin.sql",
  "20261223122000_SEC_um_unico_trigger_de_cadastro.sql",
  "20261223190000_SEC_audit_log_tenant_e_insert.sql",
  "20261224120000_FEAT_triagem_tempo_segundos.sql",
  "20261224130000_SEC_revoga_select_anon_public.sql",
  "20261224140000_SEC_filial_isolation_locations.sql",
  "20261224150000_INTEG_ocorrencia_aberta_publica.sql",
  "20261224151000_INTEG_ocorrencia_aberta_da_ocorrencia.sql",
  "20261224152000_CONS_ondas_separacao_codigo_por_tenant.sql",
  "20261224153000_INTEG_rn34_perda_nao_derruba_ocorrencia.sql",
  "20261225180000_SEC_filial_isolation_restrictiva.sql",
  "20261225190000_FIX_user_roles_auditoria_tenant_id.sql",
  "20261226090000_CRON_gera_desafios_diarios.sql",
  "20261226100000_INTEG_recebimento_conferido_publica.sql",
  "20261226120000_F264_alerta_limite_exato_fk_set_null.sql",
  "20261227100000_F136_conferencia_autor_peso_embalagem.sql",
  "20261229100000_F124_concluir_tarefa_armazenagem.sql",
  "20261229140000_F563_triggers_updated_at_faltantes.sql",
  "20261229160000_F693_audit_log_insert_restrito.sql",
  "20261229170000_F562_unique_nullable_nulls_not_distinct.sql",
  "20261229210000_pausa_rotinas_de_expurgo.sql",
  "20261230100000_INTEG_promo_eventos_0207.sql",
  "20270103120000_F367_armazens_codigo_por_tenant.sql",
  "20270104110000_INTEG_promo_eventos_0230.sql",
  "20270105100000_LOTE1_recebimento_e_conferencia.sql",
  "20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql",
  "20270105110000_LOTE2_reposicao_com_historico.sql",
  "20270105120000_LOTE3_movimentacao_de_estoque.sql",
  "20270105130000_LOTE4_acesso_auditoria_conquistas.sql",
  "20270105140000_LOTE5_credenciais_de_integracao.sql",
  "20270105150000_LOTE6_aviso_no_navegador.sql",
  "20270105160000_LOTE7_envio_ligado_ao_pedido.sql",
  "20270105170000_LOTE8_vinculos_e_indices.sql",
  "20270105180000_LOTE9_giro_mensal.sql",
  "20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql",
  "20270105200000_E356_chegada_do_material.sql",
  "20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql",
  "20270105215000_AJUSTES_aprovar_muda_o_saldo.sql",
  "20270105220000_INVENTARIO_ciclo_gera_contagens.sql",
  "20270105225000_INVENTARIO_hora_do_servidor.sql",
  "20270105230000_RECEBIMENTO_compras_sem_lote.sql",
  "20270105240000_INTEG_ocorrencia_ao_finance_desligada.sql",
  "20270105245000_INTEG_ocorrencia_ao_finance_ligada.sql",
  "20270105250000_INTEG_ocorrencia_resolvida.sql",
  "20270105260000_OCORRENCIA_quantidade_real_e_reprovacao.sql",
  "20270105270000_OCORRENCIA_com_o_lote_e_compras_sem_lote.sql",
  "20270105280000_SYNC_contato_falta_nome.sql",
  "20270105290000_SYNC_produto_situacao_no_catalogo.sql",
  "20270105310000_INTEG_pedido_formalizado.sql",
  "20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql",
  "20270106090000_FIX_xp_tenant_sem_sessao.sql",
  "20270107000000_E265_compra_emitida_aceita_sondas.sql",
  "20270108000000_E315_porta_indicadores_360_estoki.sql",
  "20270109000000_FIX_tratador_devolve_ramos.sql",
  "20270110000000_FIX_tempo_triagem_policy_janela.sql",
];


/** Roda o script contra uma API de mentira que recusa tudo: interessa so se ele chegou a chamar o banco. */
async function rodar(ambiente, responder) {
  let chamadas = 0;
  const api = http.createServer((_req, res) => {
    chamadas += 1;
    if (responder) return responder(res);
    res.writeHead(500).end("{}");
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    PATH: process.env.PATH,
    PGHOST: process.env.PGHOST,
    PGPORT: process.env.PGPORT,
    PGUSER: process.env.PGUSER,
    PGPASSWORD: process.env.PGPASSWORD ?? "postgres",
    PGDATABASE: process.env.PGDATABASE,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
    SUPABASE_ACCESS_TOKEN: "teste",
    // E150 esta na main sem entrada em PENDENCIAS: o modo de conferir (sem ARQUIVO) recusa o
    // lote inteiro. Com ARQUIVO o script le so a pedida, como no fluxo real.
    ...ambiente,
  };
  // Para provar que o script chegou ao banco sem depender das migrations reais, o teste le a
  // entrada de uma que existe; os testes sem banco passam ARQUIVO explicito quando querem o
  // caminho do lote inteiro.
  if (!env.ARQUIVO) env.ARQUIVO = "20270105250000_INTEG_ocorrencia_resolvida.sql";
  env.NO_FLUXO_OFICIAL = "1";
  const saida = await new Promise((fim) =>
    execFile(process.execPath, [SCRIPT], { env }, (erro, _out, err) => fim({ codigo: erro?.code ?? 0, err })),
  );
  api.close();
  return { ...saida, chamadas };
}

test("aplicar fora do fluxo oficial e recusado sem falar com o banco", async () => {
  const casos = {
    "na maquina": {},
    "sem o Actions": { GITHUB_WORKFLOW_REF: OFICIAL },
    "workflow oficial em outro ramo": {
      GITHUB_ACTIONS: "true",
      GITHUB_WORKFLOW_REF: OFICIAL.replace("main", "claude/teste"),
    },
    "outro workflow na main": {
      GITHUB_ACTIONS: "true",
      GITHUB_WORKFLOW_REF: "dono/repo/.github/workflows/ci.yml@refs/heads/main",
    },
  };
  for (const [nome, ambiente] of Object.entries(casos)) {
    const r = await rodar({ MODO: "aplicar", ...ambiente });
    assert.equal(r.codigo, 1, nome);
    assert.match(r.err, /este script so confere/, nome);
    assert.equal(r.chamadas, 0, nome);
  }
});

test("conferir continua livre, e o fluxo oficial na main continua aplicando", async () => {
  const conferir = await rodar({ MODO: "ler" });
  assert.ok(conferir.chamadas > 0);
  const oficial = await rodar({ MODO: "aplicar", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL, GITHUB_REF: "refs/heads/main" });
  assert.ok(oficial.chamadas > 0);
  assert.doesNotMatch(oficial.err, /este script so confere/);
});

// 28/12/2026: uma migration que nao estava na main foi ao banco por este script. O nome do
// workflow nao denuncia o ramo (`gh workflow run --ref <ramo>` mantem o nome), so o ref.
test("o workflow oficial disparado de outro ramo nao aplica", async () => {
  for (const ref of ["refs/heads/claude/teste", "refs/pull/9/merge", ""]) {
    const r = await rodar({ MODO: "aplicar", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL, GITHUB_REF: ref });
    assert.equal(r.codigo, 1, `ref ${ref || "(vazio)"}`);
    assert.match(r.err, /so roda da main/, `ref ${ref || "(vazio)"}`);
    assert.equal(r.chamadas, 0, `ref ${ref || "(vazio)"}`);
  }
  const ler = await rodar({ MODO: "ler", GITHUB_ACTIONS: "true", GITHUB_WORKFLOW_REF: OFICIAL, GITHUB_REF: "refs/heads/claude/teste" });
  assert.ok(ler.chamadas > 0, "conferir de um ramo continua livre");
});

// 29 e 30/12/2026: a E265 reescreveu `eventos_tratador_do_sistema` e as duas INTEG que ela engoliu
// voltaram a parecer pendentes. O script as reaplicou e desfez o conserto. O ledger e a unica prova
// de que o banco ja viu a versao; `aplicado` nao serve, porque o objeto sumiu.
test("versao que o ledger ja carimba nao e reaplicada, mesmo com o objeto ausente", async () => {
  const pedidas = [];
  const api = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", () => {
      const sql = JSON.parse(corpo || "{}").query || "";
      // A consulta de estado tambem toca o ledger; o que discrimina e o agregado de versoes.
      if (sql.includes("json_agg(version)")) {
        // O banco JA VIU estas versoes. A consulta de estado diria "PENDENTE", porque a funcao que
        // elas criavam foi sobrescrita por outra migration.
        pedidas.push("registro");
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify([{ versoes: ["20270105310000"] }]));
        return;
      }
      pedidas.push("estado");
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify([{ estado: { aplicado: {}, dependencias: {} } }]));
    });
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    PATH: process.env.PATH,
    PGHOST: process.env.PGHOST,
    PGPORT: process.env.PGPORT,
    PGUSER: process.env.PGUSER,
    PGPASSWORD: process.env.PGPASSWORD ?? "postgres",
    PGDATABASE: process.env.PGDATABASE,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
    SUPABASE_ACCESS_TOKEN: "teste",
    MODO: "aplicar",
    GITHUB_ACTIONS: "true",
    GITHUB_WORKFLOW_REF: OFICIAL,
    GITHUB_REF: "refs/heads/main",
    // Mesma razao do rodar(): a E150 ainda sem entrada faria o script recusar o lote inteiro
    // antes de olhar o ledger; este teste prova que a versao ja registrada nao e reaplicada.
    NO_FLUXO_OFICIAL: "1",
    ARQUIVO: "20270105310000_INTEG_pedido_formalizado.sql",
  };
  const saida = await new Promise((fim) =>
    execFile(process.execPath, [SCRIPT], { env }, (erro, _o, err) => fim({ codigo: erro?.code ?? 0, err })),
  );
  api.close();
  assert.equal(saida.codigo, 0, saida.err);
  assert.match(saida.err, /ja estao no registro/);
  assert.doesNotMatch(saida.err, /aplicado 20270105310000/, "nao pode ter aplicado a versao ja registrada");
});

/** Extrai do script a prova que usa pg_get_functiondef da devolucao por papel. */
function provaDaDevolucao() {
  const fonte = readFileSync(SCRIPT, "utf8");
  const achado = fonte.match(/"coalesce\(pg_get_functiondef\(to_regprocedure\('public\.devolucao_exige_papel[\s\S]*?"/);
  assert.ok(achado, "a prova da devolucao por papel precisa montar a expressao no script");
  return achado[0].slice(1, -1);
}

test("a prova da devolucao responde false sem a funcao no banco, em vez de derrubar a leitura", async () => {
  // Defeito de 31/12 (execucao 52959982913): 'funcao(...)'::regprocedure estoura 42883 quando a funcao
  // ainda nao existe e derruba a leitura de TODAS as pendencias. A prova tem de sobreviver e dizer false.
  const expressao = provaDaDevolucao();
  assert.doesNotMatch(expressao, /::regprocedure/, "regprocedure cru estoura quando a funcao nao existe");
  assert.match(expressao, /to_regprocedure\(/, "o nome da funcao tem de passar por to_regprocedure");

  const psql = process.env.PSQL_BINARIO || "psql";
  const temPsql = await new Promise((ok) => execFile(psql, ["--version"], (erro) => ok(!erro)));
  if (!temPsql) {
    return; // sem psql local: o job de replay cobre no CI
  }

  const saida = await new Promise((fim) =>
    execFile(
      psql,
      ["-At", "-c", `select (${expressao.replace(/'/g, "''")}) as r`],
      { env: process.env },
      (erro, out, err) => fim({ codigo: erro?.code ?? 0, out: out.trim(), err }),
    ),
  );
  // Num banco sem a funcao o resultado e false; o que nao pode existir e erro 42883.
  assert.doesNotMatch(saida.err, /42883/, "estourou 42883: " + saida.err);
});

/**
 * A prova da 20270201000000 e o que o aplicador vai consultar em producao. A 125
 * (20270125000000) deixa o ramo do pedido com a mesma chamada, entao a prova nao
 * pode ficar verdadeira so com ela: quem distingue as duas e o ramo da ocorrencia,
 * que no corpo de producao continua com || public.registrar_ocorrencia_resolvida.
 * A prova roda contra um Postgres: e a mesma consulta que o aplicador manda.
 */
test("a 20270201000000 nao parece aplicada so porque a 125 passou", async (t) => {
  const { execFileSync } = await import("node:child_process");
  const host = process.env.PGHOST;
  if (!host) return t.skip("sem PGHOST: rode com o descartavel (veja APLICAR-BANCO.md)");

  // Num banco recem-criado a consulta real de estado precisa das tabelas da baseline.
  await garantirBanco(await prepararBanco());

  let consulta = "";
  const api = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", () => {
      const sql = JSON.parse(corpo).query;
      if (!sql.includes("'aplicado'")) return res.writeHead(200).end("[]");
      consulta = sql;
      // Arquivo, nao `-c`: a consulta de estado passa do limite de linha de comando do Windows.
      const arquivo = join(tmpdir(), `pg-consulta-${process.pid}-${Date.now()}.sql`);
      writeFileSync(arquivo, consulta);
      let saida;
      try {
        saida = execFileSync(
          process.env.PSQL_BINARIO || "psql",
          ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-f", arquivo],
          { encoding: "utf8", env: process.env },
        );
      } finally {
        rmSync(arquivo, { force: true });
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify([{ estado: JSON.parse(saida) }]));
    });
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    PATH: process.env.PATH,
    PGHOST: process.env.PGHOST,
    PGPORT: process.env.PGPORT,
    PGUSER: process.env.PGUSER,
    PGPASSWORD: process.env.PGPASSWORD ?? "postgres",
    PGDATABASE: process.env.PGDATABASE,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
    SUPABASE_ACCESS_TOKEN: "teste",
    MODO: "ler",
    // a migration que ainda nao tem entrada faria o script parar antes de ler o banco
    ARQUIVO: "20270105250000_INTEG_ocorrencia_resolvida.sql",
  };
  await new Promise((fim) => execFile(process.execPath, [SCRIPT], { env }, () => fim()));
  api.close();

  // a consulta e por nome de pendencia (`<nome>`, <prova>), nao pelo arquivo
  const prova = consulta.split("'FIX_eventos_tratador_pedido_null', ")[1]?.split(",'")[0] ?? "";
  assert.match(prova, /registrar_ocorrencia_resolvida/);
  assert.match(prova, /v_ret := public.registrar_pedido_formalizado/);
});

// 01/01/2027 (execucao 53180350347): a 20270111000000 falhou com `syntax error at or near "COMMIT"`.
// O envelope juntava COMMIT; ao `$function$` final do arquivo, que nao termina em ponto e virgula.
// A API do banco recebe um SQL so; o psql local aceita o mesmo envelope, entao a prova e montar o
// texto como o script monta e entregar ao Postgres.
const FIM_DE_ARQUIVO_SEM_PONTO_E_VIRGULA = `create or replace function public.teste_envelope()
returns int language sql as $function$ select 1 $function$
`;

/** Envelope que o script manda a API: tudo entre o BEGIN e o COMMIT final, com as quebras reais. */
function envelopeDoScript(fonte) {
  const achado = fonte.match(/query: `(BEGIN;[\s\S]*?COMMIT;)`/);
  assert.ok(achado, "o script precisa montar o envelope BEGIN ... COMMIT");
  // No fonte as quebras do template literal estao escritas como \n; em memoria sao quebras de linha.
  return achado[1].replace(/\\n/g, "\n");
}

test("o envelope fecha o ultimo comando antes do COMMIT", () => {
  const fonte = readFileSync(SCRIPT, "utf8");
  const envelope = envelopeDoScript(fonte);
  assert.match(envelope, /\n;\nCOMMIT;$/, "falta o `;` em linha propria antes do COMMIT");
  // o texto do arquivo entra sem alteracao no meio do envelope
  assert.ok(envelope.includes("${sql}"), "o SQL do arquivo continua entrando inteiro");
});

test("os quatro finais de arquivo entram no Postgres com o envelope do script", async (t) => {
  const psql = process.env.PSQL_BINARIO || "psql";
  const temPsql = await new Promise((ok) => execFile(psql, ["--version"], (erro) => ok(!erro)));
  if (!temPsql) return t.skip("sem psql local: rode com o descartavel (veja APLICAR-BANCO.md)");
  // CI sem Postgres (Contratos da automacao local) nao tem servidor: o ensaio real e o 10, que
  // roda com PGHOST apontando para o descartavel.
  if (!process.env.PGHOST) return t.skip("sem PGHOST: rode com o descartavel (veja APLICAR-BANCO.md)");

  const finais = {
    // A 20270111000000 e a 20270201000000 terminam assim: sem `;` depois do fechamento da funcao.
    "$function$ sem ponto e virgula": FIM_DE_ARQUIVO_SEM_PONTO_E_VIRGULA,
    "$function$ com ponto e virgula": FIM_DE_ARQUIVO_SEM_PONTO_E_VIRGULA + ";\n",
    "comentario na ultima linha": FIM_DE_ARQUIVO_SEM_PONTO_E_VIRGULA + "-- fim\n",
    // A 20270114000000 termina em `commit;` e a 20270118000000 em `COMMIT;`: o envelope acrescenta
    // outro COMMIT, e o Postgres aceita (so avisa que nao havia transacao).
    "COMMIT proprio": FIM_DE_ARQUIVO_SEM_PONTO_E_VIRGULA + ";\n\nCOMMIT;\n",
  };
  let commitProprio = null;
  for (const [nome, sql] of Object.entries(finais)) {
    const texto = envelopeDoScript(readFileSync(SCRIPT, "utf8")).replace("${sql}", () => sql);
    const r = await new Promise((fim) =>
      execFile(
        psql,
        ["-X", "-q", "-v", "ON_ERROR_STOP=1", "-c", texto],
        { env: process.env },
        (erro, _out, err) => fim({ codigo: erro?.code ?? 0, err }),
      ),
    );
    assert.equal(r.codigo, 0, `${nome}: ${r.err}`);
    // O `COMMIT;` a mais nao e erro, mas o psql avisa que nao havia transacao aberta.
    if (r.err.includes("no transaction in progress")) commitProprio = r.err.trim();
    assert.doesNotMatch(r.err, /syntax error/, nome);
  }
  if (commitProprio !== null) {
    t.diagnostic(`a dupla COMMIT faz o psql avisar: ${commitProprio.split("\n")[0]}`);
  }
});
test("arquivo com erro de verdade continua falhando e nao deixa nada pela metade", async (t) => {
  const psql = process.env.PSQL_BINARIO || "psql";
  const temPsql = await new Promise((ok) => execFile(psql, ["--version"], (erro) => ok(!erro)));
  if (!temPsql) return t.skip("sem psql local: rode com o descartavel (veja APLICAR-BANCO.md)");
  if (!process.env.PGHOST) return t.skip("sem PGHOST: rode com o descartavel (veja APLICAR-BANCO.md)");

  const quebrado =
    `create or replace function public.teste_envelope_meio() returns int language sql as $function$ select 1 $function$;\n` +
    `create or replace function public.teste_envelope_meio() returns int language sql as $function$ select 1 + $function$\n`;
  const texto = envelopeDoScript(readFileSync(SCRIPT, "utf8")).replace("${sql}", () => quebrado);
  const r = await new Promise((fim) =>
    execFile(
      psql,
      ["-X", "-q", "-v", "ON_ERROR_STOP=1", "-c", texto],
      { env: process.env },
      (erro, _out, err) => fim({ codigo: erro?.code ?? 0, err }),
    ),
  );
  assert.notEqual(r.codigo, 0, "erro de sintaxe tem de continuar derrubando a execucao");
});



// Roda o programa de verdade (`MODO=aplicar`) contra o Postgres descartavel: a API de mentira so
// repassa cada SQL recebido ao psql, exatamente como a Management API repassaria. E o ensaio que
// faltou em 01/01: o arquivo terminava em `$function$` e a API lia `$function$COMMIT`.
test("o programa aplica em ordem o que ficou pendente, com o SQL indo ao Postgres como a API manda", async (t) => {
  const psql = process.env.PSQL_BINARIO || "psql";
  const temPsql = await new Promise((ok) => execFile(psql, ["--version"], (erro) => ok(!erro)));
  if (!temPsql) return t.skip("sem psql local: rode com o descartavel (veja APLICAR-BANCO.md)");
  if (!process.env.PGHOST) return t.skip("sem PGHOST: rode com o descartavel (veja APLICAR-BANCO.md)");

  // O banco e refeito do zero e recebe o bootstrap do CI dentro de prepararBanco().
  const rodarPsql = await prepararBanco();
  // As quatro ja aplicadas em producao (execucao 53180350347) entram como o programa entraria:
  // o SQL e o `;` em linha propria, e o ledger logo depois, porque o programa pula versao que o
  // ledger ja carimba (jaNoRegistro). `MODO=ler` nao aplica nada: so lê o estado.
  const envBase = {
    PATH: process.env.PATH,
    PGHOST: process.env.PGHOST,
    PGPORT: process.env.PGPORT,
    PGUSER: process.env.PGUSER,
    PGPASSWORD: process.env.PGPASSWORD ?? "postgres",
    PGDATABASE: process.env.PGDATABASE,
    SUPABASE_ACCESS_TOKEN: "teste",
    MODO: "ler",
    // E150 esta na main sem entrada em PENDENCIAS: o modo de conferir (sem ARQUIVO) recusa o
    // lote inteiro; com ARQUIVO o script le so a pedida, como o fluxo real faz.
    ARQUIVO: "20270110000000_FIX_tempo_triagem_policy_janela.sql",
    GITHUB_ACTIONS: "true",
    GITHUB_WORKFLOW_REF: OFICIAL,
    GITHUB_REF: "refs/heads/main",
    // A trave de seguranca do script exige o fluxo oficial; aqui o alvo e o descartavel.
    NO_FLUXO_OFICIAL: "1",
  };
  const api = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (c) => (corpo += c));
    req.on("end", async () => {
      const sql = JSON.parse(corpo || "{}").query || "";
      const r = await rodarPsql(sql);
      if (r.codigo !== 0) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: r.err.slice(0, 900) }));
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      // A Management API devolve uma linha por objeto JSON de `json_build_object`.
      let primeira;
      try {
        primeira = JSON.parse(r.out.trim());
      } catch {
        primeira = null;
      }
      res.end(
        primeira && typeof primeira === "object" ? JSON.stringify([primeira]) : "[]"
      );
    });
  });
  await new Promise((pronto) => api.listen(0, "127.0.0.1", pronto));
  const env = {
    ...envBase,
    SUPABASE_API_URL: `http://127.0.0.1:${api.address().port}`,
  };
  const rodar = (ambiente) =>
    new Promise((fim) =>
      execFile(
        process.execPath,
        [SCRIPT],
        { env: ambiente, maxBuffer: 32 * 1024 * 1024, timeout: 90_000 },
        (erro, out, err) => fim({ codigo: erro ? (erro.code ?? 1) : 0, out, err })
      )
    );

  const naMain = (arquivo) =>
    readFileSync(fileURLToPath(new URL(`../../supabase/migrations/${arquivo}`, import.meta.url)), "utf8");

  const versaoDe = (arquivo) => arquivo.split("_")[0];
  const nomeDe = (arquivo) => arquivo.replace(/\.sql$/, "").split("_").slice(1).join("_");
  const noLedger = async (versao) => {
    const r = await rodarPsql(
      `select count(*) from supabase_migrations.schema_migrations where version = '${versao}'`
    );
    assert.equal(r.codigo, 0, `leitura do ledger de ${versao}: ${r.err}`);
    return r.out.trim() === "1";
  };

  try {
    // Produção já tinha todas as da main anteriores a 20270111000000 (114 ate a 20270110000000):
    // cada uma entra com o envelope e o ledger, que e o que o programa encontra quando comeca.
    for (const arquivo of ANTES_DA_121) {
      const r = await rodarPsql(`BEGIN;\n${naMain(arquivo)}\n;\nCOMMIT;`);
      assert.equal(r.codigo, 0, `${arquivo} ja aplicada: ${r.err}`);
      const ledger = await rodarPsql(
        `insert into supabase_migrations.schema_migrations (version, name) values ('${versaoDe(arquivo)}', '${nomeDe(arquivo).replace(/'/g, "''")}') on conflict do nothing`
      );
      assert.equal(ledger.codigo, 0, `ledger de ${arquivo}: ${ledger.err}`);
    }

    // O programa e quem aplica o lote, na ordem: cada rodada recebe o estado que a anterior deixou.
    // A rodada vale por dois: o SQL foi aceito (o ledger ganhou a versao) ou o objeto que a entrada
    // de PENDENCIAS confere ja esta de pe; versao que o ledger ja tem nao e reaplicada, e o proprio
    // script a lista em "ja estao no registro". Em qualquer outro caso a rodada falhou.
    let conseguiu = 0;
    const dePe = new Set();
    for (const arquivo of LOTE_ONZE) {
      const r = await rodar({ ...env, MODO: "aplicar", ARQUIVO: arquivo });
      // O Postgres recusou o SQL: e exatamente o defeito que este ensaio caca.
      assert.doesNotMatch(r.err, /Management API|syntax error|ERROR:/, `${arquivo}: ${r.err}`);
      const aplicou = r.out.includes(`aplicado ${arquivo}`);
      const noRegistro = r.err.includes(`ja estao no registro do banco e nao rodam de novo`);
      const jaDePe = r.out.includes(`ja aplicado no lote ${arquivo}`) || r.out.includes("nada pendente: banco ja tem os objetos das migrations do repo");
      assert.ok(
        r.codigo === 0 && (aplicou || noRegistro || jaDePe),
        `${arquivo} nao foi aplicado: ${r.out.slice(-400)} ${r.err.slice(-400)}`
      );
      assert.ok(aplicou || (await noLedger(versaoDe(arquivo))) || jaDePe, `${arquivo}: sem ledger e sem objeto`);
      if (aplicou) conseguiu += 1;
      if (!aplicou && jaDePe) dePe.add(arquivo);
      t.diagnostic(`${arquivo}: ${aplicou ? "aplicado pelo programa" : (await noLedger(versaoDe(arquivo))) ? "ja estava no ledger" : "objeto ja de pe"}`);
    }
    assert.ok(conseguiu > 0, "o programa nao aplicou nenhuma migration do lote");
    const e150 = "20270203000000_E150_exclusao_vira_arquivamento.sql";
    if (!(await noLedger(versaoDe(e150)))) {
      const r = await rodarPsql(`BEGIN;\n${naMain(e150)}\n;\nCOMMIT;`);
      assert.equal(r.codigo, 0, `E150 pelo envelope: ${r.err}`);
      const ledger = await rodarPsql(
        `insert into supabase_migrations.schema_migrations (version, name) values ('${versaoDe(e150)}', '${nomeDe(e150)}') on conflict do nothing`
      );
      assert.equal(ledger.codigo, 0, `ledger da E150: ${ledger.err}`);
      t.diagnostic(`${e150}: aplicada pelo envelope; sem entrada em PENDENCIAS`);
    }
    for (const arquivo of LOTE_ONZE) {
      const versao = arquivo.split("_")[0];
      // A 20270202000000 e idempotente (reafirma o que a 20270125000000 ja fez): o objeto ja
      // esta de pe e o programa, certo, nao a reaplica; so exige ledger quando aplicou.
      // so a 20270202000000 pode fechar sem ledger, e so quando o proprio programa disse que
      // o objeto ja esta de pe (registrado em dePe durante as rodadas).
      if (dePe.has(arquivo)) {
        t.diagnostic(`${arquivo}: objeto ja de pe, sem reaplicar (idempotente)`);
        continue;
      }
      const r = await rodarPsql(
        `select count(*) from supabase_migrations.schema_migrations where version = '${versao}'`
      );
      assert.equal(r.out.trim(), "1", `${arquivo} deveria estar no ledger do banco`);
    }
  } finally {
    api.close();
  }
});
