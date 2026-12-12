-- F720: inspecao rejeitada nao marcava o lote quando o inspetor e operador.
--
-- useQualityControl.ts grava a inspecao e, se `rejeitado`, faz `update lotes set status =
-- 'divergencia'` pelo navegador. Medido em producao 07/12/2026 como operador: o insert da
-- inspecao passa (policy "Usuarios inserem inspecoes proprias") e o update do lote afeta 0
-- linhas, em silencio (lotes so aceita UPDATE de admin/supervisor). O lote reprovado seguia
-- liberado para uso.
--
-- Passa a ser do banco, para qualquer chamador: gatilho AFTER INSERT em inspecoes_qualidade.
-- SECURITY DEFINER (o operador nao tem UPDATE em lotes), nao chamavel direto (retorna trigger).
-- Idempotente com o update que o navegador ainda faz para admin/supervisor.

create or replace function public.marcar_lote_inspecao_rejeitada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.resultado = 'rejeitado' and new.lote_id is not null then
    update public.lotes
       set status = 'divergencia'
     where id = new.lote_id
       and status is distinct from 'divergencia';
  end if;
  return null;
end;
$$;

revoke all on function public.marcar_lote_inspecao_rejeitada() from public, anon, authenticated;

drop trigger if exists trg_inspecao_rejeitada_marca_lote on public.inspecoes_qualidade;
create trigger trg_inspecao_rejeitada_marca_lote
  after insert on public.inspecoes_qualidade
  for each row execute function public.marcar_lote_inspecao_rejeitada();
