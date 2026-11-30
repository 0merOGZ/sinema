/* ===== Çekirdek: yardımcılar, veri, ayar dönüşümü ===== */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
const fromMin = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const money = v => "₺" + (+v || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dt = iso => iso ? new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
const dd = s => s ? s.split("-").reverse().join(".") : "Süresiz";
const trLow = s => String(s ?? "").toLocaleLowerCase("tr-TR");
const uid = p => (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clone = o => JSON.parse(JSON.stringify(o));
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const DSH = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const WEEK = [1, 2, 3, 4, 5, 6, 0];                   // Pazartesi başlangıçlı hafta
const normT = s => { const m = String(s).trim().replace(".", ":").match(/^(\d{1,2}):?(\d{2})$/); if (!m) return null; const h = +m[1], mi = +m[2]; if (h > 23 || mi > 59) return null; return pad(h) + ":" + pad(mi); };
function isoWeek(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y = t.getUTCFullYear(); return `${y}-H${pad(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7))}`; }
const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return ymd(d); };
/** ay ekleme: ayın 29–31'i kısa aya taşmaz, ayın son gününe sabitlenir (31 Ocak + 1 ay = 28/29 Şubat) */
function addMonths(s, n) {
  const [y, m, d] = s.split("-").map(Number), t = new Date(y, m - 1 + n, 1, 12);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(d, last)); return ymd(t);
}
const dow = s => new Date(s + "T12:00").getDay();
const longDate = s => new Date(s + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

let D = null, LOGO = "", FORCE_DLG = false;
const ST = () => D.settings;
const SALES = () => D.sales.sales;
const OCC = () => D.sales.occupied;

/* iş günü: gece 04:00'e kadar önceki günün seansları sayılır */
function bdayOf(date = new Date()) { const d = new Date(date); if (d.getHours() < (ST().businessDayHour ?? 4)) d.setDate(d.getDate() - 1); return ymd(d); }
const today = () => bdayOf();
/* gece yarısından sonraki seanslar (00:00–03:59) iş gününün sonuna gelir */
const seansOrder = t => { const m = toMin(t); return m < (ST().businessDayHour ?? 4) * 60 ? m + 1440 : m; };
const nowOrder = () => { const m = nowMin(); return m < (ST().businessDayHour ?? 4) * 60 ? m + 1440 : m; };
const sortTimes = a => a.sort((x, y) => seansOrder(x) - seansOrder(y));

/* ---------- kaydetme ---------- */
const saveTimers = {}, PENDING = new Set(), FLUSHERS = [];
function save(part, now) {
  clearTimeout(saveTimers[part]);
  if (now) { PENDING.delete(part); return window.db.save(part, D[part]); }
  PENDING.add(part);
  return new Promise(res => { saveTimers[part] = setTimeout(() => { PENDING.delete(part); window.db.save(part, D[part]).then(res); }, 150); });
}
/** kapanmadan önce: gecikmeli tüm kayıtları (ve not gibi ekran içi bekleyenleri) hemen yaz */
async function flushAll() {
  for (const f of FLUSHERS) { try { f(); } catch (e) {} }
  for (const p of [...PENDING]) { clearTimeout(saveTimers[p]); PENDING.delete(p); await window.db.save(p, D[p]); }
}
const saveST = () => save("settings");
function logAct(type, desc) { D.log.push({ at: new Date().toISOString(), type, desc }); if (D.log.length > 8000) D.log.splice(0, D.log.length - 8000); save("log"); }

/* ---------- tema: sade (varsayılan) · klasik (v2/v3, emojili) · gece (koyu) ---------- */
const THEMES = [
  { id: "sade", name: "Sade", desc: "Varsayılan. Açık zemin, tek tip çizgi ikonlar." },
  { id: "klasik", name: "Klasik", desc: "v2 / v3 görünümü: kırmızı-siyah vurgular ve emoji ikonlar." },
  { id: "gece", name: "Gece", desc: "Koyu zemin; loş lobide göz yormaz, yüksek kontrast." }];
function applyTheme(id) {
  const t = THEMES.some(x => x.id === id) ? id : "sade";
  THEMES.forEach(x => document.body.classList.toggle("t-" + x.id, x.id === t));
  setIconSet(t === "klasik" ? "emoji" : "svg");
}

/* ---------- arayüz parçaları ---------- */
function toast(m, ms) { const t = $("#toast"); t.textContent = m; t.style.display = "block"; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = "none", ms || 2600); }
function confirmBox(msg, yes, opt = {}) {
  const m = $("#mc"); $("#mc_t").textContent = msg; $("#mc_y").textContent = opt.yes || "Evet"; $("#mc_y").className = "btn " + (opt.cls || "red");
  $("#mc_extra").innerHTML = opt.html || (opt.input ? `<input id="mc_in" style="margin-top:12px" placeholder="${esc(opt.placeholder || "")}" value="${esc(opt.value || "")}">` : "");
  $("#mc_n").style.display = opt.noCancel ? "none" : ""; m.classList.add("on");
  const inp = $("#mc_in"); if (inp) { setTimeout(() => { inp.focus(); inp.select(); }, 30); inp.onkeydown = e => { if (e.key === "Enter") $("#mc_y").click(); }; }
  $("#mc_y").onclick = () => { const v = inp ? inp.value : undefined; m.classList.remove("on"); yes && yes(v); };
  $("#mc_n").onclick = () => { m.classList.remove("on"); opt.no && opt.no(); };
}
const askText = (msg, value, cb, opt = {}) => confirmBox(msg, v => cb(String(v ?? "").trim()), { input: true, value, yes: opt.yes || "Kaydet", cls: "dark", placeholder: opt.placeholder });
function modal(html, width) { const b = $("#mg_box"); b.style.width = (width || 720) + "px"; b.innerHTML = html; $("#mg").classList.add("on"); return b; }
const closeModal = () => $("#mg").classList.remove("on");

