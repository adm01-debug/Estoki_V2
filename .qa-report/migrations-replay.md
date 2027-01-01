# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **131**
- Aplicadas sem erro: **129**
- Abortaram: **2**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `00000000000000_baseline_public.sql` | relation "products" already exists |
| `20270125000000_FIX_tratador_nulo_nao_apaga_ramo.sql` | tratador: ramo do pedido nao encontrado no corpo no ar |
