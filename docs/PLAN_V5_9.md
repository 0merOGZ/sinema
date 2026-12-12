# Sinema Bilet v5.9 planı: Ekran, Menü ve Tabela için tasarım sistemi

**Durum:** plan. Kod değişmedi. Siz "başla" deyince aşama aşama uygulanacak.

**Önceki adı:** v5.8.4 taslağı. Sürüm numarası 5.9 oldu, kapsam genişledi; bu belge taslağın yerini alır.

**Bu plan üç kaynağın birleşimi:**
1. **Benim incelemem [Ben]:**
   - v5.8.3 ile üretilen 69 çıktı (masaüstündeki `kaynak\output`: 19 video, 50 görsel, 2 PDF).
   - Uydurma veriyle 6 Menü ve 6 Tabela örneği.
   - 11 taslak görsel (`kaynak\v5.8.4_fikir_taslaklari`).
   - İnternetteki sinema ekranı, menü panosu ve okunabilirlik kaynakları.
2. **Eklediğiniz 1. rapor [A]:** kullanım amacına göre şablon paketleri, gerçek sinema programlarıyla karşılaştırma, okunabilirlik ön kontrolü, Menü düzenleri, Tabela setleri.
3. **Eklediğiniz 2. rapor [B]:**
   - 9 kusur.
   - Sade, Modern, Şık, Süslü, Detaylı ve Farklı tarzlar.
   - Salon etiketi biçimleri; yeni süsler, temalar ve şablonlar.
   - Canlı ekranda gişe bilgisi ve hız teknikleri.
   - Menü ve Tabela genişletmeleri.

Raporlardaki koda ve çıktılara dair 31 iddia, kaynak kodla ve çıktılarla tek tek karşılaştırıldı (bölüm 1). Doğru çıkanlar plana girdi; yanlış ya da abartılı olanlar düzeltildi.

**Nasıl okunur:**
- **Kodlar:** Her maddenin bir kodu var.
  - D: düzeltme
  - TS: tasarım sistemi
  - YŞ: yeni şablon
  - CE: canlı ekran
  - SM: sosyal medya
  - PF: performans
  - MN: Menü
  - TB: Tabela
  - OR: ortak
- **Değişiklik isterseniz:** Bir maddeyi çıkarmak ya da öne almak için kodunu söylemeniz yeterli. Örnek: "YŞ14 olmasın", "MN7'yi Aşama 2'ye al".
- **Kaynak:** Köşeli parantez önerinin nereden geldiğini gösterir: [Ben], [A], [B].
- **Boyut:**
  - (küçük): birkaç satır
  - (orta): bir işlev ya da ekran
  - (büyük): yeni şablon ya da birkaç dosya

---

## İçindekiler

0. Bir bakışta
1. Doğrulama: raporlardaki iddialar
2. İlkeler
3. Aşamalar ve sürümler
4. Ekran: düzeltmeler (D1–D19)
5. Ekran: tasarım sistemi (TS1–TS10)
6. Ekran: yeni TV şablonları (YŞ1–YŞ24)
7. Ekran: canlı ekran (CE1–CE5)
8. Ekran: sosyal medya (SM1–SM9)
9. Performans ve yük bütçesi (PF1–PF7)
10. Menü (MN1–MN18)
11. Tabela (TB1–TB10)
12. Ortak marka (OR1–OR3)
13. Ekran adımlarında arayüz
14. Kodda dokunulacak yerler
15. Test ve kabul
16. Riskler
17. Sizden kararlar
18. Kapsam dışı
19. Taslak görseller
20. Kaynaklar

---

## 0. Bir bakışta

**Amaç:**
- Ekran modülünde tek tip görünümden çıkmak.
- Sade, modern, şık, süslü, detaylı ve farklı tarzlarda, gerçek sinemalardaki kadar okunaklı çıktılar üretmek.
- Bunu yaparken uygulamayı ağırlaştırmamak; canlı ekranı ve video üretimini hafifletmek.
- Menü ve Tabela'nın da aynı tarz dilini paylaşması.

**Öne çıkan 15 değişiklik:**
1. **Hazır tasarımlar (stil paketleri):** Tek tıkla renk, yazı, süs, salon etiketi, saat kutusu ve başlık biçimini birlikte getirir. Mevcut "Kayıtlı tasarım" altyapısının üstüne kurulur. (TS1)
2. **Amaç seçici:** Lobi genel bakış, Film tanıtımı, Bugün, Haftalık program, Salon kapısı, Sosyal medya, Kampanya. Seçilen amaç uygun şablonu ve okunaklı varsayılanları getirir. (TS10)
3. **Süs temadan ayrılır:** İnce çift çerçeve, Art Deco, ışın, ampul, film şeridi, neon, spot gibi süsler her temayla kullanılabilir. (TS2)
4. **Salon etiketi biçimleri:** Bugünkü beşgen okun yanında kapsül, çizgi, mühür, bilet, cam ve sekizgen. (TS3)
5. **Fragman başı ve kapak karesi:** Dağıtımcı logoları, siyah kareler ve geçiş kareleri çıktılara girmez. (D1, D2)
6. **Yabancı adlarda doğru büyük harf:** JOHN WICK. Ayrıca kısa ad alanı. (D3)
7. **Okunabilirlik:** TV boyu ve mesafesine göre hesap; her uyarının yanında tek tık çözüm. (D13, D14)
8. **Kenar payında tek parça zemin:** İç kutu izi kalkar, görseller kenara taşabilir. (D4)
9. **Yeni TV şablonları:**
   - Afiş duvarı, Sıradaki seanslar, Zaman çizelgesi, Haftalık gün ızgarası.
   - Salon panosu, Lobi 70/30, Salon kapısı ekranı.
   - 7 yeni tek film kompozisyonu. (YŞ)
10. **Canlı ekran:** saat, günün tarifesi ("Bugün: Halk günü"), seans durumu ("Giriş başladı"), kayan duyuru; isterseniz "Az yer / Dolu". (CE)
11. **Sosyal:**
    - Kırpılmayan kapak, fragmanlı Reels, bitiş kartı.
    - Halk günü, vizyona girenler, en çok izlenenler, replik kartı.
    - Tek tıkla bütün ölçüler. (SM)
12. **Hız:** Durağan canlı ekran saniyede 1 kez çizilir. Fragmansız MP4 beklemeden üretilir. Durağan katmanlar önbellekte tutulur. (PF)
13. **Menü:** Önce fiyat yazımı düzeltmesi, ₺, Ekran ile ortak tema. Sonra boy merdiveni, kahraman menü, hibrit pano, çoklu TV, hesaplı avantaj notu. (MN)
14. **Tabela:** Dev numaralı, afişli ve yaş simgeli salon kapısı; bütün salonlar tek PDF; yeni stiller ve tabela setleri. (TB)
15. **Paket boyutu:** v5.9 boyunca yeni kütüphane ya da dosya yok; yalnızca Windows'ta hazır yazı tipleri. (bölüm 2)

**Aşamalar (öneri: her aşama ayrı sürüm):**

| Aşama | Sürüm | Konu | Maddeler |
|---|---|---|---|
| 1 | v5.9.0 | Düzeltmeler ve hız; Afiş duvarı; Menü ve Tabela'nın acil işleri | D1–D19, PF1–PF6, YŞ1, MN1, MN3, MN4, TB1, TB2, OR3 |
| 2 | v5.9.1 | Tasarım sistemi: hazır tasarımlar, süsler, etiketler, temalar, yazılar, amaç seçici | TS1–TS8 ve TS10 (çekirdek), YŞ2, MN2, TB3, OR1, OR2 |
| 3 | v5.9.2 | Program şablonları ve canlı ekran | YŞ3–YŞ10, YŞ23, CE1–CE4 |
| 4 | v5.9.3 | Yeni kompozisyonlar, hareket, sosyal medya | YŞ11–YŞ22, CE5, SM1–SM9, TS9, TS'nin kalan parçaları |
| 5 | v5.9.4 | Menü ve Tabela genişletmeleri | MN5–MN17, TB4–TB9 |
| Sonra | v5.10+ | Açık lisanslı yazı tipleri, mevsim paketleri, dergi kapağı, raf etiketi | YŞ24, MN18, TB10 |

105 maddenin 74'ü Ekran'a ait (D, TS, YŞ, CE, SM, PF), yani yaklaşık üçte ikisi.

---

## 1. Doğrulama: raporlardaki iddialar

Raporlardaki koda ve çıktılara dair iddialar kaynak kodla ve `kaynak\output` çıktılarıyla karşılaştırıldı.

**Sonuç (31 iddia):**
- 26 doğru
- 3 kısmen doğru
- 1 veri doğru, adı yanlış
- 1 ölçülmemiş ve iyimser

Ayrıca kendi taslağımda "yeni" dediğim iki şeyin uygulamada zaten olduğu çıktı (tablonun son iki satırı).

| # | İddia | Kaynak | Sonuç | Kanıt |
|---|---|---|---|---|
| 1 | Görsel çıktıda fragman karesi hep %25'ten alınıyor | B | Doğru | `ekran.js:548`, `ekran-uretim.js:53` (`S.seek(.25)`); 01'de "BANNER… secret" yazılı geçiş karesi |
| 2 | Vitrin ve ızgarada fragman baştan başlıyor; logo ve siyah kare görünüyor | B, Ben | Doğru | `ekran-motor.js:444` (`currentTime = 0`); 28 ve 29'da John Wick dilimi karanlık, 26'da dağıtımcı logosu, 20 ve 25'te kanal girişi |
| 3 | Tek film kartında format ve süre yok | B | Doğru | 01'de Avengers 3D girildiği halde "3D" ve "149 dk" yok. Bilgi hazırlanıyor (`ekran.js:116`) ama kartlar çizmiyor |
| 4 | Salon etiketi her tarzda aynı beşgen ok | B | Doğru | `ekran-motor.js:189`: `tag()` tek biçim |
| 5 | 6'lı film kartında tek dilli filmin etiketi hücre boyunca uzuyor | B | Doğru | 21: Dune, John Wick ve Shrek'te ~185 px; Avengers'ın iki etiketi ~90 px |
| 6 | Kaydırmalı set kapağında afişler yatay kutulara kırpılıyor | B | Doğru | 53_01: John Wick'in başı ve Runner'ın logosu kesik |
| 7 | Afiş ızgarasında hücrenin çoğu bulanık zemin, saatler küçük | B, Ben | Doğru | 23 ve 24: afiş hücre genişliğinin ~%22'si; saatler ~16 px |
| 8 | Kenar payında zemin iki kez çiziliyor, içeride kutu izi kalıyor | B | Doğru | Zemin önce tam ekran (`ekran-motor.js:553`), sonra küçültülmüş alanda yeniden çiziliyor (`:306`, `:422`). 17 ve 24'te iç kutunun kenarı görünüyor |
| 9 | Dinamik'te bant yazısı çok küçük, dikeyde fragman kırpılıyor | B, Ben | Doğru | Bant ekranın %10'u (dikey); saatler ~15 px; fragmanın ~%68'i dışarıda |
| 10 | Yabancı adlar "JOHN WİCK" yazılıyor | A, B, Ben | Doğru | `ekran-motor.js:209` her zaman Türkçe kural; Tabela'da da aynı (`tabela.js:23`) |
| 11 | Sosyalde dil rozeti alt satırda tekrar ediyor | B | Doğru | 44: "ALTYAZILI" rozeti ve hemen altında "2D · 155 dk · ALTYAZILI" |
| 12 | Hatırlatmada hedef seans vurgulanmıyor | B | Doğru | 51: gece seansı 23:45 diğer saatlerle aynı görünüyor |
| 13 | TV programında afişli düzen yok | B | Doğru | TV'de Liste ve Satır kartı var; "Afişli liste" yalnızca sosyalde |
| 14 | Sosyal MP4'te fragman yok | B | Doğru | Sosyalde fragman yüklenmiyor (`ekran-motor.js:539`); video, afişin yavaşça yakınlaşması |
| 15 | Canlı ekran her karede baştan çiziyor | B | Doğru | `ekran.html:18`: durağan program ekranında da saniyede ~60 çizim |
| 16 | Fragmansız MP4 gerçek zamanda üretiliyor | B | Doğru | `ekran-uretim.js:37` saati bekliyor (15 sn video ≈ 15 sn). Menü videosu beklemiyor (`menu.js:185`) |
| 17 | Bulanık zemin her karede yeniden hesaplanıyor | B | Kısmen | Doğru, ama 160 px'lik küçük tuvalde ve ucuz. Asıl maliyet yüzen kartın gölgesi |
| 18 | "Kod 15–20 KB büyür, işlemci yükü %40–90 azalır" | B | Ölçülmemiş | Bütün plan için kod büyümesi ~80–120 KB tahmin. Kazanç ölçülüp sürüm notuna yazılacak |
| 19 | Okunabilirlik uyarısı zaten var | A | Doğru | `ekran.js:508`: "En küçük yazı ≈ X mm (55 inç ekranda), rahat okuma ≈ Y m". TV boyu sabit 55" |
| 20 | Küçük afiş uyarısı zaten var | A | Doğru | `ekran.js:502`: yükseklik 800 px'in altındaysa uyarı; çözüm önermiyor |
| 21 | Panel oranı ve yön karışık anlatılıyor | A | Kısmen | Ölçü adımında 16:9, 16:10, 4:3, Özel ve Döndür var. "16:9 · dikey dosya" ifadesi kafa karıştırıyor |
| 22 | Doluluk verisi `ST().occ` | B | Adı yanlış | Veri var: `core.js:22` `OCC()` (satılan ve "Dolu" işaretli koltuklar) |
| 23 | Tarife ve halk günü uygulamada var | B | Doğru | Ayarlar → Fiyat & Tarife: tarifeler ve "Hangi gün hangi tarife?" |
| 24 | Salon özellikleri (VIP, yataklı, çift koltuk) uygulamada var | B | Doğru | `defaults.js:36` koltuk türleri; salon bazında koltuk listeleri |
| 25 | `replikler.js`'te film replikleri var | B | Doğru | Fiş repliği havuzu, kategorili (~150 replik) |
| 26 | Menüde "Diğer" ürünü düz kutu | B | Doğru | `menu-cizim.js:78`: yıldızlı dikdörtgen |
| 27 | Menü tek tip "raf üstü kart" | B | Kısmen | Raf yalnızca koyu temalarda (`menu-cizim.js:125`); 4 çıktı türü var |
| 28 | Tabelada 13 hazır metin, ~50 piktogram ve Word çıktısı var | A, B | Doğru | `tabela.js:26`, `piktogram.js`, `tabela.js:160` |
| 29 | Salon kapısı tabelası düz metin | B | Doğru | `tabela.js:20`. Yaş ve içerik simgesi için hazır bir HTML işlevi var (`piktogram.js:101`) |
| 30 | Menüde canlı ekran yok | B | Doğru | Canlı ekran yalnızca Ekran'da |
| 31 | Önizleme tam çözünürlükte çalışıyor | A | Doğru | Oynatılan önizleme tam boy tuvale çiziliyor (`ekran.js:544`) |
| — | Taslağımda "Son hafta, ön satış, halk günü" sosyal türleri yeniydi | Ben | Düzeltme | Sosyalde rozet olarak var (`ekran.js:247`). Yeni olan, bunlara özel şablonlar |
| — | Taslağımda "Okunabilirlik göstergesi" yeniydi | Ben | Düzeltme | Uyarı var (19. satır). Yeni olan: TV boyu, mesafe ve tek tık çözüm |

