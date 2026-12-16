import { cardCoreHash, claimHash, claimsMap, contentHash, coreEntries, hashContext } from '../contentHash';
import { approvedPack, draftPack, lockFor, sealPack } from '../testing/helpers';
import {
  packWarnings,
  supportsUnsuitableRating,
  validateApprovals,
  validateDraftPack,
  validatePack,
  validatePackForRelease,
} from '../validate-pack';
import type { Claim, ContentPack, DoseSpec } from '../types';

const joined = (p: string[]): string => p.join(' | ');
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Onaylı sentetik paketi değiştirir ve yeniden mühürler (yalnızca sınanan kural başarısız olur). */
function sealed(change: (p: ContentPack) => void): ContentPack {
  const p = approvedPack();
  change(p);
  return sealPack(p);
}
const claim = (p: ContentPack, id: string): Claim => p.claims.find((c) => c.id === id) as Claim;

const DOSE: DoseSpec = {
  amount: 300,
  unit: 'mg',
  population: 'yetişkin (sentetik)',
  basis: 'elementel',
  substance: 'magnezyum',
};

/**
 * GERİYE UYUMLULUK: 2A-1'den ÖNCE (origin/main) hesaplanmış özetler. Yeni alanları taşımayan içerik
 * için hiçbir özet değişmemelidir; değişirse mevcut onaylar ve release-lock bozulur.
 */
describe('2A-1: eski içerik için özetler DEĞİŞMEZ', () => {
  const pack = draftPack();
  const ctx = hashContext(pack);
  it('iddia onay özetleri', () => {
    expect(Object.fromEntries(pack.claims.map((c) => [c.id, claimHash(c, ctx)]))).toEqual({
      'syn-c-001': 'h1:be22ee51bc92845e',
      'syn-c-002': 'h1:ae432e232f87b962',
      'syn-c-003': 'h1:851ca1b6a87c2409',
    });
  });
  it('çekirdek (öğrenme kimliği) özetleri', () => {
    expect(coreEntries(pack, false)).toEqual({
      'syn-k-001': 'h1:2493bdc6e8c132cd',
      'syn-k-002': 'h1:40bf2ec4f856d3e1',
      'case:syn-v-001:d1': 'h1:54c1218f278104a0',
      'case:syn-v-001:d2': 'h1:cc52728b844e890a',
      'case:syn-v-001:d3': 'h1:b8a5cdaf9bf2f580',
      'case:syn-v-001:followup': 'h1:385269596e0a62a4',
    });
  });
  it('kart ve vaka onay özetleri', () => {
    expect(contentHash(pack.cards[0], ctx)).toBe('h1:5769b9dbfac2a736');
    expect(contentHash(pack.cards[1], ctx)).toBe('h1:b78a02ab6eb42a8e');
    expect(contentHash(pack.cases[0], ctx)).toBe('h1:ccb61837db44864c');
  });
});

describe('2A-1: certainty ve gerekçe', () => {
  it('geçerli üç değer kabul edilir (gerekçe sinirli/celiskili için zorunlu)', () => {
    const p = draftPack();
    claim(p, 'syn-c-001').certainty = 'yerlesik';
    claim(p, 'syn-c-002').certainty = 'sinirli';
    claim(p, 'syn-c-002').certaintyRationale = 'Tek küçük çalışma (sentetik)';
    claim(p, 'syn-c-003').certainty = 'celiskili';
    claim(p, 'syn-c-003').certaintyRationale = 'Kaynaklar farklı sonuç veriyor (sentetik)';
    expect(validatePack(p)).toEqual([]);
    expect(validateDraftPack(p)).toEqual([]);
  });

  it.each([
    ['geçersiz değer', { certainty: 'kesin' }, 'kesinlik (certainty) geçersiz'],
    ['sinirli gerekçesiz', { certainty: 'sinirli' }, 'gerekçe (certaintyRationale) zorunlu'],
    ['celiskili boş gerekçe', { certainty: 'celiskili', certaintyRationale: '  ' }, 'gerekçe'],
    ['gerekçe tek başına', { certaintyRationale: 'x' }, 'certainty yok'],
  ])('reddedilir: %s', (_n, patch, msg) => {
    const p = draftPack();
    Object.assign(claim(p, 'syn-c-001'), patch);
    expect(joined(validatePack(p))).toContain(msg);
  });

  it('yerlesik için gerekçe zorunlu değil', () => {
    const p = draftPack();
    claim(p, 'syn-c-001').certainty = 'yerlesik';
    expect(validatePack(p)).toEqual([]);
  });

  it('onayda: kanıt düzeyi "uzman" olan iddia "yerlesik" onaylanamaz; evidence ile certainty ayrı alanlardır', () => {
    const p = sealed((x) => {
      claim(x, 'syn-c-001').evidence = 'uzman';
      claim(x, 'syn-c-001').certainty = 'yerlesik';
    });
    expect(joined(validateApprovals(p))).toContain('"uzman" olan iddia "yerlesik"');
    // aynı "uzman" kanıt, daha düşük kesinlikle onaylanabilir
    const ok = sealed((x) => {
      claim(x, 'syn-c-001').evidence = 'uzman';
      claim(x, 'syn-c-001').certainty = 'sinirli';
      claim(x, 'syn-c-001').certaintyRationale = 'Uzman görüşü; sınırlı (sentetik)';
    });
    expect(validateApprovals(ok)).toEqual([]);
  });

  it('kılavuz kanıtlı bir iddia "sinirli" olabilir (kanıt türü ≠ kesinlik)', () => {
    const p = sealed((x) => {
      claim(x, 'syn-c-003').certainty = 'sinirli';
      claim(x, 'syn-c-003').certaintyRationale = 'Kılavuz zayıf öneri düzeyinde (sentetik)';
    });
    expect(validateApprovals(p)).toEqual([]);
  });
});

