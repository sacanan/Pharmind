import { claimHash, contentHash, coreEntries, hashContext } from '../contentHash';
import { pilotReadiness } from '../pilot-readiness';
import { bindSourceReview, sourceReviewHash, sourceReviewStatus } from '../source-review';
import { approvedPack, draftPack, lockFor, sealPack } from '../testing/helpers';
import type { CaseDecision, ContentPack, Source } from '../types';
import {
  packWarnings,
  supportsUnsuitableRating,
  validateApprovals,
  validateDraftPack,
  validatePack,
  validatePackForRelease,
} from '../validate-pack';

const joined = (p: string[]): string => p.join(' | ');
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const HUMAN = { by: 'Sentetik Kaynak İnceleyici (gerçek kişi değil)', on: '2026-11-02', location: 'sentetik konum (gerçek kaynak değil)' };

function decisionsOf(p: ContentPack): CaseDecision[] {
  return p.cases.flatMap((c) => [...c.decisions, ...(c.followUp ? [c.followUp.decision] : [])]);
}
function sealed(change: (p: ContentPack) => void): ContentPack {
  const p = approvedPack();
  change(p);
  return sealPack(p);
}
const decisionWithUnsuitable = (p: ContentPack, id: string): CaseDecision =>
  decisionsOf(p).find((d) => d.id === id) as CaseDecision;
const unsuitableIdx = (d: CaseDecision): number => d.options.findIndex((o) => o.rating === 'uygunDegil');

describe('2A-3A: seçenek bazlı iddia eşlemesi (option.claimIds)', () => {
  it('eşlemesiz eski onaylı paket aynen geçer (geriye uyum)', () => {
    expect(validateApprovals(approvedPack())).toEqual([]);
  });

  it('POZİTİF: uygunDegil seçeneği kendi güçlü iddiasına bağlanır', () => {
    const p = sealed((q) => {
      const d = decisionWithUnsuitable(q, 'd1');
      d.options[unsuitableIdx(d)].claimIds = ['syn-c-002'];
    });
    expect(validatePack(p)).toEqual([]);
    expect(validateApprovals(p)).toEqual([]);
  });

  it('NEGATİF ÇAPRAZ: karardaki güçlü iddia, zayıf iddiaya bağlı uygunDegil seçeneği kurtarmaz', () => {
    const p = sealed((q) => {
      const d = decisionWithUnsuitable(q, 'd1');
      // karar düzeyinde syn-c-002 güçlü (karar düzeyi kuralı geçer); seçenek yalnızca zayıf syn-c-001'e bağlı
      expect(d.claimIds).toEqual(expect.arrayContaining(['syn-c-001', 'syn-c-002']));
      d.options[unsuitableIdx(d)].claimIds = ['syn-c-001'];
    });
    const claim1 = p.claims.find((c) => c.id === 'syn-c-001');
    expect(claim1 && supportsUnsuitableRating(claim1)).toBe(false);
    expect(validatePack(p)).toEqual([]);
    expect(joined(validateApprovals(p))).toContain('KENDİ iddiaları arasında yerleşik');
  });

  it('NEGATİF ÇAPRAZ: karar kısmen eşlenmişse eşlenmemiş uygunDegil seçeneği kabul edilmez', () => {
    const p = sealed((q) => {
      const d = decisionWithUnsuitable(q, 'd1');
      const other = d.options.findIndex((o) => o.rating !== 'uygunDegil');
      d.options[other].claimIds = ['syn-c-002'];
    });
    expect(joined(validateApprovals(p))).toContain('kendi iddiası yok');
    expect(validatePackForRelease(p, lockFor(p)).length).toBeGreaterThan(0);
  });

  it('eşleme hiç yoksa karar düzeyi kuralı sürer (kontrollü geriye uyum; sınır belgelenmiştir)', () => {
    const p = approvedPack();
    expect(decisionsOf(p).every((d) => d.options.every((o) => o.claimIds === undefined))).toBe(true);
    expect(validateApprovals(p)).toEqual([]);
  });

  it('yapısal: bilinmeyen, boş, tekrarlı ve karar dışı iddia reddedilir', () => {
    const mk = (ids: string[]): string => {
      const p = approvedPack();
      const d = decisionWithUnsuitable(p, 'd3');
      d.options[unsuitableIdx(d)].claimIds = ids;
      return joined(validatePack(p));
    };
    expect(mk(['nope'])).toContain('bilinmeyen iddia "nope"');
    expect(mk([])).toContain('claimIds boş olamaz');
    expect(mk(['syn-c-003', 'syn-c-003'])).toContain('tekrar eden');
    expect(mk(['syn-c-001'])).toContain('kararın claimIds listesinde yok');
  });

  it('şekil: claimIds metin listesi olmalı', () => {
    const p = approvedPack();
    const d = decisionWithUnsuitable(p, 'd3');
    (d.options[0] as unknown as { claimIds: unknown }).claimIds = 'syn-c-003';
    expect(joined(validatePack(p))).toContain('metin listesi olmalı');
  });

  it('çelişkili iddia seçeneğe dayanak olamaz', () => {
    const p = sealed((q) => {
      const d = decisionWithUnsuitable(q, 'd3');
      d.options[unsuitableIdx(d)].claimIds = ['syn-c-003'];
      const c = q.claims.find((x) => x.id === 'syn-c-003');
      if (c) {
        c.certainty = 'celiskili';
        c.certaintyRationale = 'sentetik çelişki';
      }
    });
    expect(joined(validateApprovals(p))).toContain('çelişkili');
  });

  it('HASH: eşleme onay özetine girer, çekirdeğe (öğrenme kimliğine) girmez; eşlemesiz özetler değişmez', () => {
    const base = approvedPack();
    const mapped = clone(base);
    const d = decisionWithUnsuitable(mapped, 'd3');
    d.options[unsuitableIdx(d)].claimIds = ['syn-c-003'];
    const c0 = base.cases[0];
    const c1 = mapped.cases[0];
    expect(contentHash(c1, hashContext(mapped))).not.toBe(contentHash(c0, hashContext(base)));
    expect(coreEntries(mapped)).toEqual(coreEntries(base));
    // sealPack olmadan onay düşer: eşleme sonradan eklenirse eski onay geçersizdir
    expect(joined(validateApprovals(mapped))).toContain('özet eşleşmiyor');
  });

  it('uyarı: eşlemesiz uygunDegil seçeneği taslakta da bildirilir', () => {
    expect(joined(packWarnings(draftPack()))).toContain('seçenek bazlı iddia (option.claimIds) yok');
  });
});