/* ---------- salon yardımcıları ---------- */
const hallById = id => ST().halls.find(h => h.id === id);
const sid = (r, n) => /\d$/.test(r) ? `${r}-${n}` : `${r}${n}`;
/** koltuk kimliğini sıra + numaraya ayırır: "AA12" → {r:"AA", n:12}, "3-7" → {r:"3", n:7} */
function parseSid(id) {
  let m = String(id).match(/^(.*\d)-(\d+)$/); if (m) return { r: m[1], n: +m[2] };
  m = String(id).match(/^(.*\D)(\d+)$/); return m ? { r: m[1], n: +m[2] } : null;
}
/** sıra adları değişince kapalı / VIP / engelli işaretlerini yeni adlara taşır. map: {eskiAd: yeniAd} */
function renameRowIds(h, map) {
  const mv = id => { const p = parseSid(id); return p && map[p.r] !== undefined ? sid(map[p.r], p.n) : id; };
  for (const k of ["blocked", "vip", "dis", "bed"]) h[k] = (h[k] || []).map(mv);
  h.pairs = (h.pairs || []).map(p => p.map(mv));
  h.gaps = (h.gaps || []).map(g => map[g] !== undefined ? map[g] : g);
}
/** salonun ekrandaki satırları: [{r, cells:[{n,id}|null], gapAfter}] — numaralar yöne göre sırayla verilir */
function hallRows(h) {
  return h.rows.map(row => {
    const cs = row.cells.split(""), out = cs.map(() => null);
    const idx = cs.map((c, i) => i).filter(i => cs[i] === "1"); if (h.dir === "RTL") idx.reverse();
    idx.forEach((i, k) => out[i] = { n: k + 1, id: sid(row.r, k + 1) });
    return { r: row.r, cells: out, gapAfter: (h.gaps || []).includes(row.r) };
  });
}
/* ---------- koltuk tipleri: VIP / yataklı / engelli (tek etiket) + çift (ikili, birleşik) koltuk ---------- */
const SEAT_TAGS = ["vip", "bed", "dis"];
const SEAT_TYPE_DEF = { vip: { name: "VIP", extra: 0 }, bed: { name: "Yataklı", extra: 0 }, pair: { name: "Çift koltuk", extra: 0 }, dis: { name: "Engelli", extra: 0 } };
function seatMeta(h) {
  const tag = {}, pair = {};
  for (const k of SEAT_TAGS) (h[k] || []).forEach(id => tag[id] = k);
  (h.pairs || []).forEach(([a, b]) => { pair[a] = b; pair[b] = a; });
  return { tag, pair };
}
const seatTypes = () => ({ ...SEAT_TYPE_DEF, ...((typeof D !== "undefined" && D && D.settings && D.settings.seatTypes) || {}) });
/** koltuğun ek ücreti: etiketi (VIP / yataklı / engelli) + çift koltuk farkı */
function seatExtra(id, meta, T = seatTypes()) { let e = 0; const t = meta.tag[id]; if (t && T[t]) e += +T[t].extra || 0; if (meta.pair[id] && T.pair) e += +T.pair.extra || 0; return e; }
function seatTypeName(id, meta, T = seatTypes()) { const p = []; if (meta.tag[id] && T[meta.tag[id]]) p.push(T[meta.tag[id]].name); if (meta.pair[id]) p.push(T.pair.name); return p.join(" + "); }
/** koltuk farkları. paid: ücretli bilet sayısı — davetiyeyle girenler farksız koltuklara düşer, fark en pahalı koltuklardan alınır */
function seatExtras(h, ids, paid) {
  const meta = seatMeta(h), T = seatTypes();
  const list = ids.map(id => ({ id, e: seatExtra(id, meta, T), n: seatTypeName(id, meta, T) })).filter(x => x.e > 0).sort((a, b) => b.e - a.e).slice(0, Math.max(0, paid));
  const g = {}; for (const x of list) { const k = x.n + "|" + x.e; (g[k] = g[k] || { name: x.n, unit: x.e, n: 0 }).n++; }
  const lines = Object.values(g); return { total: lines.reduce((a, l) => a + l.n * l.unit, 0), lines };
}
/** bir koltuğa dokununca seçilecek koltuklar: çift koltukta ikisi birlikte */
function seatGroup(h, id) { const p = seatMeta(h).pair[id]; return p ? [id, p] : [id]; }
/** fişteki koltuk tipi satırı: "Çift koltuk: J1-J2 · Yataklı: I3" */
function seatTypeText(h, ids) {
  const meta = seatMeta(h), T = seatTypes(), g = {}, done = new Set();
  for (const id of seatSort(h, ids)) { if (done.has(id)) continue; const p = meta.pair[id], t = meta.tag[id];
    if (p && ids.includes(p)) { done.add(p); (g[T.pair.name] = g[T.pair.name] || []).push(`${id}-${p}`); } else if (p) (g[T.pair.name] = g[T.pair.name] || []).push(id);
    if (t && t !== "dis") (g[T[t].name] = g[T[t].name] || []).push(p && ids.includes(p) && meta.tag[p] === t ? `${id}-${p}` : id); }
  return Object.entries(g).map(([k, v]) => `${k}: ${v.join(" ")}`).join(" · ");
}
const extrasText = ex => (ex || []).map(l => `${l.name} ×${l.n} +${money(l.unit * l.n)}`).join(" · ");
const hallSeatCount = h => h.rows.reduce((a, r) => a + r.cells.split("").filter(c => c === "1").length, 0) - (h.blocked || []).length;
function seatSort(h, ids) { const order = {}; hallRows(h).forEach((r, ri) => r.cells.forEach(c => { if (c) order[c.id] = ri * 1000 + c.n; })); return [...ids].sort((a, b) => (order[a] ?? 1e9) - (order[b] ?? 1e9)); }
const stairsText = h => h.stairs === "B" ? "Merdivenler her iki taraftadır" : `${h.stairs === "L" ? "← " : ""}Merdiven 1 numaralı koltuk tarafıdır${h.stairs === "R" ? " →" : ""}`;

