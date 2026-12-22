// Abre el sistema a los telefonos de la misma red wifi. Uso: npm run telefono
import { spawnSync, spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';
if (!process.env.KISAI_CLAVE) { console.error('Falta tu clave. Agrega KISAI_CLAVE=tu-clave en .env.local y vuelve a correr npm run telefono.'); process.exit(1); }
const ip = Object.values(networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal)?.address;
if (!ip) { console.error('No encontre una red. Conecta la computadora al wifi.'); process.exit(1); }
if (spawnSync('npx', ['next', 'build'], { stdio: 'inherit' }).status) process.exit(1);
console.log(`\nEn tu telefono, con el mismo wifi, abre http://${ip}:3220/admin (usuario: kisai)\n`);
const s = spawn('npx', ['next', 'start', '-H', '0.0.0.0', '-p', '3220'], { stdio: 'inherit' });
for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => s.kill(x));
s.on('exit', c => process.exit(c ?? 0));
