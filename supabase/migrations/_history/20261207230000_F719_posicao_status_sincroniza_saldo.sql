-- F719: o mapa de ocupacao mostrava 76 posicoes cheias quando so 3 tem produto.
--
-- Medido em producao 07/12/2026: posicoes_estoque.status = ocupado em 76 de 164, mas apenas
-- 3 tem linha com saldo em estoque_posicao (73 'ocupado' sem nenhuma linha, todas com
-- updated_at do seed de 22/11 e nunca tocadas). A tela de armazenagem (usePutaway.ts) escreve
-- direto em estoque_posicao e nunca atualiza o status da posicao; so a RPC move_stock fazia.
-- Consequencia: ocupacao falsa no dashboard/Estoque/Ocupacao Visual e 73 enderecos vazios fora
-- da sugestao de enderecamento (que so considera status = 'livre').
--
-- Correcao na raiz, independente de quem escreve (tela, edge, RPC): gatilho em
-- estoque_posicao que recalcula o status das posicoes afetadas. So mexe em livre/ocupado
-- (reservado e bloqueado sao decisao humana e ficam como estao). SECURITY DEFINER porque o
-- operador nao tem UPDATE em posicoes_estoque (policy so admin/supervisor); o gatilho nao e
-- chamavel diretamente (retorna trigger). Cada mudanca de status continua sendo registrada em
-- posicao_status_log por tr_log_posicao_status.
--
-- Depois, uma correcao unica: posicoes 'ocupado' sem saldo positivo voltam para 'livre'.

create or replace function public.sync_posicao_status_por_saldo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pos uuid;
  v_novo public.status_posicao;
begin
  for v_pos in
    select distinct x
      from unnest(array[
        case when tg_op <> 'INSERT' then old.posicao_id end,
        case when tg_op <> 'DELETE' then new.posicao_id end
      ]) as x
     where x is not null
  loop
    v_novo := case
      when exists (
        select 1 from public.estoque_posicao e
         where e.posicao_id = v_pos and e.quantidade > 0
      ) then 'ocupado'::public.status_posicao
      else 'livre'::public.status_posicao
    end;

    update public.posicoes_estoque p
       set status = v_novo
     where p.id = v_pos
       and p.status in ('livre', 'ocupado')
       and p.status is distinct from v_novo;
  end loop;
  return null;
end;
$$;

revoke all on function public.sync_posicao_status_por_saldo() from public, anon, authenticated;

drop trigger if exists trg_sync_posicao_status_por_saldo on public.estoque_posicao;
create trigger trg_sync_posicao_status_por_saldo
  after insert or delete or update of posicao_id, quantidade on public.estoque_posicao
  for each row execute function public.sync_posicao_status_por_saldo();

-- Correcao unica dos dados existentes (73 posicoes 'ocupado' sem saldo).
update public.posicoes_estoque p
   set status = 'livre'
 where p.status = 'ocupado'
   and not exists (
     select 1 from public.estoque_posicao e
      where e.posicao_id = p.id and e.quantidade > 0
   );

-- E o inverso: posicao 'livre' que tem saldo positivo passa a 'ocupado'.
update public.posicoes_estoque p
   set status = 'ocupado'
 where p.status = 'livre'
   and exists (
     select 1 from public.estoque_posicao e
      where e.posicao_id = p.id and e.quantidade > 0
   );
