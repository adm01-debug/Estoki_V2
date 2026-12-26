# Realtime

## Publications

| publication | all tables | insert | update | delete | truncate |
|---|---|---|---|---|---|
| supabase_realtime | não | sim | sim | sim | sim |
| supabase_realtime_messages_publication | não | sim | não | não | não |

## Tabelas publicadas (Postgres Changes)

| publication | tabela | replica identity |
|---|---|---|
| supabase_realtime | public.alertas_historico | default |
| supabase_realtime | public.estoque_posicao | default |
| supabase_realtime | public.eventos_picking | default |
| supabase_realtime | public.eventos_triagem | default |
| supabase_realtime | public.lotes | default |
| supabase_realtime | public.metricas_operacionais | default |
| supabase_realtime | public.posicoes_estoque | default |
| supabase_realtime | public.rastreamento_historico | default |
| supabase_realtime | public.romaneio_itens | default |
| supabase_realtime | public.romaneios | default |
| supabase_realtime | public.tarefas | default |
| supabase_realtime_messages_publication | realtime.messages |  |

## Broadcast / Presence (policies em realtime.messages)

_nenhum_