describe('2A-1: kesinlik dili uyarısı (yalnızca uyarı, sınırlı)', () => {
  it('belirsiz iddia + kesinlik sözcüğü: UYARI verir, engellemez', () => {
    const p = draftPack();
    const c = claim(p, 'syn-c-001');
    c.certainty = 'celiskili';
    c.certaintyRationale = 'Çelişkili (sentetik)';
    c.text = 'Bu bileşik kesinlikle etkilidir (sentetik)';
    expect(validatePack(p)).toEqual([]);
    expect(joined(packWarnings(p))).toContain('sözcük taraması');
  });
  it('yerlesik iddiada bu uyarı üretilmez', () => {
    const p = draftPack();
    const c = claim(p, 'syn-c-001');
    c.certainty = 'yerlesik';
    c.text = 'Bu bileşik kesinlikle etkilidir (sentetik)';
    expect(joined(packWarnings(p))).not.toContain('sözcük taraması');
  });
  it('SINIR: sözcük listesi dışındaki kesin dil yakalanmaz (bilimsel doğruluk denetlenmez)', () => {
    const p = draftPack();
    const c = claim(p, 'syn-c-001');
    c.certainty = 'sinirli';
    c.certaintyRationale = 'Sınırlı (sentetik)';
    c.text = 'Bu bileşik herkeste işe yarar (sentetik)';
    expect(joined(packWarnings(p))).not.toContain('sözcük taraması');
  });
});

describe('2A-1: yapılandırılmış doz', () => {
  const withDose = (dose: unknown, kind: Claim['kind'] = 'doz'): ContentPack => {
    const p = draftPack();
    const c = claim(p, 'syn-c-001');
    c.kind = kind;
    if (kind === 'doz') c.risk = 'yuksek';
    c.dose = dose as DoseSpec;
    return p;
  };

  it('geçerli elementel ve tuz dozu kabul edilir', () => {
    expect(validatePack(withDose(DOSE))).toEqual([]);
    expect(
      validatePack(withDose({ ...DOSE, basis: 'tuz', substance: 'magnezyum sitrat', frequency: 'günde 1 kez' })),
    ).toEqual([]);
    expect(validatePack(withDose({ amount: 5, unit: 'mg', population: 'yetişkin', basis: 'uygulanmaz' }))).toEqual([]);
  });

  it.each([
    ['sıfır miktar', { ...DOSE, amount: 0 }, 'pozitif'],
    ['negatif miktar', { ...DOSE, amount: -5 }, 'pozitif'],
    ['sonsuz miktar', { ...DOSE, amount: Infinity }, 'pozitif'],
    ['metin miktar', { ...DOSE, amount: '300' }, 'pozitif'],
    ['bilinmeyen birim', { ...DOSE, unit: 'kaşık' }, 'birimi geçersiz'],
    ['boş popülasyon', { ...DOSE, population: ' ' }, 'popülasyon boş'],
    ['dayanak yok', { ...DOSE, basis: undefined }, 'dayanağı (basis)'],
    ['tuz dozunda madde yok', { ...DOSE, basis: 'tuz', substance: undefined }, 'madde adı (substance) zorunlu'],
    ['elementel dozda madde yok', { ...DOSE, substance: '' }, 'madde adı (substance) zorunlu'],
    ['bilinmeyen alan', { ...DOSE, form: 'x' }, 'bilinmeyen alan "form"'],
  ])('reddedilir: %s', (_n, dose, msg) => {
    expect(joined(validatePack(withDose(dose)))).toContain(msg);
  });

  it('doz yalnızca "doz" türü iddiada olabilir', () => {
    expect(joined(validatePack(withDose(DOSE, 'mekanizma')))).toContain('yalnızca "doz" türü');
  });

  it('nesne olmayan doz istisna fırlatmaz, şekil hatası verir', () => {
    expect(joined(validatePack(withDose('300 mg')))).toContain('dose: nesne olmalı');
    expect(joined(validatePack(withDose([])))).toContain('dose: nesne olmalı');
  });

  it('doz iddiasında yapılandırılmış doz yoksa yalnızca UYARI', () => {
    const p = withDose(undefined);
    delete (claim(p, 'syn-c-001') as { dose?: unknown }).dose;
    expect(validatePack(p)).toEqual([]);
    expect(joined(packWarnings(p))).toContain('yapılandırılmış doz (dose) yok');
  });
});

