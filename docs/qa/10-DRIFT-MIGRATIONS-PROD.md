# Drift entre as migrations do repositório e o banco de produção

Medição de **2026-12-15** contra o projeto Supabase `ookjbflsnoefnsixrspc` (PostgreSQL 17.11), lendo
`supabase_migrations.schema_migrations` pela Management API (`/v1/projects/{ref}/database/query`), e
comparando com `supabase/migrations/` da `main` no commit `16a87b85`.

Este documento existe porque **o repositório e a produção não compartilham o mesmo histórico de
migrations**. Isso decide o que já está aplicado, o que ainda falta, e — principalmente — **qual comando
é seguro**. Não é seguro rodar `supabase db push` de forma global neste projeto: veja abaixo o porquê.

## Números

|                                                      | quantidade |
| ---------------------------------------------------- | ---------- |
| arquivos `.sql` em `supabase/migrations/`            | 283        |
| versões distintas no repositório                     | 281        |
| versões registradas em produção                      | 197        |
| versão idêntica nos dois lados                       | 108        |
| mesma migration, versão deslocada de 1 a 7 s         | 88         |
| versão do repositório **nunca aplicada** em produção | 85         |
| versão em produção sem arquivo no repositório        | 1          |

Reconciliação do repositório: 108 + 88 + 85 = 281.
Reconciliação de produção: 108 + 88 + 1 = 197.

## O que o ledger de produção não prova

`schema_migrations` tem `version`, `name` e `statements`, mas **`name` e `statements` estão vazios em
todas as 197 linhas** (`length(statements::text) = 0`). O ledger foi preenchido sem gravar o SQL
executado. Consequência: **o ledger não prova byte-a-byte** que o conteúdo aplicado em produção é igual
ao do arquivo no repositório. A prova possível é por introspecção de objeto — colunas, constraints,
policies e funções — que é o método usado nos pre-flights deste projeto.

## Duas versões duplicadas no repositório (corrigido nesta PR)

| versão           | arquivos                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `20261207120000` | `F467b_log_audit_event_security_definer.sql`, `V008_convite_editar_desativar_usuario.sql` |
| `20261207130000` | `F707_registrar_movimentacao_produto.sql`, `V016_resetar_operacoes_wms.sql`               |

Duas migrations diferentes compartilham a mesma versão, e o Supabase CLI usa a versão como chave: em um
ambiente novo, **uma de cada par seria pulada em silêncio**. As quatro trazem coisas distintas:

| migration                                    | o que cria                                                                                          |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `F467b_log_audit_event_security_definer.sql` | `log_audit_event(...)` como `SECURITY DEFINER` (trilha de auditoria sem dar INSERT no cliente)      |
| `V008_convite_editar_desativar_usuario.sql`  | `profiles.desativado_em`, `convites_usuario` + policies, `definir_status_usuario`, `editar_usuario` |
| `F707_registrar_movimentacao_produto.sql`    | `registrar_movimentacao_produto(...)`                                                               |
| `V016_resetar_operacoes_wms.sql`             | `resetar_operacoes_wms()` (botão "Resetar operações")                                               |

**Medição em produção: nenhum dos dois pares perdeu trabalho.** Todos os objetos dos quatro arquivos
existem lá (`log_audit_event`, `definir_status_usuario`, `editar_usuario`,
`registrar_movimentacao_produto`, `resetar_operacoes_wms`, tabela `convites_usuario` com as 10 colunas,
policies `convites_usuario_leitura`/`convites_usuario_escrita_admin`, coluna `profiles.desativado_em`),
todos com `prosecdef = true` nas funções. O ledger registra a versão uma vez, mas o SQL foi aplicado por
fora — então o risco não é o passado, é o próximo ambiente (staging, restore, projeto novo).

