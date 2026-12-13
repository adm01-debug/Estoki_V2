/**
 * Plugin Registry — armazena plugins registrados em memória, valida versão
 * mínima do host e permissões declaradas antes de ativar.
 *
 * Persistência da lista de plugins habilitados fica a cargo do host
 * (localStorage no MVP; tabela `plugins_instalados` em rodada futura).
 */
import {
  HOST_VERSION,
  PERMISSOES_VALIDAS,
  satisfiesMinVersion,
  type EstokiEvent,
  type EstokiPlugin,
  type PluginContext,
  type PluginPermission,
} from "./sdk";

type Entry = { plugin: EstokiPlugin; active: boolean };

/**
 * Permissoes concedidas ao host. Um plugin que declara algo fora desta lista e
 * recusado no `register` — declarar nao concede, e ser recusado impede que o
 * plugin acredite ter acesso que o host nao da.
 */
export const PERMISSOES_DO_HOST: readonly PluginPermission[] = PERMISSOES_VALIDAS;

function permissoesInvalidas(plugin: EstokiPlugin): string[] {
  const declaradas = plugin.permissions ?? [];
  return declaradas.filter(
    (p) => !PERMISSOES_VALIDAS.includes(p) || !PERMISSOES_DO_HOST.includes(p)
  );
}

class PluginRegistry {
  private plugins = new Map<string, Entry>();
  private ctxFactory: (() => PluginContext) | null = null;
  private listeners = new Set<() => void>();
  /**
   * Snapshot estavel da lista ativa. `active()` e lido pelo React via
   * `useSyncExternalStore`; devolver um array novo a cada chamada faria o
   * componente re-renderizar para sempre.
   */
  private activeSnapshot: EstokiPlugin[] = [];

  setContextFactory(f: () => PluginContext) {
    this.ctxFactory = f;
  }

  /** Assina mudancas na lista de plugins ativos (sidebar, rotas, widgets). */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private notify() {
    this.activeSnapshot = [...this.plugins.values()].filter((e) => e.active).map((e) => e.plugin);
    for (const listener of this.listeners) listener();
  }

  /** Remove todos os plugins — usado por testes e por troca de tenant. */
  reset() {
    this.plugins.clear();
    this.notify();
  }

  register(plugin: EstokiPlugin): { ok: boolean; error?: string } {
    if (!plugin.id || !plugin.version) return { ok: false, error: "plugin sem id/version" };
    if (!satisfiesMinVersion(HOST_VERSION, plugin.minHostVersion)) {
      return { ok: false, error: `host ${HOST_VERSION} < requerido ${plugin.minHostVersion}` };
    }
    const invalidas = permissoesInvalidas(plugin);
    if (invalidas.length > 0) {
      return { ok: false, error: `permissao nao concedida pelo host: ${invalidas.join(", ")}` };
    }
    if (this.plugins.has(plugin.id)) return { ok: false, error: "já registrado" };
    this.plugins.set(plugin.id, { plugin, active: false });
    this.notify();
    return { ok: true };
  }

  /** Permissoes efetivas de um plugin registrado (vazio se nao registrado). */
  permissionsOf(id: string): PluginPermission[] {
    return [...(this.plugins.get(id)?.plugin.permissions ?? [])];
  }

  hasPermission(id: string, permission: PluginPermission): boolean {
    return this.permissionsOf(id).includes(permission);
  }

  async activate(id: string) {
    const e = this.plugins.get(id);
    if (!e || e.active) return;
    e.active = true;
    this.notify();
    if (e.plugin.onActivate && this.ctxFactory) {
      await e.plugin.onActivate(this.ctxFactory());
    }
  }

  async deactivate(id: string) {
    const e = this.plugins.get(id);
    if (!e || !e.active) return;
    e.active = false;
    this.notify();
    if (e.plugin.onDeactivate && this.ctxFactory) {
      await e.plugin.onDeactivate(this.ctxFactory());
    }
  }

  list(): EstokiPlugin[] {
    return [...this.plugins.values()].map((e) => e.plugin);
  }

  /**
   * Arrow (como `subscribe`) porque e passada sem bind para
   * `useSyncExternalStore` em `host/permissaoDeRota.ts`: como metodo comum,
   * `this` chegava undefined e toda rota autenticada quebrava no
   * ErrorBoundary com "Cannot read properties of undefined
   * (reading 'activeSnapshot')".
   */
  active = (): EstokiPlugin[] => {
    return this.activeSnapshot;
  };

  async dispatch(event: EstokiEvent) {
    if (!this.ctxFactory) return;
    const ctx = this.ctxFactory();
    for (const { plugin, active } of this.plugins.values()) {
      if (!active) continue;
      const handler = plugin.on?.[event.type];
      if (!handler) continue;
      try {
        // @ts-expect-error union narrowing runtime
        await handler(event, ctx);
      } catch (err) {
        ctx.log("error", `[plugin:${plugin.id}] handler falhou`, {
          event: event.type,
          err: String(err),
        });
      }
    }
  }
}

export const pluginRegistry = new PluginRegistry();
