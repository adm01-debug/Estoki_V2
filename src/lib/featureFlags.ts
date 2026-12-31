import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export interface FeatureFlag {
  key: string;
  enabled: boolean;
  value?: unknown;
  description?: string | null;
  updatedAt?: string;
}

export interface FeatureFlagsConfig {
  refreshInterval?: number; // ms
  defaultFlags?: Record<string, boolean>;
}

class FeatureFlagsService {
  private flags: Map<string, FeatureFlag> = new Map();
  private initialized = false;
  private refreshInterval: number;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private listeners: Set<(flags: Map<string, FeatureFlag>) => void> = new Set();
  /** Versao do estado, para `useSyncExternalStore` (F360). */
  private versao = 0;
  private defaults = new Map<string, boolean>();
  /** Chaves que vieram do banco na ultima leitura (para reverter as ocultadas). */
  private chavesRemotas = new Set<string>();

  constructor(config: FeatureFlagsConfig = {}) {
    this.refreshInterval = config.refreshInterval || 5 * 60 * 1000; // 5 minutes default

    // Set default flags
    if (config.defaultFlags) {
      Object.entries(config.defaultFlags).forEach(([key, enabled]) => {
        this.defaults.set(key, enabled);
        this.flags.set(key, { key, enabled });
      });
    }
  }

  async init(): Promise<void> {
    if (this.initialized) return;

    await this.loadFromRemote();
    // A leitura remota exige sessao (RLS): sem login o app usa os defaults e recarrega
    // assim que o usuario entra.
    supabase.auth.onAuthStateChange((_evento, sessao) => {
      if (sessao) void this.loadFromRemote();
    });
    this.startAutoRefresh();
    this.initialized = true;
  }

  /** Forca uma nova leitura do banco (usado pela tela admin depois de alterar uma flag). */
  async reload(): Promise<void> {
    await this.loadFromRemote();
  }

  private async loadFromRemote(): Promise<void> {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      // Flag fora do teto ficava desligada para todo mundo, sem aviso.
      const { linhas: data } = await buscarPaginado<{
        key: string;
        enabled: boolean;
        value?: unknown;
        description?: string | null;
        updated_at?: string;
      }>(
        (de, ate) =>
          supabase
            .from("feature_flags")
            .select("*")
            .eq("active", true)
            .order("key")
            .range(de, ate) as never
      ).catch((error) => {
        if (import.meta.env.DEV) console.error("Failed to load feature flags:", error);
        throw error;
      });

      if (data) {
        // `active=false` e "oculta": o cadastro fica no admin, mas o app deixa de
        // ler a flag e volta ao default. O select ja filtra `active=true`, entao
        // basta devolver ao padrao as chaves remotas que sumiram da resposta.
        for (const chave of this.chavesRemotas) {
          if (!data.some((f: { key: string }) => f.key === chave)) {
            this.flags.set(chave, { key: chave, enabled: this.defaults.get(chave) ?? false });
          }
        }
        this.chavesRemotas = new Set(data.map((f: { key: string }) => f.key));
        data.forEach(
          (flag: {
            key: string;
            enabled: boolean;
            value?: unknown;
            description?: string | null;
            updated_at?: string;
          }) => {
            this.flags.set(flag.key, {
              key: flag.key,
              enabled: flag.enabled,
              value: flag.value,
              description: flag.description,
              updatedAt: flag.updated_at,
            });
          }
        );

        this.notifyListeners();
      }
    } catch (err) {
      if (import.meta.env.DEV) console.error("Feature flags load error:", err);
    }
  }

  private startAutoRefresh(): void {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.loadFromRemote();
    }, this.refreshInterval);
  }

  stopAutoRefresh(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  isEnabled(key: string, defaultValue = false): boolean {
    const flag = this.flags.get(key);
    return flag?.enabled ?? defaultValue;
  }

  getValue<T = any>(key: string, defaultValue?: T): T | undefined {
    const flag = this.flags.get(key);
    return (flag?.value as T) ?? defaultValue;
  }

  getAll(): Map<string, FeatureFlag> {
    return new Map(this.flags);
  }

  subscribe(listener: (flags: Map<string, FeatureFlag>) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Versao do estado; muda a cada notificacao. */
  getVersion(): number {
    return this.versao;
  }

  private notifyListeners(): void {
    this.versao += 1;
    this.listeners.forEach((listener) => listener(this.getAll()));
  }

  // For testing/override purposes
  setFlag(key: string, enabled: boolean, value?: unknown): void {
    this.flags.set(key, { key, enabled, value });
    this.notifyListeners();
  }
}

// Default feature flags
const defaultFlags: Record<string, boolean> = {
  // Core features
  "feature.new_dashboard": true,
  "feature.ai_assistant": false,
  "feature.voice_picking": false,
  "feature.multi_tenant": false,

  // UI features
  "ui.dark_mode": true,
  "ui.animations": true,
  "ui.beta_badge": false,

  // Integrations
  "integration.correios": true,
  "integration.mercado_livre": false,
  "integration.sap": false,

  // Performance
  "perf.lazy_loading": true,
  "perf.virtual_scroll": true,
  "perf.prefetch": true,
};

export const featureFlags = new FeatureFlagsService({
  defaultFlags,
  refreshInterval: 5 * 60 * 1000, // 5 minutes
});

// Initialize on module load
if (typeof window !== "undefined") {
  featureFlags.init();
}

export default featureFlags;
