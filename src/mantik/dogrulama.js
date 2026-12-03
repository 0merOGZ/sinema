/* Bilet doğrulama (arayüzden bağımsız): bilete basılan 7-8 haneli numaranın içinde, seçilen konumda 4 haneli "gün kodu" bulunur.
   Gün kodu işletme anahtarından ve günden türetilir (ya da o gün için elle girilir); numaranın kalan haneleri rastgeledir ve hiçbir yere kaydedilmez.
   Kapıdaki personel yalnızca "bugünün kodu bu konumda mı" diye bakar. Tarayıcıda MANTIK.dogrulama */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.dogrulama = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DEF = { on: false, mode: "auto", key: "", len: 7, pos: 0, rotate: false, manual: {}, header: true, mask: true, label: "İşlem No" };
  /** 53 bitlik karıştırma (cyrb53): aynı anahtar + gün her bilgisayarda aynı sonucu verir */
  function h53(str, seed = 0) {
    let a = 0xdeadbeef ^ seed, b = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  }
  const KEY_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  /** yeni işletme anahtarı (12 karakter ≈ 60 bit) */
  function newKey(rnd = Math.random) { let s = ""; for (let i = 0; i < 12; i++) s += KEY_ABC[Math.floor(rnd() * KEY_ABC.length)]; return s; }
  const cfgOf = c => ({ ...DEF, ...(c || {}), len: Math.min(8, Math.max(7, +((c || {}).len) || 7)) });
  /** gün kodu: 1000-9999 (baştaki sıfır numarayı yapay göstermesin) */
  function dayCode(cfg, day) {
    const c = cfgOf(cfg), m = c.manual && c.manual[day];
    if (m && /^\d{4}$/.test(String(m))) return String(m);
    if (!c.key) return "";
    return String(1000 + (h53(c.key + "|" + day, 7) % 9000));
  }
  /** kodun numaradaki başlangıç konumu (0 tabanlı). rotate: her gün değişir */
  function posOf(cfg, day) {
    const c = cfgOf(cfg), max = c.len - 4;
    if (c.rotate && c.key) return h53(c.key + "#" + day, 11) % (max + 1);
    return Math.min(max, Math.max(0, +c.pos || 0));
  }
  /** bilete basılacak numara; rnd test için verilebilir */
  function makeNumber(cfg, day, rnd = Math.random) {
    const c = cfgOf(cfg), code = dayCode(c, day); if (!code) return "";
    const p = posOf(c, day), d = [];
    for (let i = 0; i < c.len; i++) d.push(String(Math.floor(rnd() * 10)));
    if (p > 0 && d[0] === "0") d[0] = String(1 + Math.floor(rnd() * 9));
    for (let i = 0; i < 4; i++) d[p + i] = code[i];
    return d.join("");
  }
  /** numara o gün için geçerli mi? */
  function check(cfg, day, num) {
    const c = cfgOf(cfg), n = String(num || "").replace(/\D/g, ""), code = dayCode(c, day);
    if (!code || n.length !== c.len) return false;
    const p = posOf(c, day); return n.slice(p, p + 4) === code;
  }
  /** insan için konum metni: "1-4. haneler" */
  const posText = (cfg, day) => { const p = posOf(cfg, day); return `${p + 1}-${p + 4}. haneler`; };
  return { DEF, h53, newKey, dayCode, posOf, makeNumber, check, posText, cfgOf };
});
