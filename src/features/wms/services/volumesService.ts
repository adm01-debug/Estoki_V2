import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";

export interface Volume {
  id: string;
  codigo: string;
  lote_id: string;
  numero_interno: number;
  quantidade: number;
  status: string;
  setor_atual: string | null;
  created_at: string;
}

export interface VolumeMovimento {
  id: string;
  volume_id: string;
  setor_origem: string | null;
  setor_destino: string;
  codigo_bipado: string;
  operador_id: string | null;
  created_at: string;
}

/** Sem paginacao na tela: teto explicito para a lista de um lote nao crescer sem limite. */
const TETO_VOLUMES_DO_LOTE = 500;
/** Teto do historico que a tela mostra. */
const TETO_MOVIMENTOS = 200;

/** Gera o código do volume. Curto o bastante para caber na etiqueta e lido por qualquer leitor. */
export function gerarCodigoVolume(loteId: string, numeroInterno: number): string {
  return `VOL-${loteId.substring(0, 8).toUpperCase()}-${String(numeroInterno).padStart(3, "0")}`;
}

export async function listarVolumesDoLote(loteId: string): Promise<Volume[]> {
  const { data, error } = await supabase
    .from("volumes")
    .select("id, codigo, lote_id, numero_interno, quantidade, status, setor_atual, created_at")
    .eq("lote_id", loteId)
    .order("numero_interno")
    .limit(TETO_VOLUMES_DO_LOTE);
  if (error) throw error;
  return (data ?? []) as Volume[];
}

/**
 * Cria os volumes de um lote. Idempotente: o volume cujo código já existe não é recriado, então
 * reimprimir etiqueta não duplica volume.
 */
export async function criarVolumesDoLote(
  loteId: string,
  quantidade: number,
  quantidadePorVolume: number
): Promise<Volume[]> {
  const totalVolumes = Math.max(1, Math.ceil(quantidade / Math.max(1, quantidadePorVolume)));
  const existentes = await listarVolumesDoLote(loteId);
  const codigosExistentes = new Set(existentes.map((v) => v.codigo));

  const novos = [];
  for (let i = 1; i <= totalVolumes; i++) {
    const codigo = gerarCodigoVolume(loteId, i);
    if (codigosExistentes.has(codigo)) continue;
    const restante = quantidade - (i - 1) * quantidadePorVolume;
    novos.push({
      codigo,
      lote_id: loteId,
      numero_interno: i,
      quantidade: Math.max(0, Math.min(quantidadePorVolume, restante)),
      status: "disponivel",
    });
  }

  if (novos.length === 0) return existentes;

  const { data, error } = await supabase.from("volumes").insert(novos).select();
  if (error) throw error;
  return [...existentes, ...((data ?? []) as Volume[])].sort(
    (a, b) => a.numero_interno - b.numero_interno
  );
}

export async function buscarVolumePorCodigo(codigo: string): Promise<Volume | null> {
  const { data, error } = await supabase
    .from("volumes")
    .select("id, codigo, lote_id, numero_interno, quantidade, status, setor_atual, created_at")
    .eq("codigo", codigo.trim().toUpperCase())
    .maybeSingle();
  if (error) throw error;
  return (data as Volume) ?? null;
}

/**
 * Move o volume entre setores. O bipe é o que autoriza o movimento: o banco recusa o insert sem o
 * código, então a tela não precisa (nem consegue) abrir exceção.
 */
export async function moverVolume(
  volumeId: string,
  codigoBipado: string,
  setorDestino: string,
  observacoes?: string
): Promise<VolumeMovimento> {
  const volume = await buscarVolumePorCodigo(codigoBipado);
  if (!volume) {
    throw new Error(`Nenhum volume com o código ${codigoBipado}. Confira a etiqueta.`);
  }
  if (volume.id !== volumeId) {
    throw new Error(`O código bipado é do volume ${volume.codigo}, não do volume selecionado.`);
  }

  const { data, error } = await supabase
    .from("volume_movimentos")
    .insert({
      volume_id: volume.id,
      lote_id: volume.lote_id,
      setor_origem: volume.setor_atual,
      setor_destino: setorDestino,
      codigo_bipado: codigoBipado.trim(),
      observacoes: observacoes ?? null,
    })
    .select()
    .single();
  if (error) throw error;

  const resultadoSetor = await supabase
    .from("volumes")
    .update({
      setor_atual: setorDestino,
      status: "em_transito",
      updated_at: new Date().toISOString(),
    })
    .eq("id", volume.id)
    .select("id");
  exigirLinhaAfetada(resultadoSetor, "mover o volume de setor");

  return data as VolumeMovimento;
}

export async function listarMovimentosDoVolume(volumeId: string): Promise<VolumeMovimento[]> {
  const { data, error } = await supabase
    .from("volume_movimentos")
    .select("id, volume_id, setor_origem, setor_destino, codigo_bipado, operador_id, created_at")
    .eq("volume_id", volumeId)
    .order("created_at", { ascending: false })
    .limit(TETO_MOVIMENTOS);
  if (error) throw error;
  return (data ?? []) as VolumeMovimento[];
}
