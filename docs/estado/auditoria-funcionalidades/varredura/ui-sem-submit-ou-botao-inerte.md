# UI inerte (botões e formulários sem ação)

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 73 vieram da varredura de 20/11 e 5 da varredura do código novo. Abaixo, os 64 que **continuavam** no HEAD: **59 implementados**, **5 obsoletos** e **0 pendentes** — todos fechados no PR dos botões inertes e listados com o rótulo `Hoje (resolvido ...)` para manter o histórico.

Obsoletos: V23, V24, V25, V26, V52.

### V1. 'Enviar agora' dos relatórios agendados manda um corpo que send-email-alert rejeita e mesmo assim marca como enviado

- **Origem:** código novo (após 20/11) · **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — A UI chama a edge `relatorios-agendados-enviar` (`RelatoriosAgendados.tsx:127-140`), que gera o relatorio em `reports` e manda o e-mail com `to: destinatarios` (`relatorios-agendados-enviar/index.ts:113,145`); o retorno `{falhas}` e lido antes do toast, entao nao ha mais sucesso falso.
- **Problema:** handleEnviarAgora invoca send-email-alert com {type, reportType, recipients, reportName}. O Zod da função exige `to` (e-mail ou lista) e responde 400 'Validation failed'. `supabase.functions.invoke` devolve o erro em `{ error }`, sem lançar exceção, e o código não confere esse retorno: atualiza `ultimo_envio` e mostra o toast de sucesso. É o único caminho de envio da feature, e ele também não envia.

- **Evidência na varredura original (37217c6):**
  - src/pages/RelatoriosAgendados.tsx:122-136 (invoke sem checar error, update de ultimo_envio e toast de sucesso)
  - supabase/functions/send-email-alert/index.ts:12-17 (schema exige to)
  - supabase/functions/send-email-alert/index.ts:26-32 (400 quando o parse falha)
- **Resolvido em:** `src/pages/RelatoriosAgendados.tsx`, `supabase/functions/relatorios-agendados-enviar/index.ts`

### V2. /divergencias: botão 'Exportar' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `handleExportar` mapeia as divergências filtradas e chama `exportToCSV`; lista vazia aborta com toast.
- **Resolvido em:** src/components/divergencias/DivergenciasDetalhes.tsx
- **Problema:** O botão Exportar do card de divergências não tem onClick.
- **Evidência no HEAD:**
  - src/components/divergencias/DivergenciasDetalhes.tsx:41-44 <Button variant="outline" size="sm"><Download .../> Exportar</Button> ainda sem onClick
  - src/pages/RelatorioDivergencias.tsx uso confirmado do componente

### V3. /estoque vazio: botão 'Cadastrar Posições' só vibra e não abre o diálogo

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — o dialog passou a aceitar open/onOpenChange e o botão do EmptyState abre de verdade.
- **Resolvido em:** src/features/inventory/pages/EstoquePage.tsx + src/features/inventory/components/NovaPosicaoDialog.tsx
- **Problema:** A ação do EmptyState só chama haptics.medium(), com o comentário 'O dialog é aberto pelo wrapper'. O NovaPosicaoDialog envolve um <Button className="hidden" />, que fica invisível, e o EmptyState renderiza action e children separadamente. O primeiro cadastro não consegue sair do estado vazio por esse botão.
- **O que falta:**
  - O botão visível ('Cadastrar Posições') continua desconectado do trigger oculto do NovaPosicaoDialog
- **Evidência no HEAD:**
  - src/features/inventory/pages/EstoquePage.tsx:250-263 EmptyState com action.onClick: () => { haptics.medium(); /* O dialog é aberto pelo wrapper */ }, e NovaPosicaoDialog envolvendo <Button className="hidden" />
  - src/components/common/EmptyState.tsx:110-134 children (117) e action (127-134) continuam renderizados como blocos separados, então o action.onClick não aciona o trigger escondido dentro de children

### V4. /estoque: modal de etiquetas nunca abre

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — O GeradorEtiquetas é aberto por `setShowEtiquetas(true)` em `EstoquePage.tsx:421`.
- **Evidência na varredura original (37217c6):**
  - src/features/inventory/pages/EstoquePage.tsx:87 const [showEtiquetas, setShowEtiquetas] = useState(false)
  - src/features/inventory/pages/EstoquePage.tsx:552-554 <GeradorEtiquetas open={showEtiquetas} onOpenChange={setShowEtiquetas} ...>
  - grep setShowEtiquetas no arquivo: só aparece nas linhas 87 e 554 — nenhum onClick externo chama setShowEtiquetas(true)
- **Resolvido em:** `src/features/inventory/pages/EstoquePage.tsx`

### V5. /posicoes: 'Etiquetas' em massa só mostra toast 'Imprimindo...'

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — A ação em lote chama `gerarEtiquetasPosicao(alvo)` de verdade (`Posicoes.tsx:87`), com o import vivo na linha 4.
- **Evidência na varredura original (37217c6):**
  - src/pages/Posicoes.tsx:192 onClick={() => toast.info(`Imprimindo ${selectedIds.length} etiquetas...`)} — ainda só o toast, nenhuma geração/impressão real
- **Resolvido em:** `src/pages/Posicoes.tsx`

### V6. /seguranca: 'Revogar todas' só mostra toast 'será implementada em breve'

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `handleRevokeAll` chama `supabase.auth.signOut({ scope: "global" })`, invalidando os refresh tokens de todos os dispositivos, e depois limpa a sessão local.
- **Resolvido em:** src/components/security/ActiveSessions.tsx
- **Problema:** handleRevokeAll apenas mostra toast.info. O usuário espera encerrar as outras sessões.
- **Evidência no HEAD:**
  - src/components/security/ActiveSessions.tsx:58-60 handleRevokeAll ainda só faz toast.info("Funcionalidade de revogar sessões será implementada em breve")
  - src/components/security/ActiveSessions.tsx:96-99 botão 'Encerrar Todas' continua ligado a esse handler sem efeito real
  - Resto do componente (linhas 26-48) agora busca sessões reais via login_logs, mas a ação de revogar continua um stub

### V7. /seguranca: switches de alertas de segurança travados e sem persistência

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — os 4 switches e o canal e-mail têm onCheckedChange e persistem a preferência no navegador.
- **Resolvido em:** src/components/security/SecurityAlerts.tsx
- **Problema:** alertSettings é um array fixo, e o Switch é controlado (checked) sem onCheckedChange, então o usuário não consegue alternar. O canal Email está fixo em checked={true}.
- **O que falta:**
  - As 4 configurações de alerta (novo dispositivo, login falho, troca de senha, MFA) continuam impossíveis de alternar pela UI
  - Canal de email continua fixo sem toggle real
- **Evidência no HEAD:**
  - src/components/security/SecurityAlerts.tsx:82-107 const alertSettings ainda é array fixo
  - src/components/security/SecurityAlerts.tsx:139 <Switch aria-label={setting.title} checked={setting.enabled} /> ainda sem onCheckedChange
  - src/components/security/SecurityAlerts.tsx:153 canal 'Email' ainda checked={true} fixo, sem onCheckedChange

### V8. Admin Usuários: 'Convidar Usuário' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — diálogo de convite + edge function `admin-convidar-usuario` (cria o usuário em `auth.users` e grava `convites_usuario`). 'Editar' e 'Desativar' também ligados.
- **Resolvido em:** src/pages/admin/UsersPage.tsx, supabase/functions/admin-convidar-usuario/index.ts
- **Problema:** O botão principal de convite não tem onClick nem dialog associado.
- **Evidência no HEAD:**
  - src/pages/admin/UsersPage.tsx:204-207 <Button className="w-full gap-2 md:w-auto"><UserPlus/>Convidar Usuário</Button> sem onClick e sem Dialog associado
  - grep onClick no arquivo só mostra openRoleDialog (linha 268) e handleAssignRole (linha 319), ambos do fluxo de 'Alterar Cargo', não de convite
  - git log 1412962..HEAD -- src/pages/admin/UsersPage.tsx não lista nenhum commit que toque este arquivo

### V9. Movimentações (EN): filtro, download, alternância lista/grade e detalhe sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Filtro por tipo (`Select`), exportacao (`handleExport`), alternancia lista/grade (`setVisao` em `:164`/`:178`) e o detalhe em `Sheet` (`setDetalhe` em `:331`) estao todos ligados.
- **Problema:** O arquivo não tem nenhum onClick. Filtro, download, toggle de visualização (List/LayoutGrid) e seta de detalhe são decorativos.

