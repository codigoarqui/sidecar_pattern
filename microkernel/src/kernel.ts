import path from 'path';
import { Plugin } from './plugin.interface';

export class Microkernel {
    private plugins: Map<string, Plugin> = new Map();

    register(name: string, plugin: Plugin): void {
        if (this.plugins.has(name)) {
            console.warn(`ADVERTENCIA: El plugin '${name}' ya estaba registrado. Se sobreescribirá.`);
        }
        console.log(`REGISTRANDO plugin: '${name}'`);
        this.plugins.set(name, plugin);
        plugin.initialize();
    }

    unregister(name: string): void {
        if (this.plugins.has(name)) {
            console.log(`DESREGISTRANDO plugin: '${name}'`);
            this.plugins.delete(name);
        } else {
            console.warn(`ADVERTENCIA: Se intentó desregistrar el plugin '${name}', pero no fue encontrado.`);
        }
    }

    getRegisteredPlugins(): string[] {
        return Array.from(this.plugins.keys());
    }

    async loadAndRegister(pluginInfo: { name: string, path: string }): Promise<boolean> {
        try {
            const modulePath = path.resolve(process.cwd(), pluginInfo.path);
            delete require.cache[require.resolve(modulePath)];

            const module = await import(modulePath);
            const PluginClass = module.default;
            const pluginInstance: Plugin = new PluginClass();

            this.register(pluginInfo.name, pluginInstance);
            return true;
        } catch (error) {
            console.error(`ERROR: No se pudo cargar el plugin '${pluginInfo.name}' desde ${pluginInfo.path}`, error);
            return false;
        }
    }


    execute(name: string, data: any): { success: boolean; message: string } {
        if (this.plugins.has(name)) {
            const plugin = this.plugins.get(name)!;
            plugin.process(data);
            return { success: true, message: `Plugin '${name}' ejecutado.` };
        } else {
            const errorMessage = `ERROR: El plugin '${name}' no se encuentra registrado.`;
            console.error(errorMessage);
            return { success: false, message: errorMessage };
        }
    }

}
