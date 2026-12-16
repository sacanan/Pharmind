import type { Card, Concept, ContentPack, PatientCase } from '../core/types';
import { validateCrossPackIds, validatePackForRelease, type ReleaseLock } from '../core/validate-pack';

/**
 * İÇERİK PAKETİ YÜKLEYİCİSİ ve YAYIN KAPISI (M2-5).
 *
 * İlke: kapalı hata (fail-closed). Bir paket, yayın kapısının (şekil + onay + kilit) TEK bir
 * sorununda bile BÜTÜNÜYLE reddedilir; paketten parça parça içerik alınmaz. Böylece kaynağı,
 * iddiası veya onayı bozuk bir paketin "sağlam görünen" kartları da oynanmaz.
 *
 * Kabul edilen paketten yalnızca durumu 'onaylı' olan kart ve vakalar alınır; taslak asla.
 * Geri dönüşün ("Hasta geri geldi") onayı vakadan ayrıdır: onaylı vakanın taslak geri dönüşü
 * düşürülür, vaka kalır (mevcut `playableCaseView` kuralıyla aynı).
 *
 * Paketler kayıt sırasıyla işlenir. Öğrenme kimliği, öneki, paket kimliği veya kavram kimliği
 * daha önce kabul edilmiş bir paketle ya da uygulamadaki mevcut içerikle çakışan paket reddedilir
 * (ilk gelen kazanır; sessiz birleştirme yok). Kavramların paketler arasında ortak kullanımı açık
 * bir karardır; o verilene kadar çakışma reddedilir.
 *
 * Bu fonksiyon asla istisna fırlatmaz: uygulama bozuk bir paket yüzünden çökmez. Sorunlar
 * `rejected` içinde döner; CI'da kayıtlı her paketin kapıdan temiz geçtiği ayrıca test edilir
 * (bkz. __tests__/pack-loader.test.ts), yani bozuk paket depoya sessizce giremez.
 */

export interface RejectedPack {
  /** Paket kimliği; okunamıyorsa `paket[<sıra>]`. */
  packId: string;
  problems: string[];
}

export interface LoadedContent {
  /** Kabul edilen paketlerin kimlikleri, kayıt sırasıyla. */
  accepted: string[];
  rejected: RejectedPack[];
  concepts: Concept[];
  /** Yalnızca 'onaylı' kartlar. */
  cards: Card[];
  /** Yalnızca 'onaylı' vakalar; onaysız geri dönüş çıkarılmış. */
  cases: PatientCase[];
}

export interface ReservedIds {
  /** Uygulamadaki mevcut (paket dışı) içeriğin öğrenme kimlikleri. */
  learningIds: readonly string[];
  /** Uygulamadaki mevcut (paket dışı) kavram kimlikleri. */
  conceptIds: readonly string[];
}

const NO_RESERVED: ReservedIds = { learningIds: [], conceptIds: [] };

function packLabel(raw: unknown, i: number): string {
  if (raw !== null && typeof raw === 'object') {
    const id = (raw as { id?: unknown }).id;
    if (typeof id === 'string' && id !== '') return id;
  }
  return `paket[${i}]`;
}

function approvedView(pack: ContentPack): Pick<LoadedContent, 'concepts' | 'cards' | 'cases'> {
  const cards = pack.cards.filter((c) => c.status === 'onaylı');
  const cases = pack.cases
    .filter((c) => c.status === 'onaylı')
    .map((c) => (c.followUp && c.followUp.status !== 'onaylı' ? { ...c, followUp: undefined } : c));
  return { concepts: pack.concepts, cards, cases };
}

/** Saf işlev: aynı girdiye aynı sonucu verir; girdileri değiştirmez. */
export function loadPacks(
  rawPacks: readonly unknown[],
  lock: ReleaseLock,
  reserved: ReservedIds = NO_RESERVED,
): LoadedContent {
  const out: LoadedContent = { accepted: [], rejected: [], concepts: [], cards: [], cases: [] };
  const takenConcepts = new Set(reserved.conceptIds);
  const acceptedPacks: ContentPack[] = [];

  rawPacks.forEach((raw, i) => {
    const packId = packLabel(raw, i);
    const reject = (problems: string[]): void => {
      out.rejected.push({ packId, problems });
    };
    try {
      // Paket dosyası JSON'dan gelir; tür iddiası doğrulamadan SONRA güvenilir hale gelir.
      const pack = raw as ContentPack;
      const gate = validatePackForRelease(pack, lock);
      if (gate.length > 0) return reject(gate);

      const cross = validateCrossPackIds([...acceptedPacks, pack], reserved.learningIds);
      if (cross.length > 0) return reject(cross);

      const conceptClash = pack.concepts
        .map((c) => c.id)
        .filter((id) => takenConcepts.has(id))
        .map((id) => `kavram kimliği "${id}" başka bir paketle veya mevcut içerikle çakışıyor (ortak kavram kararı verilmedi)`);
      if (conceptClash.length > 0) return reject(conceptClash);

      const view = approvedView(pack);
      acceptedPacks.push(pack);
      out.accepted.push(packId);
      for (const c of pack.concepts) takenConcepts.add(c.id);
      out.concepts.push(...view.concepts);
      out.cards.push(...view.cards);
      out.cases.push(...view.cases);
    } catch (e) {
      reject([`yükleme hatası: ${e instanceof Error ? e.message : String(e)}`]);
    }
  });
  return out;
}
