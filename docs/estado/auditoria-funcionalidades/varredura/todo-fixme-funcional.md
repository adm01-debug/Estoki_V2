# TODO e FIXME funcionais

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 7 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 6.

### V1. Botão 'Encerrar Todas' (sessões) só mostra o toast 'será implementada em breve'

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O handleRevokeAll não revoga nada e só mostra um toast. A edge auth-session-revoke existe na lista de funções, mas não é chamada.
- **O que falta:**
  - handleRevokeAll continua sem chamar auth-session-revoke (ou qualquer revogação real).
- **Evidência no HEAD:**
  - src/components/security/ActiveSessions.tsx:58-60 const handleRevokeAll = async () => { toast.info("Funcionalidade de revogar sessões será implementada em breve"); }
  - src/components/security/ActiveSessions.tsx:96-98 <Button variant="destructive" size="sm" onClick={handleRevokeAll}> ... Encerrar Todas
  - ls supabase/functions \| grep auth-session-revoke: a função existe mas handleRevokeAll não a chama

### V2. Permissões declaradas pelo plugin não são validadas

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O comentário do registry diz 'valida ... permissões declaradas antes de ativar', mas register() e activate() só checam id, versão e duplicidade. permissions[] é ignorado.
- **O que falta:**
  - permissions[] continua ignorado
- **Evidência no HEAD:**
  - src/plugins/registry.ts:26-43 — register()/activate() só checam id, versão mínima e duplicidade; nenhuma leitura de plugin.permissions
  - src/plugins/sdk.ts:61 — campo permissions? declarado e nunca lido no registry

### V3. src/lib/serviceWorker.ts: SW morto com background sync vazio

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Arquivo de service worker fora do build: o SW real é gerado pelo vite-plugin-pwa. Não é importado, e syncOfflineData é um corpo vazio com o comentário 'Implement offline data sync logic'. Ninguém registra a tag 'sync-offline-data'.
- **O que falta:**
  - syncOfflineData continua um corpo vazio; arquivo continua fora do build (não importado por ninguém)
- **Evidência no HEAD:**
  - src/lib/serviceWorker.ts:131-133 async function syncOfflineData(): Promise<void> { // Implement offline data sync logic }
  - src/lib/serviceWorker.ts:126-128 sync handler ainda chama syncOfflineData() vazia
  - grep -rln 'lib/serviceWorker' src: nenhum importador

### V4. useFeatureFlag 'React' não é um hook reativo

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** O próprio comentário admite: 'Em uma implementação real, isso seria um hook com state'. A função só calcula as flags estáticas uma vez, sem assinatura de mudanças.
- **O que falta:**
  - Sem estado/assinatura de mudança; e como não há chamador (idx 341), o defeito não tem efeito em runtime hoje
- **Evidência no HEAD:**
  - src/config/feature-flags.tsx:218-221: comentário 'Em uma implementação real, isso seria um hook com state' continua no código, função apenas delega para isFeatureEnabled

### V5. MFA por e-mail e códigos de recuperação marcados 'Em breve' (botão desabilitado)

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Dois dos três métodos de MFA da tela são promessas: comingSoon: true, badge e botão 'Em breve' desabilitado. Só o TOTP funciona.
- **O que falta:**
  - MFA por e-mail e códigos de recuperação continuam não implementados; só TOTP funciona.
- **Evidência no HEAD:**
  - src/components/security/MFASettings.tsx:73-93 método 'email' (linha ~75-83) e 'recovery' (linha ~84-93) com enabled:false, factors:[], comingSoon:true
  - src/components/security/MFASettings.tsx:200-202 e 237-239 {method.comingSoon && (<Button ... disabled>Em breve</Button>)}

### V6. Putaway concluído não movimenta saldo e grava evento com tipo inexistente

- **Hoje (37217c6):** **PARCIAL** · confiança alta
- **Problema:** Ao concluir, usePutaway só tenta inserir em rastreamento_historico com tipo_evento 'entrada_estoque', que não existe no enum (tem 'armazenamento'). O erro não é checado e estoque_posicao não é alterado. O comentário admite que a movimentação real 'costuma ser feita via RPC'.
- **O que falta:**
  - Insert de auditoria em rastreamento_historico usa tipo_evento inexistente no enum e o erro não é capturado — trilha de rastreamento do putaway concluído não é gravada, mesmo com saldo de estoque correto
- **Evidência no HEAD:**
  - src/hooks/usePutaway.ts:63-69 status "concluida" (bate com enum) permite a UPDATE em tarefas ser bem-sucedida
  - src/hooks/usePutaway.ts:76-112 bloco 'Se concluiu, atualizar estoque' faz upsert em estoque_posicao (onConflict: "posicao_id,produto_id,lote_id", que agora funciona após supabase/migrations/20261128100000_WMS_estoque_posicao_chave_upsert.sql tornar essa UNIQUE NULLS NOT DISTINCT) e decrementa/zera a posição de origem — o saldo agora é movimentado de fato
  - src/hooks/usePutaway.ts:114-121 ainda insere tipo_evento: "entrada_estoque" as any em rastreamento_historico, valor que não existe no enum tipo_evento_rastreamento (supabase/migrations/20251216162229_...sql:2-16); o await não desestrutura {error}, então essa falha não é verificada nem propagada
