import { defineConfig, loadEnv, type PluginOption, type UserConfig } from "vite";
import { aliasSupabaseEnv } from "./src/config/supabaseEnvAlias";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readFileSync } from "fs";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";
import { visualizer } from "rollup-plugin-visualizer";

/**
 * Emite o complemento do service worker como `dist/sw-extra.js`.
 * O `/sw.js` publicado continua sendo o do workbox (vite-plugin-pwa); este
 * bundle entra nele por `workbox.importScripts`, que é o caminho suportado
 * para código de service worker próprio. É um bundle separado e IIFE porque o
 * script do SW é clássico e roda no escopo global do worker.
 */
function swExtraPlugin(): PluginOption {
  return {
    name: "estoki-sw-extra",
    apply: "build",
    enforce: "post",
    async buildStart() {
      const { build } = await import("vite");
      const resultado = await build({
        configFile: false,
        logLevel: "silent",
        define: {
          "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(process.env.VITE_SUPABASE_URL ?? ""),
        },
        resolve: {
          alias: { "@": path.resolve(__dirname, "src") },
        },
        build: {
          write: false,
          minify: "esbuild",
          target: "es2020",
          lib: {
            entry: path.resolve(__dirname, "src/lib/serviceWorker.ts"),
            formats: ["iife"],
            name: "EstokiSwExtra",
            fileName: () => "sw-extra.js",
          },
        },
      });
      const saida = Array.isArray(resultado) ? resultado[0] : resultado;
      const bundler = saida as {
        output: Array<{ type: string; fileName: string; code?: string; source?: unknown }>;
      };
      for (const arquivo of bundler.output) {
        if (arquivo.type === "chunk" && arquivo.code) {
          this.emitFile({ type: "asset", fileName: "sw-extra.js", source: arquivo.code });
        }
      }
    },
  };
}

/**
 * A CSP tem fonte única: o header do `vercel.json`. O build copia a mesma política para um
 * `<meta>`, que cobre hospedagem que ignora aquele arquivo (e o `vite preview` do E2E).
 * Só no build: o dev server injeta script inline para o hot reload.
 */
function cspMetaPlugin(): PluginOption {
  return {
    name: "estoki-csp-meta",
    apply: "build",
    transformIndexHtml(html) {
      const vercel = JSON.parse(readFileSync(path.resolve(__dirname, "vercel.json"), "utf8")) as {
        headers: { headers: { key: string; value: string }[] }[];
      };
      const csp = vercel.headers
        .flatMap((bloco) => bloco.headers)
        .find((h) => h.key === "Content-Security-Policy")?.value;
      const charset = '<meta charset="UTF-8" />';
      if (!csp || !html.includes(charset)) {
        throw new Error("[ESTOKI] CSP ausente no vercel.json ou index.html sem meta charset.");
      }
      // `frame-ancestors` não vale em <meta> e o navegador reclama no console.
      const politica = csp.replace(/;\s*frame-ancestors[^;]*/, "");
      return html.replace(
        charset,
        `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${politica}" />`
      );
    },
  };
}

/**
 * Carrega o plugin do Sentry só quando SENTRY_AUTH_TOKEN + org/project
 * estão presentes no ambiente de build (produção/CI). Isso mantém o dev
 * local rápido e evita erro em builds sem credenciais.
 */
async function loadSentryPlugin(): Promise<PluginOption | null> {
  const { SENTRY_AUTH_TOKEN, SENTRY_ORG, SENTRY_PROJECT } = process.env;
  if (!SENTRY_AUTH_TOKEN || !SENTRY_ORG || !SENTRY_PROJECT) return null;
  try {
    const pkg = "@sentry/vite-plugin";
    const mod = (await import(/* @vite-ignore */ pkg)) as {
      sentryVitePlugin: (opts: Record<string, unknown>) => PluginOption;
    };
    return mod.sentryVitePlugin({
      authToken: SENTRY_AUTH_TOKEN,
      org: SENTRY_ORG,
      project: SENTRY_PROJECT,
      // `delete`: os mapas servem só para o envio e não vão para o site publicado.
      sourcemaps: { assets: "./dist/**", delete: true },
      telemetry: false,
    });
  } catch {
    // Plugin não instalado — segue sem upload de sourcemaps.
    return null;
  }
}

