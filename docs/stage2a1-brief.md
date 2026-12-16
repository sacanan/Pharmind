# Stage 2A-1 — Bilimsel içerik şeması ve doğrulayıcılar (taslak görev kapsamı)

## Amaç
Mevcut M2-5 yayın kapısını bozmayarak gerçek magnezyum içeriği hazırlanmadan önce bilimsel iddiaların kanıt güvenini ve öğrenme hedefini açık biçimde kaydetmek.

## Sınırlar
- Yalnızca **sentetik test içeriği** kullan. Eczacı/uzman onayı üretme veya taklit etme; gerçek magnezyum klinik iddialarını onaylı paket olarak yükleme.
- Var olan onaylı içerik kimlikleri, `coreHash`, `contentHash`, `release-lock.json` bütünlüğü ve eski kayıtlara geriye uyumluluk korunmalı.
- Kullanıcı deneyimini, `Progress`, storage, UI, `CLAUDE.md` ve workflow'ları değiştirme. Yeni bağımlılık ekleme.
- Şema sürümü artırımı veya kaynağın yeni türü gibi etkili kararlar açık gerekçe olmadan verilmez; mümkün olan en küçük geriye uyumlu tasarım tercih edilir.
- Önerilen alanlar: iddia için `certainty` (yerleşik / sınırlı / çelişkili) + gerekçe; kart/karar başına öğrenme hedefi; yapılandırılmış doz bilgisi (miktar, birim, popülasyon, tuz–elementel ayrımı). Belirsiz iddianın kesin dille ifade edilmesi ve zayıf kanıttan `uygunDegil` seçeneği türetilmesi konusunda deterministik, test edilebilir sınırlar tasarla.
- İkinci aşama olan 2A-2'de kaynak denetimi + eczacı inceleme ekranı; ardından 2A-3'te magnezyum pilotu ele alınacak.

## Kabul kriterleri
1. Şema ve doğrulayıcılar hem başarılı hem başarısız sentetik örneklerle testlenir.
2. Yeni alanların onay/çekirdek hash kapsamı belgelenir ve regression testleriyle korunur; eski kilit bozulmaz.
3. Eski testlerin tümü, TypeScript, lint, `quality`, `compare-lock`, `lab-build` geçer.
4. Hiçbir PR otomatik birleştirilmez; kullanıcıya Türkçe, anlaşılır şekilde hangi kararların gerekli olduğu bildirilir.

## Uygulama durumu
Şema, doğrulayıcılar, hash kapsamı ve kararlar `docs/product-decisions.md` içindeki "Stage 2A-1" bölümünde; testler `app/src/core/__tests__/scientific-schema.test.ts`.
