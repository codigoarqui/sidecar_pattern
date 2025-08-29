import express from 'express';
import { DataValidatorPlugin, NotificationSenderPlugin } from './initial.plugins';
import { Microkernel } from './kernel';

const app = express();
const port = 3000;
const kernel = new Microkernel();

app.use(express.json());

console.log('Inicializando kernel con plugins base...');
kernel.register('validator', new DataValidatorPlugin());
kernel.register('notifier', new NotificationSenderPlugin());
console.log('-------------------------------------');

app.get('/plugins', (req, res) => {
    res.json({ registered_plugins: kernel.getRegisteredPlugins() });
});

app.post('/execute/:pluginName', (req, res) => {
    const { pluginName } = req.params;
    const { data } = req.body;

    const result = kernel.execute(pluginName, data);

    if (result.success) {
        res.status(200).json(result);
    } else {
        res.status(404).json(result);
    }
});

app.post('/plugins/register', async (req, res) => {
    const { name, path } = req.body;
    if (!name || !path) {
        return res.status(400).json({ success: false, message: 'Se requiere nombre (name) y ruta (path) del plugin.' });
    }

    const success = await kernel.loadAndRegister({ name, path });

    if (success) {
        res.status(201).json({ success: true, message: `Plugin '${name}' registrado exitosamente.` });
    } else {
        res.status(500).json({ success: false, message: `Fallo al registrar el plugin '${name}'.` });
    }
});

app.delete('/plugins/unregister/:pluginName', (req, res) => {
    const { pluginName } = req.params;
    kernel.unregister(pluginName);
    res.status(200).json({ success: true, message: `Plugin '${pluginName}' desregistrado.` });
});


app.listen(port, () => {
    console.log(`Servidor del Microkernel escuchando en http://localhost:${port}`);
    console.log('Plugins actualmente cargados:', kernel.getRegisteredPlugins());
    console.log('-------------------------------------');
});
