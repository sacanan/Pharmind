/**
 * KAYITLI İÇERİK PAKETLERİ (M2-5).
 *
 * Paket dosyaları bu klasörde `<paket-kimliği>.json` olarak durur ve AŞAĞIDAKİ LİSTEYE açıkça
 * eklenir (klasör taraması yok: hangi paketin uygulamaya girdiği bir kod incelemesinde görünür).
 * Listede olmak yayın demek DEĞİLDİR: paket `content/loader.ts` yayın kapısından geçmeli
 * (şekil + eczacı onayı + release-lock) ve yalnızca 'onaylı' öğeleri oynanır.
 *
 * Kayıtlı her paketin kapıdan temiz geçtiği CI'da test edilir (__tests__/pack-loader.test.ts).
 * Taslak paket buraya eklenebilir (hiçbir öğesi oynanmaz), ama kapıdan geçmesi yine gerekir.
 *
 * Şu an boştur: eczacı onayından geçmiş gerçek içerik yoktur.
 */
export const registeredPacks: readonly unknown[] = [];
