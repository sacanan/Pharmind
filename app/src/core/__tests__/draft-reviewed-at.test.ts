import { demoCase } from '../../content/demo-case';
import { decisionCards } from '../case';
import { contentHash, coreEntries, hashContext } from '../contentHash';
import { pilotReadiness } from '../pilot-readiness';
import { approvedPack, draftPack } from '../testing/helpers';
import type { Card, ContentPack, PatientCase } from '../types';
import { validateCard, validateCase } from '../validate';
import { validateApprovals, validateDraftPack, validatePack } from '../validate-pack';

declare const __dirname: string;
declare const require: (name: string) => unknown;
const fs = require('fs') as { readFileSync(path: string, encoding: string): string };
const path = require('path') as { join(...p: string[]): string };

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const joined = (p: string[]): string => p.join(' | ');

const baseCard: Card = {
  id: 'k1',
  conceptIds: ['a'],
  prompt: 'Soru',
  options: ['A', 'B'],
  correctIndex: 0,
  explanation: '',
  source: 'Kaynak',
  reviewedAt: '2026-10-01',
  status: 'taslak',
};
const without = <T extends { reviewedAt?: string }>(item: T): T => {
  const c = clone(item);
  delete c.reviewedAt;
  return c;
};

describe('reviewedAt yalnızca taslakta isteğe bağlı', () => {
  it('taslak kart tarihsiz geçerlidir; tarihli taslak da geçerlidir', () => {
    expect(validateCard(without(baseCard))).toEqual([]);
    expect(validateCard(baseCard)).toEqual([]);
  });

  it('taslakta tarih yazılmışsa biçimi yine denetlenir', () => {
    expect(joined(validateCard({ ...baseCard, reviewedAt: '2026-13-40' }))).toContain('gözden geçirme tarihi');
    expect(joined(validateCard({ ...baseCard, reviewedAt: '' }))).toContain('gözden geçirme tarihi');
  });

  it.each(['onaylı', 'demo'] as const)('%s kartta tarih zorunludur', (status) => {
    const card = without({ ...baseCard, status });
    expect(joined(validateCard(card))).toContain('gözden geçirme tarihi');
  });

  it('geçersiz durumda tarih yine zorunludur', () => {
    const card = without({ ...baseCard, status: 'yayında' as never });
    const p = joined(validateCard(card));
    expect(p).toContain('gözden geçirme tarihi');
    expect(p).toContain('durum geçersiz');
  });

  it('vaka ve geri dönüş: taslakta tarihsiz geçerli, onaylıda zorunlu', () => {
    const draft = clone(demoCase) as PatientCase;
    draft.status = 'taslak';
    delete draft.reviewedAt;
    if (draft.followUp) {
      draft.followUp.status = 'taslak';
      delete draft.followUp.reviewedAt;
    }
    expect(validateCase(draft)).toEqual([]);
    // karar kartlarına dönüştürme tarihsiz taslakla çökmez
    expect(() => decisionCards([draft])).not.toThrow();
    expect(decisionCards([draft]).every((c) => !('reviewedAt' in c))).toBe(true);

    const approved = clone(draft);
    approved.status = 'onaylı';
    expect(joined(validateCase(approved))).toContain('gözden geçirme tarihi');
    if (approved.followUp) {
      approved.followUp.status = 'onaylı';
      approved.status = 'taslak';
      expect(joined(validateCase(approved))).toContain('geri dönüş: gözden geçirme tarihi');
    }
  });
});

describe('paket düzeyi: taslakta tarih yok, onaylıda var', () => {
  const stripDates = (pack: ContentPack): ContentPack => {
    const p = clone(pack);
    p.cards.forEach((c) => delete c.reviewedAt);
    p.cases.forEach((c) => {
      delete c.reviewedAt;
      if (c.followUp) delete c.followUp.reviewedAt;
    });
    return p;
  };

  it('tarihsiz sentetik taslak paket doğrulama, onay ve pilot kapısı raporlarında çökmez', () => {
    const pack = stripDates(draftPack());
    expect(validatePack(pack)).toEqual([]);
    expect(validateDraftPack(pack)).toEqual([]);
    expect(validateApprovals(pack)).toEqual([]);
    expect(() => pilotReadiness(pack)).not.toThrow();
  });

  it('onaylı pakette tarih eksikse onay doğrulayıcı reddeder', () => {
    const pack = stripDates(approvedPack());
    const p = joined(validateApprovals(pack));
    expect(p).toContain('onay tarihiyle');
    expect(joined(validatePack(pack))).toContain('gözden geçirme tarihi');
  });

  it('onaylı içerik: contentHash ve çekirdek özetler reviewedAt var/yok olmaksızın AYNI (kilit değişmez)', () => {
    const pack = approvedPack();
    const stripped = stripDates(pack);
    expect(coreEntries(stripped)).toEqual(coreEntries(pack));
    const ctx = hashContext(pack);
    const ctx2 = hashContext(stripped);
    pack.cards.forEach((c, i) => expect(contentHash(stripped.cards[i], ctx2)).toBe(contentHash(c, ctx)));
  });
});

describe('gerçek magnezyum taslağı', () => {
  const file = path.join(__dirname, '..', '..', 'content', 'drafts', 'magnezyum-gunluk-taslak.json');
  const pack = JSON.parse(fs.readFileSync(file, 'utf8')) as ContentPack;

  it('hiçbir öğede reviewedAt (sahte inceleme tarihi) yok; hepsi taslak ve onaysız', () => {
    expect(pack.cards.length).toBeGreaterThan(0);
    for (const c of pack.cards) {
      expect(c.reviewedAt).toBeUndefined();
      expect(c.status).toBe('taslak');
      expect(c.review).toBeUndefined();
    }
    expect(pack.claims.some((c) => c.review !== undefined || c.autoCheck === 'kaynak-eslesti')).toBe(false);
    expect(pack.sourceReviews ?? []).toEqual([]);
  });

  it('tarihsiz haliyle taslak olarak geçerli', () => {
    expect(validateDraftPack(pack)).toEqual([]);
  });
});
