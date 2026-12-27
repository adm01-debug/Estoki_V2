import { AnimatePresence } from "framer-motion";
import type { ReactNode } from "react";
import { PageTransition } from "./PageTransition";

interface Props {
  /** `key` do AnimatePresence: a rota atual. Troca de rota dispara o `exit`. */
  rota: string;
  children: ReactNode;
}

/**
 * F424: `framer-motion` sai do caminho crítico.
 *
 * `AnimatePresence` + `PageTransition` custam ~142 KB de JS. Como `AppLayout`
 * é o layout de todas as rotas autenticadas, o import estático fazia o app
 * baixar motion antes de pintar a primeira tela — inclusive no login, que não
 * tem transição. Este arquivo só é importado por `lazy()`, então o download
 * acontece depois do primeiro render.
 *
 * Sem motion, a navegação continua funcionando: o `children` aparece direto,
 * só sem a animação. Nada de lógica depende dele.
 */
export function PageTransitionAnimada({ rota, children }: Props) {
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={rota}>{children}</PageTransition>
    </AnimatePresence>
  );
}

export default PageTransitionAnimada;
