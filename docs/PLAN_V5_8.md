# v5.8 planı

Kaynak: 10 Aralık Perşembe akşamı 11–17 Aralık vizyonu hazırlanırken yaşanan zorluklar ve yeni Menü alanı isteği.

## A. Vizyonu hazırlamak

1. **Excel'i olduğu gibi yapıştırma:** dağıtımdan gelen tablo (LOKASYON, SALON, KAPASİTE, FİLM, FORMAT, SÜRE, HAFTA, DİL, SEANSLAR, CUM/CTESİ, FİLM ŞİRKETİ) sütun silmeden çözümlenir.
   - "S1/3D" Salon 1 olur.
   - Kapasite atlanır.
   - HAFTA sütunu filmin haftası olur.
   - DİL sütununda ALTYAZILI, TÜRKÇE ve DUBLAJ tanınır; altyazılı artık filmin adına karışmaz.
   - CUM/CTESİ sütunu gece seansı olur.
   - Format ve şirket boş film bilgisine yazılır.
2. **Aynı film, farklı yazılış:** "2 Aile Arasında", "Aile Arasında 2" ve "2 AİLE ARASINDA" tek film sayılır.
   - Büyük/küçük harf, Türkçe harf, noktalama ve kelime sırası eşlemeyi bozmaz.
   - Çok benzeyen adlar çözümleme önizlemesinde "katalogdaki şu film mi?" diye önerilir.
   - Katalogda zaten çoğalmış filmler için "Aynı film olabilir → birleştir" aracı eklenir.
3. **Yeni hafta sihirbazı, sırayla:**
   - Tarih: 7 gün, tek gün ya da özel aralık; gece seansı günleri de burada seçilir.
   - Geçen haftadan devam eden filmler: tıklayıp seçilir; salon ve saatleri hazır gelir ve değiştirilebilir.
   - Excel'den yapıştır: devam eden filmlerin satırları yapıştırılanla güncellenir.
   - Salon ve saatler.
   - Yeni filmlerin eksik bilgileri: süre, yaş, dil, afiş ve fragman.
   - Kontrol, ardından "Taslak (yalnızca afiş için)" ya da "Satışa aktar".
4. **Satıştan bağımsız program:** taslak program satışı hiç etkilemez. Afiş, ekran ve A4 çıktısı taslaktan da yapılır, iş bitince taslak silinebilir. Program kartında durum açıkça yazılır.
5. **Sonraki haftaya kopyala:** programın filmleri (hafta +1) ve saatleriyle bir sonraki dönem için taslak oluşur.
6. **Film dosyası (DCP) yalnızca hatırlatma:** satışı da afişi de engellemez, uyarı sayısına girmez, küçük gri not olarak görünür.

## B. Afiş ve ekran

7. **Saatler nereden geliyor:**
   - Ekran'daki film şablonları (dikey, yatay, ızgara, vitrin) saatleri "Bugünün satış programı"ndan ya da seçilen vizyon programından (taslak dahil, hafta ya da tek gün) alır.
   - Vizyon'daki "Afiş / video…" düğmesi o programı seçili getirir.
   - Filmler kartında kaynak tek satırla yazar.
8. **Kısa dil etiketi:** afişte TÜRKÇE DUBLAJ yerine DUBLAJ; ALTYAZILI, TÜRKÇE ve ORİJİNAL olduğu gibi yazılır. Uzun etiket yazıyı küçültmez.
9. **Saat bloğu:** saatler bloğa eşit aralıklı ızgarayla yerleşir. Az saatte büyür, çok saatte satırlara bölünür.
10. **Film listesinde kalabalık olmasın:**
    - Filmler · afiş ve fragman kartında yalnızca bu hafta, gelecek haftalar ve son 2 haftada oynayan filmler görünür.
    - Eskiler "Eski filmler (N)" altında kapalı durur; medyaları toplu silinebilir.

## C. Menü (yeni alan)

11. **Menü sekmesi:** Afiş, Ekran ve Tabela'nın yanında.
    - Ürünler ve boy fiyatları.
    - Menüler: ad, içerik ve fiyat.
    - Menü içeceği notu (ör. "kola ya da dolaptan dilediğiniz içecek").
    - Ürün ve içecek görselleri (PNG ya da JPG).
12. **Çıktılar:**
    - Fiyat listesi: A4 dikey ya da yatay; PDF, PNG ya da JPG; renkli ya da sade.
    - Menü panosu: televizyon için 1920×1080 ya da 1280×720, monitör için 1080×1920; 1–4 menü.
    - "Büyük + küçük": bir ekranda iki menü, biri büyük.
    - Her menü için ayrı görsel.
    - Video: 30 sn – 3 dk, sabit ama hafif canlı (fiyat parlaması, yüzen mısır taneleri).
13. **Sihirbaz ve güncelleme:**
    - Hızlı başlangıç şablonu.
    - Toplu fiyat değişikliği (% ya da ₺, yuvarlama).
    - "Hepsini üret": fiyat değişince bütün çıktılar tek klasöre yeniden üretilir.

## D. Sürüm

14. Testler, kılavuz sayfası (örnek veriyle), sürüm notları, v5.8.0 etiketi.
