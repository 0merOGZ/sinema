/* ===== v5: Tabela stüdyosu — uyarı / bilgilendirme / yön tabelaları (PDF · PNG · JPG · Word) ===== */
const PAPER = { A4: [297, 210], A3: [420, 297], A2: [594, 420] };     // yatay ölçüler (mm)
const SIGN_COLORS = [["#c8102e", "Kırmızı"], ["#1e8a3e", "Yeşil"], ["#1d4ed8", "Mavi"], ["#e07b00", "Turuncu"], ["#6b2bb5", "Mor"], ["#141414", "Siyah"]];
const SIGN_FONTS = ["Segoe UI", "Bahnschrift", "Arial", "Calibri", "Georgia", "Verdana"];
const SIGN_TPL = { bilgi: "Bilgilendirme", yon: "Yön", uyari: "Uyarı", yasak: "Yasak", duyuru: "Duyuru" };
const SIGN_BASE = () => ({ tpl: "duyuru", size: "A4", orient: "yatay", tile: "", frame: true, round: true, color: "#c8102e", font: "Segoe UI", icon: "", iconPos: "ust",
  greet: "", title: "", sub: "", body: "", thanks: "", en: "", arrow: "", arrowText: "", logo: true, loc: (ST().brand.branch || "").toLocaleUpperCase("tr-TR"), bar: true, style: "islev", table: null });