Correção: as duas da direita foram renumeradas para versões livres, mantendo a ordem relativa
(`20261207120001` e `20261207130001`; nenhuma das duas existe em produção). Os dois arquivos são
idempotentes — `ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, `DROP POLICY IF EXISTS` antes de
`CREATE POLICY`, `CREATE OR REPLACE FUNCTION`, `REVOKE/GRANT` — então reexecutar não quebra nada. Nenhum
SQL mudou, só o nome do arquivo: **zero DDL**.

## Causa dos 88 deslocamentos

Todos os deslocados são migrations nomeadas por UUID (formato herdado do Lovable), por exemplo
`20260512154028_f6e87c7d-...sql`. O prefixo de timestamp do arquivo no repositório foi renumerado em
algum momento para forçar ordem de aplicação e ficou de 1 a 7 segundos depois (ou, no bloco de
2026-07-12, alguns segundos antes) da versão registrada em produção.

Risco prático: `supabase db push` compara a string da versão, então **estas 88 parecem não
aplicadas** e seriam reexecutadas em produção.

### Lista completa

| versão no repositório | arquivo                                    | versão em produção | delta |
| --------------------- | ------------------------------------------ | ------------------ | ----- |
| `20260512154028`      | `f6e87c7d-35b1-41d9-9cee-b45e216c3279.sql` | `20260512154025`   | -3s   |
| `20260512154401`      | `e6a926c0-7cb0-4327-8272-cbbcb8030f78.sql` | `20260512154359`   | -2s   |
| `20260512162853`      | `259744d5-019f-4d46-a661-f617be7355d2.sql` | `20260512162850`   | -3s   |
| `20260512174934`      | `e668fb50-a788-4a81-8f37-6c071e42fb6e.sql` | `20260512174931`   | -3s   |
| `20260512175156`      | `0b1e5e11-0681-4fd3-b23d-e93c9d248dd6.sql` | `20260512175154`   | -2s   |
| `20260512175225`      | `da3abfa7-9242-450f-b0e6-007c4d9ee375.sql` | `20260512175223`   | -2s   |
| `20260512180116`      | `3205b2c7-9a11-48f3-b9b2-e5ed6a3ae7b9.sql` | `20260512180114`   | -2s   |
| `20260512184350`      | `7521ec5d-dede-4abe-af59-a1a559379106.sql` | `20260512184348`   | -2s   |
| `20260512184408`      | `2787b9aa-8cc5-49a3-86b3-f20b007b4b95.sql` | `20260512184406`   | -2s   |
| `20260512191304`      | `f45b7ac0-59d1-4047-861a-9908726062f2.sql` | `20260512191301`   | -3s   |
| `20260512191837`      | `f5adf735-91d3-42eb-ad33-5df7971ca664.sql` | `20260512191835`   | -2s   |
| `20260512193751`      | `e5fcb1fd-f193-4ba6-a6d6-781e544b9a92.sql` | `20260512193748`   | -3s   |
| `20260512213303`      | `322cd0fe-5712-4da3-96a3-6a0d598b883b.sql` | `20260512213300`   | -3s   |
| `20260513140135`      | `415e8ffb-e33e-407b-a9ee-996af6aee255.sql` | `20260513140131`   | -4s   |
| `20260513191534`      | `43ec03c9-2c3b-43e8-baa2-25506b598d75.sql` | `20260513191532`   | -2s   |
| `20260513191848`      | `cf991444-9a15-4486-94cd-3d43a5f8c14d.sql` | `20260513191847`   | -1s   |
| `20260513191947`      | `b8986fae-d0ff-4b3e-802f-56f6df6f1f6b.sql` | `20260513191946`   | -1s   |
| `20260515143030`      | `945240eb-ed05-4e45-bd28-3b136fe97649.sql` | `20260515143029`   | -1s   |
| `20260515144649`      | `78c67800-4aac-4ed3-b0c7-50a01e9ee3b6.sql` | `20260515144648`   | -1s   |
| `20260516140930`      | `06010ed1-5d32-4d8d-9c17-6c2c9a3a68b6.sql` | `20260516140929`   | -1s   |
| `20260516141406`      | `c4b86d53-6670-4edd-87b9-8b6f9750c1fe.sql` | `20260516141405`   | -1s   |
| `20260517130725`      | `ce0a1234-45a0-40c5-90a4-d9b4318a68fc.sql` | `20260517130723`   | -2s   |
| `20260519161332`      | `5e98c9d7-a46b-4cbc-810a-515bd8ac62e4.sql` | `20260519161330`   | -2s   |
| `20260519173951`      | `11901ebe-750d-49ab-acd9-a0f944dc31ac.sql` | `20260519173949`   | -2s   |
| `20260519174114`      | `d6f7e171-f96f-44ba-aa92-5e663db37eb5.sql` | `20260519174113`   | -1s   |
| `20260519174137`      | `131fa22a-461d-4e85-9815-b44fda8638e3.sql` | `20260519174136`   | -1s   |
| `20260519174225`      | `c28d71d5-708f-42b1-9300-97ef1ecdd54c.sql` | `20260519174224`   | -1s   |
| `20260519174247`      | `f82a4d3a-42ce-4f4f-966b-034df2664e90.sql` | `20260519174246`   | -1s   |
| `20260519174315`      | `f285d96c-116e-4423-86f2-06005b023329.sql` | `20260519174314`   | -1s   |
| `20260521103249`      | `ac506458-f9b6-4a80-b501-91b5d21a6c4c.sql` | `20260521103247`   | -2s   |
| `20260522135907`      | `d6535911-4dd9-4eed-9112-efc0ed8e5940.sql` | `20260522135905`   | -2s   |
| `20260522141942`      | `17dd4f70-30b6-4ecb-a540-81c4ca564a44.sql` | `20260522141940`   | -2s   |
| `20260522150305`      | `c91848b9-ad97-4820-ad38-dfdd040be84a.sql` | `20260522150303`   | -2s   |
| `20260522151811`      | `fa914833-cc0e-404b-988f-73094af06cf3.sql` | `20260522151809`   | -2s   |
| `20260531123940`      | `6a67e103-f200-4e50-a035-02cf2546e07c.sql` | `20260531123939`   | -1s   |
| `20260531125120`      | `59015d9b-23c6-463b-a314-f807c5b7602c.sql` | `20260531125119`   | -1s   |
| `20260619145956`      | `5d74c594-96c1-4e81-848b-52808469f596.sql` | `20260619145955`   | -1s   |
| `20260619150429`      | `bd079333-b6ad-46bc-90a1-a8292d5abecb.sql` | `20260619150427`   | -2s   |
| `20260619150507`      | `cbb22a07-a6a7-43c3-8886-21b56a6ad915.sql` | `20260619150506`   | -1s   |
| `20260619150658`      | `fa74c9a2-c344-4ee0-b464-05056e6f49c0.sql` | `20260619150657`   | -1s   |
| `20260619150921`      | `322af6f6-8d6b-46f0-b213-fe999435edc1.sql` | `20260619150919`   | -2s   |
| `20260619151321`      | `3c8f5a19-45f9-4e3c-86f0-793d9d4c052e.sql` | `20260619151320`   | -1s   |
| `20260619151450`      | `bcf6e38e-31ce-4e4c-83e4-e4fe783a80ef.sql` | `20260619151449`   | -1s   |
| `20260619151600`      | `0ea37dcb-f583-4127-b038-94f7b27b3ba7.sql` | `20260619151559`   | -1s   |
| `20260619151639`      | `16c56f29-0f9d-46ca-8897-dbbb2a087fc2.sql` | `20260619151637`   | -2s   |
| `20260619152035`      | `0550e51e-8155-46a7-a362-b07422016f27.sql` | `20260619152033`   | -2s   |
| `20260619152232`      | `4fd2a7f7-c390-4ec6-a225-19c25c2c4dc2.sql` | `20260619152231`   | -1s   |
| `20260619152502`      | `70584e7e-872a-4130-af8a-c174642ab11a.sql` | `20260619152500`   | -2s   |
| `20260619153602`      | `2ef12eef-3253-40dd-adaa-f52b5a194d38.sql` | `20260619153601`   | -1s   |
| `20260619183230`      | `f9687bf2-124a-4e6c-b216-4c8b5bf9eef2.sql` | `20260619183228`   | -2s   |
| `20260619183459`      | `a8f96720-766a-415e-92aa-fcc75e932fad.sql` | `20260619183457`   | -2s   |
| `20260619201509`      | `d5557536-26d7-4286-828b-8e84c1ec773d.sql` | `20260619201507`   | -2s   |
| `20260712221346`      | `18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql` | `20260712221349`   | +3s   |
| `20260712221606`      | `7a435ddf-56fc-4028-9278-b25ae89c61b7.sql` | `20260712221607`   | +1s   |
| `20260712221844`      | `1c79c221-9294-4335-8f50-b4681a2570d2.sql` | `20260712221845`   | +1s   |
| `20260712222109`      | `df467d81-33ae-40a6-8a68-bba66a0acf12.sql` | `20260712222111`   | +2s   |
| `20260712222326`      | `18df344b-aaa0-428d-a1fc-e08349f41f48.sql` | `20260712222330`   | +4s   |
| `20260712222551`      | `834d08bb-8703-422d-aeaf-ae5c6bd443c4.sql` | `20260712222552`   | +1s   |
| `20260712222818`      | `625661f5-6323-4a17-936b-8ac9a64ddb27.sql` | `20260712222822`   | +4s   |
| `20260712223703`      | `4a76e5e0-3a25-43d6-8283-b700a8a659a5.sql` | `20260712223706`   | +3s   |
| `20260712232041`      | `ca8dfdf7-578a-43e8-a1fa-80fe5aa0bb16.sql` | `20260712232046`   | +5s   |
| `20260712232217`      | `87a3f433-9ad6-44e5-94f5-723ed0c00a07.sql` | `20260712232219`   | +2s   |
| `20260712232307`      | `63eaf038-eefe-407c-b988-8a0bc0a5f8c6.sql` | `20260712232314`   | +7s   |
| `20260712232442`      | `8728739b-7868-466a-9995-e6a3a88b1917.sql` | `20260712232444`   | +2s   |
| `20260713102242`      | `1ebdfcbc-00e4-4985-9d07-2623fca0aa82.sql` | `20260713102243`   | +1s   |
| `20260713104838`      | `09833c38-e0d9-4435-8687-7df227b97c37.sql` | `20260713104839`   | +1s   |
| `20260713104923`      | `d20b30b3-1da0-4d49-8d8c-9f69eb8f2f9f.sql` | `20260713104925`   | +2s   |
| `20260713105124`      | `36c810d8-e085-40c0-b7ac-2439f814f664.sql` | `20260713105127`   | +3s   |
| `20260713105204`      | `8576d8a3-2e45-418c-8b39-fa3c979db81c.sql` | `20260713105206`   | +2s   |
| `20260713105350`      | `d9d31578-c39f-4e12-94dc-dfd638e13e55.sql` | `20260713105352`   | +2s   |
| `20260713105443`      | `865dfc58-538d-4fb7-8566-837286eeeef8.sql` | `20260713105445`   | +2s   |
| `20260713105554`      | `713da96b-72bf-412d-a27d-7c8beceb2f97.sql` | `20260713105557`   | +3s   |
| `20260713105700`      | `a8d08ecb-f6a5-4dbd-b127-e19accb90d2f.sql` | `20260713105702`   | +2s   |
| `20260713105810`      | `26be9f48-73b8-468f-8ce2-afe952a40ae5.sql` | `20260713105812`   | +2s   |
| `20260713122433`      | `ebc44c79-e831-405f-a2c8-5f309e379057.sql` | `20260713122435`   | +2s   |
| `20260713122452`      | `d237c146-04f9-4680-8f86-442fae1a02b3.sql` | `20260713122453`   | +1s   |
| `20260713124545`      | `e57887ba-fe8a-4524-b11b-15731f1c1a47.sql` | `20260713124547`   | +2s   |
| `20260715150837`      | `a6b3e6c5-6198-4344-be9b-27cfdd9170a6.sql` | `20260715150838`   | +1s   |
| `20260715150859`      | `a42205e5-9fb6-427d-be59-c270912f0366.sql` | `20260715150901`   | +2s   |
| `20260715174652`      | `804d6330-54cb-4cd2-876b-d6eb2fa585c6.sql` | `20260715174655`   | +3s   |
| `20260715174907`      | `1610e522-0ec7-43d5-93ed-38c625a19cb0.sql` | `20260715174909`   | +2s   |
| `20260715174925`      | `f05c7df1-16ec-4eb2-bede-01d6dd3fb627.sql` | `20260715174928`   | +3s   |
| `20260715181401`      | `23bbed71-fd85-4ffb-a059-01ac6868420a.sql` | `20260715181404`   | +3s   |
| `20260723151620`      | `f5a04e04-21b9-449f-858b-d364e3162e33.sql` | `20260723151623`   | +3s   |
| `20260723153520`      | `cbc1631c-2a8f-43fe-832b-18563a710c15.sql` | `20260723153521`   | +1s   |
| `20260723162825`      | `46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8.sql` | `20260723162827`   | +2s   |
| `20260726161300`      | `32dcb402-05e3-478d-b5e1-e89efa0baba5.sql` | `20260726161303`   | +3s   |
| `20260726161907`      | `d9e2dad7-6254-4fc2-a1ec-3490475ef55d.sql` | `20260726161908`   | +1s   |

## As 85 versões nunca aplicadas

Nenhuma tem versão pareada em produção — nem exata, nem com deslocamento de até 60 s.

| versão           | arquivo                                                  | observação         |
| ---------------- | -------------------------------------------------------- | ------------------ |
| `20251216141003` | `be18c84e-38e4-4274-bec8-f15d12e7fefe.sql`               |                    |
| `20251216141010` | `afc93161-7ab4-4423-a7d8-ec95b41272e9.sql`               |                    |
| `20251216155903` | `52c599ec-7e02-4b42-9164-1542337d24f0.sql`               |                    |
| `20251216160741` | `32595229-5a1f-47ac-b397-6f6efefc149e.sql`               |                    |
| `20251216161138` | `95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql`               |                    |
| `20251216161833` | `fa29eba2-ada4-4094-bacd-834357f7de93.sql`               |                    |
| `20251216162229` | `9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql`               |                    |
| `20251216164246` | `42f9a4a2-757b-4174-91ae-38b11ef4a658.sql`               |                    |
| `20251220110629` | `640f1b8d-95e3-4d8b-8714-04cc69867b4b.sql`               |                    |
| `20251220111527` | `981c4c2f-f461-411f-8dac-32098966b562.sql`               |                    |
| `20251220112337` | `f5175ffd-0e6b-497b-97cf-57b47936fe3c.sql`               |                    |
| `20251220114459` | `create_recebimentos_table.sql`                          |                    |
| `20251220114813` | `create_triagens_table.sql`                              |                    |
| `20251220120926` | `create_trocas_devolucoes.sql`                           |                    |
| `20251220123220` | `83b33197-59d7-427f-9e7d-3f733c4b4e88.sql`               |                    |
| `20251220131534` | `db6fc727-11ce-4564-950a-f265c5c097e0.sql`               |                    |
| `20251220131737` | `519dad07-0fa6-4fae-a817-4733b51ee14b.sql`               |                    |
| `20251220133014` | `e118b4c9-e942-4d36-bb8b-907e694c3667.sql`               |                    |
| `20251220143942` | `a981702d-8541-4938-aa5b-3cfbb0774992.sql`               |                    |
| `20251230000001` | `create_audit_log_table.sql`                             |                    |
| `20251230000002` | `create_feature_flags_table.sql`                         |                    |
| `20251231000001` | `create_saved_filters_table.sql`                         |                    |
| `20251231000002` | `create_entity_versions_table.sql`                       |                    |
| `20251231124632` | `61fac196-4d1d-4b54-9db4-68ba0a722a42.sql`               |                    |
| `20251231130323` | `8be970af-f96c-4f78-89b4-8749a55de59a.sql`               |                    |
| `20251231131107` | `d6a36859-ee10-4f12-9245-999848b4026d.sql`               |                    |
| `20251231131407` | `5a31fa3a-e3e6-4850-93e6-d3b6b82c5d12.sql`               |                    |
| `20251231132442` | `57fe7e7b-3b22-48bd-bcef-c33181bf960e.sql`               |                    |
| `20251231133108` | `3cea05b9-d9f1-4337-b037-1efaff67cdf8.sql`               |                    |
| `20260315142013` | `80980d25-8670-417e-8c43-8d94bc529b2e.sql`               |                    |
| `20260315150034` | `04742597-2888-4264-9c0f-07418253cc0a.sql`               |                    |
| `20260315152726` | `5575178e-04b4-45fe-a25c-7f5b3ca49077.sql`               |                    |
| `20260315220450` | `5a134b63-cca2-4ec7-a3e1-e1f66bbb6ff4.sql`               |                    |
| `20260317184851` | `fb3f390b-68b7-4dcf-a6e6-0dd0036bbe60.sql`               |                    |
| `20260317202521` | `922d6054-37f3-476c-b141-40fe9b09645c.sql`               |                    |
| `20260317214736` | `32955c5d-6166-4281-a6a5-5de4e421d7ce.sql`               |                    |
| `20260317222315` | `eba763e3-4ed6-47d3-a81e-978955f1bbee.sql`               |                    |
| `20260317222353` | `2deb04fd-97c5-43ca-8528-ada5034faa67.sql`               |                    |
| `20260317222408` | `4e442954-b2bb-4e1f-b8a4-89c405c41caf.sql`               |                    |
| `20260317222422` | `f93a02ea-2ffa-42de-8998-904fb4cee86e.sql`               |                    |
| `20260317222825` | `5882d6e9-6e70-41d8-9a33-7cb2f7ced73c.sql`               |                    |
| `20260317223100` | `2b997bf8-1edb-400c-b958-6ccb2be15c7b.sql`               |                    |
| `20260317223432` | `ac2332bc-ab5d-4b8c-a333-61865244f08c.sql`               |                    |
| `20260317223746` | `03b7dedd-9336-4ce5-9c4f-7fd456822457.sql`               |                    |
| `20260317224322` | `5c2deaa6-28a9-4c42-b5ea-7acc9bba739c.sql`               |                    |
| `20260317225622` | `5ac10ea6-f95c-4d81-ba99-b8698309e3d6.sql`               |                    |
| `20260323120938` | `019ca5cb-86b8-4c75-9531-290b955c4c3d.sql`               |                    |
| `20260404152649` | `066ea6a3-4e9b-48cc-8b7f-ff776d0050c0.sql`               |                    |
| `20260404154739` | `2b6cdcc4-d965-4c4d-8f23-9396231ddadb.sql`               |                    |
| `20260404154748` | `90b0de67-5953-4348-83ef-f43b89cd5110.sql`               |                    |
| `20260404155145` | `b3c30eff-510b-4f05-91dc-cb37d503d4eb.sql`               |                    |
| `20260404160244` | `58dc4d10-0fa0-4f63-b599-58ed3026facf.sql`               |                    |
| `20260404160346` | `aeeb7832-7e91-45c4-9c52-36786ee9b906.sql`               |                    |
| `20260404160612` | `5364d028-26a8-4118-b008-b70954208e98.sql`               |                    |
| `20260404160621` | `93df655e-2434-4cfb-9275-ed7a3d587d2a.sql`               |                    |
| `20260404160700` | `0d70a088-6977-4f0e-aa27-f09a6dfa3dd3.sql`               |                    |
| `20260404160737` | `41a9f3c2-438f-453d-8a57-1a9bc2e0f9b4.sql`               |                    |
| `20260404160815` | `0e015f41-b30c-46ee-abbd-31b8636303d1.sql`               |                    |
| `20260404160950` | `95e75722-21d6-45e5-8c81-c795d0514125.sql`               |                    |
| `20260404161033` | `eefc2a75-1b2a-446c-90a1-dee10e84c4e8.sql`               |                    |
| `20260404161204` | `73440046-873d-4585-afdb-f9e553a2c5f3.sql`               |                    |
| `20260405111312` | `a4688b8f-ecd0-43c7-b26e-7a72e1f3394e.sql`               |                    |
| `20260405111355` | `b9deae89-3bcf-46ef-84ae-348e1b6088ac.sql`               |                    |
| `20260405113017` | `5adb35be-a9b3-4d6b-8115-26f2d93925e4.sql`               |                    |
| `20260520120000` | `create_cadastros_tables.sql`                            |                    |
| `20261120185000` | `906555fff2864c878a2c604d14ac6c69.sql`                   |                    |
| `20261121090000` | `EST01_stock-alert-backbone.sql`                         |                    |
| `20261121110000` | `EST01_reorder-check-cron.sql`                           |                    |
| `20261122132000` | `WMS9_fix_tenant_trigger_e_backfill.sql`                 |                    |
| `20261122134000` | `WMS9_fase2_tenant_isolation.sql`                        |                    |
| `20261122141000` | `WMS9_fase3_rbac_por_tenant.sql`                         |                    |
| `20261122150000` | `WMS9_fase3b_isola_user_roles.sql`                       |                    |
| `20261126090000` | `SEC_edges-cron-com-credencial.sql`                      |                    |
| `20261126120000` | `SEC_cron-header-x-cron-secret.sql`                      |                    |
| `20261126130000` | `CAT_produtos-sync.sql`                                  |                    |
| `20261126140000` | `SEC_login_rpc_service_role.sql`                         |                    |
| `20261126201000` | `AUT_reorder_status_grant.sql`                           |                    |
| `20261202031000` | `SEC_policies_legadas_tabela_roles.sql`                  |                    |
| `20261202143000` | `SEC_inventory_counts_fecha_anon.sql`                    |                    |
| `20261203102000` | `SEC_log_audit_event_authenticated.sql`                  |                    |
| `20261205150000` | `F670_rpcs_picking_onda_devolucao.sql`                   |                    |
| `20261209120000` | `FIX_consolidar_reorder_duplicata_nula.sql`              |                    |
| `20261210020000` | `SEC_triagem_reprovacoes_tenant_isolation_endurecer.sql` |                    |
| `20261210210000` | `CONS_devolucao_item_ativo_unica.sql`                    |                    |
| `20261214007000` | `SEC267_policies_papel_tenant_consciente.sql`            | timestamp inválido |

### Risco

Boa parte é de linhagem antiga (2025-12 e 2026-03/04) e cria objetos que **já existem em produção por
outro caminho**, ou que **foram removidos de propósito** depois (`recebimentos`, `triagens`,
`pick_orders`, `putaway_orders`, `produtividade_operador`). Rodar todas em produção reexecutaria
`create table`, `drop column` e `drop policy` de meses atrás sobre um schema que evoluiu — o resultado
esperado é abortar no meio ou desfazer estado atual.

**Conclusão operacional: `supabase db push` não pode ser executado de forma global neste projeto.**
Aplicação em produção tem que ser migration por migration, com medição prévia do estado real, e o
registro da versão no ledger sem reexecutar (ex.: `supabase migration repair --status applied <versão>`).
Qualquer passo deste tipo em produção é DDL e depende de decisão do dono (Regra 8).

## Timestamps inválidos no repositório

| versão           | arquivo                                          | já existe em produção? |
| ---------------- | ------------------------------------------------ | ---------------------- |
| `20261130096000` | `PERF_feature_flags_indice_fk.sql`               | sim                    |
| `20261202136000` | `WMS_aplicar_ajuste_estoque_delta.sql`           | sim                    |
| `20261202146000` | `WMS9_unique_por_tenant_en.sql`                  | sim                    |
| `20261202147000` | `SEC_multi_warehouse_dashboard_por_tenant.sql`   | sim                    |
| `20261202148000` | `SEC_isolamento_por_filial.sql`                  | sim                    |
| `20261207240000` | `F720_inspecao_rejeitada_marca_lote.sql`         | sim                    |
| `20261207250000` | `F721_aceitar_contagem_ciclica.sql`              | sim                    |
| `20261207260000` | `F722_saved_filters_alinha_schema.sql`           | sim                    |
| `20261207270000` | `F723_realtime_publica_tabelas_operacionais.sql` | sim                    |
| `20261207280000` | `F724_eventos_triagem_quantidades_checklist.sql` | sim                    |
| `20261207290000` | `F725_mfa_codigos_backup.sql`                    | sim                    |
| `20261214007000` | `SEC267_policies_papel_tenant_consciente.sql`    | não                    |

`096000` (minuto 96), `136000`/`146000`/`147000`/`148000` (minuto 60 ou mais) e `240000` (hora 24) não são
horas válidas — foram usados para colocar a migration no fim da fila do dia. O Supabase CLI ordena por
string, então a posição relativa funciona; mas qualquer ferramenta que converta a versão em data quebra
(foi assim que este levantamento tropeçou). **Não renomear**: renomear muda a identidade da migration e
faz produção tratá-la como nova.

## Versões de produção sem arquivo no repositório

| versão           |
| ---------------- |
| `20261210030000` |

Sem `name` e sem `statements` não é possível saber o que aplicaram. Fica registrado como dívida: existe
alteração em produção que o repositório não conhece.

## Pre-flight das PRs de DDL abertas

Medido contra o schema real de produção na mesma data, para saber se cada migration pendente aplica sem
abortar:

| PR                           | migration                                             | resultado da medição                                                                                                                                                                                                                                             |
| ---------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #929                         | `20261214006000_INF216_integridade_qtd_movimento.sql` | **corrigida**: 8 linhas históricas de `order_items` com `quantidade_atendida > quantidade` (seed de 2026-08-12) fariam o `VALIDATE` abortar; aquela constraint ficou `NOT VALID` de propósito. As outras cinco validam (0 negativos, 0 zeros em produção).       |
| #962                         | `20261214041000` + `20261214042000`                   | as 3 colunas de `audit_log` e a correção do cast já **existem em produção**, criadas fora do versionamento; o repositório ainda reproduz os dois defeitos. Aplicar é no-op em produção e conserta o replay local.                                                |
| #961                         | `20261214044000`…`20261214047000`                     | enum `status_recebimento` em produção já tem os 8 valores do código (as 5 cláusulas `ADD VALUE` são no-op); as colunas de `lotes` e `tarefas` usadas pelos índices existem; `serial_numbers.codigo` **não** existe, então a guarda de coluna da PR é necessária. |
| #955                         | `RLS263_264_update_with_check`                        | tem guardas para `recebimentos`/`triagens`, que não existem em produção.                                                                                                                                                                                         |
| #947, #941, #939, #928, #911 | policies com `has_role` / `effective_tenant_id`       | as funções existem em produção; `audit_log` já tem `audit_log_select_por_tenant`.                                                                                                                                                                                |

Nenhuma destas foi aplicada em produção. Todas seguem abertas aguardando liberação (Regra 8).

## Como reconferir

- Versões de produção: `select version from supabase_migrations.schema_migrations order by version;`
- Versões do repositório: `ls supabase/migrations | sed 's/_.*//' | sort -u` (17 caracteres da versão).
- Pareamento por proximidade de até 60 s separa "mesma migration renumerada" de "migration inexistente
  em produção".
- Cada PR de DDL foi medida por introspecção (`information_schema.columns`, `pg_enum`, contagem de linhas
  que violariam a constraint) antes de decidir se aplica.

---

## Fechamento do drift — rodada 2026-12-16

### Alteração aplicada em produção

`supabase/migrations/20261210210000_CONS_devolucao_item_ativo_unica.sql` deixou de ser só repositório: o
índice foi criado em produção exatamente como o arquivo declara.

Prova antes de criar: 21 linhas ativas em `trocas_devolucoes`, 21 chaves distintas, zero duplicatas.
Prova depois, em transação com `ROLLBACK`: segunda devolução ativa do mesmo item barrada por `23505`
(`duplicate key value violates unique constraint "trocas_devolucoes_item_ativo_uidx"`); a mesma chave com
`status = 'recebido'` liberada. Ou seja: o mesmo item não entra em duas devoluções abertas, mas continua
podendo voltar depois que a anterior encerra.

### O que foi registrado no ledger

86 versões passaram a constar em `supabase_migrations.schema_migrations` (`INSERT ... ON CONFLICT DO
NOTHING`, só `version` e `name`). Total: **197 → 283**.

Método, para não registrar no escuro: cada uma das 87 pendentes foi executada em
`BEGIN; <sql>; ROLLBACK;` contra produção. 42 abortaram por objeto já existente (`42710`, `42P07`,
`23502`, `42704`) — prova de que o efeito está lá; as 44 limpas tiveram o efeito medido por introspecção
antes do registro, e 6 delas foram aplicadas de fato.

### As 88 "deslocadas" são a mesma migration

O ledger guarda o instante da aplicação; o arquivo guarda o instante da geração — a diferença é de segundos.
Pareamento por proximidade: 88 pares, alinhamento posicional 1:1, **delta máximo 7 s**. Não falta migration
nesse grupo; renumerar o ledger seria criar versão duplicada.

### Efeito medido nas que abortaram por objeto existente

| grupo                 | medição                                                                                                                                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| cron                  | 6 jobs com `x-cron-secret` no `command` (`reorder-check-daily`, `stock-alert-daily`, `produtos-sync-catalogo`, `relatorios-agendados-enviar-hourly`, `calculate-kpis-hourly`, `alert-expiration-daily`)                |
| ACL                   | `log_audit_event`: `authenticated=true`, `anon=false`; RPCs de login: `authenticated=false`, `service_role=true`; `reorder_suggestions.status` UPDATE: `authenticated=true`                                            |
| policies              | `nfe_documents`/`nfe_items` com as versões mais restritas ("Admins and supervisors"); **0** policies com `qual='true'` nas 12 tabelas do arquivo de reescrita; 22 policies de cadastro já sem `EXISTS` em `user_roles` |
| `triagem_reprovacoes` | `tenant_id` NOT NULL + policy de tenant                                                                                                                                                                                |
| `profiles`            | `avatar_url` e `departamento` existem                                                                                                                                                                                  |

### Desvios deliberados (registrados como aplicados, efeito não replicado)

| versão                               | decisão                                                                                                                                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20260404154748`                     | moveria `pg_trgm` e `unaccent` para o schema `extensions`. Produção mantém as duas em `public`; mover mudaria o schema de funções usadas por índices GIN existentes. Registrado para que nenhum `db push` futuro tente mover. |
| `20260317222422`                     | `ALTER ROLE authenticator` + comentário no schema. Cosmético; registro evita ruído.                                                                                                                                           |
| `20260404155145`, `20251220143942`   | policies de `storage.objects` do bucket `triagem-fotos`. O bucket existe (`public=false`) e está sem policy, e a tabela `triagens` foi removida: feature morta.                                                               |
| `20251231000001/2`, `20260315152726` | objetos (`create table`, reescrita de 12 policies) que o schema atual já substituiu por versões mais restritas.                                                                                                               |

