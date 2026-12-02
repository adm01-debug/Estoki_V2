# Trocas e devoluções

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 5             | 5        | 4                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge Function credit-management

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:680` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma gestão de créditos de troca/devolução implementada no código
- **Evidência no HEAD:**
  - ls supabase/functions \| grep -iE 'credit\|return\|troca' retorna só return-order; supabase/functions/credit-management/ continua inexistente
  - grep -rn 'credit-management' em src/ e supabase/: sem resultados

### M2. Edge Functions return-order-create e return-process

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:678-679` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma função com os nomes documentados
  - return-order permanece stub sem lógica e sem withLogging, sem chamador
- **Evidência no HEAD:**
  - supabase/functions/return-order-create/ e supabase/functions/return-process/ continuam inexistentes (ls supabase/functions \| grep return -> só return-order)
  - supabase/functions/return-order/index.ts:1-24 continua stub: só devolve {success:true, function:'return-order', timestamp, ...payload}, sem consultar nenhuma tabela
  - base_fatos_head.md:164 lista return-order em 'sem chamador (206)' — continua código morto

### M3. Status de TD: recebido

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:711` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum caminho da UI (incluindo após o arquivo ter mudado de pasta) grava ou exibe 'recebido' como estado distinto de em_transito; continua indistinguível na UI
  - Sem ação de 'confirmar recebimento'
- **Evidência no HEAD:**
  - src/components/trocas/RegistroCard.tsx:19-30 mapStatusToUI ainda mapeia 'recebido' -> 'enviado' (mesma linha/lógica do achado antigo)
  - src/components/trocas/RegistroCard.tsx:32-42 mapUIStatusToDB não tem nenhuma entrada que produza 'recebido' (só aberto/em_analise/aprovado/em_transito/finalizado/recusado)
  - src/types/trocas.ts:11-12 e :40-48 repete o mesmo mapeamento colapsado (em_transito e recebido -> 'enviado'); UIStatus nem lista 'recebido' como estado possível

### M4. Story TrocaCard

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:145` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum componente TrocaCard existe
  - Nenhum arquivo .stories.* no repo, nem .storybook/
- **Evidência no HEAD:**
  - find . -iname 'TrocaCard*' e find . -iname '_.stories._' (fora node_modules) sem resultado no HEAD atual
  - diretório .storybook/ inexistente (ls falha)
  - package.json:26-27 scripts storybook/build-storybook e :186-187 @storybook/addon-essentials ^8.6.14 + @storybook/react ^10.6.0 (majors incompatíveis) continuam presentes sem config nem stories

### M5. Enum troca/devolução: aberto\|em_analise\|aprovado\|recusado\|em_transito\|recebido\|finalizado

- **Fonte:** `docs/agentes/regras-dominio.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Status 'recebido' continua inalcançável pela UI: mapUIStatusToDB só gera em_transito para 'enviado' (RegistroCard.tsx:35-37); mapStatusToUI também colapsa 'recebido' em 'enviado' (linha 26) — defeito de QA ainda presente, não corrigido
- **Evidência no HEAD:**
  - supabase/migrations/20251220131534_db6fc727-...sql:5 CREATE TYPE public.status_registro_td AS ENUM ('aberto','em_analise','aprovado','recusado','em_transito','recebido','finalizado')
  - src/components/trocas/RegistroCard.tsx:19-30 mapStatusToUI mapeia os 7 valores; :32-40 mapUIStatusToDB mapeia 'enviado'->'em_transito' e nunca produz 'recebido'
  - src/hooks/useTrocasDevolucoes.ts:136-153 atualizarStatus grava status e datas de análise/resolução

### M6. Fluxo de trocas e devoluções em 5 etapas

- **Fonte:** `README.md:23 \| README_PT.md:23 \| docs/agentes/regras-dominio.md:13` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Etapa 'enviado' continua agrupando em_transito e recebido; status 'recebido' inalcançável pela UI (mesmo defeito de #542, ainda não corrigido)
  - GRANT explícito para trocas_devolucoes não verificado nesta sessão
- **Evidência no HEAD:**
  - src/pages/TrocasDevolucoes.tsx usa useTrocasDevolucoes; rotas /trocas e /trocas-dashboard protegidas e no menu (sidebarNavData.ts: itens 'Trocas/Devoluções' e 'Dashboard Trocas')
  - src/components/trocas/WorkflowProgress.tsx:5-10 statusWorkflow com 5 etapas: pendente, em_analise, autorizado, enviado, concluido
  - src/components/trocas-page/DetalheRegistroDialog.tsx: calcula nextUIStatus e avança via onStatusChange(mapUIStatusToDB(nextUIStatus))

### M7. Formulário de TD (TDForm)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:672` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Componente com o nome documentado (TDForm) não existe
  - NovoRegistroDialog continua acima do limite de 150 linhas da convenção (estoki-v2 SKILL.md)
- **Evidência no HEAD:**
  - find src -iname '_TDForm_': sem resultado; src/components/td/ continua inexistente
  - Equivalente funcional continua em src/components/trocas-page/NovoRegistroDialog.tsx, agora com 219 linhas (crescimento de 200→219, ainda acima do limite de 150 da convenção)
  - src/pages/TrocasDevolucoes.tsx:36 importa NovoRegistroDialog e :173 o renderiza com onSave={handleNovoRegistro}

### M8. Status de TD: em_analise, aprovado, recusado, em_transito, finalizado

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:707-712` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - UI continua mapeando o enum de 7 valores do banco para rótulos de 6 estados (RegistroCard.tsx:19-42), igual ao achado antigo
  - Ainda sem teste unitário do hook/fluxo de status
- **Evidência no HEAD:**
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:4-12 ENUM status_registro_td inalterado: 'aberto','em_analise','aprovado','recusado','em_transito','recebido','finalizado'
  - src/integrations/supabase/types.ts:5213,5240,5267,5687,5936 tipo gerado status_registro_td presente
  - src/hooks/useTrocasDevolucoes.ts:7-15 StatusRegistro com os 7 valores; :136-138 atualizarStatus(status: StatusRegistro) grava via supabase.update

### M9. Tabela trocas_devolucoes (Registros de TD)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:984` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem GRANT explícito (grep confirmado)
  - Sem policy DELETE (grep confirmado)
  - aberto_por nunca é preenchido no INSERT (confirmado lendo src/hooks/useTrocasDevolucoes.ts linhas 95-110) — leitura efetiva depende só do role admin/supervisor
  - fetchRegistros sem .limit(500) (linhas 71-74)
- **Evidência no HEAD:**
  - Nenhum GRANT explícito para trocas_devolucoes em nenhuma migration (grep confirmado, 0 resultados)
  - supabase/migrations/20251220120926_create_trocas_devolucoes.sql:3-23 CREATE TYPE sem IF NOT EXISTS; supabase/migrations/20251220131534_db6fc727...:2-11 recria os mesmos ENUMs e um CREATE TABLE sem IF NOT EXISTS — duplicação intacta (migration é append-only, não pode ser corrigida retroativamente)
  - Sem policy FOR DELETE em nenhuma das migrations de trocas_devolucoes (grep 'FOR DELETE' sem resultado)
