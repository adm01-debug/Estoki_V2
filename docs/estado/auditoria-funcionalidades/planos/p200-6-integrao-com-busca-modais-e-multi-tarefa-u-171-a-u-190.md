# Plano de 200 etapas (navegação e usabilidade) — 6 · Integração com busca, modais e multi-tarefa (U-171 a U-190)

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 1                  | 0        | 19         | 0                |

Etapas de `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md` cuja ação ou aceite **não** está implementada no HEAD.

### U-171. U-171 · Spotlight morto removido em favor da busca real

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:476` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - src/components/navigation/Spotlight.tsx não foi removido (código morto, zero importadores)
  - Textos residuais em inglês no próprio arquivo morto ('Search...' linha 16, 'No results found.' linha 26) — irrelevante se o arquivo for apenas removido
- **Evidência no HEAD:**
  - src/components/navigation/Spotlight.tsx (43 linhas) continua existindo no HEAD 37217c6
  - grep -rn "Spotlight" src/ --include=_.tsx --include=_.ts (excluindo o próprio arquivo) não retorna nenhum importador — zero chamadores confirmado
  - o arquivo não foi apagado; placeholder ainda em inglês ("Search...", linha 16) e CommandEmpty "No results found." (linha 26), embora já tenha DialogTitle (linha 22, diferente do que o achado original citava)

### U-172. U-172 · Busca global navega com replace quando é refinamento

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:478` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Adicionar checagem de location.pathname vs. destino em onSelect (GlobalSearchDialog.tsx:141-150) e usar navigate(path, { replace: true }) quando for refinamento na mesma tela
- **Evidência no HEAD:**
  - src/components/common/GlobalSearchDialog.tsx:141-150 — onSelect faz sempre navigate(path) (linha 145), sem segundo argumento { replace: true } nem lógica comparando location.pathname

### U-173. U-173 · Destino do Voltar após a busca é explicitamente a tela de origem

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:480` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Passar state { fromSearch: true, origin: location.pathname } em navigate(path, ...) (GlobalSearchDialog.tsx:145)
  - Implementar chip '← Voltar para X' nas páginas de destino, lendo location.state
- **Evidência no HEAD:**
  - src/components/common/GlobalSearchDialog.tsx:141-150 — navigate(path) na linha 145 não recebe state algum (nem { state: { fromSearch, origin } })
  - busca em todo o componente por "fromSearch" ou "origin" não encontra nada

### U-174. U-174 · Resultado da busca abre o registro, não a lista

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:482` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Usar result.id para montar rota de detalhe ou querystring ?focus=${id} em onSelect (GlobalSearchDialog.tsx:212)
  - Hoje clicar num resultado sempre abre a lista genérica (/produtos, /lotes, /posicoes, /pedidos), nunca o registro específico
- **Evidência no HEAD:**
  - src/components/common/GlobalSearchDialog.tsx:43-48 — typeConfig mapeia tipo→rota fixa de listagem (/produtos, /lotes, /posicoes, /pedidos), sem id
  - src/components/common/GlobalSearchDialog.tsx:212 — onSelect(typeConfig[result.type].route, result.title) usa só a rota estática, descartando result.id (presente em :111,116,123 do SearchResult)

### U-175. U-175 · Busca inclui as rotas do sistema

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:484` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não há indexação de rotas via routeMeta.ts (arquivo inexistente)
  - as 86+ rotas do app (ver base_fatos_head.md) não são todas buscáveis por nome, só as 10 hardcoded
- **Evidência no HEAD:**
  - src/components/common/GlobalSearchDialog.tsx:96-108 — consulta só as tabelas produtos, lotes e posicoes_estoque
  - src/components/common/GlobalSearchDialog.tsx:233-319 — os grupos "Ações & Segurança" e "Navegação" são 10 CommandItem fixos escritos à mão (não um CommandGroup "Ir para")
  - find . -iname routeMeta* não retorna nenhum arquivo — routeMeta.ts citado pela etapa não existe no repo

### U-176. U-176 · Ctrl+K registrado uma vez

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:486` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Ctrl+F (useKeyboardShortcuts.ts:85-92) ainda aciona a mesma busca que Ctrl+K
  - GLOBAL_SHORTCUTS.SEARCH ainda duplica a declaração do atalho (ainda que hoje só para ajuda)
- **Evidência no HEAD:**
  - src/components/common/GlobalSearch.tsx:28-29 — handleKey escuta e==="k" com ctrlKey/metaKey no document, abrindo o próprio GlobalSearchDialog
  - src/hooks/use-keyboard-shortcuts.ts:28 — GLOBAL_SHORTCUTS.SEARCH declara key:"k", modifiers:["ctrl"] (hoje só consumido para exibição em src/components/ui/keyboard-shortcuts-help.tsx:12, não registra listener ativo)
  - src/hooks/useKeyboardShortcuts.ts:85-92 — shortcut key:"f", ctrl:true dispara window.dispatchEvent(new CustomEvent("open-global-search")), que GlobalSearch.tsx:35 escuta e abre o mesmo diálogo

