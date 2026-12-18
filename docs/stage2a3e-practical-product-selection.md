# Magnezyum — pratik ürün seçimi yönü (2A-3E, TASLAK)

> **DURUM: HENÜZ BİLİMSEL ONAYLANMADI.** Bu belge bir taslaktır; hiçbir kart onaylanmadı. `review`, `sourceReviews`, `autoCheck='kaynak-eslesti'`, `status='onaylı'` yoktur. Kartlar **uygulama JSON'una eklenmedi** (eczacı incelemesi bekleniyor); yalnızca bu belgede örnek soru taslağı olarak duruyor. `registeredPacks=[]`, `release-lock.json`, UI/Progress/workflows değişmedi.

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

## 1. Kaynak kontrolü

İlk taslaktaki erişim sorunlarından sonra aşağıdaki açık kaynak ve özetler yeniden incelendi. Bölüm 4 iddia sınırlarını gösterir. Tam metinlerin tamamı kontrol edilmedi. Eczacı onayı ve Türkiye ürün doğrulaması bekleniyor.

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

## 3. İlk dört kart • TASLAK

Tüm etiketler ve fiyatlar temsilidir. Miktarlar hesap alıştırmasıdır. Her sorudan sonra kısa yanıt açılır. Derinleş isteğe bağlıdır.

### K1 — Bisglisinat iki kat pahalı. Daha mı iyi?

Günlük porsiyonda A sitrattan 150 mg, B bisglisinattan 150 mg elementel magnezyum sağlıyor. Danışan A’yı rahat kullanıyor. Satıcı sitrat ve oksidi karşılaştıran bir emilim çalışması gösteriyor. Ne yaparsın?

A) B’ye geçerim · B) İki formun her açıdan aynı olduğunu söylerim · C) Kullanım amacını sorar, bu çalışmaya dayanarak değişiklik önermem

**Öğren (C)** Çalışmada oksitle yapılan kıyas, bisglisinatın sitrata üstün olduğunu göstermez.

**Tezgahta kullan** “İkisi de aynı miktarda magnezyum sağlıyor. Şu anki üründe değiştirmek istediğiniz bir şey var mı?”

**Derinleş** İdrarla magnezyum atılımı bir ara ölçüttür. Danışanın şikâyetinin ne kadar azaldığını göstermez. [3]

### K2 — Gece krampları için B6’lı kutuya geçeyim mi?

68 yaşında, belirlenmiş bir magnezyum eksikliği olmayan danışan, nedeni saptanmamış gece bacak krampları için B6’lı ürüne geçmek istiyor. Reklamda stres çalışması var.

A) Krampların seyrini ve mevcut ürünün faydasını sorarım · B) Stres sonucuna dayanarak B6 eklerim · C) Sadece daha yüksek miktarlı kutuya geçerim

**Öğren (A)** İleri yaştaki bu grupta magnezyumun kramp sıklığını anlamlı ölçüde azaltması beklenmiyor. Stres çalışması kramp için B6 eklemeyi gerekçelendirmiyor. [4, 5]

**Tezgahta kullan** “Son haftalarda kaç gece kramp oldu? Başladığınızdan beri değişmediyse sadece B6 eklendiği için daha pahalı kutuya geçmenizi önermem.”

**Derinleş** Derlemeyi gebelik veya spor kramplarına genelleme. Stres çalışmasında genel grupta kombinasyon üstünlüğü gösterilmedi. Şiddetli stres alt grubunun sonucu da krampları yanıtlamaz.

### K3 — Gündüz ve gece kutularını birlikte almak avantajlı mı?

Gündüz ürününde malat ve B6, gece ürününde bisglisinat var. Aynı iki kutu ayrı ayrı 320 ve 380 TL, ikili paket 760 TL. Porsiyon sayıları aynı. Danışan yalnızca gece ürünüyle ilgileniyor.

A) İkili paketi öneririm · B) Gece ürününe neden ihtiyaç duyduğunu sorar, paketin fiyat farkını açıklarım · C) Sabah malatın enerji vereceğini garanti ederim