- **Evidência na varredura original (37217c6):**
  - grep -c onClick src/pages/inventory/StockMovementsPage.tsx = 0
  - src/pages/inventory/StockMovementsPage.tsx:81 Filter, :89 Download, :110 List, :118 LayoutGrid, :260 ArrowRight — todos sem handler
- **Resolvido em:** `src/pages/inventory/StockMovementsPage.tsx`

### V10. Posições: botão 'Etiquetas' em massa só mostra toast

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — A mesma ação em lote da V5 — `gerarEtiquetasPosicao` real, sem toast solto.
- **Evidência na varredura original (37217c6):**
  - src/pages/Posicoes.tsx:192-195 onClick ainda é `() => toast.info(\`Imprimindo ${selectedIds.length} etiquetas...\`)` sem geração nem impressão real (linha deslocada de 171-177 para 192-195 por edições no arquivo, mesmo bug)
- **Resolvido em:** `src/pages/Posicoes.tsx`

### V11. Relatórios agendados: 'Enviar agora' manda payload incompatível com send-email-alert e mostra sucesso falso

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — A UI chama a edge `relatorios-agendados-enviar` (`RelatoriosAgendados.tsx:127-140`), que gera o relatorio em `reports` e manda o e-mail com `to: destinatarios` (`relatorios-agendados-enviar/index.ts:113,145`). O retorno `{falhas}` e lido antes do toast, entao nao ha mais sucesso falso.
- **Problema:** A UI envia {type, reportType, recipients, reportName}; o schema da edge exige 'to' (email) e rejeita com 400. supabase.functions.invoke não lança erro, retorna {error}, que não é verificado: a tela grava ultimo_envio e mostra toast de sucesso sem enviar e-mail. Remetente é o sandbox onboarding@resend.dev.

- **Evidência na varredura original (37217c6):**
  - src/pages/RelatoriosAgendados.tsx:122-131 handleEnviarAgora envia { type, reportType, recipients, reportName } para invoke('send-email-alert', ...)
  - src/pages/RelatoriosAgendados.tsx:132-137 await supabase.functions.invoke(...) sem checar { error }; depois update ultimo_envio + toast.success incondicional
  - supabase/functions/send-email-alert/index.ts:12-13 EmailAlertSchema exige to: z.union([z.string().email(), z.array(...)]) — payload da UI não tem 'to', então o schema rejeita e a função devolve 400, mas invoke não lança (só retorna {error}, nunca verificado)
- **Resolvido em:** `src/pages/RelatoriosAgendados.tsx`, `supabase/functions/relatorios-agendados-enviar/index.ts`

### V12. Relatórios agendados: botão 'Enviar Agora' manda payload incompatível com send-email-alert e mostra sucesso mesmo assim

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — A UI chama a edge `relatorios-agendados-enviar` (`RelatoriosAgendados.tsx:127-140`), que gera o relatorio em `reports` e manda o e-mail com `to: destinatarios` (`relatorios-agendados-enviar/index.ts:113,145`). O retorno `{falhas}` e lido antes do toast, entao nao ha mais sucesso falso.
- **Problema:** A tela /relatorios-agendados chama send-email-alert com {type, reportType, recipients, reportName}, mas a função exige o campo obrigatório `to` (e-mail). A validação devolve 400; o código não lê `error` do invoke (que não lança exceção), grava ultimo_envio e mostra toast 'enviado!'. Nenhum conteúdo de relatório é gerado. O dono vê 'enviado' e nenhum e-mail sai.

- **Evidência na varredura original (37217c6):**
  - src/routes/featureRoutes.tsx (rota relatorios-agendados -> src/pages/RelatoriosAgendados.tsx, conforme base_fatos_head.md:83)
  - src/pages/RelatoriosAgendados.tsx:124-131: invoke('send-email-alert') com body {type, reportType, recipients, reportName}, sem `to`
  - src/pages/RelatoriosAgendados.tsx:124: resultado do invoke descartado (não lê `error`); :132-136 grava ultimo_envio e toast.success 'enviado!' sempre
- **Resolvido em:** `src/pages/RelatoriosAgendados.tsx`, `supabase/functions/relatorios-agendados-enviar/index.ts`

### V13. Tela de erro global: botão 'Suporte' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — handleSupport (linha 69) navega para /ajuda e já está ligado no botão (:215).
- **Resolvido em:** src/components/common/ErrorBoundary.tsx
- **Problema:** No fallback do ErrorBoundary (montado em AppProviders), o botão Suporte não tem onClick. O usuário que encontra um erro não consegue acionar o suporte.
- **O que falta:**
  - Botão Suporte sem onClick; usuário que cai no fallback de erro não tem como acionar suporte
- **Evidência no HEAD:**
  - src/components/common/ErrorBoundary.tsx:205-212 — botão 'Suporte' continua sem prop onClick (o botão vizinho 'Voltar ao Início' na mesma CardFooter tem onClick={this.handleGoHome}, o de Suporte não tem nenhum handler)
  - src/components/common/AppProviders.tsx:9 — ErrorBoundary continua montado globalmente

### V14. 'Enviar agora' dos relatórios agendados manda corpo que a função rejeita e mostra sucesso

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — A UI chama a edge `relatorios-agendados-enviar` (`RelatoriosAgendados.tsx:127-140`), que gera o relatorio em `reports` e manda o e-mail com `to: destinatarios` (`relatorios-agendados-enviar/index.ts:113,145`). O retorno `{falhas}` e lido antes do toast, entao nao ha mais sucesso falso.
- **Problema:** handleEnviarAgora envia {type, reportType, recipients, reportName}, mas send-email-alert exige 'to' (Zod) → 400. supabase.functions.invoke devolve {error} sem lançar, então o código grava ultimo_envio e mostra toast de sucesso. Único caminho manual de envio também não funciona.

- **Evidência na varredura original (37217c6):**
  - src/pages/RelatoriosAgendados.tsx:120-138 — handleEnviarAgora ainda envia {type:'scheduled_report', reportType, recipients, reportName}, sem 'to', e não lê o retorno (nem desestrutura {error}) antes de gravar ultimo_envio e mostrar toast.success
  - supabase/functions/send-email-alert/index.ts:12-17 (EmailAlertSchema ainda exige `to`), :23-29 (400 quando a validação falha, agora atrás de exigirSessao em :19-22)
- **Resolvido em:** `src/pages/RelatoriosAgendados.tsx`, `supabase/functions/relatorios-agendados-enviar/index.ts`

### V15. /admin/auditoria: botão Atualizar (RefreshCw) sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `onClick={() => refetch()}` com spinner e `disabled` durante a recarga.
- **Resolvido em:** src/pages/admin/AuditLogPage.tsx
- **Problema:** O botão de refresh ao lado da busca não tem onClick, e a página não extrai refetch de useAuditLog.
- **Evidência no HEAD:**
  - src/pages/admin/AuditLogPage.tsx:175-177 <Button aria-label="Atualizar" variant="outline" size="icon"><RefreshCw className="h-4 w-4" /></Button> sem onClick
  - src/pages/admin/AuditLogPage.tsx:54 const { logs, isLoading, isError, refetch, getStats } = useAuditLog(filters) — refetch existe e é usado em ErrorState (linha 194), mas não no botão de refresh

### V16. /admin/configuracoes: 'Limpar Cache Global' e 'Resetar Operações' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO**
- **Resolvido em:** src/pages/admin/SettingsPage.tsx
- **Problema:** Os dois botões da 'Zona de Perigo' não têm onClick. O usuário espera limpar o cache ou resetar as operações (com confirmação), mas o clique não faz nada.
- **O que falta:**
  - botões continuam sem handler/ação real; limpar cache e resetar operações com confirmação dupla não foram implementados, só marcados como 'em desenvolvimento'
- **Evidência no HEAD:**
  - src/pages/admin/SettingsPage.tsx:265-273 <Button variant="destructive" size="sm" disabled>Limpar Cache Global</Button> e <Button variant="outline" size="sm" className="border-red-500/20 text-red-500" disabled>Resetar Operacoes</Button>
  - src/pages/admin/SettingsPage.tsx:276-278 texto 'Ações críticas disponíveis após confirmação dupla (em desenvolvimento).'

### V17. /admin/configuracoes: abas 'Avisos' e 'Segurança' abrem vazias

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO**
- **Resolvido em:** src/pages/admin/SettingsPage.tsx
- **Problema:** TabsTrigger 'notificacoes' e 'seguranca' existem, mas não há TabsContent para eles; ao clicar, a área fica em branco.
- **O que falta:**
  - abas continuam sendo apenas placeholder 'disponível em breve'; nenhuma configuração de notificação ou segurança está implementada
