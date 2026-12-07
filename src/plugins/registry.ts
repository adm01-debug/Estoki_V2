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

  setContextFactory(f: () => PluginContext) {
    this.ctxFactory = f;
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
    if (e.plugin.onActivate && this.ctxFactory) {
      await e.plugin.onActivate(this.ctxFactory());
    }
  }

  async deactivate(id: string) {
    const e = this.plugins.get(id);
    if (!e || !e.active) return;
    e.active = false;
    if (e.plugin.onDeactivate && this.ctxFactory) {
      await e.plugin.onDeactivate(this.ctxFactory());
    }
  }

  list(): EstokiPlugin[] {
    return [...this.plugins.values()].map((e) => e.plugin);
  }

  active(): EstokiPlugin[] {
    return [...this.plugins.values()].filter((e) => e.active).map((e) => e.plugin);
  }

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
