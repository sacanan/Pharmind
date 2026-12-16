import { approvedPack, draftPack } from '../testing/helpers';
import {
  buildAuditReport,
  escapeHtml,
  renderAuditHtml,
  renderAuditJson,
  type AuditClaim,
  type AuditReport,
} from '../source-audit';
import type { ContentPack } from '../types';
import { packWarnings } from '../validate-pack';

// Node tipleri tsconfig'te yüklü değil; yalnızca bu testin ihtiyacı olan yüzey bildirilir.
declare const __dirname: string;
declare const process: { execPath: string };
declare const require: (name: string) => never;
interface Fs {
  mkdtempSync(prefix: string): string;
  readFileSync(path: string, encoding: string): string;
  readdirSync(path: string): string[];
  rmSync(path: string, opts: { recursive: boolean; force: boolean }): void;
  writeFileSync(path: string, data: string): void;
}
const { spawnSync } = require('node:child_process') as unknown as {
  spawnSync(cmd: string, args: string[], opts: { encoding: string }): { status: number | null; stdout: string };
};
const { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } = require('node:fs') as unknown as Fs;
const { tmpdir } = require('node:os') as unknown as { tmpdir(): string };
const { join } = require('node:path') as unknown as { join(...p: string[]): string };

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const claimOf = (r: AuditReport, id: string): AuditClaim => r.claims.find((c) => c.id === id) as AuditClaim;
const codes = (c: AuditClaim): string[] => c.issues.map((i) => i.code);