- **Evidência no HEAD:**
  - src/pages/admin/SettingsPage.tsx:222-233 TabsContent value="notificacoes" com Card 'Avisos e Notificações' e texto 'Configurações de notificação disponíveis em breve.'
  - src/pages/admin/SettingsPage.tsx:235-246 TabsContent value="seguranca" com Card 'Segurança' e texto 'Configurações de segurança disponíveis em breve.'

### V18. /admin/usuarios: 'Convidar Usuário' e menu Editar/Alterar Cargo/Desativar sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — ver V8: convite, edição e desativação implementados; o status vem de `profiles.desativado_em` em vez de 'ativo' fixo.
- **Resolvido em:** src/pages/admin/UsersPage.tsx
- **Problema:** O botão de convite não tem onClick, e os 3 DropdownMenuItem de cada linha não têm onClick nem onSelect. O status 'Ativo' é fixo no código. O usuário espera convidar, editar, trocar o papel e desativar usuários.
- **Evidência no HEAD:**
  - src/pages/admin/UsersPage.tsx:204-207 <Button>Convidar Usuário</Button> ainda sem onClick
  - src/pages/admin/UsersPage.tsx:263-265 DropdownMenuItem 'Editar' ainda sem onSelect
  - src/pages/admin/UsersPage.tsx:273-275 DropdownMenuItem 'Desativar' ainda sem onSelect

### V19. /ajuda: busca de FAQ não filtra e 'Falar com Consultor' inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — input com `value`/`onChange` filtrando pergunta e resposta, estado vazio, e 'Falar com Consultor' abre o contato de suporte por e-mail.
- **Resolvido em:** src/pages/help/HelpPage.tsx
- **Problema:** O Input 'Buscar dúvida...' não tem value nem onChange, então a lista de FAQs nunca é filtrada. O botão de contato não tem onClick nem link.
- **Evidência no HEAD:**
  - src/pages/help/HelpPage.tsx:74-78 <Input aria-label="Buscar dúvida" placeholder="Buscar dúvida..." className="h-10 rounded-xl pl-10" /> sem value/onChange
  - src/pages/help/HelpPage.tsx:84 {faqs.map((faq, i) => ...)} sem filtro aplicado
  - src/pages/help/HelpPage.tsx:106-108 <Button className="w-full rounded-xl...">Falar com Consultor</Button> sem onClick

### V20. /ajustes: botão Ver (olho) de ajustes já processados sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — O olho dos ajustes ja decididos abre o `Dialog` de detalhe (`onClick={() => setDetalhe(adj)}` em `AjustesEstoque.tsx:495`), com quantidade anterior/nova, motivo, status, datas e observacoes traduzidos por `t("stock.*")`.
- **Problema:** Para ajustes que não estão pendentes, a linha mostra só um botão Eye sem onClick. O usuário espera ver o detalhe do ajuste.

- **Evidência na varredura original (37217c6):**
  - src/pages/AjustesEstoque.tsx:440-442 <Button aria-label="Ver detalhes" variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button> — ramo else (ajuste não pendente ou não-admin), sem onClick
- **Resolvido em:** `src/pages/AjustesEstoque.tsx`, `src/i18n/locales/pt-BR.json`

### V21. /configuracoes: preferências salvas em localStorage que nenhuma parte do app lê

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — a página passou a usar src/lib/configuracoesOperador (carregarConfiguracoes/salvarConfiguracoes), gravando em system_settings por tenant, com cache local só como fallback.
- **Resolvido em:** src/pages/Configuracoes.tsx + src/lib/configuracoesOperador.ts
- **Problema:** handleSalvar grava 'app-configuracoes' no localStorage e simula espera com setTimeout. A única leitura dessa chave é a própria página; alertas, estoque mínimo e preferências não afetam o sistema.
- **O que falta:**
  - Alertas, estoque mínimo e preferências continuam sem efeito real no sistema: nada além da própria página lê 'app-configuracoes'
- **Evidência no HEAD:**
  - src/pages/Configuracoes.tsx:55 useEffect lê localStorage.getItem("app-configuracoes")
  - src/pages/Configuracoes.tsx:68-73 handleSalvar grava localStorage.setItem("app-configuracoes",...) e simula espera com setTimeout(500ms)
  - grep -rn "app-configuracoes" src/ → só Configuracoes.tsx:55 e :71, nenhum outro consumidor (tema aplicado via ThemeContext é outro estado, não lido dessa chave)

### V22. /curva-abc: botão 'Resolver' das ações sugeridas sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO**
- **Resolvido em:** src/components/analytics/abc/ABCActionsList.tsx + src/pages/Produtos.tsx
- **Problema:** Cada produto com ação sugerida tem um botão 'Resolver' sem onClick.
- **O que falta:**
  - Botão 'Resolver' continua sem nenhuma ação associada
- **Evidência no HEAD:**
  - src/components/analytics/abc/ABCActionsList.tsx:51-57 <Button size="sm" variant="outline">Resolver</Button> sem onClick
  - git log --oneline -- src/components/analytics/abc/ABCActionsList.tsx → só bump de dependência (52b02f6) desde a base, nenhuma mudança funcional

### V23. /expedicao: 'Agendar', 'Novo Romaneio', 'Gerenciar' e 'Rastrear' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **OBSOLETO** — a rota `/expedicao` não existe mais (`src/routes/wmsRoutes.tsx` não a registra; só `romaneios` → `src/pages/Romaneios.tsx`, que já tem os handlers). O `ShippingPage.tsx` citado nem está no repositório.
- **Resolvido em:** src/routes/wmsRoutes.tsx (rota removida), src/pages/Romaneios.tsx
- **Problema (histórico):** Os botões principais da página de expedição não têm onClick. O usuário espera criar ou agendar um romaneio e gerenciar ou rastrear os que existem.
- **O que falta:**
  - Agendamento e criação de novo romaneio continuam impossíveis pela UI
  - Não é possível abrir o detalhe/gerenciamento de um romaneio existente
  - Rastreamento ('Rastrear') continua sem ação
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:214-216 Button 'Agendar' ainda sem onClick
  - src/features/shipping/pages/ShippingPage.tsx:217-219 Button 'Novo Romaneio' ainda sem onClick
  - src/features/shipping/pages/ShippingPage.tsx:322-324 Button 'Gerenciar' (por romaneio) ainda sem onClick

### V24. /expedicao: Agendar, Novo Romaneio, menu do romaneio, Gerenciar e Rastrear sem ação

- **Hoje (resolvido no PR dos botões inertes):** **OBSOLETO** — a rota `/expedicao` não existe mais (`src/routes/wmsRoutes.tsx` não a registra; só `romaneios` → `src/pages/Romaneios.tsx`, que já tem os handlers). O `ShippingPage.tsx` citado nem está no repositório.
- **Resolvido em:** src/routes/wmsRoutes.tsx (rota removida), src/pages/Romaneios.tsx
- **Problema (histórico):** Os botões 'Agendar', 'Novo Romaneio', 'Gerenciar' e 'Rastrear' e os itens 'Ver Detalhes', 'Imprimir Romaneio', 'Gerar QR Codes' e 'Cancelar' não têm onClick/onSelect. O único botão funcional é 'Finalizar', que marca 'entregue' sem comprovante.
- **O que falta:**
  - os fixes de romaneios (confirmar, itens, entrega real) foram aplicados em src/pages/Romaneios.tsx (/romaneios), não propagados para ShippingPage.tsx (/expedicao), que continua com os mesmos botões inertes do achado original
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:287-295 rota 'expedicao' carrega <ShippingPage /> (src/features/shipping/pages/ShippingPage.tsx), distinto de /romaneios (que carrega src/pages/Romaneios.tsx, já corrigido)
  - src/features/shipping/pages/ShippingPage.tsx:214-219 botões 'Agendar' e 'Novo Romaneio' sem onClick
  - src/features/shipping/pages/ShippingPage.tsx:266-274 DropdownMenuItem 'Ver Detalhes'/'Imprimir Romaneio'/'Gerar QR Codes' sem onClick (só 'Cancelar' tem onClick, linha 277)

### V25. /expedicao: abas 'Concluídos' e 'Agendados' vazias

