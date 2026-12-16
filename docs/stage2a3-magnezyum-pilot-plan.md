# İlk magnezyum pilotu — kaynak ve içerik PLANI (yalnızca plan)

Bu dosya **klinik içerik içermez**: iddia, doz, etkileşim veya kaynak alıntısı yazılmamıştır. Sonraki küçük PR'da hazırlanacak taslak paketin iskeletini ve işleyişini tanımlar. Paket `registeredPacks`'e eklenmez (`registeredPacks=[]` korunur); durum `taslak` kalır.

## Hedef boyut (öneri; kullanıcı onayı bekler)
- 6 kavram, ~12–14 bilimsel iddia, ~10 KNOW kartı, 2 THINK vakası (kararlar + gerekirse geri dönüş), 5–6 kaynak.
- Kavram alanları (taslak başlıklar, içerik değil): tuz/elementel miktar ayrımı, formülasyon farkları, böbrek fonksiyonu ve dikkat, ilaç etkileşimleri (aralıklı alım gibi pratik noktalar), yan etkiler, danışma/yönlendirme eşikleri. Bunların kapsamı eczacı tarafından netleştirilir.

## Kaynak tarama süreci
1. Eczacı kaynak adaylarını seçer: ürün etiketi/KÜB-KT, ulusal/uluslararası kılavuz veya monograf, bir sistematik derleme/meta-analiz (destekleyici). Yüksek riskli (doz, etkileşim, kontrendikasyon) iddialar için en az bir **etiket/kılavuz/monograf** kaynağı alıntıyla gerekir; derleme/meta-analiz tek başına yetmez.
2. Her kaynak için künye (tür, başlık, yayıncı, yıl, URL, erişim tarihi) **insan eliyle** girilir. Araç URL'ye erişmez, alıntıyı doğrulamaz.
3. Alıntı kısa ve birebir olur; telifli metnin kopyalanması ve gerçek alıntıların AI tarafından uydurulması yasaktır. Alıntıyı kaynaktan eczacı/insan doğrular.
4. Her kaynak için ayrı `sourceReviews` kaydı (kim, ne zaman, nerede inceledi) insan eliyle eklenir.

## İçerik üretim akışı
1. Taslak (AI yardımıyla olabilir): her iddia için `certainty` + `certaintyRationale`, doz iddialarında `dose` (miktar, birim, popülasyon, tuz/elementel dayanak + madde adı).
2. Her kart/karar için `learningObjective` ve `claimIds`; her `uygunDegil` seçenek için `option.claimIds`.
3. `pilotReadiness(pack)`: problems boş olmalı; warnings gözden geçirilir.
4. `audit:sources` raporu eczacıya verilir (iddia–kaynak–alıntı–konum–seçenek bağı).
5. Eczacı bilimsel onayı (`review`) ve `status: 'onaylı'` yalnızca insan eliyle, ayrı adımda eklenir. Release-lock ancak bu aşamadan sonra, kullanıcı onayıyla güncellenir.
6. Etkileşim/kontrendikasyon anlatımı ikili değil: şiddet derecesi + ne yapılacağı (CLAUDE.md).

## Açık sorular (kullanıcıya)
- Hedef popülasyon (yetişkin genel mi, böbrek yetmezliği, gebelik ayrı mı)?
- Hangi magnezyum tuzları kapsamda?
- Kaynak seti: hangi ulusal etiket/kılavuz esas alınacak?
- İkinci inceleyici (bağımsız kaynak incelemesi) olacak mı? (bkz. stage2a3-schema-decisions.md, Karar 4)

## Bu planın yapmadıkları
Klinik iddia yazmaz, kaynak seçmez, alıntı üretmez, onay kaydı oluşturmaz, paketi kaydetmez.
