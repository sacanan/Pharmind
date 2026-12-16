// Kaynak denetimi ve eczacı inceleme raporu (Stage 2A-2). Ağa çıkmaz; aynı paket aynı raporu üretir.
// Kullanım: node scripts/source-audit.mjs <paket.json> --out <klasör> [--format json|html|both] [--quiet]
// Çıkış kodu: 0 = rapor üretildi ve "hata" yok; 1 = "hata" var veya paket okunamadı/şekli bozuk; 2 = kullanım hatası.
// Rapor bilimsel onay DEĞİLDİR; kaynak metni doğrulaması yapmaz (bkz. docs/stage2a2-source-audit.md).
import { registerHooks } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Kaynak kodda uzantısız göreli içe aktarmalar var (`./contentHash`); Node'un yerleşik TypeScript
// soyma özelliği bunları çözmez. Yalnızca bu betik için `.ts` uzantısı denenir (yeni bağımlılık yok).
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/^\.\.?\//.test(specifier) && !/\.[a-z]+$/i.test(specifier) && context.parentURL) {
      const candidate = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(candidate))) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const usage = () => {
  console.error('Kullanım: node scripts/source-audit.mjs <paket.json> --out <klasör> [--format json|html|both] [--quiet]');
  process.exit(2);
};

const input = args.find((a, i) => !a.startsWith('--') && !['--out', '--format'].includes(args[i - 1]));
const outDir = flag('--out');
const format = flag('--format') ?? 'both';
if (!input || !outDir || !['json', 'html', 'both'].includes(format)) usage();

let pack;
try {
  pack = JSON.parse(readFileSync(resolve(input), 'utf8'));
} catch (err) {
  console.error(`Paket okunamadı veya geçerli JSON değil: ${input} (${err instanceof Error ? err.message : 'bilinmeyen hata'})`);
  process.exit(1);
}

const { buildAuditReport, renderAuditHtml, renderAuditJson } = await import(
  pathToFileURL(join(here, '../src/core/source-audit.ts')).href
);
const report = buildAuditReport(pack);
const base = report.pack ? report.pack.id.replace(/[^A-Za-z0-9._-]/g, '_') : 'gecersiz-paket';

mkdirSync(resolve(outDir), { recursive: true });
const written = [];
if (format !== 'html') {
  writeFileSync(join(resolve(outDir), `${base}.audit.json`), renderAuditJson(report));
  written.push(`${base}.audit.json`);
}
if (format !== 'json') {
  writeFileSync(join(resolve(outDir), `${base}.audit.html`), renderAuditHtml(report));
  written.push(`${base}.audit.html`);
}

if (!args.includes('--quiet')) {
  const s = report.summary;
  console.log(`Kaynak denetimi: ${s.claims} iddia, ${s.sources} kaynak, ${s.items} kart/karar`);
  console.log(`Hata: ${s.errors} · Uyarı: ${s.warnings} · Bilgi: ${s.infos}`);
  console.log(`Kaynak metni doğrulanan: ${s.textMatchVerified} (araç kaynaklara erişmez) · Eczacı onay kaydı olan iddia: ${s.pharmacistRecordsPresent}`);
  console.log('Bu rapor bilimsel onay DEĞİLDİR.');
  console.log(`Yazıldı: ${written.map((w) => join(outDir, w)).join(', ')}`);
}
process.exit(report.summary.errors > 0 ? 1 : 0);
