# Stage 2A-2 — Deterministik kaynak denetimi ve eczacı inceleme çıktısı

## Neyi çözüyoruz?
2A-1'de bilimsel kesinlik, doz, öğrenme hedefi için alanlar ve testler eklendi. 2A-2'de içerik hazırlanırken **bir iddia hangi kaynakta, nerede, hangi sınırlamayla destekleniyor** sorusuna izlenebilir cevap üretilmeli. Araç, bilimsel doğruluğa kendi başına hükmetmez. İnsan onayı olmadan hiçbir içerik `onaylı` olmaz.

## Geliştirme sınırları
- Kaynak URL, tür, konum/locator, erişim tarihi, kısa alıntı, iddia/kart/karar bağı ve 2A-1 `certainty` / `dose` / `learningObjective` alanlarını deterministik denetle.
- Harici kaynaklara ağ isteği yapamıyorsa **başarılıymış gibi davranma**. Kaynak adresi erişilebilirliği veya alıntının birebir doğruluğu doğrulanmadıysa bunu ayrı `doğrulanmadı` durumunda raporla. Metin eşleşmesi olsa bile bilimsel yeterlik otomatik onay değildir.
- Eczacı için okunabilir bir **statik inceleme raporu** oluştur: her iddia, kaynak bağlantısı, alıntı, konum, kesinlik gerekçesi, risk, ilişkili oyun/kart ve sorunların açık listesi. Tercihen mevcut proje araçlarıyla JSON + HTML veya Markdown. XSS'e karşı metinleri kaçışla yaz; rapor otomatik olarak onay imzası üretmesin.
- Üç ayrı durum ayrımını koru: (1) şekil/kaynak kaydı uygun, (2) kaynak metni eşleşmesi bağımsız doğrulandı/doğrulanmadı, (3) eczacı bilimsel onayı verilmiş/verilmemiş.
- `release-lock.json` ve mevcut onay hash'lerini değiştirme; gerçek magnezyum paketi yayımlama, mevcut `registeredPacks = []` kalsın. `Progress`, UI, storage, `CLAUDE.md` ve workflow dosyaları değişmesin; yeni bağımlılık ekleme.
- Onay akışında GitHub PR Review `Approve` işlemini tek başına bilimsel onay sayma; insanın ayrı içerik onay kaydı önemli.
- Hata/uyarılar, tek tek kaynağa ve iddiaya ulaşabilsin; sentetik geçerli/geçersiz paket testleri eklensin. Testler kaynak kontrolünün sınırlarını da kanıtlasın.
- Henüz kapsam dışı: ücretli kaynak lisansları, canlı web scraping, dış kaynakların telifli içeriğini depoya kopyalama, gerçek klinik iddiaların AI tarafından onaylanması, mobil uygulamada içerik editörü.

## Teslim ve onay
- CLI veya tekrar üretilebilir script, anlaşılır inceleme çıktısı ve Türkçe kullanım dokümanı.
- TypeScript, ESLint, Jest, `quality`, `compare-lock`, `lab-build` yeşil.
- Sonraki aşama 2A-3 ilk magnezyum pilotu. Eczacı onayı/ içerik yayını ve PR merge **kullanıcının açık kararına** bağlı.
