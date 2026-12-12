/* ===== Çekirdek: yardımcılar, veri, ayar dönüşümü ===== */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
/* arayüzden bağımsız hesaplar src/mantik/ altında (Node testlerinde doğrudan require edilir) */
const MT = MANTIK.tarih, MK = MANTIK.koltuk, MG = MANTIK.gorev, MV = MANTIK.vizyon, MS = MANTIK.satis, MD = MANTIK.denetim;
const { pad, ymd, toMin, fromMin, normT, isoWeek, addDays, addMonths, dow, monthDays, mondayOf, weeksBetween } = MT;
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
const WEEK = MG.WEEK;                                 // Pazartesi başlangıçlı hafta
const longDate = s => new Date(s + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

let D = null, LOGO = "", FORCE_DLG = false;
const ST = () => D.settings;
const SALES = () => D.sales.sales;
const OCC = () => D.sales.occupied;

/* iş günü: gece 04:00'e kadar önceki günün seansları sayılır */
const bdayOf = (date = new Date()) => MT.bdayOf(date, ST().businessDayHour ?? 4);
const today = () => bdayOf();
/* gece yarısından sonraki seanslar (00:00–03:59) iş gününün sonuna gelir */
const seansOrder = t => MT.seansOrder(t, ST().businessDayHour ?? 4);
const nowOrder = () => { const m = nowMin(); return m < (ST().businessDayHour ?? 4) * 60 ? m + 1440 : m; };
const sortTimes = a => a.sort((x, y) => seansOrder(x) - seansOrder(y));

/* ---------- kaydetme ---------- */
const saveTimers = {}, PENDING = new Set(), FLUSHERS = [];
/* kayıt yazılamazsa (bellek çıkarıldı, disk dolu) SAVE_FAIL dolar; üstte kırmızı uyarı çıkar ve fiş basmadan önce sorulur */
let SAVE_FAIL = null;
async function dbSave(part) {
  let r; try { r = await window.db.save(part, D[part]); } catch (e) { r = { ok: false, err: String(e && e.message || e) }; }
  const ok = r === true || (r && r.ok);
  if (!ok) { SAVE_FAIL = { at: new Date().toISOString(), part, err: (r && r.err) || "yazılamadı" }; } else if (SAVE_FAIL) SAVE_FAIL = null;
  if (typeof drawHealth === "function") drawHealth();
  return ok;
}
function save(part, now) {
  clearTimeout(saveTimers[part]);
  if (now) { PENDING.delete(part); return dbSave(part); }
  PENDING.add(part);
  return new Promise(res => { saveTimers[part] = setTimeout(() => { PENDING.delete(part); dbSave(part).then(res); }, 150); });
}
/** kapanmadan önce: gecikmeli tüm kayıtları (ve not gibi ekran içi bekleyenleri) hemen yaz */
async function flushAll() {
  for (const f of FLUSHERS) { try { f(); } catch (e) {} }
  for (const p of [...PENDING]) { clearTimeout(saveTimers[p]); PENDING.delete(p); await dbSave(p); }
}
const saveST = () => save("settings");
/** denetim kaydı: ne, ne zaman, hangi bilgisayarda; isteğe bağlı önceki / yeni değer (x = { from, to }) */
function logAct(type, desc, x) { const e = { at: new Date().toISOString(), type, desc }; if (D.meta && D.meta.host) e.pc = D.meta.host;
  if (x && x.from !== undefined) e.from = String(x.from).slice(0, 300); if (x && x.to !== undefined) e.to = String(x.to).slice(0, 300);
  D.log.push(e); if (D.log.length > 8000) D.log.splice(0, D.log.length - 8000); save("log"); }

/* ---------- tema: sade (varsayılan) · klasik (v2/v3, emojili) · gece (koyu) ---------- */
const THEMES = [
  { id: "sade", name: "Sade", desc: "Varsayılan. Açık zemin, tek tip çizgi ikonlar." },
  { id: "klasik", name: "Klasik", desc: "v2 / v3 görünümü: kırmızı-siyah vurgular ve emoji ikonlar." },
  { id: "gece", name: "Gece", desc: "Koyu zemin; loş lobide göz yormaz, yüksek kontrast." },
  { id: "kurumsal", name: "Kurumsal", desc: "Sade ve resmî: açık başlık, gri-lacivert, tek vurgu rengi (marka renginiz)." }];
const ACC_DEF = "#1f4e79";
/** vurgu renginin üstünde okunur yazı rengi (WCAG bağıl parlaklık) */
function contrastInk(hex) { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  const L = .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; return (L + .05) / .05 > 1.05 / (L + .05) ? "#111" : "#fff"; }
/** dört uyarı tipi: info (bilgi) · ok (başarı) · warn (uyarı) · err (hata) — renk + simge + metin; hata ekran okuyucuya hemen bildirilir */
function alertBox(kind, html, extra = "") { const ico = { info: "info", ok: "check", warn: "warn", err: "x" }[kind] || "info";
  return `<div class="banner k-${kind}" role="${kind === "err" ? "alert" : "status"}" ${extra}>${ic(ico)}<div>${html}</div></div>`; }
/** dokunmatik mod: büyük koltuk, düğme ve sayaçlar */
function applyTouch() { document.body.classList.toggle("touch", !!(D && D.settings && ST().ui.bigSeats)); }
/** ham hata → katalogdaki açıklama ("Başlık. Ne yapmalı (H0x)"); katalogda yoksa ham metin (mantik/hata.js) */
function errText(raw, ctx = "genel") { const s = String(raw && raw.message || raw || ""), H = typeof MANTIK !== "undefined" && MANTIK.hata; if (!H || !s) return s;
  const e = H.explain(s, ctx); return e.id === "H99" ? s : `${e.t}. ${e.d} (${e.id})`; }
/** ekran okuyucuya kısa bildirim (görünmeyen #sr_live, aria-live) */
function announce(msg) { const el = $("#sr_live"); if (!el || !msg) return; el.textContent = ""; setTimeout(() => { el.textContent = msg; }, 60); }
function applyTheme(id) {
  const t = THEMES.some(x => x.id === id) ? id : "sade";
  THEMES.forEach(x => document.body.classList.toggle("t-" + x.id, x.id === t));
  const acc = D && D.settings && /^#[0-9a-f]{6}$/i.test(ST().ui.accent || "") ? ST().ui.accent : ACC_DEF;   // Kurumsal temanın vurgu (marka) rengi
  document.body.style.setProperty("--brand-acc", acc);
  document.body.style.setProperty("--acc-ink", contrastInk(acc));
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
const { sid, parseSid, renameRowIds, hallRows, hallSeatCount, seatSort, seatMeta, seatGroup, SEAT_TAGS, SEAT_TYPE_DEF } = MK;
/* ---------- koltuk tipleri: VIP / yataklı / engelli (tek etiket) + çift (ikili, birleşik) koltuk ---------- */
const seatTypes = () => ({ ...SEAT_TYPE_DEF, ...((typeof D !== "undefined" && D && D.settings && D.settings.seatTypes) || {}) });
const seatExtra = (id, meta, T = seatTypes()) => MK.seatExtra(id, meta, T);
const seatTypeName = (id, meta, T = seatTypes()) => MK.seatTypeName(id, meta, T);
/** koltuk farkları. paid: ücretli bilet sayısı — davetiyeyle girenler farksız koltuklara düşer, fark en pahalı koltuklardan alınır */
const seatExtras = (h, ids, paid) => MK.seatExtras(h, ids, paid, seatTypes());
/** fişteki koltuk tipi satırı: "Çift koltuk: J1-J2 · Yataklı: I3" */
const seatTypeText = (h, ids) => MK.seatTypeText(h, ids, seatTypes());
/** "Yataklı 2 × ₺100 = ₺200" biçiminde fark açıklaması */
const extraLine = l => `${l.name} ${l.n} × ${money(l.unit)}${l.n > 1 ? ` = ${money(l.unit * l.n)}` : ""}`;
const extrasText = ex => (ex || []).map(l => `${l.name} ${l.n}×${money(l.unit)}`).join(" · ");
const stairsText = h => h.stairs === "B" ? "Merdivenler her iki taraftadır" : `${h.stairs === "L" ? "← " : ""}Merdiven 1 numaralı koltuk tarafıdır${h.stairs === "R" ? " →" : ""}`;

/* ---------- film / seans ---------- */
const filmById = id => ST().films.find(f => f.id === id);
/* v5.3: vizyon programı. Satışa aktarılmış ve günü kapsayan program varsa seanslar ondan gelir; yoksa sabit program (ST().schedule) */
const VZD = () => D.vizyon || (D.vizyon = { progs: [] });
let VZC = {};
const vizChanged = () => { VZC = {}; };
const vizActive = d => MV.progFor(VZD().progs, d || today());
/** günün programı { salonId: [{ t, film, lang }] } ya da null (vizyon yok) */
function vizDay(d) {
  if (d in VZC) return VZC[d]; const p = vizActive(d), bh = (D.settings && D.settings.businessDayHour) ?? 4;
  return VZC[d] = p ? MV.daySchedule(p, d, id => { const f = filmById(id); return f && f.lang || ""; }, bh) : null;
}
/** seans listesi; gün verilmezse satış ekranındaki gün (ileri tarihli satış) */
const schedDay = () => typeof sday === "function" && typeof S !== "undefined" ? sday() : today();
const seansList = (hid, d) => { const v = vizDay(d || schedDay()); if (v) return v[hid] || []; return ST().schedule[hid] || (ST().schedule[hid] = []); };
const seansOf = (hid, t, d) => seansList(hid, d).find(x => x.t === t);
/** haftalık liste için: verilen günlerin seansları birleşik (d: ilk görüldüğü gün) */
function seansWeek(hid, days) { const m = new Map(); for (const d of days) for (const x of seansList(hid, d)) if (!m.has(x.t)) m.set(x.t, { ...x, d }); return [...m.values()].sort((a, b) => seansOrder(a.t) - seansOrder(b.t)); }
/** o günün bütün salonları: { salonId: [...] } */
const schedOf = d => { const v = vizDay(d || today()); if (v) return v; const o = {}; for (const h of ST().halls) o[h.id] = ST().schedule[h.id] || []; return o; };
function filmLabel(f, withDur = true) { if (!f) return ""; return f.name + (withDur && f.dur ? ` (${f.dur} dk)` : ""); }
function molaText(t) {
  const m = ST().mola; if (!m.on || !m.show) return "";
  if (m.noMolaAfter && seansOrder(t) >= seansOrder(m.noMolaAfter)) return "Bu seansta mola bulunmamaktadır.";
  return `Filmde ${m.min} dakika mola vardır.` + (m.noMolaAfter ? `\n${m.noMolaAfter} ve sonraki seanslarda mola yoktur.` : "");
}
/** seans süre ayarları: reklam + fragman, mola, ortalama jenerik (salon jenerikte boşalmaya başlar), en az temizlik süresi, uyarı */
const timing = () => ({ pre: +ST().preShow || 0, mola: +ST().mola.min || 0, credits: ST().creditsDef ?? 5, clean: +ST().cleanMin || 0, warn: ST().cleanWarn !== false });
/** film + seans için süre bilgisi (çakışma kontrolleri bunu kullanır); filmin kendi jenerik süresi varsa o */
function timingOf(fid, t) { const f = filmById(fid); if (!f || !f.dur) return null; const T = timing();
  return { pre: T.pre, dur: +f.dur, mola: hasMola(t) ? T.mola : 0, credits: f.credits !== undefined && f.credits !== "" && f.credits !== null ? +f.credits : T.credits, clean: T.clean, warn: T.warn }; }
const hasMola = t => { const m = ST().mola; return m.on && !(m.noMolaAfter && seansOrder(t) >= seansOrder(m.noMolaAfter)); };
function seansEnd(hid, t, d) { const s = seansOf(hid, t, d), f = s && filmById(s.film); if (!f || !f.dur) return null; return fromMin(toMin(t) + (+f.dur) + (hasMola(t) ? +ST().mola.min : 0)); }

/* ---------- salon süreleri kutusu (Vizyon ve sabit program) ---------- */
function timingBox() { const T = timing(), sel = (id, L, v, f = m => m ? m + " dk" : "yok") => `<select id="${id}">${L.map(m => `<option value="${m}" ${v === m ? "selected" : ""}>${f(m)}</option>`).join("")}</select>`;
  return `<div class="sgrid fl" style="grid-template-columns:repeat(4,minmax(0,1fr))">
    <div><label>Reklam + fragman</label>${sel("tm_pre", [0, 5, 10, 12, 15, 20, 25, 30], T.pre)}</div>
    <div><label>Mola (${ST().mola.on ? (ST().mola.noMolaAfter ? ST().mola.noMolaAfter + " öncesi seanslarda" : "her seansta") : "kapalı"})</label>${sel("tm_mola", [0, 5, 10, 15, 20], ST().mola.on ? T.mola : 0)}</div>
    <div><label>Ortalama jenerik</label>${sel("tm_cr", [0, 3, 5, 7, 10], T.credits)}</div>
    <div><label>En az temizlik süresi</label>${sel("tm_cl", [0, 5, 10, 15, 20], T.clean)}</div></div>
    <label style="display:block;margin-top:8px"><input type="checkbox" id="tm_w" ${T.warn ? "checked" : ""}> Temizlik süresi yetmezse uyar (çakışma her zaman gösterilir)</label>
    <div class="hint">Salonun boşalma saati = seans + reklam + film + mola − jenerik (izleyiciler jenerikte çıkmaya başlar; filmin kendi jenerik süresi girildiyse o kullanılır). Sıradaki seansa kalan süre bu saate göre yazılır; temizlik süresinden azsa uyarı, eksiye düşerse çakışma gösterilir.</div>`; }
function bindTiming(re) {
  const set = (k, v, lab) => { ST()[k] = v; saveST(); vizChanged(); logAct("seans", lab + ": " + v); re(); };
  $("#tm_pre").onchange = e => set("preShow", +e.target.value, "Reklam + fragman (dk)");
  $("#tm_mola").onchange = e => { const v = +e.target.value; ST().mola.on = v > 0; if (v) ST().mola.min = v; saveST(); logAct("seans", "Mola: " + (v ? v + " dk" : "yok")); re(); };
  $("#tm_cr").onchange = e => set("creditsDef", +e.target.value, "Ortalama jenerik (dk)");
  $("#tm_cl").onchange = e => set("cleanMin", +e.target.value, "En az temizlik süresi (dk)");
  $("#tm_w").onchange = e => set("cleanWarn", e.target.checked, "Temizlik uyarısı");
}

/* ---------- fiyat ---------- */
const tariffById = id => ST().tariffs.find(t => t.id === id) || ST().tariffs[0];
const autoTariff = (d = today()) => ST().dayTariff[dow(d)] || ST().tariffs[0].id;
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

/* ---------- yaş sınıfları: Genel izleyici, 6A / 10A / 13A (yaş altı aile eşliğinde), 6+ / 10+ / 13+ / 16+ / 18+ ---------- */
const AGE_LIST = ["", "Genel", "6A", "6+", "10A", "10+", "13A", "13+", "16+", "18+"];
/** "13A" → { n: 13, fam: true }, "16+" → { n: 16, fam: false }, "Genel" / boş → n: 0 */
const ageInfo = a => { const m = String(a || "").trim().toUpperCase().match(/^(\d+)\s*([A+])$/); return m ? { n: +m[1], fam: m[2] === "A", txt: m[1] + m[2] } : { n: 0, fam: false, txt: String(a || "").trim() }; };
const ageNum = f => ageInfo(f && f.age).n;
/** satışta sorulacak yaş uyarısı metni */
const ageWarnText = f => { const g = ageInfo(f && f.age); if (!g.n) return ""; return g.fam ? `YAŞ SINIFI ${g.txt}: "${f.name}" — ${g.n} yaş altı izleyiciler yalnızca aile eşliğinde izleyebilir.` : `YAŞ SINIFI ${g.txt}: "${f.name}" — izleyicilerin ${g.n} yaş ve üzeri olduğunu kontrol edin.`; };

/* ---------- ayar dönüşümleri ---------- */
/* v4.3: satış kuralları, modüller, fişte görünecekler (şablon dosyalarında olmayabilir; kodda varsayılan) */
const SALE_DEF = { closeAfter: 15, allowLate: true, ageConfirm: true, ageMin: 13, ageEvery: 6, pay: true, defaultPay: "nakit", advanceDays: 6 };
const MODULE_DEF = { davetiye: true, gorev: true, anons: true, bugun: true, pay: true, advance: true, exchange: true, board: true, geri: true, tabela: true, ekran: true, menu: true };
/* v5: ekran içerikleri (video stüdyosu) varsayılanları */
const STUDIO_DEF = { tpl: "dikey", res: "1080", fmt: "mp4", dur: 30, audio: false, rot: false, films: [], grid: 6, posterFit: "sigdir", trailerFit: "doldur", src: "local", ext: null, times: {}, outDir: "", accent: "#c8102e", look: "koyu", slide: 8,
  rows: {}, cell: "kart", empty: "ortala", ratio: "169", cw: 0, ch: 0, vdir: "yatay", safe: 0, font: "Segoe UI", titleK: 100, adv: false, lay: null, layP: null, brand: null,
  theme: "", pLay: "liste", tbox: "duz", foot: { phone: true, addr: false, txt: "" }, soc: null,
  // v5.9 tasarım sistemi
  deco: "", tagS: "ok", titleS: "duz", lateMark: "✱", caps: "", info: null, skip: 6, tvIn: 55, dist: 4, board: "siradaki", pack: "", amac: "", wcol: 0, ticker: "", clock: true, occ: false, bleed: true, menuLive: null, seq: null, trans: "kay" };
const TICKET_SHOW = { film: true, welcome: true, date: true, total: true, pre: true, tickets: true, map: true, stairs: true, mola: true, footer: true, no: true, pay: false, age: true, vno: true, en: false };
const MODULES = [["bugun", "Bugün ekranı", "Günün özeti ve uyarılar"], ["davetiye", "Davetiye", "Davetiye, Kullan, Dav. Kayıt sekmeleri"], ["gorev", "Görevler", "Görev listesi sekmesi"],
  ["anons", "Anons", "Seans anonsu sekmesi"], ["pay", "Ödeme tipi", "Satışta nakit / kart / havale seçimi ve kapanış fişinde ayrımı"], ["advance", "İleri tarihli satış", "Yarının ve sonraki günlerin seanslarına bilet"],
  ["exchange", "Bilet değiştirme", "Satış Kayıt'ta seans / koltuk değişimi"], ["board", "Seans panosu", "İkinci ekranda bugünün seansları"],
  ["geri", "Şikayet & tavsiye", "Müşteri şikayet / tavsiye kayıtları; Bugün ekranında ve raporlarda"], ["tabela", "Tabela stüdyosu", "Uyarı / bilgilendirme tabelası (PDF, PNG, Word)"],
  ["ekran", "Ekran içerikleri", "Televizyon ve monitörler için video / afiş üretimi (zayıf bilgisayarda kapatılabilir)"],
  ["menu", "Menü stüdyosu", "Büfe fiyat listesi, TV menü panosu ve video (PNG, JPG, PDF, MP4)"]];
const mod = k => !(ST().modules && ST().modules[k] === false);
function defaultSettings() {
  return {
    v: 4, brand: clone(DEF.brand), ticketTypes: clone(DEF.ticketTypes), tariffs: clone(DEF.tariffs), dayTariff: clone(DEF.dayTariff),
    priceChanges: [], priceHistory: [], films: [], halls: clone(DEF.halls), schedule: {}, mola: clone(DEF.mola), ticket: clone(DEF.ticket),
    print: clone(DEF.print), backup2: "", backupPc: true, businessDayHour: 4, anons: { master: false, volume: 1, offset: 0, salons: {}, playedDay: "", played: [] }, setupDone: false,
    privacy: { phoneDays: 90 }, ui: { theme: "sade" }, seatTypes: clone(DEF.seatTypes || SEAT_TYPE_DEF), seatTypeOnTicket: true,
    sale: clone(SALE_DEF), modules: clone(MODULE_DEF), preShow: 0, cleanMin: 10, creditsDef: 5, cleanWarn: true, schedTemplates: [],
    verify: clone(MANTIK.dogrulama.DEF), studio: clone(STUDIO_DEF), signs: [],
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
  for (const k of ["brand", "mola", "ticket", "print", "anons", "privacy", "ui", "sale", "modules", "verify", "studio"]) s[k] = { ...d[k], ...s[k] };
  if (!s.verify.key) s.verify.key = MANTIK.dogrulama.newKey();      // her kurulum kendi anahtarıyla başlar (gişeler arasında Ayarlar → Doğrulama'dan eşitlenir)
  if (!s.ticket.theme) s.ticket.theme = "gorsel"; if (!Array.isArray(s.signs)) s.signs = [];
  s.ticket.show = { ...TICKET_SHOW, ...(s.ticket.show || {}) };
  // v5.2.1: metin bilette replik öğesi önceden varsayılan kapalıydı; bir kez açılır (sonra kullanıcı kapatabilir)
  if (!s.ticket.rq) { const r = s.ticket.text && s.ticket.text.el && s.ticket.text.el.replik; if (r) r.on = true; s.ticket.rq = 1; }
  // v5.4: yaş sınıfları Bakanlık işaretlerine geçti; listede olmayan eski değerler (7+, 15+) boşaltılır
  if (!s.ageV) { for (const f of s.films || []) if (f.age && !AGE_LIST.includes(f.age)) f.age = ""; if ([7, 15].includes(+s.sale.ageMin)) s.sale.ageMin = 13; s.ageV = 2; }
  for (const k of Object.keys(SEAT_TYPE_DEF)) s.seatTypes[k] = { ...SEAT_TYPE_DEF[k], ...(s.seatTypes[k] || {}) };
  fillSchedule(s);
  s.v = 4;
  D.settings = s;
}
const LEG_T = { HI: "Hafta içi", HS: "Hafta sonu", HG: "Halk günü" };
function normSales() {
  if (!Array.isArray(D.sales.fb)) D.sales.fb = [];                 // v5: şikayet & tavsiye kayıtları (satış dosyasıyla birlikte yedeklenir)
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
function snapOcc() {
  const H = D.sales.occHist = D.sales.occHist || {}, lim = addDays(ymd(new Date()), -14), old = addDays(ymd(new Date()), -400);
  for (const [k, v] of Object.entries(OCC())) H[k] = (v || []).length;
  // son 14 gün koltuk işaretleriyle eşit tutulur: sıfırlanan / tamamen iade edilen seans geçmişte dolu sayılmaz
  for (const k of Object.keys(H)) { const d = k.slice(0, 10); if ((d >= lim && !OCC()[k]) || d < old) delete H[k]; }   // ~13 aydan eski doluluk tutulmaz
}
/** koltuk işaretleri silindiğinde (sıfırla, tamamen iade) doluluk geçmişinden de çıkar */
function dropOcc(k) { delete OCC()[k]; if (D.sales.occHist) delete D.sales.occHist[k]; }
function normInvites() {
  const iv = D.invites; iv.tickets = iv.tickets || []; iv.seq = iv.seq || iv.tickets.length;
  for (const t of iv.tickets) {
    if (t.remaining === undefined) { t.remaining = t.usedAt ? 0 : t.persons; t.uses = t.usedAt ? [{ at: t.usedAt, by: t.usedBy || "", n: t.persons }] : []; }
    t.uses = t.uses || []; t.limit = t.limit || { days: [], halls: [] };
  }
}
const nTickets = s => Object.values(s.counts || {}).reduce((a, b) => a + b, 0) + (s.dav || 0);
const liveSales = () => SALES().filter(s => !s.refundedAt);
/** v5.7: dolu koltukların kaynağı — gişe (fişle satılan) ve harici ("Dolu işaretle" ile işaretlenen). sp = occSplitter(); sp("gün|salon|saat") → { n, gise, harici } */
function occSplitter() {
  let idx = null; const build = () => { idx = {}; for (const s of SALES()) if (!s.refundedAt && s.okey) { const z = idx[s.okey] = idx[s.okey] || new Set(); s.seats.forEach(x => z.add(x)); } };
  return k => { if (!idx) build(); const o = OCC()[k] || [], z = idx[k], g = z ? o.filter(x => z.has(x)).length : 0; return { n: o.length, gise: g, harici: o.length - g }; };
}
/** "20 gişe + 28 harici" (harici yoksa boş) */
const splitText = x => x && x.harici ? `${x.gise} gişe + ${x.harici} harici` : "";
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
  PRINT_ERR = r && r.err && r.err !== "cancelled" ? r.err : null;
  if (PRINT_ERR) toast("Yazdırılamadı: " + PRINT_ERR, 5000); return false;
}
let PRINT_ERR = null;
/** eyleme dönük yazdırma hatası: tekrar dene ya da yazıcı ayarlarını aç */
function printFail(retry) {
  if (!PRINT_ERR) return; const e = PRINT_ERR;
  const E = MANTIK.hata.explain(e, "yazdir");
  confirmBox(`${E.t}: ${E.n}

Ne yapmalı: ${E.d}

Satış kaydedilmedi. (${E.id} · ${e})`, retry, { yes: "Tekrar dene", cls: "dark",
    html: `<div class="row2" style="margin-top:10px"><button class="btn" id="pf_set">Yazıcı ayarlarını aç</button></div>` });
  setTimeout(() => { const b = $("#pf_set"); if (b) b.onclick = () => { $("#mc").classList.remove("on"); go("ayar"); ATAB = "yazdir"; drawSet(); }; }, 0);
}
async function printA4(html, landscape = true) {
  const r = await window.db.printHtml(html, { a4: true, landscape, silent: false });
  if (r && r.ok) toast("Yazdırıldı"); else if (r && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir"));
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
  <label style="display:block;font-size:12px;font-weight:700;color:#6b6b6b;margin:14px 0 6px">BİÇİM</label>
  <div class="seg" id="ex_f" style="grid-template-columns:repeat(2,1fr)"><button data-f="xlsx" class="on">Excel (.xlsx)<small>tek dosya, sayfalar</small></button><button data-f="csv">CSV<small>muhasebe programları için</small></button></div>
  <div class="row2" style="margin-top:18px"><button class="btn dark" id="ex_go">${ic("download")}Masaüstüne kaydet</button></div>`, 560);
  let FMT = "xlsx"; $$("#ex_f button").forEach(b => b.onclick = () => { FMT = b.dataset.f; $$("#ex_f button").forEach(x => x.classList.toggle("on", x === b)); });
  let P = per; $$("#ex_p button").forEach(b => b.onclick = () => { P = b.dataset.p; $$("#ex_p button").forEach(x => x.classList.toggle("on", x === b)); });
  if (pre.inv && !pre.sales) $("#ex_s").checked = false;
  $("#ex_go").onclick = async () => {
    const [a, b, lab] = periodRange(P); const sheets = [];
    if ($("#ex_s").checked) sheets.push(...salesSheets(SALES().filter(s => s.bday >= a && s.bday <= b)));
    if ($("#ex_d").checked) sheets.push(invSheet(D.invites.tickets.filter(t => { const x = ymd(new Date(t.createdAt)); return x >= a && x <= b || (t.uses || []).some(u => { const y = ymd(new Date(u.at)); return y >= a && y <= b; }); })));
    if ($("#ex_l").checked) sheets.push({ name: "İşlem geçmişi", head: ["Tarih", "Saat", "Tür", "Açıklama"], widths: [12, 8, 14, 90],
      rows: D.log.filter(l => { const x = ymd(new Date(l.at)); return x >= a && x <= b; }).map(l => [new Date(l.at).toLocaleDateString("tr-TR"), new Date(l.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), l.type, l.desc]) });
    if (!sheets.length) return toast("En az bir içerik seçin");
    const nm = `${ST().brand.appName.replace(/\s+/g, "_")}_${lab.replace(/\s+/g, "_")}`, r = FMT === "csv" ? await window.db.exportCsv(sheets, nm) : await window.db.exportXlsx(sheets, nm);
    closeModal(); if (r.ok) { toast(FMT === "csv" ? `${r.n} CSV dosyası masaüstüne kaydedildi` : "Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); logAct("dışa aktarma", `${FMT === "csv" ? "CSV" : "Excel"}: ${lab}`); }
  };
}
function salesSheets(rows) {
  rows = [...rows].sort((x, y) => x.at.localeCompare(y.at));
  const types = ST().ticketTypes;
  const head = ["Fiş no", "İş günü", "Tarih", "Saat", "Salon", "Seans", "Film", "Koltuklar", ...types.map(t => t.name), "Davetiye", "Davetiye kodu", "Tarife", "Ödeme", "Koltuk farkı", "Tutar", "Durum"];
  const sr = rows.map(s => { const d = new Date(s.at); return [s.no || "", dd(s.bday), d.toLocaleDateString("tr-TR"), d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), s.hallName, s.time, s.film || "", s.seats.join(" "),
    ...types.map(t => (s.counts || {})[t.id] || 0), s.dav || 0, s.davCode || "", s.tariff, (typeof payName === "function" ? payName(s) : MS.PAY[s.pay] || ""), s.refundedAt ? 0 : s.extra || 0, s.refundedAt ? 0 : s.total,
    s.refundedAt ? `${s.exchangedTo ? "Değişim" : s.partOf ? "Kısmi iade" : "İade"} ${dt(s.refundedAt)}${s.refundReason ? " — " + s.refundReason : ""}` : s.exchangeOf ? "Değişimle" : ""]; });
  const g = {}; rows.filter(s => !s.refundedAt).forEach(s => { const k = s.bday; (g[k] = g[k] || { n: 0, t: 0, m: 0, c: {}, d: 0 }); g[k].n++; g[k].t += nTickets(s); g[k].m += s.total; g[k].d += s.dav || 0;
    for (const [tk, v] of Object.entries(s.counts || {})) g[k].c[tk] = (g[k].c[tk] || 0) + v; });
  const sum = Object.keys(g).sort().map(k => [dd(k), DAYS[dow(k)], g[k].n, g[k].t, ...types.map(t => g[k].c[t.id] || 0), g[k].d, g[k].m]);
  sum.push(["TOPLAM", "", ...sum.length ? sum[0].slice(2).map((_, i) => sum.reduce((a, r) => a + r[i + 2], 0)) : [0, 0, ...types.map(() => 0), 0, 0]]);
  return [{ name: "Satışlar", head, rows: sr, widths: [7, 11, 11, 7, 10, 7, 28, 26, ...types.map(() => 8), 9, 12, 12, 9, 11, 11, 30] },
    { name: "Günlük özet", head: ["Gün", "Haftanın günü", "Fiş", "Bilet", ...types.map(t => t.name), "Davetiye", "Tutar"], rows: sum, widths: [12, 14, 8, 8, ...types.map(() => 9), 9, 14] }];
}
function invSheet(list) {
  const f = iso => iso ? new Date(iso).toLocaleString("tr-TR") : "";
  return { name: "Davetiyeler", head: ["Bilet No", "Kod", "Kim adına", "Telefon", "Kişi", "Kalan", "Son kullanım", "Neden", "Not", "Veren", "Oluşturma", "Durum", "Kullanımlar", "İptal", "İptal nedeni"],
    widths: [10, 10, 22, 15, 6, 6, 12, 26, 24, 12, 17, 16, 50, 17, 20],
    rows: list.map(t => [t.no, t.code, t.name, t.phone || "", t.persons, t.remaining, dd(t.expires), t.reason || "", t.note || "", t.issuedBy || "", f(t.createdAt), STL[invStatus(t)],
      (t.uses || []).map(u => `${f(u.at)} ${u.n} kişi${u.hall ? " " + u.hall : ""}${u.time ? " " + u.time : ""}${u.seats && u.seats.length ? " [" + u.seats.join(" ") + "]" : ""}${u.by ? " (" + u.by + ")" : ""}`).join(" | "), f(t.cancelledAt), t.cancelReason || ""]) };
}
