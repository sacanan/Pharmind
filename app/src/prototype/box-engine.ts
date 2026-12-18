/**
 * "Kutuyu Çevir" hesapları. Saf fonksiyonlardır; depolama, ilerleme veya gerçek içerikle bağı yoktur.
 * Hesaplar yalnızca etiket aritmetiğidir: klinik uygunluk, doz veya güvenlilik kararı üretmez.
 */

export interface BoxTablet {
  /** Örn. "Gündüz" */
  name: string;
  /** Elementel magnezyum, mg (tablet başına) */
  mg: number;
  /** Etikette yazan B6, mg (tablet başına); 0 = etikette B6 yok */
  b6: number;
  /** Kutudaki adet */
  count: number;
  /** Günlük porsiyondaki adet */
  perDay: number;
}

export interface LabelBox {
  id: 'A' | 'B';
  /** Ön yüzde görünen ad */
  title: string;
  /** TL */
  price: number;
  tablets: BoxTablet[];
}

/** Kullanıcının evde kullandığı, etiketi başta bilinmeyen ürün. */
export interface HomeProduct {
  b6PerTablet: number;
  tabletsPerDay: number;
}

const isPositive = (n: number): boolean => Number.isFinite(n) && n > 0;

/** Günlük porsiyondaki elementel magnezyum toplamı (mg). */
export function dailyMg(box: LabelBox): number {
  return box.tablets.reduce((sum, t) => sum + t.mg * t.perDay, 0);
}

/** Etikette yazan günlük B6 toplamı (mg), yalnızca bu kutu. */
export function dailyB6(box: LabelBox): number {
  return box.tablets.reduce((sum, t) => sum + t.b6 * t.perDay, 0);
}

/** Kutunun kaç günlük porsiyon sağladığı: en az biriken tablet belirler. Geçersizse null. */
export function boxDays(box: LabelBox): number | null {
  if (!box.tablets.length) return null;
  const days = box.tablets.map((t) => (isPositive(t.perDay) ? Math.floor(t.count / t.perDay) : 0));
  const min = Math.min(...days);
  return min > 0 ? min : null;
}

/** Günlük maliyet (TL), kuruşa yuvarlanır. Gün sayısı geçersizse null. */
export function dailyCost(box: LabelBox): number | null {
  const days = boxDays(box);
  if (days === null || !(box.price >= 0)) return null;
  return Math.round((box.price / days) * 100) / 100;
}

/** a − b günlük maliyet farkı; biri hesaplanamıyorsa null. */
export function costDifference(a: LabelBox, b: LabelBox): number | null {
  const ca = dailyCost(a);
  const cb = dailyCost(b);
  return ca === null || cb === null ? null : Math.round((ca - cb) * 100) / 100;
}

/** Toplam B6: kutudan gelen parçalar + evdeki ürün. Evdeki ürün bilgisi geçersizse null. */
export function totalB6(box: LabelBox, home: HomeProduct | null): { parts: number[]; total: number } | null {
  if (!home || !isPositive(home.b6PerTablet) || !isPositive(home.tabletsPerDay)) return null;
  const parts = [...box.tablets.map((t) => t.b6 * t.perDay), home.b6PerTablet * home.tabletsPerDay];
  return { parts, total: parts.reduce((s, n) => s + n, 0) };
}

/** Türkçe sayı: tam sayılar sade, kesirler virgüllü ve iki basamaklı. */
export function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',');
}

export const tl = (n: number): string => `${fmt(n)} TL`;
export const mg = (n: number): string => `${fmt(n)} mg`;

/** Arka etiket satırları; yapılandırılmış veriden üretilir, böylece hesapla çelişemez. */
export function backLines(box: LabelBox): string[] {
  const lines = box.tablets.map((t) => {
    const b6 = t.b6 > 0 ? `${mg(t.b6)} B6` : 'B6 eklenmemiş';
    return `${t.name} tableti: ${mg(t.mg)} magnezyum (elementel), ${b6}. Günlük porsiyonda ${t.perDay} tablet.`;
  });
  return [...lines, `Kutuda ${box.tablets.map((t) => `${t.count} ${t.name.toLowerCase()}`).join(' + ')} tablet var.`];
}

export type Side = 'front' | 'back';
export const flip = (side: Side): Side => (side === 'front' ? 'back' : 'front');
