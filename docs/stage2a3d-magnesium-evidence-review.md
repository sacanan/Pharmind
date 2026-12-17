# Magnezyum pilotu — resmî kaynaklarla ön değerlendirme (2026-12-17)

**Durum: Eczacı incelemesine sunulacak araştırma notu; bilimsel onay değildir.** ChatGPT kamuya açık kaynak sayfalarını açarak aşağıdaki ilgili bölümleri doğruladı. Sadece sayfa içeriğini incelemek, belirli bir klinik kararın doğrulandığı veya `sourceReviews` kaydı oluşturulabileceği anlamına gelmez.

## İncelenen kaynaklar
1. **NIH Office of Dietary Supplements — Magnesium, Health Professional Fact Sheet**: https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/ . İncelenen bölümler: `Magnesium Supplements`, `Health Risks from Excessive Magnesium`, `Interactions with Medications`. Kaynağın ABD bağlamı olduğunu ve genel formülasyon/ilaç uyarılarını, Türkiye'de bir ürünün KÜB'ü yerine geçmediğini belirtin.
2. **MedlinePlus — Magnesium Gluconate Drug Information**, son güncelleme sayfada 2024-06-20: https://medlineplus.gov/druginfo/meds/a601072.html . İncelenen bölümler: `Before taking magnesium gluconate`, `What side effects can this medication cause?`.
3. **Electronic medicines compendium (emc) — Magnesium 4mmol Chewable Tablets SmPC**, belgenin emc'de son güncellemesi 2025-05-21: https://www.medicines.org.uk/emc/product/11577/smpc . İncelenen bölümler: 2, 4.3, 4.5 ve 4.8. **İngiltere'deki bu ürüne özeldir.**
4. **Türkiye Tarım ve Orman Bakanlığı — Gıda Güvenliği Bilgi Sistemi (GGBS)**: https://ggbs.tarim.gov.tr/ . `Onaylı Takviye Edici Gıdalar Listesi` bağlantısının varlığı saptandı. **Henüz belirli bir Türkiye magnezyum ürününün kayıt/etiket/ruhsat içeriği incelenmedi.** Onaylı takviye kaydı klinik etkililik kanıtı değildir.

## Mevcut ilk dört kartın bilimsel ön incelemesi
| Kart | Taslak iddia | İncelenen kaynak desteği | Yayından önce kontrol |
|---|---|---|---|
| T1 — İlaç sorusu | Önce hangi ilacı kullandığını ve zamanlamasını sor. | NIH ODS `Interactions with Medications` ve emc SmPC 4.5 bazı ilaçlarla etkileşim olduğunu; MedlinePlus başka ilaçları hekim/eczacıya bildirmeyi destekler. | Belirli etkileşimin zaman aralığını **tek bir magnezyum ürününe** genelleme. Türkiye ürün KÜB/KT ve birlikte kullanılan ilacın KÜB'ü ayrıca incelemeli. |
| T2 — İshal | Magnezyum içeren takviyeler GİS yan etkileri yapabilir; kullanılan ürün/miktarı sorgula. | NIH ODS `Health Risks from Excessive Magnesium` yüksek dozlarda ishal, bulantı ve kramp; MedlinePlus glukonat sayfası ishal ve mide rahatsızlığı; emc 4.8 ürün yan etkileri. | `genellikle doza bağlı` iddiası ve hekime yönlendirme eşiğinin ürün ve durum bağlamını incele; başka markaya geçişi otomatik çözüm olarak gösterme. |
| T3 — Böbrek hastalığı | Böbrek hastalığı durumunda rutinden farklı güvenlik değerlendirmesi gerekir. | NIH ODS böbrek fonksiyonu bozulduğunda toksisite riskinin artabileceğini; MedlinePlus böbrek hastalığını hekimle görüşmeye yönlendirir; emc 4.3 bu **özel ürünün** kontrendikasyonlarını belirtir. | **Ürün kontrendikasyonunu tüm magnezyum ürünlerinin ortak kontrendikasyonu gibi yazma.** Kart açıklaması gebelik/emzirmeyi de kapsıyor, ancak soru böbrek hastalığı hakkında: odağı tek pratik kararda tutmayı düşün. |
| D1 — Ürün bağlamı | Bir İngiltere ürününün etkileşim aralığını Türkiye ürününe doğrudan kopyalama. | emc SmPC 1–2 ürünün bileşimini ve kapsamını tanımlar; NIH ODS genel etkileşim sınıfları sunar. | Bu ders kısmen **editoryal güvenlik ilkesi**; SmPC bunu doğrudan norm olarak kanıtlamıyor. Kaynak/eczacı onayı ayrı tutulmalı. |

