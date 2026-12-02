# Plugin SDK

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 2             | 12       | 7                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Evento de plugin estoque.ajustado

- **Fonte:** `docs/PLUGIN_SDK.md:47` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum fluxo de ajuste de estoque dispara o evento
  - dispatch é no-op em runtime por falta de ctxFactory
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:18 declara só o tipo do evento 'estoque.ajustado'
  - src/plugins/registry.ts:62-63 dispatch(event) retorna logo se !this.ctxFactory, e ctxFactory nunca é configurado
  - grep 'estoque.ajustado' em src/ fora de src/plugins/ e em supabase/: sem resultado — nenhum fluxo de ajuste chama pluginRegistry.dispatch

### M2. Eventos de plugin lote.recebido, picking.confirmado, xp.ganho (e estoque.ajustado)

- **Fonte:** `docs/PLUGIN_SDK.md:45-48` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum código de domínio chama pluginRegistry.dispatch()
  - dispatch continua no-op por falta de ctxFactory
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:15-19 declara o union EstokiEvent com os 4 tipos — só tipo
  - src/plugins/registry.ts:62-79 é o dispatch real (82 linhas no arquivo total, não 151-168 como citava a evidência antiga)
  - grep 'lote.recebido\|picking.confirmado\|estoque.ajustado\|xp.ganho' em src/ (fora de src/plugins) e supabase/: sem resultado

### M3. Marketplace de plugins (catálogo/loja, integração do registry no app, plugins instalados)

