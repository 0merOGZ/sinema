// v4.2.1: koltuk fişinin altında rastgele film repliği
const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");
const fs = require("node:fs"), path = require("node:path");

test("replik listesi: 100 kısa replik, tekrar yok", () => {
  const ev = cekirdek();
  assert.equal(ev(`REPLIKLER.length`), 100);
  assert.ok(ev(`REPLIKLER.every(r => r[0].length <= 55 && r[1])`), "fiş bozulmasın diye kısa");
  assert.equal(ev(`new Set(REPLIKLER.map(r => r[0])).size`), 100);
});

test("replik: art arda aynısı gelmez; ayar kapalıysa yazılmaz", () => {
  const ev = cekirdek();
  assert.ok(ev(`(() => { let p = null; for (let i = 0; i < 200; i++) { const r = randomReplik(); if (p && r.q === p.q) return false; p = r; } return true; })()`));
  ev(`ST().quoteOnTicket = false`);
  assert.equal(ev(`randomReplik()`), null);
});

test("fiş: ekran ve Excel hâli aynı repliği gösterir", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js"]);
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "xlsx.js"), "utf8");
  assert.match(src, /f\.quote/);
  const r = ev(`(() => { const o = { hall: ST().halls[0], time: "20:00", film: "F", seats: [], ticketsText: "", totalText: "₺0", date: today() };
    const html = seatReceipt(o), x = seatExcel(o); return { html: html.includes('class="qt"') && html.includes(o.quote.q), x: x.quote.includes(o.quote.q) }; })()`);
  assert.deepEqual({ ...r }, { html: true, x: true });
});

test("replik havuzu: kendi listesi kullanılır, ayarlar yeniden yüklense de kalır", () => {
  const ev = cekirdek();
  ev(`ownQuotes().length = 0; ownQuotes().push(["Benim repliğim", ""]);`);
  assert.equal(ev(`REPLIKLER.length`), 100, "varsayılan liste değişmez");
  assert.equal(ev(`randomReplik().q`), "Benim repliğim");
  ev(`D.settings = JSON.parse(JSON.stringify(D.settings)); normSettings();`);
  assert.equal(ev(`quotePool().length`), 1);
  ev(`ST().quotes = []`); assert.equal(ev(`randomReplik()`), null, "havuz boşsa fişe replik yazılmaz");
  ev(`delete ST().quotes`); assert.equal(ev(`quotePool().length`), 100);
});
