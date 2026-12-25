/** Lab navigation catalogue, never a production learning or content registry. */
export type HubModule = 'mini' | 'box' | 'duel' | 'dermo' | 'bonus' | 'counter' | 'sales';
export interface HubEntry {
  id: HubModule;
  title: string;
  description: string;
  format: string;
}
export interface HubSection {
  title: 'Oyna' | 'Keşfet' | 'Ustalaş';
  subtitle: string;
  modules: readonly HubEntry[];
}
export const HUB_SECTIONS: readonly HubSection[] = [
  {
    title: 'Oyna', subtitle: 'Bilgiyi dene, etiketleri karşılaştır.',
    modules: [
      { id: 'mini', title: 'Magnezyum mini oyunları', description: 'Bilgi, boşluk doldurma ve eşleştirme.', format: '5 etkinlik' },
      { id: 'box', title: 'Kutuyu Çevir', description: 'Etiketleri oku ve günlük maliyeti hesapla.', format: '3 tur' },
      { id: 'duel', title: 'Ürün Düellosu', description: 'İki ürün, tek ölçüt. Kanıtı karşılaştır.', format: '5 düello' },
    ],
  },
  {
    title: 'Keşfet', subtitle: 'Merak ettiğin konuyu seç.',
    modules: [
      { id: 'dermo', title: 'Dermokozmetik Akademisi', description: 'Cilt profilleri, INCI ve rutin oluşturma.', format: '7 etkinlik' },
      { id: 'bonus', title: 'Bonus Bilgiler', description: 'Kısa saha ipuçları ve isteğe bağlı kaynaklar.', format: '7 bilgi · Serbest okuma' },
    ],
  },
  {
    title: 'Ustalaş', subtitle: 'Tezgâhta karar vermeyi ve anlatmayı dene.',
    modules: [
      { id: 'counter', title: 'Eczane Tezgâhı', description: 'Doğru soruları sor, ürün kararını ver.', format: '3 vaka' },
      { id: 'sales', title: 'Satış Akademisi', description: 'İhtiyaç, fiyat, etik ek öneri ve güven.', format: '4 görüşme' },
    ],
  },
];