- **Hoje (resolvido no PR dos botões inertes):** **OBSOLETO** — a rota `/expedicao` não existe mais (`src/routes/wmsRoutes.tsx` não a registra; só `romaneios` → `src/pages/Romaneios.tsx`, que já tem os handlers). O `ShippingPage.tsx` citado nem está no repositório.
- **Resolvido em:** src/routes/wmsRoutes.tsx (rota removida), src/pages/Romaneios.tsx
- **Problema (histórico):** Há TabsTrigger para concluidos e agendados, mas só existem TabsContent para todos e em-rota.
- **O que falta:**
  - Faltam os TabsContent para 'concluidos' e 'agendados'; clicar nessas abas não mostra nada
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:226-229 TabsTrigger todos/em-rota/concluidos/agendados
  - src/features/shipping/pages/ShippingPage.tsx:232 e 342 únicos dois TabsContent (todos, em-rota); não há TabsContent value="concluidos" nem "agendados"

### V26. /expedicao: menu do romaneio (Ver Detalhes, Imprimir, QR Codes, Cancelar) sem ação

- **Hoje (resolvido no PR dos botões inertes):** **OBSOLETO** — a rota `/expedicao` não existe mais (`src/routes/wmsRoutes.tsx` não a registra; só `romaneios` → `src/pages/Romaneios.tsx`, que já tem os handlers). O `ShippingPage.tsx` citado nem está no repositório.
- **Resolvido em:** src/routes/wmsRoutes.tsx (rota removida), src/pages/Romaneios.tsx
- **Problema (histórico):** Os 4 DropdownMenuItem não têm onClick nem onSelect. Imprimir não gera documento e Cancelar não altera o status.
- **O que falta:**
  - 'Ver Detalhes', 'Imprimir Romaneio' e 'Gerar QR Codes' continuam sem handler nenhum
- **Evidência no HEAD:**
  - src/features/shipping/pages/ShippingPage.tsx:259-282 DropdownMenu: Ver Detalhes (266-268), Imprimir Romaneio (269-271) e Gerar QR Codes (272-274) continuam sem onClick/onSelect
  - src/features/shipping/pages/ShippingPage.tsx:275-280 Cancelar agora chama onClick={() => setRomaneioCancelar(r)}, que abre o ConfirmDialog (372-381) e dispara handleCancelarRomaneio (linhas 83-85) → cancelarRomaneio(id)

### V27. /formulario-triagem: 'Reportar ausente' só gera toast; HUD de precisão e XP fixos

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — 'Reportar ausente' grava uma ocorrência de perda em `ocorrencias_perda`; a barra de Precisão é a fração real de volumes conferidos; o bônus de XP vem da RPC `adicionar_xp` e o Combo é derivado dessa precisão.
- **Resolvido em:** src/features/quality/pages/FormularioTriagem.tsx
- **Problema (histórico):** onReportMissing só seta missingReported, que nunca é lido, e mostra o toast 'Alerta de Extravio Emitido': nenhum alerta é persistido. A barra 'Precisão' tem width 98% fixo. '+50 XP' e 'Combo x1.2' são literais, e o arquivo não concede XP.
- **O que falta:**
  - 'Reportar ausente' continua só emitindo toast, sem registrar alerta de extravio em tabela
  - Barra de precisão continua com largura fixa (98%), não calculada
  - '+50 XP' e 'Combo x1.2' continuam literais e divergem do valor real do trigger SQL (máx. 30 XP)
- **Evidência no HEAD:**
  - src/features/quality/pages/FormularioTriagem.tsx:378-383 onReportMissing={(volId) => { setMissingReported(true); toast.warning(...) }} — nenhuma persistência
  - src/features/quality/pages/FormularioTriagem.tsx:82 missingReported; grep confirma que a variável só é lida no próprio arquivo (declaração + setMissingReported), não usada em mais nenhum lugar
  - src/features/quality/pages/FormularioTriagem.tsx:331 style={{ width: "98%" }} fixo na barra 'Precisão'

### V28. /formulario-triagem: 'Salvar Rascunho' inerte e 'Validar Parcial' sempre desabilitado

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — 'Salvar Rascunho' grava o rascunho local (o autosave ficava só no debounce) e 'Validar Parcial' grava o rascunho e informa quantos itens do checklist estão conferidos sem fechar o laudo.
- **Resolvido em:** src/features/quality/pages/FormularioTriagem.tsx, src/features/quality/components/formulario/TriagemHeaderCard.tsx
- **Problema (histórico):** 'Salvar Rascunho' não tem onClick. 'Validar Parcial' tem disabled={!onValidarParcial}, e FormularioTriagem não passa onValidarParcial, então o botão fica sempre desabilitado. Takt time '0:42' e estimativa '08:15' são literais.
- **O que falta:**
  - Nenhum caller passa onValidarParcial — botão permanece sempre desabilitado
  - Botão 'Salvar Rascunho' continua sem onClick
  - Takt time e tempo estimado continuam hardcoded
- **Evidência no HEAD:**
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx:180-183 'Salvar Rascunho' sem onClick
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx:185-188 onClick={onValidarParcial} disabled={!onValidarParcial}
  - src/features/quality/pages/FormularioTriagem.tsx:296-306 <TriagemHeaderCard .../> não passa onValidarParcial, então o botão fica sempre desabilitado; taktTime="0:42" e tempoEstimado="08:15" continuam literais (linhas 304-305)

### V29. /gamificacao: 'Histórico de Compras' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — o painel deixa de ser um texto fixo e lista as compras reais de `gamificacao_transacoes` (item, pontos e data), carregadas ao abrir.
- **Resolvido em:** src/components/gamificacao/GamificacaoLoja.tsx
- **Problema (histórico):** O botão não tem onClick. Compras são gravadas em gamificacao_transacoes, mas não há tela para consultá-las.
- **O que falta:**
  - Continua sem tela/rota para consultar o histórico de gamificacao_transacoes
- **Evidência no HEAD:**
  - src/components/gamificacao/GamificacaoLoja.tsx:130-132 <Button variant="outline" size="sm" className="hidden md:flex">Histórico de Compras</Button> sem onClick
  - src/components/gamificacao/GamificacaoLoja.tsx:80 insert em gamificacao_transacoes (compra é persistida)

### V30. /inventory/movements tem botões de filtro, exportar e visão sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — já estava resolvido no HEAD: Exportar chama `handleExport`, e Lista/Grade alternam `visao` (`StockMovementsPage.tsx:139,164,175`).
- **Resolvido em:** src/pages/inventory/StockMovementsPage.tsx
- **Problema (histórico):** Os botões Filter, Download, List e LayoutGrid não têm onClick. A tela duplica o histórico de /movimentacao.
- **O que falta:**
  - Os quatro botões continuam sem onClick
- **Evidência no HEAD:**
  - src/pages/inventory/StockMovementsPage.tsx:75-89 Button Filter e Button Download sem onClick
  - src/pages/inventory/StockMovementsPage.tsx:103-119 Button List (aria-label 'Ver em lista') e Button LayoutGrid (aria-label 'Ver em grade') sem onClick

### V31. /inventory/movements: Filtro, Download, alternância Lista/Grade e seta sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Exportar, Lista e Grade têm onClick e o filtro é o `Select` de tipo.
- **Resolvido em:** src/pages/inventory/StockMovementsPage.tsx
- **Problema (histórico):** Os botões Filter, Download, List, LayoutGrid e ArrowRight não têm onClick. A grade nunca é ativada e nada é exportado.
- **O que falta:**
  - Nenhum botão de ação do arquivo tem handler (grep confirma ausência de onClick no arquivo inteiro, exceto onChange do campo de busca)
- **Evidência no HEAD:**
  - src/pages/inventory/StockMovementsPage.tsx:75-82 Button Filter ainda sem onClick
  - src/pages/inventory/StockMovementsPage.tsx:83-90 Button Download ainda sem onClick
  - src/pages/inventory/StockMovementsPage.tsx:102-119 botões List/LayoutGrid ainda sem estado de visualização nem onClick

### V32. /inventory: 'Exportar', 'Nova Contagem', filtro e seta dos itens sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — o botão de filtro passa a alternar Todos → Divergentes → Sem divergência com estado real na lista.
- **Resolvido em:** src/features/inventory/pages/InventoryPage.tsx, src/features/inventory/components/inventory-page/InventorySessionList.tsx
- **Problema (histórico):** No cabeçalho, 'Exportar' e 'Nova Contagem' não têm onClick. Na lista da sessão, o botão Filter e a seta de cada item também não têm. O usuário espera exportar a contagem, iniciar uma contagem e abrir o detalhe do item.
- **O que falta:**
  - 'Exportar' não gera nenhum arquivo/export
  - 'Nova Contagem' não abre fluxo de contagem
  - Filtro avançado e navegação para detalhe do item continuam inertes
