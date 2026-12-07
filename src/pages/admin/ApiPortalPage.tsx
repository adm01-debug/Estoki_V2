import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, BookOpen } from "lucide-react";
import openapiDoc from "@/contracts/openapi.json";

const SWAGGER_CSS = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css";
const SWAGGER_JS = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js";

const SPEC = openapiDoc as Record<string, unknown>;

export default function ApiPortalPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const specUrlRef = useRef<string | null>(null);
  // Sem isto, CDN bloqueado/offline deixava o card vazio sem nenhuma explicacao.
  const [erroCdn, setErroCdn] = useState(false);

  useEffect(() => {
    if (!document.querySelector(`link[href="${SWAGGER_CSS}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = SWAGGER_CSS;
      document.head.appendChild(link);
    }

    const boot = (specUrl: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      if (!w.SwaggerUIBundle || !containerRef.current) return;
      w.SwaggerUIBundle({
        url: specUrl,
        domNode: containerRef.current,
        deepLinking: true,
        docExpansion: "list",
        tryItOutEnabled: true,
        persistAuthorization: true,
      });
    };

    // O contrato vive no bundle (src/contracts), nao em public/: deixa de ser
    // baixavel por qualquer visitante e o Swagger le daqui como blob.
    const specUrl = URL.createObjectURL(
      new Blob([JSON.stringify(SPEC)], { type: "application/json" })
    );
    specUrlRef.current = specUrl;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).SwaggerUIBundle) {
      boot(specUrl);
      return () => URL.revokeObjectURL(specUrl);
    }

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SWAGGER_JS}"]`);
    if (existing) {
      existing.addEventListener("load", () => boot(specUrl));
      return () => URL.revokeObjectURL(specUrl);
    }
    const script = document.createElement("script");
    script.src = SWAGGER_JS;
    script.async = true;
    script.onload = () => boot(specUrl);
    script.onerror = () => setErroCdn(true);
    document.body.appendChild(script);
    return () => URL.revokeObjectURL(specUrl);
  }, []);

  /** Baixa o contrato que esta na tela (nao existe mais URL publica). */
  const baixar = () => {
    const blob = new Blob([JSON.stringify(SPEC, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "openapi.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto space-y-6 py-6">
      <Helmet>
        <title>Portal da API — ESTOKI WMS</title>
        <meta
          name="description"
          content="Documentação interativa (OpenAPI 3.1) das Edge Functions públicas do ESTOKI WMS."
        />
      </Helmet>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <BookOpen className="h-7 w-7 text-primary" />
            Portal da API
          </h1>
          <p className="mt-1 text-muted-foreground">
            Especificação OpenAPI 3.1 com try-it-out. Endpoints validados por Zod e protegidos por
            rate limit.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={baixar}>
            <Download className="mr-2 h-4 w-4" />
            openapi.json
          </Button>
          <Button variant="outline" asChild>
            <a
              href={`https://editor.swagger.io/`}
              target="_blank"
              rel="noreferrer"
              title="O contrato nao e mais publico: baixe o arquivo e abra no editor."
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Abrir no editor
            </a>
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Referência interativa</CardTitle>
        </CardHeader>
        <CardContent>
          {erroCdn ? (
            <div
              role="alert"
              className="rounded border border-destructive/40 bg-destructive/5 p-4 text-sm"
            >
              <p className="font-semibold">
                Não foi possível carregar o Swagger UI (CDN indisponível).
              </p>
              <p className="mt-1 text-muted-foreground">
                Use "openapi.json" acima para baixar o contrato e abri-lo no editor.
              </p>
            </div>
          ) : (
            <div ref={containerRef} className="swagger-ui-host rounded bg-background" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
