/* Açılışta veri kontrolü (arayüzden bağımsız): bozuk ya da tutarsız kayıtları güvenli biçimde düzeltir ve ne yaptığını listeler.
   Silme yapmaz; yalnızca eksik alanı tamamlar, sayıları düzeltir, yinelenen kimliği yeniler. Tarayıcıda MANTIK.denetim */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.denetim = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(String(s || ""));
  const num = v => { const n = +v; return Number.isFinite(n) ? n : 0; };
  /** D: { settings, sales:{sales,occupied,occHist}, invites:{tickets} } ; ymd(Date) → "YYYY-MM-DD". Döner: düzeltme açıklamaları */
  function checkData(D, ymd) {
    const fix = [], ids = new Set();
    const S = D.sales = D.sales && typeof D.sales === "object" ? D.sales : { sales: [], occupied: {} };
    if (!Array.isArray(S.sales)) { S.sales = []; fix.push("Satış listesi okunamadı; boş liste açıldı"); }
    if (!S.occupied || typeof S.occupied !== "object" || Array.isArray(S.occupied)) { S.occupied = {}; fix.push("Dolu koltuk işaretleri okunamadı; sıfırlandı"); }
    const bad = S.sales.filter(s => !s || typeof s !== "object");
    if (bad.length) { S.sales = S.sales.filter(s => s && typeof s === "object"); fix.push(`${bad.length} boş satış satırı çıkarıldı`); }
    let nId = 0, nNum = 0, nSeat = 0, nDay = 0;
    for (const s of S.sales) {
      if (!s.id || ids.has(s.id)) { s.id = (s.id || "s") + "-" + Math.random().toString(36).slice(2, 7); nId++; } ids.add(s.id);
      if (!Array.isArray(s.seats)) { s.seats = typeof s.seats === "string" ? s.seats.split(/[\s,]+/).filter(Boolean) : []; nSeat++; }
      for (const k of ["total", "dav", "extra"]) if (s[k] !== undefined && typeof s[k] !== "number") { s[k] = num(s[k]); nNum++; }
      if (s.counts && typeof s.counts === "object") for (const k of Object.keys(s.counts)) { const v = Math.max(0, Math.round(num(s.counts[k]))); if (v !== s.counts[k]) { s.counts[k] = v; nNum++; } }
      if (!isDay(s.bday) && s.at && !isNaN(new Date(s.at))) { s.bday = ymd(new Date(s.at)); nDay++; }
    }
    if (nId) fix.push(`${nId} satışın kimliği yinelenmişti; yenilendi`);
    if (nNum) fix.push(`${nNum} sayı alanı düzeltildi (metin / eksi değer)`);
    if (nSeat) fix.push(`${nSeat} satışın koltuk listesi düzeltildi`);
    if (nDay) fix.push(`${nDay} satışın iş günü tarihinden yeniden hesaplandı`);
    let nOcc = 0; for (const k of Object.keys(S.occupied)) { const v = S.occupied[k]; if (!/^\d{4}-\d\d-\d\d\|[^|]+\|\d\d:\d\d$/.test(k) || !Array.isArray(v)) { delete S.occupied[k]; nOcc++; } else { const u = [...new Set(v.filter(x => typeof x === "string"))]; if (u.length !== v.length) { S.occupied[k] = u; nOcc++; } } }
    if (nOcc) fix.push(`${nOcc} dolu koltuk kaydı düzeltildi`);
    const I = D.invites = D.invites && typeof D.invites === "object" ? D.invites : { seq: 0, tickets: [] };
    if (!Array.isArray(I.tickets)) { I.tickets = []; fix.push("Davetiye listesi okunamadı; boş liste açıldı"); }
    let nInv = 0; for (const t of I.tickets) { if (!t || typeof t !== "object") continue; const p = Math.max(1, Math.round(num(t.persons) || 1));
      if (p !== t.persons) { t.persons = p; nInv++; } if (t.remaining !== undefined) { const r = Math.max(0, Math.min(p, Math.round(num(t.remaining)))); if (r !== t.remaining) { t.remaining = r; nInv++; } } }
    I.tickets = I.tickets.filter(t => t && typeof t === "object");
    if (nInv) fix.push(`${nInv} davetiyenin kişi / kalan hak sayısı düzeltildi`);
    const st = D.settings;
    if (st && !st.legacy && Array.isArray(st.halls)) {
      const fids = new Set((st.films || []).map(f => f.id)); let nf = 0;
      for (const [hid, L] of Object.entries(st.schedule || {})) { if (!Array.isArray(L)) { st.schedule[hid] = []; nf++; continue; } for (const x of L) if (x && x.film && !fids.has(x.film)) { x.film = ""; nf++; } }
      if (nf) fix.push(`${nf} seansın filmi silinmiş filme bağlıydı; "film yok" yapıldı`);
      const hids = new Set(); let nh = 0; for (const h of st.halls) { if (!h.id || hids.has(h.id)) { h.id = "h" + Math.random().toString(36).slice(2, 7); nh++; } hids.add(h.id); }
      if (nh) fix.push(`${nh} salonun kimliği yinelenmişti; yenilendi`);
    }
    if (typeof S.seq !== "number" || S.seq < 0) S.seq = S.sales.reduce((a, s) => Math.max(a, +s.no || 0), 0);
    return fix;
  }
  return { checkData };
});
