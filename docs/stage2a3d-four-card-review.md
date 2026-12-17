# Magnezyum — ilk dört taslak kartın bilimsel onay inceleme metni (2A-3D)

> **DURUM: HENÜZ BİLİMSEL ONAYLANMADI.** Dört kart da `status: "taslak"`. Bu belge karar vermeniz içindir; **hiçbir kart bu belge ile onaylanmış sayılmaz**. `review`, `sourceReviews`, `autoCheck='kaynak-eslesti'` yok; `registeredPacks=[]`; `release-lock.json` değişmedi. Kod testleri yalnızca alanların tutarlılığını gösterir, bilimsel doğruluğu kanıtlamaz.
>
> **Öncelik notu (2A-3E):** Ürün sahibi yönü değiştirdi: dersler ürün seçimi/etiket okuma odaklı olacak (bkz. `docs/stage2a3e-practical-product-selection.md`). Bu dört taslak silinmedi, durumları değişmedi; hâlâ karar bekliyor, **hiçbiri bilimsel onaylanmadı**.

## Okumadan önce

- Kaynak dosyası: `app/src/content/drafts/magnezyum-gunluk-taslak.json` (kart metinleri, iddialar ve kaynak künyeleri).
- Kaynaklar (Claude bu turlarda bunları **kendisi açıp okuyamadı**; NIH ODS erişimi 403 verdi; emc/MedlinePlus özetleri dış araştırma notundan gelir, **doğrulanmamıştır**):
  - emc, Magnesium 4mmol Chewable Tablets SmPC (tek Birleşik Krallık ürünü): https://www.medicines.org.uk/emc/product/11577/smpc
  - MedlinePlus, Magnesium Gluconate: https://medlineplus.gov/druginfo/meds/a601072.html
  - NIH ODS Magnesium Health Professional (kaynak listesine **eklenmedi**, önce insan okuması gerekli): https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/
- Genel eksik: Türkiye'de seçilmiş bir ürünün resmî etiketi/KÜB-KT'si yok; tüm iddialar `certainty: sinirli`. Kartlarda sayısal doz, süre, aralık veya şiddet eşiği **yoktur**.
- Kararınız her kart için: **Onayla** (olduğu gibi) · **Değiştir** (ne değişsin) · **Çıkar**.

---

## T1 — İlaç kullanan danışana ilk soru (YÜKSEK RİSK, iddia mgt-c-001)

**Soru:** Danışan "düzenli ilaç kullanıyorum, magnezyum da alabilir miyim?" diyor. İlk adımın ne olur?

| | Seçenek |
|---|---|
| A | "Doğal bir takviye, sorun olmaz" diyerek onaylarım |
| B | İlaçlarını sormadan "magnezyum ilaçlarla kullanılmaz" deyip geri çeviririm |
| **C (önerilen doğru)** | Hangi ilaçları ve hangi saatlerde aldığını sorarım; ürünün resmî bilgisini (etiket/KÜB) kontrol eder, gerekirse hekim/eczacıya danışırım |

**Açıklama (2 cümle):** Magnezyum bazı ilaçlarla etkileşebilir; hangi ilaç ve ne zaman alındığı bilinmeden ne "sorun olmaz" ne "kullanılmaz" denir. Önce ilaçlar ve saatleri öğrenilir, sonra ürünün resmî bilgisine bakılır; gerekirse hekim/eczacıya danışılır.

**Dayanak iddia / kaynak:** mgt-c-001 (etkileşim, yüksek risk). emc SmPC bölüm 4.5; MedlinePlus "Before taking magnesium gluconate" bölümü. Kaynaklar tek bir UK ürünü ve ABD hasta sayfasıdır.

**Doğrulama eksiği:** Etkileşim şiddeti girilmedi. Hangi ilaçların etkilendiği ve aralıklar ürün/ilaç özelindedir; karta bilerek alınmadı. emc 4.5 ve MedlinePlus metninin eczacı tarafından okunması, Türkiye ürün KÜB/KT'si gerekli. İddia ifadesi ("başka ürün/ilaç için genellenmesi doğrulanmamıştır") eczacı gözüyle kontrol edilmeli.

**Karar:** ☐ Onayla ☐ Değiştir: ______________ ☐ Çıkar  — **Durum: henüz bilimsel onaylanmadı**

---

## T2 — Magnezyum sonrası ishal (iddia mgt-c-002)

**Soru:** Danışan magnezyum takviyesine başladıktan sonra ishal olduğunu söylüyor. Önce neyi netleştirirsin?

| | Seçenek |
|---|---|
| **A (önerilen doğru)** | Hangi ürünü, ne kadar ve ne zamandır aldığını sorarım; gerekirse hekim/eczacıya yönlendiririm |
| B | Yakınmayı önemsemeden aynı kullanıma devam etmesini söylerim |
| C | Ürünü ve miktarı sormadan başka bir markaya geçmesini söylerim |

**Açıklama (2 cümle):** Kaynaklarda magnezyum tuzlarının ishal yapabildiği ve bunun genellikle doza bağlı olduğu belirtilir. Bu yüzden önce ürün ve miktar sorgulanır; gerekirse hekim/eczacıya yönlendirilir. (Kartta "yönlendirme ölçütü bu kartta verilmez, eczacı belirleyecek" notu da var; öğrenciye gösterilecek metinde kalıp kalmayacağına siz karar verin.)