describe('2A-2: kaynak denetimi, sentetik OLUMLU durumlar', () => {
  it('taslak paket: şekil sorunu yok, üç durum ayrı raporlanır, onay üretilmez', () => {
    const r = buildAuditReport(draftPack());
    expect(r.shapeProblems).toEqual([]);
    expect(r.summary.claims).toBe(3);
    expect(r.summary.errors).toBe(0);
    expect(r.summary.textMatchVerified).toBe(0);
    for (const c of r.claims) {
      expect(c.statuses.record).toBe('uygun');
      expect(c.statuses.textMatch).toBe('dogrulanmadi');
      expect(c.statuses.pharmacist).toBe('verilmedi');
    }
  });

  it('her iddia: kaynak, adres, konum, alıntı, erişim tarihi, risk, kesinlik, doz ve ilişkili öğe listelenir', () => {
    const p = draftPack();
    p.sources[0].url = 'https://example.org/etiket';
    p.sources[0].accessedAt = '2026-11-01';
    p.claims[1].certainty = 'sinirli';
    p.claims[1].certaintyRationale = 'Sentetik gerekçe';
    const c = claimOf(buildAuditReport(p), 'syn-c-002');
    expect(c.risk).toBe('yuksek');
    expect(c.severity).toBe('orta');
    expect(c.certainty).toBe('sinirli');
    expect(c.certaintyRationale).toBe('Sentetik gerekçe');
    expect(c.sourceRefs).toHaveLength(2);
    const ref = c.sourceRefs[0];
    expect(ref).toMatchObject({
      sourceId: 'src-syn-etiket',
      url: 'https://example.org/etiket',
      urlStatus: 'bicim-gecerli-erisilmedi',
      accessedAt: '2026-11-01',
    });
    expect(ref.locator).toContain('Bölüm 2');
    expect(ref.quote).toContain('alıntı 2');
    expect(c.linkedItems.map((l) => l.label)).toEqual(['kart syn-k-002', 'vaka syn-v-001, karar d2']);
  });

  it('eksik bilgi "belirtilmemiş" olarak AÇIKÇA işaretlenir; uydurulmaz', () => {
    const r = buildAuditReport(draftPack());
    const c = claimOf(r, 'syn-c-001');
    expect(c.certainty).toBeNull();
    expect(codes(c)).toContain('kesinlik-belirtilmemis');
    expect(c.sourceRefs[0].url).toBeNull();
    expect(c.sourceRefs[0].urlStatus).toBe('yok');
    expect(r.items.every((i) => i.learningObjective === null)).toBe(true);
    expect(r.items.flatMap((i) => i.issues).map((i) => i.code)).toContain('ogrenme-hedefi-yok');
    const html = renderAuditHtml(r);
    expect(html).toContain('belirtilmemiş');
    expect(html).toContain('DOĞRULANMADI');
  });

  it('doz iddiasında yapılandırılmış doz gösterilir; dozsuz doz iddiası işaretlenir', () => {
    const p = draftPack();
    p.claims[0].kind = 'doz';
    p.claims[0].risk = 'yuksek';
    expect(codes(claimOf(buildAuditReport(p), 'syn-c-001'))).toContain('doz-yapisal-yok');
    p.claims[0].dose = { amount: 300, unit: 'mg', population: 'yetişkin (sentetik)', basis: 'elementel', substance: 'magnezyum' };
    const c = claimOf(buildAuditReport(p), 'syn-c-001');
    expect(c.dose?.basis).toBe('elementel');
    expect(codes(c)).not.toContain('doz-yapisal-yok');
    expect(codes(c)).toContain('doz-metin-tutarliligi');
    expect(renderAuditHtml(buildAuditReport(p))).toContain('300 mg');
  });

  it('onaylı sentetik paket: kayıt var + özet eşleşir ama "kaynak metni" yine DOĞRULANMADI ve onay iddiası yok', () => {
    const r = buildAuditReport(approvedPack());
    expect(r.summary.errors).toBe(0);
    for (const c of r.claims) {
      expect(c.statuses.pharmacist).toBe('kayit-var-ozet-eslesiyor');
      expect(c.statuses.textMatch).toBe('dogrulanmadi');
      expect(c.autoCheckRecorded).toBe('kaynak-eslesti');
      expect(codes(c)).toContain('autocheck-iddia');
    }
    expect(r.summary.textMatchVerified).toBe(0);
    expect(renderAuditJson(r)).not.toMatch(/"(approved|verified|onaylandi|onaylandı)"/i);
  });

  it('çıktı deterministiktir (aynı paket, aynı bayt) ve girdiyi değiştirmez', () => {
    const p = draftPack();
    const before = JSON.stringify(p);
    const a = renderAuditJson(buildAuditReport(p));
    expect(renderAuditJson(buildAuditReport(clone(p)))).toBe(a);
    expect(renderAuditHtml(buildAuditReport(p))).toBe(renderAuditHtml(buildAuditReport(clone(p))));
    expect(JSON.stringify(p)).toBe(before);
  });

  it('içerik değişince parmak izi değişir', () => {
    const p = draftPack();
    const q = clone(p);
    q.claims[0].text += ' ';
    expect(buildAuditReport(q).pack?.contentFingerprint).not.toBe(buildAuditReport(p).pack?.contentFingerprint);
  });

  it('"uygunDegil" seçeneği için karar düzeyi sınırı açıkça raporlanır', () => {
    const r = buildAuditReport(draftPack());
    const item = r.items.find((i) => i.label === 'vaka syn-v-001, karar d1');
    expect(item?.unsuitableOptions).toHaveLength(1);
    expect(item?.unsuitableOptions[0].note).toContain('eşlemesi şemada yok');
    expect(item?.issues.map((i) => i.code)).toEqual(expect.arrayContaining(['uygundegil-karar-duzeyi', 'uygundegil-zayif-dayanak']));
  });

  it('seçenek bazlı eşleme (option.claimIds) raporda seçeneğin kendi iddialarıyla görünür', () => {
    const p = draftPack();
    const d = p.cases[0].decisions[0];
    d.options.find((o) => o.rating === 'uygunDegil')!.claimIds = ['syn-c-001'];
    const item = buildAuditReport(p).items.find((i) => i.label === 'vaka syn-v-001, karar d1');
    expect(item?.unsuitableOptions[0].linkedClaimIds).toEqual(['syn-c-001']);
    expect(item?.unsuitableOptions[0].note).toContain('option.claimIds');
    expect(item?.issues.map((i) => i.code)).toContain('uygundegil-secenek-zayif-dayanak');
  });
});

