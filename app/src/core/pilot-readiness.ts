import { sourceReviewStatus } from './source-review';
import { filled } from './validate';
import { shapeProblems, supportsUnsuitableRating, validatePack } from './validate-pack';
import type { CaseDecision, ContentPack } from './types';

/**
 * İlk GERÇEK pilot paketi için OPT-IN kapı (2A-3A). `schemaVersion` 1 kalır ve eski/demolar etkilenmez:
 * bu kurallar `validatePack` / `validateApprovals` / yayın kapısının içinde DEĞİLDİR; yalnızca bu
 * fonksiyonu çağıran araç veya test uygular. (v2'ye geçiş ayrı bir ürün kararıdır; bkz.
 * docs/stage2a3-schema-decisions.md.)
 *
 * Taslak dahil her pakete uygulanır; amaç, eczacı incelemesine gitmeden önce eksik bilimsel üst
 * veriyi yakalamaktır. Bir paketin bu kapıdan geçmesi İÇERİĞİN DOĞRU OLDUĞUNU, kaynakların gerçekten
 * erişilebilir/alıntıların birebir olduğunu veya eczacı onayını GÖSTERMEZ; yalnızca alanların
 * doldurulduğunu ve izlenebilirliğin kurulduğunu söyler. Ağ erişimi yapmaz.
 *
 * `problems`: pilot için engelleyici. `warnings`: insan kararı gerektiren, engellemeyen noktalar.
 */
export interface PilotReadiness {
  problems: string[];
  warnings: string[];
}

export interface PilotOptions {
  /** Doz iddiasında `dose.basis='uygulanmaz'` engelleyici olsun (magnezyum pilotu). Yoksa paket konusundan türetilir. */
  strictDoseBasis?: boolean;
}

/** Magnezyum pilotu (ürün sahibi kararı, 2A-3B): tuz mu elementel mi açıkça kayıtlı olmalı. */
export const isMagnesiumPack = (pack: ContentPack): boolean => /magnez/i.test(pack.topic);

export function pilotReadiness(pack: ContentPack, options: PilotOptions = {}): PilotReadiness {
  const strictDose = options.strictDoseBasis ?? isMagnesiumPack(pack);
  const problems: string[] = [];
  const warnings: string[] = [];
  const structural = validatePack(pack);
  if (shapeProblems(pack).length > 0 || structural.length > 0) {
    problems.push(`pilot kapısından önce paket yapısı geçerli olmalı (${structural.length} sorun; ilk sorun: ${structural[0]})`);
    return { problems, warnings };
  }
  const claimById = new Map(pack.claims.map((c) => [c.id, c]));

  for (const c of pack.claims) {
    const l = `iddia ${c.id}`;
    if (c.certainty === undefined) problems.push(`${l}: pilotta bilimsel kesinlik (certainty) zorunlu (yokluk "yerleşik" demek değildir)`);
    if (!filled(c.certaintyRationale)) problems.push(`${l}: pilotta kesinlik gerekçesi (certaintyRationale) zorunlu`);
    if (c.sourceRefs.length === 0) problems.push(`${l}: pilotta en az bir kaynak bağı zorunlu`);
    if (c.kind === 'doz') {
      if (c.dose === undefined) {
        problems.push(`${l}: doz iddiasında yapılandırılmış doz (miktar, birim, popülasyon, tuz/elementel dayanak) zorunlu`);
      } else if (c.dose.basis === 'uygulanmaz' && strictDose) {
        problems.push(`${l}: magnezyum pilotunda doz dayanağı "uygulanmaz" olamaz; tuz mu elementel mi açıkça kaydedilmeli`);
      } else if (c.dose.basis === 'uygulanmaz') {
        warnings.push(`${l}: doz dayanağı "uygulanmaz"; tuz/elementel ayrımının gerçekten anlamsız olduğunu eczacı doğrulamalı (karar bekliyor)`);
      }
    }
  }

  const item = (label: string, objective: unknown, ids: string[] | undefined): void => {
    if (!filled(objective)) problems.push(`${label}: pilotta öğrenme hedefi (learningObjective) zorunlu`);
    if ((ids ?? []).length === 0) problems.push(`${label}: pilotta en az bir bilimsel iddiaya bağlı olmalı`);
  };
  const decision = (label: string, d: CaseDecision): void => {
    item(label, d.learningObjective, d.claimIds);
    d.options.forEach((o, i) => {
      if (o.rating !== 'uygunDegil') return;
      const ol = `${label}, seçenek ${i + 1}`;
      if (o.claimIds === undefined || o.claimIds.length === 0) {
        problems.push(`${ol}: pilotta "uygunDegil" seçeneği için seçenek bazlı iddia (option.claimIds) zorunlu`);
        return;
      }
      const own = o.claimIds.map((id) => claimById.get(id)).filter((c) => c !== undefined);
      if (!own.some((c) => supportsUnsuitableRating(c))) {
        problems.push(`${ol}: seçeneğin kendi iddialarında yerleşik kesinlikte etiket/kılavuz kanıtlı iddia yok`);
      }
      if (own.some((c) => c.certainty === 'celiskili')) problems.push(`${ol}: çelişkili iddiaya dayanan "uygunDegil" olamaz`);
    });
  };
  for (const card of pack.cards) item(`kart ${card.id}`, card.learningObjective, card.claimIds);
  for (const cs of pack.cases) {
    cs.decisions.forEach((d) => decision(`vaka ${cs.id}, karar ${d.id}`, d));
    if (cs.followUp) decision(`geri dönüş (${cs.id}), karar`, cs.followUp.decision);
  }

  // Kaynak incelemesi: eczacı onayından AYRI bir kayıt. Onaylı (review'lu) iddianın her kaynağı için güncel kayıt şart.
  const approvedClaims = new Set(pack.claims.filter((c) => c.review !== undefined).map((c) => c.id));
  for (const s of pack.sources) {
    const status = sourceReviewStatus(s, pack);
    const needs = pack.claims.some((c) => approvedClaims.has(c.id) && c.sourceRefs.some((r) => r.sourceId === s.id));
    if (status === 'guncel') continue;
    const msg = `kaynak ${s.id}: insan kaynak incelemesi ${status === 'yok' ? 'kaydı yok' : 'eskimiş'}`;
    if (needs) problems.push(`${msg}; onaylı iddiaya dayanan kaynak için güncel kayıt zorunlu`);
    else warnings.push(`${msg} (onaydan önce eklenmeli)`);
  }
  return { problems, warnings };
}