/** v5.6: 8 yönlü ok (sol / sağ çift ok; diğerleri tek ok) */
const SIGN_ARROWS = [["sol", "←", "Sol taraftadır"], ["sag", "→", "Sağ taraftadır"], ["yukari", "↑", "Düz ileride"], ["asagi", "↓", "Alt katta"], ["solyukari", "↖", "Sol ileride"], ["sagyukari", "↗", "Sağ ileride"], ["solasagi", "↙", "Soldan aşağı"], ["sagasagi", "↘", "Sağdan aşağı"]];
const arrowKey = v => v === "sol" ? "cift_sol" : v === "sag" ? "cift_sag" : "ok_" + v;
const fiyat = v => (+v || 0).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " ₺";
/** v5.6: tarifeden fiyat tabelası (günler gün tarifesinden) */
function signPrices() {
  const T = ST().tariffs, types = ST().ticketTypes, DT = ST().dayTariff || {}, SH = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const days = id => [1, 2, 3, 4, 5, 6, 0].filter(d => DT[d] === id).map(d => SH[d]).join(", ");
  const rows = T.map(t => [t.name + (days(t.id) ? ` (${days(t.id)})` : ""), ...types.map(x => fiyat((t.prices || {})[x.id]))]);
  return { tpl: "bilgi", icon: "p:bilet", iconPos: "ust", title: "BİLET FİYATLARI", sub: "", body: "", thanks: "", en: "Ticket prices", table: { head: ["", ...types.map(x => x.name)], rows }, name: "Bilet fiyatları" };
}
/** v5.6: salon kapısı tabelası (bugünün programından). v5.9 TB1: dev salon numarası, filmler (ad, yaş / içerik, dil, format), saat hapları, isteğe bağlı küçük afiş */
function signHall(h, day = today()) {
  const S = (schedOf(day) || {})[h.id] || [], F = ST().films, by = new Map(), M = typeof E_MEDIA === "function" ? E_MEDIA() : {};
  for (const x of S) { const f = F.find(y => y.id === x.film); if (!f) continue; const k = f.id + "|" + (x.lang || ""); if (!by.has(k)) by.set(k, { f, lang: x.lang || "", t: [] }); by.get(k).t.push(x.t); }
  const L = [...by.values()], num = (/(\d+)/.exec(h.name || "") || [])[1] || "", feat = typeof eHallFeat === "function" ? eHallFeat(h) : [];
  const films = L.map(o => { const key = fkey(o.f.name), m = M[key] || {}; return { name: o.f.name, nu: typeof eNu === "function" ? eNu(o.f.name, key) : o.f.name.toLocaleUpperCase("tr-TR"), age: o.f.age || "", cw: o.f.cw || [], lang: o.lang, fmt: o.f.format || "", dur: +o.f.dur || 0,
    times: [...new Set(o.t)].sort((a, b) => seansOrder(a) - seansOrder(b)), poster: m.poster ? medyaURL(m.poster) : "" }; });
  return { tpl: "yon", icon: "", title: String(h.name || "SALON").toLocaleUpperCase("tr-TR"), sub: "", body: "", thanks: "", en: "", arrow: "", arrowText: "", table: null, name: "Salon kapısı " + h.name, orient: "dikey",
    door: { num, hall: String(h.name || "SALON").toLocaleUpperCase("tr-TR"), feat, films, day, posters: true } };
}
/** salon kapısı sayfasının içeriği (mm ölçülü) */
function doorHTML(sg) {
  const D = sg.door, n = D.films.length, pz = D.posters !== false, L = D.films.map(f => `<div class="dr-f">${pz && f.pimg ? `<img class="dr-p" src="${f.pimg}">` : ""}<div class="dr-b"><div class="dr-n">${esc(f.nu || f.name)}</div>
    <div class="dr-m">${typeof marksHTML === "function" ? marksHTML(f, 40, true) : ""}<span>${esc([f.lang ? f.lang.toLocaleUpperCase("tr-TR") : "", f.fmt, f.dur ? f.dur + " dk" : ""].filter(Boolean).join("  ·  "))}</span></div>
    <div class="dr-t">${f.times.map(t => `<b>${esc(t)}</b>`).join("")}</div></div></div>`).join("");
  const word = D.num ? D.hall.replace(D.num, "").trim() || "SALON" : "";
  return `<div class="dr ${n > 2 ? "many" : ""}"><div class="dr-h">${D.num ? `<div class="dr-w">${esc(word)}</div><div class="dr-num">${esc(D.num)}</div>` : `<div class="dr-num txt">${esc(D.hall)}</div>`}${D.feat.length ? `<div class="dr-ft">${D.feat.map(x => `<i>${esc(x)}</i>`).join("")}</div>` : ""}</div>
<div class="dr-l">${L || `<div class="dr-e">Bugün bu salonda seans yok</div>`}</div></div>`;
}
/** afişler PDF / görsel penceresinde de görünsün diye küçük JPEG (data URL) olarak gömülür */
async function signDoorPosters(sg) {
  if (!sg.door) return; await Promise.all(sg.door.films.map(f => new Promise(res => { if (!f.poster || f.pimg) return res(); const im = new Image(); im.onload = () => { const h = 420, w = Math.round(h * im.naturalWidth / im.naturalHeight), c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); try { f.pimg = c.toDataURL("image/jpeg", .85); } catch (e) { } res(); }; im.onerror = () => res(); im.src = f.poster; })));
}
const SIGN_PRESETS = [
  ["Personel harici giriş yasaktır", { tpl: "yasak", icon: "p:dur", title: "PERSONEL HARİCİ\nGİRİŞ YASAKTIR", en: "Staff only — no entry." }],
  ["Bu koltuk kullanım dışıdır", { tpl: "uyari", icon: "p:uyari", title: "BU KOLTUK", sub: "GEÇİCİ OLARAK KULLANIM DIŞIDIR", body: "Arızası en kısa sürede giderilecektir.\nLütfen bu koltuğa oturmayınız.", thanks: "Anlayışınız için teşekkür ederiz.", en: "This seat is temporarily out of order. Please do not use it. Thank you for your understanding." }],
  ["Teras alanı (yön)", { tpl: "yon", color: "#1e8a3e", title: "TERAS ALANI", sub: "Hava almak ve sigara içmek için", arrow: "sol", arrowText: "Sol taraftadır" }],
  ["Sinemada lavabo yok", { tpl: "bilgi", icon: "p:wc", iconPos: "sol", greet: "Değerli Misafirlerimiz,", title: "Sinemamızda lavabo\nbulunmamaktadır.", body: "Lavabolar, AVM'nin *iki ayrı ucunda*,\n*yürüyen merdivenlerin yanında* yer almaktadır.", thanks: "Anlayışınız için teşekkür ederiz.", en: "There are no restrooms inside the cinema. Restrooms are located at both ends of the mall, next to the escalators." }],
  ["Telefonlarınızı kapatınız", { tpl: "uyari", icon: "p:telefon_yok", title: "LÜTFEN TELEFONLARINIZI\nSESSİZE ALINIZ", body: "Film süresince ekran ışığı diğer seyircileri rahatsız eder.", en: "Please switch your phone to silent mode." }],
  ["Görüntü ve ses kaydı yasaktır", { tpl: "yasak", icon: "p:kamera_yok", title: "GÖRÜNTÜ VE SES\nKAYDI YASAKTIR", en: "Recording of any kind is prohibited." }],
  ["Sigara içilmez", { tpl: "yasak", icon: "p:sigara_yok", title: "SİGARA İÇİLMEZ", en: "No smoking." }],
  ["Dışarıdan yiyecek-içecek", { tpl: "yasak", icon: "p:yiyecek_yok", title: "SALONA DIŞARIDAN\nYİYECEK-İÇECEK GETİRİLMEZ", en: "Outside food and drinks are not allowed." }],
  ["Islak zemin", { tpl: "uyari", icon: "p:islak", color: "#e07b00", title: "DİKKAT", sub: "ISLAK ZEMİN", en: "Caution: wet floor." }],
  ["Çıkış (yön)", { tpl: "yon", icon: "p:cikis", color: "#1e8a3e", title: "ÇIKIŞ", arrow: "sag", arrowText: "Bu yönde", en: "Exit" }],
  ["Seans başladı", { tpl: "duyuru", icon: "p:sessiz", title: "SEANS BAŞLADI", body: "Lütfen salona sessizce giriniz.", en: "The show has started. Please enter quietly." }],
  ["Gişe geçici olarak kapalı", { tpl: "duyuru", icon: "p:saat", title: "GİŞE GEÇİCİ\nOLARAK KAPALIDIR", body: "Kısa süre içinde hizmetinizdeyiz.", en: "The box office is temporarily closed." }],
  ["Kredi kartı geçerlidir", { tpl: "bilgi", icon: "p:kart", color: "#1d4ed8", title: "KREDİ KARTI\nGEÇERLİDİR", en: "Credit cards accepted." }],
  // v5.9 TB7: sahadan hazır metinler (karekodsuz)
  ["Öğrenci bileti: kimlik", { tpl: "bilgi", icon: "p:kimlik", color: "#1d4ed8", title: "ÖĞRENCİ BİLETİ", sub: "Girişte öğrenci belgesi gösterilmelidir", body: "Belge gösterilemezse tam bilet ücreti alınır.", en: "Student tickets require a valid student ID." }],
  ["3D gözlük bilgisi", { tpl: "bilgi", icon: "p:gozluk", color: "#6b2bb5", title: "3D GÖZLÜK", body: "3D gösterimlerde gözlükler gişeden verilir.\nÇıkışta lütfen *geri bırakınız*.", en: "3D glasses are provided at the box office. Please return them after the show." }],
  ["İade ve değişim kuralı", { tpl: "duyuru", icon: "p:bilet", title: "İADE VE DEĞİŞİM", body: "Seans başladıktan sonra bilet iadesi\nve değişimi yapılamamaktadır.", thanks: "Anlayışınız için teşekkür ederiz.", en: "No refunds or exchanges after the show has started." }],
  ["Film arası (mola)", { tpl: "bilgi", icon: "p:saat", title: "FİLM ARASI", sub: "Mola süresi 10 dakikadır", body: "Büfemiz mola süresince açıktır.", en: "The intermission lasts 10 minutes." }],
  ["Jenerik sonrası sahne var", { tpl: "duyuru", icon: "p:film", title: "JENERİKTEN SONRA\nEK SAHNE VAR", body: "Salondan çıkmadan önce sonuna kadar izleyin.", en: "There is an extra scene after the credits." }],
  ["Altyazılı seans bilgisi", { tpl: "bilgi", icon: "p:film", color: "#1d4ed8", title: "ALTYAZILI SEANS", body: "Bu seansta film *orijinal dilinde*,\nTürkçe altyazılı gösterilmektedir.", en: "This show is in the original language with Turkish subtitles." }],
  ["Çocuk yükseltici minder", { tpl: "bilgi", icon: "p:cocuk", color: "#e07b00", title: "ÇOCUK MİNDERİ", body: "Çocuklar için yükseltici minderi\n*gişeden* isteyebilirsiniz.", en: "Booster seats for children are available at the box office." }],
  ["Yaş sınırı kontrolü", { tpl: "uyari", icon: "p:kimlik", title: "YAŞ SINIRI", sub: "Gerekli görüldüğünde kimlik sorulur", body: "Yaş sınırı olan filmlere sınırın altındaki\nseyirciler alınmamaktadır.", en: "ID may be requested for age-restricted films." }],
  ["Bebek bakım odası (yön)", { tpl: "yon", icon: "p:bebek", color: "#1d4ed8", title: "BEBEK BAKIM ODASI", arrow: "sag", arrowText: "Bu yönde", en: "Baby care room" }],
  ["Kayıp eşya", { tpl: "bilgi", icon: "p:kayip", title: "KAYIP EŞYA", body: "Unutulan eşyalar için\n*gişeye* başvurunuz.", en: "For lost and found, please ask at the box office." }],
  ["Güvenlik kamerası (KVKK)", { tpl: "bilgi", icon: "p:kamera_cctv", color: "#141414", title: "BU ALAN KAMERA İLE\nİZLENMEKTEDİR", body: "Görüntüler güvenlik amacıyla kaydedilir.\nAydınlatma metni gişede ve internet sitemizdedir.", en: "This area is monitored by CCTV." }],
  ["İşitme desteği", { tpl: "bilgi", icon: "p:kulak", color: "#1d4ed8", title: "İŞİTME DESTEĞİ", body: "İşitme desteği için lütfen\n*gişeye* başvurunuz.", en: "Hearing assistance is available; please ask at the box office." }],
  ["Erişilebilir salon", { tpl: "bilgi", icon: "p:engelli", color: "#1d4ed8", title: "ERİŞİLEBİLİR SALON", body: "Tekerlekli sandalye alanı ve\nrefakatçi koltuğu bulunmaktadır.", en: "Wheelchair-accessible auditorium." }],
  ["İlk yardım", { tpl: "yon", icon: "p:ilkyardim", color: "#1e8a3e", title: "İLK YARDIM", arrow: "sol", arrowText: "Gişede", en: "First aid" }],
  ["Büfe (yön)", { tpl: "yon", icon: "p:misir", color: "#e07b00", title: "BÜFE", arrow: "sag", arrowText: "Bu yönde", en: "Snack bar" }],
  ["Gişe (yön)", { tpl: "yon", icon: "p:bilet", color: "#c8102e", title: "GİŞE", arrow: "sol", arrowText: "Bu yönde", en: "Box office" }],
  ["Halk günü duyurusu", { tpl: "duyuru", icon: "p:takvim", title: "HALK GÜNÜ", sub: "Her Çarşamba bütün seanslar indirimli", body: "Fiyatlar gişede ve ekranlarımızda.", en: "Discount day: every Wednesday." }],
  ["Kahve köşesi", { tpl: "bilgi", icon: "p:kahve", color: "#7a4a2a", title: "KAHVE KÖŞESİ", body: "Filmden önce sıcak bir kahve?", en: "Coffee corner" }],
  ["Ön satış başladı", { tpl: "duyuru", icon: "p:takvim", title: "ÖN SATIŞ BAŞLADI", body: "Biletler gişede ve internette satışta.", en: "Advance ticket sales are open." }],
  ["Salon temizleniyor", { tpl: "uyari", icon: "p:temizlik", color: "#e07b00", title: "SALON TEMİZLENİYOR", body: "Lütfen kısa bir süre bekleyiniz.", en: "The auditorium is being cleaned." }],
  ["Wi-Fi bilgisi", { tpl: "bilgi", icon: "p:wifi", color: "#1d4ed8", title: "ÜCRETSİZ WI-FI", body: "Ağ: *SINEMA_MISAFIR*\nŞifre gişeden öğrenilebilir.", en: "Free Wi-Fi for guests." }],
];
/** v5.9 TB3–TB4: tasarım stilleri (her tabelaya uygulanır) */
const SIGN_SKINS = [["", "Standart"], ["sade", "Sade"], ["lux", "Koyu lüks"], ["deco", "Art Deco"], ["mimari", "Mimari yön"], ["iso", "Güvenlik bandı"], ["aile", "Aile"]];
/** v5.9 OR2: Ekran'daki hazır tasarıma karşılık gelen tabela stili */
const PACK_SKIN = { sik: "lux", suslu: "deco", retro: "deco", editoryal: "deco", sade: "sade", okunur: "sade", a4: "sade", modern: "mimari", neon: "mimari", detayli: "mimari", aile: "aile", kis: "mimari" };
const ISO_WORD = { yasak: "YASAKTIR", uyari: "DİKKAT", bilgi: "BİLGİ", yon: "YÖN", duyuru: "DUYURU" };
/** v5.9 TB6: uyumlu tabela setleri (aynı renk, yazı tipi ve stil; tek PDF) */
const SIGN_SETS = {
  yon: ["Yön bulma seti", ["Gişe (yön)", "Büfe (yön)", "Çıkış (yön)", "Bebek bakım odası (yön)", "İlk yardım"]],
  hizmet: ["Hizmet ve erişilebilirlik seti", ["Erişilebilir salon", "İşitme desteği", "Çocuk yükseltici minder", "Kayıp eşya", "3D gözlük bilgisi"]],
  salon: ["Salon kuralları seti", ["Telefonlarınızı kapatınız", "Görüntü ve ses kaydı yasaktır", "Dışarıdan yiyecek-içecek", "Seans başladı", "Jenerik sonrası sahne var"]],
  gise: ["Gişe seti", ["Öğrenci bileti: kimlik", "İade ve değişim kuralı", "Yaş sınırı kontrolü", "Kredi kartı geçerlidir", "Halk günü duyurusu"]],
};
/** v5.9 TB9: Menü sekmesindeki ürünlerden büfe fiyat tabelası */
function signMenuPrices() {
  const m = typeof MNU === "function" ? MNU() : null, cur = (m && m.cur) || "TL", fp = v => MANTIK.menu.fmtP(v, cur || "TL") || "—"; if (!m) return null;
  const rows = [...m.combos.filter(c => c.on && c.name.trim() && c.price > 0).map(c => [c.name, fp(c.price)]),
    ...m.items.filter(x => x.on && x.name.trim()).map(x => [x.name, x.sizes.filter(z => z.p > 0).map(z => (x.sizes.length > 1 && z.n ? z.n + " " : "") + fp(z.p)).join(" · ")]).filter(r => r[1])];
  if (!rows.length) return null;
  return { tpl: "bilgi", icon: "p:misir", iconPos: "ust", title: "BÜFE FİYATLARI", sub: "", body: "", thanks: "", en: "", table: { head: ["", "Fiyat"], rows }, name: "Büfe fiyatları" };
}
let SG = null, SGSEL = null;
const signDims = sg => { const [a, b] = PAPER[sg.size] || PAPER.A4; return sg.orient === "dikey" ? [b, a] : [a, b]; };
/** büyük baskı: tabela A3 / A2 boyutunda tasarlanır, A4 sayfalara bölünür */
const TILES = { a4x2: ["A3", "2 × A4 (A3 boyutu)"], a4x4: ["A2", "4 × A4 (A2 boyutu)"] };
const bigDims = sg => sg.tile ? signDims({ ...sg, size: TILES[sg.tile][0] }) : signDims(sg);
const accent = s => esc(s).replace(/\*([^*]+)\*/g, '<span class="ac">$1</span>');
const iconHTML = (k, cls) => !k ? "" : k.startsWith("p:") ? `<div class="${cls}">${pictoSVG(k.slice(2))}</div>` : `<div class="${cls} emo">${esc(k.slice(2))}</div>`;

