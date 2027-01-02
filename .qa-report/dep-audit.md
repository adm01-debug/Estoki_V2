# Auditoria de Dependências

- Pacotes analisados: **1000**
- Escopo: **produção + dev** · nível de bloqueio: **high**
- Achados: info=0 · low=1 · moderate=1 · high=0 · critical=0
- Bloqueantes: **0** · aceitos em allowlist: **0**

| Pacote | Sev | Escopo | Instalado | Faixa vulnerável | Achado | Status |
|---|---|---|---|---|---|---|
| `glob` | moderate | prod | `14.0.9` | `>=10.4.0 <=15.0.4` | [Glob: includeChildMatches:false ignore pattern built from unescaped directory na](https://github.com/advisories/GHSA-ph72-6qx5-m2gq) | informativo |
| `glob` | low | prod | `14.0.9` | `>=9.2.0 <15.0.14` | [Glob: Bypass of childrenIgnored() in GlobWalker.#step() and Processor.processPat](https://github.com/advisories/GHSA-w4g8-mp59-hhc3) | informativo |