- **Evidência no HEAD:**
  - src/pages/inventory/InventoryPage.tsx:33-39 Button 'Exportar' ainda sem onClick
  - src/pages/inventory/InventoryPage.tsx:40-45 Button 'Nova Contagem' ainda sem onClick
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx:47-49 Button Filter ainda sem onClick

### V33. /inventory: 'Nova Contagem' e 'Exportar' inertes; hook com setters vazios

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Exportar e Nova Contagem já navegam/exportam; `isComplete` agora é derivado (sessão com itens e sem divergência) e `clear` invalida o cache das contagens.
- **Resolvido em:** src/hooks/useInventoryCount.ts, src/features/inventory/pages/InventoryPage.tsx
- **Problema (histórico):** Os dois botões do Centro de Inventário não têm onClick. useInventoryCount devolve isComplete: false fixo e setIsComplete/clear como funções vazias. A tela duplica /inventario.
- **O que falta:**
  - Botões 'Nova Contagem' e 'Exportar' continuam sem ação (sem onClick/handler)
  - isComplete/setIsComplete/clear continuam fixos/vazios no hook
- **Evidência no HEAD:**
  - src/pages/inventory/InventoryPage.tsx:33-45 — Button 'Exportar' e Button 'Nova Contagem' continuam sem onClick
  - src/hooks/useInventoryCount.ts:48-55 — isComplete: false, setIsComplete: () => {}, clear: () => {} ainda stubs; a página nem desestrutura esses campos (linha 12)
  - git log -- src/pages/inventory/InventoryPage.tsx src/hooks/useInventoryCount.ts: únicos commits são 16c31ba (codemod Tailwind) e 52b02f6 (bump deps), nenhum tocou os botões/setters

### V34. /qualidade é só leitura: 'Nova Inspeção' e 'Ver Detalhes' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — já estava resolvido no HEAD (F231); a varredura estava desatualizada e só os caracteres corrompidos foram corrigidos.
- **Resolvido em:** src/pages/quality/QualityPage.tsx
- **Problema:** useQualityControl expõe submitInspection, mas QualityPage usa só inspections; os botões não têm onClick. inspecoes_qualidade só recebe dados por scripts/seed-qualidade.cjs.
- **O que falta:**
  - Botão 'Nova Inspeção' continua sem onClick e sem formulário
  - Botão 'Ver Detalhes' continua sem onClick
  - submitInspection nunca é chamado — inspecoes_qualidade continua sem caminho de escrita pela UI
- **Evidência no HEAD:**
  - src/pages/quality/QualityPage.tsx:16 const { inspections, isLoading, isError, refetch } = useQualityControl() — não desestrutura submitInspection
  - src/pages/quality/QualityPage.tsx:68-70 <Button className="gap-2"><Plus/> Nova Inspeção</Button> sem onClick
  - src/pages/quality/QualityPage.tsx:162-164 <Button variant="ghost" size="sm">Ver Detalhes</Button> sem onClick

### V35. /qualidade: 'Nova Inspeção' e 'Ver Detalhes' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — já estava resolvido no HEAD (F231); a varredura estava desatualizada e só os caracteres corrompidos foram corrigidos.
- **Resolvido em:** src/pages/quality/QualityPage.tsx
- **Problema:** Os botões não têm onClick. O usuário espera registrar uma inspeção e ver o detalhe dela.
- **O que falta:**
  - Não é possível registrar uma nova inspeção pela UI
  - Não é possível abrir o detalhe de uma inspeção
- **Evidência no HEAD:**
  - src/pages/quality/QualityPage.tsx:68-70 Button 'Nova Inspeção' ainda sem onClick
  - src/pages/quality/QualityPage.tsx:162-164 Button 'Ver Detalhes' ainda sem onClick

### V36. /relatorios: 'Exportar CSV' de Top SKUs inerte, exportações da tabela no-op e KPIs de estoque fixos

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — já estava resolvido no HEAD; a varredura estava desatualizada.
- **Resolvido em:** src/pages/Relatorios.tsx
- **Problema:** Na aba 'Estoque & FEFO', o botão Exportar CSV não tem onClick e RelatorioTable recebe onExportPDF/onExportExcel = () => {}, embora renderize os botões PDF e Excel. Os cards Rupturas 12, FEFO 8 e Giro 4.2x são literais. A tabela 'Top SKUs' mostra só as 10 primeiras movimentações filtradas. O filtro por operador existe no estado, mas não há controle na UI que o altere.
- **O que falta:**
  - Exportar CSV de Top SKUs continua sem ação
  - onExportPDF/onExportExcel da tabela Top SKUs continuam no-op
  - KPIs de Rupturas/FEFO/Giro continuam literais
  - Top SKUs ainda não agrega/ordena por SKU
- **Evidência no HEAD:**
  - src/pages/Relatorios.tsx:626-632 botão 'Exportar CSV' do card Top SKUs continua sem onClick
  - src/pages/Relatorios.tsx:636-641 RelatorioTable (Top SKUs) ainda recebe onExportPDF={() => {}} e onExportExcel={() => {}}
  - src/pages/Relatorios.tsx:588-623 cards Rupturas (12), Alertas FEFO (8) e Giro de Estoque (4.2x) continuam literais

### V37. /romaneios: menu Imprimir/Mapa/Compartilhar/Cancelar Rota sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Imprimir dispara `window.print()`, Mapa abre o Google Maps com rota/motorista do romaneio e Compartilhar copia o link de rastreio para a área de transferência.
- **Resolvido em:** src/pages/Romaneios.tsx, src/i18n/locales/{pt-BR,en,es}.json
- **Problema (histórico):** Os 4 DropdownMenuItem do card de romaneio não têm handler. O usuário espera imprimir, ver no mapa, compartilhar o rastreio e cancelar a rota.
- **O que falta:**
  - Imprimir Romaneio, Visualizar no Mapa e Compartilhar Rastreio continuam sem handler
- **Evidência no HEAD:**
  - src/pages/Romaneios.tsx:543-551 Imprimir Romaneio, Visualizar no Mapa e Compartilhar Rastreio continuam sem onClick/onSelect
  - src/pages/Romaneios.tsx:553-561 Cancelar Rota agora tem onClick={() => { setRomaneioCancelar(romaneio); setMotivoCancelamento(""); }}, abrindo fluxo de confirmação com motivo

### V38. Admin Auditoria: botão de atualizar (RefreshCw) sem onClick

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — ver V15 (mesmo botão).
- **Resolvido em:** src/pages/admin/AuditLogPage.tsx
- **Problema:** O botão de ícone de refresh ao lado da busca não dispara refetch.
- **Evidência no HEAD:**
  - src/pages/admin/AuditLogPage.tsx:175-177 <Button aria-label="Atualizar" variant="outline" size="icon"><RefreshCw/></Button> sem onClick
  - src/pages/admin/AuditLogPage.tsx:54 refetch vem de useAuditLog, mas só é usado em :194 onRetry={() => refetch()} (estado de erro), não no botão de refresh do cabeçalho

### V39. Admin Configurações: 'Limpar Cache Global', 'Resetar Operações' e 'Cancelar' inertes

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO**
- **Resolvido em:** src/pages/admin/SettingsPage.tsx + supabase/migrations/20261207130000_V016_resetar_operacoes_wms.sql
- **Problema:** Os botões da 'Zona de Perigo' e o Cancelar não têm onClick. Só 'Salvar Alterações' tem handler (handleSave).
- **O que falta:**
  - Limpar Cache Global e Resetar Operações continuam sem implementação real — apenas desabilitados com aviso de 'em desenvolvimento', não executam nada
- **Evidência no HEAD:**
  - src/pages/admin/SettingsPage.tsx:265-267 <Button variant="destructive" size="sm" disabled>Limpar Cache Global</Button> — agora explicitamente disabled
  - src/pages/admin/SettingsPage.tsx:268-275 <Button ... disabled>Resetar Operacoes</Button>, com aviso em :277-279 "Ações críticas disponíveis após confirmação dupla (em desenvolvimento)"
  - src/pages/admin/SettingsPage.tsx:287 botão que antes era 'Cancelar' foi trocado por <Button variant="outline" onClick={() => setSettings(DEFAULTS)}>Restaurar Padrao</Button> — funcional

### V40. Ajuda: 'Falar com Consultor' inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — ver V19 (mesmo botão).
- **Resolvido em:** src/pages/help/HelpPage.tsx
- **Problema:** O CTA de suporte não tem onClick nem link.
- **Evidência no HEAD:**
  - src/pages/help/HelpPage.tsx:110-112 <Button className="w-full rounded-xl text-xs font-black tracking-widest uppercase">Falar com Consultor</Button> (sem onClick/href)

