import { onCLS, onLCP, onFCP, onTTFB, onINP } from "web-vitals";
import { logger } from "@/utils/logger";

/**
 * Service to track and analyze Frontend performance metrics.
 * Follows Web Vitals standards for UX excellence.
 */
export const performanceService = {
  init() {
    // F345: o guarda `import.meta.env.PROD` combinado com um `logger.info` que
    // so escrevia em DEV fazia as duas condicoes nunca serem verdadeiras ao
    // mesmo tempo — nenhuma metrica saia. Coleta sempre que o navegador permitir.
    this.trackMetric("CLS", onCLS);
    this.trackMetric("LCP", onLCP);
    this.trackMetric("FCP", onFCP);
    this.trackMetric("TTFB", onTTFB);
    this.trackMetric("INP", onINP);
  },

  trackMetric(name: string, reporter: (cb: any) => void) {
    reporter(({ name, value, delta, id }: any) => {
      logger.info(`[Perf - ${name}]`, { value, delta, id });
    });
  },
};
