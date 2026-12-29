# Volta das migrations

Um arquivo por migration que mexe no banco. O nome repete o da migration e termina em `.volta.sql`:

```
supabase/migrations/20270108000000_E315_porta_indicadores_360_estoki.sql
supabase/rollbacks/20270108000000_E315_porta_indicadores_360_estoki.volta.sql
```

Regras, que seguem o que a coordenacao ja pratica:

- **A volta roda quantas vezes quiser.** Idempotente, como a ida. Nada de `drop` sem `if exists`.
- **Nada de dado de negocio e apagado.** Volta de coluna nova: limpa o que a rotina gravou, nao apaga a
  coluna. Volta de funcao: devolve o corpo anterior, integro. Volta de tabela nova: so apaga se a tabela
  nasceu naquela entrega e ninguem escreveu nela em producao.
- **A volta e ensaiada junto da ida**, no Postgres descartavel: aplica, aplica de novo, volta, volta de
  novo, aplica de novo. O resultado do ensaio vai no corpo da PR e no `MARCA?`.
- **O que a volta nao resolve em SQL** (publicar funcao de volta, desligar um destino) fica escrito no
  cabecalho do arquivo, com o comando exato.

A pasta nasceu em 29/12/2026, a pedido do coordenador, para que a ida e a volta de cada entrega com banco
morem no mesmo repositorio e sobrevivam a qualquer sessao de agente.
