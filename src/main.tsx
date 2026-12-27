import "./lib/zodSemEval";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n";
import { prefetchCriticalRoutes } from "./lib/prefetch";
import { initWebVitals } from "./lib/web-vitals";
import { setupGlobalErrorHandler } from "./config/error-handler";
import { initAnalytics } from "./lib/analytics";
import { initSentry, publicarSentryNoGlobal } from "./lib/sentry";
import { logError } from "./lib/monitoring";
import { iniciarEscalaFonte } from "./lib/fontScale";
// 0) Setup global monitoring
setupGlobalErrorHandler();
initSentry();
// F695: sem o global, o logger de producao nao tinha para onde mandar o erro.
publicarSentryNoGlobal();

// Boot (lib/init.ts): valida o ambiente e liga a telemetria de performance.
// `validateConfig()` existia desde o inicio, mas so era chamada por `initializeApp()` de
// `config/index.ts` / `lib/init.ts` — nenhum dos dois era chamado no boot, entao faltar
// VITE_SUPABASE_URL/ANON_KEY/DSN/GA_ID passava em silencio. O aviso sai por `logger.warn`
// (console.warn), entao continua visivel.
// `initPerformanceTracking()` (page load + flush da fila de eventos, U-164) tambem roda aqui.
// Error handler, Sentry e service worker ja rodaram acima: os flags abaixo evitam registrar
// o mesmo listener duas vezes — rodar `initializeApp` com eles ligados duplicaria o pageLoad.
import("./lib/init").then(({ initializeApp }) => {
  initializeApp({
    enablePWA: false,
    enableNotifications: false,
    enableErrorTracking: false,
  }).catch(() => {});
});

// U-107: escala de tipografia aplicada antes do primeiro paint, para o texto
// nao "pular" de tamanho depois da montagem.
iniciarEscalaFonte();

// Report unhandled promise rejections (não silencia: deixa o console do navegador imprimir)
window.addEventListener("unhandledrejection", (event) => {
  console.error("[Unhandled Promise]", event.reason);
  // V21: o erro de runtime fica na trilha de auditoria (`audit_log`), não só no console.
  logError(event.reason instanceof Error ? event.reason : new Error(String(event.reason)), {
    origem: "unhandledrejection",
  });
});

window.addEventListener("error", (event) => {
  if (event.message?.includes("ResizeObserver")) {
    event.preventDefault();
    return;
  }
  console.error("[Global Error]", event.message, event.filename, event.lineno);
  logError(event.error instanceof Error ? event.error : new Error(event.message), {
    origem: "window.error",
    onde: `${event.filename}:${event.lineno}`,
  });
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element #root not found");
}

// 1) Mount the app IMMEDIATELY — never delay rendering
const root = createRoot(rootElement);
// Helmet fica so no `AppProviders`: dois `HelmetProvider` aninhados mantem dois estados de head,
// e o interno vence — o externo vira contexto orfao (E-189).
root.render(<App />);

// 2) Post-mount: prefetch routes & web vitals
requestAnimationFrame(() => {
  // Loader do GA4: sem ele `window.gtag` nunca existia e todo `trackEvent`
  // (lib/analytics.ts e config/analytics.ts) virava no-op. Sem VITE_GA_ID o
  // helper nao injeta nada — comportamento identico ao de antes.
  initAnalytics();
  prefetchCriticalRoutes();
  initWebVitals();
});

// 3) Service Worker — registro guardado (só em produção real, fora de preview Lovable / iframe / dev).
//    Em contextos proibidos, o helper faz UNREGISTER para limpar SWs stale.
import("./lib/register-sw").then(({ registerServiceWorker }) => {
  registerServiceWorker().catch(() => {});
});
