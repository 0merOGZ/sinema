# Sinema Bilet v3 planı

Bu plan "Haftalık sinema vizyon listesi" sohbetinde onaylandı. Her maddenin yanındaki harf iş büyüklüğünü gösterir: (K) küçük, (O) orta, (B) büyük.
~~Üstü çizili~~ maddeler kullanıcının isteğiyle plandan çıkarıldı.

## A. Taşınabilirlik ve veri güvenliği
1. **Her şey USB'de.** Bütün veriler exe'nin yanındaki `Data\` klasöründe durur ve AppData kullanılmaz. Bellek hangi sürücü harfiyle takılırsa takılsın çalışır. (O)
2. **Eski kayıtları aktarma.** İlk açılışta v2 kayıtları otomatik olarak `Data\` klasörüne taşınır. (K)
3. **Güvenli kayıt.** Program açılırken veri dosyasını kontrol eder; dosya bozuksa `.bak` dosyasından ya da son yedekten geri yükler. (O)
4. **İkinci yedek.** İsteğe bağlı ikinci bir konuma otomatik kopya alınır; gün sonunda da yedek alınır. (K)
5. **Masaüstüne Excel.** Bugün, Son 1 hafta, Son 1 ay veya Tümü seçilerek kayıtlar gerçek bir `.xlsx` dosyası olarak masaüstüne kaydedilir. (K)
6. **Tek gişe kilidi.** Aynı bellek iki bilgisayarda aynı anda açılırsa program uyarır. (K)
7. **Kapanış uyarısı.** Program kapanırken "belleği güvenle çıkarabilirsiniz" der. (K)

## B. Ekran
8. Program otomatik tam ekran açılır. (K)
9. Üst sekmeler ekrana sığacak şekilde küçülür; ekran darsa kaydırılabilir. (K)

## C. Fiyat ve tarife
10. **Tarife yönetimi.** Tarife eklenir, silinir, adı değiştirilir; her bilet türünün fiyatı ayrı girilir. (O)
11. **Günlere tarife.** Haftanın her gününe bir tarife atanır. (K)
12. **Bilet türleri.** Türlerin adı değiştirilebilir, yeni tür eklenebilir. (O)
13. **İleri tarihli fiyat.** Bir fiyat değişikliği önceden ayarlanabilir. (O)
14. **Geçmiş fiyatlar sabit.** Her satışa o anki birim fiyat yazılır; fiyat değişikliklerinin geçmişi tutulur. (K)

## D. Film, seans ve mola
15. **Film bilgisi.** Filme süre ve yaş sınırı eklenir; fişte "Film Adı (120 dk)" yazar. (K)
16. **Seansa bağlı film.** Film salona değil seansa bağlanır. (O)
17. **Mola ayarları.** Mola var/yok, süresi (10/15/20 dk), bilette gösterilip gösterilmeyeceği ve "şu saatten sonraki seanslarda mola yok" eşiği ayarlanır. (K)
18. **Fiş düzeni.** Film adı en fazla 2 satır olur, fiş yüksekliği içeriğe göre uzar, mola notu hiç kaybolmaz. (K)
19. **Vizyon listesi yapıştırma.** Haftalık vizyon listesi yapıştırılınca filmler, süreler ve seanslar otomatik dolar. (O)
20. **Gece yarısı.** İş günü sabah 04:00'te değişir. (K)

## E. Salon tasarımı
21. **Salon yönetimi.** Salon eklenir, silinir, adı ve numarası değiştirilir. (O)
22. **Salon sihirbazı.** Sıra sayısı ve adları, koltuk sayısı ve numaralandırma yönü, merdiven tarafı ve sıra arası boşluklar seçilir; perde otomatik yerleşir. 50 ile 300 koltuk arası salonlar yapılabilir. (B)
23. **Izgara düzenleyici.** Koltuğa dokunarak koridor, kapalı, engelli veya VIP işaretlenir. Bu, sürükle-bırak düzenleyici yerine seçildi. (B)
24. **Mevcut salonlar korunur.** Bugünkü 5 salon hazır şablon olarak kalır. (K)

## F. Bilet şablonu ve yazdırma
25. **Sessiz yazdırma.** Windows penceresi açılmadan seçili yazıcıya basılır; her ekranda ayrıca "Yazıcı seç" seçeneği vardır. (K)
26. **Fiş genişliği.** 5, 7 veya 9 cm seçilir (varsayılan 7 cm). (O)
27. **Şablon ayarları.** Logo, yazı büyüklüğü, üst/alt boşluk, hoş geldiniz ve alt bilgi metinleri ayarlanır. (O)
28. **Önizleme.** Fiş gerçek boyutuyla önizlenir. (K)
29. **Yazıcı testi.** Tek tuşla test fişi basılır. (K)

## G. Marka ve şablon
30. **Ad ve logo.** Uygulama adı, sinema adı, şube ve logo (PNG, önerilen 600×200 piksel) Ayarlar'dan değiştirilir. (K)
31. **İlk kurulum sihirbazı.** Program böylece başka sinemalara da kurulabilir. (O)

## H. Davetiye
32. 6 ay son kullanım seçeneği. (K)
33. QR veya barkod basımı; USB okuyucuyla okutulabilir. (O)
34. Kullanım geçmişi: hangi gün, salon, seans ve koltukta kullanıldığı. (K)
35. Kısmi kullanım. (O)
36. Kullanım kısıtı: gün veya salon. (O)
37. Kodsuz arama: isim veya telefonla. (K)

## I. Kasa, personel, güvenlik ve diğerleri
38. ~~Ödeme türü (nakit/kart) ve gün sonu kasa raporu~~ (çıkarıldı)
39. ~~Personel girişi (PIN)~~ (çıkarıldı)
40. ~~Yönetici modu (şifre)~~ (çıkarıldı)
41. **İşlem geçmişi.** Silme yerine "iade" kaydı oluşur. Şifresiz olarak kaldı. (O)
42. Son fişi tekrar yazdır düğmesi. (K)
43. Doluluk göstergesi. (K)
44. **Anons otomasyonu** ayrı bir sekme olarak eklenir. (O)
45. Haftalık görev listesi: seans programından tek sayfalık A4. (K)

## J. Görev listesi (sonradan eklendi)
46. **Personel listesi.** Ad ve grup (Full-time / Part-time; grup adları düzenlenebilir).
47. **Görev tanımı.** Ad, açıklama, sıklık (her gün / belirli günler / haftada 1 / 2 haftada 1 / ayda 1), kaç kişilik iş olduğu ve sorumlular.
48. **Liste oluşturma.** Başlangıç tarihi ve süre (1 hafta / 2 hafta / 1 ay) seçilir. Görevler adil rotasyonla dağıtılır, günlük yük dengelenir, yeni liste öncekinin kaldığı yerden devam eder.
49. **Elle düzeltme.** Bir göreve dokunup kişisi değiştirilebilir; kişi başına görev sayısını gösteren bir adalet özeti vardır.
50. **Çıktı.** Tik kutulu A4 yatay, masaüstüne Excel ve kişi bazlı görünüm.
51. **İzin günleri.** Kişi izinliyse o günkü görev sıradaki kişiye geçer.

## Bilinçli olarak yapılmayanlar
- **SQLite:** Ek bileşen gerektirdiği ve USB'de taşınabilirliği zorlaştırdığı için kullanılmadı. Tek gişe için JSON, güvenli kayıt ve yedekler yeterli.
- **Sürükle-bırak salon editörü:** Dokunmatik ekranda ızgara düzenleyici daha hızlı ve hatasız olduğu için onun yerine kullanıldı.

## Fazlar
1. **Faz 1:** Taşınabilir yapı ve hızlı kazanımlar (A, B, 25, 32)
2. **Faz 2:** Fiyat, film, fiş ve marka (C, D, F, G)
3. **Faz 3:** Salon tasarımı (E)
4. **Faz 4:** Davetiye, işlem geçmişi, anons ve görev listesi (H, 41–45, J)
