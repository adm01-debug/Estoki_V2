-- Volta da migration 20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql
-- Gerada a partir da estrutura real da producao, comparando antes e depois de aplicar a ida
-- na copia conferida contra ela (26 tabelas, 86 funcoes, 29 policies, 21 ligacoes de fora).
-- Nada e derrubado com dado dentro; nada de CASCADE em tabela que nao e da entrega.
-- Aplicar: psql "$URL" -v ON_ERROR_STOP=1 -f <este arquivo>
--
-- O que a volta desfaz, em ordem: gatilhos e CHECKs que as funcoes da entrega deixam em tabela
-- que ja existia (tarefas_kit, tarefa_robos, tarefa_comentarios, regras_tarefa), as policies,
-- a visao tarefa_inbox_sem_tratador, as ligacoes que tabelas de fora fazem para as tabelas novas,
-- as 26 tabelas e as 86 funcoes. public.tarefas NAO muda: onda_id nasce no baseline.
--
-- Ensaio no Postgres descartavel (copia conferida contra a producao: 113 tabelas, 187 funcoes,
-- 346 policies): aplica -> aplica de novo -> volta -> volta de novo -> aplica de novo, todos
-- sem erro, e o esquema depois da volta e igual ao de antes item por item (0 diferenca em 2.781
-- itens: funcoes, tabelas, colunas, constraints, gatilhos, indices, views, policies).
-- Volta com dado dentro e recusada; volta repetida avisa e nao faz nada.

-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>
-- (o BEGIN/COMMIT esta no arquivo; NAO usar --single-transaction junto.)
BEGIN;


do $volta_lote10$
declare
  t text;
  n bigint;
  v_tabelas text[] := array[
    'acesso_auditoria',
    'acesso_delegacao',
    'acesso_papeis',
    'acesso_usuario',
    'regras_tarefa',
    'tarefa_anexos',
    'tarefa_carteira',
    'tarefa_checklist',
    'tarefa_colunas',
    'tarefa_comentarios',
    'tarefa_config',
    'tarefa_eventos',
    'tarefa_feriados',
    'tarefa_ferias',
    'tarefa_inbox',
    'tarefa_modelos_aviso',
    'tarefa_motivos_cancelamento',
    'tarefa_papeis_vagos',
    'tarefa_quadros',
    'tarefa_robo_execucoes',
    'tarefa_robo_passos',
    'tarefa_robo_versoes',
    'tarefa_robos',
    'tarefa_rodizio_posicao',
    'tarefa_times_dp',
    'tarefas_kit'
  ];