describe('2A-2: kaynak denetimi, sentetik OLUMSUZ durumlar', () => {
  it('kaynaksız iddia, bilinmeyen kaynak, kötü adres: hata ve "sorunlu" kayıt', () => {
    const p = draftPack();
    p.claims[0].sourceRefs = [];
    p.claims[1].sourceRefs[0].sourceId = 'src-yok';
    p.sources[2].url = 'javascript:alert(1)';
    const r = buildAuditReport(p);
    expect(codes(claimOf(r, 'syn-c-001'))).toContain('kaynak-baglantisi-yok');
    expect(claimOf(r, 'syn-c-001').statuses.record).toBe('sorunlu');
    expect(codes(claimOf(r, 'syn-c-002')).includes('kaynak-kaydi-yok')).toBe(true);
    expect(claimOf(r, 'syn-c-002').sourceRefs[0].sourceFound).toBe(false);
    const src = r.sources.find((s) => s.id === 'src-syn-derleme');
    expect(src?.urlStatus).toBe('gecersiz');
    expect(src?.issues.map((i) => i.code)).toContain('kaynak-url-gecersiz');
    expect(r.summary.errors).toBeGreaterThan(0);
  });

  it('konum/alıntı yok, uzun alıntı, alıntı = iddia metni, http adresi uyarılır', () => {
    const p = draftPack();
    delete p.claims[0].sourceRefs[0].locator;
    delete p.claims[0].sourceRefs[0].quote;
    p.claims[1].sourceRefs[0].quote = 'x'.repeat(401);
    p.claims[2].sourceRefs[0].quote = p.claims[2].text;
    p.sources[0].url = 'http://example.org/a';
    const r = buildAuditReport(p);
    expect(codes(claimOf(r, 'syn-c-001'))).toEqual(expect.arrayContaining(['konum-yok', 'alinti-yok']));
    expect(codes(claimOf(r, 'syn-c-002'))).toContain('alinti-uzun');
    expect(codes(claimOf(r, 'syn-c-003'))).toContain('alinti-iddia-ayni');
    expect(r.sources[0].issues.map((i) => i.code)).toContain('kaynak-url-http');
  });

  it('kanıt düzeyi ile kaynak türü uyumsuzluğu ve yüksek riskte birincil kaynak yokluğu', () => {
    const p = draftPack();
    p.claims[2].evidence = 'kilavuz'; // bağlı kaynak monograf
    p.claims[1].sourceRefs = [{ sourceId: 'src-syn-derleme', locator: 'L', quote: 'Q' }];
    const r = buildAuditReport(p);
    expect(codes(claimOf(r, 'syn-c-003'))).toContain('kanit-kaynak-turu-uyumsuz');
    expect(codes(claimOf(r, 'syn-c-002'))).toContain('yuksek-risk-birincil-kaynak-yok');
  });

  it('sınırlı kesinlik + kesin dil: iddia, kart ve karar metninde UYARI (engellemez)', () => {
    const p = draftPack();
    p.claims[0].certainty = 'sinirli';
    p.claims[0].certaintyRationale = 'tek kaynak';
    p.claims[0].text = 'Bu madde kesinlikle her hastada etkilidir.';
    p.cards[0].explanation = 'Mutlaka bu seçilmelidir.';
    const r = buildAuditReport(p);
    expect(codes(claimOf(r, 'syn-c-001'))).toContain('kesinlik-dil-uyumsuz');
    expect(r.items.find((i) => i.id === 'syn-k-001')?.issues.some((i) => i.message.includes('kesinlik bildiren sözcük'))).toBe(true);
    expect(r.summary.errors).toBe(0);
  });

  it('bozuk şekil: istisna yok, ayrıntı yok, hata listesi', () => {
    for (const bad of [null, 5, [], { claims: 'x' }] as unknown[]) {
      const r = buildAuditReport(bad as ContentPack);
      expect(r.shapeProblems.length).toBeGreaterThan(0);
      expect(r.claims).toEqual([]);
      expect(r.summary.errors).toBeGreaterThan(0);
      expect(() => renderAuditHtml(r)).not.toThrow();
    }
  });

  it('içerik onaydan sonra değişirse eczacı kaydı "özet eşleşmiyor" olur', () => {
    const p = approvedPack();
    p.claims[0].text += ' (değişti)';
    const c = claimOf(buildAuditReport(p), 'syn-c-001');
    expect(c.statuses.pharmacist).toBe('kayit-var-ozet-eslesmiyor');
  });

  it('doğrulayıcı hataları ilgili iddiaya/kaynağa bağlanır', () => {
    const p = draftPack();
    p.claims[0].certaintyRationale = 'gerekçe var ama certainty yok';
    const r = buildAuditReport(p);
    expect(claimOf(r, 'syn-c-001').issues.some((i) => i.message.includes('certainty yok'))).toBe(true);
    expect(claimOf(r, 'syn-c-001').statuses.record).toBe('sorunlu');
  });

  it('sahte eczacı kaydı ÜRETİLMEZ: taslakta review yok', () => {
    const r = buildAuditReport(draftPack());
    expect(r.summary.pharmacistRecordsPresent).toBe(0);
  });
});