const SIGNCSS = `.sg{position:relative;background:#fff;color:#141414;overflow:hidden;box-sizing:border-box;--k:1;--tk:1;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sg *{box-sizing:border-box}
.sg .fr{position:absolute;inset:calc(var(--u)*7mm);border:calc(var(--u)*2.6mm) solid #141414;border-radius:calc(var(--u)*var(--rad))}
.sg .in{position:absolute;inset:calc(var(--u)*7mm + var(--u)*var(--pad));display:flex;flex-direction:column}
.sg .ct{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:calc(var(--k)*var(--u)*4mm);overflow:hidden;padding:0 calc(var(--u)*6mm)}
.sg .ic{width:calc(var(--k)*var(--u)*34mm);height:calc(var(--k)*var(--u)*34mm);color:var(--c);flex:none;display:flex;align-items:center;justify-content:center}
.sg .ic.emo,.sg .ics.emo{font-family:"Segoe UI Emoji","Noto Color Emoji",sans-serif;font-size:calc(var(--k)*var(--u)*28mm);line-height:1}
.sg .hr{display:flex;align-items:center;gap:calc(var(--k)*var(--u)*6mm);justify-content:center}
.sg .ics{width:calc(var(--k)*var(--u)*26mm);height:calc(var(--k)*var(--u)*26mm);color:#141414;flex:none;display:flex;align-items:center;justify-content:center}
.sg .gr{font-style:italic;color:#555;font-size:calc(var(--k)*var(--u)*13mm);line-height:1.1}
.sg .tt{font-weight:900;font-size:calc(var(--k)*var(--tk)*var(--u)*30mm);line-height:1.04;white-space:pre;letter-spacing:-.01em}
.sg .su{font-weight:800;color:var(--c);font-size:calc(var(--k)*var(--u)*13mm);line-height:1.1;white-space:pre-wrap}
.sg.yon .su{color:#444;font-weight:400}
.sg .bd{font-size:calc(var(--k)*var(--u)*11mm);line-height:1.18;white-space:pre-line}
.sg .ac{color:var(--c);font-weight:800}
.sg .th{font-weight:800;font-size:calc(var(--k)*var(--u)*10mm)}
.sg .en{color:#4d4d4d;font-weight:500;font-size:calc(var(--k)*var(--u)*8mm);line-height:1.25}
.sg .en::before{content:"";display:block;width:calc(var(--u)*24mm);height:calc(var(--u)*.8mm);background:currentColor;opacity:.35;margin:0 auto calc(var(--k)*var(--u)*3mm)}
.sg.klasik .en{font-style:italic;color:#7a7a7a;font-weight:400;font-size:calc(var(--k)*var(--u)*5.6mm)}.sg.klasik .en::before{display:none}
.sg .pt{border-collapse:collapse;font-size:calc(var(--k)*var(--u)*10mm);line-height:1.15}.sg .pt th{font-size:.7em;color:#666;font-weight:700;padding:0 calc(var(--u)*4mm) calc(var(--u)*2mm)}
.sg .pt td{padding:calc(var(--k)*var(--u)*2.4mm) calc(var(--u)*4mm);border-top:calc(var(--u)*.6mm) solid #ddd;font-weight:800;white-space:nowrap}.sg .pt td:first-child{text-align:left;font-weight:600;font-size:.8em}.sg .pt td+td{color:var(--c)}
/* v5.6: şablona göre tasarım dili */
.sg.islev.yasak .fr{border-color:var(--c)}.sg.islev.yasak .tt{color:var(--c)}
.sg.islev.uyari .fr{border-radius:0;border-width:calc(var(--u)*6mm);border-image:repeating-linear-gradient(-45deg,#f5b800 0 calc(var(--u)*5mm),#141414 calc(var(--u)*5mm) calc(var(--u)*10mm)) 1}
.sg.islev.uyari .su{color:#141414;background:#f5b800;padding:calc(var(--k)*var(--u)*1.5mm) calc(var(--k)*var(--u)*6mm);border-radius:calc(var(--u)*2mm)}
.sg.islev.yon{background:var(--c);color:#fff}.sg.islev.yon .fr{border-color:#fff}.sg.islev.yon :is(.su,.gr,.en,.bd){color:rgba(255,255,255,.9)}
.sg.islev.yon :is(.ic,.ics,.ar .ch,.ac){color:#fff}.sg.islev.yon .ar .pl{background:#fff;color:var(--c)}.sg.islev.yon .ft{border-top-color:#fff}.sg.islev.yon .ft img{filter:brightness(0) invert(1)}
.sg.islev.bilgi .ct{align-items:flex-start;text-align:left;border-left:calc(var(--u)*4mm) solid var(--c);padding-left:calc(var(--u)*12mm);margin-left:calc(var(--u)*4mm)}.sg.islev.bilgi .en::before{margin-left:0}.sg.islev.bilgi :is(.hr,.ar){justify-content:flex-start}
.sg.islev.duyuru .in::before{content:"";flex:none;height:calc(var(--u)*5mm);background:var(--c);border-radius:calc(var(--u)*2.5mm);margin:0 calc(var(--u)*6mm)}.sg.islev.duyuru .tt{color:var(--c)}
.sg .ar{display:flex;align-items:center;gap:calc(var(--k)*var(--u)*6mm);width:100%;justify-content:center}
.sg .ar .ch{width:calc(var(--k)*var(--u)*30mm);height:calc(var(--k)*var(--u)*30mm);color:var(--c);flex:none}
.sg .ar .pl{background:var(--c);color:#fff;font-weight:800;border-radius:calc(var(--u)*4mm);padding:calc(var(--k)*var(--u)*3mm) calc(var(--k)*var(--u)*10mm);font-size:calc(var(--k)*var(--u)*17mm);white-space:nowrap;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sg .ft{flex:none;border-top:calc(var(--u)*2.4mm) solid var(--c);display:flex;align-items:center;justify-content:space-between;padding:calc(var(--u)*3mm) calc(var(--u)*6mm) 0;height:calc(var(--u)*20mm);gap:8mm}
.sg .ft img{max-height:calc(var(--u)*13mm);max-width:45%;object-fit:contain}
.sg .ft .lc{font-weight:800;letter-spacing:.35em;font-size:calc(var(--u)*5.4mm);white-space:nowrap;margin-left:auto}
.sg .ft.nobar{border-top-color:transparent}
/* v5.9 TB1: salon kapısı */
.sg .dr{flex:1;min-height:0;display:flex;flex-direction:column;gap:calc(var(--u)*6mm);overflow:hidden}
.sg .dr-h{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border-bottom:calc(var(--u)*1.6mm) solid var(--c);padding-bottom:calc(var(--u)*4mm)}
.sg .dr-w{font-weight:800;letter-spacing:.4em;font-size:calc(var(--u)*13mm);color:var(--c);margin-right:-.4em}
.sg .dr-num{font-weight:900;line-height:.86;font-size:calc(var(--u)*var(--dn)*1mm);letter-spacing:-.03em}.sg .dr-num.txt{font-size:calc(var(--u)*34mm);line-height:1.05}
.sg .dr-ft{display:flex;gap:calc(var(--u)*3mm);margin-top:calc(var(--u)*3mm)}.sg .dr-ft i{font-style:normal;font-weight:800;font-size:calc(var(--u)*7mm);border:calc(var(--u)*.7mm) solid var(--c);color:var(--c);border-radius:99px;padding:calc(var(--u)*.8mm) calc(var(--u)*5mm)}
.sg .dr-l{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-evenly;gap:calc(var(--k)*var(--u)*5mm)}
.sg .dr-f{flex:none;display:flex;gap:calc(var(--k)*var(--u)*6mm);align-items:center}
.sg .dr-p{height:calc(var(--k)*var(--u)*52mm);width:calc(var(--k)*var(--u)*35mm);object-fit:cover;border-radius:calc(var(--u)*2mm);flex:none;box-shadow:0 calc(var(--u)*.8mm) calc(var(--u)*3mm) rgba(0,0,0,.25)}
.sg .dr-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(var(--k)*var(--u)*2.2mm)}
.sg .dr-n{font-weight:900;font-size:calc(var(--k)*var(--u)*17mm);line-height:1.02;overflow-wrap:anywhere}
.sg .dr-m{display:flex;align-items:center;gap:calc(var(--u)*3mm);font-weight:700;color:#555;font-size:calc(var(--k)*var(--u)*7.5mm)}.sg .dr-m svg{width:calc(var(--k)*var(--u)*11mm)!important;height:calc(var(--k)*var(--u)*11mm)!important}.sg .dr-m .mkrow{gap:calc(var(--u)*1.5mm)}
.sg .dr-t{display:flex;flex-wrap:wrap;gap:calc(var(--k)*var(--u)*3mm)}.sg .dr-t b{font-weight:900;font-size:calc(var(--k)*var(--u)*14mm);background:var(--c);color:#fff;border-radius:calc(var(--u)*3mm);padding:calc(var(--u)*.6mm) calc(var(--u)*4.5mm);font-variant-numeric:tabular-nums}
.sg .dr-e{text-align:center;color:#777;font-size:calc(var(--u)*12mm)}
.sg.islev.yon.door{background:#fff;color:#141414}.sg.islev.yon.door .fr{border-color:#141414}.sg.islev.yon.door .ft{border-top-color:var(--c)}.sg.islev.yon.door .ft img{filter:none}
.sg.door.lux:is(.islev,.klasik){background:#111214;color:#f3ead7}.sg.door.lux:is(.islev,.klasik) .dr-m{color:#bfb39a}.sg.door.lux:is(.islev,.klasik) .dr-t b{background:transparent;color:#e5c98b;border:calc(var(--u)*.7mm) solid #e5c98b}.sg.door.lux:is(.islev,.klasik) .fr{border-color:#c9a45c}.sg.door.lux:is(.islev,.klasik) .ft img{filter:brightness(0) invert(.92) sepia(.3)}
/* v5.9 TB5: çok satırlı yön */
.sg .yr{display:flex;flex-direction:column;gap:calc(var(--k)*var(--u)*4mm);width:100%;max-width:100%}
.sg .yrr{display:flex;align-items:center;gap:calc(var(--k)*var(--u)*7mm);border-bottom:calc(var(--u)*.8mm) solid rgba(0,0,0,.15);padding-bottom:calc(var(--k)*var(--u)*3mm);text-align:left}
.sg .yrr .ch{width:calc(var(--k)*var(--u)*24mm);height:calc(var(--k)*var(--u)*24mm);color:var(--c);flex:none}.sg .yt{font-weight:900;font-size:calc(var(--k)*var(--u)*17mm);line-height:1.05;white-space:nowrap}
.sg.islev.yon .yrr{border-bottom-color:rgba(255,255,255,.35)}.sg.islev.yon .yrr .ch{color:#fff}
/* v5.9 TB3–TB4: stiller */
.sg.sk-sade .fr{border-width:calc(var(--u)*.8mm);border-color:#141414!important;border-image:none!important}.sg.sk-sade{background:#fff!important;color:#141414!important}.sg.sk-sade :is(.tt,.su,.ac,.ic,.ics,.ar .ch,.yrr .ch){color:#141414!important}
.sg.sk-sade .ar .pl{background:#141414!important;color:#fff!important}.sg.sk-sade .su{background:none!important;font-weight:600}.sg.sk-sade .ft{border-top-width:calc(var(--u)*.8mm);border-top-color:#141414!important}.sg.sk-sade .ft img{filter:none!important}.sg.sk-sade .in::before{display:none}.sg.sk-sade .ct{border-left:0!important}
.sg.sk-lux:not(.door){background:#111214!important;color:#f3ead7!important}.sg.sk-lux .fr{border:calc(var(--u)*1mm) solid #c9a45c!important;border-image:none!important;box-shadow:inset 0 0 0 calc(var(--u)*2.5mm) #111214,inset 0 0 0 calc(var(--u)*3.1mm) rgba(201,164,92,.6)}
.sg.sk-lux:not(.door) :is(.tt,.ac,.ic,.ics,.ar .ch,.yrr .ch){color:#e5c98b!important}.sg.sk-lux:not(.door) :is(.su,.gr,.bd,.en,.th){color:#d9cfb8!important;background:none!important}.sg.sk-lux .ar .pl{background:transparent!important;color:#e5c98b!important;border:calc(var(--u)*.8mm) solid #e5c98b}
.sg.sk-lux .ft{border-top-color:#c9a45c!important}.sg.sk-lux .ft img{filter:brightness(0) invert(1)!important}.sg.sk-lux .in::before{background:#c9a45c!important}.sg.sk-lux .ct{border-left-color:#c9a45c!important}.sg.sk-lux .yrr{border-bottom-color:rgba(229,201,139,.3)}.sg.sk-lux .pt td{border-top-color:rgba(229,201,139,.25)}
.sg.sk-deco{background:#f6f1e3!important;color:#2a2116!important;font-family:Georgia,"Palatino Linotype",serif!important}.sg.sk-deco .fr{border:calc(var(--u)*1.2mm) solid #9a7b3c!important;border-image:none!important;border-radius:0!important}
.sg.sk-deco .fr2{position:absolute;inset:calc(var(--u)*11mm);border:calc(var(--u)*.5mm) solid #9a7b3c;clip-path:polygon(calc(var(--u)*6mm) 0,calc(100% - var(--u)*6mm) 0,100% calc(var(--u)*6mm),100% calc(100% - var(--u)*6mm),calc(100% - var(--u)*6mm) 100%,calc(var(--u)*6mm) 100%,0 calc(100% - var(--u)*6mm),0 calc(var(--u)*6mm))}
.sg.sk-deco :is(.tt){color:#2a2116!important;font-weight:700;letter-spacing:.04em}.sg.sk-deco :is(.su,.ac,.ic,.ics,.ar .ch,.yrr .ch){color:#8a6a22!important;background:none!important}.sg.sk-deco .ar .pl{background:#2a2116!important;color:#f6f1e3!important}.sg.sk-deco .in::before{display:none}.sg.sk-deco .ct{border-left:0!important}
.sg .dsep{color:#9a7b3c;font-size:calc(var(--k)*var(--u)*7mm);letter-spacing:.6em;display:flex;align-items:center;gap:calc(var(--u)*4mm)}.sg .dsep::before,.sg .dsep::after{content:"";width:calc(var(--u)*28mm);height:calc(var(--u)*.5mm);background:#9a7b3c}.sg.sk-deco .ft{border-top-color:#9a7b3c!important}
.sg.sk-mimari{background:#1b1d21!important;color:#fff!important}.sg.sk-mimari .fr{display:none}.sg.sk-mimari .ct{align-items:flex-start!important;text-align:left!important;border-left:calc(var(--u)*18mm) solid var(--c)!important;padding-left:calc(var(--u)*14mm)!important;margin-left:0!important}
.sg.sk-mimari :is(.tt){color:#fff!important;letter-spacing:.02em}.sg.sk-mimari :is(.su,.gr,.bd,.en,.th){color:rgba(255,255,255,.82)!important;background:none!important}.sg.sk-mimari :is(.ic,.ics,.ar .ch,.yrr .ch,.ac){color:var(--c)!important}.sg.sk-mimari .ar,.sg.sk-mimari .hr{justify-content:flex-start}.sg.sk-mimari .ar .pl{background:#fff!important;color:#1b1d21!important}
.sg.sk-mimari .en::before{margin-left:0}.sg.sk-mimari .ft{border-top-color:rgba(255,255,255,.25)!important}.sg.sk-mimari .ft img{filter:brightness(0) invert(1)!important}.sg.sk-mimari .in::before{display:none}.sg.sk-mimari .yrr{border-bottom-color:rgba(255,255,255,.2)}
.sg .iso{flex:none;margin:calc(var(--u)*-1mm) calc(var(--u)*-1mm) calc(var(--u)*4mm);background:var(--c);color:#fff;font-weight:900;letter-spacing:.3em;text-align:center;font-size:calc(var(--u)*15mm);padding:calc(var(--u)*2.5mm) 0;border-radius:calc(var(--u)*2mm)}
.sg.sk-iso.uyari .iso{background:#f5b800;color:#141414}.sg.sk-iso.bilgi .iso,.sg.sk-iso.yon .iso{background:#1d4ed8}.sg.sk-iso.yon .iso{background:#1e8a3e}.sg.sk-iso.yon{background:#fff!important;color:#141414!important}.sg.sk-iso.yon :is(.ic,.ics,.ar .ch,.ac,.yrr .ch){color:#1e8a3e!important}.sg.sk-iso.yon .ar .pl{background:#1e8a3e!important;color:#fff!important}.sg.sk-iso.yon .fr{border-color:#141414!important}.sg.sk-iso .in::before{display:none}
.sg.sk-aile{background:linear-gradient(160deg,#fff7ec,#fde7f1)!important;color:#3a2a4a!important;font-family:"Trebuchet MS","Segoe UI",sans-serif!important}.sg.sk-aile .fr{border:calc(var(--u)*2.4mm) dashed var(--c)!important;border-image:none!important;border-radius:calc(var(--u)*14mm)!important}
.sg.sk-aile :is(.tt){color:var(--c)!important}.sg.sk-aile :is(.su){color:#3a2a4a!important;background:#ffd166!important;padding:calc(var(--k)*var(--u)*1.5mm) calc(var(--k)*var(--u)*7mm);border-radius:99px}.sg.sk-aile .ar .pl{border-radius:99px}.sg.sk-aile .ft img{filter:none!important}.sg.sk-aile.yon :is(.ic,.ics,.ar .ch,.yrr .ch){color:var(--c)!important}.sg.sk-aile.yon :is(.bd,.en,.gr){color:#3a2a4a!important}.sg.sk-aile.yon .ar .pl{background:var(--c)!important;color:#fff!important}`;

