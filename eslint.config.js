import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import updateDeleteExigeSelect from "./eslint-rules/update-delete-exige-select.js";

export default tseslint.config(
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      "build/**",
      "coverage/**",
      "**/*.min.js",
      "public/**",
      ".vercel/**",
      // Worktrees de agente dentro do checkout: sem isto o teto de warnings do `lint` estoura.
      ".claude/worktrees/**",
      "supabase/functions/**",
      // Cópia versionada de adm01-debug/promo-tarefas (ver .promo-tarefas.lock).
      // Lint dela é no repositório de origem; aqui o que vale é a checagem de
      // hash em scripts/check-promo-tarefas.mjs.
      "src/vendor/promo-tarefas/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // featureRoutes.tsx exporta o fragmento de rotas (JSX de modulo), nao um
    // componente: cada entrada nova aqui dispara react-refresh/only-export-components
    // sem existir HMR a proteger. Os 29 avisos que ja estavam no arquivo seguem
    // contando dentro do teto; esta excecao so impede que um arquivo novo quebre a CI.
    files: ["src/routes/featureRoutes.tsx"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  {
    // E-111: cadeia de UPDATE/DELETE no Supabase precisa de .select() para saber
    // se alguma linha foi afetada. Regra local em eslint-rules/.
    files: ["src/**/*.{ts,tsx}"],
    plugins: { local: { rules: { "update-delete-exige-select": updateDeleteExigeSelect } } },
    rules: {
      "local/update-delete-exige-select": "warn",
    },
  },
  {
    // U-162: rota interna com <a href="/..."> recarrega o SPA inteiro (perde
    // estado, refaz o bundle). Dentro do app, navegacao e <Link to>.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='href'] > Literal[value=/^\\//]",
          message:
            'Rota interna: use <Link to="/rota"> do react-router em vez de <a href="/rota">.',
        },
      ],
      "no-restricted-globals": [
        "error",
        {
          name: "confirm",
          message:
            "Use ConfirmDialog (src/components/ui/confirm-dialog.tsx), nao confirm() nativo.",
        },
      ],
    },
  },
  {
    // Scripts CLI Node (ESM) e testes E2E Playwright rodam em Node,
    // não no browser — habilita globais Node e desabila regras React.
    files: ["scripts/**/*.{js,mjs,cjs}", "tests/**/*.{ts,tsx}"],
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      "no-undef": "off",
      "react-hooks/rules-of-hooks": "off",
      "@typescript-eslint/no-require-imports": "off",
    },
  }
);
