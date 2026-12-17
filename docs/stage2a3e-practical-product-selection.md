# Magnezyum — pratik ürün seçimi yönü (2A-3E, TASLAK)

> **DURUM: HENÜZ BİLİMSEL ONAYLANMADI.** Bu belge bir taslaktır; hiçbir kart onaylanmadı. `review`, `sourceReviews`, `autoCheck='kaynak-eslesti'`, `status='onaylı'` yoktur. Kartlar **uygulama JSON'una eklenmedi** (kaynaklar doğrulanamadığı için); yalnızca bu belgede örnek soru taslağı olarak duruyor. `registeredPacks=[]`, `release-lock.json`, UI/Progress/workflows değişmedi.

## 0. Öncelik değişimi (ürün sahibi kararı)

- Önceki yön (2A-3D): T1/T2/T3 ağırlıklı olarak "hekime/eczacıya yönlendir" üzerine kuruluydu.
- Yeni yön: dersler eczacının **ürün seçimini, form karşılaştırmasını, etiket okumayı, kombinasyon ve gündüz/gece ürün analizini** öğretir. "Hekime danış" varsayılan cevap olmaz; yalnızca gerçek tehlike işaretlerinde kısa bir güvenlik istisnası olarak kalır.
- `docs/stage2a3d-four-card-review.md` ve içindeki T1/T2/T3/D1 taslakları **silinmedi ve durumu değişmedi** (karar bekliyor, onaylanmadı). Öneri için bkz. bölüm 2.

## 1. Kaynak erişim durumu (dürüst kayıt)

Bu turda Claude aşağıdaki adreslere erişmeyi denedi:

| Kaynak | Sonuç |
|---|---|
| NIH ODS Magnesium Health Professional | HTTP 403 — **okunamadı** |
| PubMed 30562392 (2018 Mg+B6 RCT) | Tarayıcı doğrulama ekranı — **özet okunamadı** |
| PubMed 40918053 (2025 bisglisinat uyku RCT) | Tarayıcı doğrulama ekranı — **özet okunamadı** |
| EFSA 2023 B6 üst sınır görüşü | HTTP 403 — **okunamadı** |
| Tandfonline 2026 uyku derlemesi | Denenmedi (aynı tür erişim engeli beklenir) |

Bu yüzden aşağıdaki tüm içerik, ürün sahibinin ilettiği ve ChatGPT taramasına dayanan **özetlerdir**; Claude bunları okumadı, alıntı yapmadı, künye (yazar, dergi, örneklem, sonuç sayıları) **uydurmadı**. Aşağıda "[doğrulanmadı]" olan her hücre eczacı/insan okumasını bekler. Sayısal veri (örn. B6 12 mg/gün) yalnızca ürün sahibinin notundan aktarılmıştır.

## 2. Pratik konu haritası (9 konu) ve eski kartların durumu

| # | Konu | Katman | Not |
|---|---|---|---|
| 1 | Tuz ≠ elementel magnezyum: etiketi okurken neye bakılır | Temel | Öne çıkan |
| 2 | Form karşılaştırma: sitrat, oksit, glisinat/bisglisinat, malat, taurat, L-treonat, laktat/klorür — ne için pazarlanıyor, kanıtı ne | Temel | Öne çıkan |
| 3 | Çözünürlük/biyoyararlanım ≠ klinik üstünlük | Temel | |
| 4 | Mg + B6 kombinasyonu: mantık, insan çalışması sonucu, sahte sinerji | Temel | Öne çıkan |
| 5 | Gündüz/gece preparatları: bileşen bazlı etiket çözümleme; "gündüz=enerji, gece=uyku" pazarlama mı kanıt mı | Temel | Öne çıkan |
| 6 | B6 toplam günlük maruziyeti ve çoklu takviye çakışması | Temel (kısa güvenlik mesajı) | |
| 7 | Emilim etmenleri ve eşlik eden ilaç/takviyeler: hangisi gösterilmiş, hangisi varsayım | Derinleş | |
| 8 | Mg + D vitamini/kalsiyum/çinko: biyolojik ilişki ile kanıtlanmış hasta yararı ayrımı | Derinleş | |
| 9 | Gastrointestinal tolerabilite ve ürün seçimine etkisi | Derinleş | Eski T2'nin pratik karşılığı |