describe('2A-1: öğrenme hedefi', () => {
  it('kart ve karar için kabul edilir; boş olanı reddedilir', () => {
    const p = draftPack();
    p.cards[0].learningObjective = 'Sentetik: kavramı ayırt edebilmek';
    p.cases[0].decisions[0].learningObjective = 'Sentetik: riski tanımak';
    expect(validatePack(p)).toEqual([]);
    p.cards[0].learningObjective = '  ';
    p.cases[0].decisions[0].learningObjective = '';
    const msg = joined(validatePack(p));
    expect(msg).toContain(`kart ${p.cards[0].id}: öğrenme hedefi`);
    expect(msg).toContain('karar d1: öğrenme hedefi');
  });
  it('olmayan hedef yalnızca uyarıdır', () => {
    expect(joined(packWarnings(draftPack()))).toContain('öğrenme hedefi (learningObjective) yok');
  });
  it('onaylı pakette hedefli kart/karar yayın kapısından geçer', () => {
    const p = sealed((x) => {
      x.cards[0].learningObjective = 'Sentetik hedef';
      x.cases[0].decisions[0].learningObjective = 'Sentetik hedef';
    });
    expect(validatePackForRelease(p, lockFor(p))).toEqual([]);
  });
});

describe('2A-1: hash kapsamı', () => {
  const base = approvedPack();
  const ctxOf = (p: ContentPack) => hashContext(p);

  it('öğrenme hedefi: onay özetini değiştirir, çekirdeği DEĞİŞTİRMEZ', () => {
    const p = clone(base);
    const before = { core: coreEntries(p), card: contentHash(p.cards[0], ctxOf(p)), dec: contentHash(p.cases[0], ctxOf(p)) };
    p.cards[0].learningObjective = 'Yeni hedef';
    p.cases[0].decisions[0].learningObjective = 'Yeni hedef';
    expect(coreEntries(p)).toEqual(before.core);
    expect(contentHash(p.cards[0], ctxOf(p))).not.toBe(before.card);
    expect(contentHash(p.cases[0], ctxOf(p))).not.toBe(before.dec);
    // onay mühürlenmeden bırakılırsa onay düşer
    expect(joined(validateApprovals(p))).toContain('özet eşleşmiyor');
  });

  it('certainty: iddia ve bağlı öğe onayını düşürür, çekirdeği DEĞİŞTİRMEZ', () => {
    const p = clone(base);
    const ctx0 = ctxOf(p);
    const coreBefore = coreEntries(p);
    const claimBefore = claimHash(claim(p, 'syn-c-002'), ctx0);
    claim(p, 'syn-c-002').certainty = 'sinirli';
    claim(p, 'syn-c-002').certaintyRationale = 'Değişti';
    expect(coreEntries(p)).toEqual(coreBefore);
    expect(claimHash(claim(p, 'syn-c-002'), ctxOf(p))).not.toBe(claimBefore);
    expect(joined(validateApprovals(p))).toContain('özet eşleşmiyor');
  });

  it('doz: onay özetini VE çekirdeği (öğrenme kimliği) değiştirir; kilit eski kimliği reddeder', () => {
    const p0 = approvedPack();
    const lock = lockFor(p0);
    const p = sealed((x) => {
      const c = claim(x, 'syn-c-003');
      c.kind = 'doz';
      c.risk = 'yuksek';
      c.dose = DOSE;
    });
    // aynı dozla yalnızca doz değerini değiştir: çekirdek değişir
    const p2 = clone(p);
    claim(p2, 'syn-c-003').dose = { ...DOSE, amount: 400 };
    expect(coreEntries(p2)).not.toEqual(coreEntries(p));
    // eski kilide karşı: kind/doz eklemek çekirdeği değiştirdi → yeni kimlik gerekir
    expect(joined(validatePackForRelease(p, lock))).toContain('yeni kimlik verin');
  });

  it('SINIR: tuz ↔ elementel dayanağı değişimi de çekirdeği değiştirir', () => {
    const a = sealed((x) => {
      const c = claim(x, 'syn-c-003');
      c.kind = 'doz';
      c.risk = 'yuksek';
      c.dose = DOSE;
    });
    const b = clone(a);
    claim(b, 'syn-c-003').dose = { ...DOSE, basis: 'tuz', substance: 'magnezyum oksit' };
    expect(coreEntries(b)).not.toEqual(coreEntries(a));
  });

  it('yeni alanlar kart çekirdeğine girmez (kartın kendi hedefi)', () => {
    const p = clone(base);
    const h = cardCoreHash(p.cards[0], claimsMap(p.claims));
    p.cards[0].learningObjective = 'x';
    expect(cardCoreHash(p.cards[0], claimsMap(p.claims))).toBe(h);
  });
});