/** tabela sayfasının HTML'i (mm ölçülü; sığdırma tarayıcıda fitSign ile yapılır) */
function signPage(sg, dims = bigDims(sg)) {
  const [W, H] = dims, u = Math.min(W, H) / 210, B = ST().brand;
  const head = sg.icon && sg.iconPos === "sol" ? `<div class="hr">${iconHTML(sg.icon, "ics")}${sg.greet ? `<div class="gr">${esc(sg.greet)}</div>` : ""}</div>` : `${iconHTML(sg.icon, "ic")}${sg.greet ? `<div class="gr">${esc(sg.greet)}</div>` : ""}`;
  const ak = arrowKey(sg.arrow), right = String(sg.arrow).startsWith("sag"), ch = `<div class="ch">${pictoSVG(ak)}</div>`;
  const arrow = sg.arrow && PICTO[ak] ? `<div class="ar">${right ? "" : ch}${sg.arrowText ? `<div class="pl">${esc(sg.arrowText)}</div>` : ""}${right ? ch : ""}</div>` : "";
  const tb = sg.table && sg.table.rows && sg.table.rows.length ? `<table class="pt"><thead><tr>${sg.table.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${sg.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "";
  const foot = sg.logo || sg.loc ? `<div class="ft ${sg.bar ? "" : "nobar"}">${sg.logo && LOGO ? `<img src="${LOGO}">` : `<b style="font-size:calc(var(--u)*7mm)">${sg.logo ? esc(B.cinema) : ""}</b>`}<span class="lc">${esc(sg.loc || "")}</span></div>` : "";
  const dn = sg.door ? Math.min(H * .3, W * .55) / u : 0;   // TB1: numara sayfa yüksekliğinin ~%30'u
  const skin = sg.skin || (sg.lux ? "lux" : ""), iso = skin === "iso" ? `<div class="iso">${esc(ISO_WORD[sg.tpl] || "BİLGİ")}</div>` : "", deco = skin === "deco" ? `<div class="dsep">◆</div>` : "";
  // TB5: çok satırlı yön (her satır: ok + yazı)
  const rowsH = sg.rows && sg.rows.length ? `<div class="yr">${sg.rows.map(r => { const k = arrowKey(r.a); return `<div class="yrr">${PICTO[k] ? `<div class="ch">${pictoSVG(k)}</div>` : `<div class="ch"></div>`}<div class="yt">${esc(r.t)}</div></div>`; }).join("")}</div>` : "";
  return `<div class="sg ${sg.tpl} ${sg.style === "islev" ? "islev" : "klasik"} ${sg.door ? "door" : ""} ${skin === "lux" ? "lux" : ""} ${skin ? "sk-" + skin : ""}" style="width:${W}mm;height:${H}mm;--u:${u.toFixed(4)};--dn:${dn.toFixed(1)};--c:${sg.color};--pc:${pictoRed(sg.color)};--pad:${sg.frame ? 8 : 2}mm;--rad:${sg.round ? 9 : 0}mm;font-family:'${sg.font}',Arial,sans-serif">
${sg.frame ? `<div class="fr"></div>` : ""}${skin === "deco" ? `<div class="fr2"></div>` : ""}<div class="in">${iso}${sg.door ? doorHTML(sg) + foot + "</div></div>" : `<div class="ct">${head}${sg.title ? `<div class="tt">${esc(sg.title)}</div>` : ""}${deco}${sg.sub ? `<div class="su">${accent(sg.sub)}</div>` : ""}${arrow}${rowsH}
${tb}${sg.body ? `<div class="bd">${accent(sg.body)}</div>` : ""}${sg.thanks ? `<div class="th">${accent(sg.thanks)}</div>` : ""}${sg.en ? `<div class="en">${esc(sg.en)}</div>` : ""}</div>${foot}</div></div>`}`;
}
/** yazılar sayfaya sığana kadar küçültülür; başlık önce genişliğe göre */
function fitSign(pg) {
  const dl = pg.querySelector(".dr-l"); if (dl) { let k = 1; pg.style.setProperty("--k", 1);
    const need = () => { const C = [...dl.children], g = parseFloat(getComputedStyle(dl).rowGap) || 0; return C.reduce((a, c) => a + c.offsetHeight, 0) + g * Math.max(0, C.length - 1); }, wide = () => [...dl.querySelectorAll(".dr-n,.dr-m")].some(e => e.scrollWidth > e.clientWidth + 1);
    for (let i = 0; i < 80 && (need() > dl.clientHeight + 1 || wide()); i++) { k *= .95; pg.style.setProperty("--k", k); } return { k, tk: 1 }; }
  const ct = pg.querySelector(".ct"), wide = [...pg.querySelectorAll(".tt,.ar,.yr")]; let k = 1, tk = 1;
  pg.style.setProperty("--k", 1); pg.style.setProperty("--tk", 1);
  const cs = getComputedStyle(ct), cw = () => ct.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);   // v5.9: dolgu düşülür (bilgi şablonunda başlık kesilmesin)
  for (let i = 0; i < 60 && wide.some(e => (e.classList.contains("ar") || e.classList.contains("yr") ? e.scrollWidth : e.offsetWidth) > cw() + 1); i++) { if (pg.querySelector(".tt") && pg.querySelector(".tt").offsetWidth > cw() + 1) tk *= .95; else k *= .95; pg.style.setProperty("--tk", tk); pg.style.setProperty("--k", k); }
  for (let i = 0; i < 80 && ct.scrollHeight > ct.clientHeight + 1; i++) { k *= .95; pg.style.setProperty("--k", k); }
  return { k, tk };
}
/** önizlemedeki sığdırılmış sayfadan çıktı belgesi */
function signDoc(pageHTML, sg) {
  const [W, H] = bigDims(sg), head = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}${SIGNCSS}`;
  if (!sg.tile) return `${head}@page{size:${W}mm ${H}mm;margin:0}</style></head><body>${pageHTML}</body></html>`;
  // A4 sayfalara bölme: her sayfada büyük tabelanın bir parçası, %94 ölçekle; kesik çizgi parçanın sınırı
  const cols = W > H ? (sg.tile === "a4x4" ? 2 : 2) : (sg.tile === "a4x4" ? 2 : 1), rows = sg.tile === "a4x2" ? (W > H ? 1 : 2) : 2;
  const sw = W / cols, sh = H / rows, k = .94, mx = sw * (1 - k) / 2, my = sh * (1 - k) / 2, n = cols * rows, NM = { "0,0": "SOL ÜST", "1,0": "SAĞ ÜST", "0,1": "SOL ALT", "1,1": "SAĞ ALT" };
  let pages = "", i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { i++;
    const nm = n === 2 ? (cols === 2 ? ["SOL", "SAĞ"][c] : ["ÜST", "ALT"][r]) : NM[`${c},${r}`];
    pages += `<div style="position:relative;width:${sw}mm;height:${sh}mm;overflow:hidden;page-break-after:always">
<div style="position:absolute;left:${mx}mm;top:${my}mm;width:${sw * k}mm;height:${sh * k}mm;overflow:hidden;outline:.3mm dashed #888">
<div style="position:absolute;left:0;top:0;transform-origin:0 0;transform:scale(${k}) translate(${-c * sw}mm,${-r * sh}mm)">${pageHTML}</div></div>
<div style="position:absolute;left:${mx}mm;top:${my / 2 - 1.5}mm;font:600 2.6mm Arial;color:#777">${i}/${n} · ${nm} — kesik çizgiden kesip birleştirin</div></div>`; }
  return `${head}@page{size:${sw}mm ${sh}mm;margin:0}</style></head><body>${pages}</body></html>`;
}