/* ---------- film / seans ---------- */
const filmById = id => ST().films.find(f => f.id === id);
const seansList = hid => ST().schedule[hid] || (ST().schedule[hid] = []);
const seansOf = (hid, t) => seansList(hid).find(x => x.t === t);
function filmLabel(f, withDur = true) { if (!f) return ""; return f.name + (withDur && f.dur ? ` (${f.dur} dk)` : ""); }
function molaText(t) {
  const m = ST().mola; if (!m.on || !m.show) return "";
  if (m.noMolaAfter && seansOrder(t) >= seansOrder(m.noMolaAfter)) return "Bu seansta mola bulunmamaktadır.";
  return `Filmde ${m.min} dakika mola vardır.` + (m.noMolaAfter ? `\n${m.noMolaAfter} ve sonraki seanslarda mola yoktur.` : "");
}
const hasMola = t => { const m = ST().mola; return m.on && !(m.noMolaAfter && seansOrder(t) >= seansOrder(m.noMolaAfter)); };
function seansEnd(hid, t) { const s = seansOf(hid, t), f = s && filmById(s.film); if (!f || !f.dur) return null; return fromMin(toMin(t) + (+f.dur) + (hasMola(t) ? +ST().mola.min : 0)); }

/* ---------- fiyat ---------- */
const tariffById = id => ST().tariffs.find(t => t.id === id) || ST().tariffs[0];
const autoTariff = () => ST().dayTariff[dow(today())] || ST().tariffs[0].id;
const priceOf = (tid, type) => +((tariffById(tid).prices || {})[type] || 0);
function applyPriceChanges() {           // ileri tarihli fiyat değişikliğinin günü geldiyse uygula
  const t = today(); let changed = false;
  ST().priceChanges.sort((a, b) => a.from.localeCompare(b.from));
  while (ST().priceChanges.length && ST().priceChanges[0].from <= t) {
    const pc = ST().priceChanges.shift();
    for (const nt of pc.tariffs) { const cur = ST().tariffs.find(x => x.id === nt.id); if (cur) cur.prices = { ...cur.prices, ...nt.prices }; }
    ST().priceHistory.push({ at: new Date().toISOString(), note: `Planlanan fiyat değişikliği uygulandı (${dd(pc.from)})`, tariffs: clone(ST().tariffs) });
    logAct("fiyat", `Planlanan fiyat değişikliği uygulandı (${dd(pc.from)})`); changed = true;
  }
  if (changed) saveST();
}