**Kodda bulunan ve plana temel olan bir altyapı daha:** "Kayıtlı tasarım" (`ekran.js:324`). Tema, yazı, yerleşim, saat kutusu ve alt notu saklıyor. Hazır tasarımlar (TS1) bunun üstüne kurulur.

---

## 2. İlkeler

1. **Önce amaç, sonra görünüm.** Şablon seçimi "Bu ekran nerede, ne anlatacak?" sorusuyla başlar. [A]
2. **Tarz yalnızca renk değildir.**
   - Tarz = yerleşim + yazı hiyerarşisi + renk + süs + bileşen biçimi (salon etiketi, saat kutusu).
   - Birbirine benzeyen yeni renk temaları eklenmez; her yeni tema bir tarza bağlıdır. [A, B]
3. **Okunabilirlik eşiği.**
   - Lobide 3–5 m'den okumak için 1080p'de saat rakamı en az ~40 px olmalı.
   - Bu eşiğin altında kalan çıktıda uyarı ve tek tık çözüm çıkar. [Ben, A]
4. **Fiyat ve saat kıpırdamaz.**
   - Hareket ekranın en fazla %30'unda.
   - Fiyat ve seans saati, dönen içerik beklenmeden okunur. [Ben]
5. **Uydurma iddia yok.** "Avantaj", "indirim", "en çok tercih edilen" gibi ifadeler ya girilmiş veriden hesaplanır ya da kullanıcı yazar. Hepsi kapatılabilir. [A]
6. **Yük bütçesi.**
   - Yeni kütüphane ve dosya yok.
   - Süsler ve durağan katmanlar bir kez çizilir.
   - Durağan canlı ekran saniyede en fazla 1 kez çizilir.
   - 1080p'de kare süresi ≤ 33 ms. [Ben, B]
7. **Geriye uyum.**
   - Eski ayarlar ve kayıtlı tasarımlar aynen çalışır; yeni seçeneklerin varsayılanı bugünkü görünüm.
   - Eski çıktının görünüşünü yalnızca hata düzeltmeleri (D4, D5 gibi) değiştirir; bunlar sürüm notunda yazılır.
8. **Marka adı yok.** Tema ve süs adlarında gerçek marka (IMAX, Kodak, MUBI, Apple…) kullanılmaz. Filmin formatı "IMAX" ise o bilgi filmin kendisinden gelir.
9. **Karekod yok** (sizin kararınız).
10. **Türkçe.** Her yazı karakteri "Iğdır · İSTANBUL · ŞOFÖR · ÇİÇEK · DEĞİŞİKLİK" satırıyla denetlenir.
11. **Repo'ya gerçek veri girmez.** Örneklerde uydurma sinema, salon ve fiyat kullanılır.

---

## 3. Aşamalar ve sürümler

Her aşama ayrı bir sürüm olarak yayınlanabilir; her adımı gerçek televizyonda deneyip sonrakini ona göre ayarlarız. İsterseniz aşamalar birleştirilir (Karar 1).

### Aşama 1 · v5.9.0 · Düzeltmeler ve hız

- **Maddeler:** D1–D19, PF1–PF6, YŞ1 (Afiş duvarı), MN1, MN3, MN4, TB1, TB2, OR3.
- **Göreceğiniz:**
  - Mevcut çıktıların hepsi daha temiz: logosuz fragman, doğru kapak karesi, JOHN WICK, kenar payında tek parça zemin, eşit salon etiketleri, büyük saatler.
  - Afiş duvarı şablonu.
  - Uyarıların yanında "Uygula" bağlantıları.
  - Canlı ekran ve fragmansız video hızlanır.
  - Menü fiyat listesinde çakışma kalmaz.
  - Tabela'da büyük numaralı salon kapısı; bütün salonlar tek PDF.
- **İçindeki sıra:**
  1. Film verisi: D3 (kısa ad, büyük harf), D1 ve D2 (fragman başı, kapak karesi).
  2. Motor: D4 ve PF3 birlikte (zemin ve içerik katmanı ayrımı, önbellek).
  3. Hız: PF1, PF2, PF4, PF5, PF6.
  4. Yerleşim düzeltmeleri: D5–D11.
  5. Arayüz: D12–D14.
  6. Sosyal düzeltmeleri: D15–D19.
  7. YŞ1, sonra MN1, MN3, MN4, sonra TB1, TB2.
  8. Testler, `kaynak\output` setinin yeniden üretilmesi, kılavuz, sürüm.
- **Kabul:** Bölüm 15'teki ölçümler; `kaynak\output` setinin yeniden üretilip önce/sonra karşılaştırılması.

### Aşama 2 · v5.9.1 · Tasarım sistemi

- **Maddeler:**
  - TS1: 7 hazır tasarım
  - TS2: süs katmanı ve 5 yeni süs
  - TS3: 4 etiket biçimi
  - TS4: 2 yeni saat kutusu ve sabit genişlikli rakam
  - TS5: 3 başlık biçimi
  - TS6: 6 yeni tema
  - TS7: 5 yazı karakteri seti
  - TS8: bilgi seçimi
  - TS10: amaç seçici
  - YŞ2, MN2, TB3, OR1, OR2
- **Göreceğiniz:**
  - 4. adımın başında hazır tasarım kartları: Gişe klasik, Modern, Sade, Şık, Süslü, Retro, Yüksek okunabilirlik.
  - Her temayla her süs kullanılabilir.
  - 1. adımda amaç seçici.
- **Kabul:**
  - Her hazır tasarım, 6 filmle 4 şablonda üretilir: dikey kart, yatay kart, 6'lı kart, program.
  - Hız testi ≤ 33 ms/kare.
  - Kontrast testleri geçer.

### Aşama 3 · v5.9.2 · Program şablonları ve canlı ekran

- **Maddeler:** YŞ3–YŞ10, YŞ23, CE1–CE4, TS4'ün pul ve harf panosu kutuları, TS8'in çıkış saati ve salon özellikleri.
- **Göreceğiniz:**
  - Yeni program şablonları: Sıradaki seanslar, Zaman çizelgesi, Haftalık gün ızgarası, Salon panosu, Afişli program kartları, Bugün (canlı), Lobi 70/30, Salon kapısı ekranı, A4 broşür programı.
  - Canlı ekranda saat, tarife, seans durumu, kayan duyuru; isteğe bağlı doluluk.

### Aşama 4 · v5.9.3 · Kompozisyonlar, hareket, sosyal medya

- **Maddeler:** YŞ11–YŞ22, CE5, SM1–SM9, TS9 ve TS'nin kalan parçaları:
  - **Paketler:** Neon, Editoryal, Aile, Detaylı, A4 kurumsal.
  - **Süsler:** film şeridi, neon, spot, gren, bilet çentiği, konfeti.
  - **Etiketler:** bilet, cam, sekizgen.
  - **Başlıklar:** kontur, iki renk, neon, italik alt başlık.
  - **Temalar:** 4 yeni tema.
- **Göreceğiniz:**
  - Yeni kompozisyonlar: Editoryal, ışıklı afiş kutusu, bento, diyagonal, dev bilet, iki sahne kareli kolaj, tipografik poster.
  - Vitrinde yumuşak geçiş, perde açılışı, yavaş yakınlaşma.
  - Canlı ekran sırası.
  - Sosyalde fragmanlı Reels ve yeni türler.

### Aşama 5 · v5.9.4 · Menü ve Tabela

- **Maddeler:** MN5–MN17, TB4–TB9.
- **Göreceğiniz:**
  - **Menü:**
    - Boy merdiveni, kahraman menü, hibrit pano, rafsız kartlar, kafe listesi.
    - Çoklu TV seti, kampanya bandı, vizyon şeridi.
    - Hesaplı avantaj notu, yeni ürün çizimleri, menü temaları, menü canlı ekranı.
  - **Tabela:**
    - Yeni stiller, çok satırlı yön tabelası, tabela setleri.
    - ~25 yeni hazır metin, yeni piktogramlar, fiyat tabelaları.

### Sonra · v5.10 ve sonrası

- Açık lisanslı yazı tipleri (~1–2 MB).
- Mevsim paketleri ve kar süsü.
- Dergi kapağı (YŞ24).
- Raf etiketleri ve tezgâh kartı (MN18).
- Kapı etiketi ve A5 masa kartı (TB10).

---

## 4. Ekran: düzeltmeler (D1–D19) · Aşama 1

### D1 · Fragman başlangıcı ve bitişi [Ben, B] (orta)

- **Sorun:** Fragmanlar dağıtımcı logosu, siyah kare ya da kanal tanıtımıyla başlıyor.
  - 6'lı ızgarada aynı anda 1–2 hücre karanlık (20, 25, 26).
  - Vitrinde John Wick dilimi karanlık ekranda geçiyor (28, 29).
  - Runner bir kanal girişiyle açılıyor.
- **Neden:** Vitrin ve canlı ekran fragmanı her seferinde 0. saniyeden başlatıyor (`ekran-motor.js:444`).
- **Yapılacak:**
  - **Film ayarı:** Her filme "Fragman başlangıcı" ve "Fragman bitişi" (saniye). Filmler kartında fragmandan alınmış 8 küçük karelik bir şerit olur; başlangıç bu şeritten seçilir.
  - **Genel ayar:** "Fragman başını atla: 0 / 4 / 6 / 8 / 12 sn" (öneri 6 sn). Filmin kendi ayarı varsa o geçerli.
  - **Siyah kare taraması:** Fragman ilk eklendiğinde ilk 20 saniye taranır, tamamen siyah kareler kendiliğinden atlanır. Tarama bir kez ve arka planda yapılır.
  - **Izgarada farklı başlangıç:** 6'lı ızgarada hücreler 2–3 sn arayla farklı noktalardan başlar; aynı anda iki logo görünmez.
  - **Bitiş:** Bitiş noktasından sonra fragman başlangıç noktasına döner. "Yakında" kartı ya da yaş ekranı gibi son kareler atlanır.
- **Kabul:** 6 deneme fragmanında ızgara, vitrin ve canlı ekranda ilk görünen karede logo ya da siyah ekran yok.
- **Maliyet:** Kare başına yok; yalnızca başlangıç noktası değişir.

### D2 · Kapak karesi [Ben, B] (orta)

