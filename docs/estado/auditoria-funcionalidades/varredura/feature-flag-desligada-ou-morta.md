# Feature flags mortas

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 9 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 9 — 1 aberto (V6, depende de workflow), 6 fechados/obsoletos e 2 que nao sao defeito.

### V1. /seguranca: MFA por e-mail e códigos de recuperação marcados 'Em breve'

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** fechado na PR #755: MFA por e-mail passou a mostrar o motivo real (sem SMTP transacional o projeto nao envia) e os codigos de recuperacao foram implementados (gerar, gravar hash e consumir uma vez em `auth.mfa_factors`). Aguarda aprovacao do dono.
- **Problema:** Dois métodos têm comingSoon: true e renderizam um botão sempre desabilitado com o texto 'Em breve'.
- **O que falta:**
  - MFA por e-mail e códigos de recuperação continuam sem implementação, apenas UI desabilitada
- **Evidência no HEAD:**
  - src/components/security/MFASettings.tsx:82 método 'email' ainda com comingSoon: true
  - src/components/security/MFASettings.tsx:92 método 'recovery' ainda com comingSoon: true
  - src/components/security/MFASettings.tsx:237-241 <Button variant="outline" size="sm" disabled>Em breve</Button> ainda renderizado para esses métodos

### V2. Flag remota 'feature.multi_tenant' declarada e nunca lida

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** nao e defeito: `feature.multi_tenant` fica declarada e semeada como false ate existir multi-unidade. Sem consumidor de proposito.
- **Problema:** A flag está no seed da tabela e nos defaults do serviço, mas nenhum código chama isEnabled('feature.multi_tenant').
- **O que falta:**
  - Nenhum componente ou serviço consulta isEnabled('feature.multi_tenant')
- **Evidência no HEAD:**
  - src/lib/featureFlags.ts:107-110 (isEnabled) e :143 (default 'feature.multi_tenant': false) continuam existindo
  - grep -rn 'featureFlags.isEnabled\|\.isEnabled\(' src: zero resultados em todo o repo no HEAD atual
  - supabase/migrations/20261130090000_FLAGS_feature_flags.sql:87 semeia a chave 'feature.multi_tenant' na tabela real, mas isso é só dado — nenhum código chama isEnabled('feature.multi_tenant')

### V3. Override por env desliga gamification/pwa/offlineMode quando a VITE_ não está definida

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** obsoleto: `src/config/feature-flags.tsx`, dono do override por `envConfig.features`, foi removido na F360. Restou `src/lib/featureFlags.ts`, que le so a tabela `feature_flags`. O padrao das `VITE_ENABLE_*` virou `!== "false"` nesta PR: env ausente nao desliga mais o recurso.
- **Problema:** envConfig.features.gamification, pwa e offlineMode valem 'VITE_ENABLE_*' === 'true', ou seja, false quando a variável não existe. getFeatureFlags aplica esses valores como override final e, em produção sem a env, sobrescreve os defaults true. Hoje não há efeito porque ninguém lê as flags, mas se alguém passar a ler, a gamificação some em produção.
- **O que falta:**
  - Sem efeito em runtime hoje porque ninguém lê getFeatureFlags()/isFeatureEnabled() (idx 341); valores reais de VITE_ENABLE_* em produção seguem NÃO VERIFICADOS (sem acesso a banco/produção)
- **Evidência no HEAD:**
  - src/config/environment.ts:58-60 (=== 'true') inalterado
  - src/config/feature-flags.tsx:200-206 (override final por envConfig.features sobre baseFlags) inalterado
  - src/config/feature-flags.tsx:46-48/69-71/92-94 (defaults gamification/pwa/offlineMode = true por ambiente) inalterados

### V4. Overrides por papel e percentual nunca se aplicam

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** obsoleto: `flagOverrides`/`setUserContext` existiam so em `src/config/feature-flags.tsx`, removido na F360.
- **Problema:** flagOverrides (betaUI para admin, aiClassification para 10% dos usuários) depende de setUserContext, que ninguém chama. currentUserContext fica sempre vazio e checkOverride sempre retorna false.
- **O que falta:**
  - currentUserContext nunca é preenchido, então checkOverride (linhas 161-176) sempre cai em false para os overrides de betaUI/aiClassification
- **Evidência no HEAD:**
  - src/config/feature-flags.tsx:127-149 (flagOverrides, currentUserContext, setUserContext) permanecem idênticos
  - grep -rn 'setUserContext' src: só src/config/feature-flags.tsx:152-153 e o reexport em src/config/index.ts:54 — nenhum chamador real

### V5. envConfig.integrations (bitrix24/correios/nfe) declarado e nunca lido

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** obsoleto: o bloco `integrations` saiu de `environment.ts` — os segredos eram lidos de `VITE_*`, que entra no bundle publico, e foram para secret de servidor.
- **Problema:** environment.ts define flags enabled/apiKey/certificatePath por integração, mas nenhum código lê envConfig.integrations.*.
- **O que falta:**
  - Remover o bloco morto ou efetivamente ligá-lo a bitrix24-client/integration-correios/nfe-*
