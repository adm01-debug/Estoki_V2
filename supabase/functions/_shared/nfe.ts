// Etapa 192 do tracker de 300 etapas: a NF-e so pode gravar no banco depois
// que TODOS os SKUs dos itens existirem em produtos.sku. Extraida como funcao
// pura para poder testar o diff sem depender de rede/Supabase.

/** Remove duplicatas preservando a ordem de aparicao. */
export function codigosUnicos(codigos: string[]): string[] {
  return [...new Set(codigos)];
}

/** Retorna os codigos de `codigos` que NAO estao em `skusCadastrados`. */
export function encontrarSkusNaoCadastrados(
  codigos: string[],
  skusCadastrados: string[],
): string[] {
  const cadastrados = new Set(skusCadastrados);
  return codigosUnicos(codigos).filter((codigo) => !cadastrados.has(codigo));
}
