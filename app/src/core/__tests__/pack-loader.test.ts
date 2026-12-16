import { packLoad, playableCaseView } from '../../content';
import { loadPacks } from '../../content/loader';
import { registeredPacks } from '../../content/packs';
import { cardsOfLevel } from '../level';
import { EMPTY_LOCK, approvedPack, draftPack, lockFor, sealPack } from '../testing/helpers';
import type { ContentPack } from '../types';
import { validateCard } from '../validate';
import type { ReleaseLock } from '../validate-pack';

const joined = (p: string[]): string => p.join(' | ');

/** Sentetik paketin başka önek ve kavram kimlikleriyle onaylı kopyası (ikinci bağımsız paket). */
function renamedApproved(prefix: string): ContentPack {
  const pack = approvedPack();
  const re = (s: string): string => `${prefix}-${s.slice('syn-'.length)}`;
  pack.id = `paket-${prefix}`;
  pack.idPrefix = prefix;
  pack.concepts.forEach((c) => (c.id = re(c.id)));
  pack.cards.forEach((c) => {
    c.id = re(c.id);
    c.conceptIds = c.conceptIds.map(re);
  });
  pack.cases.forEach((c) => {
    c.id = re(c.id);
    c.decisions.forEach((d) => (d.conceptIds = d.conceptIds.map(re)));
    if (c.followUp) c.followUp.decision.conceptIds = c.followUp.decision.conceptIds.map(re);
  });
  return sealPack(pack);
}

const mergedLock = (...packs: ContentPack[]): ReleaseLock => ({
  lockVersion: 1,
  items: Object.assign({}, ...packs.map((p) => lockFor(p).items)),
});

describe('kayıtlı paketler (CI yayın kapısı)', () => {
  it('kayıtlı her paket kapıdan temiz geçer; reddedilen paket yoktur', () => {
    // Bu test düşerse: depoya eklenen paket şekil, onay veya release-lock kuralını çiğniyor.
    expect(packLoad.rejected).toEqual([]);
    expect(packLoad.accepted).toHaveLength(registeredPacks.length);
  });

  it('kayıt listesi şu an boştur: onaylı gerçek içerik yok, uygulama içeriği değişmedi', () => {
    expect(registeredPacks).toEqual([]);
    expect(packLoad.cards).toEqual([]);
    expect(packLoad.cases).toEqual([]);
    expect(packLoad.concepts).toEqual([]);
  });
});

describe('loadPacks: kabul', () => {
  it('onaylı paket + eşleşen kilit: tüm onaylı kart, vaka ve kavramlar yüklenir', () => {
    const pack = approvedPack();
    const r = loadPacks([pack], lockFor(pack));
    expect(r.rejected).toEqual([]);
    expect(r.accepted).toEqual([pack.id]);
    expect(r.cards.map((c) => c.id)).toEqual(pack.cards.map((c) => c.id));
    expect(r.cases.map((c) => c.id)).toEqual(pack.cases.map((c) => c.id));
    expect(r.cases[0].followUp).toBeDefined();
    expect(r.concepts).toEqual(pack.concepts);
  });

  it('yüklenen içerik uygulamanın oynanabilirlik denetiminden de geçer', () => {
    const pack = approvedPack();
    const r = loadPacks([pack], lockFor(pack));
    for (const c of r.cards) expect(validateCard(c)).toEqual([]);
    for (const c of r.cases) expect(playableCaseView(c, false)).not.toBeNull();
  });

  it('yalnızca taslaktan oluşan paket kabul edilir ama hiçbir öğesi oynanmaz (kilit gerekmez)', () => {
    const r = loadPacks([draftPack()], EMPTY_LOCK);
    expect(r.rejected).toEqual([]);
    expect(r.accepted).toEqual([draftPack().id]);
    expect(r.cards).toEqual([]);
    expect(r.cases).toEqual([]);
  });

  it('karışık paket: taslak kart yüklenmez, onaylılar yüklenir', () => {
    const pack = approvedPack();
    pack.cards[1].status = 'taslak';
    delete pack.cards[1].review;
    sealPack(pack);
    const r = loadPacks([pack], lockFor(pack));
    expect(r.rejected).toEqual([]);
    expect(r.cards.map((c) => c.id)).toEqual([pack.cards[0].id]);
  });

  it('onaylı vakanın taslak geri dönüşü düşürülür, vaka kalır; girdi değiştirilmez', () => {
    const pack = approvedPack();
    pack.cases[0].followUp!.status = 'taslak';
    delete pack.cases[0].followUp!.review;
    sealPack(pack);
    const before = JSON.stringify(pack);
    const r = loadPacks([pack], lockFor(pack));
    expect(r.rejected).toEqual([]);
    expect(r.cases).toHaveLength(1);
    expect(r.cases[0].followUp).toBeUndefined();
    expect(JSON.stringify(pack)).toBe(before);
  });

  it('seviye korunur: paketteki Derinleş kartı Derinleş listesine düşer', () => {
    const pack = approvedPack();
    pack.cards[1].level = 'derinles';
    sealPack(pack);
    const r = loadPacks([pack], lockFor(pack));
    expect(r.rejected).toEqual([]);
    expect(cardsOfLevel(r.cards, 'derinles').map((c) => c.id)).toEqual([pack.cards[1].id]);
    expect(cardsOfLevel(r.cards, 'temel').map((c) => c.id)).toEqual([pack.cards[0].id]);
  });

  it('iki bağımsız paket birlikte yüklenir', () => {
    const a = approvedPack();
    const b = renamedApproved('abc');
    const r = loadPacks([a, b], mergedLock(a, b));
    expect(r.rejected).toEqual([]);
    expect(r.accepted).toEqual([a.id, b.id]);
    expect(r.cards).toHaveLength(a.cards.length + b.cards.length);
  });
});

