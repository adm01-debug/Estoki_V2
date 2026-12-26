# ADR 0004: Onde nasce uma tela nova

## Status

Aceito (26/12/2026)

## Contexto

Convivem dois lugares para telas: `src/pages/` (legado, plano ou por subpasta) e
`src/features/<dominio>/pages/`. Sem regra, cada tela nova podia nascer em qualquer um.

Medido em 26/12/2026 sobre a `main` (`579a16412`):

| Medida                                                            | `src/pages/` | `src/features/*/pages/` |
| ----------------------------------------------------------------- | -----------: | ----------------------: |
| Arquivos `.tsx` (sem `__tests__`)                                 |           92 |                      18 |
| Carregados direto por `import()` em `src/routes/` e `src/App.tsx` |           80 |                      17 |

- Em `src/pages/`: 44 arquivos na raiz e 48 em 13 subpastas. Dos 12 que nenhuma rota carrega, 11 são
  subcomponentes e 1 (`Movimentacao.tsx`) não é importado por ninguém.
- `src/pages/DashboardOperacional.tsx` é só um reexport de
  `src/features/analytics/pages/OperationalMonitorPage.tsx`, a 18ª tela de `features`.
- `src/features/` tem 9 módulos; 8 têm `pages/` (`shipping` não tem).

Como reproduzir:

```bash
find src/pages -name '*.tsx' -not -path '*/__tests__/*' | wc -l
find src/features -path '*/pages/*' -name '*.tsx' -not -path '*/__tests__/*' | wc -l
grep -rhoE "import\(['\"](@|\.)/pages[^'\"]*['\"]\)" src/routes src/App.tsx | wc -l
grep -rhoE "import\(['\"](@|\.)/features[^'\"]*['\"]\)" src/routes src/App.tsx | wc -l
```

## Decisões

1. **Tela nova nasce em `src/features/<dominio>/pages/`.** Se o domínio ainda não tem módulo, ele é
   criado em `src/features/`.
2. **Tela existente só migra quando for tocada.** Não há migração em lote: a mudança de pasta acompanha
   uma alteração que já ia mexer na tela.

## Consequências

- Os dois esquemas convivem por tempo indeterminado. Antes de editar uma tela, confirme qual arquivo a
  rota carrega.
- Migrar uma tela inclui atualizar o `import()` da rota (e o `src/lib/prefetch.ts`, se a tela estiver
  lá), sem mudar a URL.