describe('2A-3A: kaynak incelemesi kaydı ayrı bir durumdur', () => {
  const withReview = (p: ContentPack): ContentPack => {
    p.sourceReviews = p.sources.map((s) => bindSourceReview(s, p, HUMAN));
    return p;
  };

  it('durumlar: yok → guncel → eskimis', () => {
    const p = approvedPack();
    const s = p.sources[0];
    expect(sourceReviewStatus(s, p)).toBe('yok');
    withReview(p);
    expect(sourceReviewStatus(s, p)).toBe('guncel');
    const claim = p.claims.find((c) => c.sourceRefs.some((r) => r.sourceId === s.id));
    if (claim) claim.sourceRefs[0].quote = `${claim.sourceRefs[0].quote ?? ''} değişti`;
    expect(sourceReviewStatus(s, p)).toBe('eskimis');
  });

  it('iddia metni değişirse kaynak incelemesi eskimez; künye değişirse eskir', () => {
    const p = withReview(approvedPack());
    const s = p.sources[0];
    const before = sourceReviewHash(s, p);
    p.claims[0].text += ' farklı';
    expect(sourceReviewHash(s, p)).toBe(before);
    const t: Source = { ...s, title: `${s.title} (başka)` };
    expect(sourceReviewHash(t, p)).not.toBe(before);
  });

  it('kayıt eklemek hiçbir onay veya kilit özetini DEĞİŞTİRMEZ ve bilimsel onay üretmez', () => {
    const base = approvedPack();
    const withRec = withReview(clone(base));
    const ctxA = hashContext(base);
    const ctxB = hashContext(withRec);
    expect(withRec.claims.map((c) => claimHash(c, ctxB))).toEqual(base.claims.map((c) => claimHash(c, ctxA)));
    expect(withRec.cards.map((c) => contentHash(c, ctxB))).toEqual(base.cards.map((c) => contentHash(c, ctxA)));
    expect(coreEntries(withRec)).toEqual(coreEntries(base));
    expect(validatePackForRelease(withRec, lockFor(withRec))).toEqual([]);

    // Kaynak incelemesi var ama eczacı onayı (review) ve otomatik denetim yok → onaylı içerik yine geçemez
    const noReview = withReview(clone(base));
    noReview.claims.forEach((c) => {
      delete c.review;
      c.autoCheck = 'beklemede';
    });
    const out = joined(validateApprovals(noReview));
    expect(out).toContain('insan onay kaydı (review) yok');
    expect(out).toContain('otomatik kaynak denetimi tamamlanmamış');
  });

  it('yapı: bilinmeyen kaynak, boş alan, yer tutucu, kötü özet, tekrar, bilinmeyen alan', () => {
    const p = approvedPack();
    p.sourceReviews = [
      { sourceId: 'yok-src', by: '', on: '2026-13-40', location: '[TASLAK konum]', reviewedHash: 'bozuk' },
      { ...bindSourceReview(p.sources[0], p, HUMAN) },
      { ...bindSourceReview(p.sources[0], p, HUMAN), verified: true } as never,
    ];
    const out = joined(validatePack(p));
    for (const m of ['bilinmeyen kaynak', 'by boş', 'on YYYY-AA-GG', 'location yer tutucu', 'reviewedHash biçimi', 'tekrar ediyor', 'bilinmeyen alan "verified"']) {
      expect(out).toContain(m);
    }
  });

  it('model çıktısında kaynak incelemesi reddedilir', () => {
    const p = draftPack();
    p.sourceReviews = [bindSourceReview(p.sources[0], p, HUMAN)];
    expect(joined(validateDraftPack(p))).toContain('model çıktısında kaynak incelemesi');
  });

  it('uyarı: kayıt yok / eskimiş bildirilir', () => {
    const p = draftPack();
    expect(joined(packWarnings(p))).toContain('insan kaynak incelemesi kaydı yok');
    p.sourceReviews = p.sources.map((s) => ({ ...bindSourceReview(s, p, HUMAN), reviewedHash: 'h1:0000000000000000' }));
    expect(joined(packWarnings(p))).toContain('eskimiş');
  });
});

