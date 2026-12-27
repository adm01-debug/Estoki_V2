# Versões que o banco tem e a `main` não

O registro do banco (`supabase_migrations.schema_migrations`) tem 97 versões sem arquivo de mesmo número na
`main`. Medido em 27/12/2026, só leitura. Nenhuma é pendência: tudo o que elas fazem está no banco e na
`main`. A lista completa está em `indice.json`.

## 92 são registro em dobro

A migration foi registrada duas vezes, com dois números. O outro número está na `main` e no registro.

| Quantas | Como se sabe que é a mesma                                                                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 36      | o nome guardado no registro é o nome do arquivo da `main`                                                                                                                                               |
| 4       | o arquivo original, achado no Git, tem o mesmo conteúdo, byte a byte. Duas (`20261214013000` e `20261214027000`) têm outra versão no Git: na primeira muda só `concurrently`, na segunda só comentários |
| 52      | só pelo horário: 1 a 4 segundos antes do arquivo da `main`, um para um. O registro não guardou nome nem conteúdo; é a melhor prova que existe                                                           |

## 5 têm o arquivo guardado aqui

Entraram por ramos que não chegaram à `main`. O registro não guarda o SQL que rodou, então **não dá para
provar que o arquivo é idêntico ao que rodou**. O que foi conferido no banco é o efeito.

| No registro                                               | Na `main`                          | Conferido no banco em 27/12/2026                                         |
| --------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------ |
| `20261202160000_WEBHOOK_events`                           | `20261222100000`                   | A tabela, as 2 travas, os 2 índices, as 2 regras e as 2 funções existem. |
| `20261210030000_OBS_watchdog_cron_alerta_26h`             | `20261210190000`, `20261221180000` | `check_db_alert_thresholds` existe, com o alerta de 26 horas.            |
| `20261212090000_SEC_produtos_ativo_e_fk_restrict_085_118` | `20261214018000`, `20261214029000` | A coluna, o índice e as 2 chaves que recusam exclusão existem.           |
| `20261214023000_SEC090_integration_logs_leitura_admin`    | `20261214002000`, `20261223121000` | A regra `integration_logs_read_admin` existe.                            |
| `20261214025000_SEC113_solicitante_ve_ajuste`             | `20261214040000`                   | A regra `Solicitante ve o proprio ajuste` existe.                        |

## Por que não ficam em `supabase/migrations`

A integração do Supabase no GitHub compara a pasta com o registro e hoje para antes de aplicar, porque o
registro tem versões que a pasta não tem. Pôr estas na pasta ajudaria a tirar essa barreira, e ela passaria a
executar sozinha o que estiver na pasta e fora do registro. Aplicar continua sendo uma por vez, pelo
`migrations-producao.yml`.

`scripts/ci/migrations-preservadas.mjs` recusa a volta de qualquer uma, em toda PR.
