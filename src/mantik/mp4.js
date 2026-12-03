/* Küçük MP4 paketleyici (bağımlılık yok): WebCodecs'in ürettiği H.264 video ve isteğe bağlı AAC ses parçalarını
   televizyonların USB'den oynatabildiği sıradan bir .mp4 dosyasına yazar. "moov" başta (hızlı başlatma), parçalar ~1 sn'lik
   öbekler hâlinde iç içe. B-kare beklenmez (Chromium kodlayıcıları üretmez); gelirse açık bir hata verir. Tarayıcıda MANTIK.mp4 */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.mp4 = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const VTS = 90000;                                       // video zaman ölçeği
  function u8(n) { return [n & 255]; }
  function u16(n) { return [(n >> 8) & 255, n & 255]; }
  function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
  const str = s => [...s].map(c => c.charCodeAt(0));
  const flat = a => { let n = 0; for (const x of a) n += x.length; const o = new Uint8Array(n); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
  /** kutu: tip + içerik parçaları (dizi ya da Uint8Array) */
  function box(type, ...parts) {
    const body = flat(parts.map(p => p instanceof Uint8Array ? p : Uint8Array.from(p)));
    return flat([Uint8Array.from([...u32(body.length + 8), ...str(type)]), body]);
  }
  const full = (type, ver, flags, ...parts) => box(type, [ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255], ...parts);
  const MATRIX = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)];
  /** ardışık eşit değerleri (sayı, değer) çiftlerine indirger */
  function runs(vals) { const o = []; for (const v of vals) { const l = o[o.length - 1]; if (l && l[1] === v) l[0]++; else o.push([1, v]); } return o; }
  function desc(tag, body) { return [tag, 0x80, 0x80, 0x80, body.length, ...body]; }

  /** o = { width, height, video:[{data,ts,dur,key}] (µs), avcC:Uint8Array, audio?:{ sampleRate, channels, asc:Uint8Array, samples:[{data,ts,dur}] } } → Uint8Array */
  function mux(o) {
    const V = o.video; if (!V || !V.length) throw new Error("Video karesi yok");
    if (!o.avcC || !o.avcC.length) throw new Error("H.264 yapılandırması (avcC) yok");
    for (let i = 1; i < V.length; i++) if (V[i].ts < V[i - 1].ts) throw new Error("Kodlayıcı kareleri sırasız verdi (B-kare); desteklenmiyor");
    const A = o.audio && o.audio.samples && o.audio.samples.length ? o.audio : null;
    const vd = V.map((s, i) => Math.max(1, Math.round(((i + 1 < V.length ? V[i + 1].ts - s.ts : s.dur || 33333)) * VTS / 1e6)));
    const vDur = vd.reduce((a, b) => a + b, 0);
    const ad = A ? A.samples.map(() => 1024) : [], aDur = ad.reduce((a, b) => a + b, 0);
    // öbekler: her iz ~1 sn; zamana göre iç içe dizilir
    const chunks = [];
    const group = (S, durs, scale, track) => { let cur = null, t = 0;
      S.forEach((s, i) => { if (!cur || t - cur.t0 >= scale) { cur = { track, t0: t, at: t / scale, samples: [] }; chunks.push(cur); } cur.samples.push(s); t += durs[i]; }); };
    group(V, vd, VTS, 0); if (A) group(A.samples, ad, A.sampleRate, 1);
    chunks.sort((a, b) => a.at - b.at || a.track - b.track);
    const tracks = [{ chunks: chunks.filter(c => c.track === 0) }, { chunks: chunks.filter(c => c.track === 1) }];
    const movieDur = Math.round(Math.max(vDur / VTS, A ? aDur / A.sampleRate : 0) * 1000);

    const stbl = (entry, durs, sizes, syncs, tr, offs) => {
      const st = runs(durs), sc = []; let prev = -1;
      tr.chunks.forEach((c, i) => { if (c.samples.length !== prev) { sc.push([i + 1, c.samples.length]); prev = c.samples.length; } });
      return box("stbl", full("stsd", 0, 0, u32(1), entry),
        full("stts", 0, 0, u32(st.length), ...st.map(([n, d]) => [...u32(n), ...u32(d)])),
        ...(syncs ? [full("stss", 0, 0, u32(syncs.length), ...syncs.map(n => u32(n)))] : []),
        full("stsc", 0, 0, u32(sc.length), ...sc.map(([f, n]) => [...u32(f), ...u32(n), ...u32(1)])),
        full("stsz", 0, 0, u32(0), u32(sizes.length), ...sizes.map(n => u32(n))),
        full("stco", 0, 0, u32(offs.length), ...offs.map(n => u32(n))));
    };
    const build = (vOffs, aOffs) => {
      const avc1 = box("avc1", [0, 0, 0, 0, 0, 0], u16(1), u16(0), u16(0), u32(0), u32(0), u32(0), u16(o.width), u16(o.height),
        u32(0x480000), u32(0x480000), u32(0), u16(1), new Uint8Array(32), u16(0x18), u16(0xffff), box("avcC", o.avcC));
      const vt = box("trak",
        full("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(movieDur), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(o.width << 16), u32(o.height << 16)),
        box("mdia", full("mdhd", 0, 0, u32(0), u32(0), u32(VTS), u32(vDur), u16(0x55c4), u16(0)),
          full("hdlr", 0, 0, u32(0), str("vide"), u32(0), u32(0), u32(0), str("VideoHandler"), [0]),
          box("minf", full("vmhd", 0, 1, u16(0), u16(0), u16(0), u16(0)), box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
            stbl(avc1, vd, V.map(s => s.data.length), V.map((s, i) => s.key ? i + 1 : 0).filter(Boolean), tracks[0], vOffs))));
      let at = new Uint8Array(0);
      if (A) {
        const dcd = [0x40, 0x15, 0, 0, 0, ...u32(A.bitrate || 128000), ...u32(A.bitrate || 128000), ...desc(5, [...A.asc])];
        const esds = full("esds", 0, 0, desc(3, [0, 2, 0, ...desc(4, dcd), ...desc(6, [2])]));
        const mp4a = box("mp4a", [0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(A.channels), u16(16), u16(0), u16(0), u32(A.sampleRate << 16 >>> 0), esds);
        at = box("trak",
          full("tkhd", 0, 3, u32(0), u32(0), u32(2), u32(0), u32(movieDur), u32(0), u32(0), u16(0), u16(1), u16(0x100), u16(0), MATRIX, u32(0), u32(0)),
          box("mdia", full("mdhd", 0, 0, u32(0), u32(0), u32(A.sampleRate), u32(aDur), u16(0x55c4), u16(0)),
            full("hdlr", 0, 0, u32(0), str("soun"), u32(0), u32(0), u32(0), str("SoundHandler"), [0]),
            box("minf", full("smhd", 0, 0, u16(0), u16(0)), box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
              stbl(mp4a, ad, A.samples.map(s => s.data.length), null, tracks[1], aOffs))));
      }
      return box("moov", full("mvhd", 0, 0, u32(0), u32(0), u32(1000), u32(movieDur), u32(0x10000), u16(0x100), u16(0), u32(0), u32(0), MATRIX,
        u32(0), u32(0), u32(0), u32(0), u32(0), u32(0), u32(A ? 3 : 2)), vt, at);
    };
    const ftyp = box("ftyp", str("isom"), u32(512), str("isom"), str("iso2"), str("avc1"), str("mp41"));
    // önce boyutu ölç (ofsetler sabit genişlikte olduğu için iki geçiş yeter)
    const zeros = n => Array(n).fill(0);
    const moovLen = build(zeros(tracks[0].chunks.length), zeros(tracks[1].chunks.length)).length;
    let p = ftyp.length + moovLen + 8; const vOffs = [], aOffs = [];
    for (const c of chunks) { (c.track ? aOffs : vOffs).push(p); for (const s of c.samples) p += s.data.length; }
    if (p > 0xffffffff) throw new Error("Video 4 GB'tan büyük olamaz");
    const moov = build(vOffs, aOffs), mdatLen = p - ftyp.length - moovLen;
    const out = new Uint8Array(p); let w = 0;
    out.set(ftyp, w); w += ftyp.length; out.set(moov, w); w += moov.length; out.set(Uint8Array.from([...u32(mdatLen), ...str("mdat")]), w); w += 8;
    for (const c of chunks) for (const s of c.samples) { out.set(s.data, w); w += s.data.length; }
    return out;
  }
  /** test / inceleme: kutu ağacını okur (yalnızca kapsayıcı kutulara iner) */
  function boxes(buf, from = 0, to = buf.length, depth = 0) {
    const C = new Set(["moov", "trak", "mdia", "minf", "stbl", "dinf"]), out = []; let p = from;
    while (p + 8 <= to) { const n = ((buf[p] << 24) >>> 0) + (buf[p + 1] << 16) + (buf[p + 2] << 8) + buf[p + 3], t = String.fromCharCode(...buf.slice(p + 4, p + 8));
      if (n < 8) break; out.push({ t, n, p, depth, kids: C.has(t) ? boxes(buf, p + 8, p + n, depth + 1) : [] }); p += n; }
    return out;
  }
  return { mux, boxes };
});