### V41. Ajustes de estoque: botão 'ver' (Eye) dos ajustes já decididos inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Mesmo botao da V20: `setDetalhe(adj)` abre o dialogo de detalhe do ajuste.
- **Problema:** Para ajustes que não estão pendentes, a coluna de ação mostra só um Eye sem onClick. Aprovar e rejeitar funcionam.

- **Evidência na varredura original (37217c6):**
  - src/pages/AjustesEstoque.tsx:440-442 <Button aria-label="Ver detalhes" variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button> — sem onClick
  - src/pages/AjustesEstoque.tsx:421-422 e :432-433 onClick={() => updateStatus.mutate({ id: adj.id, status: "aprovado"/"rejeitado" })} continuam funcionando
- **Resolvido em:** `src/pages/AjustesEstoque.tsx`

### V42. Botão 'Abrir no editor' aponta para URL relativa

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — O href virou `https://editor.swagger.io/` sem `?url=/openapi.json` (URL relativa nao resolvia contra o dominio); o spec continua acessivel pelo download e pela referencia embutida.
- **Problema:** https://editor.swagger.io/?url=/openapi.json é resolvido pelo editor contra editor.swagger.io, não contra o domínio do Estoki, e não carrega o spec.

- **Evidência na varredura original (37217c6):**
  - src/pages/admin/ApiPortalPage.tsx:82 — href ainda https://editor.swagger.io/?url=/openapi.json (resolvido contra editor.swagger.io, não contra o domínio do Estoki)
- **Resolvido em:** `src/pages/admin/ApiPortalPage.tsx`

### V43. Botão 'Revogar sessões' é inerte e auth-session-list/auth-session-revoke são eco

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `handleRevokeAll` usa `supabase.auth.signOut({ scope: "global" })` e depois limpa a sessão local (V006). As edges `auth-session-list`/`auth-session-revoke` seguem devolvendo 501 explícito e sem chamador — é decisão de produto (exigiria `service_role` em `auth.sessions`), não pendência de UI.
- **Resolvido em:** src/components/security/ActiveSessions.tsx
- **Problema:** Em /seguranca, ActiveSessions lista login_logs e o botão destrutivo só mostra toast 'será implementada em breve'. As edges auth-session-list e auth-session-revoke só devolvem a entrada.
- **O que falta:**
  - Implementar revogação real (signOut scope global/others ou admin API)
  - auth-session-list/revoke continuam eco sem chamador
- **Evidência no HEAD:**
  - src/routes/adminRoutes.tsx:195-200: seguranca -> Seguranca (admin)
  - src/pages/Seguranca.tsx:67: <ActiveSessions />
  - src/components/security/ActiveSessions.tsx:37: lista login_logs (funciona)

### V44. Curva ABC: botão 'Resolver' das ações sugeridas inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO**
- **Resolvido em:** src/components/analytics/abc/ABCActionsList.tsx
- **Problema:** Cada ação sugerida tem um botão Resolver sem onClick. O arquivo não tem nenhum handler.
- **O que falta:**
  - Botão 'Resolver' continua sem ação para cada ação sugerida
- **Evidência no HEAD:**
  - src/components/analytics/abc/ABCActionsList.tsx:51-57 <Button size="sm" variant="outline" ...>Resolver</Button> (sem onClick)
  - Arquivo completo (61 linhas) não tem nenhum handler/onClick

### V45. Curva ABC: classificação nunca é persistida e 'Resolver' é inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `recalcular()` rele o banco e grava `produtos.curva_abc` (com trava de papel admin/supervisor, bloqueio em leitura truncada e erro em PT-BR), e o botao "Resolver" navega para `/produtos?curva=&busca=` (`ABCActionsList.tsx:29-35`). A edge `abc-analysis` nao e chamada pela UI porque o calculo roda no cliente e ja grava; ela segue usada pelo `health-check`/`simulation-test`.
- **Problema:** useCurvaABC calcula a classe no cliente, mas nada grava produtos.curva_abc (só seed). O endereçamento automático usa curva_abc desatualizada. O botão 'Resolver' das ações sugeridas não tem onClick, e a edge abc-analysis é eco.

