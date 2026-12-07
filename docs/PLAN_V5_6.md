# v5.6 planı: Görsel kalite, yerleşimler ve paylaşım programı

Durum: uygulanıyor (v5.5.2 yayımlandıktan sonra). v5.5.2 (ödeme tipi) ile çakışan madde yok: v5.5.2 satış / kayıt / kapanış dosyalarına, v5.6 Ekran, Sosyal, Tabela, Vizyon ve Bugün'e dokunur.

Kaynaklar:
1. Önceki v5.6 planı (paylaşım programı, Reels, etkinlik arşivi, otomatik Yakında, kayıtlı tasarımlar, Bakanlık işaretleri her yerde, büyük yazılı hikâye).
2. Kullanıcının ilettiği tasarım incelemesi: Ekran, Sosyal medya ve Tabela için görsel kalite, yerleşim ve kullanım önerileri.

Genel kurallar:
- Otomatik paylaşım yok. Sosyal medya hesabı bağlanmaz.
- **Yazı tipleri indirilmez ve programa gömülmez**: incelemedeki Oswald / Inter / Playfair önerisi yerine Windows 10 ve 11'de hazır bulunan yazı tipleriyle üç "yazı karakteri" seti kurulur (Bahnschrift dar ve kalın, Segoe UI, Georgia / Cambria). Böylece lisans dosyası ve indirme gerekmez, her bilgisayarda aynı görünür.
- Eski kayıtlar bozulmaz: yeni ayarların hepsinin varsayılanı vardır. Eski tabelalar "Klasik" görünümde kalır, eski ekran ayarları aynı çıktıyı verir.

---

## A. Çizim kalitesi (Ekran ve Sosyal ortak motor)

1. **Bulanık arka plan:** "Sığdır" modunda 32×18 piksellik büyütme yerine tuvalin kendi bulanıklaştırması (`blur + saturate + brightness`); desteklenmezse eski yöntem.
2. **Yüzen afiş:** sığdırılan afiş kenarlarda boşluk bırakıyorsa yuvarlak köşe, derin gölge ve ince açık kenar çizgisiyle çizilir; arka plandan kopuk durmaz.
3. **Geçiş rengi:** afişin altındaki karartma düz siyaha değil, temanın zemin rengine üç duraklı yumuşak geçişle erir.
4. **Yazı hiyerarşisi:** başlıklar kalın ve dar (görüntü yazısı), bilgi satırları (süre, tür, dil) normal kalınlıkta ve küçük harfli; saatler eşit genişlikte rakamlı.
5. **Süsler okunurluğu bozmaz:** Mor Yıldız temasının yıldızları seyrek, küçük ve soluk; yerine yumuşak ortam ışığı, hafif vinyet ve çok ince gren.
6. **Saat kutuları:** yatay iç boşluk dikeyin iki katı; yeni **Cam** kutu (yarı saydam zemin + ince kenar). Salon etiketi saat yazısına göre orantılı.
7. **Izgarada salon şeritleri:** dar sütunda salon etiketi en az okunur yükseklikte; saatler gerekirse iki sütun.
8. **Gece seansları her yerde:** TV şablonları da `times + late` birlikte çizer (gece seansı `*` ile).

## B. Tonlar ve yazı karakteri

1. **Yeni ton setleri** (arka plan, yazı, kutu, vurgu birlikte): Gece Seansı (grafit + sıcak altın), Premiyer (bordo + kırık beyaz), Festival (krem + koyu mürekkep, açık), Aile (yumuşak ama canlı), Gece Yarısı & Şampanya, Obsidyen Monokrom, Zümrüt Salon. Eski 6 tema korunur.
2. **Afişten otomatik ton:** seçilen afişten baskın koyu renk zemine, en canlı ve okunur renk vurguya atanır (kontrast denetimli). Her film kendi afişinin renginde görünür.
3. **Renk örnekli seçim:** tema açılır liste yerine küçük renk örneği kartları.
4. **Yazı karakteri seti:** Sinema (Bahnschrift dar başlık), Modern (Segoe UI), Prestij (Georgia başlık; tiyatro ve sanat filmleri için). Ayrıntılı yazı tipi seçimi "Gelişmiş"te kalır.

## C. Sosyal medya

