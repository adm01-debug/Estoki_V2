# Auditoria de Dependências

- Pacotes analisados: **1050**
- Escopo: **produção + dev** · nível de bloqueio: **high**
- Achados: info=0 · low=0 · moderate=0 · high=1 · critical=0
- Bloqueantes: **1** · aceitos em allowlist: **0**

| Pacote | Sev | Escopo | Instalado | Faixa vulnerável | Achado | Status |
|---|---|---|---|---|---|---|
| `plist` | high | dev | `3.1.1` | `<5.0.1` | [plist has uncontrolled recursion in its binary property-list parser](https://github.com/advisories/GHSA-rwwr-mcmf-whxp) | ❌ bloqueante |