- **Sorun:** Görsel çıktılarda fragman karesi hep fragmanın %25'inden alınıyor (`ekran.js:548`, `ekran-uretim.js:53`).
  - 01'de "BANNER… secret" yazılı bir geçiş karesi çıkmış.
  - 13'te altyazılı bir kare ("Efendim?") çıkmış.
  - 12'de geçiş karesi çıkmış.
- **Yapılacak:**
  - Filmler kartındaki şeritten "Kapak karesi" seçilir. Görsel çıktılar ve kaydırmalı set bunu kullanır.
  - Seçilmemişse otomatik seçilir:
    - Fragmanın %20–%70 arasından 8 aday alınır.
    - Karanlık, düz ve çok bulanık kareler elenir; en canlı kare seçilir.
    - Sonuç film medyasına kaydedilir, her çıktıda yeniden hesaplanmaz.
- **Kabul:** 6 filmde kapak karesi karanlık, geçiş ya da altyazı karesi değil (gözle).
- **Not:** Yazılı kareyi tanımak için metin tanıma (OCR) yok; seçim her zaman elle düzeltilebilir.

### D3 · Kısa ad ve büyük harf kuralı (JOHN WICK) [Ben, A, B] (orta)

- **Sorun:** Büyük harfe çevirme her yerde Türkçe kurala göre yapılıyor: "JOHN WİCK" (03, 13, 21, 24, 30…).
  - Sosyal gönderilerde ve Tabela'nın salon kapısında da aynı sorun var (`ekran-motor.js:209`, `tabela.js:23`).
- **Yapılacak:**
  - Filme iki isteğe bağlı alan eklenir:
    - **Ekranda görünen ad:** uzun adlar için kısa ad. Örnek: "Avengers: Sonsuzluk Savaşı" yerine "Avengers".
    - **Büyük harf:** Türkçe (HOBBİT) · Yabancı (JOHN WICK) · Yazıldığı gibi.
  - **Otomatik öneri:** Adında ç, ğ, ı, ö, ş, ü ya da İ varsa ya da film yerliyse Türkçe; değilse Yabancı.
  - Öneri her zaman değiştirilebilir. Film listesinde adın büyük harfli hali küçük bir önizleme olarak görünür.
  - Kural film adı geçen her yerde aynı: Ekran, Sosyal, Tabela, Menü.
- **Kabul (mantık testi):**
  - "John Wick" → JOHN WICK
  - "Hobbit: Beş Ordunun Savaşı" → HOBBİT: BEŞ ORDUNUN SAVAŞI
  - "Dune: Çöl Gezegeni" → DUNE: ÇÖL GEZEGENİ
  - Elle Türkçe seçilmiş "Buz Devri" → BUZ DEVRİ
- **Bilinen sınır:** Türkçe harf içermeyen çeviri adlarda ("Buz Devri") öneri yanlış olabilir. Önizleme bunu gösterir.

### D4 · Kenar payında zemin tek parça [B] (büyük)

- **Sorun:** %5 kenar payında zemin iki kez çiziliyor.
  - Önce tam ekran (`ekran-motor.js:553`), sonra küçültülmüş alanda yeniden (`:306`, `:422`).
  - Geçişli ve süslü temalarda içeride ikinci bir kutu kenarı görünüyor; 17 ve 24'te belirgin.
- **Yapılacak:**
  - Zemin ve süs yalnızca bir kez, tam ekran çizilir. Kenar payı açıkken şablonlar zemini yeniden çizmez.
  - "Görseller kenara taşsın" seçeneği (varsayılan açık):
    - Tam ekran kalanlar: sinematik tam boy görsel, bulanık afiş zemini, perde.
    - İçeride kalanlar: yazı, saat ve kartlar.
  - Bunun için şablonlar "zemin katmanı" ve "içerik katmanı" olarak ayrılır. PF3'teki durağan önbellek de aynı ayrımı kullanır.
- **Kabul:**
  - 17 ve 24 yeniden üretildiğinde iç kutu izi yok.
  - Önizlemedeki kesik çizginin dışında yalnızca zemin ve tam boy görsel var.
- **Not:** Aşama 1'in en riskli değişikliği. Bütün şablonlar önce/sonra görseliyle karşılaştırılır.

### D5 · Salon etiketinin boyu sınırlı [B] (küçük)

- **Sorun:** 6'lı film kartında tek dilli filmlerin etiketi hücre boyunca uzuyor (~185 px). İki dilli Avengers'ın etiketleri ~90 px (21).
- **Yapılacak:**
  - Etiket yüksekliği yazı boyuna bağlanır ve üst sınır konur (yaklaşık yazı boyunun 1,7 katı).
  - Artan alan saatlere verilir; etiket satırın ortasına hizalanır.
  - Bütün hücrelerde etiket boyu aynı olur.
- **Kabul:** 21'deki 6 hücrede etiket yükseklikleri eşit.

### D6 · Afiş ızgarası okunur [Ben, B] (orta)

- **Sorun:** 6'lı afiş ızgarasında (23, 24) 16:9 ekran 2 sütun × 3 sıraya bölünüyor.
  - Dikey afiş hücre genişliğinin ~%22'sini kaplıyor; gerisi bulanık zemin.
  - Saatler tek satırda ~16 px. 55" TV'de ancak ~1,2 m'den okunuyor.
- **Yapılacak:**
  - Afiş ve film kartı hücrelerinde, 16:9 ekranda 6'lı ızgara 3 sütun × 2 sıra olur. Dikey ekranda 2 × 3 kalır.
  - Saatler en az iki sıra çip halinde yazılır; çip yazısı 1080p'de en az 40 px.
  - Sığmazsa önce salon ve dil etiketi küçülür; saat küçülmez.
  - Uyarı kutusunda öneri: "Uzaktan okunması için Afiş duvarı önerilir · Uygula" (YŞ1).
- **Kabul:** 23 ve 24 yeniden üretildiğinde saat rakamı ≥ 40 px.

### D7 · Dinamik bantta büyük saatler [Ben, B] (orta)

- **Sorun:**
  - Dinamik yerleşimin fragman aşamasında alt bant ekranın %10'u (dikey) ya da %14'ü (yatay). Bütün saatler tek satıra sığdırılınca ~15 px kalıyor (05, 18).
  - Dikeyde 16:9 fragman 9:16'ya doldurulunca görüntünün ~%68'i dışarıda kalıyor. Fragmandaki yazılar "N G" gibi kesiliyor.
- **Yapılacak:**
  - Bant yalnızca sıradaki 2–3 seansı büyük gösterir; diğerleri 4 sn'de bir sırayla gelir.
  - Dikeyde bant yüksekliği %16'ya çıkar.
  - Dikeyde fragman için "Sığdır + bulanık zemin" seçeneği eklenir (önerilen). Fragman tam genişlikte görünür, üstte ve altta bulanık kopyası olur.
- **Kabul:** 05'te bant saatleri ≥ 40 px; fragman kırpılmadan görünüyor.

### D8 · Tek film kartında bilgi satırı [B] (küçük)

- **Sorun:** Dikey ve yatay film kartında format, süre ve vizyon haftası yok.
  - 01'de Avengers 3D girildiği halde "3D" ve "149 dk" görünmüyor.
  - Aynı bilgi sosyal "Haftanın filmi"nde var; veri zaten hazırlanıyor (`ekran.js:116`).
- **Yapılacak:**
  - Başlığın altına isteğe bağlı bir satır gelir: "3D · 149 dk · 2. hafta".
    - Format filmden, hafta vizyondan gelir; ilk haftada "YENİ" yazar.
  - Dil zaten salon etiketinde olduğu için bu satırda tekrar edilmez.
  - Hangi bilgilerin görüneceği TS8'den seçilir.
- **Kabul:** 01 yeniden üretildiğinde 3D ve süre görünüyor; dil iki kez yazılmıyor.

### D9 · Gece seansı işareti [Ben] (küçük)