1. **Yerleşim çeşitleri** (her türde küçük önizleme kartından seçilir):
   - Haftanın filmi / Konu / Hatırlatma: Sinematik (afiş tam alan, alta eriyen bilgi), Yüzen kart (bulanık zemin + gölgeli afiş), Editoryal (afiş solda bilgi sağda, paspartu), Tipografik (afişsiz).
   - Etkinlik: Afiş + tarih kartları, Sade duyuru, Tipografik.
   - Yakında: Izgara, Kapak (bir film öne çıkar, diğerleri küçük), Tarih etiketli liste.
   - Haftalık / Bugün: Liste (mevcut), Afişli liste (her filmin küçük afişi).
2. **Kaydırmalı gönderi (carousel):** haftalık program için tek tıkla `01_Kapak` (afiş kolajı + tarih) ve her film için ayrı görsel (`02_…`, `03_…`).
3. **Rozetler:** SON HAFTA, ÖN SATIŞ, HALK GÜNÜ, ALTYAZILI, DUBLAJ, 3D, IMAX; filmin biçim ve dilinden otomatik, ayrıca elle seçilebilir.
4. **Hikâye güvenli alanı:** 9:16'da üst ve alt şerit (uygulama arayüzünün kapattığı yer) boş bırakılır; önizlemede kesik çizgiyle gösterilir. Hikâyede haftalık program tek sütun ve büyük yazılı.
5. **Hareketli hikâye / Reels (MP4, 12 sn):** afişe hafif yakınlaşma (1.00 → 1.08), başlığın belirmesi, saatlerin sırayla gelmesi; metinler güvenli alanda.

## D. Ekran (TV / monitör)

1. **Hazır kompozisyonlar** (dikey ve yatay film kartı): Bloklar (mevcut düzen), Sinematik tam boy, Yüzen kart, Afiş + sahne (fragman ya da afiş arkada, küçük afiş kartı önde), Bölünmüş sahne (yatayda %40 afiş + %60 sahne). Fragman bu kompozisyonlarda arka plan olarak oynar.
2. **Dinamik geçiş (video ve canlı ekran):** ilk saniyeler afiş + saatler → fragman büyür, altta ince bantta ad ve saatler → son saniyeler seans kartı.
3. **Kadraj:** yakınlaştırma %100–%160, yatay ve dikey odak kaydırıcıları, Sıfırla. Afişteki dağıtımcı logoları ya da "YAKINDA" şeridi kadraj dışına alınabilir.
4. **Yatay görsel uyarısı:** dikey şablonda yatay afiş seçilmişse "Afiş + sahne düzenine geç" önerisi.
5. **Sürüklerken 3×3 kılavuz:** önizlemede afiş sürüklenirken ince çizgiler.
6. **Canlı ekranda sıradaki seans:** geçmiş saatler soluk, en yakın seans vurgulu ve "20 dk sonra" etiketli (dakikada bir yenilenir).

## E. Ekran stüdyosu arayüzü

1. Önizleme sağda, büyük ve sabit; üretim düğmeleri önizlemenin altında.
2. Ayarlar adım adım gruplanır: 1) İçerik (şablon / tür, film), 2) Ölçü, 3) Yerleşim (küçük önizleme kartları), 4) Ton ve yazı (renk örnekleri), 5) Çıktı. Oran, kenar payı, yazı tipi, yazı boyutu, sığdır / doldur **Gelişmiş** bölümünde.
3. Seçenek satırları iki sütunlu düzende (etiket solda, seçim sağda); satır sonunda tek başına kalan etiket olmaz.

## F. Tabela

1. **İşleve göre tasarım dili** (yeni tabelalarda varsayılan; eski tabelalar "Klasik"):
   - Yön: ana renkte zemin, beyaz yazı ve ok, yüksek kontrast.
   - Uyarı: sarı-siyah ikaz şeridi çerçeve, sarı alt başlık bandı.
   - Yasak: ana renkte çerçeve ve başlık.
   - Bilgilendirme: sola hizalı, solda renkli çizgi; başlık–açıklama hiyerarşisi.
   - Duyuru: üstte ana renk bandı, renkli başlık.
