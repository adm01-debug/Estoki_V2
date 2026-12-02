import { describe, expect, it } from "vitest";
import { dividirCrumbs, montarCrumbs } from "@/lib/navigation/breadcrumbLabels";
import { ROTA_PAI_PADRAO, resolverDestinoVoltar } from "@/lib/navigation/parents";

const base = { rotuloDetalhes: "Detalhes", rotuloInicio: "Início" };

describe("montarCrumbs", () => {
  it("resolve rotulo de rota conhecida e nao deixa a atual como link", () => {
    const crumbs = montarCrumbs("/admin/usuarios", base);
    expect(crumbs.map((c) => c.label)).toEqual(["Início", "Administração", "Usuários"]);
    expect(crumbs[crumbs.length - 1].href).toBeUndefined();
    expect(crumbs[1].href).toBe("/admin");
  });

  it("mascara segmento identificador como Detalhes", () => {
    const crumbs = montarCrumbs("/recebimento/conferencia/6f1a2b3c4d5e6f7a8b9c0d1e", base);
    // "conferencia" nao tem entrada para o caminho acumulado
    // (/recebimento/conferencia), entao cai no proprio segmento — comportamento
    // de antes, preservado aqui de proposito.
    expect(crumbs.map((c) => c.label)).toEqual([
      "Início",
      "Recebimento",
      "conferencia",
      "Detalhes",
    ]);
  });

  it("titulo publicado pela tela vence o mapa e o mascaramento", () => {
    const crumbs = montarCrumbs("/recebimento/conferencia/6f1a2b3c4d5e6f7a8b9c0d1e", {
      ...base,
      titulosPublicados: { "/recebimento/conferencia/6f1a2b3c4d5e6f7a8b9c0d1e": "NF 12.345" },
    });
    expect(crumbs[crumbs.length - 1].label).toBe("NF 12.345");
  });
});

describe("dividirCrumbs", () => {
  const crumb = (label: string) => ({ label, href: `/${label}` });

  it("ate 4 crumbs mostra a trilha inteira", () => {
    const crumbs = [crumb("a"), crumb("b"), crumb("c"), { label: "d" }];
    expect(dividirCrumbs(crumbs)).toEqual({ visiveis: crumbs, ocultos: [] });
  });

  it("acima de 4 guarda o meio e mantem o primeiro e os dois ultimos", () => {
    const crumbs = [crumb("a"), crumb("b"), crumb("c"), crumb("d"), { label: "e" }];
    const { visiveis, ocultos } = dividirCrumbs(crumbs);
    expect(visiveis.map((c) => c.label)).toEqual(["a", "d", "e"]);
    expect(ocultos.map((c) => c.label)).toEqual(["b", "c"]);
  });
});

describe("resolverDestinoVoltar", () => {
  it("usa o pai declarado quando subir um segmento daria rota inexistente", () => {
    expect(resolverDestinoVoltar("/recebimento/conferencia/abc")).toEqual({
      caminho: "/recebimento",
      chaveRotulo: "navegacao.destinos.recebimento",
    });
    expect(resolverDestinoVoltar("/admin/usuarios").caminho).toBe(ROTA_PAI_PADRAO);
  });

  it("sobe um segmento nas rotas de detalhe e usa o fallback no topo", () => {
    expect(resolverDestinoVoltar("/triagem/42")).toEqual({
      caminho: "/triagem",
      chaveRotulo: "navegacao.destinos.triagem",
    });
    expect(resolverDestinoVoltar("/picking", "/estoque")).toEqual({
      caminho: "/estoque",
      chaveRotulo: "navegacao.destinos.estoque",
    });
  });

  it("caminho sem rotulo conhecido devolve chave nula", () => {
    expect(resolverDestinoVoltar("/kanban/x/y").chaveRotulo).toBeNull();
  });
});
