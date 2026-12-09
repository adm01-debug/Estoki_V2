import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import ptBR from "./locales/pt-BR.json";

// pt-BR fica no bundle inicial: e o idioma padrao e o `fallbackLng`, entao precisa existir
// antes do primeiro paint (senao a tela abre com chave crua). en e es entram por `import()`
// no primeiro uso ? os tres JSONs somavam ~20 kB gzip no entry e estouravam o orcamento
// do `.size-limit.json` sem que o usuario pt-BR jamais usasse dois deles.
const bundlesDiferidos: Record<string, () => Promise<{ default: Record<string, unknown> }>> = {
  en: () => import("./locales/en.json"),
  es: () => import("./locales/es.json"),
};

export const supportedLanguages = [
  { code: "pt-BR", label: "Português", flag: "🇧🇷" },
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
] as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      "pt-BR": { translation: ptBR },
    },
    fallbackLng: "pt-BR",
    supportedLngs: supportedLanguages.map((l) => l.code),
    load: "currentOnly",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "i18nextLng",
    },
  });

function syncDocumentLanguage(language: string) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
  }
}

export async function carregarBundleDiferido(language: string) {
  const carregar = bundlesDiferidos[language];
  if (!carregar || i18n.hasResourceBundle(language, "translation")) return;
  const modulo = await carregar();
  i18n.addResourceBundle(language, "translation", modulo.default, true, true);
  // `addResourceBundle` emite "added", mas o react-i18next so re-renderiza em
  // "languageChanged" (bindI18n padrao). Sem este emit, quem abre em en/es continua
  // lendo pt-BR ate o proximo re-render por outro motivo.
  i18n.emit("languageChanged", language);
}

i18n.on("languageChanged", (language: string) => {
  syncDocumentLanguage(language);
  void carregarBundleDiferido(language);
});
syncDocumentLanguage(i18n.language);
void carregarBundleDiferido(i18n.language);

export default i18n;
