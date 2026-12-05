import { logger } from "@/utils/logger";
import React, { useEffect, useRef, useState, useCallback } from "react";

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats: string[] }) => {
      detect(
        source: HTMLVideoElement | ImageBitmap | HTMLCanvasElement
      ): Promise<Array<{ rawValue: string; format: string }>>;
    };
  }
}
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Camera, X, Flashlight, Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export interface BarcodeScannerProps {
  onScan: (code: string, format?: string) => void;
  onError?: (error: Error) => void;
  formats?: string[];
  className?: string;
  autoStart?: boolean;
}

// BarcodeDetector API polyfill check
const hasBarcodeDetector = typeof window !== "undefined" && "BarcodeDetector" in window;

export function BarcodeScanner({
  onScan,
  onError,
  formats = ["ean_13", "ean_8", "code_128", "code_39", "qr_code"],
  className,
  autoStart = false,
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(autoStart);
  const [hasFlash, setHasFlash] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  // Leitor USB (teclado) e digitacao manual: sem isso o componente so servia onde havia camera.
  const [codigoManual, setCodigoManual] = useState("");
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<any>(null); // keeping any temporarily for the dynamic detector, but will use logger
  const animationRef = useRef<number | null>(null);

  const initBarcodeDetector = useCallback(async () => {
    if (hasBarcodeDetector) {
      try {
        detectorRef.current = new window.BarcodeDetector!({ formats });
      } catch (err) {
        logger.warn("BarcodeDetector not supported");
        setError("Scanner não suportado neste dispositivo");
      }
    } else {
      // Fallback: use ZXing library or manual input
      try {
        const { BrowserMultiFormatReader } = await import("@zxing/library");
        detectorRef.current = new BrowserMultiFormatReader();
      } catch {
        setError("Biblioteca de scanner não disponível");
      }
    }
  }, [formats]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Check for flash capability
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
      setHasFlash(!!capabilities?.torch);

      setIsScanning(true);
      setError(null);
    } catch (err) {
      const error = err as Error;
      setError("Não foi possível acessar a câmera");
      onError?.(error);
    }
  }, [onError]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsScanning(false);
    setFlashOn(false);
  }, []);

  const toggleFlash = useCallback(async () => {
    if (!streamRef.current || !hasFlash) return;

    const track = streamRef.current.getVideoTracks()[0];
    try {
      await (track as any).applyConstraints({
        advanced: [{ torch: !flashOn }] as any,
      });
      setFlashOn(!flashOn);
    } catch (err) {
      logger.error("Flash toggle failed", err);
    }
  }, [flashOn, hasFlash]);

  const detectBarcode = useCallback(async () => {
    if (!videoRef.current || !detectorRef.current || !isScanning) return;

    try {
      if (hasBarcodeDetector) {
        const barcodes = await detectorRef.current.detect(videoRef.current);
        if (barcodes.length > 0) {
          const barcode = barcodes[0];
          onScan(barcode.rawValue, barcode.format);
          stopCamera();
          return;
        }
      } else if (canvasRef.current) {
        // ZXing fallback
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          ctx.drawImage(videoRef.current, 0, 0);

          const result = await detectorRef.current.decodeFromCanvas(canvas);
          if (result) {
            onScan(result.getText(), result.getBarcodeFormat());
            stopCamera();
            return;
          }
        }
      }
    } catch (err) {
      // Continue scanning
    }

    animationRef.current = requestAnimationFrame(detectBarcode);
  }, [isScanning, onScan, stopCamera]);

  useEffect(() => {
    initBarcodeDetector();
    return () => stopCamera();
  }, [initBarcodeDetector, stopCamera]);

  useEffect(() => {
    if (isScanning && detectorRef.current) {
      detectBarcode();
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isScanning, detectBarcode]);

  useEffect(() => {
    if (autoStart) {
      startCamera();
    }
  }, [autoStart, startCamera]);

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      {error ? (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <p className="mb-4 text-destructive">{error}</p>
          <Button onClick={startCamera}>Tentar novamente</Button>
        </div>
      ) : isScanning ? (
        <div className="relative">
          <video ref={videoRef} className="h-auto w-full" playsInline muted />
          <canvas ref={canvasRef} className="hidden" />

          {/* Scan overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-64 w-64 animate-pulse rounded-lg border-2 border-primary" />
          </div>

          {/* Controls */}
          <div className="absolute top-2 right-2 flex gap-2">
            {hasFlash && (
              <Button
                aria-label="Lanterna"
                size="icon"
                variant={flashOn ? "default" : "secondary"}
                onClick={toggleFlash}
              >
                <Flashlight className="h-4 w-4" />
              </Button>
            )}
            <Button
              aria-label="Fechar scanner"
              size="icon"
              variant="destructive"
              onClick={stopCamera}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 p-8">
          <Camera className="h-12 w-12 text-muted-foreground" />
          <Button onClick={startCamera}>Iniciar Scanner</Button>
        </div>
      )}

      <div className="space-y-2 border-t p-4">
        <label
          htmlFor="scanner-codigo-manual"
          className="flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Keyboard className="h-4 w-4" />
          {t("receiving.manualLabel")}
        </label>
        <form
          className="flex gap-2"
          onSubmit={(evento) => {
            evento.preventDefault();
            const lido = codigoManual.trim();
            if (!lido) return;
            onScan(lido, "manual");
          }}
        >
          <Input
            id="scanner-codigo-manual"
            autoFocus
            value={codigoManual}
            onChange={(evento) => setCodigoManual(evento.target.value)}
            placeholder={t("receiving.manualPlaceholder")}
          />
          <Button type="submit" disabled={!codigoManual.trim()}>
            {t("receiving.manualSubmit")}
          </Button>
        </form>
      </div>
    </Card>
  );
}

export default BarcodeScanner;
