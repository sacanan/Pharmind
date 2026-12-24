# Pharmind — Beta 1 / çalışma paketi
24.12.2026 · Önerilen faz planı; önceki bağlayıcı ürün kararları ve v1-spec değişmez. 
Başlangıç: PR #15–20, tümü açık taslak; her PR'ın iki CI akışı (web-build, release-lock) 24.12.2026 tarihinde başarılı. Bu PR'lar birbirlerine bağlıdır; hiçbiri otomatik birleştirilmez.

## Hedef
Öğrenci, yeni mezun ve yardımcı eczacı için günlük 5 dakikada pratik yarar. Bilgi → ürün karşılaştırma → eczane iletişimi → gönüllü derinleşme. Ticari hedef doğru satışa bağlı güven ve gereksiz ürün önermemektir; satılan kutu adedi başarı ölçüsü değildir.

## Paket A — Satış Akademisi / Lab (bu dal)
4 özgün kurgusal konuşma, 2 karar/görüşme: ihtiyaç analizi, fiyat/değer, uygun tamamlayıcı öneri, kanıt odaklı iletişim. Her adımda doğru/yanlış geribildirim ve isteğe bağlı kaynak; sonda beceri özeti. İkinci konuşma sabit alıştırmadır, ilk yanıtın gerçek bir danışan tepkisi simülasyonu değildir. Satış yapılmaması, kararın ertelenmesi de doğru seçenek olabilir. Gerçek ürün, tıbbi doz, marka veya ticari iddia yok. 
FIP/WHO Good Pharmacy Practice ve NICE NG197 ortak karar verme ilkeleri 24.12.2026 tarihinde incelendi. Her vaka bu ortak iletişim kaynaklarına dayanır; diyaloglar ve fiyatlar kurgusal, bilimsel ve editoryal onay bekliyor. Yalnız Lab, XP/FSRS/kalıcı kayıt ve yayın içeriği değişmez.

## Paket B — Bütünleşik beta gezinmesi (sonraki 6–8 saatlik Claude Code/Codex çalışma paketi önerisi)
Bu paketi kullanıcı inceleme/onay döngüsünde çalıştır. Saatler yalnızca tahmini iş kapsamı, kesintisiz çalışma garantisi değildir.
1. (60 dk) PR #15–21 zincirini güncel SHA, test, yorum ve review thread üzerinden denetle. Main ile farkları ve bağımlılıkları listele. Retarget/squash/merge yapma. İçerik/yayın bariyerlerini koru.
2. (120 dk) Sadece izole Lab için Oyna / Keşfet / Ustalaş gezinme prototipi. Her etkinlik ayrı giriş ve çıkış; mevcut modüller kaybolmasın. Bonus Bilgiler yarışmasız, Derinleş her zaman isteğe bağlı. Kullanıcının tercih ettiği mevcut klinik/hümanist tasarım; mobilde tek sütun, tablet/desktop için kontrollü grid. Tema değişikliği öneri olarak kalsın.
3. (120 dk) Farklı oyun mekaniklerini gerçek tarayıcıda oyna; tekrarlanan kullanım, yanlış cevap, tekrar, çıkış ve oturum izolasyonu. Gerekli düzeltmeleri küçük commitlerle ayrıştır. Satış becerilerini yanlış ek satış, abartılı iddia, düşük bütçeye saygı ve eksik bilgide durma üzerinden değerlendir. Yeni klinik içerik veya gerçek ürün ekleme.
4. (60 dk) Mobil erişilebilirlik (320/390/1280 genişlik, klavye, odak, dokunma, ekran okuyucu etiketleri); görsel önizleme ve sorun listesi.
5. (120 dk) npm test, typecheck, lint, export:lab, verify:lab-build, export:web; mevcut CI ve release-lock'a dokunma. Çalıştırılamayan testi açık yaz. Sonuçta yalnız draft PR, test kayıtları, ekran görüntüleri, açık sorunlar ve kalan iş listesi.

## Paket C — İçerik ve yayın öncesi
İlk kapsam magnezyum. Form, kullanım amacı, emilim ve etkileşim, kombinasyon kanıtı, elementel miktar, maliyet. Her iddia kaynak ve tarih taşımalı; kanıt yetersizse açıkça belirt, ürün etiketini klinik üstünlük olarak yorumlama. Klinik içerik onayı kullanıcı eczacıya aittir. ContentPack ve release-lock zinciri korunur. Gündüz/gece ve B6 dahil gerçek marka verisi için TEBRP sonraya bırakıldı. 
Beta için öncelik mevcut V1 kapsamıdır; dermokozmetik ve satış modülleri Lab kapsamında kalır, üretim kapsamı ayrıca onaylanır.

## Paket D — Kapalı beta ve sonrasına karar kapısı
10–20 eczacı/öğrenci; kişisel veri toplamadan veya ayrı izinle, kısa görüşmeler ve gözlem. Önerilen ölçümler: oturum tamamlanması, tekrar ziyaret, yanlış kararın düzelmesi, pratik yarar, içerik güveni. Gelir/ödül sistemi ayrı faz; temel eğitimin ücretsiz kalması hedefi. Sponsorlu içerik açıklanır, bilimsel sıralamayı veya editoryal kararı satın alamaz. Reklam ve kampanya mevzuatı kişisel veri/çıkar çatışması dahil ayrıca incelenir; bu pakette reklam veya ödeme entegrasyonu yok.

## Yetki sınırı ve teslim
Ajanlar mevcut riayet edilen kuralları okur; hiçbir merge, release, main değişikliği, ücretli servis, TEBRP erişimi veya klinik içerik onayı yetkilendirilmemiştir. Büyük şema, veri/ürün kararı, kullanıcı verisi veya ücret etkisi olan işlemler durdurulup onaya sunulur. Ara durum küçük commit ve testlerle kaydedilir; limit veya bağlantı kesilince son doğrulanmış committen devam edilir. Uzun çalışma için Claude Code ayrı oturumda bu belgeyle başlatılabilir; bu dal Claude'a henüz devredilmedi.
