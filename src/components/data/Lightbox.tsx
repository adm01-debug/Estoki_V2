import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
interface LightboxProps {
  images: string[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}
export function Lightbox({ images, initialIndex = 0, isOpen, onClose }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  // Abrir clicando na 3a foto tem de mostrar a 3a, nao a 1a: o state nasce com o
  // valor inicial do primeiro render e nao acompanha mudancas de initialIndex.
  useEffect(() => {
    if (isOpen) setIndex(initialIndex);
  }, [isOpen, initialIndex]);
  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setIndex((i) => (i + 1) % images.length);
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[95vh] max-w-[95vw] bg-black/90 p-0"
      >
        <DialogTitle className="sr-only">Visualizador de imagens</DialogTitle>
        <Button
          aria-label="Fechar visualizador"
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 text-white"
          onClick={onClose}
        >
          <X />
        </Button>
        <div className="flex h-full items-center justify-center">
          <Button
            aria-label="Imagem anterior"
            variant="ghost"
            size="icon"
            className="absolute left-2 text-white"
            onClick={prev}
          >
            <ChevronLeft />
          </Button>
          <img src={images[index]} className="max-h-[85vh] max-w-[85vw] object-contain" />
          <Button
            aria-label="Próxima imagem"
            variant="ghost"
            size="icon"
            className="absolute right-2 text-white"
            onClick={next}
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white">
          {index + 1} / {images.length}
        </div>
      </DialogContent>
    </Dialog>
  );
}
