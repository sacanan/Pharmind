# Magnezyum — pratik ürün seçimi yönü (2A-3E, TASLAK)

> **DURUM: HENÜZ BİLİMSEL ONAYLANMADI.** Bu belge bir taslaktır; hiçbir kart onaylanmadı. `review`, `sourceReviews`, `autoCheck='kaynak-eslesti'`, `status='onaylı'` yoktur. Kartlar **uygulama JSON'una eklenmedi** (kaynaklar doğrulanamadığı için); yalnızca bu belgede örnek soru taslağı olarak duruyor. `registeredPacks=[]`, `release-lock.json`, UI/Progress/workflows değişmedi.

## 0. Öncelik değişimi (ürün sahibi kararı)

- Önceki yön (2A-3D): T1/T2/T3 ağırlıklı olarak "hekime/eczacıya yönlendir" üzerine kuruluydu.
- Yeni yön: dersler eczacının **ürün seçimini, form karşılaştırmasını, etiket okumayı, kombinasyon ve gündüz/gece ürün analizini** öğretir. "Hekime danış" varsayılan cevap olmaz; yalnızca gerçek tehlike işaretlerinde kısa bir güvenlik istisnası olarak kalır.
- `docs/stage2a3d-four-card-review.md` ve içindeki T1/T2/T3/D1 taslakları **silinmedi ve durumu değişmedi** (karar bekliyor, onaylanmadı). Öneri için bkz. bölüm 2.

## 0b. Kalıcı ürün ilkeleri (ürün sahibi, PR #15)

Bu ilkeler `docs/product-decisions.md` içinde de kayıtlıdır. Bilimsel onay değil, ürün yönüdür.

1. Pharmind, eczacının **gerçek saha kararlarını** ve **bilimsel/etik ürün danışmanlığını** (gerektiğinde satış konuşmasını) destekler; yalnızca "hekime danış" diyen genel güvenlik sorularından ibaret olmaz.
2. Her kart, eczacının **o gün tezgâhta vereceği bir kararla** biter: hangi ihtiyaca hangi ürün/tek bileşen/kombinasyon uygun olabilir, hangi etiket alanı karşılaştırılır, hangi iddiaya temkinli yaklaşılır, hangi durumda ürün **önerilmez**.
3. **Kanıt yokken sinerji veya üstünlük icat edilmez.** Kombinasyon yalnızca ilgili hedef popülasyonda/sonlanımda ve dozlarda dayanak varsa öneri adayıdır. Biyokimyasal mekanizma veya üretici tanıtımı tek başına kanıt sayılmaz.
4. Ticari danışmanlık **etik, hasta yararı ve kanıta dayalı** olur. Yasak: gereksiz çapraz satış, abartılı sonuç, korku ile satış, "pahalı olan iyidir", gerekmediği hâlde kombinasyona yönlendirme. "Bu kombinasyonu önermem" değerli bir öğrenme çıktısıdır.
5. Bir ürünün **satışına ticari teşvik** ile **klinik öneri** ayrı düşünülür; kartta ikisi birbirine karıştırılmaz.
6. Temel kısa, Derinleş isteğe bağlıdır. Pazarlama iddiası ile klinik kanıt ayrımı tek bakışta görünür.
7. Gerçek TR ürün adı/içeriği doğrulanmadan kullanılmaz; önce **temsili senaryo**. Okunamayan kaynak "okudum" diye yazılmaz; yeni tıbbi iddia uydurulmaz.
8. Tüm kartlar `taslak`tır; `registeredPacks=[]`, release-lock ve onay kayıtları değişmez.

### Karar haritası (her kartın iskeleti)

`ihtiyaç → ürün içeriği/form → elementel miktar ve toplam maruziyet → beklenen faydanın klinik kanıtı → risk/etkileşim → öner / alternatif öner / önerme → hastaya 1–2 cümle açıklama`

### Kanıt etiketi (bilimsel onay DEĞİLDİR)