describe('2A-1: THINK "uygunDegil" yalnızca açık destekle', () => {
  it('temel sentetik onaylı paket (yerleşik + etiket/kılavuz destekli) geçer', () => {
    const p = approvedPack();
    expect(validatePackForRelease(p, lockFor(p))).toEqual([]);
  });

  it('destekleyen iddia "sinirli" ise reddedilir', () => {
    const p = sealed((x) => {
      for (const c of x.claims) {
        c.certainty = 'sinirli';
        c.certaintyRationale = 'Sınırlı (sentetik)';
      }
    });
    expect(joined(validateApprovals(p))).toContain('"uygunDegil" seçeneği için yerleşik kesinlikte');
  });

  it('kesinlik alanı olmayan (eski) iddia dayanak sayılmaz', () => {
    const p = sealed((x) => x.claims.forEach((c) => delete c.certainty));
    expect(joined(validateApprovals(p))).toContain('"uygunDegil" seçeneği için');
  });

  it('yerleşik ama yalnızca "derleme" kanıtlı iddia dayanak sayılmaz', () => {
    const p = sealed((x) => {
      for (const d of x.cases[0].decisions) d.claimIds = ['syn-c-001'];
      x.cases[0].followUp!.decision.claimIds = ['syn-c-001'];
      claim(x, 'syn-c-001').certainty = 'yerlesik';
    });
    expect(supportsUnsuitableRating(claim(p, 'syn-c-001'))).toBe(false);
    expect(joined(validateApprovals(p))).toContain('"uygunDegil" seçeneği için');
  });

  it('bağlı bir iddia çelişkiliyse, yanında güçlü iddia olsa bile reddedilir', () => {
    const p = sealed((x) => {
      const c = claim(x, 'syn-c-001');
      c.certainty = 'celiskili';
      c.certaintyRationale = 'Çelişkili (sentetik)';
    });
    expect(joined(validateApprovals(p))).toContain('çelişkili iddia (syn-c-001) üzerine "uygunDegil"');
  });

  it('uygunDegil seçeneği olmayan karar, zayıf iddiayla da onaylanabilir', () => {
    const p = sealed((x) => {
      for (const c of x.claims) delete c.certainty;
      for (const cs of x.cases) {
        for (const d of cs.decisions) d.options.forEach((o) => o.rating === 'uygunDegil' && (o.rating = 'kabul'));
        cs.followUp?.decision.options.forEach((o) => o.rating === 'uygunDegil' && (o.rating = 'kabul'));
      }
    });
    expect(validateApprovals(p)).toEqual([]);
  });

  it('taslakta engellemez, ama uyarır', () => {
    const p = draftPack();
    expect(validatePack(p)).toEqual([]);
    expect(joined(packWarnings(p))).toContain('"uygunDegil" seçeneğini destekleyen');
  });
});

describe('2A-1: onay/kilit semantiği korunur', () => {
  it('model çıktısı certainty/doz/hedef taşıyabilir ama yine onay üretemez', () => {
    const p = draftPack();
    claim(p, 'syn-c-001').certainty = 'yerlesik';
    p.cards[0].learningObjective = 'Sentetik hedef';
    expect(validateDraftPack(p)).toEqual([]);
    claim(p, 'syn-c-001').review = { by: 'x', on: '2026-11-01', contentHash: 'h1:0000000000000000' };
    expect(joined(validateDraftPack(p))).toContain('model çıktısında review kaydı olamaz');
  });
});