describe('loadPacks: kapalı hata (paket bütünüyle reddedilir)', () => {
  it('boş kilit: onaylı paket yüklenmez', () => {
    const r = loadPacks([approvedPack()], EMPTY_LOCK);
    expect(r.accepted).toEqual([]);
    expect(r.cards).toEqual([]);
    expect(r.cases).toEqual([]);
    expect(r.concepts).toEqual([]);
    expect(joined(r.rejected[0].problems)).toContain('kilitte yok');
  });

  it('tek bir öğe onaydan sonra değişmişse paketin HİÇBİR öğesi yüklenmez', () => {
    const pack = approvedPack();
    const lock = lockFor(pack);
    pack.cards[1].explanation = `${pack.cards[1].explanation} (değişti)`; // mühürlenmedi
    const r = loadPacks([pack], lock);
    expect(r.accepted).toEqual([]);
    expect(r.cards).toEqual([]);
    expect(r.rejected[0].packId).toBe(pack.id);
    expect(joined(r.rejected[0].problems)).toContain('yeniden onay gerekir');
  });

  it('çekirdeği değişmiş kilitli kimlik: paket reddedilir', () => {
    const lock = lockFor(approvedPack());
    const changed = approvedPack();
    changed.cards[0].correctIndex = 1;
    sealPack(changed);
    const r = loadPacks([changed], lock);
    expect(r.accepted).toEqual([]);
    expect(joined(r.rejected[0].problems)).toContain('yeni kimlik verin');
  });

  it('aynı öneki kullanan ikinci paket reddedilir, ilki kalır', () => {
    const a = approvedPack();
    const b = approvedPack();
    b.id = 'baska-paket';
    const r = loadPacks([a, b], lockFor(a));
    expect(r.accepted).toEqual([a.id]);
    expect(r.rejected.map((x) => x.packId)).toEqual(['baska-paket']);
    expect(r.cards).toHaveLength(a.cards.length);
  });

  it('mevcut içerikle öğrenme kimliği çakışan paket reddedilir', () => {
    const pack = approvedPack();
    const r = loadPacks([pack], lockFor(pack), { learningIds: [pack.cards[0].id], conceptIds: [] });
    expect(r.accepted).toEqual([]);
    expect(joined(r.rejected[0].problems)).toContain('mevcut içerikle çakışıyor');
  });

  it('kavram kimliği çakışan paket reddedilir (ortak kavram kararı verilmedi)', () => {
    const a = approvedPack();
    const r1 = loadPacks([a], lockFor(a), { learningIds: [], conceptIds: [a.concepts[0].id] });
    expect(r1.accepted).toEqual([]);
    expect(joined(r1.rejected[0].problems)).toContain(`kavram kimliği "${a.concepts[0].id}"`);

    const b = renamedApproved('abc');
    b.concepts[0].id = a.concepts[0].id;
    b.cards.forEach((c) => (c.conceptIds = c.conceptIds.map((id) => (id === 'abc-formlar' ? a.concepts[0].id : id))));
    b.cases.forEach((c) =>
      c.decisions.forEach((d) => (d.conceptIds = d.conceptIds.map((id) => (id === 'abc-formlar' ? a.concepts[0].id : id)))),
    );
    sealPack(b);
    const r2 = loadPacks([a, b], mergedLock(a, b));
    expect(r2.accepted).toEqual([a.id]);
    expect(r2.rejected.map((x) => x.packId)).toEqual([b.id]);
  });

  it.each([
    ['null', null],
    ['metin', 'paket'],
    ['boş nesne', {}],
    ['liste', []],
  ])('bozuk girdi (%s) istisna fırlatmaz, sonraki paket yine yüklenir', (_n, bad) => {
    const good = approvedPack();
    const r = loadPacks([bad, good], lockFor(good));
    expect(r.rejected).toHaveLength(1);
    expect(r.rejected[0].packId).toBe('paket[0]');
    expect(r.rejected[0].problems.length).toBeGreaterThan(0);
    expect(r.accepted).toEqual([good.id]);
  });

  it('bozuk kilit: onaylı paket yüklenmez', () => {
    const pack = approvedPack();
    const r = loadPacks([pack], { lockVersion: 2, items: {} } as unknown as ReleaseLock);
    expect(r.accepted).toEqual([]);
    expect(joined(r.rejected[0].problems)).toContain('lockVersion');
  });
});
