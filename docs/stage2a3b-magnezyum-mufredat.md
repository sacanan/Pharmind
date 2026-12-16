# Stage 2A-3B — Magnezyum: Temel + Derinleş müfredat matrisi (TASLAK, doğrulanmamış)

> **Durum: editoryal iskelet.** Bu belgede kaynak, alıntı, URL, doz, etkileşim veya yan etki **olgusu yoktur**; hiçbir şey doğrulanmış veya eczacı onaylı değildir. Kaynaklara erişilip insan tarafından doğrulanmadığı için gerçek `ContentPack` taslağı **yazılmadı**. Kartlardaki `[DOĞRULA]` işareti, cevabın kaynak görüldükten sonra doldurulacağını gösterir.

## 1. Çerçeve
- Ölçüt: 3 dakikalık Temel oturumundan eczacı **tek bir uygulanabilir karar** çıkarsın. Derinleş isteğe bağlıdır, kilitsiz; Temel'i daha uzun metinle tekrar etmez.
- Kart sayıları hedeftir, kota değil. Bir kartın tek günlük işe bağlanamıyorsa **çıkarılır**.
- Format: yalnızca MCQ değil; mevcut M1 biçimleri (`tf`, `cloze`, `choice`, `match`) ve 2 kısa THINK vakası.
- İddia kapsamı pilot üst sınırı: ~6 kavram, ~12–14 iddia, ~10 KNOW, 2 THINK, 5–6 kaynak. Aşağıdaki Temel+Derinleş toplamı bunun içindedir.

## 2. Müfredat matrisi

| # | Katman | Günlük iş (tek karar) | Pratik kazanım (tek cümle) | Format | Kaynak türü (aday) |
|---|---|---|---|---|---|
| T1 | Temel | Etiket okuma | Etikette **hangi miktar ifadesine** bakıp ne soracağını bilir. | `choice` | ürün etiketi / KÜB-KT |
| T2 | Temel | Etiket okuma | Aynı ürünün miktarını **tuz mu elementel mi** diye ayırt etmeye çalışır. | `match` | etiket + monograf |
| T3 | Temel | Birlikte kullanım sorusu | "İlaç kullanıyorum" denince **hangi bilgiyi sorup** neye bakacağını bilir. | THINK-1 / karar 1 | etiket/kılavuz [DOĞRULA] |
| T4 | Temel | İlaç aralığı | Birlikte kullanımda **ne zaman, kime** danışılacağını ayırır (ikili "yasak/serbest" değil; şiddet + ne yapılır). | `cloze` | etiket/kılavuz [DOĞRULA] |
| T5 | Temel | Olası yan etki | Mide-bağırsak yakınmasında **ilk sorulacak soru ve yönlendirme eşiği**. | THINK-1 / karar 2 | etiket [DOĞRULA] |
| T6 | Temel | Yönlendirme | Hangi danışan durumunda **kendi başına öneri yapmayıp** eczacı/hekime yönlendirir. | THINK-2 / karar 1 | etiket/kılavuz [DOĞRULA] |
| T7 | Temel | Pazarlama iddiası | Etiketteki bir iddiaya **"kanıtı nerede?"** diye bakar. | `tf` | mevzuat + derleme [DOĞRULA] |
| D1 | Derinleş | Ürün seçimi sorusu | Tuz formları arasındaki **ayrımın hangi kaynaklarda** ele alındığını bilir. | `match` | monograf, derleme |
| D2 | Derinleş | Doz sorusu | Dozu **tuz/elementel dayanağıyla** okur; saltsız rakam ezberlemez. | `cloze` | etiket/kılavuz |
| D3 | Derinleş | İddia değerlendirme | Bir iddianın **kanıt gücünü** (certainty) ve sınırını söyler. | `choice` | sistematik derleme (destek) |
| D4 | Derinleş | Özel durum | Böbrek fonksiyonu/gebelik gibi durumlarda **neden ayrı ele alındığını** açıklar. | THINK-2 / geri dönüş | kılavuz [DOĞRULA] |

