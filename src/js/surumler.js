/* ===== Sürüm geçmişi (Hakkında penceresinde gösterilir) ===== */
const SURUMLER = [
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
