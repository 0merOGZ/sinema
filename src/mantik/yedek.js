/* Saatlik bilgisayar yedeği (arayüzden bağımsız): program klasöründen uzakta (Belgeler) üç dosya tutulur.
     Guncel.json          → her saat (kayıt değiştiyse) üzerine yazılır
     Onceki_Gun_Son.json  → işletme günü değişince bir önceki günün son "güncel" yedeği buraya taşınır
     Hafta_Ilk.json       → yeni haftanın ilk yedeği
   Gün, işletme gününe göre değişir (ör. gece 04:00'e kadar önceki gün sayılır). Tarayıcıda MANTIK.yedek */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.yedek = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const FILES = { cur: "Guncel.json", prev: "Onceki_Gun_Son.json", week: "Hafta_Ilk.json" };
  const pad = n => String(n).padStart(2, "0");
  /** işletme günü: gün başlangıç saatinden önceki saatler önceki güne sayılır */
  function bday(d, hour = 4) { const t = new Date(d.getTime()); if (t.getHours() < hour) t.setDate(t.getDate() - 1); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; }
  /** ISO hafta anahtarı (Pazartesi başlar) bir "YYYY-AA-GG" günü için */
  function weekOf(day) { const [y, m, d] = day.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d)), dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn);
    const yy = t.getUTCFullYear(); return `${yy}-H${pad(Math.ceil(((t - Date.UTC(yy, 0, 1)) / 864e5 + 1) / 7))}`; }
  /** durum + şimdiki zaman + kayıt özeti → yapılacak işler
      st = { day, week, hash } (son "güncel" yedeğin günü, haftanın ilk yedeğinin haftası, son yazılan özet)
      döner: { moveToPrev, writeCur, writeWeek, next } */
  function plan(st, now, hash, hour = 4, force = false) {
    st = st || {}; const day = bday(now, hour), week = weekOf(day);
    const moveToPrev = !!st.day && st.day !== day;                     // gün değişti: dünkü son yedek "önceki gün" olur
    const writeWeek = st.week !== week;                                 // bu haftanın ilk yedeği henüz yok
    const writeCur = force || moveToPrev || writeWeek || st.hash !== hash;   // değişiklik yoksa güncel yeniden yazılmaz
    return { moveToPrev, writeCur, writeWeek, next: { day, week, hash: writeCur ? hash : st.hash, at: writeCur ? now.toISOString() : st.at } };
  }
  /** kurulum klasörü adı: sinema adı + kurulum kimliği (ofis bilgisayarındaki kurulum gişenin yedeğinin üzerine yazmasın) */
  function folderName(cinema, id) { const n = String(cinema || "Sinema").replace(/[\\/:*?"<>|.]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40) || "Sinema"; return `${n} (${String(id || "").slice(0, 6)})`; }
  return { FILES, bday, weekOf, plan, folderName };
});
