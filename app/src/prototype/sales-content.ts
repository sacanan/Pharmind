/** Fictional communication practice, not clinical product advice. */
export const SALES_REVIEW_DATE = '24.12.2026';
export const SALES_SOURCES = [
  { title: 'FIP/WHO — Good pharmacy practice, patient welfare and appropriate use', url: 'https://www.who.int/docs/default-source/medicines/norms-and-standards/guidelines/distribution/trs961-annex8-fipwhoguidelinesgoodpharmacypractice.pdf' },
  { title: 'NICE NG197 — Shared decision making, 1.2.9–1.2.14', url: 'https://www.nice.org.uk/guidance/ng197/chapter/Recommendations' },
] as const;

export interface SalesStep {
  prompt: string;
  options: readonly { text: string; feedback: string; appropriate: boolean }[];
}
export interface SalesCase {
  id: `lab-sales-${string}`;
  title: string;
  skill: string;
  context: string;
  steps: readonly [SalesStep, SalesStep];
  takeaway: string;
}
export const SALES_CASES: readonly SalesCase[] = [
  {
    id: 'lab-sales-needs', title: 'Müşterinin asıl ihtiyacı', skill: 'İhtiyaç analizi',
    context: 'Bir müşteri magnezyum rafına bakıyor ve sosyal medyada gördüğü pahalı bir kutuyu soruyor. Henüz kullanım amacı ve mevcut ürünleri bilinmiyor.',
    steps: [
      { prompt: '“En iyi magnezyum hangisi?”', options: [
        { text: 'En pahalı kutuyu gösteririm; genelde o daha iyidir.', feedback: 'Fiyat tek başına uygunluğu göstermez.', appropriate: false },
        { text: 'Magnezyumu hangi amaçla düşünüyorsunuz? Şu anda kullandığınız ürünler var mı?', feedback: 'Önce amacı ve çakışabilecek ürünleri öğrenmek doğru başlangıçtır.', appropriate: true },
        { text: 'En çok satan kutuyu öneririm, başka soru sormam.', feedback: 'Popülerlik kişiye uygunluk anlamına gelmez.', appropriate: false },
      ] },
      { prompt: '“Amacımı henüz netleştiremedim. Evdeki ürünlerin etiketlerini de hatırlamıyorum.”', options: [
        { text: 'Bugün karar vermek zorunda değilsiniz. Etiketleri birlikte değerlendirip ihtiyacınızı netleştirelim.', feedback: 'Belirsizken satışı ertelemek uygun bir sonuçtur.', appropriate: true },
        { text: 'Fırsatı kaçırmamak için şimdi iki kutu alın.', feedback: 'Acele ettirmek ihtiyaç ve güvenlik değerlendirmesinin yerine geçmez.', appropriate: false },
        { text: 'Herhangi bir ürün seçelim, fark etmez.', feedback: 'İçerik ve kullanım amacı bilinmeden eşdeğerlik varsayılamaz.', appropriate: false },
      ] },
    ], takeaway: 'Açık uçlu soru → ihtiyaç → mevcut ürün → gerekçeli karar.',
  },
  {
    id: 'lab-sales-budget', title: 'Fiyat itirazını karşıla', skill: 'Değer anlatımı',
    context: 'Kurgusal A kutusu 30 porsiyon için 360 TL, B kutusu 60 porsiyon için 600 TL. Bu fiyat hesabı dışında klinik uygunluk veya eşdeğerlik verisi yok.',
    steps: [
      { prompt: '“600 lira çok pahalı değil mi?”', options: [
        { text: 'Pahalı olan her zaman daha etkilidir.', feedback: 'Fiyatı klinik üstünlük kanıtı gibi sunma.', appropriate: false },
        { text: 'Fiyatı düşünmeyin, sağlığınız daha önemli.', feedback: 'Bütçe kaygısını küçümsemek güveni zedeler.', appropriate: false },
        { text: 'A günlük 12 TL, B günlük 10 TL. İçerik uygunluğunu ayrı kontrol edelim.', feedback: 'Kullanım başına maliyet ile ürünün uygunluğunu ayırdın.', appropriate: true },
      ] },
      { prompt: '“Ben şu an en fazla 400 TL ayırabilirim.”', options: [
        { text: 'Borçlanarak B kutusunu almanızı öneririm.', feedback: 'Müşterinin bütçe sınırını zorlamak gerekmez.', appropriate: false },
        { text: 'Bütçenizi aşmayalım. A gerçekten uygunsa değerlendirelim; değilse başka seçeneklere bakalım.', feedback: 'Toplam harcamayı ve uygunluğu birlikte gözetiyorsun.', appropriate: true },
        { text: 'A daha ucuz olduğuna göre kesinlikle uygundur.', feedback: 'Düşük fiyat da klinik uygunluğu kanıtlamaz.', appropriate: false },
      ] },
    ], takeaway: 'Günlük maliyeti açıkla; bütçeye saygı duy; fiyatı etkililikle karıştırma.',
  },
  {
    id: 'lab-sales-complement', title: 'Tamamlayıcı öneri', skill: 'Gerekçeli ek satış',
    context: 'Bir müşteri mevcut cilt bakım ürünlerini gösteriyor. Gündüz ev dışında çalışıyor, güneş koruyucusu olmadığını ve bu konuda seçenek öğrenmek istediğini söylüyor. Belirli ürün veya formül seçimi bu vakada yapılmaz.',
    steps: [
      { prompt: '“Rutine başka bir şey eklemek gerekir mi?”', options: [
        { text: 'İsterseniz güneş koruyucu seçeneklerinin etiketlerini, kullanım şeklini ve bütçenizi birlikte inceleyelim.', feedback: 'Müşterinin ifade ettiği ayrı bir ihtiyaca, izniyle odaklandın.', appropriate: true },
        { text: 'Her rutinde en az beş ürün olmalı, hepsini alalım.', feedback: 'Ürün sayısını hedeflemek gerekçeli öneri değildir.', appropriate: false },
        { text: 'Şu pahalı seriyi bütünüyle almalısınız.', feedback: 'Set olması tüm bileşenleri gerekli kılmaz.', appropriate: false },
      ] },
      { prompt: '“Şimdilik yalnızca bilgi almak istiyorum, bugün almayacağım.”', options: [
        { text: 'Karar sizin; seçenekleri ve etiketlerde bakacağınız noktaları özetleyeyim.', feedback: 'Satın almadan da yararlı bir danışmanlık verdin.', appropriate: true },
        { text: 'Almazsanız rutininiz kesinlikle işe yaramaz.', feedback: 'Korku veya kesin sonuç vaadiyle satış yapılmamalı.', appropriate: false },
        { text: 'O halde bilgi veremem.', feedback: 'Bilgi vermek satın alma şartına bağlanmamalı.', appropriate: false },
      ] },
    ], takeaway: 'Ek satış ancak ayrı ve gerçek bir ihtiyaçla, seçenek sunarak yapılır.',
  },
  {
    id: 'lab-sales-trust', title: 'İddiayı doğru anlat', skill: 'Güven ve kanıt',
    context: 'Kurgusal bir takviye kutusunda “premium gece formülü” yazıyor. Kutuda karşılaştırmalı klinik veri gösterilmemiş.',
    steps: [
      { prompt: '“Bu ürün diğerinden kesinlikle daha iyi mi?”', options: [
        { text: 'Premium yazdığına göre daha iyi.', feedback: 'Pazarlama ifadesini kanıt olarak değerlendirme.', appropriate: false },
        { text: 'Bu ifadeyi tek başına üstünlük kanıtı sayamam. Etiketi ve mevcut verileri karşılaştıralım.', feedback: 'Ne bildiğini ve neyi henüz doğrulamadığını açıkça söyledin.', appropriate: true },
        { text: 'Kesin sonuç alırsınız.', feedback: 'Kanıtsız sonuç garantisi verme.', appropriate: false },
      ] },
      { prompt: '“Başka eczanede kesin işe yarar dediler.”', options: [
        { text: 'Diğer eczane hiçbir şey bilmiyor.', feedback: 'Meslektaşı kötülemek açıklamanın yerine geçmez.', appropriate: false },
        { text: 'O zaman ben de kesin sonuç vaat ederim.', feedback: 'Başkasının iddiası kanıt oluşturmaz.', appropriate: false },
        { text: 'Sizin için önemli olan sonucu netleştirelim. Doğrulanabilir bilgiyi ve belirsizliği ayrı ayrı anlatayım.', feedback: 'Saygılı ve ölçülü açıklama güven oluşturur.', appropriate: true },
      ] },
    ], takeaway: 'İddia, içerik ve kanıtı ayır; bilinmeyeni açıkça söyle.',
  },
];
