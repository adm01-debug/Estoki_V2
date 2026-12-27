-- O QUE VAI CHEGAR: compras recebidas do Supply que nao viraram lote.
--
-- Quando falta algo no cadastro (o SKU, por exemplo), a `compra.emitida` fica guardada com o motivo e nenhum lote
-- nasce. Isso so aparecia no painel de eventos do administrador; quem espera a mercadoria nao ficava sabendo.
--
-- `compras_sem_lote()` so le: numero, fornecedor, motivo e quando chegou, para supervisor e administrador da
-- unidade que recebe as compras. Motivo que nao foi escrito pela regra da compra sai vazio, e a tela diz para
-- chamar o administrador. Eventos de sonda (origem diferente do Supply) ficam fora.
--
-- Nao cria tabela, nao muda dado. Volta: drop function public.compras_sem_lote();
set local lock_timeout = '5s';

create or replace function public.compras_sem_lote()
returns table (evento_id uuid, numero text, fornecedor text, motivo text, recebido_em timestamptz)
language sql
stable
security definer
set search_path = ''
as $fn$
  select i.evento_id,
         nullif(btrim(i.dados ->> 'numero'), ''),
         coalesce(case when jsonb_typeof(i.dados -> 'fornecedor_nome') = 'string' then i.dados ->> 'fornecedor_nome' end,
                  case when jsonb_typeof(i.dados -> 'fornecedor') = 'string' then i.dados ->> 'fornecedor' end),
         case when e.erro like 'OC %' or e.erro like 'compra.emitida %' then e.erro end,
         i.recebido_em
    from public.evento_inbox i
    join public.evento_inbox_erros e on e.evento_id = i.evento_id
   where i.tipo = 'compra.emitida'
     and i.processado_em is null
     and e.resolvido_em is null
     and i.origem in ('supply', 'promo_supply')
     and public.effective_tenant_id() = public.default_tenant_id()
     and (public.has_role((select auth.uid()), 'admin'::public.app_role)
          or public.has_role((select auth.uid()), 'supervisor'::public.app_role))
   order by i.recebido_em desc
   limit 100;
$fn$;
comment on function public.compras_sem_lote() is
  'Compras do Supply que nao viraram lote, com o motivo. So leitura, para supervisor e administrador.';
revoke all on function public.compras_sem_lote() from public, anon;
grant execute on function public.compras_sem_lote() to authenticated;