**Eski kartlar için öneri (karar sizde):**
- **T1** (ilaç kullanıyor → ilk soru): "güvenlik istisnası" olarak kalsın, ancak ana müfredatın başına konmasın; ileri bölüme alınsın.
- **T2** (ishal): konu 9'a dönüştürülsün (ürün/form/miktar seçimi odaklı); yönlendirme yalnızca kısa not.
- **T3** (böbrek hastalığı): kısa **güvenlik istisnası** olarak kalsın; tek mesaj, ders ağırlığı olmasın.
- **D1** (editoryal ilke, mgt-c-005): ya çıkarılsın ya yeni yönle uyumlu yeniden yazılsın.
- Hiçbiri silinmedi.

## 3. Dört örnek oyun kartı taslağı (hepsi TASLAK, ürünler "temsili")

> Etiketlerdeki ürünler **gerçek markalar değildir**; "TEMSİLİ ETİKET" ibaresi uygulamada belirgin gösterilmeli. Doz/mg sayıları kasıtlı olarak kartlara konmamıştır; etiket sayıları gerektiğinde eczacı tarafından temsili biçimde girilecektir.

### K1 — Form/etiket karşılaştırması (klasik A/B/C)

**TEMSİLİ ETİKET:** Ürün X "Magnezyum bisglisinat", Ürün Y "Magnezyum oksit". Her ikisi etikette *tuz miktarı* ve *elementel magnezyum* satırlarıyla gösterilmiş (sayılar sonradan girilecek).

**Soru:** Danışan "Hangisi daha çok magnezyum içeriyor?" diye soruyor. İlk bakacağın yer neresi?

- A) Ürün adındaki tuz formuna; bisglisinat her zaman daha güçlüdür
- **B (önerilen)** Etiketteki **elementel magnezyum** satırına; tuz miktarı elementel miktar değildir
- C) Tablet/kapsül büyüklüğüne

**Açıklama:** Etiketteki tuz ağırlığı ile elementel magnezyum farklı şeylerdir; karşılaştırma elementel miktar üzerinden yapılır. Form adı tek başına "daha iyi" demek değildir.

**Dayanak:** NIH ODS (forma göre biyoyararlanım farkı olabileceği) [doğrulanmadı]. **Eksik:** NIH ODS okunmadı; tuz/elementel dönüşümü için ürün KÜB/etiketi gerekir.

### K2 — Mg+B6 kombinasyonu (çoklu doğru-yanlış ifade)

**Soru:** "Mg+B6" ürünü için hangi ifade, eldeki kanıta en uygundur?

- A) "Sinerji kanıtlandı, tek başına magnezyumdan üstündür"
- **B (önerilen)** Birlikte verilme mantığı vardır; incelenen tek bir insan RCT'sinde genel grupta Mg+B6, Mg tek başına verilene anlamlı üstün bulunmamış, ağır stres alt grubunda olası yarar bildirilmiş [doğrulanmadı]; bu yüzden "kanıtlandı" denmez
- C) "B6 magnezyum emilimini garanti artırır"

**Açıklama:** Biyolojik mantık ile kanıtlanmış hasta yararı ayrı şeylerdir. Alt grup bulgusu hipotez üretir, kesin sonuç değildir.

**Kısa güvenlik notu:** B6 için toplam günlük maruziyete bakılır (başka takviyeler dahil); AB risk değerlendirmesinde yetişkin için 12 mg/gün üst sınır bildirilmiştir [ürün sahibi notu, doğrulanmadı, tek ürün sınırı olarak uyarlanmaz].

**Dayanak:** PubMed 30562392 [okunamadı]; EFSA 2023 [okunamadı]. **Eksik:** alt grup sayıları, tasarım sınırları, Türkiye mevzuatı.

### K3 — Gündüz/gece etiket çözümleme (farklı format: etiket tablosu çözümleme)

**TEMSİLİ ETİKET (hipotetik, iki ürün):** "Gündüz" formülü ve "Gece" formülü; bileşen listesi: farklı Mg tuzu, B6, D vitamini, melatonin gibi bileşenler (miktarlar sonradan girilecek).

**Görev:** İki etiketi yan yana koy ve cevapla: Gündüz–gece farkını yaratan şey nedir?

- A) Magnezyum tuzu: gündüz formu enerji, gece formu uyku verir
- **B (önerilen)** Fark çoğunlukla **eşlik eden bileşenlerden** (örn. melatonin) ve pazarlamadan gelir; Mg tuzunun gündüz/gece etkisini ayıran güçlü kanıt bu kaynaklarda [doğrulanmadı] gösterilmemiştir
- C) Fark yok, ikisi aynı üründür

