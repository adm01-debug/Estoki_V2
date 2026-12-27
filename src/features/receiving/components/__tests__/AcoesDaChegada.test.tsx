import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const rpc = vi.fn();
const aviso = vi.fn();

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: aviso }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: () => ({
      select: () => ({
        eq: (_c: string, codigo: string) => ({
          maybeSingle: () =>
            Promise.resolve({ data: codigo === "A-01" ? { id: "pos-1" } : null, error: null }),
        }),
      }),
    }),
  },
}));

import { AcoesDaChegada } from "../AcoesDaChegada";
import type { LoteDeChegada } from "../../utils/chegada";

const LOTE = {
  id: "l1",
  numero_lote: "OC-1",
  status: "aguardando",
  nf_entrada: null,
  previsao_chegada: null,
  quantidade_pedida: 100,
  quantidade_inicial: 0,
  fornecedor: "Canecas Sul",
  recebido_em: null,
} as LoteDeChegada;

const abrir = (
  lote: Partial<LoteDeChegada> = {},
  papel: { podeReceber?: boolean; podeDecidir?: boolean; podeReabrir?: boolean } = {}
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AcoesDaChegada
        lote={{ ...LOTE, ...lote }}
        podeReceber={papel.podeReceber ?? true}
        podeDecidir={papel.podeDecidir ?? false}
        podeReabrir={papel.podeReabrir ?? false}
      />
    </QueryClientProvider>
  );
const escrever = (campo: string, valor: string) =>
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });
const botao = (nome: string) => screen.getByRole("button", { name: nome });