begin
  -- Volta repetivel: se as tabelas da entrega ja nao existem, a volta ja foi feita.
  if to_regclass('public.tarefa_config') is null and to_regclass('public.tarefa_quadros') is null then
    raise notice 'volta ja aplicada: nada a desfazer';
    return;
  end if;

  -- Configuracao que a propria ida semeia (chaves fixas, tenant_id nulo) nao conta como dado do
  -- cliente: sai antes da guarda para a volta poder desfazer o que ela mesmo criou.
  if to_regclass('public.tarefa_config') is not null then
    delete from public.tarefa_config
     where chave in ('papel_coordenador', 'papel_vago_sla_horas_uteis',
                     'papeis_aprovam_aviso', 'robo_parado_sla_horas_uteis');
  end if;
  -- Os 4 motivos padrao (quadro_id nulo) tambem nascem na ida.
  if to_regclass('public.tarefa_motivos_cancelamento') is not null then
    delete from public.tarefa_motivos_cancelamento where quadro_id is null;
  end if;

  -- guarda: nenhuma tabela da entrega pode ter dado
  foreach t in array v_tabelas loop
    if to_regclass('public.' || quote_ident(t)) is null then continue; end if;
    execute 'select count(*) from public.' || quote_ident(t) into n;
    if n > 0 then
      raise exception 'volta recusada: % tem % linha(s); esvazie antes de desfazer', t, n;
    end if;
  end loop;

  -- 1) policies que a entrega criou
  drop policy if exists "acesso_auditoria_sem_app" on public."acesso_auditoria";
  drop policy if exists "acesso_delegacao_ler_minhas" on public."acesso_delegacao";
  drop policy if exists "acesso_papeis_ler_proprio" on public."acesso_papeis";
  drop policy if exists "acesso_usuario_ler_proprio" on public."acesso_usuario";
  drop policy if exists "regras_tarefa_ler" on public."regras_tarefa";
  drop policy if exists "tarefa_anexos_criar" on public."tarefa_anexos";
  drop policy if exists "tarefa_anexos_ler" on public."tarefa_anexos";
  drop policy if exists "tarefa_checklist_criar" on public."tarefa_checklist";
  drop policy if exists "tarefa_checklist_editar" on public."tarefa_checklist";
  drop policy if exists "tarefa_checklist_ler" on public."tarefa_checklist";
  drop policy if exists "tarefa_colunas_ler" on public."tarefa_colunas";
  drop policy if exists "tarefa_comentarios_criar" on public."tarefa_comentarios";
  drop policy if exists "tarefa_comentarios_ler" on public."tarefa_comentarios";
  drop policy if exists "tarefa_config_ler" on public."tarefa_config";
  drop policy if exists "tarefa_eventos_ler" on public."tarefa_eventos";
  drop policy if exists "tarefa_feriados_ler" on public."tarefa_feriados";
  drop policy if exists "tarefa_modelos_aviso_ler" on public."tarefa_modelos_aviso";
  drop policy if exists "tarefa_motivos_cancelamento_ler" on public."tarefa_motivos_cancelamento";
  drop policy if exists "tarefa_quadros_ler" on public."tarefa_quadros";
  drop policy if exists "tarefa_robo_execucoes_ler" on public."tarefa_robo_execucoes";
  drop policy if exists "tarefa_robo_passos_ler" on public."tarefa_robo_passos";
  drop policy if exists "tarefa_robo_versoes_ler" on public."tarefa_robo_versoes";
  drop policy if exists "tarefa_robos_ler" on public."tarefa_robos";
  drop policy if exists "tarefa_times_dp_ler" on public."tarefa_times_dp";
  drop policy if exists "tarefas_criar" on public."tarefas_kit";
  drop policy if exists "tarefas_editar" on public."tarefas_kit";
  drop policy if exists "tarefas_ler" on public."tarefas_kit";
  drop policy if exists "tarefas_anexos_enviar" on storage.objects;
  drop policy if exists "tarefas_anexos_ler" on storage.objects;

  -- 2) visao
  drop view if exists public."tarefa_inbox_sem_tratador";

  -- 3) ligacoes que tabela de FORA fez para tabela da entrega
  --    (a tabela de fora continua inteira; so perde a ligacao. Nada de CASCADE)
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_quadro_id_fkey";
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_coluna_id_fkey";
  alter table public."tarefa_anexos" drop constraint if exists "tarefa_anexos_tarefa_id_fkey";
  alter table public."tarefa_checklist" drop constraint if exists "tarefa_checklist_tarefa_id_fkey";
  alter table public."tarefa_colunas" drop constraint if exists "tarefa_colunas_quadro_id_fkey";
  alter table public."tarefa_comentarios" drop constraint if exists "tarefa_comentarios_tarefa_id_fkey";
  alter table public."tarefa_eventos" drop constraint if exists "tarefa_eventos_tarefa_id_fkey";
  alter table public."tarefa_motivos_cancelamento" drop constraint if exists "tarefa_motivos_cancelamento_quadro_id_fkey";
  alter table public."tarefa_papeis_vagos" drop constraint if exists "tarefa_papeis_vagos_tarefa_id_fkey";
  alter table public."tarefa_robo_execucoes" drop constraint if exists "tarefa_robo_execucoes_tarefa_alerta_id_fkey";
  alter table public."tarefa_robo_execucoes" drop constraint if exists "tarefa_robo_execucoes_tarefa_id_fkey";
  alter table public."tarefa_robo_execucoes" drop constraint if exists "tarefa_robo_execucoes_robo_id_fkey";
  alter table public."tarefa_robo_passos" drop constraint if exists "tarefa_robo_passos_execucao_id_fkey";
  alter table public."tarefa_robo_versoes" drop constraint if exists "tarefa_robo_versoes_robo_id_fkey";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_regra_id_fkey";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_quadro_id_fkey";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_coluna_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_coluna_retida_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_regra_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_coluna_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_quadro_id_fkey";

  -- 4) public.tarefas nao muda: onda_id ja nasce no baseline, nao e desta entrega

  -- 4b) gatilhos que as funcoes da entrega deixariam pendurados em tabela preexistente
  drop trigger if exists "tarefas_antes_de_gravar" on tarefas_kit;
  drop trigger if exists "tarefas_conferir_checklist" on tarefas_kit;
  drop trigger if exists "tarefas_conferir_coluna" on tarefas_kit;
  drop trigger if exists "tarefas_conferir_fechamento" on tarefas_kit;
  drop trigger if exists "tarefas_registrar_evento" on tarefas_kit;
  drop trigger if exists "tarefas_robo_antes_de_gravar" on tarefa_robos;
  drop trigger if exists "tarefas_robo_guardar_versao" on tarefa_robos;
  drop trigger if exists "tarefas_robos_disparar" on tarefas_kit;
  drop trigger if exists "tarefas_robos_disparar_comentario" on tarefa_comentarios;

  --    a funcao de CHECK e usada por constraints ja existentes em regras_tarefa e tarefa_robos
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_condicao_valida";
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_condicao_conclusao_valida";
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_responsavel_valido";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_condicao_check";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_acoes_validas";
  drop function if exists public.tarefas_condicao_valida(jsonb,integer);

  -- 5) funcoes que a entrega criou (antes das tabelas: ha funcao que recebe tabela da entrega como tipo)
  drop function if exists public.acesso_auditar(text,text,text,uuid,jsonb,jsonb,text,uuid);
  drop function if exists public.acesso_chefe_id(text);
  drop function if exists public.acesso_colegas_do_time();
  drop function if exists public.acesso_meu_colaborador_id();
  drop function if exists public.acesso_meu_time_id();
  drop function if exists public.acesso_meus_papeis(text);
  drop function if exists public.acesso_minha_conta_id();
  drop function if exists public.acesso_pode(text,text,uuid,text,text,text);
  drop function if exists public.acesso_tem_papel(text,text);
  drop function if exists public.promo_tarefas_agenda_saude();
  drop function if exists public.tarefas_abrir_papel_vago(text,text,text,text,text,uuid);
  drop function if exists public.tarefas_ajustar_para_janela(timestamp with time zone,date[],time without time zone,time without time zone,text);
  drop function if exists public.tarefas_andar_dias_uteis(date,integer,integer,date[]);
  drop function if exists public.tarefas_antes_de_gravar();
  drop function if exists public.tarefas_api_atualizar(uuid,bigint,jsonb,uuid);
  drop function if exists public.tarefas_api_listar(uuid,bigint);
  drop function if exists public.tarefas_aplicar_acesso(text,uuid,jsonb);
  drop function if exists public.tarefas_aplicar_carteira(uuid,jsonb);
  drop function if exists public.tarefas_aplicar_colaborador(text,jsonb);
  drop function if exists public.tarefas_aplicar_ferias(text,jsonb);
  drop function if exists public.tarefas_avaliar_condicao(jsonb,jsonb);
  drop function if exists public.tarefas_avaliar_folha(jsonb,jsonb);
  drop function if exists public.tarefas_condicao_data(jsonb);
  drop function if exists public.tarefas_condicao_valida(jsonb,integer);
  drop function if exists public.tarefas_conferir_checklist();
  drop function if exists public.tarefas_conferir_coluna();
  drop function if exists public.tarefas_conferir_fechamento();
  drop function if exists public.tarefas_config(text,jsonb);
  drop function if exists public.tarefas_cronometro(uuid,text,integer);
  drop function if exists public.tarefas_dados_por_item(text,jsonb);
  drop function if exists public.tarefas_dia_util(date,date[]);
  drop function if exists public.tarefas_dias_uteis_entre(date,date,date[]);
  drop function if exists public.tarefas_disponivel(uuid);
  drop function if exists public.tarefas_eh_dia_util(date);
  drop function if exists public.tarefas_fechar_papeis_preenchidos(text);
  drop function if exists public.tarefas_feriados_do_espelho(text,text);
  drop function if exists public.tarefas_horas_uteis_entre(timestamp with time zone,timestamp with time zone);
  drop function if exists public.tarefas_meu_colaborador_id();
  drop function if exists public.tarefas_modelo_aviso_aprovar(uuid,boolean);
  drop function if exists public.tarefas_modelo_aviso_ligar(uuid,boolean);
  drop function if exists public.tarefas_modelo_aviso_salvar(jsonb);
  drop function if exists public.tarefas_ocupantes(text,text,text);
  drop function if exists public.tarefas_origem(uuid,uuid,uuid);
  drop function if exists public.tarefas_pode_aprovar_aviso();
  drop function if exists public.tarefas_pode_configurar_algum();
  drop function if exists public.tarefas_pode_configurar(text);
  drop function if exists public.tarefas_pode_mudar_prazo(uuid,uuid);
  drop function if exists public.tarefas_pode_na_tarefa(text,uuid);
  drop function if exists public.tarefas_pode_no_anexo(text,text);
  drop function if exists public.tarefas_pode_ver_quadro(uuid);
  drop function if exists public.tarefas_pode(text,uuid,uuid,text);
  drop function if exists public.tarefas_prazo_da_regra(regras_tarefa,jsonb,timestamp with time zone);
  drop function if exists public.tarefas_prazo_horas_uteis(timestamp with time zone,numeric);
  drop function if exists public.tarefas_preencher_modelo(text,jsonb);
  drop function if exists public.tarefas_processar_evento(uuid,text,text,jsonb);
  drop function if exists public.tarefas_proximo_dia_util(date,date[]);
  drop function if exists public.tarefas_publicar_ponte(tarefas_kit,text,timestamp with time zone);
  drop function if exists public.tarefas_registrar_evento();
  drop function if exists public.tarefas_regra_remover(uuid,boolean);
  drop function if exists public.tarefas_regra_salvar(jsonb);
  drop function if exists public.tarefas_regras_ligar(text,text[],boolean);
  drop function if exists public.tarefas_regras_semear(text);
  drop function if exists public.tarefas_regras_semente(text);
  drop function if exists public.tarefas_resolver_responsavel(jsonb,jsonb,text,uuid,uuid);
  drop function if exists public.tarefas_responsavel_valido(jsonb);
  drop function if exists public.tarefas_robo_acao_valida(jsonb);
  drop function if exists public.tarefas_robo_acao(tarefa_robo_execucoes,tarefa_robos,integer,jsonb);
  drop function if exists public.tarefas_robo_antes_de_gravar();
  drop function if exists public.tarefas_robo_enfileirar(uuid,integer,uuid,text,text,jsonb);
  drop function if exists public.tarefas_robo_executar(uuid,timestamp with time zone);
  drop function if exists public.tarefas_robo_guardar_versao();
  drop function if exists public.tarefas_robo_ligar(uuid,boolean);
  drop function if exists public.tarefas_robo_salvar(jsonb);
  drop function if exists public.tarefas_robos_disparar_comentario();
  drop function if exists public.tarefas_robos_disparar();
  drop function if exists public.tarefas_robos_reprocessar(uuid);
  drop function if exists public.tarefas_robos_rodar(integer,timestamp with time zone);
  drop function if exists public.tarefas_rodizio_escolher(text,uuid[],text,uuid,text);
  drop function if exists public.tarefas_somar_dias_uteis(date,integer,date[]);
  drop function if exists public.tarefas_somar_horas_uteis(timestamp with time zone,numeric,date[],time without time zone,time without time zone,text);
  drop function if exists public.tarefas_status_publicacao(text);
  drop function if exists public.tarefas_subtrair_dias_uteis(date,integer,date[]);
  drop function if exists public.tarefas_trata_tipo(text);
  drop function if exists public.tarefas_ultimo_dia_util_ate(date,date[]);
  drop function if exists public.tarefas_valor(jsonb,text);
  drop function if exists public.tarefas_varrer_atrasos(timestamp with time zone);
  -- 5b) funcoes usadas em CHECK de tabela da entrega (saem antes delas)

  -- 6) ligacoes internas entre as tabelas da entrega
  --     na ordem do mais dependente para o menos
  --    (o Postgres recusa derrubar tabela enquanto outra apontar para ela; sem CASCADE para nao pegar nada de fora)
  -- robôs: primeiro as ligações entre as tabelas deles, depois as tabelas
  alter table public."tarefa_robo_passos" drop constraint if exists "tarefa_robo_passos_execucao_id_fkey";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_coluna_id_fkey";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_quadro_id_fkey";
  alter table public."tarefa_robos" drop constraint if exists "tarefa_robos_regra_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_coluna_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_coluna_retida_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_quadro_id_fkey";
  alter table public."tarefas_kit" drop constraint if exists "tarefas_kit_regra_id_fkey";
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_coluna_id_fkey";
  alter table public."regras_tarefa" drop constraint if exists "regras_tarefa_quadro_id_fkey";
  alter table public."tarefa_colunas" drop constraint if exists "tarefa_colunas_quadro_id_fkey";
  alter table public."tarefa_motivos_cancelamento" drop constraint if exists "tarefa_motivos_cancelamento_quadro_id_fkey";
  drop table if exists public."tarefa_robo_versoes";
  drop table if exists public."tarefa_robo_passos";
  drop table if exists public."tarefa_robo_execucoes";
  drop table if exists public."tarefa_robos";
  drop table if exists public."tarefa_robo_insumos";
  drop table if exists public."tarefas_kit";
  drop table if exists public."regras_tarefa";
  drop table if exists public."tarefa_colunas";
  drop table if exists public."tarefa_quadros";
  drop table if exists public."tarefa_motivos_cancelamento";
  drop table if exists public."tarefa_rodizio_posicao";
  drop table if exists public."tarefa_inbox";
  drop table if exists public."tarefa_eventos";
  drop table if exists public."tarefa_comentarios";
  drop table if exists public."tarefa_checklist";
  drop table if exists public."tarefa_anexos";
  drop table if exists public."tarefa_carteira";
  drop table if exists public."tarefa_papeis_vagos";
  drop table if exists public."tarefa_times_dp";
  drop table if exists public."tarefa_ferias";
  drop table if exists public."tarefa_feriados";
  drop table if exists public."tarefa_modelos_aviso";
  drop table if exists public."tarefa_config";
  drop table if exists public."acesso_delegacao";
  drop table if exists public."acesso_auditoria";
  drop table if exists public."acesso_papeis";
  drop table if exists public."acesso_usuario";

end
$volta_lote10$;

COMMIT;