Kartlarda bir iddianın yanında şu etiketlerden biri görünebilir. Etiket, Claude'un okuyabildiği kaynağa değil, ürün sahibinin ilettiği (doğrulanmamış) özetlere dayanır; eczacı kaynağı okuyana kadar **geçicidir**.

| Etiket | Anlamı | Satış/klinik ayrımı |
|---|---|---|
| **Kanıt güçlü** | Bu belgede hiçbir iddiaya verilmedi | — |
| **Kanıt sınırlı** | Tek/küçük çalışma, alt grup, ara ölçüt veya kaynak okunamadı | Klinik öneri adayı olabilir; abartılmaz |
| **Kanıt belirsiz** | Pazarlama dili, mekanizma varsayımı, kaynak yok | Klinik öneri değil, yalnızca **ticari teşvik/pazarlama iddiası** olarak anılır |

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

> **TEMSİLİ SENARYO — gerçek marka/ürün değildir.** "TEMSİLİ ETİKET" ibaresi uygulamada belirgin gösterilmeli. Kartlara doz/mg sayısı konmamıştır; etiket sayıları gerektiğinde eczacı tarafından temsili girilecektir. Hiçbir kart bilimsel onaylanmadı. Her kart tezgâh kararıyla biter ve karar haritasını izler. Etiketler: *kanıt sınırlı / belirsiz* = bilimsel onay değil.

### K1 — "Sitrat mı bisglisinat mı?" etiket karşılaştırması (klasik A/B/C)

**TEMSİLİ ETİKET:** Ürün X "Magnezyum bisglisinat", Ürün Y "Magnezyum sitrat". İkisinde de *tuz miktarı* ve *elementel magnezyum* satırı var (sayılar sonradan girilecek). X, Y'den belirgin pahalı.

**Soru:** Danışan "Pahalı olan bisglisinat daha mı iyi?" diyor. Önce hangi etiket alanına bakıp karar verirsin?

- A) Form adına; bisglisinat pahalıysa daha iyidir
- **B (önerilen)** **Elementel magnezyum** satırına ve ne için kullanılacağına; formlar arası biyoyararlanım farkı olabilir ama klinik üstünlük anlamına gelmez, fiyat kanıt değildir
- C) Tablet/kapsül büyüklüğüne

**Tezgâh kararı:** Elementel miktar ve beklenen amaç benzerse, "pahalı = daha iyi" gerekçesiyle yüksek fiyatlı ürünü **önermem**; fiyat farkını gerekçesiz satış argümanı yapmam. Tolerabilite veya tercih varsa bunu açıkça söylerim.
**Hastaya 1–2 cümle:** "Etiketteki gerçek magnezyum miktarına bakıyoruz; form adı ve fiyat tek başına daha iyi sonuç anlamına gelmiyor. İhtiyacınıza ve tahammülünüze göre seçelim."
**Kanıt etiketi:** biyoyararlanım farkı = *sınırlı* (ara ölçüt); klinik üstünlük = *belirsiz*; "pahalı olan iyi" = *dayanaksız*.
**Dayanak:** NIH ODS [okunamadı, doğrulanmadı]. **Eksik:** tuz→elementel dönüşüm ve ürüne özgü bilgi için resmî etiket/KÜB.

### K2 — "Kramp için magnezyum + B6 mı?" (kombinasyon: gereksiz olabilir)

**TEMSİLİ ETİKET:** Ürün A yalnızca magnezyum; Ürün B magnezyum + B6 ve daha pahalı. Danışan "kramp için B6'lı olan daha mı etkili?" diye soruyor. (Danışanın başka takviye kullanıp kullanmadığı bilinmiyor.)

**Soru:** En savunulabilir tezgâh kararı hangisi?

- A) Mg+B6 sinerji yapar, kanıtlanmıştır; B'yi öner
- **B (önerilen)** Eldeki bilgiye göre B6'nın magnezyuma **ek fayda sağladığı yeterince gösterilmemiştir** [doğrulanmadı]; kombinasyon bu hedef için gerekli görünmüyor. Tek bileşen (veya gerçekten gerekip gerekmediği) değerlendirilir, B6'lı ürün **önerilmez**
- C) B6 magnezyum emilimini garanti artırır, ikisi birlikte alınmalı

