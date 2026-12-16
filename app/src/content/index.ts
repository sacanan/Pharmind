import type { Card, Concept, ContentStatus, PatientCase } from '../core/types';
import { decisionCards } from '../core/case';
import { cardsOfLevel } from '../core/level';
import { learningIdList } from '../core/contentHash';
import { validateCard, validateCase, validateFollowUp } from '../core/validate';
import type { ReleaseLock } from '../core/validate-pack';
import { demoCards, demoConcepts } from './demo';
import { demoCase } from './demo-case';
import { loadPacks, type LoadedContent } from './loader';
import { registeredPacks } from './packs';
import releaseLock from './release-lock.json';

/**
 * Gerçek içerik gelene kadar demo kartları göstermek için true.
 * Gerçek içerik eklendiğinde false yapın: yalnızca 'onaylı' kartlar oynanır.
 */
export const ALLOW_DEMO_CONTENT = true;

/**
 * Kayıtlı paketlerin yayın kapısından geçmiş içeriği (bkz. content/loader.ts). Demo içerikle
 * kimlik veya kavram çakışan paket reddedilir. Reddedilen paketler `packLoad.rejected` içinde
 * listelenir; uygulama çalışırken sessizce dışarıda kalır, CI testi yüksek sesle düşer.
 */
export const packLoad: LoadedContent = loadPacks(registeredPacks, releaseLock as ReleaseLock, {
  learningIds: learningIdList({ cards: demoCards, cases: [demoCase] }),
  conceptIds: demoConcepts.map((c) => c.id),
});

export const concepts: Concept[] = [...demoConcepts, ...packLoad.concepts];
export const allCards: Card[] = [...demoCards, ...packLoad.cards];

/** Kullanıcıya gösterilebilecek kartlar: onaylı, ve izin varsa demo. Taslak asla gösterilmez. */
export function playable<T extends { status: ContentStatus }>(
  items: T[],
  allowDemo: boolean = ALLOW_DEMO_CONTENT,
): T[] {
  return items.filter((c) => c.status === 'onaylı' || (allowDemo && c.status === 'demo'));
}

/**
 * Oynanabilir içerik: izinli durumda ve yapısal olarak geçerli olanlar. Bozuk bir içerik
 * (boş kaynak, aralık dışı doğru cevap vb.) uygulamayı çökertmek yerine sessizce dışarıda kalır;
 * testler bunu yüksek sesle yakalar.
 */
export const playableCards: Card[] = playable(allCards).filter((c) => validateCard(c).length === 0);

export const allCases: PatientCase[] = [demoCase, ...packLoad.cases];
/**
 * Bir vakanın oynanabilir görünümü: vaka izinli durumda ve geçerli değilse null. Geri dönüş
 * ("Hasta geri geldi") ayrıca onaylanır; onaysız (taslak) veya bozuk geri dönüş yalnızca
 * geri dönüşü düşürür, vakanın kendisi oynanmaya devam eder.
 */
export function playableCaseView(
  c: PatientCase,
  allowDemo: boolean = ALLOW_DEMO_CONTENT,
): PatientCase | null {
  if (playable([c], allowDemo).length === 0) return null;
  const followUpOk =
    !!c.followUp &&
    playable([c.followUp], allowDemo).length === 1 &&
    validateFollowUp(c.followUp).length === 0;
  const view = followUpOk ? c : { ...c, followUp: undefined };
  return validateCase(view).length === 0 ? view : null;
}

export const playableCases: PatientCase[] = allCases
  .map((c) => playableCaseView(c))
  .filter((c): c is PatientCase => c !== null);

/**
 * Kavram mastery'sine katılan her şey: oynanabilir kartlar ve vaka kararları.
 * Ana ekrandaki harita ve Daily 5 seçimi aynı listeyi kullanır.
 */
export const masteryCards: Card[] = [...playableCards, ...decisionCards(playableCases)];

/**
 * Temel mastery'ye ve Daily 5'e giren içerik: yalnızca Temel kartlar ve vaka kararları (vaka kararları
 * seviyesizdir = Temel). Görülmemiş Derinleş kartları Temel mastery'yi seyreltmez.
 */
export const temelPlayableCards: Card[] = cardsOfLevel(playableCards, 'temel');
export const temelMasteryCards: Card[] = [...temelPlayableCards, ...decisionCards(playableCases)];

/** Derinleş içeriği (oturum akışı sonraki PR'da). Temel mastery'ye katılmaz. */
export const derinlesPlayableCards: Card[] = cardsOfLevel(playableCards, 'derinles');
/** Derinleş mastery'sine giren içerik (Temel mastery'den ayrı). */
export const derinlesMasteryCards: Card[] = derinlesPlayableCards;

export const hasDemoContent: boolean =
  playableCards.some((c) => c.status === 'demo') || playableCases.some((c) => c.status === 'demo');
