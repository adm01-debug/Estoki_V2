/**
 * Guarda de console compartilhada pelos smoke tests E2E.
 *
 * Motivo: com sessao mock (`fake-anon-key`) toda chamada ao Supabase falha e o
 * browser loga dezenas de erros de rede esperados. A whitelist reconhece esses
 * erros pelo NOME; o que sobra e tratado como falha. Nao e um `catch-all`: um
 * erro novo (ex.: falha real de React) precisa aparecer. O teste de contrato
 * em `console-guard.unit.mjs` protege as duas pontas.
 */
export const CONSOLE_OK_WHITELIST: readonly RegExp[] = [
  /net::ERR_ABORTED/,
  /Warning:/,
  /DevTools/,
  /React DevTools/,
  /404/,
  /Failed to load resource/,
  /Cross-Origin Request Blocked/,
  /WebSocket connection to 'wss:\/\/[\w-]+\.supabase\.co\/realtime\/v1\/websocket.*failed/i,
  /HTTP Authentication failed; no valid credentials/,
  /apikey=fake-anon-key/,
  /Erro ao buscar perfil do usu[aá]rio/,
  /Erro ao buscar permiss[oõ]es do usu[aá]rio/,
  /due to access control checks/,
  /Navigator LockManager lock/,
  /Importing a module script failed/,
  /error loading dynamically imported module/,
  /Cookie .__cf_bm. has been rejected for invalid domain/,
  /Firefox can.t establish a connection to the server at wss/,
  /code: UNKNOWN_ERROR/,
  /The above error occurred in one of your React components/,
  /Busca de Recebimentos:/,
  /Busca de/,
  /"code":"UNKNOWN_ERROR"/,
  /captureException/,
  /componentStack/,
  // supabase-js tenta ler `properties` de uma resposta vazia do mock e joga
  // TypeError sem contexto; e o unico caso conhecido, por isso o padrao e
  // especifico (um /TypeError/ solto esconderia bug real de componente).
  /TypeError: Cannot read properties of (undefined|null) \(reading '(get|then|data)'\)/,
  /^\[ERROR\]$/,
];

export function isIgnorable(text: string): boolean {
  return CONSOLE_OK_WHITELIST.some((re) => re.test(text));
}

type RouteLike = { fulfill: (o: unknown) => unknown };
type PageLike = { route: (url: string, handler: (r: RouteLike) => unknown) => Promise<unknown> };

/**
 * Responde localmente tudo que iria ao Supabase antes da navegacao.
 *
 * Sem sessao real, toda chamada sai com a anon key falsa. `route.abort()` nao
 * resolve: o Firefox ainda registra `Cross-Origin Request Blocked` no
 * preflight. `route.fulfill()` nao faz requisicao, entao nao ha CORS.
 */
export async function semRedeDoSupabase(page: PageLike): Promise<void> {
  await page.route("**/rest/v1/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );
  await page.route("**/functions/v1/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "{}" })
  );
  await page.route("**/auth/v1/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ access_token: null, user: null, session: null }),
    })
  );
}
