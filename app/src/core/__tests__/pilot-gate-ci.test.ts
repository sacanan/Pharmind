import { registeredPacks } from '../../content/packs';
import { pilotReadiness } from '../pilot-readiness';
import { validateDraftPack } from '../validate-pack';
import { draftPack } from '../testing/helpers';
import type { ContentPack } from '../types';

declare const __dirname: string;
declare const require: (name: string) => unknown;
interface Fs {
  existsSync(path: string): boolean;
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: string): string;
}
const fs = require('fs') as Fs;
const path = require('path') as { join(...p: string[]): string };

/**
 * 2A-3B: pilotReadiness kapısını CI'da AKTİF tutar.
 * 2A-3C: `drafts/magnezyum-gunluk-taslak.json` iki kaynaktan (emc SmPC, MedlinePlus) sınırlı bir taslaktır; eczacı
 * onayı/kaynak incelemesi YOKTUR. Kaynak/alıntı uydurulmaz.
 * Taslak paketler `src/content/drafts/*.json` altına konduğunda bu test onları OTOMATİK olarak
 * kapıdan geçirir: 'taslak' olmayan öğe veya kapı sorunu testi düşürür. Kaydı/onayı/kilidi değiştirmez.
 */
const DRAFTS_DIR = path.join(__dirname, '..', '..', 'content', 'drafts');
const draftFiles = fs.existsSync(DRAFTS_DIR) ? fs.readdirSync(DRAFTS_DIR).filter((f: string) => f.endsWith('.json')) : [];

describe('2A-3B: pilot kapısı CI koruması', () => {
  it('registeredPacks boş kalır (taslak yayına girmez)', () => {
    expect(registeredPacks).toEqual([]);
  });

  it('kapı gerçekten çalışıyor: pilot alanları eksik sentetik taslak engellenir', () => {
    expect(pilotReadiness(draftPack()).problems.length).toBeGreaterThan(0);
  });

  it('sentetik taslakta uydurma onay/doğrulama yok', () => {
    const p = draftPack();
    expect(p.claims.some((c) => c.review !== undefined)).toBe(false);
    expect(p.claims.some((c) => c.autoCheck === 'kaynak-eslesti')).toBe(false);
    expect(p.sourceReviews ?? []).toEqual([]);
  });

  if (draftFiles.length === 0) {
    it('gerçek taslak paket henüz yok (kaynak doğrulaması bekliyor): kapı yalnızca sentetik fixture ile sınanır', () => {
      expect(draftFiles).toEqual([]);
    });
  }

  if (draftFiles.length > 0) it.each(draftFiles.map((f) => [f]))('gerçek taslak %s: tamamı taslak, onaysız, pilot kapısından temiz', (file: string) => {
    const pack = JSON.parse(fs.readFileSync(path.join(DRAFTS_DIR, file), 'utf8')) as ContentPack;
    expect([...pack.cards, ...pack.cases].every((i) => i.status === 'taslak')).toBe(true);
    expect(pack.claims.every((c) => c.review === undefined && c.autoCheck !== 'kaynak-eslesti')).toBe(true);
    expect(pack.sourceReviews ?? []).toEqual([]);
    expect(validateDraftPack(pack)).toEqual([]);
    expect(pilotReadiness(pack, { strictDoseBasis: true }).problems).toEqual([]);
  });
});
