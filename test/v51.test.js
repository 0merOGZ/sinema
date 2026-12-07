// v5.1: bilgisayar içi saatlik yedek planı
const test = require("node:test");
const assert = require("node:assert/strict");
const Y = require("../src/mantik/yedek.js");

const at = (s) => new Date(s);   // yerel saat

test("yedek: işletme günü 04:00'te değişir", () => {
  assert.equal(Y.bday(at("2026-12-03T03:30:00")), "2026-12-02");
  assert.equal(Y.bday(at("2026-12-03T04:00:00")), "2026-12-03");
  assert.equal(Y.bday(at("2026-12-03T01:00:00"), 0), "2026-12-03");
});

test("yedek: hafta anahtarı pazartesi başlar, yıl sınırında ISO haftası", () => {
  assert.equal(Y.weekOf("2026-11-30"), Y.weekOf("2026-12-06"));      // Pzt–Paz aynı hafta
  assert.notEqual(Y.weekOf("2026-12-06"), Y.weekOf("2026-12-07"));
  assert.equal(Y.weekOf("2027-01-01"), "2026-H53");
});

test("yedek: ilk çalışma güncel + haftalık yazar, önceki güne taşımaz", () => {
  const P = Y.plan(null, at("2026-12-03T12:00:00"), "h1");
  assert.deepEqual([P.moveToPrev, P.writeCur, P.writeWeek], [false, true, true]);
  assert.equal(P.next.day, "2026-12-03"); assert.equal(P.next.hash, "h1");
});

test("yedek: değişiklik yoksa yazmaz, değişince yalnızca günceli yazar, zorla yazılabilir", () => {
  const st = Y.plan(null, at("2026-12-03T12:00:00"), "h1").next;
  const same = Y.plan(st, at("2026-12-03T13:00:00"), "h1");
  assert.deepEqual([same.moveToPrev, same.writeCur, same.writeWeek], [false, false, false]);
  assert.equal(same.next.at, st.at);
  const chg = Y.plan(st, at("2026-12-03T14:00:00"), "h2");
  assert.deepEqual([chg.moveToPrev, chg.writeCur, chg.writeWeek], [false, true, false]);
  assert.equal(Y.plan(st, at("2026-12-03T15:00:00"), "h1", 4, true).writeCur, true);
});

test("yedek: gün değişince dünkü güncel 'önceki gün' olur; yeni haftada haftalık yenilenir", () => {
  const st = Y.plan(null, at("2026-12-03T23:00:00"), "h1").next;
  const night = Y.plan(st, at("2026-12-04T02:00:00"), "h1");          // 04:00'ten önce: aynı işletme günü
  assert.equal(night.moveToPrev, false);
  const next = Y.plan(st, at("2026-12-04T10:00:00"), "h1");
  assert.deepEqual([next.moveToPrev, next.writeCur, next.writeWeek], [true, true, false]);
  const mon = Y.plan(next.next, at("2026-12-07T10:00:00"), "h1");
  assert.deepEqual([mon.moveToPrev, mon.writeWeek], [true, true]);
});

test("yedek: klasör adı dosya sistemine uygun ve kuruluma özel", () => {
  assert.equal(Y.folderName('Max: "Sinema"/Kadıköy', "abcdef123"), "Max Sinema Kadıköy (abcdef)");
  assert.equal(Y.folderName("", "x1"), "Sinema (x1)");
});

const { cekirdek } = require("./yardimci");
const kapanis = () => { const ev = cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js", "js/kayit.js", "js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/gorev.js", "js/rapor.js", "js/geri.js", "js/kapanis.js", "js/envanter.js"]);
  ev(`D.meta = { host: "GISE-1" }; ST().setupDone = true; window.ic = n => "<i>" + n + "</i>"; 0`); return ev; };

test("kapanış: kasa sayımı tutarı Türkçe biçimde okunur", () => {
  const ev = kapanis();
  assert.equal(ev(`parseMoney("1.250,50")`), 1250.5); assert.equal(ev(`parseMoney("1.250")`), 1250); assert.equal(ev(`parseMoney("1250.5")`), 1250.5);
  assert.equal(ev(`parseMoney(" 980 ₺")`), 980); assert.equal(ev(`parseMoney("")`), null); assert.equal(ev(`parseMoney("abc")`), null);
});

test("kapanış: ödeme tipi seçilmemiş satışlar aralığa göre bulunur, kasa sayımı fişe yazılır", () => {
  const ev = kapanis(), at = h => new Date(`2026-12-05T${h}:00`).toISOString();
  ev(`D.sales.sales = [
    { id: "a", no: 1, at: "${at("10:00")}", bday: "2026-12-05", hallName: "Salon 1", time: "10:30", seats: ["A1"], counts: { tam: 1 }, total: 200, pay: "nakit" },
    { id: "b", no: 2, at: "${at("12:00")}", bday: "2026-12-05", hallName: "Salon 1", time: "12:30", seats: ["A2"], counts: { tam: 1 }, total: 150 },
    { id: "c", no: 3, at: "${at("19:00")}", bday: "2026-12-05", hallName: "Salon 2", time: "19:30", seats: ["B1"], counts: { tam: 1 }, total: 120 },
    { id: "d", no: 4, at: "${at("13:00")}", bday: "2026-12-05", hallName: "Salon 2", time: "13:30", seats: ["B2"], counts: { tam: 1 }, total: 90, refundedAt: "${at("13:10")}" }]; 0`);
  assert.equal(ev(`JSON.stringify(closeNoPay("2026-12-05").map(s => s.id))`), JSON.stringify(["b", "c"]));
  assert.equal(ev(`JSON.stringify(closeNoPay("2026-12-05", "09:00", "17:00").map(s => s.id))`), JSON.stringify(["b"]));
  const c = ev(`(() => { const c = closeSum("2026-12-05"); c.kasa = { lab: "kasa", exp: c.net, counted: c.net - 20, diff: -20 }; return c; })()`);
  const html = ev(`closeHTML(${JSON.stringify(c)})`); assert.match(html, /KASA SAYIMI/); assert.match(html, /Sayılan/);
  assert.doesNotMatch(ev(`closeHTML(closeSum("2026-12-05"))`), /KASA SAYIMI/);
  const sh = ev(`closeCheckSheet(${JSON.stringify(c)})`); assert.equal(JSON.stringify(sh.rows.at(-1)), JSON.stringify(["Fark", -20]));
});

