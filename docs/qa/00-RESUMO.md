# 00 — Resumo para o dono

> ⚠️ **Leia antes de executar:** esta auditoria mediu o commit `524a79b` (22–23/11/2026). A `main` avançou
> desde então. A regra 2 das instruções para o executor — reler a evidência no código atual antes de
> mudar qualquer coisa — deixou de ser recomendação e passou a ser obrigatória: boa parte das etapas pode
> já estar resolvida. Quando o código não corresponder ao descrito, registre no progresso e siga.
>
> Os arquivos `04-VERIFICACAO-INV183-192.md`, `05-VEREDITOS-INV273-283.md` e `auditoria-idx564-574.md`
> desta mesma pasta são de outra auditoria, não desta.

> Auditoria de QA somente leitura, executada em 22–23/11/2026 sobre a branch `main` no commit `524a79b`.
> Nada foi corrigido nesta sessão, de propósito: misturar auditoria com correção esconde achados.
> Os arquivos de apoio estão nesta mesma pasta (`docs/qa/`).

## Em uma tela

O Estoki V2 tem uma **casca muito boa e um meio-de-campo furado**. A interface existe, está bonita,
tem 82 rotas, e o banco de produção tem as 86 tabelas que o frontend espera. O que falta é a ligação
entre as duas pontas: **o backend que deveria executar as regras do armazém está, em grande parte, não
implementado, não publicado ou publicado sem tranca**.

Três frases resumem o que encontramos:

1. **Nenhum movimento de estoque acontece de verdade nos fluxos operacionais.** Concluir uma separação
   (picking), confirmar um recebimento ou entregar um romaneio não altera saldo nenhum. O sistema
   registra que a tarefa foi feita e o estoque fica igual.
2. **O backend está aberto.** A chave que o próprio site publica no navegador serve como credencial para
   chamar rotinas administrativas do servidor — inclusive uma que apaga histórico. E o login por
   impressão digital/passkey, como está publicado, emite sessão de qualquer usuário a partir do e-mail.
3. **Existem dois sistemas no ar com o mesmo nome.** Um dos endereços de produção aponta para um banco
   que não tem as tabelas do sistema: quem entrar por ele consegue logar e vê tudo falhar.

Nada disso aparece no painel do GitHub, porque o CI está verde: os portões medem lint, tipos, build e um
teste de fumaça que cobre 29 das 85 telas e não detecta "página não encontrada".

## Os 10 maiores riscos, em linguagem de negócio

| #   | Risco                                                               | O que acontece na prática                                                                                                                                                              |
| --- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Qualquer pessoa pode disparar rotinas do servidor**               | A chave pública do site abre 55 rotinas administrativas que rodam com privilégio total, sem pedir quem é você. Uma delas apaga histórico de alertas e notificações sem volta.          |
| 2   | **Login sem senha pela porta dos fundos**                           | Sabendo apenas o e-mail de um funcionário, é possível obter uma sessão como ele. A verificação da biometria nunca foi implementada — a função publicada acredita em qualquer resposta. |
| 3   | **O estoque não se move**                                           | Separação, recebimento e expedição não baixam nem somam saldo. O número que o sistema mostra é o número que alguém digitou por último, não o que existe no armazém.                    |
| 4   | **Dois endereços, dois bancos**                                     | Um endereço de produção fala com o banco certo; o outro, com um banco quase vazio. Dados "desaparecem" dependendo de por onde a pessoa entrou.                                         |
| 5   | **O endereço do estoque é ficção**                                  | Na armazenagem, o sistema avisa que o endereço escaneado está errado e grava do mesmo jeito — e o botão de "escanear" preenche um código fixo. A mercadoria some na próxima separação. |
| 6   | **Telas operacionais sem saída**                                    | Abrir uma triagem, conferir um recebimento, continuar uma contagem de inventário ou abrir o pedido no cross-docking levam a "página não encontrada".                                   |
| 7   | **Sincronizar o banco com o repositório derruba o acesso de todos** | Existe uma migração pendente que retira a permissão que as regras de acesso usam para reconhecer papéis. Hoje o sistema funciona porque ela nunca foi aplicada.                        |
| 8   | **Ninguém é avisado quando algo quebra**                            | O monitoramento de erros não está ligado em produção, o painel de saúde chama um serviço que não existe, e 245 das 247 rotinas do servidor não produzem log estruturado.               |
| 9   | **O backend parece 2,5 vezes maior do que é**                       | 107 das 247 rotinas do servidor respondem "deu certo" sem fazer nada. 26 dessas estão publicadas. Qualquer integração futura vai acreditar nelas.                                      |
| 10  | **A evidência do processo se perde**                                | A foto da triagem e a assinatura da conferência são salvas com um endereço que deixou de funcionar quando o armazenamento foi fechado por segurança. Elas não abrem mais.              |

## O que está bom — e é justo dizer

