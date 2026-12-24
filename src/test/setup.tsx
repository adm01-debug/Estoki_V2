import "@testing-library/jest-dom";
import { expect, vi } from "vitest";
import type { ReactNode } from "react";
// Matcher de acessibilidade do axe, exigido pelos testes do módulo de tarefas
// (src/vendor/promo-tarefas): `expect(await axe(container)).toHaveNoViolations()`.
import { toHaveNoViolations } from "vitest-axe/dist/matchers";

expect.extend({ toHaveNoViolations });

type ChildrenOnlyProps = { children?: ReactNode };

// Mock framer-motion to avoid issues with animations in tests.
// Proxy em vez de lista de tags: o mock cobria so `motion.div`, e qualquer
// outro uso vinha `undefined` no teste. Hoje o app usa tambem motion.button,
// motion.p, motion.span, motion.section e `motion.create(Link)` (sidebar) —
// com a lista fixa, o teste quebrava em "motion.create is not a function".
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  type QualquerProps = Record<string, unknown> & { children?: ReactNode };

  // Props que so a framer-motion entende; repassadas ao DOM virariam aviso do
  // React ("Invalid value for prop"), entao somem no passthrough.
  const PROPS_DE_ANIMACAO = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "variants",
    "whileHover",
    "whileTap",
    "whileFocus",
    "whileInView",
    "whileDrag",
    "viewport",
    "layout",
    "layoutId",
    "drag",
    "dragConstraints",
    "dragElastic",
    "onDragEnd",
    "custom",
  ]);

  const passthrough = (tipo: unknown) => {
    const Componente = ({ children, ...props }: QualquerProps) => {
      const limpas: Record<string, unknown> = {};
      for (const [chave, valor] of Object.entries(props)) {
        if (!PROPS_DE_ANIMACAO.has(chave)) limpas[chave] = valor;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return createElement(tipo as any, limpas, children);
    };
    Componente.displayName = `motion.${typeof tipo === "string" ? tipo : "create"}`;
    return Componente;
  };

  const cache = new Map<string, unknown>();
  const motion = new Proxy(
    {},
    {
      get: (_alvo, prop: string) => {
        if (prop === "create") return (componente: unknown) => passthrough(componente);
        if (!cache.has(prop)) cache.set(prop, passthrough(prop));
        return cache.get(prop);
      },
    }
  );

  return {
    motion,
    AnimatePresence: ({ children }: ChildrenOnlyProps) => <>{children}</>,
    // O módulo de tarefas (src/vendor/promo-tarefas) chama `useReducedMotion`
    // direto; sem o export, o mock derrubava o TasksModule inteiro.
    useReducedMotion: () => false,
    LayoutGroup: ({ children }: ChildrenOnlyProps) => <>{children}</>,
    // O kit faz `void controles.then(...)` para fechar a contagem no valor
    // exato (TasksKpiStrip), então o retorno precisa ser thenable, não só
    // { start, stop } como no framer real.
    animate: () => Object.assign(Promise.resolve(), { stop: () => {} }),
  };
});

// Mock browser APIs not available in JSDOM
// ProseMirror/Tiptap chama Range/Text.getClientRects ao rolar o editor;
// jsdom implementa a funcao so em Element, e sem o stub o Vitest aborta com
// "unhandled error" (target.getClientRects is not a function) mesmo com todos
// os testes verdes (erro intermitente, depende do scroll da selecao).
const rectStub = () => ({
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: 0,
  height: 0,
  x: 0,
  y: 0,
  toJSON: () => ({}),
});
for (const proto of [window.Range?.prototype, window.Text?.prototype] as any[]) {
  if (proto && typeof proto.getClientRects !== "function") {
    Object.defineProperty(proto, "getClientRects", {
      writable: true,
      value: vi.fn(() => []),
    });
  }
  if (proto && typeof proto.getBoundingClientRect !== "function") {
    Object.defineProperty(proto, "getBoundingClientRect", {
      writable: true,
      value: vi.fn(rectStub),
    });
  }
}

// O jsdom não traz ResizeObserver, e o cmd/cmdk (combobox de contato do módulo
// de tarefas) mede o item selecionado por ele. A mesma classe para window e
// globalThis; `configurable` permite os testes que instalam o próprio stub.
class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
for (const alvo of [window, globalThis] as unknown as Array<Record<string, unknown>>) {
  Object.defineProperty(alvo, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: MockResizeObserver,
  });
}

// O framer-motion guarda o resultado de `matchMedia` e compara por IDENTIDADE
// para saber se a media query mudou; um objeto novo a cada chamada faz ele
// reiniciar a animação (e o item sumia no meio da saída). Por isso: um objeto
// só por query.
const mediaQueries = new Map<string, ReturnType<typeof criarMediaQuery>>();
function criarMediaQuery(query: string) {
  return {
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
}
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn((query: string) => {
    const existente = mediaQueries.get(query);
    if (existente) return existente;
    const criada = criarMediaQuery(query);
    mediaQueries.set(query, criada);
    return criada;
  }),
});
