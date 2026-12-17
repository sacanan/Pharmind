# Pharmind — Onaylanan ürün kararları

Bu belge geliştirme sürecinin **bağlayıcı ürün ilkelerini** kaydeder. Teknik bir tercih bu kararları sessizce değiştiremez; değişiklik gerekiyorsa önce söylenir. Ayrıntılı V1 kapsamı için `docs/v1-spec.md`.

**Vizyon: Oyna · Keşfet · Ustalaş.** Amaç mevcut bilgi sisteminin üzerine oyun süsü eklemek değil; bilimsel altyapısı sağlam, doğrudan oynanmak için tasarlanmış bir eczacılık öğrenme uygulaması.

## Kesinleşen kararlar

1. Ana ekran kişisel öğrenme merkezi ile konu haritasını birleştirir.
2. Mini oyun çeşitliliği ana deneyimdir. Kısa çoktan seçmeli sorular ve eczane senaryoları destekleyicidir.
3. **Derinleş** her zaman erişilebilir. Kullanıcının gelişimine göre önerilebilir; asla zorunlu veya kilitli değildir.
4. Ana motivasyon merak ve ustalaşmadır. XP, rozet ve koleksiyon güçlü destekleyicidir. Rekabet ve ligler sonraki sürümlere kalır.
5. İlk oynanabilir sürüm soru bankası gibi hissettirmez; farklı mini oyunlar gerçekten oynanır.
6. İlk prototip magnezyum temalı **demo** içerikle yapılır. Bu içerik onaysız/test içeriğidir, gerçek kullanıcıya yayınlanmaz ve üretim öğrenme kayıtlarını değiştirmez.
7. Güven bildirimi zorunlu değildir; kullanıcı isteğe bağlı olarak tahmin ettiğini belirtebilir. **Bildirim yokluğu otomatik `sure` sayılmaz.**
8. Daily 5 **veya** anlamlı biçimde tamamlanmış (en az 3 kartlık) bir Derinleş oturumu günlük hedefi tamamlar. Aynı günde ikisi günlük tamamlanmayı iki kez işletmez.
9. Temel bilgi ve Derinleş mastery ölçümleri ayrıdır. Arayüzde sade göstergeler ve ustalık unvanlarıyla sunulur.
10. XP katılım ile küçük bir doğruluk bonusunu birlikte ödüllendirir. Hız bonusu yoktur; tekrar oynayarak sınırsız XP toplanamaz. XP bilgi mastery ölçümünü etkilemez.

## Geliştirme sırası

