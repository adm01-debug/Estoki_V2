import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

type Ouvinte = (evento: unknown) => void;
const ouvintes = new Map<string, Ouvinte>();
const guardado = new Map<string, Response>();
const rede = vi.fn();

const chave = (r: Request | string) =>
  new URL(typeof r === "string" ? r : r.url, "https://app.teste").pathname;

async function pedir(caminho: string, mode: string): Promise<string> {
  let resposta: Promise<Response> | undefined;
  ouvintes.get("fetch")?.({
    request: { method: "GET", mode, url: `https://app.teste${caminho}` },
    respondWith: (r: Promise<Response>) => {
      resposta = r;
    },
  });
  return (await resposta)?.text() ?? "";
}

describe("serviceWorker: cache de páginas", () => {
  beforeAll(async () => {
    vi.spyOn(self, "addEventListener").mockImplementation((tipo, fn) => {
      ouvintes.set(tipo, fn as Ouvinte);
    });
    vi.stubGlobal("fetch", rede);
    vi.stubGlobal("caches", {
      match: async (r: Request | string) => guardado.get(chave(r))?.clone(),
      open: async () => ({
        put: async (r: Request, res: Response) => {
          guardado.set(chave(r), res);
        },
      }),
    });
    await import("@/lib/serviceWorker");
  });

  beforeEach(() => {
    guardado.clear();
    rede.mockReset();
    guardado.set("/auth", new Response("versao antiga"));
  });

  it("página aberta direto vem da rede, mesmo com cópia antiga no cache", async () => {
    rede.mockResolvedValue(new Response("versao nova"));
    expect(await pedir("/auth", "navigate")).toBe("versao nova");
  });

  it("sem rede, a página vem do cache", async () => {
    rede.mockRejectedValue(new TypeError("offline"));
    expect(await pedir("/auth", "navigate")).toBe("versao antiga");
  });

  it("sem rede e sem cópia, mostra a página offline", async () => {
    guardado.set("/offline.html", new Response("pagina offline"));
    rede.mockRejectedValue(new TypeError("offline"));
    expect(await pedir("/picking", "navigate")).toBe("pagina offline");
  });
});