/* ---------- davetiye ---------- */
const ALPHA = "ACDEFHJKLMNPRTUVWXY34679";
function invStatus(t) {
  if (t.cancelledAt) return "iptal"; if (t.remaining <= 0) return "kullanildi";
  if (t.expires && new Date() > new Date(t.expires + "T23:59:59")) return "suresi_doldu";
  return t.remaining < t.persons ? "kismi" : "gecerli";
}
const STL = { gecerli: "Geçerli", kismi: "Kısmen kullanıldı", kullanildi: "Kullanıldı", suresi_doldu: "Süresi doldu", iptal: "İptal" };
const normCode = c => String(c || "").replace(/ı/g, "i").toUpperCase().replace(/İ/g, "I").replace(/[^A-Z0-9]/g, "");
/** KVKK: işi biten davetiyelerin (kullanıldı / süresi doldu / iptal) telefonu belirtilen gün sonra silinir. Silinen sayısını döner. */
function invDoneAt(t) {
  const st = invStatus(t);
  if (st === "iptal") return t.cancelledAt ? ymd(new Date(t.cancelledAt)) : null;
  if (st === "kullanildi") { const u = (t.uses || [])[t.uses.length - 1]; return u ? ymd(new Date(u.at)) : null; }
  if (st === "suresi_doldu") return t.expires || null;
  return null;
}
function purgePhones(days, refDay) {
  if (!days) return 0; const lim = addDays(refDay || ymd(new Date()), -days); let n = 0;
  for (const t of D.invites.tickets) { if (!t.phone) continue; const d = invDoneAt(t); if (d && d <= lim) { t.phone = ""; t.phoneRemovedAt = new Date().toISOString(); n++; } }
  return n;
}