### O que fica de fora

| versão                            | motivo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `20261214007000` (etapa 266)      | único arquivo do repositório sem registro no ledger, e o próprio nome carrega timestamp inválido (minuto `70`). É a lacuna real: a #947 é a versão corrigida dessa etapa e segue aberta (Regra 8).                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `20261210030000` (só em produção) | **resolvido em 2026-12-16 — nenhum conteúdo perdido.** O corpo vivo de `check_db_alert_thresholds` (6.403 caracteres) contém `cron_atrasado`, `26 hours` e `db_health_snapshots`: é o corpo do `20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql`, que está na `main`. A versão órfã é a aplicação anterior do **mesmo** watchdog, com nome provisório; foi superada. Os 8 cron jobs ativos de produção também têm origem no repositório: `db-health-check` e `dashboard-mv-refresh` em `20261126194000_OBS_refresh_mv_dashboard_cron.sql`, os outros 6 auditados com `x-cron-secret` no `command`. |

### Conclusão

O drift sai de **86 versões nunca aplicadas** para **1** (etapa 266, já coberta pela PR #947 aberta). A única
versão órfã em produção (`20261210030000`) foi medida e está **superada** por um arquivo que existe na `main`,
então **nada do repositório se perdeu** e nada de produção ficou sem origem. `supabase db push` global continua
impossível neste projeto — reexecutaria objetos sobre um schema que evoluiu por fora —, mas o ledger deixou
de acusar dívida falsa.

### Ledger: as tres versoes sem registro (medido em 2026-12-13)

A conclusao acima falava em uma versao sem registro (etapa 266). A medicao de 13/12/2026, comparando
`git ls-tree origin/main supabase/migrations/` com `supabase_migrations.schema_migrations` (448 linhas),
encontrou **tres arquivos sem linha no ledger** e uma **colisao de prefixo**:

| arquivo                                                    | versao           | prova no banco oficial                                                   | estado   |
| ---------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------ | -------- |
| `20261216170000_CONS_purchase_order_number_por_tenant.sql` | `20261216170000` | unique de `purchase_orders(tenant_id, numero_pedido)` existe             | aplicado |
| `20261216170000_FIX_reorder_suggestions_fk_produto.sql`    | `20261216170000` | FK `reorder_suggestions_product_id_fkey` existe                          | aplicado |
| `20261216180000_FIX_fk_lotes_recebimento_produtos.sql`     | `20261216180000` | FKs de `estoque_posicoes`/`regras_ponto_pedido` -> `produtos` (RESTRICT) | aplicado |

Os dois arquivos com o mesmo prefixo brigavam pela mesma linha do ledger; `FIX_reorder_suggestions_fk_produto`
passou a `20261216170100` (conteudo intacto) e a migration `20261220120000_INF_ledger_versoes_aplicadas_1617_1618.sql`
registra as tres versoes com `WHERE NOT EXISTS` — idempotente e inerte em Postgres descartavel, onde
`supabase_migrations` nao existe.

Efeito: com o ledger completo, `db push` deixa de tentar reexecutar `ADD CONSTRAINT`/`CREATE INDEX` ja aplicados.

## Remedição de 29/12/2026 — E096 fechada

Critério da etapa E096 (corrigido em 27/12): **nenhuma versão da `main` fora do banco**, e cada
versão que só existe no banco com arquivo ou motivo registrado.

Medição pela mesma técnica (`supabase_migrations.schema_migrations` do projeto `ookjbflsnoefnsixrspc`,
leitura), contra `origin/main`:

| Medida                                           | Valor   |
| ------------------------------------------------ | ------- |
| Versões na `main` fora de `_archived`/`_history` | **103** |
| Dessas, **ausentes no banco**                    | **0**   |
| Versões no banco                                 | **515** |
| Com arquivo em `_history/`                       | **315** |
| Sem arquivo nenhum                               | **92**  |

### Conta das 97 do critério de 27/12 — onde estão as 5 restantes

O README de `docs/banco/aplicadas-sem-arquivo/` decompõe as 97 assim:

| Grupo                                                           | Quantas | Onde está a prova                                                                           |
| --------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------- |
| Registro em dobro — o outro número está na `main` e no registro | **92**  | `docs/banco/aplicadas-sem-arquivo/README.md`, conferido objeto por objeto no banco em 27/12 |
| Arquivo guardado em `docs/banco/aplicadas-sem-arquivo/`         | **5**   | mesmos 5 arquivos, conferidos por efeito no banco                                           |

As 5 com arquivo guardado, uma por uma, com a versão da `main` que faz o mesmo e o que foi conferido no banco:

| Versão no registro | Arquivo guardado                                                                               | O que a `main` tem no lugar                           | Efeito conferido no banco                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `20261202160000`   | `docs/banco/aplicadas-sem-arquivo/20261202160000_WEBHOOK_events.sql`                           | `20261222100000`                                      | tabela `webhook_events`, 2 travas, 2 índices, 2 funções — todas existem                            |
| `20261212090000`   | `docs/banco/aplicadas-sem-arquivo/20261212090000_SEC_produtos_ativo_e_fk_restrict_085_118.sql` | `20261214018000`, `20261214029000`                    | coluna `ativo`, índice e as 2 FKs `RESTRICT` existem                                               |
| `20261214023000`   | `docs/banco/aplicadas-sem-arquivo/20261214023000_SEC090_integration_logs_leitura_admin.sql`    | `20261214002000`, `20261223121000`                    | policy `integration_logs_read_admin` existe                                                        |
| `20261214025000`   | `docs/banco/aplicadas-sem-arquivo/20261214025000_SEC113_solicitante_ve_ajuste.sql`             | `20261214040000`                                      | policy `Solicitante ve o proprio ajuste` existe                                                    |
| `20261214027000`   | **não existe em lugar nenhum do repositório**                                                  | `20261214027010` foi apagado pelo próprio `4bcded58f` | `status_recebimento` aceita `em_transito`, `recebido`, `em_conferencia`, `conferido` e `cancelado` |

### `20261214027000` — o único sem arquivo e sem par

Rastreado no Git:

- Nasceu em `010658113 perf(lotes, tarefas): coluna status e indices de Kanban/atividade recente` junto com
  `20261214027010_PERF204_lotes_status_e_indices.sql` e `20261214028000_PERF215_tarefas_operador_updated_at.sql`.
- `4bcded58f fix(enum): alinha status_recebimento com o vocabulario que o codigo escreve` **reescreveu** o
  `27000` (só `ENUM`) e **apagou os dois vizinhos** `27010` e `28000`, que nunca chegaram à `main`.
- O conteúdo do `27000` é puramente aditivo (`alter type ... add value if not exists`), idempotente, e o
  efeito está no banco. **Não há o que preservar** — o corpo está registrado abaixo, extraído do Git.

Corpo, do commit `4bcded58f` (o único efeito no banco é a linha do enum):

```sql
alter type public.status_recebimento add value if not exists 'em_transito';
alter type public.status_recebimento add value if not exists 'recebido';
alter type public.status_recebimento add value if not exists 'em_conferencia';
alter type public.status_recebimento add value if not exists 'conferido';
alter type public.status_recebimento add value if not exists 'cancelado';
```

A única parte que dependia do arquivo apagado era `PERF204_lotes_status_e_indices` (coluna `status` e índices
de Kanban em `lotes`). Esse efeito está na `main` por outra rota e não depende do `27010`.

### Por que as 92 (registro em dobro) não precisam de arquivo

Conferido por amostra rastreável:

- **4 vêm de renomeações puras** — `32911ecd1 chore(migrations): renomeia 2026121401xxxx para
2026121404xxxx (colisao com a #933)` marca `R100` (renomeação sem alteração de conteúdo) em
  `20261214010000 → 20261214044000`, `20261214012000 → 20261214045000`,
  `20261214013000 → 20261214046000` e `20261214014000 → 20261214047000`. As quatro versões **novas
  estão no banco**; a versão antiga ficou no ledger como resíduo da renomeação. É histórico
  imutável — corrigir exigiria `DELETE` no ledger, que a regra proíbe.
- **36** o nome guardado no registro é o nome do arquivo da `main`.
- **52** só pelo horário: 1 a 4 segundos antes do arquivo da `main`, um para um. O registro não guardou
  nome nem conteúdo; é a melhor prova que existe.
- O resto é o lote de 2026-05-12 a 2026-07-26, aplicado antes do `_history/` existir.

Nenhuma migration da `main` está pendente. Não há nada a aplicar nesta etapa.

### Resíduo de arquivos soltos

`supabase/migrations/20261226110000_F313_move_stock_saldo_todos_eventos.sql` estava solto (untracked)
no worktree de auditoria; conferido contra `_archived/` e removido — o corpo já está na `main` pela
#1443/#1506. Ver `17-AUDITORIA-BRANCHES-261229.md`.