**Tezgâh kararı:** Ek fayda kanıtı yoksa kombinasyona **yönlendirmem**; B6 zaten başka üründe varsa toplam B6 maruziyetini sorarım. Kramp şikâyetinin kendisi için magnezyumun yararı da kanıtlanmış varsayılmaz [bu hedef için kaynak okunamadı].
**Hastaya 1–2 cümle:** "B6 eklenmesinin ek bir yarar sağladığı konusunda sağlam bir dayanak görmüyorum; gereksiz yere daha fazla ürün almanıza gerek olmayabilir."
**Kanıt etiketi:** Mg+B6 > Mg = *belirsiz* (tek RCT genel grupta üstünlük bulmamış, ağır stres alt grubunda olası yarar bildirilmiş [doğrulanmadı]; bu alt grup *hipotez üretir*); "sinerji kanıtlandı" = *dayanaksız*.
**Güvenlik notu (kısa):** B6 için başka takviyelerle toplam günlük maruziyet sorgulanır. AB risk değerlendirmesinde yetişkin için 12 mg/gün üst sınır bildirilmiştir [ürün sahibi notu, EFSA okunamadı; tek ürün sınırı olarak uyarlanmaz; TR mevzuatı ayrı].
**Dayanak:** PubMed 30562392; EFSA 2023 [ikisi de okunamadı]. **Eksik:** kramp sonlanımı için kaynak, alt grup sayıları, TR etiketi.

### K3 — "Gündüz–gece paketine fazladan ödemek mantıklı mı?" (farklı format: etiket çözümleme, ürün başı karar)

**TEMSİLİ ETİKET (hipotetik iki ürün + paket):** "Gündüz" ve "Gece" ürünlerinin bileşen listeleri yan yana (farklı Mg tuzu, B6, D vitamini, melatonin gibi bileşenler; miktarlar sonradan girilecek). Paket fiyatı iki ürünün ayrı ayrı toplamından yüksek.

**Görev:** Satırları tek tek eşleştir. Gündüz–gece farkını hangi bileşen taşıyor ve paket gerekçesi nedir?

- A) Mg tuzu: gündüz formu enerji, gece formu uyku verir; paketi öner
- **B (önerilen)** Farkın çoğu **eşlik eden bileşenlerden** (örn. melatonin) ve pazarlamadan gelir; Mg tuzunun gündüz/gece etkisini ayıran güçlü kanıt eldeki özetlerde yok [doğrulanmadı]. Danışanın asıl ihtiyacına göre tek ürün/tek bileşen değerlendirilir; **paketi fazladan ödeme gerekçesiyle önermem**
- C) İki ürün aynıdır, hiçbir fark yoktur

**Tezgâh kararı:** Etiketi bileşen bileşen okurum; zamanlama iddiasını hangi bileşenin taşıdığını bulurum. Paket yalnızca danışanın gerçekten ihtiyaç duyduğu bileşenleri içeriyorsa ve toplam maruziyet (özellikle B6, D) uygunsa aday olur; aksi hâlde **önermem**.
**Hastaya 1–2 cümle:** "İki ürünün farkı büyük ölçüde içindeki ek bileşenlerden geliyor; sadece gündüz-gece adı yüzünden iki ürün almanız gerekmeyebilir."
**Kanıt etiketi:** "gündüz Mg=enerji, gece Mg=uyku" = *belirsiz* (pazarlama; 2026 derleme herhangi bir form için tutarlı üstünlük kuramamış [doğrulanmadı]); melatonin gibi tek tek bileşenlerin kanıtı ayrı değerlendirilir ve burada **değerlendirilmedi**.
**Eksik:** gerçek TR ürün etiketi (hipotetik etiket yerine); bileşen bazlı kaynaklar.

### K4 — "Aynı B6 üç ayrı üründe" ve emilim/kanıt kıyası (mini vaka)