**Açıklama:** Etiketi bileşen bileşen oku; zamanlama iddiasını hangi bileşenin taşıdığını bul. "Gece Mg=uyku" iddiası kanıt değil pazarlama olabilir.

**Dayanak:** 2026 uyku derlemesi: herhangi bir form için tutarlı üstünlük kurulamadı [doğrulanmadı]. **Eksik:** gerçek TR ürün etiketi; hipotetik etiket yerine gerçek ürün örneği henüz yok.

### K4 — Emilim ve kanıt kıyası (A/B/C)

**Soru:** "Bu form daha iyi emiliyor" diyen bir satış broşürü var. En sağlam yorum hangisi?

- A) Daha iyi emilim = daha iyi klinik yarar
- **B (önerilen)** Daha iyi biyoyararlanım bulgusu, klinik yararın kanıtı değildir; asıl soru, "hangi sonuç, hangi çalışmada" ölçülmüş
- C) Biyoyararlanım ürün seçimiyle ilgisizdir

**Açıklama:** Emilim/biyoyararlanım ara ölçüttür. Bisglisinat uyku çalışmasında etki mütevazı bildirilmiş ve diğer Mg formlarıyla doğrudan kıyas yok [doğrulanmadı].

**Dayanak:** NIH ODS; PubMed 40918053 [okunamadı]. **Eksik:** emilimi etkileyen eşlik eden ilaçlar/ürünler için kaynak.

## 4. Kanıt güç tablosu

| Alan | Eldeki bilgi (özet, doğrulanmadı) | Çalışma düzeyi | Sınır / eksik | Kaynak |
|---|---|---|---|---|
| Çözünürlük/biyoyararlanım | Sitrat, aspartat, laktat, klorür oksit/sülfata göre daha iyi biyoyararlanım gösterebilir | Derleme/fact sheet düzeyi | Klinik üstünlük anlamına gelmez | NIH ODS (403, okunamadı) |
| Klinik kullanım yararı (uyku) | Bisglisinat: mütevazı etki; formlar arası doğrudan kıyas yok. Derleme: tutarlı form üstünlüğü yok | RCT + sistematik derleme | Örneklem ve tasarım doğrulanmadı | PubMed 40918053; Tandfonline 2026 |
| Mg+B6 sinerji | Genel grupta Mg+B6 > Mg kanıtlanmadı; ağır stres alt grubunda olası yarar | Tek RCT | Alt grup analizi; sinerji iddiası kanıtlanmış sayılamaz | PubMed 30562392 (okunamadı) |
| Sahte sinerji iddiaları | "Sinerji kanıtlandı", "B6 emilimi garanti artırır" otomatik doğru sayılmaz | — | Pazarlama dili | — |
| B6 güvenliği | Yetişkin toplam günlük üst sınır 12 mg/gün (AB risk değerlendirmesi, ürün sahibi notu) | Resmî risk değerlendirmesi | Tek ürün sınırı değil; TR mevzuatı ayrı; çoklu takviye çakışması | EFSA 2023 (403, okunamadı) |
| Treonat/malat/taurat pazarlama iddiaları | "Beyne gider", "enerji verir" doğrulanmış gerçek olarak yazılmaz | Kanıt bulunamadı/taranmadı | Kaynak taraması yok | — |
| Markalı ürün | Etiket/KÜB-KT ile ürüne özgü doğrulama gerekir | — | Gerçek TR ürün etiketi yok; kartlarda temsili etiket | Resmî TR etiket/KÜB |

## 5. Yayın öncesi engeller

1. Yukarıdaki beş kaynağın insan eliyle okunması; künye ve konum doğrulaması.
2. Gerçek TR ürün etiketleri (KÜB/KT) ve Türkiye mevzuatı.
3. Eczacı `sourceReviews` ve `review` kayıtları; `certainty` kararları.
4. Kartların JSON'a alınması, ancak kaynaklar doğrulanınca.

## 6. Sizden beklenen sonraki 2-3 karar

1. Bu 9 konu haritası ve K1–K4 yönü uygun mu? Hangi kartlar değişsin/çıksın?
2. Eski T1/T2/T3/D1 için öneri: güvenlik istisnası / dönüştür / beklet / çıkar?
3. Beş kaynağı sizin mi okuyacağınız, yoksa kaynak PDF/metinlerini ayrıca mı ileteceğiniz (Claude erişemiyor).