describe('2A-3A: yeni kaynak türleri', () => {
  it('sistematik-derleme ve meta-analiz geçerli türdür', () => {
    const p = draftPack();
    p.sources[2].type = 'sistematik-derleme';
    p.sources.push({ ...p.sources[2], id: 'src-syn-meta', type: 'meta-analiz' });
    expect(validatePack(p)).toEqual([]);
  });

  it('tür tek başına kalite garantisi değildir: yüksek riskli iddia yalnızca meta-analize dayanamaz', () => {
    const p = sealed((q) => {
      q.sources.forEach((s) => {
        s.type = 'meta-analiz';
      });
    });
    expect(joined(validateApprovals(p))).toContain('birincil kaynağa');
  });

  it('mevcut türlerle ilgili özetler değişmez', () => {
    const p = draftPack();
    expect(claimHash(p.claims[0], hashContext(p))).toBe('h1:be22ee51bc92845e');
  });
});

describe('2A-3A: pilot kapısı (opt-in; schemaVersion 1 korunur)', () => {
  function pilotReady(): ContentPack {
    const p = approvedPack();
    p.claims.forEach((c) => {
      c.certainty ??= 'sinirli';
      c.certaintyRationale = 'sentetik gerekçe (gerçek değil)';
    });
    p.cards.forEach((c) => {
      c.learningObjective = 'sentetik hedef';
    });
    for (const d of decisionsOf(p)) {
      d.learningObjective = 'sentetik hedef';
      const strong = (d.claimIds ?? []).filter((id) => {
        const c = p.claims.find((x) => x.id === id);
        return c && supportsUnsuitableRating(c);
      });
      d.options.forEach((o) => {
        if (o.rating === 'uygunDegil') o.claimIds = strong;
      });
    }
    p.sourceReviews = p.sources.map((s) => bindSourceReview(s, p, HUMAN));
    return sealPack(p);
  }

  it('eski taslak ve onaylı paketler pilot kapısından geçmez, ama mevcut doğrulayıcılar etkilenmez', () => {
    expect(pilotReadiness(draftPack()).problems.length).toBeGreaterThan(0);
    expect(validatePack(draftPack())).toEqual([]);
    expect(validateApprovals(approvedPack())).toEqual([]);
    expect(approvedPack().schemaVersion).toBe(1);
  });

  it('alanları eksiksiz sentetik paket geçer', () => {
    expect(pilotReadiness(pilotReady()).problems).toEqual([]);
  });

  it.each([
    ['certainty', (p: ContentPack) => void delete p.claims[0].certainty, 'certainty'],
    ['gerekçe', (p: ContentPack) => void delete p.claims[0].certaintyRationale, 'certaintyRationale'],
    ['kart hedefi', (p: ContentPack) => void delete p.cards[0].learningObjective, 'öğrenme hedefi'],
    ['karar hedefi', (p: ContentPack) => void delete p.cases[0].decisions[0].learningObjective, 'öğrenme hedefi'],
    ['seçenek eşlemesi', (p: ContentPack) => void delete p.cases[0].decisions[2].options[0].claimIds, 'seçenek bazlı iddia'],
  ])('eksik %s pilotta engeller', (_n, mutate, text) => {
    const p = pilotReady();
    mutate(p);
    expect(joined(pilotReadiness(p).problems)).toContain(text);
  });

  it('doz iddiası yapılandırılmış doz olmadan geçemez; doz tuz/elementel dayanağını taşır', () => {
    const p = pilotReady();
    p.claims[0].kind = 'doz';
    p.claims[0].risk = 'yuksek';
    expect(joined(pilotReadiness(p).problems)).toContain('yapılandırılmış doz');
    p.claims[0].dose = { amount: 100, unit: 'mg', population: 'sentetik', basis: 'elementel', substance: 'sentetik madde' };
    expect(joined(pilotReadiness(p).problems)).not.toContain('yapılandırılmış doz');
    p.claims[0].dose.basis = 'uygulanmaz';
    expect(joined(pilotReadiness(p).warnings)).toContain('"uygulanmaz"');
    // 2A-3B: magnezyum pilotunda "uygulanmaz" engelleyicidir (yalnızca pilot kapısı)
    expect(joined(pilotReadiness(p, { strictDoseBasis: true }).problems)).toContain('"uygulanmaz" olamaz');
    p.topic = 'Magnezyum takviyesi';
    expect(joined(pilotReadiness(p).problems)).toContain('"uygulanmaz" olamaz');
    p.claims[0].dose.basis = 'elementel';
    expect(joined(pilotReadiness(p).problems)).not.toContain('"uygulanmaz" olamaz');
    p.claims[0].dose.basis = 'uygulanmaz';
    p.topic = 'sentetik';
    // yapısal doz kuralları (miktar/birim/popülasyon/madde) mevcut doğrulayıcıdadır
    p.claims[0].dose = { amount: 0, unit: 'mg', population: '', basis: 'tuz' };
    expect(joined(validatePack(p))).toEqual(expect.stringContaining('doz miktarı'));
  });

  it('onaylı iddianın kaynağı için güncel kaynak incelemesi şart; yoksa/eskiyse engeller', () => {
    const p = pilotReady();
    p.sourceReviews = [];
    expect(joined(pilotReadiness(p).problems)).toContain('insan kaynak incelemesi kaydı yok');
    const q = pilotReady();
    q.sourceReviews = q.sourceReviews?.map((r) => ({ ...r, reviewedHash: 'h1:0000000000000000' }));
    expect(joined(pilotReadiness(q).problems)).toContain('eskimiş');
  });

  it('taslak iddia için eksik kaynak incelemesi yalnızca uyarıdır', () => {
    const p = pilotReady();
    p.sourceReviews = [];
    p.claims.forEach((c) => delete c.review);
    const r = pilotReadiness(p);
    expect(joined(r.problems)).not.toContain('kaynak incelemesi');
    expect(joined(r.warnings)).toContain('onaydan önce eklenmeli');
  });

  it('geçersiz yapı pilot kapısında açıkça engellenir', () => {
    const p = pilotReady();
    p.cards[0].claimIds = ['nope'];
    expect(joined(pilotReadiness(p).problems)).toContain('paket yapısı geçerli olmalı');
  });
});