Çıkarılan/ertelenenler: biyokimya yolakları, uzun farmakokinetik, tuzların tam ezber listesi, nadir istisna yığınları (günlük karara bağlanmıyor → kapsam dışı veya Derinleş'te kısa not).

## 3. Karar matrisi (Temel durum → öneri iskeleti)

| Durum | Önce sor / bak | Karar seçeneği | Kesinlik/şiddet |
|---|---|---|---|
| Danışan etiketi soruyor | ürün etiketi, miktar ifadesi (tuz/elementel) | bilgiyi etiketten oku, belirsizse üretici bilgisine/KÜB'e bak | [DOĞRULA] |
| İlaç kullanıyor | hangi ilaçlar, ne zaman alınıyor | zamanlama/uyarı gerekir mi → kaynağa göre; belirsizse eczacı | etkileşim şiddeti ve aksiyon [DOĞRULA] |
| Mide-bağırsak yakınması | başlangıç zamanı, ürün değişikliği | izle / ürünü gözden geçir / yönlendir | [DOĞRULA] |
| Risk grubunda danışan | hangi durum (böbrek, gebelik vb. — kapsam kararı bekliyor) | kendi başına önerme, yönlendir | [DOĞRULA] |
| "Mucizevi" iddia | iddianın kaynağı | kanıt yoksa temkinli dil | [DOĞRULA] |

Hiçbir hücre "A+B kesinlikle kötü" biçiminde yazılmaz (CLAUDE.md).

## 4. Örnek soru taslakları (editoryal; tıbbi olgu içermez)

**Temel 1 — etiket (`choice`).** Bir danışan magnezyum takviyesinin kutusunu uzatıp "bu bende uyar mı?" diyor. İlk neye bakıp neyi netleştirirsin?
Seçenek iskeleti: (a) markaya ve fiyata (b) etikette yazan **miktarın neye ait olduğuna** ve danışanın kullandığı ilaçlara (c) kutunun rengine. Beklenen yön: (b). *Geri bildirim iskeleti:* "Miktarın neye ait olduğu ve eşlik eden ilaçlar öneriyi belirler. `[DOĞRULA: kaynak]`"

**Temel 2 — ilaçla birlikte (THINK, 1 karar).** "Düzenli ilaç kullanıyorum, magnezyum da alabilir miyim?" Danışana ilk cevabın?
Seçenek iskeleti: (a) "Evet, doğal ürün" (b) "Hayır, asla" (c) Hangi ilaçları kullandığını sor, ürünün etiketine ve ilgili kaynağa bak, gerekirse eczacı/hekime yönlendir. Beklenen yön: (c); (a) ve (b) ikili/kesin ifade olduğu için uygunsuz. *Not:* (a) için "uygunDegil" derecesi, kaynak bağlanana kadar verilmez `[DOĞRULA]`.

**Temel 3 — pazarlama iddiası (`tf`).** "Etikette yazan her sağlık iddiası kanıta dayanır." Doğru mu? Beklenen yön: Yanlış; iddianın kaynağı sorulur. *Geri bildirim:* "İddiaya 'kanıtı nerede?' diye bak. `[DOĞRULA: mevzuat/kaynak]`"

**Derinleş 1 — doz dayanağı (`cloze`).** "Bu ürün 'X mg magnezyum' yazıyor; dozu karşılaştırmadan önce ___ mı ___ mı olduğunu belirlemeliyim." (tuz / elementel). *Öğrenme amacı:* D2. Rakam verilmez; hedef doz aralığı **kaynak görülmeden yazılmaz** `[DOĞRULA]`.

## 5. Kaynak seçim/inceleme listesi (kaynaklara erişilmedi; hiçbiri doğrulanmadı)
İnsan (eczacı) tarafından seçilip künyesi girilecek aday **türler**; ad/URL/alıntı bilinçli olarak verilmedi:
1. Ürünün Türkiye'de kayıtlı **etiketi / KÜB-KT** (1–2 adet, farklı tuz).
2. Ulusal/uluslararası **monograf veya bilgi sayfası** (1–2).
3. **İlaç etkileşimi** için etiket/kılavuz düzeyinde kaynak (1).
4. **Sistematik derleme/meta-analiz** (destekleyici, tek başına yetmez).
5. **Mevzuat** (takviye gıda etiketi/sağlık beyanı) (1).

`needs-verification` boşlukları: popülasyon (yetişkin genel? böbrek? gebelik?), kapsanan tuzlar, etkileşim şiddeti, yönlendirme eşikleri, yan etki dili, her sağlık beyanı.

## 6. pilotReadiness neden gerçek taslağa uygulanamadı
- Kapı her iddia için `certainty`+gerekçe, kaynak bağı (`sourceRefs`), doz için yapılandırılmış `dose`, her kart için `learningObjective`+`claimIds` ister. Bunlar gerçek kaynak künyesi/alıntısı olmadan **uydurulmadan** doldurulamaz.
- Bu PR: kapı CI'da aktif (`pilot-gate-ci.test.ts`): `registeredPacks=[]`, kapı sentetik taslağı engeller, uydurma `review`/`autoCheck`/`sourceReviews` yok; `app/src/content/drafts/*.json` altına gerçek taslak konduğu an otomatik olarak tamamen `taslak`, onaysız ve kapıdan temiz olması şartı aranır.

## 7. Tuz/elementel (`dose.basis: 'uygulanmaz'`)
Ürün sahibi kararıyla (bkz. 8b) magnezyum pilot kapısında **engelleyicidir**; diğer paketlerde uyarı olarak kalır.

## 8. Ürün/teknik kararlar (A/B)
- **Karar A — kapsam:** (A) yalnızca sağlıklı yetişkin; (B) yetişkin + böbrek/gebelik ayrı kartlar (kaynak yükü artar). *Öneri: A.*
- **Karar B — kapı sertliği:** (A) `uygulanmaz` uyarı kalsın; (B) magnezyum pilotunda problem olsun. *Öneri: B.*
- **Karar C — taslak konumu:** (A) `app/src/content/drafts/` (yeni klasör, testle denetlenir, kayıtlı değil); (B) `content/` dışarıda. *Öneri: A.*
- **Karar D — Derinleş geçişi (UI, sonraki PR):** kartta "Daha fazla" bağlantısı mı, ayrı sekme mi?
- **Karar E — kaynaklar:** hangi ulusal etiket/kılavuz esas? Eczacı belirler; ikinci inceleyici olacak mı?

## 8b. Ürün sahibi kararları (kayıtlı, PR #13 yorumu)
1. **Hedef kitle:** sağlıklı yetişkinlerin günlük eczane danışmanlığı. Gebelik, kronik böbrek hastalığı, çocuk ve diğer özel gruplar için Temel'de yalnızca kısa güvenlik/yönlendirme uyarısı; ayrıntılı alt popülasyon dersleri kapsam dışı veya isteğe bağlı Derinleş'te planlanır. (Karar A = A.)
2. **Doz güvenliği:** magnezyum pilotunda doz veriliyorsa tuz/elementel dayanak yapılandırılmış kayıtlı olmalı; `dose.basis='uygulanmaz'` magnezyum doz iddiasında **engelleyici**. Yalnızca `pilotReadiness`'e uygulandı (`validatePack`, onay ve yayın kapısı değişmedi); paket konusunda (`topic`) "magnez" geçerse veya `strictDoseBasis: true` verilirse devreye girer. Sentetik pozitif/negatif test `pilot-readiness.test.ts` içinde. (Karar B = B.)
3. **Kaynak önceliği:** resmî ürün bilgisi/etiket/KÜB-KT ve güvenilir klinik kılavuz/monograf; sistematik derleme yalnızca destekleyici. Kaynak türü tek başına doğruluk/onay sayılmaz. Türkiye'ye yönelik kullanım iddialarında Türkiye'ye uygulanabilir resmî belge ayrıca seçilir.

## 8c. Kaynak bibliyografyası — durum: **erişilmedi, doğrulanmadı**
Bu çalışma ortamında kaynak metinlerine erişip içeriklerini doğrulamadım; bu yüzden künye, URL, alıntı, doz veya etkileşim bilgisi **yazılmadı**. Aşağıdakiler yalnızca eczacının seçeceği aday yayıncı/belge **türleridir**; mevcudiyetleri ve içerikleri doğrulanmamıştır.

| # | Aday belge türü | Aday yayıncı (doğrulanmadı) | Erişim | Doğrulama |
|---|---|---|---|---|
| 1 | Türkiye'de ruhsatlı/bildirimli magnezyum ürünü etiketi veya KÜB-KT | TİTCK / ürün sahibi | erişilmedi | yok |
| 2 | Güvenilir monograf / bilgi sayfası | ulusal sağlık kurumu veya monograf yayıncısı | erişilmedi | yok |
| 3 | Etkileşim için etiket/kılavuz düzeyinde kaynak | KÜB-KT veya etkileşim monografı | erişilmedi | yok |
| 4 | Takviye etiketi/sağlık beyanı mevzuatı (Türkiye) | ilgili bakanlık | erişilmedi | yok |
| 5 | Destekleyici sistematik derleme (gerekirse) | — | erişilmedi | yok |

Taslak paket yazılması için: eczacı bu satırlar için gerçek künye (başlık, yayıncı, yıl, URL, erişim tarihi) sağlar ve metni inceler.

## 9. Sıradaki adım
Eczacı kaynak künyelerini (tür, başlık, yayıncı, yıl, URL, erişim tarihi) ve Karar A–E'yi sağlar → ayrı PR'da taslak paket (`taslak`, `review` yok) pilot kapısıyla birlikte yazılır → eczacı incelemesi ve release-lock yalnızca insan eliyle.
