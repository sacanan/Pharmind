# Kaynak denetimi ve eczacı inceleme raporu (Stage 2A-2)

Bu araç bir içerik paketindeki her bilimsel iddiayı, dayandığı kaynakla birlikte **eczacının okuyabileceği statik bir rapora** döker. Amaç eczacının işini kolaylaştırmaktır; **bilimsel doğruluğa hükmetmez ve onay vermez.**

## Çalıştırma

```
cd app
npm run audit:sources -- src/core/testing/pack-magnezyum-sentetik.json --out audit-out
```

- `--format json|html|both` (varsayılan `both`), `--quiet` (konsol özeti yok).
- Çıktı: `<paket-kimliği>.audit.json` (makine okunur) ve `<paket-kimliği>.audit.html` (eczacı için). HTML tek dosyadır, betik içermez, dış kaynak yüklemez (CSP `default-src 'none'`); tarayıcıda dosyayı açmak yeterlidir.
- Çıkış kodu: `0` rapor üretildi ve **hata yok**; `1` hata var (rapor yine yazılır) veya paket okunamadı; `2` kullanım hatası. Uyarılar çıkış kodunu değiştirmez.
- Aynı paket her zaman aynı baytları üretir: ağ yok, saat yok, rastgelelik yok. Rapordaki `contentFingerprint` kriptografik değildir; yalnızca "bu rapor hangi içerikten üretildi" içindir.
- Yeni bağımlılık yoktur; Node 22.18+ gerekir (yerleşik TypeScript soyma + `module.registerHooks`).

## Raporda ne var?

Her iddia için: kimlik, tür, metin, risk/şiddet, kanıt düzeyi, **kesinlik (`certainty`) ve gerekçesi**, eylem, yapılandırılmış **doz**, kayıtlı `autoCheck`, kaynaklar (kimlik, başlık, yayıncı, tür, yıl, **adres**, **erişim tarihi**, **konum**, **alıntı**), iddiaya bağlı kart/kararlar ve onların **öğrenme hedefi**, ve o iddiaya/kaynağa ait **sorun listesi**. Ayrıca kart/karar bölümü (`uygunDegil` seçenekleri dahil) ve kaynak bölümü vardır. Bilgi yoksa boş bırakılmaz: **"belirtilmemiş"** diye açıkça yazılır.

## Üç ayrı durum

| # | Durum | Anlamı | Araç ne yapar |
|---|-------|--------|---------------|
| 1 | Kayıt | Alanlar ve kaynak bağlantıları biçimsel olarak uygun mu | Denetler (`uygun` / `sorunlu`) |
| 2 | Kaynak metni eşleşmesi | Adres erişilebilir mi, alıntı kaynakta birebir var mı, iddiayı destekliyor mu | **Yapamaz.** Her zaman `DOĞRULANMADI` |
| 3 | Eczacı bilimsel onayı | İnsanın ayrı onay kaydı var mı, içerik değişti mi | Yalnızca kaydın varlığını/özetini raporlar; kaydın gerçek bir insandan geldiğini doğrulayamaz |

"Kayıt uygun" bilimsel doğruluk demek değildir. Paketteki `autoCheck: kaynak-eslesti` yazılı bir iddiadır; rapor onu doğrulamaz. **GitHub PR "Approve" bilimsel onay sayılmaz.**

## Denetlenenler (deterministik)

Kaynak kaydı yok/bağlantısız iddia; adres yok/geçersiz/`http`; erişim tarihi, konum, alıntı yok; çok uzun alıntı (>400 karakter) ve alıntının iddia metniyle aynı olması; kanıt düzeyi ile kaynak türü uyumsuzluğu; yüksek riskte birincil kaynak yokluğu ve tek kaynak; `certainty`/`dose`/`learningObjective` eksikliği; sınırlı/çelişkili kesinlikte kesin dil (sözcük taraması, **yalnızca uyarı**); `uygunDegil` seçeneğinin dayanağı; kullanılmayan iddia/kaynak. Mevcut `validatePack`, `validateApprovals` ve `packWarnings` çıktıları da ilgili iddiaya/kaynağa dağıtılarak gösterilir.

## Sınırlar

- Alıntının doğruluğu, kaynağın erişilebilirliği, metindeki dozun `dose` ile tutarlılığı ve bilimsel yeterlik denetlenmez; eczacı kaynağı kendisi açıp kontrol eder.
- `uygunDegil` seçeneğinin hangi iddiaya dayandığı şemada yoktur (karar düzeyi); rapor bunu açıkça belirtir.
- Sözcük taraması yanlış alarm verebilir ve kesin dili kaçırabilir.
- Canlı web scraping, kaynak metni kopyalama, gerçek klinik içerik ve eczacı kaydı üretme kapsam dışıdır.
