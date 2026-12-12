/* ===== v5: Nasıl kullanılır — Hakkında penceresinde alan alan yardım ===== */
const HELP = [
  ["bugun", "Bugün", "home", [
    "Günün cirosu, bilet sayısı, kasa (net) ve doluluk tek bakışta.",
    "Yapılacaklar: kurulum rehberinde sonraya bırakılan adımlar (Aç / Yapıldı), akşam kapanış fişi, yarının vizyon programı, günün görevleri.",
    "Uyarılar: yedek sorunu, yaklaşan fiyat değişikliği, seansı olmayan salon, filmi seçilmemiş seans, açık şikayet. Öneriler: ikinci yedek, süresi ya da yaş sınıfı girilmemiş film, kısa seans arası. \"Aç\" ilgili yere götürür.",
    "Yaklaşan seanslar (5 saat): saat, salon, film, satılan / kapasite.",
    "Kapanış fişi ve Seans panosu (ikinci ekranda bugünün seansları) düğmeleri buradadır."]],
  ["vizyon", "Vizyon", "film", [
    "Cuma – Perşembe haftalık vizyon programı ya da tek gün / özel aralık programı (ör. Perşembe özel gösterim). Hafta numarası elle düzeltilebilir.",
    "Filmler kart olarak görünür; \"Ayrıntılar\": format, süre, hafta, dil, yaş, film şirketi, mola dakikası (ör. 45. dk), jenerik (sondan dakika; boşsa ortalama) ve dosyası olan salonlar. Oynadığı salonda dosya işaretsizse kart kırmızı çerçevelidir.",
    "Her salon bir kart: film, dil, her gün saatleri ve gece saatleri. Zaman çizelgesinde (15 dakikalık kareler) boş kareye tıklayınca saat, seçili (●) filme eklenir; koyu gri dolu, açık gri temizlik. \"Gece seanslı gün\" gece saatlerini gösterir.",
    "Salon boşalma saati = seans + reklam + film + mola − jenerik. Sıradaki seansa kalan süre kartta yazar; en az temizlik süresinden kısaysa uyarı, eksiye düşerse çakışma. Süreler \"Süreleri değiştir\"den.",
    "Yeni program 4 adımlı sihirbazla: tarih, filmler (önceki programdan, hafta +1), salon & saatler (önceki saatler istenirse gelir), kontrol & satışa aktar. \"Metinden doldur\" ile liste yapıştırılabilir.",
    "\"Satışa aktar\" denince o tarihlerde satış ekranının salon, saat ve filmleri bu programdan gelir; program olmayan günlerde sabit program (Filmler ve sabit program) geçerlidir.",
    "Notlar sonraki vardiyaya kalır. A4 yatay PDF, A4 görsel (PNG) ve yazdırma; \"Afiş / video\" Ekran sekmesinde metin odaklı vizyon afişini (yatay / dikey, 16:9 · 16:10 · 4:3; video, PNG, JPG, PDF) açar."]],
  ["satis", "Satış", "ticket", [
    "Salon → seans → koltuk → bilet türü sırasıyla satılır; tutar kendiliğinden hesaplanır.",
    "Gün düğmeleriyle ileri tarihli satış yapılır; bilete seans günü basılır.",
    "\"Yan yana\" düğmeleri (2–6) boş blok bulur; Koltuk seç / Dolu işaretle modları vardır.",
    "Ödeme tipi (nakit / kart / havale) toplam kutusundadır; kapanış fişinde ayrı toplanır.",
    "Yazdırma kutusunda \"Görsel bilet / Metin bilet\" seçilir; seçim değiştirilene kadar kalır.",
    "Kısayollar: F1 fiş yazdır · F2 yeni · F3 seçimi temizle · F4 önizle · F5 son fişi tekrar yazdır.",
    "Yaş sınıfı rozeti her zaman görünür. Genel, 6A, 6+, 10A, 10+, 13A, 13+, 16+, 18+: \"A\" sınıflarında yaş altı izleyiciler aile eşliğinde girebilir. Yaş sorusu aynı film için ayarlanan aralıkta bir kez sorulur (varsayılan 6 saat).",
    "Satış kapanış süresi, yaş uyarısı ve ödeme tipi seçimi Ayarlar → İşletme ve satış → Satış kuralları'ndan ayarlanır.",
    "Ayarlarda ve pencerelerdeki yazı kutularında Enter yanındaki işlemi yapar (Ekle, Kaydet); satış ekranında Enter koltuk ve düğme seçer."]],
  ["skayit", "Satış Kayıt", "list", [
    "Dönem seçin, arama kutusuna fiş no (#12), koltuk (E9), tutar, film ya da kod yazın.",
    "Satır sonundaki bağlantılar: tekrar yazdır, Değiştir (seans / koltuk değişimi), İade (tam ya da koltuk koltuk kısmi).",
    "Kapanış fişi: önce gün sonu kontrol listesi (ödeme tipi eksik satışlar, iade ve değişim, açık şikayet, günün görevleri, yedek, isteğe bağlı kasa sayımı), sonra fiş ya da rapor (PDF + Excel). Saat aralığı girilirse vardiya kapanışı olur.",
    "Bu dönemi kalıcı sil: yalnızca geçmiş günler silinir; önce tam kopya alınır ve silinecek kayıt sayısı yazılarak onaylanır.",
    "Seans iadesi: iptal edilen seansın tüm biletlerini tek seferde iade eder.",
    "Excel / CSV masaüstüne kaydedilir."]],
  ["dolustur", "Davetiye", "mail", [
    "Kişi sayısı, kim adına ve son kullanım tarihi girilir; 7 haneli tek kullanımlık kod ve barkod üretilir.",
    "Gün ve salon kısıtı konabilir; telefon isteğe bağlıdır ve süresi dolunca silinir (KVKK)."]],
  ["dkullan", "Kullan", "check", [
    "Kodu yazın ya da barkodu okutun; geçerlilik, kalan hak ve kısıtlar görünür.",
    "Kod yoksa isim / telefonla aranabilir. Kullanınca kullanım fişi basılabilir."]],
  ["dkayit", "Dav. Kayıt", "archive", ["Tüm davetiyeler, durumları (geçerli / kısmen / kullanıldı / süresi doldu / iptal) ve arama; Excel'e kaydedilir."]],
  ["gorev", "Görevler", "tasks", [
    "Personel sekmesinde kişileri ve gruplarını (Full-time, Part-time…) ekleyin; izinleri girin.",
    "Görevler sekmesinde her görevin sıklığını, kaç kişilik olduğunu, iş yükünü (hafif 1 · orta 2 · ağır 3) ve kimlerin sorumlu olduğunu (kişi ya da grup) seçin.",
    "Görev listesi: 1 / 2 / 3 hafta ya da 1 / 2 / 3 ay için oluşturulur. Dağıtım yüke göre adildir: ağır iş alan kişiye hafif işler daha az düşer.",
    "Adalet özetinde herkesin görev sayısı ve yük puanı görünür; hücreye dokunup kişiyi elle değiştirebilirsiniz.",
    "Hücreye dokunup \"Yapıldı\" işaretleyin (gün sonu kontrol listesinden de olur); yapılanlar listede yeşil, Excel'de ✓ görünür.",
    "A4 yazdır ve Excel; Seans görev listesi ayrı bir A4 çıktısıdır."]],
  ["anons", "Anons", "sound", [
    "Her salona \"film başlıyor\" ses dosyası seçin; seans saatinde (ya da seçtiğiniz dakika önce) lobide çalar.",
    "Ek anonslar: tüm seanslarda X dakika önce çalacak ortak sesler.",
    "Anons yalnızca program açıkken ve ANONS AÇIK iken çalar."]],
  ["rapor", "Rapor", "chart", [
    "Pano: dönem, salon ve film filtresiyle ciro, doluluk, ısı haritası, koltuk tipleri.",
    "Aylık rapor ve Hazır raporlar: günlük kapanış, aylık özet, davetiye, iade, şikayet ve tavsiye (PDF / yazdır / Excel / CSV)."]],
  ["geri", "Şikayet", "chat", [
    "Tür (şikayet / tavsiye / teşekkür), konu, isteğe bağlı salon ve seans, metin ve iletişim girilir.",
    "Şikayetler \"açık\" başlar; çözülünce nasıl çözüldüğü yazılır. Açık şikayet sayısı menüde ve Bugün ekranında görünür.",
    "Kapanış fişinde, günlük ve aylık raporda, Hazır raporlar → Şikayet ve tavsiye'de (haftalık / aylık) yer alır."]],
  ["tabela", "Tabela", "sign", [
    "Hazır metinlerden birini seçin ya da şablonla (bilgilendirme, yön, uyarı, yasak, duyuru) başlayın.",
    "A4 / A3, yatay / dikey; büyük tabela için 2 × A4 ya da 4 × A4'e bölüp kesim çizgisiyle basın.",
    "Çerçeve, yuvarlak köşe, ana renk, yazı tipi, ikon (piktogram ya da emoji), yön oku, logo ve konum yazısı seçilir.",
    "*yıldız* arasındaki kelimeler ana renkte basılır. Yazılar sayfaya sığana kadar kendiliğinden küçülür.",
    "Çıktı: PDF (birebir), PNG / JPG, Word (düzenlenebilir), doğrudan yazdır. \"Tabelalarım\"a kaydedip sonra yeniden basın.",
    "Stil: Standart, Sade, Koyu lüks, Art Deco, Mimari yön, Güvenlik bandı, Aile. \"Ekran'daki tasarıma uy\" Ekran'da seçili hazır tasarıma uyan stili seçer.",
    "Salon kapısı (programdan): dev numara, bugünün filmleri, afiş, yaş simgeleri ve saatler; bütün salonlar tek PDF. Yön şablonunda çok satırlı yön; uyumlu setler tek PDF'te basılır."]],
  ["ekran", "Ekran", "monitor", [
    "Her filme afiş (PNG / JPG) ve fragman (MP4) ekleyin; dosyalar Medya klasöründe durur, yedeğe girmez.",
    "Şablonlar: dikey film kartı, yatay film, 3 / 6 / 9'lu ızgara (fragman ya da film kartı), 4'lü afiş, kaydırmalı vitrin ve vizyon programı (bütün hafta ya da tek gün; PDF çıktısı da var).",
    "Gelişmiş düzen: isim, fragman, afiş ve saat bölümlerinin sırası ve yüksekliği (%); hazır düzenler. Önizlemede odak noktasını sürükleyerek afiş / fragman kırpması ayarlanır.",
    "Ekran oranı (16:9, 16:10, 4:3, özel), güvenli kenar, yazı tipi ve sinema kimliği (logo, şube, alt yazı, marka rengi). İzleme mesafesine göre yazı küçükse uyarır.",
    "Medya paketi: program, afiş ve fragmanları tek klasöre çıkarır; ofis bilgisayarında içe aktarılır.",
    "Saatler, salon ve yaş sınırı programdan gelir; film başına elle de yazılabilir. Gişe programı USB ile ofis bilgisayarına aktarılır.",
    "Çıktı: MP4 uyumlu, MP4 eski TV, PNG, JPG; dikey monitör için 90° döndürülmüş dosya. Kayıt yeri olarak USB seçilebilir.",
    "Canlı ekranda oynat: PC'ye bağlı ikinci monitörde video üretmeden oynatır. Gelişmiş'te kayan duyuru yazısı ve köşede saat; seansa 15 dk kala \"giriş başladı\", satışa göre AZ YER / DOLU. Ekran sırası ile saate göre farklı ekranlar sırayla oynar.",
    "Hazır tasarımlar (Gişe klasik, Modern, Sade, Şık, Süslü, Retro, Yüksek okunabilirlik…) tema, yazı, süs, salon etiketi ve saat kutusunu birlikte seçer; sonra tek tek değiştirilebilir.",
    "Tema: Mor Yıldız, Mordan Siyaha, Altın-Siyah, Perde, Koyu Kırmızı, Açık Kurumsal ya da Klasik. Vizyon programında düzen (liste / satır kartı), saat kutusu (yalın / çerçeveli / dolu) ve alt not (gece notu, telefon, adres, kendi metniniz).",
    "Yaş ve içerik işaretleri Bakanlık biçimindedir (şiddet veya korku, cinsellik veya çıplaklık, olumsuz örnek; en çok 3). Filmde işaretlenir: Vizyon → Ayrıntılar ya da Ayarlar → Film. Resmî dosyalar Sinema kimliği → Yaş ve içerik simgeleri'nden seçilebilir.",
    "Sosyal medya: 8 şablon (haftalık program, bugünün seansları, haftanın filmi, yakında, film konusu, tiyatro / etkinlik, bayram, hatırlatma), 4 boyut (kare, dikey 4:5, hikâye, yatay). \"Görsel üret\" görseli ve paylaşım metnini (.txt) kaydeder; \"Dört boyutta üret\" hepsini. Paylaşım metni Kopyala ile alınır; otomatik paylaşım yapılmaz.",
    "Sistem testi bilgisayarın hızını ölçer. Zayıf gişe bilgisayarında bu sekme Ayarlar → Görünüm ve modüller'den kapatılabilir."]],
  ["ayar", "Ayarlar", "settings", [
    "Genel: tema (Sade, Klasik, Gece, Kurumsal + vurgu rengi), yazı boyutu, marka, logo, satış kuralları, modüller, dokunmatik mod.",
    "Fiyat & Tarife, Salonlar (yerleşim editörü). Film kataloğu ve sabit seans programı Vizyon sekmesinde.",
    "Fiş & Mola: bilet teması (görsel / metin), metin biletin öğeleri, hizası ve boyutu, fişte görünecekler, mola, replik havuzu.",
    "Doğrulama: bilete basılan numaranın içindeki günlük 4 haneli kod; gişe bilgisayarlarına aynı anahtar girilir.",
    "Yazdırma, Yedek & Veri (yedek sağlığı, geri yükleme, arşiv, destek paketi), Güncelleme, İşlem geçmişi.",
    "Bilgisayar içi yedek: kayıtlar her saat Belgeler\Sinema Bilet Yedek'e de yazılır (güncel, önceki günün son hâli, haftanın ilk yedeği); \"Bu yedeğe dön\" ile geri yüklenir. Bellek kaybolursa programı yeni belleğe kopyalayıp açın, ilk açılışta bu yedekle devam edin.",
    "Veri envanteri: hangi kayıt nerede, ne kadar ve neden tutuluyor; geçmiş günlerin kayıtları buradan güvenle silinir."]],
  ["klavye", "Klavye", "pointer", [
    "Tab ile alanlar arasında, yön tuşlarıyla bir grubun düğmeleri arasında gezilir (salon, seans, gün, tarife, ödeme, sayaçlar, sekmeler, dönem). Enter ya da Boşluk seçer.",
    "Koltuk haritası: yön tuşlarıyla koltuktan koltuğa, Boşluk ile seç / bırak.",
    "Bilet sayacında + ve − tuşları odaktaki bilet türünü artırır / azaltır.",
    "F6 / Shift+F6: satış ekranında Salon → Seans → Koltuk haritası → Bilet → Ödeme → Fiş yazdır arasında geçer.",
    "F1 fiş yazdır · F2 yeni satış · F3 seçimi temizle · F4 önizle · F5 son fiş.",
    "Ctrl+1…9: üst menüdeki sekmeler sırayla. Esc: pencereyi kapatır.",
    "F12 ya da üst çubuktaki Kısayollar: bütün klavye kısayolları tek kartta. Koltuk haritasında fareyle sürükleyerek birden çok koltuk seçilir.",
    "Ctrl + / Ctrl − / Ctrl 0: yazı boyutu (%90–130); Ayarlar → Görünüm ve modüller'den de seçilir.",
    "Ekran okuyucu: salon / seans seçimi, sayaç değişimi ve kaydedilen fiş sesli bildirilir; uyarılar ve kontrol listesi durum alanıdır."]],
  ["hata", "Hata mesajları", "warn", (typeof MANTIK !== "undefined" && MANTIK.hata ? MANTIK.hata.CAT.filter(c => c.re.source !== ".*").map(c => `${c.id} · ${c.t}: ${c.d}`) : [])
    .concat(["H99 · Beklenmeyen hata: tekrar deneyin; sürerse Ayarlar → Yedek & Veri → Destek paketi oluşturup geliştiriciye gönderin.",
      "Hata mesajının sonundaki kod (ör. H03) destek isterken yeterlidir; ayrıntı Data\\_hata\\hata.log dosyasındadır."])],
];
function helpHTML(cur) {
  const h = HELP.find(x => x[0] === cur) || HELP[1];
  return `<div class="hlpnav">${HELP.map(([k, l, i]) => `<button data-hp="${k}" class="${k === h[0] ? "on" : ""}">${ic(i)}${l}</button>`).join("")}</div>
  <ul class="hlpl">${h[3].map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
}
function bindHelp(box) { box.querySelectorAll("[data-hp]").forEach(b => b.onclick = () => { box.innerHTML = helpHTML(b.dataset.hp); bindHelp(box); }); }