test("kapanış: günün görevleri ve 'yapıldı' işareti listede ve Excel'de görünür", () => {
  const ev = kapanis();
  ev(`normTasks(); TK().staff = [{ id: "s1", name: "Ayşe", group: "Full-time" }]; TK().tasks = [{ id: "t1", name: "Salon temizliği", people: 1, pool: { staff: ["s1"], groups: [] }, freq: { type: "daily" } }];
      TK().lists = [{ id: "l1", from: "2026-12-01", to: "2026-12-07", assign: { "2026-12-05": { t1: ["s1"] } }, tasks: [{ id: "t1", name: "Salon temizliği", people: 1 }] }]; 0`);
  assert.equal(ev(`closeTasks("2026-12-05").length`), 1); assert.equal(ev(`closeTasks("2026-12-05")[0].done`), false);
  assert.equal(ev(`closeTasks("2026-12-06").length`), 0);
  ev(`setTaskDone(TK().lists[0], "2026-12-05", "t1", true); 0`);
  assert.equal(ev(`closeTasks("2026-12-05")[0].done`), true);
  assert.match(ev(`listHTML(TK().lists[0], false)`), /cell done/);
  assert.match(ev(`D.log.at(-1).detail || JSON.stringify(D.log.at(-1))`), /yapıldı/);
});

test("silme: yalnızca geçmiş günler; kategoriye göre seçim; dolu koltuk işaretleri de temizlenir", () => {
  const ev = kapanis();
  ev(`(() => { const t = today(), y = addDays(t, -1), o = addDays(t, -10), at = d => new Date(d + "T12:00:00").toISOString();
    D.sales.sales = [{ id: "o", bday: o, at: at(o), total: 100, seats: ["A1"] }, { id: "y", bday: y, at: at(y), total: 50, seats: ["A2"] }, { id: "t", bday: t, at: at(t), total: 70, seats: ["A3"] },
      { id: "f", bday: addDays(t, 2), at: at(o), total: 30, seats: ["A4"] }];
    D.sales.occupied = { [o + "|h1|10:00"]: ["A1"], [t + "|h1|10:00"]: ["A3"] };
    D.sales.fb = [{ id: "1", bday: o, kind: "sikayet", text: "x", status: "cozuldu" }, { id: "2", bday: o, kind: "sikayet", text: "y", status: "acik" }];
    D.sales.closes = [{ day: o, net: 100 }, { day: t, net: 70 }];
    D.invites.tickets = [{ id: "i1", persons: 2, remaining: 0, uses: [{ at: at(o), n: 2 }], createdAt: at(o), expires: addDays(t, 30) }, { id: "i2", persons: 2, remaining: 2, createdAt: at(o), expires: addDays(t, 30) }];
    D.tasks = { lists: [{ from: addDays(t, -20), to: addDays(t, -14) }, { from: addDays(t, -3), to: addDays(t, 3) }] }; })(); 0`);
  assert.equal(ev(`delPick("sales", "", "").n`), 2);                       // bugün ve ileri tarihli hariç
  assert.equal(ev(`delPick("sales", today(), today()).n`), 0);
  assert.equal(ev(`delPick("sales", "", addDays(today(), 5)).b`), ev(`addDays(today(), -1)`));   // bitiş dünle sınırlanır
  assert.equal(ev(`delPick("fb", "", "").n`), 1);                          // açık şikayet silinmez
  assert.equal(ev(`delPick("inv", "", "").n`), 1);                         // geçerli davetiye silinmez
  assert.equal(ev(`delPick("closes", "", "").n`), 1);
  assert.equal(ev(`delPick("lists", "", "").n`), 1);                       // süren liste silinmez
  assert.equal(ev(`JSON.stringify(delApply("sales", delPick("sales", "", "")))`), '["sales"]');
  assert.equal(ev(`JSON.stringify(SALES().map(s => s.id))`), '["t","f"]');
  assert.equal(ev(`Object.keys(D.sales.occupied).length`), 1);
  ev(`delApply("inv", delPick("inv", "", "")); delApply("fb", delPick("fb", "", "")); 0`);
  assert.equal(ev(`D.invites.tickets.map(t => t.id).join()`), "i2"); assert.equal(ev(`D.sales.fb.map(f => f.id).join()`), "2");
});

test("envanter: tüm kayıt türleri listelenir, silinebilenlerde düğme var", () => {
  const ev = kapanis();
  const html = ev(`inventoryBox({ files: { sales: { size: 2048 } }, backup: { size: 5e6, files: 3, dir: "Y" }, pc: { size: 0, files: 0, dir: "" }, medya: { size: 0, files: 0 }, arsiv: { size: 0 }, err: { size: 0 } }, [], { count: 0 })`);
  for (const k of ["Satışlar", "Şikayet ve tavsiye", "Davetiyeler", "Görev listeleri", "İşlem geçmişi", "Yedekler", "Bilgisayar içi yedek"]) assert.match(html, new RegExp(k));
  assert.equal((html.match(/data-dlc=/g) || []).length, 5); assert.match(html, /4,8 MB/);
});
