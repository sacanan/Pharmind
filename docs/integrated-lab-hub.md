# Bütünleşik Lab giriş ekranı — 25.12.2026

## Kapsam ve dayanak
Beta 1 Paket B'nin gezinme dilimi; PR #21'in üstüne kurulu. PR #15–21 açık taslak, her birinin web-build ve release-lock kontrolleri 25.12.2026 tarihinde başarılı. Başlangıç dalı main'den 55 commit ileri, 0 geri; 43 değişmiş dosya (taslak içerik ve doğrulama, prototip ve belgeler). PR #15'in 10 tartışma kaydı incelendi; #16–21 tartışma kaydı yok. Inline review thread bağlantısı araç argüman hatası verdi, bağımsız inceleme tamamlandı diye kabul edilmemeli. PR #15–21 birbirine bağlı; hiçbir merge veya retarget yapılmadı.

## Uygulama
Oyna (mini oyunlar, Kutuyu Çevir, Ürün Düellosu), Keşfet (Dermokozmetik, Bonus Bilgiler), Ustalaş (Eczane Tezgâhı, Satış Akademisi). Mevcut Lab'a özel navigasyon kataloğu. 1000 px ve üzeri 3 sütun, altında tek sütun. Mevcut tipografi/renkler; yeni tema veya bağımlılık yok. Mini oyunlar ayrı girişte kaynak bilgisiyle korunur, çıkışta ana Lab ekranına dönülür, tüm modüllerden yeniden başlanabilir. Yalnız Lab kapatma eylemi kapalı ekrana götürür. Bonus Bilgiler serbest okuma; XP, mastery, FSRS, kullanıcı verisi, yayın içeriği ve release-lock değişmedi.

## Test kanıtı ve sınırlar
- Yerel React Native Web/esbuild + Playwright: 320×568, 390×844, 1280×800. Yedi giriş/çıkış, tüm beş mini oyun etkinliği, bir hatalı eşleştirme, yeniden açılış, klavyeden Tab/Enter, mobil dokunma, yatay taşma ve en az 44px dokunma hedefi; localStorage boş, JS hatası yok. İlk testte seçeneklere harfli erişilebilir adla ulaşılması gerektiği görüldü; test düzeltildi ve tekrar geçti.
- Altı modül için önceki tarayıcı regresyonları yeni giriş adlarıyla tekrar geçti: kutu, tezgâh, düello, dermokozmetik, bonus, satış. Görseller 320/390/1280 boyutlarında yerelde incelendi. Native cihaz ve gerçek ekran okuyucu testi yapılmadı.
- Katalog birim testleri eklendi. Mevcut Kutuyu Çevir testinde erişilebilir adlar güncellendi, testte yedi modülün varlığı da denetleniyor. verify-lab-build.mjs yalnız yeni görünür giriş işaretçisini de arayacak şekilde güncellendi; eski sızıntı işaretleri korunuyor. Workflow dosyaları ve release-lock değişmedi.
- Yerel çalışma düzeneği tam Expo reposu değil; tam npm test, typecheck, lint ve dört açık/kapalı export/izolasyon derlemesi GitHub CI üzerinden doğrulanacak. Burada bunların geçtiği iddia edilmez.

## Sonraki karar
İçerik onayı ve 10–20 kişilik kapalı beta için önce PR zincirinin bağımsız incelemesi, gerçek Expo/cihaz testleri ve tasarım geri bildirimi. Gerçek içerik, kayıt sistemi ve üretim navigasyonuna geçiş ayrı aşamadır. TEBRP entegrasyonu, Claude ayrı oturumu ve sponsor/ödül sistemleri bu dilimde başlatılmadı.