/* ---------- ayar dönüşümleri ---------- */
function defaultSettings() {
  return {
    v: 4, brand: clone(DEF.brand), ticketTypes: clone(DEF.ticketTypes), tariffs: clone(DEF.tariffs), dayTariff: clone(DEF.dayTariff),
    priceChanges: [], priceHistory: [], films: [], halls: clone(DEF.halls), schedule: {}, mola: clone(DEF.mola), ticket: clone(DEF.ticket),
    print: clone(DEF.print), backup2: "", businessDayHour: 4, anons: { master: false, volume: 1, offset: 0, salons: {}, playedDay: "", played: [] }, setupDone: false,
    privacy: { phoneDays: 90 }, ui: { theme: "sade" }, seatTypes: clone(DEF.seatTypes || SEAT_TYPE_DEF), seatTypeOnTicket: true,
  };
}
function fillSchedule(s) { for (const h of s.halls) if (!s.schedule[h.id]) s.schedule[h.id] = (h.times || []).map(t => ({ t, film: "", lang: "" })); for (const h of s.halls) delete h.times; }
function convertLegacy(old) {          // v2 ayarları → v3
  const s = defaultSettings(); s.setupDone = true;
  const films = (old.films || []).map(n => ({ id: uid("f"), name: n, dur: 0, age: "" }));
  s.films = films;
  for (const h of s.halls) {
    const n = h.no;
    if (old.times && old.times[n]) h.times = [...old.times[n]];
    if (old.blocked && old.blocked[n]) h.blocked = [...old.blocked[n]];
    const fn = old.filmBySalon && old.filmBySalon[n], f = films.find(x => x.name === fn);
    s.schedule[h.id] = (h.times || []).map(t => ({ t, film: f ? f.id : "", lang: "" }));
  }
  fillSchedule(s);
  if (old.printMethod) s.print.method = old.printMethod;
  return s;
}
function normSettings() {
  let s = D.settings;
  if (!s) s = defaultSettings();
  else if (s.legacy) s = convertLegacy(s.legacy);
  const d = defaultSettings();
  for (const k of Object.keys(d)) if (s[k] === undefined) s[k] = d[k];
  for (const k of ["brand", "mola", "ticket", "print", "anons", "privacy", "ui"]) s[k] = { ...d[k], ...s[k] };
  for (const k of Object.keys(SEAT_TYPE_DEF)) s.seatTypes[k] = { ...SEAT_TYPE_DEF[k], ...(s.seatTypes[k] || {}) };
  fillSchedule(s);
  s.v = 4;
  D.settings = s;
}
const LEG_T = { HI: "Hafta içi", HS: "Hafta sonu", HG: "Halk günü" };
function normSales() {
  // v2 kayıtlarında birim fiyat tutulmuyordu; o dönemin tarifeleri yalnızca bu dönüşüm için burada durur
  const OLDP ={ HI: { tam: 440, ogr: 400, ind: 350 }, HS: { tam: 490, ogr: 450, ind: 400 }, HG: { tam: 250, ogr: 250, ind: 250 } };
  for (const s of SALES()) {
    if (!s.counts) { s.counts = { tam: s.tam || 0, ogr: s.ogr || 0, ind: s.ind || 0 }; s.unit = OLDP[s.day] || {}; delete s.tam; delete s.ogr; delete s.ind; }
    if (!s.hallId) { s.hallId = "h" + s.salon; s.hallName = "Salon " + s.salon; }
    if (!s.bday) s.bday = ymd(new Date(s.at));
    if (!s.tariff) s.tariff = LEG_T[s.day] || s.day || "";
    if (s.okey && /^\d{4}-\d\d-\d\d\|\d+\|/.test(s.okey)) { const [a, b, c] = s.okey.split("|"); s.okey = `${a}|h${b}|${c}`; }
    if (!s.id) s.id = s.at;
  }
  const occ = OCC();
  for (const k of Object.keys(occ)) { if (/^\d{4}-\d\d-\d\d\|\d+\|/.test(k)) { const [a, b, c] = k.split("|"); occ[`${a}|h${b}|${c}`] = occ[k]; delete occ[k]; } }
  snapOcc();
  const lim = addDays(ymd(new Date()), -14); for (const k of Object.keys(occ)) if (k.slice(0, 10) < lim) delete occ[k];
}
/** doluluk geçmişi: koltuk işaretleri 14 gün sonra silinir; raporlar için seans başına dolu koltuk sayısı saklanır */
function snapOcc() { const H = D.sales.occHist = D.sales.occHist || {}; for (const [k, v] of Object.entries(OCC())) H[k] = (v || []).length; }
const monthDays = s => new Date(+s.slice(0, 4), +s.slice(5, 7), 0).getDate();
function normInvites() {
  const iv = D.invites; iv.tickets = iv.tickets || []; iv.seq = iv.seq || iv.tickets.length;
  for (const t of iv.tickets) {
    if (t.remaining === undefined) { t.remaining = t.usedAt ? 0 : t.persons; t.uses = t.usedAt ? [{ at: t.usedAt, by: t.usedBy || "", n: t.persons }] : []; }
    t.uses = t.uses || []; t.limit = t.limit || { days: [], halls: [] };
  }
}
const nTickets = s => Object.values(s.counts || {}).reduce((a, b) => a + b, 0) + (s.dav || 0);
const liveSales = () => SALES().filter(s => !s.refundedAt);
const countsText = (counts, dav, code, extras) => [...ST().ticketTypes.map(t => [t.name, counts[t.id] || 0]), ...Object.keys(counts).filter(k => !ST().ticketTypes.some(t => t.id === k)).map(k => [k, counts[k]]), ["Davetiye", dav || 0]]
  .filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join(" · ") + (code ? ` (${code})` : "") + ((extras || []).length ? ` · ${extrasText(extras)}` : "");