- **Evidência no HEAD:**
  - src/config/environment.ts:25 integrations: { ... } (bloco declarado)
  - grep -rn 'integrations\.(correios\|nfe\|bitrix24)\|envConfig\.integrations' src/ (excluindo o próprio environment.ts): sem resultado — nenhum código lê essas flags

### V6. inventario:rotas:check existe mas nenhum workflow o usa como gate

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** aberto de proposito: virar gate de PR exige mexer em `.github/workflows/` (regra 8 do dono). Hoje o inventario e conferido por PR semanal automatica.
- **Problema:** O script de checagem do inventário de rotas (--check) não é chamado em PR. O inventario-estado.yml só gera o inventário semanalmente e abre PR, então rota nova ou removida não é detectada na PR que a introduz.
- **Evidência no HEAD:**
  - package.json:52 "inventario:rotas:check": "node scripts/inventario/gerar-rotas.mjs --check"
  - grep -rE 'inventario:rotas:check\|gerar-rotas.mjs --check' .github/ — 0 resultados
  - .github/workflows/inventario-estado.yml:11-13 gatilho cron semanal (23 10 * * 1) + workflow_dispatch

### V7. src/config/feature-flags.tsx: nenhuma flag é lida em lugar algum

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** obsoleto: `src/config/feature-flags.tsx` e `src/lib/init.ts` nao existem mais; a unica cadeia de flags e `useFeatureFlag` -> `featureFlags` (tabela).
- **Problema:** isFeatureEnabled, useFeatureFlag, withFeatureFlag, getFeatureFlags e setUserContext só são reexportados por src/config/index.ts; nenhuma tela ou componente os chama. As 21 flags declaradas não controlam nada. Exemplos: voiceCommands, betaUI, aiClassification, realTimeSync, lalamoveIntegration, packing e waving só aparecem no próprio arquivo.
- **O que falta:**
  - Nenhuma das 21 flags controla qualquer comportamento de tela/componente
  - A cadeia debugFeatureFlags → initializeApp (src/config/index.ts:73-91) nunca executa porque src/lib/init.ts não tem chamador
- **Evidência no HEAD:**
  - src/config/feature-flags.tsx:10-41 (21 flags), 212-247 agora 218-247 (isFeatureEnabled/useFeatureFlag/withFeatureFlag) — src/config/index.ts:50-58 continua só reexportando
  - grep -rn 'isFeatureEnabled\|useFeatureFlag\b\|withFeatureFlag\|getFeatureFlags\|setUserContext' src, excluindo src/config/*: só src/hooks/useFeatureFlag.ts:3 (função homônima e independente, não importa de @/config)
  - src/lib/init.ts (única cadeia que chama initializeApp de @/config, linha 2) não é importado por nenhum arquivo: grep -rln 'lib/init\b' src = vazio

### V8. voiceCommands declarada e nunca lida

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** nao e defeito: `feature.voice_picking` continua false na tabela e sem consumidor (picking por voz nao foi construido).
- **Problema:** A flag voiceCommands tem valor por ambiente (dev true, staging e prod false), mas nenhum código a consulta. O mesmo vale para 'feature.voice_picking' no serviço remoto.
- **O que falta:**
  - Nenhum código lê voiceCommands (config) nem 'feature.voice_picking' (serviço remoto) para habilitar qualquer recurso
- **Evidência no HEAD:**
  - src/config/feature-flags.tsx:34,62,85,108 (voiceCommands por ambiente)
  - src/lib/featureFlags.ts:142 ('feature.voice_picking': false)
  - supabase/migrations/20261130090000_FLAGS_feature_flags.sql:86 semeia 'feature.voice_picking' na tabela real

### V9. Feature flags remotas (tabela feature_flags) sem consumidor; useFeatureFlag usa objeto vazio

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** resolvido: `useFeatureFlag` passou a ler o singleton da tabela (`src/hooks/useFeatureFlag.ts:39`) e a tela `/admin/funcionalidades` le/escreve `feature_flags`. /gamificacao e /modo-offline agora respondem a flag de ambiente nesta PR.
- **Problema:** src/lib/featureFlags.ts (FeatureFlagsService singleton) carrega flags ativas da tabela feature_flags; não é importado. src/hooks/useFeatureFlag.ts lê de um objeto local vazio (sempre defaultValue). src/config/feature-flags.tsx também é morto. Nenhum arquivo vivo referencia feature_flags.
- **O que falta:**
  - O gate de feature por código (useFeatureFlag) continua hardcoded/morto; só a tela admin de CRUD das flags está ligada ponta a ponta
  - Nenhum módulo do app consulta flags reais para habilitar/desabilitar comportamento
- **Evidência no HEAD:**
  - src/pages/admin/FeatureFlagsPage.tsx (routed em src/routes/adminRoutes.tsx:22,164 como /admin/funcionalidades) agora lê/escreve a tabela feature_flags de verdade: supabase.from("feature_flags") em :40 (select), :63/:77/:92/:105 (update/delete)
  - FeatureFlagsPage.tsx:8,58,68 importa e usa src/lib/featureFlags.ts (featureFlags.reload(), featureFlags.setFlag()) — o singleton antes morto agora tem consumidor real
  - Commit que introduziu: 82528aa 'feat: painel de funcionalidades (feature flags) com tabela, RLS e tela admin (#350)'