- O frontend conversa com o banco real: das tabelas que a interface usa, a grande maioria existe.
- **Nenhuma tabela vaza dado para visitante sem login.** Testamos todas as 86: nenhuma devolveu linha.
- **A chave secreta do servidor não está no site.** Procuramos nos dois pacotes publicados: não está lá.
- O CI existe de verdade e barra PR em nove verificações; a tipagem está limpa (`typecheck` sem erro).
- Já existe no repositório o padrão certo para mover estoque com segurança (a rotina `move_stock`,
  que trava a linha e exige usuário autenticado). O caminho bom está escrito — só não é usado nos fluxos.
- Existe um hook de produtos, um de recebimento e um de triagem bem construídos, com tratamento de erro
  e atualização de cache corretos. Serviram de referência para o plano.

## Como ler os números desta auditoria

- **EXECUTADO** significa que rodamos o comando, a consulta ou a requisição e vimos o resultado.
  **RASTREADO** significa que seguimos o caminho pelo código, sem executar. Nada foi escrito em produção.
- Achados com confiança **hipótese** são aqueles em que faltou acesso para confirmar — e o motivo está
  dito em cada um. Eles não viram etapa de correção arriscada: viram etapa de medição primeiro.

## Os números desta auditoria

| Medida                                                                                | Valor                                   |
| ------------------------------------------------------------------------------------- | --------------------------------------- |
| Achados consolidados (agrupados por causa raiz)                                       | **507**                                 |
| → Críticas · Altas · Médias · Baixas                                                  | **58 · 157 · 246 · 46**                 |
| Achados que passaram por **segunda leitura cética** (um auditor tentando derrubá-los) | **166**                                 |
| Achados **refutados** nessa segunda leitura e removidos do relatório                  | **4**                                   |
| Cenários rastreados ponta a ponta                                                     | **431** (104 EXECUTADO · 327 RASTREADO) |
| Jornadas cobertas por matriz de cenários                                              | **10**                                  |
| Etapas no plano de correção                                                           | **300** (001–300)                       |
| Etapas que exigem sua aprovação antes do merge                                        | **110**                                 |
| Achados cobertos por ao menos uma etapa                                               | **171**                                 |
| **Todas as 58 Críticas têm etapa**                                                    | sim                                     |
| Achados Altos ainda sem etapa (vão para `09-BACKLOG-ACHADOS-SEM-ETAPA.md`)            | **71**                                  |

Agentes de auditoria usados: 36 auditores por camada e por jornada, 16 verificadores céticos e 24
redatores de etapa, todos lendo o código do commit `524a79b`.

## O que não foi coberto

1. **Internals do Postgres em produção.** O MCP do banco (`.mcp.json` → `supabase-estoki`) responde
   `Management API 401: Invalid access token`. Não foi possível consultar `pg_policies`, `pg_indexes`,
   planos de execução nem registros órfãos. A auditoria de banco é **estática** (as 178 migrations, lidas
   com um parser de linha do tempo) somada a testes de exposição anônima pela API REST. **A etapa 001 do
   plano trata disso** — e, até ela fechar, nenhuma afirmação sobre o estado real das policies passa de
   hipótese, o que está marcado achado por achado.
2. **Fluxos autenticados em navegador real.** Exigiria credencial de um usuário. Tudo que envolve gravar
   (criar recebimento, concluir picking, ajustar estoque) está marcado **RASTREADO**, não "testado".
3. **Acessibilidade medida em tela.** Só a análise estática do código e o que o teste `a11y-smoke` já
   declara. A violação de contraste da tela de login está documentada no próprio teste, que a exclui.
4. **8 das 18 camadas da varredura inicial** foram encerradas por tempo depois de cobertas por outras
   frentes (auditoria de banco/segurança dedicada e medições diretas): o registro por camada está no
   anexo de `01-INVENTARIO.md`.

## Como usar estes arquivos

| Arquivo                           | Para quê                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `00-RESUMO.md`                    | esta página                                                                  |
| `01-INVENTARIO.md`                | mapa do sistema e registro de cobertura (o que foi e o que não foi revisado) |
| `02-CENARIOS.md`                  | matriz de cenários por jornada, com EXECUTADO/RASTREADO                      |
| `03-ACHADOS.md`                   | os 507 achados, com evidência `arquivo:linha`                                |
| `07-PLANO-300-ETAPAS.md`          | as 300 etapas, em 8 ondas, com instruções para o agente executor             |
| `08-PROGRESSO-300-ETAPAS.md`      | checklist que o executor vai marcando                                        |
| `09-BACKLOG-ACHADOS-SEM-ETAPA.md` | os achados que não entraram nas 300, para virarem etapas depois              |

O próximo passo prático é entregar `docs/qa/07-PLANO-300-ETAPAS.md` a um agente e pedir a etapa 001. Ele não precisa
desta conversa: o plano é autossuficiente.
