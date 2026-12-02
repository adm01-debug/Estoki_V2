# Auditoria — revisão de 10 itens entre o commit `1412962` e o HEAD

> Verificação estática, lida diretamente no checkout em `HEAD` (branch `main`, commit base da revisão
> `37217c6`, remoto avançado até `063b2344` no momento do commit desta auditoria). Cada item abaixo tinha
> um status proposto por uma revisão anterior (`rv_D.json`, idx = idx original); aqui ele foi reaberto e
> confirmado ou reclassificado com evidência de arquivo:linha. Nenhum arquivo do código foi alterado por
> esta auditoria.

## Resumo

| idx | Título                                                                     | Status final     | Mudou    |
| --- | -------------------------------------------------------------------------- | ---------------- | -------- |
| 67  | Hooks de logística/estoque com valores fixos                               | **implementado** | melhorou |
| 72  | Admin Configurações: Zona de Perigo / Restaurar Padrão                     | **parcial**      | melhorou |
| 74  | Admin Cargos: permissões detalhadas / remoção do "Criar Novo Cargo"        | **implementado** | melhorou |
| 77  | Inventário Cíclico: aba de configuração persistindo em `inventario_config` | **implementado** | melhorou |
| 79  | Expedição: `VolumeChecklist` sem botão "Escanear" mock                     | **implementado** | melhorou |
| 84  | Pedidos: "Novo Pedido" e "Gerenciar" com ação real                         | **implementado** | melhorou |
| 89  | Transportadoras: rastreio via edge function `carrier-track`                | **parcial**      | melhorou |
| 92  | Contagem de volumes: botão "Log" / ID falso removidos                      | **implementado** | melhorou |
| 93  | Conferência de recebimento: balança real via `useBalanca`                  | **implementado** | melhorou |
| 94  | Triagem (dashboard): números reais, mas botões de ação ainda inertes       | **parcial**      | melhorou |

## Detalhe por item

### idx 67 — Hooks de logística/estoque com valores fixos — **implementado**

