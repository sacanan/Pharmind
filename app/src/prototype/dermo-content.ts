/** Eğitim prototipi: kurgusal yetişkin profilleri, marka içermeyen etiket örnekleri, onaysız taslak. */
type Source = { title: string; url: string };
const OILY: Source = { title: 'AAD — How to control oily skin', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin' };
const DRY: Source = { title: 'AAD — Dermatologists’ top tips for relieving dry skin', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin' };
const MOIST: Source = { title: 'AAD — How to pick the right moisturizer for your skin', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer' };
const BUDGET: Source = { title: 'AAD — Skin care on a budget', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-budget' };
const ORDER: Source = { title: 'AAD — Should I apply my skin care products in a certain order?', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/care/apply-skin-care-certain-order' };
const TEST: Source = { title: 'AAD — How to test skin care products', url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products' };
const ING: Source = { title: 'DermNet — Emollients', url: 'https://dermnetnz.org/cme/dermatitis/emollients' };
const EMOLLIENTS: Source = { title: 'Use of emollients in dry-skin conditions: consensus statement (2013)', url: 'https://doi.org/10.1111/ced.12104' };
const TR: Source = { title: 'T.C. Resmî Gazete, 08.05.2023 — Kozmetik Ürünler Yönetmeliği, etiketleme', url: 'https://www.resmigazete.gov.tr/eskiler/2023/05/20230508M1-1.htm' };

interface DermoBase {
  id: `lab-dermo-${string}`;
  section: 'Cilt profili' | 'İçerik dedektifi' | 'Rutin oluştur';
  title: string;
  situation: string;
  prompt: string;
  options: readonly string[];
  explain: string;
  deep: string;
  sentence: string;
  sources: readonly Source[];
}

export type DermoRound = DermoBase & (
  | { kind: 'choice'; correct: number; label?: string }
  | { kind: 'ingredient'; correct: number }
  | { kind: 'order'; correctOrder: readonly number[] }
);

export const DERMO_ROUNDS: readonly DermoRound[] = [
  {
    id: 'lab-dermo-oily', section: 'Cilt profili', kind: 'choice', title: 'Yağlı cilt',
    situation: 'Danışan: “Yüzüm gün içinde parlıyor. Nemlendirici kullanırsam daha çok yağlanır mı?”',
    prompt: 'Temel bakım için hangi yaklaşımı anlatırsın?',
    options: ['Sert bir temizleyiciyle sık sık yıkamak', 'Nazik temizleyici ve hafif, nonkomedojenik nemlendirici', 'Yağlı ciltte her türlü nemlendiriciyi bırakmak'],
    correct: 1,
    explain: 'Yağlı cilt de nem desteğine ihtiyaç duyabilir. Nazik temizlik ve uygun hafif doku iyi bir başlangıçtır.',
    deep: 'AAD yağlı ciltte nazik temizlik, genellikle günde en fazla iki kez ve terledikten sonra yıkama, cildi ovalamama ve gözenek tıkamama iddialı ürünleri tercih etme önerir. Nonkomedojenik etiketi kişide kesin tolerans garantisi değildir.',
    sentence: 'Cildinizi kurutmak yerine dengeli bir bakım hedefleyelim; hafif bir nemlendirici seçebiliriz.',
    sources: [OILY],
  },
  {
    id: 'lab-dermo-dry', section: 'Cilt profili', kind: 'choice', title: 'Kuru ve hassas cilt',
    situation: 'Danışan: “Yıkadıktan sonra yüzüm geriliyor. Kokulu ürünler bazen batma yapıyor.”',
    prompt: 'Bu kurgusal seçeneklerden ilk değerlendirilecek nemlendirici hangisi?',
    options: ['Parfümsüz, sade içerikli krem', 'Yoğun kokulu peeling losyonu', 'Alkol bazlı matlaştırıcı tonik'],
    correct: 0,
    explain: 'Kuru ve hassas cilt için parfümsüz, daha yoğun bir nemlendirici krem uygun bir başlangıç seçeneği olabilir.',
    deep: 'Krem ve merhem gibi daha yoğun seçenekler, losyonlara göre su kaybını sınırlamaya yardımcı olabilir. Hassasiyet ile kuruluk aynı özellik değildir; birlikte görülebilir. Parfümsüz etiket her türlü reaksiyonu dışlamaz.',
    sentence: 'Önce cildinizin tolere edebileceği, kokusuz ve nemlendirici bir temel bakım seçelim.',
    sources: [DRY, TEST],
  },
  {
    id: 'lab-dermo-combination', section: 'Cilt profili', kind: 'choice', title: 'Karma cilt',
    situation: 'Danışan: “Alnım ve burnum parlıyor ama yanaklarım kuru. Tek krem her yere uymuyor.”',
    prompt: 'Ürün ve uygulama alanını nasıl değerlendirirsin?',
    options: ['Tüm yüzü yağlı kabul etmek', 'Her bölgeyi aynı şekilde ağır bir kremle kaplamak', 'Kuru ve yağlı bölgelerin farklı ihtiyaçlarını gözetmek'],
    correct: 2,
    explain: 'Bu tarif karma ciltle uyumludur; tüm bölgelere aynı miktar ve dokuyu uygulamak zorunlu değildir.',
    deep: 'AAD karma ciltte yüzün kuru ve yağlı bölgelerinin ayrı ihtiyaçlara göre ele alınabileceğini aktarır. Elindeki tek ürün farklı miktarlarda uygun geliyorsa ikinci ürün şart değildir.',
    sentence: 'Yanaklarınıza daha fazla, yağlı bölgelere ihtiyacınıza göre daha hafif bakım uygulayabiliriz.',
    sources: [MOIST, BUDGET],
  },
  {
    id: 'lab-dermo-humectant', section: 'İçerik dedektifi', kind: 'ingredient', title: 'İçerik ne işe yarar?',
    situation: 'Kurgusal nemlendiricinin örnek içerik satırları (tam formül değildir).',
    prompt: 'Su tutmaya yardımcı olan humektanı etiket üzerinde bul.',
    options: ['Aqua', 'Glycerin', 'Petrolatum'],
    correct: 1,
    explain: 'Gliserin (Glycerin) humektandır. Petrolatum ise cilt yüzeyinde su kaybını azaltmaya yardımcı olan oklüzif bir bileşendir.',
    deep: 'Humektanlar stratum corneumun su tutmasını destekler; oklüzifler su kaybını yavaşlatır. Bir formülde bu iki işlev birlikte bulunabilir. Bileşenin olası işlevi, bitmiş ürünün klinik etkinliğini veya tam oranını tek başına belirlemez.',
    sentence: 'Bu iki bileşen nemlendirmeye farklı yollarla katkıda bulunabilir; sadece ön yüzdeki iddiaya bakmayalım.',
    sources: [ING, EMOLLIENTS],
  },
  {
    id: 'lab-dermo-inci', section: 'İçerik dedektifi', kind: 'choice', title: 'Sıralama her zaman oran mı?',
    situation: 'Kurgusal etiketin seçilmiş satırları: Aqua, Glycerin, Niacinamide, Panthenol, Sodium Hyaluronate.',
    label: 'Aqua · Glycerin · Niacinamide · Panthenol · Sodium Hyaluronate',
    prompt: 'Panthenol, Sodium Hyaluronate’tan mutlaka daha yüksek oranda mı?',
    options: ['Evet, her içerik kesin azalan sıradadır.', 'Hayır; yüzde 1’in altındakiler kendi aralarında farklı sırada verilebilir.', 'Evet; etiketten tam yüzdelerini de hesaplayabiliriz.'],
    correct: 1,
    explain: 'Türkiye’de genel kural, bileşenleri eklenme anındaki ağırlıklarına göre sıralamaktır. Yüzde 1 altı için ayrı sıralama esnekliği vardır.',
    deep: 'Yüzde 1’den az bileşenler, yüzde 1’den yüksek olanların ardından kendi aralarında farklı düzende listelenebilir. Bazı boyar maddeler için de istisna vardır. Etiket yüzdeleri açıkça vermiyorsa tam oran veya etkinlik tahmini yapılamaz.',
    sentence: 'Sıralama bize ipucu verir ama kesin yüzdeyi ve ürünün etkisini tek başına göstermez.',
    sources: [TR],
  },
  {
    id: 'lab-dermo-routine', section: 'Rutin oluştur', kind: 'order', title: 'Sabah rutininin sırası',
    situation: 'Danışanın ayrı temizleyicisi, nemlendiricisi ve geniş spektrumlu güneş koruyucusu var. Bu örnekte ayrı ürünler ve özel kullanım talimatı olmayan temel rutin ele alınıyor.',
    prompt: 'Temel üç adımı sırayla seç. Gereksiz adımı dışarıda bırak.',
    options: ['Geniş spektrumlu SPF 30+ güneş koruyucu', 'Nazik temizleyici', 'Günlük sert fiziksel peeling', 'Nemlendirici'],
    correctOrder: [1, 3, 0],
    explain: 'Bu örnekte nazik temizlik, nemlendirme ve en son ayrı güneş koruyucu uygulanır.',
    deep: 'Ürün talimatlarını gözeterek sabah düzenini sade tut. Dış ortamda güneş koruyucuyu yaklaşık iki saatte bir, yüzme veya terlemeden sonra tekrar uygulamak gerekir; koruyucu giysi ve gölge de önemlidir. Birleşik nemlendirici/SPF ürünleri de seçenek olabilir.',
    sentence: 'Elinizdeki üç temel ürünle başlayabiliriz; günlük sert peeling eklemek gerekmiyor.',
    sources: [ORDER, BUDGET],
  },
  {
    id: 'lab-dermo-active', section: 'Rutin oluştur', kind: 'choice', title: 'İki aktif bir arada mı?',
    situation: 'Danışan ilk kez retinol içeren kozmetik kullanmaya başladı ve henüz toleransını bilmiyor. Aynı alışverişte glikolik asitli peeling de almak istiyor.',
    prompt: 'Gereksiz tahrişi azaltmaya yönelik hangi yaklaşım daha uygun?',
    options: ['Her ikisini aynı anda sık kullanmaya başlatmak', 'İki aktif varsa temel nemlendiriciyi çıkarmak', 'Yeni ürünleri aynı anda artırmamak; kullanım talimatı ve toleransı değerlendirmek'],
    correct: 2,
    explain: 'Retinol ve glikolik asit potansiyel tahriş yapabilir. Birden fazla yeni ürünü aynı anda başlatmak gereksiz olabilir.',
    deep: 'Bu bir mutlak kombinasyon yasağı değildir. Formül, kullanım sıklığı, cilt toleransı ve etiket talimatı önemlidir. AAD yeni ürünlerin önce küçük alanda denenmesini ve gereksiz çok ürünün tahriş riskini artırabileceğini belirtir.',
    sentence: 'Önce kullandığınız ürünü nasıl tolere ettiğinizi görelim; sonrasında ihtiyaç varsa ek ürün değerlendiririz.',
    sources: [TEST, ORDER],
  },
];
