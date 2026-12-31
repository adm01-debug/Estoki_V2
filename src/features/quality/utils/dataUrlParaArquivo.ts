/** Converte o dataURL (image/jpeg) devolvido pelo PhotoCapture em File para upload. */
export function dataUrlParaArquivo(dataUrl: string, nome = "avaria-triagem.jpg"): File {
  const [cabecalho, base64] = dataUrl.split(",");
  const mime = /data:([^;]+)/.exec(cabecalho ?? "")?.[1] ?? "image/jpeg";
  const binario = atob(base64 ?? "");
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new File([bytes], nome, { type: mime });
}