/* ---------- yazdırma yöntemi (her ekranda) ---------- */
const pmethod = () => ST().print.method;
function drawPM() {
  $$(".pmseg").forEach(el => {
    el.innerHTML = [["excel", "Excel üzerinden", "Excel gerekir"], ["app", "Doğrudan", "Sormadan yazdırır"]].map(([k, a, b]) => `<button data-k="${k}" class="${pmethod() === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("");
    el.querySelectorAll("button").forEach(b => b.onclick = () => { ST().print.method = b.dataset.k; saveST(); drawPM(); });
  });
}
/** fiş yazdır: kind seat|inv ; excelData → Excel yolu ; html → uygulama yolu. true = yazdırma başladı */
async function printDoc(kind, excelData, html) {
  const dlg = FORCE_DLG; FORCE_DLG = false;
  if (pmethod() === "excel" && !dlg) {
    toast("Excel ile yazdırılıyor…", 6000); const r = await window.db.printExcel(kind, excelData);
    if (r.ok) toast("Fiş yazıcıya gönderildi"); else toast("Excel otomatik yazdıramadı, fiş Excel'de açıldı: Ctrl+P ile yazdırın", 5000); return true;
  }
  const P = ST().print;
  const r = await window.db.printHtml(html, { silent: dlg ? false : P.silent, deviceName: P.printer || undefined, widthMm: ST().ticket.width * 10 });
  if (r && r.ok) { toast("Fiş yazdırıldı"); return true; }
  if (r && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + r.err, 5000); return false;
}
async function printA4(html, landscape = true) {
  const r = await window.db.printHtml(html, { a4: true, landscape, silent: false });
  if (r && r.ok) toast("Yazdırıldı"); else if (r && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + r.err);
}
const A4CSS = `@page{size:A4 landscape;margin:9mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Carlito,sans-serif;color:#000}
h1{font-size:17pt;margin:0 0 2mm}.sub{font-size:9pt;margin-bottom:3mm}table{width:100%;border-collapse:collapse;font-size:8.6pt}
th,td{border:1px solid #000;padding:1.1mm 1.4mm;text-align:left;vertical-align:middle}th{background:#eee;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bx{display:inline-block;width:3.6mm;height:3.6mm;border:1.3px solid #000;vertical-align:-0.8mm;margin-right:1mm}tr{page-break-inside:avoid}.we td{background:#f4f4f4;-webkit-print-color-adjust:exact;print-color-adjust:exact}`;
const a4Doc = (body, css = "") => `<!doctype html><html><head><meta charset="utf-8"><style>${A4CSS}${css}</style></head><body><div>${body}</div></body></html>`;

/* ---------- Excel'e aktarma (masaüstüne) ---------- */
function periodRange(p) {
  const t = today(), mon = addDays(t, -((dow(t) + 6) % 7));
  return ({
    today: [t, t, "Bugün"], yest: [addDays(t, -1), addDays(t, -1), "Dün"], week: [mon, addDays(mon, 6), "Bu hafta"], lweek: [addDays(mon, -7), addDays(mon, -1), "Geçen hafta"],
    w1: [addDays(t, -6), t, "Son 1 hafta"], m1: [addDays(t, -29), t, "Son 1 ay"], all: ["0000", "9999", "Tümü"],
  })[p];
}
function exportDialog(pre = {}) {
  const per = pre.period || "w1";
  modal(`<div class="mh"><b>Masaüstüne Excel kaydet</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
  <div class="small">Dosya, belleğin takılı olduğu bilgisayarın <b>Masaüstüne</b> kaydedilir. Ana kayıtlar her zaman uygulama klasöründeki <b>Data</b> klasöründe kalır.</div>
  <label class="k" style="display:block;font-size:12px;font-weight:700;color:#6b6b6b;margin:14px 0 6px">DÖNEM</label>
  <div class="seg" id="ex_p" style="grid-template-columns:repeat(4,1fr)">${[["today", "Bugün"], ["w1", "Son 1 hafta"], ["m1", "Son 1 ay"], ["all", "Tümü"]].map(([k, l]) => `<button data-p="${k}" class="${k === per ? "on" : ""}">${l}</button>`).join("")}</div>
  <label style="display:block;font-size:12px;font-weight:700;color:#6b6b6b;margin:14px 0 6px">İÇERİK</label>
  <div style="display:flex;flex-direction:column;gap:8px;font-size:15px">
   <label><input type="checkbox" id="ex_s" checked> Satış kayıtları (+ günlük özet)</label>
   <label><input type="checkbox" id="ex_d" ${pre.inv ? "checked" : ""}> Davetiyeler</label>
   <label><input type="checkbox" id="ex_l"> İşlem geçmişi</label></div>
  <div class="row2" style="margin-top:18px"><button class="btn dark" id="ex_go">${ic("download")}Masaüstüne kaydet</button></div>`, 560);
  let P = per; $$("#ex_p button").forEach(b => b.onclick = () => { P = b.dataset.p; $$("#ex_p button").forEach(x => x.classList.toggle("on", x === b)); });
  if (pre.inv && !pre.sales) $("#ex_s").checked = false;
  $("#ex_go").onclick = async () => {
    const [a, b, lab] = periodRange(P); const sheets = [];
    if ($("#ex_s").checked) sheets.push(...salesSheets(SALES().filter(s => s.bday >= a && s.bday <= b)));
    if ($("#ex_d").checked) sheets.push(invSheet(D.invites.tickets.filter(t => { const x = ymd(new Date(t.createdAt)); return x >= a && x <= b || (t.uses || []).some(u => { const y = ymd(new Date(u.at)); return y >= a && y <= b; }); })));
    if ($("#ex_l").checked) sheets.push({ name: "İşlem geçmişi", head: ["Tarih", "Saat", "Tür", "Açıklama"], widths: [12, 8, 14, 90],
      rows: D.log.filter(l => { const x = ymd(new Date(l.at)); return x >= a && x <= b; }).map(l => [new Date(l.at).toLocaleDateString("tr-TR"), new Date(l.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), l.type, l.desc]) });
    if (!sheets.length) return toast("En az bir içerik seçin");
    const r = await window.db.exportXlsx(sheets, `${ST().brand.appName.replace(/\s+/g, "_")}_${lab.replace(/\s+/g, "_")}`);
    closeModal(); if (r.ok) { toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); logAct("dışa aktarma", `Excel: ${lab} (${r.file.split(/[\\/]/).pop()})`); }
  };
}
function salesSheets(rows) {
  rows = [...rows].sort((x, y) => x.at.localeCompare(y.at));
  const types = ST().ticketTypes;
  const head = ["İş günü", "Tarih", "Saat", "Salon", "Seans", "Film", "Koltuklar", ...types.map(t => t.name), "Davetiye", "Davetiye kodu", "Tarife", "Koltuk farkı", "Tutar", "Durum"];
  const sr = rows.map(s => { const d = new Date(s.at); return [dd(s.bday), d.toLocaleDateString("tr-TR"), d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), s.hallName, s.time, s.film || "", s.seats.join(" "),
    ...types.map(t => (s.counts || {})[t.id] || 0), s.dav || 0, s.davCode || "", s.tariff, s.refundedAt ? 0 : s.extra || 0, s.refundedAt ? 0 : s.total, s.refundedAt ? "İade " + dt(s.refundedAt) : ""]; });
  const g = {}; rows.filter(s => !s.refundedAt).forEach(s => { const k = s.bday; (g[k] = g[k] || { n: 0, t: 0, m: 0, c: {}, d: 0 }); g[k].n++; g[k].t += nTickets(s); g[k].m += s.total; g[k].d += s.dav || 0;
    for (const [tk, v] of Object.entries(s.counts || {})) g[k].c[tk] = (g[k].c[tk] || 0) + v; });
  const sum = Object.keys(g).sort().map(k => [dd(k), DAYS[dow(k)], g[k].n, g[k].t, ...types.map(t => g[k].c[t.id] || 0), g[k].d, g[k].m]);
  sum.push(["TOPLAM", "", ...sum.length ? sum[0].slice(2).map((_, i) => sum.reduce((a, r) => a + r[i + 2], 0)) : [0, 0, ...types.map(() => 0), 0, 0]]);
  return [{ name: "Satışlar", head, rows: sr, widths: [11, 11, 7, 10, 7, 28, 26, ...types.map(() => 8), 9, 12, 12, 11, 11, 20] },
    { name: "Günlük özet", head: ["Gün", "Haftanın günü", "Fiş", "Bilet", ...types.map(t => t.name), "Davetiye", "Tutar"], rows: sum, widths: [12, 14, 8, 8, ...types.map(() => 9), 9, 14] }];
}
function invSheet(list) {
  const f = iso => iso ? new Date(iso).toLocaleString("tr-TR") : "";
  return { name: "Davetiyeler", head: ["Bilet No", "Kod", "Kim adına", "Telefon", "Kişi", "Kalan", "Son kullanım", "Neden", "Not", "Veren", "Oluşturma", "Durum", "Kullanımlar", "İptal", "İptal nedeni"],
    widths: [10, 10, 22, 15, 6, 6, 12, 26, 24, 12, 17, 16, 50, 17, 20],
    rows: list.map(t => [t.no, t.code, t.name, t.phone || "", t.persons, t.remaining, dd(t.expires), t.reason || "", t.note || "", t.issuedBy || "", f(t.createdAt), STL[invStatus(t)],
      (t.uses || []).map(u => `${f(u.at)} ${u.n} kişi${u.hall ? " " + u.hall : ""}${u.time ? " " + u.time : ""}${u.seats && u.seats.length ? " [" + u.seats.join(" ") + "]" : ""}${u.by ? " (" + u.by + ")" : ""}`).join(" | "), f(t.cancelledAt), t.cancelReason || ""]) };
}