- **Evidência na varredura original (37217c6):**
  - grep 'curva_abc' em src/**: nenhuma escrita em código de app (apenas leituras em EndereçamentoAutomatico.tsx, productService.ts, Produtos.tsx etc.) — persistência continua ausente
  - src/components/analytics/abc/ABCActionsList.tsx:51-57 Button 'Resolver' continua sem onClick
  - src/pages/EndereçamentoAutomatico.tsx:107,133,137,142,168 uso de produto.curva_abc inalterado (linhas diferentes das citadas na varredura antiga — 96/126 não existem mais, hoje são essas)
- **Resolvido em:** `src/features/analytics/hooks/useCurvaABC.ts`, `src/features/analytics/pages/ABCAnalysisPage.tsx`, `src/components/analytics/abc/ABCActionsList.tsx`

### V46. Dashboard (feature): ações por item de atividade (ExternalLink e MoreVertical) inertes

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Cada atividade tem rota por tipo (`ROTA_POR_TIPO`): "Abrir em nova aba" usa `window.open(rota)` e "Mais acoes" e um `DropdownMenu` com "Abrir modulo" (`navigate`) e "Ver todas as atividades".
- **Problema:** Os dois botões de hover em cada atividade não têm onClick. Só 'ver tudo' (linha 71) tem.

- **Evidência na varredura original (37217c6):**
  - src/features/dashboard/components/IndexAtividade.tsx:157-163 <Button aria-label="Abrir em nova aba" ...><ExternalLink/></Button> — sem onClick
  - src/features/dashboard/components/IndexAtividade.tsx:164-171 <Button aria-label="Mais ações" ...><MoreVertical/></Button> — sem onClick
  - src/features/dashboard/components/IndexAtividade.tsx:71 onClick={onSeeAll} continua sendo o único handler
- **Resolvido em:** `src/features/dashboard/components/IndexAtividade.tsx`

### V47. Detalhe de posição (/estoque e /posicoes): Ver Rastreio, Mover, Separar e Alocar Produto sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Ver Rastreio abre `/rastreabilidade` filtrado pela posição, Mover abre o histórico em `/inventory/movements` com a origem, Separar abre `/picking` com a origem e Alocar Produto cai em `/recebimento` com a posição (ou no callback `onAlocar`). O diálogo fecha antes de navegar.
- **Resolvido em:** src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx, src/features/inventory/components/PosicaoDetalhesDialog.tsx
- **Problema (histórico):** Nas posições 'ocupado' e 'livre', os botões de ação não têm onClick. Só Liberar, Cancelar Reserva e Bloquear funcionam.
- **O que falta:**
  - Ver Rastreio, Mover, Separar e Alocar Produto continuam sem handler
- **Evidência no HEAD:**
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:29-40 Ver Rastreio, Mover e Separar ainda sem onClick
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:43-47 Alocar Produto ainda sem onClick
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:49-75 Liberar Posição, Cancelar Reserva e Bloquear Posição continuam funcionais via handleToggleStatus

### V48. Detalhe de posição: 'Ver Rastreio', 'Mover', 'Separar' e 'Alocar Produto' inertes

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Ver Rastreio abre `/rastreabilidade` filtrado pela posição, Mover abre o histórico em `/inventory/movements` com a origem, Separar abre `/picking` com a origem e Alocar Produto cai em `/recebimento` com a posição (ou no callback `onAlocar`). O diálogo fecha antes de navegar.
- **Resolvido em:** src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx, src/features/inventory/components/PosicaoDetalhesDialog.tsx
- **Problema (histórico):** Para posição ocupada, os três botões de ação não têm handler. Para posição livre, 'Alocar Produto' também não tem. Só liberar e bloquear (handleToggleStatus) funcionam.
- **O que falta:**
  - os 4 botões continuam sem handler; só handleToggleStatus (liberar/bloquear) funciona
- **Evidência no HEAD:**
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:28-34 'Ver Rastreio' e :35-38 'Mover' sem onClick
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:39-40 'Separar' sem onClick
  - src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx:44-47 'Alocar Produto' sem onClick

### V49. Divergências: botão 'Exportar' do detalhe inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — ver V2 (mesmo botão).
- **Resolvido em:** src/components/divergencias/DivergenciasDetalhes.tsx
- **Problema:** O botão Exportar no cabeçalho do card de divergências não tem onClick. O arquivo não tem nenhum handler.
- **Evidência no HEAD:**
  - src/components/divergencias/DivergenciasDetalhes.tsx:41-43 <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" />Exportar</Button> — sem onClick, arquivo não tem handler algum

### V50. ErrorBoundary: botão 'Suporte' da tela de erro sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — handleSupport (linha 69) navega para /ajuda e já está ligado no botão (:215).
- **Resolvido em:** src/components/common/ErrorBoundary.tsx
- **Problema:** Na tela de erro, o botão Suporte não tem onClick. O botão vizinho 'Voltar ao Início' tem (handleGoHome).
- **O que falta:**
  - Botão 'Suporte' do fallback global de erro continua sem handler
- **Evidência no HEAD:**
  - src/components/common/ErrorBoundary.tsx:205-212 <Button variant="ghost" size="sm" ...><MessageSquare/> Suporte</Button> (sem onClick)
  - src/components/common/ErrorBoundary.tsx:195-200 onClick={this.handleGoHome} no botão vizinho 'Voltar ao Início'

### V51. Estoque: alerta de perda logística com botão 'Localizar' inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — O card le `ocorrencias_perda` com status `aberto`/`investigando` (codigo, tipo, zona detectada, quantidade, tempo em aberto, refresh de 60s) e "Localizar" abre `/rastreabilidade?codigo=`, que passou a iniciar a busca pelo parametro. O mock VOL-0942/SKU-BRIND-01 foi removido.
- **Problema:** O botão destrutivo 'Localizar' de cada alerta não tem onClick.

- **Evidência na varredura original (37217c6):**
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:67-73 <Button size="sm" variant="destructive" ...>Localizar <Search/></Button> sem onClick
  - src/features/inventory/components/AlertaPerdaLogistica.tsx:8-24 array 'alertas' continua hardcoded dentro do componente (VOL-0942, SKU-BRIND-01), não vem de dados reais
  - git log 1412962..HEAD -- este arquivo só mostra 16c31ba (migração Tailwind, só classes CSS)
- **Resolvido em:** `src/features/inventory/components/AlertaPerdaLogistica.tsx`, `src/pages/Rastreabilidade.tsx`

### V52. Expedição: 'Agendar', 'Novo Romaneio', 'Gerenciar' e 'Rastrear' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **OBSOLETO** — A rota `/expedicao` não existe mais: `wmsRoutes.tsx` só registra `romaneios` e `ShippingPage.tsx` não está no repositório. O trabalho de romaneios vive em `src/pages/Romaneios.tsx`.
- **Evidência na varredura original (37217c6):**
  - src/features/shipping/pages/ShippingPage.tsx:214-216 <Button variant="outline" ...><Calendar/> Agendar</Button> sem onClick
  - src/features/shipping/pages/ShippingPage.tsx:217-219 <Button ...><Plus/> Novo Romaneio</Button> sem onClick
  - src/features/shipping/pages/ShippingPage.tsx:322-324 <Button variant="ghost" ...>Gerenciar <ArrowRight/></Button> sem onClick
- **Resolvido em:** `src/routes/wmsRoutes.tsx`, `src/pages/Romaneios.tsx`

### V53. Gamificação: 'Histórico de Compras' da loja inerte

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `alternarHistorico()` carrega `gamificacao_transacoes` reais e abre o painel; o botão tem `onClick` e deixou de ser `hidden md:flex`.
- **Evidência na varredura original (37217c6):**
  - src/components/gamificacao/GamificacaoLoja.tsx:128-130 <Button variant="outline" size="sm" className="hidden md:flex">Histórico de Compras</Button> — sem onClick
  - src/components/gamificacao/GamificacaoLoja.tsx:164 onClick={() => comprarItem(item)} é o único handler real do componente
- **Resolvido em:** `src/components/gamificacao/GamificacaoLoja.tsx`

### V54. Gestão de tarefas: 'Iniciar' só mostra toast e o quadro não persiste mudança de coluna

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `handleIniciar` grava `status: "em_andamento"` via `atualizarStatus` e o `KanbanBoard` recebe `onMoveItem={handleMover}`, que persiste a coluna de destino (com lista branca `COLUNAS_KANBAN`).
- **Evidência na varredura original (37217c6):**
  - src/hooks/useGestaoTarefasPage.ts:99-101 handleIniciar ainda só `toast.info("Tarefa iniciada")`, sem update
  - src/pages/GestaoTarefas.tsx:144-157 KanbanBoard chamado sem prop onMoveItem
  - src/components/ui/kanban/KanbanBoard.tsx:27,45,74-106 — o componente agora TEM lógica de drag e chama onMoveItem quando presente (evoluiu desde a varredura), mas como GestaoTarefas.tsx não passa esse prop, a persistência continua não ocorrendo
- **Resolvido em:** `src/hooks/useTarefas.ts`, `src/hooks/useGestaoTarefasPage.ts`, `src/pages/GestaoTarefas.tsx`

### V55. Inventory (EN): 'Exportar', 'Nova Contagem', filtro e seta de detalhe sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — Exportar chama `handleExportCSV` (`:53`), Nova Contagem navega para `/inventario` (`:62`), o filtro cicla `FiltroDivergencia` e a seta abre o SKU em `/estoque?sku=` (lido por `EstoquePage`).
- **Evidência na varredura original (37217c6):**
  - src/pages/inventory/InventoryPage.tsx:33-39 'Exportar' e :40-45 'Nova Contagem' sem onClick (confirmado também via src/routes/wmsRoutes.tsx:45,354 que a rota /inventory carrega este arquivo)
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx:47-49 botão Filter (ícone) sem onClick
  - src/features/inventory/components/inventory-page/InventorySessionList.tsx:108-115 seta de detalhe agora tem aria-label="Ver detalhes da sessão" (fix de a11y) mas ainda sem onClick
- **Resolvido em:** `src/features/inventory/pages/InventoryPage.tsx`, `src/features/inventory/components/inventory-page/InventorySessionList.tsx`, `src/features/inventory/pages/EstoquePage.tsx`

### V56. Lotes: tela só leitura, sem criar, bloquear ou quarentenar

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — diálogo "Novo Lote" chamando a edge `create-lot` (que existia testada e sem UI), e menu de ações no card com "Bloquear / Quarentena" (com confirmação) e "Liberar da quarentena", usando o enum `status_recebimento` que já tem o valor `quarentena`.
- **Resolvido em:** src/pages/Lotes.tsx, src/features/inventory/components/NovoLoteDialog.tsx
- **Problema:** /lotes faz só select em lotes e não tem botão de ação além de limpar busca e copiar. Status 'quarentena' (enum) e a edge create-lot não têm caminho na UI. A página de detalhe LotDetailPage é placeholder não roteado.
- **O que falta:**
  - Tela /lotes continua só leitura: sem criar, bloquear ou quarentenar lote
  - Edge create-lot continua sem caminho de UI (só testada, não chamada)
- **Evidência no HEAD:**
  - src/pages/Lotes.tsx:58 único .from("lotes") continua sendo select; linha 254 onClick ainda é só setSearch("")
  - src/pages/Lotes.tsx:325,345 — ação de copiar agora é um componente real `CopyButton` (src/components/ui/copy-button.tsx), não mais 'NÃO VERIFICADO' como na varredura antiga
  - find src -iname '_LotDetailPage_': nenhum resultado — a página placeholder foi apagada

### V57. Perfil: botões Alterar senha, Desativar 2FA, Encerrar sessão e 'Encerrar todas as outras sessões' sem onClick, sobre uma lista de sessões hardcoded

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — resolvido antes desta varredura (F231): a lista mock saiu e os botões têm handler; só restavam 3 acentos corrompidos ('senhas n?o conferem' etc.), que foram corrigidos.
- **Resolvido em:** src/pages/profile/ProfilePage.tsx
- **Problema:** Os quatro botões de segurança do perfil não têm handler. A lista activeSessions é um array fixo ('MacBook Pro - Chrome', IP '189.122.XX.XX').
- **O que falta:**
  - Nenhum dos 4 botões de segurança tem handler; lista de sessões e badge de 2FA continuam hardcoded, podendo mostrar 2FA ativo para quem não ativou.
- **Evidência no HEAD:**
  - src/pages/profile/ProfilePage.tsx:39-52 const activeSessions = [{ device: "MacBook Pro - Chrome", ip: "189.122.XX.XX", ... }, { device: "iPhone 15 - Safari", ip: "177.34.XX.XX", ... }] — array fixo
  - src/pages/profile/ProfilePage.tsx:215-221 <Button variant="outline" size="sm" ...>Alterar</Button> sem onClick
  - src/pages/profile/ProfilePage.tsx:241-247 <Button ...>Desativar</Button> sem onClick

### V58. Qualidade: 'Nova Inspeção' e 'Ver Detalhes' sem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — já estava resolvido no HEAD (F231); a varredura estava desatualizada e só os caracteres corrompidos foram corrigidos.
- **Resolvido em:** src/pages/quality/QualityPage.tsx
- **Problema:** O arquivo não tem nenhum onClick. Criar inspeção e abrir detalhe são inertes.
- **O que falta:**
  - Botão 'Nova Inspeção' continua sem handler/dialog de criação
  - Botão 'Ver Detalhes' continua sem handler/rota de detalhe
- **Evidência no HEAD:**
  - src/pages/quality/QualityPage.tsx:66-68 <Button className="gap-2"><Plus/> Nova Inspeção</Button> (sem onClick)
  - src/pages/quality/QualityPage.tsx:163-165 <Button variant="ghost" size="sm">Ver Detalhes</Button> (sem onClick)

### V59. Relatórios: export da aba Top SKUs recebe handlers vazios e 'Exportar CSV' não tem ação

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — já estava resolvido no HEAD; a varredura estava desatualizada.
- **Resolvido em:** src/pages/Relatorios.tsx
- **Problema:** Na aba Top SKUs, o RelatorioTable recebe onExportPDF={() => {}} e onExportExcel={() => {}}, então os botões PDF/Excel renderizados (RelatorioTable.tsx:51,55) não fazem nada. O botão 'Exportar CSV' do cabeçalho também não tem onClick. Na aba principal o mesmo componente usa handleExportPDF/handleExportExcel reais (linha 447-451).
- **O que falta:**
  - handlers vazios na aba Top SKUs continuam sem implementação
  - 'Exportar CSV' do cabeçalho segue sem onClick
- **Evidência no HEAD:**
  - src/pages/Relatorios.tsx:630-632 <Button variant="outline" size="sm"><Download/> Exportar CSV</Button> sem onClick
  - src/pages/Relatorios.tsx:636-641 RelatorioTable na aba Top SKUs ainda recebe onExportPDF={() => {}} onExportExcel={() => {}}
  - src/pages/Relatorios.tsx:576-577 aba principal usa handleExportPDF/handleExportExcel reais (linhas 253 e 302) — inalterado

### V60. Resultado de triagem não grava quantidades, checklist, amostragem nem resultado 'parcial'

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `handleSubmit` aceita "parcial" (gravado como `ressalva`, o valor do vocabulario de `eventos_triagem.resultado`) e o laudo passou a enviar quantidade aprovada/reprovada/conserto, checklist e amostragem — colunas criadas pela migration `20261207280000_F724_eventos_triagem_quantidades_checklist.sql`.
- **Problema:** handleSubmit aceita só 'aprovado'\|'reprovado' e envia resultado, observacoes e data_fim. quantidadeAprovada/Reprovada/Conserto, checklist, volumes e confirmação de amostragem ficam só no estado React. O estado 'Parcial' previsto em regras-dominio não tem caminho.

- **Evidência na varredura original (37217c6):**
  - src/features/quality/pages/FormularioTriagem.tsx:145 handleSubmit ainda só aceita "aprovado"\|"reprovado" (sem 'parcial')
  - src/features/quality/pages/FormularioTriagem.tsx:163-168 updateTriagem.mutateAsync ainda só envia { id, resultado, observacoes, data_fim }
  - src/features/quality/pages/FormularioTriagem.tsx:68-84 checklist/quantidadeAprovada/quantidadeReprovada/volumes/amostragemConfirmada continuam só em estado React (usados em gates de step e exibição, nunca enviados ao backend)
- **Resolvido em:** `src/features/quality/pages/FormularioTriagem.tsx`, `supabase/migrations/20261207280000_F724_eventos_triagem_quantidades_checklist.sql`

### V61. Triagem (dashboard): 'Filtros Estratégicos', 'Exportar BI' e 'Aplicar Otimização' inertes

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `TriagemCharts` tem `onFiltrar`/`onExportar`/`onOtimizar` ligados em `TriagemPage.tsx:414-418` (`onFiltrar`, `onExportar={handleExportBI}`, `onOtimizar={aplicarOtimizacao}`).
- **Evidência na varredura original (37217c6):**
  - src/components/charts/TriagemCharts.tsx:139-147 totalReal/aprovacaoReal calculados a partir de 'items' reais, substituindo o texto fixo antigo 'Análise preditiva baseada em 2.4k inspeções/mês' (string não existe mais no arquivo — grep confirma)
  - src/components/charts/TriagemCharts.tsx:166-172 <Button ...><Filter/> Filtros Estratégicos</Button> ainda sem onClick
  - src/components/charts/TriagemCharts.tsx:173-179 <Button ...>Exportar BI</Button> ainda sem onClick
- **Resolvido em:** `src/components/charts/TriagemCharts.tsx`, `src/features/quality/pages/TriagemPage.tsx`

### V62. Triagem: 'Salvar Rascunho' sem handler no cabeçalho do formulário

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `TriagemHeaderCard` recebe `onSalvarRascunho` e o botao "Salvar Rascunho" tem `onClick`/`disabled`; o formulario grava o rascunho em `rascunho.gravar(dadosRascunho)`.
- **Problema:** O botão Salvar Rascunho não tem onClick. O vizinho 'Validar Parcial' recebe onValidarParcial.

- **Evidência na varredura original (37217c6):**
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx:177-181 <Button variant="outline" ...>Salvar Rascunho</Button> (sem onClick)
  - src/features/quality/components/formulario/TriagemHeaderCard.tsx:182-188 onClick={onValidarParcial} disabled={!onValidarParcial} no botão vizinho 'Validar Parcial'
- **Resolvido em:** `src/features/quality/components/formulario/TriagemHeaderCard.tsx`, `src/features/quality/pages/FormularioTriagem.tsx`

### V63. Volumes, integridade e handoff para triagem da conferência não persistem

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — `handleVolumeHandoff` grava os volumes no lote (`volumes_conferencia`, migration F724) e cria o evento em `eventos_triagem` (a fila que a triagem le), com toast de erro quando a gravacao falha; `handleSalvar` persiste o array completo (quantidade, integridade, handoff e timestamp).
- **Problema:** Os volumes são gerados localmente (Math.ceil(qtd/100)), integridade e 'Volume Liberado... encaminhado para triagem' só mudam estado React; handleSalvar grava em lotes apenas quantidade_atual, observacoes, status e data. Nenhum eventos_triagem é criado no handoff.

- **Evidência na varredura original (37217c6):**
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:58-72 volumes ainda gerados localmente (Math.ceil(quantidadeEsperada/100)), não persistidos
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:109-118 handleVolumeHandoff só dá setHasChanges local + toast 'Volume Liberado... encaminhado para triagem', sem chamada ao Supabase
  - src/features/receiving/pages/ConferenciaRecebimento.tsx:175-186 handleSalvar grava em lotes só quantidade_atual/observacoes_conferencia/status/data_conferencia; nenhum campo de volumes/integridade
- **Resolvido em:** `src/features/receiving/pages/ConferenciaRecebimento.tsx`, `supabase/migrations/20261207280000_F724_eventos_triagem_quantidades_checklist.sql`

### V64. queueOfflineOp nunca é chamado: contador de pendentes do Modo Offline é sempre 0

- **Hoje (resolvido no PR dos botões inertes):** **IMPLEMENTADO** — a fila virou módulo `@/lib/offlineQueue`, `movimentacaoService.registrar` enfileira quando não há rede e `syncPendingOps` agora verifica `error` do PostgREST (antes descartava a operação mesmo com falha). A tela de Modo Offline ganhou 'Ver' com a consulta offline, que antes não tinha consumidor algum.
- **Resolvido em:** src/lib/offlineQueue.ts, src/services/movimentacaoService.ts, src/pages/ModoOffline.tsx
- **Problema:** ModoOffline mostra 'Operações Pendentes' e o botão de sincronizar, mas nenhuma tela grava em wms-pending-ops. O sync não tem o que enviar.
- **O que falta:**
  - Nenhuma tela grava em wms-pending-ops; o botão de sincronizar em ModoOffline.tsx continua sem o que enviar
- **Evidência no HEAD:**
  - src/hooks/useOfflineCache.ts:47-55 define queueOfflineOp
  - src/pages/ModoOffline.tsx:42 — `const { isOnline, pendingOps, cacheData, getCachedData, syncPendingOps } = useOfflineCache();` continua sem desestruturar queueOfflineOp
  - Grep por 'queueOfflineOp\|wms-pending-ops' em src/: só aparece dentro de src/hooks/useOfflineCache.ts