// https://vitejs.dev/config/
export default defineConfig(async ({ mode, command }) => {
  // Vite lê as VITE_* de process.env DEPOIS de resolver esta função: preencher aqui basta.
  //
  // Precisa assinalar o env CARREGADO, não só os aliases. `aliasSupabaseEnv` devolve, por contrato,
  // apenas as chaves que FALTAM (src/config/supabaseEnvAlias.ts:18-20: `if (url && !env.VITE_...)`).
  // Com um .env correto -- que já define VITE_SUPABASE_URL -- ela devolve `{}`, e o Object.assign
  // antigo era um no-op: nenhuma VITE_* do .env chegava em process.env. Efeito: `npm run build`
  // falhava no guard abaixo justamente quando o .env estava certo, e o CI nunca via porque o
  // qa.yml:67-68 exporta as duas variáveis no ambiente do job.
  // Ordem: o .env preenche, o ambiente real vence sobre ele, e os aliases só tapam o que sobrou.
  const envCarregado = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
  Object.assign(process.env, envCarregado, aliasSupabaseEnv(envCarregado));
  // Falha rápido: build sem as envs do Supabase gera bundle quebrado silenciosamente
  // (o throw em src/integrations/supabase/client.ts derruba o grafo e deixa re-exports
  // órfãos tipo "Export 'Activity' is not defined"). Um guard aqui transforma o erro em
  // falha clara de build em vez de pageerror silencioso (era o que dava CI falso-verde).
  if (
    command === "build" &&
    (!process.env.VITE_SUPABASE_URL || !process.env.VITE_SUPABASE_ANON_KEY)
  ) {
    throw new Error(
      "[ESTOKI] Build sem as envs do Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). " +
        "Configure o .env local (copie de .env.example) ou injete os secrets no workflow."
    );
  }
  const sentryPlugin = mode === "production" ? await loadSentryPlugin() : null;
  const config: UserConfig = {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      sentryPlugin,
      // Roda depois do build: o bundle da entrada `serviceWorker` (abaixo) já
      // existe para copiar como sw-extra.js.
      swExtraPlugin(),
      cspMetaPlugin(),
      process.env.ANALYZE === "true" &&
        visualizer({
          filename: "dist/stats.html",
          template: "treemap",
          gzipSize: true,
          brotliSize: true,
          open: false,
        }),
      mode === "production" &&
        VitePWA({
          registerType: "autoUpdate",
          injectRegister: null, // registro é feito pelo wrapper guardado em src/lib/register-sw.ts
          devOptions: { enabled: false },
          filename: "sw.js",
          includeAssets: ["favicon.ico", "robots.txt", "offline.html"],
          // Manifest único: public/manifest.json (index.html é o único que o referencia).
          // Desligado aqui para não gerar /manifest.webmanifest divergente.
          manifest: false,
          workbox: {
            // O SW é gerado depois do envio ao Sentry: o mapa dele ficaria publicado.
            sourcemap: false,
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
            // F243: o precache e eager. Os chunks de biblioteca e de tela inteira sao
            // baixados no primeiro import() dinamico e ficam no CacheFirst de
            // /assets/ (runtimeCaching abaixo), entao nao precisam entrar na instalacao
            // do service worker — era ~6 MB por dispositivo a cada troca de versao.
            globIgnores: [
              "**/assets/html2canvas*",
              "**/assets/index.es*",
              "**/assets/exceljs*",
              "**/assets/jspdf*",
              "**/assets/papaparse*",
              "**/assets/purify.es*",
              // recharts + d3 (nome dado pelo Rollup; `.size-limit.json` falha se ele mudar)
              "**/assets/generateCategoricalChart*",
              "**/assets/useScanner*",
            ],
            // Complemento do SW (fila offline + fallback /offline.html). O workbox
            // emite /sw.js; este arquivo entra por importScripts, que e como o
            // vite-plugin-pwa expoe codigo de service worker proprio.
            importScripts: ["sw-extra.js"],
            cleanupOutdatedCaches: true,
            clientsClaim: true,
            skipWaiting: false,
            navigateFallback: "/index.html",
            navigateFallbackDenylist: [/^\/~oauth/],
            runtimeCaching: [
              // HTML navegações — NetworkFirst (nunca cache-first).
              {
                urlPattern: ({ request }) => request.mode === "navigate",
                handler: "NetworkFirst",
                options: {
                  cacheName: "html-nav",
                  networkTimeoutSeconds: 3,
                  expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 },
                },
              },
              // Assets hasheados (built) — CacheFirst.
              {
                urlPattern: ({ url, sameOrigin }) =>
                  sameOrigin && /\/assets\/.+\.(js|css|woff2|png|jpg|svg)$/.test(url.pathname),
                handler: "CacheFirst",
                options: {
                  cacheName: "static-assets",
                  expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
                },
              },
              {
                urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
                handler: "NetworkFirst",
                options: {
                  cacheName: "supabase-cache",
                  networkTimeoutSeconds: 5,
                  expiration: {
                    maxEntries: 100,
                    maxAgeSeconds: 60 * 60 * 24,
                  },
                },
              },
            ],
          },
        }),
    ].filter(Boolean) as PluginOption[],
    resolve: {
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-router",
        "react-router-dom",
      ],
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-router-dom",
        "react-router",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "lucide-react",
        "clsx",
        "tailwind-merge",
      ],
    },
    build: {
      target: "es2020",
      modulePreload: {
        polyfill: false, // Modern browsers support modulepreload natively
      },
      cssCodeSplit: true,
      // 'hidden' gera sourcemaps para upload ao Sentry mas não referencia no bundle.
      // Sem o plugin não há envio, e mapa gerado só publicaria o código-fonte.
      sourcemap: (sentryPlugin ? "hidden" : false) as "hidden" | false,
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
          pure_funcs: ["console.log", "console.debug", "console.info"],
          passes: 2,
        },
        mangle: { safari10: true },
      },
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          // O entry tem nome proprio: `assets/index-*.js` tambem casa chunks
          // compartilhados que so paginas lazy puxam (ex.: @tanstack/virtual-core),
          // e o orcamento em `.size-limit.json` deve medir o payload inicial — nao eles.
          entryFileNames: "assets/entry-[hash].js",
          manualChunks(id: string) {
            // Only split heavy, side-effect-free optional libs into their own
            // chunks. Everything else (React, Radix, Lucide, Supabase, Router)
            // stays in the default vendor chunk so Rollup controls evaluation
            // order and avoids circular cross-chunk imports that produced the
            // "Cannot read properties of undefined (reading 'forwardRef')"
            // crash in production.
            // recharts fica fora de proposito: um chunk manual leva junto as
            // dependencias dele (ReactDOM, scheduler, clsx), o entry passa a
            // importa-lo estaticamente e todo o recharts entra na primeira carga.
            if (id.includes("node_modules")) {
              if (id.includes("framer-motion")) return "vendor-motion";
              // jspdf/exceljs/papaparse are all consumed via dynamic import().
              // Let Rollup auto-code-split so each ends up in its own async chunk
              // that's only fetched when the feature is used.
            }
          },
        },
      },
    },
  };
  return config;
});
