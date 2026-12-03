/* Hata mesajı kataloğu: sistemden gelen ham hata (ENOSPC, EACCES, yazıcı, ağ…) → anlaşılır Türkçe açıklama.
   Her kayıt: kod, başlık (ne oldu), neden (olası sebep), yap (ne yapmalı). Ham metin destek için ayrıca saklanır.
   Arayüz ve ana süreç birlikte kullanır. Tarayıcıda MANTIK.hata */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.hata = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  /* bağlam: kayit (Data'ya yazma), yedek, yazdir, guncel (güncelleme / internet), video, disa (dışa aktarma), genel */
  const CAT = [
    { id: "H01", re: /ENOSPC|no space|disk (is )?full|yer kalmad/i, t: "Diskte yer kalmadı",
      n: "Yazılacak bellekte ya da diskte boş yer yok.", d: "Bellekteki gereksiz dosyaları silin ya da daha büyük bir bellek kullanın. Ayarlar → Yedek & Veri → Arşiv ile geçmiş yılları taşıyabilirsiniz." },
    { id: "H02", re: /EROFS|read-only|salt okunur/i, t: "Bellek salt okunur",
      n: "Bellek ya da klasör yalnızca okunabilir durumda (kilit düğmesi, bozuk dosya sistemi).", d: "Belleğin yan tarafındaki kilit düğmesini açın; sürerse belleği bilgisayarda onarın (Özellikler → Araçlar → Denetle)." },
    { id: "H03", re: /EACCES|EPERM|permission denied|operation not permitted|izin/i, t: "Yazma izni yok",
      n: "Windows bu klasöre yazmaya izin vermiyor (korumalı klasör, antivirüs ya da yönetici izni).", d: "Programı bellek kökünden ya da Belgeler gibi yazılabilir bir klasörden açın; antivirüs programı engelliyorsa programın klasörüne izin verin." },
    { id: "H04", re: /EBUSY|resource busy|locked|EMFILE|used by another process|kullanımda/i, t: "Dosya başka bir programda açık",
      n: "Dosya şu an başka bir program (Excel, PDF görüntüleyici, yedekleme, antivirüs) tarafından kullanılıyor.", d: "Açık Excel / PDF dosyasını kapatıp tekrar deneyin." },
    { id: "H05", re: /ENOENT|no such file|cannot find|bulunamad|ENOTDIR/i, t: "Dosya ya da klasör bulunamadı",
      n: "Beklenen klasör yok: bellek çıkarılmış, sürücü harfi değişmiş ya da klasör taşınmış olabilir.", d: "Belleği yeniden takın ve programı yeniden açın. İkinci yedek konumu bir ağ klasörüyse erişilebilir olduğunu kontrol edin." },
    { id: "H06", re: /EIO|i\/o error|input\/output|ENXIO|ENODEV|cihaz hazır değil|device not ready/i, t: "Bellek okunamıyor",
      n: "Bellekle bağlantı koptu ya da bellek arızalı olabilir.", d: "Belleği çıkarıp yeniden takın. Sürerse kayıtları yeni belleğe taşıyın (Ayarlar → Yedek & Veri → Kayıtları taşı) ya da bilgisayar içi yedekten devam edin." },
    { id: "H07", re: /JSON|Unexpected (token|end)|doğrulanamadı|corrupt|bozuk|invalid zip|end of central directory/i, t: "Dosya bozuk",
      n: "Dosyanın içi okunamıyor; yarım kopyalanmış ya da bozulmuş olabilir.", d: "Yedekten geri yükleyin (Ayarlar → Yedek & Veri) ya da dosyayı yeniden kopyalayın." },
    { id: "H08", re: /SHA-?256|checksum|özet/i, t: "Paket doğrulanamadı",
      n: "Güncelleme paketindeki dosyalar beklenen özetle uyuşmuyor; paket yarım ya da değiştirilmiş.", d: "Paketi yeniden indirin ya da kopyalayın; yarım paket kurulmaz, program değişmeden kalır." },
    { id: "H11", re: /ENOTFOUND|EAI_AGAIN|getaddrinfo|ECONNREFUSED|ECONNRESET|ETIMEDOUT|net::|network|internet|fetch failed|timeout/i, t: "İnternete bağlanılamadı",
      n: "Sunucuya ulaşılamadı: internet yok, ağ kısıtlı ya da sunucu yanıt vermiyor.", d: "Bağlantıyı kontrol edip tekrar deneyin. İnternet yoksa USB güncelleme paketini kullanın." },
    { id: "H12", re: /\b(403|429)\b|rate limit/i, t: "Sunucu isteği geri çevirdi",
      n: "Kısa sürede çok fazla deneme yapıldı ya da erişim engellendi.", d: "Bir saat sonra tekrar deneyin ya da USB güncelleme paketini kullanın." },
    { id: "H21", ctx: "yazdir", re: /no (default )?printer|printer.*(not|bulunamad)|yazıcı (yok|bulunamad)|invalid printer|deviceName/i, t: "Yazıcı bulunamadı",
      n: "Seçili yazıcı bu bilgisayarda yok ya da adı değişmiş.", d: "Ayarlar → Yazdırma'da yazıcıyı yeniden seçin; yazıcının açık ve kablosunun takılı olduğunu kontrol edin." },
    { id: "H22", ctx: "yazdir", re: /offline|çevrimdışı|paper|kağıt|kâğıt|jam|sıkış/i, t: "Yazıcı hazır değil",
      n: "Yazıcı kapalı, kâğıdı bitmiş, kapağı açık ya da kâğıt sıkışmış.", d: "Yazıcıyı açın, kâğıdı ve kapağı kontrol edin, sonra Tekrar dene." },
    { id: "H23", ctx: "yazdir", re: /excel|ActiveX|COM|0x800/i, t: "Excel üzerinden yazdırılamadı",
      n: "\"Excel üzerinden\" yönteminde Excel açılamadı ya da yanıt vermedi.", d: "Ayarlar → Yazdırma → yöntemi \"Doğrudan\" yapın (Excel gerekmez) ya da Excel'i kapatıp tekrar deneyin." },
    { id: "H29", ctx: "yazdir", re: /.*/, t: "Fiş yazdırılamadı",
      n: "Yazıcı işi kabul etmedi.", d: "Yazıcının açık, kâğıdının takılı ve kablosunun bağlı olduğunu kontrol edin; Ayarlar → Yazdırma → Test fişi ile deneyin." },
    { id: "H31", ctx: "video", re: /VideoEncoder|codec|encode|WebCodecs|not supported|desteklen/i, t: "Video oluşturulamadı",
      n: "Bu bilgisayar seçilen çözünürlükte videoyu kodlayamadı.", d: "Çözünürlüğü 720p yapın ya da \"MP4 · eski TV\" seçin. Ekran → Sistem testi ile bilgisayarı ölçün; olmazsa ofis bilgisayarında üretin." },
    { id: "H32", ctx: "video", re: /media|MEDIA_ERR|decode|video/i, t: "Fragman okunamadı",
      n: "Fragman dosyası açılamadı: biçimi desteklenmiyor ya da dosya bozuk.", d: "Fragmanı MP4 (H.264) olarak yeniden indirip ekleyin." },
  ];
  const FALLBACK = { id: "H99", t: "Beklenmeyen hata", n: "İşlem tamamlanamadı.", d: "Tekrar deneyin. Sürerse Ayarlar → Yedek & Veri → Destek paketi oluşturup geliştiriciye gönderin." };
  /** ham hata + bağlam → { id, t, n, d, raw } */
  function explain(raw, ctx = "genel") {
    const s = String(raw && raw.message || raw || "");
    const own = CAT.filter(c => c.ctx === ctx), any = c => c.re.source === ".*";
    const hit = own.find(c => !any(c) && c.re.test(s)) || CAT.find(c => !c.ctx && c.re.test(s)) || own.find(any) || FALLBACK;
    return { id: hit.id, t: hit.t, n: hit.n, d: hit.d, raw: s.slice(0, 300) };
  }
  /** tek satır: "Başlık: ne yapmalı (kod)" */
  const line = (raw, ctx) => { const e = explain(raw, ctx); return `${e.t}. ${e.d} (${e.id})`; };
  return { CAT, FALLBACK, explain, line };
});
