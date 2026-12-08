import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import "./i18n";
import { prefetchCriticalRoutes } from "./lib/prefetch";
import { initWebVitals } from "./lib/web-vitals";
import { setupGlobalErrorHandler } from "./config/error-handler";
import { validateConfig } from "./config/environment";
import { initPerformanceTracking } from "./config/analytics";
import { initAnalytics } from "./lib/analytics";
import { initSentry } from "./lib/sentry";
import { logError } from "./lib/monitoring";
import { iniciarEscalaFonte } from "./lib/fontScale";
// 0) Setup global monitoring
setupGlobalErrorHandler();
initSentry();

// Config: `validateConfig()` existia desde o inicio, mas so era chamada por
// `initializeApp()` de `config/index.ts` / `lib/init.ts` — nenhum dos dois era
// chamado no boot, entao faltar VITE_SUPABASE_URL/ANON_KEY/DSN/GA_ID passava em
// silencio. Agora o problema aparece no console em vez de virar tela branca.
const validacao = validateConfig();
if (!validacao.valid) {
  console.warn("[CONFIG] Validação de ambiente:", validacao.errors);
}

// Telemetria de performance (page load + flush da fila de eventos). O modulo
// existia ha tempos sem nenhum chamador (ver U-164 em config/analytics.ts).
initPerformanceTracking();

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
root.render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);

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
