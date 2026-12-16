# Stage 2A-3B — Magnezyum: günlük hayata dönük, kısa ve katmanlı eğitim pilotu

## Ürün sahibinin yeni bağlayıcı kararı
**Kullanıcıyı gereksiz teknik ayrıntılarla boğma.** Giriş deneyimi eczanede ve gündelik hayatta işe yarayan, kısa ve karar odaklı öğrenme olmalı. İsteyen kullanıcı daha fazla ayrıntı için **Derinleş** bölümüne geçebilmeli. İki seviye aynı bilgiyi yalnızca daha uzun metinle tekrar etmemeli.

## Hedef kitle ve içerik kapsamı
- Öncelik: eczacılar ve eczacılık öğrenenler; yetişkin danışanların eczanedeki günlük durumlarına uygulanabilir bilgi.
- **Temel**: kullanıcı bir durumda neyi sormalı, hangi etikete bakmalı, güvenlik bakımından neye dikkat etmeli, ne zaman yönlendirmeli? Bir kart = tek pratik kazanım. Kısa, anlaşılır ve gündelik Türkçe. Ezbere biyokimya, uzun farmakokinetik ayrıntılar, istisna yığınları ve saltsız doz ezberi yok.
- **Derinleş**: gerek duyan kullanıcı için kaynak/kanıt değerlendirmesi, tuz–elementel ayrıntı, iddia sınırları, etkileşim gerekçeleri, formülasyon karşılaştırmaları, özel popülasyonlar; her kartta yine açık bir karar veya öğrenme amacı.
- Sunum: temelde 2–3 cümleyi aşmayan mümkünse kısa geri bildirim/açıklama; detay gerektiğinde Derinleş kartına/konusuna doğal geçiş için tasarım notu. Mevcut UI'yi bu PR'da değiştirme.
- Örnek durumlar **içerik doğrulanıp onaylandıktan sonra**: “Magnezyum alırken etikette neye bakarım?”, “İlaç kullanıyorum, birlikte alabilir miyim?”, “Mide-bağırsak yakınması olursa ne yapmalıyım?”, “Ne zaman eczacı/hekime danışmalıyım?”, “Her magnezyum formu aynı mı?”.
- **Günlük hayatta kullanılması düşük olan bir bilgi**, güvenlik veya yaygın yanlış anlamayı düzeltmiyorsa Temel'e girmez; nadir/teorik ayrıntı Derinleş'e veya kapsam dışına gider.

## Pilotun boyutu ve iki katman
- Küçük pilot: 6 kadar kavram, 12–14 kadar bilimsel iddia, 10 kadar KNOW kartı, 2 kısa THINK vakası, yaklaşık 5–6 güçlü kaynak **bir üst sınır/hedef; doldurmak için soru üretme**.
- İlk Temel oturumda birkaç dakikalık, eczane tezgâhından/hayatından alınan mikro senaryolar. Derinleş isteğe bağlı ve her an erişilebilir, kilitli değil.
- Her kart için ayrı iç takip alanı: `practicalTakeaway` / kullanıcıya fayda / hangi günlük karar / neden Temel veya Derinleş? Şema değiştirmeden önce bunu editoryal plan/dokümanda tutabilirsin.
- Ezber yerine uygun mini oyun biçimlerini kullan; çoktan seçmeli soru bankasına dönüşme. Oyun formatları mevcut M1 prototipinin yapısıyla uyumlu olmalı.

## Bilimsel ve yayın güvenliği
- Önce 2A-3A `pilotReadiness` kapısı testle **ilk pilotun taslak paketine bağlanmalı**; hata varsa test düşmeli. Taslakların tümü `status: 'taslak'` olmalı. `registeredPacks=[]`; demo ve gerçek içerik birbirine karıştırılmamalı.
- Kaynak seçimini ve gerçek iddiaları güvenilir, güncel, birincil kaynaklarla denetle. İnternet erişimin yoksa URL, kaynak alıntısı, doz, etkileşim ve kesinlik derecesi hakkında **uydurma**; kaynak incelemesi gerektiren boşlukları `needs-verification` olarak açıkça raporla. `sourceReviews`, `autoCheck: kaynak-eslesti`, `review`, release-lock onayı otomatik üretilmez.
- Gerçek tıbbi içerik taslakları yazılabilir ama hiçbir şey 'onaylı' olmaz ve hiçbir kaynak doğrulanmış gibi işaretlenmez. Yüksek riskli klinik iddialarda eczacı kaynağı görmeden yazılan ifadeler kesin doğru olarak sunulmaz.
- `schemaVersion` 1 + opt-in pilot kapısı devam etsin. Magnezyumda tuz/elementel `dose.basis: uygulanmaz` riskini değerlendir ve ayrı tutarlı doğrulama kuralı öner; değiştirilirse sadece pilotta ve testli olmalı.
- `release-lock.json`, onay geçmişi, `Progress`, workflows ve uygulama içi yayın davranışı değişmez.

## Teslim
1. Ürün sahibine okunabilir **Temel vs Derinleş müfredat matrisi**, her kartın tek cümlelik pratik kazanımı ve formatı.
2. Bilimsel kaynaklar doğrulanmadıysa, kaynak seçim/inceleme listesi ve **uydurmasız güvenli taslak iskeleti**. Doğrulama mümkünse açık kaynaklandırılmış ve 'taslak' statüsünde içerik, ama insan onayı yok.
3. Küçük PR, sentetik ve yeni pilot doğrulama testleri, TypeScript/ESLint/Jest/CI başarılı.
4. PR özetinde 3 örnek **Temel kart** ve 1 örnek **Derinleş kartı** sade Türkçeyle göster; doğrulanmamış tıbbi bilgi içeren örnekleri yalnızca editoryal soru taslağı olarak sun.
5. Kullanıcıdan klinik popülasyon/kaynak tercihleri gibi gerçekten gerekli kararları kısa A/B seçenekleriyle iste, ancak geri kalanını sorusuz hazırla.
6. Ana dala otomatik merge yok; eczacı bilimsel onayı kesinlikle taklit edilmeyecek.