2. **İngilizce satır** soluk dipnot değil, ince çizgiyle ayrılmış okunur ikinci dil satırı.
3. **8 yönlü ok:** ←, →, ↑, ↓, ↗, ↖, ↘, ↙.
4. **Hazır tabelalar:** Gişe fiyat tabelası (Ayarlar'daki tarifelerden otomatik), Salon kapı tabelası (salon adı + bugün oynayan filmler, yaş ve saatler).
5. **Düzeltmeler:** Word çıktısında emoji ikon da resim olarak gelir; piktogramlardaki sabit kırmızı, seçilen ana rengi izler.

## G. Paylaşım programı (Vizyon → Paylaşım programı, Bugün → Bugün paylaş)

Amaç: hangi tür paylaşımın haftanın hangi günü yapılacağını seçmek; program her vizyon haftası (Cuma–Perşembe) için film programına bakıp **haftalık paylaşım listesini** çıkarır; **Bugün** ekranı "Bugün şunu paylaş" diye uyarır; çalışan **Üret**'e basınca Ekran hazır ayarlarla açılır, görsel ve metin üretilir, paylaşınca **Paylaştım** der.

Fikir envanteri (tarzlar):

| # | Tarz | Önerilen zaman | Şablon / boyut | Ne zaman atlanır |
|---|------|----------------|----------------|------------------|
| 1 | Haftanın vizyonu | Cuma 10:00 | haftalık · kare | Programda film yoksa |
| 2 | Yeni giren film | Cuma 13:00 | film · dikey | Yeni film yoksa |
| 3 | Hafta sonu tiyatro / etkinlik | Perşembe 18:00 | etkinlik · kare | Hafta sonu etkinlik yoksa |
| 4 | Bugünün seansları | Seçilen günler 11:00 | bugün · hikâye | Seans yoksa |
| 5 | Yakında | Çarşamba 12:00 | yakında · kare | Gelecek film yoksa |
| 6 | Son hafta / kaçırmayın | Salı 12:00 | hatırlatma · hikâye | Biten film yoksa |
| 7 | Film konusu | Çarşamba 15:00 | konu · dikey | Konu girilmemişse |
| 8 | Çocuk ve aile seansları | Cumartesi 09:30 | hatırlatma · hikâye | Genel / 6A / 6+ film yoksa |
| 9 | Gece seansı | Cuma ve Cumartesi 17:00 | hatırlatma · hikâye | Gece seansı yoksa |
| 10 | Son koltuklar | Gün içinde | hatırlatma · hikâye | %80 dolu seans yoksa |
| 11 | Bayram / özel gün | Gününde 09:00 | bayram · kare | Özel gün yoksa |
| 12 | Halk günü | Halk günü sabahı | hatırlatma · kare | Ayarlı değilse |

Hazır seçimler: **Sade** (1 + 3 + 5), **Dengeli** (1 + 2 + 3 + 6 + 11), **Yoğun** (1 + 2 + 3 + 4 + 6 + 9 + 10). Gün, saat ve boyut her tarzda değiştirilebilir.

Mekanik:
- Saf mantık `src/mantik/paylasim.js`: `plan(hafta, vizyon, etkinlikler, ayar, …) → maddeler` (kararlı kimlik, atlama kuralları); testli.
- Durum (bekliyor / üretildi / paylaşıldı / atlandı) ayarlarda haftaya göre saklanır; kim ve ne zaman yaptığı İşlem geçmişine düşer.
- **Etkinlik arşivi:** birden fazla tiyatro / etkinlik saklanır, geçmiş tarihliler arşive iner; Sosyal → Etkinlik arşivden seçer.
- **Yakında otomatik:** Vizyon'da gelecek haftalara girilmiş filmler Yakında listesine öneri olarak gelir.

## H. Diğer

1. **Kayıtlı tasarımlarım:** tema, yerleşim, yazı karakteri, saat kutusu, alt not ve etiketler bir adla kaydedilir; tek tıkla geri gelir. Paylaşım programındaki tarzlar bir kayıtlı tasarıma bağlanabilir.
2. **Bakanlık işaretleri her yerde:** satış ekranındaki yaş rozeti ve seans panosunda da aynı yaş ve içerik işaretleri (fiş termal olduğu için metin kalır).

## Sıra
1. Çizim kalitesi (A), tonlar ve yazı karakteri (B)
2. Sosyal medya (C)
3. Ekran kompozisyonları ve kadraj (D)
4. Stüdyo arayüzü (E)
5. Tabela (F)
6. Paylaşım programı, etkinlik arşivi, Yakında otomatik (G)
7. Kayıtlı tasarımlar, Bakanlık işaretleri (H)
8. Testler, kılavuz, sürüm notları, yayın (v5.6.0)