describe('2A-2: serbest metin kesinlik taraması (yalnızca uyarı)', () => {
  it('sınırlı iddiaya bağlı kart/karar metni kesin dil içerirse packWarnings uyarır, doğrulama engellemez', () => {
    const p = draftPack();
    p.claims[0].certainty = 'sinirli';
    p.claims[0].certaintyRationale = 'tek kaynak';
    p.cards[0].explanation = 'Mutlaka bu seçilmelidir.';
    p.cases[0].decisions[0].options[0].rationale = 'Her zaman doğrudur.';
    const w = packWarnings(p).join(' | ');
    expect(w).toContain('kart syn-k-001: "sinirli" kesinlikteki iddiaya (syn-c-001)');
    expect(w).toContain('vaka syn-v-001, karar d1: "sinirli" kesinlikteki iddiaya');
    // Yerleşik veya kesinliği belirtilmemiş iddiaya bağlı metinde bu uyarı çıkmaz (yanlış alarm sınırı).
    const q = draftPack();
    q.cards[0].explanation = 'Mutlaka bu seçilmelidir.';
    expect(packWarnings(q).join(' | ')).not.toContain('kesinlikteki iddiaya');
  });
});

describe('2A-2: HTML güvenliği (XSS)', () => {
  const PAYLOAD = '<script>alert(1)</script><img src=x onerror=alert(2)>"\'`&';

  function poisoned(): ContentPack {
    const p = draftPack();
    p.id = `p${PAYLOAD}`;
    p.title = PAYLOAD;
    p.topic = PAYLOAD;
    p.sources.forEach((s) => {
      s.title = PAYLOAD;
      s.publisher = PAYLOAD;
    });
    p.sources[0].url = 'https://example.org/"onmouseover="alert(3)';
    p.sources[1].url = 'javascript:alert(4)';
    p.claims.forEach((c) => {
      c.text = PAYLOAD;
      c.action = PAYLOAD;
      c.certainty = 'sinirli';
      c.certaintyRationale = PAYLOAD;
      c.sourceRefs.forEach((r) => {
        r.locator = PAYLOAD;
        r.quote = PAYLOAD;
      });
    });
    p.cards.forEach((c) => (c.learningObjective = PAYLOAD));
    p.cases[0].decisions.forEach((d) => {
      d.learningObjective = PAYLOAD;
      d.options.forEach((o) => (o.text = PAYLOAD));
    });
    p.claims[0].kind = 'doz';
    p.claims[0].dose = { amount: 1, unit: 'mg', population: PAYLOAD, basis: 'tuz', substance: PAYLOAD, frequency: PAYLOAD };
    return p;
  }

  it('hiçbir alandan ham etiket veya olay özniteliği sızmaz', () => {
    const html = renderAuditHtml(buildAuditReport(poisoned()));
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img');
    expect(html).not.toContain(PAYLOAD);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    // Yalnızca beklenen etiket adları bulunmalı.
    const allowed = new Set(['html', 'head', 'meta', 'title', 'style', 'body', 'h1', 'h2', 'h3', 'h4', 'p', 'br', 'div', 'strong', 'ul', 'li', 'span', 'small', 'code', 'dl', 'dt', 'dd', 'section', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'q', 'a']);
    const tags = [...html.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)/g)].map((m) => m[1]);
    expect(tags.filter((t) => !allowed.has(t))).toEqual([]);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
  });

  it('adres: javascript: bağlantı olmaz; tırnaklı adres öznitelikten kaçamaz', () => {
    const html = renderAuditHtml(buildAuditReport(poisoned()));
    expect(html).not.toMatch(/href="javascript:/i);
    const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
    for (const h of hrefs) expect(h).not.toContain('"');
    expect(html).toContain('href="https://example.org/&quot;onmouseover=&quot;alert(3)"');
  });

  it('CSP betik ve dış kaynağı yasaklar; kaçış fonksiyonu beş karakteri çevirir', () => {
    const html = renderAuditHtml(buildAuditReport(draftPack()));
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script');
    expect(escapeHtml(`<>&"'`)).toBe('&lt;&gt;&amp;&quot;&#39;');
  });

  it('rapor "bilimsel onay değildir" uyarısını taşır', () => {
    const html = renderAuditHtml(buildAuditReport(draftPack()));
    expect(html).toContain('Bu rapor bilimsel onay değildir');
    expect(html).toContain('Approve');
  });
});