- **Sorun:**
  - Gece seansı vurgu rengi ve yıldızla gösteriliyor; dipnot ("yalnızca Cuma, Cumartesi") çok küçük (21'de ~13 px).
  - Kırmızı temalarda gece seansı saati "dolu" ya da "hata" gibi okunuyor.
- **Yapılacak:**
  - İşaret seçilebilir: ✱ (bugünkü) ya da ☾.
  - Dipnot en az saat yazısının %55'i kadar büyür. Dipnot yerine kısa etiket de seçilebilir: "☾ Cum–Cmt".
  - Vurgu rengi kırmızıysa işaret nötr renkte (altın ya da beyaz) çizilir.
- **Kabul:** 21'de dipnot ≥ 22 px, 3 m'den okunuyor.

### D10 · Yerleşim dengesi [Ben, B] (orta)

- **Sorun:** Bazı yerleşimlerde alanın %35–45'i boş kalıyor:
  - 04: dikey Afiş + sahne
  - 16: Yüzen kart
  - 44: Editoryal kare; sağ sütunun alt yarısı boş
  - 47: Tipografik; alt %40 boş
- **Yapılacak:**
  - Kalan alan saat ve başlık bloğuna verilir; programdaki sığdırma mantığı kartlara da uygulanır.
  - Blok dikeyde ortalanır.
  - Az seanslı filmlerde saat çipleri büyür.
- **Kabul:** Bu 4 çıktıda boş alan %15'in altında.

### D11 · Açık temada bölünmüş sahne [Ben] (küçük)

- **Sorun:** 19b'de açık temada geçiş yumuşatması fragmanı neredeyse görünmez yapıyor.
- **Yapılacak:** Açık temalarda geçiş bandı daralır ya da fragman ince çerçeveli bir kutuda gösterilir.

### D12 · Ölçü adımında açık özet [A] (küçük)

- **Sorun:** "Ekran oranı 16:9 · Döndür: Yok (dikey dosya, 1080×1920)" gibi ifadeler kafa karıştırıyor (NASIL_YAPILDI'da da böyle yazıyor).
- **Yapılacak:**
  - Ölçü adımının altına tek satır eklenir: "Panel 16:9, dik duruyor → dosya 1080 × 1920 (döndürme yok)".
  - Yanındaki küçük TV simgesi panelin yönünü gösterir.

### D13 · Uyarılarda tek tık çözüm [Ben, A] (orta)

- **Bugün:** Uyarı kutusu okuma mesafesini, küçük afişi ve dar fragman alanını söylüyor (`ekran.js:486–512`). Yalnızca bir uyarıda "Uygula" bağlantısı var.
- **Yapılacak:** Her uyarının yanına uygun çözüm bağlantısı gelir:
  - **Yazı küçük:** "Salonu gizle", "Film sayısını 4'e indir", "Saatler yanda", "Afiş duvarı".
  - **Afiş küçük:** "Paspartulu kart", "Tipografik", "Afiş + sahne".
  - **Kenar payı yok ve çıktı TV için:** "%5 kenar payı" (bilgi tonunda).
  - **Fragman logolu başlıyor:** "Başlangıç noktasını seç" (D1).
- **Ton:** Uyarılar bilgi tonunda; kırmızı yalnızca yazı gerçekten okunmuyorsa.

### D14 · Okunabilirlik profili [Ben, A] (küçük)

- **Bugün:** "En küçük yazı ≈ X mm (55 inç ekranda), rahat okuma ≈ Y m" uyarısı var (`ekran.js:508`), ama TV boyu sabit 55".
- **Yapılacak:**
  - Ölçü adımına "TV boyu (32–85")" ve "İzleme mesafesi (1–8 m)" eklenir.
  - Hesap bu değerlerle yapılır.
  - Saat ve başlık ayrı belirtilir. Örnek: "Saatler 4 m'den okunur · başlık 7 m'den."
- **Kabul:** 55" ve 4 m profilinde 23 için uyarı çıkıyor, 13 için çıkmıyor.

### D15 · Sosyalde rozet tekrarı [B] (küçük)

- **Sorun:** 44'te "ALTYAZILI" rozeti var, hemen altında "2D · 155 dk · ALTYAZILI" yazıyor.
- **Yapılacak:** Rozette görünen bilgi alt satırdan çıkarılır.

### D16 · Hatırlatmada hedef seans [B] (küçük)

- **Sorun:**
  - 51'de gece seansı hatırlatmasında 23:45 diğer 6 saatle aynı görünüyor.
  - Afişin üstündeki açıklama metni yer yer zor okunuyor.
- **Yapılacak:**
  - Hatırlatmanın konusu olan seans (son seans, gece seansı) vurgu renginde ve büyük; diğer saatler soluk.
  - Yazının arkasına alttan hafif bir koyulaşma eklenir.

### D17 · Sosyal videoda hızlı giriş [Ben] (küçük)

- **Sorun:**
  - İlk 1,5–2 sn boş geçiyor (40, 55).
  - Başlık 5–8 sn'de geliyor (48, 52).
  - Girişten sonra görüntü duruyor (45).
- **Yapılacak:**
  - "Giriş: hızlı / normal" seçimi (öneri hızlı). Hızlıda ana bilgi en geç 0,8 sn'de ekranda.
  - Ardından 3–4 sn'de bir küçük vurgu: afişte yavaş yakınlaşma ya da saat vurgusu.

### D18 · Hikâyede okunur yazı ve dolu ekran [Ben] (küçük)

- **Sorun:**
  - 6 film 9:16'ya sığdırılınca yazı küçülüyor (40, 55).
  - 51'de güvenli alan şeritleri düz koyu kalıyor.
- **Yapılacak:**
  - Hikâyede sayfa başına en fazla 4 film; fazlası ikinci sayfaya geçer.
  - Görsel ya da bulanık zemin güvenli alan şeritlerine taşar; bu şeritlere yalnızca yazı konmaz.
  - Önizlemede Instagram arayüz bölgeleri (üstte ~250 px, altta ~340 px) kesik çizgiyle gösterilir.

### D19 · Kaydırmalı set kapağında kırpılmayan afişler [B] (küçük)

- **Sorun:** 53_01'de 6 dikey afiş yatay kutulara kırpılıyor; John Wick'in başı ve Runner'ın logosu kesik.
- **Yapılacak:**
  - Varsayılan kapak "3 × 2 tam afiş" olur.
  - 4:5'te 6 afiş 360 × 540'lık hücrelere kırpılmadan oturur; altta ~270 px başlık şeridi kalır.
  - Kare ölçüde hücreler küçülür, başlık için yine yer kalır.
  - Diğer kapak çeşitleri için SM1'e bakın.
- **Kabul:** 6 afişin tamamı kırpılmadan görünüyor.

---

## 5. Ekran: tasarım sistemi (TS1–TS10)

**Bugünkü durum:**
- Tarzı büyük ölçüde tema (13 renk teması) ve yazı karakteri (4 seçenek) belirliyor.
- Süs yalnızca 3 temada var ve temaya bağlı.
- Salon etiketi tek biçim, saat kutusu 4 çeşit.

**Değişiklik:** Tasarım sistemi bu parçaları birbirinden bağımsız hale getirir ve hazır tasarımlarla yeniden bir araya getirir. Hepsi aynı çizim motorunda; yeni dosya yok.

### TS1 · Hazır tasarımlar (stil paketleri) [Ben, A, B] (orta)

- **Ne:**
  - 4. adımın ("Ton ve yazı") başında küçük önizlemeli kartlar.
  - Bir kart şu seçimleri birlikte uygular: tema, yazı karakteri, süs, salon etiketi, saat kutusu, başlık biçimi, bilgi satırı, hareket.
  - Sonra her parça tek tek değiştirilebilir.
- **Nasıl:**
  - Mevcut "Kayıtlı tasarım" altyapısı (`ekran.js:324`) genişler.
  - Hazır tasarımlar salt okunur kayıtlı tasarımlar gibi davranır.
  - Kullanıcının kendi kaydettikleri aynen kalır.
- **Önizleme:** Kartların küçük önizlemeleri seçili filmle bir kez çizilir ve saklanır (bugünkü yerleşim kartlarındaki gibi, `ekran.js:518`).

| Hazır tasarım | Nerede iyi | Tema | Yazı karakteri | Süs | Salon etiketi | Saat kutusu | Başlık | Hareket | Aşama | Taslak |
|---|---|---|---|---|---|---|---|---|---|---|
| Gişe klasik | Bugünkü görünüm | Klasik | Klasik | Yok | Ok | Yalın | Düz | — | 2 | — |
| Modern | Genel lobi, AVM | Uzay camı, Obsidyen | Modern | Yok | Kapsül | Cam, hap | Düz | Kayma | 2 | E4 |
| Sade (İsviçre) | Kurumsal, gündüz, A4 | İsviçre siyah, Kuzey taşı | Teknik | İnce ızgara | Çizgi | Yalın | Aralıklı | Yumuşak geçiş | 2 | E2 |
| Şık (Gala) | Prömiyer, VIP, butik | Gala şampanya, Altın-Siyah, Zümrüt | Editoryal | İnce çift çerçeve | Mühür | Çerçeveli | Aralıklı + tırnaklı | Yavaş geçiş | 2 | E8, T1 |
| Süslü (Art Deco) | Klasik sinema havası | Altın-Siyah | Deco | Art Deco + ışın | Mühür | Sekizgen | Metalik altın | Işın parıltısı | 2 | E1 |
| Retro (ışıklı tabela) | Nostalji, hafta sonu | Kadife fuaye, Koyu Kırmızı | Afiş | Ampul çerçeve | Kapsül (Aşama 4'te bilet) | Hap (Aşama 3'te harf panosu) | Düz | Ampuller sırayla | 2 | E3 |
| Yüksek okunabilirlik | Uzaktan bakılan lobi TV'si | Grafit, Obsidyen | Teknik | Yok | Kapsül, büyük | Dolu | Düz, büyük | Yok | 2 | — |
| Neon (gece) | Gece seansı, genç kitle | Neon gece | Afiş + el yazısı vurgu | Neon kontur | Cam | Neon | Neon | Hafif titreme | 4 | E7 |
| Editoryal (bülten) | Festival, sanat sineması, A4 | Gece & krem, Mermer & bronz | Editoryal | İnce çizgi, kâğıt greni | Çizgi | Tırnaklı rakam | Büyük ilk harf | Yok | 4 | E8 |
| Aile | Çocuk filmleri, matine | Aile, Pastel aile | Sıcak | Konfeti | Kapsül, yuvarlak | Dolu, yuvarlak | Düz | Zıplayan giriş | 4 | — |
| Detaylı (bilgi ekranı) | Gişe üstü, çok salonlu | Grafit | Modern | Yok | Kapsül | Hap + çıkış saati | Düz | Yok | 4 | — |
| A4 kurumsal | Panoya asılan program | Kuzey taşı | Teknik, Editoryal | İnce çizgi | Çizgi | Yalın | Aralıklı | — | 4 | — |
| Mevsim (kış, bayram) | Özel günler | Pakete göre | Pakete göre | Kar, flama | Pakete göre | Pakete göre | — | Kar | Sonra | — |

### TS2 · Süs katmanı temadan bağımsız [Ben, B] (orta)

- **Nasıl:**
  - "Süs" ayarı temadan ayrılır. Tema yalnızca önerilen süsü belirtir; bu sayede eski görünüm korunur.
  - Önbellek anahtarına süs de eklenir (`ekran-motor.js` içindeki `BGC`).
  - Hareketli süsler gölge ya da bulanıklık kullanmaz. Parıltı önceden çizilmiş küçük bir görsel olarak kopyalanır.

| Süs | Görünüş | Nerede iyi | Kare başına maliyet | Aşama |
|---|---|---|---|---|
| Yok, yıldız, çerçeve, perde | Bugünkü süsler; artık her temayla | — | 1 kopyalama | 2 |
| İnce çift çerçeve | İki ince metalik çizgi, köşede elmas | Şık | 1 kopyalama | 2 |
| Art Deco | Basamaklı köşeler, köşe yelpazesi | Süslü | 1 kopyalama | 2 |
| Işın | Merkezden yayılan ince ışınlar | Süslü, kampanya | 1 kopyalama | 2 |
| Ampul çerçeve | Kenar boyunca sıcak ampuller | Retro | ≤ 100 küçük çizim (sırayla yanar) | 2 |
| İnce ızgara | Kılcal çizgiler, köşe işaretleri | Sade | 1 kopyalama | 2 |
| Film şeridi | Kenarda delikli şerit; marka yazısı yok | Retro, festival | 1 kopyalama | 4 |
| Neon kontur | Çift renkli parlayan çerçeve; parıltı önceden çizilir | Neon | 1 kopyalama (+ hafif titreme) | 4 |
| Spot | Üst köşelerden iki hafif ışık hüzmesi | Perde, prömiyer | 1 kopyalama | 4 |
| Kâğıt greni | Hafif doku | Editoryal | 1 kopyalama | 4 |
| Bilet çentiği | Kartın yanında yarım daire oyuk ve kesik çizgi | Retro, Dev bilet | Kart başına birkaç çizim | 4 |
| Konfeti | Renkli küçük şekiller | Aile | 1 kopyalama | 4 |
| Kar | Yavaş düşen taneler | Mevsim | ≤ 100 küçük çizim | Sonra |

### TS3 · Salon etiketi biçimleri [B] (orta)

| Biçim | Görünüş | Aşama |
|---|---|---|
| Ok | Bugünkü beşgen ok | var |
| Kapsül | Yuvarlak uçlu hap | 2 |
| Çizgi | Solda ince dikey çizgi + yazı; dolgu yok | 2 |
| Mühür | Üstte ve altta ince çizgi, ortalı yazı | 2 |
| Bilet | Yanları çentikli bilet koçanı | 4 |
| Cam | Yarı saydam zemin, ince parlak kenar | 4 |
| Sekizgen | Köşeleri kesik (Art Deco) | 4 |

- **Nasıl:** `tag()` (`ekran-motor.js:189`) biçim bilgisini alır; çağrıldığı üç yer seçili biçimi gönderir. D5'teki boy sınırı bütün biçimler için geçerli.

### TS4 · Saat kutuları [Ben, B] (orta)

- **Bugün:** Yalın, Çerçeveli, Dolu, Cam.
- **Yeni kutular:**
  - Hap ve sekizgen (Aşama 2).
  - Pul (kalkış tablosu) ve harf panosu (Aşama 3).
  - Bilet koçanı, neon ve tırnaklı rakam (Aşama 4).
- **Sabit genişlikli rakam (Aşama 2):** Rakamlar eşit genişlikte çizilir; alt alta saatler cetvelle hizalanmış gibi durur. [B]
- **Seçenekler (Aşama 3):**
  - **Sıradaki seans büyük:** Canlı ekranda yalnızca sıradaki seans büyür.
  - **Çıkış saati:** Örnek "19:45 → 22:30". Velilerin ve çıkışta bekleyenlerin işine yarar.
    - Hesap: başlangıç + film süresi + mola + reklam payı.
    - Mola varsa ve o saatte uygulanıyorsa eklenir (Ayarlar → Fiş & Mola).
    - Reklam payı yeni bir ayardır (varsayılan 10 dk).

### TS5 · Başlık biçimleri [Ben] (küçük)

- **Aşama 2:**
  - Düz
  - Aralıklı (geniş harf aralığı)
  - Metalik altın (geçişli dolgu)
- **Aşama 4:**
  - Kontur
  - İki renkli (ilk kelime vurgulu)
  - Neon (hazır parıltı)
  - İtalik alt başlık

### TS6 · Yeni temalar [B, Ben] (küçük)

Her tema bir hazır tasarıma bağlıdır.

| Tema | Zemin | Yazı | Vurgu | Bağlı tasarım | Aşama |
|---|---|---|---|---|---|
| İsviçre siyah | #0a0a0b | #ffffff | #e11d48 | Sade | 2 |
| Kuzey taşı (açık) | #f3f1ec | #18181b | #b4532a | Sade, A4 kurumsal | 2 |
| Grafit | #1c1f24 → #111317 | #f2f2f2 | #f5b301 | Yüksek okunabilirlik, Detaylı | 2 |
| Uzay camı | #0b1020 → #111a33 | #e8f0ff | #38bdf8 | Modern | 2 |
| Gala şampanya | #14110b → #0c0a07 | #f3ead7 | #e5c98b | Şık | 2 |
| Kadife fuaye | #3b0d1a → #1a0710 | #f6e7d8 | #c9a227 | Retro | 2 |
| Gece & krem | #0b132b | #f6f1e3 | #f2c14e | Editoryal | 4 |
| Mermer & bronz (açık) | #f4efe6 | #2b2118 | #a0703a | Editoryal | 4 |
| Neon gece | #0a0a12 | #f5f5ff | #00e5ff, #ff2a85 | Neon | 4 |
| Pastel aile (açık) | #fff4e6 | #1f2937 | #f97316 | Aile | 4 |

- **Kontrast:** Yazı/zemin en az 4,5:1, saat hedefi 7:1. Mantık testi mevcut kontrast işleviyle (`mantik/sosyal.js`) denetler.
- **Alınmayanlar:** Rapor B'deki "Aurora" ve "Stüdyo gri" temaları, Zümrüt ve Grafit'e çok benzediği için alınmadı.

### TS7 · Yazı karakteri setleri [Ben, B] (küçük)

- **Bugün:** Klasik, Sinema (Bahnschrift dar), Modern (Segoe UI), Prestij (Georgia).
- **Yeni setler:**

| Set | Başlık | Bilgi ve saat | Nerede | Aşama |
|---|---|---|---|---|
| Afiş | Impact, Arial Black | Bahnschrift | Retro, aksiyon | 2 |
| Editoryal | Georgia, Palatino Linotype, Cambria (alt başlık italik) | Segoe UI | Şık, Editoryal | 2 |
| Teknik | Bahnschrift Condensed | Bahnschrift, sabit genişlikli rakam | Sade, Yüksek okunabilirlik | 2 |
| Sıcak | Trebuchet MS, Candara | Segoe UI | Aile | 2 |
| Deco | Bahnschrift Light (geniş aralık), Sitka Banner | Bahnschrift | Süslü | 2 |
| El yazısı vurgu | Segoe Script (yalnızca kısa vurgu) | — | Neon | 4 |

- **Denetim:** Hepsi `fontOK()` (`ekran-motor.js:591`) ile denetlenir; yazı tipi yoksa sıradakine geçilir.
- **Office yazı tipleri listelenmez:** Century Gothic, Rockwell gibi yazı tipleri gişe bilgisayarında olmayabilir.
- **Açık lisanslı yazı tipleri sonraya kaldı:** Bebas Neue, Oswald, Playfair Display, Cinzel, Poiret One, Righteous, Baloo 2 gibi yazı tipleri (~1–2 MB) v5.9'da yok (Karar 10).

### TS8 · Bilgi seçimi [B, A] (küçük)

- **Ne:** Kartta görünecek bilgiler kutucuklarla seçilir:
  - Format (3D, IMAX… filmden)
  - Süre
  - Vizyon haftası / YENİ
  - Tür (TS9)
  - Çıkış saati (TS4)
  - Salon özellikleri: VIP, yataklı, çift koltuk, engelli erişimi. Ayarlar → Salonlar'dan otomatik gelir.
- **Varsayılan:** Hazır tasarımlar belirler; Sade az bilgi gösterir, Detaylı çok.
- **Aşama:** Format, süre ve hafta Aşama 2'de; çıkış saati ve salon özellikleri Aşama 3'te; tür Aşama 4'te.

### TS9 · Film bilgisi: tür ve orijinal ad [B] (küçük) · Aşama 4

- Filme iki isteğe bağlı alan eklenir: tür (ör. "Aksiyon · Bilim kurgu") ve orijinal ad.
- Vizyon Excel'inde "TÜR" sütunu varsa okunur.
- Kısa ad ve büyük harf kuralı D3'te.

### TS10 · Amaç seçici [A] (orta) · Aşama 2

1. adımın ("İçerik") başında amaç çipleri olur. Amaç, şablonu ve okunaklı varsayılanları seçer. Bütün şablon listesi "Bütün şablonlar" altında yine açılabilir.

| Amaç | Ne gösterir | İlk sürümde | Sonra eklenenler | Varsayılanlar |
|---|---|---|---|---|
| Lobi genel bakış | 3–4 film, büyük saatler | 4'lü film kartı ızgarası, salon gizli | Afiş duvarı (YŞ1), Lobi 70/30 (YŞ9) | Yüksek okunabilirlik |
| Film tanıtımı | Tek film: afiş ya da fragman, bilgi, saatler | Yatay "Saatler yanda", dikey Sinematik | Film odağı (YŞ2), Editoryal, Işıklı kutu, Dev bilet… | Bilgi satırı açık |
| Bugün | Bugünün seansları | Program, tek gün | Bugün canlı (YŞ8), Sıradaki seanslar (YŞ3) | Geçen seanslar silik |
| Haftalık program | Haftanın bütün seansları | Program, satır kartı | Gün ızgarası (YŞ5), Salon panosu (YŞ6) | — |
| Salon kapısı | Tek salon: film, dil, saat | Yatay tek film | Salon kapısı ekranı (YŞ10) | Salon numarası büyük |
| Sosyal medya | Gönderi ve hikâye | Sosyal | Reels, kampanya… | Platform ölçüsü |
| Kampanya ve etkinlik | Halk günü, özel gösterim | Sosyal etkinlik | Kampanya ekranı (YŞ19), Etkinlik (YŞ20) | — |

---

## 6. Ekran: yeni TV şablonları (YŞ1–YŞ24)

### Çoklu film

**YŞ1 · Afiş duvarı** [Ben, B] (büyük) · Aşama 1 · taslak E4
- **Yerleşim:**
  - 4, 5 ya da 6 dikey sütun.
  - Her sütunda kırpılmamış 2:3 afiş.
  - Afişin altında ad, yaş ve içerik simgeleri, dil-format rozeti, iki üç sıra saat çipi.
- **Ölçüler:** 1920×1080'de 6 sütun: sütun 320 px, afiş ~300 × 450 px, saat çipi ≥ 40 px.
- **Canlıda:** Geçen seanslar gizlenir, sıradaki seans dolu kutuyla gösterilir, afişin üstünde "X DK SONRA" yazar.
- **Afiş yoksa:** Basit tipografik kart.
- **Kabul:** 7 seanslı Runner dahil 6 filmde saatler ≥ 40 px; afişler kırpılmıyor.

**YŞ2 · Film odağı** [A, B] (orta) · Aşama 2
- **Ne:** Tek film için tam bilgi:
  - Büyük afiş ya da sahne, başlık, yaş ve içerik simgeleri.
  - Bilgi satırı (D8), dil ve format rozetleri, büyük saatler.
- **Küçük ya da eksik afiş:**
  - Afiş küçükse (yüksekliği 600 px'in altında) kendiliğinden paspartulu kart olur.
  - Afiş yoksa tipografik kart olur.
- **Not:** Mevcut kompozisyonlardan oluşan hazır bir yerleşimdir; yeni motor gerekmez.

### Program ve bilgi ekranları

**YŞ3 · Sıradaki seanslar (kalkış tablosu)** [Ben, A] (büyük) · Aşama 3 · taslak E5
- **İçerik:** Bütün filmlerden sıradaki 6–8 seans. Sütunlar: SAAT · FİLM · SALON · DİL · DURUM.
- **Durum sütunu:** "12 dk", "Giriş başladı", "Başladı". Doluluk açıksa "Az yer" ya da "Dolu" (CE4).
- **Görünüm:** Pul (flap) kutular. İsteğe bağlı pul dönmesi; yalnızca değişen satırda.
- **Yük:** Durağan; dakikada bir güncellenir (PF1 ile yük neredeyse sıfır).

**YŞ4 · Zaman çizelgesi** [Ben, B] (büyük) · Aşama 3 · taslak E6
- **Yerleşim:**
  - Üstte 11:00–24:00 saat cetveli; açılış ve kapanış saati ayardan gelir.
  - Satırlarda salonlar.
  - Her seans, film süresi uzunluğunda bir kutu; içinde mola, sağında çıkış saati.
- **Canlıda:** "ŞİMDİ" çizgisi ilerler.
- **Çıkış hesabı:** Çıkış = başlangıç + süre + mola (varsa) + reklam payı.
- **Salon sayısı:** 16:9'da 5 salon rahat sığar. 8 ve üstünde iki sayfa ya da dikey ekran.

**YŞ5 · Haftalık gün ızgarası** [A] (büyük) · Aşama 3
- **Yerleşim:** Filmler satırda, günler sütunda; gösterim olmayan hücre boş kalır.
- **Gün birleştirme:** Aynı saatlerin tekrarlandığı günler tek sütunda birleşir ("Per–Çar"). Farklı günler ayrı sütunda kalır (ör. Cum–Cmt gece seansı). Böylece tablo kalabalıklaşmaz.
- **Nerede:** A4 yatay PDF ve 16:9 TV. Yoğun programda 3–4 günlük parçalara bölünür.

**YŞ6 · Salon panosu** [B] (orta) · Aşama 3
- **Yerleşim:** Filmlere göre değil, salonlara göre gruplanır: "SALON 3 — 11:00 Shrek 2 · 18:00 John Wick".
- **Salon başlığı:** Salon özellikleri (3D, VIP, yataklı, çift koltuk) kendiliğinden yazılır.
- **Kime:** Gişe arkası ve personel için de yararlı.

**YŞ7 · Afişli program kartları (TV)** [Ben, B] (orta) · Aşama 3
- TV programındaki satır kartlarının (31, 35) soluna küçük, kırpılmamış afiş eklenir.
- Sosyaldeki "Afişli liste"nin TV karşılığıdır.

**YŞ8 · Bugün (canlı)** [A, Ben] (küçük) · Aşama 3
- Tek gün programının canlı halidir: geçen seanslar silik ya da gizli, sıradaki seans vurgulu, "X dk sonra".
- Mevcut canlı ekran mantığını kullanır.

**YŞ9 · Lobi 70/30** [B, Ben] (büyük) · Aşama 3
- **Yerleşim:**
  - Ekranın %65–70'inde günün ya da haftanın programı sabit durur; her an okunur.
  - Kalan %30–35'te filmlerin fragmanı ya da afişi sırayla döner.
  - İsteğe bağlı olarak araya büfe kampanyası kartı girer (MN11).
- **Kime:** Tek televizyonu olan sinemalar.
- **İlke:** Fiyat ve saat hareket etmez (ilke 4).
- **Yük:** Aynı anda yalnızca 1 fragman çözülür; 6'lı fragman ızgarasından hafif.

**YŞ10 · Salon kapısı ekranı** [A, B] (orta) · Aşama 3
- **Nerede:** Salon kapısındaki monitör ya da tablet.
- **İçerik:** Dev salon numarası, şimdiki ve sıradaki film, dil ve format, saat.
- **Durum:**
  - "Giriş başladı": seansa N dk kala (varsayılan 15).
  - "Başladı": ilk N dk.
  - "Sıradaki: 19:45".
  - İsteğe bağlı elle durum metni.
- **Kâğıt karşılığı:** TB1.

**YŞ23 · A4 broşür ve festival programı** [B] (orta) · Aşama 3
- **Görünüm:** Tırnaklı başlıklar, noktalı hizalama, üst antet; açık ve koyu sürüm.
- 34'ün (A4 program) daha şık halidir.

### Tek film kompozisyonları

**YŞ11 · Editoryal çerçeve (TV)** [B] (orta) · Aşama 4 · taslak E8
- Sosyaldeki Editoryal'in (44, 49) TV halidir.
- **İçerik:**
  - Paspartulu, kırpılmamış afiş.
  - Aralıklı üst başlık ("BU HAFTA"), tırnaklı film adı.
  - Elmas ayraçlı bilgi satırı, seçilen saat kutusu.
- **Küçük afiş:** Afiş büyütülmediği için küçük afişte bile net görünür.

**YŞ12 · Işıklı afiş kutusu** [B] (orta) · Aşama 4
- Koridordaki dijital afiş panosu gibi.
- **Yerleşim:**
  - Ekranın ~%78'i ince parlak çerçeveli tam afiş; yanlarda bulanık leke yok.
  - Üstte "VİZYONDA · SALON 1 · 3D".
  - Altta tek şeritte saatler.
- **Nerede iyi:** En iyi dikey monitörde ve büyük afişle. Küçük afişte uyarı (D13) Editoryal'i önerir.

**YŞ13 · Bento cam adacıklar** [B] (orta) · Aşama 4
- **Yerleşim:** Başlık, fragman, afiş ve saatler ayrı ayrı yuvarlak köşeli (24 px) kartlarda; aralarında 16–20 px boşluk.
- **Cam etkisi filtre kullanmadan yapılır:**
  - Kartın içine önbellekteki bulanık görüntü konur.
  - Üstüne %8 beyaz ve ince parlak bir kenar çizilir (PF3).

**YŞ14 · Diyagonal sahne** [B] (orta) · Aşama 4
- Yatay TV için.
- **Yerleşim:**
  - Solda ekranın ~%42'si, hafif eğik (12°) kesimli afiş.
  - Sağda fragman.
  - Sağ altta koyu şeritte başlık ve saatler.

**YŞ15 · Dev bilet** [B] (orta) · Aşama 4
- **Yerleşim:** Ortada çentikli, koparma çizgili büyük bir bilet kartı.
  - Bir yanda afiş ya da fragman.
  - Öbür yanda SALON, FORMAT, SÜRE ve büyük saatler.
- Retro tasarımla uyumludur.

**YŞ16 · Afiş + iki sahne karesi** [B] (küçük) · Aşama 4
- Durağan çıktıda tek bulanık kare yerine: ana afiş ve fragmandan alınmış 2 net sahne yan yana.
- Sahneler D2'nin aday karelerinden seçilir.

**YŞ17 · Tipografik poster (TV)** [Ben, B] (orta) · Aşama 4 · taslak E2
- **Kime:** Afişi olmayan ya da küçük afişli filmler, festival ve özel gösterimler.
- **İçerik:** Dev başlık, yönetmen ya da tür (TS9), büyük saat matrisi.

**YŞ18 · Yakında, geri sayımlı** [Ben] (küçük) · Aşama 4
- "Vizyona 3 gün" gibi geri sayım. Sosyaldeki "Yakında"nın TV karşılığıdır; tarih Yakında listesinden gelir.

**YŞ19 · Kampanya ekranı** [Ben, B] (orta) · Aşama 4
- Halk günü, öğrenci günü ya da menü kampanyası için.
- Fiyatlar Ayarlar → Fiyat & Tarife'den gelir. Örnek: "Her Çarşamba halk günü: bütün biletler 150 ₺". Metin düzenlenebilir.

**YŞ20 · Özel gösterim ve etkinlik (TV)** [A] (küçük) · Aşama 4
- **İçerik:** Film, etkinlik türü (söyleşi, konuk, gala), başlangıç saati.
- Sosyaldeki "Tiyatro / etkinlik" verisini kullanır.

**YŞ21 · Rozetli çeşitler** [A] (küçük) · Aşama 4
- Klasikler, aile matinesi, son hafta, ön satış için ayrı motor yazılmaz. Mevcut düzene rozet ve ton eklenir.
- Bu rozetler sosyalde zaten var (`ekran.js:247`).

**YŞ22 · Vitrin geçişleri ve ara kartlar** [Ben, B] (orta) · Aşama 4
- **Yeni geçişler:** Bugünkü kaymaya ek olarak yumuşak geçiş, perde açılışı ve yavaş yakınlaşma (Ken Burns).
- **Ara kartlar:** Filmler arasına isteğe bağlı "bugünün programı özeti" ya da büfe kampanyası kartı girer.

**YŞ24 · Dergi kapağı** [B] (orta) · Sonra
- Dev başlık ve onun üstüne binen afiş kartı; dergi tipografisi.
- Yazıyı karakterin arkasına koymak (dekupaj) yapay zekâ maskesi gerektirdiği için yok.

---

## 7. Ekran: canlı ekran (CE1–CE5)

Canlı ekran bugün dakikada bir güncelleniyor (`ekran-uretim.js:87`); aşağıdakiler bu güncellemeyle gelir.

**CE1 · Saat, gün ve günün tarifesi** [B] (küçük) · Aşama 3
- Kimlik bandında "21:35 · Cuma" yazar.
- Tarifeden günün bilgisi gelir: "Bugün: Halk günü".

**CE2 · Seans durumu** [A, B] (küçük) · Aşama 3
- Bugünkü "X dk sonra" yazısına iki durum eklenir; süreler ayarlanır:
  - "Giriş başladı": seansa N dk kala (varsayılan 15).
  - "Başladı": ilk N dk (varsayılan 10).

**CE3 · Kayan duyuru şeridi** [Ben, B] (orta) · Aşama 3
- **Görünüm:** Alt kenarda tek satır, ekranın en fazla %8'i. Birkaç duyuru sabit ve yavaş hızla sırayla geçer.
- **Örnek:** "3D gözlüklerinizi gişeden alabilirsiniz · Büfede büyük menü kampanyası".
- Videoda da çalışır.

**CE4 · Doluluk rozeti** [Ben, B] (orta) · Aşama 3 · Karar 5
- **Veri:** Satış verisi (`core.js:22` `OCC()`, gişe + harici) ve salon kapasitesi.
- **Eşikler (ayarlanır):** %80 ve üstü "Az yer", %98 ve üstü "Dolu".
- **Sayılar:** Gösterilmez. İsteğe bağlı "Son N koltuk".
- **Gecikme:** Satış anında değil, en geç 1 dk sonra görünür.

**CE5 · Canlı ekran sırası** [Ben] (orta) · Aşama 4
- **Ne:** Bir TV'de birkaç kayıtlı tasarım sırayla oynar. Örnek: Program 60 sn → Vitrin 90 sn → Kampanya 20 sn.
- **İsteğe bağlı saat aralığı:** Örneğin 11:00–17:00 Aile tasarımı, 17:00'den sonra Modern.
- **Bellek:** Aynı anda tek sahne açık kalır, bellek artmaz. Geçişte yeni sahnenin videoları yüklenir.

**Menü canlı ekranı:** MN17.

---

## 8. Ekran: sosyal medya (SM1–SM9)

**SM1 · Kapak çeşitleri** [B] (orta)
- **3 × 2 tam afiş:** D19, Aşama 1, varsayılan.
- **Yelpaze:** 3–5 afiş hafif açılı ve üst üste, gölgeli; gölge bir kez çizilir. (Aşama 4)
- **Büyük afiş + liste:** Büyük afişin yanında haftanın filmlerinin kısa listesi. (Aşama 4)

**SM2 · Fragmanlı Reels ve hikâye videosu** [B] (büyük) · Aşama 4
- **Bugün:** Sosyal MP4'te fragman yok, afiş yavaşça yakınlaşıyor (`ekran-motor.js:539`).
- **Yeni:** 9:16 video.
  - Ortada fragman: 16:9 tam genişlik ya da 4:5 kırpım.
  - Üstte başlık ve rozet, altta saatler.
  - Ses: fragmanın kendi sesi, seçilen MP3 ya da sessiz.
- **Maliyet:** Tek fragman çözülür, kodlama gerçek zamanlı (15 sn video ≈ 15 sn).

**SM3 · Halk günü ve kampanya gönderisi** [Ben, B] (küçük) · Aşama 4
- Tarifeden üretilir. Örnek: "HER ÇARŞAMBA HALK GÜNÜ — BÜTÜN BİLETLER 150 ₺".
- Gün ve fiyat Ayarlar → Fiyat & Tarife'den gelir; metin düzenlenebilir.

**SM4 · Vizyona girenler** [Ben] (küçük) · Aşama 4
- Cuma günleri için: bu hafta başlayan filmlerin (vizyon haftası 1) kolajı.

**SM5 · Haftanın en çok izlenenleri** [Ben] (orta) · Aşama 4 · Karar 6 · taslak S1
- Satış verisinden ilk 3 ya da 5 film; bilet sayısı varsayılan olarak gizli.

**SM6 · Replik kartı** [B] (küçük) · Aşama 4
- Fiş repliği havuzundan (`replikler.js`, ~150 kısa replik) tipografik kart: replik ve film adı.
- Seans duyurusu olmayan günlerde paylaşım için.

**SM7 · Bitiş kartı** [Ben] (küçük) · Aşama 4
- Kaydırmalı setin sonunda: "Biletler gişede", telefon, adres (Ayarlar'dan). Karekod yok.

**SM8 · Çoklu ölçü paketi** [A] (küçük) · Aşama 4
- Aynı içerik tek tıkla kare, 4:5 ve hikâye ölçüsünde üretilir; isteğe bağlı yatay da.
- Her biri paylaşım metniyle birlikte tarihli bir klasöre kaydedilir.

**SM9 · Hareket** [Ben] (küçük) · Aşama 4
- Afişte yavaş yakınlaşma (Ken Burns), saat vurgusu, kademeli giriş. D17'nin devamıdır.

---

## 9. Performans ve yük bütçesi (PF1–PF7)

**PF1 · Canlı ekranda durağan kare** [B] (küçük) · Aşama 1
- **Bugün:** Canlı ekran her ekran yenilemesinde, yani saniyede ~60 kez, baştan çiziyor. Program gibi durağan ekranlarda da (`ekran.html:18`).
- **Yapılacak:**
  - Sahnede oynayan video, kayan yazı ya da hareketli süs yoksa ekran saniyede 1 kez çizilir (saat için) ya da yalnızca güncelleme gelince.
  - Hareket varsa normal hızda çizilir.
- **Kabul:** Gişe bilgisayarında canlı program ekranının işlemci kullanımı önce ve sonra ölçülür; sonuç sürüm notuna yazılır.

**PF2 · Fragmansız MP4 beklemeden üretilir** [B] (küçük) · Aşama 1
- **Bugün:** Ekran videosu, içinde fragman olmasa da gerçek zamanda üretiliyor; 15 sn'lik video 15 sn sürüyor (`ekran-uretim.js:37`). Menü videosu ise beklemeden üretiliyor (`menu.js:185`).
- **Yapılacak:** Sahnede video yoksa (sosyal, program, fragmansız şablonlar) kareler beklemeden kodlanır.
- **Kabul:** 15 sn'lik program videosu bu bilgisayarda ≤ 3 sn'de hazır (ölçülecek).

**PF3 · Durağan katman önbelleği** [B, Ben] (orta) · Aşama 1
- **Önbellek:** Değişmeyen katmanlar tek bir tuvalde tutulur: zemin, süs, gölgeli afiş kartı, değişmeyen yazılar.
- **Her karede:** Bu tuval yalnızca kopyalanır; üstüne değişen katman (fragman, saat vurgusu) çizilir.
- **Bir kez hesaplananlar:** Durağan görsellerde yüzen kartın gölgesi ve bulanık afiş zemini (`ekran-motor.js:141`).
- **Birlikte yapılır:** D4'teki zemin ve içerik katmanı ayrımıyla.

**PF4 · Önizleme yarı çözünürlükte** [A] (küçük) · Aşama 1
- **Bugün:** Oynatılan önizleme tam boy (1920×1080) çiziliyor ve küçültülerek gösteriliyor.
- **Yapılacak:**
  - Düzenlerken önizleme 960 px genişlikte çizilir; çıktı her zaman tam çözünürlükte olur.
  - Okuma mesafesi hesabı ölçeğe göre düzeltilir.

**PF5 · Hız testi** [Ben] (küçük) · Aşama 1
- **Bugün:** "Sistem testi" (`ekran-uretim.js:93`) yalnızca video kodlama hızını ölçüyor.
- **Yapılacak:**
  - Seçili tasarımın 60 karesi çizilir ve "kare başına X ms" yazılır.
  - 33 ms aşılırsa 720p önerilir.

**PF6 · 6'lı ızgarada varsayılan hücre** [A] (küçük) · Aşama 1 · Karar 11
- **Neden:** 6 fragmanı aynı anda çözmek en ağır iş.
- **Yapılacak:**
  - Yeni kurulumda varsayılan hücre "Film kartı" olur. Mevcut ayarlar değişmez.
  - Fragmanlı hücre seçilince "720p fragman önerilir" notu çıkar.

**PF7 · Yük bütçesi** [Ben, B]

| Özellik | Pakete ek | Kare başına | Not |
|---|---|---|---|
| Hazır tasarımlar, temalar, etiket, saat ve başlık biçimleri | 0 (yalnızca kod) | 0 | — |
| Durağan süsler | 0 | 1 kopyalama | Önbellekte |
| Hareketli süsler (ampul, kar) | 0 | ≤ 100 küçük çizim | Gölge ve bulanıklık yok |
| Cam kart | 0 | 1 kopyalama | Bulanık görüntü önbellekte |
| Program türü yeni şablonlar | 0 | Bugünkü program kadar | Durağan, PF1'den yararlanır |
| Lobi 70/30 | 0 | 1 fragman çözme | 6'lı ızgaradan hafif |
| Fragmanlı Reels | 0 | 1 fragman | Gerçek zamanlı kodlama |
| Fragman başı ve kapak karesi | 0 | 0 | Tarama bir kez |
| Kayan şerit | 0 | 1 yazı çizimi | — |
| Saat, durum, doluluk | 0 | 0 | Dakikalık güncelleme |
| Kod büyümesi (bütün plan) | ~80–120 KB (tahmin) | — | 106 MB'lık paketin yanında önemsiz |
| Açık lisanslı yazı tipleri (sonra) | ~1–2 MB | 0 | Seçilince yüklenir |

**Hedefler:**
- 1080p'de kare ≤ 33 ms.
- Durağan canlı ekranda saniyede ≤ 1 çizim.
- Fragmansız 15 sn video ≤ 3 sn'de hazır.

---

## 10. Menü (MN1–MN18)

**Bugün iyi olanlar:**
- 4 çıktı türü var: pano, büyük + küçük, tek menü, fiyat listesi.
- Toplu fiyat değiştir ve Hepsini üret çok pratik.
- Hafif MP4 var.
- Yıldız ve daire rozetler ile çizilmiş ürünler eğlenceli.

**MN1 · Fiyat yazımı** [Ben] (küçük) · Aşama 1
- **Sorun:** TV fiyat listesinde "Kutu60 TL" ve "120 TL145 TL" yazıyor; etiket fiyata yapışıyor, boy fiyatları sıkışıyor.
- **Yapılacak:**
  - Fiyat biçimi seçilebilir: "95 ₺", "₺95", "95 TL" ya da "95" (birim sütun başlığında).
  - Sütunlar ölçülerek yerleşir. Sığmazsa önce birim düşer, sonra yazı küçülür.
  - Boy etiketiyle fiyat arasında sabit boşluk bırakılır.
- **Kabul:** TV listede ve A4 listede, 6 örnek ölçüde çakışma yok.

**MN2 · Ortak tema, hazır tasarım, marka** [Ben, A, B] (orta) · Aşama 2
- Menü temaları (mor, kırmızı, altın, mavi, sade) korunur.
- Ekran temaları (Perde, Zümrüt, Obsidyen, Premiyer, Gece Yarısı, Festival, Aile ve yeniler) ve hazır tasarımlar menüde de seçilebilir.
- Logo ve sinema adı tek yerden gelir (OR1).

**MN3 · A4 ve A5 liste büyür** [Ben] (küçük) · Aşama 1
- **Sorun:** A4 listede yazı çok küçük, sayfanın yarısı boş.
- **Yapılacak:** Yazı alana göre büyür; uzun listede iki sütuna geçer. A5 tezgâh boyutu eklenir.

**MN4 · Dikey tek menü** [Ben] (küçük) · Aşama 1
- **Sorun:** Orta bölüm boş, görsel küçük.
- **Yapılacak:** Büyük görsel ortada, büyük fiyat altta.

**MN5 · Boy merdiveni** [Ben, A] (orta) · Aşama 5 · taslak M1
- Küçük, Orta, Büyük yan yana; kova ve bardak boyla birlikte büyür, altında fiyat yazar.
- Fark notu yalnızca iki boyun fiyatı girilmişse çıkar: "+25 ₺ ile bir boy büyütün".

**MN6 · Kahraman menü** [Ben, A, B] (orta) · Aşama 5 · taslak M1
- Bir menü büyük görsel ve büyük fiyat dairesiyle öne çıkar; diğerleri küçük kalır.
- Kurdele seçenekleri: "En çok tercih edilen", "Aile boyu", "Yeni". Metin düzenlenebilir, kurdele kapatılabilir.

**MN7 · Hibrit pano** [B] (orta) · Aşama 5
- Tek 16:9 ekranda üstte ya da solda görselli menüler, altta ya da sağda tekli ürünlerin fiyat listesi.
- Tek televizyonlu büfeler için.

**MN8 · Rafsız kartlar (bento)** [B] (orta) · Aşama 5
- Her kartta solda büyük ürün görseli; sağda ad, içerik maddeleri ve hap biçimli fiyat.
- 2×2 ya da 3×2 düzen.

**MN9 · Kafe listesi** [B] (küçük) · Aşama 5
- Noktalı hizalama ("Filtre kahve ........ 95 ₺") ve ince çerçeve.
- Kara tahta temasıyla birlikte kullanılır.

**MN10 · Çoklu TV seti** [Ben, B] (orta) · Aşama 5 · Karar 9
- 2–3 televizyon için birbiriyle uyumlu set. Örnek: "Mısır ve atıştırmalık · Menüler · İçecek ve tatlı".
- Ya da tek büyük tasarım parçalara bölünür (5760×1080 → 3 dosya).

**MN11 · Kampanya bandı ve kartı** [Ben, B] (küçük) · Aşama 5
- Ekranın en fazla %30'u hareket eder; fiyatlar hiç kıpırdamaz.
- Aynı kampanya kartı vitrin (YŞ22, YŞ9) ve sosyal için de üretilir.

**MN12 · Vizyon şeridi** [Ben] (küçük) · Aşama 5 · taslak M1
- Altta "Şimdi vizyonda" ve küçük afişler; canlı ekranda sıradaki seans da yazar.

**MN13 · Hesaplı avantaj ve büyütme notu** [A, B] (küçük) · Aşama 5
- **Ne:** "Tekli fiyatlara göre 45 ₺ avantaj" notu. Üstü çizili eski fiyat isteğe bağlı.
- **Ne zaman çıkar:** Yalnızca menüdeki ürünlerin tekli fiyatları girilmişse ve menü fiyatı daha düşükse.
- **Veri eksikse:** Hiçbir şey yazılmaz; uydurma tasarruf iddiası olmaz.
- **Varsayılan:** Kapalı.

**MN14 · Yeni ürün çizimleri** [B] (orta) · Aşama 5
- **Yeni çizimler:** Sıcak kahve, su şişesi, çikolata ya da gofret, sosisli ya da sandviç, buzlu içecek.
- **Yerine geçtiği:** "Diğer" kategorisindeki düz yıldızlı kutu (`menu-cizim.js:78`).
- **Seçim:** Ürüne simge seçilir. Fotoğraf yüklenmişse fotoğraf kullanılır.

**MN15 · Menüye özel temalar** [B] (küçük) · Aşama 5
- **Eklenenler:**
  - Kara tahta: koyu yeşil-siyah zemin, tebeşir beyazı.
  - Retro diner: kırmızı-beyaz dama şerit.
  - Pastel aile.
- **Alınmayanlar:** Rapor B'deki Zümrüt & pirinç, Karbon & turuncu ve Karamel; ortak temalarla karşılanıyor.

**MN16 · Hafif hareket** [Ben, B] (küçük) · Aşama 5
- Fiyat rozetinde ara sıra parıltı.
- Sıradaki menüde 5 sn'lik vurgu.
- Mısırdan buhar.
- Varsayılan durağan sürüm.

**MN17 · Menü canlı ekranı** [B] (orta) · Aşama 5 · Karar 7
- Ekran'daki gibi ikinci monitörde video üretmeden oynar.
- Fiyat değişince en geç 1 dk içinde güncellenir.
- Büfe televizyonu bilgisayara bağlıysa işe yarar; menü USB ile oynatılıyorsa gerekmez.

**MN18 · Raf etiketleri ve tezgâh kartı** [Ben] (küçük) · Sonra
- A4'te 8–12 raf fiyat etiketi.

---

## 11. Tabela (TB1–TB10)

**Bugün iyi olanlar:**
- İşlev stili okunaklı ve baskıya uygun.
- Fiyat tablosu tarifeden geliyor.
- PDF, PNG, JPG ve Word çıktısı var.
- A3 ve A2 boyutu A4 sayfalara bölünerek yazdırılabiliyor.

**TB1 · Yeni salon kapısı** [Ben, B] (orta) · Aşama 1 · taslak T1
- **Bugün:** Salon adı, film adları ve saatler düz metin (`tabela.js:20`). Numara küçük, sayfanın alt %40'ı boş, perde simgesi monitöre benziyor.
- **Yapılacak:**
  - Dev salon numarası; sayfa yüksekliğinin ~%30'u.
  - Altında bugünün filmleri:
    - Ad (D3 kuralıyla)
    - Yaş ve içerik simgeleri (`piktogram.js:101`)
    - Dil ve format
    - Saat hapları
  - İsteğe bağlı küçük afiş (Ekran'daki film medyasından).
  - Salon özellikleri (3D, VIP, yataklı) Ayarlar → Salonlar'dan gelir.

**TB2 · Bütün salonlar tek PDF** [Ben, B] (küçük) · Aşama 1
- "Bütün salon kapıları" düğmesi: her salon bir sayfa. Her sabah yazdırılabilir.
- PDF çıktısı çok sayfayı zaten destekliyor.

**TB3 · Sade ve Koyu lüks stilleri** [Ben, B] (küçük) · Aşama 2 · taslak T1
- **Sade:** Çerçevesiz, büyük yazı, ince çizgi.
- **Koyu lüks (pleksi):** Koyu zemin, ince altın çift çerçeve, krem başlık.
  - Çok mürekkep harcar; ekranda ya da pleksi föyde iyi görünür.

**TB4 · Diğer stiller** [B] (orta) · Aşama 5
- **Mimari yönlendirme:** Ters renkli dev numara ya da simge kutusu ve büyük ok.
- **Art Deco.**
- **Güvenlik:** Uluslararası güvenlik işaretlerinin renk ve şekil düzeniyle.
  - Üstte DİKKAT / YASAKTIR / ACİL DURUM bandı.
  - İki dilli metin.
- **Aile.**
- **Tema uyumlu:** Ekran temasının rengi ve yazısı.

**TB5 · Çok satırlı yönlendirme** [B] (küçük) · Aşama 5
- Tek tabelada birden çok hedef:
  - "← SALON 1 · 2 · 3"
  - "→ SALON 4 · 5"
  - "↓ LAVABO · ÇIKIŞ"

**TB6 · Tabela setleri** [A] (orta) · Aşama 5
- **Ne:** Aynı stil, renk, logo ve oklarla birlikte üretilen tabelalar.
- **Setler:**
  - Salon giriş
  - Yön bulma
  - Hizmet ve erişilebilirlik
  - Büfe ve fiyat
  - Etkinlik
- **Nasıl çalışır:** Stil değişince setin tamamı değişir. Set tek PDF olarak alınır.

**TB7 · Yeni hazır metinler (~25)** [Ben, B] (küçük) · Aşama 5
- **Gişe ve bilet:**
  - Öğrenci ve indirimli bilette kimlik istenir.
  - Halk günü (tarifeden).
  - 3D gözlük.
  - Seans başladıktan sonra iade ve değişim kuralı.
  - 18+ filmlerde kimlik kontrolü.
  - Açılış saatleri.
- **Salon ve gösterim:**
  - Film arası (mola süresi ayardan).
  - Jenerik sonrası sahne var.
  - Altyazılı seans.
  - 3D salon.
  - Çocuk yükseltici minder.
  - VIP, yataklı ve çift koltuk bölgesi.
  - Rezerve koltuk ve engelli koltuğu.
- **Hizmet ve güvenlik:**
  - Kamera ile izleme (KVKK bilgilendirmesi).
  - Kayıp eşya.
  - Bebek arabası park yeri.
  - Bebek bakım odası.
  - Acil çıkış ve toplanma alanı.
  - İlk yardım.
  - Wi-Fi adı ve şifresi (karekodsuz).
- **Not:** KVKK metni hukuki bir metindir. Şablonda yalnızca yer tutucu olur; içeriği işletme doldurur.

**TB8 · Yeni piktogramlar** [Ben] (küçük) · Aşama 5
- İlk yardım
- Toplanma alanı
- Kamera ile izleme
- Kimlik
- Bebek arabası
- Açılış saati
- 3D gözlük
- Tekerlekli sandalye ve erişilebilir salon
- Yardımcı dinleme

**TB9 · Fiyat tabelaları** [Ben] (küçük) · Aşama 5
- Menü fiyatları (Menü'den gelir).
- Kısa halk günü tabelası (tarifeden gelir).

**TB10 · Kapı camı etiketi ve A5 masa kartı** [Ben] (küçük) · Sonra
- Kapı camı için 15–20 cm yuvarlak etiket.

---

## 12. Ortak marka (OR1–OR3)

**OR1 · Marka tek yerde** [A, B] (orta) · Aşama 2
- Ekran, Menü ve Tabela aynı marka bilgisini kullanır: logo, sinema adı, şube, ana renk ve seçili hazır tasarım.
- Her modülde "Ekran'daki markayı kullan" seçeneği olur (varsayılan açık).

**OR2 · Ortak hazır tasarımlar** [Ben, A] (orta) · Aşama 2 (Ekran), Aşama 5 (Menü ve Tabela tam)
- Aynı tasarım üç modülde aynı havayı verir. Örnek: Şık tasarım menüde altın çerçeve, tabelada Koyu lüks olur.

**OR3 · Türkçe deneme satırı** [Ben] (küçük) · Aşama 1
- Yazı seçicide "Iğdır · İSTANBUL · ŞOFÖR · ÇİÇEK · DEĞİŞİKLİK" satırı görünür.
- İnce tırnaklı yazı tiplerinde ğ'nin şapkası büyük başlıkta kaybolabilir; bu satır bunu gösterir.

---

## 13. Ekran adımlarında arayüz

| Adım | Değişiklik |
|---|---|
| 1 · İçerik | En üstte amaç çipleri (TS10). Altında bugünkü şablon listesi, "Bütün şablonlar" adıyla |
| 2 · Ölçü | Özet satırı (D12); TV boyu ve izleme mesafesi (D14). Kenar payının yanına "Görseller kenara taşsın" (D4) |
| 3 · Yerleşim | Yeni şablonlar ve kompozisyonlar, bugünkü gibi küçük önizlemeli kartlarla |
| 4 · Ton ve yazı | En üstte hazır tasarımlar (TS1). Altında tema, süs, salon etiketi, saat kutusu, başlık biçimi, yazı karakteri, bilgi satırı (TS8). Kayıtlı tasarım yerinde kalır |
| 5 · Çıktı | Değişmez. Sistem testinin yanına "Hız testi" (PF5) |
| Filmler kartı | Fragman şeridi (başlangıç, bitiş, kapak karesi), kısa ad, büyük harf; Aşama 4'te tür ve orijinal ad |
| Uyarı kutusu | Her uyarıda tek tık çözüm (D13) |

**Karmaşayı önlemek için:**
- Yeni ayrıntılı seçenekler "Gelişmiş" içinde kapalı başlar.
- Hazır tasarım seçen kullanıcı ayrıntıya hiç girmeden bitirebilir.

---

## 14. Kodda dokunulacak yerler

| Dosya | Değişiklik |
|---|---|
| `src/js/ekran-motor.js` | `tag()` biçimleri; süs katmanı; başlık ve saat biçimleri; zemin ve içerik ayrımı, durağan önbellek; yeni ızgara ve program türleri; canlı ekran öğeleri; büyük harf kuralı |
| `src/js/ekran.js` | Amaç seçici, hazır tasarım kartları, okunabilirlik profili, uyarı çözümleri, film medya şeridi, bilgi seçimi |
| `src/js/ekran-uretim.js` | Fragmansız hızlı kodlama; canlı ekrana doluluk ve tarife bilgisi; hız testi |
| `src/ekran.html` | Durağan ekranda bekleyen çizim döngüsü |
| `src/js/ekran-sosyal.js` | Rozet tekrarı, hatırlatma vurgusu, hızlı giriş, kapaklar, yeni türler |
| `src/mantik/sosyal.js` | Yeni temalar, yazı karakteri setleri, rozetler, sosyal türleri, kontrast denetimi |
| `src/mantik/tasarim.js` (yeni) | Hazır tasarımlar; süs, etiket, saat ve başlık listeleri; büyük harf kuralı. Saf mantık, test edilir |
| `src/mantik/vizyon.js` | Gün ızgarası birleştirme, çıkış saati, salon panosu gruplaması, "TÜR" sütunu |
| `src/js/menu.js`, `src/js/menu-cizim.js`, `src/mantik/menu.js` | Fiyat biçimi, yeni düzenler, ortak tema, ürün çizimleri, canlı ekran |
| `src/js/tabela.js`, `src/js/piktogram.js` | Yeni salon kapısı, toplu PDF, stiller, setler, hazır metinler, piktogramlar |
| `test/` | Yeni mantık testleri (`v59.test.js`) |
| `docs/kilavuz` | Kısa ekler |

---

## 15. Test ve kabul

**Mantık testleri (`npm test`):**
- Büyük harf kuralı (D3).
- Fiyat biçimi ve sütun sığdırma (MN1).
- Gün ızgarası birleştirme (YŞ5).
- Çıkış saati: süre, mola, reklam payı ve gece yarısını geçen seans (TS4, YŞ4).
- Seans durumu: giriş başladı, başladı (CE2).
- Doluluk eşikleri (CE4).
- Tema kontrastları: yazı en az 4,5:1, saat hedefi 7:1 (TS6).
- Hazır tasarımlarda geçerli anahtarlar (TS1).
- Avantaj hesabı: eksik veride boş kalması (MN13).

**Görsel karşılaştırma:**
- `kaynak` klasöründeki 6 film ve uydurma programla 69 çıktı yeniden üretilir (`kaynak\output_v5.9`).
- Önce ve sonra kontak sayfaları hazırlanır; okunabilirlik tablosu yeniden ölçülür.
- Hedef: TV çıktılarında saat rakamı ≥ 40 px. Altında kalan çıktı "yakın mesafe" diye işaretlenir.

**Performans:**
- Canlı ekranda işlemci kullanımı (program, 6'lı kart, vitrin) önce ve sonra ölçülür.
- 15 sn'lik program videosunun üretim süresi ölçülür.
- Her hazır tasarım için hız testi yapılır (≤ 33 ms/kare).

**Türkçe:** Bütün yazı karakteri setlerinde deneme satırı denetlenir.

**Gerçek TV (sizde):** %5 kenar payı ve 3–5 m'den okuma denenir.

**Kılavuz:** Kısa ekler yazılır. Görseller temiz olur; uyarı ya da hata gibi görünen ekran görüntüsü kullanılmaz.

**Her aşama sonunda sürüm:**
- Sürüm numarası, sürüm notları, README, kılavuz güncellenir.
- `npm test`, `node scripts/kontrol.js` ve `npm run kilavuz` çalıştırılır.
- Etiket gönderilir, GitHub derlemesi denetlenir.

---

## 16. Riskler

| Risk | Önlem |
|---|---|
| Seçenek çokluğu arayüzü karmaşıklaştırır | Amaç seçici ve hazır tasarımlar önde; ayrıntılar "Gelişmiş"te kapalı |
| Eski tasarımlar farklı görünür | Varsayılanlar bugünkü görünüm. Yalnızca hata düzeltmeleri (D4, D5) eski çıktıyı değiştirir; sürüm notunda yazılır |
| Zemin ve içerik ayrımı (D4, PF3) bir şablonu bozar | Bütün şablonlar önce ve sonra görsel karşılaştırmayla denetlenir |
| Yazı tipi gişe bilgisayarında yok | `fontOK` denetimi, sıradaki yazı tipine geçiş; Office yazı tipleri listelenmez |
| Fragman taraması yavaş | Yalnızca ilk eklemede ve arka planda; sonuç kaydedilir |
| Canlı doluluk geç ya da eksik | Dakikalık güncelleme. Harici satış "Dolu işaretle" ile girilmezse görünmez. "Az yer" ifadesi yaklaşık |
| Hareketli süs eski bilgisayarı yavaşlatır | Hız testi; 33 ms aşılırsa hareketi kapatma önerisi |
| Avantaj hesabı yanlış çıkar | Yalnızca tutarlı veriyle gösterilir; testli; varsayılan kapalı |
| KVKK ve güvenlik tabelası içeriği | Şablon yalnızca yer tutucu; hukuki metin işletmenin sorumluluğunda |

---

## 17. Sizden kararlar

Her sorunun yanında önerdiğim varsayılan var. Yanıt gelmezse bu varsayılanlarla ilerlerim.

1. **Sürümleme:** Beş aşama ayrı sürüm (v5.9.0–v5.9.4) mi, daha az sayıda büyük sürüm mü? → Öneri: ayrı.
2. **Lobi TV'leri:** Kaç inç, insanlar kaç metreden bakıyor? → Öneri: 55" ve 4 m (gerçek değeri siz söyleyin).
3. **Aşama 2'deki hazır tasarımlar:** → Öneri: Gişe klasik, Modern, Sade, Şık, Süslü, Retro, Yüksek okunabilirlik.
4. **Fragman başı atlama varsayılanı:** → Öneri: 6 sn + siyah kare atlama.
5. **Canlı ekranda "Az yer / Dolu" gösterilsin mi?** → Öneri: evet, sayısız.
6. **"En çok izlenenler" gönderisi satış verisini kullansın mı?** → Öneri: evet, bilet sayısı gizli.
7. **Büfe televizyonları menüyü nasıl oynatıyor?** USB'den dosya olarak mı, uygulamanın canlı ekranından mı? → MN17 ve MN12'nin canlı kısmı buna bağlı.
8. **Salon kapılarında ne var?** Kâğıt tabela mı, ekran mı? → TB1–TB2 kâğıt için, YŞ10 ekran için.
9. **Tezgâhın üstünde kaç televizyon var?** → MN10 buna göre.
10. **Açık lisanslı yazı tipleri (~1–2 MB):** → Öneri: v5.10'a kalsın.
11. **6'lı ızgarada yeni kurulum varsayılanı:** → Öneri: film kartı.
12. **Gece seansı işareti:** ✱ (bugünkü) mi, ☾ mı? → Öneri: seçenek olsun, varsayılan ✱.

---

## 18. Kapsam dışı

- **Karekod.** Aşağıdakiler çıkarıldı:
  - Rapor B'deki karekod kutusu (Tabela, Ekran, Menü).
  - "Online / karekodlu bilet geçiş noktası" tabelası.
  - Rapor A'daki "karekodla program sayfası".
  - Wi-Fi tabelası karekodsuz kalır.
- **Online bilet ve web bağlantıları.** Uygulamada online satış yok.
- **Dekupajlı dergi kapağı** (yazının karakterin arkasına girmesi). Maske gerektirir; yerine YŞ24'ün sade hali önerildi.
- **Gerçek marka adları.**
  - Tema ve süs adlarında IMAX, Kodak, MUBI, Apple TV gibi adlar yok.
  - Film şeridi süsünde marka yazısı yok.
- **Benzer temalar.** Aurora, Stüdyo gri ve menü için Zümrüt & pirinç, Karbon & turuncu, Karamel alınmadı; benzerleri var.
- **Yeni kütüphane, video motoru, internetten yazı tipi indirme.**
- **v5.7'de çıkardığınız maddeler** yeniden önerilmedi.

---

## 19. Taslak görseller

Masaüstündeki `kaynak\v5.8.4_fikir_taslaklari` klasöründe. Klasör adında eski sürüm numarası kaldı.

| Dosya | Ne gösteriyor | İlgili maddeler |
|---|---|---|
| E1_Suslu_ArtDeco_dikey_kart | Işın zemin, basamaklı çift çerçeve, köşe yelpazesi, metalik altın başlık, sekizgen saat kutuları | TS1 Süslü, TS2, TS4, TS5 |
| E2_Sade_Isvicre_tipografik_yatay | Büyük dar başlık, ince ızgara, büyük saatler, küçük afiş | TS1 Sade, YŞ17 |
| E3_Retro_marquee_harf_panosu | Ampul çerçeve, harf panosu; ad "JOHN WICK" doğru | TS1 Retro, TS2, TS4, D3 |
| E4_Afis_duvari_6_sutun_canli | Geçen seanslar gizli, sıradaki dolu, "X DK SONRA", kayan duyuru | YŞ1, CE3 |
| E5_Kalkis_tablosu_siradaki_seanslar | Pul görünümü, durum sütunu | YŞ3, CE2, CE4 |
| E6_Zaman_cizelgesi_bugunun_programi | Süreye göre kutu, çıkış saati, "Şimdi" çizgisi | YŞ4, TS4 |
| E7_Neon_gece_seansi_hikaye | Tuğla zemin, neon yazı ve çerçeve | TS1 Neon |
| E8_Editoryal_dergi_4x5 | Bülten başlığı, büyük ilk harf, alıntı, tırnaklı saatler | TS1 Editoryal, YŞ11 |
| S1_Sosyal_haftanin_en_cok_izlenenleri_4x5 | Podyum; bilet sayısı yok | SM5 |
| M1_Menu_kahraman_ve_boy_merdiveni | Kahraman menü, boy merdiveni, kampanya ve vizyon şeridi | MN5, MN6, MN11, MN12 |
| T1_Tabela_buyuk_numarali_salon_kapisi | Premium ve Sade salon kapısı | TB1, TB3 |

Raporlardan gelen yeni düzenlerin taslağı henüz çizilmedi: Lobi 70/30, gün ızgarası, salon panosu, kırpılmayan kapak, bento, diyagonal, dev bilet, hibrit menü, çok satırlı yön tabelası. İsterseniz uygulamadan önce çizerim.

---

## 20. Kaynaklar

**Benim incelememde kullandıklarım:**
- [Play Digital Signage: sinema](https://playsignage.com/solution/cinema): "Now Showing", "Today's Showtimes", "Coming Soon", büfe şablonları; kapı ekranında salon numarası, başlangıç saati, "dolu" durumu.
- [Pi Signage: tiyatro ve sinema](https://pisignage.com/usecase/theatres): seans ve büfeyi bir arada gösteren çok bölgeli yerleşim.
- [Look Digital Signage: sinema lobileri](https://www.lookdigitalsignage.com/blog/digital-signage-cinema-lobbies): gündüz ve akşam için ayrı içerik.
- [SeenLabs: hareket ve bilgi](https://seenlabs.com/blog/animation-vs-information-when-hero-shots-hurt-your-qsr-revenue): %70 durağan, %30 hareketli; fiyat beklenmeden görülmeli; "3 saniye testi".
- [DigitalSignage.com: yazı boyu ve izleme mesafesi](https://digitalsignage.com/digital_signage/docs/guides/typography-viewing-distance): harf yüksekliği ve mesafe ilişkisi, 7:1 kontrast hedefi.
- [Made Good Designs: Türkçe yazı tipi eşleşmeleri](https://madegooddesigns.com/turkish-font-pairings/): latin-ext, i/İ dönüşümü, ince tırnaklı yazılarda ğ şapkası.
- [Google Fonts deposu](https://github.com/google/fonts): açık lisanslı yazı tiplerinin Türkçe karakter ve lisans denetimi.
- [Typography Network: sinema listeleri](https://typography.network/?p=22158): film adı en büyük öğe; kısa adlarda harf aralığı; renk bloklarıyla gruplama.
- [Framer Matinee şablonu](https://www.framer.com/marketplace/templates/matinee/): filmler satırda, günler sütunda; bilet biçimli seans kartı; kayan şerit.
- [Letterform Archive: Art Deco](https://letterformarchive.org/art-deco/): yüksek kontrastlı harfler, çizgi ve şerit süsleri.
- [Print: afiş tipografisi](https://www.printmag.com/post/typography-movie-poster-design).
- [Safety Signs: sinema tabelaları](https://www.safetysignsupplies.co.uk/news/signage-integral-part-of-cinema-design~800063588.html): salon kapısında numara ve film.
- [Vikipedi: split-flap ekran](https://en.wikipedia.org/wiki/Split-flap_display): kalkış tablosu görünümü.

**Rapor A'nın andığı kaynaklar** (bağlantılar raporun kendisinde):
- BFI'ın sinema sayfası ve program kategorileri.
- Cinéma Le Palace ve Cinéma Le Douron haftalık programları.
- Cineplex Media lobi ekranı teknik belgesi:
  - 1920×1080; güvenli metin alanı 1724×972. Bu, her kenarda ~%5 pay demek; uygulamadaki %5 seçeneğiyle aynı.
  - Sessiz lobi ekranları.
- Showcase Cinemas dijital ekran örneği.

**Rapor B:** Türkiye'deki ve yurt dışındaki büyük zincirlerin ve butik sinemaların ekranlarıyla karşılaştırma yapıyor; bağlantı vermiyor.
