CREATE OR REPLACE FUNCTION public.integration_credencial_ler(p_configuracao_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_chave text := (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'integration_secret_key');
  v_segredo bytea;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'sem_permissao' using errcode = '42501';
  end if;
  if v_chave is null or length(v_chave) < 32 then
    raise exception 'chave_de_cifra_ausente: falta integration_secret_key no Vault (>= 32 caracteres)'
      using errcode = '22023';
  end if;

  select segredo into v_segredo
    from public.integration_credenciais
   where configuracao_id = p_configuracao_id;
  if v_segredo is null then return null; end if;

  return extensions.pgp_sym_decrypt(v_segredo, v_chave);
end $function$