describe('2A-2: CLI', () => {
  const script = join(__dirname, '../../../scripts/source-audit.mjs');
  const packPath = join(__dirname, '../testing/pack-magnezyum-sentetik.json');
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'audit-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const run = (...a: string[]) => spawnSync(process.execPath, [script, ...a], { encoding: 'utf8' });

  it('JSON + HTML üretir, tekrar üretilebilir ve çıkış kodu 0', () => {
    const r1 = run(packPath, '--out', join(dir, 'a'));
    expect(r1.status).toBe(0);
    expect(r1.stdout).toContain('bilimsel onay DEĞİLDİR');
    const files = readdirSync(join(dir, 'a')).sort();
    expect(files).toEqual(['takviye-magnezyum-sentetik.audit.html', 'takviye-magnezyum-sentetik.audit.json']);
    run(packPath, '--out', join(dir, 'b'));
    for (const f of files) expect(readFileSync(join(dir, 'a', f), 'utf8')).toBe(readFileSync(join(dir, 'b', f), 'utf8'));
  });

  it('hata içeren paket için çıkış kodu 1, rapor yine yazılır; bozuk JSON 1; kullanım hatası 2', () => {
    const p = draftPack();
    p.claims[0].sourceRefs = [];
    const bad = join(dir, 'bad.json');
    writeFileSync(bad, JSON.stringify(p));
    expect(run(bad, '--out', join(dir, 'o'), '--format', 'json').status).toBe(1);
    expect(readdirSync(join(dir, 'o'))).toEqual(['takviye-magnezyum-sentetik.audit.json']);
    const junk = join(dir, 'junk.json');
    writeFileSync(junk, '{');
    expect(run(junk, '--out', join(dir, 'x')).status).toBe(1);
    expect(run(packPath).status).toBe(2);
  });
});