function drawTabela() {
  if (!SG) SG = { ...SIGN_BASE(), ...SIGN_PRESETS[0][1] };
  const sg = SG, L = ST().signs || [];
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${String(cur) === String(k) ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const ta = (id, v, ph, rows = 2) => `<textarea id="${id}" rows="${rows}" placeholder="${ph}">${esc(v)}</textarea>`;
  $("#tbody2").innerHTML = `<div class="tbl">
  <div class="tbf">
   <div class="card"><div class="lbl"><span><b class="ekno">1</b>Hazır metin ya da programdan</span></div><select id="sg_pre"><option value="">Seçin… (alanları doldurur)</option>${SIGN_PRESETS.map(([n], i) => `<option value="${i}">${esc(n)}</option>`).join("")}
     <optgroup label="Programdan"><option value="fiyat">Bilet fiyatları (tarifelerden)</option><option value="bufe">Büfe fiyatları (Menü sekmesinden)</option>${ST().halls.map(h => `<option value="salon:${h.id}">Salon kapısı: ${esc(h.name)} (bugünün filmleri)</option>`).join("")}</optgroup></select>
     <div class="lbl" style="margin-top:12px"><span>Uyumlu setler</span><span class="small">şu anki renk, yazı tipi ve stille tek PDF</span></div><div class="inl" style="flex-wrap:wrap;gap:6px">${Object.entries(SIGN_SETS).map(([k, [n, L2]]) => `<button class="btn sm" data-sset="${k}" title="${esc(L2.join(", "))}">${esc(n)}</button>`).join("")}</div>
     ${L.length ? `<div class="lbl" style="margin-top:12px"><span>Tabelalarım</span></div><div class="sglist">${L.map(x => `<div class="sgi ${SGSEL === x.id ? "on" : ""}"><a data-tso="${x.id}">${esc(x.name || x.title || "Tabela")}</a><span class="small">${x.size}${x.tile ? " · bölünmüş" : ""} · ${x.orient}</span><a class="lnk" data-tsc="${x.id}" title="Kopyasını aç">Kopyala</a><a class="lnk danger" data-tsx="${x.id}">Sil</a></div>`).join("")}</div>` : ""}</div>
   <div class="card f"><div class="lbl"><span><b class="ekno">2</b>Şablon ve kâğıt</span></div>
     ${seg("sg_tpl", Object.entries(SIGN_TPL), sg.tpl)}
     <div class="inl" style="margin-top:8px;flex-wrap:wrap">${seg("sg_sz", [["A4", "A4"], ["A3", "A3"]], sg.tile ? "" : sg.size)}${seg("sg_or", [["yatay", "Yatay"], ["dikey", "Dikey"]], sg.orient)}
       ${seg("sg_tl", [["", "Tek sayfa"], ["a4x2", "2 × A4"], ["a4x4", "4 × A4"]], sg.tile)}</div>
     <div class="small" style="margin-top:4px">${sg.tile ? `${TILES[sg.tile][1]}: A4 yazıcıyla basılır, kesik çizgilerden kesilip birleştirilir.` : "Büyük tabela için A3 yazıcı yoksa \"2 × A4\" ya da \"4 × A4\" seçin."}</div>
     <div class="inl" style="margin-top:10px;flex-wrap:wrap"><label><input type="checkbox" id="sg_fr" ${sg.frame ? "checked" : ""}> Çerçeve</label><label><input type="checkbox" id="sg_rd" ${sg.round ? "checked" : ""} ${sg.frame ? "" : "disabled"}> Yuvarlak köşe</label>
       <label><input type="checkbox" id="sg_bar" ${sg.bar ? "checked" : ""}> Alt renkli şerit</label><label title="Yasak: renkli çerçeve · Uyarı: sarı-siyah şerit · Yön: renkli zemin · Bilgi: sol çizgi · Duyuru: üst bant"><input type="checkbox" id="sg_sty" ${sg.style === "islev" ? "checked" : ""}> Şablonun kendi görünümü</label></div>
     <div class="lbl" style="margin-top:10px"><span>Stil</span><a class="lnk" id="sg_eks" title="Ekran sekmesinde seçili hazır tasarıma uyan stil (ör. Şık → Koyu lüks)">Ekran'daki tasarıma uy</a></div><div class="small" style="margin:-2px 0 6px">Koyu lüks ve Mimari çok mürekkep harcar; pleksi föy ya da ekran için.</div>${seg("sg_skn", SIGN_SKINS, sg.skin || (sg.lux ? "lux" : ""))}
     <div class="lbl" style="margin-top:10px"><span>Ana renk</span></div><div class="inl" style="flex-wrap:wrap">${SIGN_COLORS.map(([c, n]) => `<button class="sw1 ${sg.color === c ? "on" : ""}" data-col="${c}" title="${n}" style="background:${c}"></button>`).join("")}<input type="color" id="sg_col" value="${sg.color}" title="Özel renk" class="colin" style="flex:none;width:44px"></div>
     <div class="lbl" style="margin-top:10px"><span>Yazı tipi</span></div><select id="sg_font">${SIGN_FONTS.map(f => `<option ${sg.font === f ? "selected" : ""} style="font-family:'${f}'">${f}</option>`).join("")}</select></div>
   <div class="card f"><div class="lbl"><span><b class="ekno">3</b>İkon</span><a id="sg_icx">${sg.icon ? "Kaldır" : ""}</a></div>
     <div class="pgrid">${Object.entries(PICTO).filter(([k]) => !/^cift_/.test(k)).map(([k, [n]]) => `<button data-pk="p:${k}" class="${sg.icon === "p:" + k ? "on" : ""}" title="${esc(n)}">${pictoSVG(k)}</button>`).join("")}</div>
     <details style="margin-top:8px"><summary class="small">Emoji (Windows)</summary><div class="egrid">${SIGN_EMOJI.map(e => `<button data-pk="e:${e}" class="${sg.icon === "e:" + e ? "on" : ""}">${e}</button>`).join("")}</div></details>
     <div class="inl" style="margin-top:8px"><span>Konum</span>${seg("sg_ip", [["ust", "Başlığın üstünde"], ["sol", "Selamlamanın solunda"]], sg.iconPos)}</div></div>
   <div class="card f"><div class="lbl"><span><b class="ekno">4</b>Metinler</span><span class="small">*yıldız* arası kelimeler ana renkte</span></div>
     <label>Selamlama</label><input id="sg_gr" value="${esc(sg.greet)}" placeholder="Değerli Misafirlerimiz,">
     <label>Başlık <small>(Enter ile satır)</small></label>${ta("sg_tt", sg.title, "BAŞLIK")}
     <label>Alt başlık</label>${ta("sg_su", sg.sub, "Renkli alt başlık", 1)}
     <label>Açıklama</label>${ta("sg_bd", sg.body, "Açıklama satırları", 3)}
     <label>Teşekkür satırı</label><input id="sg_th" value="${esc(sg.thanks)}" placeholder="Anlayışınız için teşekkür ederiz.">
     <label>İngilizce satır</label><input id="sg_en" value="${esc(sg.en)}" placeholder="İsteğe bağlı">
     <label>Yön oku</label><div class="inl" style="flex-wrap:wrap">${seg("sg_ar", [["", "Yok"], ...SIGN_ARROWS.map(([v, a]) => [v, a])], sg.arrow)}<input id="sg_at" value="${esc(sg.arrowText)}" placeholder="Sol taraftadır" style="max-width:220px"></div>
     ${sg.tpl === "yon" ? `<label style="margin-top:8px">Çok satırlı yön <small>(her satır bir hedef; başına ok)</small></label><div class="inl" style="flex-wrap:wrap;gap:4px">${SIGN_ARROWS.map(([v, a]) => `<button class="btn sm" data-yra="${a}" title="Ok ekle">${a}</button>`).join("")}</div>
       <textarea id="sg_rows" rows="3" placeholder="← SALON 1 · 2 · 3&#10;→ SALON 4 · 5&#10;↓ LAVABO · ÇIKIŞ">${esc(signRowsText(sg.rows))}</textarea>` : ""}
     ${sg.door ? `<div class="inl" style="margin-top:8px;flex-wrap:wrap"><label><input type="checkbox" id="sg_dps" ${sg.door.posters !== false ? "checked" : ""}> Küçük afişler</label><a class="lnk" id="sg_drr">Bugünün programından yenile</a></div>
       <div class="small">Salon kapısı: numara, bugünün filmleri, yaş ve içerik simgeleri, dil ve saatler. Afişler Ekran sekmesindeki film medyasından gelir.</div>` : ""}
     ${sg.table ? `<div class="small" style="margin-top:8px">Fiyat tablosu tarifelerden alındı (${sg.table.rows.length} tarife). <a class="lnk" id="sg_tbr">Güncelle</a> · <a class="lnk danger" id="sg_tbx">Tabloyu kaldır</a></div>` : ""}
     <div class="inl" style="margin-top:10px"><label><input type="checkbox" id="sg_lg" ${sg.logo ? "checked" : ""}> Logo (sol alt)</label><input id="sg_loc" value="${esc(sg.loc)}" placeholder="Konum yazısı (sağ alt)"></div></div>
  </div>
  <div class="tbp"><div class="card"><div class="lbl"><span><b class="ekno">5</b>Önizleme ve çıktı</span><span class="small" id="sg_dim"></span></div><div class="sgpv" id="sg_pv"></div>
    <div class="row2 wrap" style="margin-top:12px"><button class="btn dark" id="sg_pdf">${ic("download")}PDF</button><button class="btn" id="sg_png">${ic("image")}PNG</button><button class="btn" id="sg_jpg">JPG</button><button class="btn" id="sg_doc">Word</button><button class="btn" id="sg_prt">${ic("printer")}Yazdır</button><button class="btn" id="sg_alld" title="Her salon bir sayfa; bugünün programından">${ic("download")}Bütün salon kapıları (tek PDF)</button></div>
    <div class="row2 wrap" style="margin-top:8px"><input id="sg_nm" value="${esc(sg.name || "")}" placeholder="Tabela adı (kaydetmek için)"><button class="btn" id="sg_sv">${SGSEL ? "Güncelle" : "Tabelalarıma kaydet"}</button>${SGSEL ? `<button class="btn" id="sg_new">Yeni</button>` : ""}</div>
    <div class="hint">PDF birebir görünümdür; Word'de metinler düzenlenebilir (ikon ve emoji resim olarak gelir; şablon görünümünün renkli zemin ve şeritleri yalnızca PDF / görselde). Dosyalar masaüstüne kaydedilir. Yazı tipleri Windows'ta hazır bulunan yazı tipleridir; ek dosya gerekmez.</div></div></div></div>`;
  drawSignPreview();
  const re = () => { drawTabela(); };
  const pick = (sel, fn) => $$(sel + " button").forEach(b => b.onclick = () => { fn(b.dataset.v); re(); });
  pick("#sg_tpl", v => { sg.tpl = v; }); pick("#sg_sz", v => { sg.size = v; sg.tile = ""; }); pick("#sg_or", v => { sg.orient = v; }); pick("#sg_tl", v => { sg.tile = v; });
  pick("#sg_ip", v => { sg.iconPos = v; }); pick("#sg_ar", v => { const was = SIGN_ARROWS.some(a => a[2] === sg.arrowText); sg.arrow = v; if (v && (!sg.arrowText || was)) sg.arrowText = (SIGN_ARROWS.find(a => a[0] === v) || [])[2] || ""; });
  $("#sg_sty").onchange = e => { sg.style = e.target.checked ? "islev" : "klasik"; re(); };
  if ($("#sg_tbr")) $("#sg_tbr").onclick = () => { sg.table = signPrices().table; re(); }; if ($("#sg_tbx")) $("#sg_tbx").onclick = () => { sg.table = null; re(); };
  $("#sg_fr").onchange = e => { sg.frame = e.target.checked; re(); }; $("#sg_rd").onchange = e => { sg.round = e.target.checked; re(); }; $("#sg_bar").onchange = e => { sg.bar = e.target.checked; re(); };
  bind("[data-col]", "onclick", b => { sg.color = b.dataset.col; re(); }); $("#sg_col").onchange = e => { sg.color = e.target.value; re(); };
  $("#sg_font").onchange = e => { sg.font = e.target.value; re(); };
  bind("[data-pk]", "onclick", b => { sg.icon = sg.icon === b.dataset.pk ? "" : b.dataset.pk; re(); }); $("#sg_icx").onclick = () => { sg.icon = ""; re(); };
  const txt = { sg_gr: "greet", sg_tt: "title", sg_su: "sub", sg_bd: "body", sg_th: "thanks", sg_en: "en", sg_at: "arrowText", sg_loc: "loc" };
  for (const [id, k] of Object.entries(txt)) $("#" + id).oninput = e => { sg[k] = e.target.value; clearTimeout(drawTabela.h); drawTabela.h = setTimeout(drawSignPreview, 180); };
  $("#sg_lg").onchange = e => { sg.logo = e.target.checked; re(); };
  if ($("#sg_dps")) $("#sg_dps").onchange = e => { sg.door.posters = e.target.checked; re(); };
  pick("#sg_skn", v => { sg.skin = v; sg.lux = false; });
  $("#sg_eks").onclick = () => { const pk = typeof EST === "function" ? EST().pack : ""; if (!pk) return toast("Ekran sekmesinde hazır tasarım seçilmemiş"); sg.skin = PACK_SKIN[pk] || ""; sg.lux = false; toast(`Stil: ${(SIGN_SKINS.find(x => x[0] === sg.skin) || [, "Standart"])[1]}`); re(); };
  if ($("#sg_rows")) $("#sg_rows").oninput = e => { sg.rows = signRowsParse(e.target.value); clearTimeout(drawTabela.h); drawTabela.h = setTimeout(drawSignPreview, 180); };
  bind("[data-yra]", "onclick", b => { const ta = $("#sg_rows"); ta.value = (ta.value && !ta.value.endsWith("\n") ? ta.value + "\n" : ta.value) + b.dataset.yra + " "; ta.focus(); sg.rows = signRowsParse(ta.value); drawSignPreview(); });
  bind("[data-sset]", "onclick", b => signSet(b.dataset.sset, sg));
  if ($("#sg_drr")) $("#sg_drr").onclick = () => { const h = ST().halls.find(x => String(x.name).toLocaleUpperCase("tr-TR") === sg.door.hall); if (!h) return toast("Salon bulunamadı"); const ps = sg.door.posters; sg.door = { ...signHall(h).door, posters: ps }; signDoorPosters(sg).then(re); };
  $("#sg_alld").onclick = () => signAllDoors(sg);
  $("#sg_pre").onchange = e => { const v = e.target.value, keep = { size: sg.size, orient: sg.orient, tile: sg.tile, font: sg.font };
    if (v === "fiyat") { SG = { ...SIGN_BASE(), ...keep, color: sg.color, ...signPrices() }; SGSEL = null; return re(); }
    if (v === "bufe") { const b = signMenuPrices(); if (!b) { toast("Menü sekmesinde fiyatlı ürün ya da menü yok"); return re(); } SG = { ...SIGN_BASE(), ...keep, color: sg.color, orient: "dikey", ...b }; SGSEL = null; return re(); }
    if (v.startsWith("salon:")) { const h = ST().halls.find(x => x.id === v.slice(6)); if (h) { SG = { ...SIGN_BASE(), ...keep, color: sg.color, ...signHall(h) }; SGSEL = null; signDoorPosters(SG).then(re); } return re(); }
    const p = SIGN_PRESETS[+v]; if (!p) return; SG = { ...SIGN_BASE(), ...keep, ...p[1], name: p[0] }; SGSEL = null; re(); };
  bind("[data-tso]", "onclick", a => { const x = L.find(s => s.id === a.dataset.tso); if (x) { SG = { style: "klasik", table: null, ...clone(x) }; SGSEL = x.id; re(); } });
  bind("[data-tsc]", "onclick", a => { const x = L.find(s => s.id === a.dataset.tsc); if (x) { SG = { style: "klasik", table: null, ...clone(x), id: undefined, name: (x.name || "") + " (kopya)" }; SGSEL = null; re(); } });
  bind("[data-tsx]", "onclick", a => { const x = L.find(s => s.id === a.dataset.tsx); confirmBox(`"${x.name || x.title}" silinsin mi?`, () => { ST().signs = L.filter(s => s !== x); if (SGSEL === x.id) SGSEL = null; saveST(); re(); }, { yes: "Sil" }); });
  $("#sg_sv").onclick = () => { const nm = $("#sg_nm").value.trim() || sg.title.split("\n")[0] || "Tabela"; sg.name = nm;
    if (SGSEL) { const i = L.findIndex(s => s.id === SGSEL); if (i >= 0) L[i] = { ...clone(sg), id: SGSEL }; } else { const id = uid("t"); L.push({ ...clone(sg), id }); SGSEL = id; ST().signs = L.slice(-100); }
    saveST(); logAct("tabela", `Kaydedildi: ${nm}`); toast("Tabelalarıma kaydedildi"); re(); };
  if ($("#sg_new")) $("#sg_new").onclick = () => { SGSEL = null; SG = { ...SIGN_BASE() }; re(); };
  const label = () => (($("#sg_nm").value.trim() || sg.title.split("\n")[0] || "Tabela").replace(/\s+/g, "_")) + `_${sg.tile ? TILES[sg.tile][1].split(" (")[0].replace(/\s/g, "") : sg.size}_${sg.orient}`;
  const page = () => $("#sg_pv .sg").outerHTML;
  $("#sg_pdf").onclick = async () => { const r = await window.db.signPdf(signDoc(page(), sg), label()); toast(r.ok ? "PDF masaüstüne kaydedildi" : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 4000); if (r.ok) logAct("tabela", `PDF: ${label()}`); };
  $("#sg_prt").onclick = async () => { const [W, H] = bigDims(sg), pw = sg.tile ? (sg.tile === "a4x4" || W > H ? W / 2 : W) : W, ph = sg.tile ? (sg.tile === "a4x4" || W <= H ? H / 2 : H) : H;
    const r = await window.db.printHtml(signDoc(page(), sg), { page: { w: Math.min(pw, ph), h: Math.max(pw, ph) }, landscape: pw > ph, silent: false }); if (r && !r.ok && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir")); };
  const img = async fmt => { const [W, H] = bigDims(sg), dpi = Math.max(W, H) > 450 ? 120 : 150, z = dpi / 96, wPx = Math.round(W / 25.4 * dpi), hPx = Math.round(H / 25.4 * dpi);
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff;overflow:hidden}${SIGNCSS}</style></head><body><div style="zoom:${z}">${page()}</div></body></html>`;
    toast("Görsel hazırlanıyor…"); const r = await window.db.signImage(html, wPx, hPx, fmt, label()); toast(r.ok ? `${fmt.toUpperCase()} masaüstüne kaydedildi (${wPx} × ${hPx})` : "Görsel oluşturulamadı: " + (r.err || ""), 4000); };
  $("#sg_png").onclick = () => img("png"); $("#sg_jpg").onclick = () => img("jpg");
  $("#sg_doc").onclick = async () => { const r = await window.db.signDocx(await signDocx(sg), label()); toast(r.ok ? "Word dosyası masaüstüne kaydedildi" : "Word oluşturulamadı: " + errText(r.err || "", "disa"), 4000); };
}
function drawSignPreview() {
  const box = $("#sg_pv"); if (!box) return; const [W, H] = bigDims(SG);
  box.innerHTML = `<div class="sgsc">${signPage(SG)}</div>`;
  const pg = box.querySelector(".sg"), sc = box.querySelector(".sgsc"), pxW = pg.offsetWidth, pxH = pg.offsetHeight, s = Math.min((box.clientWidth - 4) / pxW, 640 / pxH);
  sc.style.transform = `scale(${s})`; sc.style.width = pxW + "px"; box.style.height = Math.ceil(pxH * s) + 4 + "px";
  fitSign(pg); $("#sg_dim").textContent = `${W} × ${H} mm${SG.tile ? ` · ${TILES[SG.tile][1]}` : ""}`;
}
/** v5.9 TB5: "← SALON 1" satırları ↔ [{a:"sol", t:"SALON 1"}] */
function signRowsParse(txt) { return String(txt || "").split(/\n/).map(l => l.trim()).filter(Boolean).map(l => { const A = SIGN_ARROWS.find(([, a]) => l.startsWith(a)); return { a: A ? A[0] : "", t: (A ? l.slice(A[1].length) : l).trim() }; }).filter(r => r.t).slice(0, 6); }
function signRowsText(rows) { return (rows || []).map(r => ((SIGN_ARROWS.find(x => x[0] === r.a) || [])[1] || "") + " " + r.t).join("\n").trim(); }
/** v5.9 TB6: setin tabelaları tek PDF (her biri bir sayfa; renk, yazı tipi, stil, logo şu anki tabeladan) */
async function signSet(key, cur) {
  const set = SIGN_SETS[key]; if (!set) return; const base = { ...SIGN_BASE(), size: cur.size, tile: "", orient: cur.orient, font: cur.font, frame: cur.frame, round: cur.round, bar: cur.bar, style: cur.style, logo: cur.logo, loc: cur.loc, skin: cur.skin || (cur.lux ? "lux" : "") };
  const box = document.createElement("div"); box.style.cssText = "position:fixed;left:-99999px;top:0;visibility:hidden"; document.body.appendChild(box); const pages = [];
  try { for (const nm of set[1]) { const p = SIGN_PRESETS.find(x => x[0] === nm); if (!p) continue; const sg = { ...base, ...p[1], color: base.skin ? cur.color : (p[1].color || cur.color) };
      box.innerHTML = signPage(sg); const pg = box.querySelector(".sg"); fitSign(pg); pages.push(pg.outerHTML); } }
  finally { box.remove(); }
  const [W, Hh] = signDims(base), doc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}${SIGNCSS}@page{size:${W}mm ${Hh}mm;margin:0}.pb{page-break-after:always}</style></head><body>${pages.map(p => `<div class="pb">${p}</div>`).join("")}</body></html>`;
  const r = await window.db.signPdf(doc, `${set[0].replace(/\s+/g, "_")}_${today()}`); toast(r.ok ? `PDF masaüstüne kaydedildi (${pages.length} tabela)` : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 4500); if (r.ok) logAct("tabela", `${set[0]} PDF (${pages.length})`);
}
/** v5.9 TB2: bütün salonların kapı tabelası tek PDF'te (her salon bir sayfa, bugünün programı) */
async function signAllDoors(cur) {
  const H = ST().halls; if (!H.length) return toast("Salon yok");
  const base = { ...SIGN_BASE(), size: cur.size, tile: "", orient: cur.door ? cur.orient : "dikey", font: cur.font, color: cur.color, frame: cur.frame, round: cur.round, bar: cur.bar, style: cur.style, logo: cur.logo, lux: !!cur.lux, skin: cur.skin || "" };
  const box = document.createElement("div"); box.style.cssText = "position:fixed;left:-99999px;top:0;visibility:hidden"; document.body.appendChild(box); const pages = [];
  try { for (const h of H) { const sg = { ...base, ...signHall(h), orient: base.orient }; if (cur.door) sg.door.posters = cur.door.posters !== false; await signDoorPosters(sg);
      box.innerHTML = signPage(sg); const pg = box.querySelector(".sg"); fitSign(pg); pages.push(pg.outerHTML); } }
  finally { box.remove(); }
  const [W, Hh] = signDims(base), doc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}${SIGNCSS}@page{size:${W}mm ${Hh}mm;margin:0}.pb{page-break-after:always}</style></head><body>${pages.map(p => `<div class="pb">${p}</div>`).join("")}</body></html>`;
  const r = await window.db.signPdf(doc, `Salon_kapilari_${today()}`); toast(r.ok ? `PDF masaüstüne kaydedildi (${pages.length} salon)` : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 4500); if (r.ok) logAct("tabela", `Salon kapıları PDF (${pages.length})`);
}
/** Word modeli: önizlemedeki sığdırılmış yazı boyutları alınır */
async function signDocx(sg) {
  const pg = $("#sg_pv .sg"), [W, H] = bigDims(sg), pt = sel => { const e = pg.querySelector(sel); return e ? Math.round(parseFloat(getComputedStyle(e).fontSize) * 0.75 * 10) / 10 : 12; };
  const col = sg.color, images = [], imgSize = [], paras = [];
  const runs = (s, base) => String(s).split(/(\*[^*]+\*)/).filter(Boolean).map(x => x.startsWith("*") && x.endsWith("*") ? { ...base, t: x.slice(1, -1), b: true, color: col } : { ...base, t: x });
  if (sg.icon) {
    const png = sg.icon.startsWith("p:") ? await pictoPNG(sg.icon.slice(2), sg.iconPos === "sol" ? "#141414" : col, 300, pictoRed(col)) : await emojiPNG(sg.icon.slice(2));
    if (png) { images.push(png); const s = sg.iconPos === "sol" ? 22 : 30; imgSize.push({ w: s, h: s }); }
    if (images.length && sg.iconPos !== "sol") paras.push({ runs: [{ img: 0 }], after: 6 });
  }
  const gr = sg.greet ? { t: sg.greet, i: true, color: "555555", size: pt(".gr") } : null;
  if (sg.iconPos === "sol" && (images.length || gr)) paras.push({ runs: [...(images.length ? [{ img: 0 }, { t: "   " }] : []), ...(gr ? [gr] : [])], after: 6 });
  else if (gr) paras.push({ runs: [gr], after: 6 });
  if (sg.title) paras.push({ runs: [{ t: sg.title, b: true, size: pt(".tt") }], after: 6 });
  if (sg.sub) paras.push({ runs: runs(sg.sub, { b: sg.tpl !== "yon", color: sg.tpl === "yon" ? "444444" : col, size: pt(".su") }), after: 6 });
  if (sg.arrow) { const a = (SIGN_ARROWS.find(x => x[0] === sg.arrow) || [])[1] || "", r = String(sg.arrow).startsWith("sag"); paras.push({ runs: [{ t: `${r ? "" : a + "  "}${sg.arrowText || ""}${r ? "  " + a : ""}`, b: true, color: col, size: pt(".pl") }], after: 6 }); }
  if (sg.table && sg.table.rows) { const hd = sg.table.head.slice(1); for (const r of sg.table.rows) paras.push({ runs: [{ t: r[0] + "   ", b: true, size: pt(".pt td") }, ...r.slice(1).flatMap((c, i) => [{ t: (i ? "  ·  " : "") + hd[i] + " " }, { t: c, b: true, color: col }].map(x => ({ size: pt(".pt td"), ...x })))], after: 4 }); }
  if (sg.body) paras.push({ runs: runs(sg.body, { size: pt(".bd") }), after: 6 });
  if (sg.thanks) paras.push({ runs: runs(sg.thanks, { b: true, size: pt(".th") }), after: 4 });
  if (sg.en) paras.push({ runs: [{ t: sg.en, i: sg.style !== "islev", color: sg.style === "islev" ? "4D4D4D" : "7A7A7A", size: pt(".en") }], after: 8 });
  if (sg.logo || sg.loc) {
    if (sg.bar) paras.push({ runs: [], bar: { color: col, sz: 48 }, after: 4 });
    const fr = []; if (sg.logo && LOGO && /^data:image\/png;base64,/.test(LOGO)) { const b = Uint8Array.from(atob(LOGO.split(",")[1]), c => c.charCodeAt(0)); images.push(b); imgSize.push({ w: 38, h: 13 }); fr.push({ img: images.length - 1 }); }
    else if (sg.logo) fr.push({ t: ST().brand.cinema, b: true, size: 14 });
    fr.push({ tab: true }, { t: sg.loc || "", b: true, spacing: 4, size: 12 });
    paras.push({ runs: fr, align: "left", tabRight: W - 30, after: 0 });
  }
  return { page: { w: W, h: H }, margin: 15, border: sg.frame ? { color: "141414", sz: 24 } : null, font: sg.font, paras, images, imgSize };
}
(() => { const st = document.createElement("style"); st.textContent = SIGNCSS; document.head.appendChild(st); })();   // önizleme için
