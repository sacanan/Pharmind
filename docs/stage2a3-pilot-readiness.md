# Stage 2A-3A — Magnezyum pilotu öncesi güvenlik ve şema kapısı

## Amaç
İlk magnezyum pilotu hazırlanırken her klinik kararın kanıtı ayrı izlenebilsin; eski içerik ve yayın kilidi korunarak bilimsel içerik kuralları netleşsin. Bu PR kapsamı bilimsel içerik **yayınlamak** değildir.

## Gerekli denetimler
1. **THINK seçenek bazlı bilimsel dayanak**: `uygunDegil` gibi kritik kararlar için kararın bütününden değil, seçeneğin kendisinden kanıta iz sürülebilmeli. Örn. `option.claimIds` gibi en küçük geriye uyumlu şema alanını değerlendir. Önceki onay/hash kimliklerinin bütünlüğü bozulmasın; yeni alanlar ilgili onay/çekirdek hash kapsamına alınsın. Sahte güçlü kanıttan yanlış onay üretilmesin. Bağlı olmayan seçenekte otomatik yeterlilik iddia etme.
2. **Yeni gerçek içerik için zorunlu metaveri**: `certainty` + gerekçe, açık `learningObjective`, doz iddiasında yapılandırılmış `dose` gibi alanların gerekliliğini açıkça kurala bağla; eski taslak/önceki içeriklerle uyum ve `schemaVersion` kararını dokümante et. Kullanıcının haberi olmadan v2'ye geçme veya yayın kilidini kırma.
3. **Kaynak incelemesinin bağımsız kaydı**: bilimsel iddia onayı ile kaynak metninin gerçekten incelenmiş olmasının ayrı durumlar olduğunu koru. Kaynağın bağımsız doğrulanma tarihi/kişisi/konumu için insan eliyle girilen, taklit edilmeyen ve otomatik kaynak kontrolünü bilimsel onaya dönüştürmeyen çözümleri değerlendir. Özel veriye ve canlı scraping'e bağımlı olma.
4. **Kaynak türleri**: mevcut kaynak türleri arasında meta-analiz ve sistematik derleme yoksa genişletmenin hash/geriye uyumluluk etkisini açıkla. Kaynak türü ekleme gerekiyorsa küçük ve testli yap; kaynak türü tek başına kanıt kalitesi garantisi değildir.
5. **Pilot için hazırlık**: 6 kavram, ~12-14 bilimsel iddia, ~10 KNOW kartı, iki THINK vaka + karar noktaları ve 5-6 güvenilir kaynak içeren **yalnızca taslak** magnezyum içerik paketinin nasıl hazırlanacağını planla. Gerçek klinik iddia veya kaynak alıntısı uydurma. Doğrudan `registeredPacks` listesine paket ekleme. Pilot içeriği ancak ayrıntılı kaynak taraması ve eczacı incelemesiyle ayrı PR'da hazırlanacak.

## Korunacaklar
- `release-lock.json`, mevcut onay hash'leri ve eğitim kayıtları; `Progress`, storage, UI, workflows, `CLAUDE.md` değiştirilmez.
- Gerçek klinik onay kaydı veya `autoCheck: kaynak-eslesti` gibi doğrulanmamış alanlar uydurulmaz. Üretim demo davranışı ve `registeredPacks=[]` korunur.
- Sadece sentetik testler; TypeScript, lint, Jest ve CI `quality`, `compare-lock`, `lab-build` geçmeli.
- Önce değişiklikleri riske göre küçük ve geri alınabilir olarak uygula; önemli bilimsel/ürün kararları gerekiyorsa kullanıcıya öneri + alternatifleri sor. Ana projeye otomatik birleştirme yok.
