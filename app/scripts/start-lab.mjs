// Yerel fiziksel cihaz provası; üretim/dağıtım derlemesi DEĞİLDİR.
// Kullanım: node scripts/start-lab.mjs [--tunnel]
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args.length > 1 || args.some((arg) => arg !== '--tunnel')) {
  console.error('Kullanım: node scripts/start-lab.mjs [--tunnel]');
  process.exit(2);
}
if (process.env.NODE_ENV === 'production') {
  console.error('Lab geliştirme sunucusu NODE_ENV=production ile başlatılamaz.');
  process.exit(2);
}
const env = { ...process.env, EXPO_PUBLIC_LAB: '1' };
delete env.PHARMIND_LAB_BUILD;
const cwd = fileURLToPath(new URL('../', import.meta.url));
console.log('Pharmind Lab — yalnızca yerel test, yayımlanmış klinik içerik değildir.');
console.log('Expo terminalindeki exp:// adresinin sonuna /--/lab ekleyip telefonda açın.');
console.log('iPhone: aynı Expo hesabına giriş yapın; Android: Expo Go kullanın.');
console.log('LAN varsayılandır; --tunnel yalnızca gerektiğinde kullanılır.');
const result = spawnSync('npx', ['expo', 'start', '--go', '--clear', ...args], {
  cwd, env, stdio: 'inherit', shell: process.platform === 'win32',
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
