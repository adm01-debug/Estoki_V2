import { describe, expect, it } from "vitest";
import { ACOES_AUDITORIA, ENTIDADES_AUDITORIA, filtroBuscaAuditoria } from "@/lib/auditoriaFiltros";
import en from "@/i18n/locales/en.json";
import es from "@/i18n/locales/es.json";
import pt from "@/i18n/locales/pt-BR.json";

describe("filtroBuscaAuditoria", () => {
  it("procura o começo do e-mail, da entidade e do ID", () => {
    expect(filtroBuscaAuditoria(" produtos ")).toBe(
      'user_email.ilike."produtos%",entity_type.ilike."produtos%",entity_id.ilike."produtos%"'
    );
  });

  it("não filtra com a busca vazia", () => {
    expect(filtroBuscaAuditoria("  ")).toBeUndefined();
    expect(filtroBuscaAuditoria(undefined)).toBeUndefined();
  });

  it("não deixa o texto digitado fechar o valor e virar outro filtro", () => {
    expect(filtroBuscaAuditoria('x",id.gt."0')).toBe(
      'user_email.ilike."x,id.gt.0%",entity_type.ilike."x,id.gt.0%",entity_id.ilike."x,id.gt.0%"'
    );
  });
});

describe("opções dos filtros", () => {
  it.each([
    ["pt-BR", pt],
    ["en", en],
    ["es", es],
  ])("têm nome em %s", (_idioma, textos) => {
    const { acoes, entidades } = textos.auditoriaFiltros;
    expect(Object.keys(acoes).sort()).toEqual([...ACOES_AUDITORIA].sort());
    expect(Object.keys(entidades).sort()).toEqual([...ENTIDADES_AUDITORIA].sort());
  });
});
