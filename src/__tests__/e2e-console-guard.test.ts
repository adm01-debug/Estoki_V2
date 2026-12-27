/**
 * Contrato da whitelist de console do E2E.
 *
 * `vitest.config.ts` so coleta `src/**`, e `tests/e2e/**` roda no Playwright.
 * Este arquivo puxa o modulo real (`tests/e2e/console-guard.ts`) para o
 * `npm test` e garante duas coisas:
 *   1. falha REAL de aplicacao nao pode estar coberta pela whitelist;
 *   2. ruido esperado do ambiente mock continua coberto.
 * Se (1) quebrar, o E2E para de acusar bug de verdade.
 */
import { describe, expect, it } from "vitest";
import { CONSOLE_OK_WHITELIST, isIgnorable } from "../../tests/e2e/console-guard";

const FALHAS_REAIS = [
  "Uncaught Error: Maximum update depth exceeded",
  "Uncaught TypeError: Cannot read properties of undefined (reading 'map')",
  "Minified React error #418",
  "Uncaught (in promise) Error: Falha ao concluir a tarefa",
  "POST https://exemplo/functions/v1/concluir 500 (Internal Server Error)",
];

const RUIDO_ESPERADO = [
  "Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource",
  "Failed to load resource: the server responded with a status of 401",
  "WebSocket connection to 'wss://abc.supabase.co/realtime/v1/websocket?apikey=fake-anon-key' failed",
  "Erro ao buscar perfil do usuário",
];

describe("whitelist de console do E2E", () => {
  it.each(FALHAS_REAIS)("não engole falha real: %s", (texto) => {
    expect(isIgnorable(texto)).toBe(false);
  });

  it.each(RUIDO_ESPERADO)("reconhece ruído esperado do mock: %s", (texto) => {
    expect(isIgnorable(texto)).toBe(true);
  });

  it("não está vazia nem virou catch-all", () => {
    expect(CONSOLE_OK_WHITELIST.length).toBeGreaterThan(0);
    for (const re of CONSOLE_OK_WHITELIST) {
      expect(re.source).not.toBe("");
      expect(re.source).not.toBe(".*");
    }
  });
});