describe("AcoesDaChegada", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rpc.mockResolvedValue({ data: { status: "recebido", sem_nota: false }, error: null });
  });

  it("operador registra a chegada completa", async () => {
    abrir();
    fireEvent.click(botao("chegada.registrar"));
    expect(botao("chegada.confirmar")).toBeDisabled();
    escrever("chegada.volumes", "4");
    escrever("chegada.nota", "1234");
    fireEvent.click(botao("chegada.confirmar"));
    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith("registrar_chegada_lote", {
        p_lote_id: "l1",
        p_quantidade: 100,
        p_volumes: 4,
        p_nota: "1234",
        p_resto_vem: null,
        p_observacao: null,
        p_avaria: false,
      })
    );
  });

  it("chegada parcial obriga dizer se o resto vem", async () => {
    abrir();
    fireEvent.click(botao("chegada.registrar"));
    escrever("chegada.quantidade", "60");
    escrever("chegada.volumes", "2");
    escrever("chegada.nota", "1234");
    expect(botao("chegada.confirmar")).toBeDisabled();
    fireEvent.click(botao("chegada.sim"));
    fireEvent.click(botao("chegada.confirmar"));
    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith(
        "registrar_chegada_lote",
        expect.objectContaining({ p_quantidade: 60, p_resto_vem: true })
      )
    );
  });

  it("sem nota e 'não vem mais' são só de supervisor, com motivo", async () => {
    const { unmount } = abrir();
    fireEvent.click(botao("chegada.registrar"));
    expect(screen.queryByText("chegada.semNota")).toBeNull();
    expect(screen.queryByRole("button", { name: "chegada.naoVem" })).toBeNull();
    unmount();

    abrir({}, { podeDecidir: true });
    fireEvent.click(botao("chegada.registrar"));
    fireEvent.click(botao("chegada.naoVem"));
    expect(botao("chegada.confirmarNaoVem")).toBeDisabled();
    escrever("chegada.observacaoMotivo", "fornecedor cancelou");
    fireEvent.click(botao("chegada.confirmarNaoVem"));
    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith(
        "registrar_chegada_lote",
        expect.objectContaining({
          p_quantidade: 0,
          p_resto_vem: false,
          p_observacao: "fornecedor cancelou",
        })
      )
    );
  });

  it("contagem salva e não lançada: completa com a posição que foi lida", async () => {
    abrir(
      {
        status: "conferido",
        quantidade_conferida: 98,
        quantidade_lancada: null,
        observacoes_conferencia: "ok | Scan produto: 789 | Scan posicao: A-01",
      },
      { podeDecidir: true }
    );
    fireEvent.click(botao("chegada.lancar"));
    expect(screen.getByLabelText("chegada.posicao")).toHaveValue("A-01");
    fireEvent.click(screen.getAllByRole("button", { name: "chegada.lancar" }).at(-1)!);
    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith("concluir_conferencia_lote", {
        p_lote_id: "l1",
        p_quantidade: 98,
        p_posicao_id: "pos-1",
      })
    );
  });

  it("lote antigo, sem as colunas novas, não ganha pendência", () => {
    const { container } = abrir(
      { status: "conferido", recebido_em: undefined },
      { podeDecidir: true }
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("conta sem papel não registra chegada", () => {
    abrir({}, { podeReceber: false });
    expect(screen.queryByRole("button", { name: "chegada.registrar" })).toBeNull();
  });

  it("sem a função no banco o botão não aparece", () => {
    const { container } = abrir({ recebido_em: undefined }, { podeDecidir: true });
    expect(container).toBeEmptyDOMElement();
  });

  it("dado como não entregue e chegou depois: registra, sem oferecer desistir de novo", () => {
    abrir({ status: "divergencia", quantidade_conferida: 0 }, { podeDecidir: true });
    fireEvent.click(botao("chegada.registrar"));
    expect(screen.queryByRole("button", { name: "chegada.naoVem" })).toBeNull();
    expect(screen.getByLabelText("chegada.quantidade")).toHaveValue("100");
  });

  const notaImportada = (
    quantidade: number,
    importado = true,
    ja_contado = false,
    contadas?: string
  ) => ({
    data: null,
    error: {
      code: "23505",
      message: "A nota 1234 já tem o lote",
      details: JSON.stringify({
        lote: "1234-CAN",
        fornecedor: "Outra Ltda",
        nota: "1234",
        quantidade,
        importado,
        ja_contado,
        contadas,
      }),
    },
  });
  const tentar = async (quantidadeDaNota: number, podeDecidir: boolean, importado = true) => {
    rpc.mockResolvedValueOnce(notaImportada(quantidadeDaNota, importado));
    abrir({}, { podeDecidir });
    fireEvent.click(botao("chegada.registrar"));
    escrever("chegada.volumes", "4");
    escrever("chegada.nota", "1234");
    fireEvent.click(botao("chegada.confirmar"));
    return await screen.findByRole("alert");
  };

  it("nota já importada: mostra as duas lado a lado antes do sim do supervisor", async () => {
    const quadro = await tentar(100, true);
    for (const texto of ["1234-CAN", "Outra Ltda", "OC-1", "Canecas Sul"]) {
      expect(quadro).toHaveTextContent(texto);
    }
    fireEvent.click(botao("chegada.mesmaMercadoria"));
    await waitFor(() =>
      expect(rpc).toHaveBeenLastCalledWith(
        "registrar_chegada_lote",
        expect.objectContaining({ p_nota: "1234", p_mesma_mercadoria: true })
      )
    );
  });

  it("operador vê a comparação e chama o supervisor", async () => {
    const quadro = await tentar(100, false);
    expect(quadro).toHaveTextContent("chegada.chameSupervisor");
    expect(screen.queryByRole("button", { name: "chegada.mesmaMercadoria" })).toBeNull();
  });

  it("mais peças do que a nota traz: não deixa confirmar", async () => {
    const quadro = await tentar(60, true);
    expect(quadro).toHaveTextContent("chegada.passaDaNota");
    expect(screen.queryByRole("button", { name: "chegada.mesmaMercadoria" })).toBeNull();
  });

  it("outra parte da nota: segue os dois, sem abater", async () => {
    await tentar(100, true);
    fireEvent.click(botao("chegada.outraParte"));
    await waitFor(() =>
      expect(rpc).toHaveBeenLastCalledWith(
        "registrar_chegada_lote",
        expect.objectContaining({ p_mesma_mercadoria: false })
      )
    );
  });

  it("veio sem nota, em lote que ja tem numero: a pergunta aparece e a resposta segue", async () => {
    rpc.mockResolvedValueOnce(notaImportada(100, true, false, "1200"));
    abrir({ nf_entrada: "1234" }, { podeDecidir: true });
    fireEvent.click(botao("chegada.registrar"));
    escrever("chegada.volumes", "4");
    fireEvent.click(screen.getByLabelText("chegada.semNota"));
    escrever("chegada.observacaoMotivo", "veio sem papel");
    fireEvent.click(botao("chegada.confirmar"));

    const quadro = await screen.findByRole("alert");
    expect(quadro).toHaveTextContent("chegada.notaImportadaAntes");
    expect(quadro).toHaveTextContent("chegada.notasContadas");
    fireEvent.click(botao("chegada.mesmaMercadoria"));
    await waitFor(() =>
      expect(rpc).toHaveBeenLastCalledWith(
        "registrar_chegada_lote",
        expect.objectContaining({ p_nota: null, p_mesma_mercadoria: true })
      )
    );
  });

  it("nota ja contada: fecha a compra por ela e diz que o estoque nao mudou", async () => {
    rpc.mockResolvedValueOnce(notaImportada(100, false, true));
    abrir({}, { podeDecidir: true });
    fireEvent.click(botao("chegada.registrar"));
    escrever("chegada.volumes", "4");
    escrever("chegada.nota", "1234");
    fireEvent.click(botao("chegada.confirmar"));
    expect(await screen.findByRole("alert")).toHaveTextContent("chegada.jaContado");

    rpc.mockResolvedValueOnce({
      data: { status: "ja_entrou", lote_existente: "1234-CAN", sem_nota: false },
      error: null,
    });
    fireEvent.click(botao("chegada.jaEntrouPelaNota"));
    await waitFor(() =>
      expect(aviso).toHaveBeenCalledWith({
        title: "chegada.fechadaPelaNota",
        description: "chegada.saldoNaoMudou",
      })
    );
  });

  it("duas chegadas no mesmo instante: tenta de novo sozinho", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: "40P01", message: "deadlock" } });
    abrir();
    fireEvent.click(botao("chegada.registrar"));
    escrever("chegada.volumes", "4");
    escrever("chegada.nota", "1234");
    fireEvent.click(botao("chegada.confirmar"));
    await waitFor(() => expect(rpc).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(aviso).toHaveBeenCalledWith(expect.objectContaining({ title: "chegada.sucesso" }))
    );
  });

  it("mudou o número depois da pergunta: some a resposta, compara de novo", async () => {
    await tentar(100, true);
    escrever("chegada.nota", "1235");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "chegada.outraParte" })).toBeNull();
  });

  it("mercadoria que já entrou: só oferece outra parte", async () => {
    const quadro = await tentar(100, true, false);
    expect(quadro).toHaveTextContent("chegada.jaEntrou");
    expect(screen.queryByRole("button", { name: "chegada.mesmaMercadoria" })).toBeNull();
    expect(botao("chegada.outraParte")).toBeInTheDocument();
  });

  it("nota informada depois passa pela mesma comparação", async () => {
    rpc.mockResolvedValueOnce(notaImportada(100));
    abrir(
      { status: "recebido", recebido_em: "2026-12-27T12:00:00Z", quantidade_inicial: 100 },
      { podeDecidir: true }
    );
    fireEvent.click(botao("chegada.informarNota"));
    escrever("chegada.nota", "1234");
    fireEvent.click(botao("chegada.salvarNota"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Outra Ltda");
    fireEvent.click(botao("chegada.mesmaMercadoria"));
    await waitFor(() =>
      expect(rpc).toHaveBeenLastCalledWith("informar_nota_lote", {
        p_lote_id: "l1",
        p_nota: "1234",
        p_mesma_mercadoria: true,
      })
    );
  });

  it("confirmado por engano: só o administrador reabre, com motivo", async () => {
    const importado = {
      status: "cancelado" as const,
      nota_abatida: 60,
      quantidade_conferida: null,
    };
    const { container, unmount } = abrir(importado, { podeDecidir: true });
    expect(container).toBeEmptyDOMElement();
    unmount();

    abrir(importado, { podeDecidir: true, podeReabrir: true });
    fireEvent.click(botao("chegada.reabrirNota"));
    escrever("chegada.observacaoMotivo", "era de outro fornecedor");
    fireEvent.click(screen.getAllByRole("button", { name: "chegada.reabrirNota" }).at(-1)!);
    await waitFor(() =>
      expect(rpc).toHaveBeenCalledWith("reabrir_nota_importada", {
        p_lote_id: "l1",
        p_motivo: "era de outro fornecedor",
      })
    );
  });
});