**Mini vaka (TEMSİLİ):** Danışan; multivitamin, Mg+B6 ve "enerji" takviyesi alıyor. Üçünün etiketinde de B6 var (miktarlar sonradan girilecek). Satış broşürü "yeni form daha iyi emilir" diyor ve dördüncü bir ürün öneriyor.

**Soru:** İlk tezgâh kararın nedir?

- A) Daha iyi emilimli yeni ürünü ekle; emilim iyiyse klinik yarar da iyidir
- **B (önerilen)** Üç etiketteki B6'yı **topla** (toplam maruziyet), yeni ürünü eklemeden önce gereksiz çakışmayı sadeleştir; "daha iyi emilim" bir ara ölçüttür, klinik yarar kanıtı değildir
- C) Biyoyararlanım ürün seçimiyle ilgisizdir

**Tezgâh kararı:** Toplam B6 maruziyeti kaynağı doğrulanmış sınırla kıyaslanana dek dördüncü ürünü **önermem**; mevcut ürünlerden birini bırakmayı veya birleştirmeyi tartışırım. Eşik değerini kartta ben üretmem; eczacı kaynaktan girer.
**Hastaya 1–2 cümle:** "Üç üründe de aynı vitamin var; hepsini birlikte almak gereğinden fazla olabilir, önce bunu sadeleştirelim."
**Kanıt etiketi:** "daha iyi emilim = daha iyi sonuç" = *belirsiz*; B6 toplam üst sınır kavramı = *sınırlı/doğrulanmadı* (EFSA okunamadı); bisglisinat uyku çalışması mütevazı etki, diğer formlarla doğrudan kıyas yok [doğrulanmadı].
**Dayanak:** NIH ODS; PubMed 40918053; EFSA 2023 [hiçbiri okunamadı]. **Eksik:** emilimi etkileyen eşlik eden ilaç/ürünler için kaynak; TR mevzuatı.

### Dört karttaki "önermem" çıktısı

K1, K2, K3 ve K4'ün hepsi bir "önermem" sonucu içerir; K2 doğrudan "kombinasyon gereksiz / ek fayda kanıtı yetersiz, tek bileşeni veya hiç takviyeyi değerlendir" yönündedir. Bu, kanıtsız mutlak klinik iddia değil, **kanıt eksikliğine dayalı temkin**dir; eksiklik kaynaklar okunana dek doğrulanmış sayılmaz.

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

## 7. Ek saha kartları K5–K9 (taslak)

Ürünler ve fiyatlar temsili. Önce soruyu göster, yanıttan sonra kısa geri bildirim ver. Derinleş isteğe bağlı. Kart numaraları konu haritasının sıra numaralarından bağımsızdır.

### K5 — Ön yüzde 1.000 mg yazıyor

İki kapsülde 1.000 mg magnezyum bileşiği ve bundan gelen 120 mg elementel magnezyum var. Tek kapsülde kaç mg elementel magnezyum bulunur?

A) 500 mg · B) 60 mg · C) 120 mg

**Öğren (B)** İki kapsülün sağladığı 120 mg’ı ikiye böl. 500 mg tek kapsülün bileşik miktarıdır.

**Tezgahta kullan** “Kutunun önündeki sayı bileşiğin ağırlığı. Bir kapsül size 60 mg magnezyum sağlıyor.”

**Derinleş** Karşılaştırmada önce porsiyon büyüklüğünü eşitle. Bileşiğin ağırlığından tek başına elementel miktar çıkarma. [1]

### K6 — Sabah ikisini birlikte alabilir miyim?

Danışan doksisiklin ve magnezyumu kahvaltıda birlikte almak istiyor. İlk adım hangisi?

A) İlaç saatlerini öğrenip ürün talimatına göre ayırmak · B) Sadece magnezyum formunu değiştirmek · C) İkisini tok almak

**Öğren (A)** Magnezyum doksisiklinin emilimini azaltabilir. Öncelik antibiyotiğin kullanım düzenini korumak. [1]