- `grep -rl -E "useCarrierIntegration|useSafetyStock|useReorderPoint|useLeadTime" src` → 0 ocorrências.
- `git show beb469c --stat`: commit `beb469c` (#235) remove `src/hooks/useCarrierIntegration.ts`,
  `useLeadTime.ts`, `useReorderPoint.ts`, `useSafetyStock.ts` (mensagem: "remove
  useReorderPoint/useSafetyStock/useLeadTime: cluster orfao com demanda diaria fixa = 10"), além de
  `useRFID.ts`, `useBarcodePrint.ts`, `useWeightScale.ts` e da `simularLeitura` de `useBalanca.ts`.
- Nenhuma lacuna: os quatro hooks fictícios não existem mais e não há consumidor órfão deles no `src`.

### idx 72 — Admin Configurações: Zona de Perigo / Restaurar Padrão — **parcial**

- `src/pages/admin/SettingsPage.tsx:265-267` — `<Button variant="destructive" size="sm" disabled>Limpar
Cache Global</Button>`.
- `src/pages/admin/SettingsPage.tsx:268-275` — `<Button variant="outline" ... disabled>Resetar
Operacoes</Button>`, com aviso em `:277-279` ("Ações críticas disponíveis após confirmação dupla (em
  desenvolvimento)").
- `src/pages/admin/SettingsPage.tsx:287` — botão "Restaurar Padrao" chama `() => setSettings(DEFAULTS)`,
  funcional.
- `src/pages/admin/SettingsPage.tsx:290-293` — "Salvar Alteracoes" chama `handleSave` (definido em
  `:66-85`), que faz `upsert` em `system_settings`.
- Lacuna confirmada: "Limpar Cache Global" e "Resetar Operações" continuam sem qualquer `onClick` —
  apenas desabilitados com aviso de "em desenvolvimento", não executam ação alguma. Status mantido
  como no item original.

### idx 74 — Admin Cargos: permissões detalhadas / remoção do "Criar Novo Cargo" — **implementado**

- Rota confirmada: `src/routes/adminRoutes.tsx:8` (`lazy(() => import("@/pages/admin/RolesPage"))`) e
  `:92` monta `<RolesPage />` — não é página órfã.
- `src/pages/admin/RolesPage.tsx:199-207` — "Ver permissões detalhadas" é `DialogTrigger` de um `Dialog`
  real (`:199-270`) com `getGrantedCount(roleId)` (`:95`), `Accordion` por categoria (`:224-270`).
- `grep -n "Criar Novo Cargo"` → 0 ocorrências; `:282-298` mostra o card substituto, com texto
  explicando que os três níveis são fixos e apontando para `Segurança → Acessos → Permissões`.
- `src/pages/Seguranca.tsx` existe no repo — o destino citado é uma página real.
- Nenhuma lacuna.

### idx 77 — Inventário Cíclico: aba de configuração persistindo em `inventario_config` — **implementado**

- `src/pages/InventarioCiclico.tsx:15,200` importa e monta `<InventarioConfigTab />` — rota real, não
  órfã (`InventarioCiclico.tsx` é a página que a rota carrega).
- `src/components/inventario/InventarioConfigTab.tsx:83-115` — formulário controlado, `validar()`,
  `enviar()` chama `salvar(dados)` do hook e dispara `toast` de sucesso/erro; estados `carregando`/`erro`
  renderizados no componente.
- `src/hooks/useInventarioConfig.ts:62-105` — `useQuery` faz `select` em `inventario_config` com
  `.order().limit(1).maybeSingle()`; `useMutation` faz `update`/`insert` reais no mesmo recurso.
- `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:163` `CREATE TABLE
public.inventario_config`; `:221` `ENABLE ROW LEVEL SECURITY`; `:289-299` políticas por papel.
- `supabase/migrations/20261130110000_UI_inventario_config_edicao.sql:18` `grant select, insert, update
on public.inventario_config to authenticated`, mais `policy "Admins can insert config"`.
- Nenhuma lacuna: tela, hook, tabela, RLS e grant formam a cadeia ponta a ponta.

### idx 79 — Expedição: `VolumeChecklist` sem botão "Escanear" mock — **implementado**

- `src/features/shipping/components/VolumeChecklist.tsx` tem 136 linhas; `grep -n
"onClick|Escanear|QrCode"` → 0 ocorrências. O componente não tem mais o botão de scan mock.
- Nenhuma lacuna encontrada nesta verificação (não foi confirmada aqui a integração ponta a ponta da
  tela que consome o componente — o item descreve apenas a remoção do mock, que se confirma).

### idx 84 — Pedidos: "Novo Pedido" e "Gerenciar" com ação real — **implementado**

- `src/pages/orders/OrdersPage.tsx:210,228` — botões "Novo Pedido" com `onClick={() =>
setDialogAberto(true)}`.
- `src/pages/orders/OrdersPage.tsx:300-302` — `aria-label="Gerenciar ..."` / texto "Gerenciar" (link de
  navegação para o pedido).
- `src/pages/orders/OrdersPage.tsx:142` — `const criar = useMutation({...})` chamando o service de
  criação; `:315` abre o `Dialog` controlado por `dialogAberto`; `:475` botão "Criar pedido" dentro do
  formulário.
- Nenhuma lacuna encontrada.

### idx 89 — Transportadoras: rastreio via edge function `carrier-track` — **parcial**

- `src/pages/IntegracaoTransportadoras.tsx:91-113` — `buscarRastreio` chama
  `supabase.functions.invoke("carrier-track", { body: { tracking_number: codigo, carrier: "auto" } })`;
  `grep -n "simularRastreio|codigoFake"` → 0 ocorrências. `rastrear()` (`:115`) e `rastrearRomaneio()`
  (`:133`) chamam `buscarRastreio()`.
- `supabase/functions/carrier-track/index.ts:29-40` — `let mode: "real" | "simulated" = "simulated"`;
  só tenta `correiosTrack` quando `carrier.toLowerCase() === "correios" && hasCredentials()`.
- `supabase/functions/_shared/schemas.ts:168-171` — `CarrierTrackSchema.carrier` tem
  `.default("auto")`.
- Lacuna confirmada: o cliente sempre envia `carrier: "auto"` (linha 99 do componente), que nunca é
  `"correios"`; a condição real em `carrier-track/index.ts:32` nunca é satisfeita a partir da tela atual,
  então o rastreio sempre cai no fallback de eventos fixos (`index.ts:41-57`). A simulação foi movida do
  cliente para dentro da edge function, não eliminada. Falta o cliente enviar a transportadora real (ou a
  edge function inferir pelo formato do código) para acionar `correiosTrack` de fato.

### idx 92 — Contagem de volumes: botão "Log" / ID falso removidos — **implementado**

- `grep -n "Math.random|History|Log"` em
  `src/features/quality/components/VolumeContagem.tsx` → nenhuma ocorrência.
- `src/features/quality/components/VolumeContagem.tsx:124-130` — bloco atual mostra
  `{handoffsConfirmados}/{volumes.length} liberados para triagem`, dado real do componente, sem chip de
  ID fabricado nem botão de log morto.
- Nenhuma lacuna.

### idx 93 — Conferência de recebimento: balança real via `useBalanca` — **implementado**

- `src/features/receiving/pages/ConferenciaRecebimento.tsx:23` — `import { useBalanca } from
"@/hooks/useBalanca"`; `:40` — `const balanca = useBalanca()`.
- `:316` — `<BalancaCard onPesoCapturado={setPesoConferido} balanca={balanca} />`.
- `:418-419` — `balancaConectada={balanca.conectada}` e `leituraBalanca={balanca.leitura}` (não mais
  hardcoded `false`/`null`).
- `src/hooks/useWeightScale.ts` não existe mais no checkout (`test -f` confirma ausência) — era o hook
  que antes gerava peso com `Math.random`.
- Nenhuma lacuna.

### idx 94 — Triagem (dashboard): números reais, mas botões de ação ainda inertes — **parcial**

- `src/components/charts/TriagemCharts.tsx:87-89` — `totalReal = items.length`;
  `aprovacaoReal = Math.round((aprovadasReal / totalReal) * 100)`, calculados a partir de `items` reais;
  o texto estático antigo ("Análise preditiva baseada em 2.4k inspeções/mês") não existe mais no arquivo.
- `:168` — botão "Filtros Estratégicos" sem `onClick`.
- `:175` — botão "Exportar BI" sem `onClick`.
- `:361-367` — texto "conformidade de 99.2% ... reduzir o Takt-Time médio em 15%" seguido do botão
  "Aplicar Otimização", também sem `onClick`.
- Lacuna confirmada: os três botões continuam sem handler, e a afirmação de "99.2%"/"Takt-Time -15%"
  continua sendo texto estático sem fonte ou cálculo no código.

## Metodologia

- Cada afirmação acima foi lida diretamente no arquivo citado neste checkout (`/home/user/Estoki_V2`,
  remoto `main` em `063b2344` no momento do commit) com `Read`/`grep`/`git show`, sem uso de cache de
  revisões anteriores.
- Esta auditoria não executou SQL, não acessou produção e não alterou nenhum arquivo de código — apenas
  leu o estado atual do repositório para confirmar ou reclassificar os 10 itens listados.
