import { describe, it, expect } from "vitest";
import { parseMarkdown } from "../MarkdownEditor";

// F362: o editor reimplementava a sanitiza??o inline em vez de usar
// src/lib/sanitize.ts, que existia com DOMPurify e sem nenhum importador.
describe("MarkdownEditor.parseMarkdown", () => {
  it("converte markdown b?sico em html permitido", () => {
    const html = parseMarkdown("# Titulo\n**forte**");
    expect(html).toContain("<h1>Titulo</h1>");
    expect(html).toContain("<strong>forte</strong>");
  });

  it("remove script e atributos de evento mesmo antes da sanitiza??o", () => {
    const html = parseMarkdown('texto <script>alert(1)</script><img src=x onerror="alert(2)">');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("<img");
  });
});