### U-177. U-177 · Busca recente escopada ao usuário

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:488` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - chave localStorage não é chaveada por user.id
  - nenhuma limpeza no logout (useAppLayoutState.ts não referencia recent-searches)
- **Evidência no HEAD:**
  - src/components/common/GlobalSearchDialog.tsx:62 — localStorage.getItem("recent-searches") sem prefixo
  - src/components/common/GlobalSearchDialog.tsx:70 e :76 — localStorage.setItem("recent-searches", ...) idem, nas funções addRecentSearch/removeRecentSearch
  - grep por "recent-searches:${" ou useAuth() dentro do arquivo não retorna nada

### U-178. U-178 · Erro de busca deixa de ser silencioso

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:490` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não existe estado 'error' nem mensagem distinta de CommandEmpty (linha 179)
  - falha de rede ainda aparece como "Nenhum resultado encontrado."
- **Evidência no HEAD:**
  - src/components/common/GlobalSearchDialog.tsx:131-133 — catch { // silently fail } exatamente como descrito no achado, sem estado de erro nem mensagem

### U-179. U-179 · Modais de navegação refletidos na URL

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:492` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum dos 51 DialogContent / 5 Sheet / 1 Drawer do repo está ligado a searchParams
  - hook useDialogParam (?modal=) não foi criado
- **Evidência no HEAD:**
  - find . -iname useDialogParam* não encontra nenhum arquivo — hook proposto não existe
  - src/components/ondas/NovoOndaDialog.tsx:93 — <Dialog open={open} onOpenChange={abrirComCodigoNovo}> controlado só por state local
  - src/components/conferencia/AssinaturaConferenciaDialog.tsx:105 — <Dialog open={open} onOpenChange={setOpen}> idem, sem searchParams

### U-180. U-180 · Modal aberto não é perdido no reload

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:494` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma lógica de reabrir diálogo a partir de query param no mount
  - nenhum rascunho de campos persistido (U-128 também não localizado como implementado neste escopo)
- **Evidência no HEAD:**
  - depende diretamente de U-179 (useDialogParam), que não existe no HEAD — sem base ?modal= não há como reabrir diálogo no mount
  - NovoOndaDialog.tsx:93, AssinaturaConferenciaDialog.tsx:105 e CustomersPage.tsx:409 usam apenas state local (useState), que é descartado em qualquer F5

### U-181. U-181 · Modal não é usado onde o certo é rota

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:496` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - critério não documentado em .claude/skills/estoki-v2/SKILL.md
  - PickingPage.tsx continua substituindo a tela toda por state em vez de rota (U-014)
  - RecebimentoPage.tsx continua navegando para rota em vez de abrir painel (U-136)
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:33,109 — `activeTask` é `useState`; `if (activeTask) {` (linha 109) ainda troca toda a tela por renderização condicional via estado, sem rota própria
  - src/features/receiving/pages/RecebimentoPage.tsx:323,434 — ainda chama `navigate(`/recebimento/${item.id}`)` e `navigate(`/recebimento/conferencia/${item.id}`)` para outra rota a partir de ação de linha
  - `grep -n "rota\\|muda de tarefa\\|detalha a tarefa" .claude/skills/estoki-v2/SKILL.md` — sem ocorrência: o critério 'muda de tarefa → rota; detalha a tarefa atual → Sheet/Dialog' não foi documentado na skill

### U-183. U-183 · Foco volta ao gatilho ao fechar o modal

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:500` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - ShortcutsHUD.tsx não salva o elemento que abriu o HUD nem devolve o foco a ele
  - menu mobile em AppLayout.tsx não salva/restaura foco ao fechar
- **Evidência no HEAD:**
  - src/components/common/ShortcutsHUD.tsx:1-93 — leitura integral do componente: nenhuma captura de `document.activeElement` ao abrir nem `.focus()` de restauração ao fechar (`setIsOpen(false)` em 24,41,72 não restaura foco)
  - src/components/layout/AppLayout.tsx:149-173 — bloco `{mobileMenuOpen && (...)}` do menu mobile: `onClick={() => setMobileMenuOpen(false)}` (linha 156) sem salvar/restaurar `activeElement`

### U-184. U-184 · Overlay não navega por baixo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:502` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - usePreventScroll e useAriaHidden continuam código morto (sem nenhum importador)
  - nem ShortcutsHUD nem o overlay do FAB em MobileNavigation travam scroll ou Tab do conteúdo atrás
- **Evidência no HEAD:**
  - src/hooks/usePreventScroll.ts:1-16 — hook existe, mas `grep -rn "usePreventScroll" src/` só retorna a própria definição (zero importadores)
  - src/hooks/useAriaHidden.ts:1-13 — hook que aplica `inert` também existe, mas `grep -rn "useAriaHidden" src/` só retorna a própria definição (zero importadores)
  - src/components/organisms/layout/MobileNavigation.tsx:33 — overlay do FAB (`className="fixed inset-0 z-40 ..."`) sem `usePreventScroll`/`inert`; confirmado como o componente real via src/components/layout/AppLayout.tsx:21 `import { MobileNavigation } from "@/components/organisms/layout/MobileNavigation"`

### U-185. U-185 · Contexto preservado entre abas do mesmo módulo

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:504` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma separação entre estado por-aba (sessionStorage) e por-usuário (localStorage) foi criada; sessionStorage não é usado nenhuma vez no repositório
  - regra não documentada em nenhum doc
- **Evidência no HEAD:**
  - src/hooks/useAppLayoutState.ts:14,18 — `localStorage.getItem("sidebar_collapsed")` / `localStorage.setItem("sidebar_collapsed", ...)`
  - src/components/common/GlobalSearchDialog.tsx:62,70,76 — `localStorage.getItem/setItem("recent-searches", ...)`
  - `grep -rn "sessionStorage" src/` — nenhuma ocorrência em todo o código-fonte

### U-186. U-186 · Sincronização de dados entre abas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:506` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhum canal "estoki-query" publicando queryKey invalidadas existe
  - useBroadcast.ts (src/hooks/useBroadcast.ts) é hook morto, sem nenhum importador em src/
- **Evidência no HEAD:**
  - src/components/common/WMSStatusBadge.tsx:22 — `await queryClient.invalidateQueries();` ainda global, sem `queryKey` e sem canal entre abas
  - src/hooks/useBroadcast.ts:1-11 — hook `BroadcastChannel` existe, mas `grep -rn "useBroadcast" src/ --include=*.tsx --include=*.ts \| grep -v useBroadcast.ts:` não retorna nenhum importador
  - `grep -rln "BroadcastChannel" src/` — só aparece em src/hooks/useBroadcast.ts (nenhum canal "estoki-query")

### U-187. U-187 · Abrir em nova aba a partir das listas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:508` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma lista operacional (recebimento, picking, triagem) tem item de menu de contexto 'Abrir em nova aba'
  - o único botão com esse rótulo no código (IndexAtividade.tsx:159) não executa nenhuma ação
- **Evidência no HEAD:**
  - src/components/navigation/ContextMenu.tsx:1-37 — componente genérico de menu de contexto existe, mas sem nenhum importador no restante do repositório
  - src/features/dashboard/components/IndexAtividade.tsx:158-163 — `<Button aria-label="Abrir em nova aba">` sem `onClick`/`href` (puramente decorativo); e está no widget 'Atividade Recente' do dashboard, não nas listas de operação (recebimento/picking/conferência) citadas no item

### U-188. U-188 · Aviso de conflito ao editar o mesmo registro em duas abas

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:510` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - não existe canal de presença por registro (apenas por página, via PresenceAvatars)
  - não existe banner 'Outro usuário está conferindo esta remessa' em nenhuma tela
  - o único controle de conflito encontrado (shippingService.ts:198-208) é um erro pós-submit por optimistic lock, não um aviso em tempo real
  - depende de U-186 (BroadcastChannel entre abas), também não implementado
- **Evidência no HEAD:**
  - src/components/common/PresenceAvatars.tsx:29-34 — canal de presença é por rota (`presence:${location.pathname.replace(...)}`), não por registro/remessa
  - src/features/receiving/hooks/useRecebimentos.ts:21 — `.channel(`receiving-changes-${Math.random()...}`)` só dispara refetch, sem presence por remessa nem aviso de conflito
  - `grep -rn "está conferindo" src/` — nenhuma ocorrência de texto de banner de conflito em todo o código

### U-189. U-189 · Estado de navegação sobrevive ao modo offline

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:512` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - useOnlineStatus (e também OnlineIndicator.tsx, igualmente órfão) não é consumido por nenhum componente realmente carregado pela rota
  - nenhum módulo do menu é marcado como indisponível offline nem a navegação é bloqueada
- **Evidência no HEAD:**
  - src/hooks/useOnlineStatus.ts:6 — hook existe
  - src/components/layout/header/Header.tsx:12,41 — único consumidor do hook, mas src/components/layout/AppLayout.tsx:19 importa `Header` de `@/components/organisms/layout/Header` (arquivo diferente), confirmando que `layout/header/Header.tsx` é código morto não carregado pela rota real
  - src/components/layout/sidebar/sidebarNavData.ts:157 — só lista o item de menu `{ path: "/modo-offline", ..., label: "Modo Offline" }`, sem nenhuma lógica de bloqueio/aviso por módulo indisponível

### U-190. U-190 · Retomada de navegação após atualização do PWA

- **Fonte:** `docs/PLANO_200_ETAPAS_UX_NAVEGACAO.md:514` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma gravação de pathname+search antes do reload do PWA
  - nenhuma restauração de rota no boot da aplicação
- **Evidência no HEAD:**
  - src/components/pwa/UpdatePrompt.tsx:25-28 — `handleUpdate` faz apenas `registration?.waiting?.postMessage(...)` e `window.location.reload()`, sem gravar `location.pathname + search`
  - `grep -rn "sessionStorage" src/` — nenhuma ocorrência em todo o código-fonte (nenhuma gravação/restauração de rota)