| Aşama | Konu | Durum |
|---|---|---|
| M0 | Teknik doğrulama | Tamamlandı (aşağıda) |
| M1 | İlk oynanabilir prototip (izole, demo içerik) | Tamamlandı (PR #3; yalnızca web) |
| M2 | Güvenli öğrenme entegrasyonu: ayrı oturum durumları, isteğe bağlı güven, FSRS politikası, tek günlük tamamlanma, ayrı Temel/Derinleş mastery | Sürüyor: M2-1 (isteğe bağlı "Tahmin ettim", kayıt türleri, politika v0) bu PR; diğer parçalar sonraki PR'lar |
| M3 | Ana ekran ve keşif: Oyna / Keşfet / Ustalaş, magnezyum haritası | Planlandı |
| M4 | Ödüller: XP, rozet, idempotency ve istismar önlemleri | Planlandı |
| M5 | Bilimsel içerik entegrasyonu: yalnızca onaylı ContentPack hattından | Planlandı |
| M6 | Küçük pilotla kullanıcı testi | Planlandı |

## Geliştirme kuralları

- Küçük, incelenebilir PR'lar. Mevcut testler ve CI korunur.
- Demo ve gerçek içerik sınırı açık tutulur.
- Karmaşık soyutlama yerine çalışan deneyim önceliklidir; gereksiz bağımlılık eklenmez.
- Bilimsel onay ve release-lock güvenliği devre dışı bırakılmaz.
- Öğrenme başarısı yalnızca XP veya oyun tamamlama sayısıyla ölçülmez.
- Ürün kararları yeni teknik tercihler nedeniyle sessizce değiştirilmez.

## M0 bulguları (2026-11-03)

- Mevcut kod tabanı: 14 test paketi, **667 test** geçiyor; `tsc --noEmit` ve `eslint` temiz.
- Web dışa aktarım (`expo export --platform web`) ek bağımlılık olmadan çalışıyor (yaklaşık 2,6 MB, tek 1,2 MB paket) ve tarayıcıda oynanıyor.
- Mevcut oturum, seçenekten sonra zorunlu güven adımı ister ve ilk cevapta tarayıcıda `pharmind:v1:progress` anahtarını yazar. Prototip bu yola girmez.
- `ReviewRecord.confidence` zorunludur; `cellFor` ve `summarize` `sure` olmayanı "kararsız doğru" sayar. "Güven bildirilmedi" bilgisi bugün saklanamaz (M2 kararı).
- `answer()` son kartta günü kendiliğinden tamamlar; Derinleş için oturum türü gerekir (M2). `markSessionComplete` zaten gün başına tekildir.
- `conceptMastery` tüm kartları eşit ağırlıkla ortalar; görülmemiş derin kartlar Temel'i seyreltir. Temel ve Derinleş mastery ayrımı çağıran tarafta listeyi süzerek yapılabilir (M2).
- `Card.level` henüz onaylanmadı. Seçenekler (alan / kimlikte kodlama / pakette eşleme tablosu / yapıdan türetme) M2'de açık teknik karar olarak değerlendirilecek. Alanın `coreHash` kapsamında olmaması, yayınlanmış kartın sessizce yeniden sınıflanmasına izin verir; bu nedenle karar release-lock ilk dolmadan önce verilmelidir.
- `ALLOW_DEMO_CONTENT = true`: bugünkü üretim yolu demo kartları gösterir; gerçek içerik gelmeden önce kapatılmalıdır.

## M2-1: isteğe bağlı "Tahmin ettim", kayıt türleri, politika v0

**Davranış değişiklikleri (gerçek oturum):** cevap tek dokunuşla verilir; zorunlu ikinci "ne kadar eminsin" adımı kalktı. Cevaptan önce isteğe bağlı "Tahmin ettim" işaretlenebilir ve yalnızca o kart için geçerlidir. Aynı kartın hızlı çift dokunuşu tek cevap sayılır (sağlayıcı yalnızca oturumdaki sıradaki kartı kabul eder).

**Kayıt türleri (`Progress.history`):**
- **V1 (eski):** `recordVersion` alanı yok; `confidence: 'sure' | 'unsure' | 'guess'` zorunlu. Okunurken ve yeniden yazılırken **değiştirilmez**; alan eklenmez, ona politika sürümü yazılmaz. Anlamı eskisi gibidir (doğru ve `sure` değil → kararsız doğru).
- **V2 (yeni):** `recordVersion: 2`, `selfReport: 'guess' | 'none'`, `optionCount`, `policy: { version, grade }`. **`none` yalnızca "bildirim verilmedi" demektir**; emin veya kararsız olarak yorumlanmaz, `confidence` alanı hiç yazılmaz.
- Depodan okurken geçersiz, tanınmayan sürümlü veya eksik alanlı kayıtlar atlanır (tahmin edilerek yorumlanmaz). `Progress.version` 1 kalır.

**Politika v0 (`v0-experimental`, DENEYSEL):** yanlış → Again (tahmin işareti sonucu değiştirmez); doğru + tahmin işaretli → Hard; doğru + işaretsiz → Good; Easy yok. **Good, kullanıcının emin olduğu anlamına gelmez;** yalnızca zamanlama kararıdır. Politikanın öğrenme başarısını artırdığı **kanıtlanmış değildir**; pilotta sonraki tekrar doğruluğuyla karşılaştırılacaktır. Her V2 kayıt sürümü, uygulanan dereceyi ve girdileri (`correct`, `selfReport`, `optionCount`) taşır.

**Geçmiş sınırı:** `HISTORY_LIMIT = 500` korunur. Kayıtta politika sürümü bulunması, geçmişin eksiksiz yeniden oynatılabileceği anlamına **gelmez**: eski kayıtlar silinir ve kartların FSRS durumu eski (güven tabanlı) ve yeni politikayla karışık hesaplanmıştır; geçmişten yeniden türetilemez. Tam yeniden hesaplama ve saklama mimarisi ayrı bir karardır (bu PR'da yok).

**Özetler:** "emin olduğu halde yanlış" (`legacyConfidentErrors`) yalnızca eski V1 güven bildirimlerinden hesaplanır; yeni cevaplardan türetilmez ve oturum ekranında artık gösterilmez. Blister: ✓ doğru, ? doğru ama işaretli (yeni "Tahmin ettim" ya da eski kararsız/tahmin bildirimi; ekran okuyucu açıklaması ikisini birbirine eşitlemez), ✕ yanlış.

**Vaka (THINK) kararları değişmedi:** FSRS derecesi karar seçeneğinin içerik tanımlı derecesinden gelir (uygun → Good, kabul → Hard, uygun değil → Again); kart cevabı politikasına bağlı değildir ve geçmişe kayıt yazılmaz.

## M2-2: günlük tamamlanma ve gece yarısı (kullanıcı kararlarıyla)

- **Gün, tamamlayan son cevabın yerel gününe yazılır** (`answer` → `markSessionComplete`, `progress-context.tsx`). Tek çağrı noktası ve idempotent `markSessionComplete` korunur; yeni katman veya kaynak alanı yoktur. Derinleş gelince aynı fonksiyon kullanılacak; gün bir kez sayılır.
- **Gece yarısını geçen yarım oturum devam eder.** Ana ekran artık `session.day` ile karşılaştırmaz (`isSessionActive`, `core/session.ts`); ana sayfaya dönmek oturumu kaybettirmez. `Session.day` yalnızca başlangıç gününü bilgi olarak taşır.
- **Blister:** Devam eden oturumda tüm oturum cevapları (bellekteki `session.results`; geçmişten "son N kayıt" alınmaz). Tamamlanan oturum, bellekteki `Session.completedDay` (tamamlayan cevabın günü) bugünse ana sayfada tüm cevaplarıyla görünür; önceki gün tamamlanmış oturum ertesi günün blister'ı olmaz. Gün her değerlendirmede `now` ile hesaplanır; zamanlayıcı yoktur.
- **Bilinen sınır (kabul edildi):** Oturum bellekte tutulur, kalıcı değildir. Uygulama yeniden açılınca blister yalnızca o güne ait geçmiş kayıtlarından kurulur (`todaysCells`); gece yarısını geçmiş bir oturumda önceki güne ait cevaplar görünmez. Yarım oturum kalıcılığı eklenmedi. Gece yarısını geçen ve hiç tamamlanmayan oturum, uygulama kapanana veya yeni oturum başlatılana kadar "devam ediyor" görünür.
- Mevcut kayıtlara kaynak/gün alanı eklenmedi; `Progress` ve geçmiş kayıtları değişmedi.

## M2-3: Temel / Derinleş ayrımı (veri modeli ve mastery)

**Yapılan:** `Card.level?: 'temel' | 'derinles'` (yok = Temel). Ana ekran mastery haritası ve Daily 5 yalnızca Temel içeriği (`temelPlayableCards`, `temelMasteryCards`, `content/index.ts`) kullanır. Derinleş içeriği (`derinlesPlayableCards`) ayrıdır ve Temel mastery'ye katılmaz; görülmemiş Derinleş kartları Temel'i seyreltmez (`level.test.ts` karşı kanıtıyla). Derinleş oturumu, arayüzü, XP ve rozet bu PR'da yok; mevcut tüm kartlar seviyesiz, yani Temel'dir, davranış aynıdır.

**Öğrenme kimliği ve yeniden sınıflandırma (tanım):**
- Kart kimliği ilerlemenin anahtarıdır. Seviye, kartın hangi mastery'ye saydığını belirler; bu yüzden **öğrenme kimliğinin parçasıdır**. Seviye alanını hash'e eklemek tek başına yeni kimlik üretmez; kimliği üreten, onaylı kartta çekirdek değişince **yeni kart kimliği verilmesi** kuralıdır (mevcut `release-lock` kontrolü).
- `coreHash` seviyeyi yalnızca `'derinles'` ise yazar. Seviyesiz ve `'temel'` kartların çekirdek özeti, bu PR'dan önceki özetle **aynıdır** (testle kilitli): mevcut onaylı kimlikler ve kilit etkilenmez.
- **Yeniden sınıflandırma** (Temel ↔ Derinleş) onaylı kartta çekirdek değişikliğidir: aynı kimlikle yapılırsa kilit kontrolü başarısız olur. Doğru yol yeni kimliktir; eski kimlik emekli olur ve kilitte kalır.
- **Mevcut ilerleme:** hiçbir zaman silinmez veya sessizce başka anlama taşınmaz. Emekli kimliğin ilerleme kaydı cihazda yetim kalır ve mastery/Daily tarafından sayılmaz (mevcut davranış). Yeni kimlik sıfırdan başlar; ilerlemeyi bilerek taşıma bir sonraki bir karardır ve bu PR'da yoktur.
- Onay özeti (`contentHash`) seviye değişince de değişir: seviye değişikliği yeniden onay gerektirir.

## M2-4: Derinleş oturumu

**Ürün tercihleri (kullanıcı kararı; bilimsel olarak doğrulanmış ölçüt DEĞİL):** Derinleş girişi her zaman görünür ve tıklanabilir (kilit/zorunluluk yok); içerik yoksa açıklayıcı boş durum. Kavramı kullanıcı seçer (otomatik öneri yok). Oturum, seçilen kavramın Derinleş kartlarından en fazla 5 farklı kart (1–4 kart varsa eldeki kartlarla; sayı başlamadan gösterilir; 0 kartta oturum açılmaz, gün tamamlanmaz). Seçilen setin tamamını cevaplamak VE en az 3 kart (`DERINLES_GOAL_MIN`) çalışmış olmak günlük hedefi karşılar; doğruluk şartı yoktur. 1–2 kartlık oturum geçerlidir ve kaydedilir ama tek başına günlük hedefi/haftalık sayımı tamamlamaz (oturumlar toplanmaz). Bu eşik ürün tercihidir, bilimsel ölçüt değildir. Seçim `selectDaily` mantığını yeniden kullanır (`core/derinles.ts`).

**Oturumlar:** Temel ve Derinleş oturumları bellekte AYRI tutulur (`progress-context.tsx`): biri diğerini silmez. Aynı türde başka kavrama geçmek yarım Derinleş oturumunu sessizce silmez; kullanıcı "devam et", "vazgeç" veya "yeni oturumu başlat, yarım oturum silinsin" seçer. Kalıcı oturum saklama yok (uygulama yeniden açılınca yarım oturumlar kaybolur; önceki sınır aynen sürer).

**Günlük hedef ≠ Temel oturum durumu:** İki tür de aynı `markSessionComplete` ile günü yazar; aynı gün tek giriş kalır. Derinleş ile hedef tamamlanınca yarım Temel oturum sürdürülebilir ve "tamam" gösterilmez (`temelCompletedToday`, `core/session.ts`). Kayıtlarda oturum kimliği yoktur; bu yüzden Temel tamamlanması geçmiş kayıt SAYISINDAN türetilmez (terk edilmiş yarım oturumlar tamamlanmış sayılmasın). Yeniden açılışta yalnızca: bugün hedef yazılmış + bugün Temel kaydı var + bugünkü Derinleş kaydı < 3 ise Temel tamam sayılır; hedef ≥3 Derinleş kaydıyla birlikte yazılmışsa kaynak belirsiz olduğundan Temel yeniden sunulur (güvenli sınır). `answer()` etkin ilgili oturum yoksa ya da kart sıradaki kart değilse hiçbir şey yazmaz.

**Kayıt türü:** Yeni V2 kayıtlara `sessionKind: 'temel' | 'derinles'` yazılır. **Okuma kuralı:** `sessionKind` yoksa Temel kabul edilir (V1 ve türsüz V2); eski kayıtlara alan eklenmez, anlamları değişmez (`recordKind`, `core/records.ts`). Geçersiz tür değerli kayıt atlanır. 500 kayıt sınırı aynıdır. Yeniden açılışta Temel blister ve Temel tamamlanma yalnızca Temel kayıtlardan türetilir.

**Bilinen sınırlar:** (1) Yeniden açılışta, aynı gün hem Derinleş hem Temel kaydı varsa ve Temel kayıtları günlük oturum boyutuna (5) ulaşmadıysa Temel "tamamlanmamış" sayılır ve yeniden sunulur (gece yarısını geçen Temel oturum + aynı gün Derinleş bileşimi; bilinçli, muhafazakâr seçim). (2) Derinleş mastery yalnızca Derinleş kartlarından hesaplanır; ustalık unvanı eşikleri ve XP yok. (3) Üretim içeriğinde henüz Derinleş kartı yok: ana ekranda sahte ilerleme gösterilmez, sentetik kartlar yalnızca testlerdedir.

## M2-5: içerik paketi yükleyicisi ve yayın kapısı

**Konum ve kayıt:** paket dosyaları `app/src/content/packs/<paket-kimliği>.json` olarak durur ve `app/src/content/packs/index.ts` içindeki `registeredPacks` listesine **açıkça** eklenir (klasör taraması yok; hangi paketin uygulamaya girdiği kod incelemesinde görünür). Liste şu an **boştur**: eczacı onayından geçmiş gerçek içerik yoktur, uygulamanın davranışı değişmedi.

**Yayın kapısı (`content/loader.ts`, `loadPacks`):** her paket `validatePackForRelease` (şekil + eczacı onay kaydı + `release-lock.json`) ve paketler arası kimlik denetiminden geçer. **Kapalı hata:** tek bir sorun paketin **tamamını** reddeder; paketten parça parça içerik alınmaz. Kabul edilen paketten yalnızca `onaylı` kart ve vakalar alınır, taslak asla; onaysız geri dönüş düşürülür, vaka kalır. Yükleyici istisna fırlatmaz: uygulama çalışırken reddedilen paket sessizce dışarıda kalır (`packLoad.rejected`), **CI'da ise kayıtlı her paketin kapıdan temiz geçtiği test edilir** (`pack-loader.test.ts`), yani bozuk veya kilitsiz paket depoya sessizce giremez.

**Çakışmalar:** paketler kayıt sırasıyla işlenir; öğrenme kimliği, `idPrefix`, paket kimliği veya kavram kimliği daha önce kabul edilen bir paketle ya da demo içerikle çakışan paket reddedilir (ilk gelen kazanır, sessiz birleştirme yok). **Ortak kavram kullanımı** (`[?]` açık soru) karara bağlanana kadar kavram çakışması reddedilir.

**Değişmeyenler:** `Progress` yapısı, kayıt türleri ve `release-lock.json` değişmedi. Kimlik ad alanı Stage 1'deki `idPrefix` kuralıdır; yeni bir ad alanı kuralı eklenmedi.

**Açık (kullanıcı kararı bekliyor):** `ALLOW_DEMO_CONTENT` hâlâ `true`; ilk onaylı paket eklendiğinde demo içeriğin kapatılması gerekir (M0 notu).

### Sonraki M2 PR'ları için kararlar (kodlanmadı)

- **`Card.level`:** M2-3'te uygulandı; kimlik ve yeniden sınıflandırma tanımı yukarıda.
- **Derinleş seti:** M2-4'te tanımlandı (en fazla 5; az kartla geçerli oturum; yukarıya bakın).
- **Vakalar** şimdilik günlük hedefi tamamlamaz.
- **Gece yarısı:** M2-2'de kararlaştırıldı ve uygulandı (yukarıya bakın).
- **Yarım oturumun kalıcılaştırılması** M2-1 dışındadır.

## Stage 2A-1: bilimsel kesinlik, doz ve öğrenme hedefi şeması

Yalnızca şema + doğrulayıcı + test. `Progress`, depolama, UI, `registeredPacks`, `release-lock.json` ve gerçek içerik değişmedi; `schemaVersion` hâlâ 1 (yeni alanların hepsi isteğe bağlı). Gerçek eczacı onayı veya klinik içerik eklenmedi.

**Yeni alanlar (hepsi isteğe bağlı):**
- `Claim.certainty` (`yerlesik` / `sinirli` / `celiskili`) + `certaintyRationale` (sinirli/celiskili için zorunlu). **`evidence`ten ayrıdır:** `evidence` kanıtın TÜRÜDÜR (etiket, kılavuz...), `certainty` bilginin ne kadar oturmuş olduğu, `risk` yanlışın zararıdır. Birbirinden türetilmez. Alan yoksa "bilinmiyor" demektir; "yerleşik" sayılmaz.
- `Claim.dose` (yalnızca `kind: 'doz'`): `amount` (>0), `unit` (mg/g/mcg/mmol/mEq), `population`, `basis` (`tuz` / `elementel` / `uygulanmaz`), `substance` (tuz/elementel için zorunlu), `frequency?`. Amaç: "400 mg magnezyum sitrat" ile "400 mg elementel magnezyum" karışmasın.
- `Card.learningObjective`, `CaseDecision.learningObjective` (boş olamaz; yoksa yalnızca uyarı).

**Hash kapsamı (testle kilitli, `scientific-schema.test.ts`):**
- Onay özeti (`claimHash`/`contentHash`): yeni alanların TAMAMI girer (öğe/iddia gövdesi olduğu gibi özetlenir). Değişirse yeniden onay gerekir.
- Çekirdek (`coreHash`, öğrenme kimliği): yalnızca `dose` girer (miktar/birim/dayanak değişirse bilgi değişir → yeni kimlik). `certainty`, `certaintyRationale` ve `learningObjective` çekirdeğe GİRMEZ: bunlar bilginin kendisi değil, onun üst verisi/amacıdır; değişince yeniden onay gerekir ama ilerleme kimliği korunur. **Karar bekliyor (aşağıya bakın).**
- Eski içerik: yeni alanlar yoksa hiçbir özet değişmez (2A-1 öncesi özetler testte sabit). Mevcut kilit boş olduğundan ve değişmediğinden `compare-lock` etkilenmez.

**`uygunDegil` kuralı (onay aşaması, hata):** `uygunDegil` seçeneği olan her onaylı karar için bağlı iddialardan en az biri `certainty: 'yerlesik'` VE `evidence` ∈ {etiket, kılavuz} olmalı; bağlı hiçbir iddia `celiskili` olmamalı. Kesinlik alanı olmayan eski iddia dayanak sayılmaz. Taslakta yalnızca uyarı. Mevcut `risk`/onay kuralları (yüksek risk için birincil kaynak + alıntı, `autoCheck`, insan `review`) aynen sürer; bu kural onlara EK bir koşuldur.

**Ek onay kuralı:** `evidence: 'uzman'` olan iddia `yerlesik` olarak onaylanamaz.

**Sınırlar (bilerek):**
1. **Metnin bilimsel doğruluğu hiçbir kuralla denetlenmez.** "Belirsiz iddia kesin dille yazılmış mı" için yalnızca bir SÖZCÜK TARAMASI vardır (`asla`, `kesinlikle`, `mutlaka`, `kanıtlanmıştır`...) ve yalnızca UYARI üretir, hiçbir şeyi engellemez. Yanlış pozitif ve yanlış negatif beklenir; asıl denetim eczacı incelemesidir.
2. `uygunDegil` kuralı KARAR düzeyindedir: seçenek→iddia eşlemesi şemada yoktur. Karardaki herhangi bir güçlü iddia yeterlidir; "doğru iddia doğru seçeneğe bağlı mı" insan incelemesindedir.
3. Doz tutarlılığı (ör. metindeki sayı ile `dose.amount` aynı mı) denetlenmez; yapılandırılmış doz yalnızca yapı olarak doğrulanır.
4. Doz iddiasında `dose` yok, kesinlik yok veya öğrenme hedefi yok: şimdilik uyarı (eski içeriği kırmamak için).

**Kullanıcı kararı bekleyen noktalar (öneri + alternatif):**
- *Kaynak türü genişletmesi* (`SourceType`'a ör. `meta-analiz`, `sistematik-derleme`): **eklenmedi.** Öneri: 2A-2'de kaynak denetimiyle birlikte karara bağla. Alternatif: şimdi ekle (geri alınması zordur, çünkü hash/kilit kapsamında).
- *Şema sürümü* (`schemaVersion` 2): **yükseltilmedi.** Öneri: isteğe bağlı alanlarla 1'de kal; alanlar zorunlu olacağı zaman yükselt. Alternatif: şimdi 2'ye geç (tüm paket ve yükleyici değişir).
- *`certainty` çekirdekte mi?* Öneri: hayır (yukarıdaki gerekçe). Alternatif: evet; kesinlik değişikliği yeni öğrenme kimliği gerektirir (daha katı, ilerleme yetim kalır).
- *Onaylı içerikte `learningObjective`, `certainty` ve (doz iddiasında) `dose` zorunlu olsun mu?* Öneri: ilk onaylı paket (2A-3 magnezyum pilotu) öncesi zorunlu yap; şimdi uyarı, çünkü onaylı içerik yok ve geriye uyumluluk korunuyor.
- *Doz birimleri kapalı kümesi* (mg, g, mcg, mmol, mEq): öneri yeterli; IU/mL gibi birimler gerekirse eklenir.

## Stage 2A-2: kaynak denetimi ve eczacı inceleme raporu

Kullanım: [`docs/stage2a2-source-audit.md`](stage2a2-source-audit.md). Yalnızca araç + test + doküman; `release-lock.json`, `registeredPacks` (boş), `Progress`, UI, depolama, workflow ve bağımlılıklar değişmedi. Gerçek içerik ve eczacı kaydı yok.

**2A-1 açık risklerinin değerlendirmesi:**
- *Serbest metin kesinlik denetimi yalnızca uyarı:* kalıyor (regex ile bilimsel kesinlik bilinemez; engelleyici yapmak yanlış alarmla içeriği kilitler). Güvenli iyileştirme yapıldı: `sinirli`/`celiskili` iddiaya bağlı **kart ve karar metinleri** de (açıklama, gerekçe, sonuç) sözcük taramasına girdi; yine yalnızca uyarı, hash/kilit etkilenmez.
- *`uygunDegil` için seçenek↔iddia eşlemesi yok:* şema değişikliği (seçeneğe `claimIds`) hash kapsamını ve onay akışını etkiler; **kodlanmadı, karar bekliyor.** Rapor her `uygunDegil` seçeneğini ve karar düzeyindeki bağlı iddiaları ayrı listeler ve "eşleme şemada yok" der.
- *`learningObjective` / `certainty` / `dose` eski içerikte isteğe bağlı:* onay kapısına **zorunlu eklenmedi** (2A-1 kararıyla aynı: ilk onaylı paketten önce). Rapor eksik her alanı "belirtilmemiş" diye açıkça listeler; böylece 2A-3'te zorunlu hâle getirmeden önce eksikler görünür.

**Raporun üç ayrı durumu (birbirinin yerine geçmez):** (1) kayıt biçimi/kaynak kaydı uygun, (2) kaynak metni eşleşmesi: araç kaynağa erişmediği için HER ZAMAN `doğrulanmadı`, (3) eczacı onay kaydı: verilmedi / kayıt var ve özet eşleşiyor / kayıt var ama içerik değişmiş. Rapor hiçbir yerde "onaylandı" demez. `autoCheck: 'kaynak-eslesti'` pakette yazılı bir iddiadır; rapor onu doğrulamaz.

**Kullanıcı kararı bekleyen noktalar:**
- *Seçenek bazlı iddia eşlemesi* (`option.claimIds`): öneri: 2A-3'ten önce, şema sürümü kararıyla birlikte. Alternatif: karar düzeyinde kalıp eczacı incelemesine bırak (şimdiki durum).
- *Onaylı içerikte `learningObjective`/`certainty`/doz iddiasında `dose` zorunlu:* öneri: 2A-3 başında aç (rapordaki "belirtilmemiş" listesi hazırlık işi görür).
- *Kaynak türü genişletmesi* (meta-analiz vb.): hâlâ eklenmedi; 2A-3 kaynak seçimine bağlı.
- *Kaynak metni bağımsız doğrulama kaydı* (kim, ne zaman, hangi sürümü okudu): şu an şemada yok; araç `doğrulandı` durumunu bilerek üretmiyor. Öneri: 2A-3'te eczacı doğrulamasını `review` kaydından ayrı, insan eliyle girilen bir alan olarak tasarla.

## Eski: FSRS değerlendirme politikası notu (M0)

Güven bildirimi olmadan doğru/yanlış ve eşleştirme hatalarından `Hard/Good/Again` üretmenin güvenilir olduğu **kanıtlanmış kabul edilmez**. Politika sürümlü, girdileriyle birlikte kaydedilen bir öneri olarak ele alınır; M1 prototipi FSRS'e hiçbir şey yazmaz.

## M1 prototipinin sınırları

- Prototip kodu `app/src/prototype/` ve `app/src/app/lab.tsx` altındadır. Mevcut `progress`, FSRS, mastery, XP, seri, depolama ve `release-lock` modüllerini içe aktaramaz (otomatik test).
- **Sağlayıcı duraklatılır, çıkarılmaz:** `ProgressProvider` kök yerleşimde her zaman aynı yerde kalır; bayrak açıkken `/lab` yolunda `paused` olur ve diskten okuma yapmaz (yedek yazma yolu da açılmaz). Sağlayıcıyı ağaçtan çıkarıp geri eklemek `Stack`'i yeniden kurar, gezinme yığınını ve süren oturumu sıfırlar; bu, gerçek Router ile yazılmış testle görüldü ve bu yüzden tasarım değişti. `progress-context.tsx`'e eklenen tek davranış `paused` özelliğidir.
- **Gerçek uygulamaya çıkış yoktur:** "Çık/Kapat" demo içinde kalan bir kapanış ekranı açar. Gerçek uygulama ilerleme kaydeden ayrı bir deneyimdir; prototipten ona geçiş verilmez.
- Hiçbir şey kalıcı değildir; sayfa yenilenince sıfırlanır.
- **Bayraksız derlemede prototip pakette yoktur:** `metro.config.js`, `EXPO_PUBLIC_LAB=1` değilken `src/prototype` ve `/lab` rotasını Metro'dan gizler; bayraksız yapıda `/lab` "Unmatched Route" sayfasını açar (yönlendirme yoktur). Üretim (`NODE_ENV=production`) derlemesinde bayrak açıkken `npm run export:lab` dışında derleme **durur**; `export:web`, ortamda bayrak herhangi bir değerle ayarlıysa reddeder.
- Beş etkinlik onaysız test içeriğidir ve gerçek eğitim havuzuna (`playableCards`, `masteryCards`, `release-lock`) girmez. `LAB_SOURCE` kaynağı ve inceleme durumunu izlenebilir tutar; bu üstveri **bilimsel onay değildir** (inceleyen ve tarih eczacı onayına kadar boştur).

### Doğrulama kapsamı (ne kanıtlanır, ne kanıtlanmaz)

- Jest: gerçek kök yerleşim + gerçek Expo Router + gerçek `ProgressProvider` ile `/lab` (boş, geçerli, bozuk kayıt); depolama çağrıları izlenir, hiçbiri olmamalıdır. Pozitif kontrol: aynı bozuk kayıt gerçek ana sayfada yedekleme yazar. Gerçek uygulama → `/lab` → geri akışında gezinme yığını ve oturum korunur. Taklit edilenler yalnızca depolama (AsyncStorage) ve yazı tipi yükleyicisidir.
- `npm run verify:lab-build` (CI'da `web-build`): açık → kapalı → açık → kapalı dört web derlemesi. **Hepsi `--clear` kullanır; bu, önbellek temizlenmeden bayrak değişiminin güvenli olduğunu kanıtlamaz.** Çıktıdaki tüm metin dosyaları, `src/prototype` altındaki kod içi metin değişmezleri ve kimlikler için (ham ve `\uXXXX` kaçışlı) taranır; bayrak kapalıyken hiçbiri bulunmamalıdır. Başsız Chrome ile `/lab`: açıkken prototip görünür, kapalıyken görünmez.
- **Android/iOS doğrulanmadı.** Tüm derleme ve tarayıcı denetimleri yalnızca web içindir.
- Tarayıcı oynanışı (beş etkinlik) CI'da değil, yerel elle çalıştırılan bir tarayıcı denemesinde gözlendi.

### Önizleme derlemesi

`npm run export:lab` (bayraklı) ve `npm run export:web` (bayraksız) `scripts/export-web.mjs` üzerinden çalışır; **`--clear` her zaman verilir**. Statik çıktı tek sayfa (`web.output: single`) olduğundan `/lab` yolunu `index.html`'e düşüren bir sunucu gerekir.

## Stage 2A-3B — magnezyum pilotu kararları (ürün sahibi, PR #13)
- İlk hedef kitle: sağlıklı yetişkinlerin günlük eczane danışmanlığı. Özel gruplar (gebelik, böbrek, çocuk) için Temel'de kısa yönlendirme uyarısı; ayrıntı kapsam dışı veya isteğe bağlı Derinleş.
- Magnezyum pilotunda doz iddiasında `dose.basis='uygulanmaz'` **engelleyici** (yalnızca `pilotReadiness`; `validatePack`/yayın kapısı değişmedi).
- Kaynak önceliği: resmî etiket/KÜB-KT, klinik kılavuz/monograf; sistematik derleme yalnızca destek; kaynak türü doğrulama/onay yerine geçmez; Türkiye'ye uygulanabilir resmî belge ayrıca değerlendirilir.
- Gerçek taslak paket, kaynaklar insanca doğrulanana kadar yazılmaz (`app/src/content/drafts/` boş; `registeredPacks=[]`). Merge için ayrı açık onay gerekir.

## Stage 2A-3E — ürün ilkeleri: saha kararı ve etik danışmanlık (ürün sahibi, PR #15)
- Pharmind, eczacının gerçek saha kararlarını ve bilimsel/etik ürün danışmanlığını (gerektiğinde satış konuşmasını) destekleyen bir öğrenme aracıdır; yalnızca "hekime danış" diyen genel güvenlik sorularından ibaret değildir. Tehlike işaretleri için kısa güvenlik istisnası korunur.
- Her kart, eczacının o gün tezgâhta vereceği bir kararla biter (hangi ürün/tek bileşen/kombinasyon, hangi etiket alanı, hangi iddiaya temkin, hangi durumda **önermemek**).
- Kanıt yokken sinerji veya üstünlük icat edilmez. Kombinasyon yalnızca ilgili popülasyon, sonlanım ve dozda dayanak varsa öneri adayıdır; mekanizma veya üretici tanıtımı tek başına kanıt değildir.
- Ticari danışmanlık etik, hasta yararı ve kanıta dayalıdır. Yasak: gereksiz çapraz satış, abartılı sonuç, korku ile satış, "pahalı olan iyidir", gereksiz kombinasyon. "Önermem" öğrenme çıktısı değerlidir. Satışa ticari teşvik ile klinik öneri ayrı gösterilir.
- Karar haritası: ihtiyaç → ürün içeriği/form → elementel miktar ve toplam maruziyet → klinik kanıt → risk/etkileşim → öner/alternatif/önerme → hastaya 1–2 cümle.
- Temel kısa, Derinleş isteğe bağlı. `kanıt güçlü / sınırlı / belirsiz` etiketi **bilimsel onay değildir**.
- Gerçek TR ürün adı/içeriği doğrulanmadan kullanılmaz; önce temsili senaryo. Okunamayan kaynak "okudum" diye yazılmaz.
- Ayrıntı ve örnek kartlar: `docs/stage2a3e-practical-product-selection.md`. Tüm içerik `taslak`; `registeredPacks=[]`, release-lock ve onay kayıtları değişmez.

## Erişim, kurucu görünürlüğü ve sürdürülebilirlik — pilot yönü

- Öncelik yaygın ve düzenli kullanım. Öğrencilerin ve yardımcı eczacıların temel eğitime ücretsiz erişmesi hedeflenir. Pilot için bireysel ödeme adımı planlanmaz.
- İlk ölçüm önerisi, ilk oturumu bitirenlerin kaçının sonraki 7 gün içinde ikinci bir oturumu tamamladığıdır. Bu karar veri toplamayı başlatmaz.
- Kurucunun mesleki görünürlüğü ürün hedefidir. İlk deneme önerisi, isteğe bağlı “Kurucudan” bölümünde Ecz. Sadık Ahmet Canan imzalı kısa bir saha notu. Yalnızca kendisinin onayladığı yazılar imzalı yayımlanır.
- Reklam ve firma destekli eğitim olası finansman modelleridir. Sponsor desteği görünür biçimde açıklanır. Sponsor doğru yanıtı, bilimsel değerlendirmeyi veya öneri sırasını belirleyemez. Bireysel öğrenme verileri sponsorlarla paylaşılmaz.
- Pilotun odağı ürün bilgisi ve doğru öneridir. İleride fiyat itirazları, uygun tamamlayıcı ürün ve satış özgüveni çalışılır. Gerekçeli olarak ürün önermemek tam puan alabilir. Satış tutarı bilimsel doğruluğun ölçütü olmaz.
- Bu aşama belge düzeyindedir. Reklam, ödeme, analitik veya satış simülasyonu eklenmez.

## Formülasyonu Çöz • Dermokozmetik yol haritası

Magnezyum pilotunun ardından dermokozmetik kategorisi açıldığında [Formülasyonu Çöz](formulasyonu-coz.md) oyununu dene. Bir temsili etiket üzerinden üç karar çalışılır. Kullanıcı bileşenin olası teknolojik işlevini seçer, sıralamanın izin verdiği çıkarımı yapar ve danışana fiyat farkını açıklar. Kesin oran, üreticinin amacı veya klinik üstünlük etiketten uydurulmaz. Fotoğraftan otomatik analiz ayrı bir gelecek fikridir. İlk örnek belge üzerinde elle oynanır. Yayın ve uygulama kapsamı değişmez.

## Tasarım referansları ve seçim yöntemi

Kaydedilen tasarım örnekleri ilham kaynağıdır. İlgili ekran tasarlanırken örneği hatırlat, aynı etkileşim üzerinde bir veya iki alternatifle karşılaştır ve kalıcı seçimi Sadık’a sor. Mümkünse kısa önizlemeler göster.

- [Aynı anahtar, altı hareket biçimi](https://www.instagram.com/p/DgtXE3CtBcu/) — anlık geçiş, sabit hız, sona doğru yavaşlama, yumuşak başlangıç ve bitiş, yaylanma, sekme. Henüz seçim yapılmadı. İlk karşılaştırmada hareketi azaltılmış bir seçenek de göster.

### Renk ve tema seçenekleri

[Üç palet videosu](https://www.instagram.com/p/Df0PnOFzSZC/) • %60 ana renk, %30 ikincil renk ve %10 vurgu dağılımı başlangıç önerisidir.

| Ana | İkincil | Vurgu |
|---|---|---|
| Ricotta Cream #F0E8D8 | Prussian Blue #1B3350 | Lobster Red #F03A2A |
| Raven Teal #16292B | Seagrass Grey | Apricot Flare #FF8A1F |
| Butterscotch Gold | Graphite Ink | Hyper Cobalt #2448FF |

Öncelik, uygulanabilirse kullanıcının tema seçebilmesi. Tek temayla çıkılırsa paletleri aday olarak koru. Karar aşamasında aynı soru kartını farklı paletlerle ve özgün bir alternatifle Sadık’a göster. Metin kontrastını kontrol et, doğru ve yanlış yanıtları simge ve metinle de ayırt et. Henüz varsayılan tema seçilmedi.

### Pharmind’in görsel kimliği

Sadık’ın tercihi, her ekranın aynı hazır şablondan çıkmış gibi görünmemesi. Tipografi, gezinme ve geri bildirim tutarlı kalsın. Ekranın düzenini öğrenme görevi belirlesin. Örneğin “Formülasyonu Çöz”de kullanıcı doğrudan etiketteki bileşene dokunabilsin. Fiyat kıyasında iki kutunun günlük maliyetlerini yan yana görebilsin. İkisini de aynı çoktan seçmeli karta sıkıştırma.

[Kaydedilen video](https://www.instagram.com/p/DffTr7egLMw/) ve [Hallmark](https://github.com/Nutlope/hallmark) isteğe bağlı tasarım referanslarıdır. Tasarım aşamasında aynı görevi özgün bir Pharmind düzeniyle ve gerekirse Hallmark destekli bir alternatifle göster. Yalnız renk değişikliğiyle yetinme. Küçük ekranda okunabilirlik, eylemin anlaşılırlığı ve görsel kimliği karşılaştırıp Sadık’a sor. Araç kurulumu veya tema seçimi yapılmadı.

## Eczane Yönetimi • Eczanenin Rakamları

Ürün eğitiminden bağımsız, isteğe bağlı kısa işletme vakaları. Magnezyum pilotunun sırası korunur. Her oturumda bir eczane kararı, bir hesap ve bir eksik bilgi sorusu bulunur. Formül ve varsayımlar Derinleş bölümünde açılır.

### İlk vaka • Depo ödemesi cuma günü

İki temsili eczanenin de yıllık net kârı 480.000 TL. İkisinin de toplam varlıkları 4 milyon TL. A’nın toplam borcu 2,8 milyon TL, B’nin 1,6 milyon TL. Alıştırmada dönem ortalama özkaynağı verilen bilanço özkaynağına eşit kabul et.

**1. Kendi koyduğu her 100 TL başına daha çok net kâr elde eden hangisi?** A / B / Eşit

<details>
<summary>Hesabı göster</summary>

A. Özkaynak, toplam varlıklardan toplam borçlar çıkarılarak bulunur. A’da 1,2 milyon, B’de 2,4 milyon TL’dir. Yıllık net kârı ortalama özkaynağa böldüğümüzde A için %40, B için %20 buluruz. A’nın borçlarının varlıklara oranı da daha yüksek (%70 ve %40).

</details>

**2. Cuma günü 250.000 TL depo ödemesi var. Hangisi ödeyebilir?** A / B / Henüz bilinemez

<details>
<summary>Kararı ve yeni bilgiyi aç</summary>

Yıllık kâr ve borç oranı cuma günü kullanılabilir nakdi göstermez. Banka bakiyesi, o güne kadar hesaba geçecek tahsilatlar ve diğer zorunlu ödemeleri sor.

**Yeni bilgi** • A’nın bankada 160.000 TL’si var. 120.000 TL tahsilatı pazartesi yatacak. B’nin bankada 270.000 TL’si var. Başka nakit hareketi ve ek finansman yok. Şimdi kararın ne?

<details>
<summary>Sonucu gör</summary>

B öder ve 20.000 TL kalır. A cuma günü 90.000 TL açık verir. Pazartesi yatacak tahsilat cuma gününü kurtarmaz.

</details>
</details>

### Sonraki vaka konuları

- Mal fazlası ve peşin iskonto arasında seçim. Satış hızı, miat ve ödeme vadesini hesaba kat.
- Stok devir hızı ve rafta bağlı para. Aynı brüt marjla iki ürünün farkını göster.
- SGK tahsilatı ile depo vadesi arasındaki nakit açığı.
- Sabit giderler ve başabaş noktası. Vergi örneklerini dönem ve resmî kaynakla doğrula.

[Seri referansı](https://www.instagram.com/p/DejrvZJiNPL/) · [Özkaynak kârlılığı ve kaldıraç](https://corporatefinanceinstitute.com/resources/accounting/what-is-return-on-equity-roe/). Sayılar özgün eğitim örneğidir. Taslak, uygulamada yayımlanmadı.

## Eczane Yönetimi • Ekip ve görev paylaşımı

[Beş slaytlık seri](https://www.instagram.com/p/Dd8XPoqgBHW/) içerik fikri olarak kaydedildi. Eczacının her işi üstlenmesinin getirebileceği yorgunluk, ekibin kendi başına çözüm geliştirmesi, hangi durumda eczacıya başvurulacağının netleşmesi ve planlamaya zaman ayırma konularını işle. Örneklerde operasyonel işlerle sınırlı kal.

**Sunum önerisi, karar bekliyor** — Oturum tamamlandıktan sonra isteğe bağlı “Eczaneden bir not”. 20 saniyelik bir gözlem ve bir küçük deneme. Puan, doğru cevap veya seri koşulu yok. Eczane Yönetimi bölümünden tekrar okunabilir.

**Örnek • Her teslimatta aynı soru mu geliyor?**

Depodan eksik gelen ürünlerde ekip her seferinde seni çağırıyorsa ilk adımı birlikte belirleyin. Bugün bir kişi eksikleri ürün, adet ve teslim saatiyle tek listede toplasın. Acil ihtiyaçları hemen sana iletsin. Kalanları günün belirlediğiniz saatinde birlikte gözden geçirin.

**Hafta sonunda düşün** • Hangi işler daha az bölündü, hangi noktada ekibin hâlâ sana ihtiyacı var?

## Sık kullanılan ilaçlar • Vücuttan nasıl uzaklaşır?

[İbuprofen videosu](https://www.instagram.com/p/Dd0sA46txNT/) konu fikridir. İlaç kartında puansız, isteğe bağlı saha notu göster. İlk ekranda tek soru ve karar olsun. Derinleş içinde metabolizma, atılan madde ve yol, birikme veya hasar riski, doz kontrolü ayrı satırlarda yer alsın. Organlara “yük” puanı verme. Atılım yolu tek başına toksisiteyi veya doz değişikliğini belirlemez.

### İbuprofen • Çocuklarda ateş

**Sor** “Kusma veya ishal oldu mu? Sıvı içebiliyor mu, idrarı azaldı mı?”

**Karar** Sıvı kaybı şüphesinde ibuprofen önermeden önce çocuğun durumunu değerlendir. Sıvı alamama veya belirgin idrar azalmasında gecikmeden tıbbi değerlendirme gerekir.

**Derinleş** Karaciğerde dönüşür. İnaktif metabolitleri ağırlıkla böbrekten atılır. Sıvı kaybında böbreğin kan akımını korumasına yardımcı olan prostaglandinlerin baskılanması akut böbrek hasarı riskini artırabilir. Ayrıca önceki gastrointestinal kanama ve eşzamanlı başka NSAİİ kullanımını sorgula. [Çocuk süspansiyonu SmPC §§4.3–4.5, 5.2](https://www.medicines.org.uk/emc/product/10459/smpc) · [Medsafe mekanizma](https://www.medsafe.govt.nz/profs/PUArticles/June2013NSAIDS.htm)

### Parasetamol • Aynı etken iki kutuda

**Sor** “Bugün kullandığınız ağrı kesici ve soğuk algınlığı ürünlerinin isimleri, miktarları ve saatleri neler?”

**Karar** Aynı etkeni içeren ürünleri birlikte önermeden önce toplamı kontrol et. Doz aşımı şüphesinde belirti beklemeden acil değerlendirmeye yönlendir.

**Derinleş** Karaciğerde büyük ölçüde konjuge edilir. İdrarla çoğunlukla konjugatları atılır. Doz aşımında ciddi karaciğer hasarı gelişebilir. [SmPC §§4.4, 4.9, 5.2](https://www.medicines.org.uk/emc/product/5164/smpc)

### Metformin • Böbrek işlevi değiştiğinde

**Sor** “En son böbrek fonksiyonunuz ne zaman ölçüldü? Yakın zamanda ciddi ishal veya kusma oldu mu?”

**Karar** Böbrek işlevi kötüleştiğinde güncel GFR ve ürün bilgisine göre tedavinin uygunluğunu kontrol et.

**Derinleş** Belirgin metabolizma olmadan idrarla değişmeden atılır. Böbrek işlevi azalınca birikme ve laktik asidoz riski önem kazanır. [SmPC §§4.2–4.4, 5.2](https://www.medicines.org.uk/emc/product/100080/smpc)

### Amoksisilin • Doz aralığı

**Sor** “Bilinen böbrek yetmezliği veya diyaliz var mı?”

**Karar** Varsa reçetedeki dozu ve aralığı böbrek işlevi, yaş, ağırlık ve ürün bilgisiyle karşılaştır. Uyumsuzluğu reçeteyi düzenleyenle netleştir.

**Derinleş** Önemli bölümü idrarla değişmeden atılır. Böbrek işlevi azaldığında klirens düşebilir. Bu örnek tek etkenli amoksisilindir. [SmPC §§4.2, 5.2](https://www.medicines.org.uk/emc/product/10638/smpc)

**Yayın durumu** İlk dört konu editoryal seçimdir. Kullanım sıklığı sıralaması yapılmadı. Birleşik Krallık ürün bilgileriyle hazırlanan taslaklar güncel Türkiye KÜB’ü, ilgili form ve hasta grubu ile eşleştirilip eczacı onayından geçmeden yayımlanmaz. Magnezyum pilotu değişmez.

## İçerik biçimi • Tezgâhın Öteki Tarafı

İçerik amacına göre biçim seçilir. Karar pratiğine vaka, başvuru bilgisine kısa rehber, mesleki deneyime puansız anlatı uygundur. Her içerik yarışmaya dönüştürülmez.

[Sivil Eczacılık İnisiyatifi'nin altı slaytlık paylaşımından](https://www.instagram.com/p/DdmJnwEiNBQ/) esinlenen temalar: ciro ile elde kalan kazanç, nöbet ve tatil mesaisi, hasta ve ekip sorumluluğunu birlikte taşımak, gün boyu kaygı dinlemek, aileye ayrılan zaman ve kendine yer açmak.

Öneri olarak “Eczaneden Bir Not” içinde tek ekranlık kısa sahneler dene. Oturum tamamlandıktan sonra isteyen açar. Okumak veya atlamak puanı ve seriyi etkilemez. Yanıt, görev veya kişisel açıklama istenmez.

### Örnek • Soğuyan çay

Sabah demlediğin çayı öğleden sonra lavaboya döktün. Arada ilk kez insülin kullanacak birinin heyecanını dinledin, nöbet çizelgesini düzelttin, bir annenin aradığı ilacı buldun.

Akşam “Bugün ne yaptın?” diye sorduklarında aklına ilk gelen o soğuk çay oldu.

Belki yarın ekipten biriyle sırayla mola verirsiniz. İkiniz de çayınızı sıcakken içersiniz.

Özgün kurgu. Başlık ve yerleşim deneme önerisidir. Uygulamaya eklenmedi.

## Eczane Yönetimi • Yeni çalışan hangi işlere zaman açar?

[Seri referansı](https://www.instagram.com/p/DdhKYDkiOBh/) • Puansız bir karar notu ve isteğe bağlı hesaplama aracı fikri. Uygulamaya eklenmedi.

**Kısa not** • Yeni ekip arkadaşın teslimat takibini üstlense haftada kaç saat kazanırsın? Bir ay boyunca bu zamanı neye ayıracağını ve sonucunu nasıl gözleyeceğini yaz. Danışmanlık süresi, miat kayıpları, tahsilatlar, tedarikçi iskontoları ve dinlenme ayrı ayrı ele alınabilir.

**Derinleş** • Aylık toplam ek işveren maliyeti, katkı payı oranı, açık gün sayısı ve ortalama sepet kullanıcı tarafından değiştirilebilir. Maliyet kalemlerini iki kez sayma. Yalnız ek satışla maliyeti karşılayan temsili senaryoda 100.000 TL / %20 = 500.000 TL ek aylık satış. 26 günde 250 TL ortalama sepetle ayda 2.000 ek işlem, günlük ortalama 76,9 işlem. Bunlar satış kotası veya piyasa ücreti değildir. Serideki brüt marjı katkı payı yerine kullanmak için başka değişken gider olmadığı varsayılır. Tahsilatın hızlanmasıyla oluşan nakit etkisini ek kâr gibi toplama. Ekip yükü ve hizmet kalitesini ayrıca değerlendir.

## Eczane Yönetimi • Önümüzdeki dört ay

[Seri referansı](https://www.instagram.com/p/Ddeowa2CDI7/) • Eczacının Hesap Makinesi için puansız nakit akışı tahmini fikri. Örnek eczane dört ay da kârlı olmasına rağmen tahmini ay sonu nakdi sırasıyla 240.000, 160.000, −90.000 ve 120.000 TL. Üçüncü aydaki açığı ilk aydan görünür kıl.

Açılış bakiyesine beklenen tahsilatları ekle, ödemeleri çıkar ve kapanışı sonraki aya devret. Kampanyalı alım, 60 günlük vade ve yeni personel maliyetini ayrı ayrı değiştirerek ilk açık tarihini ve ihtiyaç tutarını başlangıç planıyla karşılaştır. Ay içi açık için tarih bazlı hareketler gerekir. Geçmiş gerçekleşmeleri ileriye dönük tahminden ayır. Taslak fikir, uygulamaya eklenmedi.

## Yarışma adayı • Harf Nöbeti

[Cilt bakımı harf turu](https://www.instagram.com/p/DdEloo6DSrg/) fikrinden hareketle isteğe bağlı bir hatırlama oyunu. Ad ve kurallar deneme önerisi. İlk denemede altı harf, 60 saniye veya süresiz alıştırma. Harfleri eczane rafındaki kutular üzerinde göster. Doğru yanıt bir puan. Pas geçilen kutular ikinci turda geri gelir. Sonunda kaçan kavramlar için kısa açıklama ve Derinleş bağlantısı sun. Hız klinik karar puanını etkilemez.

| Harf | Örnek ipucu | Yanıt |
|---|---|---|
| D | Cilt bakım ürünleri için eczanede kullanılan, kozmetikle biten kategori adı | Dermokozmetik |
| E | Birbiriyle karışmayan iki sıvıdan birinin diğerinde damlacıklar hâlinde dağıldığı sistem | Emülsiyon |
| G | INCI listesinde Glycerin adıyla yazılan maddenin Türkçe adı | Gliserin veya gliserol |
| M | Pamukla uygulanan, adını misellerden alan temizleme suyu | Misel su veya misel temizleme suyu |
| P | Bir kozmetik ürünün asitlik veya bazlık derecesini gösteren iki harfli ifade | pH |
| S | Güneş koruma faktörünün İngilizce kısaltması | SPF |

Türkçe harfleri ve geçerli eş anlamlıları destekle. Tek cevaba indirgenemeyen belirti sorularını vaka formatına taşı. Bu belge bir prototip önerisidir.
