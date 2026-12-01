/* ===== Sürüm geçmişi (Hakkında penceresinde gösterilir) ===== */
const SURUMLER = [
  { v: "v4.3", t: "Gişe operasyonları ve güvenilirlik", items: [
    "Bugün ekranı: günün cirosu, kasası, sıradaki seanslar ve uyarılar (yedek, kayıt, fiyat değişikliği, kapanış fişi)",
    "Satış: ileri tarihli satış, satış kapanışı (seans başladıktan X dk sonra), yaş sınırı uyarısı, yan yana boş koltuk bulma, ödeme tipi (nakit / kart / havale), önizlemede başka replik",
    "Satış Kayıt: fiş no, gelişmiş arama, tarih aralığı, sayfalama; kısmi iade (tek koltuk), seans iadesi, davetiye hakkını geri verme, bilet değiştirme (seans / koltuk, fark hesabı), kapanış fişi",
    "Raporlar: ısı haritası (gün × saat), koltuk tiplerine göre gelir, iade ve değişim raporu, CSV, filtre her raporda; arşivden yıllık rapor ve geri alma",
    "Program: reklam + fragman süresi (fişte film başlangıcı), çakışma kontrolü, program şablonları, programı başka salona kopyalama; salon yerleşimini başka salondan alma",
    "Anons: ek anonslar (ör. 15 dk kala, ortak ses), film başlangıcına göre anons, ses cihazı testi; ikinci ekranda seans panosu",
    "Güvenlik: kayıt yazılamazsa kırmızı uyarı, yedek sağlığı, yedek doğrulama ve geri yükleme önizlemesi, açılışta veri kontrolü, denetim kaydı (önce → sonra, bilgisayar), destek paketi",
    "Yazıcı profilleri ve yazdırma hatasında Tekrar dene; fişte görünecekleri seçme, İngilizce satır; dokunmatik mod; modülleri aç / kapa"] },
  { v: "v4.2.2", t: "Replik havuzu ve üst menü", items: [
    "Ayarlar → Fiş & Mola → Fiş repliği: replik havuzu listelenir; arama, ekleme, silme, varsayılana dönme, kapatma",
    "Üst menü: yer oldukça bütün sekmeler görünür; yalnızca sığmadığında 'Diğer' menüsü açılır"] },
  { v: "v4.2.1", t: "Fiş repliği", items: [
    "Koltuk fişinin altında her bilette farklı, kısa bir film repliği (100 replik)",
    "İlk açılış ekranında pencere boyutu değişince oluşan hata düzeltildi; zip'te KURULUM.txt"] },
  { v: "v4.2", t: "Hız, güvenlik ve düzeltmeler", items: [
    "Satış ekranında F1 yazdır, F2 yeni, F3 seçimi temizle, F4 önizle, F5 son fiş; Adım 1 / 2 / 3 ile grup biletleri",
    "Seçili koltuk her temada belirgin; dolu koltuğun üzerinde gişeden mi satıldığı, 'Dolu işaretle' mi olduğu görünür",
    "Basmadan önce kontrol: koltuk ve bilet sayısı tutmazsa ya da 'dolu yap' kapalıysa sorar; isteğe bağlı dolu işaret onayı",
    "Koltuk farkı birim fiyatıyla ('Yataklı 2 × ₺100'); dokunmatik için büyük koltuk modu; iade nedeni zorunlu",
    "Rapor panosunda salon ve film filtresi, ortalama bilet fiyatı, satış olmayan günler kesik çizgi",
    "Düzeltmeler: sıfırlanan / iade edilen seansın eski doluluğu, kapalı koltuğun çift olması, tek sayılı sırada çift geri alma, dolu + yataklı deseni, eksi ek ücret",
    "Excel fişinde yataklı ve çift koltuk şekli; koltuk ek ücretleri fiyat geçmişinde",
    "Güncelleme paketinde SHA-256 denetimi; güncelleme ve geri dönüş öncesi kayıt kopyası; internet yoksa USB yönlendirmesi",
    "Hata günlüğü (dışa aktarılabilir), geçmiş yılları arşivleme, test fişi paketi, görsel envanter V2",
    "Gece ve Klasik tema iyileştirmeleri, dar pencere düzeni; hesaplama kodu ayrı modüllerde (src/mantik)"] },
  { v: "v4.1", t: "Kayıtlar ve raporlar", items: [
    "İlk açılışta yandaki eski sürüm (v3) klasörünü bulur, kayıtları önizleme ekranıyla alır; istenirse sıfırdan başlanır",
    "Kayıtları başka konuma kaydetme ve başka konumdan alma: başka bilgisayarda aynı kayıtlarla devam",
    "Veri sürümü ekranı: alınacak ve şu anki kayıtlar yan yana, v3 → v4 biçim yükseltmesi",
    "Rapor panosu: ciro, doluluk, en çok satan film ve seans, davetiye kullanımı, salon performansı",
    "Bu hafta / geçen hafta ve bu ay / geçen ay karşılaştırması",
    "Hazır raporlar: Günlük kapanış, Aylık özet, Davetiye kullanımı (PDF, Excel, yazdır)",
    "Satış Kayıt'ta Tam / Öğrenci / İndirim / Davetiye adetleri; 2 aylık görev listesi",
    "Güncelleme: internetten indir ve kur (yalnızca internet gerekir) ya da USB paketiyle; önceki sürüme dönme",
    "Üç tema: Sade (varsayılan), Klasik (v2/v3 kırmızı-siyah, emojili), Gece (koyu)",
    "Koltuk tipleri: yataklı ve çift (ikili, birleşik) koltuk; haritada ve fişte ayrı şekil, koltuk başına ek ücret, çift koltuk birlikte satılır"] },
  { v: "v4.0", t: "Kullanım kolaylığı ve düzeltmeler", items: [
    "Genel ad (Sinema Bilet); her sinemaya uyarlanabilir şablon",
    "Dar ekranda \"Diğer\" menüsü, tek ikon ailesi, büyütülmüş yazılar; koltuk haritası klavye ve ekran okuyucuyla",
    "\"Hepsi: Tam / Öğrenci / İndirim\" düğmeleri; \"Seansı sıfırla\" ayrı ve kırmızı kenarlı",
    "Davetiye hakkı koltuk fişi basılınca düşer; vazgeçilirse yanmaz",
    "Sıra adı değişikliği, kapanışta kayıt, ay sonu taşması ve anons tekrarı hataları düzeltildi",
    "KVKK: telefon numarası süre dolunca silinir; yedek en fazla 10 dakikada bir",
    "Görevlerde \"2 haftada 1\" ve \"Ayda 1\"; güncelleme kontrolü; lisans"] },
  { v: "v3", t: "Taşınabilir ve uyarlanabilir", items: [
    "Bütün kayıtlar USB bellekte (Data klasörü); v2 kayıtlarının tek seferlik aktarımı",
    "Bozuk dosya onarımı, ikinci yedek konumu, tek gişe kilidi, masaüstüne Excel",
    "Tarife yönetimi, ileri tarihli fiyat, film süresi ve yaş sınırı, seansa bağlı film, mola ayarları",
    "Vizyon listesi yapıştırma, 04:00 iş günü, salon sihirbazı ve düzenleyici (kapalı / VIP / engelli)",
    "5 / 7 / 9 cm fiş, sessiz yazdırma; davetiyede barkod, kısmi kullanım, kısıt",
    "İade kaydı, son fiş, doluluk yüzdesi; anons sekmesi; görev listesi; ilk kurulum sihirbazı; PDF kılavuz"] },
  { v: "v2", t: "Tek program", items: [
    "Koltuk Fişi ve Davetiye Bilet tek programda birleşti (Max Sinema Bilet)",
    "Satış, Satış Kayıt, Davetiye, Aylık Rapor ve Ayarlar sekmeleri",
    "Kayıtlar bilgisayarın AppData klasöründe (programın kurulu olduğu bilgisayara bağlı)",
    "Excel / uygulama yazdırma, not kutusu, film listesi, günlük ve haftalık yedek, davetiyeden koltuk fişi"] },
  { v: "v1", t: "Aslında 2–3 ayrı program", items: [
    "v1 tek bir uygulama değildi; işler ayrı ayrı açılan programlarla yürüyordu",
    "Koltuk Fişi: koltuk seçimi ve termal fiş (öncesinde Excel şablonuyla yapılıyordu)",
    "Davetiye Bilet: kopyalanamayan, tek kullanımlık kodlu davetiye",
    "Anons Otomasyonu: seans saatinde salon anonsu (üçüncü, ayrı program)"] },
];
const surumHTML = () => SURUMLER.map((s, i) => `<details class="sv" ${i === 0 ? "open" : ""}><summary><b>${s.v}</b> · ${esc(s.t)}</summary><ul>${s.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>`).join("");
