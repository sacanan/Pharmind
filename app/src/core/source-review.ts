import { canonicalJson, compareCodeUnits, hashString } from './contentHash';
import type { ContentPack, Source, SourceReview } from './types';

/**
 * Kaynak incelemesi kaydı (2A-3A). Üç ayrı durum KARIŞTIRILMAZ:
 *  (1) şekil/kaynak kaydı uygun (validatePack),
 *  (2) kaynak metni bir İNSAN tarafından ayrıca incelendi mi (burası; `sourceReviews`),
 *  (3) eczacı bilimsel onayı (`Claim.review`, `contentHash`).
 * Bu dosyadaki hiçbir fonksiyon (2)'den (3)'ü veya `autoCheck`'i türetmez; ağ erişimi yapmaz ve
 * alıntının kaynakta bulunduğunu doğrulamaz. Kaydın gerçek bir insandan geldiği araçla kanıtlanamaz.
 *
 * İnceleme özeti `claimHash`/`contentHash` kapsamına GİRMEZ: kaynak incelemesi eklemek veya yenilemek
 * mevcut iddia/kart onaylarını ve release-lock'u etkilemez (testle kilitli).
 */

/** Kaynak künyesi + o kaynağa dayanan tüm (konum, alıntı) çiftleri. İddia kimliği/metni dahil değildir. */
export function sourceReviewHash(source: Source, pack: Pick<ContentPack, 'claims'>): string {
  const refs: { locator: unknown; quote: unknown }[] = [];
  for (const c of Array.isArray(pack.claims) ? pack.claims : []) {
    for (const r of Array.isArray(c.sourceRefs) ? c.sourceRefs : []) {
      if (r && r.sourceId === source.id) refs.push({ locator: r.locator ?? null, quote: r.quote ?? null });
    }
  }
  const keyed = refs
    .map((r) => canonicalJson(r))
    .sort(compareCodeUnits)
    .filter((k, i, a) => i === 0 || a[i - 1] !== k);
  return hashString(canonicalJson({ source, refs: keyed }));
}

/** yok: kayıt yok · guncel: kayıt var ve künye/alıntılar değişmemiş · eskimis: kayıt var ama kaynak sonradan değişmiş */
export type SourceReviewStatus = 'yok' | 'guncel' | 'eskimis';

export function sourceReviewStatus(source: Source, pack: ContentPack): SourceReviewStatus {
  const rec = (Array.isArray(pack.sourceReviews) ? pack.sourceReviews : []).find((r) => r?.sourceId === source.id);
  if (!rec) return 'yok';
  return rec.reviewedHash === sourceReviewHash(source, pack) ? 'guncel' : 'eskimis';
}

/** Test/araç yardımcısı: verilen incelemeyi güncel künyeye bağlar. İnsan adı/tarihi/konumu çağıranın sorumluluğudur. */
export function bindSourceReview(
  source: Source,
  pack: ContentPack,
  human: Pick<SourceReview, 'by' | 'on' | 'location'>,
): SourceReview {
  return { sourceId: source.id, ...human, reviewedHash: sourceReviewHash(source, pack) };
}
