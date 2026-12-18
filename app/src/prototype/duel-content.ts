/** Kurgusal ürünler, bilimsel iddialar kaynaklı TASLAK. Marka veya tedavi önerisi değildir. */
export type DuelPick = 'a' | 'b' | 'neither';

export interface DuelProduct {
  form: string;
  elementalMg: number; // Kurgusal günlük porsiyon, doz önerisi değil.
  extra: string;
  days: number;
  price: number;
}

interface DuelSource {
  title: string;
  url: string;
}

interface DuelBase {
  id: `lab-duel-${string}`;
  title: string;
  prompt: string;
  a: DuelProduct;
  b: DuelProduct;
  explain: string;
  deep: string;
  sources: readonly DuelSource[];
  limit: string;
}

export type DuelRound = DuelBase & (
  | { criterion: 'evidence'; expected: DuelPick }
  | { criterion: 'cost' }
);

const NIH = {
  title: 'NIH ODS — Magnesium, Health Professional Fact Sheet',
  url: 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/',
};
const WALKER = {
  title: 'Walker ve ark., 2003 — PMID 14596323',
  url: 'https://pubmed.ncbi.nlm.nih.gov/14596323/',
};
const POUTEAU = {
  title: 'Pouteau ve ark., 2018 — DOI 10.1371/journal.pone.0208454',
  url: 'https://doi.org/10.1371/journal.pone.0208454',
};
const EFSA = {
  title: 'EFSA, 2023 — DOI 10.2903/j.efsa.2023.8006',
  url: 'https://doi.org/10.2903/j.efsa.2023.8006',
};

export const DUEL_ROUNDS: readonly DuelRound[] = [
  {
    id: 'lab-duel-absorption',
    title: 'Emilim eğilimi',
    prompt: 'Eşit elementel miktarlarda, küçük çalışmalarda daha yüksek biyoyararlanım eğilimi hangi form için gösterilmiş?',
    a: { form: 'Sitrat', elementalMg: 150, extra: 'Yok', days: 30, price: 450 },
    b: { form: 'Oksit', elementalMg: 150, extra: 'Yok', days: 30, price: 330 },
    criterion: 'evidence', expected: 'a',
    explain: 'Sitrat için okside kıyasla daha yüksek biyoyararlanım eğilimi bildirilmiş.',
    deep: 'NIH küçük çalışmalarda sitratın oksitten daha iyi emildiğini özetliyor. Walker ve arkadaşlarının 46 sağlıklı gönüllüyle yaptığı çalışmada idrar, kan ve tükürük ölçümleri değerlendirildi; klinik belirti üstünlüğü gösterilmedi.',
    sources: [NIH, WALKER],
    limit: 'Bu form düzeyindeki eğilim, kurgusal A ürününün klinik olarak daha etkili olduğunu ispatlamaz.',
  },
  {
    id: 'lab-duel-b6',
    title: 'B6 eklenince?',
    prompt: 'Bu iki etiketten hangisinin stres açısından genel klinik üstünlüğü olduğu söylenebilir?',
    a: { form: 'Laktat', elementalMg: 150, extra: 'B6: 2 mg', days: 30, price: 480 },
    b: { form: 'Laktat', elementalMg: 150, extra: 'Yok', days: 30, price: 390 },
    criterion: 'evidence', expected: 'neither',
    explain: 'B6 ilavesi genel stres üstünlüğünü tek başına kanıtlamaz. Bir araştırmada tüm örneklemde fark gösterilmezken ağır stres alt grubunda kombinasyon lehine sonuç bulundu.',
    deep: '2018 tarihli çalışmada magnezyumu düşük, stresli 264 yetişkinin sekiz haftalık verileri değerlendirildi. Plasebo kolu yoktu ve çalışmayı üretici finanse etti. Alt grup sonucu ayrı değerlendirilmelidir. Çalışma bu kurgusal etiketleri test etmedi. B6 için toplam alım da önemlidir; EFSA aşırı alımı periferik nöropati riskiyle ilişkilendirir.',
    sources: [POUTEAU, EFSA],
    limit: 'B6 herkes için gerekli değildir sonucunu da, herkes için yararlıdır sonucunu da bu çalışma tek başına desteklemez.',
  },
  {
    id: 'lab-duel-sleep-energy',
    title: 'Gündüz mü, gece mi?',
    prompt: 'Malat ve bisglisinat etiketleri, uyku için hangisinin daha etkili olduğunu tek başına belirler mi?',
    a: { form: 'Malat', elementalMg: 120, extra: 'Yok', days: 30, price: 420 },
    b: { form: 'Bisglisinat', elementalMg: 120, extra: 'Yok', days: 30, price: 510 },
    criterion: 'evidence', expected: 'neither',
    explain: 'Yalnızca form ve etiket bilgisiyle uyku açısından bir üstünlük çıkarılamaz.',
    deep: 'Bu tur bir literatür yokluğu iddiası değildir. Ürünler arası uyku sonucu için uygun karşılaştırmalı klinik araştırma gerekir. NIH form bilgisini biyoyararlanımla ilgili genel bir çerçevede ele alır; bu iki kurgusal ürün için uyku karşılaştırması sunmaz.',
    sources: [NIH],
    limit: 'Bir formun metabolik rolü veya pazarlamadaki gündüz/gece konumlandırması, klinik sonuç kanıtı yerine geçmez.',
  },
  {
    id: 'lab-duel-tolerability',
    title: 'Sindirim toleransı',
    prompt: 'NIH özetinde sık ishal bildirilen magnezyum formları arasında bu ikisinden hangisi açıkça sayılıyor?',
    a: { form: 'Sitrat', elementalMg: 150, extra: 'Yok', days: 30, price: 450 },
    b: { form: 'Oksit', elementalMg: 150, extra: 'Yok', days: 30, price: 330 },
    criterion: 'evidence', expected: 'b',
    explain: 'NIH özetindeki sık ishal bildirilen formlar arasında oksit de bulunuyor.',
    deep: 'Magnezyum tuzlarının emilmeyen kısmının bağırsakta ozmotik etki oluşturması bu yan etkiye katkı sağlayabilir. NIH özeti form bazında bildirimleri aktarır; eşit miktardaki bu iki kurgusal ürün için doğrudan yan etki sıklığı karşılaştırması değildir.',
    sources: [NIH],
    limit: 'Sitratın ishal yapmayacağı veya herkeste oksitten iyi tolere edileceği söylenemez.',
  },
  {
    id: 'lab-duel-cost',
    title: 'Etiket üzerinden fiyat-performans',
    prompt: 'Etiketteki toplam elementel magnezyum miktarı üzerinden 100 mg başına hangisi daha düşük maliyetli?',
    a: { form: 'Malat + bisglisinat', elementalMg: 100, extra: 'B6: 2 mg', days: 30, price: 360 },
    b: { form: 'Sitrat', elementalMg: 200, extra: 'Yok', days: 30, price: 480 },
    criterion: 'cost',
    explain: 'Maliyeti kutu fiyatını toplam elementel magnezyum miktarına bölerek karşılaştır.',
    deep: 'Bu sadece kurgusal etiket miktarına dayanan bir maliyet ölçütüdür. Emilmiş magnezyum başına maliyet hesaplanmamıştır; tedavi etkinliği, tolerans veya ihtiyaca uygunluk karşılaştırılmamıştır.',
    sources: [],
    limit: 'Fiyat-performansın bu ölçütünde önde olmak, daha fazla miktar kullanılması veya klinik olarak daha iyi ürün anlamına gelmez.',
  },
];
