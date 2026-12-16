import { derinlesMeetsGoal } from './derinles';
import { isLegacyConfidentError, isShakyRight, recordKind, type AnswerLike } from './records';
import type { Progress, SessionKind } from './types';
import { dayKey } from './weekly';

/**
 * Blister dizisindeki bir gözün durumu.
 * - correct: doğru (yeni kayıtlarda bildirim yoksa da; "emin" iddiası taşımaz. Eski kayıtlarda: doğru ve emin)
 * - shaky: doğru ama kullanıcı "Tahmin ettim" dedi (eski kayıtlarda: kararsız veya tahmin)
 * - wrong: yanlış
 */
export type CellState = 'pending' | 'current' | 'correct' | 'wrong' | 'shaky';

type Answer = AnswerLike;

export function cellFor(answer: Answer): CellState {
  if (!answer.correct) return 'wrong';
  return isShakyRight(answer) ? 'shaky' : 'correct';
}

/** Oturum sırasındaki gözler: cevaplananlar dolu, sıradaki işaretli, kalanlar boş. */
export function sessionCells(total: number, results: Answer[]): CellState[] {
  return Array.from({ length: total }, (_, i): CellState => {
    if (i < results.length) return cellFor(results[i]);
    return i === results.length ? 'current' : 'pending';
  });
}

/** Bugün cevaplanan son `size` kartın durumu; kalan gözler boş. Ana ekran için. Yalnızca `kind` türündeki kayıtlar. */
export function todaysCells(progress: Progress, now: Date, size: number, kind: SessionKind = 'temel'): CellState[] {
  const today = dayKey(now);
  const todays = progress.history
    .filter((r) => recordKind(r) === kind && dayKey(new Date(r.at)) === today)
    .slice(-size)
    .map(cellFor);
  return [...todays, ...Array<CellState>(size - todays.length).fill('pending')];
}

export interface SessionSummary {
  total: number;
  /** Doğru cevap sayısı (tahmin işaretli doğrular dahil) */
  right: number;
  wrong: number;
  /** Doğru ama "Tahmin ettim" işaretli cevaplar (eski kayıtlarda: emin olmayanlar) */
  shaky: number;
  /**
   * Emin olduğu halde yanlış yapılan cevaplar. YALNIZCA eski (V1) güven bildirimlerinden hesaplanır;
   * yeni kayıtlarda güven bildirimi toplanmadığı için bu sayı yeni cevaplardan türetilmez.
   */
  legacyConfidentErrors: number;
}

export function summarize(results: Answer[]): SessionSummary {
  return {
    total: results.length,
    right: results.filter((r) => r.correct).length,
    wrong: results.filter((r) => !r.correct).length,
    shaky: results.filter(isShakyRight).length,
    legacyConfidentErrors: results.filter(isLegacyConfidentError).length,
  };
}

/** Ana ekranın ihtiyaç duyduğu, bellekteki oturum görünümü. */
export interface SessionView {
  cardIds: string[];
  results: Answer[];
  /** Oturumu tamamlayan cevabın yerel günü; yalnızca tamamlanmış oturumda vardır. */
  completedDay?: string;
}

/**
 * Devam eden oturum: tüm kartlar cevaplanmadıysa. Gün karşılaştırması YAPILMAZ; gece yarısını geçen
 * yarım oturum, ana sayfaya dönülünce de devam eder (M2-2).
 */
export function isSessionActive(session: SessionView | null): boolean {
  return !!session && session.results.length < session.cardIds.length;
}

/**
 * Ana ekrandaki blister. `now` her değerlendirmede verilir; zamanlayıcı gerekmez.
 * - Devam eden oturum: oturumun TÜM cevapları (bellekteki `results`), sıradaki göz boş görünür.
 * - Bugün tamamlanmış oturum: oturumun tüm cevapları. Önceki gün tamamlanmış oturum bugüne taşınmaz.
 * - Aksi halde bugün tamamlandıysa (örn. uygulama yeniden açıldı; oturum bellekte yok): yalnızca
 *   bugüne ait geçmiş kayıtları (`todaysCells`). Yarım oturum kalıcı değildir.
 * - Hiçbiri: boş gözler.
 */
export function homeCells(
  session: SessionView | null,
  progress: Progress,
  now: Date,
  size: number,
  temelDone: boolean,
): CellState[] {
  if (session && isSessionActive(session)) {
    return sessionCells(session.cardIds.length, session.results).map((c) => (c === 'current' ? 'pending' : c));
  }
  if (session && session.completedDay === dayKey(now)) {
    return sessionCells(session.cardIds.length, session.results);
  }
  if (temelDone) return todaysCells(progress, now, size, 'temel');
  return Array<CellState>(size).fill('pending');
}

/**
 * Günlük (Temel) oturum bugün tamamlandı mı? Günlük HEDEFTEN (`completedToday`) ayrıdır: hedef bir
 * Derinleş oturumuyla da tamamlanabilir, Temel yine de yarım kalır.
 *
 * Kayıtlarda oturum kimliği YOKTUR; bu yüzden geçmiş kayıt SAYISINDAN tamamlanma türetilmez (aynı günde
 * terk edilmiş birkaç yarım oturumun cevapları tek bir tamamlanmış oturum gibi görünürdü).
 * - Bellekteki Temel oturum bugün tamamlandıysa: evet (kesin).
 * - Aksi halde (örn. uygulama yeniden açıldı) YALNIZCA şu kesin çıkarım yapılır: bugün günlük hedef
 *   yazılmış (`completedDays`; yalnızca gerçek oturum tamamlanınca yazılır), bugün Temel kaydı var ve
 *   hedefi Derinleş'in tamamlamış olması İMKÂNSIZ (bugünkü Derinleş kaydı, hedefi karşılamaya yetmez:
 *   < DERINLES_GOAL_MIN). Eski (türsüz) kayıtlar Temel sayılır; Derinleş'siz eski veri için sonuç aynıdır.
 * - Hedef yazılmamışsa: hayır (kaç Temel kaydı olursa olsun).
 * - Hedef yazılmış ve bugün ≥ DERINLES_GOAL_MIN Derinleş kaydı varsa hedefin kaynağı belirsizdir; kesinlik
 *   uydurulmaz: Temel tamamlanmamış sayılır ve yeniden sunulur (bilinen, bilerek seçilmiş güvenli sınır).
 */
export function temelCompletedToday(
  session: SessionView | null,
  progress: Progress,
  now: Date,
): boolean {
  if (session && session.completedDay === dayKey(now)) return true;
  const today = dayKey(now);
  if (!progress.completedDays.includes(today)) return false;
  const todays = progress.history.filter((r) => dayKey(new Date(r.at)) === today);
  const temel = todays.filter((r) => recordKind(r) === 'temel').length;
  const derinles = todays.filter((r) => recordKind(r) === 'derinles').length;
  return temel > 0 && !derinlesMeetsGoal(derinles);
}
