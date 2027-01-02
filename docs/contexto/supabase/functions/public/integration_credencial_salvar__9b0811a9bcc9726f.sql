CREATE OR REPLACE FUNCTION public.integration_credencial_salvar(p_configuracao_id uuid, p_segredo text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_chave text := (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'integration_secret_key');
  v_tenant uuid;
  v_sufixo text;
begin
  if v_chave is null or length(v_chave) < 32 then
    raise exception 'chave_de_cifra_ausente: falta integration_secret_key no Vault (>= 32 caracteres)'
      using errcode = '22023';
  end if;
  if p_segredo is null or btrim(p_segredo) = '' then
    raise exception 'segredo_vazio' using errcode = '22023';
  end if;

  select c.tenant_id into v_tenant
    from public.integration_configuracoes c
   where c.id = p_configuracao_id;
  if v_tenant is null then
    raise exception 'configuracao_nao_encontrada' using errcode = 'P0002';
  end if;

  -- Com menos de 12 caracteres, mostrar 4 entrega boa parte do segredo.
  v_sufixo := case when length(btrim(p_segredo)) >= 12 then right(btrim(p_segredo), 4) else '****' end;

  insert into public.integration_credenciais as ic
    (configuracao_id, tenant_id, segredo, segredo_sufixo, atualizado_por, atualizado_em)
  values
    (p_configuracao_id, v_tenant,
     extensions.pgp_sym_encrypt(p_segredo, v_chave), v_sufixo, auth.uid(), now())
  on conflict (configuracao_id) do update
    set segredo = excluded.segredo,
        segredo_sufixo = excluded.segredo_sufixo,
        atualizado_por = excluded.atualizado_por,
        atualizado_em = excluded.atualizado_em;

  -- Devolve so o sufixo: o segredo nunca volta para quem gravou.
  return jsonb_build_object('sufixo', v_sufixo, 'atualizado_em', now());
end $function$
