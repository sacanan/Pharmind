/** Kaynaklı eğitim taslağı; eczacı onayı yoktur. Marka, hasta verisi ve doz önerisi içermez. */
export const BONUS_CATEGORIES = ['İlaçların yolculuğu', 'Tezgâh ipuçları'] as const;
export type BonusCategory = (typeof BONUS_CATEGORIES)[number];

interface BonusSource { title: string; url: string }

export interface BonusCard {
  id: `lab-bonus-${string}`;
  category: BonusCategory;
  title: string;
  summary: string;
  practice: string;
  caution: string;
  deep: string;
  sources: readonly BonusSource[];
}

export const BONUS_REVIEW_DATE = '20.12.2026';

export const BONUS_CARDS: readonly BonusCard[] = [
  {
    id: 'lab-bonus-metformin', category: 'İlaçların yolculuğu',
    title: 'Metformin değişmeden atılır',
    summary: 'Metformin karaciğerde anlamlı metabolizmaya uğramaz; emilen ilacın eliminasyonunda böbrek belirleyicidir.',
    practice: 'Metformin kullanan bir danışanda böbrek fonksiyonu bilgisi özellikle önemlidir. KÜB’ün böbrek fonksiyonu ve kullanım koşulları bölümlerini kontrol et.',
    caution: 'Böbrekten atılması, ilacın böbreğe doğrudan zarar verdiği anlamına gelmez. Organ fonksiyonuna göre uygunluk ayrı bir değerlendirmedir.',
    deep: 'Glomerüler filtrasyon ve tübüler sekresyon rol oynar. Böbrek fonksiyonu azaldığında klirens düşebilir ve plazma düzeyi yükselebilir. Metforminle ilişkili birikim riski için ürünün kendi KÜB’ündeki hükümler esas alınır.',
    sources: [
      { title: 'TİTCK — örnek KÜB, metformin farmakokinetiği, s. 39', url: 'https://titck.gov.tr/storage/Archive/2026/kubKtAttachments/KB5850_17_08_2026.pdf#page=39' },
      { title: 'DailyMed — Metformin hydrochloride, 12.3', url: 'https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c72cfd1a-dce9-43a3-88e2-3cf1d9078b52' },
    ],
  },
  {
    id: 'lab-bonus-paracetamol', category: 'İlaçların yolculuğu',
    title: 'Parasetamolde iki organın rolü',
    summary: 'Parasetamol ağırlıklı olarak karaciğerde metabolize edilir; oluşan metabolitler büyük ölçüde idrarla uzaklaştırılır.',
    practice: 'Metabolizma ve atılımı ayrı başlıklar olarak düşün. Aynı etken maddenin başka preparatlardan da alınabileceğini kontrol et.',
    caution: 'İdrarla atılma, karaciğer güvenliliğinin önemsiz olduğu anlamına gelmez. Aşırı alım ciddi karaciğer hasarı yapabilir.',
    deep: 'Glukuronidasyon ve sülfat konjugasyonu başlıca dönüşüm yollarıdır. Daha küçük bir bölüm reaktif bir ara metabolite dönüşür. Bu ara ürün normal koşullarda glutatyonla etkisizleştirilir. Zehirlenme değerlendirmesi bu mekanizma ezberinden ibaret değildir.',
    sources: [
      { title: 'TİTCK — örnek parasetamol KÜB, biyotransformasyon ve eliminasyon, s. 13', url: 'https://www.titck.gov.tr/storage/Archive/2026/kubKtAttachments/PARASEDOLFLAKONKB_21_07_2026.pdf#page=13' },
      { title: 'FDA — Acetaminophen güvenli kullanım', url: 'https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen' },
    ],
  },
  {
    id: 'lab-bonus-amlodipine', category: 'İlaçların yolculuğu',
    title: 'Amlodipin: idrarla atılım ≠ renal klirens ağırlığı',
    summary: 'Amlodipin büyük ölçüde karaciğerde inaktif metabolitlere dönüştürülür. İdrardaki maddenin önemli kısmı metabolitlerdir.',
    practice: 'Bir ilacın idrarda bulunmasıyla ana etkin maddenin hangi yolla temizlendiğini birbirine karıştırma.',
    caution: 'Bu bilgi tek başına karaciğer veya böbrek güvenliliği sıralaması ya da tedavi değişikliği gerekçesi olamaz.',
    deep: 'Ürün bilgisinde ana bileşiğin bir bölümüyle metabolitlerin idrarda bulunduğu, karaciğer işlev bozukluğunda amlodipin klirensinin azalabileceği açıklanır. KÜB’ün farmakokinetik ve özel popülasyon bölümleri birlikte okunmalıdır.',
    sources: [
      { title: 'TİTCK — örnek KÜB, amlodipin farmakokinetiği, s. 23', url: 'https://titck.gov.tr/storage/Archive/2026/kubKtAttachments/3210kb_27_03_2026.pdf#page=23' },
      { title: 'DailyMed — Amlodipine besylate, 12.3', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=44f7e13f-b90f-477b-86cf-21667d90f9a9' },
    ],
  },
  {
    id: 'lab-bonus-grapefruit', category: 'Tezgâh ipuçları',
    title: 'Greyfurt bazen düzeyi artırır, bazen azaltır',
    summary: 'Greyfurt bazı ilaçlarda bağırsak metabolizmasını, bazılarında ise emilimde rol oynayan taşıyıcıları etkileyebilir.',
    practice: 'Simvastatin ve feksofenadin farklı örneklerdir. Danışılan etkin madde ve ürünün kendi etkileşim talimatını kontrol et; sınıfın tamamına genelleme yapma.',
    caution: 'Bu örnekler güvenli tüketim miktarı veya zaman aralığı önerisi değildir. İlaç ve ürün bazında talimat geçerlidir.',
    deep: 'FDA, bağırsak CYP3A4 aktivitesinin azalmasıyla bazı ilaçlara maruziyetin artabildiğini; feksofenadin örneğinde ise taşıyıcıların etkilenmesiyle emilimin azalabildiğini açıklar.',
    sources: [{ title: 'FDA — Grapefruit Juice and Some Drugs Don’t Mix', url: 'https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix' }],
  },
  {
    id: 'lab-bonus-tablet', category: 'Tezgâh ipuçları',
    title: 'Çentik her zaman eşit doz demek değildir',
    summary: 'Bir tabletin bölünebilirliğini yalnızca görünüşünden anlayamayız. Aynı etkin maddenin farklı formülasyonları farklı davranabilir.',
    practice: 'Kullanıcı tableti bölmek istediğinde ürünün KÜB/KT bilgisini ve bölme amacını kontrol et.',
    caution: 'Uzatılmış veya kontrollü salımlı tabletler çoğunlukla bölünmeye uygun değildir; açık ürün talimatı olmadan bölme ya da ezme tavsiye etme.',
    deep: 'FDA, bölmeye uygunluk değerlendirmesinde ilaç içeriğinin iki parçada tutarlılığı gibi özelliklerin önemini belirtir. Marka veya form değiştiğinde daha önce uygun olan bölme işlemi yeniden doğrulanmalıdır.',
    sources: [{ title: 'FDA — Tablet Splitting', url: 'https://www.fda.gov/drugs/buying-using-medicine-safely/tablet-splitting' }],
  },
  {
    id: 'lab-bonus-eye', category: 'Tezgâh ipuçları',
    title: 'Göz damlasında ikinci son kullanma tarihi',
    summary: 'Açılmış damlanın kullanım süresi, kutudaki kapalı ürün son kullanma tarihinden farklı olabilir. Her damlada 28 gün kuralı geçerli değildir.',
    practice: 'Açılış tarihini şişeye yazmayı öner; açıldıktan sonraki süreyi ve saklama koşulunu ilgili ürünün talimatından kontrol et.',
    caution: 'Uygun süreyi koruyucu içeriği veya şişe görünüşünden tahmin etme. Kapalı ürün son kullanma tarihi de aşılmamalıdır.',
    deep: 'NHS uzman eczacılık hizmeti, kullanım sırasındaki raf ömrünün üretici önerilerine dayanması gerektiğini belirtir. Farklı ambalaj ve formülasyonlar nedeniyle tek bir süre herkese uygulanamaz.',
    sources: [
      { title: 'NHS SPS — In-use shelf life of eye drops and ointments', url: 'https://sps.nhs.uk/articles/in-use-shelf-life-of-eye-drops-and-ointments/' },
      { title: 'Moorfields Eye Hospital — How to use your eye drops', url: 'https://www.moorfields.nhs.uk/for-patients/information-hub/how-to-use-your-eye-drops' },
    ],
  },
  {
    id: 'lab-bonus-duplicate', category: 'Tezgâh ipuçları',
    title: 'Farklı kutular, aynı etken madde',
    summary: 'Soğuk algınlığına yönelik kombine bir ilaç ve ağrı kesici, ayrı isimler taşısa da ikisi de parasetamol içerebilir.',
    practice: 'Ek ürün satmadan önce hâlihazırda kullanılan ilaçların etken maddelerini karşılaştır. Gereksiz tekrarın önüne geç.',
    caution: 'Birden fazla parasetamol içeren ürünü birlikte kullanmak istenmeyen yüksek alıma ve ciddi karaciğer hasarına yol açabilir. Ürünün kullanım talimatı esas alınır.',
    deep: 'Etiket karşılaştırması yalnızca parasetamol için değil tüm ortak etken maddeler için yapılmalıdır. Belirtiye yönelik ürün ekleme kararı etiket ve mevcut kullanımın birlikte değerlendirilmesiyle verilmelidir.',
    sources: [{ title: 'FDA — Don’t Overuse Acetaminophen', url: 'https://www.fda.gov/consumers/consumer-updates/dont-overuse-acetaminophen' }],
  },
];
