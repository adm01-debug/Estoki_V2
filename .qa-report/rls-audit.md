# RLS Audit

- Tabelas ativas em `public`: **93**
- Sem RLS habilitado: **0**
- Sem policy: **0**
- Policies sem cláusula `TO`: **150** (baseline 150)
- Policies de escrita sem `WITH CHECK`: **88** (baseline 88)

✅ Todas as tabelas públicas têm RLS habilitado e ao menos uma policy; sem regressão de `TO` nem de `WITH CHECK`.