- **Fonte:** `docs/ROADMAP.md:37; docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Sem página/rota/menu de catálogo
  - Sem tabela plugins_instalados e sem persistência real
  - Sem carregamento dinâmico de plugins de terceiros
- **Evidência no HEAD:**
  - src/routes, src/App.tsx e src/config/menu.ts: grep 'plugin' sem resultado — nenhuma rota/menu
  - supabase/migrations: grep 'plugins_instalados' sem resultado — tabela não existe
  - src/plugins/registry.ts:5-6 ainda diz 'localStorage no MVP; tabela plugins_instalados em rodada futura' — persistência não implementada

### M4. Plugin de exemplo src/plugins/example-plugin.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum arquivo importa example-plugin.ts, nem testes; fica fora do bundle e só é verificado pelo typecheck
- **Evidência no HEAD:**
  - src/plugins/example-plugin.ts (lido, 23 linhas): definePlugin com handlers para lote.recebido e picking.confirmado que só chamam ctx.log — idêntico a antes, inclusive o comentário ':2 NÃO é registrado automaticamente'
  - grep -rln example-plugin fora de src/plugins/: sem resultado — nenhum arquivo importa, inclusive testes
  - git log --oneline -- src/plugins/: só 52b02f6, anterior ao commit-base — sem alteração

### M5. PluginContext: ctx.invoke(), ctx.query() e ctx.toast()

- **Fonte:** `docs/PLUGIN_SDK.md:19,20,38` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma implementação de ctx.invoke/ctx.query/ctx.toast/ctx.log no host
  - Nenhuma factory de contexto ligada ao app
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:41-52 interface PluginContext com toast(:45), invoke(:47), query(:49) — só a declaração de tipo, sem implementação concreta no host
  - grep setContextFactory fora de src/plugins/: sem resultado
  - grep 'from "@/plugins\|plugins/registry\|plugins/sdk\|pluginRegistry"' fora de src/plugins/ em src/: sem resultado — example-plugin.ts não é importado pela app

### M6. Segurança: permissões permissions[] revisadas ao ativar

- **Fonte:** `docs/PLUGIN_SDK.md:39` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - activate() (registry.ts:36-43) não lê, valida nem aprova plugin.permissions
  - Não existe approvePermissions nem qualquer checagem de permissions em src/plugins (sdk.ts, registry.ts e o teste foram relidos)
  - ctx.invoke/ctx.query (sdk.ts:47,49) não têm implementação real fora do teste — nada aplicaria a permissão mesmo se fosse checada
- **Evidência no HEAD:**
  - src/plugins/registry.ts:36-43 — activate() só confere e->!e.active, seta active=true e chama onActivate(ctxFactory()); não lê plugin.permissions em nenhum ponto
  - git log --oneline 1412962..HEAD -- src/plugins/ docs/PLUGIN_SDK.md → vazio: nenhum commit tocou esses arquivos nos 224 commits desde a auditoria antiga
  - docs/PLUGIN_SDK.md:36-40 continua afirmando 'Permissões declaradas em permissions[] são revisadas no ativar', o que o código não faz

### M7. Segurança: plugin nunca importa o cliente Supabase

- **Fonte:** `docs/PLUGIN_SDK.md:38` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum lint/loader impede um plugin de importar @/integrations/supabase/client diretamente
  - PluginContext.invoke/query (sdk.ts:47,49) não têm implementação de produção, só o shape do tipo
  - A 'regra' continua existindo apenas como comentário e como texto em docs/PLUGIN_SDK.md:38-39
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:10-11 — comentário 'plugins NUNCA importam o cliente Supabase diretamente' sem mecanismo que imponha isso
  - eslint.config.* — grep 'no-restricted-imports\|plugins' só acha a chave 'plugins:' de config do eslint-plugin (linha 23), nenhuma regra restringindo import de @/integrations/supabase/client em src/plugins
  - src/plugins/registry.ts:22-24 setContextFactory só é chamado em src/plugins/**tests**/registry.test.ts:11 — nenhum ponto do host real injeta PluginContext

### M8. Ciclo de vida onActivate / onDeactivate

- **Fonte:** `docs/PLUGIN_SDK.md:34` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Host nunca chama setContextFactory
  - Nenhum plugin é registrado/ativado pela aplicação; sem UI de ativar/desativar
- **Evidência no HEAD:**
  - src/plugins/registry.ts:40-42 activate só chama onActivate se e.plugin.onActivate && this.ctxFactory; :49-51 mesmo padrão para onDeactivate
  - grep setContextFactory fora de src/plugins/: sem resultado — host nunca injeta ctxFactory
  - git log 1412962..HEAD -- src/plugins/ docs/PLUGIN_SDK.md: 0 commits — arquivo inalterado desde a auditoria antiga

### M9. Contrato de segurança: sem import direto do Supabase, só ctx.invoke()/ctx.query(); permissions[]

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - permissions[] declarado mas nunca validado em register/activate
  - Sem implementação real de ctx.invoke/ctx.query (só stub de teste)
  - Nada no linter ou no código impede plugin de importar o Supabase diretamente — continua sendo só convenção em docs
- **Evidência no HEAD:**
  - src/plugins/registry.ts:26-43 register()/activate() continuam sem olhar plugin.permissions — nenhuma validação de permissions[] no código
  - src/plugins/sdk.ts:46-49 invoke/query continuam só como assinaturas de tipo, sem implementação de produção
  - Não há regra 'no-restricted-imports' para Supabase no plugins: grep 'no-restricted-imports' em eslint.config/.eslintrc não aponta regra específica para src/plugins (verificado ausência de caller; nada impede import direto)

### M10. Função definePlugin exportada de @/plugins/sdk

- **Fonte:** `docs/PLUGIN_SDK.md:7-23` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Função identidade (só tipagem); nenhum plugin real a usa fora do exemplo e do teste
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:77 export function definePlugin(p: EstokiPlugin): EstokiPlugin
  - tsconfig.app.json:16 "@/_": ["./src/_"]
  - src/plugins/example-plugin.ts:4,6 usa definePlugin; src/plugins/**tests**/registry.test.ts:3,30,45,58,69 importa e usa definePlugin

### M11. Manifesto do plugin (id, name, version, minHostVersion, permissions) e permissões 'read:estoque'/'invoke:ai'

- **Fonte:** `docs/PLUGIN_SDK.md:11-15` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - permissions nunca é lida por register/activate
  - Nada aplica as permissões em ctx.invoke/ctx.query (que nem têm implementação)
  - Não existe tipo nomeado PluginManifest/PluginPermission
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:54-61 interface EstokiPlugin com id/name/version/minHostVersion/permissions (union literal, sem tipo nomeado PluginManifest/PluginPermission)
  - src/plugins/registry.ts:26-34 register() e :36-52 activate/deactivate não leem plugin.permissions em nenhum ponto
  - grep permissions em registry.ts: ausente nas funções register/activate — confirma que a permissão declarada nunca é consultada

### M12. Plugin SDK v0.1 (MVP): src/plugins com registry.ts e sdk.ts, superfícies nav/routes/widgets/on/onActivate/onDeactivate

- **Fonte:** `docs/PLUGIN_SDK.md:1-3 \| docs/agentes/regras-dominio.md:97-102 \| docs/agentes/mapa-repo.md:31 \| README.md:27 \| READM` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Host nunca chama setContextFactory; PluginContext real nunca existe
  - nav/routes/widgets nunca são montados em menu/rotas/dashboard
  - Sem descoberta/carregamento de plugin de terceiros nem persistência (localStorage ou tabela plugins_instalados)
  - SDK permanece código morto fora do teste unitário
- **Evidência no HEAD:**
  - src/plugins/sdk.ts (89 linhas) e src/plugins/registry.ts (82 linhas) continuam existindo e inalterados (git log 1412962..HEAD: 0 commits)
  - src/plugins/sdk.ts:62-72 declara nav/routes/widgets/on/onActivate/onDeactivate; registry.ts:22-79 implementa setContextFactory/register/activate/deactivate/list/active/dispatch em memória
  - grep imports de plugins/registry\|plugins/sdk\|pluginRegistry\|definePlugin fora de src/plugins em src/ e supabase/: sem resultado — continua código morto, usado só pelo teste unitário

### M13. Plugin SDK: superfícies nav, routes, widgets e on (eventos de domínio)

- **Fonte:** `docs/PLUGIN_SDK.md:16-33` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum componente de menu/sidebar lê plugin.nav
  - Nenhuma rota monta plugin.routes
  - Nenhum dashboard renderiza PluginWidget
  - pluginRegistry.dispatch() nunca é chamado fora do teste; nenhum evento de domínio real (lote.recebido, picking.confirmado etc.) é emitido para o registry
  - Nenhum plugin é registrado/ativado no boot da aplicação; persistência citada no cabeçalho (registry.ts:5-6, localStorage/plugins_instalados) não existe
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:62-70 — EstokiPlugin declara nav/routes/widgets/on nos tipos
  - src/plugins/registry.ts:62-79 — dispatch() é a única superfície com lógica real: percorre plugins ativos, chama plugin.on[event.type] em try/catch; mas só roda se houver ctxFactory (linha 63 retorna cedo sem ele)
  - registry.ts (82 linhas, relido por completo) não lê nav, routes nem widgets em nenhum ponto

### M14. Registry expõe register/activate/deactivate/dispatch

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum ponto do app chama setContextFactory/register/activate/dispatch fora dos testes do próprio módulo
  - dispatch (:62-79) continua só testável isoladamente, nunca exercitado em runtime real
- **Evidência no HEAD:**
  - src/plugins/registry.ts:26 register, :36 activate, :45 deactivate, :62 dispatch — mesmas linhas e mesmo corpo de antes
  - setContextFactory (:22-24) existe mas grep por 'setContextFactory' fora de src/plugins/: sem resultado — nunca é chamado pelo app
  - grep -rln pluginRegistry fora de src/plugins/: sem resultado — eventos de domínio (lote.recebido, picking.confirmado etc.) continuam nunca disparados em produção

### M15. Registry valida minHostVersion via satisfiesMinVersion

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Registry nunca é chamado pelo app fora dos testes (sem caller em src/)
  - HOST_VERSION continua hardcoded em '1.0.0'
  - satisfiesMinVersion ainda trata parseInt inválido/pre-release como 0 (sem validação de semver real)
- **Evidência no HEAD:**
  - src/plugins/registry.ts:28-30 register() ainda chama satisfiesMinVersion(HOST_VERSION, plugin.minHostVersion) exatamente como antes
  - src/plugins/sdk.ts:75 HOST_VERSION = '1.0.0' continua fixo (não vem de package.json); :82-89 satisfiesMinVersion sem mudança
  - git log --oneline -- src/plugins/: só 52b02f6, anterior ao commit-base — sem alteração

### M16. SDK de plugins v0.1 src/plugins/sdk.ts (EstokiPlugin, PluginContext, EstokiEvent, definePlugin)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Fora de src/plugins/ nenhum arquivo importa sdk.ts; o app não usa os tipos
  - Comentário desatualizado continua citando ctx.api/ctx.supabase que não existem
- **Evidência no HEAD:**
  - src/plugins/sdk.ts (lido integralmente, 90 linhas): EstokiEvent (:15-19), PluginContext (:41-52), EstokiPlugin (:54-73) e definePlugin (:77-79) idênticos ao estado anterior
  - Comentário em sdk.ts:10-11 ainda cita 'ctx.api' e 'ctx.supabase', que continuam ausentes da interface PluginContext (:41-52 só tem version, tenantId, userId, toast, invoke, query, log)
  - git log --oneline -- src/plugins/: só 52b02f6 (12/11/2026), anterior ao commit-base 1412962 (19/11/2026) — nenhuma mudança desde então

### M17. Segurança: handlers com exceção isolados por try/catch e logados

- **Fonte:** `docs/PLUGIN_SDK.md:41` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - onActivate/onDeactivate continuam sem try/catch
  - Isolamento de dispatch nunca roda em produção por falta de ctxFactory
- **Evidência no HEAD:**
  - src/plugins/registry.ts:69-77 dispatch envolve 'await handler(event, ctx)' em try/catch e chama ctx.log('error', ...) — isolamento existe só para handlers de evento
  - src/plugins/registry.ts:36-43 (onActivate) e :45-52 (onDeactivate) continuam sem try/catch; e.active é setado antes da chamada (:39 e :48), então uma exceção deixa o estado 'active' já mudado
  - dispatch nunca roda em produção pois ctxFactory nunca é configurado (ver idx 798-801)

### M18. Segurança: minHostVersion validado por satisfiesMinVersion() antes do registro

- **Fonte:** `docs/PLUGIN_SDK.md:40` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - register() nunca é chamado fora do teste unitário
  - HOST_VERSION continua fixo em '1.0.0', não acompanha versão do app
  - satisfiesMinVersion ainda ignora sufixos pre-release
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:82-89 satisfiesMinVersion inalterado (major.minor.patch, parseInt(...) \|\| 0 ignora sufixo não numérico)
  - src/plugins/registry.ts:26-30 register() continua rejeitando via satisfiesMinVersion(HOST_VERSION, plugin.minHostVersion); HOST_VERSION='1.0.0' fixo em sdk.ts:75
  - grep register( fora de src/plugins/ e dos testes: sem resultado — register() só é chamado no teste unitário

### M19. Superfícies de plugin: nav, routes, widgets, on(evt), onActivate/onDeactivate

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:28` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - nav/routes/widgets continuam só tipos, não consumidos por App.tsx/menu/rotas
  - Nenhum evento de domínio real dispara pluginRegistry.dispatch em produção, nem mesmo o fluxo de picking que foi reforçado por RPC
- **Evidência no HEAD:**
  - src/plugins/sdk.ts:62-72 EstokiPlugin ainda declara nav, routes, widgets, on, onActivate e onDeactivate só como tipos
  - src/plugins/registry.ts:40-42 e :49-51 continuam chamando onActivate/onDeactivate; :67 resolve handler de on[event.type] — mas só dentro do próprio módulo/testes
  - grep 'plugin' em src/App.tsx (case-insensitive): sem resultado; grep 'pluginRegistry' fora de src/plugins/: sem resultado — src/routes, src/App.tsx e config de menu não mencionam plugins
