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
  // A framer-motion REAL é obrigatória: o `AnimatePresence` é quem mantém o card
  // montado durante o `exit` (o teste "etapa 50" do módulo de Tarefas existe
  // exatamente para pinar isso). Trocar `motion.div` por `div` puro faz o card
  // sumir no rerender, e a garantia some. O que precisa de ajuste é só o
  // `animate`: o módulo faz `void controles.then(...)` (TasksKpiStrip) para
  // fechar a contagem no valor exato.
  const real = await import("framer-motion");
  const animate = ((...args: Parameters<typeof real.animate>) => {
    const controle = real.animate(...(args as [never]));
    const primeiro = ((Array.isArray(controle) ? controle[0] : controle) ?? {}) as any;
    if (typeof primeiro.then !== "function") {
      primeiro.then = () => Promise.resolve();
    }
    return controle;
  }) as typeof real.animate;
  return { ...real, animate };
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
