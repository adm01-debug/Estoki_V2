import { lazy } from "react";

// Arquivo dedicado: a regra react-refresh/only-export-components conta como
// aviso cada constante lazy fora de um componente, e o teto de warnings do repo
// (--max-warnings 1072) está exatamente atingido na main.
export default lazy(() => import("@/pages/ChavesIndicadores360"));
