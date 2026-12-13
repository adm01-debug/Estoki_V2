# Auditoria de Dependências

- Pacotes analisados: **1065**
- Escopo: **produção + dev** · nível de bloqueio: **high**
- Achados: info=0 · low=0 · moderate=1 · high=1 · critical=0
- Bloqueantes: **0** · aceitos em allowlist: **2**

| Pacote | Sev | Escopo | Instalado | Faixa vulnerável | Achado | Status |
|---|---|---|---|---|---|---|
| `unzipper` | high | prod | `0.10.14` | `<=0.12.4` | [unzipper: Zip Slip Arbitrary File Write via Sibling-Prefix Path Validation Bypas](https://github.com/advisories/GHSA-2756-j7rr-9464) | aceito |
| `glob` | moderate | prod | `7.2.3` | `<=14.0.5` | [Glob: Absolute `ignore` pattern silently bypassed when `root`/`cwd` path contain](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | aceito |
