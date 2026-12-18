# Stage 2A-3C — Magnezyum: iddia–kaynak–konum matrisi ve kaynak erişim durumu (TASLAK)

> **Durum:** Eczacı incelemesi YOK. Aşağıdaki hiçbir ifade onaylı değildir. `status` hepsinde `taslak`; `review`, `sourceReviews`, `autoCheck: kaynak-eslesti` yoktur; `registeredPacks=[]` ve `release-lock.json` değişmedi. Paket: `app/src/content/drafts/magnezyum-gunluk-taslak.json` (uygulamada görünmez).

## 1. Dürüst kaynak erişim durumu (16 Aralık 2026)

| Kaynak | Durum | Not |
|---|---|---|
| emc SmPC (Magnesium 4mmol Chewable Tablets) | **Okundu** (bölüm 4.3, 4.4, 4.5, 4.8) | Okuma, sayfayı özetleyen bir web-getirme aracıyla yapıldı; ham HTML/PDF'in birebir okunduğu söylenemez. Bu yüzden pakete **alıntı (`quote`) yazılmadı**. Belge revizyon tarihi: 29/04/2025. |
| MedlinePlus — Magnesium Gluconate | **Okundu** (başlıklar, "Before taking…" ve yan etki bölümleri) | Aynı araç sınırı geçerli; alıntı yazılmadı. "Last Revised 06/20/2024". |
| NIH ODS (Health Professional / Consumer) | **OKUNAMADI** (HTTP 403) | Araştırılacak aday. Elementel magnezyum etiketi, UL, antibiyotik/bisfosfonat bilgisi bu belgeden alınmadı. |
| GGBS / Tarım ve Orman Bakanlığı Kayıt-Onay | **OKUNAMADI** (GGBS'ye bağlanılamadı; Bakanlık sayfası denenmedi) | Araştırılacak aday. Türkiye takviye kayıt iddiası pakete girmedi. |
| Türkiye ürün KÜB/KT, EFSA görüşü | Seçilmedi / okunmadı | Eczacı ürün belirleyince. |

## 2. İddia matrisi (pakette olanlar)

| İddia | Tür / risk | Kaynak ve konum | Hedef popülasyon | Kesinlik | Kart | İnceleme gereksinimi |
|---|---|---|---|---|---|---|
| mgt-c-001 | etkileşim / yüksek | emc 4.5; MedlinePlus "Before taking…" | ilaç kullanan yetişkin | sınırlı (tek UK ürünü + ABD hasta sayfası) | T1, D1 | Etkileşim şiddeti **girilmedi**; ilaç listesi/süreler karta **alınmadı**; Türkiye KÜB/KT gerekli |
| mgt-c-002 | yan etki / normal | emc 4.8; MedlinePlus yan etkiler | yetişkin | sınırlı | T2 | "doza bağlı" ifadesi ve hekime yönlendirme eşiği |
| mgt-c-003 | kontrendikasyon / yüksek | emc 4.3, 4.8; MedlinePlus böbrek | böbrek hastalığı olan yetişkin | sınırlı | T3 | Sayısal eşik kasıtlı alınmadı; ürün-spesifik olduğu için genelleme sorusu |
| mgt-c-004 | diğer / normal | MedlinePlus gebelik/emzirme | gebe/emziren | sınırlı | (kartsız; 2A-3D'de T3'ten çıkarıldı) | Yalnızca "hekime bildir"; kapsam kararı (Karar A) |
| mgt-c-005 | diğer / normal | emc (tek ürün belgesi) | tüm | sınırlı (editoryal ilke) | D1 | **Kaynakla doğrudan desteklenen klinik iddia değil, editoryal ürün bağlamı uyarısı**; eczacı onaylamalı |

Doz iddiası yoktur (tuz/elementel dayanağı kayıtlı olmadan doz verilmez).

## 3. ABD / Birleşik Krallık / Türkiye bağlamı
- **Etiket standardı:** ABD'de "Supplement Facts" etiketi; Türkiye'de takviye etiketi ve kayıt sistemi farklıdır. NIH ODS'in elementel magnezyum anlatımı okunamadığı için **Türkiye'ye uyarlama yapılmadı**.
- **Takviye kayıt:** GGBS onayı etkililik/ilaç ruhsatı kanıtı değildir (araştırma belgesi iddiası, GGBS okunamadı → doğrulanmadı).
- **Doz güvenliği:** ABD UL ile EFSA UL aynı kabul edilmemeli; hiçbir üst sınır kartlara alınmadı.
- **Kaynak ülkeleri:** emc = Birleşik Krallık, MedlinePlus = ABD. İkisi de Türkiye ürün bilgisi yerine geçmez.

## 4. Kart haritası ve mini oyun önerileri
- **Temel (bir kart = bir karar):** T1 ilaç sorusu · T2 ishal yakınması · T3 özel durumda yönlendirme. (Önerilen sonraki Temel adaylar, kaynak okununca: etiketteki miktar tuz mu elementel mi; "onay numarası ≠ etkililik".)
- **Derinleş:** D1 ürün/ülke bağlamı. Sonraki adaylar: tuz–elementel (NIH ODS gerekli), formülasyon–klinik yarar ayrımı.
- **Mini oyun biçimleri (öneri):** "Önce ne sorarsın?" 3'lü seçim; etiket üzerinde "miktar neye ait?" eşleştirme; "Bu bilgi bu ürüne mi ait?" doğru/yanlış; iki kaynak karşılaştırma (UK SmPC ↔ Türkiye KÜB/KT) kartı.

## 5. Örnek kartlar ve bilimsel incelemeye ihtiyaç duyan ifadeler
Kartlar paket dosyasındadır. İnceleme isteyen ifadeler:
- T1: 2A-3D'de "aralık ürüne özgüdür" ve "asla" ifadeleri yumuşatıldı; yanlış seçenekler artık "ilaçlarını sormadan onaylarım / geri çeviririm" davranışıdır. Hedef: hangi ilaç, ne zaman; ürünün resmî bilgisi; gerekirse hekim/eczacı. Hâlâ eczacı gözüyle kontrol edilmeli (mgt-c-001 yüksek risk).
- T2: "genellikle doza bağlı" (kaynak ifadesi) eczacı kontrolünde; markaya geçiş seçeneği "ürünü/miktarı sormadan" davranışına çevrildi; **yönlendirme süresi/şiddet eşiği bilerek verilmedi, eczacı belirleyecek**.
- T3: yalnızca "böbrek hastalığında kendi başına öneri yapma, hekim/eczacıya yönlendir"; "düşük doz" seçeneği kaldırıldı (dolaylı doz iddiası); gebelik/emzirme karttan çıkarıldı (mgt-c-003 yüksek risk, kaynak incelemesi beklemeli).
- D1: UK SmPC bilgisinin Türkiye ürününe aktarılmaması ilkesi (kaynak doğrudan söylemiyor; mgt-c-005 editoryal). Eczacı onaylamazsa D1 tamamen kaldırılabilir.
- Taslak kartlarda `reviewedAt` alanı yoktur (bkz. 2A-3D); gerçek onayda `review.on` ile aynı tarihle eklenir.

## 6. pilotReadiness
Paket `pilotReadiness(pack, {strictDoseBasis:true})` ve `validateDraftPack` ile sorunsuz; bu **yalnızca alanların dolu ve izlenebilir olduğunu** gösterir, içeriğin doğru olduğunu değil. `pilot-gate-ci.test.ts` taslak dosyayı artık otomatik denetler. `uygunDegil` seçenekli vaka yazılmadı (yerleşik kesinlik + etiket/kılavuz iddiası yok).

## 7. Eksikler / sonraki adım
NIH ODS'in elle/insan eliyle okunması, GGBS sorgusu, Türkiye ürün KÜB/KT seçimi, EFSA görüşü, THINK vakaları, kaynak incelemeleri (`sourceReviews`) ve eczacı onayı — hepsi insan işidir.
