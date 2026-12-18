/** Kurgusal etiket ve diyaloglar; klinik iddia, gerçek marka, doz önerisi veya eczacı onayı yok. */
export interface CounterCase {
  id: `lab-counter-${string}`;
  title: string;
  quote: string;
  questions: readonly { label: string; reply: string; relevant: boolean }[];
  choices: readonly string[];
  best: number;
  incomplete: number;
  takeaway: string;
  deep: string;
  sentence: string;
}

export const COUNTER_CASES: readonly CounterCase[] = [
  {
    id: 'lab-counter-night',
    title: 'Gece formu mu?',
    quote: 'Gece magnezyumu diye bir ürün gördüm. Uyumak için diğerinden daha iyi mi?',
    questions: [
      { label: 'Ürünün içeriği ve etiketteki iddia ne?', reply: 'Kurgusal A kutusunda magnezyum glisinat ve B6 yazıyor; uykuya ilişkin karşılaştırmalı veri yok.', relevant: true },
      { label: 'Kutuda kaç kapsül var?', reply: 'Kurgusal kutuda 30 kapsül var.', relevant: false },
      { label: 'Üründen beklentiniz nedir?', reply: 'Daha rahat uyumak istiyorum; özellikle gece yazdığı için merak ettim.', relevant: true },
    ],
    choices: [
      'Gece yazdığı için kesinlikle daha etkilidir.',
      'İçeriği anlat, gece adının tek başına üstünlük kanıtı olmadığını söyle.',
      'Eksik bilgiyi tamamlamadan ürün seçmeyelim.',
    ],
    best: 1, incomplete: 2,
    takeaway: 'Pazarlama adı, içerik bilgisi ve klinik kanıt ayrı şeylerdir.',
    deep: 'Bir formun veya kombinasyonun uyku üzerindeki üstünlüğünü değerlendirmek için ilgili sonuçları ölçen uygun karşılaştırmalı araştırmalar gerekir. Kurgusal etiket böyle bir veri sunmuyor.',
    sentence: 'İçeriğini birlikte inceleyelim. Gece yazması tek başına daha iyi uyutacağını göstermez.',
  },
  {
    id: 'lab-counter-overlap',
    title: 'Evdeki ürünle birlikte',
    quote: 'Evde bir multivitaminim var. Yanına B6 içeren magnezyum da alsam mı?',
    questions: [
      { label: 'Evdeki ürünün etiketi nedir?', reply: 'Örnek etikette bir tablette 3 mg B6 bulunuyor.', relevant: true },
      { label: 'Günde kaç tablet alıyorsunuz?', reply: 'Evdeki üründen bir tablet; yeni kurgusal üründe günlük porsiyon 2 mg B6.', relevant: true },
      { label: 'Yeni ürünün kutu fiyatı nedir?', reply: 'Kurgusal ürün 360 TL.', relevant: false },
    ],
    choices: [
      'İki kaynağın B6 toplamı 5 mg; ek ürüne ihtiyaç olup olmadığını ayrıca değerlendir.',
      'B6 iki üründe de varsa kesinlikle ikisi de gerekli.',
      'Eksik etiket veya kullanım bilgisini tamamlayalım.',
    ],
    best: 0, incomplete: 2,
    takeaway: 'Aynı bileşeni farklı ürünlerden alırken günlük toplamı birlikte hesapla.',
    deep: '3 mg + 2 mg = 5 mg, yalnızca bu iki kurgusal ürünün toplamıdır. Besinlerden veya başka ürünlerden alınan miktarı içermez; tek başına güvenli, gerekli ya da etkili olduğunu göstermez.',
    sentence: 'İki üründe de B6 var. Önce toplamı ve yeni ürüne gerçekten ihtiyaç olup olmadığını değerlendirelim.',
  },
  {
    id: 'lab-counter-budget',
    title: 'Bütçeye uygun seçenek',
    quote: 'İki magnezyum kutusu arasında kaldım. Uygun fiyatlı olanı tercih etmek istiyorum.',
    questions: [
      { label: 'Kutulardaki günlük porsiyon ve tablet sayısı?', reply: 'A: 60 tablet, 2 tablet/porsiyon. B: 30 tablet, 1 tablet/porsiyon. İkisi de 30 gün.', relevant: true },
      { label: 'İkisinin kutu fiyatı nedir?', reply: 'Kurgusal fiyatlar: A 450 TL, B 360 TL.', relevant: true },
      { label: 'Etikette kullanım saati belirtilmiş mi?', reply: 'İki örnek etikette de kullanım saati yazmıyor.', relevant: false },
    ],
    choices: [
      'Eksik fiyat veya porsiyon bilgilerini tamamlayalım.',
      'Daha çok tablet içeren A her zaman daha ekonomiktir.',
      'B günlük 12 TL, A günlük 15 TL. İçerik uygunluğu ayrı bir karşılaştırma.',
    ],
    best: 2, incomplete: 0,
    takeaway: 'Kutu adedi yerine günlük kullanım maliyetini karşılaştır.',
    deep: 'A: 450 / (60 / 2) = 15 TL/gün. B: 360 / (30 / 1) = 12 TL/gün. Maliyet üstünlüğü ürünlerin içerik veya klinik olarak eşdeğer olduğunu kanıtlamaz.',
    sentence: 'B günlük kullanımda daha hesaplı görünüyor. İçerik ve kullanım uygunluğunu da kontrol edelim.',
  },
];
