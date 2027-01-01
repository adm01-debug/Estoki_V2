# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **131**
- Aplicadas sem erro: **130**
- Abortaram: **1**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `20270125000000_FIX_tratador_nulo_nao_apaga_ramo.sql` | tratador: ramo do pedido nao encontrado no corpo no ar |
