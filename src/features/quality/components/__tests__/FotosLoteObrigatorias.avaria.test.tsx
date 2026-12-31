import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { FotosLoteObrigatorias } from "../FotosLoteObrigatorias";
import type { FotoTriagem } from "@/hooks/useTriagemFotos";

vi.mock("@/components/data/Lightbox", () => ({
  Lightbox: () => null,
}));

// Camera ao vivo (getUserMedia) mockada: o componente PhotoCapture acha o video e desenha no canvas.
const getUserMedia = vi.fn();
const trackStop = vi.fn();

beforeEach(() => {
  getUserMedia.mockReset();
  trackStop.mockReset();
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia },
  });
  getUserMedia.mockResolvedValue({
    getTracks: () => [{ stop: trackStop }],
  });
});

describe("FotosLoteObrigatorias — foto da avaria pela camera do coletor", () => {
  it("abre a camera ao tocar em Avaria e envia a foto capturada como tipo defeito", async () => {
    const user = userEvent.setup();
    const onAddFoto = vi.fn(async (_file: File, tipo: FotoTriagem["tipo"]) => {
      if (tipo !== "defeito") throw new Error("tipo inesperado: " + tipo);
      return {
        id: "foto-defeito-1",
        url: "blob:defeito",
        tipo: "defeito" as const,
        uploading: false,
      } as unknown as FotoTriagem;
    });

    render(
      <FotosLoteObrigatorias fotos={[]} onAddFoto={onAddFoto} onRemoveFoto={vi.fn()} />
    );

    // O botão de Avaria existe na tela e abre a câmera ao vivo (PhotoCapture).
    // getUserMedia devolve um MediaStream real (jsdom + happy-dom): o PhotoCapture liga o
    // stream no <video> (camera ao vivo), nao num input file.
    const fakeStream = { getTracks: () => [{ stop: trackStop }] } as unknown as MediaStream;
    getUserMedia.mockResolvedValue(fakeStream);

    await user.click(screen.getByRole("button", { name: /avaria/i }));

    const video = await waitFor(() => {
      const el = document.querySelector("video");
      expect(el).not.toBeNull();
      return el as HTMLVideoElement;
    });
    // O PhotoCapture liga a camera no evento `onLoadedMetadata` do <video>. Em jsdom esse evento
    // nao dispara sozinho, entao disparamos manualmente (o que o navegador faz ao ter o stream).
    fireEvent.loadedMetadata(video);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: "environment" } }));
    await waitFor(() => expect(video.srcObject).toBe(fakeStream));

    // Simula quadro da camera (o componente le videoWidth/videoHeight do <video>).
    Object.defineProperty(video, "videoWidth", { configurable: true, value: 640 });
    Object.defineProperty(video, "videoHeight", { configurable: true, value: 480 });
    const ctxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockImplementation(() => ({ drawImage: vi.fn() }) as unknown as CanvasRenderingContext2D);
    const toDataUrlSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "toDataURL")
      .mockImplementation(() => "data:image/jpeg;base64,QUFBQQ==");

    const botaoCapturar = await screen.findByRole("button", { name: /capturar/i });
    await user.click(botaoCapturar);
    const img = await waitFor(() => {
      const el = document.querySelector('img[alt="Captured"]');
      expect(el).not.toBeNull();
      return el;
    });
    expect(img.getAttribute("src")).toBe("data:image/jpeg;base64,QUFBQQ==");
    await user.click(await screen.findByRole("button", { name: /confirmar/i }));

    for (let i = 0; i < 100 && onAddFoto.mock.calls.length === 0; i++) {
      await new Promise((r) => setTimeout(r, 20));
    }
    expect(onAddFoto).toHaveBeenCalledTimes(1);

    const [file, tipo] = onAddFoto.mock.calls[0] as [File, string];
    expect(tipo).toBe("defeito");
    expect(file).toBeInstanceOf(File);
    expect(file.type).toBe("image/jpeg");
    expect(file.name).toMatch(/avaria/i);

    expect(ctxSpy).toHaveBeenCalled();
    expect(toDataUrlSpy).toHaveBeenCalledWith("image/jpeg", 0.8);
    // A camera foi fechada (track parado).
    expect(trackStop).toHaveBeenCalled();
  });
});
