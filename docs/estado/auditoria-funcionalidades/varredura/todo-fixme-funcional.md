# TODO e FIXME funcionais

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 7 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Os 6 que continuavam no HEAD foram **todos encerrados** nesta rodada: nenhum fica pendente.

### V1. Botão 'Encerrar Todas' (sessões) só mostra o toast 'será implementada em breve'

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** **ENCERRADO — já estava obsoleto.** O botão revoga de fato: encerra todas as sessões no Supabase (`scope: "global"`) e depois limpa a sessão local.
- **Problema (histórico):** O handleRevokeAll não revogava nada e só mostrava um toast; a edge auth-session-revoke não era chamada.
- **Evidência no HEAD:** `src/components/security/ActiveSessions.tsx` — `handleRevokeAll` chama `supabase.auth.signOut({ scope: "global" })` seguido de `{ scope: "local" }`, com toast de sucesso e de erro. Não precisa da edge `auth-session-revoke`.

### V2. Permissões declaradas pelo plugin não são validadas

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** **ENCERRADO — implementado.** `permissions[]` passou a ser lido e validado no registro; plugin que pede permissão fora da lista do host é recusado com erro explícito.
- **Problema (histórico):** `register()` só checava id, versão mínima e duplicidade; `permissions[]` era ignorado.
- **Evidência no HEAD:**
  - `src/plugins/sdk.ts` — `PERMISSOES_VALIDAS` (`as const`) e o tipo `PluginPermission`; `permissions?: PluginPermission[]`.
  - `src/plugins/registry.ts` — `PERMISSOES_DO_HOST`, `permissoesInvalidas()`; `register()` recusa com `permissao nao concedida pelo host: <lista>`; novos `permissionsOf(id)` e `hasPermission(id, perm)`.
  - `src/plugins/__tests__/registry.test.ts` — 2 testes novos (concede só as declaradas e válidas / recusa permissão não concedida). Rodados: 6 testes do arquivo passam.

### V3. src/lib/serviceWorker.ts: SW morto com background sync vazio

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** **ENCERRADO — implementado e no build.** O arquivo virou complemento do `/sw.js` do workbox, emitido em `dist/sw-extra.js` e injetado por `workbox.importScripts`. `syncOfflineData` reenvia a fila de verdade, e a tag `sync-offline-data` passou a ser registrada.
- **Problema (histórico):** arquivo fora do build e `syncOfflineData` com corpo vazio; ninguém registrava a tag.
- **Evidência no HEAD:**
  - `vite.config.ts` — `swExtraPlugin()` faz um sub-build lib IIFE de `src/lib/serviceWorker.ts` e emite `dist/sw-extra.js`; `workbox.importScripts: ["sw-extra.js"]`.
  - `src/lib/serviceWorker.ts` — `syncOfflineData()` lê o espelho da fila e reenvia ao PostgREST (POST/PATCH por operação); o que falha continua na fila.
  - `src/lib/filaOfflineIdb.ts` — espelho da fila em IndexedDB. Necessário porque **service worker não tem `localStorage`**: sem isso o `sync` com a aba fechada não enxergava a fila.
  - `src/lib/register-sw.ts` — `pedirSyncFilaOffline()` registra a tag; `src/hooks/useOfflineCache.ts` chama ao enfileirar e grava o espelho.
  - Build real: `npx vite build` → exit 0, `dist/sw-extra.js` (3.337 B) contém `estoki-offline` e `sync-offline-data`; `dist/sw.js` contém `importScripts("sw-extra.js")` e o precache inclui o arquivo.

### V4. useFeatureFlag 'React' não é um hook reativo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Desfecho:** **ENCERRADO — já estava obsoleto.** O hook passou a assinar as mudanças de flag; o arquivo apontado no achado nem existe mais.
- **Problema (histórico):** a função calculava as flags uma vez, sem estado nem assinatura.
- **Evidência no HEAD:** `src/hooks/useFeatureFlag.ts` usa `useSyncExternalStore(assinar, obterVersao)` com `featureFlags.subscribe`; `src/config/feature-flags.tsx` não existe mais.

### V5. MFA por e-mail e códigos de recuperação marcados 'Em breve' (botão desabilitado)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** **ENCERRADO — códigos de recuperação funcionando; e-mail com impedimento declarado na tela.**
  - Códigos de recuperação: 10 códigos de uso único, gerados na tela de Segurança, guardados como hash SHA-256 dentro do fator TOTP; o `/2fa` ganhou o caminho "perdi o celular — usar código de recuperação". Código aceito remove o fator perdido no servidor (senão o usuário ficaria preso no `/2fa`) e libera o login.
  - MFA por e-mail: **não implementado**, e agora declarado como tal. Exige e-mail transacional (SMTP próprio no projeto Supabase), que o projeto não tem; usar `signInWithOtp` quebraria o login por senha. O método aparece como "Requer configuração", com botão "Indisponível" — não é mais promessa de "Em breve".
- **Problema (histórico):** dois dos três métodos da tela eram promessas (`comingSoon: true`, botão "Em breve" desabilitado); só o TOTP funcionava.
- **Evidência no HEAD:**
  - `supabase/migrations/20261207290000_F725_mfa_codigos_backup.sql` — RPCs `mfa_codigos_backup_contar()`, `mfa_backup_codigos_gravar(text[])` e `mfa_backup_codigo_consumir(text)`, `SECURITY DEFINER` com `SET search_path = public`, `REVOKE` de `PUBLIC` e `GRANT` só para `authenticated`.
  - `src/lib/mfaCodigosBackup.ts` — geração sem caracteres ambíguos (0/O/1/I/L), hash SHA-256 via WebCrypto, lote novo substitui o anterior, consumo de uso único com recarga da sessão.
  - `src/components/security/CodigosDeRecuperacao.tsx` — card de geração (copiar/baixar `.txt`) e modo recuperação para o `/2fa`.
  - `src/components/security/MFASettings.tsx` — card de códigos de recuperação renderizado; `email` com `comingSoon` e texto/botão declarando a dependência.
  - `src/components/MFAVerify.tsx` — link "Perdi o celular — usar código de recuperação" e bloco em `modoRecuperacao`.
  - `src/integrations/supabase/types.ts` — as 3 funções declaradas em `Functions`, para o client tipado.
  - `src/lib/__tests__/mfaCodigosBackup.test.ts` — 4 testes (formato, ausência de caracteres ambíguos, normalização de hífen/espaço/caixa, tamanho do lote). Rodados: passam.

### V6. Putaway concluído não movimenta saldo e grava evento com tipo inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Desfecho:** **ENCERRADO — já estava obsoleto.** O saldo é movimentado e o evento usa o tipo que existe no enum, com erro verificado.
- **Problema (histórico):** insert de auditoria com `tipo_evento: "entrada_estoque"` (fora do enum) sem checar erro.
- **Evidência no HEAD:** `src/hooks/usePutaway.ts:141-152` grava `tipo_evento: "armazenamento"` e faz `if (eventoError) throw eventoError`; o bloco de estoque faz o upsert em `estoque_posicao` e decrementa a origem.
