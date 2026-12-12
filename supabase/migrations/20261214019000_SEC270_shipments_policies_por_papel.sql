-- SEC270 (achado F549): 20261121201000 concedeu SELECT, INSERT, UPDATE, DELETE em public.shipments
-- a authenticated, mas criou policy so para tres verbos. Com RLS ligada, DELETE ficou sem policy:
-- o privilegio virou letra morta e qualquer rotina de limpeza de rastreio falharia.
-- O lado aberto era WITH CHECK (true); 20261207160000 (F711) ja trocou por predicado de tenant,
-- entao o que resta aqui e o DELETE ausente e a restricao por papel nos dois verbos de escrita.
-- A RESTRICTIVE tenant_isolation continua valendo e nao e tocada. SELECT fica como esta.
--
-- Nenhum consumidor no frontend escreve em shipments; carrier-track, carrier-label, create-shipment,
-- shipping-label, shipping-manifest, carrier-webhooks, label-print e reports chamam por edge function.

do $mig$
begin
  if to_regclass('public.shipments') is null then
    raise notice 'public.shipments ausente: nada a fazer';
    return;
  end if;

  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'shipments' and policyname = 'shipments_insert_tenant') then
    drop policy shipments_insert_tenant on public.shipments;
  end if;
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'shipments' and policyname = 'shipments_update_tenant') then
    drop policy shipments_update_tenant on public.shipments;
  end if;

  execute $pol$
    create policy shipments_insert_tenant on public.shipments
      for insert to authenticated
      with check (
        tenant_id = public.effective_tenant_id()
        and (public.has_role(auth.uid(), 'operador')
             or public.has_role(auth.uid(), 'supervisor')
             or public.has_role(auth.uid(), 'admin'))
      )
  $pol$;

  execute $pol$
    create policy shipments_update_tenant on public.shipments
      for update to authenticated
      using (
        tenant_id = public.effective_tenant_id()
        and (public.has_role(auth.uid(), 'operador')
             or public.has_role(auth.uid(), 'supervisor')
             or public.has_role(auth.uid(), 'admin'))
      )
      with check (
        tenant_id = public.effective_tenant_id()
        and (public.has_role(auth.uid(), 'operador')
             or public.has_role(auth.uid(), 'supervisor')
             or public.has_role(auth.uid(), 'admin'))
      )
  $pol$;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'shipments' and policyname = 'shipments_delete_admin') then
    execute $pol$
      create policy shipments_delete_admin on public.shipments
        for delete to authenticated
        using (public.has_role(auth.uid(), 'admin'))
    $pol$;
  end if;
end
$mig$;
