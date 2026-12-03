// v5.2: hata kataloğu, klavye gezintisi
const test = require("node:test");
const assert = require("node:assert/strict");
const HT = require("../src/mantik/hata.js");
const { cekirdek } = require("./yardimci");

test("hata kataloğu: sistem hataları anlaşılır başlığa ve çözüme çevrilir", () => {
  assert.equal(HT.explain("ENOSPC: no space left on device, write").id, "H01");
  assert.equal(HT.explain("EPERM: operation not permitted, open 'E:\\Data\\sales.json'").id, "H03");
  assert.equal(HT.explain("EBUSY: resource busy or locked").id, "H04");
  assert.equal(HT.explain("ENOENT: no such file or directory").id, "H05");
  assert.equal(HT.explain("getaddrinfo ENOTFOUND api.github.com", "guncel").id, "H11");
  assert.equal(HT.explain("Unexpected token } in JSON at position 12").id, "H07");
  assert.equal(HT.explain("SHA-256 uyuşmuyor").id, "H08");
  assert.match(HT.line("ENOSPC"), /Diskte yer kalmadı\. .+\(H01\)$/);
});

test("hata kataloğu: bağlama göre (yazdırma, video) ve bilinmeyen hata", () => {
  assert.equal(HT.explain("Yazıcı bulunamadı: GK420", "yazdir").id, "H21");      // genel 'bulunamadı'dan önce yazdırma
  assert.equal(HT.explain("printer is offline", "yazdir").id, "H22");
  assert.equal(HT.explain("Failed to print", "yazdir").id, "H29");                 // yazdırmada her hata açıklanır
  assert.equal(HT.explain("Failed to print").id, "H99");
  assert.equal(HT.explain("VideoEncoder: codec not supported", "video").id, "H31");
  const e = HT.explain("bambaşka bir şey"); assert.equal(e.id, "H99"); assert.equal(e.raw, "bambaşka bir şey");
  for (const c of HT.CAT) { assert.ok(c.t && c.n && c.d, c.id); assert.match(c.id, /^H\d\d$/); }
  assert.equal(new Set(HT.CAT.map(c => c.id)).size, HT.CAT.length);
});

test("errText: katalogdaki hata açıklanır, Türkçe hazır mesaj olduğu gibi kalır", () => {
  const ev = cekirdek();
  assert.match(ev(`errText("EACCES: permission denied", "kayit")`), /^Yazma izni yok\..*\(H03\)$/);
  assert.equal(ev(`errText("Yedek dosyası okunamadı")`), "Yedek dosyası okunamadı");
  assert.equal(ev(`errText("")`), "");
});

test("klavye: yön tuşlarıyla grup içinde gezinti (sıra, başa dönme, satır atlama)", () => {
  const ev = cekirdek(["js/klavye.js"]);
  // 3 sütunlu ızgara: 0 1 2 / 3 4 5
  ev(`globalThis.__B = [0, 1, 2, 3, 4, 5].map(i => ({ i, getBoundingClientRect: () => ({ left: (i % 3) * 100, top: Math.floor(i / 3) * 50, width: 90, height: 40 }) })); 0`);
  const nx = (i, k) => ev(`arrowNext(__B[${i}], __B, "${k}").i`);
  assert.equal(nx(0, "ArrowRight"), 1); assert.equal(nx(5, "ArrowRight"), 0); assert.equal(nx(0, "ArrowLeft"), 5);
  assert.equal(nx(1, "ArrowDown"), 4); assert.equal(nx(5, "ArrowUp"), 2);
  assert.equal(nx(4, "ArrowDown"), 5);                    // alt satır yoksa sıradaki
  assert.equal(nx(3, "Home"), 0); assert.equal(nx(0, "End"), 5);
});

test("Kurumsal tema: vurgu rengi üstünde okunur yazı rengi; dört uyarı tipi", () => {
  const ev = cekirdek(); ev(`window.ic = n => "<i>" + n + "</i>"; 0`);
  assert.equal(ev(`contrastInk("#1f4e79")`), "#fff"); assert.equal(ev(`contrastInk("#f2c200")`), "#111"); assert.equal(ev(`contrastInk("#ffffff")`), "#111");
  assert.ok(ev(`THEMES.some(t => t.id === "kurumsal")`));
  assert.match(ev(`alertBox("err", "x")`), /class="banner k-err" role="alert"/); assert.match(ev(`alertBox("ok", "x")`), /role="status"/);
  for (const k of ["info", "ok", "warn", "err"]) assert.match(ev(`alertBox("${k}", "x")`), new RegExp(`k-${k}`));
});

test("metin bilet: replik varsayılan açık, eski kapalı ayar bir kez açılır; süs barkod tohumla sabit", () => {
  const ev = cekirdek(["js/biletmetin.js"]);
  assert.equal(ev(`txtCfg().el.replik.on`), true);
  ev(`D.settings.ticket.rq = 0; D.settings.ticket.text = { el: { replik: { on: false, a: "c", z: 1 } } }; normSettings(); 0`);
  assert.equal(ev(`txtCfg().el.replik.on`), true);
  ev(`D.settings.ticket.text.el.replik.on = false; normSettings(); 0`);        // kullanıcı sonra kapatırsa kapalı kalır
  assert.equal(ev(`txtCfg().el.replik.on`), false);
  assert.equal(ev(`fakeBarcode(40, 9, 12345)`), ev(`fakeBarcode(40, 9, 12345)`));
  assert.notEqual(ev(`fakeBarcode(40, 9, 12345)`), ev(`fakeBarcode(40, 9, 54321)`));
  assert.equal(ev(`barSeed({ no: 7, at: "x", seats: ["A1"] })`), ev(`barSeed({ no: 7, at: "x", seats: ["A1"] })`));
  assert.equal(ev(`barSeed({ bar: 99 })`), 99);
});

test("metin bilet önizlemesi: replik basılır; başka replikte doğrulama no ve barkod değişmez", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js"]);
  ev(`D.meta = { host: "GISE-1" }; ST().setupDone = true; drawAll = () => {}; ST().ticket.theme = "metin"; ST().verify.on = true;
      S.hall = ST().halls[0].id; S.time = seansList(S.hall)[0].t; resetCounts(); ["A3", "A4"].forEach(x => S.sel.add(x)); fixCounts(); 0`);
  const a = ev(`(() => { const o = curReceipt(); return { h: ticketHTML(o), q: o.quote.q, v: o.vno }; })()`);
  assert.ok(a.h.includes(ev(`esc(${JSON.stringify(a.q)})`)), "replik metin bilette görünür");
  ev(`S.quote = randomReplik(); 0`);                                  // "Başka replik"
  const b = ev(`(() => { const o = curReceipt(); return { h: ticketHTML(o), q: o.quote.q, v: o.vno }; })()`);
  assert.notEqual(a.q, b.q); assert.equal(a.v, b.v); assert.ok(a.v);
  const bar = h => h.slice(h.indexOf('<div class="tb"'));
  assert.equal(bar(a.h), bar(b.h), "süs barkod aynı kalır");
  const bar0 = ev(`curReceipt().bar`);
  ev(`S.quote = undefined; S.tk = null; 0`);                          // yeni satış: yeni numara ve barkod
  assert.notEqual(ev(`curReceipt().bar`), bar0);
});
