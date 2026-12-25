# Pharmind Lab — fiziksel cihaz provası ve kapalı beta
Durum: 25.12.2026. PR #22 taslak, merge/yayın yok. Önceki başlıkta 43/43 test paketi, 1002/1002 test, typecheck, lint, dört Expo web derlemesi ve yayın izolasyonu geçti (f047b63). Fiziksel iOS/Android denetimi henüz yapılmadı.

## 1. Kendi telefonlarımız: Expo Go
- Güncel Expo Go'yu App Store / Google Play'den yükle. Bu ayrı beta dalı Expo SDK 58 kullanır; Expo Go'nun kurulu sürümü bu SDK'yı desteklemeli.
- Bilgisayarda Git, Expo SDK ile uyumlu Node.js/npm, özel GitHub reposuna erişim gerekir. Var olan çalışma kopyasında aşağıdaki gibi ilerle. Çalışma ağacında kaydedilmemiş değişiklik varsa önce koru; zorla dal değiştirme/kod silme yok.
```sh
git fetch origin
git switch stage2/sdk58-device-beta
git pull --ff-only origin stage2/sdk58-device-beta
cd app
npm ci
npx expo login
node scripts/start-lab.mjs
```
İlk kez klon: `git clone --branch stage2/sdk58-device-beta https://github.com/sacanan/Pharmind.git` ve `cd Pharmind/app`; sonra npm ci ile devam et.
- Telefon ve bilgisayar aynı Wi-Fi'da. iPhone'da Expo Go ile terminalde aynı Expo hesabına giriş yap; kamerayla QR, Android'de Expo Go QR okuyucusu. Sunucunun çalışması gerekir.
- Varsayılan Expo QR ana rotayı açabilir. İzole Lab'ı doğrudan açmak için terminalin verdiği exp:// adresinin sonuna /--/lab ekle. Örnek (gerçek adres değildir): `exp://192.168.1.20:8081/--/lab`. Bu bağlantıyı telefona gönderip aç. Böylece gerçek ana sayfadan başlamadan Lab rotası açılır. Masaüstü QR kök rotasını gösteriyorsa onu Lab testi olarak sayma.
- LAN bağlantısı olmazsa Ctrl+C ile durdur; `node scripts/start-lab.mjs --tunnel` dene. Tünel internet üzerinden geliştirme sunucusuna erişim sağlar; özel içeriği/URL'yi başkalarıyla paylaşma.
- Expo Go uyumsuzluğu veya native hatada SDK'yı rastgele düşürme; uygun development build değerlendir. Expo Go kurulabilir beta paketinin yerini tutmaz.
- Durdurmak için Ctrl+C. Komut yalnızca çocuk süreçte Lab bayrağını açar, her başlatmada önbelleği temizler ve üretim iznini etkinleştirmez.

## 2. İlk cihaz denetimi (her iki platformda)
| Kontrol | Beklenti |
|---|---|
| Soğuk açılış, çentik/safe area, font | Lab menüsü görünür, metin kesilmez |
| Magnezyum mini oyunları | 5 etkinlik, sonuç, tekrar, Lab'a dönüş |
| Kutuyu Çevir | 3 tur, doğru/yanlış cevap, sonuç |
| Ürün Düellosu | 5 düello, açıklama ve çıkış |
| Dermokozmetik Akademisi | 7 etkinlik, cilt seçimi, rutin |
| Bonus Bilgiler | 7 bilgi, kaynak alanı, yarışma zorunluluğu yok |
| Eczane Tezgâhı | 3 vaka, karar ve geribildirim |
| Satış Akademisi | 4 görüşme, uygun olmayan ek satıştan kaçınma |
| Her modülden dön/reopen | Modül durumu sıfırlanır; Lab kapanınca yeniden açılabilir |
| Erişilebilirlik | VoiceOver/TalkBack, font büyütme, dokunma, kaydırma, Android geri hareketi |
| Uygulama arka planı / yeniden açılış | Çökme yok; mevcut prototipin ilerleme kaydetmemesi beklenir |
| Geribildirim | Ne işe yaradı? Nerede zorlandı? Eczanede uygulanabilir mi? |

Rapor: cihaz/model, işletim sistemi, commit SHA, modül, adımlar, beklenen/görülen, önem (bloklayıcı / ciddi / küçük), ekran görüntüsü. Hasta verisi, reçete, gerçek hasta kimliği veya firma bilgisi ekleme.

## 3. Kapalı beta (10–20 gönüllü, ayrı paket)
Önce iki fiziksel telefon provası ve içerik incelemesi. Daha sonra bağımsız test uygulaması için ayrı beta kimlikleri, Expo/EAS projesi ve dağıtım profilleri; üretim koruması ve taslak içerik uyarıları korunur. Şu an eas.json, EAS proje kimliği, iOS bundle ID ve Android package yok; bunları hesap sahibinin onayıyla seç.
- Android: EAS internal APK; davet bağlantısının erişimini sınırla. İleri aşama Google Play kapalı test. 
- iOS: sınırlı kişilere TestFlight (Apple Developer Program / App Store Connect; dış katılımcı ilk build incelemesi gerekir) veya cihaz kayıtlı ad hoc. 
- EAS/Apple oturum açma ve imzalama kullanıcı hesabıyla yapılır; parola veya sertifika sohbetten istenmez. Ücretli hesap/dağıtım veya gerçek mağaza yayını onaysız başlatılmaz.
- Amaç: güven, öğrenme ve sahada yararlı olma; satış değil, doğru satış; uygun olmayan kombinasyonlarda satış önermemek. Test içeriği doğrulanmadan klinik karar vermek için kullanılmamalıdır.
- Önerilen çevrim: 2 kişisel cihaz → 5 yakın meslektaş → 10–20 kapalı beta. Her turda bulgular, düzeltme, tekrar test ve içerik onayı. Bu aşamada kullanıcı verisi toplama sistemi kurulmadı.

Kaynaklar: https://docs.expo.dev/get-started/start-developing/ | https://docs.expo.dev/linking/into-your-app/ | https://docs.expo.dev/build/internal-distribution/ | https://developer.apple.com/testflight/
