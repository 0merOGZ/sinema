# Sinema Bilet

*Non-profit cinema ticket, invitation, announcement automation and sale records app.*

Sinema gişesi için **taşınabilir (USB'den çalışan)** bir Windows masaüstü uygulaması. Electron ile yazıldı, kurulum ve internet gerektirmez.

Uygulamanın yaptıkları:
- Koltuk fişi satışı ve termal yazıcıdan baskı
- Davetiye bilet oluşturma ve kullanma
- Satış ve davetiye kayıtları, aylık rapor
- Personel görev listesi
- Salon anons otomasyonu

Gerçek bir sinema gişesinde geliştirildi ve kullanılıyor. İlk kurulum sihirbazı ve şablon sistemi sayesinde her sinemaya uyarlanabilir: ad, logo, salonlar, fiyatlar ve fiş tasarımı ayarlardan değişir.

> Ticari değildir. İş yerinde verimliliği artırmak amacıyla geliştirilmiştir. Tasarım ve kodlamada yapay zekâ (Claude) desteği kullanılmıştır.
> Geliştiren: **Ömer Yasir Oğuz**, [omeryasiroguz.com](https://omeryasiroguz.com/)

## İndirme

Hazır Windows paketi [Releases](https://github.com/0merOGZ/sinema/releases) sayfasındadır. ZIP'i ayıklayın, `Sinema Bilet` klasörünü belleğe kopyalayın, `Sinema Bilet.exe`'yi çalıştırın. İlk açılışta eski sürüm klasörü (ör. v3) yanındaysa kayıtlarla devam etmeyi önerir. Ayrıntılar: [docs/KULLANIM_KILAVUZU.pdf](docs/KULLANIM_KILAVUZU.pdf).

Her sürümde iki dosya yayınlanır: tam paket (`Sinema_Bilet_v…_Windows.zip`, ~100 MB) ve küçük güncelleme paketi (`Sinema_Bilet_v…_guncelleme.zip`, ~1 MB). Kurulu program Ayarlar → Güncelleme'den güncelleme paketini **internetten indirip kurabilir** ya da USB'den alabilir.

**Sistem gereksinimi:** Windows 10 veya 11, 64 bit. USB bellek en az 4 GB (8 GB önerilir). Program yaklaşık 230 MB yer kaplar. "Doğrudan" yazdırma yönteminde Excel gerekmez.

Program dijital olarak imzalı değildir; Windows SmartScreen ilk açılışta uyarı verebilir: **Ek bilgi → Yine de çalıştır**.

## Özellikler (v5.5)

| Alan | Neler var |
|---|---|
| Satış | Dokunmatik koltuk seçimi, seans butonlarında doluluk yüzdesi, tarifeler (hafta içi / hafta sonu / halk günü), "Hepsi: Tam / Öğrenci / İndirim" tek dokunuşu, iade kaydı, son fişi tekrar basma, not kutusu |
| Erişilebilirlik | Koltuk haritası klavyeyle (yön tuşları) ve ekran okuyucuyla kullanılabilir; durumlar renk + desen + simgeyle ayrılır; dar ekranda "Diğer" menüsü |
| Fiş | 5, 7 veya 9 cm; "Doğrudan" (sessiz) ya da "Excel üzerinden" yazdırma; mola notu; yazıcı nokta aralığına oturtulmuş Code128 barkod |
| Salonlar | Salon sihirbazı (sıra, merdiven, boşluk, perde) ve ızgara düzenleyici (kapalı, engelli, VIP, yataklı, çift koltuk) |
| Koltuk tipleri | Yataklı ve çift (ikili, birleşik) koltuk: haritada ve fişte farklı şekil, çift koltuk birlikte seçilir; tipe göre koltuk başı ek ücret, fişte ve kayıtta ayrı satır |
| Davetiye | Kod ve barkod, 1–6 ay geçerlilik, kısmi kullanım, gün ve salon kısıtı, isim veya telefonla arama; hak koltuk fişi basılınca düşer |
| Görevler | Personel ve grup, adil rotasyon, izin günleri; her gün / belirli günler / haftada N kez / 2 haftada 1 / ayda 1; A4 ve Excel çıktısı |
| Anons | Her salona ses dosyası; seans saatlerinde otomatik çalar, yeniden açılışta tekrar çalmaz |
| Güvenlik ve bakım | Güncelleme paketinde SHA-256 denetimi, güncelleme / geri dönüş öncesi kayıt kopyası, hata günlüğü (dışa aktarılabilir), geçmiş yılları arşivleme, test fişi paketi |
| Veri | `Data\` (JSON) ve `Yedek\` (14 günlük + 12 haftalık, en fazla 10 dakikada bir), ikinci yedek konumu, bozuk dosya onarımı, tek gişe kilidi, kapanışta bekleyen kayıtların yazılması, `.xlsx` dışa aktarma |
| KVKK | Davetiye telefonu isteğe bağlı; işi biten davetiyelerin telefonu ayarlanan süre sonra (varsayılan 90 gün) otomatik silinir |
| Kayıt taşıma | İlk açılışta seçim: eski sürüm klasörüyle devam / v2 / başka konum / sıfırdan; önizleme ve veri sürümü ekranı; kayıtları başka konuma kaydet ve başka bilgisayarda al |
| Rapor | Pano (ciro, bilet türleri, doluluk, en çok satan film ve seans, davetiye kullanımı, salon performansı), bu hafta / geçen hafta ve bu ay / geçen ay karşılaştırması; Günlük kapanış, Aylık özet, Davetiye kullanımı raporları (PDF / Excel / yazdır) |
| Güncelleme | İnternetten indir ve kur (GitHub Releases, yalnızca basınca) ya da USB paketi; her güncellemede eski sürüm `Yedek\Surum`'a alınır, tek tıkla geri dönülür; sinemaya özel logo ve şablon korunur |
| Gişe (v4.3) | Bugün ekranı ve uyarılar; ileri tarihli satış; satış kapanışı; yaş sınırı uyarısı; yan yana boş koltuk bulma; ödeme tipi (nakit / kart / havale); bilet değiştirme (fark hesabı); kısmi iade, seans iadesi, davetiye hakkını geri verme; kapanış fişi (gün / vardiya); fiş numarası, gelişmiş arama, sayfalama |
| Program ve anons (v4.3) | Reklam + fragman süresi, çakışma kontrolü, program şablonları, programı / salon yerleşimini kopyalama; ek anonslar, film başlangıcına göre anons, ses testi; ikinci ekranda seans panosu |
| Güvenilirlik (v4.3) | Kayıt yazılamazsa uyarı, yedek sağlığı, yedek doğrulama, geri yükleme önizlemesi, açılışta veri kontrolü, denetim kaydı (önce → sonra, bilgisayar), destek paketi; yazıcı profilleri, yazdırma hatasında tekrar dene; fişte görünecekler, İngilizce satır; dokunmatik mod; modüller; CSV |
| Bilet (v5) | Bilet doğrulama: 7-8 haneli numarada günün 4 haneli kodu (anahtardan otomatik ya da elle), üst çubukta gün kodu, numara kontrolü; metin odaklı bilet teması (öğe, hiza, boyut, koltuk yazımı, yazı tipi, süs barkod) |
| Şikayet ve görev (v5) | Şikayet / tavsiye / teşekkür kayıtları (Bugün, kapanış fişi, raporlar); görev listesi 1-2-3 hafta / 1-2-3 ay, iş yükü ve yüke göre adil dağıtım |
| Tabela (v5) | Uyarı, bilgilendirme, yön ve yasak tabelaları: hazır metinler, piktogramlar, renk, çerçeve; A4 / A3, 2 × A4 / 4 × A4 bölme; PDF, PNG, JPG, Word |
| Ekran içerikleri (v5) | Televizyon ve monitörler için film videosu ve afişi: dikey / yatay film kartı, 3-6-9 fragman ızgarası, kaydırmalı vitrin; MP4 (H.264, ek program olmadan), PNG, JPG; döndürülmüş dosya; canlı ekran; program aktarma; sistem testi |
| Ekran stüdyosu (v5.1) | Bölüm sırası ve yükseklikleri, hazır düzenler, salon etiketi ve madde madde saatler; 6 / 9 ızgarada fragman ya da kart, 4'lü afiş; 16:9 / 16:10 / 4:3 / özel oran, güvenli kenar, yazı tipi, izleme mesafesi uyarısı; sinema kimliği; medya paketi dışa / içe aktarma |
| İçerik stüdyosu (v5.5) | 6 afiş teması; vizyon afişinde satır kartı, saat kutusu ve alt not; Bakanlık biçiminde yaş ve içerik işaretleri (istenirse resmî dosyalar); sosyal medya: 8 şablon (haftalık program, bugün, haftanın filmi, yakında, konu, tiyatro / etkinlik, bayram, hatırlatma), 4 boyut, paylaşım metni ve etiketler (otomatik paylaşım yok) |
| Yedek ve gün sonu (v5.1) | Belgeler'e saatlik yedek (güncel / önceki gün / hafta); gün sonu kontrol listesi (ödeme tipi, iade, şikayet, görev, yedek, kasa sayımı), kapanış fişi ya da PDF + Excel rapor; görevlerde "yapıldı" |
| Veri envanteri (v5.1) | Hangi kayıt nerede, ne kadar ve neden tutuluyor; geçmiş günlerin satış, şikayet, davetiye, kapanış ve görev listelerini önce kopya alıp sayı yazarak onaylayıp silme |
| Erişilebilirlik (v5.2) | Klavyeyle satış (yön tuşları, + / −, F6 bölgeler, Ctrl+1…9), ekran okuyucu bildirimleri, yazı boyutu %90–130, dokunmatik mod pencerelerde, dar ekran düzeni; anlaşılır hata mesajları ve kodları (H01…H99) |
| Vizyon (v5.3–5.4) | Cuma – Perşembe ya da tek gün programı; salon kartları ve 15 dakikalık zaman çizelgesi; 4 adımlı yeni hafta sihirbazı; film kartları (format, süre, hafta, dil, yaş, şirket, mola, jenerik, dosyası olan salonlar); gece seansları; salon boşalma saati ve temizlik uyarısı; satışa aktarma; vardiya notları; A4 yatay PDF / PNG; Ekran'da metin odaklı vizyon afişi |
| Kurulum (v5.4) | İlk açılışta bu bilgisayardaki kayıtla devam, kayıt aktar, sıfırdan ya da 9 adımlı kurulum rehberi (işletme, logo, salonlar, koltuk tipleri, fiyatlar, yazdırma, modüller, yedek, vizyon) |
| Görünüm | Dört tema: Sade (varsayılan), Klasik (v2/v3 kırmızı-siyah, emojili), Gece (koyu), Kurumsal (açık, marka rengi vurgulu) |

## Proje yapısı

```
├── src/                  Uygulama kaynağı (paketlenmiş exe'de resources/app)
│   ├── main.js           Ana süreç: taşınabilir veri, yedek, kilit, yazdırma, güncelleme, IPC
│   ├── preload.js        window.db köprüsü (contextIsolation + sandbox)
│   ├── index.html, app.css
│   ├── defaults.js       Genel şablon (örnek 5 salon, tarifeler, marka)
│   ├── xlsx.js           Bağımlılıksız .xlsx üretici (fiş, davetiye, tablolar)
│   ├── mantik/           Arayüzden bağımsız hesaplar (tarayıcıda <script>, testte require): tarih, koltuk, gorev, vizyon, satis (yan yana koltuk, kısmi iade, kapanış, çakışma, ısı haritası), denetim (açılış veri kontrolü)
│   ├── depo.js           Kayıt klasörü işlemleri: eski sürümü bulma, önizleme, içe / dışa aktarma
│   ├── guncelle.js       Güncelleme paketi: doğrulama, kurulum, sürüme dönme
│   ├── logo.png          Genel logo
│   └── js/               Arayüz: icons, core, fis, satis, kayit, davetiye, ayarlar, gorev, anons, surumler, hakkinda, veri, rapor, boot
├── test/                 node:test birim testleri (ek paket gerektirmez)
├── scripts/
│   ├── paketle.js        Windows x64 paketi ve zip'i (ozel/ şablonuyla ya da --genel)
│   ├── kilavuz.js        Ekran görüntülü kullanım kılavuzunu üretir (uçtan uca duman testi)
│   └── kontrol.js        JS sözdizimi kontrolü
├── docs/
│   ├── KULLANIM_KILAVUZU.pdf    Ekran görüntülü kılavuz (npm run kilavuz ile üretilir)
│   ├── GORSEL_ENVANTER_V2.pdf   Bütün ekranlar, çıktılar, temalar, ikonlar ve uyarılar kodlarıyla (aynı komutla)
│   ├── kilavuz/kilavuz.html     Kılavuzun kaynağı
│   ├── PLAN_V3.md               v3 özellik planı
│   └── SOHBET_OZETI.md          Projenin geliştirilme süreci
├── .github/workflows/ci.yml     Her push'ta test; v* etiketinde Windows paketi → Releases
└── ozel/                 (git'e eklenmez) sinemaya özel defaults.js, logo.png ve belgeler
```

## Geliştirme

Gereksinimler: Node.js 18 veya üstü, npm.

```powershell
npm install
npm start          # geliştirme modu; veriler ./dev-data/ klasörüne yazılır
npm test           # sözdizimi kontrolü + birim testleri
npm run kilavuz    # örnek verilerle tüm ekranları açar, kılavuz PDF'ini yeniden üretir
```

Veri klasörünü değiştirmek için `MSB_BASE` ortam değişkeni kullanılabilir. `MSB_TEST=1` verilirse kapanış penceresi gösterilmez.

## Kendi sinemanız için paket

`ozel/` klasörü git'e eklenmez. İçine koyduğunuz dosyalar paketlemede genel şablonun yerine geçer:

- `ozel/defaults.js`: salon planları, fiyatlar, marka (biçim için `src/defaults.js`)
- `ozel/logo.png`: varsayılan logo (600 × 200, siyah, şeffaf zemin)

```powershell
npm run build              # dist/Sinema Bilet/  (exe + boş Data\ ve Yedek\ + kılavuz + lisans)
npm run build:zip          # ayrıca release/ altına zip
npm run build:genel        # ozel/ olsa bile genel şablonla (paylaşım için)
```

## Sürüm yayınlama

1. `src/package.json` içindeki `version` ve `surumNotlari`'nı, `src/js/surumler.js`'deki sürüm geçmişini güncelleyin.
2. Etiketi gönderin:

```powershell
git tag v5.9.2
git push origin v5.9.2
```

GitHub Actions testleri çalıştırır, genel şablonla tam paketi ve güncelleme paketini derleyip Releases sayfasına ekler. Kurulu programlar Ayarlar → Güncelleme → "Yeni sürüm var mı?" ile güncelleme paketini bulur ve kurar. Çalışma zamanı (Electron) değişen büyük sürümlerde program tam paketi önerir; yeni klasöre ayıklanıp ilk açılışta "kayıtlarıyla devam et" seçilir.


## Lisans

[PolyForm Noncommercial 1.0.0](LICENSE.md): ticari olmayan amaçlarla ücretsiz kullanılabilir, değiştirilebilir ve paylaşılabilir; satılamaz. Electron ve Chromium'un kendi lisansları paketteki `LICENSE.electron.txt` ve `LICENSES.chromium.html` dosyalarındadır.

## Sürüm geçmişi

- **v5.9.2:** Vizyon programında saatler sütun genişliğine göre dizilir ve büyür (sağda boşluk kalmaz); YENİ rozeti film başına seçilir; sosyal medya afişli listesinde afişler aynı boyda; fragmanlı videolar gerçek hızında ve ses görüntüyle aynı; sosyal medya videosunda 60 sn ve 2 dk.
- **v5.9.1:** Her şablon hem televizyon hem sosyal medya için: Ekran şablonlarında sosyal medya boyutları (1:1, 4:5, 9:16, 16:9) ve paylaşım metni; sosyal medya şablonlarında televizyon kullanımı (dik TV için döndürülmüş 1920 × 1080, kenar payı, eski TV MP4); TV'nin açmadığı video boyutu uyarısı.
- **v5.9.0:** Ekran'da hazır tasarımlar (13 paket), temadan bağımsız süsler, yeni salon etiketi ve saat kutuları; 8 yeni tek film düzeni ve 9 yeni pano (afiş duvarı, sıradaki seanslar, gün ızgarası, lobi, salon kapısı…); canlı ekranda kayan yazı, saat, giriş durumu, AZ YER / DOLU ve ekran sırası; sosyal medyada kırpılmayan kapaklar, Reels, kampanya, replik, bitiş kartı; Menü'de kahraman, hibrit, boy merdiveni, rafsız kart ve kafe düzenleri, yeni temalar, çoklu TV seti ve canlı ekran; Tabela'da yeni salon kapısı, 6 stil, çok satırlı yön, setler ve 21 yeni hazır metin.
- **v5.8.3:** Vizyon programında uzun saat satırları alta geçer ve yazı büyür; 6'lı fragman ızgarasında salon ve dil tek etikette, saatler büyük; açık vurgulu temalarda okunur dil yazısı; film konusu ve hatırlatma metni düzeltmeleri; Cam saat kutusu.
- **v5.8.2:** Salon bilgisini gizleme (saatler birleşir ve büyür); Ölçü adımında TV kenar payı (%3 / %5 / %8); sosyal ve menü videosuna isteğe bağlı müzik, 12 / 15 / 30 sn; haftalık programla birlikte afiş görselleri.
- **v5.8.0:** Excel'den vizyon sihirbazı (devam eden filmler, sütun silmeden yapıştırma, aynı film tanıma); satışı etkilemeyen taslak program ve taslaktan afiş; afişte kısa dil ve eşit saat ızgarası; eski filmlerin medyasını temizleme; yeni Menü stüdyosu (pano, büyük + küçük, fiyat listesi; PNG / PDF / MP4).
- **v5.7.0:** Bugün'de canlı salon durumu (mola, jenerik, temizlik); gişe / harici doluluk; sürükleyerek koltuk seçimi; haftanın paylaşımlarını toplu üretme; yeni üst çubuk ve kısayol kartı (F12); sade satış ekranı, yeni ciro grafiği, temaya uyan seans panosu; Ayarlar'da İşletme ve satış / Görünüm ve modüller.
- **v5.6.0:** Ekran stüdyosu adım adım; yeni yerleşimler, 13 ton ve Afişten, yazı karakterleri, kadraj; hareketli hikâye ve kaydırmalı set; paylaşım programı ve Bugün paylaş; tabelada şablon görünümleri, fiyat ve salon kapısı tabelası.
- **v5.5.2:** Ödeme tipi kapalıyken kayıt, Bugün, kapanış, rapor ve Excel'de ödeme şekli görünmüyor.
- **v5.5.1:** Ödeme tipi kapalıyken bilette İşlem No'nun yanında ödeme şekli yazılmıyor.
- **v5.5.0:** İçerik stüdyosu: 6 afiş teması, satır kartı, saat kutusu ve otomatik alt not; Bakanlık biçiminde yaş ve içerik işaretleri; sosyal medya için 8 şablon, 4 boyut, paylaşım metni ve etiketler.
- **v5.4.0:** İlk açılışta 4 seçenek ve 9 adımlı kurulum rehberi; yeni yaş sınıfları (6A … 18+) ve ayarlanabilir yaş sorusu; salon boşalma saati, temizlik uyarısı ve çakışma; Vizyon'da salon kartları, 15 dakikalık zaman çizelgesi ve yeni hafta sihirbazı; Bugün'de Yapılacaklar / Öneriler / Yaklaşan seanslar; sabit üst menü; küçük ekranda satış düzeni; Enter ile işlem; 300'ü aşkın kategorili replik.
- **v5.3.0:** Vizyon sekmesi: Cuma – Perşembe ya da tek gün programı, film bilgileri (format, dil, şirket, mola, jenerik), film × salon dosya tablosu, gece seansları, önceki programdan alma, satışa aktarma, vardiya notları, A4 yatay PDF / PNG ve Ekran'da vizyon afişi; Film & Seans ayarları Vizyon'a taşındı.
- **v5.2.0:** Klavyeyle satış (yön tuşları, sayaçta + / −, F6, Ctrl+1…9), ekran okuyucu bildirimleri, yazı boyutu, dokunmatik mod pencerelerde, dar ekran düzeni, anlaşılır hata mesajları ve kodları, Kurumsal tema ve vurgu rengi, tasarım değişkenleri ve dört uyarı tipi; metin bilette film repliği, önizleme ile baskıda aynı doğrulama numarası ve barkod.
- **v5.1.0:** Ekran stüdyosu 2.0 (bölüm sırası ve yükseklikleri, salon etiketi, 6 / 9 ızgarada kart, afiş ızgarası, ekran oranları, güvenli kenar, yazı tipi, izleme mesafesi, sinema kimliği, medya paketi), Belgeler'e saatlik yedek, gün sonu kontrol listesi ve kasa sayımı, görevlerde "yapıldı", veri envanteri ve güvenli silme, lejant ve ödeme dökümü düzeltmeleri.
- **v5.0.0:** Bilet doğrulama kodu, metin odaklı bilet teması, şikayet ve tavsiye kayıtları, görev listesinde iş yükü ve 1-3 ay, tabela stüdyosu (PDF / PNG / JPG / Word, A4 bölme), ekran içerikleri (MP4 / PNG / JPG video ve afiş, canlı ekran, program aktarma, sistem testi), uygulama içi "Nasıl kullanılır".
- **v4.3.0:** Gişe operasyonları (ileri tarihli satış, satış kapanışı, yaş uyarısı, yan yana koltuk, ödeme tipi, bilet değiştirme, kısmi / seans iadesi, kapanış fişi, fiş no ve arama), Bugün ekranı, ısı haritası ve iade raporu, CSV, program şablonları ve çakışma kontrolü, ek anonslar, seans panosu, yedek sağlığı ve doğrulama, açılış veri kontrolü, denetim kaydı, destek paketi, yazıcı profilleri, fiş şablonu, dokunmatik mod, modüller.
- **v4.2.2:** Ayarlar → Fiş & Mola'da düzenlenebilir replik havuzu (ara, ekle, sil, varsayılana dön); üst menüde yer oldukça bütün sekmeler, "Diğer" yalnızca sığmadığında.
- **v4.2.1:** Koltuk fişinin altında rastgele kısa film repliği (100 replik, ayardan kapatılabilir); ilk açılış ekranındaki yeniden boyutlama hatası düzeltildi; zip'te `KURULUM.txt`.
- **v4.2.0:** Satışta F1–F5 kısayolları, Adım 1/2/3, belirgin seçili koltuk, dolu koltuk ipucu, basmadan önce kontrol; panoda salon / film filtresi ve ortalama bilet; iade nedeni zorunlu; büyük koltuk modu; doluluk geçmişi, çift / kapalı koltuk, dolu + yataklı ve eksi ek ücret düzeltmeleri; Excel fişinde koltuk şekilleri; güncellemede SHA-256 ve öncesinde kayıt kopyası; hata günlüğü; yıl arşivi; test fişi paketi; görsel envanter V2; hesaplama kodu `src/mantik/` modüllerinde.
- **v4.1.0:** İlk açılışta eski sürüm klasörünü bulup önizlemeyle kayıtları alma, sıfırdan başlama seçeneği; kayıtları başka konuma kaydetme / başka konumdan alma; rapor panosu, doluluk, karşılaştırma ve hazır raporlar (Günlük kapanış, Aylık özet, Davetiye kullanımı); Satış Kayıt'ta bilet türü adetleri; 2 aylık görev listesi; internetten ya da USB'den güncelleme ve sürüme dönme; üç tema (Sade, Klasik, Gece); yataklı ve çift koltuk tipleri (şekil, birlikte satış, ek ücret); Hakkında'da sürüm geçmişi.
- **v4.0.0:** Genel ad (Sinema Bilet) ve şablon/özel ayrımı; dar ekranda "Diğer" menüsü, tek ikon ailesi, büyütülmüş yardımcı yazılar, klavye ve ekran okuyucuyla koltuk haritası; davetiye hakkı fiş basılınca düşer; sıra adı değişikliği hataları, ay sonu taşması, kapanışta kayıt kaybı riski, anons tekrar çalma düzeltildi; 2 haftada 1 / ayda 1 görevler; KVKK telefon silme; yedekler en fazla 10 dakikada bir; güncelleme kontrolü; birim testleri, CI ve ekran görüntülü kılavuz üretici; lisans.
- **v3.0.0:** Taşınabilir yapı, tarife yönetimi, salon sihirbazı, görev listesi, anons sekmesi, ilk kurulum sihirbazı, Hakkında penceresi, PDF kılavuz.
- **v2:** Koltuk Fişi ve Davetiye Bilet uygulamaları birleştirildi; aylık rapor ve otomatik yedek eklendi.
- **v1:** Aslında tek program değil, 2–3 ayrı programdı: Koltuk Fişi, Davetiye Bilet ve ayrıca Anons Otomasyonu.