## Önemli ayrımlar
- NIH ODS'nin ABD için takviyeden magnezyum üst alım sınırı ile Avrupa otoritelerinin sınırları **otomatik eşdeğer sayılmamalı**. İlk kısa Temel kartlara sayısal doz ezberi eklemeyin.
- ABD'deki `Supplement Facts` alanında elementel magnezyum gösterilmesi kuralı Türkiye'deki her takviye etiketi için teyitsiz genellenmez.
- Etkileşim süreleri; etkileşen **ilaç ve ürün** özelinde değişebilir. Temel'de ayrıntı ezberletmek yerine birlikte kullanılan ilacın adını ve ürün bilgisini kontrol etme davranışını öğretin.
- **Belirsiz/yanlış anlaşılabilir veri işareti:** Taslak JSON'daki dört kartın `reviewedAt: "2026-12-16"` alanı bulunuyor, ancak `review`, `sourceReviews` veya eczacı bilimsel onayı yok. Bu alan doğrulayıcı gerektirmiyorsa boş bırakılması uygun mu inceleyin; gerçekte yapılmamış insan incelemesi izlenimi oluşturmamalı. Kaynakların `accessedAt` tarihleri ayrı alandır.
- Beş iddianın tümünün `certainty: sinirli` olması doğrudan bilimsel kanıt düzeyi kararı değildir; `certainty` sonuçlarını her iddia ve popülasyon/ürün kapsamı bazında eczacı değerlendirmeli.
- **Yayın yok:** `registeredPacks=[]`, `release-lock.json`, `autoCheck` ve onay kayıtları korunur.

## Çalışma hedefi
1. Yukarıdaki kaynağa bağlı inceleme matrisini kart/iddia bazında tamamla; ciddi uyuşmazlıkları sadece taslakta düzelt.
2. Özellikle NIH ODS'nin yeni incelemesini kaynak listesine **taslak bibliyografya olarak** ekleme ve `claimRefs` içeriğine gerçekten destek verdiği ölçüde bağlama seçeneklerini değerlendir. Kesin onay veya alıntı üretme.
3. İlk dört kısa kartı tekrarsız ve günlük hayata yönelik tut. Sonraki kartların/senaryoların yalnızca somut hayata faydası varsa müfredata girmesi kuralını koru.
4. Türkiye'de ilk gerçek ürünün adını ve resmî kaydını ürün sahibinin seçimiyle belirlemek ayrı adım. Sayısal doz ve tedavi tavsiyesi otomatik yayınlanmaz.

## Claude ön incelemesi (2026-12-17) — bağımsız onay DEĞİLDİR
- **Kaynak erişimi:** Claude bu turda NIH ODS sayfasına erişemedi (HTTP 403). emc, MedlinePlus ve GGBS sayfalarını **kendisi açmadı**. Yukarıdaki "ChatGPT inceledi" ifadeleri bu nedenle **dış kaynak inceleme adayıdır**; Claude tarafından doğrulanmış değildir. Alıntı üretilmedi.
- **NIH ODS taslak kaynak olarak EKLENMEDİ:** Gerçek künye/bölüm konumu güvenilir biçimde sınanamadı. İnsan eliyle okunup künye ve konum doğrulandıktan sonra eklenmeli.
- **`reviewedAt` (güncellendi):** Şema artık `status:'taslak'` içerikte alanı isteğe bağlı kabul eder (`validate.ts`); `onaylı` ve `demo` içerikte hâlâ zorunludur, onaylıda `review.on` ile aynı olmalıdır (`approvedItemProblems`). Taslak magnezyum JSON'undan `2026-12-16` değerleri **kaldırıldı**; 2026-12-16 yalnızca kaynakların `accessedAt` tarihidir. `contentHash`/`coreHash` bu alanı zaten kapsamadığı için mevcut onaylı içeriğin özetleri ve release-lock değişmedi. Alan, gerçek eczacı onayı verildiği gün `review.on` ile birlikte doldurulur. Testler: `draft-reviewed-at.test.ts`.
- **T3 daraltıldı:** Gebelik/emzirme (mgt-c-004) T3'ten çıkarıldı; T3 yalnızca böbrek hastalığı → yönlendirme. mgt-c-004 şu an hiçbir kartta kullanılmıyor; eczacı kapsam kararına kadar bekler.
- **mgt-c-005:** Kaynağa dayanan klinik iddia değil, **editoryal ürün bağlamı uyarısı**dır; `certaintyRationale` ve D1 `source` metni bunu açıkça yazar.
- **Yayın öncesi engeller:** (1) NIH ODS'nin insan okuması; (2) Türkiye'de seçilmiş ürünün resmî etiket/KÜB-KT'si ve birlikte kullanılan ilaç KÜB'ü; (3) `certainty` ve yönlendirme eşiklerinin eczacı kararı; (4) `sourceReviews` ve `review` kayıtları (eczacı); (5) release-lock/registeredPacks yalnızca insan onayıyla.
