import { useCallback, useRef, useState } from "react";

export interface EnderecoDoCep {
  /** Rua e bairro numa linha só: os cadastros não têm coluna de bairro. */
  endereco: string;
  cidade: string;
  estado: string;
}

interface RespostaViaCep {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

export type SituacaoCep = "ocioso" | "buscando" | "naoEncontrado";

/**
 * Consulta o endereço no ViaCEP (público, sem chave) quando o CEP completa 8 dígitos. Falha não trava o cadastro: a tela avisa e a
 * pessoa preenche à mão. Resposta de um CEP que já foi trocado é descartada.
 */
export function useEnderecoPorCep(aoEncontrar: (endereco: EnderecoDoCep) => void) {
  const [situacao, setSituacao] = useState<SituacaoCep>("ocioso");
  const atual = useRef("");

  const consultar = useCallback(
    async (valor: string) => {
      const cep = valor.replace(/\D/g, "");
      if (cep === atual.current) return;
      atual.current = cep;
      if (cep.length !== 8) {
        setSituacao("ocioso");
        return;
      }
      setSituacao("buscando");
      try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
          signal: AbortSignal.timeout(8000),
        });
        const r = (await resposta.json()) as RespostaViaCep;
        if (atual.current !== cep) return;
        // CEP inexistente volta 200 com `{ erro: true }`, sem cidade.
        if (!r.localidade) throw new Error("CEP sem cidade");
        aoEncontrar({
          endereco: [r.logradouro, r.bairro].filter(Boolean).join(", "),
          cidade: r.localidade,
          estado: r.uf ?? "",
        });
        setSituacao("ocioso");
      } catch {
        if (atual.current === cep) setSituacao("naoEncontrado");
      }
    },
    [aoEncontrar]
  );

  return { situacao, consultar };
}