**Öğren (B)** İki kutu ayrı alındığında bile 60 TL daha ucuz. Paketin adı, iki ürüne de ihtiyaç olduğunu göstermiyor.

**Tezgahta kullan** “Sadece gece ürününü düşünüyorsanız diğer kutuyu eklemek için bir nedenimiz var mı? İkisini isteseniz bile ayrı almak 60 TL daha uygun.”

**Derinleş** Uyku sorunu bildiren yetişkinlerde bisglisinatın plaseboya göre küçük bir etkisi görüldü. Çalışma bu paketi, malatla üstünlük kıyasını veya sabah ve akşam arasındaki farkı sınamadı. [6]

### K4 — Üç kutuda ne kadar B6 var?

Yetişkin danışanın kullandığı günlük porsiyonlarda multivitaminden 4 mg, magnezyum ürününden 5 mg, B kompleksinden 4 mg B6 geliyor. Bir kutu daha istiyor. İlk karar?

A) Sadece en yüksek miktarı sayarım · B) Sabah ve akşamı ayrı hesaplarım · C) Üçünü toplar, yeni ürün eklemeden mevcut kullanımı gözden geçiririm

**Öğren (C)** Takviyelerden 13 mg/gün geliyor. Gıdalar hesaba katılmadan bile EFSA’nın yetişkinler için günlük üst alım düzeyi olan 12 mg aşılmış. [7]

**Tezgahta kullan** “Üç kutuda da B6 var. Yeni bir ürün eklemeden önce hangilerini ne zamandır kullandığınıza bakalım.”

**Derinleş** Üst düzey uzun süreli toplam alım içindir. Bir günlük aşım zehirlenme tanısı koydurmaz. Bu sayı Türkiye’deki ürün başına yasal sınır olarak kullanılmaz. Uyuşma, yanma veya karıncalanma varsa K9 güvenlik uyarısını göster. [2, 7]

## 4. Kaynak ve karar sınırları

| Kart | Kaynak | Kontrol edilen nokta |
|---|---|---|
| K1 | [3 • Walker ve ark.](https://pubmed.ncbi.nlm.nih.gov/14596323/) | Biyoyararlanım ve idrar ölçümü. Klinik üstünlük çıkarılmadı. |
| K2 | [4 • Cochrane](https://www.cochrane.org/evidence/CD009402_magnesium-muscle-cramps) | İleri yaşta nedeni bilinmeyen kramplar. B6 ek faydası bu derlemeden çıkarılamaz. |
| K2 | [5 • Pouteau ve ark.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6298677/) | Stres sonucu. Kramp ve emilim iddialarını desteklemez. |
| K3 | [6 • Uyku çalışması](https://pubmed.ncbi.nlm.nih.gov/40918053/) | Plasebo karşılaştırması, küçük etki. Gündüz–gece paketine genellenmedi. |
| K4 | [7 • NIH ODS, Health Risks from Excessive Vitamin B6](https://ods.od.nih.gov/factsheets/VitaminB6-HealthProfessional/) | EFSA 2023 üst düzeyi NIH özetinden kontrol edildi. [Asıl görüş](https://pubmed.ncbi.nlm.nih.gov/37207271/) eczacı incelemesini bekliyor. |
| K5, K6, K9 | Bölüm 7, kaynak 1 ve 2 | Etiket, doksisiklin ve çoklu takviye uyarısı. |
| K7, K8 | Örnek tanıtım ve aritmetik | K7 için üç forma özgü klinik üstünlük değerlendirilmedi. K8 günlük maliyetleri 15 ve 10 TL. |

## 5. Yayın öncesi

Eczacı kaynakları ve hedef grupları kontrol eder. Gerçek ürün kullanılacaksa güncel Türkiye etiketi ve ilgili talimat ayrıca doğrulanır. Bilimsel inceleme kayıtları ve onay süreci tamamlanmadan yayın yapılmaz.

## 6. Pilot için editoryal öneri

İlk oturumda K5, K1, K8, K3 ve K2 sırasını dene. İkinci oturumda K4, K9, K6 ve K7 ile devam et. Bu sıralama uygulamaya işlenmedi.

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
