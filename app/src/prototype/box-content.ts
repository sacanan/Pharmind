import { boxDays, costDifference, dailyB6, dailyCost, dailyMg, mg, tl, totalB6, type HomeProduct, type LabelBox } from './box-engine';

/**
 * KURGUSAL DEMO İÇERİĞİ. Etiketler, adlar ve fiyatlar uydurmadır; hiçbir gerçek ürünü, Türkiye
 * etiketini veya fiyatı temsil etmez. Klinik uygunluk, doz, güvenlilik eşiği veya ürün önerisi
 * içermez: yalnızca etiket aritmetiği (docs/magnesium-label-practice-draft.md) alıştırılır.
 * Eczacı incelemesinden geçmemiştir.
 */
export const BOX_NOTICE = 'KURGUSAL DEMO ETİKET: gerçek ürün veya fiyat değildir; klinik öneri içermez.';

export const BOX_A: LabelBox = {
  id: 'A',
  title: 'Gündüz + Gece',
  price: 600,
  tablets: [
    { name: 'Gündüz', mg: 80, b6: 2, count: 30, perDay: 1 },
    { name: 'Gece', mg: 120, b6: 1, count: 30, perDay: 1 },
  ],
};

export const BOX_B: LabelBox = {
  id: 'B',
  title: 'Tek tablet',
  price: 450,
  tablets: [{ name: 'Tek', mg: 200, b6: 0, count: 30, perDay: 1 }],
};

export const BOXES: LabelBox[] = [BOX_A, BOX_B];

/** Danışanın evdeki ürünü; oyuncu sorana kadar bilinmez. */
export const HOME: HomeProduct = { b6PerTablet: 4, tabletsPerDay: 1 };

export const COUNTER_QUOTE =
  'Gündüz ve gece kutusu daha pahalı ama iki farklı tablet var. Daha çok magnezyum mu almış oluyorum? Bir de evde B kompleksim var.';

export interface BoxOption {
  text: string;
  correct: boolean;
  feedback: string;
}

export interface BoxRound {
  id: 'box-1' | 'box-2' | 'box-3';
  title: string;
  prompt: string;
  options: BoxOption[];
}

function requireNumber(n: number | null, what: string): number {
  if (n === null) throw new Error(`demo verisi geçersiz: ${what}`);
  return n;
}

const mgA = dailyMg(BOX_A);
const mgB = dailyMg(BOX_B);
const costA = requireNumber(dailyCost(BOX_A), 'A maliyeti');
const costB = requireNumber(dailyCost(BOX_B), 'B maliyeti');
const diff = requireNumber(costDifference(BOX_A, BOX_B), 'maliyet farkı');
const daysA = requireNumber(boxDays(BOX_A), 'A gün sayısı');
const nightOnlyB6 = BOX_A.tablets[BOX_A.tablets.length - 1].b6;
const b6A = dailyB6(BOX_A);
const homeTotal = totalB6(BOX_A, HOME);
if (!homeTotal) throw new Error('demo verisi geçersiz: toplam B6');

export const HOME_TOTAL = homeTotal;

export const BOX_ROUNDS: BoxRound[] = [
  {
    id: 'box-1',
    title: 'Tur 1 · İki tablet daha fazla mı?',
    prompt: 'Günlük porsiyonda hangi kutu daha fazla magnezyum içeriyor?',
    options: [
      { text: 'A kutusu', correct: false, feedback: 'İki ayrı tabletin üzerindeki miktarları topla.' },
      {
        text: 'B kutusu',
        correct: false,
        feedback: `Tek tableti yalnızca gece tabletiyle (${mg(BOX_A.tablets[1].mg)}) karşılaştırmış olabilir misin? Günlük porsiyonda A'da iki tablet var.`,
      },
      {
        text: 'İkisi eşit',
        correct: true,
        feedback: `Evet. A kutusunda ${BOX_A.tablets.map((t) => t.mg * t.perDay).join(' + ')} = ${mg(mgA)}. B kutusunda da ${mg(mgB)}.`,
      },
    ],
  },
  {
    id: 'box-2',
    title: 'Tur 2 · Hangisi daha hesaplı?',
    prompt: `İkisinde de ${daysA} günlük ürün varsa günlük maliyet farkı ne?`,
    options: [
      {
        text: `A günde ${tl(diff)} daha pahalı`,
        correct: true,
        feedback: `A: ${tl(BOX_A.price)} / ${daysA} gün = ${tl(costA)}. B: ${tl(BOX_B.price)} / ${requireNumber(boxDays(BOX_B), 'B gün sayısı')} gün = ${tl(costB)}. Fark ${tl(diff)}.`,
      },
      {
        text: `A günde ${tl(diff)} daha ucuz`,
        correct: false,
        feedback: `Kutuda kaç günlük çift var? A'da ${BOX_A.tablets.map((t) => `${t.count} ${t.name.toLowerCase()}`).join(' + ')} tablet, yani ${daysA} gün; ${daysA * 2} güne bölmek yanıltır. ${tl(BOX_A.price)} / ${daysA} = ${tl(costA)}, B ise ${tl(costB)}.`,
      },
      {
        text: 'Günlük fark yok',
        correct: false,
        feedback: `Günlük magnezyum miktarı eşit ama fiyat eşit değil: A günde ${tl(costA)}, B günde ${tl(costB)}.`,
      },
    ],
  },
  {
    id: 'box-3',
    title: 'Tur 3 · Eksik bilgiyi bul',
    prompt: 'Evdeki B kompleksini de sayarsak A ile günlük toplam kaç mg B6 olur?',
    options: [
      {
        text: mg(nightOnlyB6),
        correct: false,
        feedback: `Bu yalnızca gece tabletinin B6 miktarı. Günlük porsiyonda iki tablet var ve evdeki ürün de sayılacak.`,
      },
      {
        text: mg(b6A),
        correct: false,
        feedback: `Bu yalnızca A kutusunun toplamı (${BOX_A.tablets.map((t) => t.b6 * t.perDay).join(' + ')}). Evdeki ürünün etiketi ve kullanım miktarı henüz bilinmiyor.`,
      },
      {
        text: 'Henüz hesaplanamaz',
        correct: true,
        feedback: 'Doğru. Evdeki ürünün etiketi ve fiilen kullanılan miktar bilinmeden toplam hesaplanamaz. Aşağıdan danışana sor.',
      },
    ],
  },
];

export const ASK_LABEL = 'Evdeki ürünün etiketini sor';
export const ASK_USE = 'Günde kaç tane kullandığını sor';
export const REPLY_LABEL = `Bir tablette ${mg(HOME.b6PerTablet)} B6 yazıyor.`;
export const REPLY_USE = `Günde ${HOME.tabletsPerDay === 1 ? 'bir' : HOME.tabletsPerDay} tane kullanıyorum.`;

export const COUNTER_SENTENCE = `İki kutuda da günlük magnezyum miktarı aynı (${mg(mgA)}). Gündüz ve gece paketi günde ${tl(diff)}, ayda ${tl(diff * daysA)} daha pahalı ve ayrıca B6 içeriyor. Evdeki ürünü de hesaba katalım. İki ayrı tablet kullanmak sizin için kolay olur mu?`;

export const NO_VERDICT =
  'Bu toplam yalnızca etiket aritmetiğidir. Güvenlilik kararı, eşik veya öneri üretmez. Ek ürün satışı puan getirmez.';