**Tezgahta kullan** “Antibiyotiği hangi saatlerde alıyorsunuz? Magnezyuma uygun bir saat bulalım.”

**Derinleş** NIH, bu gruptaki antibiyotiğin magnezyumdan en az 2 saat önce veya 4–6 saat sonra alınmasını belirtir. İlgili ürünün güncel talimatını kontrol et. Bu aralığı tüm ilaçlara uygulama. [1]

### K7 — Üç form, üç ayrı vaat

Bir tanıtımda malat enerjiyle, taurat kalple, L-treonat hafızayla eşleştirilmiş. “Hafızam için hangisi üstün?” sorusuna hangi veri en iyi yanıt verir?

A) Formun mekanizması · B) Kutudaki form sayısı · C) Benzer kişilerde hafıza sonucunu doğrudan karşılaştıran insan çalışması

**Öğren (C)** Bu örnekte karşılaştırmalı veri sunulmadı. Üstünlük iddiasını tekrarlama.

**Tezgahta kullan** “Bu broşürden hangi ürünün hafızaya daha çok fayda sağladığını anlayamıyoruz.”

**Derinleş** Çalışmadaki katılımcı, doz, süre ve ölçülen sonucu sor. Plaseboya karşı sonuç diğer formlarla kıyaslamayı tek başına çözmez. Formlara özel literatür incelemesi bekliyor.

### K8 — 600 TL’lik kutu daha ekonomik olabilir mi?

Günlük elementel miktar aynı. A kutusu 450 TL, 60 kapsül, günde iki kapsül. B kutusu 600 TL, 60 kapsül, günde bir kapsül. Günlük maliyeti hangisinde düşük?

A) İlk kutu · B) İkinci kutu · C) İkisi eşit

**Öğren (B)** A 30 gün gider ve günlük 15 TL tutar. B 60 gün gider ve günlük 10 TL tutar.

**Tezgahta kullan** “İkinci kutuya bugün 150 TL fazla veriyorsunuz ama iki ay yetiyor. Bugünkü bütçeniz açısından hangisi daha uygun?”

**Derinleş** 60 gün için A toplam 900 TL, B 600 TL. Hesap aynı süre boyunca kullanım varsayar. Eşit elementel miktar tek başına klinik eşdeğerlik göstermez.

### K9 — Yanına bir ürün daha gerekir mi?

Danışan hâlihazırda B6 içeren bir multivitamin kullanıyor. “Magnezyumun yanına ayrıca B6 da alayım mı?” diyor.

A) Önce kullandığı ürünlerdeki günlük B6 toplamını ve ek ihtiyacı sorgula · B) Doğrudan B6 ekle · C) Ürünleri farklı saatlere bölerek tekrarı gider

**Öğren (A)** Ayrı saatlerde almak günlük toplamı değiştirmez. Bu vakada ek B6 için gerekçe sunulmadı.

**Tezgahta kullan** “Multivitamininizde zaten B6 var. İki etikete birlikte bakalım, aynı içeriği tekrar almayalım.”

**Derinleş** Birden fazla takviye B6 maruziyetini artırabilir. Uyuşma, yanma veya karıncalanma varsa B6 içeren takviyeleri durdurma ve gecikmeden tıbbi değerlendirme uyarısını göster. [2] Bu kaynak sinerji kanıtı sağlamaz.

### Ek kartların kaynak ve inceleme notları

1. [NIH ODS, Magnesium — Health Professional](https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/) — Dietary Supplements ve Interactions with Medications / Antibiotics. ABD etiket örneği Türkiye mevzuatı olarak kullanılmaz.
2. [TGA, Peripheral neuropathy with supplementary vitamin B6](https://www.tga.gov.au/news/safety-updates/peripheral-neuropathy-supplementary-vitamin-b6-pyridoxine) — tüketici güvenlik uyarısı.

K5 ve K8 hesapları örnek etikete dayanır. K7 kanıt okuryazarlığı sorusudur. Kaynak bağlantıları eczacı onayı yerine geçmez.
