# Branches de resgate absorvidas — 28/12/2026

Prova por conteudo (nao por nome de branch): cada linha mostra o SHA da branch e onde o
conteudo dela vive na `main`.

| Branch | SHA | Onde o conteudo esta na main |
|---|---|---|
| `claude/fix-mestres-sync-tenant-261217-0900` | `b1e3bde7007c0d4b36a6f756294006a58f055de2` | supabase/functions/mestres-sync/index.ts identico a main (diff vazio); a _ordem.md da branch era desatualizada e a main ficou com a versao medida |
| `claude/docs-vereditos-b1-261224-1442` | `c4ca66837e6de6849d526a011436fd8bbe15f30a` | docs/qa/19-VEREDITOS-B1-261224.md e docs/estado/auditoria-planejado-vs-implementado-261205/B1-plano190.md na main |
| `claude/fix-replay-ghcr-261216-2200` | `8855301560fc611069e60d98efa16787f50f1e74` | qa.yml ja usa mirror.gcr.io/library/postgres:17-alpine na main (#1249) |
| `claude/chore-orfaos-picking-261224-1520` | `f74e13a74235a8cd966e5b3fb2b9fdbb6766a556` | a branch so remove PickList.tsx e usePickingOptimization.ts; ambos ausentes da main |
| `claude/feat-contract-tests-webhooks-261214-1719` | `eb76e3c1e7c900e2566da81fd216a74315170f30` | os 10 contract_test.ts presentes na main; os 4 da branch tem blob identico |
