# Stage 2A-3A — Şema kararları ve kullanıcıdan beklenen seçimler

Bu not, kodda **uygulanan** geriye uyumlu değişiklikleri ve **kullanıcı kararı bekleyen** noktaları ayırır. `schemaVersion` 1 kalır, `release-lock.json` ve mevcut onay hash'leri değişmez, `registeredPacks=[]` korunur.

## Uygulananlar

| Konu | Değişiklik | Eski içeriğe etkisi |
|---|---|---|
| Seçenek bazlı dayanak | `CaseOption.claimIds?` (kararın `claimIds` alt kümesi) | Alan yoksa hiçbir şey değişmez; eski özetler testle kilitli |
| Seçenek kuralı | Bir kararda herhangi bir seçenek eşlenmişse her `uygunDegil` seçeneğin **kendi** iddiası güçlü olmalı | Yalnızca eşleme kullanan içeriğe uygulanır |
| Hash kapsamı | Eşleme **onay özetine** (`contentHash`) girer; **çekirdeğe** (`coreHash`, öğrenme kimliği) girmez | Eşleme eklemek onayı düşürür, ilerleme kimliğini değiştirmez |
| Kaynak incelemesi | `ContentPack.sourceReviews?` (ayrı kayıt, `reviewedHash` = künye + bağlı konum/alıntı) | Hiçbir iddia/kart/kilit özetine girmez; model çıktısında reddedilir |
| Kaynak türleri | `sistematik-derleme`, `meta-analiz` | Yeni değerler; mevcut türler/özetler aynı. Birincil kaynak sayılmaz |
| Pilot kapısı | `pilotReadiness(pack)` (`pilot-readiness.ts`), **opt-in** | Mevcut doğrulayıcılar/yayın kapısı değişmez |

## Sınırlar (dürüst durum)

- `option.claimIds` üst veridir. İddianın o seçeneği **gerçekten desteklediğini** araç bilemez; eczacı incelemesi gerekir.
- Eşleme **zorunlu değildir** (geriye uyum). Hiç eşleme yazılmayan kararda eski sınır sürer: karardaki herhangi bir güçlü iddia yeterli sayılır. Bunu kapatan şey pilot kapısıdır (aşağıdaki karar 1).
- `sourceReviews` kaydının gerçek bir insandan geldiği araçla kanıtlanamaz; yalnızca model çıktısında reddedilir ve eczacı onayıyla karıştırılmaz. Kaynağa ağdan erişilmez, alıntı eşleşmesi doğrulanmaz.
- Kaynak türü (`meta-analiz`, `sistematik-derleme`) kanıt kalitesi garantisi değildir.

## Kullanıcı kararları

### Karar 1 — Pilot kuralları nasıl zorunlu olsun?
- **A (önerilen): Opt-in kapı.** `pilotReadiness` yalnızca pilot paketi için çağrılır; `schemaVersion` 1. Eski içerik ve kilit etkilenmez. Eksik: kural CI'da kendiliğinden çalışmaz, ilk pilot PR'ında bir testle bağlanmalı.
- **B: `schemaVersion: 2`.** Zorunlu alanlar şemanın parçası olur, yanlışlıkla atlanamaz. Maliyet: tüm yükleyici/doğrulayıcı/lab/derleme yolları ve eski paketlerin göçü; hash sürümü kararı. Ayrı, büyük bir PR gerektirir.

### Karar 2 — Seçenek eşlemesi `uygunDegil` için ne zaman zorunlu?
- **A (önerilen): Yalnızca pilot kapısında zorunlu**, çekirdek doğrulayıcıda kısmi eşlemede zorunlu (şu anki durum).
- **B:** Tüm yeni `onaylı` içerikte zorunlu. Eski onaylı içerik (varsa) yeniden onay gerektirir; şu an onaylı gerçek içerik olmadığından maliyeti düşük ama bu bir ürün kararıdır.

### Karar 3 — Eşleme çekirdek hash'e girsin mi?
- **A (uygulanan): Hayır.** Eşleme dayanak üst verisidir; düzeltmek öğrenme kimliğini sıfırlamaz.
- **B:** Evet. Dayanak değişimi yeni kimlik gerektirir; mastery geçmişi yetim kalır. Yalnızca ilk yayından **önce** karar verilebilir, sonra değiştirmek kilidi kırar.

### Karar 4 — Kaynak incelemesinde kişi ayrımı
- **A (uygulanan):** Kayıt ayrıdır; inceleyen ile iddia onaylayan aynı kişi olabilir (tek kullanıcılı proje).
- **B:** Farklı kişi şartı. Tek eczacı varken uygulanamaz; bağımsız ikinci inceleyen gerekir.

### Karar 5 — Doz `basis: 'uygulanmaz'`
- Şu an pilot kapısında yalnızca **uyarı**. Magnezyum tuz bileşiklerinde ayrım kritik olduğundan pilot için **hata** yapılabilir (öneri). Onayınızı bekliyor.