**Dayanak iddia / kaynak:** mgt-c-002 (yan etki, normal risk). emc SmPC bölüm 4.8; MedlinePlus "What side effects can this medication cause?" bölümü.

**Doğrulama eksiği:** **Hekime yönlendirme için süre/şiddet eşiği uydurulmadı**; bu eşiği eczacı belirlemeli. "Genellikle doza bağlı" ifadesi tek SmPC'ye dayanır, tüm tuzlara/ürünlere genellenemez. Kaynak sayfaları insan tarafından okunmadı.

**Karar:** ☐ Onayla ☐ Değiştir: ______________ ☐ Çıkar  — **Durum: henüz bilimsel onaylanmadı**

---

## T3 — Böbrek hastalığı olan danışana yönlendirme (YÜKSEK RİSK, iddia mgt-c-003)

**Soru:** Danışan "böbrek hastalığım var" diyor ve magnezyum soruyor. Ne yaparsın?

| | Seçenek |
|---|---|
| A | Sağlıklı yetişkin gibi davranıp ürün öneririm |
| **B (önerilen doğru)** | Kendi başıma öneride bulunmam; durumunu hekim/eczacıyla değerlendirmesi için yönlendiririm |
| C | Ürün adı ve kullanımını anlatıp kararı danışana bırakırım |

**Açıklama (2 cümle):** Böbrek işlevi bozukken magnezyum düzeyinin yükselmesi olasılığı kaynaklarda belirtilir ve böbrek hastalığı kullanım öncesi hekime bildirilecek durumlar arasındadır. Bu kart bir doz ya da güvenli eşik vermez.

**Dayanak iddia / kaynak:** mgt-c-003 (kontrendikasyon, yüksek risk). emc SmPC bölüm 4.3 ve 4.8 (**yalnızca o ürünün** kontrendikasyonu); MedlinePlus "Before taking" bölümü (böbrek hastalığı).

**Doğrulama eksiği:** Önceki "yalnızca düşük dozlu ürün seçerim" seçeneği dolaylı bir doz iddiası taşıdığı için kaldırıldı. SmPC kontrendikasyonu tüm magnezyum ürünlerine genellenmemeli; kart bunu yapmıyor ama eczacı doğrulamalı. Gebelik/emzirme (mgt-c-004) bu karttan çıkarıldı; ayrı kart istenirse karar sizindir. NIH ODS ve Türkiye KÜB/KT okunmadı.

**Karar:** ☐ Onayla ☐ Değiştir: ______________ ☐ Çıkar  — **Durum: henüz bilimsel onaylanmadı**

---

## D1 — Ürün ve ülke bağlamı (Derinleş; iddia mgt-c-001 + mgt-c-005)

**Soru:** Bir İngiliz magnezyum ürününün SmPC'sinde bir ilaçla aranması istenen zaman aralığı yazıyor. Türkiye'deki başka bir magnezyum ürününü soran danışana nasıl yaklaşırsın?

| | Seçenek |
|---|---|
| A | Aynı aralığı doğrudan aktarırım; magnezyum hep aynıdır |
| **B (önerilen doğru)** | O ürünün kendi KÜB/KT veya etiketine bakarım; İngiliz SmPC'sini yalnızca karşılaştırma için kullanırım |
| C | Zaman aralığına bakmadan gerekmediğini varsayarım |

**Açıklama (2 cümle):** Her ürünün bilgisi o ürüne aittir; tuz, içerik ve ülke düzenlemesi farklı olabilir. Süre ve ilaç listesi ürünün kendi resmî belgesinden alınır.

**Dayanak iddia / kaynak:** mgt-c-001 (emc SmPC, tek ürün). **mgt-c-005 kaynağın doğrudan klinik hükmü DEĞİLDİR; editoryal ürün bağlamı uyarısıdır** (SmPC yalnızca bir ürüne ait olduğunu gösterir, "aktarılmaz" sonucunu kendisi söylemez).

**Doğrulama eksiği:** Editoryal ilkeyi onaylamak ürün sahibi/eczacı kararıdır. **Alternatif: D1 tamamen kaldırılabilir** (Türkiye ürün seçilince bu ders gerçek KÜB/KT ile yeniden yazılabilir). mgt-c-001 ile aynı kaynak eksikleri geçerli.

**Karar:** ☐ Onayla ☐ Değiştir: ______________ ☐ Çıkar  — **Durum: henüz bilimsel onaylanmadı**

---

## Yayın öncesi engeller (hepsi insan işi)

1. NIH ODS'nin insan eliyle okunması; künye/bölüm konumunun doğrulanıp kaynak listesine eklenmesi.
2. Türkiye'de seçilmiş ürünün resmî etiketi/KÜB-KT'si ve birlikte kullanılan ilaçların KÜB'ü.
3. `certainty` düzeyleri ve yönlendirme ölçütleri (özellikle T2) için eczacı kararı.
4. Eczacının `sourceReviews` ve `review` kayıtları; onay günü `reviewedAt` = `review.on`.
5. `registeredPacks` ve release-lock değişikliği yalnızca ürün sahibinin ayrı onayıyla.
